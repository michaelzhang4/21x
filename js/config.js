// Settings shared by the page and the engine worker. test/site.test.js checks MODEL_VERSION and
// MODEL_BYTES against the model file, and that sw.js uses the same cache name.

export const MODEL_FILE = "model/maia3-5m.bin";
export const MODEL_VERSION = "afc2d92843a7"; // first 12 hex digits of the file's SHA-256
export const MODEL_BYTES = 10399600;
export const MODEL_URL = `${MODEL_FILE}?v=${MODEL_VERSION}`; // relative to the site root
export const MODEL_CACHE = "maia-model";

/** The bots: Maia-3 conditioned on these Lichess ratings. */
export const LEVELS = [1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000];
