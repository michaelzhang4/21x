# Research: dragon-quiet

> **Progress, 23 December 2026.** Eleven lessons (01-11) and chapter.json are written. The user asked to save tokens, so the chapter stops there.
> **Next lessons, in this order,** are in section 12, with everything already worked out: *White waits* (6.Nb3, 9.Re1: two of three questions are written, draft in
> section 13), *5.c3* and *6.Nde2 with g3*. *White waits* belongs right after 09, the others at the end; the pattern `knight-on-d5` has to be added to chapter.json for them.
> **Decisions since the outline (section 9):** the four-against-three ending went to `endgames-from-your-openings`. In this chapter the trainer's library only has ...Nc6 against 5.Nc3,
> ...Nf6 against 5.Be3 and ...Nf6 against 6.Be3; wherever this file says "repertoire" or "their move" for anything else, it's just Stockfish's choice. The library has no 6.Nb3 line.
> At 6.Nb3, ...Nf6 and ...O-O first cost at most a point against an early ...Be6 or ...Rc8.

Scope: White plays the Open Sicilian but not for mate. 7.Be2 and short castling, h3, g3, f4, Nb3; the early Nxc6, with
or without e5; and the move orders where White leaves out Nc3 (5.Be3 and 5.c3).

Base position (**B**): 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7. **T** = B + 5.Nc3 Nc6 6.Be3 Nf6.

**How to read this.** Ideas come from people and are in my own words, with the link. The numbers after them are checks:

- (C 12) = Lichess's public stored Stockfish analysis (mostly depth 22-45), centipawns from **White's** side. Minus is good for us.
- (R 12) = the shorter 300k-node lines in `reach.json`. Where C and R differ I trust C.
- (M 24/42/33) = White wins / draws / Black wins, over the board, in the Lichess masters database.
- (T 12) = winning chances given up, in points, from `coach/ask try`. Up to 5 is good, up to 10 playable, above that a real mistake.
- (G +5 of 850) = our games database, 2300+ online: Black's score in 850 games against what the ratings predict, in points. For a plan, it's the difference between games with and without it. "Beyond chance" is the tool's own verdict.

The first version came from reading and from Lichess's stored analysis. The main ideas have since been through our own tools; section 10 says what
that changed. None of these numbers may appear in lesson prose.

---

## 1. What the player really gets

Share of all games as Black (`reach`), what people do there, and what it costs them. Loss = winning chances lost at 1800 / 2200.

| Position | Share | Our move | What people play instead | Loss |
|---|---|---|---|---|
| B 5.Be3 | 2.56% | **...Nf6** | ...Nc6 67-85%, which allows c4 | 2.7 / 2.0 |
| B 5.Be3 Nf6 6.f3 | 0.43% | ...e5 (see 3.7) | ...O-O 55-67%, ...Nc6 22-26% | 1.1 / 0.6 |
| ... 6.f3 e5 7.Nb3 | 0.23% | ...d5 | ...O-O 47%, ...Nc6 23% | 9.9 / 4.8 |
| ... 6.f3 e5 7.Nb5 | 0.18% | ...d5 | ...O-O 45%, ...Qa5+ 18% | 14.6 / 5.2 |
| ... 7.Nb5 d5 8.exd5 | 0.15% | ...O-O | ...Nxd5 53% | 19 / 6.1 |
| T 7.Be2 O-O 8.O-O | 0.49% | ...d5 | ...d6 24%, ...a6 8% | 1.1 / 0.4 |
| ... 8.O-O d5 9.exd5 | 0.34% | ...Nb4 | ...Nxd5 97% | 1.4 / 1.3 |
| T 7.Be2 O-O 8.Qd2 | 0.17% | ...d5 | ...d6 13%, ...Re8 7%, ...a6 5% | 2.7 / 0.8 |
| B 5.Nc3 Nc6 6.Nxc6 bxc6 7.Bc4 | 0.41% | ...Qc7 | ...e6 31%, ...Nf6 30%, ...d6 21% | 5.7 / 4.5 |
| ... 7.Bc4 Qc7 8.O-O Nf6 9.Re1 | 0.09% | ...d6 | **...O-O 50%** | 4.3 / 3.2 |
| ... 7.Bc4 Qc7 8.Qf3 | 0.09% | ...Nf6 | **...e6 51%** | 8.5 / 3.8 |
| ... 7.Bd3 Nf6 8.O-O | 0.12% | ...d5 | ...O-O 76-82% (also fine) | 1.0 / 0.8 |
| T 7.Nxc6 bxc6 8.e5 | 0.53% | ...Ng8 | ...Nd5 35%, ...Nh5 7%, ...Ng4 5% | 5.2 / 2.6 |
| ... 8.e5 Ng8 9.f4 | 0.19% | ...Nh6 | ...e6 29%, ...d6 21% | 7.2 / 2.4 |
| ... 8.e5 Ng8 9.Bd4 | 0.17% | ...Qa5 | **...e6 34%, ...Nh6 19-30%** | 8.0 / 4.4 |
| B 5.Nc3 Nc6 6.Nb3 | 0.33% | ...d6 | ...Nf6 64-81% (same thing) | 0.7 / 0.5 |
| B 5.c3 | 0.68% | ...Nc6 | ...Nf6, ...d6 | 1.1 / 0.5 |
| ... 5.c3 Nc6 6.Be3 | 0.38% | ...Nf6 | ...d6 15%, ...e6 7% | 2.3 / 0.8 |
| B 5.Nc3 Nc6 6.Nde2 | 0.11% | ...Nf6 | ...d6 19% | 1.1 / 0.3 |

Smaller, from White's move frequencies: 8.Nb3 about 0.08% (a fifth of 2500s play it), 8.f4 about 0.08% (18% of 2500s), 7.f4, 7.h3 and
7.Nb3 about 0.07% each, 8.f3 0.06%, 7.Bb5 0.12%.

**Where strong players really lose points as Black** (G). This decides which lessons matter most.

| Position | Games | Black's result against expectation |
|---|---|---|
| 6.Nxc6 bxc6 7.Bc4 | 231 | **-10**, beyond chance. 7...Nf6 there: -20 |
| T 7.Nxc6 bxc6 8.e5 Ng8 9.Bd4 | 398 | **-6**, beyond chance. 9...Nh6 there: -11 |
| ... 9.f4 | 158 | level; but -14 when White continues 9...Nh6 10.Qf3 (36 games) |
| 6.Nde2 | 349 | -1 |
| 6.Nb3 | 333 | -2 |
| T 7.Be2 | 379 | +3 |
| ... 8.O-O d5 | 141 | +6 |
| ... 8.Qd2 d5 | 34 | +9 |
| ... 8.Nb3 | 159 | +4 |
| B 5.Be3 / B 5.c3 | 80 / 15 | +8 / well above |

So the trouble starts when White takes on c6. Be2, Nb3, f4 and short castling are good news for Black.

**Stronger opponents choose differently.** At 2300+: sixth moves after 5...Nc6 are Be3 81, Nde2 7, Nb3 6, Nxc6 6; in T it's Bc4 58, **Nxc6 18**, Be2 9, f3 9, Nb3 3.
With the knight on b3 and both sides castled they play **Re1 61**, Bg5 20, Be3 11, f4 5. After 8.e5 Ng8: Bd4 71, f4 28, and after 9.f4 Nh6: Qf3 38, Qd2 37, Bc4 11.

**White's likely replies** (Maia, average of 1800-2500, per cent). These decide which branches a lesson must cover.

| After | White plays |
|---|---|
| B | Nc3 52, c4 20, Be3 18, c3 5 |
| B 5.Nc3 Nc6 | Be3 82, Nxc6 10, Nb3 4, Nde2 1 |
| T | Bc4 37, f3 27, **Be2 12, Nxc6 9**, Qd2 8, Bb5 2, Nb3 1, f4 1, h3 1 |
| T 7.Be2 O-O | O-O 47, Qd2 22, Nb3 8, f4 8, f3 6, h4 3 |
| ... 8.O-O d5 | exd5 69, Nxc6 24 |
| ... 9.exd5 Nb4 | Bf3 52, d6 13, a3 10 (22 at 1800), Bc4 8, Qd2 4, Nb3 4 |
| ... 10.Bf3 Nfxd5 11.Nxd5 Nxd5 | Bg5 32, Bxd5 31, c3 12, Bc1 11 |
| ... 9.Nxc6 bxc6 | e5 55, exd5 39 |
| T 7.Be2 O-O 8.Qd2 d5 | exd5 50, Nxc6 35, O-O-O 7; then after ...Nxd5: Nxd5 71, Nxc6 21 |
| 6.Nxc6 bxc6 | Bc4 53 (80 at 2500), Bd3 19, Be3 9, Bd2 8 |
| ... 7.Bc4 Qc7 | O-O 66, Qf3 22; then 8.O-O Nf6: Re1 31, Bg5 14, f4 13, e5 9 |
| ... 9.Re1 d6 | Bf4 36, Bg5 21, h3 13, e5 9 |
| T 7.Nxc6 bxc6 | e5 68 (32 at 1800, 95 at 2500), Bd3 10, Bc4 8 |
| ... 8.e5 Ng8 | f4 50, Bd4 44 (68 at 2500) |
| ... 9.f4 Nh6 | Bd3 29, Bc4 23, Qd2 15, Qf3 10, Be2 7, h3 6 |
| ... 9.Bd4 Qa5 | f4 32, e6 27, Bc4 22, Qe2 8 |
| 6.Nb3 d6 | Be2 43, Be3 22, Bd3 11; then 7.Be2 Be6 8.O-O Rc8: Be3 31, f4 21, Re1 14, Nd5 10 |
| B 5.Be3 Nf6 | Nc3 71, f3 17, Bd3 7; then 6.f3 e5: Nb3 54, Nb5 43 (62 at 2500) |
| ... 7.Nb5 d5 8.exd5 O-O | c4 55, d6 21, N1c3 10; then 9.c4 e4: N1c3 33, f4 24, Be2 23 |
| B 5.c3 Nc6 | Be3 56, Nxc6 17, Bc4 10; then 6.Be3 Nf6: f3 31, Nd2 29, Bd3 29 |

**What this says about teaching.** There are two different problems here.

1. *Costly moments* where one natural move goes wrong: Nxc6 followed by e5, 9.Bd4, the 6.f3 lines. These need a reason, not
   a list of moves. They come first, because that's where the points go.
2. *Harmless-looking positions* (Be2, Nb3, short castling), where people lose almost nothing on the move itself and then drift.
   This is the "what do I do when nothing is hanging?" part, and it needs plans up to move 20. The best-supported plan there is **...b5**
   (section 3.2).

---

## 2. The chapter in ten sentences

1. Your d-pawn hasn't moved, so ...d5 comes in **one** move. Quiet set-ups don't stop it.
2. A bishop on e2 doesn't look at d5 (Bc4 does) and stands between White's queen or rook and e4. That's why ...d5 works at once.
3. When White takes on d5, the c6 knight can jump to b4, so two knights and the queen aim at one pawn.
4. When ...d5 isn't on, play **...b5**. It threatens the knight on c3, and that knight holds e4. ...Bc4, ...Nc4 and a later ...d5 all get stronger once ...b4 is coming.
5. Nxc6 bxc6 gives you more centre and the b-file. White only has something if **e5** comes with tempo, so ask "can he play e5?" before ...Nf6 and before ...O-O.
6. When e5 does come, the knight goes home to g8 and White's pawn becomes the target. It'll be back on h6 or f6 with gain of time.
7. A wedge on e5: with your d-pawn still at home, hit it with **...d6**. **...f6** is the break only when your pawn already stands on d5.
8. f4 threatens e5 and leaves the g1-a7 diagonal, e4 and (after f5) the e5 square. So stop e5 first, then use the holes.
9. If White delays Nc3, hit e4 immediately with ...Nf6: White then can't have both e4 and c4.
10. Level endings are not dead: you have the extra centre pawn, White the queenside majority, and yours usually moves first.

---

## 3. The positions

### 3.1 T 7.Be2: the bishop that doesn't look at d5

**What White wants.** Finish developing, castle short, then f4 and Nb3 or h3 and Qd2, with a small space advantage and no risk.
Most people who choose Be2 don't have a plan against ...d5; after 8...d5 they take (69%) or swap on c6 (24%).

**Why ...d5 works.**
- Be2 leaves d5 to e4 and c3 alone. The theme of the whole opening is that Black gets ...d5 in one go, and Be2 does nothing about it
  ([Chess Tensai][ct]; [Biarien][bi]; [Wikipedia][wa]).
- A Dragon specialist's rule of thumb: when ...d5 can be played, it usually should be ([Gawain Jones, sample][gj]).
- The older English coaching view: e4 is Black's natural target, and as long as White is tied to it, White isn't attacking. ...d5 then makes White's
  play founder ([Exeter CC][ex], [jungle guide][ex2]).

**8.O-O d5 9.exd5: which knight takes?** Everyone recaptures with ...Nxd5. Both moves are equally sound (T 0 and 1) and people score the same with them; they lead to different games.

- **9...Nb4!?** (C 5, M 22/34/44). The pawn on d5 is attacked by both knights and the queen, and White can't hold it. You'll take it with a
  knight that then hits e3, and the pieces stay on. AlexPapou's study calls it the more ambitious move ([study][ap]); Greet recommends it in his book
  according to forum readers ([ChessPub][cpb]).
  - 10.Bf3 (half of White's players): 10...Nfxd5 11.Nxd5 Nxd5 (C -12). Take with the f-knight first: it opens your g7 bishop onto d4
    at once. Then 12.Bg5 h6! 13.Bc1 Nb6 14.c3 e5 15.Nb5 Bd7 and ...Be6, ...e4 (C -20). 13.Bxd5? hxg5! wins material (C -161). 13.Be3? Nxe3
    14.fxe3 Qb6 (C -153). 13.Bh4 leaves the bishop offside: ...Nb6, ...g5, ...e5 (C -28).
  - 12.Bxd5 Qxd5: you have two bishops and White's knight on d4 has no friend. ...b6 and ...Bb7 point queen and bishop at g2 (C -8 to -50).
  - 10.d6!? is the one move with a point: White returns the pawn to win time. Take with the queen; 10...exd6 leaves a weak d-pawn (C 61). 10...Qxd6 11.Ncb5 Qb8
    12.c4 and now **12...Nc6!** (C 16), because c4 has taken d5 from your knights and the b4 knight is short of squares. 12...a6 is the move in the study, and it
    gives White more (C 32). 11.Ndb5? is weaker: ...Qb8, ...a6 and White has lost time (C -57, M 9/36/55).
  - 10.a3? Nbxd5 11.Nxd5 Nxd5 12.Bc1 Qb6! (C -62). 10.Bc4 Nfxd5 11.Nxd5 Nxd5 12.Bxd5 Qxd5 hands you the bishops (C -21). 10.Nb3 Nfxd5 (C -24, M 0/40/60).
    10.Qd2 Nbxd5 (C -7).
- **9...Nxd5** (C 4, M 11/74/15). Simplest. 10.Nxd5 **Nxd4!** 11.Bxd4 Qxd5 12.Bxg7 Qxd1 13.Rfxd1 Kxg7 with a level ending (section 3.9). 10...Qxd5 11.Bf3 Qc4
  keeps pieces but c6 gets loose; White is a little better (C 18). Short-Christiansen 1993 shows Black winning it with the bishops.
- **9...Nxd4?! 10.Bxd4** just leaves White a pawn on d5 (C 98, T 9).

**9.Nxc6 bxc6 10.e5** (C 0). Now there is a wedge on e5 against your c6-d5 chain.
- Knight to **e8** (then ...f6 and ...Nc7-e6), to **e4** (offering a queen trade: 11.Nxe4 dxe4 12.Qxd8 Rxd8, C 3), or to **d7** (...e6, ...f6, ...Nb6, C 9). All three are equally good (T 0-1); three
  quarters of people choose ...Nd7, so the lesson must treat it as a full plan. Black has done very well here (G, 13 games, too few to lean on).
- 10...Ne8 11.f4 **f6!** (C 0; everything else gives White 16 or more). 12.exf6 and either recapture. 12.Bd4 fxe5 13.fxe5 Rxf1+ 14.Bxf1 Nc7 and
  the knight reaches e6, hitting d4 and leaving e5 weak (C -43): that's Souhardo-Bogdanovich 2019, a complete demonstration.
- 10...Nh5? 11.Bxh5 gxh5 12.Qxh5 (C 86). 10...d4? 11.Bxd4 (C 160).
- A Korean study makes the same point in reverse: after ...Nd7, ...e6 and ...f6 Black's centre outlasts White's ([Dohyun0306][do]).

**10.exd5 cxd5!** (C -23): two centre pawns side by side, b-file, c-file. 10...Nxd5 11.Nxd5 cxd5 is fine but lets White swap down (C -7).

**8.Qd2: the king is still on e1.**
- 8...d5! (C -22, the best move by a lot; the next best is C 20). 9.exd5 **Nxd5!** (C -29) and now *not* 9...Nb4?, because 10.d6! exd6 11.O-O-O d5 12.Bh6 leaves you with a weak pawn and White with a safe
  king (C 68, T 7: worse, not losing). The knight jump needed White to have castled short; here d6 comes with long castling behind it.
- 10.Nxd5: two good captures. **10...Nxd4!** wins the g2 pawn in the main line: 11.Bxd4? Qxd5 12.Bxg7 Qxg2! (C -105 to -138), as in Fogarasi-Delchev 2011, over in 17 moves.
  White must play 11.c4 Nf5 (C -39) or 11.Bc4 Nf5 (C -76). **10...Qxd5**, which nearly everyone plays, also hits g2 and is just as good (T 2); people even score better with it. 11.Bf3 Qc4 or ...Qe5.
- 10.Nxc6 bxc6 11.Nxd5 cxd5 12.c3 a5 and ...Ba6 trades your worst piece for White's best defender (C -15 to -21).
- 10.Nxc6 bxc6 11.Bd4 e5! (C -21) 12.Bc5 Re8. Mushore-Smerdon 2024 (from 7.h3) is the attacking version: ...e4, ...e3!
- 9.Nxc6 bxc6 10.e5 Ng4! 11.Bxg4 Bxg4 gives you the two bishops and ...f6 (C -25).

**Before castling?** 7...d5 straight away is playable. Belous warns about 8.Bb5 ([study][be]); 8...O-O! gives up c6 for activity and holds
(C 0). Castling first is cleaner and costs nothing, so that's what the lesson should teach.

### 3.2 ...d6 and slow manoeuvring

8...d6 is just as sound as 8...d5 (C 5; M 19/41/40 against 18/53/30). It keeps all the pieces on, which is why several forum posters prefer it when they need a win
([ChessPub][cpl]). What to do afterwards is what learners ask most ([ChessPub][cpp], [Stack Exchange][se]). The useful answers:

- **c-file and long diagonal meet on c3.** Rook to c8, knight a5-c4, and ...Rxc3 is always in the air when that wins e4 as well ([ChessPub][cpp], [SE][se]).
- **...b5-b4 is the plan with the best record.** With exactly these pawns, Black did about 5 points better in games where ...b5 was played (G, 863 against 2,795 games; beyond chance), usually prepared by ...a6 and about five moves later.
  It holds in a second, separate sample too, with White's pawn on f4 (+8, 398 against 699 games; beyond chance). ...Na5, ...Rc8, ...Bd7, ...Be6, ...Ng4 and ...e5 show no difference either way.
  Two cautions. The tool compares pawns, so it can't tell a knight on d4 from one on b3: this is one finding, not three. And "did it" flatters a plan, so say "scores best", not "wins".
  The reason it works is plain enough: it pushes away the knight that holds e4. The old joke attributed to Bent Larsen, that the Sicilian is a trick for swapping a wing pawn for a centre pawn, explains why time is on your side ([SE][se]).
- **Winning e4 for an exchange** is normally good for you, and one poster says it was his standing aim in the Accelerated Dragon ([ChessPub][cpp]).
- **...d5 is not gone.** After any slow move it comes in two steps and is still right: 9.h3 d5 (C 5), 9.Kh1 d5 (C 0), 9.Qd2 d5 (C 0), 9.f3 d5 (C -2). Learners think ...d6
  gave it up for good. It does need White's knight on d4, where it hangs in the complications. With the knight on b3 and nothing behind the d-pawn it fails: 8.Nb3 d6 9.Qd2 d5? 10.exd5 Nb4 11.Rd1 (C 132).
- **Swapping bishops with ...Bg4 looks natural and does worse** (G -4, 502 games, beyond chance): you lose the piece that covers d5, c4 and b5. Playable once h3 costs White something, not as a plan.
- **9.Qd2** is the most common strong reply and Black does well: 9...Bd7, 9...d5 and 9...Ng4 are all fine. **9.f4** and **9.h3** are the better tries.
- **...Nxd4 needs care.** Trading on d4 frees your c-file, and also gives White's queen or bishop a fine square. Kamsky-Carlsen 2009 is the warning: ...Nxd4 early,
  Nd5 later, and e7 is weak ([study][bk]). It works after h3 or f4, when ...e5 or ...Bc6 hits something ([Belous][be]).
- 9.Nxc6 bxc6 10.Qd2 Qc7 11.Rad1 Bb7, then ...d5 and ...e6: the Praggnanandhaa plan in [BKNYchess's study][bk] (C about -10 for these).
- Learners want an attack on the king. There isn't one, and none is needed: the play is on the queenside and in the centre ([SE][se]).

### 3.3 White's knight on b3

White retreats (6.Nb3, 7.Nb3 or 8.Nb3) mainly to take ...d5 off the menu; Chris Ward explains it that way in this very move order ([ChessBase, annotated game][cw]).
The price: the knight no longer attacks anything, and c4 and the c-file are free.

**Where does the c8 bishop go? It depends on White's f-pawn.** This is the most useful thing the games database added. On the board all the normal set-ups are equal (9.Be3: ...a6 T 0, ...Be6 1, ...b6 2, ...a5 3). In practice they aren't:

- **White plays f4: ...a6, ...b5 and the bishop to b7.** Both ...b5 (G +8, 398 games) and ...Bb7 (G +8, 272 games) are beyond chance. On b7 the bishop looks at e4, which the f-pawn can no longer guard, and f5 doesn't hit it. After 9.Be3 a6 10.f4 b5 11.Bf3 play **...Bb7** at once. Natural-looking
  11...Rb8?? loses a piece to 12.e5! dxe5 13.Bxc6 (T 34).
- **The book set-up ...Be6 runs into f4-f5.** Strong players have done badly after 9.Be3 Be6 10.f4 (G -12, 65 games, beyond chance). It's sound (T 1) if you know what comes next: 10...Rc8 11.Kh1 Na5! 12.f5 and now ...Bc4 (natural) or ...Nc4 (T 0-1), never ...Bxb3 (T 8); or 10...Rc8 11.f5 Bd7. 10...d5? 11.f5! is the wrong moment (T 13).
- **White keeps the f-pawn at home (Re1, Bf1): ...Be6 is right**, because from there it goes to c4 and trades off White's best bishop (G +6, 355 games, beyond chance). ...a6 and ...b5 work here too.
- **...b6 and ...Bb7** is the modest version, level everywhere (T 0-2) and easy to play.

**What White wants with Re1 and Bf1**, the usual plan of strong opponents: e4 is protected for good, and then **Nd5**. Most 2200s play it as soon as ...Rc8 is in. Taking at once with the bishop gives White a pawn on d5 and pressure on e7 (playable). Better is **11...Ne5!** (C 26, the best of a level bunch): 12.c3 Bg4 13.f3 and now ...Nxd5, ...Bd7 and ...Nc4. ...Re8 and ...a6 are nearly as good (C 35). After 9.Re1 Be6 10.Bf1 the moves ...a5, ...d5, ...Ne5, ...Rc8 and ...a6 are all level (T 0-1). But 9...d5?, before ...Be6, drops the pawn (T 20).

More on ...Be6:
- It looks at b3 and c4 and gets ...d5 ready again: after 10.Kh1 d5! (C -32), 10.h3 d5 (C 0), 10.Re1 and Bf1 d5 (Nakamura's plan with ...h6 first).
- **...Na5** offers the trade that opens your queen's road to a5 and b4, or lands on c4. 10.f4 Rc8 11.Kh1 Na5 12.f5 Nc4 13.Bd4 Bd7 14.Bxc4 Rxc4 (C 0).
- **...b5** works even without ...a6 when e4 is loose: 9.Bg5 Be6 10.f4 b5! 11.Bxb5 Nxe4! or ...Qb6+ (C -41), Morozevich-Ivanchuk 2008. Also 9.Be3 Be6 10.f4 Rc8 11.Qe1 b5!
  12.Bxb5 Ng4 (C -3).
- **f4-f5 costs White the e5 square.** ...Bd7, and the knight goes to e5 for good (C -20). On the board that favours Black; in practice White's attack often gets there first, so the follow-up has to be learned. If White continues g4-g5?, the exchange sacrifice is winning:
  10.f4 Rc8 11.f5 Bd7 12.g4 Ne5 13.g5 **Rxc3!** 14.bxc3 Nxe4 (C -282). Ward gives this as the standard example ([ChessBase][cw]).
- **Bh6 by White**: 9.Qd2 Be6 10.Bh6 Bxh6 11.Qxh6 Qb6! and White's queen is far from b2 and f2 (C -70).
- **...a5: good in one version, doubtful in the others.** It's tempting because the b3 knight looks like a target. After a4 you own b4, but b5 is White's and a5 is no longer free for your own knight, so the ...Na5-c4 plan is gone
  ([ChessPub][cpp] makes this last point). AlexPapou likes 6.Nb3 Nf6 7.Be2 O-O 8.O-O a5 9.a4 Nb4 heading for ...d5 ([study][ap]); the results are poor (M 49/32/19) and so are the checks (C 31).
  **The good version** is T 7.Be2 O-O 8.Nb3 a5, before White has castled: 9.a4 **d5!** 10.exd5 Nb4 (T 0; White is a shade better, as after every eighth move). Strong players have done very well with 8...a5 (G +17, 42 games, beyond chance), and b4 is yours whatever happens. Also good: after f4 and Kh1, 10...a5 11.a4 Qb6 as in Van den Berg-Larsen 1959 ([ChessPub][cpp]; C 23).
  Don't mix this up with ...a5-a4 against a *bishop* on b3 (7.Bc4 lines, `dragon-attack`): there it gains time.
- **Don't take on b3 without a reason.** It gives up the bishop that supports ...d5 (T 5 after 11.Kh1). It becomes right after f4 and a4: ...Bxb3, cxb3, ...e6 and ...d5
  ([JirafaRey][ji]; C 0 in 10.f4 Rc8 11.a4 Bxb3).

Ward's game (Gattass-El Debs 2024) is worth a lesson by itself: ...b5, ...Na5, ...Qxa5, ...Rc4, ...Qc7-c5 offering queens, then ...Bc4, ...a5, ...b4 and ...Rc3. Nothing in it is a tactic the
player couldn't find.

### 3.4 f4 set-ups

- **What f4 threatens is e5.** A quiet move loses material: 8...Re8? 9.e5 Nh5 10.Bxh5 (T 31), 8...b6? 9.e5 Nxd4 10.exf6 (T 38).
- **8.f4 d6!** (C 0), *not* 8...d5?! 9.e5! Ne8 10.Nf3 and White's centre stands (C 72, T 7: inferior, and what half of people play). AlexPapou gives 8...d5 as good ([study][ap]); the stored analysis disagrees,
  and Belous plays ...d6 ([study][be]). This is the best "when not to play ...d5" example in the chapter: with f4 in, e5 is supported.
- **9.O-O Qb6!** hits b2 and lines up with the king on g1. 10.Qd3 Ng4! 11.Bxg4 Bxd4 12.Bxd4 Qxd4+ (C 0). An early f4 makes ...Qb6 good nearly every time ([ChessPub][cpp]). It's best on the board (T 0) and Maia expects it to work very well between
  people, but strong players have done badly with it (G, 18 games, too few to judge). So teach it with its replies, not as a free shot:
  - 10.Qd3 **Ng4!** 11.Bxg4 Bxd4 12.Bxd4 Qxd4+ trades into a level position that's easy to play (T 0; Maia gives Black about 66% between people). 10...Qxb2 is fine but murky (T 3). 10...Nxe4?? 11.Nxc6 loses a piece, and one in ten plays it.
  - 10.e5 **dxe5!** 11.fxe5 Nxe5 12.Nf5 Qxb2! 13.Nxe7+ Kh8 and Black is the one with chances (T 0). 10...Nxe5?? loses a piece.
  - 10.Na4 Qa5 11.Nc3 Qb6 repeats if White likes. 9...Bd7 and 9...a6 with ...b5 are the steady choices (T 1).
- **9.Nb3 e5!** (C -18). f4 is attacked, the e-file opens onto e4 and e3. 10.O-O exf4 11.Bxf4 Re8 12.Qxd6? Qb6+ 13.Kh1 Nxe4 (Kryakvin-Zvjaginsev 2010). 9...Be6, 9...Re8 and 9...a5 are all fine too.
- **7.f4 d6** and 8.Be2 O-O 9.Bf3 Qb6! 10.Qd3 Qxb2 (Vardanian-Tiviakov 2016).
- With short castling and f4, provoke f5 or meet it calmly: it takes the pawn past e5 ([ChessPub][cpp]).

### 3.5 Early Nxc6 without e5: B 5.Nc3 Nc6 6.Nxc6 bxc6

**The received view**: White's trade improves your centre and gives you the b-file; it only makes sense if e5 follows ([ChessPub][cpx]; [Greet digest][gr]). The stored analysis says level (C 8), so it's
neither a real try nor a blunder.

This is the position where strong players do worst in the whole chapter (G -10 of 231), so its lesson (05) is one of the first to write.

**7.Bc4: the hidden point is e5.** Who controls e5?
- **7...Qc7** (T 0) is the clean answer: 9.e5? Qxe5! just wins a pawn (C -100). Few people play it. Strong players have held their own with it (50%, but only 26 games).
- **7...d6** (T 1) doesn't stop e5, it only makes it a trade: 8.O-O Nf6 **9.e5!** dxe5 10.Qxd8+ Kxd8 11.Re1 **Ke8!** and Black gives the pawn back with ...Nd5. The board says level; people score badly in it at every level, and so do strong players
  (G -16 of 37). If you like ...d6, follow with 8...Qc7, not 8...Nf6.
- **7...Nf6?!** 8.e5! is the trap. The natural 8...Ng8? 9.Qf3! hits f7 and c6 (C 134, T 13), 8...Nd5? drops a piece (a quarter of people play it), and only the surprising **8...Ng4!!** 9.Qxg4 d5 holds (T 0). One person in twenty finds it.
  Strong players who allowed this scored 20% (G, 33 games).
- **7...Qa5** (T 1): active and rare. 8.Qf3 Nf6 9.Bf4? Qb4! 10.Bb3 Nxe4 wins a pawn (C -106). Forum players name ...Qc7, ...d6 and ...Qa5 as the three answers ([ChessPub][cpx]).
- **7...e6** (T 3): sound for a move, but 8.O-O Nf6? 9.Qd6! leaves you with holes on d6 and f6 (C 43).
- **7...d5?**, the chapter's favourite move, simply loses a pawn here: 8.exd5 (C 145), and no recapture works. This bishop *does* watch d5. It's the cleanest contrast to lesson 01.

After 7...Qc7:
- 8.Qf3: the reflex 8...e6? (half of 1800s) meets 9.Bf4! Be5 10.Bxe5 Qxe5 11.Qe3 and the dark squares are gone (C 147, T 15). 8...d6?? loses to 9.Qxf7+. **8...Nf6!** shuts the f-file, and e5 isn't possible because the queen guards it (T 0).
- 8.O-O Nf6 9.Re1: **9...d6** is the tidy move. 9...O-O 10.e5! Ne8 11.Bf4 d5 12.exd6 exd6 13.Ne4 is a little worse (T 4), and people do fine with it, so don't call it a mistake.
- **10.Bf4: now the plan moves are booby-trapped.** The f4 bishop looks through d6 and e5 at c7 and b8. 10...Rb8?? 11.e5! dxe5 12.Bxe5 Qb7 13.Ba6! wins the exchange (T 35); 10...a5? 11.e5! (T 22); 10...Bb7? 11.e5! (T 21); 10...Be6? (T 14); 10...O-O 11.e5! only a bit worse (T 5).
  First **10...Nd7**, 10...Nh5 or 10...Ng4 (T 0-1), and *then* the same moves are right. The best "right plan, wrong moment" example in the chapter.
- 9.f4 d5! 10.exd5 cxd5 11.Bxd5 Nxd5 12.Nxd5 Qc6 and the knight is in trouble (C -23).

**Living with ...bxc6.** Where the pieces go, and why:
- **Knight to d7**, then c5 (hits e4, b3, d3) or e5 (hits c4 and f3), or b6. It also uncovers the g7 bishop ([chess.com thread][cc]).
- **Rook to b8**, pressure on b2 together with the bishop. **a-pawn to a4**: if White has played b3, it's opened; if not, b2 has no protection.
- **Trade White's c4 bishop** with ...Ba6 or ...Be6. It's the piece that stops ...d5. **...Ba6** has the better record in this structure (G +12, 102 games, beyond chance). A trade on a6 leaves your pawns alone; a trade on e6 doubles them. So with ...Be6 look out for e5: Shimanov-Abdusattorov 2022,
  ...Be6 Bxe6 fxe6 and 18.e5! split Black's pawns.
- **Don't rush ...e5.** It shuts your own bishop and does worse here (G -9, 110 games, beyond chance).
- **...d5** when White's bishop has left c4 or e4 has lost a defender. After 7.Bd3 it's on at once: 7...Nf6 8.O-O d5! (C -18), although most people just castle (also fine, C 7). 9.e5? Ng4! (C -152).
- **Bh6 by White**: let it happen. After the trade ...a5-a4 goes on, and ...f6 makes h6 a dead end (C 4 to 21).
- Model: Iljiushenok-Iturrizaga 2019. ...Nd7, ...a5, ...Rb8, ...Qb6, ...Nc5, ...Be6, ...Qb4, ...a4.

### 3.6 T 7.Nxc6 bxc6 8.e5: the knight goes home

- **8...Ng8!** (C 0-3; M 32/35/33). It looks like losing two moves. But White has spent moves too, and e5 has to be held by pieces and pawns that have better things to do. The knight comes back via h6 to f5, and ...d6 or ...f6
  hits the wedge ([Greet digest][gr], [AlexPapou][ap]). Ward's nuance: in the *semi*-accelerated order (without ...Bg7 and Be3 in) the same retreat has a poor name; here the g7 bishop already attacks e5, so it's fine
  ([ChessBase][cw]).
- **8...Nd5** is a real gambit: 9.Nxd5 cxd5 10.Qxd5 Rb8 11.O-O-O (C 80, T 8). Between people it does about as well as ...Ng8. See section 5.
- 8...Nh5? 9.g4 (C 172, T 22); 8...Ng4?? 9.Qxg4.
- **Which break? ...d6, not ...f6.** Everyone wants to bite the wedge with ...f6. In the games it does clearly worse once ...Nh6 is in (G -28 of 74 after 9.f4 Nh6; -10 of 346 in the wider structure; both beyond chance), and ...d6 clearly better (+17 and +8, beyond chance). The engine agrees: after 10.Bd3, ...d6 or ...O-O cost nothing and ...f6 costs 12.
  With the d-pawn at home, ...d6 opens lines for the c8 bishop and the f5 knight and keeps the king's cover; ...f6 invites e6. The exceptions: ...f6 *at once*, on move 9, before White is ready; and ...f6 after ...d5 has been played.
- **The most expensive mistake is ...e6**, against both 9.f4 (T 20) and 9.Bd4 (T 22), and at 1800 it's the most popular move. It hands White d6: **10.Ne4!** and Nd6+, with the c8 bishop buried.

**9.f4 Nh6!** (C 0). The f4 pawn has blocked White's own bishop, so h6 is safe. Next ...O-O, ...d6, ...Nf5 ([Greet digest][gr]).
- 10.Bd3 (White's favourite) O-O 11.O-O d6! (C -70). The trap from [jeffreyashton's study][ja] is legal and pretty: 12.exd6 exd6 13.Rb1 Ng4 14.Bd2 Bd4+ 15.Kh1 Qh4 16.h3 Qg3! 17.hxg4 Qh4#.
- **10.Qf3**, the choice of strong players, hits c6. So here the d-pawn goes two squares: **10...d5!** (T 0), or 10...O-O 11.O-O-O **d5!** (T 0; there ...d6 costs 8 and ...Rb8 drops a7). It covers c6, blocks the queen's diagonal, and ...f6 follows when it suits you. This is where Black has done worst after 9.f4 (G -14, 36 games, could be chance), and none of
  those players tried 10...d5. 10...Bb7? to guard c6 lets the d7 pawn fall (T 19).
- 10.Qd2 O-O 11.O-O-O d6 12.exd6 Nf5! (C 0); 12...exd6 13.Qxd6 Qxd6 14.Rxd6 Nf5 gives a pawn for two bishops, Fritz-Kasparov 1992 as quoted in the [Greet digest][gr].
- 9...e6? 10.Ne4! as above. 9...d6?! 10.Qf3! hits c6 (C 60, T 6): the same pawn move one step too early. 9...f6 is sound (C 10, T 1) and strong players have done well with it, though people below that score worse than with ...Nh6.

**9.Bd4** changes everything: e5 is guarded without f4, and the e6 shot is loaded.
- 9...Nh6? 10.**e6!** (T 10). It's the second most common move at 1800 and the most common at 2200. The position isn't lost, but it's miserable: strong opponents find e6 almost every time, and Black then scores 35% (G, 78 games). 10...O-O 11.Bxg7 Kxg7 12.Qd4+ or 10...f6 11.exd7+.
- **9...Qa5!** (C 0): the queen attacks e5 along the rank and pins c3.
  - 10.f4 **Rb8** (T 1) or **10...f6** (T 0). After 10...Rb8 11.Qd2 you can choose freely between ...Rxb2, ...f6, ...Nh6 and ...c5 (C -2 to 4). 10...Nh6 11.e6 f6 is slightly worse but playable (T 4); nearly half of people play it and do all right. With the queen on a5 the e6 shot has lost most of its force.
  - 10.e6 **Nf6!** (C -32) 11.exf7+ Kxf7 12.Bc4+ d5! 13.Be2 Re8 (C -29). The king is safe behind d5 and e7-e5; Pranav-Erigaisi 2024 is the model. 12...Kf8? (C 62) and 12...Nd5?? 13.Qf3+ are not.
    Half of 1800s play **10...Bxd4?!** 11.Qxd4 (T 7) and score terribly: your best defender is gone and the queen hits h8. 10...dxe6?? and 10...fxe6?? lose a rook and more to 11.Bxg7.
  - 10.Bc4 Bxe5! (C -44). 10.Qe2? c5! 11.Be3 Bxe5 (C -117).
- **9...f6** (C 11): Szoen-Fedorov 2005 in [AlexPapou's study][ap]; more pieces off, more open lines; 10.Qe2! keeps White going (C 31).
- 9...Qc7 (C 17), 9...Rb8 (C 17) are playable. 9...c5 10.Bxc5 Qc7 11.Bd4 Bxe5 wins the pawn back, but White has the easier pieces (C 37).

### 3.7 White leaves out Nc3

**B 5.Be3 Nf6!** The most frequent decision in my chapter. White hasn't defended e4 yet, so attack it: now 6.c4?? Nxe4. White must choose 6.Nc3 (back to T), 6.f3 or 6.Bd3. After 5...Nc6 White gets 6.c4 and the Maroczy
(C 41 against 28). Not a disaster, but a different, more cramped game that the player never needed to allow.

**6.f3** prepares c4. Three answers, all equally sound (T 0-1). They differ in how much you have to know:
- **6...Nc6!** (C 0): develop, and meet 7.c4 with **7...Qb6!** The d4 knight is pinned to e3 in effect and b2 hangs. 8.Nf5 Qxb2 9.Nxg7+ Kf8! 10.Nd2 Kxg7 (C 0); everything else is bad for White: 8.Nc3 Nxe4! (C -127), 8.Nb5? Qxe3+ (C -570), 8.Nc2 Qxb2 (C -89).
  7.Nc3 O-O is `dragon-attack`'s 7.f3. A quarter of people already find 6...Nc6. After 7.c4, 7...O-O and ...e6 is just as good (T 0), but ...Qb6 (T 1) is where White players go wrong most: the best practical chance in this lesson.
- **6...e5** (the repertoire; C 26): the most direct. It rests on two only-moves, ...d5 and then ...O-O, which most people at this level miss. Know them and it's very good.
  - 7.Nb3 d5! 8.exd5 Nxd5 9.Bf2 (45%) or 9.Bc5 or 9.Bb5+. White has spent f3 and has no pieces out (C 0-30), and people score well. Every other seventh move costs about 15 points: 7...O-O? meets 8.Qd6!, 7...Nc6? meets 8.Nc3 and Qd6 next, and 7...d6? ends with that pawn falling.
  - 7.Nb5 d5! 8.exd5 **O-O!** Over half of 1800s play 8...Nxd5?? and lose a piece to 9.Qxd5! Qxd5 10.Nc7+. With ...O-O played, people do well as Black. Half of White's players continue 9.c4, and **9...e4!** then gives you the better game (R -25; Maia expects Black to score about 60%). 9.d6 is the better try: 9...Nc6 (R 39). 9.Bc5 a6! 10.Bxf8 Bxf8 with play for the exchange (C 28).
- **6...O-O** (what most people play, T 0): 7.c4 e6 8.Nc3 and ...d5 or 8...Nc6 9.c5 b6. Karasev-Chernikov 2000. The easiest of the three: no only-moves.
- Only three games in the masters database have 6.f3 at all, and none 6...e5. So this is analysis, not experience. Say so in the lesson.

**B 5.c3 Nc6 6.Be3 Nf6.** The c3 pawn stands on the knight's square, so e4 can only be held by f3, Nd2 or Bd3, all passive. The notes on Naroditsky's speedrun put it just so ([study][na]).
- ...d5 next, whatever White does: 7.Nd2 d5 or ...O-O (C -35), 7.f3 d5 or ...O-O (C -48), 7.Bd3 d5 (C -28). M after 5...Nc6: 0/44/56.
- After Nxc6 bxc6 you have the full centre. Plan: ...Qc7, ...Rd8 or ...Rb8, ...e5, ...a5-a4. When White's bishop comes to d4, ...e5 hits it with tempo.
- Kot-Gajewski 2006 (20 moves): 7.f3 O-O 8.Na3 d5 9.exd5 Nxd5 10.Nxc6 bxc6 11.Bd4 e5 12.Bf2 Qe7 13.Bc4 Rd8 14.Qa4 e4! Every pawn move opened a line at the uncastled king; it then went long, into the b-file.

### 3.8 Smaller set-ups

- **6.Nde2 Nf6 7.g3 b5!** (C -25, T 0). At 2300+ this set-up is as common as 6.Nxc6 or 6.Nb3. White's knight blocks its own bishop from b5, and 8.Nxb5? Nxe4 or ...Qa5+ (C -100 to -125). Then 8.Bg2 **b4!** 9.Nd5 **a5!** (C -31; if 10.Bg5, then ...Ng4 and ...Nge5), or the calmer 8...Rb8 (C -2), with ...Ba6 and ...Ne5-c4 to follow ([AlexPapou][ap]). Atlas-Tiviakov 2002. Ordinary ...O-O and ...d6 are level too (T 2). Hardly anyone below 2500 plays ...b5 here, so it's an idea to discover, not a mistake to cure.
- **7.h3 O-O**: a free move for you. 8.Qd2 d5 (C -13), 8.Nb3 d5! 9.exd5 Nb4 (C -32), 8.f4 e5! (C -14). M 12/24/65.
- **7.Bb5 O-O 8.O-O Ng4!** 9.Qxg4 Nxd4 and the bishop on b5 has to move again (C -7).
- **8.f3 d5** (C -28), **8.h4 d5** (C -43), **8.a3 d5** (C -24): same answer every time.

### 3.9 Endgames

- **Four against three with the extra centre pawn** (after 9...Nxd5 or many ...d5 lines). White has a, b, c against a, b; you have e, f, g, h against f, g, h. Plan: bishop to e6 or f5, one rook to the d-file, ...e5, ...f5, king to f6, then ...g5 and ...h5.
  White's majority needs c4-c5 and is slower because your bishop and rook watch it. Lhagvasuren-Chatalbashev 1998 shows every step. After 14.Bf3 the b7 pawn needs no protection: 14...Bf5! hits c2 ([Belous][be]; C -1).
- **Queens off with the c-file open** (Gattass-El Debs 2024): when White has no attack and you have ...b4 and ...Rc3, offer the queens.
- **...bxc6 endings**: a7 and c6 only become weak once the rooks are off or White's king is near. Until then the b-file counts for more ([Greet digest][gr]). Lederer-Roiz 1998: ...cxd5 and the centre rolls.
- **Two bishops against bishop and knight** after 12.Bxd5 Qxd5 or Short-Christiansen: rooks to the open files, bishop to d5, no hurry.
- In general the extra centre pawn makes simplified positions pleasant for Black ([Exeter CC][ex]).

---

## 4. Breaks and trades in one place

| Break | It works when | It fails when |
|---|---|---|
| **...d5 in one move** | d5 is watched only by e4 and Nc3; White's knight on d4 is loose; White's king or development is behind | f4 supports e5 (8.f4 d5? 9.e5); Nb3 with Qd2 and nothing behind your pawn. With a bishop on c4 it needs tactics (`dragon-attack`) |
| **...d5 in two** | White has spent a move on h3, Kh1, f3, Qd2; or ...Be6 is in against Nb3 | the queen or rook behind d5 is tied to something else |
| **...d6 against e5** | your d-pawn is still on d7 and your king is castled or about to be (after 8.e5 Ng8) | one move too early: 9.f4 d6?! 10.Qf3!, or 9.Bd4 d6? 10.exd6 and the f8 rook falls. With White's queen already on f3, play ...d5 instead |
| **...f6 against e5** | your pawn already stands on d5, White's f-pawn is on f4 and the f-file will open for your rook | the d-pawn is at home and e6 can come; after ...Nh6 it has a poor record |
| **...e5** | White's dark bishop is on d4 or gone; f4 has been played with Nb3; d4 has just been vacated | it only shuts your own bishop and leaves d5 (quiet positions with White's knight aiming there) |
| **...b5-b4** | e4 depends on the c3 knight. The best-supported break of all in the ...d6 positions | a4 comes first and b5 is loose |
| **...a5-a4** | White has b3 or a knight on b3 that must move back; b-file open | it only gives White b5 (Nb3 lines after a4) |

| Trade | Judgement |
|---|---|
| Your c6 knight for the d4 knight, by White on c6 | Good for you unless e5 comes with tempo |
| ...Nxd4 yourself | Only with a follow-up: ...e5, ...Bc6, or ...Qxd5 with tempo |
| Your g7 bishop for White's e3 bishop | Fine in the endings and after Bh6 in quiet lines; White then has no way to use h6. Not fine if White still attacks |
| ...Na5xb3 or Nxa5 Qxa5 | Good: the queen reaches a5 or b4 and the c-file is clear |
| ...Bxb3 | Only to win ...d5 or ...e6 with tempo |
| Light bishops, when White's stands on c4, d3 or f1 | Good: the guard of d5 or c2 goes. ...Ba6 in the ...bxc6 lines and ...Bc4 against Nb3 both have good records |
| Your light bishop for White's e2 bishop or a knight, by ...Bg4 | Usually not: it does worse in the quiet lines (3.2) |
| ...Rxc3 | When it also wins e4, or the c3 pawn then falls |

---

## 5. Where the sources disagree

1. **9...Nb4 or 9...Nxd5?** ChessPub posters call ...Nxd5 dull and safe, and some doubt ...Nb4 because of 10.d6 ([ChessPub][cpb]). AlexPapou and Greet go for ...Nb4. *Checks:* both level; 10.d6 needs the accurate 12...Nc6. Over the board results favour ...Nb4; online there's no difference. Teach ...Nb4, and show ...Nxd5 as an equal plan that simplifies.
2. **...d5 or ...d6 to play for a win?** One side: ...d5 is drawish, so ...d6 against weaker players ([ChessPub][cpl]). Other side: ...d5 is what the opening is for ([Jones][gj]). *Checks:* no difference in value. It really is temperament, and that's what the lesson should say, plus "...d5 can come later".
3. **Castle before ...d5?** Belous: yes, because of 8.Bb5. *Checks:* 7...d5 holds, with a pawn sacrifice. Castling first is the practical choice.
4. **8.f4: ...d5 or ...d6?** AlexPapou offers ...d5, Belous ...d6. *Checks:* ...d6, clearly.
5. **8...Ng8 or 8...Nd5?** One forum regular calls it taste ([ChessPub][cpg]), Ward finds both playable ([ChessBase][cw]), and an older thread says ...Ng8 is simply better for White because of Bc4 and Qf3 ([ChessPub][cpo]). *Checks:* ...Ng8 is level, and that Bc4 set-up fails: 9.Bc4 Bxe5! 10.Qf3 Nf6!
   (C -118). ...Nd5 costs about 0.8 (T 8), though it doesn't score badly among masters (M 34/41/24), and at 2200-2500 Maia expects it to do as well as ...Ng8 or better. So: a fair surprise weapon if you like activity for a pawn.
6. **9.Bd4: ...Qa5 or ...f6?** Greet's choice is ...Qa5; AlexPapou shows ...f6. *Checks:* ...Qa5, ...f6 and ...Qc7 are all within two points, and all three score about the same in strong games. ...Qa5 has fewer ways to go wrong.
7. **...a5 against Nb3.** AlexPapou likes it, the results don't (section 3.3).
8. **"Never play ...e5 in a Dragon."** Structure guides say so ([Simplify Chess][sc]), and Naroditsky's speedrun notes prefer keeping the tension ([study][na]). But ...e5 is right in 9.Nb3 e5, 11.Bd4 e5, 13.Bc1 Nb6 and ...e5, Kot-Gajewski and Smerdon's game. The rule should be: *what does ...e5 hit, and who uses d5?*
9. **Is Nxc6 a concession?** Strong posters say yes ([ChessPub][cpx]). It is, if you stop e5. For the player it's one of the costliest lines of all, which is a good example of "harmless if you know the point".
10. **5.Be3 Nf6 6.f3:** repertoire ...e5 against ...Nc6 or ...O-O (section 3.7). All equally sound. I see no reason to change the repertoire, but the lesson has to drill its two only-moves. I plan to show all three and say which needs the least memory.
11. **What's the plan in the slow ...d6 positions?** Books and forums put ...Rc8 and ...Na5-c4 first ([ChessPub][cpp], [SE][se]). *Checks:* nothing wrong with them, but in several thousand games they make no measurable difference, while ...b5 does (section 3.2). So ...b5 becomes the main plan in lessons 01 and 09,
    with the knight trip as the second.
12. **...f6 or ...d6 against the e5 pawn?** The Greet digest shows ...d6; studies often reach for ...f6. *Checks:* ...d6 by a clear margin when the d-pawn is at home (section 3.6).

---

## 6. Confusions worth clearing up

Each of these came from a learner's question in a thread, or from what the human data shows people doing.

- **"White castled short, so there's nobody to attack. What's my plan?"** ([ChessPub][cpp], [SE][se]) Two targets instead of a king: e4 and the c3/b2 corner. Pick the one White defends least.
- **"I play book moves and get crushed when they stop."** (the opening question of a [chess.com thread][ci]) The plan is in the reason for the last book move. After ...d5 and ...Nb4: which piece is loose, d4 or e3?
- **"Isn't ...bxc6 a weakness?"** Two islands and a loose a-pawn, yes. In return: a third pawn to fight for d5, the b-file, and no knight on d4. It's a weakness in endings with rooks off, not on move 12.
- **"Going back to g8 can't be good."** Count what each side has achieved, not the moves: White's e-pawn is over the line and needs guarding, and your knight has a second route.
- **"When may I play ...Nb4 after exd5?"** When White has castled short. With the king on e1 and the queen on d2, d6! answers it.
- **"My king is on f7. Am I lost?"** Not if your centre pawns stand in front of it and White's bishop can be answered with ...d5. Yes if ...d5 isn't available.
- **"...d6 or ...d5, which one did I miss?"** Neither. ...d6 first, ...d5 later is a normal plan.
- **"When is ...e5 good?"** See 5.8.
- **"He took on c6 and then pushed e5. Which pawn do I hit it with?"** The d-pawn, if it hasn't moved. ...f6 only when it already stands on d5.
- **"I put my rook on b8 and my pawn on a5 as I was taught, and lost at once."** Right plan, wrong moment: with a bishop on f4 facing your queen on c7, e5 comes first. Block with ...Nd7 or chase the bishop, then play the plan.
- **"Isn't f4-f5 an attack?"** It gives your knight e5 forever. It only becomes an attack if you take on f5 and open lines, or have no piece ready for e5.
- **"Why not ...Nc6 against 5.Be3? I always play it."** Because White's knight isn't on c3 yet.
- **"...Ng4 to hit the bishop."** With the d-pawn on d7, your c8 bishop doesn't cover g4, and Be2 takes the knight for free. After ...d6 the c8 bishop covers g4 and the jump is playable (8...d6 9.Qd2 Ng4 10.Bxg4 Bxg4 gives you two bishops for some space).

---

## 7. What people do wrong as Black, and the line that punishes it

Cost = points given up (`ask try`). The last column is how many people play it at 1800 and 2200.

| Position | Move | Why it fails | Cost | People |
|---|---|---|---|---|
| T 7.Nxc6 bxc6 8.e5 Ng8 9.Bd4 | ...e6? | 10.Ne4! and Nd6+ | 22 | 34 / 11 |
| ... 9.f4 | ...e6? | 10.Ne4! again | 20 | 29 / 5 |
| ... 9.Bd4 | ...Nh6? | 10.e6! | 10 | 19 / 30 |
| ... 9.Bd4 Qa5 10.e6 | ...Bxd4?! | 11.Qxd4 Nf6 12.exd7+ | 7 | 49 / 25 |
| ... 8.e5 | ...Nh5? | 9.g4 | 22 | 7 / 1 |
| 6.Nxc6 bxc6 7.Bc4 | ...d5? | 8.exd5: the bishop watches d5 | C 145 | |
| ... 7.Bc4 Nf6 8.e5 | ...Ng8? | 9.Qf3! | 13 | 51 / 70 |
| | ...Nd5? | 9.Nxd5 Bxe5 10.Bf4 | 33 | 23 / 23 |
| ... 7.Bc4 Qc7 8.Qf3 | ...e6? | 9.Bf4! Be5 10.Bxe5 Qxe5 11.Qe3 | 15 | 51 / 22 |
| ... 8.O-O Nf6 9.Re1 d6 10.Bf4 | ...Rb8?? | 11.e5! dxe5 12.Bxe5 Qb7 13.Ba6! | 35 | 1 / 1 |
| | ...a5? | 11.e5! dxe5 12.Bxe5 Qb7 13.Bd6 | 22 | rare |
| | ...O-O | 11.e5 Ne8 12.exd6 | 5 | 51 / 28 |
| T 7.Be2 O-O 8.O-O | ...e5?! | 9.Ndb5! | 13 | |
| | ...e6?! | 9.Nxc6 bxc6 10.Bc5 | 7 | |
| | ...Ng4?? | 9.Bxg4: your d7 pawn blocks the c8 bishop | 42 | rare |
| ... 8.O-O d5 9.exd5 | ...Nxd4?! | 10.Bxd4 | 9 | 1 / 0 |
| T 7.Be2 O-O 8.Qd2 | ...Re8?! | 9.O-O-O: a lost move in a race | 11 | 7 / 2 |
| ... 8.Qd2 d5 9.exd5 | ...Nb4?! | 10.d6! | 7 | 2 / 3 |
| T 7.Be2 O-O 8.f4 | ...d5?! | 9.e5! Ne8 10.Nf3 | 7 | 44 / 53 |
| | ...Re8?, ...b6? | 9.e5 wins material | 31-38 | rare |
| 5.Be3 Nf6 6.f3 e5 7.Nb3 | ...O-O?, ...Nc6? | 8.Qd6!; 8.Nc3 and 9.Qd6 | 15 | 70 / 22 |
| ... 7.Nb5 | ...O-O? | 8.Nd6 | 16 | 45 / 44 |
| | ...Qa5+?, ...a6?, ...Nc6? | 8.Qd2; 8.Nd6+; 8.Qd6 | 32-42 | 31 / 3 |
| ... 7.Nb5 d5 8.exd5 | ...Nxd5?? | 9.Qxd5! Qxd5 10.Nc7+ | 42 | 53 / 17 |
| 5.Be3 | ...e6? | 6.Nb5! | 18 | 4 / 0 |
| | ...Nc6 | 6.c4: no mistake, but a different game | 3 | 67 / 85 |
| 5.c3 Nc6 6.Be3 Nf6 7.f3 | ...Qb6? | 8.Nf5! Qxb2 9.Nxg7+ Kf8 10.Bh6! Qxa1 11.Qc2 | 26 | 5 / 2 |
| ... 7.Nd2 | ...Ng4?? | 8.Qxg4 | 44 | 2 / 1 |

And White's usual mistakes, with the reply: 10.a3 (after ...Nb4) ...Nbxd5; 13.Bxd5 hxg5; 11.Bxd4 Qxd5 and ...Qxg2; 9.e5 Qxe5; 10.Bc4 Bxe5; 10.Qe2 c5; 12.g4 and 13.g5 Rxc3; 12.Qxd6 Qb6+; 7.c4 (after 6.f3 Nc6) ...Qb6.

**When does ...Qb6 with ...Qxb2 work?** A comparison worth a card of its own. After 5.Be3 Nf6 6.f3 Nc6 7.c4 it works: the long diagonal is open, so your queen gets out of a1. With a pawn on c3 the same queen is locked in and lost. And at move 6, before ...Nc6, it fails too (6.f3 Qb6? 7.Nf5!, cost 24).

---

## 8. Model games

All from the Lichess masters database unless marked. To open one: `https://lichess.org/import/master/ID/black`; moves only:
`https://explorer.lichess.ovh/masters/pgn/ID`.

| Theme | Game | ID | What it shows |
|---|---|---|---|
| ...d5 and ...Nb4 | Bachmayr-Apicella, Munich 1993, 0-1 | 3CYJh5Qj | The player's own line: ...h6, ...Nf4, ...g5, ...e5, then the f-file |
| | Dragun-Bogdanovich, Moscow 2010, 0-1 | DrcPneAb | ...Nb6 and ...g5-f5-f4 against the h4 bishop |
| | Dolezal-Chatalbashev, Benidorm 2008, 0-1 | BLHMHMav | 10.d6 Qxd6 11.Ndb5 Qb8, White's knights wander |
| | Zarubitski-Afanasiev, Orsha 2020, 0-1 | CXQSPuom | ...Qd6-b4 and ...Qxb2 |
| ...d5 simplifying | Short-Christiansen, Monte Carlo 1993, 0-1 | 6FxZtCp5 | Bishops and active rooks, bishop to d5 |
| | **Lhagvasuren-Chatalbashev, Elista 1998, 0-1** | Fn4zFnhM | The 4-3 majority step by step |
| 9.Nxc6 and e5 | **Souhardo-Bogdanovich, Mumbai 2019, 0-1** | 6wlbrt5F | ...f6, ...Nc7-e6, then ...Bxe5 and mate on f4 |
| | Alekseev-Guseinov, Riyadh 2017, 0-1 | 100a2gKq | ...f6, ...Nd6, ...Rb8, ...Bf5 |
| | Mahia-Sorokin, Pehuajo 1993, 0-1 | lydaORTm | ...Nd7, ...e6, ...a5, ...Ba6, ...g5 |
| 8.Qd2, 7.h3 | **Fogarasi-Delchev, Bayern 2011, 0-1 (17)** | 1A6iFqps | ...Nxd4, ...Qxd5, ...Qxg2, ...e5! |
| | Ekstroem-Cvitan, Bern 1988, 0-1 | BUgl9I6s | ...Bxc3+! with the king stuck on e1 |
| | **Mushore-Smerdon, Olympiad 2024, 0-1 (22)** | tR0flThi | ...e5, ...e4, ...e3! |
| | Saltaev-Serper, Tashkent 1987, 0-1 | SD1QMfCO | The f-pawn roller |
| Classical ...d6, Nb3 | **Gattass-El Debs, Floripa 2024, 0-1** (annotated by [Ward][cw]) | see link | ...b5, ...Na5, ...Rc4, queens off, ...Rc3 |
| | Morozevich-Ivanchuk, Dagomys 2008, 0-1 | sOJ580QG | ...b5 without ...a6, ...a5-a4, ...Bb3 |
| | Andriasian-Nakamura, 2018 (online), 0-1 | ikHmwggk | ...h6, ...d5, ...Bxd5, ...e5, ...f5 |
| | Apicella-Svidler, Yerevan 1996, 0-1 | Qvj6hrwi | ...f6!, ...e6, ...g5 to win e5 for a knight |
| | Aronian-Radjabov, Stavanger 2013, 0-1 | ACDfP23G | ...Nd7-b6, ...Bc4 |
| | Timman-Hjartarson, Reykjavik 1988, 0-1 | ndFDKsD6 | ...Na5, ...Bc4, ...dxe5, ...Nd5 |
| | Navara-Erigaisi, 2022 (online), 0-1 | onvDcL2L | ...Ne5-c4, exchange sacrifice ...R8c5! |
| | Vachier-Lagrave-Dzagnidze, Gibraltar 2009, 0-1 | vGnG08nr | ...a5-a4, ...Rxd4! |
| | Svidler-Carlsen, Nice 2010, 0-1 | HSJKsqHS | ...a6, ...b5, ...Bb7 against f4 |
| f4 | Kryakvin-Zvjaginsev, Belgorod 2010, 0-1 | jbOnUcqG | ...e5!, ...Qb6+, ...Nxe4 |
| | Vardanian-Tiviakov, Yerevan 2016, 0-1 | gb7LCMC1 | ...Qb6 and ...Qxb2 |
| | Fedorchuk-Hou Yifan, Ajaccio 2014, 0-1 | otY6FulJ | ...b5, ...Nb6-a4 against g4-g5 |
| ...bxc6, no e5 | **Iljiushenok-Iturrizaga, Moscow 2019, 0-1** | FFUk6bQ8 | Every piece on its best square |
| | Ustinov-Inarkiev, St Petersburg 2001, 0-1 | j8TJSv3A | ...Rxb2! |
| | *Shimanov-Abdusattorov, 2022 (online), 1-0* | cyMITqaD | The warning: ...fxe6, then e5! |
| 8.e5 Ng8 | **Pranav-Erigaisi, Menorca 2024, 0-1** | wFy7XpC6 | King on f7 behind a rolling centre |
| | S.Petrosian-Iturrizaga, Badalona 2011, 0-1 (26) | v2ZCvL4V | 9.f4 Nh6, ...d6, ...Bg4, ...Qa5 |
| | Abasov-Durarbayli, Baku 2023, 0-1 | FNz1o1LL | 10.f4 Nh6 11.e6 f6 |
| | *Carlsen-Nakamura, St Louis 2025, 1-0* | fdEBFvQj | 9...Qc7 going wrong at the top |
| 5.c3 | **Kot-Gajewski, Warsaw 2006, 0-1 (20)** | wjJceIHW | ...d5, ...e5, ...e4! |
| | Dashko-Savchenko, 2005, 0-1 | QMQqrAl4 | ...dxe4, ...Nd5, ...f5 |
| | De Santis-Chatalbashev, Padova 1999, 0-1 | aFgjMI2v | ...e5, ...d5, ...a5-a4-a3 |
| g3 | Atlas-Tiviakov, Kallithea 2002, 0-1 | GHFeI8m3 | ...b5, ...b4, ...a5, ...Nc4 |

**Recent online games in the player's exact positions** (rated Lichess games from our database, both sides about 2450-2850; mostly blitz, so read them for the plan and not for accuracy):

| Theme | Game | What it shows |
|---|---|---|
| 02, 10.d6 | [ORACLEof64 - mr-a7aaaa17a7a, rapid](https://lichess.org/WKgQq2MT/black#18), 0-1 | ...Qxd6, ...Qb8, **...Nc6!**, ...Bd7, ...a6, ...e5: exactly the recommended set-up |
| 04 | [ZAM-YAS-l - Herobrine_Undefeated, rapid](https://lichess.org/jeeqeE7B/black#19), 0-1 | ...Ne4, ...Qb6-c5 and ...Bxe5, then the f-pawns run |
| 05/06 | [SwitzerlandChair - Ciderdrinker](https://lichess.org/IzB3u6Lu/black#14), 0-1 | ...Qc7, ...Nd7, ...a5, ...Ba6, ...Qb6-b4: every plan move in the right order, against 2849 |
| 06 | [Xavijhz29 - incognito-shredder](https://lichess.org/WZqcBZzs/black#14), 0-1 (21) | ...Ng4-e5, ...Rb8, ...Qb6, ...Ba6, and mate on f3 |
| 07 | [stiPugaTiBo - Alexandr_KhleBovich](https://lichess.org/GqQvXrre/black#18), 0-1 | 9.f4 Nh6, ...Rb8xb2, ...O-O, **...d6** |
| 08 | [MKonstantinov - Giri_Anish18](https://lichess.org/t6ooWM7T/black#20), 0-1 | The king walks f7-g8-h8 behind ...d5 and ...e5 |
| 08 | [Bonillada - Gurculeme](https://lichess.org/RIPSyOyt/black#20), 0-1 (14) | 10.f4 Rb8, ...f6, ...Qb4 |
| 09 | [extermo44 - Nlil, rapid](https://lichess.org/WngY0r6g/black#20), 0-1 (24) | ...a6, ...b5, ...Be6, ...Ne5, **...Bc4**: the recommended plan against Re1 and Bf1 |
| 09 | [Babnik - Lionst11](https://lichess.org/5wfvgmow/black#18), 0-1 | 8.Nb3 a5 9.a4 **d5!**, ...Nb4, ...e5, ...Bf5 |
| 13 | [Malyshok2012 - Crew12](https://lichess.org/QJAxja6v/black#14), 0-1 (22) | ...b5-b4, ...a5, ...Ba6, ...Ne5-c4 |

**Ready practice positions** (Black to move, from the games above; **not yet checked** with our tools, see section 10):

| FEN | Answer | From |
|---|---|---|
| `r1bqnrk1/p3p1bp/2p2pp1/3pP3/3B1P2/2N5/PPP1B1PP/R2Q1RK1 b - - 1 12` | ...fxe5, ...Rxf1+, ...Nc7-e6 | Souhardo-Bogdanovich |
| `1rb3k1/p3p1bp/2pq2p1/3pP3/NP1Q4/2P5/P5PP/R4BK1 b - - 0 19` | ...Bxe5! | same |
| `r1b2rk1/pp2ppBp/6p1/8/3Q4/8/PPP1BPqP/R3K2R b KQ - 1 13` | ...e5! | Fogarasi-Delchev |
| `2rr2k1/p3ppbp/b5p1/q7/5P2/2P1BB2/PP4PP/R1Q1K2R b KQ - 2 19` | ...Bxc3+! | Ekstroem-Cvitan |
| `r1bq1rk1/p4pbp/2p3p1/2B5/4p3/Q6P/PPP2PP1/R3KB1R b KQ - 1 14` | ...e3! | Mushore-Smerdon |
| `1rb1r1kb/p2npp1p/2pp2pB/q7/2B1PP2/2N1Q3/PPP3PP/1R2R2K b - - 4 18` | ...Rxb2! | Ustinov-Inarkiev |
| `1qr1b1k1/1p2ppbp/pB1p2p1/P2P4/2rN4/5P2/1PPQ2PP/2RR2K1 b - - 0 20` | ...R8c5! | Navara-Erigaisi |
| `3q1rk1/1p2ppbp/4b1p1/3rn3/p2B4/P1P5/1P1NBPPP/R2QR1K1 b - - 2 17` | ...Rxd4! | Vachier-Lagrave-Dzagnidze |
| `r1bqr1k1/pp3pbp/2nQ1np1/8/4PB2/1NN5/PPP1B1PP/R4RK1 b - - 0 12` | ...Qb6+! | Kryakvin-Zvjaginsev |
| `r1bq1rk1/pp2ppbp/2np1np1/8/3NPP2/2N1BB2/PPP3PP/R2QK2R b KQ - 3 9` | ...Qb6! | Vardanian-Tiviakov |
| `r2q1rk1/pp2ppbp/3pbnp1/n7/4PP2/1NN1B3/PPP1B1PP/R2Q1R1K b - - 2 11` | ...Bc4 | Timman-Hjartarson |
| `r1br2k1/p3qpbp/2p3p1/3np3/Q1B5/N1P2P2/PP3BPP/R3K2R b KQ - 5 14` | ...e4! | Kot-Gajewski |
| `r7/pp4kp/5pp1/4pb2/8/2P5/PP1N1PPP/R5K1 b - - 0 21` | ...Rd8, ...Be6, ...f5, ...Kf6 | Lhagvasuren-Chatalbashev |
| `r1bq1rk1/p2nppbp/2pp2p1/8/2B1P3/2N1B3/PPP2PPP/1R1QR1K1 b - - 7 11` | ...a5 | Iljiushenok-Iturrizaga |
| `r1b4r/p2ppkbp/2p2np1/q7/2BB4/2N5/PPP2PPP/R2QK2R b KQ - 1 12` | ...d5! | Pranav-Erigaisi |

---

## 9. Lesson outline

Thirteen lessons and one in reserve. Order = teaching order. **Write first: 05, 08, 01, 07**, because that's where the points go or where the position is most common. If the chapter should stop at twelve, drop 12.

**Patterns** the lessons share: `break-first` (...d5 before they're ready), `aim-at-d5`, `b5-against-e4`, `d6-or-f6` (which pawn hits the wedge), `stop-e5-first`, `right-plan-wrong-moment`, `go-home-come-back`, `king-behind-centre`,
`bishop-b7-or-e6`, `e5-when-f-pawn-passes`, `take-the-guard` (...Rxc3 for e4), `b-file-and-a-pawn`, `hit-e4-early`.

### 01 The bishop that doesn't watch d5 (plan, level 1)
- **Start:** T 7.Be2 O-O 8.O-O
- **Question:** White has developed and castled. Nothing is attacked. What do you do?
- **Plans:** *Strike* ...d5 at once (main). *Go slow* ...d6, then ...Bd7 or ...a6 and ...b5-b4 against the c3 knight, keeping ...d5 in reserve (good). *Trade first* ...Nxd4 9.Bxd4 d6, ...Be6, ...Qa5 (good, with the Kamsky-Carlsen warning).
- **Tempting mistakes:** ...e5?! 9.Ndb5!; ...e6?! 9.Nxc6 bxc6 10.Bc5, "preparing" a break you already have; ...Ng4?? 9.Bxg4.
- **Second question:** you chose ...d6 and White plays 9.f4 or 9.Qd2: where's the play? (...b5; ...d5 still there after 9.Qd2.)
- **Rule:** Before a quiet move, ask whether your break is already on. Signs: the bishop isn't on c4, e4 has one defender, your d-pawn is still at home.

### 02 Two knights, one pawn (plan, level 1)
- **Start:** 01's position after 8...d5 9.exd5
- **Question:** How do you win the pawn back, and what game do you want?
- **Plans:** ...Nb4 (main: pieces stay, everything aims at d5). ...Nxd5 10.Nxd5, then ...Nxd4 or ...Qxd5 (good, just as sound, simpler).
- **Mistake:** ...Nxd4?! 10.Bxd4, and d5 stays.
- **Second question:** 10.Bf3 Nfxd5 11.Nxd5 Nxd5 12.Bg5: ...h6! (main), ...Nb6, ...Nf6 (good). Mistakes: ...Qd6?? 13.Nb5; ...f6?! shuts your own bishop. **Third:** 12.Bxd5 Qxd5 13.c3, "you have the bishops, now what?" (...b6 and ...Bb7, ...Rd8, or ...e5). Practice: 10.d6 Qxd6!, ...Qb8, ...Nc6!.
- **Rule:** Count attackers before you recapture. If the pawn can't be held, choose the recapture that improves a piece.

### 03 King still on e1 (tactic and plan, level 1)
- **Start:** T 7.Be2 O-O 8.Qd2
- **Question:** White wants Bh6 or long castling. What's the right moment to act?
- **Plans:** ...d5! (main, clearly best). ...d6, then ...d5 or ...Ng4 (good, a tempo slower).
- **Second question:** 9.exd5: ...Nxd5!, and why not ...Nb4 this time? (10.d6!, with long castling behind it.) **Third:** 10.Nxd5: ...Nxd4! or ...Qxd5, both looking at g2. What if 11.Bxd4? (...Qxd5 and ...Qxg2.)
- **Mistakes:** ...Re8?! and other waiting moves: 9.O-O-O and White is the one attacking.
- **Rule:** The same break can need a different recapture. Look at where their king is.

### 04 Bite the wedge (structure, level 2)
- **Start:** T 7.Be2 O-O 8.O-O d5 9.Nxc6 bxc6 10.e5
- **Question:** The knight is hit and White has a pawn on e5. Where does the knight go, and what happens to that pawn?
- **Plans:** ...Nd7, ...e6, ...f6 (main: what people play, and good). ...Ne8, ...f6, ...Nc7-e6 (main too; the prettiest). ...Ne4, queens off or a loose e-pawn that cramps White (good).
- **Mistakes:** ...Nh5?! 11.Bxh5; ...d4? 11.Bxd4; ...Ng4?? 11.Bxg4.
- **Second question:** 11.f4 f6 12.Bd4: ...fxe5 and the knight to e6. Model: Souhardo-Bogdanovich.
- **Rule:** With your pawn on d5, the head of the wedge is all you can reach: ...f6. (With the pawn on d7 it's different: lesson 07.)

### 05 What does Nxc6 threaten? (thinking and tactic, level 1)
- **Start:** B 5.Nc3 Nc6 6.Nxc6 bxc6 7.Bc4
- **Question:** White has given you the centre. What do they want in return?
- **Plans:** ...Qc7 (main: e5 is really stopped). ...d6 (good, but know what 9.e5 does if ...Nf6 follows). ...Qa5 (good, active).
- **Mistake:** ...d5? 8.exd5. The break from lesson 01 fails, because here the bishop looks at d5.
- **The trap:** ...Nf6?! 8.e5!. Not lost, but only one move holds. Show it as a puzzle: "You played it. Save the position." (...Ng4!! 9.Qxg4 d5.) Everything natural fails: ...Ng8? 9.Qf3!, ...Nd5?, ...Nh5?!.
- **Second question:** 7...Qc7 8.Qf3: ...Nf6!, not ...e6?. **Third:** 7...d6 8.O-O: ...Qc7, or ...Nf6 9.e5 dxe5 10.Qxd8+ Kxd8 11.Re1 Ke8! for those who don't mind.
- **Rule:** Before ...Nf6 ask "can e5 come with tempo?" A pawn on d6 answers "yes, but I take". A queen on c7 answers "no".

### 06 Right plan, wrong moment (structure, level 2)
- **Start:** 05's line, 8.O-O Nf6 9.Re1 d6 10.Bf4
- **Question:** The opening is over and you know the plan with ...bxc6: ...Rb8, ...a5, trade the c4 bishop. Which move first?
- **Plans:** ...Nd7 (main), then ...O-O, ...a5, ...Ba6, ...Qb6-b4. ...Nh5, chasing the bishop (good). ...Ng4-e5 (good, and the best results between people).
- **Mistakes:** ...Rb8?? 11.e5! dxe5 12.Bxe5 Qb7 13.Ba6!; ...a5? and ...Bb7? 11.e5!; ...O-O 11.e5! a little worse.
- **Second question:** 10...Nd7 11.Qd2 O-O 12.Bh6: let them trade? What do your pieces do next? (...a5, ...Ba6, ...Rb8, ...Qb6.) **Third:** when to swap on c4, and why ...Ba6 rather than ...Be6 with ...fxe6. Models: SwitzerlandChair-Ciderdrinker, Iljiushenok-Iturrizaga; warning Shimanov-Abdusattorov.
- **Rule:** Look along every line that points at your queen before you play the plan.

### 07 Go home (plan, level 1)
- **Start:** T 7.Nxc6 bxc6 8.e5
- **Question:** Where does the knight go?
- **Plans:** ...Ng8! (main). ...Nd5, a real gambit (playable: a pawn for the b-file and White's king).
- **Mistakes:** ...Nh5? 9.g4; ...Ng4?? 9.Qxg4.
- **Second question:** 9.f4: ...Nh6! (main), ...f6 at once (good). Mistake: ...e6? 10.Ne4!; also ...d6?! 10.Qf3!, a move too early. **Third:** 9...Nh6 10.Bd3 O-O 11.O-O (what people play): ...d6! against the wedge. **Fourth:** 10.Qf3 (what strong players play): ...d5!, because c6 is hit.
- **Rule:** A pawn that crosses the middle becomes a target. Step back, then hit it with the d-pawn. f4 shuts their own bishop, so h6 is free.

### 08 The e6 shot (tactic and plan, level 1)
- **Start:** 07's line, 8...Ng8 9.Bd4
- **Question:** Compare with 9.f4. Is ...Nh6 still right?
- **Plans:** ...Qa5 (main), ...f6 (good, sharp), ...Qc7 (good).
- **Mistakes:** ...e6? 10.Ne4! (the most popular move at 1800); ...Nh6? 10.e6!
- **Second question:** 10.e6: ...Nf6! 11.exf7+ Kxf7 12.Bc4+ ...d5!. "Is your king safe?" Then ...Re8, ...e5, ...Kg8. Mistake: 10...Bxd4?! 11.Qxd4. **Third:** 10.f4: ...Rb8 or ...f6.
- **Rule:** Two bishops facing each other on the long diagonal: check e6 before every developing move. And don't play ...e6 yourself when a knight can reach d6.

### 09 The knight that stepped back (plan, level 1)
- **Start:** B 5.Nc3 Nc6 6.Nb3 d6 7.Be2 Nf6 8.O-O O-O 9.Be3 (T 7.Be2 O-O 8.Nb3 d6 9.O-O is the same position)
- **Question:** White has taken ...d5 off the menu. What does that knight no longer do, and where do you play?
- **Plans:** ...a6, ...b5, ...Bb7 (main). ...Be6, ...Rc8, ...Na5-c4 (good: the book plan, needs care once f4 comes). ...b6 and ...Bb7 (good, modest).
- **Mistakes:** ...d5?; ...Bg4 "to trade something"; ...Bxb3 for nothing.
- **Second question:** 9...a6 10.f4 b5 11.Bf3: ...Bb7!, not ...Rb8?? 12.e5!. **Third**, the other face of the same set-up: 9.Re1 Be6 10.Bf1 Rc8 11.Nd5. What did White want, and what do you do about it? (...Ne5! and ...Bg4 or ...Nc4; ...a6 or ...Re8; ...Bxd5 only if you like the e7 pawn's future.)
- **Practice:** g4-g5 and ...Rxc3!; f4-f5 and the knight on e5; 8.Nb3 a5 9.a4 d5!.
- **Rule:** When a knight leaves the centre, play where it no longer looks. If White's f-pawn has moved, your bishop belongs on b7; if not, on e6.

### 10 f4 leaves a hole behind it (plan and tactic, level 2)
- **Start:** T 7.Be2 O-O 8.f4
- **Question:** Is ...d5 the answer again? What does f4 threaten?
- **Plans:** ...d6 (main). ...Nxd4 9.Bxd4 d6 with ...Bd7-c6 (good). ...e5 at once (good, sharp).
- **Mistakes:** ...d5?! 9.e5!; any move that ignores 9.e5, such as ...Re8? or ...b6?.
- **Second question:** 9.O-O: ...Qb6! (or ...Bd7, ...a6 and ...b5). **Third:** 10.Qd3: ...Ng4!, not ...Nxe4??. Practice: 10.e5 dxe5!; 9.Nb3 e5!.
- **Rule:** f4 supports e5 and undresses e3, b2 and g1. So no ...d5; look at the g1-a7 diagonal, and at ...e5.

### 11 No knight on c3 yet (thinking, level 1)
- **Start:** B 5.Be3
- **Question:** You always play ...Nc6 here. What does White's move order allow today?
- **Plans:** ...Nf6! (main). ...Nc6 (good: leads to the Maroczy after 6.c4, if White knows it).
- **Mistakes:** ...e6? 6.Nb5!; ...Qb6?! 6.Nb5; ...d6 lets White have everything.
- **Second question:** 6.f3: ...e5 and ...d5 (main, the repertoire: two only-moves to know), ...Nc6 with ...Qb6! after 7.c4 (good), ...O-O and ...e6, ...d5 (good, nothing to memorise). **Third:** 6...e5 7.Nb5 d5! 8.exd5: ...O-O!, not ...Nxd5??; then 9.c4 e4!. Practice: 6...e5 7.Nb3 d5!; 6...Nc6 7.c4 Qb6! and what 8.Nf5 or 8.Nb5 really do.
- **Rule:** Attack e4 before the knight defends it; then they can't have c4 as well.

### 12 The pawn on the knight's square (plan, level 2)
- **Start:** B 5.c3 Nc6 6.Be3 Nf6 7.f3 (or 7.Nd2 and 7.Bd3, a third each; the answer is the same)
- **Question:** White holds e4 again. What's wrong with their set-up?
- **Plans:** ...d5 at once (main). ...O-O and ...d5 (main too). ...d6 (good on paper, too modest).
- **Mistakes:** ...Qb6? 8.Nf5!: the trick from lesson 11 fails because the c3 pawn locks your queen in; ...Ng4?? against 7.Nd2 or 7.Bd3.
- **Second question:** after ...d5 and Nxc6 bxc6: ...e5, ...Qc7 or ...Qe7, ...Rd8, and ...e4 when the king is still on e1. Model: Kot-Gajewski.
- **Rule:** A protected e4 can still be a weak e4 if the protectors do nothing else.

### 13 The bishop's own knight is in the way (plan, level 2)
- **Start:** B 5.Nc3 Nc6 6.Nde2 Nf6 7.g3
- **Question:** White wants Bg2, O-O and Nd5 in peace. What did the retreat to e2 give up?
- **Plans:** ...b5! (main: the e2 knight blocks the bishop's view of b5). ...O-O, ...d6, ...Rb8 and ...b5 (good, a move slower). ...h5 (good, sharp).
- **Mistake:** ...d5?! 8.exd5 Nb4 9.Bg2: here the pawn is held.
- **Second question:** 8.Bg2: ...b4! (main) or ...Rb8 (good). **Third:** 8...b4 9.Nd5: ...a5! (main), ...O-O or ...e6 (good); then ...Ba6 and a knight on its way to c4.
- **Rule:** When a piece retreats, look at what it blocks and what it no longer guards.

### Reserve
- **14 Level, not dead** (endgame, level 2): after 9...Nxd5 10.Nxd5 Nxd4 11.Bxd4 Qxd5 12.Bxg7 Qxd1 13.Rfxd1 Kxg7 14.Bf3. Plans: ...Bf5 and the centre majority; ...Be6 and rook trades; ...a5 and hold the queenside. Overlaps with `endgames-from-your-openings`; agree who takes it.

### Overlaps to respect
- `dragon-attack` has 7.f3, 7.Bc4 and all of 7.Qd2 (including 8.O-O-O Ng4), and its lesson 06 also teaches ...f6 against e5. My 04 uses the Be2 version, where White is castled and there's no race.
- Nobody else claims 5.Be3 Nf6 6.f3. I take it in 11 unless told otherwise.
- `maroczy` gets everything after 5.Be3 Nc6 6.c4.
- General versions belong to `pawn-breaks`, `trades`, `read-the-structure` and `sacrifices-for-position`; mine stay in these positions.

---

## 10. What the tools changed, and what's left

I put about 50 positions through `ask try`, 110 plan questions through `ask similar`, 95 positions through `ask games` and 9 through `ask human`.

**What changed in the plan of the chapter**

1. **Priorities.** Black does fine against Be2, Nb3, f4 and short castling. The points go when White takes on c6. So 05, 08 and 07 move to the front with 01.
2. **...b5 is the plan in the slow positions**, not just one of several. ...Na5-c4 stays as the second plan (3.2).
3. **...d6 is the way to hit the e5 wedge** while the d-pawn is at home, or ...d5 first if White's queen on f3 hits c6. ...f6 only works once the pawn is on d5 (3.6). My first version taught ...f6 everywhere.
4. **The bishop's square depends on White's f-pawn:** b7 against f4, e6 against Re1 and Bf1 (3.3).
5. **The costliest mistake in the 8.e5 lines is ...e6?**, not ...Nh6. It's also the most popular move at 1800.
6. **7...d6 doesn't stop e5** in the 7.Bc4 line; ...Qc7 does (3.5). The first version said all three answers do.
7. **...Rb8 and ...a5, the textbook moves with ...bxc6, lose at once after 10.Bf4** (3.5). That became lesson 06.
8. **10.Qf3 d5!** after 9.f4 Nh6: a good answer nobody seems to play (3.6).
9. **6.Nde2 and g3** moved from reserve to the main list, because strong opponents choose it as often as 6.Nxc6.
10. **5.Be3 Nf6 6.f3:** I had meant to suggest dropping 6...e5. The checks don't support that: all three answers are equal, and once ...d5 and ...O-O are played people score well with it.

**Verdicts to soften in the lessons.** These cost less than the literature suggests, so don't call them mistakes: 9...O-O (T 4) in the 7.Bc4 line; 10...Nh6 (T 4) after 9.Bd4 Qa5 10.f4; 9...Nb4 against 8.Qd2 (T 7); 8.f4 d5 (T 7).
The opposite case is 7...Nf6 against 7.Bc4: only T 3, because 8.e5 Ng4!! saves it. In practice it's a disaster. Label it risky and explain why, or the checker and the text will disagree.

**Questions for the coordinator**

- **6.Nb3:** the repertoire commits early with 6...d6 7.Be2 Be6 8.O-O Rc8. I'd rather play ...Nf6 and ...O-O first and choose the bishop's square after White's ninth move: b7 against f4, e6 against Re1. Is that change all right?
- **Reserve lesson 14** or `endgames-from-your-openings`: who takes the four-against-three ending?

**Still to check in stage 2**

- The 15 practice positions in section 8, with `ask try`.
- The follow-ups in 09 (third question), 13 and 08 (after 10...Rb8) rest on Lichess's stored analysis, because the engine queue was busy. Run them through `ask try` when writing.
- 07: a clean example line for the ...Nd5 gambit. 12: the ...e5 and ...Rd8 set-up after Nxc6.
- Puzzles that fit, found with `ask puzzles`: [SPWhS](https://lichess.org/training/SPWhS) (the 9.f4 Nh6 structure), [C8mdX](https://lichess.org/training/C8mdX), [0eIpz](https://lichess.org/training/0eIpz) and [2KqRx](https://lichess.org/training/2KqRx) (...b5),
  [IrjUT](https://lichess.org/training/IrjUT) and [TV1BR](https://lichess.org/training/TV1BR) (...Rxc3).

---

## 11. Sources

Read in full or in the relevant part:

- [AlexPapou, *Accelerated Dragon*, Lichess study][ap] (7.Be2, 6.Nb3, 6.Nde2, 8.e5 Ng8)
- [SpiritedAmateur, Lichess study][gr]: a digest of Andrew Greet's book on the Accelerated Dragon, so second-hand
- [Vladimir Belous, Lichess study][be]
- [BKNYchess, Classical Dragon study][bk]; [jeffreyashton][ja]; [JirafaRey][ji]; [Dohyun0306 (Korean)][do]
- [Daan_vr, notes on Naroditsky's speedrun games][na]
- [Chris Ward's annotated game Gattass-El Debs, ChessBase Monthly Dragon, 2024][cw]; also his [Durarbayli-Woodward 2026][cw2] (Be2 with long castling, ...e5! and ...Rxc3)
- ChessPub: [Classical with Be2][cpb], [beating lower-rated players][cpl], [unusual 6.Nxc6][cpx], [move-order question, 8...Ng8][cpo], [Classical Dragon question][cpp], [Bg5 lines](https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1118101610), [newbie questions][cpn], [8...Ng8 or 8...Nd5][cpg]
- Chess Stack Exchange: [plans when White castles short][se], [what "accelerated" means](https://chess.stackexchange.com/questions/26359/uncovering-the-accelerated-dragon-opening), [problem lines](https://chess.stackexchange.com/questions/8270/problematic-lines-for-black-in-accelerated-dragon), [ideas behind each Sicilian](https://chess.stackexchange.com/questions/11129/ideas-behind-each-sicilian)
- chess.com: [pawn structure after Nxc6 bxc6][cc], [ideas in the Dragon][ci], [Hypnoticdemon's guide](https://www.chess.com/blog/Hypnoticdemon/accelerated-dragon), [Biarien's guide][bi]
- [Exeter Chess Club, Introduction to the Sicilian][ex] and [its longer guide (PDF)][ex2]
- [Gawain Jones, *The Dragon 2*, publisher's sample][gj]
- [Simplify Chess, Dragon structure][sc]; [US Chess Sales blog](https://www.uscfsales.com/blogs/chess-openings/you-can-win-with-the-sicilian-dragon); [Chess Tensai][ct]; [Theoria](https://theoria.gg/openings/sicilian-defense-accelerated-dragon/); [Expert Chess Strategies](https://www.expert-chess-strategies.com/accelerated-dragon-variation); [Wikipedia, Accelerated Dragon][wa]
- Data: Lichess masters database and stored cloud analysis (public); our own games database and engine tools (`coach/ask`)

**Couldn't read:** Reddit (closed to our tools), Lichess forum, Modern Chess, ChessPublishing, Chess World and a few others refused automated reading; I left them alone. Books by Greet, Davies, Lalic and Panjwani are only known here through samples, reviews and digests.

[ap]: https://lichess.org/study/TS13HJQL/C0l80Qsj
[gr]: https://lichess.org/study/FZYbUrO0
[be]: https://lichess.org/study/knD3QKIq
[bk]: https://lichess.org/study/7b3Om9fy
[ja]: https://lichess.org/study/61v8HYmm
[ji]: https://lichess.org/study/zTzOgPVb
[do]: https://lichess.org/study/ZkQuAw1X
[na]: https://lichess.org/study/krKC6NO4/OryJDdRM
[cw]: https://en.chessbase.com/post/the-monthly-dragon-a-positional-dragon
[cw2]: https://en.chessbase.com/post/woodward-s-unusual-classical-dragon-the-monthly-dragon
[cpb]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1253105498/0
[cpl]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1417178743
[cpx]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1267364997
[cpo]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1113842507/0
[cpp]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1182475649
[cpn]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1355919813/all
[cpg]: http://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1397587143/14
[se]: https://chess.stackexchange.com/questions/23273/plans-for-black-when-white-castles-short-in-the-sicilian-dragon
[cc]: https://www.chess.com/forum/view/chess-openings/sicilian-pawn-structure-nxc6-bxc6
[ci]: https://www.chess.com/forum/view/general/ideas-in-the-sicilian-dragon
[bi]: https://www.chess.com/blog/Biarien/the-accelerated-dragon-part-1
[ex]: https://www.exeterchessclub.org.uk/content/introduction-sicilian-defence
[ex2]: https://exeterchessclub.org.uk/chessx/pdf/jungle.pdf
[gj]: https://www.newinchess.com/media/wysiwyg/product_pdf/7539.pdf
[sc]: https://simplifychess.com/pawn-structures/pawn-structure-101-sicilian-dragon/index.html
[ct]: https://chesstensai.com/lessons/openings/sicilian-defense/accelerated-dragon
[wa]: https://en.wikipedia.org/wiki/Sicilian_Defence,_Accelerated_Dragon

## 12. The next lessons, worked out but not written

Numbers are points given up (`ask try`, partly quick looks: check again), then how many play it at 1800/2000/2200/2500. K = B 5.Nc3 Nc6 6.Nb3 d6 7.Be2 Nf6 8.O-O O-O.

**White waits (K 9.Re1; quiet, level 2).** Rule: first move what the pawn on d5 would hit, then think about taking.
- Q3 at `Be6 Bf1 Rc8 Nd5 Ne5 c3 Nc4 Nxf6+ Bxf6 Nd4 Bd7 b3 Ne5 Bh6 Re8 Rc1` (17...?), three questions for a quiet position: ...Ng4 0 (35/27/20/12; Bd2 Qb6 h3 Nxf2 Kxf2 e5 Be3 exd4 cxd4, level),
  ...Qa5 2 (30/40/52/66, best practical results; hits a2 and c3; Bd2 Nc6 Nf3), ...a6 2 (11/13/12/9; Bd2 b5 Nc2 Qb6 Nb4 Ng4 Re2: the b-pawn against c3), ...Qb6 3, ...Nc6 4;
  mistakes ...Bg4 8 (Qd2 Bd7 h3 Qa5 loses time), ...b5 13 (rare; Bxb5 wins a pawn). White would like h3, no threat.
- Practice: Murzin - Ter-Sahakyan, Airthings Masters Play-In 2023, `2rq1rk1/pp2ppbp/3pb1p1/4n3/4P3/P1N1B1Q1/1PP1BPPP/R2R2K1 b - - 1 16` ...Nc4 0, all else 7 or more (he played ...Bc4),
  https://lichess.org/broadcast/airthings-masters--play-in/play-in-round-1/gy4pivl9/KUOIVKGk#31. Usual rule wrong (take at once, because the c6 knight leaves with a capture):
  puzzle Zpq2Q `r2q1rk1/1p1bppb1/p1np1npp/3N4/3NP3/3BB2P/PPP2PP1/R2Q1RK1 b - - 0 12` ...Nxd5 exd5 Nxd4 (untested here). Reversed, untested: Caruana - Nepomniachtchi,
  Chessable Masters 2020, `r1bqrbk1/ppp2pp1/1nn4p/4p3/8/P1NP1NP1/1P1BPPBP/2RQ1RK1 w - - 2 14` 14.Ne4, https://lichess.org/broadcast/chessable-masters-day-2-group-b/-/1w19kpGg/yoW12d9S#26.

**5.c3 (B 5.c3 Nc6 6.Be3 Nf6 7.f3; plan, level 2; hit-e4-early, break-first).**
- Q1: ...d5 0 (13/16/19/19), ...O-O 0 (70-79; Be2 d5 Nd2 Qc7 O-O e5), ...d6 4; mistakes ...Qb6 26 (5/3/2/1; Nf5 Qxb2 Nxg7+ Kf8 Bh6 Qxa1 Qc2: the c3 pawn locks the queen in), ...e5 9, ...a6 8.
  White's replies to 7...O-O: Be2 25%, Bc4 24% (does ...d5 still work? Serenky - Nitay2010, https://lichess.org/Bmd4Eb3i, says yes; untested), Nd2 14%, Qd2 12%.
- Q2 at `O-O Be2 d5 exd5 Nxd5 Bf2`: ...Bxd4 0, ...Nxd4 0 (23/22/25/34; Bxd4 e5 Bc5 Re8 Bf2 Nf4), ...Nf4 2 (30/30/33/43); mistakes ...e5 6 (28/35/34/16), ...Qb6 9. White wants to castle.
- Q3 at `O-O Be2 d5 Nxc6 bxc6 e5 Nd7 f4`: ...f6 0 (26/24/31/49; exf6 Nxf6 Nd2 Bh6 O-O e5), ...Rb8 1, ...g5 1; mistakes ...e6 6 (32/41/43/33), ...Nb6 8. Practice: Kot - Gajewski 2006, 14...e4.

**6.Nde2 Nf6 7.g3 (B 5.Nc3 Nc6 first; plan, level 2; b5-against-e4, knight-on-d5).**
- Q1: ...b5 0 (0/1/5/22; the e2 knight blocks its own bishop; a3 Rb8 Bg2 d6 Nd5 a5), ...Rb8 1, ...h5 1, ...O-O 2 (67/71/71/54), ...d6 2; mistake ...d5 8 (exd5 Nb4 Bg2 Bf5 Nd4 Bg4 Qd2). 8.Nxb5 Qa5+ or ...Nxe4 is good for Black.
- Q2 at `b5 Bg2 b4 Nd5`: ...a5 0 (11/11/9/8; Bf4 O-O O-O Ba6 Re1 Ng4 h3 Nge5), ...e6 2 (Nxf6+ Bxf6 a3 bxa3 Rxa3 a5), ...O-O 4 (28/39/47/53), ...Rb8 3, ...Ba6 4, ...Bb7 4; mistake ...Nxd5 8 (24/14/8/4; exd5 Ne5 a3 Nc4 d6).
- Practice: Short - Laohawirapap, Bangkok 2025, `r1bq1rk1/4ppbp/p2p1np1/1pn5/4PP2/2NB1N2/PPPB2PP/R3QR1K b - - 1 12` ...b4 0, https://lichess.org/broadcast/22nd-bangkok-chess-club-open-2025/round-5/N0sAZIUE/N0o3YOUE#23.

## 13. Draft of "White waits" (Python that writes the lesson; lines of both questions checked, third question and practice missing)

```python
L={
"id":"dragon-quiet-10-white-waits",
"title":"6.Nb3, and White sits still",
"kind":"plan","level":2,"side":"black",
"patterns":["bishop-b7-or-e6","knight-on-d5","b5-against-e4"],
"goal":"Find a plan when White makes calm, useful moves and nothing at all is happening, and decide what to do when a knight lands on d5.",
"start":{"moves":K+" 9.Re1"},
"steps":[]}
S=L["steps"]
S.append({"type":"read","title":"Useful moves instead of an attack",
"text":"White's rook has gone to e1, and the bishop will soon step back to f1. White is telling you: I'm not attacking, show me your plan.\n\nIt looks like waiting, but the moves do something. The rook guards the e-pawn from behind, so chasing the knight from c3 doesn't win anything by itself any more. And the rook looks through its own pawn at yours on e7. Remember that when a white knight comes to d5. If you take it, the e-pawn takes back, and all at once the rook can see your e-pawn.\n\nBoth kings have castled on the same side and no pawns are running at them. Nobody gets mated in the next ten moves. The one with the better plan wins this, and that's good news if you know what to look for.",
"arrows":["e1e7 red","c3d5 red"],"squares":["e7"]})

# ---------------- Q1
S.append({"type":"ask",
"prompt":"White's rook has gone to e1, the f-pawn stays at home, and nothing is attacked. What are you aiming for in the next ten moves, and how do you start?",
"hints":[
 "White's f-pawn decides where your last bishop is comfortable. Where is that pawn now, and what could it chase?",
 "White's b-pawn is stuck behind its own knight. Which square can no white pawn guard while that's so, and which of your pieces would like to stand there?"],
"opponent":{
 "text":"There's no threat. White would like to bring the bishop to f1 and then jump to d5 with the knight, where it looks at e7 and f6. White would also be glad to play a4, so that your b-pawn stays where it is. And if you start something in the centre too early, the queen on d1 and the rook on e1 are already looking at it.",
 "arrows":["e2f1 red","c3d5 red","a2a4 red"]},
"plans":[
 {"name":"Bishop to e6, and an eye on c4","tag":"main","style":"positional",
  "line":[
   m("Be6","White's f-pawn is at home and White's knight has left d4, so nothing can bother the bishop. It covers d5 and looks at c4.",["e6d5 blue","e6c4 blue"]),
   m("h3","White keeps your knight and your bishop out of g4."),
   m("Rc8","The rook takes the open file."),
   "Be3",
   m("a6","The b-pawn gets ready."),
   m("f4","White changes plan, and the f-pawn goes after all."),
   m("b5","You don't mind. If the pawn goes on to f5, your bishop steps to c4, and the b-pawn holds it there.",["e6c4","b5c4 blue"],["c4"]),
   "Bf3",
   m("Nd7","The bishop on g7 can see again, and White's e-pawn can't go to e5. All your pieces have a job.",["g7c3 blue","d7e5 blue"],["e5"])],
  "idea":"What can you attack? The square c4. White's b-pawn is stuck behind the knight on b3, so no pawn can guard it. Which piece does the least? The bishop on c8. What does White want? A knight on d5. A bishop on e6 answers all three questions: it looks at c4, it's finally out, and it covers d5.",
  "arrows":["c8e6","a8c8","c6e5 blue","e5c4 blue"],"squares":["c4","d5"],
  "goal":"Bishop on e6, rook on c8, and a knight on its way to c4. There it hits b2, and if White trades it, your rook stands on c4 instead.",
  "choose_when":"White's f-pawn is at home and White's knight stands on b3. Against f4 this same bishop is happier on b7.",
  "fails_when":"White's knight comes back to d4 and hits the bishop. Don't leave it there to be traded. Step back to d7 and go on.",
  "query":"piece:B@e6"},
 {"name":"The b-pawn first, the bishop later","tag":"good","style":"active",
  "line":[
   m("a6","The b-pawn wants to go two squares."),
   "Bf1",
   m("b5","You take space, and ...b4 is in the air."),
   m("a4","White asks at once: past, or be taken?"),
   m("b4","Past, and White's knight has to move.",["b4c3"]),
   m("Nd5","It goes to the middle."),
   m("e6","And here's the point of leaving the bishop at home. With e6 empty, a pawn can go there and send the knight away.",["e6d5"]),
   "Nxf6+",
   m("Bxf6","One pair of knights has gone, no white piece can settle on d5, and your bishop looks down the long diagonal.",["f6b2 blue"],["d5"])],
  "idea":"You begin with the pawn move you'll need anyway, and keep the bishop on c8 until you know where it belongs. That has a hidden use. As long as the bishop isn't on e6, your e-pawn can go there, and a white knight on d5 has to leave again.",
  "arrows":["a7a6","b7b5","b5b4","e7e6 blue"],"squares":["d5"],
  "goal":"Your b-pawn has chased the knight from c3, and your e-pawn has chased it from d5.",
  "choose_when":"you'd rather see what White does before you decide about the bishop.",
  "fails_when":"White answers ...a6 with a4. Then the b-pawn stays at home, and you play the other plan. With White's a-pawn on a4, your knight has a fine square on b4 as well.",
  "query":"push:b5"}],
"mistakes":[
 {"move":"d5",
  "checked":"Few people play it here, but it belongs to the lesson: the same break works two moves later, and the player should see what makes the difference.",
  "tempting":"White has spent a move on a rook, and this is the break you're always looking for.",
  "why":"White's knight has left d4, so the queen looks at d5, and you have one guard too few. The pawn goes, and you don't get it back. Now compare: put your bishop on e6 first, let White's bishop go to f1, and the same push is fine, because the bishop is the guard that was missing. The break isn't wrong. It's waiting for a helper.",
  "line":[
   m("d5","One guard short."),
   m("exd5","White's queen stands behind the pawn."),
   m("Nb4","You go after d5 and c2."),
   m("Bf3","White guards the pawn once more."),
   m("Bf5","Now c2 is attacked twice."),
   m("Re2","And the rook guards that. White has an extra pawn, and your attack is over.",["e2c2 red"])],
  "arrows":["d1d5 red","c3d5 red"]}],
"also_fine":[
 {"move":"Bd7","why":"It gets the bishop out and clears c8 for a rook. From d7 it sees neither d5 nor c4, so it does a bit less than on e6."},
 {"move":"b6","why":"The bishop goes to b7. That's sound as well, but White's rook already guards e4, so on b7 it looks at a wall."},
 {"move":"a5","why":"The a-pawn wants to go on and chase the knight from b3. White stops it with a4, and then b4 is yours for good, while b5 is White's."}],
"ideas":[
 {"text":"Bishop to e6: White's f-pawn isn't there to chase it","match":["e6","be6","bishop","develop"]},
 {"text":"A knight on c4, where no white pawn can hit it","match":["c4","nc4","ne5","na5","outpost"]},
 {"text":"Rook to the open c-file","match":["c8","rc8","c-file","c file","open file","rook"]},
 {"text":"Push the b-pawn at the knight on c3","match":["b5","a6","b4","b-pawn","b pawn","queenside","chase"]},
 {"text":"Keep an eye on d5, where White's knight wants to go","match":["d5","nd5","knight jump","outpost for white"]}]})

# ---------------- Q2
S.append({"type":"ask","at":"Be6 Bf1 Rc8 Nd5",
"prompt":"White's knight has jumped to d5. It attacks your knight on f6 and looks at e7. Do you take it, and with what? If you don't, what do you do instead?",
"hints":[
 "Imagine you take. A white pawn lands on d5. Which of your pieces does it hit?",
 "What would you have to move first, so that taking on d5 costs you nothing? And where would that piece like to go anyway?"],
"opponent":{
 "text":"White hopes you'll take at once. Then the e-pawn takes back, hits the knight on c6 or the bishop on e6, and opens the rook's view of e7. If you don't, White plays c3, so that your knight can't use b4 or d4, and is happy with the knight in the middle. It isn't a threat. Everything White's knight looks at has a guard.",
 "arrows":["e4d5 red","e1e7 red"],"squares":["c6","e7"]},
"plans":[
 {"name":"Walk past it: the knight goes to e5 and c4","tag":"main","style":"active",
  "line":[
   m("Ne5","Two things in one move. The knight sets off for c4, and it leaves the square a white pawn on d5 would hit.",["e5c4"],["c4"]),
   m("c3","White covers b4 and d4."),
   m("Nc4","The knight arrives and hits b2.",["c4b2"]),
   m("Nxf6+","White trades a pair, because the knight on d5 has nothing more to do."),
   "Bxf6",
   m("Nd4","The other knight comes back to the middle and hits your bishop."),
   m("Bd7","The bishop steps back. It doesn't have to be on e6 for ever."),
   m("b3","With the knight gone from b3, White's b-pawn can move again and send yours away."),
   m("Ne5","Back to the middle. White's b-pawn has moved, though, and that has changed something. Look at which white pawns have a pawn next to them now.",[],["c3","a2"])],
  "idea":"You don't have to answer a knight on d5. It attacks things that are guarded. What makes taking it bad is the white pawn that comes to d5 and hits your knight on c6. So that knight moves first, to where it wanted to go anyway. From now on you can take on d5 whenever it suits you.",
  "arrows":["c6e5","e5c4","c8c4 blue"],"squares":["c4"],
  "goal":"A knight on c4 or e5, a rook behind it on the c-file, and a white knight on d5 that attacks nothing.",
  "choose_when":"your knight on c6 has a good square to go to. Here it has the best one on the board.",
  "fails_when":"White's f-pawn already stands on f4. Then e5 isn't available, and the knight has to go to c4 by way of a5.",
  "query":"piece:N@c4"},
 {"name":"Guard e7 and wait","tag":"good","style":"solid",
  "line":[
   m("Re8","The rook guards e7 in advance. If the e-file opens now, White's rook looks at something that's well covered."),
   "a4",
   m("Ne5","The knight leaves c6 before anything can hit it."),
   "h3",
   m("Bd7","The bishop also gets out of the way of a pawn on d5."),
   "c3",
   m("a6","Nothing of yours is hanging and nothing can be hit. Now taking on d5 is a real offer: White's pawn would land there and attack thin air.",["f6d5 blue"],["d5"])],
  "idea":"White's knight on d5 lives from two things: the pawn that takes back, and the rook that sees e7. You take away both before you touch the knight. It's slow, and White has nothing quick either.",
  "arrows":["f8e8","e8e7 blue","c6e5"],"squares":["e7"],
  "goal":"e7 is guarded, c6 and e6 are empty, and you choose the moment to trade on d5.",
  "choose_when":"you like to have everything covered before you start something.",
  "fails_when":"you wait for too long. White's a-pawn goes to a5 and the b-pawn follows. Then you have a safe position without a plan.",
  "also":["a6","h6"]},
 {"name":"Take it with the bishop","tag":"good","style":"simplifying",
  "line":[
   m("Bxd5","The bishop, not the knight: it's the piece White's pawn would hit on e6."),
   m("exd5","White's pawn hits the knight on c6, and the rook looks at e7."),
   m("Nb4","Forward! The knight attacks d5 together with its friend on f6.",["b4d5","f6d5"],["d5"]),
   m("c4","White guards the pawn."),
   m("b5","So you hit the guard.",["b5c4"],["c4"]),
   m("a3","White sends your knight away."),
   m("bxc4","You take first, and your pawn attacks the knight on b3.",["c4b3"]),
   "axb4","cxb3","Qxb3",
   m("Qc7","Each side has lost the same. White has two bishops and more space, you have open lines and no weak pawn except the one on e7.")],
  "idea":"It's what most people play, and it isn't bad. You get rid of White's best knight. But you pay: White keeps both bishops, the pawn on d5 takes c6 and e6 away from you, and the rook looks at e7 for the rest of the game. If you take, you have to be quick afterwards, and hit d5 and c4 before White has settled.",
  "arrows":["e6d5","c6b4","b7b5"],"squares":["d5"],
  "goal":"White's pawns on d5 and c4 are under fire before White's bishops come to life.",
  "choose_when":"you want fewer pieces on the board and open lines, and you're ready to play ...b5 at once.",
  "fails_when":"you take and then play slowly. White's pawn on d5 is a wall then, the bishops stand behind it, and your e-pawn needs a guard for ever."}],
"mistakes":[
 {"move":"Bg4",
  "tempting":"The bishop gets out of the pawn's way and hits the queen.",
  "why":"Look at what holds the bishop on g4: only the knight on f6. And that's exactly the piece White's knight attacks. White takes it with check, and then the queen takes your bishop. When a knight on d5 looks at f6, count what your f6 knight is guarding before you rely on it.",
  "line":[
   m("Bg4","It hits the queen, and it hangs on one guard."),
   m("Nxf6+","White takes the guard, with check.",["d5f6 red","d1g4 red"]),
   "exf6",
   m("Qxg4","And then the bishop.")],
  "arrows":["d5f6 red","d1g4 red"]},
 {"move":"Nb4",
  "tempting":"The knight gets away from the pawn's square and hits c2 and d5. After ...Bxd5, exd5 it's a fine move.",
  "why":"The order matters. White's knight is still on d5, and from there it covers b4. White just takes yours.",
  "line":[
   m("Nb4","It works only when a pawn stands on d5, not a knight."),
   m("Nxb4","A knight for nothing.")],
  "arrows":["d5b4 red"]}],
"also_fine":[
 {"move":"Nxd5","why":"White's pawn takes back and hits both c6 and e6. That looks like the end of a piece, and only a trick saves you: ...Bxd5, Qxd5, and then ...Nb4 hits the queen and c2 together. If you haven't seen that, don't take with the knight."},
 {"move":"Nd7","why":"The knight steps away and the g7 bishop can see. White's knight stays where it is, and you have less room than with ...Ne5."}],
"ideas":[
 {"text":"If I take, the pawn takes back and hits my knight on c6 or my bishop on e6","match":["take back","takes back","recapture","pawn hits","tempo","fork","exd5","hits my","attacks my"]},
 {"text":"So the c6 knight moves first, to e5 and on to c4","match":["e5","ne5","c4","nc4","move the knight"]},
 {"text":"Watch e7: the rook on e1 sees it when the e-file opens","match":["e7","re8","e-file","e file","rook"]},
 {"text":"The knight on d5 doesn't threaten anything, so I can leave it","match":["leave","ignore","no threat","nothing","guarded","protected"]}]})
```
