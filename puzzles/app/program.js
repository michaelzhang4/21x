// The Woodpecker Method: the same puzzles over and over, faster each time. A program has four cycles, of 7, 4, 2 and 1 days,
// with a day off between them; every cycle is all of the puzzles again, in an order of its own, so that it's the pattern
// that's learnt and not the sequence. This says where a program stands and what today's share is, and takes it further.
// No DOM here, so the tests can run it in Node.
//
// Everything goes by the days on the player's own calendar, never by hours: midnight, a clock that's put forward or a
// journey can't cut a day short. A cycle of 7 days begun on a Thursday is in time until the end of the Thursday after, and
// one that's finished on a Monday, with a day off, lets the next begin on the Tuesday. The shares are planned for the 7 days,
// so there's one to spare at the end (it may have begun late in the evening); whoever misses a day has that one for it.
//
// A program: {
//   id, title, sets (ids), puzzles (ids, as they were drawn), gone (those that aren't in the sets any more),
//   status ("active", "done", "stopped": set aside), started (day), touched (when it last changed, in ms),
//   cycles: [{ days, rest, seed (its order), began, from (the day its deadline counts from), due, done (days, or null),
//     resets (how often the deadline was put off), tries: Map(puzzle id -> how it went, see pack.js) }]
// }
// It's never changed in place: whatever changes one gives a new one.
import { addDays, today } from "../../js/library.js";
import { daysBetween } from "../../coach/app/schedule.js";
import { isId, packIds, packTry, readTry, unpackIds } from "./pack.js";

export const PLAN = [{ days: 7, rest: 1 }, { days: 4, rest: 1 }, { days: 2, rest: 1 }, { days: 1, rest: 0 }];
const STATES = ["active", "done", "stopped"];
const A_LOT = 30; // a share of up to so many isn't too much, however few it would have been without the days that were missed

// ---------- Order ----------

/** Numbers from 0 to 1 that look random but are always the same for a seed (mulberry32). */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The same list in a random order. */
export function shuffled(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const newSeed = (random) => 1 + Math.floor(random() * 0x7ffffffe);

/** The puzzles of a cycle in its order (all of them, solved or not). Seed 0: as they were drawn. */
export const orderOf = (program, cycle = cycleOf(program)) => {
  const { seed } = program.cycles[cycle];
  return seed ? shuffled(program.puzzles, seeded(seed)) : program.puzzles;
};

// ---------- Beginning ----------

const begin = (c, day, seed) => ({ ...c, seed, began: day, from: day, due: addDays(day, c.days) });

/** A program over these puzzles (ids), its first cycle begun. */
export function newProgram({ id, title = "", sets = [], puzzles, day = today(), touched = Date.now(), random = Math.random, plan = PLAN }) {
  const cycles = plan.map(({ days, rest }) => ({ days, rest, seed: 0, began: null, from: null, due: null, done: null, resets: 0, tries: new Map() }));
  cycles[0] = begin(cycles[0], day, newSeed(random));
  return { id, title, sets, puzzles, gone: [], status: "active", started: day, touched, cycles };
}

// ---------- Where it stands ----------

/** The number of the cycle that's going on (or was the last to): 0 for the first. */
export function cycleOf(program) {
  let at = 0;
  program.cycles.forEach((c, i) => { if (c.began) at = i; });
  return at;
}

/** The puzzles it still goes over. */
function present(program) {
  if (!program.gone.length) return program.puzzles;
  const gone = new Set(program.gone);
  return program.puzzles.filter((id) => !gone.has(id));
}

/** What's left to solve in the cycle that's going on, in its order. */
export function leftIn(program) {
  const { tries } = program.cycles[cycleOf(program)], gone = new Set(program.gone);
  return orderOf(program).filter((id) => !tries.has(id) && !gone.has(id));
}

/**
 * Where a program stands on a day: {
 *   phase: "on", "late" (over the deadline), "rest" (the days off), "ready" (the next cycle can begin), "done", "stopped", or "gone" (none of
 *     its puzzles are there any more),
 *   cycle, cycles, total, solved, left, right (of those solved: right first time),
 *   day, days (the third of seven, say), due (the last day that's in time), daysLeft, late (days over), resets,
 *   share (how many are for today: the same all day), today (solved today), toGo (left of the share), heavy (so many days were missed
 *     that it's far more than was planned for a day),
 *   behind (how many puzzles behind an even pace it began the day; ahead of it: below zero),
 *   readyOn (when the next cycle can begin) and rest (days until then) }
 */
export function viewOf(program, day = today()) {
  const cycle = cycleOf(program), c = program.cycles[cycle], ids = present(program), total = ids.length;
  const tries = ids.map((id) => c.tries.get(id)).filter(Boolean), solved = tries.length, left = total - solved;
  const now = tries.filter((t) => t.day === day).length, before = solved - now;
  // (A clock that was ahead and has been put right can't make it earlier than the first day, or give it more days than it has.)
  const passed = Math.max(0, daysBetween(c.from || day, day)), daysLeft = Math.min(c.days, Math.max(1, daysBetween(day, c.due || day)));
  const last = cycle === program.cycles.length - 1, readyOn = c.done && !last ? addDays(c.done, c.rest) : null;
  const rest = total - before, usual = Math.ceil(total / c.days), spare = c.due && day < c.due ? 1 : 0;
  const share = c.done ? 0 : Math.min(Math.ceil(rest / daysLeft), Math.max(usual, Math.ceil(rest / (daysLeft + spare)))); // (the day to spare is for who's behind)
  let phase = c.due && day > c.due ? "late" : "on";
  if (program.status !== "active") phase = program.status;
  else if (!total) phase = "gone";
  else if (c.done) phase = last ? "done" : day >= readyOn || day < c.done ? "ready" : "rest"; // (nor days off until some date far away)
  return {
    phase, cycle, cycles: program.cycles.length, total, solved, left, right: tries.filter((t) => t.right).length,
    day: Math.min(c.days, passed + 1), days: c.days, due: c.due, daysLeft, late: phase === "late" ? daysBetween(c.due, day) : 0, resets: c.resets,
    share, today: now, toGo: Math.max(0, Math.min(left, share - now)), heavy: share > A_LOT && share * c.days >= 2 * total,
    behind: c.done ? 0 : Math.floor((total * Math.min(passed, c.days)) / c.days) - before,
    readyOn, rest: phase === "rest" ? daysBetween(day, readyOn) : 0,
  };
}

// ---------- Going on ----------

/** With its last cycle done a program is done, whatever else happened to it. */
const closed = (program) => (program.status !== "done" && program.cycles[program.cycles.length - 1].done ? { ...program, status: "done" } : program);

const withCycle = (program, i, change, more = {}) => ({ ...program, ...more, cycles: program.cycles.map((c, k) => (k === i ? { ...c, ...change } : c)) });

/** When the last puzzle of a cycle is solved, it's done; with the last cycle, the program is. */
function settle(program, day) {
  const i = cycleOf(program), c = program.cycles[i], ids = present(program);
  return closed(c.done || !ids.length || !ids.every((id) => c.tries.has(id)) ? program : withCycle(program, i, { done: day }));
}

/**
 * Keep how one of its puzzles went. The first time in a cycle stands: solving it again doesn't make it better. Gives the program as it
 * was if there's nothing to keep (not one of its puzzles, solved in this cycle already, or the cycle is over).
 */
export function keepTry(program, id, t, touched = Date.now()) {
  const i = cycleOf(program), c = program.cycles[i];
  if (program.status !== "active" || c.done || c.tries.has(id) || !program.puzzles.includes(id)) return program;
  return settle(withCycle(program, i, { tries: new Map(c.tries).set(id, t) }, { touched }), t.day);
}

/** The next cycle begins, once the days off are over. */
export function nextCycle(program, { day = today(), touched = Date.now(), random = Math.random } = {}) {
  if (viewOf(program, day).phase !== "ready") return program;
  const i = cycleOf(program) + 1;
  return withCycle(program, i, begin(program.cycles[i], day, newSeed(random)), { touched });
}

/** The days of the cycle that's going on are counted from today again. How often that's done is kept: it's part of the result. */
export function resetDeadline(program, day = today(), touched = Date.now()) {
  const i = cycleOf(program), c = program.cycles[i];
  if (program.status !== "active" || c.done) return program;
  return withCycle(program, i, { from: day, due: addDays(day, c.days), resets: c.resets + 1 }, { touched });
}

/** Set it aside. */
export const stop = (program, touched = Date.now()) => (program.status === "active" ? { ...program, status: "stopped", touched } : program);

/** Go on with one that was set aside: its cycle has its days again from today. */
export function takeUp(program, day = today(), touched = Date.now()) {
  if (program.status !== "stopped") return program;
  return resetDeadline(settle({ ...program, status: "active", touched }, day), day, touched);
}

/**
 * Its sets have changed: these of its puzzles aren't in them any more. They don't count then (and do again if they come back); what the
 * player did with them is kept.
 */
export function without(program, gone, day = today(), touched = Date.now()) {
  const now = program.puzzles.filter((id) => gone.has(id));
  if (now.join() === program.gone.join()) return program;
  return settle({ ...program, gone: now, touched }, day);
}

// ---------- Two copies of one program ----------

/** The earlier of two tries at the same puzzle in the same cycle: the first one stands. */
const first = (a, b) => (!a ? b : !b ? a : b.at < a.at ? b : a);

/** What two copies of a program know together (from another tab, or a file): every puzzle that was solved in either is solved. */
export function mergePrograms(a, b) {
  const [newer, older] = b.touched > a.touched ? [b, a] : [a, b];
  const known = new Set(newer.puzzles), at = Math.max(cycleOf(a), cycleOf(b));
  const cycles = newer.cycles.map((c, i) => {
    const o = older.cycles[i];
    if (!o || !o.began) return c;
    const tries = new Map(c.tries);
    for (const [id, t] of o.tries) if (known.has(id)) tries.set(id, first(tries.get(id), t));
    const base = c.began ? c : { ...o };
    return { ...base, tries, done: c.done && o.done ? (c.done < o.done ? c.done : o.done) : c.done || o.done, resets: Math.max(c.resets, o.resets) };
  });
  const out = { ...newer, cycles }, ids = present(out), c = cycles[at];
  // Each had solved a part of it: together that may be all.
  const days = ids.map((id) => c.tries.get(id)).filter(Boolean).map((t) => t.day).sort();
  return days.length ? settle(out, days[days.length - 1]) : closed(out);
}

// ---------- Stored ----------

const isDay = (x) => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x));
const count = (x, most = 1e9) => (Number.isFinite(x) && x > 0 ? Math.min(most, Math.floor(x)) : 0);
const PLACE = 3; // letters for a puzzle's place in the program

const logs = new WeakMap(); // the tries of a cycle, packed: nothing of a program changes in place, so they needn't be packed again

/** A program as it's stored: the puzzles as one string, and for each cycle one with every puzzle's place and how it went. */
export function packProgram({ id, title, sets, puzzles, gone, status, started, touched, cycles }) {
  let place = null;
  const packed = (tries) => {
    const was = logs.get(tries);
    if (was && was.puzzles === puzzles) return was.log;
    place ||= new Map(puzzles.map((p, i) => [p, i.toString(36).padStart(PLACE, "0")]));
    const log = [...tries].filter(([p]) => place.has(p)).map(([p, t]) => place.get(p) + packTry(t)).join("");
    logs.set(tries, { puzzles, log });
    return log;
  };
  return {
    id, title, sets, puzzles: packIds(puzzles), ...(gone.length ? { gone: packIds(gone) } : {}), status, started, touched,
    cycles: cycles.map(({ tries, ...c }) => ({ ...c, tries: packed(tries) })),
  };
}

function readCycle(raw, puzzles) {
  const c = raw && typeof raw === "object" ? raw : {}, day = (x) => (isDay(x) ? x : null);
  const days = count(c.days, 365), tries = new Map(), log = typeof c.tries === "string" ? c.tries : "";
  if (!days) return null;
  for (let i = 0; i + PLACE + 9 <= log.length; i += PLACE + 9) {
    const id = puzzles[parseInt(log.slice(i, i + PLACE), 36)], t = readTry(log.slice(i + PLACE, i + PLACE + 9));
    if (id && t && !tries.has(id)) tries.set(id, t);
  }
  const began = day(c.began) || day(c.from) || (tries.size ? [...tries.values()][0].day : null), from = day(c.from) || began;
  return { days, rest: count(c.rest, 365), seed: count(c.seed, 0xffffffff), began, from, due: began ? day(c.due) || addDays(from, days) : null, done: began ? day(c.done) : null, resets: count(c.resets), tries };
}

/** A stored program, checked field by field; or null if it isn't one. */
export function readProgram(raw) {
  const p = raw && typeof raw === "object" ? raw : {};
  const puzzles = [...new Set(unpackIds(p.puzzles))], cycles = (Array.isArray(p.cycles) ? p.cycles : []).slice(0, 12).map((c) => readCycle(c, puzzles));
  if (typeof p.id !== "string" || !/^[\w-]{1,60}$/.test(p.id) || !puzzles.length || !cycles.length || cycles.some((c) => !c)) return null;
  const started = isDay(p.started) ? p.started : cycles[0].began || today();
  if (!cycles[0].began) cycles[0] = begin(cycles[0], started, cycles[0].seed);
  const out = {
    id: p.id, title: typeof p.title === "string" ? p.title.slice(0, 200) : "", sets: (Array.isArray(p.sets) ? p.sets : []).filter(isId), puzzles,
    gone: unpackIds(p.gone).filter((id) => puzzles.includes(id)), status: STATES.includes(p.status) ? p.status : "stopped", started, touched: count(p.touched, 1e14), cycles,
  };
  return closed(out);
}
