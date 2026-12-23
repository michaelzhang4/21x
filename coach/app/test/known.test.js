import { test } from "node:test";
import assert from "node:assert/strict";
import { moveToUci } from "../../../js/rules.js";
import { buildLine, moveFromSan, position } from "../chess.js";
import { Known } from "../known.js";

// The same question as in grade.test.js: Black to move in the Maroczy.
const pos = position("r1bq1rk1/pp2pp1p/3p1np1/8/2PQP3/2N5/PP2BPPP/R4RK1 b - - 4 11");
const uci = (san, p = pos) => moveToUci(moveFromSan(p, san));
const row = (san, cp, win, cls, reply = []) => [uci(san), { san, cp, win, cls, reply }];
const question = {
  pos,
  table: Object.fromEntries([
    row("Bd7", -56, 44.9, "best", ["Rad1", "Bc6"]), row("Qa5", -50, 45.4, "best", ["Rad1"]), row("b6", -90, 41.8, "good", ["Rad1"]),
    row("a6", -100, 40.9, "good"), row("b5", -300, 24.9, "mistake", ["cxb5"]), row("Qb6", -600, 9.9, "blunder"),
  ]),
  plans: [{ uci: uci("Bd7"), san: "Bd7", tag: "main", also: [], line: [] }], mistakes: [],
};
const play = (san, p = pos) => buildLine(p, [san])[0];
/** What Stockfish says, as it comes from js/analysis.js. */
const found = (depth, ...lines) => ({ depth, lines: lines.map(([moves, score]) => { const pv = buildLine(moves.pos, moves.sans).map((x) => x.uci); return { uci: pv[0], pv, ...(typeof score === "string" ? { mate: Number(score) } : { cp: score }) }; }) });
const on = (p, sans) => ({ pos: p, sans: sans.split(" ") });
const known = (q = null) => { const k = new Known(); k.about(q); return k; };

test("the lesson's own numbers come first", () => {
  const k = known(question);
  assert.deepEqual(k.lines(pos).map((l) => [l.uci, l.cp]), [[uci("Bd7"), -56], [uci("Qa5"), -50], [uci("b6"), -90]], "its main plan, then the best others");
  assert.deepEqual(k.lines(pos)[0].pv.length, 3, "with what follows");
  assert.deepEqual([k.score(pos), k.ready(pos), k.done(pos), k.depth(pos)], [-50, true, true, 0]);
  const after = play("Bd7");
  assert.deepEqual(k.lines(after.pos).map((l) => [l.uci, l.cp]), [[uci("Rad1", after.pos), 56]], "the answer to one of its moves");
  assert.deepEqual([k.ready(after.pos), k.done(after.pos)], [true, false], "there may be more to find");
  assert.deepEqual(k.lines(play("a6").pos), [], "it has none to this one");
  assert.deepEqual(known().lines(pos), [], "and nothing without a question");
});

test("what Stockfish finds goes below it, and never counts for more", () => {
  const k = known(question), { pos: p } = play("Bd7");
  k.keep(p, found(18, [on(p, "Qe3 Bc6"), 80], [on(p, "Rad1 Bc6"), 70], [on(p, "Rfd1"), 20], [on(p, "b4"), 10]), true);
  assert.deepEqual(k.lines(p).map((l) => l.cp), [56, 56, 20], "three at most, the lesson's answer once");
  assert.equal(k.done(p), true);
});

test("a deeper search isn't thrown away for a shorter one", () => {
  const k = known(), p = pos;
  k.keep(p, found(12, [on(p, "Bd7"), 10], [on(p, "Qa5"), 5]));
  assert.deepEqual([k.ready(p), k.depth(p), k.score(p)], [false, 12, 10]);
  k.keep(p, found(16, [on(p, "Qa5"), 20], [on(p, "Bd7"), 5]));
  assert.deepEqual([k.ready(p), k.depth(p), k.score(p)], [true, 16, 20]);
  k.keep(p, found(9, [on(p, "Bd7"), 90], [on(p, "Qa5"), 5]));
  assert.equal(k.score(p), 20);
  k.keep(p, found(14, [on(p, "Bd7"), 30]), true);
  assert.deepEqual([k.score(p), k.done(p)], [30, true], "one that was let finish counts");
  k.keep(p, found(30, [on(p, "Bd7"), 0]));
  assert.equal(k.score(p), 30);
});

test("positions without a move need no search", () => {
  const k = known(), mated = play("Ra8", position("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1")), stale = play("Qc7", position("k7/8/1K6/8/8/8/8/2Q5 w - - 0 1"));
  assert.deepEqual([k.score(mated.pos), k.ready(mated.pos), k.done(mated.pos)], [-100000, true, true]);
  assert.deepEqual([stale.pos.legalMoves().length, stale.pos.inCheck()], [0, false]);
  assert.equal(Math.abs(k.score(stale.pos)), 0);
  k.keep(mated.before, found(14, [on(mated.before, "h3"), 500]), true);
  const r = k.judge(mated);
  assert.deepEqual([r.cls, r.win, r.cp], ["best", 100, 100000], "mate is as good as it gets");
});

test("a move of the question is judged by the lesson", () => {
  const k = known(question), r = k.judge(play("b5"));
  assert.deepEqual([r.cls, r.cp, r.bestCp, r.win, r.best], ["mistake", -300, -56, 24.9, 45.4]);
  assert.deepEqual([r.line.map((x) => x.san), r.star.map((x) => x.san)], [["b5", "cxb5"], ["Bd7", "Rad1", "Bc6"]]);
  assert.equal(r.j.san, "b5");
});

test("...and where the lesson has no answer to it, the one that's found here is", () => {
  const k = known(question), x = play("Qb6");
  assert.deepEqual(k.judge(x).line.map((m) => m.san), ["Qb6"]);
  k.keep(x.pos, found(10, [on(x.pos, "Qxb6 axb6"), 600]));
  assert.equal(k.judge(x).line.length, 1, "not before it's sure of it");
  k.keep(x.pos, found(15, [on(x.pos, "Qxb6 axb6 a3"), 640]));
  const r = k.judge(x);
  assert.deepEqual([r.line.map((m) => m.san), r.cp, r.cls], [["Qb6", "Qxb6", "axb6", "a3"], -600, "blunder"], "(its score stays the lesson's)");
});

test("any other move is judged by the searches before and after it", () => {
  const k = known(), x = play("Qb6");
  assert.equal(k.judge(x), null);
  k.keep(pos, found(14, [on(pos, "Bd7 Rad1"), -50]), true);
  assert.equal(k.judge(x), null, "not known yet");
  k.keep(x.pos, found(15, [on(x.pos, "Qxb6 axb6"), 600]));
  const r = k.judge(x);
  assert.deepEqual([r.cls, r.cp, r.bestCp, r.j], ["blunder", -600, -50, null]);
  assert.deepEqual([r.line.map((m) => m.san), r.star.map((m) => m.san)], [["Qb6", "Qxb6", "axb6"], ["Bd7", "Rad1"]]);
  assert.ok(r.best > r.win);
});

test("...by the one before alone, if the move is among its best", () => {
  const k = known(), x = play("Qa5");
  k.keep(pos, found(16, [on(pos, "Bd7 Rad1"), -50], [on(pos, "Qa5 Rad1 Be6"), -60]), true);
  const r = k.judge(x);
  assert.deepEqual([r.cls, r.cp, r.line.map((m) => m.san)], ["best", -60, ["Qa5", "Rad1", "Be6"]]);
});

test("the best move is never held up against what the first search thought of itself", () => {
  const k = known(), x = play("Bd7");
  k.keep(pos, found(14, [on(pos, "Bd7 Rad1"), 0], [on(pos, "Qa5 Rad1"), -40]), true);
  k.keep(x.pos, found(18, [on(x.pos, "Rad1 Bc6"), 45]), true); // a longer search likes it a little less
  assert.deepEqual([k.judge(x).cls, k.judge(x).bestCp], ["best", -40]);
  k.keep(x.pos, found(20, [on(x.pos, "Rad1 Bc6"), 600]), true); // or sees that it was wrong about it
  assert.equal(k.judge(x).cls, "blunder");
});
