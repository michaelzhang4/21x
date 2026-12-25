import { test } from "node:test";
import assert from "node:assert/strict";
import { Solver, infoOf, plainPuzzle, readIndex, readPuzzle, readSet, stillOf } from "../app/puzzle.js";
import { LEGAL, WRONG, indexOf, mate, setOf } from "./help.js";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const puzzle = (raw) => readPuzzle({ id: "p", ...raw });
const solver = (raw, options) => new Solver(puzzle(raw), options);
/** A clock that's put on by hand. */
const watch = () => { const w = { t: 0, clock: () => w.t }; return w; };

// ---------- Reading ----------

test("a puzzle is read field by field", () => {
  const p = puzzle({ ...LEGAL, id: "lichess_abcde", ask: 2, also: "c4f7 f3e5", fine: ["h2h3", "nonsense", "c4f7"], rating: 1499.6, miss: 0.4, themes: ["mate", "mate", "", 5, "<b>"], lesson: { id: "maroczy-01", key: "k1", part: "practice" } });
  assert.deepEqual([p.side, p.setup, p.mine, p.ask], ["w", 1, 3, 2]);
  assert.deepEqual([p.also, p.fine], [["c4f7"], ["h2h3"]], "the solution itself and doubles aren't in them");
  assert.deepEqual([p.rating, p.miss, p.themes], [1500, 0.4, ["mate"]]);
  assert.deepEqual(p.lesson, { id: "maroczy-01", key: "k1", part: "practice" });
  assert.deepEqual([p.from, p.url], ["Lichess puzzle abcde", "https://lichess.org/training/abcde"], "its id says where it's from");
  assert.ok(p.sound);
  assert.deepEqual(p.line.map((x) => x.san), ["g6", "Nxe5", "Bxd1", "Bxf7+", "Ke7", "Nd5#"]);
});

test("odd fields cost themselves, and no more", () => {
  const p = puzzle({ ...mate(0), id: "p", ask: 9, rating: "high", miss: 7, themes: "fork", also: 5, fine: null, lesson: "x", from: {}, prompt: 3, reasons: { e4: "?", e2e4: 5, d2d4: " No. " } });
  assert.deepEqual([p.ask, p.rating, p.miss, p.themes, p.also, p.fine, p.lesson, p.from, p.prompt, p.reasons], [1, null, null, [], [], [], null, "", "", { d2d4: "No." }]);
  for (const reasons of [null, "x", ["e2e4"]]) assert.deepEqual(puzzle({ ...mate(0), reasons }).reasons, {});
});

test("what isn't a puzzle is null", () => {
  const m = mate(0);
  for (const raw of [null, 5, "x", [], {}, { ...m, id: "" }, { ...m, id: "a b" }, { ...m, fen: "hello" }, { ...m, fen: null }, { ...m, moves: "" }, { ...m, moves: "e2e9" }, { ...m, moves: ["e2e4", null] },
    { ...m, setup: 1 }, { ...m, setup: -1 }, { ...m, setup: "1" }]) assert.equal(readPuzzle(raw), null, JSON.stringify(raw));
});

test("a line that can't be played isn't sound", () => {
  assert.equal(puzzle({ fen: START, moves: "e2e4 e7e5 g1f3" }).sound, true);
  assert.equal(puzzle({ fen: START, moves: "e2e5" }).sound, false);
  assert.equal(puzzle({ fen: START, moves: "e2e4 e2e4" }).sound, false);
  assert.equal(puzzle({ fen: "7k/4P3/6K1/8/8/8/8/8 w - - 0 1", moves: "e7e8q" }).sound, true, "a promotion");
  assert.equal(puzzle({ fen: "8/8/8/8/8/8/8/K7 w - - 0 1", moves: "a1a2" }).sound, false, "no black king");
  assert.equal(puzzle({ fen: "ppppppppp/8/8/8/8/8/8/K6k w - - 0 1", moves: "a1a2" }).sound, false);
});

test("whose puzzle it is, after the moves that are played for you", () => {
  assert.equal(puzzle({ fen: START, moves: "e2e4 e7e5", setup: 1 }).side, "b");
  assert.equal(puzzle({ fen: START, moves: "e2e4 e7e5" }).side, "w");
  assert.equal(puzzle({ fen: START, moves: "e2e4 e7e5 g1f3", setup: 2 }).side, "w");
});

test("a set: bad puzzles are left out and counted", () => {
  const raw = setOf("alpha", 3);
  raw.puzzles.push({ id: "bad" }, raw.puzzles[0], null);
  const set = readSet(raw);
  assert.deepEqual([set.puzzles.length, set.dropped, set.title, set.kind], [3, 3, "Set alpha", "tactics"]);
  assert.equal(readSet({ ...raw, title: "", kind: "???" }).title, "Alpha");
  for (const none of [null, {}, { id: "x", puzzles: [] }, { id: "x", puzzles: [{}] }, { ...raw, id: "../x" }]) assert.equal(readSet(none), null);
});

test("an address is only one of a web page: a file from somebody else can't make a link do anything", () => {
  const bad = ["javascript:alert(1)", " JavaScript:alert(1)", "java\nscript:alert(1)", "data:text/html,<script>1</script>", "vbscript:x", "file:///C:/x", "//evil.example", "x", 5, null];
  for (const url of bad) {
    assert.equal(readPuzzle({ ...LEGAL, url }).url, "", String(url));
    assert.equal(readSet({ id: "s", puzzles: [LEGAL], source: { name: "Somebody", url } }, { own: true }).source.url, "", String(url));
  }
  for (const url of ["https://lichess.org/abc#12", "http://example.org/a?b=c"]) assert.equal(readPuzzle({ ...LEGAL, url }).url, url);
});

test("a puzzle as it stands in a file: what goes without saying isn't in it", () => {
  assert.deepEqual(plainPuzzle(puzzle(mate(3))), mate(3));
  const full = { ...LEGAL, id: "lichess_abcde", ask: 2, also: ["c4f7"], fine: ["h2h3"], themes: ["mate"], rating: 1500, miss: 0.4, lesson: { id: "maroczy-01", key: "k1", part: "practice" }, prompt: "?", why: "!", reasons: { h2h3: "Too slow.", f3g5: "" } };
  assert.deepEqual(plainPuzzle(puzzle(full)), full);
  assert.deepEqual(readPuzzle(plainPuzzle(puzzle(full))), puzzle(full));
});

test("the list of the sets, with and without the ids", () => {
  const raws = [setOf("alpha", 3, { extra: (i) => ({ rating: 1000 + 100 * i, themes: ["fork", "short"] }) }), setOf("beta", 2, { group: "openings" })];
  const index = readIndex(indexOf(raws));
  assert.deepEqual(index.groups.map((g) => g.id), ["openings", "woodpecker"]);
  assert.deepEqual(index.sets[0].rating, [1000, 1100, 1200]);
  assert.deepEqual(index.sets[0].themes, [["fork", 3]], "how long a puzzle is isn't an idea");
  assert.deepEqual(index.sets[0].ids, ["alpha_0000", "alpha_0001", "alpha_0002"]);
  assert.equal(readIndex(indexOf(raws, { withIds: false })).sets[0].ids, null);
  assert.deepEqual(readIndex(null), { built: "", groups: [], sets: [] });
  const odd = readIndex({ sets: [null, { id: "a b", count: 3 }, { id: "gamma", count: 0 }, { id: "delta", count: 4, group: "new-ones", rating: [1, 2], themes: "x" }, { id: "delta", count: 5 }] });
  assert.deepEqual(odd.sets.map((s) => [s.id, s.title, s.count, s.rating]), [["delta", "Delta", 4, null]]);
  assert.deepEqual(odd.groups, [{ id: "new-ones", title: "New ones", blurb: "" }], "a group nobody named still has a heading");
});

test("the groups are the list's own, in its order: a new one is like any other, and one with nothing in it isn't there", () => {
  const groups = ["openings", "attack", "lessons", "woodpecker"].map((id) => ({ id, title: `The ${id}`, blurb: "" }));
  const index = readIndex({ groups, sets: ["lessons", "openings", "attack", "attack", "later"].map((group, i) => ({ id: `s${i}`, group, count: 3 })) });
  assert.deepEqual(index.groups.map((g) => g.title), ["The openings", "The attack", "The lessons", "Later"], "one the list doesn't name comes last");
  assert.deepEqual(index.sets.filter((s) => s.group === "attack").map((s) => s.id), ["s2", "s3"]);
});

// ---------- Solving ----------

test("their move is played first, then it's your turn, and they answer", () => {
  const s = solver(LEGAL);
  assert.deepEqual([s.turn, s.ply, s.side, s.asked], ["setup", 0, "w", 3]);
  assert.equal(s.play("f3e5").verdict, null, "not your turn yet");
  assert.equal(s.advance().san, "g6");
  assert.equal(s.advance(), null, "now it's yours");
  assert.equal(s.turn, "you");
  assert.deepEqual([s.play("f3e5").verdict, s.turn, s.found], ["right", "reply", 1]);
  assert.equal(s.advance().san, "Bxd1");
  s.play("c4f7");
  s.advance();
  assert.deepEqual([s.play("c3d5").verdict, s.over, s.solved, s.how, s.found], ["right", true, true, "right", 3]);
  assert.deepEqual([s.advance(), s.hint(), s.play("e1e2").verdict], [null, null, null], "it's over");
});

test("a wrong move counts and stays off the board; an illegal one is nothing", () => {
  const s = solver(mate(0));
  assert.equal(s.play("a1h8").verdict, null);
  assert.equal(s.play("e2e4").verdict, null);
  const r = s.play(WRONG);
  assert.deepEqual([r.verdict, r.move.san, s.ply, s.wrong, s.tried], ["wrong", "Kf1", 0, 1, [WRONG]]);
  assert.equal(s.play("a1a8").verdict, "right");
  assert.deepEqual([s.solved, s.how, s.result().right], [true, "wrong", false]);
});

test("the same wrong move twice counts twice, and is one of the moves they tried once, after a reload too", () => {
  const s = solver(mate(0));
  s.play(WRONG);
  s.play(WRONG);
  const kept = JSON.parse(JSON.stringify(s));
  for (const x of [s, solver(mate(0), { kept })]) assert.deepEqual([x.wrong, x.tried], [2, [WRONG]]);
});

test("mate by another move is as good", () => {
  const two = { fen: "6k1/5ppp/8/8/8/8/5PPP/R3R1K1 w - - 0 1", moves: "e1e8" }, s = solver(two);
  assert.deepEqual([s.play("a1a8").verdict, s.over, s.solved, s.strayed, s.fork, s.how], ["right", true, true, true, 0, "right"]);
  assert.deepEqual(s.rest, [], "nothing more to show after another mate");
  // In the middle of a line too, and under-promotion.
  const longer = solver({ fen: "6k1/5ppp/8/8/8/8/5PPP/R3R1K1 w - - 0 1", moves: "g1f1 g8f8 e1e8", ask: 2 });
  assert.equal(longer.play("a1a8").verdict, "right");
  assert.ok(longer.solved);
  const queen = { fen: "7k/4P3/6K1/8/8/8/8/8 w - - 0 1", moves: "e7e8q" };
  assert.equal(solver(queen).play("e7e8r").verdict, "right");
  assert.equal(solver(queen).play("e7e8n").verdict, "wrong");
  assert.equal(solver(queen).play("e7e8").verdict, null, "a promotion without its piece isn't a move yet");
});

test("castling and en passant", () => {
  const castle = solver({ fen: "4k3/8/8/8/8/8/8/R3K3 w Q - 0 1", moves: "e1c1" });
  assert.deepEqual([castle.play("e1c1").move.san, castle.solved], ["O-O-O", true]);
  const passing = solver({ fen: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", moves: "e5d6" });
  assert.deepEqual([passing.play("e5d6").move.san, passing.solved], ["exd6", true]);
});

test("a move that's as good solves it; one that's fine costs nothing; both only at the first move", () => {
  const raw = { fen: START, moves: "e2e4 e7e5 g1f3", also: ["d2d4"], fine: ["c2c4", "g1f3"] };
  const a = solver(raw);
  assert.deepEqual([a.play("d2d4").verdict, a.over, a.solved, a.how, a.strayed, a.fork], ["also", true, true, "right", true, 0]);
  const f = solver(raw);
  assert.deepEqual([f.play("c2c4").verdict, f.ply, f.fines, f.wrong, f.how], ["fine", 0, 1, 0, "right"]);
  assert.equal(f.play("a2a3").verdict, "wrong");
  const later = solver({ ...raw, fine: ["d2d4"], also: [] });
  later.play("e2e4");
  later.advance();
  assert.equal(later.play("d2d4").verdict, "wrong", "at the second move it isn't that position any more");
});

test("ask: fewer moves to find than the line has, and the rest to show", () => {
  const s = solver({ ...LEGAL, ask: 1 });
  s.advance();
  s.play("f3e5");
  assert.deepEqual([s.over, s.solved, s.asked, s.found], [true, true, 1, 1]);
  assert.deepEqual(s.rest.map((x) => x.san), ["Bxd1", "Bxf7+", "Ke7", "Nd5#"]);
  assert.equal(s.solution().line.length, 6);
});

test("the level check: one move, right or wrong", () => {
  const right = solver(LEGAL, { once: true }), wrong = solver(LEGAL, { once: true });
  for (const s of [right, wrong]) s.advance();
  right.play("f3e5");
  wrong.play("h2h3");
  assert.deepEqual([right.over, right.solved, right.how], [true, true, "right"]);
  assert.deepEqual([wrong.over, wrong.solved, wrong.how], [true, false, "wrong"]);
});

test("in a drill, what another line of the set plays there is fine, whatever the order of the moves", () => {
  const set = readSet({ id: "drill", kind: "drill", puzzles: [
    { id: "d1", fen: START, setup: 1, moves: "e2e4 c7c5 g1f3 g7g6 d2d4" },
    { id: "d2", fen: START, setup: 1, moves: "e2e4 c7c5 g1f3 d7d6" },
    { id: "d3", fen: START, setup: 1, moves: "g1f3 c7c5 e2e4 b8c6" }] });
  const s = new Solver(set.puzzles[0], { set });
  s.advance();
  s.play("c7c5");
  s.advance();
  assert.deepEqual([s.play("d7d6").verdict, s.play("b8c6").verdict, s.play("e7e6").verdict], ["fine", "fine", "wrong"]);
  s.play("g7g6");
  assert.deepEqual([s.solved, s.how, s.fines, s.rest.map((x) => x.san)], [true, "wrong", 2, ["d4"]], "the line ends with a move of theirs");
  assert.equal(new Solver(set.puzzles[0], { set: { ...set, kind: "tactics" } }).drill, null);
});

test("a drill for White: the first move is yours", () => {
  const set = readSet({ id: "drill", kind: "drill", side: "w", puzzles: [
    { id: "w1", fen: START, moves: "e2e4 e7e5 f2f4 e5f4 g1f3" }, { id: "w2", fen: START, moves: "e2e4 e7e5 g1f3 b8c6 f1c4" }, { id: "w3", fen: START, moves: "d2d4 d7d5 c2c4" }] });
  const s = new Solver(set.puzzles[0], { set });
  assert.deepEqual([set.side, s.side, s.turn, s.asked, stillOf(set.puzzles[0]).side], ["w", "w", "you", 3, "w"]);
  assert.deepEqual([s.play("d2d4").verdict, s.play("a2a3").verdict, s.play("e2e4").verdict, s.turn], ["fine", "wrong", "right", "reply"]);
  s.advance();
  assert.deepEqual([s.play("g1f3").verdict, s.play("f1c4").verdict, s.play("f2f4").verdict], ["fine", "wrong", "right"]);
  s.advance();
  assert.deepEqual([s.play("g1f3").verdict, s.solved, s.wrong, s.fines], ["right", true, 2, 2]);
});

test("a drill with a nonsense line in it still works", () => {
  const set = readSet({ id: "drill", kind: "drill", puzzles: [{ id: "d1", fen: START, moves: "e2e4 c7c5" }, { id: "d2", fen: START, moves: "e7e5 a1a8 h3h4 e8e1 b2b1q" }, { id: "d3", fen: "8/8/8/8/8/8/8/8 w - - 0 1", moves: "a1a2" }] });
  assert.equal(new Solver(set.puzzles[0], { set }).play("d2d4").verdict, "wrong");
});

test("hints: the piece, then its square; it's not right first time any more", () => {
  const s = solver(LEGAL);
  assert.equal(s.hint(), null, "not your turn");
  s.advance();
  assert.equal(s.hinted, null);
  assert.deepEqual(s.hint(), { step: 1, from: 21, to: null });
  assert.deepEqual(s.hint(), { step: 2, from: 21, to: 36 });
  assert.deepEqual(s.hint(), { step: 2, from: 21, to: 36 });
  assert.equal(s.hints, 2);
  s.play("f3e5");
  assert.equal(s.hinted, null);
  s.advance();
  assert.deepEqual(s.hint(), { step: 1, from: 26, to: null }, "the next move has hints of its own");
  assert.equal(s.how, "hint");
});

test("giving up, and having looked at the analysis", () => {
  const s = solver(LEGAL);
  s.show();
  assert.deepEqual([s.over, s.solved, s.how, s.rest.length], [true, false, "shown", 6]);
  const l = solver(mate(0));
  l.look();
  l.play("a1a8");
  assert.deepEqual([l.how, l.result().right], ["looked", false]);
  l.look();
  const w = solver(mate(0));
  w.play("a1a8");
  w.look();
  assert.equal(w.how, "right", "looking afterwards is only sensible");
});

test("the clock runs while it's your turn, and stands still when the page is hidden", () => {
  const w = watch(), s = solver(LEGAL, { clock: w.clock });
  w.t = 5000;
  assert.equal(s.ms, 0, "their first move isn't your time");
  s.advance();
  w.t = 8000;
  s.pause();
  w.t = 60000;
  s.resume();
  s.resume();
  w.t = 61000;
  s.play("f3e5");
  assert.equal(s.msFirst, 4000);
  s.advance();
  s.play("c4f7");
  s.advance();
  w.t = 63000;
  s.play("c3d5");
  w.t = 99000;
  assert.deepEqual([s.ms, s.result().msFirst], [6000, 4000]);
  const hidden = solver(mate(0), { clock: w.clock });
  hidden.pause();
  w.t += 5000;
  hidden.play("a1a8");
  assert.equal(hidden.ms, 0);
});

test("for the stage: the picture before, the moves so far, the solution", () => {
  const p = puzzle(LEGAL), s = new Solver(p), still = stillOf(p);
  assert.deepEqual([still.place.path, still.place.base, still.side, still.line], [["g7g6"], LEGAL.fen, "w", []]);
  assert.equal(still.place.last.to, 46);
  s.advance();
  s.play("f3e5");
  const scene = s.scene();
  assert.deepEqual([scene.line.map((x) => x.san), scene.first, scene.place.path, scene.id], [["g6", "Nxe5"], 1, [], "puzzle:legal"]);
  s.advance();
  assert.equal(scene.line.length, 2, "a scene that's shown doesn't change under the stage's hands");
  assert.equal(s.solution().line.length, 6);
  assert.equal(stillOf(puzzle(mate(0))).place.last, null);
});

test("a page that's dropped goes on with half a puzzle", () => {
  const w = watch(), s = solver(LEGAL, { clock: w.clock });
  s.advance();
  w.t = 3000;
  s.play("h2h3");
  s.play("f3e5");
  s.advance();
  s.hint();
  const kept = JSON.parse(JSON.stringify(s)), w2 = watch(), b = solver(LEGAL, { kept, clock: w2.clock });
  assert.deepEqual([b.ply, b.found, b.wrong, b.tried, b.hints, b.turn, b.how, b.ms, b.msFirst], [3, 1, 1, ["h2h3"], 1, "you", "wrong", 3000, 3000]);
  assert.equal(b.hinted.step, 1);
  w2.t = 1000;
  b.play("c4f7");
  b.advance();
  b.play("c3d5");
  assert.deepEqual([b.solved, b.ms], [true, 4000]);
  const over = solver(LEGAL, { kept: JSON.parse(JSON.stringify(b)) });
  assert.deepEqual([over.over, over.solved, over.ply, over.ms], [true, true, 6, 4000]);
});

test("solved by another move, dropped and taken up again", () => {
  const two = { fen: "6k1/5ppp/8/8/8/8/5PPP/R3R1K1 w - - 0 1", moves: "e1e8" }, s = solver(two);
  s.play("a1a8");
  const b = solver(two, { kept: JSON.parse(JSON.stringify(s)) });
  assert.deepEqual([b.over, b.solved, b.strayed, b.played.map((x) => x.san)], [true, true, true, ["Ra8#"]]);
});

test("half a puzzle that's odd, or another one's, begins anew or as far as it makes sense", () => {
  for (const kept of [5, "x", [], {}, { id: "other", ply: 3 }]) assert.equal(solver(LEGAL, { kept }).ply, 0);
  const b = solver(LEGAL, { kept: { id: "legal", ply: 99, wrong: -2, tried: "x", ms: "long", step: 7, over: false, other: "a1a1" } });
  assert.deepEqual([b.over, b.solved, b.wrong, b.ms, b.hinted], [true, true, 0, 0, null], "all of its moves are there: it's solved");
});

test("the entry a set of your own gets in the list", () => {
  const info = infoOf(readSet(setOf("yours-1", 2), { own: true }));
  assert.deepEqual([info.group, info.own, info.count, info.rating, "puzzles" in info, "dropped" in info], ["yours", true, 2, null, false, false]);
});
