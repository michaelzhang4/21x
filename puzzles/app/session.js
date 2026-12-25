// The puzzles being solved now: a mixed practice, the ones that were missed, a way through one set, today's share of a
// program, or a level check. Which puzzles those are, where the player is in them and how they went; and all that in a form
// to store, so that a page that's dropped goes on where it was. No DOM here, so the tests can run it in Node.
import { mixed } from "../../coach/app/schedule.js";
import { SAMPLE, checkOf } from "./check.js";
import { isId, packIds, unpackIds } from "./pack.js";
import { Solver } from "./puzzle.js";
import { cycleOf, leftIn, newProgram, shuffled, viewOf, without } from "./program.js";
import { missedIn, sameKey, withoutDoubles } from "./sets.js";
import { middle } from "./stats.js";

export const SIZES = [10, 20, 30, 50];
/** Levels to practise at, by Lichess's ratings for puzzles. */
export const LEVELS = [{ id: "any" }, { id: "easy", to: 1400 }, { id: "medium", from: 1400, to: 1900 }, { id: "hard", from: 1900 }];
const MISSES = { easy: 0.3, medium: 0.6 }; // where there's no rating: the share of players rated 1800 who'd go wrong, up to these

const KINDS = ["mixed", "missed", "set", "program", "check"];
const AGAIN = ["mixed", "missed"]; // in these a missed puzzle is asked once more at the end
const OLD = 0.4;    // of a mixed practice, up to this share is what was missed before
const AT_ONCE = 6;  // sets loaded together for a mixed practice

const id = () => Math.random().toString(36).slice(2, 10).padEnd(8, "0");
const whole = (x) => Number.isInteger(x) && x >= 0;

/** A puzzle's level ("easy", "medium", "hard"), or null when nothing says how hard it is. */
export function levelOf({ rating, miss }) {
  if (rating !== null) return LEVELS.slice(1).find((l) => (!l.from || rating >= l.from) && (!l.to || rating < l.to)).id;
  return miss === null ? null : miss < MISSES.easy ? "easy" : miss < MISSES.medium ? "medium" : "hard";
}

// ---------- A session ----------

const LETTERS = { right: "r", wrong: "w", hint: "h", shown: "s", looked: "l" }, HOW = Object.fromEntries(Object.entries(LETTERS).map(([how, l]) => [l, how]));
const tenths = (ms) => Math.round(ms / 100).toString(36);
/** Whether it was found in the end: with the solution on show it wasn't, and in a level check there's only one move. */
const found = (kind, how) => how !== "shown" && !(kind === "check" && how === "wrong");
/** A result in a few letters: "r9i:3f" (how, how long, how long the first move took), "-" for one that was skipped. */
const packResult = (r) => (!r ? "" : r.skipped ? "-" : `${LETTERS[r.how]}${tenths(r.ms)}:${tenths(r.msFirst)}`);
function readResult(s, item, kind) {
  if (s === "-") return { id: item.puzzle.id, skipped: true, again: item.again };
  const [, letter, ms, msFirst] = /^([rwhsl])([0-9a-z]{1,8}):([0-9a-z]{1,8})$/.exec(s) || [];
  return letter ? { id: item.puzzle.id, how: HOW[letter], right: letter === "r", solved: found(kind, HOW[letter]), ms: parseInt(ms, 36) * 100, msFirst: parseInt(msFirst, 36) * 100, again: item.again } : undefined;
}

export class Session {
  #solver = null; #kept; #end = null;

  /**
   * name: its own, whichever tab it's in; queue: [{ puzzle, set, again }]; ids: the sets it's from; program and cycle: what it's solved
   * for; kept: the puzzle that was on the board when the page was dropped (see Solver); clock: the solver's.
   */
  constructor({ store, name = id(), kind, queue, ids = [], title = "", program = "", cycle = 0, day = store.today, at = 0, results = [], kept = null, clock }) {
    Object.assign(this, { store, name, kind, queue, ids, title, program, cycle, day, at, results, clock });
    this.check = null;
    this.#kept = kept;
    this.#pass();
  }

  get item() { return this.queue[this.at] || null; }
  get over() { return this.at >= this.queue.length; }

  /** A puzzle that can't be put on the board isn't asked. */
  #pass() {
    while (this.item && !this.item.puzzle.sound) { this.queue.splice(this.at, 1); this.results.splice(this.at, 1); }
  }

  /** The try at the puzzle on show: the same one until the next puzzle. */
  get solver() {
    if (!this.#solver && this.item) {
      const { puzzle, set } = this.item;
      this.#solver = new Solver(puzzle, { set, once: this.kind === "check", kept: this.#kept, ...(this.clock ? { clock: this.clock } : {}) });
      this.#kept = null;
    }
    return this.#solver;
  }

  /**
   * The puzzle is over: keep how it went. It counts once, however often this is called. Gives { result, saved, again (it's asked once
   * more at the end), share (that was the last of today's), cycle (that was the last of the cycle), program (that was the last of all) }.
   */
  finish() {
    const { solver, item, store } = this;
    if (!solver || !solver.over) return null;
    if (this.#end) return this.#end;
    const end = { result: solver.result(), saved: true, again: false, share: false, cycle: false, program: false };
    if (!this.results[this.at]) { // (a page that was dropped after this has it already)
      const { how, right, ms, msFirst } = end.result;
      this.results[this.at] = { id: item.puzzle.id, how, right, solved: found(this.kind, how), ms, msFirst, again: item.again };
      // Asked once more a few minutes later it's no proof of anything, so that isn't counted. Nor is a check: it's only the first move.
      if (this.kind !== "check" && !item.again) this.#count(end);
      if (!right && AGAIN.includes(this.kind) && !item.again && this.queue.length - this.at > 2) {
        this.queue.push({ ...item, again: true });
        end.again = true;
      }
      end.saved = this.save();
    }
    this.#end = end;
    return end;
  }

  #count(end) {
    const { store } = this, find = () => store.programs.find((p) => p.id === this.program), day = store.today, before = this.program && find();
    const was = before && viewOf(before, day);
    store.add(this.item.puzzle.id, end.result, { program: this.program, cycle: this.cycle });
    const after = this.program && find();
    if (!after || after === before) return;
    const is = viewOf(after, day);
    end.share = was.toGo > 0 && is.toGo === 0;
    end.cycle = !before.cycles[this.cycle].done && !!after.cycles[this.cycle].done;
    end.program = before.status !== "done" && after.status === "done";
  }

  /** On to the next one: it, or null when that was the last. */
  next() {
    if (this.over) return null;
    if (this.#solver) this.finish(); // (it does nothing while the puzzle isn't over)
    this.results[this.at] ||= { id: this.item.puzzle.id, skipped: true, again: this.item.again };
    this.at++;
    this.#solver = this.#end = this.#kept = null;
    this.#pass();
    if (this.over && this.kind === "check" && !this.check) this.#judge();
    this.save();
    return this.item;
  }

  /** Go on without this one: nothing is counted. */
  skip() { return this.next(); }

  #judge() {
    const results = this.results.filter((r) => r && !r.skipped);
    if (!results.length) return;
    this.check = checkOf({ id: id(), ids: this.ids, title: this.title, day: this.store.today, results });
    this.store.addCheck(this.check);
  }

  /** How it's going: { total, done, right, missed, skipped, ms (the middle time) }. Those asked once more don't change it. */
  get score() {
    const firsts = this.queue.map((x, i) => ({ x, r: this.results[i] })).filter(({ x }) => !x.again), done = firsts.map(({ r }) => r).filter((r) => r && !r.skipped);
    const right = done.filter((r) => r.right).length;
    return { total: firsts.length, done: done.length, right, missed: done.length - right, skipped: firsts.filter(({ r }) => r && r.skipped).length, ms: middle(done.map((r) => r.ms)) };
  }

  /**
   * Whether their place in it would be lost if another session began: they're in the middle of a mixed practice, say, or a level check.
   * (The rest of a set, of what was missed or of a program's share is there to go on with whenever they like.)
   */
  get losable() {
    const { kind, at, queue, results, store } = this, left = queue.filter((x, i) => i >= at && !results[i] && !x.again);
    if (!left.length || !results.some(Boolean)) return false;
    const known = ({ puzzle }) => { const about = store.about(puzzle.id); return !!about && !about.missed; };
    return kind === "mixed" || kind === "check" || (kind === "set" && left.some(known)); // (going through a set once more, say)
  }

  /** Keep where it is, the puzzle on the board too: false if this browser isn't keeping it. */
  save() {
    if (this.over) return this.end();
    this.store.session = this.toJSON();
    return this.store.save();
  }

  /** Leave it for good. */
  end() { return this.store.endSession(this.name); }

  /** Whether another tab has got further with it than this one, or to its end, as far as the store knows (so that has to be read first). */
  overtaken() {
    const { store, name, at, queue, results } = this, kept = store.session;
    if (store.ended.includes(name)) return true;
    // A program's share can be gone on with in a session of its own there: then some of the puzzles that are to come have been solved.
    const program = this.program && store.programs.find((p) => p.id === this.program), cycle = program && program.cycles[this.cycle];
    if (cycle && queue.some(({ puzzle }, i) => i >= at && !results[i] && cycle.tries.has(puzzle.id))) return true;
    const far = (x) => x.at + String(x.results).split(",").filter(Boolean).length; // (solving one, and going on from it: each is a step)
    return !!kept && kept.name === name && far(kept) > far(this.toJSON());
  }

  toJSON() {
    const { name, kind, ids, title, program, cycle, day, at, queue, results } = this;
    return {
      name, kind, ids, title, program, cycle, day, at, queue: packIds(queue.map((x) => x.puzzle.id)), again: queue.flatMap((x, i) => (x.again ? [i] : [])),
      results: queue.map((_, i) => packResult(results[i])).join(",").replace(/,+$/, ""), solver: this.#solver ? this.#solver.toJSON() : this.#kept,
    };
  }
}

/**
 * A new session, in the store (in the place of the one that was there); null if there's nothing in it. first: the puzzle to begin with
 * (its id), if they chose one. If not, and the puzzle they were at when they left the last session is in this one too, it's that one. It
 * still has its wrong moves then: leaving it and coming back another way doesn't make it a new try.
 */
function begin({ store, queue, first = "", ...options }) {
  const { kind, program = "", cycle = 0 } = options, was = store.session;
  // (A level check asks for one move, and a round of a program is a new start.)
  const left = was && was.solver && !was.solver.over && kind !== "check" && (!program || (was.program === program && was.cycle === cycle)) ? was.solver : null;
  const top = queue.find(({ puzzle }) => puzzle.id === (first || (left && left.id)));
  if (!queue.length) return null;
  const session = new Session({ store, ...options, queue: top ? [top, ...queue.filter((x) => x !== top)] : queue, kept: top && left && left.id === top.puzzle.id ? left : null });
  if (session.over) return null;
  session.save();
  return session;
}

const asItem = ({ puzzle, set }) => ({ puzzle, set, again: false });
/** Neighbours from different sets, so that where a puzzle comes from doesn't give it away. */
const spread = (items) => mixed(items, (x) => x.set.id);

// ---------- Which puzzles ----------

/** One from each set in turn, those of a set in their order. */
function inTurn(items) {
  const bySet = new Map();
  for (const x of items) bySet.set(x.set.id, [...(bySet.get(x.set.id) || []), x]);
  const lists = [...bySet.values()], out = [];
  for (let i = 0; out.length < items.length; i++) for (const l of lists) if (i < l.length) out.push(l[i]);
  return out;
}

/**
 * A mixed practice from some sets (ids): what was missed before (up to two in five) and what hasn't been solved yet, a set as often as
 * another however large it is. Only when there's nothing else, those that were right come again, the longest ago first. level: see
 * LEVELS; puzzles of which nothing says how hard they are only fill up.
 */
export async function mixedSession({ sets, store, ids, size = 10, level = "any", random = Math.random, clock }) {
  const index = await sets.index(), day = store.today, infos = index.sets.filter((s) => ids.includes(s.id));
  const fits = ({ puzzle }) => level === "any" || levelOf(puzzle) === level, unknown = ({ puzzle }) => level !== "any" && levelOf(puzzle) === null;
  const chosen = [], taken = new Set(), places = new Set();
  const take = (items, most) => {
    let n = 0;
    for (const x of items) {
      const place = sameKey(x);
      if (n >= most || chosen.length >= size) break;
      if (taken.has(x.puzzle.id) || places.has(place) || !x.puzzle.sound) continue;
      taken.add(x.puzzle.id);
      places.add(place);
      chosen.push(asItem(x));
      n++;
    }
  };

  // What was missed, before today: the longest ago first.
  const missed = missedIn(index, store, ids).filter((x) => store.about(x).last.day < day);
  const old = missed.length ? await sets.find(missed.slice(0, size * 4), { prefer: ids, strict: false }) : new Map();
  const again = missed.map((x) => old.get(x)).filter((x) => x && ids.includes(x.set.id));
  take(again.filter(fits), Math.ceil(size * OLD));

  // What's new. Loading every set for ten puzzles would take long, so it's a few of them at a time, until there's enough.
  const news = (s) => (s.ids ? s.ids.some((x) => !store.all.has(x)) : true);
  const range = LEVELS.find((l) => l.id === level) || LEVELS[0], may = (s) => !s.rating || ((!range.to || s.rating[0] < range.to) && (!range.from || s.rating[2] >= range.from));
  const waiting = shuffled(infos, random).sort((a, b) => Number(news(b) && may(b)) - Number(news(a) && may(a)));
  let loaded = [], failed = null;
  const enough = () => loaded.filter((x) => fits(x) && !store.all.has(x.puzzle.id)).length >= size - chosen.length;
  while (waiting.length && !enough()) {
    const some = await Promise.all(waiting.splice(0, AT_ONCE).map((s) => sets.set(s.id).catch((err) => { failed = err; return null; })));
    loaded = withoutDoubles([...loaded, ...some.filter(Boolean).flatMap((set) => shuffled(set.puzzles, random).map((puzzle) => ({ puzzle, set })))]);
  }
  const fresh = loaded.filter((x) => !store.all.has(x.puzzle.id)), known = loaded.filter((x) => store.all.has(x.puzzle.id)).sort((a, b) => store.about(a.puzzle.id).last.at - store.about(b.puzzle.id).last.at);
  take(inTurn(fresh.filter(fits)), size);
  take(again.filter(fits), size);
  take(inTurn(fresh.filter(unknown)), size);
  take(known.filter(fits), size);
  take([...again, ...known].filter(unknown), size);
  if (!chosen.length && failed) throw failed;
  return begin({ store, kind: "mixed", ids, queue: spread(shuffled(chosen, random)), clock });
}

/** Those still to be got right (see store.missed), the longest ago first. ids: only from these sets. */
export async function missedSession({ sets, store, ids = null, size = 10, clock }) {
  const index = await sets.index(), missed = missedIn(index, store, ids), prefer = ids || [];
  const found = await sets.find(missed.slice(0, size * 2), { prefer, strict: false });
  const queue = missed.map((x) => found.get(x)).filter((x) => x && x.puzzle.sound).slice(0, size).map(asItem);
  return begin({ store, kind: "missed", ids: prefer, queue: spread(queue), clock });
}

/** Through one set. which: "new" (not tried yet), "all", or "missed" (still to be got right); first: the puzzle to begin with (its id). */
export async function setSession({ sets, store, id: setId, which = "new", first = "", shuffled: mix = false, random = Math.random, clock }) {
  const set = await sets.set(setId);
  if (!set) return null;
  const wanted = { new: (p) => !store.all.has(p.id), missed: (p) => { const a = store.about(p.id); return !!a && a.missed; }, all: () => true }[which] || (() => true);
  const puzzles = set.puzzles.filter(wanted);
  return begin({ store, kind: "set", ids: [set.id], title: set.title, first, queue: (mix ? shuffled(puzzles, random) : puzzles).map((puzzle) => asItem({ puzzle, set })), clock });
}

/** The level check: 30 puzzles of some sets at random; only the first move counts. */
export async function checkSession({ sets, store, ids, random = Math.random, clock }) {
  const { items } = await sets.pool(ids), queue = [];
  for (const x of shuffled(items, random)) { if (queue.length === SAMPLE) break; if (x.puzzle.sound) queue.push(asItem(x)); }
  return begin({ store, kind: "check", ids, title: await titleOf(sets, ids), queue, clock });
}

/** What to call some sets together: "The Maroczy Bind", "The Maroczy Bind and 2 more". */
async function titleOf(sets, ids) {
  const index = await sets.index(), titles = index.sets.filter((s) => ids.includes(s.id)).map((s) => s.title);
  return titles.length < 2 ? titles[0] || "" : `${titles[0]} and ${titles.length - 1} more`;
}

// ---------- The program ----------

/**
 * Begin a program: over all the puzzles of some sets, or `size` of them at random. again: the id of an earlier program, to go over the
 * same puzzles once more. The one that was going on is set aside. Null if there's nothing in it.
 */
export async function startProgram({ sets, store, ids = [], size = 0, title = "", again = "", random = Math.random }) {
  const now = store.now(), was = again ? store.programs.find((p) => p.id === again) : null;
  let puzzles, from = ids;
  if (was) {
    from = was.sets;
    const found = await sets.find(was.puzzles, { prefer: from });
    puzzles = was.puzzles.filter((x) => found.has(x));
  } else {
    const { items } = await sets.pool(ids);
    puzzles = shuffled(items.map((x) => x.puzzle.id), random);
    if (size > 0) puzzles = puzzles.slice(0, size);
  }
  if (!puzzles.length) return null;
  return store.addProgram(newProgram({ id: id(), title: title.trim() || (was ? was.title : await titleOf(sets, from)), sets: from, puzzles, day: store.today, touched: now.getTime(), random }));
}

/**
 * What's left of today's share of the program that's going on. more: beyond it, the next share. Null when there's nothing to solve today:
 * no program, days off, or the share is done.
 */
export async function programSession({ sets, store, more = false, clock }) {
  const program = store.program;
  if (!program) return null;
  const found = await sets.find(program.puzzles, { prefer: program.sets }), has = (x) => found.has(x) && found.get(x).puzzle.sound;
  if (!store.program || store.program.id !== program.id) return null; // (set aside while they were loading)
  // (Whether a move is legal takes time to find out, so only those that are next are looked at.)
  const gone = new Set(program.puzzles.filter((x) => !found.has(x) || (program.gone.includes(x) && !has(x))));
  for (;;) {
    const p = without(store.program, gone, store.today, store.now().getTime()), view = viewOf(p, store.today);
    store.replaceProgram(store.program, p);
    if (view.phase !== "on" && view.phase !== "late") return null;
    const next = leftIn(p).slice(0, view.toGo || (more ? Math.max(1, view.share) : 0)), bad = next.filter((x) => !has(x));
    if (bad.length) { for (const x of bad) gone.add(x); continue; }
    return begin({ store, kind: "program", ids: p.sets, title: p.title, program: p.id, cycle: cycleOf(p), queue: next.map((x) => asItem(found.get(x))), clock });
  }
}

// ---------- After a reload ----------

/** The session that was going on, where it was; null if there's none, or nothing's left of it. */
export async function keptSession({ sets, store, clock }) {
  const kept = store.session;
  if (!kept) return null;
  const over = () => { store.session = null; store.save(); return null; };
  const names = unpackIds(kept.queue), ids = (Array.isArray(kept.ids) ? kept.ids : []).filter(isId), solver = kept.solver && typeof kept.solver === "object" ? kept.solver : null;
  if (!KINDS.includes(kept.kind) || !names.length || !whole(kept.at)) return over();
  if (kept.kind === "program") {
    // Another day has a share of its own; and the program may have gone on, or be over.
    const p = store.program;
    if (!p || p.id !== kept.program || cycleOf(p) !== kept.cycle || p.cycles[cycleOf(p)].done) return over();
    if (kept.day !== store.today) return (await programSession({ sets, store, clock })) || over();
  }
  const there = await sets.find(names, { prefer: ids }), again = new Set(Array.isArray(kept.again) ? kept.again : []);
  const results = typeof kept.results === "string" ? kept.results.split(",") : [];
  const all = names.map((x, i) => ({ item: there.has(x) ? { ...asItem(there.get(x)), again: again.has(i) } : null, i })).filter((x) => x.item)
    .map(({ item, i }) => ({ item, i, result: readResult(results[i] || "", item, kept.kind) }));
  // Another tab may have solved some of them for the program meanwhile.
  const solved = kept.kind === "program" ? store.program.cycles[kept.cycle].tries : new Map();
  const left = all.filter(({ item, i, result }) => result || i === kept.at || !solved.has(item.puzzle.id));
  let at = left.findIndex(({ i }) => i >= kept.at);
  if (at < 0) return over();
  const here = left[at].i === kept.at && solver && solver.id === left[at].item.puzzle.id ? solver : null;
  // The puzzle on the board was over: they may still be looking at it. Without it (it's gone), on to the first that isn't solved.
  if (left[at].result && !here) at = left.findIndex(({ result }, i) => i >= at && !result);
  if (at < 0) return over();
  const session = new Session({
    store, ...(typeof kept.name === "string" ? { name: kept.name } : {}), kind: kept.kind, ids, title: typeof kept.title === "string" ? kept.title : "", program: typeof kept.program === "string" ? kept.program : "",
    cycle: whole(kept.cycle) ? kept.cycle : 0, day: typeof kept.day === "string" ? kept.day : store.today, at, queue: left.map((x) => x.item), results: left.map((x) => x.result), kept: here, clock,
  });
  return session.over ? over() : session;
}
