import { test } from "node:test";
import assert from "node:assert/strict";
import { BLACK, WHITE, squareName } from "../../../js/rules.js";
import { buildLine, moveFromSan, position } from "../chess.js";
import { comesTo, effects, exchange, hanging, outcome, whatItDoes, why } from "../why.js";

const line = (fen, moves) => {
  const list = moves.split(" ").filter(Boolean), out = buildLine(position(fen), list);
  assert.deepEqual(out.map((x) => x.san.replace(/[+#]$/, "")), list.map((s) => s.replace(/[+#]$/, "")), "the test's own moves are legal");
  return out;
};
const worthOf = (fen, san) => { const pos = position(fen); return exchange(pos, moveFromSan(pos, san)); };
const does = (fen, san) => { const pos = position(fen), e = effects(pos, moveFromSan(pos, san)); return { ...e, hits: e.hits.map((h) => ({ ...h, sq: squareName(h.sq) })) }; };

// ---------- Exchanges ----------

test("a capture is worth what's left when the square has settled", () => {
  assert.equal(worthOf("4k3/8/2p5/3p4/8/2N5/8/4K3 w - - 0 1", "Nxd5"), -200, "a knight for a pawn");
  assert.equal(worthOf("4k3/8/2p5/3p4/8/2N5/8/3RK3 w - - 0 1", "Nxd5"), -100, "the rook gets another pawn");
  assert.equal(worthOf("4k3/8/2p5/3p4/8/2N5/8/3RK3 w - - 0 1", "Rxd5"), -300, "the wrong piece first");
  assert.equal(worthOf("4k3/2q5/2n5/1B6/8/8/8/4K3 w - - 0 1", "Bxc6"), 0, "a bishop for a knight");
  assert.equal(worthOf("4k3/2q5/2n5/1B6/8/8/8/2R1K3 w - - 0 1", "Bxc6"), 300, "the queen had better not take back");
  assert.equal(worthOf("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2", "exd6"), 100, "en passant");
  assert.equal(worthOf("3rk3/2P5/8/8/8/8/8/4K3 w - - 0 1", "cxd8=Q"), 400, "a rook and a new queen, which is taken");
});

test("what hangs is what can be taken with profit", () => {
  const at = (fen) => hanging(position(fen)).map((x) => [squareName(x.move.to), x.gain]);
  assert.deepEqual(at("4k3/8/8/8/6n1/8/8/3QK3 w - - 0 1"), [["g4", 300]]);
  assert.deepEqual(at("4k3/8/8/7p/6n1/8/8/3QK3 w - - 0 1"), [], "a pawn guards it");
  assert.deepEqual(at("6k1/8/8/3r4/8/1B6/6n1/7K w - - 0 1"), [["d5", 500], ["g2", 300]], "the biggest first");
  assert.deepEqual(at("6k1/8/8/3r4/8/1B6/6n1/4K3 w - - 0 1"), [], "in check there's no time for it");
});

// ---------- What a line comes to ----------

const words = ({ lost, won, gain, exchange: ex, plies }) => ({ lost, won, gain, ex, plies });

test("a line's outcome is in the pieces that are gone, equal trades left out", () => {
  const won = line("4k3/8/2n5/1B6/8/8/8/4K3 w - - 0 1", "Bxc6+ Kd8 Bd5");
  assert.deepEqual(words(outcome(won, WHITE)), { lost: "", won: "a knight", gain: 300, ex: false, plies: 2 });
  assert.deepEqual(words(outcome(won, BLACK)), { lost: "a knight", won: "", gain: -300, ex: false, plies: 2 });
  assert.equal(outcome(won, BLACK).by.san, "Bxc6+", "the move that takes it");
  const swap = line("2rq1rk1/5pbp/3pbnp1/1B2p2P/4P3/1PN1B3/P2Q1PP1/R3K2R b KQ - 0 16", "Re8 Bxe8 Qxe8 h6 Qc6");
  assert.deepEqual(words(outcome(swap, BLACK)), { lost: "a rook", won: "a bishop", gain: -200, ex: true, plies: 4 });
  assert.equal(outcome(line("8/P6k/8/8/8/8/8/K7 w - - 0 1", "a8=Q Kg6"), WHITE).won, "a new queen");
  const none = outcome([], WHITE);
  assert.deepEqual([none.gain, none.lost, none.won, none.mate, none.plies], [0, "", "", 0, 0]);
});

test("mate is all that counts at the end of a line", () => {
  const mated = line("r1b2rk1/p1qnppbp/2pp2pB/8/2B1P3/2N5/PPPQ1PPP/R3R1K1 b - - 5 12", "g5 Qxg5 Ne5 Qxg7#");
  assert.equal(outcome(mated, BLACK).mate, -1);
  assert.equal(outcome(mated, WHITE).mate, 1);
});

test("a line that stops in the middle of an exchange is played out first", () => {
  const taken = outcome(line("4k3/1p6/2n5/1B6/8/8/8/4K3 w - - 0 1", "Bxc6+"), WHITE);
  assert.deepEqual([taken.gain, taken.won, taken.sure], [0, "", false], "...bxc6 is still to come");
  const queen = outcome(line("r1b1k2r/pp2ppbp/2np1np1/q7/2B1P3/1NN1B3/PPP2PPP/R2Q1RK1 b kq - 1 9", "b6 Nxa5"), BLACK);
  assert.deepEqual([queen.lost, queen.won, queen.sure], ["the queen", "a knight", false]);
  // Black's last move is a check, and Nxd8 or a queen that gets away with another check comes next: nobody knows from here.
  const open = outcome(line("r1bqr1k1/pp3ppp/2nb1n2/1B1p2B1/3N4/2N4P/PPP2PP1/R2QR1K1 b - - 0 12", "Rb8 Bxc6 bxc6 Nxc6 Bh2+"), BLACK);
  assert.ok(open.gain > -900, "so it isn't called a lost queen");
});

// ---------- What a move does ----------

test("what a move attacks, and what it uncovers", () => {
  const fork = does("r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", "Nc7+");
  assert.equal(fork.check, true);
  assert.deepEqual(fork.hits.map((h) => [h.sq, h.gain, h.direct]), [["a8", 500, true]], "(the king's check is said already)");
  assert.deepEqual(does("3q3k/8/8/8/8/3B4/8/3RK3 w - - 0 1", "Bf5").hits.map((h) => [h.sq, h.direct]), [["d8", false]], "the rook behind it");
  assert.deepEqual(does("4k3/8/7p/7b/8/7P/6P1/4K3 w - - 0 1", "g4").hits.map((h) => [h.sq, h.trapped]), [["h5", false]]);
  assert.deepEqual(does("4k3/5p2/6pp/7b/8/7P/6P1/4K3 w - - 0 1", "g4").hits.map((h) => [h.sq, h.trapped]), [["h5", true]], "no safe square for it");
  assert.deepEqual(does("4k3/8/8/8/6n1/8/8/3QK3 w - - 0 1", "Ke2").hits, [], "it could be taken before as well");
});

test("mates, and threats of mate", () => {
  assert.equal(does("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "Ra8#").mate, true);
  assert.equal(does("6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "Ra1").threat, "Ra8#");
  assert.equal(does("2r3k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1", "Ra8").threat, "...Ra1#", "Black's moves with their dots");
  assert.equal(does("6k1/5pp1/7p/8/8/8/5PPP/2R3K1 w - - 0 1", "Ra1").threat, "", "there's a way out");
});

// ---------- In words ----------

const say = (fen, played, better, { cp, bestCp, last } = {}) => why({ line: line(fen, played), best: better ? line(fen, better) : [], you: position(fen).turn, cp, bestCp, last });

test("why a move is bad: what's taken, what else that does, and what was better", () => {
  assert.equal(say("r2q1rk1/1b1nbpp1/pp2pn1p/2pp4/P2P4/2PBPN1P/1P1N1PPB/RQ3RK1 b - - 1 12", "Bd6 Bxd6 Ne4 Bh2 a5", "c4 Be2 Bc6 b3 b5 Qb2 Qb6"),
    "White takes your bishop on d6 with Bxd6, which attacks your rook on f8. Better was ...c4, which attacks White's bishop on d3.");
  assert.equal(say("r1bqk1nr/pp2ppbp/3p2p1/8/2PBP3/2N5/PP3PPP/R2QKB1R b KQkq - 0 8", "f5 Bxg7", "Bxd4 Qxd4 Nf6 Be2 Be6"),
    "White takes your bishop on g7 with Bxg7, which attacks your rook on h8, and there's no safe square for it. Better was ...Bxd4.");
  assert.equal(say("2r2rk1/pp1bppbp/2np1np1/q2N4/3NP3/1B2B2P/PPP2PP1/R2QR1K1 b - - 6 12", "Nd8 Nxe7+ Kh8 Nxc8 Bxc8", "Rfe8 Bd2 Qd8 Nxc6 Bxc6"),
    "White takes your pawn on e7 with Nxe7+, which gives check and attacks your rook on c8. You lose a rook and a pawn for a knight. Better was ...Rfe8.");
  assert.equal(say("2rq1rk1/5pbp/3pbnp1/1B2p2P/4P3/1PN1B3/P2Q1PP1/R3K2R b KQ - 0 16", "Re8 Bxe8 Qxe8 h6 Qc6", "Qa5"),
    "White takes your rook on e8 with Bxe8. You lose the exchange (a rook for a bishop). Better was ...Qa5, which attacks White's knight on c3.");
});

test("...what's lost later on, and by which move", () => {
  assert.equal(say("r3k2r/pp2pp1p/3pbnp1/q7/2PQPP2/2N5/PP2B1PP/R4RK1 b kq - 0 12", "Bg4 Bxg4 Nxg4 Qxh8+ Kd7 Qd4", "Rc8 f5 Bd7 Nd5 Qc5 Qxc5 Rxc5 b4 Rc8"),
    "White answers Bxg4. You lose a rook to 14.Qxh8+. Better was ...Rc8.", "from a lesson");
  assert.equal(say("1rr3k1/p3bppp/1p2p3/nR2P3/5B2/2P2B1P/P4PP1/1R3K2 b - - 1 20", "Rc7 Rxa5 g5 Be3 bxa5 Rxb8+ Kg7", "g5 Be3 Nc4 Bc1 Rd8 Be2 Rbc8 g3 Nd2+"),
    "White answers Rxa5. In the end you lose a knight. Better was ...g5, which attacks White's bishop on f4.");
});

test("...mate, and moves without a loss to count", () => {
  assert.equal(say("r1b2rk1/p1qnppbp/2pp2pB/8/2B1P3/2N5/PPPQ1PPP/R3R1K1 b - - 5 12", "g5 Qxg5 Ne5 Qxg7#", "Bxh6 Qxh6 a5"),
    "White takes your pawn on g5 with Qxg5, threatening mate with Qxg7#. Your king can't get out of it: it's mate. Better was ...Bxh6.");
  assert.equal(say("r2q1rk1/1b1n1pb1/pp1pp1np/2p3p1/P3P1N1/2PP2P1/1P2NPBP/R1BQ1RK1 b - - 0 14", "Nh8 f4 Ng6 Ne3 Rc8 f5", "f5 Ne3"), "White answers f4, with Ne3 and f5 to follow. Better was ...f5.");
  assert.equal(say("6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1", "h5 Rb8+ Kh7", "Kf8"), "White answers Rb8+, with check. Better was ...Kf8.");
});

test("...a win that was missed, or that isn't enough", () => {
  assert.equal(say("4k3/8/2n5/1B6/8/8/8/4K3 w - - 0 1", "Kd2 Kd7", "Bxc6+ Kd8 Bd5"), "Black answers ...Kd7. You miss Bxc6+, which wins a knight.");
  assert.equal(say("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "h3 h6", "Ra8#"), "Black answers ...h6. You miss Ra8#, which leads to mate.");
  assert.equal(say("r1r3k1/4ppBp/3pb1p1/qQ6/4n3/1PN2P2/P3B1PP/2R2RK1 b - - 0 18", "Bd5", "Qa7+ Kh1 Nf2+ Rxf2 Qxf2 Bh6 Rxc3 Rxc3 Qe1+", { cp: -669, bestCp: 483 }), "You lose a bishop. You miss ...Qa7+, which wins the exchange (a rook for a knight).");
  assert.equal(say("2rq1rk1/5pbp/3pbnp1/1B2p2P/4P3/1PN1B3/P2Q1PP1/R3K2R b KQ - 0 16", "Nxh5 O-O f5 Bg5 Bf6 Bh6 Bg7 Bg5", "Qa5", { cp: 0, bestCp: 122 }),
    "White answers O-O, with Bg5 and Bh6 to follow. You do win a pawn, but it costs more than it's worth. Better was ...Qa5, which attacks White's knight on c3.");
});

test("taking back is said as that", () => {
  const before = position("4k3/8/8/3n4/8/2N5/3P4/4K3 b - - 0 1"), last = moveFromSan(before, "Nxc3");
  assert.equal(say("4k3/8/8/8/8/2n5/3P4/4K3 w - - 0 2", "Kf2 Ne4+", "dxc3 Kd7", { last }), "Black answers ...Ne4+, which gives check and attacks your pawn on d2. You had to take back: dxc3.");
});

test("en passant is said as that: the pawn wasn't on the square it's taken on", () => {
  assert.equal(say("r1bqk1nr/p2pppbp/2p3p1/4P3/2B2B2/2N5/PPP2PPP/R2QK2R b KQkq - 1 9", "d5 exd6 e5 Be3 Nf6", "Nh6 Qf3 O-O"), "White takes your pawn en passant with exd6. Better was ...Nh6.");
});

test("the scores have a say: material that comes back isn't a reason", () => {
  const fen = "r1bq1rk1/pp2ppbp/2p3p1/8/2B1P3/2N1QP2/PPP3PP/R3K2R b KQ - 3 11";
  assert.match(say(fen, "Rb8 Qxa7 Be5 Bb3 Qc7 O-O-O Bxh2 Ne2", "b5 Bd3", { cp: 57, bestCp: 195 }), /^White takes your pawn on a7 .* You win that back in the end\. Better was \.\.\.b5/);
  const pawn = ["rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2", "Nf6 cxd5 g6 Nc3 Bg7", "c6 Nf3 Nf6 Nc3 e6"];
  assert.match(say(...pawn, { cp: -90, bestCp: -20 }), /You lose a pawn/);
  assert.doesNotMatch(say(...pawn, { cp: -21, bestCp: -20 }), /You lose/, "hardly anything is lost by it, whatever the pieces say");
});

test("without an answer it says what's simply lost, and without a better move nothing about that", () => {
  const fen = "r1b2rk1/p1q1ppbp/6p1/3Q4/8/4BP2/PPP3PP/2KR1B1R b - - 0 13";
  assert.equal(say(fen, "Qc6", "Bf5 Bd3 Rfc8 Bxf5 Bxb2+"), "You lose the queen. Better was ...Bf5, threatening mate with ...Qxc2#.");
  assert.equal(say(fen, "Qc6", ""), "You lose the queen.");
  assert.equal(say(fen, "Qc6 Qxc6", ""), "White takes your queen on c6 with Qxc6, which attacks your rook on a8.");
  assert.equal(why({ line: [], you: WHITE }), "");
  assert.equal(say(fen, "Bf5", "Bf5"), "", "the best move itself");
});

test("whoever you are, it's told from where you sit", () => {
  const fen = "r2q1rk1/1b1nbpp1/pp2pn1p/2pp4/P2P4/2PBPN1P/1P1N1PPB/RQ3RK1 b - - 1 12";
  assert.equal(why({ line: line(fen, "Bd6 Bxd6 Ne4 Bh2 a5"), best: line(fen, "c4 Be2"), you: WHITE }),
    "You take Black's bishop on d6 with Bxd6, which attacks Black's rook on f8. Better was ...c4, which attacks your bishop on d3.");
});

test("what a line comes to, and what a move does, as sentences of their own", () => {
  const won = line("4k3/8/2n5/1B6/8/8/8/4K3 w - - 0 1", "Bxc6+ Kd8 Bd5"), quiet = line("4k3/8/8/8/8/8/8/R3K3 w - - 0 1", "Ra2");
  assert.deepEqual([comesTo(won, WHITE, WHITE), comesTo(won, WHITE, BLACK), comesTo(won, BLACK, BLACK)], ["you win a knight", "White wins a knight", "you lose a knight"]);
  assert.equal(comesTo(quiet, WHITE, WHITE), "");
  const mated = line("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "Ra8#");
  assert.deepEqual([comesTo(mated, WHITE, WHITE), comesTo(mated, BLACK, WHITE), comesTo(mated, WHITE, BLACK)], ["you mate", "Black is mated", "White mates"]);
  assert.equal(whatItDoes(mated[0], WHITE), "That's mate.");
  assert.equal(whatItDoes(won[0], WHITE), "It takes Black's knight, and nothing can take back.");
  assert.equal(whatItDoes(quiet[0], WHITE), "");
  const [x] = line("r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", "Nc7+");
  assert.equal(whatItDoes(x, BLACK), "It gives check and attacks your rook on a8.");
  const [, y] = line("r2q1rk1/1b1nbpp1/pp2pn1p/2pp4/P2P4/2PBPN1P/1P1N1PPB/RQ3RK1 b - - 1 12", "Bd6 Bxd6");
  assert.equal(whatItDoes(y, BLACK), "It takes your bishop and attacks your rook on f8.");
  assert.equal(whatItDoes(line("6k1/5ppp/8/8/8/8/5PPP/2R3K1 w - - 0 1", "Ra1")[0], WHITE), "It's threatening mate with Ra8#.");
});
