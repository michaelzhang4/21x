// Web Worker that runs Maia-3, so the page stays smooth while it thinks.
//
// The model file is kept in the Cache API ("maia-model"), so after the first download Maia
// works offline. The service worker leaves that cache alone; this worker clears old model
// versions once the current one is stored.
//
// Messages in:  { type: "load" }
//               { type: "move", id, moves: [uci...], elo, oppoElo, style: "human" | "top" }
// Messages out: { type: "progress", loaded, total }
//               { type: "ready", model, cached }
//               { type: "error", message, id? }
//               { type: "move", id, uci, moves: [{ uci, p }] (top 5), result: { win, draw, loss }, ms }
import { BLACK, Position, START_FEN, moveToUci } from "./rules.js";
import { loadModel, pickMove } from "./maia3.js";
import { MODEL_URL, MODEL_CACHE } from "./config.js";

const modelUrl = new URL(MODEL_URL, new URL("../", import.meta.url)).href;
let model = null;
let loading = null;

async function readWithProgress(response) {
  const total = Number(response.headers.get("content-length")) || 0;
  if (!response.body || !response.body.getReader) return new Uint8Array(await response.arrayBuffer());
  const reader = response.body.getReader();
  const chunks = [];
  let loaded = 0, lastReport = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    if (loaded - lastReport > 200000) { lastReport = loaded; postMessage({ type: "progress", loaded, total }); }
  }
  const bytes = new Uint8Array(loaded);
  let at = 0;
  for (const c of chunks) { bytes.set(c, at); at += c.length; }
  postMessage({ type: "progress", loaded, total: total || loaded });
  return bytes;
}

async function fetchModel() {
  let cache = null;
  try { cache = await caches.open(MODEL_CACHE); } catch { /* no Cache API (e.g. http:// on a LAN IP) */ }
  if (cache) {
    const hit = await cache.match(modelUrl);
    if (hit) return { buffer: await hit.arrayBuffer(), cached: true };
  }
  const response = await fetch(modelUrl, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Couldn't download Maia (HTTP ${response.status})`);
  const bytes = await readWithProgress(response);
  if (cache) {
    try {
      await cache.put(modelUrl, new Response(bytes, { headers: { "content-type": "application/octet-stream" } }));
      for (const req of await cache.keys()) if (req.url !== modelUrl) await cache.delete(req);
    } catch { /* storage full or refused: still usable this session */ }
  }
  return { buffer: bytes.buffer, cached: false };
}

function load() {
  if (!loading) {
    loading = fetchModel().then(({ buffer, cached }) => {
      model = loadModel(buffer);
      postMessage({ type: "ready", model: model.header.model, cached });
    }).catch((err) => {
      loading = null; // allow a retry
      postMessage({ type: "error", message: err && err.message ? err.message : String(err) });
      throw err;
    });
  }
  return loading;
}

async function move({ id, moves, elo, oppoElo, style, startFen }) {
  try {
    await load();
    const t0 = performance.now();
    let pos = Position.fromFEN(startFen || START_FEN);
    const positions = [pos];
    for (const uci of moves) {
      const m = pos.moveFromUci(uci);
      if (!m) throw new Error("Illegal move in game: " + uci);
      pos = pos.play(m);
      positions.push(pos);
    }
    const legal = pos.legalMoves().map(moveToUci);
    if (!legal.length) throw new Error("No legal moves");
    const frames = positions.slice(-8).map((p) => ({ board: p.board, blackToMove: p.turn === BLACK }));
    // With fewer than 8 positions so far, the earliest (the start) pads the history.
    const { moves: policy, result } = model.predict(frames, legal, elo, oppoElo ?? elo);
    const uci = pickMove(policy, style);
    postMessage({ type: "move", id, uci, moves: policy.slice(0, 5), result, ms: performance.now() - t0 });
  } catch (err) {
    postMessage({ type: "error", id, message: err && err.message ? err.message : String(err) });
  }
}

onmessage = (e) => {
  const msg = e.data || {};
  if (msg.type === "load") load().catch(() => {});
  else if (msg.type === "move") move(msg);
};
