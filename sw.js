// Offline support. The app's files are kept in a cache named after VERSION and served from it,
// so the app opens with no signal. VERSION is a hash of the files, written by tools/stamp-sw.js
// (npm run stamp); when it changes, browsers install the new files and drop the old ones.
//
// The Maia model (model/*.bin, 80 MB in four parts) is stored by the engine worker in its own
// cache, "maia-model", so app updates don't download it again. Stockfish (vendor/stockfish, 1.9 MB)
// and the opening library (library/) are app files like the rest.
const VERSION = "095e3439ac75";
const APP_CACHE = "maia-app-" + VERSION;
const MODEL_CACHE = "maia-model";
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
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== APP_CACHE && k !== MODEL_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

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
