// The board on screen, as far as it goes without a browser: which move a tap or a drag comes to. (A stand-in for the page takes what's drawn.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { destinations } from "../coach/app/chess.js";
import { Question } from "../coach/app/question.js";
import { Stage } from "../coach/app/stage.js";
import { BoardView, castlingOnto } from "../js/board.js";
import { Position, moveToUci, parseSquare as sq, squareName } from "../js/rules.js";

/** "h1 g1, a1 c1": the rooks the king can castle with in a position, each with where the king lands. */
const onto = (fen, from, dests = null) => { const pos = Position.fromFEN(fen), k = sq(from); return [...castlingOnto(pos, k, dests || destinations(pos, k) || [])].map((p) => p.map(squareName).join(" ")).join(", "); };

test("a king can castle by going onto its rook, where it may castle that way", () => {
  assert.equal(onto("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "e1"), "h1 g1, a1 c1");
  assert.equal(onto("r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1", "e8"), "h8 g8, a8 c8");
  assert.equal(onto("r3k2r/8/8/8/8/8/8/R3K2R w Qkq - 0 1", "e1"), "a1 c1", "it has lost the right on that side");
  assert.equal(onto("r3kr2/8/8/8/8/8/8/R3K2R w KQq - 0 1", "e1"), "a1 c1", "not through check");
  assert.equal(onto("4k3/8/8/8/8/8/8/R3KB1R w KQ - 0 1", "e1"), "a1 c1", "nor past a piece");
  assert.equal(onto("4k3/8/8/8/8/8/8/R4K1R w - - 0 1", "f1"), "");
  assert.equal(onto("4k3/8/8/8/8/8/8/K3R2R w - - 0 1", "e1"), "", "another piece where the king begins");
  assert.equal(onto("r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1", "e1", [sq("g1"), sq("c1")]), "", "it's the other side's move");
  assert.equal(onto("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "e1", Array.from({ length: 64 }, (_, i) => i)), "", "where a piece can be put anywhere, the rook's square is one like any other");
});

/** Something on the page that lets everything happen to it; a board of these is 800 wide. */
const element = () => ({
  style: {}, dataset: {}, heard: {}, classList: { toggle() {}, add() {}, remove() {} }, appendChild() {}, append() {}, prepend() {}, remove() {}, insertAdjacentHTML() {}, setAttribute() {}, setPointerCapture() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 800 }), addEventListener(type, fn) { this.heard[type] = fn; },
  querySelector: (q) => (q === ".cur" ? null : element()), querySelectorAll: () => [],
});
globalThis.document = { createElement: element, createElementNS: element, getElementById: () => null, body: element() };
globalThis.matchMedia = () => ({ matches: false });

/** A finger on a board: { tap(square), drag(from, to) }. */
function finger(board) {
  const at = (name) => { const [col, row] = board.cell(sq(name)); return { clientX: col * 100 + 50, clientY: row * 100 + 50, pointerId: 1, button: 0, preventDefault() {} }; };
  const { heard } = board.el, soon = () => new Promise((go) => setTimeout(go)); // (some moves are made a moment later)
  return {
    async tap(name) { heard.pointerdown(at(name)); heard.pointerup(at(name)); await soon(); },
    async drag(from, to) { heard.pointerdown(at(from)); heard.pointermove(at(to)); heard.pointerup(at(to)); await soon(); },
  };
}

test("by a tap on both, or by dragging it there; and any other move as ever", async () => {
  const pos = Position.fromFEN("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1"), moves = [];
  const board = new BoardView(element(), { movesFrom: (from) => destinations(pos, from), onMove: (from, to, { dragged }) => { moves.push(`${squareName(from)}${squareName(to)}${dragged ? " dragged" : ""}`); } });
  board.render({ pos, orientation: "white", lastMove: null, check: -1, interactive: true, showDests: true });
  const { tap, drag } = finger(board);
  await tap("e1"); await tap("h1");
  await tap("e1"); await tap("a1");
  await drag("e1", "h1");
  await tap("e1"); await tap("g1");
  await drag("e1", "e2");
  await tap("h1"); await tap("h5"); // (the rook by itself is still a rook)
  await drag("e1", "a8"); await tap("e1"); // (not there, so it's still picked up, and put down again)
  await tap("a1"); await tap("e1"); await tap("e2"); // (the other way round it's only another piece that's picked)
  assert.deepEqual(moves, ["e1g1", "e1c1", "e1g1 dragged", "e1g1", "e1e2 dragged", "h1h5", "e1e2"]);
});

/** A lesson's question on the course's own board: { question, stage, tap, drag }. */
function asked(fen, side) {
  const stage = new Stage({ board: element(), box: element(), settings: () => ({ dots: true, sound: false }) });
  const app = { stage, panel: element(), looked: new Set(), resume: null, store: { settings: {}, items: {} }, isShowing: () => true };
  const question = new Question(app, { key: "one", kind: "ask", side, pos: Position.fromFEN(fen), prompt: "What do you play?", hints: [] }, { onNext() {} });
  question.show();
  return { question, stage, ...finger(stage.board) };
}

test("in a lesson's question, where a move can be taken up again, only a king that may castle does so by its rook", async () => {
  // The Dragon's lesson 8, step 4: the king goes from f7 to e8. From f7 it could also go to g8, but the rook on h8 is only a rook.
  const { question, stage, tap, drag } = asked("r1b4r/p3pkbp/2p2np1/q2p4/3B4/1BN5/PPP2PPP/R2QK2R b KQ - 1 13", "b");
  const now = () => question.move && moveToUci(question.move);
  await tap("f7"); await tap("e8");
  assert.equal(now(), "f7e8");
  await tap("e8"); await tap("h8");
  assert.equal(now(), null, "the move is taken back, not changed into another");
  assert.equal(squareName(stage.board.selected), "h8", "and the rook is picked up");
  await tap("e8"); // (from there the rook can go to e8)
  assert.equal(now(), "h8e8");
  await tap("f7"); await tap("e8"); await drag("e8", "h8");
  assert.equal(now(), "f7e8", "dragged there, it goes back, and is still picked up");
  await tap("g8");
  assert.equal(now(), "f7g8", "where it can go, it goes");

  // And where it may castle, it does: also with another move on the board, which that takes back.
  const castles = asked("r3k2r/pppq1ppp/2npbn2/2b1p3/4P3/2NPBN2/PPPQBPPP/R3K2R b KQkq - 0 9", "b"), its = () => castles.question.move && moveToUci(castles.question.move);
  await castles.tap("e8"); await castles.tap("h8");
  assert.equal(its(), "e8g8");
  await castles.tap("a7"); await castles.tap("a6");
  assert.equal(its(), "a7a6");
  await castles.tap("e8"); await castles.tap("a8");
  assert.equal(its(), "e8c8");
});
