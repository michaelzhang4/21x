// Maia's network, kept in this browser for good (js/engine-worker.js stores it): is it still here, and having it fetched again if it isn't.
//
// It can go: the browser needed the room, or another app at the same address has cleared everything away. The app loads Maia at once, so
// there it's back by itself. A page that was opened in the course doesn't need Maia yet, and has it fetched here, so that it's there with
// no signal, as it was. Only if it has been kept before, though, which is noted: nobody is sent 80 MB just for reading a lesson.
//
// And only as long as it can be kept. Where there's no room for it any more the note goes too, or it would all be downloaded again at every
// opening. (The app notes it once more when it has been kept.)
import { MODEL_CACHE, MODEL_PARTS, MODEL_VERSION } from "./config.js";

const NOTE = "maia-offline/model";

/**
 * Look for it, once the page has settled and whenever Maia is ready. maia: { status }, "ready" once Maia is loaded: all of the network has
 * been here by then, so what isn't kept now couldn't be. load: () => loads Maia, if it isn't loading already.
 */
export async function keepMaia(maia, load) {
  try {
    const here = (await (await caches.open(MODEL_CACHE)).keys()).map((r) => r.url), root = new URL("../", import.meta.url);
    if (MODEL_PARTS.every((p) => here.includes(new URL(`${p.file}?v=${MODEL_VERSION}`, root).href))) localStorage.setItem(NOTE, MODEL_VERSION);
    else if (maia.status === "ready") localStorage.removeItem(NOTE);
    else if (localStorage.getItem(NOTE) && navigator.onLine) load();
  } catch { /* nothing can be kept in this browser */ }
}
