// Runs sw.js itself, with stand-ins for the browser's caches and the network: what it stores, what it throws away after an
// update, and what it answers with when there's no signal.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stamp, swCourse, swFiles } from "../tools/stamp-sw.js";

const root = new URL("../", import.meta.url);
const source = stamp(readFileSync(new URL("sw.js", root), "utf8")); // (whether it has been stamped is for site.test.js to say)
const HOME = "https://example.org/app/";
const course = swCourse(source), lessons = Object.keys(course);
const address = (file, hash = course[file]) => `${HOME}${file}?v=${hash}`;
const urlOf = (x) => new URL(typeof x === "string" ? x : x.url, HOME).href;
const bare = (url) => url.split("?")[0];

/** A browser's caches: { name -> { address -> bytes (with the type they came as) } } behind the functions sw.js uses. */
function fakeCaches() {
  const all = new Map();
  const cache = (held) => ({
    keys: async () => [...held.keys()].map((url) => ({ url })),
    put: async (x, answer) => { held.set(urlOf(x), Object.assign(Buffer.from(await answer.arrayBuffer()), { type: answer.headers.get("content-type") })); },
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

/** sw.js, started: { caches, asked (files fetched), from (their addresses), net (what the network does), send(event, data), get(file) }. */
function start(caches = fakeCaches(), text = source) {
  const heard = {}, asked = [], from = [];
  // The network: the repository's files, unless a test says otherwise. net.odd: { file: another text }, net.off: no signal, net.left: so many
  // answers and then none (refused: how often there was none)
  const net = { off: false, left: Infinity, refused: 0, odd: { "sw.js": source } };
  const fetch = async (x) => {
    const url = urlOf(x), file = bare(url).slice(HOME.length);
    if (net.off || net.left-- <= 0) { net.refused++; throw new TypeError("no signal"); }
    asked.push(file);
    from.push(url);
    const path = file === "" || file.endsWith("/") ? `${file}index.html` : file, headers = { "content-type": path.endsWith(".js") ? "text/javascript" : "whatever it is" };
    try { return new Response(net.odd[file] ?? readFileSync(new URL(path, root)), { headers }); } catch { return new Response("", { status: 404 }); }
  };
  const self = { location: new URL("sw.js", HOME), addEventListener: (type, fn) => { heard[type] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  new Function("self", "caches", "fetch", text)(self, caches, fetch);
  const send = async (type, more = {}) => { const waits = []; heard[type]({ waitUntil: (p) => waits.push(p), ...more }); await Promise.all(waits); };
  const get = async (file) => {
    let answer = null;
    heard.fetch({ request: { method: "GET", url: HOME + file, mode: "cors" }, respondWith: (p) => { answer = p; } });
    return (await answer).text();
  };
  return { caches, asked, from, net, send, get, keep: () => send("message", { data: "keep the course" }) };
}
const held = (caches, name) => [...(caches.all.get(name) || new Map()).keys()];
const appCache = (caches) => [...caches.all.keys()].filter((k) => k.startsWith("maia-app-"));
const appFiles = Object.keys(swFiles(source)).map((f) => new URL(f, HOME).href).sort();
/** sw.js in the browser, before the page has asked for the course; and after that. */
async function installed() {
  const sw = start();
  await sw.send("install");
  await sw.send("activate");
  sw.asked.length = 0;
  return sw;
}
async function opened() {
  const sw = await installed();
  await sw.keep();
  sw.asked.length = 0;
  return sw;
}

test("installing stores the app's files; an older version's go, the model and the lessons stay", async () => {
  const caches = fakeCaches();
  for (const name of ["maia-app-old", "maia-model", "maia-course"]) await (await caches.open(name)).put(`${HOME}x`, new Response("x"));
  const sw = start(caches);
  await sw.send("install");
  await sw.send("activate");
  assert.equal(appCache(caches).length, 1);
  assert.deepEqual(held(caches, appCache(caches)[0]).sort(), appFiles);
  assert.equal(caches.all.get(appCache(caches)[0]).get(`${HOME}js/app.js`).type, "text/javascript", "as what it came (a browser doesn't run it otherwise)");
  assert.ok(sw.from.every((a) => /\?v=[0-9a-f]{12}$/.test(a)), "each is asked for by its hash, under which nothing on the way has an older copy");
  assert.ok(caches.all.has("maia-model") && caches.all.has("maia-course"));
});

test("a new version is installed whole or not at all: if the server still sends an old file, or the signal goes, the old version stays, and the rest comes another time", async () => {
  for (const trouble of ["js/app.js", "", "puzzles/app/main.js", 30]) { // (the file that's still an old one, "" is the page itself; or how many come before the signal goes)
    const caches = fakeCaches(), before = start(caches, source.replace(/const VERSION = "\w+"/, 'const VERSION = "0ld0ld0ld0ld"'));
    await before.send("install");
    await before.send("activate");
    const [old] = appCache(caches), all = new Map(caches.all.get(old));
    const sw = start(caches), cut = typeof trouble === "number", come = cut ? trouble : appFiles.length - 1;
    if (cut) sw.net.left = trouble; else sw.net.odd[trouble] = "an older one";
    await assert.rejects(sw.send("install"), cut ? /no signal/ : /isn't there yet/);
    const now = appCache(caches).find((name) => name !== old), half = () => held(caches, now);
    // (It has failed, but the other three it fetches at the same time are still coming, or trying once more.)
    for (let i = 0; i < 1000 && (cut ? sw.net.refused < 8 : half().length < come); i++) await new Promise((go) => setTimeout(go, 5));
    assert.equal(half().length, come);
    assert.ok(cut || !half().includes(`${HOME}${trouble}`), "the old file isn't taken for the new one");
    assert.deepEqual(caches.all.get(old), all, "the old version has all it had");
    before.net.off = true;
    assert.match(await before.get("js/app.js"), /Maia Offline/);
    // Another time it can be had.
    if (cut) sw.net.left = Infinity; else delete sw.net.odd[trouble];
    sw.asked.length = 0;
    await sw.send("install");
    await sw.send("activate");
    assert.equal(sw.asked.length, appFiles.length - come, "only what's missing is fetched");
    assert.deepEqual([appCache(caches), held(caches, now).sort()], [[now], appFiles]);
  }
});

test("only this app's old files are thrown away: others at the same address have theirs in the same place", async () => {
  const caches = fakeCaches(), theirs = ["woodpecker-1", "workbox-precache-v2", "maia", "21x-v10"], ours = ["21x-v1", "tot-v1", "maia-app-095e3439ac75"];
  for (const name of [...theirs, ...ours]) await (await caches.open(name)).put(`${HOME}x`, new Response("x"));
  const sw = start(caches);
  await sw.send("install");
  await sw.send("activate");
  assert.deepEqual([...caches.all.keys()].sort(), [...theirs, appCache(caches)[0]].sort());
});

test("what has gone is fetched again when the app is opened, and only that", async () => {
  const sw = await opened(), { caches, asked } = sw, [app] = appCache(caches);
  await sw.keep();
  assert.deepEqual(asked, [], "nothing has gone");
  caches.all.clear(); // (another app at this address does that)
  await Promise.all([sw.keep(), sw.keep()]);
  assert.deepEqual(held(caches, app).sort(), appFiles);
  assert.equal(held(caches, "maia-course").length, lessons.length);
  assert.equal(new Set(asked).size, asked.length, "each of them once");
  asked.length = 0;
  caches.all.get(app).delete(`${HOME}js/app.js`);
  sw.net.odd["js/app.js"] = "an older one";
  await sw.keep();
  assert.ok(!held(caches, app).includes(`${HOME}js/app.js`), "not by one that doesn't belong here");
  asked.length = 0;
  delete sw.net.odd["js/app.js"];
  await sw.keep();
  assert.deepEqual(asked, ["sw.js", "js/app.js"]);
  sw.net.off = true;
  assert.match(await sw.get("js/app.js"), /Maia Offline/);
});

test("a newer version's files don't go with this one's: they come with it", async () => {
  const sw = await opened(), { caches, asked } = sw, [app] = appCache(caches);
  caches.all.delete(app);
  sw.net.odd["sw.js"] = source.replace(/const VERSION = "\w+"/, 'const VERSION = "0123456789ab"');
  await sw.keep();
  assert.deepEqual([asked, held(caches, app)], [["sw.js"], []]);
  sw.net.off = true;
  await sw.keep(); // (and with no signal nothing goes wrong)
});

test("the lessons, guides and puzzle sets are stored under their hashes, and then only what's missing is fetched", async () => {
  const sw = await installed();
  await sw.keep();
  assert.deepEqual(held(sw.caches, "maia-course").sort(), lessons.map((f) => address(f)).sort());
  assert.equal(sw.asked.length, lessons.length);
  await sw.keep();
  assert.equal(sw.asked.length, lessons.length, "nothing is fetched twice");
  sw.net.off = true;
  for (const file of [lessons[0], lessons.at(-1)]) assert.equal(await sw.get(file), readFileSync(new URL(file, root), "utf8"));
});

test("asked for them again while they're on their way (the page is loaded once more), it doesn't begin anew", async () => {
  const sw = await installed();
  await Promise.all([sw.keep(), sw.keep(), new Promise((go) => setTimeout(go, 3)).then(sw.keep)]);
  assert.equal(sw.asked.length, lessons.length);
  held(sw.caches, "maia-course").slice(0, 2).forEach((k) => sw.caches.all.get("maia-course").delete(k));
  await sw.keep();
  assert.equal(sw.asked.length, lessons.length + 2, "what's missing later is fetched then");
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
