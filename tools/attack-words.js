// What the attacking openings say at moves that the puzzles don't ask: [the moves up to and with it, why]. The others are in
// puzzles/tools/attack-words.js, and where that has a sentence for a position too, that one counts. A sentence holds for the
// position and the move, whatever way led there; the ones that aren't here say what can be counted on the board (build-attack.js).
//
// IDEAS: what an opening is about, for those where the puzzles' words for the whole of it don't fit (White doesn't take the pawn, say).
export const IDEAS = [
  { moves: "1.d4 e5 2.c4 Nc6", idea: "White leaves your e-pawn alone, so your knight comes out and hits d4 as well. If he pushes on to d5, it drops back to e7, on its way to the kingside." },
  { moves: "1.d4 e5 2.d5 Bc5", idea: "White runs past your e-pawn. Your bishop comes out at once and looks at f2, the square that only his king guards." },
  { moves: "1.d4 e5 2.Nf3 Nc6", idea: "Your knight comes out. If White takes on e5 now, you play ...f6, and it's the same gambit. If he pushes on to d5, your e-pawn runs at his knight." },
  { moves: "1.e4 e5 2.Nf3 d5 3.d4 dxe4", idea: "White hits your e-pawn and leaves you his own. You take it and hit the knight, and when it takes on e5, your bishop comes to d6 and hits it again." },
  { moves: "1.e4 e5 2.Nc3 d5", idea: "You offer the d-pawn, as in the Elephant Gambit. If the knight takes it, ...Nf6 hits that knight; if the pawn takes, ...c6 offers one pawn more." },
  { moves: "1.e4 e5 2.f4 d5", idea: "You answer a gambit with a gambit. When White takes on d5, your bishop comes to c5, and while it looks along that diagonal, he can't castle." },
];

export const MORE = [
  // White
  ["1.e4", "The pawn takes its place in the middle and opens the way for your bishop and your queen."],
  ["1.e4 e5 2.Bc4 Nf6 3.d4 exd4 4.Qe2 Nc6 5.e5 d5 6.exf6+ Be6 7.Bb5 Qxf6 8.Nf3 O-O-O 9.Bxc6 bxc6 10.Bg5 Qg6 11.Qa6+ Kd7 12.Ne5+ Kd6 13.Nxg6",
    "There goes the queen. If Black takes your knight back, you take the rook on d8 as well."],
  ["1.e4 c5 2.b4 cxb4 3.Bb2 Nc6 4.d4 d5 5.exd5 Qxd5 6.c4 bxc3 7.Nxc3 Qa5 8.d5 Ne5 9.Nf3 Nxf3+ 10.Qxf3 Nf6 11.Bb5+ Bd7 12.Bxd7+",
    "You trade the bishops with check, so Black has no time for anything else, and next you castle."],
  ["1.e4 c5 2.b4 cxb4 3.Bb2 Nc6 4.d4 d5 5.exd5 Qxd5 6.c4 bxc3 7.Nxc3 Qa5 8.d5 Ne5 9.Nf3 Nxf3+ 10.Qxf3 Nf6 11.Bb5+ Bd7 12.Bxd7+ Nxd7 13.O-O",
    "Your king is safe and your rooks can come to c1 and e1, while Black's king still stands in the middle."],
  ["1.e4 c6 2.Nc3 d5 3.d4 dxe4 4.Bc4 Nf6 5.f3 exf3 6.Nxf3",
    "You're a pawn down, but your bishop already looks at f7, and after castling your rook joins it as soon as the knight on f3 jumps away."],
  ["1.e4 e6 2.c4 d5 3.cxd5 exd5 4.Qb3 dxe4 5.Bc4 Qe7 6.Nc3 c6 7.d4 exd3+ 8.Be3", "The bishop blocks the check and comes out at the same time. Next you can take the pawn on d3."],
  // Black
  ["1.d4 e5 2.dxe5 Nc6 3.Nf3 f6 4.exf6 Nxf6", "You're a pawn down, but both your knights are out, and after castling your rook stands on the f-file. Next your d-pawn runs at White's pieces."],
  ["1.d4 e5 2.dxe5 Nc6 3.Nf3 f6 4.exf6 Nxf6 5.Nc3 d5 6.Bg5 d4 7.Ne4 Nxe4 8.Bxd8 Bb4+ 9.c3 dxc3",
    "The bishop on d8 can wait. When this pawn goes on, your bishop behind it gives check: ...c2+ hits the queen as well, ...cxb2+ the rook."],
  ["1.d4 e5 2.dxe5 Nc6 3.Nf3 f6 4.exf6 Nxf6 5.Nc3 d5 6.Bg5 d4 7.Ne4 Nxe4 8.Bxd8 Bb4+ 9.Nd2 Bxd2+", "White's only move is to take back with the queen, and then your knight takes her."],
  ["1.e4 e5 2.Nf3 d5 3.Nxe5 Nf6 4.exd5 Qxd5 5.d4 Nc6 6.Nxc6 Qxc6 7.Nc3 Bb4 8.Bd2 O-O 9.Qf3 Re8+ 10.Be2 Bxc3 11.Bxc3 Bg4 12.Qxc6 Rxe2+",
    "First the bishop, with check. White's king has to move, so the queen on c6 can't get away, and your pawn takes her next."],
  ["1.e4 e5 2.Nf3 d5 3.exd5 e4 4.Qe2 Nf6 5.d3 Bb4+ 6.Bd2 O-O 7.Bxb4 exf3", "You have your piece back, and the pawn hits the queen on e2."],
  ["1.e4 e5 2.Nf3 d5 3.exd5 e4 4.Qe2 Nf6 5.d3 Bb4+ 6.Bd2 O-O 7.Bxb4 exf3 8.Qxf3 Re8+",
    "Whatever blocks on the open file is pinned to the king. After Be2 your bishop comes to g4 and hits the queen."],
  ["1.e4 e5 2.Nf3 d5 3.exd5 e4 4.Qe2 Nf6 5.d3 Bb4+ 6.c3 O-O",
    "You leave the bishop there. If the pawn takes it, yours takes on f3 and hits the queen, and when she takes back, your rook gives check on e8."],
  ["1.e4 e5 2.Nf3 d5 3.exd5 e4 4.Qe2 Nf6 5.d3 Bb4+ 6.c3 O-O 7.cxb4 exf3", "You have your piece back, and the pawn hits the queen on e2."],
  ["1.e4 e5 2.Nf3 d5 3.exd5 e4 4.Qe2 Nf6 5.d3 Bb4+ 6.c3 O-O 7.cxb4 exf3 8.Qxf3 Re8+ 9.Be2 Bg4",
    "It hits the queen. When she leaves, rook and bishop both hit the bishop on e2, and that one is pinned to the king."],
  ["1.e4 e5 2.Nf3 d5 3.exd5 e4 4.Qe2 Nf6 5.Nc3 Be7 6.Nxe4 O-O 7.Nxf6+ Bxf6", "Now the e-file is empty up to White's queen, and her king stands right behind her. White has to do something about ...Re8 at once."],
  ["1.f4 g5 2.fxg5 h6", "One more pawn, to open the h-file for your rook. If White takes it, you take back with a piece that comes out at the same time."],
];
