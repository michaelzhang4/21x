// What to do next: when each question comes back, which ones a practice session asks, which patterns get missed,
// and the next lesson. No DOM here, so the tests can run it in Node.
//
// The spacing is the opening trainer's (js/library.js): 1, 3, 7, 14, 30, 60 and 120 days. "Got it" moves a question
// one step on, "Partly" one step back, "Missed it" to the start (and it's asked again in the same session).
import { REVIEW_DAYS, addDays, today } from "../../js/library.js";

export { addDays, today };
export const RATED = ["missed", "partly", "got"];
export const RATED_WORDS = { missed: "Missed it", partly: "Partly", got: "Got it" };
export const SESSION = 10; // questions in a practice session
const KEPT = 5; // answers remembered for each question

/**
 * A question's record after an answer. A record: { ch, le, kind, pat (what it is and where), seen, got, partly, missed,
 * streak, due, last, moved (the day the streak last changed), log: [{ day, move, idea, rating, hints }] }.
 * The streak moves once a day at most (a miss always counts), so repeating a question in one session can't
 * push it weeks away.
 */
export function answered(entry, { rating, day = today(), move = null, idea = "", hints = 0 }) {
  const e = { seen: 0, got: 0, partly: 0, missed: 0, streak: 0, ...entry };
  e.seen++;
  e[rating]++;
  if (rating === "missed") { e.streak = 0; e.moved = day; }
  else if (e.moved !== day) {
    e.streak = rating === "got" ? e.streak + 1 : Math.max(0, e.streak - 1);
    e.moved = day;
  }
  e.last = day;
  e.due = addDays(day, REVIEW_DAYS[Math.min(e.streak, REVIEW_DAYS.length - 1)]);
  e.log = [...(e.log || []), { day, move, idea, rating, hints }].slice(-KEPT);
  return e;
}

export const isDue = (e, day = today()) => !!(e && e.seen && e.due && e.due <= day);

/** The keys of the questions due, most overdue first, then the shakiest. */
export function dueKeys(items, day = today()) {
  return Object.keys(items).filter((k) => isDue(items[k], day))
    .sort((a, b) => (items[a].due < items[b].due ? -1 : items[a].due > items[b].due ? 1 : 0) || items[a].streak - items[b].streak || (a < b ? -1 : 1));
}

/** How shaky a question is: high for ones missed lately and often, low for ones known for long. */
export function shakiness(e, day = today()) {
  const log = e.log && e.log.length ? e.log : [];
  const missed = log.reduce((s, a, i) => s + (i + 1) * ({ missed: 1, partly: 0.5 }[a.rating] || 0), 0) / Math.max(1, (log.length * (log.length + 1)) / 2);
  return missed * 2 + 1 / (1 + e.streak) + Math.min(1, daysBetween(e.last, day) / 60);
}

export function daysBetween(a, b) {
  const day = (s) => { const [y, m, d] = String(s || "").split("-").map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const n = Math.round(day(b) - day(a));
  return Number.isFinite(n) ? n : 0;
}

/**
 * The same questions in an order where neighbours come from different chapters wherever that's possible, so that
 * recognising the kind of position is part of the task. Otherwise earlier ones stay early.
 */
export function mixed(questions, chapterOf = (q) => q.chapter) {
  const left = questions.slice(), out = [];
  while (left.length) {
    const last = out.length ? chapterOf(out[out.length - 1]) : null;
    // When one chapter has more than half of what's left, it has to go now to be spread out.
    const counts = new Map();
    for (const q of left) counts.set(chapterOf(q), (counts.get(chapterOf(q)) || 0) + 1);
    const [most, n] = [...counts].sort((a, b) => b[1] - a[1])[0];
    let i = n * 2 > left.length && most !== last ? left.findIndex((q) => chapterOf(q) === most) : left.findIndex((q) => chapterOf(q) !== last);
    if (i < 0) i = 0;
    out.push(...left.splice(i, 1));
  }
  return out;
}

/** Put a missed question back into the session: after three others, or at the end. */
export function askAgain(queue, at, question) {
  const out = queue.slice();
  out.splice(Math.min(out.length, at + 4), 0, question);
  return out;
}

/**
 * Mixed practice when nothing is due: the shakiest questions seen before, and fresh practice positions.
 * seen: [{ key, chapter, entry }], fresh: [{ key, chapter }]; about six seen to four fresh, or whatever there is.
 * Questions answered today wait behind all the others.
 */
export function mixedPractice(seen, fresh, { size = SESSION, day = today(), random = Math.random } = {}) {
  const shaky = seen.map((q) => ({ q, s: shakiness(q.entry, day) + random() * 0.3 - (q.entry.last === day ? 5 : 0) }))
    .sort((a, b) => b.s - a.s).map((x) => x.q);
  const news = fresh.map((q) => ({ q, r: random() })).sort((a, b) => a.r - b.r).map((x) => x.q);
  const fromSeen = Math.min(shaky.length, Math.max(Math.ceil(size * 0.6), size - news.length));
  return mixed([...shaky.slice(0, fromSeen), ...news.slice(0, size - fromSeen)]);
}

/**
 * The patterns missed most: [{ ref ("chapter/pattern"), n, got, missed, rate }], from the last answers to each question.
 * In `missed`, "partly" counts as a half. Only patterns asked at least twice, with a miss.
 */
export function missedPatterns(items, limit = 5) {
  const by = new Map();
  for (const e of Object.values(items)) {
    for (const p of e.pat || []) {
      const ref = `${e.ch}/${p}`;
      const s = by.get(ref) || { ref, n: 0, got: 0, missed: 0 };
      for (const a of e.log || []) { s.n++; if (a.rating === "got") s.got++; s.missed += { missed: 1, partly: 0.5 }[a.rating] || 0; }
      by.set(ref, s);
    }
  }
  return [...by.values()].filter((s) => s.n >= 2 && s.missed >= 1)
    .map((s) => ({ ...s, rate: (s.missed + 0.5) / (s.n + 2) })) // a few answers don't outweigh many
    .sort((a, b) => b.rate - a.rate || b.n - a.n || (a.ref < b.ref ? -1 : 1)).slice(0, limit);
}

/** Whether a chapter's pattern can be practised now: it has a practice position, or a question that was asked before. */
export function practisable(chapter, id, items) {
  const list = (x) => (Array.isArray(x) ? x : []);
  return Object.values(items).some((e) => e.ch === chapter.id && list(e.pat).includes(id))
    || [...chapter.raw.values()].some((l) => list(l.practice).some((p) => p && (p.pattern || list(l.patterns)[0]) === id));
}

/** Has a lesson been finished, begun, or neither? */
export const lessonState = (progress, id) => (!progress[id] ? "new" : progress[id].done ? "done" : "started");

/**
 * The lesson to do next: one that was begun, else the first new one: must-know lessons (level 1) of every
 * chapter before useful ones, staying in the chapter of the last lesson while it has some at that level.
 */
export function nextLesson(index, progress) {
  const all = index.chapters.flatMap((c, ci) => c.lessons.map((l, li) => ({ l, ci, li })));
  const latest = (state) => all.filter(({ l }) => lessonState(progress, l.id) === state)
    .sort((a, b) => String(progress[b.l.id].last || "").localeCompare(String(progress[a.l.id].last || "")))[0];
  const begun = latest("started");
  if (begun) return begun.l;
  const before = latest("done");
  const fresh = all.filter(({ l }) => lessonState(progress, l.id) === "new");
  const here = (x) => (before && x.ci === before.ci ? 0 : 1);
  fresh.sort((a, b) => a.l.level - b.l.level || here(a) - here(b) || a.ci - b.ci || a.li - b.li);
  return fresh.length ? fresh[0].l : null;
}

/** A chapter at a glance: { total, done, due }. */
export function chapterProgress(chapter, lessons, items, day = today()) {
  return {
    total: chapter.lessons.length,
    done: chapter.lessons.filter((l) => lessonState(lessons, l.id) === "done").length,
    due: Object.values(items).filter((e) => e.ch === chapter.id && isDue(e, day)).length,
  };
}

/** When a review comes: "today", "tomorrow", "in 7 days". */
export function whenDue(due, day = today()) {
  const n = daysBetween(day, due);
  return n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
}
