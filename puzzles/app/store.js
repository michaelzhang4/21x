// What the puzzles remember, in this browser's local storage under a key of their own (the rest of the app keeps
// "maia-offline/v1", the course "maia-coach/..."): how every puzzle went, the programs with each cycle's results, the
// player's own sets, the level checks, what was chosen on the screens, and the puzzles being solved now. Whatever is
// stored, or comes in from a file, is checked field by field, so lost or odd data costs at most itself.
// No DOM here, so the tests can run it in Node.
//
// Room: the storage holds about 5 MB for the whole site (half that many letters in some browsers), so everything is
// written small (see pack.js). Two years of thirty puzzles a day, with eight programs, come to half a million letters.
import { today } from "../../js/library.js";
import { readCheck } from "./check.js";
import { isId, minuteOf, packTries, packTry, readTries, readTry, sameTry, slugOf } from "./pack.js";
import { YOURS, plainPuzzle, readSet } from "./puzzle.js";
import { keepTry, mergePrograms, nextCycle, packProgram, readProgram, resetDeadline, stop, takeUp } from "./program.js";

export const KEY = "maia-puzzles/v1";
/** How much room the player's own sets may take together, in letters: a puzzle takes 200 to 400 of them. */
export const MOST = 400000;
const COPY = 800000; // the most that's kept twice (see save), so that the rest of the app has room too
const TRIES = 30;    // kept for a puzzle outside the programs: the last ones
const CHECKS = 200;  // level checks kept
const CHOICES = 60;  // and what was chosen on the screens
const ENDED = 20;    // sessions that are over, by name

const object = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);
const list = (x) => (Array.isArray(x) ? x : []);
const text = (x, most = 200) => (typeof x === "string" ? x.trim().slice(0, most) : "");
const stamp = (x) => (Number.isFinite(x) && x > 0 && x < 1e14 ? Math.floor(x) : 0);
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };
const nothing = () => ({ log: new Map(), programs: [], sets: [], checks: [], removed: {}, since: 0 });

// ---------- What's stored, read and written ----------

/** The same tries once, in the order they were made, the last so many. */
function inOrder(tries, most = Infinity) {
  let out = tries;
  if (!tries.every((t, i) => !i || t.at > tries[i - 1].at)) { // (they nearly always are, and there can be tens of thousands of them)
    const sorted = [...tries].sort((a, b) => a.at - b.at);
    out = sorted.filter((t, i) => { for (let k = i - 1; k >= 0 && sorted[k].at === t.at; k--) if (sameTry(sorted[k], t)) return false; return true; });
  }
  return out.length > most ? out.slice(-most) : out;
}

/** { "lichess_": { "EEAVF": "tries" } } as a Map(puzzle id -> its tries). */
function readLog(raw) {
  const out = new Map();
  for (const [head, group] of Object.entries(object(raw) || {})) {
    for (const [rest, tries] of Object.entries(object(group) || {})) {
      const id = head + rest, read = isId(id) ? inOrder(readTries(tries), TRIES) : [];
      if (read.length) out.set(id, read);
    }
  }
  return out;
}

// It's all written down after every puzzle. A puzzle's list of tries, and a program, is never changed in place, so what was
// packed once is still right.
const packed = new WeakMap();
const once = (what, pack) => { if (!packed.has(what)) packed.set(what, pack(what)); return packed.get(what); };

function packLog(log) {
  const out = {};
  for (const [id, tries] of log) {
    const cut = id.indexOf("_") + 1;
    (out[id.slice(0, cut)] ||= {})[id.slice(cut)] = once(tries, packTries);
  }
  return out;
}

/** One of the player's own sets as it's stored: like a set's file, with nothing in it that goes without saying. */
function plainSet(raw) {
  const set = object(raw) && readSet(raw, { own: true });
  if (!set) return null;
  return {
    id: set.id, title: set.title.slice(0, 80), ...(set.blurb ? { blurb: set.blurb } : {}), kind: set.kind, ...(set.side ? { side: set.side } : {}),
    ...(set.source ? { source: set.source } : {}), made: stamp(raw.made), puzzles: set.puzzles.map(plainPuzzle),
  };
}

/** Whether two sets have the same puzzles in them. What they're called doesn't tell: the id comes from the title, and two devices can each have a "My set". */
const alike = (a, b) => a.puzzles.length === b.puzzles.length && a.puzzles.every((p, i) => { const q = b.puzzles[i]; return p.id === q.id && p.fen === q.fen && p.moves === q.moves; });
/** A set's id without the number it was given when that was taken. */
const stem = (id) => id.replace(/-\d+$/, "");

const newestFirst = (a, b) => (a.started < b.started ? 1 : a.started > b.started ? -1 : b.touched - a.touched);

/** The programs in their order, and only one of them going on: the one that was touched last. */
function tidy(programs) {
  const going = programs.filter((p) => p.status === "active").sort((a, b) => b.touched - a.touched)[0];
  return programs.map((p) => (p.status === "active" && p !== going ? { ...p, status: "stopped" } : p)).sort(newestFirst);
}

const byId = (items) => { const seen = new Set(); return items.filter((x) => x && !seen.has(x.id) && seen.add(x.id)); };

/** What's stored or in a file, with everything that isn't right left out. */
function readData(raw) {
  const r = object(raw) || {};
  return {
    log: readLog(r.tries), programs: tidy(byId(list(r.programs).map(readProgram))), sets: byId(list(r.sets).map(plainSet)),
    checks: byId(list(r.checks).map(readCheck)).slice(-CHECKS),
    removed: Object.fromEntries(Object.entries(object(r.removed) || {}).filter(([id, at]) => id !== "__proto__" && stamp(at)).slice(-100)), since: stamp(r.since),
  };
}

const packData = ({ log, programs, sets, checks }) => ({ tries: packLog(log), programs: programs.map((p) => once(p, packProgram)), sets, checks });

/** The choices made on the screens: words, numbers, yes or no, and lists of words. */
function readChoices(raw) {
  const fine = (x) => typeof x === "boolean" || Number.isFinite(x) || (typeof x === "string" && x.length <= 500);
  const clean = (x) => (Array.isArray(x) ? x.filter((y) => typeof y === "string" && y.length <= 200).slice(0, 200) : fine(x) ? x : undefined);
  return Object.fromEntries(Object.entries(object(raw) || {}).map(([k, v]) => [k, clean(v)]).filter(([k, v]) => k !== "__proto__" && v !== undefined).slice(0, CHOICES));
}

/** The sessions that came to their end, by name: another tab may have one of them still, and it isn't to be gone on with there. */
const readEnded = (raw) => list(raw && raw.ended).filter((x) => typeof x === "string" && x.length <= 20).slice(-ENDED);

/** The day a puzzle was missed that hasn't been got right since, or null. Right on the same day doesn't count: the answer was still in mind. */
function owedSince(tries) {
  let day = null;
  for (const t of tries) if (!t.right) day = t.day; else if (day !== null && t.day > day) day = null;
  return day;
}

// ---------- The store ----------

export class Store {
  #text = null; // what's in the storage as far as this tab knows
  #stored = null; // and the session in it

  /** storage: localStorage, or anything like it (or null: nothing is kept). now: the time, for the tests. */
  constructor(storage, { now = () => new Date() } = {}) {
    this.storage = storage;
    this.now = now;
    this.key = KEY;
    this.load();
  }

  get today() { return today(this.now()); }
  #get(key) { try { return this.storage ? this.storage.getItem(key) : null; } catch { return null; } }
  #set(key, value) { try { if (!this.storage) return false; this.storage.setItem(key, value); return true; } catch { return false; } } // blocked, or full
  #drop(key) { try { if (this.storage) this.storage.removeItem(key); } catch { /* blocked */ } }

  /** Read what's stored. (Also when another tab has changed it.) */
  load() {
    const stored = this.#get(this.key);
    if (this.keeping === false) { // what's here couldn't be written down: add to it rather than lose it
      if (stored && stored !== this.#text) { this.#text = stored; this.#takeOver(object(parse(stored))); }
      return;
    }
    if (this.log && stored === this.#text) return; // nothing has changed
    let raw = object(parse(stored));
    if (stored && !raw) {
      // Damaged: keep it aside in case it can be mended, and go on from the last good copy.
      this.#set(`${this.key}.damaged`, stored);
      raw = object(parse(this.#get(`${this.key}.backup`)));
    }
    this.#text = stored;
    this.#hold(readData(raw));
    this.choices = readChoices(raw && raw.choices);
    this.session = this.#stored = object(raw && raw.session); // checked when it's gone on with (see session.js)
    this.ended = readEnded(raw);
    this.saved = raw ? text(raw.saved, 10) : "";
  }

  #hold({ log, programs, sets, checks, removed, since }) {
    Object.assign(this, { log, programs, sets, checks, removed, since });
    this.#sort();
  }

  /** Every puzzle's tries, in the programs and outside of them, in order: Map(id -> [try]). */
  #sort() {
    const all = new Map(this.log), more = new Set();
    for (const p of this.programs) {
      for (const { tries } of p.cycles) for (const [id, t] of tries) { if (more.has(id)) all.get(id).push(t); else { all.set(id, [...(all.get(id) || []), t]); more.add(id); } }
    }
    for (const id of more) if (all.get(id).length > 1) all.set(id, inOrder(all.get(id)));
    this.all = all;
  }

  /** Write it all down: false if this browser isn't keeping it. */
  save() {
    const found = this.#get(this.key), day = this.today;
    if (found && found !== this.#text) this.#takeOver(object(parse(found)));
    if (found && this.saved && this.saved !== day && object(parse(found))) { // yesterday's, once a day
      if (found.length <= COPY) this.#set(`${this.key}.backup`, found); else this.#drop(`${this.key}.backup`);
    }
    this.saved = day;
    const written = JSON.stringify({
      v: 1, saved: day, since: this.since, ...packData(this), choices: readChoices(this.choices), session: this.session, ended: this.ended, removed: this.removed,
    });
    let kept = this.#set(this.key, written);
    // No room: what's new is worth more than yesterday's copy.
    if (!kept && this.#get(`${this.key}.backup`) !== null) { this.#drop(`${this.key}.backup`); kept = this.#set(this.key, written); }
    if (kept) { this.#text = written; this.#stored = this.session; }
    this.keeping = kept;
    return kept;
  }

  /** Another tab has written something since this one read it: what's in it and not here comes over. */
  #takeOver(raw) {
    if (!raw) return;
    this.ended = [...new Set([...readEnded(raw), ...this.ended])].slice(-ENDED);
    // The session is as they left it, if it wasn't touched here, or is over there.
    if (this.session === this.#stored || (this.session && this.ended.includes(this.session.name))) this.session = this.#stored = object(raw.session);
    const theirs = readData(raw), since = Math.max(theirs.since, this.since);
    // Forgotten in one of them is forgotten: what was there before is not brought back by the other.
    const late = (data) => (data.since === since ? data : {
      ...data, log: new Map([...data.log].map(([id, tries]) => [id, tries.filter((t) => t.at >= minuteOf(new Date(since)))]).filter(([, tries]) => tries.length)),
      programs: data.programs.filter((p) => p.touched > since), checks: data.checks.filter((c) => c.day >= today(new Date(since))),
    });
    const mine = late({ log: this.log, programs: this.programs, sets: this.sets, checks: this.checks, removed: this.removed, since: this.since });
    const removed = { ...theirs.removed };
    for (const [id, at] of Object.entries(this.removed)) removed[id] = Math.max(at, removed[id] || 0);
    const there = (id, at) => !(removed[id] >= at), left = (sets) => sets.filter((s) => there(s.id, s.made));
    this.#hold({ ...mine, sets: left(mine.sets), removed, since });
    this.#add({ ...late(theirs), sets: left(theirs.sets) });
    for (const p of this.programs.filter((x) => !there(x.id, x.touched))) this.#letGo(p); // (the other tab may have solved some more in it)
    this.programs = tidy(this.programs);
    this.#sort();
  }

  /** Take a program out. How its puzzles went stays, by puzzle. */
  #letGo(p) {
    for (const { tries } of p.cycles) for (const [puzzle, t] of tries) this.#log(puzzle, t);
    this.programs = this.programs.filter((x) => x !== p);
  }

  /** The set here that's the same as one from elsewhere (it may have another id here, see #add), or undefined. */
  #same(set) { return this.sets.find((s) => s.id === set.id && alike(s, set)) || this.sets.find((s) => stem(s.id) === stem(set.id) && alike(s, set)); }

  /** What a set from elsewhere is called here: { id, title }. If another one has its id, it gets a number, and if need be one behind its title too. */
  #named({ id, title }) {
    const { sets, removed } = this, has = (key, x) => sets.some((s) => s[key] === x);
    if (!has("id", id)) return { id, title };
    const free = (is, name) => { let n = 2; while (is(name(n))) n++; return name(n); };
    return {
      id: free((x) => has("id", x) || removed[x], (n) => `${stem(id)}-${n}`),
      title: has("title", title) ? free((x) => has("title", x), (n) => `${title.slice(0, 74)} ${n}`) : title,
    };
  }

  /** Add other data to this: { tries, programs, sets, checks }, how much of it was new. */
  #add({ log, programs, sets, checks }) {
    const news = { tries: 0, programs: 0, sets: 0, checks: 0 }, before = this.#tried(), known = sets.map((s) => this.#same(s)), called = new Map(); // (their id -> the one here, if that's another)
    sets.forEach((s, i) => {
      const { id, title } = known[i] || this.#named(s);
      if (id !== s.id) called.set(s.id, id);
      if (!known[i]) { this.sets = [...this.sets, { ...s, id, title }]; news.sets++; }
    });
    if (called.size) { // what belongs to it follows
      const here = (ids) => ids.map((id) => called.get(id) || id);
      programs = programs.map((p) => ({ ...p, sets: here(p.sets) }));
      checks = checks.map((c) => ({ ...c, ids: here(c.ids) }));
    }
    for (const [id, tries] of log) this.#log(id, ...tries);
    for (const p of programs) {
      const mine = this.programs.find((x) => x.id === p.id), both = mine && mergePrograms(mine, p);
      if (!mine) { this.programs = [...this.programs, p]; news.programs++; continue; }
      this.programs = this.programs.map((x) => (x === mine ? both : x));
      // A puzzle solved in both copies counts once in the program, the first time. The other one is kept by itself.
      for (const copy of [mine, p]) copy.cycles.forEach(({ tries }, i) => { for (const [id, t] of tries) if (both.cycles[i] && !sameTry(both.cycles[i].tries.get(id) || t, t)) this.#log(id, t); });
    }
    for (const c of checks) if (!this.checks.some((x) => x.id === c.id)) { this.checks = [...this.checks, c]; news.checks++; }
    this.checks = this.checks.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0)).slice(-CHECKS);
    this.programs = tidy(this.programs);
    this.#sort();
    news.tries = this.#tried() - before;
    return news;
  }

  #tried() { let n = 0; for (const tries of this.all.values()) n += tries.length; return n; }
  /** Keep tries that don't belong to a program. */
  #log(id, ...tries) { this.log.set(id, inOrder([...(this.log.get(id) || []), ...tries], TRIES)); }

  // ---------- Puzzles ----------

  /**
   * Keep how a puzzle went: { how, ms }. program: the id of the program it was solved for, and cycle, the number of its cycle; it
   * counts there if that's still the one that's going on, and otherwise as a puzzle by itself. (Saving is up to the caller.)
   */
  add(id, { how, ms }, { program = "", cycle = -1 } = {}) {
    const now = this.now(), t = readTry(packTry({ at: minuteOf(now), ms, how }));
    const p = program ? this.programs.find((x) => x.id === program) : null, on = p && p.cycles[cycle] && !(p.cycles[cycle + 1] && p.cycles[cycle + 1].began);
    const after = on ? keepTry(p, id, t, now.getTime()) : p;
    if (after && after !== p) this.programs = this.programs.map((x) => (x === p ? after : x));
    else this.#log(id, t);
    this.all.set(id, inOrder([...(this.all.get(id) || []), t]));
    return after || null;
  }

  /** What happened with a puzzle: { n (tries), right (how many of them right first time), last (the last try), missed (still to be got right) }, or null. */
  about(id) {
    const tries = this.all.get(id);
    return tries ? { n: tries.length, right: tries.filter((t) => t.right).length, last: tries[tries.length - 1], missed: owedSince(tries) !== null } : null;
  }

  /** The puzzles still to be got right (ids): from a miss until they're right first time on a later day. The longest ago first. */
  missed() {
    return [...this.all].filter(([, tries]) => owedSince(tries) !== null).map(([id, tries]) => ({ id, at: tries[tries.length - 1].at }))
      .sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1)).map(({ id }) => id);
  }

  // ---------- Programs ----------

  /** The program that's going on, or null. */
  get program() { return this.programs.find((p) => p.status === "active") || null; }

  /** A new program. The one that was going on is set aside. */
  addProgram(program) {
    this.programs = tidy([program, ...this.programs.map((p) => stop(p, program.touched - 1))]);
    this.#sort();
    this.save();
    return program;
  }

  /** Put a program in the place of its earlier self: whether that changed anything. */
  replaceProgram(before, after) {
    if (!before || after === before) return false;
    this.programs = tidy(this.programs.map((p) => (p.id === before.id ? after : p)));
    this.save();
    return true;
  }

  get #stamp() { return this.now().getTime(); }
  nextCycle(random = Math.random) { const p = this.program; return !!p && this.replaceProgram(p, nextCycle(p, { day: this.today, touched: this.#stamp, random })); }
  resetDeadline() { const p = this.program; return !!p && this.replaceProgram(p, resetDeadline(p, this.today, this.#stamp)); }
  stopProgram() { const p = this.program; return !!p && this.replaceProgram(p, stop(p, this.#stamp)); }

  /** Go on with a program that was set aside; the one that was going on is, then. */
  takeUp(id) {
    const p = this.programs.find((x) => x.id === id), after = p && takeUp(p, this.today, this.#stamp);
    if (!p || after === p) return false;
    this.programs = this.programs.map((x) => (x === p ? x : stop(x, this.#stamp - 1)));
    return this.replaceProgram(p, after);
  }

  /** Take a program off the list. How its puzzles went is still remembered, by puzzle. */
  removeProgram(id) {
    const p = this.programs.find((x) => x.id === id);
    if (!p) return false;
    this.#letGo(p);
    this.removed[id] = this.#stamp;
    this.#sort();
    this.save();
    return true;
  }

  // ---------- The player's own sets ----------

  /** How much of the room for own sets is taken: { used, most }, in letters. */
  room() { return { used: this.sets.reduce((n, s) => n + JSON.stringify(s).length, 0), most: MOST }; }

  /** Of some sets, those that are here already or that there's room for, taken in their order. */
  fitting(sets) {
    const { used, most } = this.room();
    let room = most - used;
    return sets.filter((s) => {
      if (this.#same(s)) return true;
      const size = JSON.stringify(s).length;
      if (size > room) return false;
      room -= size;
      return true;
    });
  }

  /** Keep a set of the player's own (see readText in parse.js): { id, why: "" }, or { id: null, why } (in words) if that can't be. id: to keep the one it has. */
  addSet({ id = "", title = "", blurb = "", kind = "tactics", side = "", source = null, puzzles = [] }) {
    const name = text(title, 80) || "My set", slug = slugOf(name) || "set";
    let free = isId(id) ? id : `${YOURS.id}-${slug}`;
    for (let n = 2; this.sets.some((s) => s.id === free); n++) free = `${YOURS.id}-${slug}-${n}`;
    const set = plainSet({ id: free, title: name, blurb, kind, side, source, made: this.#stamp, puzzles });
    if (!set) return { id: null, why: "There are no puzzles in it." };
    if (!this.fitting([set]).length) {
      return { id: null, why: this.sets.length ? "There isn't room for it beside your other sets. Remove one of them, or keep fewer puzzles." : "That's too much for this browser to keep. Take fewer puzzles." };
    }
    this.sets = [...this.sets, set];
    delete this.removed[free];
    if (this.save() || !this.storage) return { id: free, why: "" };
    this.sets = this.sets.filter((s) => s !== set);
    return { id: null, why: "This browser has no room left for it." };
  }

  renameSet(id, title) {
    const set = this.sets.find((s) => s.id === id), name = text(title, 80);
    if (!set || !name) return false;
    this.sets = this.sets.map((s) => (s === set ? { ...s, title: name } : s));
    this.save();
    return true;
  }

  removeSet(id) {
    if (!this.sets.some((s) => s.id === id)) return false;
    this.sets = this.sets.filter((s) => s.id !== id);
    this.removed[id] = this.#stamp;
    this.save();
    return true;
  }

  // ---------- Level checks, files, forgetting ----------

  addCheck(check) {
    this.checks = [...this.checks.filter((c) => c.id !== check.id), check].slice(-CHECKS);
    return this.save();
  }

  /** A session is over, or left for good: no tab is to go on with it. (If it's another one that's stored, from another tab, that stays.) */
  endSession(name) {
    if (this.session && (this.session.name || name) === name) this.session = null;
    this.ended = [...this.ended.filter((x) => x !== name), name].slice(-ENDED);
    return this.save();
  }

  /** How much is stored, in letters, with yesterday's copy. */
  size() { return [this.key, `${this.key}.backup`, `${this.key}.damaged`].reduce((n, key) => n + (this.#get(key) || "").length, 0); }

  /** Everything as a file's text. */
  exportText() {
    return JSON.stringify({ app: "maia-puzzles", kind: "puzzles-progress", version: 1, exported: this.now().toISOString(), ...packData(this) });
  }

  /** Read such a file: what's in it (see readData), or null if it isn't one. */
  static readExport(file) {
    const raw = object(parse(file));
    return raw && raw.kind === "puzzles-progress" ? readData(raw) : null;
  }

  /** The same from something that has the form of such a file already. */
  static read(raw) { return readData(raw); }

  /** The same again, but kept nowhere: to try out what a merge would do. */
  copy() {
    const copy = new Store(null, { now: this.now });
    copy.#hold(readData(packData(this)));
    return copy;
  }

  /**
   * Add what's in a file (or came from Chessbird): { tries, programs, sets, checks }, how much of it was new. Nothing here is lost, and
   * nothing is counted twice, however often it's added.
   */
  merge(data) {
    const stampNow = this.#stamp;
    // What was taken off the list here and is in the file is wanted again. Own sets come in as long as there's room.
    const sets = this.fitting(data.sets).map((s) => (this.removed[s.id] ? { ...s, made: stampNow } : s));
    const programs = data.programs.map((p) => (this.removed[p.id] ? { ...p, touched: stampNow } : p));
    for (const { id } of [...sets, ...programs]) delete this.removed[id];
    // A program that's going on here goes on: one from the file doesn't push it aside.
    const going = this.program;
    const news = this.#add({ ...data, sets, programs: programs.map((p) => (going && p.id !== going.id && p.status === "active" ? { ...p, status: "stopped" } : p)) });
    this.save();
    return { ...news, left: data.sets.length - sets.length };
  }

  /** Forget everything that was done here. The player's own sets stay, unless they're to go too. */
  clear({ sets = false } = {}) {
    const found = this.#get(this.key);
    if (found && found !== this.#text) this.#takeOver(object(parse(found))); // (a set that another tab has just added)
    const removed = { ...this.removed };
    if (sets) for (const s of this.sets) removed[s.id] = this.#stamp;
    this.#hold({ ...nothing(), sets: sets ? [] : this.sets, removed, since: this.#stamp });
    this.session = null;
    this.ended = [];
    // Not a copy of it is left, so what's there now goes first: saving would make it yesterday's backup.
    for (const key of [`${this.key}.backup`, `${this.key}.damaged`, this.key]) this.#drop(key);
    return this.save();
  }
}
