// Checks js/maia3.js against the PyTorch reference (tools/maia3_reference.py, run in float64 on
// the same weights by tools/make_test_vectors.py), on positions from held-out Lichess games and
// crafted positions (promotions, en passant, castling, check) for both colours.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BLACK, Position, START_FEN, moveToUci } from "../js/rules.js";
import { loadModel, moveIndex, pickMove } from "../js/maia3.js";

const file = readFileSync(new URL("../model/maia3-5m.bin", import.meta.url));
const model = loadModel(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
const vectors = JSON.parse(readFileSync(new URL("./vectors/maia3-5m.json", import.meta.url), "utf8"));

function replay(start, moves) {
  let pos = Position.fromFEN(start);
  const positions = [pos];
  for (const uci of moves) {
    const m = pos.moveFromUci(uci);
    assert.ok(m, `illegal move ${uci} in ${pos.fen()}`);
    pos = pos.play(m);
    positions.push(pos);
  }
  return positions;
}
const framesOf = (positions) => positions.map((p) => ({ board: p.board, blackToMove: p.turn === BLACK }));

test("the vectors were made from this model file", async () => {
  const { createHash } = await import("node:crypto");
  assert.equal(createHash("sha256").update(file).digest("hex"), vectors.model_sha256);
});

test(`matches the PyTorch reference on ${vectors.cases.length} positions`, () => {
  let worstLogit = 0, worstP = 0, worstValue = 0;
  for (const c of vectors.cases) {
    const moves = c.game !== undefined ? vectors.games[c.game].moves.slice(0, c.ply) : c.moves;
    const positions = replay(c.start_fen ?? START_FEN, moves);
    const pos = positions[positions.length - 1];
    assert.equal(pos.fen(), c.fen, c.note);
    const legal = pos.legalMoves().map(moveToUci);
    assert.deepEqual([...legal].sort(), Object.keys(c.logits).sort(), c.note);

    const frames = framesOf(positions);
    const { logits, value } = model.run(frames, c.self_elo, c.oppo_elo);
    const black = pos.turn === BLACK;
    const ref = Object.entries(c.logits);
    const max = Math.max(...ref.map(([, l]) => l));
    const z = ref.reduce((s, [, l]) => s + Math.exp(l - max), 0);
    const pred = model.predict(frames, legal, c.self_elo, c.oppo_elo);
    for (const [uci, l] of ref) {
      worstLogit = Math.max(worstLogit, Math.abs(logits[moveIndex(uci, black)] - l));
      const p = pred.moves.find((m) => m.uci === uci).p;
      worstP = Math.max(worstP, Math.abs(p - Math.exp(l - max) / z));
    }
    for (let i = 0; i < 3; i++) worstValue = Math.max(worstValue, Math.abs(value[i] - c.value[i]));
    assert.equal(pred.moves[0].uci, c.top, `top move, ${c.note}`);
  }
  // Float32 storage vs the float64 reference: differences are rounding-sized.
  assert.ok(worstLogit < 1e-4, `move logits differ by up to ${worstLogit}`);
  assert.ok(worstP < 1e-5, `move probabilities differ by up to ${worstP}`);
  assert.ok(worstValue < 1e-4, `value logits differ by up to ${worstValue}`);
});

test("predict(): probabilities over legal moves sum to 1, sorted", () => {
  const positions = replay(START_FEN, ["e2e4", "c7c5", "g1f3"]);
  const legal = positions[3].legalMoves().map(moveToUci);
  const { moves, result } = model.predict(framesOf(positions), legal, 1500, 1500);
  assert.equal(moves.length, legal.length);
  assert.ok(Math.abs(moves.reduce((s, m) => s + m.p, 0) - 1) < 1e-9);
  for (let i = 1; i < moves.length; i++) assert.ok(moves[i - 1].p >= moves[i].p);
  assert.ok(Math.abs(result.win + result.draw + result.loss - 1) < 1e-9);
});

test("Elo is clamped to 0..5000 and rounded, like the original", () => {
  const frames = framesOf(replay(START_FEN, ["d2d4"]));
  const a = model.run(frames, 5000, 0).logits, b = model.run(frames, 7000, -50).logits;
  assert.deepEqual(Array.from(a), Array.from(b));
  const c = model.run(frames, 1500, 1500).logits, d = model.run(frames, 1500.4, 1499.6).logits;
  assert.deepEqual(Array.from(c), Array.from(d));
});

test("moveIndex: Black's moves are seen flipped; promotions follow the 4096 from-to pairs", () => {
  assert.equal(moveIndex("e2e4", false), 12 * 64 + 28);
  assert.equal(moveIndex("e7e5", true), 12 * 64 + 28);
  assert.equal(moveIndex("a7a8q", false), 4096);
  assert.equal(moveIndex("h2g1n", true), 4096 + 7 * 32 + 6 * 4 + 3);
  assert.equal(moveIndex("e1g1", false), 4 * 64 + 6);
});

test("pickMove: top move, or sampled by probability", () => {
  const moves = [{ uci: "e2e4", p: 0.5 }, { uci: "d2d4", p: 0.3 }, { uci: "c2c4", p: 0.2 }];
  assert.equal(pickMove(moves, "top"), "e2e4");
  assert.equal(pickMove(moves, "human", () => 0.49), "e2e4");
  assert.equal(pickMove(moves, "human", () => 0.51), "d2d4");
  assert.equal(pickMove(moves, "human", () => 0.95), "c2c4");
  assert.equal(pickMove([], "human"), null);
  // Over many draws the frequencies follow the probabilities.
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const n = 20000, count = { e2e4: 0, d2d4: 0, c2c4: 0 };
  for (let i = 0; i < n; i++) count[pickMove(moves, "human", rand)]++;
  for (const m of moves) assert.ok(Math.abs(count[m.uci] / n - m.p) < 0.015, `${m.uci}: ${count[m.uci] / n}`);
});
