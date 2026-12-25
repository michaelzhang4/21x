// Maia's network: when does a page that was opened in the course have it fetched? (js/kept.js) A stand-in for the browser's storage, and
// Maia's loading as the engine worker does it: every part is fetched unless it's kept, and kept if there's room.
import { test } from "node:test";
import assert from "node:assert/strict";
import { MODEL_PARTS, MODEL_VERSION } from "../js/config.js";
import { keepMaia } from "../js/kept.js";

const root = new URL("../", import.meta.url), parts = MODEL_PARTS.map((p) => new URL(`${p.file}?v=${MODEL_VERSION}`, root).href);

/** A browser: { kept (the parts it has), notes, room (for how many parts), online, open(half) }. */
function browser({ room = parts.length, online = true } = {}) {
  const b = { kept: new Set(), notes: new Map(), room, online };
  const put = (url) => { if (b.kept.size >= b.room) throw new DOMException("full", "QuotaExceededError"); b.kept.add(url); };
  globalThis.caches = { open: async (name) => (name === "maia-model" ? { keys: async () => [...b.kept].map((url) => ({ url })) } : assert.fail(name)) };
  globalThis.localStorage = { getItem: (k) => b.notes.get(k) ?? null, setItem: (k, v) => b.notes.set(k, String(v)), removeItem: (k) => b.notes.delete(k) };
  /** Open the app: in the course ("course", at an address with a #) or not ("app": it loads Maia at once). Gives how many parts were downloaded. */
  b.open = async (half) => {
    Object.defineProperty(globalThis, "navigator", { value: { onLine: b.online }, configurable: true });
    const maia = { status: "off" };
    let fetched = 0, busy = null;
    const load = () => {
      if (maia.status !== "off" && maia.status !== "error") return;
      maia.status = "loading";
      busy = (async () => {
        for (const url of parts) {
          if (b.kept.has(url)) continue;
          if (!b.online || (b.cut !== undefined && fetched >= b.cut)) { maia.status = "error"; return; }
          fetched++;
          try { put(url); } catch { /* it can be used, but it isn't kept */ }
        }
        maia.status = "ready";
        await keepMaia(maia, load);
      })();
    };
    if (half === "app") load();
    await keepMaia(maia, load);
    await busy;
    return fetched;
  };
  return b;
}
/** What several openings in a row download, in parts. */
const openings = async (b, ...halves) => { const got = []; for (const half of halves) got.push(await b.open(half)); return got; };
const ALL = parts.length;

test("whoever only reads lessons isn't sent Maia's network", async () => {
  assert.deepEqual(await openings(browser(), "course", "course"), [0, 0]);
});

test("once it's here it's fetched again if it has gone, and only then", async () => {
  const b = browser();
  assert.deepEqual(await openings(b, "app", "course", "app"), [ALL, 0, 0]);
  b.kept.clear();
  assert.deepEqual(await openings(b, "course", "course"), [ALL, 0]);
  b.kept.delete(parts[1]);
  assert.deepEqual(await openings(b, "course", "course"), [1, 0], "one part of it");
  b.notes.clear(); // (it was kept before there was a note)
  assert.deepEqual(await openings(b, "course"), [0]);
  b.kept.clear();
  assert.deepEqual(await openings(b, "course"), [ALL]);
});

test("no room for it any more: one download, and then none in the course", async () => {
  for (const room of [0, 1, ALL - 1]) {
    const b = browser();
    await b.open("app");
    b.kept.clear();
    b.room = room;
    assert.deepEqual(await openings(b, "course", "course", "course"), [ALL, 0, 0], `room for ${room} of ${ALL} parts`);
    // The app itself can't do without it. And when there's room again, that's where it's noted once more.
    assert.deepEqual(await openings(b, "app", "course"), [ALL - room, 0]);
    b.room = ALL;
    assert.deepEqual(await openings(b, "app", "course"), [ALL - room, 0]);
    b.kept.clear();
    assert.deepEqual(await openings(b, "course", "course"), [ALL, 0]);
  }
});

test("with no signal, or a bad one, it's tried again at the next opening", async () => {
  const b = browser();
  await b.open("app");
  b.kept.clear();
  b.online = false;
  assert.deepEqual(await openings(b, "course", "course"), [0, 0]);
  b.online = true;
  b.cut = 1;
  assert.deepEqual(await openings(b, "course", "course"), [1, 1], "what has arrived is kept, and it goes on from there");
  delete b.cut;
  assert.deepEqual(await openings(b, "course", "course"), [ALL - 2, 0]);
});
