// Offline support. The app's files are kept in a cache named after VERSION and served from it,
// so the app opens with no signal. VERSION is a hash of the files, written by tools/stamp-sw.js
// (npm run stamp); when it changes, browsers install the new files and drop the old ones.
//
// The course's lessons and guides (COURSE, 2.7 MB to download) have a cache of their own, "maia-course",
// each under its own hash, so after an update only the changed ones are fetched again. They don't hold
// up the app: the page asks for them once it's running (js/app.js), and whichever are missing come then.
//
// The Maia model (model/*.bin, 80 MB in four parts) is stored by the engine worker in its own
// cache, "maia-model", so app updates don't download it again. Stockfish (vendor/stockfish, 1.9 MB)
// and the opening library (library/) are app files like the rest.
const VERSION = "51ce5e802f28";
const APP_CACHE = "maia-app-" + VERSION;
const MODEL_CACHE = "maia-model";
const COURSE_CACHE = "maia-course";
const FILES = [
  "./",
  "index.html",
  "app.css",
  "pieces.css",
  "manifest.webmanifest",
  "icon-180.png",
  "icon-512.png",
  "js/analysis.js",
  "js/app.js",
  "js/board.js",
  "js/config.js",
  "js/engine-worker.js",
  "js/kernels.js",
  "js/library.js",
  "js/maia3.js",
  "js/part-worker.js",
  "js/parts.js",
  "js/rules.js",
  "vendor/stockfish/stockfish-19-lite-single.js",
  "vendor/stockfish/stockfish-19-lite-single.wasm",
  "library/hyperdragon.json",
  "coach/",
  "coach/index.html",
  "coach/app/coach.css",
  "coach/app/analysis.js",
  "coach/app/cboard.js",
  "coach/app/chapter.js",
  "coach/app/chess.js",
  "coach/app/course.js",
  "coach/app/engine.js",
  "coach/app/evidence.js",
  "coach/app/grade.js",
  "coach/app/guide.js",
  "coach/app/guides.js",
  "coach/app/home.js",
  "coach/app/knowledge.js",
  "coach/app/known.js",
  "coach/app/lesson.js",
  "coach/app/main.js",
  "coach/app/moves.js",
  "coach/app/play.js",
  "coach/app/practice.js",
  "coach/app/question.js",
  "coach/app/schedule.js",
  "coach/app/search.js",
  "coach/app/sound.js",
  "coach/app/stage.js",
  "coach/app/store.js",
  "coach/app/text.js",
  "coach/app/why.js",
];
// Written by tools/stamp-sw.js: everything in coach/build and coach/knowledge.
const COURSE = {
  "coach/build/alapin.json": "da7f1739f54a",
  "coach/build/anti-sicilians-attack.json": "9dfc4e5c8e5c",
  "coach/build/closed-and-flank.json": "6abb5f4647dd",
  "coach/build/dragon-attack.json": "4c02850bf205",
  "coach/build/dragon-quiet.json": "d9a2e1ab35c3",
  "coach/build/finding-plans.json": "262738bc15fd",
  "coach/build/gambits-and-odd.json": "cb92815b0309",
  "coach/build/index.json": "5552b3c0367d",
  "coach/build/london-and-catalan.json": "36c24cf895c2",
  "coach/build/maroczy.json": "64ce44bc549c",
  "coach/build/pawn-breaks.json": "b4de0f543dfa",
  "coach/build/qgd.json": "d0196953037c",
  "coach/build/queen-d4.json": "eef609d1e0c6",
  "coach/build/read-the-structure.json": "a3e4c7c84f33",
  "coach/build/tactics-against-you.json": "e004c263173b",
  "coach/build/tactics-you-play.json": "b2e53ff1277f",
  "coach/knowledge/alapin.md": "0e244b3fa3ee",
  "coach/knowledge/anti-sicilians-attack.md": "47aedd7a9622",
  "coach/knowledge/closed-and-flank.md": "72ff58e032c3",
  "coach/knowledge/dragon-attack.md": "54ea01b86ec2",
  "coach/knowledge/dragon-quiet.md": "c95c9bcd98af",
  "coach/knowledge/finding-plans.md": "59498ee8315a",
  "coach/knowledge/gambits-and-odd.md": "8f94d89a21f0",
  "coach/knowledge/index.json": "0e8853bbcbef",
  "coach/knowledge/london-and-catalan.md": "ed12be26be01",
  "coach/knowledge/maroczy.md": "bf418240cb34",
  "coach/knowledge/pawn-breaks.md": "b73cc2322cce",
  "coach/knowledge/piece-play.md": "351a82e15acc",
  "coach/knowledge/qgd.md": "eedbc73410ea",
  "coach/knowledge/queen-d4.md": "5e65b04554e6",
  "coach/knowledge/read-the-structure.md": "a0569cb97f1d",
  "coach/knowledge/sacrifices-for-position.md": "b8ecf6f67cd3",
  "coach/knowledge/tactics-against-you.md": "7efc0085d7f4",
  "coach/knowledge/tactics-you-play.md": "dc78c931fe16",
  "coach/knowledge/trades.md": "5cc374aba031",
};

const HOME = new URL("./", self.location).href;
const AT_HOME = ["localhost", "127.0.0.1"].includes(self.location.hostname); // a course being written, not the site

/** The address a lesson or guide is kept under, and fetched from: its hash is in it, so an old copy can't pass for it. */
const kept = (file) => `${HOME}${file}?v=${COURSE[file]}`;

/** Whether an answer is the file it should be. (Right after an update, a server can still send the old one.) */
async function isRight(answer, hash) {
  const sum = new Uint8Array(await crypto.subtle.digest("SHA-256", await answer.arrayBuffer()));
  return [...sum].map((b) => b.toString(16).padStart(2, "0")).join("").startsWith(hash);
}

/** Fetch a file and store it; once more if it didn't arrive. (A lesson or guide only if it's the one its address says.) */
function add(cache, address) {
  const hash = new URL(address).searchParams.get("v");
  const get = async () => {
    const got = await fetch(new Request(address, { cache: "reload" }));
    if (!got.ok || (hash && !(await isRight(got.clone(), hash)))) throw new Error(`${address} isn't there yet`);
    await cache.put(address, got);
  };
  return get().catch(() => new Promise((go) => setTimeout(go, 500)).then(get));
}

/** Fetch what a cache doesn't have yet, four at a time (Python's little server turns callers away when more are waiting). */
async function fill(name, addresses) {
  const cache = await caches.open(name);
  const have = new Set((await cache.keys()).map((r) => r.url));
  const missing = addresses.filter((address) => !have.has(address));
  await Promise.all([1, 2, 3, 4].map(async () => { while (missing.length) await add(cache, missing.shift()); }));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    fill(APP_CACHE, FILES.map((f) => new URL(f, self.location).href))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  const mine = [APP_CACHE, MODEL_CACHE, COURSE_CACHE];
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !mine.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Store the lessons and guides that aren't here yet, and then drop the old ones. */
async function keepCourse() {
  const now = Object.keys(COURSE).map(kept);
  await fill(COURSE_CACHE, now);
  // (If there's a newer version of the app by now, what it has stored isn't old. It clears up itself.)
  if ((await caches.keys()).some((k) => k.startsWith("maia-app-") && k !== APP_CACHE)) return;
  const cache = await caches.open(COURSE_CACHE);
  for (const r of await cache.keys()) if (!now.includes(r.url)) await cache.delete(r);
}

self.addEventListener("message", (event) => {
  // (If some can't be had now, they're tried again the next time the app is opened.)
  if (event.data === "keep the course") event.waitUntil(keepCourse().catch(() => {}));
});

/** A lesson or guide: the stored copy, else the network's (which is stored then), else an older one. */
async function courseFile(file) {
  const cache = await caches.open(COURSE_CACHE), address = kept(file);
  if (AT_HOME) { // it may have just been written
    const now = await fetch(HOME + file, { cache: "no-cache" }).catch(() => null);
    if (now && now.ok) return now;
  }
  const hit = await cache.match(address);
  if (hit) return hit;
  const got = await fetch(address).catch(() => null);
  if (!got || !got.ok) return (await cache.match(HOME + file, { ignoreSearch: true })) || got || Response.error();
  const right = await isRight(got.clone(), COURSE[file]).catch(() => false);
  if (right) await cache.put(address, got.clone()).catch(() => {}); // (no room: then it isn't kept)
  return got;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.includes("/model/")) {
    // The model: the copy the engine worker stored, else the network.
    event.respondWith(caches.open(MODEL_CACHE).then((c) => c.match(req)).then((hit) => hit || fetch(req)));
    return;
  }

  const file = (url.origin + url.pathname).slice(HOME.length);
  if (typeof COURSE[file] === "string") {
    event.respondWith(courseFile(file));
    return;
  }

  event.respondWith(
    caches.open(APP_CACHE).then((cache) => cache.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => {
        if (req.mode === "navigate") return cache.match("index.html");
        return Response.error();
      });
    })),
  );
});
