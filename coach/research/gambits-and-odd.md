# Research: gambits-and-odd

Scope: the **Smith-Morra** (2.d4 and 3.c3, also through 2.Nf3 g6 3.d4 cxd4 4.c3), the **Wing Gambit** (2.b4, and
delayed with 2.a3), **1.b3 e5**, **1.f4**, **2.b3**, **1.e3**, **1.Nc3**, and the **Blackmar-Diemer** (1.d4 d5 2.e4),
which no other chapter names. 1.b4 is in the brief but not in the player's positions (section 10).

How to read this file: ideas are in my own words, with the source in brackets like [S1]; the list is in section 16, and section 15 holds the practice positions.
Numbers in section 1 come from `coach/data/reach.json`: `reach` is per game as Black, evals are centipawns **from White's side**
(minus is good for us), `loss` is winning chances lost there on average. Later sections use the engine and people tools: "points" are winning chances given up,
and "people score" means the predicted score between players of 1800-2500. All of it is for choosing and checking, not for lesson
text. What I have and haven't checked is in section 13. Where a person and the numbers differ, trust the numbers.

**Progress (23 December): the chapter is finished at its cap of 8 lessons.** All eight and chapter.json are in `lessons/gambits-and-odd/`, and `ask check gambits-and-odd` gives 0 errors and 0 warnings.
Not written, if there's room later: the move-15 lesson after 12.Qe2, 8.e5 with ...Nh6, 1.f4, 2.b3, taking the second pawn on b2, and the endings (outline items 3b, 4b, 6, 7, 10a, 10b, 12).
Where the lessons leave the trainer: 3...Nf6 stands beside 3...dxc3 in lesson 1, ...Kg8 beside the memorised ...Ke8 in lesson 3, and 1.b3, the Wing Gambit, the Blackmar-Diemer, 7.e5, 7.Qb3 and 8.Ng5 aren't in its library at all. For 1.b3, ...Bd6 and ...e4 get equal billing.

**What the player has memorised here** (from `library/hyperdragon.json`; `ask reach` marks these moves "(trainer)"). Three lines, all through 2.Nf3 g6 3.d4 cxd4 4.c3 dxc3, his moves in bold:
- 5.Nxc3 **Bg7** 6.Bc4 **Nc6** 7.O-O **d6** 8.Qe2 **Nf6** 9.Rd1 **Bg4** 10.h3 **Bxf3** 11.Qxf3 **O-O** 12.Qe2 **a6** 13.Bg5 **Rc8** 14.Rac1 **Qa5** 15.Nd5 **Nxd5** 16.exd5 **Ne5** 17.Bxe7 **Rfe8** 18.Bxd6 **Nxc4** 19.Rxc4 **Qb5** 20.Rxc8 **Qxe2** 21.Rxe8+ **Qxe8**, with a queen for a rook.
- 5.Bc4 **Bg7** 6.Nxc3 **Nc6** 7.O-O **d6** 8.Qb3 **Na5** 9.Bxf7+ **Kf8** 10.Qd5 **Nf6** 11.Qd3 **Kxf7** 12.Ng5+ **Ke8** 13.f4 **Nc6** 14.Be3 **Ng4** 15.Qc4 **Nxe3**.
- 5.Qd4 **cxb2** 6.Bxb2 **Nf6** 7.e5 **Nc6** 8.Qh4 **Qb6** 9.Bc3 **Nd5** 10.Bc4 **Nxc3** 11.Nxc3 **Qb2**.

After White's 5th move there's only one white move at each point, so every other one is new to him, and a move he knows isn't a plan he understands: the lessons can say "you know this move, here's what it's for". Nothing is memorised for 2.d4 with 3.c3 until it transposes, 4.Bc4, 7.Qb3, 7.e5, 8.e5,
the Wing Gambit, 2.a3 with b4, 1.b3, 1.f4, 2.b3 or the Blackmar-Diemer. Where this file says "the repertoire" about those, it means the engine's first choice in `reach.json`, so a lesson mustn't tell him he knows the move.

---

## 1. Where the points are lost

`teach` = reach x loss. The whole chapter adds up to about 83; the Smith-Morra is about 47 of it. These are the numbers regenerated on 22 December, with all move orders added up.

| Position (you to move) | reach | best / playable | what people do instead |
|---|---|---|---|
| Morra 6.Bc4 Bg7 **7.O-O** | 1.41% | **...d6** -16; ...Nf6 +9 | **...e6** (38% at 1800, 19% at 2200), worse than +99 |
| Morra **7.Qb3** | 0.22% | **...Na5** -49 | ...e6 +147, played by 95% at 1800 and 81% at 2500 |
| Morra through 2.Nf3 g6: **6.Bc4** (bishop already on g7, knight still on b8) | 0.59% | **...Nc6** +21 and nothing else | ...e6, ...d6, ...Nf6: all +85 or worse |
| Morra 7.O-O d6 8.Qe2 Nf6 **9.Rd1** | 0.52% | **...Bg4** -60; ...Bd7 -32 | ...O-O +4 (44% at 1800), ...Qc7 -2, ...Qb6 +11 |
| Morra 7.O-O d6 **8.Qb3** | 0.15% | **...Na5** -34 | ...e6 +162, played by 82-89% |
| Morra 7.Qb3 Na5 8.Bxf7+ Kf8 **9.Qd5** | 0.14% | **...Nf6** -52 | ...e6 loses (45% at 1800) |
| Morra **7.e5** | 0.77% | **...Nh6** +16; ...d6 +25 | ...Nxe5 +30 (43% at 1800), ...e6 +55 (36%) |
| Morra 7.e5 Nh6 **8.Bf4** | 0.20% | **...d6** -14; ...O-O +20 | castling (about 80%) |
| ...then **9.exd6** | 0.16% | **...Nf5** -1; ...O-O +17 | ...exd6 +101 (66% at 1800) |
| Morra 7.e5 Nh6 8.O-O O-O **9.Re1** | 0.10% | **...d6** +3 | ...Ng4 +96, ...e6 +64, ...Nf5 +41 (13% find ...d6 at 1800, 37% at 2500) |
| Morra 9.Rd1 Bg4 **10.e5** | 0.07% | **...Nxe5** -333 | ...Bxf3 -122 (45% at 1800, 73% at 2500) |
| Morra **4.Bc4** | 0.19% | **...cxb2** -67 | declining it (only 17% of 2500s take) |
| 1.b3 e5 2.Bb2 Nc6 3.e3 Nf6 **4.Bb5** | 0.50% | ...e4 -22, ...Bd6 -20, ...Qe7 -16 | ...d6 +12 (53% at 1800), ...Bc5 +54 |
| Blackmar-Diemer **5.Nxf3** | 0.17% | ...g6 -55, ...Bf5 -45, ...c6 -44 | ...Bg4 -16 (45% at 1800) |
| Blackmar-Diemer **5.Qxf3** | 0.09% | **...Qxd4** -142 | ...e6, ...c6 (only 10-15% take the pawn) |
| ...then 6.Be3 Qg4 **7.Qf2** | 0.06% | **...Qf5** -157, ...e5 -153 | ...Nc6 -61, ...Ne4, ...c6; hardly anyone finds either good move |
| Wing 2.b4 cxb4 **3.a3** | 0.43% | ...d5 -28, ...e5 -24 | ...bxa3 -12 (65% at 1800); as good as the others |
| Wing 3...d5 4.e5 Nc6 **5.d4** | 0.18% | **...Qa5** -81, ...Qb6 -79 | ...Bf5 -24, ...e6 +21 |
| ...then 5...Qa5 **6.Bd2** | 0.08% | **...Bf5** -102; ...Bd7 -72 | ...e6 -10, ...Nxd4, ...Qb6 -44 (12-22% find ...Bf5) |
| 2.b3 g6 3.Bb2 Nf6 4.e5 Nd5 **5.e6** | 0.12% | **...f6** -56 | ...Nf6 +18 (40% at 1800), ...dxe6 loses a rook |

**Two themes carry most of it.** The *f7 battery* (7.Qb3, 8.Qb3 and the king move after them) costs about 8 points in all, more than any other theme in the chapter, move 7 included (6.2). And the *...e6 reflex* is a popular mistake in nine Morra positions that together cost
about 19 of the 47: 7.O-O, 7.Qb3, 7.Bf4, 7.Ng5, 7.Qe2, 8.Qb3, 8.Ng5, 9.Qd5 and the move order through 2.Nf3 g6. One sentence, "leave the pawn on e7", is worth more to the player than any line here.

**What White really does** (people's moves averaged over 1800-2500, every move order counted):

- After 6...Bg7: 7.O-O 52%, 7.e5 25% (17% at 1800, 40% at 2500), 7.Qb3 8% (5% at 1800, 14% at 2500).
- After 7.O-O d6: 8.Qe2 45%, 8.Qb3 11% (22% at 2500), 8.h3 9%, 8.Bf4 8%, 8.Ng5 7%, 8.Bg5 6%, 8.Re1 4%, 8.e5 4%.
- After 8.Qe2 Nf6: 9.Rd1 74%, 9.h3 14%, 9.e5 7%. After 9.Rd1 Bg4: 10.h3 46%, **10.Bf4 24%, 10.e5 14%**. More than half the time nobody asks
  the bishop the question, so the lesson has to say what to do then.
- After 7.e5 Nh6: 8.O-O 46%, 8.Bf4 26%, 8.Bxh6 9%, 8.Qe2 7%. After 7.Qb3 Na5: 8.Bxf7+ 94%. After 8.Qb3 Na5: 9.Bxf7+ 68%, 9.Bb5+ 18%, 9.Qa4+ 12%.
- Wing Gambit after 3.a3 d5: exd5 56%, e5 36%. BDG after 5.Nxf3 g6: Bc4 58%, Bg5 15%, Bd3 11%. 1.b3 after 3...Nf6: Bb5 62%, Nf3 17%.
  1.f4 after 2.Nf3 c5: e3 46%, g3 22%, d3 10%, b3 9%.

**What happened in real games between players of 1800-2500** (the game database with club games, rebuilt on 22 December). Scores are Black's, with the number of games. Bold: better or worse than the other moves by more than chance, with ratings allowed for.

| Position | what they played, and how it went |
|---|---|
| Morra 3.c3 (10,334 games) | **...dxc3 46%** (5,227), **...Nf6 54%** (1,457), ...d3 49% (1,374), ...d5 47% (908), **...g6 56%** (366) |
| Morra 7.O-O (544) | **...d6 50%** (203), ...e6 37% (163), ...Nf6 40% (118), ...a6 27% (26) |
| Morra 7.O-O d6 8.Qe2 Nf6 9.Rd1 (135) | ...Bg4 67% (18), ...Qa5 57% (31), ...Qc7 41% (21), ...O-O 39% (47) |
| Morra 7.e5 (198) | ...Nh6 59% (33), ...e6 53% (68), ...Nxe5 39% (50), ...d6 32% (14) |
| Morra 7.O-O d6 8.Qb3 (32, strong games included) | **...Na5 won all 8**, ...e6 27% (22) |
| Morra 4.Bc4 (495) | **...e6 59%** (114), ...cxb2 52% (209), ...Nc6 45% (106), ...g6 35% (24) |
| Blackmar-Diemer 5.Nxf3 (2,856) | ...Bf5 52% (167), ...g6 51% (269), ...Bg4 46% (1,238), ...c6 46% (211), **...e6 38%** (749) |
| Blackmar-Diemer 5.Qxf3 (681) | **...g6 64%** (49), ...Qxd4 51% (92), ...c6 49% (174), ...e6 46% (174), ...Nc6 41% (107), **...Bg4 19%** (54) |
| Wing 3.a3 (926) | ...d5 53% (211), ...bxa3 52% (422), ...e5 48% (46), ...e6 45% (106) |
| Wing 4.exd5 Qxd5 5.Nf3 (77) | ...e5 60% (26), ...Bg4 30% (20) |
| Wing 4.e5 Nc6 5.d4 (121) | ...Qb6 76% (19), ...Bf5 59% (50), ...bxa3 58% (19), **...e6 37%** (26) |
| 1.b3, 4.Bb5 (206) | ...e4 54% (23), ...Bd6 49% (86), ...d6 46% (40) |
| 1.b3, 4.Nf3 (103) | ...e4 53% (58), ...d6 32% (19) |
| 1.f4, g3 set-up after 6.d3 O-O (114) | 43% in all: 39% after 7.Nc3 (57), 52% after 7.Qe1 (22) |
| 1.f4, e3 and b3 set-up (29) | 66% in all |

What to take from it (about 75 moves were compared, so three or four would look "beyond chance" by luck; trust the rows with more than a hundred games):
- **Taking the Morra pawn costs club players about 2 points against what their ratings predict, and 3...Nf6 gains them about 4.** On the board taking is right. The gap is knowledge: those who reach 7.O-O and play ...d6 score a normal 50%, those who play ...e6 score 37%.
  Closing that gap is what this chapter is for. 3...Nf6 is his own Alapin (2.c3 Nf6), so it's a respectable plan B, and the lesson should name it.
- 3...g6 did best of all. After 4.cxd4 d5 it becomes the big-centre game he already plays against 2.Nf3 g6 3.c3. On the board it's worth clearly less than taking (White is a little better instead of a little worse), so it's a remark, not a recommendation.
- The set-ups that need the most help are 7.Nc3 against our Bird line, and 6.Bd3 in the Blackmar-Diemer (35% in 33 games after 5...g6).
- Our choices hold up where there are enough games: ...d6 in the Morra, ...g6 against both Blackmar-Diemer recaptures, ...d5 in the Wing. ...Nh6 against 7.e5 looks good too, on 33 games.

## 2. Smith-Morra: what White has for the pawn

- White is only **about one move ahead** in development after 4.Nxc3, less than the three moves the old rule asks for a pawn.
  The pawn is paid for by *easy, natural squares for every piece*, by the e4 pawn and control of d5, and by the
  **c-file being open**: in a normal Sicilian the half-open c-file is your source of play, and here White's rook uses it
  [S10]. Learners expect their usual queenside play and find it belongs to White.
- White's automatic set-up is Nf3, Bc4, O-O, Qe2, Rd1, then the c1 bishop to f4, g5 or e3, and Rac1 [S10, S13, S14].
  Rd1 looks through d6 at your queen; Rac1 looks through c6 at the same queen, or at c7.
- Everything runs through **e4-e5**. It opens the d-file onto the queen, hits the f6 knight and clears e4 [S9, S10]. One
  US Chess writer puts it as a test you can use at the board: **if e5 doesn't win time, White has no target** [S9].
- The other two regular shots, Nd5 and a piece sacrifice on b5, need Black pawns on e6 and a6 and the king in the
  middle [S10]. Our set-up gives White neither: with the pawn still on e7, Nd5 isn't a sacrifice,
  and we don't need ...a6 early. (A queen on c7 or b6 is what gives those knights and Be3 something to hit: 9...Qc7 10.Nb5!, 9...Qb6 10.Be3.)
  That is the best argument for ...g6 [S5].
- Slow moves by White (a3, h3) are usually wrong in a gambit, because each one gives you a move to finish developing [S10].
  So **8.h3 is good news**: finish developing.
- Practical side, and worth saying to the player: one slip by the defender ends the game, while White gets second
  chances [S10]. That matches what learners describe: "I accepted, wasn't active enough, and lost" [S22].
- GM Bryan Smith on defending against gambits in general: take the pawn, know one system, defend solidly but **not passively**, don't
  "fear ghosts", and expect the extra pawn to muddle your sense of who is better [S43]. On this gambit he calls the game a contest of attack against
  material, in which Black's own attacking ideas usually wait for the endgame [S44]. (Our ...g6 plans are more active than that.)

## 3. Our set-up: ...Nc6, ...g6, ...Bg7, ...d6, ...Nf6, ...O-O, then ...Bg4

What each piece does (from [S1], [S7], [S9], and the position):

- **...Bg7** covers e5 and the long diagonal, and puts something in front of the king that the ...e6 lines don't have [S5, S7].
- **...Nc6 has two jobs**: it covers e5, and it can go to **a5**, where it hits both the queen on b3 and the bishop on c4. That is
  why 6...Nc6 is the only good move when the bishop came to g7 first. With the knight still on b8, Qb3 forces ...e6,
  and then Bf4 and Nb5 land on d6 (6...d6? 7.Qb3 e6 8.Bf4 Nc6 9.Nb5); 6...e6? runs into 7.Nb5! at once [S21].
- **...d6 before ...Nf6.** With the pawn still on d7, 7...Nf6 allows 8.e5 with a hit on the knight. With ...d6 in, you can answer
  e5 with ...dxe5. (7...Nf6 isn't losing, but only because of 8.e5 **Ng4!**, never ...Nh5 or ...Nxe5.)
- **Not ...e6.** With the bishop on g7 nobody guards d6, so ...e6 leaves a hole there: 7.O-O e6 8.Nb5 heads for d6
  at once. The pawn on e7 defends d6 and keeps Nd5 harmless. A study author sums it up as "don't weaken the dark squares with
  ...e6" [S7]. The single most common 1800 mistake in this chapter is this move: it's wrong against 7.O-O, 7.Qb3, 8.Qb3 and 8.Ng5. (Against 7.e5 it's
  nearly as good as the rest on the board, but people do much worse with it than with ...Nh6.)
- **...Bg4** is the piece that finishes the job: it removes the **f3 knight, the piece that makes e5 work** (it backs up
  e5 and jumps to g5) [S1, S9]. Only after ...Nf6, because the knight on f6 guards g4 and blocks the f-file.
  After 8.Qe2 **Bg4?** White has 9.Bxf7+ Kxf7 10.Ng5+ and Qxg4: the pawn is back and your king is out. General Morra guides warn against
  ...Bg4 for that kind of reason [S14]. (8...Bd7 and 8...Be6 are as good as 8...Nf6 there; 8...Nf6 is the one that leads somewhere you know.)
- One ChessPub regular gives our repertoire line move for move (7.O-O d6 8.Qe2 Nf6 9.Rd1 Bg4) as his way to meet the
  gambit [S1], and another calls the 7.O-O/Qe2/Rd1 scheme routine play that leaves White with far too little against it [S1].

### Plans once you're developed (the part the player is missing)

After 9...Bg4 10.h3 Bxf3 11.Qxf3 O-O nothing is hanging. White has two bishops and two open files, no targets. You have an extra pawn, no
weaknesses, and dark-square control. Ideas in the order I'd teach them:

1. **Meet the rooks**: ...Rc8 opposite Rac1, with ...Qa5 stepping out of the d-file. This also offers to trade rooks and (with
   ...Qc5 or ...Qe5) queens. It's the easiest plan to play, it goes with every other one, and he has it memorised (12.Qe2 a6 13.Bg5 Rc8 14.Rac1 Qa5), so teach it first.
2. **Knights to the dark squares, when they hit something.** ...Nd7 uncovers the g7 bishop, then ...Nde5 (hits the c4 bishop and the queen on f3), ...Nc5 with
   ...Nd4 to follow (12.Bb3 Nd7 13.Bg5 Nc5 14.Bc2 Nd4 in [O1]), or ...Nb6. In Votava-Langier Black played ...a6, ...Nd7, ...Nde5, then ...Nb4 the moment a2-a4 gave up the b4 square, and
   later ...Rc8 and ...Qc7 [G1]. (Stop the model game at move 21: 22...e5 gave White's bishops back their game.)
   - **...Nd7 isn't a waiting move.** In real games with this pawn structure it went about 7 points worse than whatever else Black did (give or take 5.5), and nearly all of that was at club level; strong players lost nothing by it. On the board it's fine at move 12 (0-3 against every White set-up).
     What's missing is the move after it, so the lesson should ask for two moves, not one. (One such result out of 14 plans compared, so take it as a hint. ...Rc8 did 6 points better than the rest and ...Rc8 with ...Qa5 5 better, both within chance.)
3. **...a6 and ...b5** when the bishop still sits on c4: gains space and gives the c6 knight a supported way to a5/c4.
4. **Trade queens** if White lets you. Ivanov-Gusev: 13...O-O 14.Rac1 Qa5 15.Qe3 **Qc5!** 16.Qxc5 dxc5, and Black won the
   ending a pawn up [G2]. The second game in [O1] runs through 1 and 4 in order: 12.Qe2 Qa5 13.a3 Rfc8 14.Be3 Ne5 15.Ba2 Qc7 16.Rac1 a6, a pair of rooks off, then ...Qf6 and
   ...Qxd4+, and the ending was won.

**Which plan against which 12th move:**
- **12.Bf4** (most common at 1800): 12...Nd7 13.Rac1 Nde5, or 12...Qb6 13.Bb3 Nd4 with queens coming off (positions E and F below).
- **12.Bg5**: 12...Ne5 (0) is at its best, because it hits the queen and the bishop at once. 12...h6 and 12...Qa5 are as good (0-1), and people score best with ...Qa5.
- **12.Bb3**: now ...Ne5 hits nothing on c4 (6), and **12...Nd7** is right (0), because ...Nc5 comes with a hit on b3.
- **12.Qe2**: ...a6 (memorised), ...Qa5 or ...Rc8 (0). See the table below for the moves after it. 12...Ne5 is early: after 13.Bb3 the knight hits nothing and f2-f4 is coming. If you've done it, step back at once with 13...Ned7 or play 13...Qa5 (0-1); the popular 13...Rc8 14.f4 Nc6 15.e5 is what White wants.

What goes wrong without a plan: Adams-Nunn (blitz, 1992) reached a normal position where Black had played ...Bd7, ...Rc8, ...a6, ...Qb6
and traded nothing. White got b4, Nd5 and the c-file, and won [G3]. "Many of these games are won by an
invasion down the c-file" is the ChessPub warning [S3].

### Moves 12 to 25: White has the c- and d-files, you have the pawn

This is the stage the player asked about: White's rooks are coming to c1 and d1, nothing hangs, and the extra pawn has done nothing yet. The first thing the tools say is that
**the pawn doesn't play itself.** Where something gets traded, people score 55-62% with Black from here; where White finishes his set-up with every piece still on (position A), only about 45%.

**What White is doing.**
- **The d-file** points at d6 and, behind it, at a queen that is still on d8. While the pawn stays on d6 nothing comes in. The moment that pawn recaptures on c5 or e5, the queen is gone:
  15...Nc5?? 16.Bxc5 dxc5 17.Rxd8. So before a knight goes to c5 or e5, ask *what takes back*. (That's why it's the d7 knight that goes to e5 against Bf4: the c6 knight recaptures.)
- **The c-file** points at your c6 knight, with White's own c3 knight in the way. Once you have a rook on c8, the file is as much yours as his, because the g7 bishop hits c3 too.
- **f2-f4 is the plan people forget.** The knight has gone from f3 and the queen usually steps back to e2, so the pawn is free to go, and a knight that sits on e5 without hitting anything invites it. ...Ne5 is good
  when it hits the queen on f3 *and* the bishop on c4, because then ...Nxc4 follows.

**Seven real positions from the main line** (all start 11...O-O; points given up in brackets). Each one could be a question. In A, E and F White threatens nothing at all.

| Position, Black to move | What works | What goes wrong |
|---|---|---|
| **A. Both rooks in place.** 12.Qe2 Rc8 13.Bb3 Nd7 14.Be3 a6 15.Rac1 | **...Na5** (0): the knight leaves the c-file with a hit on b3, your rook and bishop now both look at c3, and after ...Bxc3, bxc3 White's own pawn shuts the c-file and c4 is yours (15...Na5 16.Ba4 Bxc3 17.bxc3 Rc4). **...Re8** (2) covers e7 first and plays ...Na5 next. ...b5 (5), ...Qa5 and ...Nde5 (6) are all right | ...Nc5?? (47) loses the queen; ...e6 (16) drops d6; ...Bxc3 at once (12), because a rook takes back |
| **B. White jumps in.** 12.Qe2 Rc8 13.Bg5 Qa5 14.Nd5 | **...Nxd5** (0), and nothing else is close | ...Ne5?? (51) leaves e7: 15.Nxe7+ and 16.Nxc8; ...Rfe8 (8) |
| **C. The pawn took back, his rook still on a1.** ...14...Nxd5 15.exd5 | **...Nd4** (0): the attacked knight moves with a hit on the queen, and White's own pawn has shut the d-file | ...Ne5 (6), which three people in four play |
| **D. The rook took back.** ...14...Nxd5 15.Rxd5 | **...Qb6** (0) or ...Qc7 (1), then ...Nd4 and ...Qc5 | ...Qb4 (8), the most popular: the queen gets chased |
| **E. You have the bishops.** 12.Bf4 Nd7 13.Rac1 Nde5 14.Qe2 Nxc4 15.Qxc4 | **...Rc8** (0), or ...Qd7, ...h6, ...Re8, ...Rb8 (1). Put the rook opposite, take g5 away from the bishop, then ...Qd7 and ...Rfd8 behind the d6 pawn | nothing serious: ...Ne5, ...Qb6 and ...a6 give up 4 |
| **F. Queens off.** 12.Bf4 Qb6 13.Bb3 Nd4 14.Qe3 Nxb3 15.Qxb6 axb6 16.axb3 | **...b5** (0): the front b-pawn takes a4 and c4 from White. Or a rook to c8, d8 or e8 (0-1) | ...Nd7 (6), the most popular |
| **G. A knight on e5 and f4 coming.** 12.Qe2 Qa5 13.a3 Rfc8 14.Be3 Ne5 15.Ba2 | **...Qa6!** (0) offers the queens before f4 gains time, and ...bxa6 gives a rook the b-file. **...Rxc3!?** (0) 16.bxc3 Nxe4 is the bold one: two pawns and a broken queenside for the exchange. ...Rc6 and ...Ned7 (2) or ...a6 (4, the most popular) are fine | ...Qc7 (7) and ...Rab8 (8) let 16.f4 come with tempo; ...Nfd7 (21); ...Nc4?? (46) loses the knight |

**His memorised line against position C: one difference, another answer.** In his line (12.Qe2 a6 13.Bg5 Rc8 14.Rac1 Qa5 15.Nd5 Nxd5 16.exd5) White's rook is already on c1. There **16...Ne5** is best (0, and four in five play it) and ...Nd4 is second (6). In C the rook is still on a1 and it's the other way round.
What decides it is **who guards the bishop on c4**, because the c8 rook hits it as soon as the knight leaves c6.
- *Rook on a1:* only White's queen guards it. ...Nd4 hits her and she can't take on e7 (16.Qxe7 Rxc4, a bishop for two pawns; a quarter of 1800s would do it), so Black gains a move for nothing.
- *Rook on c1:* the bishop has a second guard, so 16...Nd4 17.Qxe7 works. ...Ne5 hits the bishop instead and lets the e-pawn go: 17.Bxe7 Rfe8 18.Bxd6 Nxc4 opens the e-file onto White's queen, and 19.Rxc4 **Qb5!** hits the rook with the queen behind it.
- **What the trainer's line leaves out.** It goes on 20.Rxc8?, which gives a queen for a rook (30). The move to prepare him for is **20.Re1** Rcd8 21.Be7 Rxd5: material is level again, b2 is next to fall, and people score about 60% with Black from there. The other one is **17.Bb3**, which a third of people play and which gives Black
  the most trouble in practice. With no bishop on c4 the ...Nxc4 trick is off, so e7 needs a guard: **17...Bf6!** (0), which also hits the g5 bishop. 2% find it at 1800, 26% at 2500. ...Rxc1 (6) and ...f6 (7) are playable, ...Rfe8 is 10, and ...h6?? (35) simply lets 18.Bxe7 in.
- People score a little better with 16...Nd4 than with 16...Ne5 (59% against 53% at 1800, 56% against 48% at 2500), because there's less to see. Name it as a fair second choice, not as a mistake. ...Nb4 (41) and ...Rfe8 (45) lose the knight.

**After 12...a6 the memorised line covers one game in six.** People's 13th moves are spread out (at 2000: f4 17%, a4 17%, Bg5 16%, Bf4 16%, a3 12%, Be3 9%), so from here he's nearly always on his own. The set-up doesn't mind. **13...Rc8 is right against all six** (0-2), ...b5 against all but a4, and the queen goes to a5 or b7 once the rook is there.

| White's 13th | good (points given up) | less good |
|---|---|---|
| f4 | **...b5** 0 (the bishop has to move, then ...Qb6+ comes with check and the queen goes to b7), ...Rc8, ...Qc7 2, ...Nd7 3 | ...Qa5 6, ...Qb6+ at once 7, ...Nh5 10 |
| a4 | **...Rc8** 0, ...Qa5, ...Qc7, ...Nd7, ...Ne5 1; ...b5 is gone, but b4 now belongs to your knight | none |
| Bf4 | **...b5** 0, **...Rc8**, ...Qa5, ...Nd7 1 | ...Qb6, ...Nh5 4 |
| Be3 | **...Rc8**, **...b5** 0, ...Nd7, ...Qa5 3 | ...Ne5 4 |
| a3 | **...b5** 0, ...Rc8 1, ...Nd7 2 | ...Qc7 4, ...Ne5 5 |
| Bg5 | **...Rc8**, ...Qa5, ...h6 0, ...b5, ...Re8 1, ...Qb6 2 | ...Ne5 4, ...Qc7 5 |

...Ne5 is the move people play too soon (a tenth to a quarter of 1800s): the bishop steps back to b3 or a2, the knight hits nothing any more, and f2-f4 comes. This table is the heart of lesson 3a: same three moves, whatever White does, and look only for what his last move changed.

**What they have in common, in the order to teach it:**
1. **Move the c6 knight when it hits something** (a5, d4, sometimes b4), and not before. That's what turns the c-file round.
2. **When a knight lands on d5, take it.** If a pawn takes back, White has closed his own d-file; look at who guards c4 before you choose ...Nd4 or ...Ne5. If a rook takes back, step off its line and play ...Nd4.
3. **Leave the pawn on d6 while your queen is on d8.** The queen's good squares are a5 and b6, not c7 once a white rook can reach c1.
4. **Trade one pair of rooks on the c-file, not automatically both.** One rook stays to keep White's out of the seventh rank. ([S49] gives the same advice for any position a pawn up.)
5. **...e6 comes last**, once d6 has a second guard. Then the extra pawn is what it always was, a centre pawn, and **...d5** is what it's for.

**The model for the whole stretch:** AlexVerzhansky - Lookmee, online 2025 [O1], which follows the player's own moves to 11...O-O. 12.Qe2 Qa5 13.a3 Rfc8 14.Be3 Ne5 15.Ba2 Qc7 16.Rac1 a6 17.Nd5 Qd8
18.Nb6 Rxc1 19.Rxc1 Rb8 20.f4 Ned7 21.Nxd7 Nxd7 22.Qc4 e6 23.b4 Nf6 24.Rd1 Rc8 25.Qd3 Ne8 (the knight guards d6) 26.f5 Qf6 27.fxe6 fxe6 28.Bd4?? Qxd4+ 29.Qxd4 Bxd4+ 30.Rxd4 Kf7, and ...Rc2, ...Rc3 and ...Rxa3
won the a-pawn and the game. **What decided it is rule 4: the one rook Black kept got in on the c-file.** Moves to correct in the lesson: 15...Qc7 (position G) and 16...a6, which gave White a second chance to play f4 and between them cost Black his edge; 26...Qf6 (11), when 26...Rc3! was strong;
and 31...d5 (10), when 31...dxe5 was simpler. White's losing mistake was 28.Bd4 (he needed 28.Qb3), so this is a model of the plan, not of a forced win.

## 4. 7.e5: the serious try

- Strong opinion says this is the only real test of our set-up. MNb on ChessPub: refute 7.e5 and the gambit is dead [S1];
  Dji: 7.e5 makes the fianchetto "very dubious" [S3]; Langrock's book makes it the main move [S10, S12]; a White study does too [S21].
- **The pawn on e5 is bait until you have castled** [S7]. 7...Nxe5 8.Nxe5 Bxe5 9.Bxf7+! Kxf7 10.Qd5+ gets the piece back and
  drags the king out; 7...Bxe5 8.Bxf7+ is the same trick. Black isn't lost after 10...Kg7 11.Qxe5+ Nf6 (he even keeps his extra pawn), but the king
  sits on g7 while White's pieces come out. **The board says level, but people score only about one point in five from here**, at every rating. That gap is the lesson.
  The same line gave both results between strong players in one year: Zelic-Cebalo 1-0 and
  Topalovic-Cebalo 0-1 [G10, G11]. 7...Qa5? 8.O-O! Nxe5 9.Nxe5 Qxe5 10.Re1 Qa5 11.Nd5 won in 19 moves at an Olympiad [S10].
- **7...Nh6!** The knight guards f7 and goes to f5, and you castle next move. IM pfren calls it the easiest way to
  equalise [S6]. It looks ugly, which is why hardly any 1800 plays it.
- **Then give the pawn back with ...d6.** 8.O-O O-O 9.Bf4 **d6!** 10.exd6 exd6, and if 11.Bxd6 Re8 every
  black piece has a file or a diagonal for the pawn. 9...Nf5 first is just as good, as long as 10.g4 is met by 10...d6!. What fails is waiting (9...b6) or
  sending the knight to g4. 8.Bf4 **d6!** 9.exd6 **Nf5!** and the knight takes on d6 with every piece working [S6, S7]; 9...O-O is equally good.
  Pira gave the pawn back this way, traded queens, and his active rook won him the ending [G4].
- **9.Re1 and 9.Qe2 get the same answer as 9.Bf4: 9...d6!** (0). Against 9.Re1 only 13% find it at 1800 and 37% at 2500; ...e6 (6) is slow, and ...Nf5 (7) and ...Ng4 (11) leave the e5 pawn alone to do its work. So one sentence covers the whole line: castle, then hit e5 with the d-pawn.
- **What the rest of the game looks like** (Calistri - Pira [G4], level at every move to 20 and nothing Black did worse than 3): 9.Bf4 d6 10.exd6 exd6 11.Bxd6 Re8 12.Nb5 Be6 13.Bxe6 Rxe6 14.Bf4 Qxd1 15.Raxd1 **Re4!** (the rook goes where it attacks) 16.Bc1 Nf5 17.Rd7 a6 18.Nc3 Re7,
  and the rooks come off. The h6 knight has gone from Black's worst piece to a good one, and the g7 bishop has no pawn in front of it.
- Don't recapture ...exd6 in the 8.Bf4 line while your king is still on e8: 10.Qe2+ Qe7 11.Qxe7+ Nxe7 12.O-O-O, and White gets the d6 pawn back with
  the better pieces and no danger. It's the commonest move at 1800 and 2000.
- The danger to know is the knight on h6 being shut in: White wants h3 and g4, or Bxh6 [S4, S7]. The study's advice is to be ready
  to return the pawn before that happens. Against 9...Nf5 10.g4 the answer is a central break (10...d6!), not a
  retreat [S7].
- Passive handling loses: Junge-Glienke 1-0 (...Kh8, ...b6, ...Ng8-h6 back and forth) [G12].
- **8.Bxh6 Bxh6** (about one game in eleven) is a relief: White has swapped the bishop that belongs on f4 for your oddest piece, and you have both bishops and the pawn. Castle, put the bishop
  back on g7 and hit e5.
- **5...g6 6.h4** (before ...Bg7) is a separate idea MNb warns about [S2, S4]; Martin recommends h4 for White too [S12]. It isn't in the
  player's positions, so a note is enough.

## 5. The f7 battery: 7.Qb3 and 8.Qb3

The costliest theme in the chapter, and the two versions aren't the same. Teach 8.Qb3 first.

- The natural reaction is to block with ...e6. It's wrong here because d6 falls into White's hands (Bf4, Nb5), and the queen
  and bishop stay where they are, still aimed at you. The right reaction is to **hit the queen: ...Na5**.
- The hard part for a human is accepting **...Kf8**. It works because after it the queen on b3 and the bishop on f7 are both attacked, so White
  has no time to use the king. Say this in the lesson, with the board.
- **With ...d6 in (8.Qb3), ...Na5 wins a piece if White takes.** 8...Na5 9.Bxf7+ (two people in three) 9...Kf8 10.Qd5 (most people, about half at 2500; the queen saves herself
  and guards the bishop) **10...Nf6!** hits her again. 11.Qb5 Bd7 hits her once more, and then ...Kxf7. White's best is to give the queen for
  two knights, 10.Bxg8 Nxb3 11.Bxb3. 10...e6? spoils it: 11.Bxe6. The line he has memorised goes 11.Qd3 Kxf7 12.Ng5+ Ke8 13.f4 Nc6 14.Be3 Ng4 15.Qc4 Nxe3: two pieces for a pawn, and every move sound (0-3).
  The king is safe enough on e8, because the pawns on d6 and e7 still stand in front of it and White attacks with a queen and one knight.
- If White backs out with 9.Bb5+ Bd7, 10.Qa4 Nc6 is only a normal game with White's queen and bishop on odd squares; after 10.Qa3 Bxb5 11.Nxb5 Nf6 Black finished quickly in
  Arango-Cruz 2022 [G5].
- **Without ...d6 (7.Qb3), ...Na5 is still best but it isn't a win.** 7...Na5 8.Bxf7+ Kf8 9.Qd5 Nf6 10.Qd2 Kxf7 11.e5!: no pawn on d6, so the e-pawn runs. For a moment
  Black is a piece up. After 11...Ng8 12.b4 Nc6 13.b5 (or 11...Nh5 12.g4) White wins it back. What's left is a pawn more and the bishop pair against
  a king that walks to e8: slightly better for Black, and sharp. The study with this line says as much ("it's easy to go wrong here") and follows 12.Qf4+
  Ke8 13.O-O Nh6, then ...Nc6 and ...Nf5 [S7]. At 13.b5 the calm move is best: **13...Ke8** (0) or 13...Na5 (1), letting the knight look after itself while the king gets home. 13...Nxe5, which four 1800s in five play, gives up 4 and is still playable; 13...Nb8 (20) isn't.
  11...Ne8? is what a third of people play: 12.Ng5+ and the king is hunted.
- **A warning for the lesson:** people below 2500 score *worse* after 7...Na5 than after the inferior 7...e6, because they don't know what comes next. ...Na5 on its own is
  no use to the player; the four moves after it are the lesson. After 8.Qb3 Na5 9.Bxf7+ Kf8 10.Qd5 Nf6 the same people score about seven points in ten.
- **8.Ng5** is the same pressure with a knight. Again ...e6? is the popular move and wrong (9.Nb5). Here you can guard, 8...Nh6, or hit the bishop, 8...Ne5
  (section 8).

## 6. The second pawn: 4.Bc4 cxb2 5.Bxb2 (and its cousins)

- Most people refuse the second pawn out of respect for the Danish Gambit. In the real Danish the e-file is open and f7
  has no cover. Here **...e6** is one quiet move and White's best bishop is staring at a wall [S17]. IM pfren: two sound pawns
  up, no excuse for not winning [S17]. (Refusing with 4...Nc6 or 4...e6 is playable; it hands back about half of your advantage.)
- Set-ups people suggest afterwards: ...e6, ...Nc6, ...d6, ...Nf6, ...Be7; or ...a6 and ...b5 with ...Bb7; the engine's
  ...Na6-c5 to hit e4 and trade off a bishop. Levi-Gallagher 1985 is a normal win with ...d6/...e6 [G6].
- **The one he has memorised, 5.Qd4 (after 2.Nf3 g6 3.d4 cxd4 4.c3 dxc3): 5...cxb2!** The queen hits h8 and c3 at once, and taking is the only good answer (0; ...Nf6, which most people play, 12; ...f6 16; ...Bg7?? 63, because 6.Qxg7 takes the bishop and hits the rook). It works by the rule below: after either recapture ...Nf6 and ...Nc6 come with gain of time on White's queen, and in the memorised line (6.Bxb2 Nf6 7.e5 Nc6 8.Qh4 Qb6 9.Bc3 Nd5 10.Bc4 Nxc3 11.Nxc3 Qb2) Black ends up a piece ahead. After White's better 6.Qxb2 Nf6 he's still clearly on top.
- What people get wrong afterwards is the order, and it costs only a little: ...Bb4+ too early (it leaves g7 to the b2 bishop), and ...Nf6 before e5 is covered. Best is ...Nc6 or
  ...d6 first, covering e5. The likeliest game at 2000 shows it: 5...e6 6.Nf3 Nc6 7.O-O **Nf6** 8.e5 **Ng4** 9.h3 Nh6 10.Nc3 Be7 11.Ne4 O-O 12.Nd6, and two extra pawns don't feel like much. 7...d6 or 7...a6 avoids it, and after 8.e5 the knight belongs on **e4** (...Ng4 is 10 worse).
- **In real club games** taking scored 52% (209 games) and refusing with 4...e6 59% (114). So taking is right on the board, and it pays only if the player knows what to do with the pawns: that's what the second half of the lesson is for.
- A common rule of thumb is "take the first pawn, not the second" [S19], because the second one can leave you too far behind in development [S46]. It fails here and it fails again in the
  Blackmar-Diemer after **5.Qxf3 Qxd4!**. The better rule: **take the second pawn if you can shut the door in one move, or if the
  capturing piece comes back with a gain of time** (there: 6.Be3 Qg4 or 6...Qh4+ offers queens). The pawn to leave alone in this chapter is the one on
  e5 (7.e5 Nxe5): it was blocking a line against your own king. (In the Wing Gambit, taking on a3 is a matter of taste.)
- **The Blackmar-Diemer version, 5.Qxf3 Qxd4 6.Be3 Qg4 7.Qf2.** This is where people go wrong: nothing is hit yet, but h2-h3 is coming. **7...e5!** (0) opens the f8 bishop, and 8.h3 Qf5 offers the queens two pawns up; 7...Qf5 (3) and 7...e6 (7) are playable. The moves people choose, ...Nc6 (12), ...c6 (13) and ...Ne4 (18),
  leave the queen to be chased. If the player wants less to remember, **5...g6** is the alternative: it's the same set-up as against 5.Nxf3, only 4 worse than taking, it did best of all in club games (64% in 49), and d4 is still hanging, so White has to spend a move on it (6.Be3; 6.Bg5 and 6.Bc4 just drop the pawn).

## 7. Trades and endings in the Morra

- **Good for you**: the f3 knight (e5 and g5 die), queens, one pair of rooks on the c-file, the bishop on c4 or b3.
- **Bad for you**: your g7 bishop for nothing, and your c6 knight *before your own rook is on c8* (until then it is the cork in the c-file; Langrock
  makes the same point from White's side, blaming an early ...Ne5 that let White trade it [S10]).
- **Two exceptions, both at move 15 of the main line.** With ...Rc8 in, the c6 knight should move, with a threat (...Na5 or ...Nd4). And ...Bxc3 is right when a *pawn* has to take back and shuts the c-file
  (15...Na5 16.Ba4 Bxc3 17.bxc3 Rc4), wrong when a rook takes back.
- **One pair of rooks, not both.** Bryan Smith's advice for a pawn up is to trade pieces in general, but to keep one rook, and to be ready to give the pawn back at the right moment for an easier game [S49]. His example is
  Gligoric - Smyslov, Zurich 1953.
- Endings: usually rooks, with your extra pawn in the centre or on the queenside. The one thing to avoid is a **white rook on the
  seventh** with your rooks passive. Gusev allowed it, answered with ...Rcb8 and rook activity (...Rd3xc3), and won; Pira's
  ...Re4 is the model for keeping the rook active [G2, G4].
- LukasRE on chess.com gives the club-level version: take, develop, castle, trade pieces, win the ending [S22].

## 8. The other Morra tries, briefly

- **8.Ng5**: 8...Ne5 9.Bb3 h6 10.f4 hxg5 11.fxe5 **Qb6+** and ...Bxe5 (Roeder-Meier 0-1) or the calm 8...Nh6, castle,
  then ...f6-f5 (Brunello-Zhigalko 0-1) [G7, G8]. The two are equally good, but people score far better with ...Nh6, so teach that. An online example: 9.f4 a6
  10.f5 b5 11.Bd5 Qb6+ and Black castles into a good game [O4].
- **8.e5** is the critical answer to 7.O-O d6; it has its own part below.
- **9.e5** (instead of 9.Rd1): 9...dxe5! and trade knights on e5, not 9...Ng4 (10.exd6, or 10.e6 as in Hardarson-Bjornsson 1-0) [G13].
- **8.Bg5** (6%): 8...Nf6 or 8...h6 9.Be3 Nf6. Even 8...Bg4 holds here, because the bishop stands on the square the knight needs for the f7 trick (9.Bxf7+? just loses a
  piece), but 9.Qb3 makes it awkward to play. Stick to 8...Nf6.
- **8.Bf4** (8%): just 8...Nf6 (8...Bg4? still loses to 9.Bxf7+). If 9.e5, **9...Nh5!** hits the bishop that holds the pawn, the same answer as 10.Bf4 Nh5 in the main line. A
  white bishop on f4 always invites that knight.
- **Declined by us** (3...Nf6, 3...d5, 3...d3): many players recommend it as less trouble [S10, S22, S48], and 2500s do it more
  than 1800s. He takes (memorised after 2.Nf3 g6 3.d4 cxd4 4.c3), and the engine agrees. In club games 3...Nf6 has scored better than taking (54% against 46%, section 1), so say so: 3...Nf6 4.e5 Nd5 is the Alapin the player
  already knows, and nobody who picks it is doing something wrong.
- **Rare tries**, for the map at most (none reaches 0.2% of his games): **7.Ng5 Nh6!** (0; 7...Ne5 1; 7...e6, played by 82% at 1800, gives up 8 to 8.Nb5), 7.Bf4 and 7.h4 ...Nf6, 7.Qe2 ...d6, and 9.h3 ...Bd7 with ...O-O. The last four are the first choices of a quick search; check them before a map uses them.

### 8.e5 in depth (7.O-O d6 8.e5)

Rare (about 4% of the games that reach 7...d6), but **White's best practical try against this move order**: people's expected score for Black goes *down* as the players get stronger (45% at 1800, 40% at
2000, 37% at 2200, 36% at 2500). No written source I found discusses it, so this part is tools and games. It's the 7.e5 trick again: the pawn is bait because the bishop looks at f7 and the king is on e8, and
this time taking it with the d-pawn opens the d-file onto your queen as well.

| Black's 8th move | gives up | people score at 1800 / 2000 / 2200 / 2500 | who plays it (1800, 2500) |
|---|---|---|---|
| **...Nh6** | 5 | **45 / 44 / 42 / 42** | 1%, 11% |
| ...dxe5 | 4 | 45 / 41 / 38 / 35 | 38%, 46% |
| ...Nxe5 | 0 | 35 / 33 / 30 / 32 | 48%, 33% |
| ...Be6 | 7 | 37 / 35 / 32 / 32 | 1%, 1% |
| ...Bg4? | 11 | about 20-25 (9.Bxf7+ Kxf7 10.Ng5+) | 7%, few |
| ...Bf5? | 16 | 41 / 39 / 37 / 34 | nobody |

**Teach 8...Nh6, and say honestly that it isn't the top move on the board.** It's the one whose next moves the player can find, and he already knows it from 7.e5. The lesson can then show what the other two ask of him.

*8...Nh6 9.exd6.* The knight has left g8, so castling is one move away; the only question is how to deal with d6.
- **9...O-O 10.dxe7 Qxe7** (gives up 2; the best practical score up to 2200). Material is level, White is a shade more active, and every black piece comes out. After 11.Re1, his best and commonest move, **11...Qc5!** steps off the
  e-file with a hit on the bishop (12.Bd5 Qb6, then ...Nf5); people score about half from there. 11...Qd8 is as good on the board and duller. The queen mustn't go to f6 or d7, because 12.Nd5 gains time (14-18). 11.Nd5 is met by
  ...Qc5 as well, and 11.Bg5 by ...Qb4 or ...Qc5 (0-1); there 11...Qe8? and 11...Bf6?? lose material.
- **9...Nf5** (0): 10.dxe7 Qxd1 11.Rxd1 Nfxe7, castle, ...b6 and ...Nf5. Queens off, no weaknesses, level. Hardly anyone finds it, and it's the quietest road.
- **9...Qxd6** (0) 10.Qxd6 exd6 11.Re1+ Be6 12.Ng5 Nd4. Still a pawn up, but the pawn is weak and the king is in the middle. Most people choose it (45-65%) and score a little less with it.
- **9...exd6??** (34): 10.Re1+ and the king never castles. Nearly a third of 1800s play it.
- Model: Carlsen - Nakamura, October 2025 [G9], through the player's exact move order: 9...O-O 10.dxe7 Qxe7 11.Nd5 Qc5, then ...Be6, ...Qa5 and ...Rad8, level throughout and drawn in 32 moves.

*8...dxe5.*
- 9.Qxd8+ is White's usual move below 2500 and it lets Black off (it's 12 worse than 9.Qb3). 9...Nxd8 10.Nb5, threatening a fork on c7, and now **10...Kf8!** (0) lets the rook step to b8 or the knight to e6 in time. 10...Kd7?? (46), the first choice at
  1800, drops the d8 knight to 11.Rd1+; 10...Ne6? (32) drops the a8 rook. It's the ...Kf8 lesson again: step aside, don't block.
- **9.Qb3** is the real test, and stronger players know it (13% at 1800, 51% at 2500). Everyone answers 9...e6, which is right, and then 10.Rd1 has one good answer, **10...Nd4!** (0): put a piece on the open file and hit the queen [O5]. Only 7% find it at 1800 and 20% at 2500;
  the queen moves they play instead (...Qc7, ...Qe7, ...Qb6) give up 14-18. 10.Nb5 is met by 10...Nge7 and castling. Note that 9...Na5? fails here (17), though it was the answer with the pawn on d6: the d-file is open, and after 10.Bxf7+ Kf8 White has 11.Rd1 with gain of time.

*8...Nxe5* 9.Nxe5 Bxe5: best on the board, and people score about one point in three with it.
- **10.Re1** (most common at 1800 and 2000). The bishop mustn't simply go home: 10...Bg7? is played by nearly two people in three and gives up 18. The e7 pawn is now pinned to the king, so nothing really guards d6, and 11.Bf4 hits it. **10...Be6!** or 10...Bf5
  blocks and develops: 10...Be6 11.Bxe6 fxe6 12.Qb3 Kf7, two pawns up with an ugly structure.
- **10.Qb3** e6 11.Re1 Bd7 12.Rxe5 wins the exchange for Black and gives White a lasting attack. Bovary - Maceda 2024 (0-1) and Duijker - Plukkel 2024 (perpetual check) show both faces of it [G31].

## 9. The Wing Gambit (2.b4) and 2.a3

- The idea: swap a wing pawn for the c-pawn so White gets d4 and a big centre. The cure is the usual one for wing play:
  **hit the centre**. 3.a3 **d5!** Wikipedia and Chessable both call it the main reply now [S24, S25].
- After 4.exd5 Qxd5 White can't play 5.axb4?? because of **Qe5+** and the a1 rook drops (Shirazi-Peters 1984) [S24, S25].
- 5.Nf3 takes away that check, so now axb4 really threatens to win the pawn back. The two natural answers both open the f8 bishop
  onto b4: **...e6** or **...e5**. Then 6.axb4 Bxb4 and the extra pawn stays. 5...Bg4, the popular move at 1800, leaves b4 to its
  fate. In Lutz-de Firmian, Biel 1993, Black played ...e5 and won with a kingside attack [S24]. Wins by S. Zhigalko and
  Vorobiov show the calm ...e6, ...Nf6, ...Nc6, ...Be7 set-up [G14, G15].
- 3...bxa3 is what people do (Anand and Dubov won with it). White's bishop or knight comes out for free
  and the a-file opens [S25, S28], but on the board it's as good as ...d5, ...e5 or ...e6. So this is a choice between two kinds of game, a pawn up and patient or
  a pawn back and active, and the lesson shouldn't call it an error. His own set-up works in it: 4.Nxa3 d6 5.d4 Nf6 6.Bd3 g6 7.Nf3 Bg7 8.O-O O-O, a pawn up and level on the board at every step.
- 4.e5: play against the base of the chain, d4. ...Nc6, then 5.d4 **Qa5** (now the a3 pawn is pinned to the a1 rook, so b4 is
  safe) or **Qb6** (guards b4 and looks at d4), then ...Bf5, or ...Bg4 once White has a knight on f3, and ...e6. Gligoric and V. Georgiev won this way [G16, G17]. After 5...Qa5 6.Bd2 the next move is **6...Bf5** (0: the bishop gets out before ...e6 shuts it in), which only a fifth of people find; ...a6 (4), ...Qb6 (5) and
  ...e6 (6) are playable, ...Nxd4 (12) isn't.
  The natural 5...Bf5 and 5...e6 keep the pawn too, but they let White open the a-file and gain time on whatever recaptures (6.axb4 Nxb4 7.Bb5+ and c4; 6.axb4 Bxb4+ 7.c3), and most
  of the advantage goes.
- 2.a3 g6 3.b4 Bg7: with a bishop on g7 the b4 push is clumsy because the long diagonal opens [S26, S27]. 4.c3 is best met by ...d5
  or ...Nc6 (Kotronias beat Mamedyarov with ...d5 [G18]).
- **Moves 8 to 15, after 5.Nf3.**
  - With **5...e5** the queen stays in the middle and you develop with gain of time: 6.axb4 Bxb4 7.c3 Bc5 8.Na3 Nf6 9.Bc4 Qe4+ 10.Be2 O-O 11.O-O Nc6 (the likeliest game at 1800). The one thing to watch is the queen's way home: after 12.d3 it has to be **12...Qd5**, because 12...Qg6?? 13.Nh4 traps her, and most people play it.
  - With **5...e6** everything goes to a normal square. Grabinsky - S. Zhigalko [G14], every move sound: 6.Bb2 Nf6 7.Bd3 Nc6 8.O-O Be7 9.axb4 Nxb4 10.Nc3 Qd8 11.Bc4 O-O 12.Re1 b6 13.Ne5 Bb7. Black is a pawn up with the d5 square and the long diagonal, and White has two open files and nothing on them to hit.

## 10. Quiet surprises

**1.b3 e5 2.Bb2 Nc6 3.e3 Nf6 4.Bb5.** White wants Bxc6 and Bxe5. Two answers get equal billing in the lesson: they're level on the board, and people score the same with them (within a point at 1800).

- **4...Bd6: guard it.** It looks odd because it blocks the d-pawn, but after Bxc6 dxc6 the bishop is on its best square [S29], and most of what follows is normal moves.
  - **One rule runs through every line: don't castle until e5 has a second guard or has moved on.** After 5.Nf3 (the commonest reply at 1800) 5...O-O 6.Bxc6 dxc6 7.Bxe5 just wins the pawn (8), and 5...a6 does the same (10): play **5...e4!** (0) or
    5...Qe7 (3). After 5.Na3, castling runs into 6.Nc4: play ...e4, ...Na5 or ...a6. After 5.Na3 a6 6.Bxc6 dxc6 7.Nc4 it's **7...Qe7** (0), found by one 1800 in four and four 2500s in five; 7...O-O? 8.Nxe5 (9).
  - Model: Artemiev - Nepomniachtchi 2020 [G19]. 5.Na3 Na5 6.Be2 a6 7.c4 c5 8.Nc2 Nc6 9.d4 cxd4 10.exd4 Nxd4 11.Nxd4 Bb4+ 12.Kf1 exd4 13.Qxd4 O-O, then ...d5, ...Re8 and ...Bf5: open files against a king on f1. Playable at every step to move 17
    (10...Qa5+ was a little better). Stop there, because 18...Qd7 was a slip.
- **4...e4: push past** (the engine's first choice; not a move he has memorised). The pawn leaves the b2 bishop's sights and takes f3 and d3 from White, who needs a move or two to attack it.
  - **What the space is for.** After 5.Ne2 a6 6.Bxc6 take back with the **d**-pawn, which opens the c8 bishop and the d-file. Then 7.Ng3 **h5!** 8.Nc3 Bg4 9.f3 exf3 10.gxf3 h4 11.Nf1 Bh5 12.Qe2 Qd7 13.d3 O-O-O 14.O-O-O Nd5: every move of that holds up (0-3 each).
    Granda - Naroditsky 2015 and Rapport - Saric 2017 (both drawn) show the set-up; in Nakamura - Vidit 2021 (drawn) White answered with f3 and castled long too [G26]. Karjakin - Vidit 2018 was a clean win [G20], and it shows what Black gets when White does break e4: 5.Bxc6 dxc6 6.f3 Bd6 7.Nc3 Qe7 8.fxe4 Nxe4 9.Nf3 Nxc3 10.Bxc3 O-O 11.O-O Bg4 12.Qe2 Rae8 13.Qc4 Qe4 14.Qxe4 Rxe4 15.Nd4 Rfe8 16.Rae1 Bd7 17.h3 c5,
    two bishops and both rooks on the e-file against the e3 pawn. Nothing Black played to move 17 gives up more than 4 (18...Bxf5 was 5).
  - **What makes it harder to play.** The pawn needs looking after for the next ten moves, because White can hit it with f3, d3, Nc3 and Ng3. The move that keeps the plan going, 7...h5, is found by 2% at 1800 and 30% at 2500 (7...Qe7, 7...Bd6 and 7...Bg4 are good too, 1-3). The natural
    defender drops a piece: **7...Bf5?? 8.Nxf5**. The bishop belongs on f5 only while the knight is still on e2 (5.Bxc6 dxc6 6.Ne2 Bf5; that's the likeliest line at 1800). Karjakin and Nakamura both beat Caruana from the white side in 2017 by attacking e4, with f3 or with knights on c3 and g3.
- **4...Qe7** is a third good move with the same two ideas: 5.Nf3 e4 6.Nd4, or 5.Ne2 a6 6.Bxc6 dxc6 and ...h5.
- **4...d6** (most 1800s) lets White double the pawns and keep a target, though it's only a shade worse. The mistakes are 4...Bc5? and 4...a6?, because 5.Bxc6 dxc6 6.Bxe5 wins the pawn. Larsen beat Eley with the white side of ...d6 at Hastings 1972 [S30].
- **What the results say.** Over the board, strong players have scored better with 4...Bd6: 51% in 796 master games, against 42% in 71 with 4...e4. Online it's the other way round, for strong players (51% in 593, against 56% in 190) and at club level (49% in 86, against 54% in 23), and 4...Qe7 does best of the three there (69% in 59 strong games;
  50% in 26 over the board). Each of these gaps is about the size of chance. So the sentence for the lesson is "over the board, strong players have done better with ...Bd6, and it asks less of you", not "...e4 is worse".
- **4.Nf3**: 4...e4 5.Nd4 Nxd4 6.Bxd4, then ...d5 and ...c5 with tempo, or ...h5-h4 (Salgado - Narayanan 2019 [G21]): a pawn for activity, every Black move playable to 17 (0-3) and White a shade better. It's the best move on the board (0, against 3-4 for ...d6, ...Bd6 and ...Qe7) but no more than that in practice: 49% in 287 master games, 40% in 124 strong online ones and 53% in 58 club games.
- Received wisdom is split: ...Bd6 (chess.com titled players [S31, S32]), ...e4 (the engine), or a King's Indian-type set-up with ...d5, ...c5, ...Nf6, ...g6 (NM darkunorthodox88 [S32]).

**1.f4 Nf6 2.Nf3 c5, then ...g6, ...Bg7.** Two set-ups matter. White's commonest is **e3, b3, Bb2, Be2, O-O**; the other is **g3, Bg2, O-O, d3** heading for e4. Real results differ a lot: against the first Black has done very well (66% in 29 club games), against the second he has scored 4 to 6 points
under his rating online, at club level and above. The second is the one he needs a plan for.

*Against e3 and b3* (after 5.Bb2 O-O 6.Be2 Nc6 7.O-O) there are three real plans, level on the board, each with a game that shows moves 10 to 20:
- **...d5 and ...d4: shut the b2 bishop out.** 7...d5 8.Qe1 **d4** 9.Na3, and the question is how to keep the pawn there. **9...Nd5!** (0) looks at e3 and f4 together; ...Bf5 (0), ...Be6, ...a6 and ...Ng4 (2) are good too. **9...dxe3** (6), which four 1800s in ten play, gives the wedge away and opens the b2 bishop's
  diagonal again. (3% find ...Nd5 at 1800, 56% at 2500, so it's a good question.) After 10.Nc4 put either knight on b4, where it hits c2 (0), or play ...Qc7, ...Bd7 or ...b6 (2); ...b5, the popular move, only helps the knight on its way to e5 (5). Against 10.Bc4 play ...e6 (0) or ...a6 (2); 10...dxe3, again the popular move, gives the wedge away once more (6).
  Against 8.Ne5 take it, or play ...d4, ...Qc7 or ...Bd7 (0-1). Lagarde - Mamedov 2020 [G27] is a model only to 10.Nh4 Be6: after that Black slipped three times (11...Bd5, where 11...Bd7 was right; 15...Nde5; 16...Nxc4) and won because White did too.
- **...d6 and ...e5: open the e-file against his king.** 7...d6 8.Qe1 e5 9.fxe5 **Ng4!** (0): the knight comes back to e5 as a piece, so there's no pawn on e5 for the b2 bishop to eat. 9...dxe5, played by two 1800s in three, loses that pawn to 10.Nxe5 Nxe5 11.Bxe5, though active pieces make up for most of it (4). 9...Nd7 is as good as ...Ng4.
  After 10.Nc3 Ngxe5 11.Qg3 play 11...Bf5, 11...Re8 or 11...Nb4 (0-2). The model is the first Blatny - Bocharov game of 2004 [G28]: 11...Nb4! 12.Rac1 Nxf3+ 13.Qxf3 Nxa2 14.Ra1 Nxc3 15.Bxc3 Bxc3 16.dxc3 Qe7 17.Ra4 Be6 18.Re4 Rae8 19.h4 d5, a pawn up against broken pawns, and no Black move to 20 gives up more than 4.
  The second game is the warning, though Black won it too: 11...Be6 12.Ng5 Bd7 13.Nd5 h6 14.Ne4 f5?, and 15.d4! would have been very good for White. The lesson from the pair: hit c2 or develop a new piece; don't let White's knights come to g5 and d5 with gain of time.
- **...d5, ...b6, ...Bb7: trade the bishops on g7 and hit back when White plays d4.** 6...d5 7.O-O b6 8.Ne5 Bb7 9.Bf3, and ...e6, ...Nc6 or ...Nbd7 (0). Genocchio - Rodshtein 2008 [G29] runs to move 18 with nothing worse than 4: 9...Nc6 10.c4 e6 11.Nc3 Ne7 12.Qe1 a6 13.Rd1 Qc7 14.Ba1 Rfd8 15.Ne2 Nd7 16.Nxd7 Rxd7 17.Bxg7 Kxg7
  18.d4 dxc4, and White's d-pawn and c-file are the targets. The quietest plan, and the one that goes wrong if you never strike.

*Against g3 and d3:*
- f4 weakens the king's diagonal and leaves **e4 and e3** as holes. White's whole game is getting **e4** in; ours is stopping it
  [S34, S35, S36]. Strong forum advice is to treat it like White against the Dutch: ...d5, ...Nf6, ...g6, ...c5 [S33].
- The key moment is **...d5-d4**. A Bird specialist's study says it must come when White's pieces have just started preparing e4,
  usually as soon as the knight goes to c3; wait one move too long and e4 comes [S36]. The tools are less strict: against 7.Qe1 the waiting 7...Nc6 is just as good, because 8.e4 dxe4 9.dxe4
  **e5!** fixes the centre before e4-e5 (so ...d4 and ...e5 are two plans, and what's slow is ...b6 or ...Re8). Once the pawn is on d4, e4 is met by ...dxe3 and the e-pawn, or the
  hole on e3, is ours. Nyberg-Baranowski (7.Nc3 d4! 8.Ne4 Qb6 9.Nxf6+ exf6!, then ...Be6, ...Nb4-d5) and
  Demchenko-Pascua (...d4, ...Bg4xf3, ...Nd5) show it [G22, G23].
- **Against 7.Nc3, White's commonest move, play 7...d4 at once.** It has done better than 7...Nc6 at both levels (62% in 13 club games against 36% in 42, and 46% in 99 strong games against 41% in 91: small samples, but they agree with the study). After 7...Nc6 White gets 8.e4 in, and the game is only level: 8...d4 (0) or 8...dxe4 (2).
  8.Na4 hits c5: **8...Na6** or **8...Nbd7** (0), then ...Qa5 (3) or ...Qc7 (4, the most popular); 8...b6 (11) runs into 9.Ne5!, when the g2 bishop opens up and c6 is weak. 8.Ne4: **8...Nxe4** (0), then ...Nc6, ...Qb6 and ...e5, or 8...Qb6 (2) as in Nyberg-Baranowski. **8...b6??** (46) loses a piece to 9.Nxf6+ exf6 10.Nd2, because the g2 bishop hits a8, and c6 after that.
- **Other 7th moves**: 7.c3 (a fifth of 1800s) 7...Nc6 (0; ...b6 is 9 worse); 7.Ne5 ...Nc6, ...Ng4 or ...Nbd7 (0-1); 7.Nbd2 ...Nc6 or ...Ng4 (0), where ...d4 at once is worth less (4), because no knight on c3 gets hit. After 7.Qe1 d4 8.Na3 Nc6 9.c3, support the wedge with ...Be6 or ...Rb8 (0) and don't take on c3 (4).
- **After ...d4 the plan writes itself**: ...Nc6, ...Be6 and ...Qd7 (which also makes h3 and g4 awkward), and a knight heads for the squares the d4 pawn guards, **e3** and
  **c3**: ...Nd5-e3 in Chigaev-Alekseev 2015, ...Ne4-c3 with ...Rab8 and ...b5 in Shabalov-Robson 2017 [G30]. Both hold up move by move (to 18 and 14). In the first, note the answer to 10.h3 Qd7 11.g4: **11...h5!** 12.f5 gxf5 13.gxh5 Nd5 14.Bd2 Kh8, then ...Bf6, ...f4 and ...Ne3. White's pawns have gone forward and left his own king.
- If White gets e4-e5 and h3-g4, your knight on h6 or g4 has no squares [S36].
- Quiet ...b6 and ...Bb7 with no break lets White build Ne5, Qg3-h3 and attack: Larsen-Gligoric, Havana 1966, is the warning
  [S37].

**2.b3 g6 3.Bb2.** The one lesson is move order: **...Nf6 first**. 3...Bg7 drops the bishop's guard and loses material to
4.Bxg7. After 4.e5 Nd5 5.e6 **f6!** the b2 bishop is blind; 5...dxe6 6.Bxh8 loses a rook. Carlsen won this with Black against Aravindh
in 2015 [G24]. The same idea covers 1.e3 c5 2.b3 g6 3.Bb2 Nf6 4.Bxf6 exf6, which has a small plan of its own (...d5, ...Nc6, and
the f8 bishop).

**1.Nc3 d5 2.e4 d4** and **1.e3 c5**: small notes in the map, no lesson. **1.b4**: not in the reach data at all (below 0.08%), so
a map note: 1...e5 2.Bb2 Bxb4 3.Bxe5 Nf6, castle and play ...d5, quick development for a wing pawn (Nakamura - Swiercz, US Championship 2020, drawn: https://lichess.org/broadcast/2020-us-championship-day-4/-/vFlNLPkQ/OJuwbe0A#3). In strong online games 1...e5 has scored 56% (104) and 1...d5 54% (81).
Other map notes for 1.b3 e5 2.Bb2 Nc6, from the quick search behind `reach.json` (check before use): 3.Nf3 e4; 3.g3 h5 or ...d5; 3.c4 Nf6; 3.e3 Nf6 4.c4 d5; 4.Bb5 e4 5.d3 a6; 4.Nf3 e4 5.Nd4 h5 or ...Nxd4.

**Blackmar-Diemer, 1.d4 d5 2.e4 dxe4 3.Nc3 Nf6 4.f3 exf3 5.Nxf3.**
- What White has: open f-file, quick development, and one plan, Bc4 or Bd3, O-O, **Qe1-h4, Bh6, Ng5** or Rxf6 and mate on h7 [S39, S42].
- What people do: at 1800 nearly half play **5...Bg4**, a natural pin that gives up the bishop for a knight and
  leaves White's attack. IM pfren says it "just throws away Black's advantage" [S41b]. Losing the BDG three times in a row by taking, and feeling
  passive when declining, is how one learner describes it [S40].
- **5...g6 is the one to teach.** The g-pawn shuts the d3-h7 diagonal, the bishop covers h6 and looks at d4, the weak pawn, and the same set-up works against 5.Qxf3. Be honest about results, though: it has the best record by far in master games (73% in 84), but online it's ordinary, 45% in 144 strong games and 51% in 269 club games.
  The plan is right; what costs people is stopping halfway through it. One idea runs through every line: **the light-squared bishop takes the f3 knight, and then d4 falls.**
  - **6.Bc4 Bg7 7.O-O O-O 8.Qe1** (White's real plan: Qh4, Bh6, Ng5) 8...Nc6 9.Qh4 **Bg4!** 10.Be3 **Bxf3** 11.Rxf3 **e5!** Three people in four find 10...Bxf3. Then come two moves the player has to know, because nothing else works:
    - 12.Bg5 (White's commonest) **Qxd4+!** 13.Qxd4 exd4: queens off and two pawns up. The plan from there: 14.Nd5 Nxd5 15.Bxd5 **Ne5** (0), then ...c6, ...c5 and ...d3, using the front pawn. At 1800 nearly 60% take on d4 with something else and lose: 12...exd4?? 13.Ne4! (63) costs the queen, 12...Nxd4?? 13.Rxf6! (62) breaks the king open.
    - 12.d5 **Nd4!** (0) 13.Bxd4 exd4 14.Qxd4 Ne8 15.Qf4 Nd6. Material is level, and the g7 bishop and the d6 knight are the best pieces on the board; the threat is ...g5 and ...Nxc4. ...Na5 (11), ...e4 (16) and ...Ne7 (17) let White off, ...Nb4?? (50) loses a piece.
    - 12.Rd1 is White's best: 12...Nxd4 13.Rff1 Qd6, simply a second pawn.
    - The quieter 10...e6 is as good on the board (0) and people do a little worse with it, so it isn't a way round learning the two moves. 10...Qd7? (16) allows 11.Ne5. Fier - Garcia Palermo 2006 [G25] is sound to 11...e5.
  - **8.Bg5** (the commonest at 1800, about a third): the same answer, **8...Bg4** (0), then ...Bxf3 and ...Nc6 against d4. The likely slip is 9.h3 Bxf3 10.Qxf3? Qxd4+ and ...Qxc4, a whole bishop. 8...Nc6 (4), ...c6 and ...c5 (5) are good too.
  - **6.Bd3 Bg7 7.O-O O-O 8.Qe1**: **8...Bg4** or **8...Nc6** (0-1), and after 9.Qh4 Bg4 10.Be3, ...Bxf3 or ...Nb4, hitting the bishop that aims at your king. The quiet moves lose ground here: ...c6 (12), ...Nbd7 (13), and 9...e6 (20), which leaves the h6 square and the f6 knight to look after themselves. That fits the results: 35% in 33 club games, the worst of all these lines.
  - **6.Bg5, 6.Bf4 or 6.Be3 (one game in nine at 1800) with Qd2 and long castling**: castle, then hit first. Against 6.Bf4: 7.Qd2 O-O 8.O-O-O **c5!** (0) or ...c6 with ...b5 (1); 8...Nc6 (6) runs into 9.d5. Against 6.Be3 it's **8...Bg4** or **8...c6** (0) or ...Nd5 (1), and *not* ...c5 (about 8), because that bishop guards d4. Against 6.Bg5: 7...O-O 8.O-O-O c6 9.Bh6 Bg4. Haugen - Donnelly [G25] (8...c6 9.Kb1 a5 10.h4 h5 11.Bd3 Na6 12.Bxa6 Rxa6 13.Bh6 a4 14.a3 b5) holds at every move.
- Other good ways: **5...Bf5** (then ...c6, ...e6, and a trade on d3), which Bryan Smith calls the most popular defence [S43] and which scored as well as ...g6 in club games (52% in 167), and **5...c6**. Books disagree: Avrukh and Scheerer are quoted for
  ...c6/...Bf5 [S41b, S41c]; Wikipedia and the engine numbers put ...g6 first [S39]. **5...e6** is sound but passive, and it did worst of the common moves (38% in 749 club games).
- 3...Nf6 4.Bg5 (instead of 4.f3): a map note at most; the quick search picks 4...c6.
- **5.Qxf3 Qxd4! 6.Be3 Qg4** (or 6...Qh4+ 7.g3 Qg4) and two pawns up with queens offered. As with ...Na5, people who take without knowing this next move do worse than people who
  just develop (5...Nc6 and 5...g6 are good too). The famous trap (6...Qb4 7.O-O-O Bg4? 8.Nb5!) only
  works if you help it [S39, S41b]. After 6.Be3 Qg4 7.Qf2 see section 6: ...e5! or ...Qf5.

## 11. What learners find confusing

1. "The e5 pawn is free" (7.e5, 1.b3 e5 with Bb5). Check what the pawn was blocking before you count it.
2. Which developing move first: ...d6 or ...Nf6; ...Nc6 or ...Bg7; ...Nf6 or ...Bg7 (2.b3). In each case the reason is one square.
3. Why ...e6 is good against the Morra in other set-ups but bad in ours. (With a bishop on f8, ...Be7 covers d6.)
4. Fear of ...Kf8. People would rather block a check they don't need to.
5. When to give the pawn back. Answer from the sources: at the moment it frees a stuck piece or castles you, and **not** because
   you feel under pressure [S6, S7, S20]. The Exeter club's teaching notes put it from the other side: let White spend moves winning it back, and take development for it [S47].
6. "Trade everything when a pawn up": true for the f3 knight and queens, false for the piece plugging the c-file.
7. ...bxc6 or ...dxc6 (1.b3): towards the centre isn't the point, opening your bishops is.
8. "Taking feels losing, declining feels passive" (BDG). The answer is one plan, not one move.
9. **"The best move" and "the move I'll score with" aren't always the same here.** In a chapter about taking material this comes up again and again. People's expected results (from the tools, 1800-2500)
   after the strongest move and after a calmer one:

   | Position | strongest on the board | calmer move |
   |---|---|---|
   | 7.e5 | ...Nxe5 (level): 18-26% | **...Nh6** (also level): 47-49% |
   | 7.O-O d6 8.e5 | ...Nxe5: 30-35% | **...Nh6** (slightly worse): 42-45% |
   | 7.O-O d6 8.Ng5 | ...Ne5: 42-43% | **...Nh6** (as good): 53-56% |
   | 7.Qb3 | **...Na5**: 38-41% | ...e6 (an inaccuracy): 38-49% |
   | BDG 5.Qxf3 | **...Qxd4**: 35-40% | ...Nc6 (good): 46-48% |

   Two lessons follow. Where the calm move is as good, teach the calm move (...Nh6, three times). Where the strong move really is stronger (...Na5, ...Qxd4), the lesson
   must carry the player through the next three or four moves, because that's where people fall over.

## 12. Where the sources disagree

- **Is ...g6 good against the Morra?** Yes: MNb (with 7.e5 reservations), Ben Hague, Glenn Snow, TopNotch 2020, Craig Evans, pfren
  [S1, S2, S4, S5, S6]. No or doubtful: Losetowin, Dji, Klick, Langrock (who makes 7.e5 the main line) [S1, S2, S3, S10], and Bryan Smith, who grants a safe
  king but says the g7 bishop never quite shakes off White's central pressure [S44]. The
  tools: level after 7.e5 Nh6, level to slightly better for us after 7.O-O d6 (8.e5 is what keeps it from being more). So the set-up is sound **if** you know ...Nh6 and ...d6.
- **7.e5 Nxe5 or Nh6?** Both appear in books and studies [S7, S10]. The tools call them equal; people's results don't (section 11, point 9). Teach ...Nh6.
- **...Bg4 in the Morra**: "avoid it" [S14] against "it's the point of the set-up" [S1]. Resolved by the knight on f6.
- **Take the second pawn?** Section 6.
- **Wing**: 3...d5 [S24, S28] or 3...bxa3 (Elubas: underrated [S28]). The tools side with Elubas as much as with the books: ...d5, ...e5, ...e6 and ...bxa3 are all as good.
- **1.b3**: ...Bd6, ...e4 or ...g6 systems. The tools: ...e4, ...Bd6 and ...Qe7 equal, ...d6 a shade behind. Results over the board favour ...Bd6 and online ones ...e4 and ...Qe7, all within chance (section 10).
- **1.f4 with g3**: "play ...d4 before e4 or it's too late" [S36] against the tools, which are happy to let e4 come and answer ...dxe4 and ...e5. Against 7.Nc3 the results side with the study.
- **BDG**: ...g6, ...c6, ...Bf5, or decline with ...e6/...c6, or 3...e5. On 5...Bg4, pfren says it throws the advantage away [S41b] while Bryan Smith is happy with
  6.h3 Bxf3 and a compact ...e6, ...c6, ...Nbd7, ...Be7 with the pawn [S43]. He also likes 5...e6 with an early ...c5. The tools: ...g6 and ...c6 best, ...Bf5, ...e6 and ...Nc6 good, ...Bg4
  playable (it gives up most of the advantage but not equality). So none of them is a "mistake" in a lesson. Results at club level put ...Bf5 and ...g6 in front and ...e6 clearly last.
- **Take the Morra pawn?** The engine: yes. Club results: 3...Nf6 has done better (section 1). Both are right for different people; the chapter teaches the taking and names the other.
- **How much respect does the Morra deserve?** IM Silman: very little, if you know a good line [S45]. Langrock and Bryan Smith: a real initiative [S10, S43].

## 13. What I checked, and what I didn't

**With the engine and people tools** (`coach/ask try`, `pos`, `line`): the main candidate moves of every lesson, first and second questions, the side lines 8.Ng5, 8.e5, 8.Bf4 and 9.e5 in the Morra, and the model games listed below move by move. "Points" below are winning chances given up; a plan should stay under 10.

| Position | fine as plans | mistakes |
|---|---|---|
| 7.O-O | ...d6 0, ...Nf6 6, ...Nh6 6, ...a6 8 | ...e6 23 |
| 8.Qe2 | ...Nf6, ...Bd7, ...Be6 0-1, ...a6 4 | ...Bg4 12 |
| 9.Rd1 | ...Bg4 0, ...Bd7 3, ...Nh5 4, ...Qa5 5, ...O-O 6, ...Qb6 6 | ...Qc7 9 (10.Nb5), ...Nd7 35 |
| 9.Rd1 Bg4 10.Bf4 | ...Nh5 0, ...O-O, ...Qa5, ...Bxf3 7 | ...Rc8 13 |
| 9.Rd1 Bg4 10.e5 | ...Nxe5 0 | ...dxe5 67, ...Nd7, ...Nh5 40, ...Qa5 71 |
| after 12.Qe2 | ...a6, ...Qa5, ...Rc8 0, ...Nd7, ...Qc7 2, ...Ne5, ...Qb6 3 | none |
| 7.e5 | ...Nh6 0, ...d6, ...Nxe5 1, ...e6 4 | ...Qa5 11 |
| 7.e5 Nh6 8.O-O O-O 9.Bf4 | ...d6 0, ...Nf5 2, ...Kh8 6, ...a6 8 | ...Ng4 11, ...b6 20 |
| 7.e5 Nh6 8.Bf4 d6 9.exd6 | ...Nf5 0, ...O-O 1 | ...exd6 8, ...e5 28 |
| 7.Qb3 | ...Na5 0 | ...Nh6 10, ...e6 12 |
| 8.Qb3 | ...Na5 0 | ...Nh6 10, ...e6 17 |
| 8.Ng5 | ...Ne5 0, ...Nh6 2 | ...e6 16 |
| 8.e5 | ...Nxe5 0, ...dxe5, ...Nh6 5 | ...Bg4 11 |
| 8.Bf4 / 8.Bg5 | ...Nf6 0; also 8.Bg5 h6 1 | 8.Bf4 Bg4 17, 8.Bg5 Qa5 17 |
| 8.Qe2 Nf6 9.e5 | ...dxe5 0, ...Nh5 5 | ...Ng4 10, ...Nd7 18 |
| Ivanov-Gusev after 14.Rac1 (lesson 6) | ...Qa5, ...Qb6 0, ...Rc8 1, ...a6, ...Ne5 2 | none; people score best with ...Rc8 |
| 4.Bc4 | ...cxb2 0, ...e6 5, ...Nc6 6, ...d6 7 | none |
| Through 2.Nf3 g6: 6.Bc4 | ...Nc6 0 | ...d6 8, ...Nh6 12, ...Nf6 15, ...e6 21 |
| Wing 3.a3 | ...d5 0, ...bxa3, ...e5 1, ...e6 2 | none |
| Wing 4.exd5 Qxd5 5.Nf3 | ...e5 0, ...e6 1, ...Nc6 2, ...bxa3 4 | ...Bg4 6 |
| Wing 4.e5 Nc6 5.d4 | ...Qb6, ...Qa5 0 | ...Bf5, ...bxa3 7, ...e6 9 |
| 1.b3, 4.Bb5 | ...e4 0, ...Qe7 1, ...Bd6 2, ...d6 3 | ...Bc5 10, ...a6 12 |
| 1.b3 ...e4 5.Ne2 a6 6.Bxc6 | ...dxc6 0 | ...bxc6 6 |
| 1.f4 with e3, b3, after 6.Be2 | ...Nc6 0, ...d6, ...b6, ...d5 1 | none |
| 1.f4 with g3, 7.Qe1 / 7.Nc3 | ...d4, ...Nc6 0-2 | ...b6 5-7, ...Re8 9 |
| 2.b3 g6 3.Bb2 | ...Nf6 0 | ...f6 14, ...Bg7 48 |
| BDG 5.Nxf3 | ...g6, ...c6 0, ...Nc6 3, ...Bf5, ...e6 4 | ...Bg4 6 |
| BDG 5...g6, 8.Qe1 | ...Bg4, ...Nc6 0-1, ...Bf5 4, ...c6 5 | ...c5 8 |
| BDG 5.Qxf3 | ...Qxd4 0, ...Nc6 3, ...g6 4, ...c6 6 | ...e6 10, ...Bg4 19 |
| BDG 5.Qxf3 Qxd4 6.Be3 | ...Qh4+ 0, ...Qg4 2, ...Qd8 3 | ...Qb4 10, ...Bg4 54 |
| after 12.Bg5 / 12.Bb3 | ...Ne5, ...h6 0, ...Qa5 1, ...Rc8 2, ...Nd7, ...a6 3 / ...Nd7 0, ...Rc8 1, ...a6 2, ...Qa5 4, ...Ne5 6 | none |
| his line, 12.Qe2 a6 13.Bg5 Rc8 14.Rac1 | ...h6, ...Qa5 0, ...Re8, ...b5, ...Nd7, ...Ne5 2, ...Qb6 3 | none |
| ...14...Qa5 15.Nd5 Nxd5 16.exd5 | ...Ne5 0, ...Nd4 6 | ...Nb4 41, ...Rfe8 45 |
| 5.Qd4 (after 2.Nf3 g6) | ...cxb2 0 | ...Nf6 12, ...f6 16, ...Bg7 63 |
| his line, 16...Ne5 17.Bb3 | ...Bf6 0, ...Rxc1 6, ...f6 7, ...Rce8 9 | ...Rfe8 10, ...h6 35 |
| 12...a6 and White's six 13th moves | see the table in section 3 | |
| move 15 (positions A to G) | see the table in section 3 | |
| 7.e5 Nh6 8.O-O O-O 9.Re1 | ...d6 0, ...e6 6, ...Nf5 7 | ...Ng4 11 |
| 7.Qb3 Na5 ... 13.b5 | ...Ke8 0, ...Na5 1, ...Nh6 3, ...Nxe5 4, ...Bxe5 9 | ...Nb8 20 |
| 7.Ng5 | ...Nh6 0, ...Ne5 1, ...e6 8 | none |
| 8.e5 Nxe5 9.Nxe5 Bxe5 10.Re1 | ...Bf5 0, ...Be6 1, ...Bd7, ...Nf6 2 | ...Bg7 18 |
| Wing 5.d4 Qa5 6.Bd2 | ...Bf5 0, ...a6 4, ...Qb6 5, ...e6 6, ...Bd7 8 | ...Nxd4 12 |
| 1.b3 4...Bd6 5.Nf3 | ...e4 0, ...Qe7 3, ...O-O 8 | ...a6 10 |
| 1.b3 4...Bd6 5.Na3 a6 6.Bxc6 dxc6 7.Nc4 | ...Qe7 0, ...O-O 9 | |
| 1.b3 4...e4 5.Ne2 a6 6.Bxc6 dxc6 7.Ng3 | ...h5 0, ...Qe7, ...Bd6, ...Bg4 1-3 | ...Bf5 drops a piece |
| 1.f4 with b3, 8.Qe1 d4 9.Na3 | ...Nd5, ...Bf5 0, ...Be6, ...a6, ...Ng4 2, ...Re8, ...Ne4 4, ...dxe3, ...Bg4 6, ...Qd7 7 | none |
| ...then 9...Nd5 10.Nc4 | ...Ncb4, ...Ndb4 0, ...Qc7, ...Bd7, ...b6 2, ...dxe3, ...Bf5 4, ...b5 5 | none |
| ...or 10.Bc4 | ...e6 0, ...a6, ...Nb6, ...Ndb4 2, ...Rb8, ...Bg4 3, ...dxe3 6 | none |
| 1.f4 with b3, 8.Qe1 e5 9.fxe5 | ...Ng4, ...Nd7 0, ...dxe5 4 | none |
| 1.f4 with b3, ...then 10.Nc3 Ngxe5 11.Qg3 | ...Bf5 0, ...Re8, ...Nxf3+ 1, ...Nb4, ...h6, ...a6 2, ...Be6, ...d5 4 | none |
| 1.f4 with g3, 7.Nc3 d4 8.Na4 | ...Na6, ...Nbd7 0, ...Qa5 3, ...Qc7 4, ...Nd5 7 | ...b6 11 |
| 1.f4 with g3, 7.Nc3 d4 8.Ne4 | ...Nxe4 0, ...Qb6 2, ...Nbd7 3, ...Nd5 5 | ...b6 46 |
| 1.f4 with g3, 7.Nc3 Nc6 8.e4 | ...d4 0, ...dxe4, ...Bg4 2, ...b6 4, ...e6 6 | none |
| 1.f4 with g3, 7.Nbd2 | ...Nc6, ...Ng4 0, ...Qb6 2, ...d4, ...b6 4, ...Bg4 8 | none |
| 1.f4 with g3, 7.Qe1 d4 8.Na3 Nc6 9.c3 | ...Rb8, ...Be6 0, ...Nd5, ...Re8, ...a5 2, ...dxc3 4 | none |
| BDG 5...g6 6.Bc4, 8.Bg5 | ...Bg4 0, ...Nc6 4, ...c6, ...c5 5, ...Nbd7, ...Bf5 7 | none |
| BDG 5...g6 6.Bc4, 8.Qe1 Nc6 9.Qh4 Bg4 10.Be3 | ...e6 0, ...Bxf3 2, ...Nb4 6, ...Na5 7 | ...Qd7 16 |
| ...then 10...Bxf3 11.Rxf3 e5 12.Bg5 | ...Qxd4+ 0 | ...e4 26, ...Nxd4 62, ...exd4 63 |
| ...or 12.d5 | ...Nd4 0 | ...Na5 11, ...e4 16, ...Ne7 17, ...Nb4 50 |
| BDG 5...g6 6.Bd3, 8.Qe1 | ...Bg4 0, ...Nc6 1 | ...c5, ...c6 12, ...Nbd7 13 |
| BDG 5...g6 6.Bg5 Bg7 7.Qd2 | ...O-O 0, ...Nbd7, ...c6, ...Bg4 2, ...h6 4 | none |
| BDG 5...g6 6.Bf4 Bg7 7.Qd2 O-O 8.O-O-O | ...c5 0, ...c6 1, ...a6 2, ...Bg4 3, ...Nd5 5, ...Nc6 6 | none |
| BDG 5...g6 6.Be3 Bg7 7.Qd2 O-O 8.O-O-O | ...Bg4, ...c6 0, ...Nd5 1, ...Nc6 2, ...Nbd7 3, ...a6 4, ...c5, ...Re8 about 8 | ...b6 about 10 |
| BDG 5.Qxf3 Qxd4 6.Be3 Qg4 7.Qf2 | ...e5 0, ...Qf5 3, ...e6 7 | ...Nc6 12, ...c6 13, ...Ne4 18 |

**The player's memorised lines** (all three, walked move by move to 21, 15 and 12): nothing Black plays in them gives up more than 5. The big mistakes in them are White's: 20.Rxc8 in the main line (30), 9.Bxf7+ in the 8.Qb3 line (13), 8.Qh4 in the 5.Qd4 line (18). So a lesson has to add what happens when White plays better.

**On a board:** every line in the lesson outline and every practice position is legal and the material counts are as I say. Model games: moves, names, years and results come from downloaded game files.

**Model games walked move by move with the engine**, and how far each is sound for Black: Votava-Langier to 21, Ivanov-Gusev to the ending, AlexVerzhansky-Lookmee to 31 (two slips marked), Calistri-Pira to 20, Artemiev-Nepomniachtchi to 17, Granda-Naroditsky to 14, Karjakin-Vidit to 17,
Grabinsky-Zhigalko to 13, Blatny-Bocharov (first game) to 20, Genocchio-Rodshtein to 18, Shabalov-Robson to 14, Chigaev-Alekseev to 18, Fier-Garcia Palermo to 11, Haugen-Donnelly to 14, Aravindh-Carlsen to 13. Salgado-Narayanan is playable to 17 (nothing worse than 3), but a pawn down for activity. **Only partly sound:** Lagarde-Mamedov (to 10), Blatny-Bocharov second game (to 10).

**From the game database** (with club games, 22 December): the results by move are in section 1. Comparing plans in the quiet Morra position gave one result beyond chance out of about 14, the ...Nd7 one in section 3.

**Not checked:** the endings in lesson 6 beyond Ivanov-Gusev; 8.Qe2 after 7.e5 Nh6; 1.Nc3 and 1.e3; the rare Morra tries in section 8 apart from 7.Ng5.
No written source I found discusses 8.e5 in our move order, so that part is tools and games only.

## 14. Lesson outline (12 lessons, 15 files)

Seven Smith-Morra, five others. Lessons 3, 4 and 10 hold too much for one file and split in two (3a, 3b and so on). Seven of the fifteen are quiet positions: 3a, 3b, 6, 8, 9, 10a and 10b. Levels: 1 must know, 2 useful, 3 deeper. "Reach" is the start position's share of his games (`reach.json`, all move orders);
"to move" is how far the material goes. Order for the player: 1, 5, 2, 4a, 3a, 3b, then the others by reach, with 6, 7, 12 and 4b last. "Plans" give up under 10 points and "mistakes" 5 or more, unless I say otherwise (section 13 has the numbers). Practice positions (1A, 1B...) are in section 15.

| # | Lesson | Start | Reach | Level | To move |
|---|---|---|---|---|---|
| 1 | Where do your pieces go? | Morra after 7.O-O | 1.41% (and 0.59% with 6.Bc4 after 2.Nf3 g6) | 1 | 11 |
| 2 | The one trade that matters | after 9.Rd1 | 0.52% | 1 | 14 |
| 3a | A pawn up and nothing hanging | after 11...O-O 12.Qe2 | 0.20% | 1 | 21 |
| 3b | The files are his, the pawn is yours | positions A, B with C, and G of section 3 | from 3a | 1 | 32 |
| 4a | The free pawn that isn't | after 7.e5 | 0.77% | 1 | 20 |
| 4b | The same bait a move later | after 7.O-O d6 8.e5 | about 0.06% | 3 | 14 |
| 5 | Hit it, don't block it | after 8.Qb3, then 7.Qb3, then 8.Ng5 | 0.15% + 0.22% + 0.09% | 1 | 15 |
| 6 | Cashing in | after 13...O-O 14.Rac1 (Ivanov-Gusev) | from 2 and 3 | 2 | 30 |
| 7 | A second pawn? | after 4.Bc4; then BDG 5.Qxf3 | 0.19% + 0.09% | 2 | 14 |
| 8 | Answer the wing in the centre | 1.e4 c5 2.b4 cxb4 3.a3 | 0.43% | 1 | 13 |
| 9 | Don't let e5 become a target | 1.b3 e5 2.Bb2 Nc6 3.e3 Nf6 4.Bb5 | 0.50% | 1 | 18 |
| 10a | Three plans, one position | 1.f4 Nf6 2.Nf3 c5 3.e3 g6 4.b3 Bg7 5.Bb2 O-O 6.Be2 | 0.09% (0.81% after 2.Nf3) | 2 | 20 |
| 10b | Get there before e4 | the g3 set-up after 6.d3 O-O 7.Nc3 | 0.10% | 1 | 18 |
| 11 | Take away the attack before it starts | BDG after 5.Nxf3 | 0.17% | 1 | 18 |
| 12 | The long-diagonal move order | 2.b3 g6 3.Bb2, then 4.e5 Nd5 5.e6 | 0.38% | 2 | 13 |

**1. Where do your pieces go?** Question: White has castled and threatens nothing. What set-up, and in what order?
Plans: **...d6, ...Nf6, ...O-O, ...Bg4** (main); **7...Nf6 8.e5 Ng4!** (sharp and a little worse; shown as the thing to know, not to choose);
**7...Nh6** with ...O-O and ...d6 (playable, slower). Tempting mistake: **7...e6** (8.Nb5), the most popular move at 1800; also 7...Nf6 8.e5 with the knight to h5 or e5. A
second question from the other move order: 2.Nf3 g6 3.d4 cxd4 4.c3 dxc3 5.Nxc3 Bg7 6.Bc4, where only 6...Nc6 is good. Rule: **...d6 before
...Nf6, and leave the e-pawn at home.** Not when: your bishop is still on f8, or the c-pawn is still on c5 (practice 1B, 1C). Read step: what White has for the pawn (section 2), and accept or decline settled in two lines, with 3...Nf6 named as his own Alapin and a fair choice.

**2. The one trade that matters.** White threatens e5. Question: castle, or something else? Plans: **...Bg4 and ...Bxf3** (main; his memorised move); **...Bd7, ...O-O, ...Rc8** (sound,
slower); **9...O-O 10.e5 Ne8** (playable, but you hand the pawn back and defend). Mistakes: **9...Nd7??** 10.Bxf7+! Kxf7 11.Ng5+ and Ne6 (people play it at
every rating, more often the stronger they are), and ...Qc7 10.Nb5!. Second question, White's break after ...Bg4: **10.e5 Nxe5!** wins a pawn because the f3 knight is pinned to
the queen; 10...dxe5?? 11.Rxd8+ loses yours. Then 10.Bf4 **Nh5!**, 10.h3, and why 10.Bxf7+ fails now when it worked against 8...Bg4 (the f6 knight guards g4). *Later moves:* 10.e5 Nxe5 11.Bb5+ Nfd7 and how Black untangles two pawns up [O2]; 10.h3 leads into 3a. Rule: **find the piece that
makes their break work and trade it, or pin it.** Models: Ivanov-Gusev; leon2807-Matyunin online for 10.e5 [O2].

**3a. A pawn up and nothing hanging.** The chapter's "what now?" lesson. After 12.Qe2 White has no threat at all. His memorised move is **12...a6**, with ...Rc8 and ...Qa5 to follow, and the lesson is what those three are *for*: the pawn keeps White's knight and bishop off b5 and gets ...b5 ready,
the rook stands opposite Rac1, the queen leaves the d-file and looks at c3 and a2. Plans: **that set-up, then trades on the c-file** (main; ...Qa5 or ...Rc8 first is just as good, 0); **...b5** with a hit on the bishop, then the queen or a knight behind it (the plan most people choose);
**...Nd7 to e5, c5 or b6**, asked as two moves, with the other knight coming to d4 or b4. It's a lesson about plans, not about one move. His memorised line covers one game in six from here, but **...Rc8 is right against each of White's six usual 13th moves** and ...b5 against all but a4 (table in section 3), and at move 14 of his line six moves are within 2 points of each other. So the second question can be: White plays 13.f4, or 13.a4; does that change anything? Mistakes to show from games: ...Nd7 or ...Ne5 as a move to pass the time (12...Ne5 13.Bb3 and f4), drifting (Adams-Nunn), and an early ...e5 giving d5 away. Third question, a 12th move he hasn't memorised: 12.Bg5, where **...Ne5** hits two pieces, or
12.Bb3, where ...Nd7 and ...Nc5 comes with a hit. *Later moves:* Votava-Langier to move 21 (...a6, ...Nd7-e5, ...Nb4, ...Rc8); position E (12.Bf4) to move 16. Rule: **rook onto his file, queen off his file, and a knight moves only when you can say where it's going.**

**3b. The files are his, the pawn is yours.** The move-15 lesson. White's rooks are on c1 and d1, nothing hangs, the pawn has done nothing yet. Questions 1 and 2 start from his own 12...a6, question 3 from 12...Qa5.
Question 1 (position A, by way of 12...a6 13.Bb3 Nd7 14.Be3 Rc8 15.Rac1): **15...Na5** (main), **...Re8 and then ...Na5**, **...b5**; mistakes ...Nc5?? (queen on the d-file), ...e6 (drops d6), ...Bxc3 a move too early.
Question 2 is the memorised line, 13.Bg5 Rc8 14.Rac1 Qa5 15.Nd5: **take it**, 16.exd5, and now where does the c6 knight go? **...Ne5!** (0, memorised), and after 17.Bb3, which the trainer doesn't show, **...Bf6!**. Then the same position with White's rook still on a1 (C), where **...Nd4!** is best. *What changed is who guards c4*; section 3 has the full comparison. This pair is the best question in the chapter, so give it a step each.
Question 3 (G): White wants f4, so **...Qa6** (or the exchange sacrifice on c3). *Later moves:* the memorised line to its real end, 17.Bxe7 Rfe8 18.Bxd6 Nxc4 19.Rxc4 Qb5 20.Re1! (his trainer's 20.Rxc8 just loses the queen); then AlexVerzhansky-Lookmee to move 32, with its slips marked: trade one pair of rooks, guard d6, then use the other rook on the c-file.
Rule: **move the c6 knight when it hits something, and the c-file changes hands.**

**4a. The free pawn that isn't.** Plans: **7...Nh6** (main), **7...d6**, and 7...Nxe5 shown honestly: level on the board, and hard to hold with a walking king. Tempting: 7...e6 (not a blunder, but d6 is gone and people score badly with it). Then 8.O-O O-O: 9.Bf4, 9.Re1 and 9.Qe2 all get **9...d6!** (or 9...Nf5 10.g4 d6!). Then 8.Bf4 d6 9.exd6 **Nf5!** (or ...O-O).
Mistakes: **...exd6 with the king on e8**, waiting with 9...b6. *Later moves:* Calistri-Pira to move 20 (...Re8, ...Be6, queens off, **...Re4!**), sound at every step. Rule: **give the pawn back when it frees your pieces, not when you're scared.** Models: Calistri-Pira, Kamsky's simul game, and two short online wins [O3].

**4b. The same bait a move later.** 7.O-O d6 8.e5. Plans: **8...Nh6!** 9.exd6 **O-O** 10.dxe7 Qxe7 11.Re1 **Qc5** (main), **9...Nf5** (queens off), **8...dxe5** if you know 9.Qb3 e6 10.Rd1 **Nd4!** and 9.Qxd8+ Nxd8 10.Nb5 **Kf8!**. Mistakes: 8...Nxe5 (best on the board, a third of the points in practice; show 10.Re1 and why the bishop can't just go home),
9...exd6??, 8...Bg4?. *Later moves:* Carlsen-Nakamura 2025: ...Qc5, ...Be6, ...Qa5, ...Rad8. Rule: the same as 4a, plus **count the open file before you take towards your queen.**

**5. Hit it, don't block it.** The costliest theme here. First 8.Qb3, where it wins a piece: **...Na5**, then Bxf7+ **...Kf8**, Qd5 **...Nf6!** and 11.Qd3 **...Kxf7** 12.Ng5+ **...Ke8** 13.f4 **...Nc6** 14.Be3 **...Ng4** (all memorised, all sound; the lesson is why the king is safe on e8), or 11.Qb5 **...Bd7**, which he hasn't seen. White's better ways out are 9.Qa4+ or 9.Bb5+, and 10.Bxg8. Then 7.Qb3, where it's only a bit better: the same moves, then
11.e5 **Ng8**, 12.b4 Nc6 13.b5 **Ke8** (or ...Na5), and what Black has at the end: the bishop pair and an extra pawn against a king that has walked. Then 8.Ng5: **...Nh6** or **...Ne5**. Mistake each time: **...e6**, played by nearly everyone at every rating. Second plan to offer against 8.Qb3: when White backs out with Bb5+ or Qa4+, ...Bd7
and ...Nc6 with a normal game a pawn up. Rule: **a battery has two pieces; attack one of them.** Not when: the block shuts the bishop out for good and d6 is guarded (4.Bc4 cxb2 5.Bxb2 e6, lesson 7). The lesson has to play the line to the end (section 5 says why).

**6. Cashing in.** Plans: **...Qa5-c5 trading queens**, **...Rac8 with rooks on the c-file**, **keep queens and use the dark squares**.
Mistakes: a trade that lets a rook into the seventh; swapping the c6 knight before your rook is on c8; swapping both pairs of rooks. *Later moves:* the whole of Ivanov-Gusev from 14.Rac1 (White's 17.Na4 and rook to d7, answered by ...Rcb8 and ...Rd3xc3); Pira's ...Re4. Rule: **trade pieces, keep pawns, and keep one rook active.**

**7. A second pawn?** Four boards, one short question each. Open with one he knows: 5.Qd4 **cxb2** 6.Bxb2 **Nf6** (memorised), where the second pawn is free because the queen on d4 gets hit. 4.Bc4: **take**, then ...e6 shuts the door (refusing with 4...e6 or 4...Nc6 is playable, and club players have scored well with it). Then the two-pawns-up position after 6.Nf3: ...Nc6, ...d6 and ...Nf6 in that order, or ...a6 and ...b5; the mistake is ...Nf6 before e5 is covered (8.e5 Ng4). BDG 5.Qxf3: **take**, because 6.Be3 is met by ...Qg4 or ...Qh4+,
and then **7.Qf2 e5!**; or skip the pawn with **5...g6** (also a plan, 4 worse and easier). Mistake: 5...Bg4. The refusal to compare with: 7.e5 again, where that pawn was holding a door shut for you. *Later moves:* two pawns up, give one back to finish developing. Rule: **take it if one move closes the door, or if the capturing piece comes back with tempo.**

**8. Answer the wing in the centre.** Plans: **3...d5**, **3...e5**, and **3...bxa3** as the patient alternative (as good, a different game). Then 5.Nf3: **...e5** or **...e6** and why not ...Bg4. Then 4.e5 Nc6 5.d4:
**...Qa5 or ...Qb6**, and after 6.Bd2 **...Bf5**. Mistakes: 5...e6 and 5...Bf5 there, which are natural and let White open the a-file with gain of time. *Later moves:* Grabinsky-Zhigalko to move 13 (...Nf6, ...Nc6, ...Be7, ...Nxb4, ...Qd8, ...b6, ...Bb7) as the quiet way to keep the pawn; with ...e5, mind the queen: 12.d3 Qd5, not ...Qg6??. Rule: **meet a wing pawn with a centre pawn.**

**9. Don't let e5 become a target.** Plans: **4...Bd6** and **4...e4** as equals, with the plain statement that strong players have done better over the board with ...Bd6 and why ...e4 asks more of you (section 10); **4...Qe7**; 4...d6 is acceptable but leaves the target.
Mistakes: **4...Bc5?** and **4...a6?**, which drop the pawn to Bxc6 and Bxe5. Then two follow-ups: 4...Bd6 5.Nf3 or 5.Na3 (don't castle yet: ...e4, ...Qe7 or ...Na5), and after 4...e4 5.Ne2 a6 6.Bxc6 which way to recapture, then 7.Ng3 **h5!** (7...Bf5?? 8.Nxf5). *Later moves:* Artemiev-Nepomniachtchi to 17 for ...Bd6 (...Na5, ...c5, open files against a king on f1);
Granda-Naroditsky to 14 for ...e4 (...h5-h4, ...Bg4-h5, ...Qd7, long castling, ...Nd5); Karjakin-Vidit to 17, where White hits e4 with f3 and Black gets both rooks on the e-file against the e3 pawn. Rule: **a pawn attacked by a bishop is answered by moving it or by a piece that wants to stand there anyway.**

**10a. Three plans, one position.** e3, b3, Bb2, Be2. A lesson about choosing: **...Nc6, ...d5, ...d4** (shut the bishop out), **...d6 and ...e5** (open the e-file at the king), **...d5, ...b6,
...Bb7** (quiet), all level. Second question after 8.Qe1 d4 9.Na3: how do you keep the wedge? **...Nd5**, ...Bf5; the mistake is ...dxe3. Third, after 8.Qe1 e5 9.fxe5: **...Ng4!**, and the mistake ...dxe5. *Later moves:* the first Blatny-Bocharov game to move 20 and Genocchio-Rodshtein to 18. Rule: **f4 has left e3 and e4 behind; put a pawn
or a knight there before White fixes it.**

**10b. Get there before e4.** g3, Bg2, O-O, d3, and now 7.Nc3: **7...d4!** 8.Na4 (**...Na6** or **...Nbd7** guard c5) or 8.Ne4 (**...Nxe4** and ...Nc6, or **...Qb6** as in Nyberg-Baranowski; 8...b6?? 9.Nxf6+ exf6 10.Nd2 wins a piece for White). Then 7.Qe1: **...d4** or **...Nc6** with 8.e4 dxe4 9.dxe4 **e5!**. Not when: White's knight went to d2 (7.Nbd2), because then ...d4 hits nothing (...Nc6 first; practice 10H). Mistake: slow moves (...b6, ...Re8) until White has e4-e5.
*Later moves:* ...Nc6, ...Be6, ...Qd7, then a knight to e3 or c3: Shabalov-Robson to 14 (...Rab8, ...b5) and Chigaev-Alekseev to 18 (11.g4 **h5!** 12.f5 gxf5, ...Nd5, ...f4, ...Ne3), both sound at every step for Black. Rule: **push past a knight, and its old squares are yours.**

**11. Take away the attack before it starts.** Plans: **5...g6** (main), **5...Bf5**, **5...c6**. Tempting: 5...Bg4 (playable, but it gives White the bishops and an attack; section 12) and 5...e6 (passive, and the worst results).
Then the Qe1-h4 position: **...Nc6, ...Bg4, ...Bxf3, ...e5**, and the two moves that must be known: 12.Bg5 **Qxd4+!**, 12.d5 **Nd4!**. Third question, long castling: against Bf4 **...c5**, against Be3 or Bg5 **...Bg4** or **...c6** (then ...b5 and ...a5). *Later moves:* the ending after 12...Qxd4+ (15...Ne5, ...c6, ...c5, ...d3), and Haugen-Donnelly to 14. Rule: **spend your first moves on their attacking square, then take their weak pawn.** Models: Fier-Garcia Palermo to 11, Haugen-Donnelly.

**12. The long-diagonal move order.** Plans: **3...Nf6**; then 4.e5 Nd5 (not ...Nh5); then 5.e6 **f6!**. Mistakes: 3...Bg7 (a bishop and a rook), 3...f6, 5...dxe6. *Later moves:* Aravindh-Carlsen 2015: 6.exd7+ Qxd7 7.Nc3 Nc6 8.Bb5 Nc7 9.Bxc6 Qxc6 10.Qf3 Bd7 11.O-O-O e5 12.Qxc6 Bxc6 13.f3 Ne6, sound throughout: two bishops and the centre. Rule: **when both
bishops share a diagonal, the first piece to block it decides who suffers.** Only one good move at each step, so it's a short lesson; it could be merged into 9 if the chapter needs trimming.

Not given a lesson, but wanted in the plan maps: 8.h3, 8.Bf4 (9.e5 Nh5!), 8.Bg5, 9.e5, 9.h3, 7.Ng5, 1.e3, 1.Nc3, 1.b4.

## 15. Practice positions (checked)

Real positions with the lesson's idea in another setting, each looked at with `ask pos`. The number after a move is what it gives up; moves in bold deserve full marks, so they all go in `answers`. "Rule off" marks positions where the lesson's usual rule is wrong and something else is right.
None of them comes from the lessons' own lines (10H is a side line of one). Puzzle links are Lichess training pages; game links open at the position.

| Id | Position | Answers | Why it fits |
|---|---|---|---|
| 1A | White to move (colours reversed, White is a pawn up): `r1bq1rk1/pp3pp1/2n2n1p/2b1p3/8/2N2NP1/PP1PPPBP/R1BQ1RK1 w - - 0 9` | **d3** 0, **Na4** 1; a3 4, e3 5 | The same pawns with colours reversed and you're the one who is a pawn up: d3 covers e4 and lets the c1 bishop out. (a3 and e3 are slower.) NewLife2023 - MassterofMayhem, https://lichess.org/xbryYRtN#16 |
| 1B | Black, **rule off**: `r1bqk1nr/pp1pppbp/2n3p1/2p5/2B1PP2/2N2N2/PPPP2PP/R1BQK2R b KQkq - 3 5` | **...e6** 0; ...d6, ...a6 3, ...Nd4 4, ...Nf6 6 | Grand Prix Attack: here ...e6 is right, because the c5 pawn and ...Nge7 look after d5 and d6, and ...d5 is coming. Same bishop on c4, other answer. (A standard opening position, no single game) |
| 1C | Black, **rule off**: `r1bqkb1r/pp1p1ppp/2n1pn2/8/2B1P3/2N2N2/PP3PPP/R1BQ1RK1 b kq - 3 7` | **...d6** 0, **...Nxe4** 0 (then 8.Nxe4 d5); ...a6 3, ...Be7, ...Ng4 5, ...Bb4 6, ...d5 7, ...Qc7 8, ...Bc5 9 | The Morra with ...e6 and the bishop still on f8, where the e-pawn may move. What stays true is the other half of the rule: ...d6 before White's e5. 10-17% find it at 1800-2000; 40% play ...Be7 and meet 8.e5. platinumcrown - DeutcheArtist3000, https://lichess.org/game/NnjhchI8/black#13 |
| 2A | Black: `r2qr1k1/1bpn1ppp/p4n2/1p2P3/1P6/P2BPN2/3BQPPP/R4RK1 b - - 0 14` | **...Bxf3** only | e5 has just hit the f6 knight. Trade its defender first, and then ...Nxe5 comes with a hit on d3. 88% of 1800s take at once with ...Nxe5?? https://lichess.org/training/WvzCI |
| 2B | Black: `r2q1rk1/1b1nbppp/pp2p3/2P1B2n/2B5/2N1PN2/PP2QPPP/2R2RK1 b - - 0 13` | **...Bxf3** only (34-60% find it) | The f3 knight guards the bishop on e5: trade it and the bishop falls. https://lichess.org/training/735IR |
| 2C | Black: `rn2kb1r/pp2pppp/2p2n2/q5B1/3P2b1/2N2N2/PPP1BPPP/R2QK2R b KQkq - 0 7` | **...Bxf3** only | The same trade wins a piece here; if you wait, Ne5 comes. Easy (83-90%), a good first one. https://lichess.org/training/HEfMs |
| 2D | Black, **rule off**: `r1bqkbnr/pp2pppp/2np4/8/2B1P3/2N2N2/PP3PPP/R1BQK2R b KQkq - 2 6` | **...e6** 0, **...a6** 1; ...Bd7, ...h6 3, ...Nf6 4, ...g6 6, ...Bg4 26 | The trade that works in the lesson fails here: 6...Bg4? 7.Bxf7+ Kxf7 8.Ng5+ and Qxg4, because no knight on f6 guards g4. Same trick as after 8...Bg4. (A standard opening position) |
| 3A | Black, **rule off**: `r2q1rk1/1b1nppbp/pp1p2p1/8/P1B1P3/1Q3N1P/1P3PPB/R3R1K1 b - - 3 18` | **...Nc5** 0; ...Rc8 12 | A knight goes to c5 *with a hit on the queen*; the rook move, usually fine, lets Ng5 in. Doenertello - papasi, https://lichess.org/NPwKbZmN/black#35 |
| 3B | Black: `r2q1rk1/1b2ppbp/pnnp2p1/8/4P3/1BN1BN2/PP3PPP/2RQ1RK1 b - - 6 14` | **...Na5** 0, **...Rb8** 0, **...Nd7**, **...h6** 1, **...Ne5** 2; ...Rc8 6 | Quiet, with one threat to notice (Ng5). ...Rc8 is the automatic move and the only popular one that isn't as good. megatron2 - Chu-do, https://lichess.org/V7rYk0xm/black#27 |
| 3C | Black: `r4rk1/pp2pp1p/1q1pbnp1/6P1/4P3/1BN2Q1P/PP3P2/3RR1K1 b - - 0 18` | **...Nh5** 0, **...Nd7** 2; ...Bxb3 7 | The f6 knight is hit. It wants a square with a future: h5 (for f4) or d7 (for c5). Trading on b3 first is popular and gives part of the edge back. frepricot1 - hierasousse, https://lichess.org/AAb9lKwJ/black#35 |
| 3D (3b) | Black: `2r2rk1/pp2ppbp/2np2p1/q2P4/5B2/P5PP/1n1RQPB1/N1R3K1 b - - 0 21` | **...Nd4** only (63-91%) | The pawn has taken on d5 and hits c6: the knight goes to d4 with a hit on the queen, not to e5 (20% of 1800s, 49). Bates - Palliser 2024, https://lichess.org/broadcast/4ncl-2023-2024--division-1/round-7/HpCEYjs6/hCUJOCqd#41 |
| 3E (3b) | Black: `1rbr2k1/p3ppbp/3p1np1/q2N4/4P3/1P3N1P/PB3PP1/2RQR1K1 b - - 3 16` | **...Nxd5** only | A knight has landed on d5 and looks at e7: take it. The greedy ...Qxa2 (13% at 1800) loses. Aarav Sarbalia - Noy 2025, https://lichess.org/broadcast/munich-chess-festival-2025--whitsun-open/round-4/aLpTKthf/PIjs84FZ#31 |
| 3F (3b) | Black: `3q1rk1/4ppbp/2np2p1/3P2B1/1p6/1P4P1/2Q2PBP/5RK1 b - - 0 19` | **...Ne5** 0, **...Nd4** 2; ...Na5 5 | The same choice as 3D, but now either square will do: ...Nd4 hits the queen, ...Ne5 is followed by ...h6 against the bishop. So look at what's hit, not only at the pattern. Master1970 - No_Move_Left, https://lichess.org/wtqUzcLI/black#37 |
| 4A | Black: `rnbqkbnr/pppp1ppp/8/8/2B1P3/8/PB3PPP/RN1QK1NR b KQkq - 0 5` | **...Nf6** 0, **...d5** 0, **...Nc6** 2; ...Bb4+ 3, ...d6 6, ...Qe7 13 | Danish Gambit, two pawns up and nothing developed. ...d5 gives one back and opens everything. Juanitochess - jncool68, https://lichess.org/jUuBNZAR#9 |
| 4B | Black: `r1bqk2r/ppppnppp/2n5/b7/2BPP3/5N2/P4PPP/RNBQ1RK1 b kq - 0 8` | **...d5** 0; ...O-O 3, ...Bb6 7, ...d6 23 | Evans Gambit: two pawns up, and the pawn goes back to free the pieces. Quiet moves allow Ng5. (A standard opening position) |
| 4C | Black: `r1bqnrk1/pp1pppbp/2n3p1/4P3/2B5/2N2N1P/PP3PP1/R1BQR1K1 b - - 2 10` | **...d6** 0; ...Nc7, ...a6 3, ...Qa5 5, ...e6 6, ...Qc7 9 | The Morra pawn on e5 again, from another move order, with Black castled: hit it with the d-pawn. Kos1189 - SemenPuzyrevsky, https://lichess.org/Iq16q81L/black#19 |
| 4D (4b) | Black, **rule off**: `r1bqk2r/pp1nppbp/3p1np1/1B2P3/8/2N2N2/PP3PPP/R1BQR1K1 b kq - 0 9` | **...dxe5** only; ...Ng4 36, ...Nh5 40 | Same pawn on e5, same open d-file, and this time you take: the d7 knight stands between the queens and your f6 knight is hit. Easy (89-99%), but ask *why* it's safe here. CrackHouseChess - der_Vagabund, https://lichess.org/game/VRqbFk59/black#17 |
| 4E (4b) | Black: `rnbqkb1r/pp2pppp/3p1n2/4P3/2B5/2N5/PP3PPP/R1BQK1NR b KQkq - 0 6` | **...Nfd7** 0; ...Ng4 6, ...Ng8 11, ...d5 21, ...Qc7 28, ...dxe5 40 | The classic Morra trap, and the lesson's rule at its plainest: after 6...dxe5?? 7.Bxf7+ the king has to leave the queen he was guarding. Half of 1800s take. A knight on c6 would guard her too, which is why 8...dxe5 is playable in the lesson. (A standard opening position) |
| 4F (4b) | Black: `r1b1k2r/1p2ppbp/p1np2p1/q3P3/B7/1RNQ1N1P/P4PP1/5RK1 b kq - 9 19` | **...O-O** 0; ...dxe5 4, ...b5 6, ...Bxe5 8, ...Bf5 12 | Two pawns up, king in the middle, c6 knight pinned, and a pawn on e5 asking to be taken. The pawn can wait; the king can't. People split evenly between castling, taking and ...b5. AlfilOscuro2 - DenishevM, https://lichess.org/game/8GZyB10u/black#37 |
| 5A | Black: `r2qkb1r/pppb1ppp/2n1pn2/8/2BP4/1QN1PN2/PP3PPP/R1B1K2R b KQkq - 0 7` | **...Na5** only (39-82%) | The same queen and bishop, another opening: the knight hits both. https://lichess.org/training/H6zcd |
| 5B | Black, in check: `r2qk1nr/pQ2bppp/3pb3/nB2p3/4P3/2N2N2/PP3PPP/R1B2RK1 b kq - 0 10` | **...Kf8** only; ...Bd7 86 | Step aside, don't block: the queen on b7 has no way out. 42% of 1800s block. https://lichess.org/training/z5Rgb |
| 5C | Black: `r1bqk2r/pp3ppp/3p3n/2p1b2Q/2B1P3/2N5/PPPP2PP/R1B1K2R b KQkq - 0 9` | **...Bg4** only; ...O-O 40 | Two pieces aim at f7. Hit the queen, and meet 10.Bb5+ with ...Kf8. https://lichess.org/training/nuxrH |
| 5D | Black, in check, **rule off**: `r3rn2/p1q1pkbp/2b3p1/1pP5/1P6/PQ3N1P/5PP1/1RB2RK1 b - - 1 19` | **...e6** only (87-90%); everything else loses | The bishop has already gone and the queen checks alone, so blocking with ...e6 is right and the piece is yours. A battery has two pieces; this is one. https://lichess.org/training/JmaMh |
| 6A | Black: `2r2r2/pp2ppbk/2npb1pp/q2N4/4P1P1/1P3N1P/P2Q1PB1/2RR2K1 b - - 2 17` | **...Qxd2** 0; ...Bxd5 17 | A pawn up: queens first, then ...Bxd5 and ...Nb4. The order matters. Lestanac - ChessEmpireSchool, https://lichess.org/KWK8t1as/black#33 |
| 6B | Black: `6k1/rr1npp1p/1q1p2p1/1p6/4P3/1N2QP1P/1P4P1/R3R1K1 b - - 0 27` | **...Rxa1** 0; ...Ra4, ...Qxe3+ 4, ...b4 9, ...Nc5 12 | One pair of rooks off, then the other goes to the c-file (28.Nxa1 Rc7, then ...Rc4). Konkurs_prognozov - CaroMyKing, https://lichess.org/ThBrJOAH/black#53 |
| 6C | Black: `r7/4ppkp/1p1p2p1/2q1n3/4P3/1Nr2P2/P2R1QPP/3R1K2 b - - 7 29` | **...Qxf2+** 0; ...Qc4+, ...Qc7, ...Qb5+ 4 | Queens off, and 30.Kxf2 Ra4 shows why: the rook attacks from the side. https://lichess.org/hM6lqvLI/black#57 |
| 6D | Black: `2r5/pp2ppkp/3pb1p1/4n3/4PN2/2Nq3P/PP3PP1/1R1Q2K1 b - - 1 27` | **...Qxd1+** 0; the rest 9 or more | Queens off, then 28.Rxd1 g5 takes the knight's square. Oncegood - Mginsburg, https://lichess.org/jgJKCUiy/black#53 |
| 7A | Black: `r2q1rk1/pp1nppbp/3p2p1/3N4/4P3/1B3Q1P/PP3PP1/3RR1K1 b - - 3 17` | **...Bxb2** 0; ...e6 5, ...Rc8 8, ...Ne5 12, ...Nf6 26 | A second pawn to take: the bishop comes home with 18.Ne3 Bc3 19.Re2 Bg7. limosity - yairhoff2005, https://lichess.org/zO2Q4gpY/black#33 |
| 7B | Black, **rule off**: `r3kbnr/pp1b1ppp/4p3/3pP3/3q4/2NB4/PP3PPP/R1BQ1RK1 b kq - 2 10` | **...a6** 0; ...Qb6 4, ...Qxe5 6, ...Ne7 10, ...Bb4 16 | Milner-Barry Gambit: 72% of 1800s take the second pawn, and Re1 and Nb5 follow with gain of time. Close the door first. Saikbro - Sanimgreen, https://lichess.org/XWSohqBL#19 |
| 7C | Black, **rule off**: `r1bqk1nr/pppp1ppp/2n5/b7/2BpP3/2P2N2/P4PPP/RNBQ1RK1 b kq - 1 7` | **...Nge7** 0, **...Nf6** 0; ...Bb6, ...d6, ...d3 4, ...dxc3 6 | Evans Gambit: another pawn is on offer (41% of 1800s take it), but no single move shuts the door on f7 afterwards. Develop. (A standard opening position) |
| 8A | Black: `rnbqk1nr/pp1pppbp/6p1/8/1P2P3/2N5/2PP1PPP/R1BQKBNR b KQkq - 0 5` | **...d5** 0; ...d6 3, ...Nc6, ...a5, ...a6 5, ...Nf6 9, ...e6 11 | White has spent his moves on the wing: hit the centre at once. 2-14% find it. JoeAssaad - hierasousse, https://lichess.org/0gi6B9dK/black#9 |
| 8B | Black: `rnbqk2r/pp1pppbp/5np1/8/1P2P3/2N5/2PP1PPP/1RBQKBNR b Kkq - 2 6` | **...d5** 0, **...O-O** 2; ...d6, ...a5 3, ...Nc6 5, ...a6 7 | The same one move later, with e5 threatened: 6...d5 7.e5 Ne4. zloyRW - RadosCal, https://lichess.org/WOlKiuO0/black#11 |
| 8C | Black: `rn1q1rk1/pp2bppp/2pp1nb1/8/1PPPN3/P3P1N1/1BQ2PPP/R3KB1R b KQ - 0 11` | **...Nxe4** only (then 12.Nxe4 d5); ...d5 at once 45 | The centre break needs the right order: half of 1800s push first and lose it. https://lichess.org/training/Ecu2j |
| 9A | White to move (colours reversed): `rn1qkb1r/pbpp1ppp/1p2pn2/8/4PP2/2N2N2/PPPP2PP/R1BQKB1R w KQkq - 2 5` | **e5** 0; d3 3, Bd3 4, Qe2 5, d4 14, Bc4 16 | A bishop on the long diagonal hits your e-pawn: push past it, with a hit on the knight. Bierblitz - b31b6Consultant, https://lichess.org/kY6jcV5W#8 |
| 9B | Black: `r1bqk2r/pp1nnppp/2p2b2/4p3/8/1P1BPN2/PBPP2PP/RN2QRK1 b kq - 0 9` | **...e4** only (7-38%); ...O-O 45 | Your f6 bishop faces his: pushing the pawn uncovers it and hits two pieces. https://lichess.org/training/3VdLs |
| 9C | Black: `r1bqkbnr/1pp2ppp/p1p5/4p3/4P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 1 5` | **...f6** 0, **...Qf6** 0, **...Bg4**, **...Qd6** 1, **...Bd6** 2; ...Nf6 14 | Exchange Ruy Lopez: the c6 knight has gone and e5 is loose. Five good ways to look after it and one natural developing move that doesn't. (A standard opening position) |
| 9D | White to move (colours reversed), **rule off**: `rn1qkbnr/pbpp1ppp/1p2p3/8/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 0 4` | **d4** 0, **a3**, **h4** 2; Bc4, g3 3, d3, Be2 4, Bd3 5, Bb5 6 | The partner of 9A. The same bishop looks at e4, but there's no knight on f6 to hit, so pushing on gains nothing (about 5 worse): guard by building the centre. Yeoh - Ipatov 2026, where 4.e5 was played, https://lichess.org/broadcast/fide-world-team-rapid-blitz-chess-championships-2026-rapid-matches-11/round-5/n2QqIc42/PAaDseIa#6 |
| 10A (10a) | Black: `r4rk1/pp1qppbp/2n2np1/2pp4/5P2/1P1PPN2/PBP1Q1PP/RN3RK1 b - - 0 10` | **...d4** 0; ...Qc7 4, ...Rac8 6, ...Rfe8, ...Rad8 8 | The same shut-out one move later: 11.e4 Ng4 and the knight goes to e3. 13% find it at 1800, 53% at 2500. Germanovs - Atoyan 2026, https://lichess.org/broadcast/fide-world-youth-chess-championships-2026-o18/round-10/mE9onEOO/zqWP7yUv#19 |
| 10B (10a) | Black: `r5k1/2pr2pp/1p1bpp2/p4n2/P3PP2/1P3N2/1BP3PP/4RRK1 b - - 0 18` | **...Bc5+** only (then 19.Kh1 Ne3) | f4 has opened g1-a7 and left e3 behind. https://lichess.org/training/LJFB4 |
| 10C (10a) | Black: `2rq1rk1/pb3ppp/1p2pb2/2pn4/2P2P2/3P2P1/PP1N2BP/R1BQR1K1 b - - 0 14` | **...Bd4+** only (then 15.Kh1 Ne3) | The same two holes with more pieces on. https://lichess.org/training/xo6V5 |
| 10D (10a) | Black, **rule off**: `r2q1rk1/pp3ppp/2bbpn2/2ppN3/5P2/1P1PP3/PBP3PP/RN1Q1RK1 b - - 0 10` | **...Be8** 0, **...Nd7** 2; ...Rc8 3, ...Bxe5 4, ...d4 13 | White has the same f4, b3, Bb2 and e3, but this time ...d4 is wrong: 11.Nxc6 bxc6 12.e4 doubles your pawns, closes the centre and leaves c4 to his knight. With a knight on c6 and a bishop on g7 it works; with a bishop on c6 under attack it doesn't. D'Costa - Kilic 2025, where it was played, https://lichess.org/broadcast/european-rapid--blitz-chess-championships-2025--blitz/round-11/47uYgIXh/hHLQAHxL#19 |
| 10E (10b) | White to move (colours reversed): `r1bq1rk1/ppp3bp/2nppnp1/5p2/2PP4/2N2NP1/PP2PPBP/R1BQR1K1 w - - 2 9` | **d5** 0; Ng5 4, e4, Bf4 5, Be3, b3 6, Bg5 7, a3 8 | A Dutch with ...g6: Black wants ...e5, so push past the c6 knight first, hitting it and the e6 pawn at once. 11-24% find it, most play e4. Giri - Nepomniachtchi, blitz 2024, https://lichess.org/broadcast/superunited-croatia-2024--blitz/round-15/nWhK4IZ7/Cax1HvL0#16 |
| 10F (10b) | White to move (colours reversed): `r1bq1rk1/pppnp1bp/3p1np1/3P1p2/2P5/5NP1/PP2PPBP/RNBQ1RK1 w - - 1 8` | **Nc3**, **b3** 0, **Nd4**, **Qc2**, **Be3** 1, **Ng5** 2; Bg5 6 | The pawn is already on d5. Ask "which square do you want?" and only then "which move?": e6, the hole ...f5 left behind, so a knight goes to d4 now or a move later. Yuriy_Ayrapetyan - MassterofMayhem, https://lichess.org/game/RfpBTIj2#14 |
| 10G (10b) | White to move (colours reversed): `r1bq1rk1/1pp1p1bp/p1np2p1/5p1n/2PP4/2N1BNP1/PP2PPBP/R2Q1RK1 w - - 0 10` | **d5**, **Qc1** 0, **Qd2**, **Ng5** 2; Nd5 6, Rc1 7, Bg5 8, a3 9 | Past the knight again, and look at the follow-up: 10.d5 Ne5 11.Nxe5 Bxe5 12.c5, a second pawn going the same way. Slow moves give Black ...f4 with a hit on the e3 bishop. Mamedyarov - Lanka 2025 (1-0), https://lichess.org/broadcast/austrian-bundesliga-202425/round-8/fvXBk4R0/HdJkCItT#18 |
| 10H (10b) | Black, **rule off**: `rnbq1rk1/pp2ppbp/5np1/2pp4/5P2/3P1NP1/PPPNP1BP/R1BQ1RK1 b - - 2 7` | **...Nc6**, **...Ng4** 0, **...Qb6** 2; ...b6, ...d4 4, ...Bg4 8 | Our own opening with the knight on d2 (7.Nbd2). Now ...d4 hits nothing, so there's no hurry: develop with ...Nc6, and ...e5 can come next (8.Re1 e5). At 2200-2500 a quarter to a third push from habit. (No single game) |
| 11A | Black: `r2q1rk1/ppp1ppbp/2n2np1/8/2BP2b1/2N1BN2/PPP2PPP/R2QR1K1 b - - 11 10` | **...Bxf3** 0, **...e6** 2; ...Qd7, ...Qd6 3, ...a6 5, ...e5 15 | The Blackmar-Diemer idea with a pawn still on f2: take the knight, then d4 (11.Qxf3 Nxd4). gmtal2026 - junglebook1, https://lichess.org/a7xA4pgz/black#19 |
| 11B | Black: `r2qk2r/pp2bppp/2n2n2/2pb4/3P4/2NBBN2/PP3PPP/R2Q1RK1 b kq - 0 10` | **...Bxf3** only (then 11.Qxf3 cxd4) | The same two moves from another opening; ...cxd4 at once is 37 worse. https://lichess.org/training/GQJKR |
| 11C | Black: `r1bqr1k1/ppp1bppp/4pnn1/6B1/3P4/2NB1N1Q/PPP3PP/3R1RK1 b - - 17 14` | **...e5** 0; ...Rf8, ...b6 5, ...c5 6, ...Nd5, ...Nf8 9, ...c6 12, ...h6 30 | White's queen, two bishops and rook all point at your king. The centre break uncovers the c8 bishop against h3 and hits d4: the attack loses its turn. Tsalko_vadim - Chess_burg66, https://lichess.org/knKkucYE/black#27 |
| 12A | Black: `r1bqk2r/pp1pppbp/2n1P1p1/2p5/8/1PB2N2/P1PP1PPP/R2QKB1R b KQkq - 0 8` | **...f6** 0, **...O-O** 0, **...Bf6** 2; ...Bxc3 14, ...dxe6, ...fxe6 46 | The same e6 pawn and the same threat to h8, one step on: here castling also does it. calito1969 - benkonian, https://lichess.org/G5X0Z5re/black#15 |
| 12B | Black, **rule off**: `r1bq1rk1/6bp/2pp2p1/p1n1pP2/5PP1/1P3QP1/PBP1N1B1/R4RK1 b - - 0 16` | **...e4** only (then 17.Qe3 Bxb2) | Two bishops on one diagonal: this time you open it, with gain of time on the queen. https://lichess.org/training/gUi86 |
| 12C | Black: `rnbqk2r/pp1pppbp/4P1p1/2p5/1n6/NP3Q2/PBPP1PPP/R3KBNR b KQkq - 0 7` | **...O-O** 0, **...f6** 0; ...Bf6 10, ...dxe6, ...Nxc2+ 42, ...fxe6 45, ...Bxb2 53 | The e6 pawn once more, with a queen on f3: 7...Bxb2 is mate on f7, and a third of 1800s play it. Look at what the pawn attacks before you take the bishop. Korpa - Kazakouski 2026 (0-1), https://lichess.org/broadcast/italian-team-championship-2026--group-a/round-1/uzlbhyaf/JPyLiAMo#13 |

## 16. Sources

Smith-Morra:
- [S1] ChessPub forum, "best line to fight the Smith-Morra": https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1266964341/all
- [S2] ChessPub, "Smith-Morra" (asks about our exact move order): https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1046367840/all
- [S3] ChessPub, third Morra thread: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1116980312/all
- [S4] ChessPub 2020 thread (6.h4; 8.Bf4 O-O 9.h3): https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1589134642/all
- [S5] ChessPub (Craig Evans on why ...g6): http://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1133152533
- [S6] chess.com forum, IM pfren on 7.e5 Nh6: https://www.chess.com/forum/view/chess-openings/how-do-i-counter-the-smith-morra-gambit?page=2
- [S7] Lichess study by IllCom, Hyperaccelerated Dragon: https://lichess.org/study/JYNtexbe
- [S8] Lichess studies by TonyRo and another author: https://lichess.org/study/FJYg9OJ1 , https://lichess.org/study/HC67RquY
- [S9] US Chess, Elijah Logozar: https://new.uschess.org/theory/bust-smith-morra-gambit
- [S10] Hannes Langrock, *The Modern Morra Gambit*, 2nd ed., publisher's sample chapter:
  https://static1.squarespace.com/static/5856bd64ff7c50433c3803db/t/5ac7c19588251bda133b2d0d/1523040661431/morra2excerpt.pdf
- [S11] Wikipedia, Smith-Morra Gambit: https://en.wikipedia.org/wiki/Smith%E2%80%93Morra_Gambit
- [S12] Kenilworthian blog: http://kenilworthian.blogspot.com/2012/01/smith-morra-gambit-update.html
- [S13] Chessable blog: https://www.chessable.com/blog/smith-morra/
- [S14] ChessDoctrine: https://chessdoctrine.com/chess-openings/kings-pawn/smith-morra-gambit/
- [S16] Chicago Chess Blog: https://chicagochess.blogspot.com/2012_10_07_archive.html
- [S17] chess.com forum on 4.Bc4: https://www.chess.com/forum/view/chess-openings/smith-morra-gambit---danish-variation
- [S19] chess.com, "gambits, what to do against them": https://www.chess.com/forum/view/for-beginners/gambits-what-to-do-against-them
- [S20] attackingchess.com on defending against gambits: https://www.attackingchess.com/how-to-defend-against-gambits-in-chess/
- [S21] Lichess study by PenguinBlue (White's side, credits Esserman's book): https://lichess.org/study/dfohWgXs
- [S43] GM Bryan Smith, "Defending Against Gambits": https://www.chess.com/article/view/defending-against-gambits
- [S44] "The Smith-Morra Gambit: A History, Part 2": https://www.chess.com/article/view/the-smith-morra-gambit-a-history-part-2
- [S45] IM Jeremy Silman, "Smith-Morra Gambit": https://www.chess.com/article/view/smith-morra-gambit
- [S49] GM Bryan Smith, "A Pawn Up", parts 1 and 2: https://www.chess.com/article/view/a-pawn-up-part-1 , https://www.chess.com/article/view/a-pawn-up-part-2
- [S46] hicetnunc, "Beware of the 2nd pawn offer": https://www.chess.com/blog/hicetnunc/gambit-world-5---beware-of-the-2nd-pawn-offer
- [S47] Exeter Chess Club, teaching notes on gambits and the Morra: https://exeterchessclub.org.uk/node/660
- [S48] chess.com forum, "Smith-Morra Gambit" (accept or decline at club level): https://www.chess.com/forum/view/chess-openings/smith-morra-gambit-34
- [S22] chess.com threads: https://www.chess.com/forum/view/chess-openings/the-smith-morra-gambit-accept-or-refute ,
  https://www.chess.com/forum/view/chess-openings/smith-morra-gambit6 , https://www.chess.com/forum/view/chess-openings/how-to-beat-this-annoying-gambit?page=7

Wing: [S24] https://en.wikipedia.org/wiki/Wing_Gambit , [S25] https://www.chessable.com/blog/chess-opening-basics-the-sicilian-wing-gambit/ ,
[S26] https://www.chess.com/forum/view/chess-openings/2a3-in-the-sicilian , [S27] https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1315092547 ,
[S28] https://www.chess.com/forum/view/chess-openings/1-e4-c5-2-b4

1.b3: [S29] https://www.chessable.com/blog/larsens-opening/ , [S30] https://en.wikipedia.org/wiki/Nimzowitsch%E2%80%93Larsen_Attack ,
[S31] https://www.chess.com/forum/view/chess-openings/whats-a-good-response-to-1b3 , [S32] https://www.chess.com/forum/view/chess-openings/black-against-nimzo-larsen

1.f4: [S33] https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1226622136/all , [S34] https://www.chess.com/forum/view/chess-openings/best-defense-against-birds-opening ,
[S35] https://chessdoctrine.com/chess-openings/flank/birds-opening/ , [S36] Lichess study by Aurghnost: https://lichess.org/study/Se4v5P7u ,
[S37] Cyrus Lakdawala, *The Bird's Opening: Move by Move*, publisher's extract: https://www.scacco.it/data/attachments/5646/mbm_birds_opening_extracts.pdf

Blackmar-Diemer: [S39] https://en.wikipedia.org/wiki/Blackmar%E2%80%93Diemer_Gambit , [S40] https://www.chess.com/forum/view/chess-openings/how-to-defend-against-the-notorious-blackmar-diemer-gambit ,
[S41] https://www.chess.com/forum/view/chess-openings/how-to-handle-the-blackmar-diemer-gambit , [S41b] https://www.chess.com/forum/view/chess-openings/a-defense-to-the-bblackmar--diemer ,
[S41c] https://www.chess.com/forum/view/chess-openings/blackmar-diemer-gambit10 , [S42] https://chessdoctrine.com/chess-openings/queens-pawn/blackmar-diemer-gambit/

S8, S11, S16 and S41 were background reading and aren't quoted above.

**Not available:** Reddit blocks the reader used here and Chess Stack Exchange searches returned nothing, so the discussions are from ChessPub, chess.com and Lichess. The
publisher's sample of Esserman's *Mayhem in the Morra* is no longer online (copies elsewhere are pirated and weren't used), and a few blog pages refused access.

### Model games

Moves are saved as PGN. `https://explorer.lichess.ovh/masters/pgn/<id>` returns the game for the ids given.

| Tag | Game | Why |
|---|---|---|
| G1 | Votava - Langier, World U18, Duisburg 1992, 0-1 (`c6ALhNCA`) | The knight tour: ...Nd7, ...Nde5, ...Nb4, ...Nec6 (good to move 21) |
| G2 | I. Ivanov - Gusev, Tula 2006, 0-1 (`eBVy6sTS`) | ...Nh5 against Bf4, the queen trade, the rook ending |
| G3 | Adams - Nunn, Oviedo blitz 1992, 1-0 (`ZSi7sH5j`) | Passive set-up, White gets Nd5 and the c-file |
| G4 | Calistri - Pira, Cannes 1997, 0-1 (`ljleP6Mi`) | 7.e5 Nh6 and ...d6, giving the pawn back |
| G5 | Arango - Cruz, Jamundi 2022, 0-1 (`Ys1GU5bI`) | 8.Qb3 Na5 |
| G6 | Levi - Gallagher, London 1985, 0-1 (`RCupOwFO`) | 4.Bc4 cxb2 |
| G7, G8 | Roeder - Meier 1989 (`i2h7UNMf`), Brunello - A. Zhigalko 2003 (`0jkYVvay`), both 0-1 | 8.Ng5 |
| G9 | Carlsen - Nakamura, Clutch Chess, Saint Louis 2025, draw (`dfYKaW8J`) | 8.e5 Nh6: the pawn goes back, every piece comes out |
| G31 | Bovary - Maceda, online 2024, 0-1 (`yet33qbf`); Duijker - Plukkel, Hoogeveen 2024, draw (`vFCsP0Na`) | 8.e5 Nxe5 and the exchange: one win, one perpetual check |
| G10, G11 | Zelic - Cebalo 1995, 1-0 (https://lichess.org/1hHP5gPt); Z. Topalovic - Cebalo 1995, 0-1 (`6cL0EaVM`) | 7...Nxe5: same line, two results |
| G12 | Junge - Glienke 1989, 1-0 (`7zwKl9DT`) | Passive play after 7...Nh6 |
| G13 | Hardarson - Bjornsson 1998, 1-0 (`shlhM4MM`); Dongre - Muralidharan 1997, 0-1 (`QlV7Foix`) | 9.e5: ...Ng4 loses, ...dxe5 is right |
| G14, G15 | Grabinsky - S. Zhigalko 2005 (`TIZjbETT`), Chulivska - Vorobiov 2010 (`MprgnHiS`), both 0-1 | Wing Gambit with ...e6 |
| G16, G17 | Haritver - Gligoric 1978 (`Dn1UWJEB`), Manolov - V. Georgiev 1999 (`52vFmXJZ`), both 0-1 | Wing Gambit with e5: ...Qb6; ...Bg4 |
| G18 | Mamedyarov - Kotronias, Calvia 2004, 0-1 (`zMHaCXrJ`) | 2.a3 g6 3.b4 Bg7 4.c3 d5 |
| G19 | Artemiev - Nepomniachtchi, online 2020, 0-1 (`yQj9ZSJY`) | 1.b3 ...Bd6, ...Na5, ...c5 (sound to move 17) |
| G20 | Karjakin - Vidit, Kolkata blitz 2018, 0-1 (`Lq6aI30T`) | 1.b3 ...e4, the e-file and the two bishops (sound to move 17) |
| G21 | Salgado - Narayanan, online 2019, 0-1 (`AXA4lWKp`) | 1.b3 with Nf3: ...e4, ...h5-h4-h3, a pawn for activity (playable to move 17) |
| G22, G23 | Nyberg - Baranowski, corr. 2010 (`9xORfxbQ`), Demchenko - Pascua 2014 (`8Y6PAmOP`), both 0-1 | 1.f4 with ...d4 |
| G24 | Aravindh - Carlsen, Qatar 2015, 0-1 (`mJwz6VQz`) | 2.b3: 5.e6 f6 |
| G25 | Haugen - Donnelly, corr. 2008 (`iFYywHQz`); Fier - Garcia Palermo 2006 (`CP0c2Pej`), both 0-1 | BDG with ...g6: long castling (sound to move 14), Qe1-h4 (sound to move 11) |
| G26 | Granda - Naroditsky 2015 (`GMQ23Umt`), Rapport - Saric 2017 (`WJKUdYEg`), Nakamura - Vidit 2021 (`jw4fliTB`), all drawn | 1.b3 after ...e4, ...a6, ...dxc6: ...h5, ...O-O-O |
| G27 | Lagarde - Mamedov 2020, 0-1 (`o1FEqqn8`) | 1.f4 with b3: ...d5-d4 (a model to move 10 only) |
| G28 | Blatny - Bocharov 2004, two games, both 0-1 (`zVubkTmO`, `zlhYTTvL`) | 1.f4 with b3: ...d6 and ...e5; the first is the model (to move 20), the second the warning |
| G29 | Genocchio - Rodshtein 2008, 0-1 (`fECLDiQt`) | 1.f4 with b3: ...d5, ...b6, ...Bb7 |
| G30 | Shabalov - Robson 2017 (`3APoT1HQ`), Chigaev - Alekseev 2015 (`URkGwNqV`), both 0-1 | 1.f4 with g3: ...d4, ...Be6, ...Qd7, knight to c3 or e3 |
| other | Kuznetsov - Batsanin 2000, 0-1 (`5MlGzNXm`), 9...Bg4 10.Bxf7+; Kamsky's win, simul 2020 (https://lichess.org/DxAPep8C), 7.e5 Nh6 | tactics in the main line |

Online games (strong players' rated blitz, 2025, all won by Black), found with `coach/ask model`. Good for "this happens in real games", less good as models of accuracy:

| Tag | Link | What it shows |
|---|---|---|
| O1 | https://lichess.org/5iqFGY7F , https://lichess.org/rsGuzbbj | The quiet position of lesson 3: ...Nd7-c5 and ...Nd4; ...Qa5, ...Rfc8, ...Ne5 and an ending won a pawn up |
| O2 | https://lichess.org/Rt7ne9pS | 9...Bg4 10.e5 Nxe5 11.Bb5+ Nfd7 |
| O3 | https://lichess.org/zqgag4dM , https://lichess.org/yrhtNuqv , https://lichess.org/PnHk59ny | 7.e5 Nh6 8.O-O O-O 9.Bf4 d6 |
| O3b | https://lichess.org/ku2OUMRH , https://lichess.org/1DBPES22 | 7.e5 Nh6 8.Bf4 d6 9.exd6 O-O |
| O4 | https://lichess.org/hvoU8nop | 8.Ng5 Nh6 |
| O5 | https://lichess.org/WrSH5pgG | 8.e5 dxe5 9.Qb3 e6 10.Rd1 Nd4 |
| O6 | https://lichess.org/w4HgkB8Q , https://lichess.org/0pEycOz7 | 7.Qb3 Na5 8.Bxf7+ Kf8 9.Qd5 Nf6: how the king gets away (the second has ...Nc4 against b4) |
| O7 | https://lichess.org/bemRB3aA , https://lichess.org/qUs1v02k | 8.Qb3 Na5: queen for two knights; 9.Bb5+ Bd7 10.Qa4 Nc6 and a normal win |
| O8 | https://lichess.org/TSTM99vc | 4.Bc4 cxb2 |
| O9 | https://lichess.org/BZ4mjBoN , https://lichess.org/R4vEWlVM , https://lichess.org/BoK28Emk | BDG: 5.Qxf3 Qxd4 6.Be3 Qg4; ...g6 with ...Nc6 and ...Bg4; ...g6 with ...c5 |
| O10 | https://lichess.org/jzAPD69x , https://lichess.org/vuKNV5qI , https://lichess.org/6q1ZJmt4 | 1.f4 with b3 and ...d4; 1.b3 with ...e4 (two games) |
