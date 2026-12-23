# White's tricks, seen before they happen
group: tactics
order: 2
chapters: tactics-against-you
side: black
names: double attack, discovered attack, pin, trapped queen, sacrifice on f7 (Bxf7+), blunder check
blurb: Seven tricks White gets again and again against your openings. How to see each one a move early, which alarms you can ignore, and three questions that tell you when there's a puzzle on the board.

## In a minute

Nearly every trick on this page works the same way: **one white move touches two things at once.** A check alone is harmless. A loose piece alone is harmless. A check that also hits the loose piece wins it.

None of them is deep. With a sign on the table saying "careful, puzzle" you'd find them all. Nobody puts up that sign, so before you let go of a piece, ask three things:

- **What's new?** What did White's last move attack, open or leave?
- **What's loose?** Which of my pieces has no guard, or just one that also has another job? My king always goes on this list.
- **What's next?** I've played my move. Which checks, captures and hits does White have now?

If one white move touches two things on your list, stop and solve it. If none does, play your move and don't worry. And look twice when your move is a capture. That's where it goes wrong most often.

## Four moves to try for White

```board Nothing is wrong here. But look what's waiting
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.Bc4 Qa5 8.O-O
arrows: e4e5 red, c3d5 red, c4f7 red, d4b3 red
squares: a5 yellow, f6 yellow
text: Your own main line. The e-pawn can hit your knight, a knight can jump to d5, the bishop looks at f7, and a cheap piece can chase your queen. Play your move in your head, then try all four for White.
```

Later there's a fifth: **the queen to a4, b5, b3 or d4**, as soon as a line to your king is open and something else is loose.

## You take, and a line opens

```board Two attackers, one guard. So the pawn is free?
moves: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4 5.cxd4 d6 6.Nf3 e6 7.Nc3 Nxc3 8.bxc3 Qc7 9.Qb3 Nd7 10.Bf4 dxe5 11.Nxe5 Bd6 12.Bg3 Nxe5 13.dxe5
arrows: b3b5 red, b5e8 red, b5e5 red, d6c5 green
squares: b5 yellow
line: 13...Bxe5 {The count is right, and most people take.} 14.Qb5+ {But White doesn't have to take back yet. One move, two targets: your king and your bishop.} Bd7 15.Qxe5 Qxe5+ 16.Bxe5 {A bishop gone for a pawn.}
text: Your knight has just left d7, so the line from b5 to your king is open. Counting only works when White has to take back at once. Step to c5 instead. Your queen guards the bishop there, so a check on b5 is only a check.
```

- **Signs:** your king is still in the middle. Or the piece you take with was guarding something, or shutting a line.
- **The same thing on the c-file.** Your queen stands on c7, White's rook on c1, and a knight lands on d5. If you take it, the c-pawn takes back, hits your c6-knight and opens the file to your queen. Send her home to d8 first.
- **And in the Queen's Gambit.** White's bishop on h4 looks at your f6-knight, you have a lonely pawn on d5, and White has just taken on c5. If your e7-bishop takes back, it lets go of f6: White takes there, your queen takes back, and nobody guards d5. Win the pawn back with the b8-knight, by way of d7.
- **False alarm:** after your capture White has no check and no double hit. Then take. When a white knight has jumped from c3 to d5, look at e4: it may have been that pawn's only guard.

## The queen checks, and something's loose

```board Where does the knight go?
moves: 1.c4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.e3 e5 6.Nge2 Nge7 7.d4 cxd4 8.exd4 d6 9.d5
arrows: d5c6 red, d1a4 red, a4e8 red, c6a5 green
squares: a4 yellow, b4 red
line: 9...Nb4 {Forward, and it even wants to check on d3.} 10.Qa4+ {King and knight.} Bd7 11.Qxb4 {You never got to your own threat.}
text: Your d-pawn has moved, so White's queen has a check on a4. Ask where your knight will be standing when it comes. On b4 nobody guards it. On a5 your queen does, from d8: after 10.Qa4+ Bd7 it's White's queen who has to run. 9...Nb8 is fine too.
```

```board The right plan, one move too early
moves: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7 6.Be3 Nf6 7.Nc3 Ng4 8.Qxg4 Nxd4 9.Qd1 Nc6 10.Be2 O-O 11.Qd2 d6 12.O-O Be6 13.Nd5 Bxd5 14.exd5 Ne5 15.Bh6 Rc8 16.Bxg7 Kxg7 17.b3
arrows: d2d4 red, d4g7 red, d4a7 red, d8b6 green
squares: d4 yellow
line: 17...Nd7 {On its way to c5, and that's where it belongs.} 18.Qd4+ {But it was all that shut the line to your king.} Nf6 19.Qxa7 {A king and a pawn are two targets too.}
text: The dark bishops are gone, and your king stands on g7. So White's queen would love d4: she'd look at a7, and through your knight at your king. Play 17...Qb6 first. It covers d4 and guards a7. Then come ...a5, and the knight to c5.
```

- **Signs:** your d-pawn has moved and your king is on e8. Or the dark bishops are gone and your king stands on the long diagonal. Or White has played c3: then [the queen sees a4](https://lichess.org/study/hOSMX3BQ/ps12AEQe).
- **Then look for what's loose** on the fourth rank and the a-file: a knight on b4 or e4, a bishop on d4, the pawn on a7.
- **False alarm:** the second target has a guard. Block the check and go on. Or you hit back: once you've castled, a queen on b3 and a bishop on c4 are both hit by ...Na5.

## The e-pawn goes to e5

```board Why not castle?
moves: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Bc4 Bg7 6.Nxc6 bxc6 7.Qf3 e6 8.O-O Nf6 9.Bg5
arrows: e4e5 red, e5f6 red, g5d8 red, h7h6 green
squares: f6 yellow
line: 9...O-O {Your hand does this by itself.} 10.e5 {A pinned piece, hit by a pawn.} d5 11.exf6 Re8 12.fxg7 Qxg5 13.Bb3 {White is a piece up.}
text: Your f6-knight is pinned to your queen, and the knight that used to watch e5 was traded on c6. So the pin comes first: 9...h6 10.Bh4 g5 11.Bg3 d5, and now you're the one who hits things.
```

With a knight on f6, ask before every move: **if the pawn comes to e5 now, what do I do?** There are three good answers. Take it, jump forward with a hit, or go to a useful square. It's a trick when none of them works, and you can see why in advance:

- **Signs:** a bishop on g5 with your queen behind the knight. A white rook that looks at your queen through your d-pawn, so that the pawn can't take on e5. A c6-knight that's gone or pinned. A white bishop on f3 opposite yours on b7.
- **White has castled long in the 4.Qxd4 line?** Then your d-pawn and your c6-knight are often both tied down, and castling runs into e5. Put the bishop on d7 first. It shuts both lines. [More on that](#/guide/queen-d4).
- **False alarm:** your knight can leave with a hit, and the pawn has too few guards. A pawn that has just stepped forward is at its weakest right then. Jump to g4 or d7, and take it.

## A knight lands on d5

```board Three threats. Which is the big one?
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Nc6 5.c4 Bg7 6.Be3 Nf6 7.Nc3 O-O 8.Be2 d6 9.O-O Ne5 10.h3 Bd7 11.Qd2 Rc8 12.b3 Qa5 13.Nd5
arrows: d2a5 red, d5e7 red, d5f6 red
squares: a5 yellow
line: 13...Nxd5 {You take the piece that moved.} 14.Qxa5 {White uses the piece that didn't.} Nxe3 15.fxe3 {Two pieces for a queen.}
text: The knight stood between the queens. Now White's queen attacks yours, and nobody guards her. So trade: 13...Qxd2 14.Nxe7+ Kh8 15.Bxd2 Rce8. That costs a pawn for two moves. But the knight has left e4 alone, and after 16.Nd5 you take there.
```

- **Signs:** your queen on a5 without a guard, White's on d2, and a knight on c3 between them. Or your queen on c7 or b6, where the knight hits her. With your king on g8, a capture on e7 comes with check.
- **Before your f6-knight leaves, look at d5.** While it stays, the jump is only a trade. With your queen on c7, a careless ...Ng4 is what White is waiting for.
- **Look at f3 before you trade queens.** If a white pawn there guards e4, the pawn on e7 is simply lost.
- **False alarm:** your queen has a guard, like a rook on a8 when your a-pawn has gone to a4. Then take the knight.

## Your queen runs out of squares

```board She's attacked. Forward or back?
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.Bc4 Qa5 8.O-O d6 9.Nb3
arrows: b3a5 red, a2a3 red, a3b4 red, a5c7 green
squares: b4 red
line: 9...Qb4 {It hits the bishop on c4, so it feels active.} 10.Be2 {The bishop steps back. Now look for a square for her.} O-O 11.a3 Qxc3 12.bxc3 {She's gone for a knight.}
text: Your main line again. On c7 or d8 she's safe, and it's a normal Dragon. On b4 every square around her is covered once the bishop goes back, and the a-pawn is enough to catch her.
```

While she's out, count her good squares before every move. **Two is fine, one is a warning, none means this move is about her.**

- **Signs:** White's b-pawn can go to b4, with a knight or a rook behind it. A white knight on d5 covers b6 and c7. Your own pawns stand on a6 and b7. So even a quiet ...a6 has a price: it takes a square from her.
- **False alarm:** one of your attacked pieces can leave with a check, or the pawn that hits her has left something loose. Then it's you who gains time.

## A bishop takes on f7

```board The pin that loses a pawn
moves: 1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bc4 d6 6.O-O
arrows: c4f7 red, f3g5 red, d1g4 red, e7e6 green
squares: f7 yellow, g4 yellow
line: 6...Bg4 {A pin only holds a piece that doesn't want to move.} 7.Bxf7+ Kxf7 8.Ng5+ {This one moves with check, and the queen behind it sees your bishop.} Ke8 9.Qxg4 {The piece is back, White has a pawn more, and you can't castle.}
text: Don't ask whether White can take on f7. Ask what comes after your king takes back. Here it's a knight check, and nobody guards your bishop on g4. Play 6...e6 and shut the bishop out. Or play 6...Nf6 and castle: then the knight guards g4, and the pin is fine.
```

Three things can come after your king has taken: **a knight check that hits something, your queen on d8 if the king was her only guard, or a queen check that picks up a loose piece.** If it's none of the three, take the bishop.

```board A bluff from your own opening
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Qxd4 Nf6 5.e5 Nc6 6.Qa4 Nd5 7.Bc4 Nb6 8.Bxf7+ Kxf7 9.Qf4+
arrows: f7g8 green, d8e8 green, f3g5 red, f4f7 red
squares: f7 red
line: 9...Kg8 {Out of the middle, and e8 stays free for your queen.} 10.Ng5 {One threat: mate on f7.} Qe8 {And one move that answers it.} 11.Nc3 h6 12.Nf3 Qf7 {You're a piece up, and you offer the queens.}
text: White has a queen and a knight in play, and everybody else is at home. Find the one threat, and stand where you can answer it. Don't walk to e6: every white piece comes out with check, and it ends in mate.
```

- **Signs:** your bishop is about to go to g4 or f5, where nobody guards it. Your rook has left f8. Or the d-file is open and [your queen is alone on d8](https://lichess.org/study/hOSMX3BQ/1DYVAZMb).
- **h7 works the same way.** Count who guards it before your f6-knight leaves. In the London, with your bishop on g4, ...Nd7 can run into Bxh7+, Ng5+ and Qxg4. [Four conditions](https://lichess.org/study/krKC6NO4/yrNTqr9s) tell you when to worry.

## Your queen and a bishop on one line

```board Which knight is the problem?
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Nc6 5.c4 Bg7 6.Be3 Nf6 7.Nc3 d6 8.Be2 O-O 9.f3 Nd7 10.O-O Qb6 11.Ncb5
arrows: e3b6 red, d4f5 red, f5g7 red, c6d4 green
squares: d4 yellow
line: 11...a6 {You ask the knight on b5 to leave. The other one is the problem.} 12.Nf5 {A free move: the bishop behind it attacks your queen.} Qa5 13.Nxg7 {There goes the bishop that guards your king.} axb5 14.cxb5 Kxg7 15.bxc6 {White has the piece back, and your king has lost its best guard.}
text: White's bishop looks at your queen through the d4-knight. So that knight moves for free, and it goes where it hits something. Take it while it stands there: 11...Nxd4 12.Bxd4 Bxd4+ 13.Qxd4 Qxd4+ 14.Nxd4 a5, and your knight gets c5.
```

- **Signs:** your queen on b6 or c5, White's bishop on e3, and a knight on d4 that can reach f5, c6 or e6 with a hit. A white rook behind its own knight on the d-file does the same to a queen on d5.
- **False alarm:** your queen can leave with a check on a5. Or you can take the bishop at the other end: with your knight on g4, answer Nxc6 with ...Nxe3 and not with ...bxc6.

## When the alarm is real

There are [four answers to any threat](https://lichess.org/study/dSNQO9Uq/UgA2w3gz), and people stop at the first one that works. Go through all four: **go away, guard it, get in the way, or hit something bigger**, best with a check.

If you can't stop White's move, take away one of its two targets. With your king on g7 and White's queen on her way to d4, 17...Kg8 would do too. Then she has only a pawn to look at.

Trades help too:

- **White's knight on d4 or c3.** Nearly all of these tricks need one of the two.
- **The queens**, when yours is the one being chased.
- **Not your g7-bishop, if you have the choice.** Once it has gone, look at the long diagonal before you move a knight. [More about trades](#/guide/trades).

## Before you put a piece there

- **Queen to a5:** Nb3, b4 and a3 chase her. With White's queen on d2, look at Nd5.
- **Queen to b6:** who stands between her and the bishop on e3, and where can it jump?
- **Queen to c7:** Nd5 hits her, and a rook on c1 may be waiting behind the c-pawn.
- **Knight away from f6:** what happens on d5, on h7 and on the long diagonal?
- **Bishop to g4:** is there Bxf7+ and then Ng5+?
- **Knight to g4:** it hangs from the bishop on c8. A check on b5 that you must block on d7 [cuts the string](https://lichess.org/study/hOSMX3BQ/hNPDsTHW). With your other knight on c6 there's no such check.
- **Your d-pawn, with your king on e8:** a4 and b5 become squares for a check.
- **...e6 or ...e5, with a white knight on c3:** who guards d6 now? Look at Nb5.

## What goes wrong

- **You answer the piece that moved.** The big threat often comes from the one behind it.
- **You take back because White took.** If a capture also opens a line, look at the line first.
- **You look, but you don't name the answer.** "There's a check on b5" isn't enough. Say White's move, then say yours.
- **You believe every alarm.** [Here](https://lichess.org/game/uA6iqLtJ#23) White's queen on b3 and bishop on c4 look at b7 and f7. Guarding b7 feels careful. But ...Na5 hits them both, and wins a piece.

## Two to try yourself

```board Is the pawn on d4 free?
fen: r3k2r/pp2qpbp/4b1p1/3p4/3P4/8/PP1NBPPP/R2Q1RK1 b kq - 0 13
squares: d4 yellow
line: 13...O-O {No. After 13...Bxd4 the queen checks on a4, sees your bishop along the rank, and takes it.} 14.Nf3 Qb4 {Your queen takes the square that White's was hoping for.}
text: Nobody guards the pawn, and your bishop looks straight at it. What's new, what's loose, what's next? Decide before you step through the line.
```

```board And the pawn on e4?
fen: r2q1rk1/pp2ppbp/2npbnp1/3N4/4P3/1N2B3/PPP1BPPP/R2Q1RK1 b - - 3 10
squares: e4 yellow
line: 10...Nxe4 {Yes. The knight was its only guard, and it has gone to d5.} 11.c3 f5 {Now your knight has a pawn behind it.} 12.f3 Nf6 {A pawn up, and there's no trick.}
text: The same questions. Your king has castled, your queen is at home, and e7 has two guards. If you take, which check or double hit does White have?
```

And when it's White who has left something loose, [the shots are yours](#/guide/tactics-you-play).

## Games to play through

- [Oleg1511 - melksham, 2026](https://lichess.org/game/qnZGbxjk#25): the pawn on e5, and the check on b5.
- [galardonado - Mblaylock10, 2026](https://lichess.org/game/aynYbtPH#33): a king on g7, and White's queen looking for d4.
- [NavyTopViolist - shlabby, 2026](https://lichess.org/game/iMGPaeRu#25): Nd5 with both queens out.
- [Caruana - Sarana, 2022](https://lichess.org/broadcast/chesscom-rapid-chess-championship-2022--finals/quarterfinals/8xSPu6AE/qA7mpXJi#19): White has just taken on c5. See why your bishop should wait.
- [laotracabeza - nOSLION, 2026](https://lichess.org/game/okXfSXid#21): the knight leaves f6 for g4 while the queen stands on c7.
- [Kidbuulocou - Featcrazyball, 2026](https://lichess.org/game/57YZzCrw#19): a false alarm. The b-pawn attacks the queen, and a check is the answer.

## Sources

- [Dan Heisman: Passive vs Basic Hope Chess](https://www.chess.com/article/view/passive-vs-basic-hope-chess): checking White's checks, captures and threats after your own move, every time
- [Ward Farnsworth: the loose piece](https://chesstactics.org/introductory-matters/the-elements-of-tactics_a-primer/the-loose-piece/1_3_2_1.html): why a double attack needs one
- [Seeds of tactical destruction](https://newshutzchess.blogspot.com/2012/06/seeds-of-tactical-destruction.html): a longer list of warning signs
- [WassimBerbar's Lichess study](https://lichess.org/study/hOSMX3BQ/1DYVAZMb): the queen alone on d8, and the knight that hangs from c8
- [Notes on Naroditsky's lessons](https://lichess.org/study/dSNQO9Uq/UgA2w3gz): the four answers to a threat
- [Notes on the sacrifice on h7](https://lichess.org/study/krKC6NO4/yrNTqr9s): when it works, and what stops it
