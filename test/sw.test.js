// Runs sw.js itself, with stand-ins for the browser's caches and the network: what it stores, what it throws away after an
// update, and what it answers with when there's no signal.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { swCourse, swFiles } from "../tools/stamp-sw.js";

const root = new URL("../", import.meta.url);
const source = readFileSync(new URL("sw.js", root), "utf8");
const HOME = "https://example.org/app/";
const course = swCourse(source), lessons = Object.keys(course);
const address = (file, hash = course[file]) => `${HOME}${file}?v=${hash}`;
const urlOf = (x) => new URL(typeof x === "string" ? x : x.url, HOME).href;
const bare = (url) => url.split("?")[0];

/** A browser's caches: { name -> { address -> text } } behind the functions sw.js uses. */
function fakeCaches() {
  const all = new Map();
  const cache = (held) => ({
    keys: async () => [...held.keys()].map((url) => ({ url })),
    put: async (x, answer) => { held.set(urlOf(x), Buffer.from(await answer.arrayBuffer())); },
    match: async (x, { ignoreSearch = false } = {}) => {
      const want = urlOf(x), key = [...held.keys()].find((k) => (ignoreSearch ? bare(k) === bare(want) : k === want));
      return key && new Response(held.get(key));
    },
    delete: async (x) => held.delete(urlOf(x)),
  });
  return {
    all,
    open: async (name) => { if (!all.has(name)) all.set(name, new Map()); return cache(all.get(name)); },
    keys: async () => [...all.keys()],
    delete: async (name) => all.delete(name),
  };
}

/** sw.js, started: { caches, asked (addresses fetched), net (what the network does), send(event, data), get(file) }. */
function start(caches = fakeCaches(), text = source) {
  const heard = {}, asked = [];
  // The network: the repository's files, unless a test says otherwise. net.odd: { file: another text }, net.off: no signal
  const net = { off: false, odd: {} };
  const fetch = async (x) => {
    const url = urlOf(x), file = bare(url).slice(HOME.length);
    if (net.off) throw new TypeError("no signal");
    asked.push(file);
    const path = file === "" || file.endsWith("/") ? `${file}index.html` : file;
    try { return new Response(net.odd[file] ?? readFileSync(new URL(path, root))); } catch { return new Response("", { status: 404 }); }
  };
  const self = { location: new URL("sw.js", HOME), addEventListener: (type, fn) => { heard[type] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  new Function("self", "caches", "fetch", text)(self, caches, fetch);
  const send = async (type, more = {}) => { const waits = []; heard[type]({ waitUntil: (p) => waits.push(p), ...more }); await Promise.all(waits); };
  const get = async (file) => {
    let answer = null;
    heard.fetch({ request: { method: "GET", url: HOME + file, mode: "cors" }, respondWith: (p) => { answer = p; } });
    return (await answer).text();
  };
  return { caches, asked, net, send, get, keep: () => send("message", { data: "keep the course" }) };
}
const held = (caches, name) => [...(caches.all.get(name) || new Map()).keys()];
const appCache = (caches) => [...caches.all.keys()].filter((k) => k.startsWith("maia-app-"));

test("installing stores the app's files; an older version's go, the model and the lessons stay", async () => {
  const caches = fakeCaches();
  for (const name of ["maia-app-old", "maia-model", "maia-course"]) await (await caches.open(name)).put(`${HOME}x`, new Response("x"));
  const sw = start(caches);
  await sw.send("install");
  await sw.send("activate");
  assert.equal(appCache(caches).length, 1);
  assert.deepEqual(held(caches, appCache(caches)[0]).sort(), swFiles(source).map((f) => new URL(f, HOME).href).sort());
  assert.ok(caches.all.has("maia-model") && caches.all.has("maia-course"));
});

test("the lessons and guides are stored under their hashes, and then only what's missing is fetched", async () => {
  const sw = start();
  await sw.keep();
  assert.deepEqual(held(sw.caches, "maia-course").sort(), lessons.map((f) => address(f)).sort());
  assert.equal(sw.asked.length, lessons.length);
  await sw.keep();
  assert.equal(sw.asked.length, lessons.length, "nothing is fetched twice");
  sw.net.off = true;
  for (const file of [lessons[0], lessons.at(-1)]) assert.equal(await sw.get(file), readFileSync(new URL(file, root), "utf8"));
});

test("a file that isn't the one it should be (a server that's behind) is shown, but not stored", async () => {
  const sw = start(), file = "coach/build/maroczy.json";
  sw.net.odd[file] = "an older one";
  await sw.keep();
  assert.ok(!held(sw.caches, "maia-course").some((k) => k.includes(file)));
  assert.equal(await sw.get(file), "an older one");
  assert.ok(!held(sw.caches, "maia-course").some((k) => k.includes(file)));
  delete sw.net.odd[file];
  await sw.keep();
  assert.ok(held(sw.caches, "maia-course").includes(address(file)), "it's stored once the server has it");
  assert.equal(held(sw.caches, "maia-course").length, lessons.length);
});

test("after an update the changed lessons are fetched and the old ones go; with no signal an old one is better than none", async () => {
  const file = "coach/build/maroczy.json", caches = fakeCaches(), before = "last week's";
  await start(caches).keep();
  const stored = caches.all.get("maia-course");
  stored.delete(address(file));
  stored.set(address(file, "0ld0ld0ld0ld"), Buffer.from(before));
  const sw = start(caches);
  sw.net.off = true;
  await sw.keep();
  assert.equal(await sw.get(file), before);
  sw.net.off = false;
  await sw.keep();
  assert.deepEqual(sw.asked, [file]);
  assert.deepEqual([...stored.keys()].sort(), lessons.map((f) => address(f)).sort());
});

test("an outgoing version leaves alone what a newer one has stored", async () => {
  const caches = fakeCaches(), newer = address("coach/build/maroczy.json", "aaaaaaaaaaaa");
  const old = start(caches);
  await old.send("install");
  await (await caches.open("maia-course")).put(newer, new Response("the new lesson"));
  await caches.open("maia-app-newer"); // the new version is being installed, or has been
  await old.keep();
  assert.ok(held(caches, "maia-course").includes(newer));
  await caches.delete("maia-app-newer");
  await old.keep();
  assert.ok(!held(caches, "maia-course").includes(newer), "otherwise what isn't in its list goes");
});
