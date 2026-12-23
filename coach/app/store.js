// What the course remembers about you, in this browser's local storage under its own keys (the rest of the app keeps
// "maia-offline/v1"): settings, where you are in each lesson, every question's record (see schedule.js), and the
// game being played out. Whatever is stored, or comes in from a file, is checked field by field, so lost or odd
// data costs at most itself. No DOM here, so the tests can run it in Node.
import { addDays, today } from "./schedule.js";

export const PREFIX = "maia-coach/";
const APP_KEY = "maia-offline/v1"; // the app's own store: only read, for its board colours and sounds
const SHARED = ["theme", "dots", "sound", "style"]; // settings that are the app's, when it hands them over
export const THEMES = ["wood", "green", "blue"];
export const LEVELS = [1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500];
const DEFAULTS = { theme: "wood", dots: true, sound: true, full: false, level: 2000, style: "human" };

const object = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);
const count = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);
const isDay = (x) => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x));
const word = (x, max = 200) => (typeof x === "string" ? x.slice(0, max) : "");
const isUci = (x) => typeof x === "string" && /^[a-h][1-8][a-h][1-8][nbrq]?$/.test(x);
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };

function cleanSettings(raw, base) {
  const s = object(raw) || {};
  return {
    theme: THEMES.includes(s.theme) ? s.theme : base.theme,
    dots: typeof s.dots === "boolean" ? s.dots : base.dots,
    sound: typeof s.sound === "boolean" ? s.sound : base.sound,
    full: typeof s.full === "boolean" ? s.full : base.full, // answers with every part open
    level: LEVELS.includes(s.level) ? s.level : base.level,
    style: ["human", "top"].includes(s.style) ? s.style : base.style,
  };
}

function cleanItem(raw) {
  const e = object(raw);
  if (!e || !word(e.ch) || !word(e.le)) return null;
  const log = (Array.isArray(e.log) ? e.log : []).map(object).filter((a) => a && isDay(a.day) && ["missed", "partly", "got"].includes(a.rating))
    .map((a) => ({ day: a.day, move: isUci(a.move) ? a.move : null, idea: word(a.idea, 1000), rating: a.rating, hints: count(a.hints) })).slice(-5);
  const out = {
    ch: word(e.ch), le: word(e.le), kind: e.kind === "practice" ? "practice" : "ask",
    pat: (Array.isArray(e.pat) ? e.pat : []).map((p) => word(p)).filter(Boolean),
    seen: Math.max(count(e.seen), log.length), got: count(e.got), partly: count(e.partly), missed: count(e.missed), streak: count(e.streak),
    last: isDay(e.last) ? e.last : log.length ? log[log.length - 1].day : null, moved: isDay(e.moved) ? e.moved : null, log,
  };
  if (!out.seen || !out.last) return null;
  out.due = isDay(e.due) ? e.due : addDays(out.last, 1);
  return out;
}

function cleanLesson(raw) {
  const l = object(raw);
  if (!l) return null;
  return { step: count(l.step), done: isDay(l.done) ? l.done : null, last: isDay(l.last) ? l.last : isDay(l.done) ? l.done : today() };
}

const cleanAll = (raw, clean) => Object.fromEntries(Object.entries(object(raw) || {}).map(([k, v]) => [k, clean(v)]).filter(([, v]) => v));

/** Progress as stored or exported, with everything that isn't right left out: { lessons, items }. */
export const cleanProgress = (raw) => ({ lessons: cleanAll(raw && raw.lessons, cleanLesson), items: cleanAll(raw && raw.items, cleanItem) });

export class Store {
  /**
   * storage: localStorage, or anything like it (or null: nothing is kept). sample: the sample lessons' own progress.
   * shared: the app's settings. The board's colours, the dots, the sounds and how Maia picks its moves are then the same
   * in both: read from there and written there (the app keeps them).
   */
  constructor(storage, { sample = false, shared = null } = {}) {
    this.storage = storage;
    this.shared = shared;
    this.key = `${PREFIX}${sample ? "sample/" : ""}v1`;
    this.load();
  }

  get(key) { try { return this.storage ? this.storage.getItem(key) : null; } catch { return null; } }
  set(key, value) { try { if (this.storage) this.storage.setItem(key, value); return true; } catch { return false; } } // full, or private mode

  load() {
    const text = this.get(this.key);
    let raw = object(parse(text));
    if (text && !raw) {
      // Damaged: keep it aside in case it can be mended, and go on from the last good copy.
      this.set(`${this.key}.damaged`, text);
      raw = object(parse(this.get(`${this.key}.backup`)));
    }
    const app = object(object(parse(this.get(APP_KEY)))?.settings) || {};
    this.settings = cleanSettings(raw && raw.settings, cleanSettings({ theme: app.theme, dots: app.dots, sound: app.sound, style: app.style }, DEFAULTS));
    const { shared } = this;
    if (shared) for (const key of SHARED) Object.defineProperty(this.settings, key, { enumerable: true, get: () => shared[key], set: (v) => { shared[key] = v; } });
    Object.assign(this, cleanProgress(raw));
    this.maps = [...new Set((raw && Array.isArray(raw.maps) ? raw.maps : []).map((id) => word(id)).filter(Boolean))].slice(0, 200); // chapters whose plan map they asked for early
    this.game = object(raw && raw.game); // checked when it's opened (see play.js)
    this.saved = raw ? word(raw.saved) : "";
  }

  save() {
    const day = today();
    if (this.saved && this.saved !== day) this.set(`${this.key}.backup`, this.get(this.key)); // yesterday's, once a day
    this.saved = day;
    return this.set(this.key, JSON.stringify({ v: 1, saved: day, settings: this.settings, lessons: this.lessons, items: this.items, maps: this.maps, game: this.game }));
  }

  /** The progress as a file's text. */
  exportText() {
    return JSON.stringify({ app: "maia-coach", kind: "coach-progress", version: 1, exported: new Date().toISOString(), lessons: this.lessons, items: this.items });
  }

  /** Read an exported file: { lessons, items } or null if it isn't one. */
  static readExport(text) {
    const raw = object(parse(text));
    return raw && raw.kind === "coach-progress" ? cleanProgress(raw) : null;
  }

  /** Merge progress from a file: for each question and lesson the more recent record wins. */
  merge({ lessons, items }) {
    for (const [k, e] of Object.entries(items)) {
      const mine = this.items[k];
      if (!mine || e.last > mine.last || (e.last === mine.last && e.seen > mine.seen)) this.items[k] = e;
    }
    for (const [k, l] of Object.entries(lessons)) {
      const mine = this.lessons[k];
      if (!mine) this.lessons[k] = l;
      else this.lessons[k] = { step: Math.max(mine.step, l.step), done: [mine.done, l.done].filter(Boolean).sort()[0] || null, last: mine.last > l.last ? mine.last : l.last };
    }
    return this.save();
  }

  clearProgress() {
    this.lessons = {};
    this.items = {};
    this.maps = [];
    this.game = null;
    return this.save();
  }
}
