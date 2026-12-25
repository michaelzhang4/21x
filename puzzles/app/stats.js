// How it's going: a program's cycles (faster and surer each time is what it's about), and all the puzzles by day, by set and
// by theme. A handful of puzzles proves little, so nothing is called a weakness before there's enough to go by.
// No DOM here, so the tests can run it in Node.
import { addDays } from "../../js/library.js";
import { daysBetween } from "../../coach/app/schedule.js";
import { isIdea } from "./puzzle.js";

/** The tries it takes before a rate means anything. */
export const ENOUGH = 8;

/** The middle one of some numbers (between two: half way), or null when there are none. */
export function middle(numbers) {
  if (!numbers.length) return null;
  const s = [...numbers].sort((a, b) => a - b), half = s.length >> 1;
  return s.length % 2 ? s[half] : Math.round((s[half - 1] + s[half]) / 2);
}

const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);
/** Tries in numbers: { n, right, rate (0-1, or null), ms (the middle time, or null) }. */
const count = (tries) => {
  const right = tries.filter((t) => t.right).length;
  return { n: tries.length, right, rate: tries.length ? right / tries.length : null, ms: middle(tries.map((t) => t.ms)) };
};

// ---------- A program ----------

/**
 * The cycles a program has begun: [{ cycle, days (it was given), solved, total, right, rate, ms (the middle time for a puzzle), average, time
 * (all of them together), took (days: until it was done, up to `day` while it's going on, or to the last puzzle when it was set aside), late
 * (days over the deadline), resets }].
 */
export function cyclesOf(program, day) {
  const gone = new Set(program.gone), ids = program.puzzles.filter((id) => !gone.has(id));
  return program.cycles.map((c, cycle) => ({ c, cycle })).filter(({ c }) => c.began).map(({ c, cycle }) => {
    const tries = ids.map((id) => c.tries.get(id)).filter(Boolean), { n, right, rate, ms } = count(tries), time = sum(tries.map((t) => t.ms));
    const end = c.done || (program.status === "active" && day) || tries.map((t) => t.day).sort().pop() || c.began;
    return {
      cycle, days: c.days, solved: n, total: ids.length, right, rate, ms, average: n ? Math.round(time / n) : null, time,
      took: Math.max(1, daysBetween(c.began, end) + 1), late: Math.max(0, daysBetween(c.due, end)), resets: c.resets,
    };
  });
}

/** The puzzles that weren't right first time in two of a program's cycles or more, the worst first: [{ id, cycles: [0, 2] }]. */
export function stubborn(program) {
  const missed = new Map();
  program.cycles.forEach((c, cycle) => {
    for (const [id, t] of c.tries) if (!t.right) missed.set(id, [...(missed.get(id) || []), cycle]);
  });
  return [...missed].filter(([, cycles]) => cycles.length > 1).map(([id, cycles]) => ({ id, cycles })).sort((a, b) => b.cycles.length - a.cycles.length);
}

// ---------- Everything ----------

const all = (store) => [...store.all.values()].flat();

/** The last days, one by one, also those without a puzzle: [{ day, n, right, ms (all of them together) }]. */
export function byDay(store, { days = 28, day = store.today } = {}) {
  const out = new Map(Array.from({ length: days }, (_, i) => addDays(day, i + 1 - days)).map((d) => [d, { day: d, n: 0, right: 0, ms: 0 }]));
  for (const t of all(store)) {
    const d = out.get(t.day);
    if (d) { d.n++; d.right += t.right ? 1 : 0; d.ms += t.ms; }
  }
  return [...out.values()];
}

/** Everything together: { tries, puzzles, right, rate, ms (the middle time), days (with puzzles), row (of them in a row, up to now), missed }. */
export function totals(store, day = store.today) {
  const tries = all(store), { n, right, rate, ms } = count(tries), days = new Set(tries.map((t) => t.day));
  // Today may still be to come: the row isn't broken before tomorrow.
  let at = days.has(day) ? day : addDays(day, -1), row = 0;
  while (days.has(at)) { row++; at = addDays(at, -1); }
  return { tries: n, puzzles: store.all.size, right, rate, ms, days: days.size, row, missed: store.missed().length };
}

const byMost = (a, b) => b.n - a.n;

/** The sets with something solved in them, the most first: [{ info (see readIndex), n, right, rate, ms }]. A puzzle in two sets counts in both. */
export function bySet(store, index) {
  return index.sets.filter((s) => s.ids).map((info) => ({ info, ...count(info.ids.flatMap((id) => store.all.get(id) || [])) })).filter((s) => s.n).sort(byMost);
}

/** The same by theme (Lichess's names): [{ theme, n, right, rate, ms, enough (tries to go by) }]. It loads the sets it needs. */
export async function byTheme(store, sets) {
  const found = await sets.find([...store.all.keys()], { strict: false }), themes = new Map();
  for (const [id, { puzzle }] of found) {
    for (const theme of puzzle.themes) if (isIdea(theme)) themes.set(theme, [...(themes.get(theme) || []), ...store.all.get(id)]);
  }
  return [...themes].map(([theme, tries]) => ({ theme, ...count(tries), enough: tries.length >= ENOUGH })).sort(byMost);
}

/**
 * Of some rows (byTheme, bySet), those where the player does clearly worse than in the others together, the worst first. It takes enough
 * tries, and a gap that chance would seldom make: with few tries a big one, with many a smaller one will do. (There are dozens of themes,
 * so one in fifty by chance would still be one nearly every time.)
 */
export function weakest(rows, { limit = 3 } = {}) {
  const n = sum(rows.map((r) => r.n)), right = sum(rows.map((r) => r.right));
  return rows.map((r) => {
    const others = n - r.n, usual = (right - r.right + 1) / (others + 2); // (as if there had been one more of each: nobody gets everything right for ever)
    return { r, below: usual - r.rate, rarity: (usual - r.rate) / Math.sqrt(usual * (1 - usual) * (1 / r.n + 1 / Math.max(1, others))), others };
  }).filter(({ r, below, rarity, others }) => r.n >= ENOUGH && others >= ENOUGH && below >= 0.1 && rarity >= 2.5)
    .sort((a, b) => b.rarity - a.rarity).slice(0, limit).map(({ r }) => r);
}
