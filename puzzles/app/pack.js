// Things written small. What the player did with thousands of puzzles has to fit in the browser's local storage beside the
// rest of the app (about 5 MB for everything), and the list of the sets (index.json) names every puzzle there is. So a list
// of ids is one string, with what they begin with said once, and a try at a puzzle is nine letters.
// No DOM here, so the tests and the tools can run it in Node.
import { addDays } from "../../js/library.js";

/** What an id looks like: letters, digits and - _ . : without a space, and it neither begins nor ends with "_" (see packIds). */
export const isId = (x) => typeof x === "string" && x.length <= 120 && /^[A-Za-z0-9.:-]([\w.:-]*[A-Za-z0-9.:-])?$/.test(x);

/** A short name for a text: the same text always has the same one, and two texts as good as never do. */
export function hashOf(text) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** A title as a part of an id or a file's name: "Très joli!" -> "tres-joli". */
export const slugOf = (title) => title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60).replace(/^-|-$/g, "");

/** An id from elsewhere as one of ours: itself if it can be, and otherwise a name made from it, always the same. */
export const idOf = (x) => (isId(x) ? x : `own_${hashOf(String(x))}`);

/**
 * Ids as one string, in their order: "lichess_ EEAVF ZQ8jT the-woodpecker-method_ 0001 0002". A word that ends in "_" is what
 * the ids after it begin with ("_" alone: nothing).
 */
export function packIds(ids) {
  const out = [];
  let head = "";
  for (const id of ids) {
    const cut = id.indexOf("_") + 1, own = id.slice(0, cut);
    if (own !== head) { out.push(own || "_"); head = own; }
    out.push(id.slice(cut));
  }
  return out.join(" ");
}

/** The ids in such a string (or in a plain list of them); whatever isn't an id is left out. */
export function unpackIds(packed) {
  if (Array.isArray(packed)) return packed.filter(isId);
  const out = [];
  let head = "";
  for (const word of typeof packed === "string" ? packed.split(" ") : []) {
    if (word.endsWith("_")) head = word === "_" ? "" : word;
    else if (isId(head + word)) out.push(head + word);
  }
  return out;
}

// ---------- Tries ----------

/**
 * How a try at a puzzle went. Only "right" is right first time: without a wrong move (wrong), a hint (hint), the solution
 * (shown) or having looked at the analysis before (looked).
 */
export const HOWS = ["right", "wrong", "hint", "shown", "looked"];
const LETTERS = { right: "r", wrong: "w", hint: "h", shown: "s", looked: "l" };
const WORDS = Object.fromEntries(Object.entries(LETTERS).map(([how, letter]) => [letter, how]));

const FIRST = "2020-01-01"; // the day the count of the days begins
const MINUTES = 1440, WIDTH = 9, LONGEST = 36 ** 3 - 1; // (in tenths of a second: an hour and a quarter)
const number = (day) => { const [y, m, d] = day.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const zero = number(FIRST);
const dayNames = new Map();
/** The day with a number, as "2026-12-24". */
const dayOf = (n) => { if (!dayNames.has(n)) dayNames.set(n, addDays(FIRST, n)); return dayNames.get(n); };

/** The moment on the player's own clock, in minutes: the day and the time as they saw them, wherever they are later. */
export function minuteOf(date = new Date()) {
  return (Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5) - zero) * MINUTES + date.getHours() * 60 + date.getMinutes();
}

const pad = (n, width) => Math.max(0, Math.round(n)).toString(36).padStart(width, "0");
/** A try as nine letters: when (5), how long (3), how it went (1). */
export function packTry({ at, ms, how }) {
  return pad(Math.min(at, 36 ** 5 - 1), 5) + pad(Math.min(ms / 100, LONGEST), 3) + LETTERS[how];
}

const TRY = /^[0-9a-z]{8}[rwhsl]$/;
/** Nine letters as a try: { at (see minuteOf), day, ms, how, right }, or null. */
export function readTry(s) {
  if (typeof s !== "string" || !TRY.test(s)) return null;
  const at = parseInt(s.slice(0, 5), 36), how = WORDS[s[8]];
  return { at, day: dayOf(Math.floor(at / MINUTES)), ms: parseInt(s.slice(5, 8), 36) * 100, how, right: how === "right" };
}

/** Whether two tries (as readTry gives them) are the same one. */
export const sameTry = (a, b) => a.at === b.at && a.ms === b.ms && a.how === b.how;

/** Tries as one string, and back (what isn't one is left out). */
export const packTries = (tries) => tries.map(packTry).join("");
export function readTries(s) {
  const out = [];
  for (let i = 0; typeof s === "string" && i + WIDTH <= s.length; i += WIDTH) {
    const t = readTry(s.slice(i, i + WIDTH));
    if (t) out.push(t);
  }
  return out;
}
