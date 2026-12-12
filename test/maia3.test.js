// Checks js/maia3.js against the PyTorch reference (tools/maia3_reference.py, run in float64 on
// the same weights by tools/make_test_vectors.py), on positions from held-out Lichess games and
// crafted positions (promotions, en passant, castling, check) for both colours; also with the
// network split into parts as across threads, and with the plain-JavaScript kernels.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { BLACK, Position, START_FEN, moveToUci } from "../js/rules.js";
import { loadModel, maxParts, moveIndex, pickMove, readWeights, splitModel } from "../js/maia3.js";
import { readModelFile } from "../tools/model-file.js";

const file = readModelFile();
const model = loadModel(file);
const vectors = JSON.parse(readFileSync(new URL("./vectors/maia3-79m.json", import.meta.url), "utf8"));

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
const positionsOf = (c) => replay(c.start_fen ?? START_FEN, c.game !== undefined ? vectors.games[c.game].moves.slice(0, c.ply) : c.moves);

/** Largest differences from the reference over `cases`, checking the top move of each. */
async function compare(m, cases) {
  let logit = 0, prob = 0, value = 0;
  for (const c of cases) {
    const positions = positionsOf(c);
    const pos = positions[positions.length - 1];
    assert.equal(pos.fen(), c.fen, c.note);
    const legal = pos.legalMoves().map(moveToUci);
    assert.deepEqual([...legal].sort(), Object.keys(c.logits).sort(), c.note);
    const frames = framesOf(positions);
    const out = await m.run(frames, c.self_elo, c.oppo_elo);
    const pred = await m.predict(frames, legal, c.self_elo, c.oppo_elo);
    const black = pos.turn === BLACK;
    const ref = Object.entries(c.logits);
    const max = Math.max(...ref.map(([, l]) => l));
    const z = ref.reduce((s, [, l]) => s + Math.exp(l - max), 0);
    for (const [uci, l] of ref) {
      logit = Math.max(logit, Math.abs(out.logits[moveIndex(uci, black)] - l));
      prob = Math.max(prob, Math.abs(pred.moves.find((x) => x.uci === uci).p - Math.exp(l - max) / z));
    }
    for (let i = 0; i < 3; i++) value = Math.max(value, Math.abs(out.value[i] - c.value[i]));
    assert.equal(pred.moves[0].uci, c.top, `top move, ${c.note}`);
  }
  return { logit, prob, value };
}

// Float32 arithmetic vs the float64 reference: differences are rounding-sized (in practice up to
// about 3e-5 for logits and 6e-6 for probabilities).
const LIMITS = { logit: 2e-4, prob: 2e-5, value: 1e-4 };
function within(worst, label) {
  for (const k of Object.keys(LIMITS)) assert.ok(worst[k] < LIMITS[k], `${label}: ${k} differs by up to ${worst[k]}`);
}

test("the vectors were made from this model file", () => {
  assert.equal(createHash("sha256").update(file).digest("hex"), vectors.model_sha256);
  assert.equal(readWeights(file).header.model, "Maia3-79M");
});

test(`matches the PyTorch reference on ${vectors.cases.length} positions`, async () => {
  assert.equal(model.backend, "wasm");
  within(await compare(model, vectors.cases), "one part");
});

test("split into 3 parts (as across threads): same answers", async () => {
  const split = loadModel(file, { parts: 3 });
  assert.equal(split.threads, 3); // (here all on this thread)
  within(await compare(split, vectors.cases.filter((_, i) => i % 6 === 0)), "3 parts");
});

test("plain-JavaScript kernels: same answers", async () => {
  const slow = loadModel(file, { js: true });
  assert.equal(slow.backend, "js");
  within(await compare(slow, [vectors.cases[0], vectors.cases[vectors.cases.length - 9]]), "JavaScript");
});

test("splitModel divides heads, feed-forward and policy units without gaps", () => {
  const { parts } = splitModel(file, 3);
  const c = model.config;
  const cover = (key, total) => {
    assert.equal(parts[0][key][0], 0);
    for (let i = 1; i < parts.length; i++) assert.equal(parts[i][key][0], parts[i - 1][key][1]);
    assert.equal(parts[parts.length - 1][key][1], total);
  };
  cover("heads", c.num_heads);
  cover("ff", c.mlp_dim);
  cover("hd", c.head_hid_dim);
  assert.equal(splitModel(file, 1000).parts.length, maxParts(c));
});

test("predict(): probabilities over legal moves sum to 1, sorted", async () => {
  const positions = replay(START_FEN, ["e2e4", "c7c5", "g1f3"]);
  const legal = positions[3].legalMoves().map(moveToUci);
  const { moves, result } = await model.predict(framesOf(positions), legal, 1500, 1500);
  assert.equal(moves.length, legal.length);
  assert.ok(Math.abs(moves.reduce((s, m) => s + m.p, 0) - 1) < 1e-9);
  for (let i = 1; i < moves.length; i++) assert.ok(moves[i - 1].p >= moves[i].p);
  assert.ok(Math.abs(result.win + result.draw + result.loss - 1) < 1e-9);
});

test("Elo is clamped to 0..5000 and rounded, like the original", async () => {
  const frames = framesOf(replay(START_FEN, ["d2d4"]));
  const a = (await model.run(frames, 5000, 0)).logits, b = (await model.run(frames, 7000, -50)).logits;
  assert.deepEqual(Array.from(a), Array.from(b));
  const c = (await model.run(frames, 1500, 1500)).logits, d = (await model.run(frames, 1500.4, 1499.6)).logits;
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
