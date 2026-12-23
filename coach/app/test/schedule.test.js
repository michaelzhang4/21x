import { test } from "node:test";
import assert from "node:assert/strict";
import { SESSION, answered, askAgain, chapterProgress, daysBetween, dueKeys, isDue, lessonState, missedPatterns, mixed, mixedPractice, nextLesson, practisable, shakiness, whenDue } from "../schedule.js";

const DAY = "2026-03-01";
const go = (entry, rating, day) => answered(entry, { rating, day });

test("getting it right spaces a question out; missing it brings it back tomorrow", () => {
  let e = go(null, "got", "2026-03-01");
  assert.equal(e.due, "2026-03-04");
  e = go(e, "got", "2026-03-04");
  assert.equal(e.due, "2026-03-11");
  e = go(e, "partly", "2026-03-11");
  assert.equal(e.streak, 1);
  assert.equal(e.due, "2026-03-14");
  e = go(e, "missed", "2026-03-14");
  assert.equal(e.streak, 0);
  assert.equal(e.due, "2026-03-15");
  assert.deepEqual([e.seen, e.got, e.partly, e.missed], [4, 2, 1, 1]);
});

test("the last interval stays the longest", () => {
  let e = null;
  for (let i = 0; i < 12; i++) e = go(e, "got", `20${10 + i}-01-01`);
  assert.equal(daysBetween(e.last, e.due), 120);
});

test("answering again on the same day doesn't push it further away", () => {
  let e = go(null, "got", DAY);
  e = go(e, "got", DAY);
  e = go(e, "got", DAY);
  assert.equal(e.streak, 1);
  e = go(null, "missed", DAY);
  e = go(e, "got", DAY);
  assert.equal(e.streak, 0, "missed first, then right with the answer fresh in mind");
  assert.equal(e.due, "2026-03-02");
  assert.equal(go(go(null, "got", DAY), "missed", DAY).due, "2026-03-02", "a miss always counts");
});

test("what was said is kept, the last five times", () => {
  let e = null;
  for (let i = 1; i <= 7; i++) e = answered(e, { rating: "got", day: `2026-03-0${i}`, move: "e7e5", idea: `idea ${i}`, hints: 1 });
  assert.deepEqual(e.log.map((a) => a.idea), ["idea 3", "idea 4", "idea 5", "idea 6", "idea 7"]);
  assert.equal(e.log[0].move, "e7e5");
});

test("a record isn't changed in place", () => {
  const e = go(null, "got", DAY), copy = structuredClone(e);
  go(e, "missed", "2026-03-04");
  assert.deepEqual(e, copy);
});

test("due questions: the most overdue first, then the shakiest", () => {
  const items = { a: { seen: 1, due: "2026-02-20", streak: 2 }, b: { seen: 1, due: "2026-02-10", streak: 5 }, c: { seen: 1, due: "2026-02-20", streak: 0 }, d: { seen: 1, due: "2026-03-02", streak: 0 }, e: { seen: 0, due: "2026-01-01", streak: 0 } };
  assert.deepEqual(dueKeys(items, DAY), ["b", "c", "a"]);
  assert.equal(isDue(null, DAY), false);
  assert.equal(isDue({ seen: 1 }, DAY), false);
});

const q = (chapter, n = 0) => ({ chapter, n });
const neighbours = (list) => list.filter((x, i) => i && x.chapter === list[i - 1].chapter).length;

test("practice mixes the chapters", () => {
  const list = [q("a", 1), q("a", 2), q("a", 3), q("b", 1), q("b", 2), q("c", 1)];
  const out = mixed(list);
  assert.equal(out.length, 6);
  assert.equal(neighbours(out), 0, out.map((x) => x.chapter + x.n).join(" "));
  assert.deepEqual(out.filter((x) => x.chapter === "a").map((x) => x.n), [1, 2, 3], "within a chapter the order stays");
  assert.equal(neighbours(mixed([q("b"), q("c"), q("a"), q("a"), q("a")])), 0, "the big one is spread out in time");
  assert.equal(mixed([q("a"), q("a"), q("a")]).length, 3, "one chapter is all there is");
  assert.deepEqual(mixed([]), []);
});

test("a missed question comes back later in the session", () => {
  assert.deepEqual(askAgain([1, 2, 3, 4, 5, 6], 0, "again"), [1, 2, 3, 4, "again", 5, 6]);
  assert.deepEqual(askAgain([1, 2, 3], 2, "again"), [1, 2, 3, "again"]);
});

test("mixed practice: mostly shaky ones seen before, some new", () => {
  const entry = (rating, last = "2026-02-01") => ({ last, streak: rating === "got" ? 3 : 0, log: [{ rating }] });
  const seen = [...Array(12)].map((_, i) => ({ key: `s${i}`, chapter: `c${i % 3}`, entry: entry(i < 6 ? "missed" : "got") }));
  const fresh = [...Array(8)].map((_, i) => ({ key: `f${i}`, chapter: `c${i % 3}` }));
  const out = mixedPractice(seen, fresh, { day: DAY, random: () => 0.5 });
  assert.equal(out.length, SESSION);
  assert.deepEqual(out.filter((x) => x.entry).map((x) => x.key).sort(), ["s0", "s1", "s2", "s3", "s4", "s5"], "the missed ones");
  assert.equal(mixedPractice([], fresh, { day: DAY }).length, 8, "only new ones");
  assert.equal(mixedPractice(seen, [], { day: DAY }).length, SESSION, "only seen ones");
  assert.deepEqual(mixedPractice([], [], { day: DAY }), []);
  const today = mixedPractice([{ key: "t", chapter: "a", entry: entry("missed", DAY) }, { key: "u", chapter: "b", entry: entry("got") }], [], { size: 1, day: DAY, random: () => 0 });
  assert.equal(today[0].key, "u", "what was just answered comes last");
});

test("shakiness", () => {
  const e = (ratings, streak) => ({ last: DAY, streak, log: ratings.map((rating) => ({ rating })) });
  const s = (...a) => shakiness(e(...a), DAY);
  assert.ok(s(["missed"], 0) > s(["partly"], 0));
  assert.ok(s(["got", "missed"], 0) > s(["missed", "got"], 1), "the last answer weighs more");
  assert.ok(s(["got"], 1) > s(["got"], 5));
  assert.ok(Number.isFinite(shakiness({ last: null, streak: 0 }, DAY)));
});

test("patterns missed most", () => {
  const item = (ch, pat, ...ratings) => ({ ch, pat, log: ratings.map((rating) => ({ rating })) });
  const items = {
    1: item("maroczy", ["knight-c5"], "missed", "missed"), 2: item("maroczy", ["knight-c5", "break-b5"], "got", "partly"),
    3: item("carlsbad", ["minority"], "missed"), 4: item("alapin", ["iqp"], "got", "got", "got"),
  };
  const out = missedPatterns(items);
  assert.deepEqual(out.map((m) => [m.ref, m.n, m.got, m.missed]), [["maroczy/knight-c5", 4, 1, 2.5]], "asked twice or more, with a miss");
  assert.deepEqual(missedPatterns({}), []);
  assert.deepEqual(missedPatterns({ x: { ch: "a" } }), []);
});

test("which patterns there's something to practise for", () => {
  const chapter = { id: "a", raw: new Map([["a1", { patterns: ["first", "second"], practice: [{ pattern: "named" }, {}, null] }], ["a2", { practice: "x" }], ["a3", {}]]) };
  const can = (id, items = {}) => practisable(chapter, id, items);
  assert.deepEqual(["named", "first", "second", "other"].map((id) => can(id)), [true, true, false, false], "a practice position without a pattern is its lesson's first");
  assert.equal(can("second", { k: { ch: "a", pat: ["second"] } }), true, "a question asked before");
  assert.equal(can("second", { k: { ch: "b", pat: ["second"] }, l: { ch: "a" } }), false);
});

const index = { chapters: [
  { id: "a", lessons: [{ id: "a1", level: 1 }, { id: "a2", level: 2 }, { id: "a3", level: 1 }] },
  { id: "b", lessons: [{ id: "b1", level: 1 }, { id: "b2", level: 3 }] },
] };

test("the next lesson", () => {
  const done = (last) => ({ done: last, last }), next = (p) => (nextLesson(index, p) || {}).id;
  assert.equal(next({}), "a1");
  assert.equal(next({ a1: done(DAY) }), "a3", "must-know lessons first, in the same chapter");
  assert.equal(next({ a1: done(DAY), a3: done(DAY) }), "b1", "then other chapters' before useful ones");
  assert.equal(next({ b1: done(DAY) }), "a1");
  assert.equal(next({ a1: done(DAY), a3: done(DAY), b1: done("2026-03-02") }), "a2");
  assert.equal(next({ a1: done(DAY), b1: { step: 2, last: "2026-02-01" } }), "b1", "one that was begun");
  assert.equal(next(Object.fromEntries(["a1", "a2", "a3", "b1", "b2"].map((id) => [id, done(DAY)]))), undefined);
  assert.equal(nextLesson({ chapters: [] }, {}), null);
});

test("states and progress", () => {
  const p = { a1: { done: DAY }, a2: { step: 1 } };
  assert.deepEqual(["a1", "a2", "a3"].map((id) => lessonState(p, id)), ["done", "started", "new"]);
  assert.deepEqual(chapterProgress(index.chapters[0], p, { x: { ch: "a", seen: 1, due: DAY }, y: { ch: "b", seen: 1, due: DAY } }, DAY), { total: 3, done: 1, due: 1 });
});

test("when a review comes, in words", () => {
  assert.deepEqual(["2026-02-01", "2026-03-01", "2026-03-02", "2026-03-31"].map((d) => whenDue(d, DAY)), ["today", "today", "tomorrow", "in 30 days"]);
  assert.equal(daysBetween("2026-03-28", "2026-03-30"), 2, "across a change of the clocks");
  assert.equal(daysBetween(null, DAY), 0);
});
