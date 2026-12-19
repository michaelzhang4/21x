// Settings shared by the page and the engine worker. test/site.test.js checks the model entries
// against the files in model/, and that sw.js uses the same cache name.

// The Maia3-79M weights file (made by tools/convert_maia3.py), split into parts so each download
// is small enough to resume and to keep in git. Paths are relative to the site root; each part's
// sha256 is the first 16 hex digits of its SHA-256.
export const MODEL_VERSION = "52a39b93b5a3"; // SHA-256 of the whole file, first 12 hex digits
export const MODEL_PARTS = [
  { file: "model/maia3-79m.0.bin", bytes: 19953432, sha256: "72a335f7e1e98b0a" },
  { file: "model/maia3-79m.1.bin", bytes: 19953432, sha256: "d63af5b3acc85d52" },
  { file: "model/maia3-79m.2.bin", bytes: 19953432, sha256: "8f066d0789489919" },
  { file: "model/maia3-79m.3.bin", bytes: 19953432, sha256: "5e86d643198cbdcf" },
];
export const MODEL_BYTES = MODEL_PARTS.reduce((sum, p) => sum + p.bytes, 0);
export const MODEL_CACHE = "maia-model";

/**
 * The bots: Maia-3 conditioned on these Lichess ratings. Maia-3 was trained with every 100 points
 * from 600 to 2600 equally represented (and one group above 2600), so 2500 is still well covered.
 */
export const LEVELS = [1000, 1100, 1200, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500];
