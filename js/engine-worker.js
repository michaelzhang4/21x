// Web Worker that runs Maia-3, so the page stays smooth while it thinks.
//
// The model file comes in parts (MODEL_PARTS in config.js). Each part is checked and stored in
// the Cache API ("maia-model") as soon as it arrives, so an interrupted download carries on where
// it stopped, and after the first download Maia works offline. The service worker leaves that
// cache alone; this worker clears out old model versions once the current one is complete.
//
// The page can also start helper workers (js/part-worker.js) and pass them in as MessagePorts;
// the network is then split between this worker and the helpers (see js/parts.js).
//
// Messages in:  { type: "load", ports?: [MessagePort] }
//               { type: "move", id, moves: [uci...], elo, oppoElo, style: "human" | "top" }
// Messages out: { type: "progress", loaded, total }
//               { type: "ready", model, cached, threads, backend }
//               { type: "error", message, id? }
//               { type: "move", id, uci, moves: [{ uci, p }] (top 5), result: { win, draw, loss }, ms }
//               { type: "skipped", id } (a newer move was asked for before this one's turn came)
import { BLACK, Position, START_FEN, moveToUci } from "./rules.js";
import { Maia3, Maia3Part, splitModel, pickMove } from "./maia3.js";
import { remotePart, whenReady } from "./parts.js";
import { pickTile } from "./kernels.js";
import { MODEL_CACHE, MODEL_PARTS, MODEL_VERSION } from "./config.js";

const root = new URL("../", import.meta.url);
const partUrls = MODEL_PARTS.map((p) => new URL(`${p.file}?v=${MODEL_VERSION}`, root).href);
const TOTAL = MODEL_PARTS.reduce((s, p) => s + p.bytes, 0);

let model = null;
let loading = null;
let helperPorts = null; // promise of the helpers that started
let tile;

const message = (err) => (err && err.message ? err.message : String(err));

async function sha256(bytes) {
  if (!(self.crypto && crypto.subtle)) return null; // not a secure context: can't check
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function download(i, onProgress) {
  const response = await fetch(partUrls[i], { cache: "no-cache" });
  if (!response.ok) throw new Error(`Couldn't download Maia (HTTP ${response.status})`);
  const expected = MODEL_PARTS[i].bytes;
  let bytes;
  if (response.body && response.body.getReader) {
    bytes = new Uint8Array(expected);
    const reader = response.body.getReader();
    let at = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (at + value.length > expected) throw new Error("Maia's download was the wrong size");
      bytes.set(value, at);
      at += value.length;
      onProgress(at);
    }
    if (at !== expected) throw new Error("Maia's download was cut short");
  } else {
    bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length !== expected) throw new Error("Maia's download was the wrong size");
    onProgress(expected);
  }
  const hash = await sha256(bytes);
  if (hash && !hash.startsWith(MODEL_PARTS[i].sha256)) throw new Error("Maia's download was damaged; try again");
  return bytes;
}

/** The whole model file, from the cache where possible. */
async function readModel() {
  let cache = null;
  try { cache = await caches.open(MODEL_CACHE); } catch { /* no Cache API (e.g. http:// on a LAN IP) */ }
  const file = new Uint8Array(TOTAL);
  let at = 0, cached = true;
  for (let i = 0; i < MODEL_PARTS.length; i++) {
    let bytes = null;
    const hit = cache && (await cache.match(partUrls[i]));
    if (hit) {
      bytes = new Uint8Array(await hit.arrayBuffer());
      if (bytes.length !== MODEL_PARTS[i].bytes) { bytes = null; await cache.delete(partUrls[i]); }
    }
    if (!bytes) {
      cached = false;
      const before = at;
      let last = 0;
      bytes = await download(i, (n) => {
        if (n - last > 250000 || n === MODEL_PARTS[i].bytes) { last = n; postMessage({ type: "progress", loaded: before + n, total: TOTAL }); }
      });
      if (cache) {
        try {
          await cache.put(partUrls[i], new Response(bytes, { headers: { "content-type": "application/octet-stream" } }));
        } catch { /* storage full or refused: still usable this session */ }
      }
    }
    file.set(bytes, at);
    at += bytes.length;
  }
  if (cache) {
    try {
      for (const req of await cache.keys()) if (!partUrls.includes(req.url)) await cache.delete(req);
    } catch { /* not important */ }
  }
  return { file, cached };
}

/** The network, split between this thread and the helpers that are up. */
async function build(file, ports) {
  if (tile === undefined) {
    try { tile = pickTile(); } catch { tile = 4; }
  }
  const options = { tile };
  const { main, parts } = splitModel(file, 1 + ports.length);
  const remotes = parts.slice(1).map((_, i) => remotePart(ports[i]));
  const started = remotes.map((r, i) => r.init(parts[i + 1], options));
  const local = new Maia3Part(parts[0], options);
  try {
    await Promise.all(started);
  } catch {
    for (const r of remotes) r.release();
    return null;
  }
  return new Maia3(main, [local, ...remotes], options);
}

function load() {
  if (!loading) {
    loading = (async () => {
      // Read the model while the helpers start up.
      const [ports, { file, cached }] = await Promise.all([helperPorts || [], readModel()]);
      model = (ports.length && (await build(file, ports))) || (await build(file, []));
      postMessage({ type: "ready", model: modelName(model.config), cached, threads: model.threads, backend: model.backend });
    })().catch((err) => {
      loading = null; // allow a retry
      postMessage({ type: "error", message: message(err) });
      throw err;
    });
  }
  return loading;
}

function modelName(c) {
  return { 256: "Maia3-5M", 512: "Maia3-23M", 1024: "Maia3-79M" }[c.dim_vit] || "Maia-3";
}

/** After a helper thread fails: load again, with this thread alone. */
async function fallBack() {
  for (const r of model.remote) r.release();
  model = null;
  helperPorts = Promise.resolve([]);
  loading = null;
  await load();
}

async function move({ id, moves, elo, oppoElo, style, startFen }) {
  if (id !== latest) { postMessage({ type: "skipped", id }); return; } // asked for a newer move since (takeback, new game)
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
    let prediction;
    try {
      prediction = await model.predict(frames, legal, elo, oppoElo ?? elo);
    } catch (err) {
      if (!model.remote.length) throw err;
      await fallBack();
      prediction = await model.predict(frames, legal, elo, oppoElo ?? elo);
    }
    const { moves: policy, result } = prediction;
    const uci = pickMove(policy, style);
    postMessage({ type: "move", id, uci, moves: policy.slice(0, 5), result, ms: performance.now() - t0 });
  } catch (err) {
    postMessage({ type: "error", id, message: message(err) });
  }
}

// Moves are worked out one at a time, in order.
let queue = Promise.resolve();
let latest = null;

onmessage = (e) => {
  const msg = e.data || {};
  if (msg.type === "load") {
    if (!helperPorts) helperPorts = Promise.all((msg.ports || []).map((p) => whenReady(p, 8000))).then((ps) => ps.filter(Boolean));
    load().catch(() => {});
  } else if (msg.type === "move") {
    latest = msg.id;
    queue = queue.then(() => move(msg));
  }
};
