// Offline support. The app's files (FILES) are kept in a cache named after VERSION and served from it,
// so the app opens with no signal. VERSION stands for all of them; when it changes, browsers install the
// new files and drop the old ones. tools/stamp-sw.js (npm run stamp) writes it, and a hash of every file.
//
// A new version is installed whole or not at all. Right after an update a server can still send some of the
// old files, and one of those among the new ones could break the app. So each has to match its hash, and until
// they all do the old version stays as it is; the browser tries again when the app is opened another time.
//
// The course's lessons and guides and the puzzle sets (COURSE, 3 MB to download) have a cache of their
// own, "maia-course", each under its own hash, so after an update only the changed ones are fetched again.
// They don't hold up the app: the page asks for them once it's running (js/app.js), and whichever are
// missing come then.
//
// The Maia model (model/*.bin, 80 MB in four parts) is stored by the engine worker in its own
// cache, "maia-model", so app updates don't download it again. Stockfish (vendor/stockfish, 1.9 MB)
// and the opening library (library/) are app files like the rest.
//
// Other apps can live at the same address (GitHub Pages gives each of a user's a folder), and the browser keeps all
// their caches together. So only this app's own are thrown away here; and if another one, or the browser, has thrown
// away ours, what's missing is fetched again when the page asks for the course.
const VERSION = "8c490e9e0c9a";
const APP_CACHE = "maia-app-" + VERSION;
const MODEL_CACHE = "maia-model";
const COURSE_CACHE = "maia-course";
const OLD_CACHES = ["21x-v1", "tot-v1"]; // from before there was a Maia in it
// The names are put in by hand, the hashes by tools/stamp-sw.js.
const FILES = {
  "./": "6d966853ae96",
  "index.html": "6d966853ae96",
  "app.css": "63270c2664bf",
  "pieces.css": "9d2267f41926",
  "manifest.webmanifest": "2ab03d61ad34",
  "icon-180.png": "931b3657363d",
  "icon-512.png": "768b19348002",
  "js/analysis.js": "01453579963d",
  "js/app.js": "e82f9f06a050",
  "js/board.js": "c68d1d144164",
  "js/config.js": "478ab73b967f",
  "js/engine-worker.js": "7505265f4a6d",
  "js/kernels.js": "3c605839fb4f",
  "js/kept.js": "90a6cc29f57f",
  "js/library.js": "2b0e512dbb8e",
  "js/maia3.js": "cb19c1366974",
  "js/part-worker.js": "ae9011a05dd8",
  "js/parts.js": "7719511b79d3",
  "js/rules.js": "4d314e994d95",
  "vendor/stockfish/stockfish-19-lite-single.js": "2ecba87750dc",
  "vendor/stockfish/stockfish-19-lite-single.wasm": "ee4f115bdb2d",
  "library/attack.json": "bdf8e4a84e50",
  "library/hyperdragon.json": "1c5acf552548",
  "coach/": "dca854e53e9f",
  "coach/index.html": "dca854e53e9f",
  "coach/app/coach.css": "f62771045d9c",
  "coach/app/analysis.js": "41ff47e411e0",
  "coach/app/cboard.js": "11c994bbd045",
  "coach/app/chapter.js": "27a2a58ddadb",
  "coach/app/chess.js": "adc8ae307f90",
  "coach/app/course.js": "a5406f69fe89",
  "coach/app/engine.js": "baddd7668904",
  "coach/app/evidence.js": "dffddb5296c3",
  "coach/app/grade.js": "d54e5f6e9aa4",
  "coach/app/guide.js": "209b487e9afa",
  "coach/app/guides.js": "91cb12bf959e",
  "coach/app/home.js": "8673f8faf924",
  "coach/app/knowledge.js": "4e3838922ba4",
  "coach/app/known.js": "b1b7eefdfa2a",
  "coach/app/lesson.js": "b457c6bae3b2",
  "coach/app/main.js": "01c1bebf4ff2",
  "coach/app/moves.js": "848db2c06740",
  "coach/app/play.js": "e39a53d82623",
  "coach/app/practice.js": "96f78fb1e00b",
  "coach/app/question.js": "5b121df6abf2",
  "coach/app/schedule.js": "53dff9862d8f",
  "coach/app/search.js": "91ba75cf62c6",
  "coach/app/sound.js": "5b9f46670e0f",
  "coach/app/stage.js": "d48d12e36cfc",
  "coach/app/store.js": "a77b65460666",
  "coach/app/text.js": "ee00214167a0",
  "coach/app/why.js": "a06b452a44ca",
  "puzzles/app/puzzles.css": "4d8ef3e40a7f",
  "puzzles/app/add.js": "1bd32b8e5b9d",
  "puzzles/app/check.js": "701fe8310a9c",
  "puzzles/app/chessbird.js": "5bee3be17344",
  "puzzles/app/files.js": "e99e871d0288",
  "puzzles/app/home.js": "e1f759f268b7",
  "puzzles/app/main.js": "fc2a3f1605a4",
  "puzzles/app/pack.js": "aeaaaeda905b",
  "puzzles/app/parse.js": "9fedd4a8a488",
  "puzzles/app/program.js": "0a963a3ffd81",
  "puzzles/app/progress.js": "db2d41b0bae4",
  "puzzles/app/puzzle.js": "752bd7fc547e",
  "puzzles/app/session.js": "ebbbaca033ef",
  "puzzles/app/sets.js": "3d0b5a75cb32",
  "puzzles/app/setview.js": "44af6455a54c",
  "puzzles/app/solve.js": "dc24025502ff",
  "puzzles/app/solving.js": "3c68dfc1e257",
  "puzzles/app/start.js": "b57ec525968c",
  "puzzles/app/stats.js": "1baa838a3efd",
  "puzzles/app/store.js": "2db8eb12dccc",
  "puzzles/app/woodpecker.js": "840e2a3d08ae",
  "puzzles/app/words.js": "834e0ad4432b",
};
// Written by tools/stamp-sw.js: everything in coach/build, coach/knowledge and puzzles/build.
const COURSE = {
  "coach/build/alapin.json": "24d25f304f6b",
  "coach/build/anti-sicilians-attack.json": "9dfc4e5c8e5c",
  "coach/build/closed-and-flank.json": "fd111eb62d5c",
  "coach/build/dragon-attack.json": "ab3f9dd3bc02",
  "coach/build/dragon-quiet.json": "108be4cbe8e8",
  "coach/build/finding-plans.json": "262738bc15fd",
  "coach/build/gambits-and-odd.json": "3950b4135a90",
  "coach/build/index.json": "5552b3c0367d",
  "coach/build/london-and-catalan.json": "a8b3c635d7c9",
  "coach/build/maroczy.json": "fbbb821af7f1",
  "coach/build/pawn-breaks.json": "7cac135d7866",
  "coach/build/qgd.json": "9856c958f9b5",
  "coach/build/queen-d4.json": "8fe3cde86299",
  "coach/build/read-the-structure.json": "a3e4c7c84f33",
  "coach/build/tactics-against-you.json": "a6ce0819e77c",
  "coach/build/tactics-you-play.json": "ac737abb59d3",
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
  "puzzles/build/attack-b-d4.json": "0c3ec08a4e5f",
  "puzzles/build/attack-b-e4.json": "8fa7c6b17484",
  "puzzles/build/attack-b-rest.json": "9d807c21173f",
  "puzzles/build/attack-tricks.json": "f165fd58fffc",
  "puzzles/build/attack-w-e4-c5.json": "7612802a297e",
  "puzzles/build/attack-w-e4-c6.json": "291023efee89",
  "puzzles/build/attack-w-e4-d5.json": "583f8989c02b",
  "puzzles/build/attack-w-e4-d6.json": "4103adfe00ba",
  "puzzles/build/attack-w-e4-e5.json": "2fadbb22a2a8",
  "puzzles/build/attack-w-e4-e6.json": "c107c361637f",
  "puzzles/build/chesscom-jendire-tactics.json": "06f888a2197e",
  "puzzles/build/dragon-complex-tactics.json": "d09dc5506dfb",
  "puzzles/build/dragon-yugoslav-accelerated.json": "6ef185290183",
  "puzzles/build/dragon-yugoslav-attack.json": "6dde824d62e8",
  "puzzles/build/had-repertoire-1.json": "ebd9ecfa3d9d",
  "puzzles/build/had-repertoire-2.json": "cf2006125659",
  "puzzles/build/hyperaccelerated-dragon-tactics.json": "0e38d9e5548d",
  "puzzles/build/index.json": "8b71f3d6d7be",
  "puzzles/build/lesson-alapin.json": "9136f5a169a0",
  "puzzles/build/lesson-anti-sicilians-attack.json": "0438fa453596",
  "puzzles/build/lesson-closed-and-flank.json": "e1c8cff01b24",
  "puzzles/build/lesson-dragon-attack.json": "e2c2c4304854",
  "puzzles/build/lesson-dragon-quiet.json": "a333ccfdb3d4",
  "puzzles/build/lesson-finding-plans.json": "7fe7464d7314",
  "puzzles/build/lesson-gambits-and-odd.json": "7715e28ee7fe",
  "puzzles/build/lesson-london-and-catalan.json": "dd4c8e9d35eb",
  "puzzles/build/lesson-maroczy.json": "c2e6b79f5edc",
  "puzzles/build/lesson-pawn-breaks.json": "56d89c6f7853",
  "puzzles/build/lesson-qgd.json": "1b10983069da",
  "puzzles/build/lesson-queen-d4.json": "14e3d310a4e8",
  "puzzles/build/lesson-read-the-structure.json": "8d113bfb67a8",
  "puzzles/build/lesson-slips.json": "73f8ba3a6bc8",
  "puzzles/build/lesson-tactics-against-you.json": "033017d74f1c",
  "puzzles/build/lesson-tactics-you-play.json": "b1eba476ec21",
  "puzzles/build/mygame-20261224.json": "6d5b12450d64",
  "puzzles/build/open-against-you.json": "02be3d0022ce",
  "puzzles/build/open-alapin.json": "869df99e5058",
  "puzzles/build/open-anti-sicilians-attack.json": "1359efc406ec",
  "puzzles/build/open-closed-and-flank.json": "0b3839345fba",
  "puzzles/build/open-dragon-attack.json": "5df06e875a1b",
  "puzzles/build/open-dragon-quiet.json": "c5a48fffe52c",
  "puzzles/build/open-gambits-and-odd.json": "a3a9a6f358e1",
  "puzzles/build/open-london-and-catalan.json": "775aa659e19a",
  "puzzles/build/open-maroczy.json": "25218cffe6b6",
  "puzzles/build/open-qgd.json": "bcda2770900f",
  "puzzles/build/open-queen-d4.json": "0b4d50bea186",
  "puzzles/build/the-woodpecker-method-2.json": "3e41fb3ad384",
  "puzzles/build/the-woodpecker-method.json": "e6fdd60dd929",
  "puzzles/build/your-lines.json": "ebe9e53af855",
};

const HOME = new URL("./", self.location).href;
const AT_HOME = ["localhost", "127.0.0.1"].includes(self.location.hostname); // a course being written, not the site

/** A file's address with its hash in it. It's fetched from there, since no cache on the way can have an older copy under it. */
const hashed = (file, hash) => new URL(`${file}?v=${hash}`, HOME).href;

// What belongs in the two caches: { at: the address a file is kept under, from: the one it's fetched from, hash }. The app's files are
// kept under their own addresses, by which the page asks for them; the lessons, guides and sets under the one with the hash, so that an
// old one can't pass for what it has become.
const APP = Object.entries(FILES).map(([file, hash]) => ({ at: new URL(file, HOME).href, from: hashed(file, hash), hash }));
const LESSONS = Object.entries(COURSE).map(([file, hash]) => ({ at: hashed(file, hash), from: hashed(file, hash), hash }));

/** Whether these bytes are the file they should be. */
async function isRight(bytes, hash) {
  const sum = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return [...sum].map((b) => b.toString(16).padStart(2, "0")).join("").startsWith(hash);
}

/** Fetch a file and store it, if it's the right one; once more if it isn't, or didn't arrive. */
function add(cache, { at, from, hash }) {
  const get = async () => {
    const got = await fetch(new Request(from, { cache: "reload" })), bytes = await got.arrayBuffer();
    if (!got.ok || !(await isRight(bytes, hash))) throw new Error(`${from} isn't there yet`);
    await cache.put(at, new Response(bytes, { headers: got.headers })); // (a new answer: the one that came still says it's from the other address)
  };
  return get().catch(() => new Promise((go) => setTimeout(go, 500)).then(get));
}

/** Which of these files a cache doesn't have. */
async function missingIn(name, files) {
  const have = new Set((await (await caches.open(name)).keys()).map((r) => r.url));
  return files.filter((f) => !have.has(f.at));
}

/** Fetch what a cache doesn't have yet, four at a time (Python's little server turns callers away when more are waiting). */
async function fill(name, files) {
  const missing = await missingIn(name, files), cache = await caches.open(name);
  await Promise.all([1, 2, 3, 4].map(async () => { while (missing.length) await add(cache, missing.shift()); }));
}

// (If a file can't be had, this version isn't installed. What has arrived is there for the next try.)
self.addEventListener("install", (event) => {
  event.waitUntil(fill(APP_CACHE, APP).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  const old = (name) => (name.startsWith("maia-app-") && name !== APP_CACHE) || OLD_CACHES.includes(name);
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter(old).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

/** The app's own files again, if they've gone. */
async function keepApp() {
  if (!(await missingIn(APP_CACHE, APP)).length) return;
  // (Only while they're still this version's: if there's a newer one, it comes with files of its own, and these don't go with them.)
  const now = await (await fetch(self.location.href, { cache: "no-store" })).text();
  if (now.includes(`const VERSION = "${VERSION}";`)) await fill(APP_CACHE, APP);
}

/** Store the lessons, guides and sets that aren't here yet, and then drop the old ones. */
async function keepCourse() {
  await fill(COURSE_CACHE, LESSONS);
  // (If there's a newer version of the app by now, what it has stored isn't old. It clears up itself.)
  if ((await caches.keys()).some((k) => k.startsWith("maia-app-") && k !== APP_CACHE)) return;
  const cache = await caches.open(COURSE_CACHE), now = LESSONS.map((f) => f.at);
  for (const r of await cache.keys()) if (!now.includes(r.url)) await cache.delete(r);
}

/** Everything that's missing. (What can't be had now is tried again the next time the app is opened.) */
const keepAll = () => keepApp().catch(() => {}).then(keepCourse).catch(() => {}).finally(() => { keeping = null; });

let keeping = null; // (asked again while it's at it, as when the page is loaded once more, it doesn't begin anew)
self.addEventListener("message", (event) => {
  if (event.data === "keep the course") event.waitUntil(keeping ||= keepAll());
});

/** A lesson, guide or set: the stored copy, else the network's (which is stored then), else an older one. */
async function courseFile(file) {
  const cache = await caches.open(COURSE_CACHE), address = hashed(file, COURSE[file]);
  if (AT_HOME) { // it may have just been written
    const now = await fetch(HOME + file, { cache: "no-cache" }).catch(() => null);
    if (now && now.ok) return now;
  }
  const hit = await cache.match(address);
  if (hit) return hit;
  const got = await fetch(address).catch(() => null);
  if (!got || !got.ok) return (await cache.match(HOME + file, { ignoreSearch: true })) || got || Response.error();
  const right = await got.clone().arrayBuffer().then((bytes) => isRight(bytes, COURSE[file])).catch(() => false);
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
