// Checks js/rules.js: perft node counts, and every move of random games against python-chess
// (tools/make_rules_vectors.py): SAN, legal move counts, FENs and how each game ends.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Position, START_FEN, gameResult, moveToUci, toPgn } from "../js/rules.js";

function perft(pos, depth) {
  const moves = pos.legalMoves();
  if (depth === 1) return moves.length;
  let n = 0;
  for (const m of moves) n += perft(pos.play(m), depth - 1);
  return n;
}

// The standard perft positions: https://www.chessprogramming.org/Perft_Results
const PERFT = [
  ["start", START_FEN, [20, 400, 8902, 197281, 4865609]],
  ["kiwipete", "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", [48, 2039, 97862, 4085603]],
  ["position 3", "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", [14, 191, 2812, 43238, 674624]],
  ["position 4", "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", [6, 264, 9467, 422333]],
  ["position 4 mirrored", "r2q1rk1/pP1p2pp/Q4n2/bbp1p3/Np6/1B3NBn/pPPP1PPP/R3K2R b KQ - 0 1", [6, 264, 9467, 422333]],
  ["position 5", "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", [44, 1486, 62379, 2103487]],
  ["position 6", "r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10", [46, 2079, 89890, 3894594]],
];

for (const [name, fen, counts] of PERFT) {
  test(`perft: ${name} to depth ${counts.length}`, () => {
    const pos = Position.fromFEN(fen);
    assert.deepEqual(counts.map((_, i) => perft(pos, i + 1)), counts);
  });
}

test("FEN round trip", () => {
  for (const [, fen] of PERFT) assert.equal(Position.fromFEN(fen).fen(), fen);
  // An en passant square is only written when the capture is possible (as python-chess and Lichess do).
  assert.equal(Position.fromFEN("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1").fen(), "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1");
  assert.equal(Position.fromFEN("4k3/8/8/3p4/8/8/8/4K3 w - d6 0 1").fen(), "4k3/8/8/3p4/8/8/8/4K3 w - - 0 1");
  assert.throws(() => Position.fromFEN("8/8/8 w - - 0 1"));
});

const vectors = JSON.parse(readFileSync(new URL("./vectors/rules.json", import.meta.url), "utf8"));

test(`python-chess games: ${vectors.games.length} games, every move`, () => {
  for (const [gi, g] of vectors.games.entries()) {
    let pos = Position.fromFEN(g.start);
    const positions = [pos];
    g.moves.forEach((uci, ply) => {
      const where = `game ${gi} ply ${ply} (${pos.fen()})`;
      assert.equal(pos.legalMoves().length, g.legal_counts[ply], `legal moves at ${where}`);
      assert.equal(gameResult(positions), null, `game should go on at ${where}`);
      const m = pos.moveFromUci(uci);
      assert.ok(m, `${uci} legal at ${where}`);
      assert.equal(moveToUci(m), uci);
      assert.equal(pos.san(m), g.sans[ply], `SAN of ${uci} at ${where}`);
      pos = pos.play(m);
      positions.push(pos);
      if (g.fens[ply + 1]) assert.equal(pos.fen(), g.fens[ply + 1], `FEN after ply ${ply + 1} of game ${gi}`);
    });
    assert.equal(pos.fen(), g.final_fen, `final FEN of game ${gi}`);
    assert.equal(pos.legalMoves().length, g.legal_counts[g.moves.length]);
    const end = gameResult(positions);
    if (g.end) assert.deepEqual(end && [end.result, end.reason], g.end, `ending of game ${gi}`);
    else assert.equal(end, null, `game ${gi} goes on`);
  }
});

test("all endings appear in the python-chess games", () => {
  const seen = new Set(vectors.games.filter((g) => g.end).map((g) => g.end[1]));
  for (const r of ["checkmate", "stalemate", "insufficient material", "threefold repetition", "fifty-move rule"]) {
    assert.ok(seen.has(r), r);
  }
});

test("insufficient material", () => {
  const draw = (fen) => Position.fromFEN(fen).insufficientMaterial();
  assert.equal(draw("8/8/4k3/8/8/4K3/8/8 w - - 0 1"), true, "K v K");
  assert.equal(draw("8/8/4k3/8/8/4K3/8/6N1 w - - 0 1"), true, "KN v K");
  assert.equal(draw("8/8/4k3/8/8/4K3/8/5B2 w - - 0 1"), true, "KB v K");
  assert.equal(draw("2b5/8/4k3/8/8/4K3/8/5B2 w - - 0 1"), true, "KB v KB, same colour");
  assert.equal(draw("5b2/8/4k3/8/8/4K3/8/5B2 w - - 0 1"), false, "KB v KB, opposite colours");
  assert.equal(draw("8/8/4k3/8/8/4K3/8/5NN1 w - - 0 1"), false, "KNN v K");
  assert.equal(draw("8/8/4k3/8/8/4K3/4P3/8 w - - 0 1"), false, "KP v K");
});

test("castling rights go when the rook is captured or moves", () => {
  let pos = Position.fromFEN("r3k2r/8/8/8/8/8/6b1/R3K2R b KQkq - 0 1");
  pos = pos.play(pos.moveFromUci("g2h1")); // bishop takes the h1 rook
  assert.equal(pos.fen().split(" ")[2], "Qkq");
  assert.ok(!pos.legalMoves().some((m) => moveToUci(m) === "e1g1"));
  pos = pos.play(pos.moveFromUci("a1b1"));
  assert.equal(pos.fen().split(" ")[2], "kq");
});

test("PGN", () => {
  let pos = Position.start();
  const sans = [];
  for (const u of ["f2f3", "e7e5", "g2g4", "d8h4"]) { const m = pos.moveFromUci(u); sans.push(pos.san(m)); pos = pos.play(m); }
  assert.deepEqual(sans, ["f3", "e5", "g4", "Qh4#"]);
  assert.deepEqual(gameResult([pos]), { result: "0-1", reason: "checkmate" });
  const pgn = toPgn({ white: "You", black: "Maia 1500", result: "0-1", date: "2026.12.11", sans });
  assert.match(pgn, /\[Result "0-1"\]/);
  assert.match(pgn, /\n1\. f3 e5 2\. g4 Qh4# 0-1\n$/);
});
