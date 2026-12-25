// The level check: is this set the right one for you? 30 of its puzzles at random, and only the first move counts. The
// Woodpecker Method wants puzzles that you mostly see already, so that going over them makes you faster: about three in four
// right at the first try. The thresholds are Chessbird's. No DOM here, so the tests can run it in Node.
import { middle } from "./stats.js";

/** How many puzzles a check has. */
export const SAMPLE = 30;
/** A first move that takes longer than this was worked out, not seen. */
export const SLOW = 90000;
/** The fewest puzzles that say anything. */
export const LEAST = 10;
/** The share that has to be right for a level; and what's too easy: nearly all of them, and quickly. */
export const LIMITS = { good: 0.75, hard: 0.6, tooEasy: 0.95, quick: 10000 };

export const VERDICTS = {
  good: { title: "The right level", words: "You see most of these straight away, so going over them again will make you faster." },
  hard: { title: "On the hard side", words: "You can work with these, but the first rounds will be slow." },
  tooHard: { title: "Too hard for now", words: "You're working these out rather than recognising them. An easier set would do you more good." },
  tooEasy: { title: "Too easy", words: "You know these already. A harder set would teach you more." },
  few: { title: "Too few to say", words: "With so few puzzles this may be chance." },
};

/** n: how many puzzles; right: how many first moves were; ms: the middle time they took. */
export function verdictOf({ n, right, ms }) {
  const rate = n ? right / n : 0;
  if (n < LEAST) return "few";
  if (rate >= LIMITS.tooEasy && ms <= LIMITS.quick) return "tooEasy";
  return rate >= LIMITS.good ? "good" : rate >= LIMITS.hard ? "hard" : "tooHard";
}

const judged = (c) => ({ ...c, rate: c.n ? c.right / c.n : null, verdict: verdictOf(c) });

/** What a check came to: { id, ids (its sets), title, day, n, right, ms, slow, rate, verdict }. results: [{ right, msFirst }]. */
export function checkOf({ id, ids, title = "", day, results }) {
  const times = results.map((r) => r.msFirst);
  return judged({ id, ids, title, day, n: results.length, right: results.filter((r) => r.right).length, ms: middle(times) || 0, slow: times.filter((ms) => ms > SLOW).length });
}

/** A stored check, looked over; or null if it isn't one. */
export function readCheck(raw) {
  const c = raw && typeof raw === "object" ? raw : {}, count = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);
  const ids = (Array.isArray(c.ids) ? c.ids : []).filter((x) => typeof x === "string" && x), n = count(c.n);
  if (typeof c.id !== "string" || !c.id || !ids.length || !n || !/^\d{4}-\d\d-\d\d$/.test(c.day)) return null;
  return judged({ id: c.id.slice(0, 80), ids, title: typeof c.title === "string" ? c.title.slice(0, 200) : "", day: c.day, n, right: Math.min(n, count(c.right)), ms: count(c.ms), slow: Math.min(n, count(c.slow)) });
}

const same = (a, b) => [...a].sort().join() === [...b].sort().join();
/** The last check of just these sets, or null. */
export const lastCheck = (store, ids) => store.checks.filter((c) => same(c.ids, ids)).reduce((last, c) => (!last || c.day >= last.day ? c : last), null);
