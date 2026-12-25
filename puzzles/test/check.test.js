import { test } from "node:test";
import assert from "node:assert/strict";
import { SAMPLE, SLOW, VERDICTS, checkOf, lastCheck, readCheck, verdictOf } from "../app/check.js";

const results = (n, right, msFirst = 1000) => Array.from({ length: n }, (_, i) => ({ right: i < right, msFirst }));
const check = (n, right, ms) => checkOf({ id: "c", ids: ["s"], title: "S", day: "2026-12-24", results: results(n, right, ms) });

test("the thresholds, as Chessbird has them (lib/eligibility/assess.spec.ts)", () => {
  const verdict = (rate, ms) => verdictOf({ n: 100, right: rate * 100, ms });
  assert.equal(verdict(0.8, 30000), "good");
  assert.equal(verdict(0.65, 30000), "hard");
  assert.equal(verdict(0.4, 30000), "tooHard");
  assert.equal(verdict(0.97, 5000), "tooEasy");
  assert.equal(verdict(0.97, 30000), "good", "accurate, but not at a glance");
  assert.deepEqual([verdict(0.75, 1), verdict(0.6, 1), verdict(0.59, 1), verdict(0.95, 10000), verdict(0.95, 10001)], ["good", "hard", "tooHard", "tooEasy", "good"], "on the line");
});

test("what a check comes to", () => {
  const c = check(SAMPLE, 24, 12000);
  assert.deepEqual([c.n, c.right, c.rate, c.ms, c.slow, c.verdict], [30, 24, 0.8, 12000, 0, "good"]);
  const slow = checkOf({ id: "c", ids: ["s"], day: "2026-12-24", results: [...results(9, 9, 5000), ...results(2, 0, SLOW + 1)] });
  assert.deepEqual([slow.ms, slow.slow], [5000, 2], "the middle time isn't pulled up by two long ones");
});

test("a handful of puzzles says nothing", () => {
  assert.equal(check(4, 3).verdict, "few");
  assert.equal(check(9, 9).verdict, "few");
  assert.equal(check(10, 6).verdict, "hard");
  assert.equal(checkOf({ id: "c", ids: ["s"], day: "2026-12-24", results: [] }).rate, null);
});

test("every verdict has its words", () => {
  for (const v of ["good", "hard", "tooHard", "tooEasy", "few"]) assert.ok(VERDICTS[v].title && VERDICTS[v].words, v);
});

test("a stored check is looked over, and judged anew", () => {
  const c = check(30, 24, 12000);
  assert.deepEqual(readCheck(JSON.parse(JSON.stringify(c))), c);
  assert.equal(readCheck({ ...c, verdict: "tooEasy", rate: 5 }).verdict, "good");
  assert.equal(readCheck({ ...c, right: 99, slow: -1, title: 5 }).right, 30);
  for (const bad of [null, {}, { ...c, id: "" }, { ...c, ids: "s" }, { ...c, n: 0 }, { ...c, day: "today" }]) assert.equal(readCheck(bad), null);
});

test("the last check of just these sets", () => {
  const at = (id, ids, day) => ({ ...check(30, 20), id, ids, day }), store = { checks: [at("1", ["a", "b"], "2026-12-20"), at("2", ["b", "a"], "2026-12-22"), at("3", ["a"], "2026-12-24"), at("4", ["a", "b"], "2026-12-21")] };
  assert.equal(lastCheck(store, ["a", "b"]).id, "2");
  assert.equal(lastCheck(store, ["a"]).id, "3");
  assert.equal(lastCheck(store, ["b"]), null);
});
