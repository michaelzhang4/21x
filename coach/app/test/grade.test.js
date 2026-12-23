import { test } from "node:test";
import assert from "node:assert/strict";
import { moveToUci } from "../../../js/rules.js";
import { moveFromSan, position } from "../chess.js";
import { CLASSES, GLYPHS, bestWin, chances, classOf, defaultRating, gradeOf, judgeMove, matchIdeas, starOf, verdictOf, words } from "../grade.js";

// Black to move in the Maroczy; numbers as the build writes them.
const pos = position("r1bq1rk1/pp2pp1p/3p1np1/8/2PQP3/2N5/PP2BPPP/R4RK1 b - - 4 11");
const uci = (san) => moveToUci(moveFromSan(pos, san));
const row = (san, cp, win, cls, reply = [], maia) => [uci(san), { san, cp, win, cls, reply, maia }];
const table = Object.fromEntries([
  row("Bd7", -56, 44.9, "best", ["Rad1", "Bc6"], { 1800: 0.1, 2500: 0.08 }),
  row("Qa5", -62, 44.3, "best", ["Rad1"]),
  row("b6", -90, 41.8, "good"),
  row("a6", -100, 40.9, "good"),
  row("Re8", -112, 39.8, "ok"),
  row("Ng4", -190, 33.2, "inaccuracy", ["Rad1", "Be6"]),
  row("b5", -300, 24.9, "mistake", ["cxb5"]),
  row("Qb6", -600, 9.9, "blunder", ["Qxb6"]),
]);
const plan = (san, tag, also = []) => ({ uci: uci(san), san, tag, also: also.map(uci), line: [] });
const question = {
  pos, table,
  plans: [plan("Bd7", "main"), plan("Qa5", "good", ["Be6"]), plan("b6", "playable")],
  mistakes: [{ uci: uci("b5"), san: "b5", line: [] }],
};

test("winning chances", () => {
  assert.equal(Math.round(chances(0)), 50);
  assert.ok(Math.abs(chances(-56) - 44.9) < 0.05, "the same scale as the build's");
  assert.equal(chances(99997), 100);
  assert.equal(chances(-99997), 0);
});

test("classes follow the points given up", () => {
  assert.deepEqual([0, 2, 2.1, 5, 9, 15, 25, 31].map(classOf), ["best", "best", "good", "good", "ok", "inaccuracy", "mistake", "blunder"]);
  assert.equal(bestWin(table), 44.9);
  assert.equal(bestWin(null), null);
  assert.equal(bestWin({ a: null, b: "x", c: {} }), null);
});

test("a move is graded by two scores", () => {
  const worse = gradeOf(-56, -320);
  assert.deepEqual([worse.cls, Math.round(worse.best), Math.round(worse.win)], ["mistake", 45, 24]);
  assert.deepEqual(gradeOf(-56, -20), { cls: "best", best: chances(-20), win: chances(-20) }, "better than the best: then it's the best");
  assert.equal(gradeOf(99995, 400).cls, "inaccuracy", "winning, but it was mate");
  assert.equal(gradeOf(99995, 99990).cls, "best", "mate is mate");
  assert.equal(gradeOf(20, -99998).cls, "blunder");
  assert.deepEqual(Object.keys(GLYPHS), Object.keys(CLASSES).filter((c) => !CLASSES[c].worth), "the marks are for the bad ones");
});

test("a plan's first move", () => {
  const j = judgeMove(question, uci("Bd7"));
  assert.equal(j.plan, 0);
  assert.equal(j.how, "first");
  assert.equal(j.worth, 2);
  assert.deepEqual(j.line.map((x) => x.san), ["Bd7", "Rad1", "Bc6"], "the move, then how play goes on");
  assert.equal(j.humans[1800], 0.1);
});

test("another move that serves a plan, even one the table lacks", () => {
  const j = judgeMove(question, uci("Be6"));
  assert.equal(j.plan, 1);
  assert.equal(j.how, "also");
  assert.equal(j.worth, 2);
  assert.equal(j.win, null);
  assert.equal(j.cls, null);
});

test("a playable plan is worth something, a listed mistake nothing", () => {
  assert.equal(judgeMove(question, uci("b6")).worth, 2, "the table calls it good");
  const weaker = { ...question, table: { ...table, [uci("b6")]: { san: "b6", cp: -190, win: 33.2, cls: "inaccuracy" } } };
  assert.equal(judgeMove(weaker, uci("b6")).worth, 1);
  const j = judgeMove(question, uci("b5"));
  assert.equal(j.mistake, 0);
  assert.equal(j.worth, 0);
  assert.equal(judgeMove({ ...question, table: null }, uci("b5")).worth, 0, "also without a table");
});

test("a move the author calls sound is never worth nothing", () => {
  const q = { ...question, alsoFine: [{ uci: uci("Re8"), san: "Re8", why: "Sound." }, { uci: uci("Ng4"), san: "Ng4", why: "" }, { uci: uci("a6"), san: "a6", why: "" }] };
  assert.deepEqual(["Re8", "Ng4", "a6"].map((s) => { const j = judgeMove(q, uci(s)); return [j.fine, j.cls, j.worth]; }), [[0, "ok", 1], [1, "inaccuracy", 1], [2, "good", 2]]);
  assert.deepEqual([judgeMove({ ...q, table: null }, uci("Re8")).worth, judgeMove(q, uci("Bd7")).fine, judgeMove(question, uci("Re8")).fine], [1, -1, -1]);
});

test("what a move is held up against: the lesson's own if it's as good as any", () => {
  assert.equal(starOf(question).san, "Bd7");
  assert.equal(starOf({ ...question, plans: [plan("b6", "main")] }).san, "b6", "good is good enough");
  assert.equal(starOf({ ...question, plans: [plan("Re8", "main")] }).san, "Bd7", "only playable: then the table's best");
  assert.equal(starOf({ ...question, plans: [plan("Qa5", "good")] }).san, "Bd7", "not one of the others");
  assert.equal(starOf({ pos, table, answers: [uci("Qa5")] }).san, "Qa5", "practice: the answer");
  assert.equal(starOf({ pos, table: null, plans: [] }), null);
  assert.equal(starOf({ pos, table: { [uci("a6")]: { san: "a6" } }, plans: [] }), null, "a table without scores");
  assert.deepEqual([starOf(question).cp, judgeMove(question, uci("Be6")).cp], [-56, null]);
});

test("what's said of a move, and how it looks", () => {
  const said = (q, san) => { const { words: w, tone } = verdictOf(q, judgeMove(q, uci(san))); return [w, tone]; };
  assert.deepEqual(said(question, "Bd7"), [CLASSES.best.words, "good"]);
  assert.deepEqual(said(question, "Re8"), [CLASSES.ok.words, "fair"]);
  assert.deepEqual(said(question, "Qb6"), ["A blunder", "bad"]);
  assert.deepEqual(said(question, "Be6"), ["A good move", "good"], "a plan's move that the table lacks");
  assert.deepEqual(said({ ...question, mistakes: [{ uci: uci("a6"), san: "a6", line: [] }] }, "a6"), ["Not a good idea here", "bad"], "the author knows better than the table");
  assert.deepEqual(said({ ...question, alsoFine: [{ uci: uci("Ng4"), san: "Ng4", why: "" }] }, "Ng4"), ["A fine move, if not the main idea here", "fair"]);
  assert.deepEqual(said({ ...question, plans: [plan("Ng4", "playable")] }, "Ng4"), ["Playable", "fair"]);
  assert.deepEqual(said({ ...question, table: null }, "a6"), ["", "none"]);
  const practice = { pos, table, answers: [uci("Qa5")] };
  assert.deepEqual([said(practice, "Qa5"), said(practice, "Bd7"), said(practice, "b5")],
    [["That's the move", "good"], ["A good move, but not the point of this position", "fair"], ["A mistake", "bad"]]);
});

test("any other move is judged by the table", () => {
  assert.deepEqual(["a6", "Re8", "Ng4", "Qb6"].map((s) => { const j = judgeMove(question, uci(s)); return [j.cls, j.worth]; }),
    [["good", 2], ["ok", 1], ["inaccuracy", 0], ["blunder", 0]]);
  const bare = { ...question, table: { [uci("a6")]: { win: 40.9 }, [uci("Bd7")]: { cp: -56 } } };
  assert.equal(judgeMove(bare, uci("a6")).cls, "good", "the class is worked out when it's missing");
  const unknown = judgeMove({ ...question, table: undefined }, uci("a6"));
  assert.deepEqual([unknown.cls, unknown.worth, unknown.plan, unknown.mistake], [null, null, -1, -1]);
  assert.equal(judgeMove(question, "a1a2"), null, "not a legal move");
});

test("odd tables don't break it", () => {
  for (const t of [[], "x", { [uci("a6")]: "good" }, { [uci("a6")]: { cls: "superb", reply: "Rad1", maia: 3 } }]) {
    const j = judgeMove({ ...question, table: t }, uci("a6"));
    assert.equal(j.san, "a6");
    assert.equal(j.line.length, 1);
  }
  const repeated = judgeMove({ ...question, table: { [uci("a6")]: { win: 40, reply: ["a6", "Rad1"] } } }, uci("a6"));
  assert.deepEqual(repeated.line.map((x) => x.san), ["a6", "Rad1"], "a reply that repeats the move");
});

test("in practice only the answers get full marks", () => {
  const q = { pos, table, answers: [uci("Qa5")] };
  assert.equal(judgeMove(q, uci("Qa5")).worth, 2);
  assert.equal(judgeMove(q, uci("Bd7")).worth, 1, "good, but not the pattern");
  assert.equal(judgeMove(q, uci("b5")).worth, 0);
  assert.equal(judgeMove({ ...q, table: null }, uci("Bd7")).worth, null);
});

// ---------- The player's words ----------

const has = (text, ...expected) => { const w = words(text); for (const x of expected) assert.ok(w.has(x), `"${text}" should give ${x}, gave ${[...w].join(" ")}`); };
const hasNot = (text, ...not) => { const w = words(text); for (const x of not) assert.ok(!w.has(x), `"${text}" shouldn't give ${x}, gave ${[...w].join(" ")}`); };

test("moves in the text give their piece and square", () => {
  has("Nxd4 then Bd7-c6", "knight", "take", "d4", "bishop", "c6");
  has("...d5!", "d5");
  has("O-O and then a5", "castl", "a5");
});

test("different words for the same thing", () => {
  const same = (a, b) => assert.deepEqual([...words(a)].sort(), [...words(b)].sort());
  same("swap knights", "exchanging knights");
  same("trade", "swapping");
  same("sac", "sacrifice");
  same("queen-side", "queenside");
  same("the centre", "the center");
});

test("dictated text", () => {
  has("night to c four", "knight", "c4");
  has("rook to see eight", "rook", "c8");
  has("bishop dee seven", "d7");
  has("put the knight on c 5", "c5");
  has("push the a pawn", "pawn", "apawn");
  assert.deepEqual([...words("a-pawn")].sort(), ["apawn", "pawn"]);
  has("be five", "b5");
  has("pawn to a five", "a5");
  hasNot("I see four plans, a two bishop attack", "a2");
  hasNot("it's all done and the bishop is gone", "d1", "g1");
  hasNot("see for yourself, be one step ahead", "c4", "b1");
});

const ideas = [
  { text: "The knight belongs on c5", match: ["c5", "knight"] },
  { text: "Swap a pair of pieces, you have less room", match: ["trade", "less space", "cramped", "room"] },
  { text: "...a5 stops b4", match: ["a5", "b4"] },
];

test("ideas are ticked when the words mention them", () => {
  assert.deepEqual(matchIdeas("knight to c5", ideas), [true, false, false]);
  assert.deepEqual(matchIdeas("I'm cramped so I exchange knights on d4", ideas), [false, true, false]);
  assert.deepEqual(matchIdeas("a5 then Nd7-c5", ideas), [true, false, true]);
  assert.deepEqual(matchIdeas("Nc5", ideas), [true, false, false]);
  assert.deepEqual(matchIdeas("", ideas), [false, false, false]);
  assert.deepEqual(matchIdeas("develop my pieces", ideas), [false, false, false]);
});

test("a vague word alone isn't enough, unless it's all there is", () => {
  assert.deepEqual(matchIdeas("improve my knight", ideas), [false, false, false]);
  assert.deepEqual(matchIdeas("improve my knight", [{ text: "Move the knight", match: ["knight"] }]), [true]);
  assert.deepEqual(matchIdeas("attack with the queen", [{ text: "x", match: ["attack", "queen"] }]), [true]);
  assert.deepEqual(matchIdeas("anything", [{ text: "x", match: [] }]), [false]);
});

test("the first guess at how it went", () => {
  assert.equal(defaultRating({ worth: 2, ticks: [true, true, false] }), "got");
  assert.equal(defaultRating({ worth: 2, ticks: [false, false, false] }), "partly", "the move without the idea");
  assert.equal(defaultRating({ worth: 2, ticks: [true, true], hints: 1 }), "partly", "with help");
  assert.equal(defaultRating({ worth: 2 }), "got", "no ideas to tick");
  assert.equal(defaultRating({ worth: 0, ticks: [true, true, false] }), "partly", "the idea without the move");
  assert.equal(defaultRating({ worth: 0, ticks: [false, true, false, false] }), "missed");
  assert.equal(defaultRating({ worth: 0 }), "missed");
  assert.equal(defaultRating({ worth: 1, ticks: [true] }), "partly");
  assert.equal(defaultRating({ worth: null, ticks: [] }), "partly");
  assert.equal(defaultRating({ worth: null, ticks: [], gaveUp: true }), "missed");
});
