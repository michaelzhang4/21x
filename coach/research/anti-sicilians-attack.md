# Anti-Sicilians where White attacks without d4: research

Stage 1 notes for `anti-sicilians-attack`: 3.Bc4, the Bowdler (2.Bc4), the Grand Prix (Nc3 and f4),
2.f4, 3.h4. Numbers in this file are for authors. They don't go into lesson prose.

**Progress.** Stage 1 (this file) finished 23 December 2026. Stage 2, capped by the manager at the 8 most useful lessons and then chapter.json.
**Done:** lessons 01-08 and chapter.json written; every step has passed the full engine check with 0 errors
**Next:** nothing in progress. Unwritten outline lessons (section 8): 2b, 3, 4b, 6, 7, 8, 8b, 11, 12
The other outline lessons (section 8) stay unwritten unless someone asks for them.

**How far to trust it.** Every line here has been played through for legality.

- *Reach* = `coach/data/reach.json`. "Costs" = winning-chance points people at 1800-2500 lose there on average.
- *Tool* = checked with `coach/ask try|line|pos|human`. "Gives up 7" = 7 points of winning chances (under 3 is as good
  as any move, under 6 good, over 10 an inaccuracy). *Practical* = the score Maia expects for Black between two people of
  1800/2000/2200/2500 after the move.
- *Real games* = `coach/ask games|similar`, counted again after the bigger database arrived (22 December, 21:48). Three bands: **club** = both
  players 1800-2500 online, which is your level; **2300+** = online; **masters** = over the board, both 2200+. "-8" = eight points fewer than the
  players' ratings predict. A star means under 30 games, which proves nothing. **Club and 2300+ often disagree, and for this course club counts more.**
- *Masters* = Lichess masters explorer, read 22 December 2026, as White wins / draws / Black wins.
- Everything else is somebody's opinion, linked where it's used. Many Lichess studies are club players' notes
  on titled players' videos: good for how people explain things, not proof.

## 1. What you really get

| Position | Games % | Best move (**T** = your trainer drills it) | What 2000s play instead | Costs |
|---|---|---|---|---|
| 2.Nc3 g6 3.f4 Bg7 4.Nf3 | 1.84 | ...Nc6 **T** | ...e6 23, ...d6 16 | 2.1 |
| ...and then 5.Bb5 | 0.92 | ...Nd4 **T** | ...e6 16, ...d6 14, ...a6 12 (only 45 find ...Nd4) | 3.5 |
| 2.Nf3 g6 3.Nc3 Bg7 4.Bc4 | 1.20 | ...Nc6 **T** | ...e6 30, ...d6 8 | 2.4 |
| 3.Bc4 Bg7 4.c3 | 1.21 | ...e6 **T** | ...Nc6 37, ...Nf6 10 | 1.6 |
| 3.Bc4 Bg7 4.O-O | 1.10 | ...d6 | ...Nc6 48, ...e6 32 | 0.8 |
| ...d6 5.c3 | 0.50 | ...Nf6 | ...Nc6 23 | 2.1 |
| ...Nf6 6.Re1 Nc6 7.d4 cxd4 8.cxd4 | 0.18 | ...Bg4 | ...O-O 66, ...d5 4 (25 at 2500) | 6.4 |
| 4.c3 e6 5.d4 | 0.64 | ...cxd4 **T** (82 play it), or ...d5 | ...Ne7, ...Nc6 | 1.1 |
| ...d5 6.exd5 exd5 7.Bb5+ | 0.35 | ...Bd7 | ...Nc6 33 | 2.2 |
| 4.c3 e6 5.O-O Ne7 6.d4 cxd4 7.cxd4 d5 8.exd5 | 0.09 | ...exd5 **T** | ...Nxd5 50 | 2.9 |
| 2.Bc4 e6 3.Nc3 | 0.88 | ...a6 | ...Nc6 33, ...Nf6 13 | 1.6 |
| ...a6 4.a4 | 0.47 | ...Nf6 | ...Nc6 43, ...b6 21 | 1.9 |
| ...Nf6 5.e5 | 0.08 | ...d5 | ...Ng8 55 | 3.5 |
| 2.f4 g6 3.Nf3 Bg7 4.Bc4 | 0.53 | ...e6 | ...Nc6 39, ...d6 11 | 1.2 |
| 2.f4 g6 3.Nf3 Bg7 4.c3 | 0.45 | ...d5 | ...Nc6 40, ...e6 18 | 1.3 |
| ...d5 5.e5 Nc6 6.d4 | 0.19 | ...cxd4 | ...Bg4 17 (32 at 2500) | 2.9 |
| Grand Prix 5.Bc4 e6 6.f5 | 0.11 | ...gxf5 **T** | ...Nge7 50, ...exf5 22 | 3.6 |
| 3.h4 Bg7 4.h5 | 0.36 | ...Nc6 | ...Nf6 12, ...gxh5 11 | 3.2 |

Two more, from the other Bowdler move orders: 2.Bc4 e6 3.Nf3 Nc6 4.O-O (0.14%, ...d5, costs 2.4) and 3.Nc3 a6 4.a3 b5 5.Ba2 Bb7
6.d3 (0.23%, ...g6, costs 1.4). The 4.c3 rows include games that began 3.c3 Bg7 4.Bc4.

The three dearest habits: **...e6 or ...d6 before ...Nc6** while White can still play d4 (4.Bc4) or e5 (4.f4 and Nf3); **letting White take on
c6** in the Grand Prix; **castling on autopilot** when White has just built a centre that one knight is holding up.

**What the trainer has really taught.** Only the moves in `library/hyperdragon.json` are drilled; every other "their move" in `reach.json` is Stockfish's quick choice. In this
chapter that's twelve lines, and **nothing at all on the Bowdler, on 2.f4, on 3.h4, on 3.Bc4 with castling, or on the Grand Prix with 6.O-O, 6.d3, 6.Nxd4 or 6.Bc4.** For those the
lessons are the only preparation the player gets, so never write "the move your trainer taught you" there.

| After | Drilled |
|---|---|
| 3.Bc4 Bg7 4.c3 (from 3.c3) | ...e6. **5.d4 cxd4** 6.cxd4 d5 7.exd5 exd5 8.Bb5+ Bd7 9.Bxd7+ Qxd7 10.O-O Nc6 11.Re1+ Nge7 12.Bg5 O-O or ...f6. **5.O-O Ne7** 6.d4 cxd4 7.cxd4 d5 8.exd5 exd5 9.Bb5+ Nbc6 10.Nc3 Bg4 11.h3 Bxf3 12.Qxf3 O-O, or 9...Bd7 10.Bxd7+ Qxd7. **5.Bb3 d5** 6.e5 c4 7.Bc2 Nc6 8.Qe2 f6 or ...Qc7 |
| 3.Nc3 Bg7 4.Bc4 | ...Nc6. **5.O-O** or **5.d3**: ...d6, ...e6, 7.Bg5 Nge7 8.Qd2 h6 9.Bf4 g5 10.Bg3 a6 11.a4 Ng6. **5.h4 Nf6** 6.d3 d6 7.h5 Nxh5 8.Rxh5 gxh5 9.Ng5 Bg4 |
| Grand Prix, 4.Nf3 | ...Nc6. **5.Bc4 e6 6.f5 gxf5** 7.d3 Nge7 8.O-O O-O 9.Qe1 fxe4 10.dxe4 d5 11.Bd3 c4 12.Be2 d4. **5.Bb5 Nd4** 6.O-O Nh6 7.d3 a6 8.Bc4 e6 9.Nxd4 Bxd4+ 10.Kh1 b5 11.Bb3 Qh4. **5.a4 a6** 6.Bc4 e6 7.d3 Nge7 8.O-O d5 9.Bb3 O-O 10.Qe1 b6 |

The library follows one White reply a move after move five, so it leaves holes in the middle of its own lines. The worst one is in the f5 line: see lesson 8b.

**What happens in real games.** Black's score in %, then the number of games, then the difference from what the ratings predict when it's 3 or more.

| Position | Club (1800-2500) | 2300+ online | Masters |
|---|---|---|---|
| Grand Prix, 4.Nf3 | ...Nc6 50 (627), ...e6 48 (169), **...d6 41 (131, -7)** | ...Nc6 44 (419, -4), **...d6 36 (38, -16)** | ...Nc6 66* |
| 5.Bb5 | ...Nd4 51 (518), ...Nf6 53 (53, +5), ...d6 49 (122), **...e6 44 (210, -4), ...a6 43 (93, -5)** | ...Nd4 47 (522, -3), **...e6 36 (54, -9), ...d6 31 (39, -13)** | **...Nd4 63 (57, +13)** |
| ...Nd4 6.O-O | ...a6 48 (93), ...e6 48 (49, -3), ...Nxb5 44 (107, -4) | ...a6 53 (93), ...Nxb5 45 (119, -6), ...e6 44 (49, -7) | **...a6 88 (17*)**, ...Nxb5 46* |
| ...Nd4 6.Nxd4 cxd4 7.Ne2 | 46 (80, -4); ...a6 41 (37, -9) | 59 (70, +4) | |
| ...Nd4 6.Bc4 | **67 (68, +17)** | **35 (91, -11)** | 81 (8*) |
| 5.Bc4 e6 6.f5 | ...gxf5 55 (30, +4), ...Nge7 53 (75, +3), **...exf5 29 (12*)** | ...gxf5 60 (44, +9), ...Nge7 48 (157) | ...Nge7 67* |
| 6.O-O Nge7 7.d3 | ...O-O 57 (202, +8), ...d5 55 (122, +5) | ...d5 51 (51), **...O-O 39 (46, -11)** | |
| ...O-O 8.Qe1 d5 9.Bb3 | **...Nd4 57 (54, +6)**, all the rest 44 (69) | **...Nd4 56 (64, +3)**, all the rest 30 (30) | ...Nd4: 3 out of 4 |
| **Grand Prix 5.a4** | **...e6 26 (73, -22)**, ...d6 44 (63, -3), ...a6 54* | **...e6 29 (192, -16)**, ...d6 39 (107, -3), ...a6 46*, ...b6 68* | ...e6 47*, ...d6 44*, ...a6 46* |
| Nc3 and 4.Bc4 | 48 (625): ...e6 50 (196), ...Nc6 48 (324), **...Nf6 38 (34, -10)** | **57 (260, +9)** | |
| ...Nc6 5.d3 | ...e6 51 (364), ...Nf6 51 (123), ...d6 49 (162), ...a6 44 (34, -6) | ...d6 57 (69, +9), ...e6 47 (144) | |
| 3.Bc4 Bg7 4.c3 | **...d6 60 (45, +10)**, ...Nc6 50 (183), ...e6 46 (207, -4) | ...d6 50 (33, +6), ...Nc6 38 (30, -6), ...e6 36 (95, -6) | ...d6 42*, ...e6 34* |
| 3.Bc4 Bg7 4.O-O | ...e6 53 (106, +5), ...d6 51 (46, +3), ...Nc6 48 (202) | ...Nc6 41 (170, -3), ...e6 38 (46, -8) | ...d6 40*, ...Nc6 35* |
| Bowdler 3.Nc3 | ...a6 52 (1,495), ...Nc6 49 (1,039), ...g6 59 (56, +9), ...d6 41 (61, -6) | ...a6 51 (84), ...Nc6 51 (38, +3) | |
| ...a6 4.a4 | ...Nf6 55 (101, +6), ...Nc6 54 (338, +5), ...Qc7 50 (67), ...b6 49 (61), **...d5 18 (11*)** | ...Nf6 60*, ...Nc6 49 (43) | |
| ...a6 4.a3 | ...b5 53 (464, +3), ...Nc6 45 (132, -4) | | |
| Bowdler 3.Nf3 Nc6 4.O-O | 50 (1,824): ...a6 53 (415, +4), ...d5 50 (527), ...Nf6 49 (419), ...Nge7 44 (143, -5) | **39 (353, -6)**: ...a6 41, ...d5 39, ...Nf6 39 | 41 (124, -4); ...a6 49 (42, +3) |
| 2.f4 | ...d5 53 (1,158, +4), ...e6 54 (1,279, +5), ...g6 52 (1,012) | ...d5 56 (120, +5), ...g6 49 (86) | ...d5 58* |
| 2.f4 g6 3.Nf3 Bg7 4.c3 | ...d5 61 (49, +11), ...Nc6 57 (141, +8), ...d6 53 (32, +4), **...e6 42 (64, -7)** | ...d5 54* | |
| ...d5 5.e5 Nc6 6.d4 cxd4 7.cxd4 | **...Bg4 60 (131, +10)**, ...Nh6 45* | ...Bg4 39* | |
| 3.h4 | ...h5 52 (43, +3), ...Bg7 35*, ...h6 35* | ...h5 51 (143, +4), ...Nf6 50 (45, +3), ...h6 45 (39), ...Bg7 43* | |
| ...Bg7 4.h5 | **30 (22*)**: ...Nc6 54 (12*), **anything else 0 out of 10** | 50 (30) | |

Four things to take from it.
1. **...e6 on autopilot is this chapter's dearest habit.** It's right with his bishop on c4, wrong with it on b5 (14 on the board, -4 to -9 in games) and a disaster after 5.a4 (only 4 on
   the board, but -16 to -22 in games, in both online bands). There's no bishop on c4 to shut out then; the pawn only leaves d6 and f6 to e5 and Ne4.
2. **At your level the attacks everyone fears are nothing to fear.** Black does better than the ratings say in the quiet Grand Prix (57 after 6.d3, 55 after 7.d3), against the
   2.f4 chain and against most of the Bowdler.
3. **White's best tries at club level** are 5.a4 (61 for him), 6.f5 at once (54), and 3.h4 Bg7 4.h5 (few games). Castling first (43) or 6.d3 (44) does worse than 6.f5.
4. **Strong players suffer elsewhere.** Quick castling in the Bowdler and 6.Bc4 after ...Nd4 do well for White at 2300+, and not at all at your level. An older version of this
   file ranked them higher than they deserve.

**Which plans pay at your level** (`ask similar --band club`; the same pawns or the same centre, 600 to 12,000 games a row; points gained by those who carried the plan out).

| Structure | Pays | Costs | Makes no difference |
|---|---|---|---|
| 2.f4 chain after 7.cxd4 (lesson 11) | **...Bxf3 +14 (+-8), ...Bg4 +12 (+-8)** | ...f6 -10 (+-11), a hint | ...Nf5 +5 (+-8), ...Qb6 0, ...h5 +1 |
| Grand Prix after 8.Qe1 (lesson 9) | **...d5 +8 (+-5)** | ...b6 -5 (+-6), a hint | ...Nd4 +4 (+-7), ...b5 +4 (+-6), ...f5 +6 (+-6), ...Na5 -1 |
| Nc3, Bc4 and d3 (lesson 4) | **...d5 +5 (+-3)** | ...b5 -4 (+-3) | ...Bg4 +2, ...Nd4 +1, ...Nge7 0 |
| c3 and d3 (lesson 1) | | ...e5 -5 (+-4), ...d5 -6 (+-5) | ...b5-b4 +4 (+-7), ...Na5 +2, ...Bg4 +1 |
| Bowdler with ...d5 exchanged (lesson 6) | | | ...Nb4 +6 (+-7), ...Be6 +2, ...d4 -3 (+-4), ...h6 -4 (+-4) |
| Bowdler with a3 (lesson 7) | | | ...d5, ...f5, ...c4, ...Nd4, ...b4 and ...g6 all within 3 |
| He has d4 and e4 (lesson 3) | | | ...Bg4 +1, ...Bxf3 +2 |

A plan that got carried out is partly a plan that wasn't stopped, so all of these flatter the plan. I asked about 45 of them, so one or two of the smaller effects will be luck.
...Bxf3 against the chain and ...d5 in the Grand Prix are the ones to build on.

**The two ...d5 rows belong together, and the comparison is worth a paragraph in lessons 1 and 4.** The bishop stands on c4 in both. With his knight on c3, ...d5 hits two pieces and ...d4
may follow. With a pawn on c3, his rook on e1 and his knight on d2, ...d5 opens the e-file for him and d4 is covered, so people do better breaking the c3-pawn with ...b5-b4. On the board
...d5 is level both times (0 and 1). (The numbers are the tool's, the explanation is mine.)

## 2. Ideas that run through the whole chapter

**1. White has one plan, and it's slow.** The dream set-up is f4, Nf3, Nc3, Bc4, short castling and d3, then
Qe1-h4, f4-f5, Bh6 and Ng5. Rogozenko says it bites hardest when Black has already spent a move on ...d6
([sample][rogo]). Left alone it's quick enough to be frightening: in Hodgson-Ady Black castled, let the queen reach
h4, and resigned on move 16 ([Exeter club notes][exeter]). Guarding h7 isn't the cure. Opening the centre before the
pieces arrive is, and it's what losing players are told again and again: you had ...d5 and didn't play it
([Stack Exchange 22849][se22849], [200][se200], [X_PLAYER_J_X][xp3]).

**2. The c4-bishop decides where your king's knight goes.** Either shut its diagonal with ...e6 and put the knight on
e7, where it backs up ...d5, guards f5 and can't be hit by e4-e5; or hold e5 with ...d6 and put it on f6, where it
hits e4. Mixing them is how you get punished. A long chess.com thread gives Dragon players exactly this choice, and
adds: keep checking what happens if White plays a late d4 ([thread][cc-t1]). [IllCom's study][ill3] shows the crude
version, ...Nf6 with nothing stopping e5, then ...Ng4 and Bxf7+.

**3. ...d5 is the goal; three checks tell you when.**
- *Your king.* With your king on e8 and a White rook or queen on the e-file, exd5 leaves you pinned
  ([IllCom][illgp]). *Tool*: in the c3-d4 centre the same ...d5 gives up 22 with the king on e8 (exd5 and Bb5+) and 5 once
  castled. While the e-file is still shut you needn't castle first: in the Grand Prix after 7.d3, ...d5 at once is as good as castling and does
  better in real games. So "is the e-file open to him?", not "always castle first".
- *The count on d5.* White aims at it with Nc3, the bishop on b3 or a2, and Bg5 taking your f6-knight. Get ...Be6 or ...Be7
  in before you relax ([thread][cc-t1]; a sample game in [this thread][cc-7] loses d5 to exactly that). *Tool*: once Bg5 is
  there, ...h6 no longer helps: he takes on f6 and then on d5.
- *What recaptures.* If a knight on d5 can be hit by Bg5, take with the pawn.

**4. Don't hand White d4, or e5.** When White has Nf3 and Nc3 in and your b8-knight is still at home, ...e6 or ...d6 lets
him play d4 and reach a good Open Sicilian. ...Nc6 first makes d4 cost something. The mirror image of this warning is
given to Najdorf players in [Stack Exchange 18507][se18507]: move order decides whether d4 comes "for free".
In the Grand Prix there's a second and bigger reason. [Garudapura's study][garu] explains it from White's side: every square for the f1-bishop has a drawback, so 5.a4 just waits until you have shown your hand, and
once ...e6 has weakened d6 the e-pawn goes forward. Turned round, that's your rule. **...e6 invites e4-e5, and whether that's good for you depends on his bishop.** With the bishop on c4 your
...d5 or ...d6 gains time on it. Without it nothing is gained, and his knight comes to e4 with d6 and f6 in view:

| After ...e6 and e4-e5 | *Tool*, Black's chances | Club | 2300+ |
|---|---|---|---|
| 5.Bc4 e6 6.e5 | 53, and ...d6 or ...d5 is easy | 57 (73, +7) | 69* (26, +18) |
| 5.a4 e6 6.e5 | 47 | **24 (62, -23)** | **28 (189, -16)** |
| 4.Nf3 e6 5.e5 | 42 | **33 (39, -13)** | 50* (16) |
| 5.Bb5 e6 6.Bxc6 bxc6 7.e5 | ...e6 gives up 14 | 30* (10) | 33* (18) |

His plans after 5.a4 e6 6.e5, from the same study: 6...d5 7.d4 leaves you with the bad g7-bishop, and Ne2, c3 and Be3 hold the chain; 6...Nge7 7.Ne4 O-O 8.c3 comes after the c5-pawn;
6...d6 7.Bb5 Ne7 8.Ne4 dxe5 9.fxe5 O-O 10.Nf6+ and you have to give up the g7-bishop. He calls 5...a6 the clever answer, because it takes b5 away and keeps ...e6 for the moment the bishop lands on c4.
So the rule for lesson 10: answer his bishop, not the pawn on f4. He's allowed to wait, and so are you.

**5. f4-f5 is a pawn sacrifice to open the c1-bishop and the a2-g8 diagonal.** So look at what each capture opens.
...gxf5 keeps your e6-pawn, keeps the c4-bishop shut out, and half-opens the g-file for *you*. ...exf5 opens the
bishop's diagonal at your king. Both a Black-side and a White-side study say so ([IllCom][illgp], [Garudapura][garu],
who calls ...exf5 the typical mistake), and a White-side blog says the attack stands or falls on which pawn takes
([Hypnoticdemon][hypno]). *Tool*, by situation:
- *Move 6, nobody castled:* ...gxf5 0, ...Nge7 2, ...exf5 3. All playable; ...exf5 is only bad if ...fxe4?? follows, because Ng5 then
  hits f7 with everything (36).
- *Both castled, f5 on move 8:* the best answer isn't a capture at all but **...d5!** (0), then ...gxf5 (2). ...exf5 gives up 12, and it's
  what most 1800s play.
- *After ...gxf5:* castle before you do anything clever. ...O-O 0, but ...d6 16, ...fxe4 32, ...Ng6 32. Once castled, ...fxe4 is the best move.
- *Exception:* with your knight on **h6**, ...gxf5? loses to Nxd4, Nd5 and Bxh6: the knight that should guard g6 and f5 is the target.

**6. Trade the piece that attacks: the f3-knight.** It's the one heading for g5 or h4. ...Nd4 forces the question,
and with the knight goes the whole Ng5 idea ([notes on Trent's video][trent]; [notes on Andras Toth's video][toth]
call it the jump to remember: your idle queenside knight for his attacker). ...Bg4xf3 does the same job in the
3.Bc4 and 2.f4 lines.

**7. The pawn that lands on d4 is an asset.** After ...Nd4, Nxd4 cxd4 you have a pawn on White's side of the board that
takes c3 and e3 from his pieces and leaves the c1-bishop with nowhere to go. You can feed it (...d5, ...Qb6), or push
it to d3 as a temporary sacrifice so the queenside never gets out ([IllCom][illgp], [Ilic part 2][ilic2]). It does
block your g7-bishop, so White tries c3 to dissolve it ([Lord_Stronghold notes][lord]). *Tool*: the push isn't always right. It's
clearly best after 7.Ne2 a6 8.Ba4 b5 9.Bb3 (almost nobody plays it; the usual ...Bb7 gives up 10), it's a main idea after ...dxe4 in the
Bc4 lines, but straight away against a bishop still on b5 it just drops a pawn (12).

**8. Answer a kick with a kick.** e4-e5 hitting your f6-knight is met by ...d5 hitting the c4-bishop, not by going home
([thread][cc-2bc42] and most Bowdler advice). With the pawn already on d5, e5 is met by ...f6
([IllCom][illgp]: 9.e5 f6 10.exf6 Rxf6 and ...Nf5). **First look at what exf6 hits.** In the Bowdler your bishop is still on f8, so 6.exf6 dxc4 7.fxg7 Bxg7 is
level. With the bishop already on g7 (3.Bc4 Bg7 4.c3 Nf6 5.e5) the same ...d5 loses a piece (*tool*: 24), and the knight has to move, to g4 or back to g8.

**9. Once White has both f4 and e5, f5 is yours.** No white pawn can challenge a piece there except by g4. In the notes
on Naroditsky's speedrun he blockades f5, keeps the bishop off squares where f4-f5 hits it, and opens the game only
when he's better developed ([game 109][danya109], [game 106][danya106]). His version starts 2...d5; yours reaches
the same dark-square chain by 2...g6 and 4...d5.

**10. A bishop on a2 or b3 can be shut out for good.** ...b5 and ...c4 bury it behind your pawns. One forum regular
describes reaching a same-coloured bishop ending with White's bishop still stuck on a2 behind a6-b5-c4
([thread][cc-2bc42]); IM pfren says he plays ...b5 for exactly this reason, but *without* ...Bb7, because a bishop on b7
invites White to blast d5 open ([thread][cc-pfren]). The cost is time and a loose c4-pawn, so do it when White
can't answer with d4.

**11. Sometimes the best way to stop f4-f5 is to play ...f5 yourself.** *Tool*, in the Bowdler with 4.a3 when White has castled and played
Ng3 and f4: ...f5 and ...d5 are equal on the board, but people score about ten points better after ...f5, because after ...d5 11.f5 they
must find a string of only-moves with White's pieces all pointing at the king. Kasparov did the same to Tiviakov, later in the game. **It depends on White's king's knight.** On g3 it has given up e5; on f3 it supports
e4-e5, and then ...f5 gives up 7 to 10 (*tool*, Grand Prix main line, moves 8 and 9). Real games with this type of centre show no difference either
way, so lean on the board, not on statistics. **And keep a pawn there:** after 10...f5 11.exf5 Nxf5 12.Nxf5 five players in six take back with the rook (at 1800-2000), and it gives up
10, because 13.Ne4 comes with d6 in view. 12...gxf5 (0) covers e4, and White's knight has nowhere good to go.

**12. Castling is a decision here.** Against Qe1-h4 castle, but don't add ...h6 as a target for no reason.
In the ...gxf5 lines castling long is a real plan, with your rook on the g-file (Ismagambetov-Jumabayev, Sluka-Babula,
section 7). Against 3.h4 there's no hurry at all. And with the centre closed (Nc3, Bc4, d3 against ...d6, ...e6, ...Nge7) castling can be the mistake: once your rook has left h8, Bg5 and Qd2 stop ...h6 for good (*tool*: 7). In the games where
Black gets ...h6, ...g5, ...Ng6 and ...g4 in, his king often just goes to e7 (lesson 4b, section 7).

**13. The g8-knight has a job before it moves: it guards h6.** With h4-h5 on the board, h5-h6 is only a threat once that knight has gone to f6
(*tool*: 4...Nf6 5.h6 Bf8 gives up 17) or the c1-bishop backs the pawn up (after d3). With the knight at home and the bishop shut
in, 5.h6? Bxh6 just wins a pawn.

**14. Look for a piece that has run out of squares.** It happens again and again in this chapter, because White develops fast and then waits. The f3-knight with your pawn on g5 and your knight on g6: ...g4 wins it. The bishop on b5 once ...Nd4 has been
taken: ...Qa5, then ...a6. The bishop on a4 or b3 after ...b5 and ...c4. Before a quiet move, ask of each white piece where it would go if you attacked it.

**15. "Equal and boring" is where your game starts.** Several threads complain of the same thing: Black equalises by move
eight and then drifts ([Bowdler thread][cc-pfren], [18507][se18507]). The cure isn't a sharper opening. It's knowing the next
three moves of each structure: where the knights go, which rook takes which file, what White's bad piece is.

## 3. Line by line: what each side wants

### 3.1 3.Bc4 Bg7 4.O-O
- **White:** c3 and d4 for a broad centre; or e5 and Ng5 at f7; or a slow Italian game (d3, Re1, h3, Nbd2-f1).
- **You:** ...d6 to stop e5, then ...Nf6 the moment he plays c3. c3 takes that square from his knight, so e4 needs
  guarding and he has to spend a move on it. 5...Nc6 first lets 6.d4 come with d5 to follow (gives up 4).
- **4...Nc6 is just as good on the board** (2), and it's what strong players choose (127 of the masters' games, 161 of the 223
  online ones). ...d6 and ...Nf6 usually follow anyway. A lesson should offer both.
- **5...Bg4 is a trap for you**, not for him: 6.Bxf7+ Kxf7 7.Ng5+ and Qxg4 (*tool*: gives up 29).
- **4...Nf6 5.e5 Ng4 6.Bxf7+** looks like a refutation and [IllCom][ill3] warns against it. *Tool*: it only costs 5 to 7.
  Material stays level after 6...Kxf7 7.Ng5+ Ke8 8.Qxg4; what you lose is castling. Teach it as "avoidable", not "lost".
- **6.Re1:** 6...O-O and 6...Nc6 are level for the tool. Masters score 6/15/9 after castling and 11/4/2 after ...Nc6.
- **When he gets both pawns in (7.d4 cxd4 8.cxd4), hit d4 with ...Bg4** in either move order (0). In real games it does better than chance at 2300+ (+8 with ...Bg4, +10
  with ...Bxf3); at club level the gain is small (+1, +2). The autopilot moves let the d-pawn come with tempo: castling gives up 7,
  ...Nc6 (if you've castled) 8. ...d5 gives up 22 with the king on e8, 5 after castling, and 0 once White has
  spent a move on Nbd2 (8...Bg4 9.Nbd2 d5). Strong players' ...Nxe4 trick works in their hands (practical 53 at 2500), not on the board (8).
- **7.h3?** (6.Re1 O-O 7.h3) walks into the fork: **7...Nxe4! 8.Rxe4 d5**, and Black is clearly better. Almost everybody plays ...Nc6 or ...a6 instead (11, 12),
  so it's worth a practice position.
- **...Bg4 9.d5:** ...Ne5 is best (0). ...Bxf3 10.gxf3 Ne5 gives up 5 and yet scores best between people up to 2200: White's king
  has no pawns in front of it. After ...Ne5 10.Be2 Bxf3 11.Bxf3 O-O 12.Nc3 Black does well in practice (55-57).
  White's bishop looks bad behind d5 and e4, but it wants to go home to e2, with f4 to follow. So **12...Nxf3+** is best (0), and only one 2000 in seventeen plays it. The
  usual ...a6 and ...Rc8 give up 3 or 4 on the board and yet do better between people (about 55 against 50): the knights are easier to play than the bishop is to
  bring home. Show both.
- **Slow lines:** three working plans. ...Na5 and ...b5 to chase the bishop, then ...e5 and ...d5 (Yu Lie-Li Chao);
  ...b5-b4 to break up c3 (Markidis-Vouldis); ...Bd7, ...a6, ...b5 after Bb5 (Mrdja-Georgiev). *Tool* after 8.Re1: ...Na5, ...Rb8, ...a6,
  ...e5 and ...d5 are all within a point of each other, so this is pure choice of plan. ...b5? at once just drops a pawn to Bxb5.
- **4...e6 here allows 5.d4** at once, the line of Caruana-Nakamura 2025. Compare 3.2: after 4.c3 the same ...e6 is right. The
  difference is what he takes back with on d4. After c3 it's a pawn, ...d5 hits the bishop, and c3 isn't there for his knight at once. Here
  it's a piece, and he has a good Open Sicilian. (*Tool*: 6 against 0; 2300+ players score 38 with it. Club players do fine, 53 from 106 games, so in a lesson call it "a different
  game, and his kind of game", not a blunder.)
- **Recent games worth knowing:** Droin-Lacan Rus 2026 is the ...a6, ...Rb8, ...b5-b4 plan played through; Vachier-Lagrave against Saric in 2025 got nothing after ...Rb8, ...b5, ...a5-a4, ...e5 and
  ...d5 in that order; Stanciu-Parligras 2026 starts with ...e5. All three are in section 7.

### 3.2 3.Bc4 Bg7 4.c3
- **White:** d4 with a pawn on c3 behind it.
- **You:** 4...e6 so that d4 can be met by ...d5 with tempo on the bishop. Two ways after 5.d4: 5...cxd4 6.cxd4 d5, the trainer's order and what 85% of real games have, simpler, but his knight gets c3;
  or 5...d5 at once, keeping the tension while his c3-pawn stops Nc3. Equal for the tool (0 and 1). What isn't: ...Ne7 (9), ...Nc6 (10) or ...d6 (8) first, because 6.dxc5 wins a pawn or takes you into a poor queenless middlegame.
- **4...d6 costs nothing on the board (1) and does better than ...e6 in every band:** 60 against 46 at club level, 50 against 36 at 2300+, 42 against 34 among masters (few games). It has
  another advantage: it's the set-up you use against 4.O-O, so there's one thing to learn instead of two. After 5.d4 cxd4 6.cxd4 Nf6 7.Nc3 O-O you play ...Bg4 or ...Nc6 at his centre as in
  lesson 3 (53 from 185 club games; Rapport-Mamedov 2024). See the choices table in section 9.
- **After 7...O-O look at ...Nxe4 first.** 8.O-O (two thirds of 2000s) allows 8...Nxe4! 9.Nxe4 d5: best on the board, and what's left of his centre is an isolated pawn on d4. ...Bg4 (2) and ...a6 (3) are sound there too, but
  after 8.h3 and 8.Be3 the trick is the only good move (...a6 and ...Nc6 7 to 9). It fails, and costs a knight, when the bishop has gone to b3 (35), when the queen or a rook can take on e4 while the c3-knight
  still guards d5 (8.Qe2 38; 9.Re1 39), and before you've castled (35, because of Bb5+). Among 113 club games with 8.O-O only 13 players took on e4; 19 of 31 did at 2300+. After 9.Bxf7+ Rxf7 10.Nxe4 play
  ...h6 (0) or ...d5 (2), not the popular ...Bg4 (9) or ...Nc6 (6). The pattern is known from the Four Knights as the centre fork trick, and it can turn up wherever a bishop stands on c4 ([Wikibooks][wb4k]). *When*
  it works is from the tool, and the explanation is mine: no page I found spells it out for this opening. It's lesson 2b; games in section 7.
- **What h3 is for:** it doesn't develop anything, but it keeps your bishop off g4, the square from which you hit the piece that holds d4 ([Naroditsky notes, game 133][danya133]: he has this centre himself there, as
  White in an Alapin). With his bishop on c4 it costs him the ...Nxe4 trick.
- **8.Bb3 Bg4 9.O-O Nc6 10.Be3:** hit d4 now with ...e5 (0) or ...Nd7 (2). The routine ...Rc8 and ...a6, half of all choices at 2000, give up 7: 11.h3 Bxf3 12.Qxf3 and the centre stands. After ...Nd7 11.h3 Bxf3
  the queen can't take back (12.Qxf3 Nxd4), though six 1800s in ten do it.
- **5...d5 6.exd5 exd5 7.Bb5+ Bd7 8.Bxd7+ Nxd7 9.Qb3** hits d5 and b7 at once. Don't defend: 9...Ne7, 9...Ngf6 and 9...cxd4 let him take on b7 and are all level (*tool*). Klimkowski-Bogosavljevic
  2026 went 9...Ngf6 10.O-O O-O 11.Qxb7 Re8, and Black's rooks came to b6 and b8 (White won in the end).
- **7.Bb5+:** block with the bishop. After 7...Nc6 the knight is pinned and 8.dxc5 wins a pawn (8). After 7...Bd7 8.Bxd7+ Nxd7 the
  knight recaptures *towards c5*. ...Nd7 at once is also sound for the tool (2), but people do badly with it.
- **7.Bb3** (22%): ...c4 or ...cxd4, equally good.
- **9...Ne7, not ...Ngf6:** a check on e1 would cost you castling (8). ...cxd4 has the same hole (12).
- **10.Re1 O-O 11.Bg5** is where games are lost. ...Re8 guards the knight (0), ...Nf6 steps into the bishop's line (3), ...f6 is what most
  people play and it's playable (5). Any "useful" move, ...h6, ...Qc7, ...Qb6 or ...cxd4, loses the e7-knight (40 and more).
- **The position you get** is an isolated d5-pawn with easy squares: ...Nxc5-e4, ...Nc6, rooks to e8 and d8
  (Bernadskiy-Cahaya follows it to move 35).
- **7.Qe2+** is the move that has beaten a strong player here: Esipenko-Kryakvin, with 7...Kf8 and 8.Bb5. *Tool*: 7...Ne7 is simply better (0
  against 3), and people score well with it.
- **5.O-O Ne7 6.d4 cxd4 7.cxd4 d5 8.exd5:** take with the pawn. [IllCom][ill3] gives the reason: after ...Nxd5, Bg5 forces a
  worse pawn structure or a clumsy retreat (*tool*: 6).
- **Two isolated d-pawns, one of the middlegames you'll get most.** Both of the trainer's roads end there (5.d4 cxd4 6.cxd4 d5 7.exd5 exd5, and the line above), together about 0.6% of all your games by my estimate; in this chapter only the
  slow Nc3 and Bc4 middlegame comes up more often. The pawns look like twins, but his is the weaker one: your g7-bishop looks straight at d4, and he has no such bishop looking at d5
  ([Mr_Penings' study][penings]). What holds d4 is the f3-knight.
  - *After 9.Bb5+ Nbc6 10.Nc3:* **...Bg4 before you castle** (0, the trainer's move). Nine 2000s in ten castle first (3), and then 11.h3 ends the idea. After 11.h3 everything sensible is within 2 points:
    ...Be6, ...Qb6, ...h6, ...a6, ...Bf5, ...Nf5.
  - *After 10...O-O 11.Bg5, what half of them play:* again ...Bg4 (0). ...h6 (2) is fine, ...f6 and ...Be6 (4) are all right, ...a6 (6) and ...Qb6 (7) aren't: 12.Bxc6 Nxc6 13.Nxd5.
  - *Real games, 8,000 of them with this centre and both kings castled:* taking on f3 is worth 6 points (+-3) and ...Bg4 by itself 3 (+-3); **...g5 costs 7 (+-4) and ...f6 costs 4 (+-3), and the two together 13 (110 games, +-8).** Those two are the
    natural answers to Bg5 and Bh4, and they weaken a king that sits on an open board. Before you've castled, ...Nf5 helps as well (+5, +-5).
    But ...g5 isn't wrong in itself: after 11.Bg5 h6 12.Bh4 the best move is 12...g5! 13.Bxc6 bxc6 14.Bg3 **Bg4**. It's right when the bishop comes to g4 next and everything hits d4, and wrong when it's only there to chase a bishop.
  - *The motif:* ...Bg4, h3 Bxf3, Qxf3 **Nxd4**. It decides most of the short wins in section 7. It only works when the c6-knight isn't pinned to your king and d5 is still guarded.
  - White's 9.Bb5+ is met by ...Nbc6 or ...Bd7 (both 0): here the knight isn't guarding c5 any more, so the block that was wrong a paragraph ago is right.
  Lesson 2c.

### 3.3 Nc3 and Bc4 with a slow d3
- **White:** no d4, so no hurry. What people really do is **Bg5, Qd2 and Bh6** to swap your g7-bishop; also h3 and Be3, Nd5, or a4 to
  stop ...b5.
- **You**, three set-ups:
  1. ...e6, ...Nge7, ...O-O, ...d5, and if White lets you, ...d4 and ...e5 rolling forward (Kahrovic-Nabaty).
  2. ...d6, ...Nf6, ...O-O, then ...e6, ...b6, ...Bb7, ...Qd7, and only then ...e5 or ...d5 (Kokarev-Inarkiev).
  3. ...a6, ...Rb8, ...b5 against the bishop, with ...d5 or ...c4 to follow (Xheladini-Van Wely).
- [Stack Exchange 18507][se18507] sums it up as two ways to play: fight for the dark central squares (...Bg4 to remove the
  f3-knight, ...Rb8, ...b5), or a compact ...e6 centre always threatening ...d5.
- **Move order on move 4:** 4...Nc6 (0). 4...e6 allows 5.d4 cxd4 6.Nxd4 (9), though people score just as well with it, so don't call it
  a blunder. 4...Nf6 5.e5 (4) is the same story as in 3.1.
- **After 5.d3 there's no wrong set-up:** ...e6, ...Nf6 and ...d6 are all level, ...a6 and ...Rb8 a hair behind. But 5...Nf6 lets in 6.e5 Ng4 7.Bxf7+ Kxf7 8.Ng5+ Kg8 9.Qxg4 Nxe5: level on
  the board, with White scoring 52 to 58 between people. So ...d6 or ...e6 first is the simpler order here as well. In club games (3,400 of
  them) one thing helps, getting **...d5** in (+5), and one thing hurts, going for ...b5 (-4). At 2300+ the ...Nge7 set-up did best (+7) and ...Bg4 helped when the knight had gone to f6 (+5).
  5...Nd4 at once gives up 9: 6.Nxd4 cxd4 7.Qf3.
- **Against Bg5 and Qd2 play ...Bg4.** It threatens to break his kingside after ...Bxf3 or ...Nd4, so he hasn't time for Bh6. (0, and practical
  55 against 46 for the routine ...a6.) If he plays Bh6 first, ...b5, ...e6 and ...Bg4 are all fine; taking on h6 yourself is the one to
  avoid, because it brings his queen there.
- **In the trainer's set-up (...d6, ...e6, ...Nge7) meet 7.Bg5 Nge7 8.Qd2 with ...h6, before you castle** (0). Castling first (7) is what half of 2000s do. But once your rook has left h8, his queen and bishop hit h6 twice and
  you guard it once, so ...h6 is never possible again and he plays Bh6 when he likes. After ...h6 half of 1800s step back with 9.Be3, and that costs them 18: **9...d5!** 10.exd5 exd5 and ...d4 forks bishop and knight.
  On 9.Bf4 or 9.Bh4 there's ...g5 and then ...Ng6, and look what that does: the pawn and the knight take h4, f4 and e5 away from his f3-knight and g3-bishop. If he makes one more ordinary move (10.Bg3 a6 11.a4 Ng6 12.Rfe1), **12...g4!**
  wins the knight (0, the trainer's move); half of 2000s castle instead (32). The centre is closed and your king isn't on g8 yet, so here ...g5 does people good (+7, +-5). Lesson 4b.
- **7...e6?? with the knight on f6 and no ...d6 played** loses a piece to 8.e5 (29). One in eight players does it.
- **What goes wrong otherwise:** no break at all. White's Bh6 and Ng5 then arrive with nothing to answer.

### 3.4 The Bowdler: 2.Bc4 e6
- **White:** often an Italian player pretending you'd played 1...e5 ([thread][cc-2bc42], [thread][cc-bc4]). The bishop
  shows its hand early, which lets you pick the set-up against it ([X_PLAYER_J_X][xp1]). It isn't bad, though: pfren again, and
  a poster in [the 2008 thread][cc-t1] who points out that the bishop on b3 or a2 keeps pressing on d5.
- **3...a6** makes a threat, ...b5. White answers a4 (and gives you b4) or a3 (and buries his bishop on a2).
- **What each third move threatens.** *Tool*: ...a6 0, ...Nf6 1, ...Nc6 1, ...d6 2, ...Ne7 3, ...g6 10. So it's a choice of plan. [Pickled-Pawns' study][pickled], all about the Bowdler, makes the best case I've
  read for 3...Nf6: White wins these games when the c4-bishop gets back to work, usually by f4-f5 against your e6-pawn, so hit it with ...d5 before it has a hole to hide in. The proof is 4.a3 d5
  5.exd5 exd5 6.Ba2 **d4!** (*tool*: 0; ...Be6 3, ...Nc6 and ...Be7 4): it opens the bishop's diagonal, but nothing of his is developed to use it. His other way is just as good: let it go to a2 and turn it into an
  ornament. In real games ...a6 (52) does a little better than ...Nf6 (48 from 350) and ...Nc6 (49).
- **A recipe that fits all of it** ([Lord_Stronghold notes][lordb]): ...e6, then ...a6 with the threat of ...b5; look whether ...b5 or ...d5 works at once; if not, ...Nc6, and get ...d5 in with ...Nf6 or ...Nge7 behind it.
- **4.a4:** don't play ...b5 anyway; it just loses a pawn ([X_PLAYER_J_X part 2][xp2]; *tool*: 12). Switch to the centre: ...Nf6 and ...d5.
  ...Nc6, ...Qc7 and ...b6 are as good, so the choice is about what you want to do next, not about the move.
- **5.e5 d5!** hits the bishop while he hits your knight: 6.exf6 dxc4 7.fxg7 Bxg7 gives you two bishops, open lines and
  a lead in useful moves for a pawn that is often temporary. Aschenbrenner-Ennsberger lasted 18 moves. *Tool*: after 7...Bxg7 Black is clearly
  better whatever White does. 8.Qg4 is the test: castle into it (...O-O 9.Qxc4 e5 and ...Nc6-d4), or ...Rg8; ...Qf6 (13) runs into Ne4.
  5...Ng8 only gives up 3, and Maia expects about the same score after it, so don't tell the player that going home loses. But the few real games all point one way (...d5 10.5 from 14, ...Ng8 1 from 9), and
  ...d5 is the one that teaches the idea. ...Nd5 gives up 16.
- **...d5 played and exchanged:** you have pawns on c5 and d5 against his d3. More space, one duty: d5 must stay safe from
  Nc3, Bb3 and Bg5. After ...Be7, ...O-O and ...Nc6 White plays Bg5; **...Be6** holds everything (0; if he takes it, fxe6 gives you the f-file and two centre pawns
  side by side, as [the same study][pickled2] explains), ...Nb4 and ...Bg4 are active ways (2, 3).
  ...h6, ...b6, ...c4 and ...Na5 all lose d5 to Bxf6 and Bxd5. **...d4** is a good move at the right moment: too early on move 7 (Qe2+ and Ne4, 5), but
  once both sides have castled the 2300+ games where Black gets it in go clearly better (+10). At club level they don't (-3), so timing is the lesson.
- **Move-order point:** [Wikibooks][wikib] likes ...Nc6 before ...d5, so that Bb5+ isn't awkward. [Chessklub][klub] adds that
  3.Qe2 pins the e6-pawn after exd5, so castle before you push.
- **4.a3 b5 5.Ba2 Bb7 6.d3:** the kingside fianchetto is only one way (reach.json's ...g6 gives up 3; ...Nc6, ...Nf6 and ...Qc7 are as good
  or better). White's natural plan is Nge2, O-O, Ng3 and f4-f5. *Tool*: after ...g6, ...Bg7, ...Ne7 and ...O-O, answer 10.f4 with **10...f5!**
  or be ready to suffer after 10...d5 11.f5 (idea 11 in section 2). In that line 11...exf5 12.exf5 Nxf5? is the natural move that goes wrong; 12...Nd7 is the way to hold.
- **3.Nf3 Nc6 4.O-O is the Bowdler strong players suffer from** (39 at 2300+, 41 among masters). It isn't better on the board (...d5 and ...Nf6 both 0), and at club level Black scores
  50 from 1,824 games, a little more with ...a6. The d5-pawn, the pin with Bb5 and Re1+ need an answer ready: 4...d5 5.exd5 exd5 6.Bb5 Nf6 7.Re1+ Be7 or 7.d4 Be7.
- **The fork trick** is always there when White castles early and leaves e4: ...Nxe4, Rxe4 d5
  ([Naroditsky notes, game 107][danya107]). If his rook is already on e1 and you play ...d5 instead, exd5 works for him.
- **Look at the bishop's retreat squares** each time a pawn moves: the same notes win a piece from b3 plus d3
  ([game 90][danya90]).

### 3.5 Grand Prix with 5.Bc4
- **First 4.Nf3.** ...Nc6 0, ...a6 1, ...d6 2, ...Nh6 3, ...Nf6 5, **...e6 8** (*tool*): 5.e5! Ne7 6.Ne4. Only one White player in six finds 5.e5; the usual 5.Bc4 gives the whole advantage back (13). See idea 4 in section 2.
- **5.Bc4 e6 is right** (0; ...a6 and ...d6 3, ...Nf6 6), and 6.e5 only helps you: ...d6 (0) or ...d5 (1).
- **You:** 5...e6, ...Nge7, ...d5. Delaying ...d6 is the point, because ...d5 then comes in one go
  ([IllCom][illgp], [Garudapura][garu], [Stack Exchange 200][se200]).
- **6.f5** before castling: no rook behind the pawn. ...gxf5 and ...d5, with the knight on e7 able to reach g6. *Tool*: ...gxf5 is best
  (0) but the easy move is ...Nge7 (2): people score 50/48/45/41 after it against 42/41/39/39 after ...gxf5. That's Maia's guess, and real
  games don't bear it out: 55 against 53 at club level, 60 against 48 at 2300+, both in favour of ...gxf5. So show both: ...gxf5 is the better move, ...Nge7 the calmer game.
  After 6...gxf5 7.d3 Nge7 8.O-O O-O 9.Qe1 the best move is ...fxe4 and then ...d5; a move earlier the same ...fxe4 loses to Ng5.
- **The trap at the end of that line, the most drastic one in the chapter.** 10.dxe4 d5 11.exd5 exd5 **12.Bd3**, what two people in three play, looks like a retreat and threatens Bxh7+: your
  knight is on e7, so nothing but the king guards h7, and Qh4+ and Ng5 follow. *Tool*: 12...Bf5 0, ...Ng6 and ...f5 3; but **...c4 52, ...d4 53, ...Bg4 51**. At 1800 more than half
  of Black's players lose the game right there, and even at 2500 four in ten hit the bishop with ...c4. It's also why 6...gxf5 does worse between people than on the board.
  **The trainer has the same hole a move earlier.** It answers 11.Bd3 with ...c4 (0, the best move) and only knows 12.Be2 d4. After **12.exd5** you must take the bishop, 12...cxd3! (0) 13.dxc6 dxc2, a pawn up. 12...exd5 (56) is the
  losing position above, and 38% of 1800s and 35% of 2000s play it. Lesson 8b.
- **7.d3 d5!** before castling is fine (1). At 2300+ it does much better than 7...O-O (51 against 39); at club level there's nothing in it (55 and 57). After 8.exd5 exd5 Black is clearly better.
- **8.f5** (instead of 8.Qe1): **8...d5!**, see idea 5.
- **6.O-O Nge7 7.d3 O-O 8.Qe1 d5 9.Bb3**, and now
  - ...Na5: threatens ...c4 and takes the bishop when you like. Safranska-Palac ended two moves later, 11...c4.
  - ...Nd4: trades the attacker, gives you the d4-pawn, then ...a5, ...dxe4, ...d3 (Badjarani-Akopian). *Tool*: this is the one
    (0; practical 48 against 38-47 for the other sound moves; real games agree). After 10.Nxd4 cxd4 11.Ne2 play **...dxe4** (0) and then
    ...b5 or ...a5 and ...d3. ...b6 there (11) loses the d4-pawn after 12.e5.
  - ...b6 is what [Andras Toth's notes][toth] recommend, but 10.f5 dxe4 11.f6! is a dangerous answer
    (Boronyak-Osztobanyi). *Tool*: 4, with 10...gxf5 the right reply.
  - ...a6 (27% at 2000) starts the slow plan that loses most games: ...a6, a4, ...Rb8, Qh4, ...b5, f5. ...b5? at once just loses a pawn.
- **If you've played ...d6** (from other move orders), the same rule holds: f5 is taken by the g-pawn. Masters after
  ...gxf5 10/29/55; after ...exf5 9/3/1. Karjakin's two blitz wins from 2004 are the clearest models.
- **The plan game:** Tiviakov-Kasparov 2001. ...Na5, ...b6, ...Bb7, take the bishop, then ...f5 to stop White's f5 for good.

### 3.6 Grand Prix with 5.Bb5
- **White:** Bxc6 and doubled c-pawns, after which your ...d5 is gone and the fight is only about ...c5-c4
  ([Ilic part 1][ilic1]). [Rogozenko][rogo] says the capture is best when ...Nd4 isn't available. [Bryan Smith][bsmith] describes the
  same two themes from White's side: doubled c-pawns, or the knight trade on d4.
- **You:** 5...Nd4, moving a piece twice for three reasons: no Bxc6, a hit on b5 and f3, and the d4-pawn if he trades. Lakdawala's free
  sample puts the practical side of it well: you end up with the bishop pair, or a free tempo with ...a6, or his bishop stuck on an awkward
  square like c4 or d3 ([sample][lak]).
- **What the others cost:** ...e6 14, ...a6 9, ...Qb6 7, ...d6 6, ...Nf6 6. After ...e6 or ...a6 he takes on c6 at once, and then e4-e5 shuts
  your g7-bishop in behind doubled c-pawns (5...e6 6.Bxc6 bxc6 7.e5). This is the most expensive habit in the chapter.
- **Your d-pawn is pinned as soon as the c6-knight jumps.** With c6 empty, the b5-bishop looks through d7 at your king, so ...d6 and ...d5 aren't even legal until the bishop
  moves or you castle. Nothing stops e4-e5 then, and a knight on f6 is hit by it (6...Nf6 7.e5). That explains both main answers: ...Nh6 keeps the knight out of reach and
  castles, and ...a6 makes the bishop move so that ...d6 comes. (From the tool's facts, and worth a sentence in lesson 10b.)
- **6.O-O** is best ([Ilic part 2][ilic2]). Four answers: ...a6 and after Bd3 ...d6, ...Nf6, ...e5; ...Nh6 with ...O-O and
  ...d5 or ...f5; ...Nxb5 and ...d5; ...e6 and ...Ne7. Their styles differ more than their value (section 5).
- **After 6...Nh6 7.Nxd4 cxd4 8.Ne2 O-O 9.d3 there's one move, ...d5!** Everything else (...d6, ...Qb6, ...a6, ...f5) gives up 11 to 13, because
  White then gets Bc4 in and d4 is weak for nothing. After 7.d3, ...a6 is best (0) and ...O-O is easiest (4, and people score most with it). With the
  knight on h6, meet f4-f5 with ...d5 or ...e6, not ...gxf5 (17).
- **After 9...d5 half of them play 10.e5, and then 10...Qa5! wins a bishop unless he finds 11.c4** (*tool*: 0; ...Nf5 and ...f6 7, ...Qb6 10, ...a6 11, ...Bg4 15). The bishop on b5 has no
  safe square, because the queen covers a4. 11.Nxd4 and 11.a4 are both met by 11...a6!. The pretty 11...Qb6 pin lets it out (37), and four 2000s in ten go for it.
- **6.Nxd4 cxd4 7.Ne2:** any sensible move is good. Black does well at 2300+ (59) and less well at club level (46, and only 41 with ...a6), so it's worth showing what the pawn is for. The human line 7...a6 8.Ba4 b5 9.Bb3 has a
  lovely answer, **9...d3!** (idea 7). 8.Bc4 is met by ...d5!, 9.exd5 b5 10.Bb3 d3.
- **6.Bc4** looks like a wasted move. At 2300+ it's White's best scorer (Black 35 from 91 games); at club level it's his worst (Black 67 from 68). White has the e5-push, Nxd4 and f7 to
  play with. ...e6, ...Nh6, ...a6 and ...d6 are all sound; ...Nxf3+ (6) and ...b5 (7) help him; 6...d6 7.O-O Bg4? loses to 8.Bxf7+.
  Ris's free sample treats the same retreat without ...g6: ...e6, ...Nf6, ...a6, ...b5, and take the b3-bishop at once, before e5 comes. He warns
  against ...d5 there, because Nxd5! and Qh5 win the piece back ([sample][ris]). With your pawn on g6 there's no Qh5, and 6...e6 7.O-O d5 is
  the tool's first choice. A nice example of a trick that depends on one pawn.
- **A trade on f3 or d4 only helps White if you retake with the bishop:** ...Bxd4 lets e5 cut it off ([IllCom][illgp]).

### 3.7 2.f4 g6
- **Books prefer 2...d5** at once, because f4 has weakened e4 and 3.exd5 Nf6 is good for Black (Sveshnikov himself says so:
  [sample][sves]; also [Garudapura][garu]). Your trainer has nothing against 2.f4. The course follows 2...g6, because that's your opening, and gets ...d5 in a move or two later.
- **4.Bc4** is the Grand Prix again: ...e6, ...Ne7, ...d5.
- **4.c3** is Sveshnikov's recommendation against ...g6. Hit it at once: 4...d5 5.e5 Nc6 6.d4 cxd4 7.cxd4 Bg4.
- **The structure:** his pawns on d4, e5 and f4 all stand on dark squares, so his c1-bishop is bad and every light square is
  yours. ...Bg4xf3, ...Nh6-f5, ...e6, ...h5, ...Rc8 or ...Qb6. Your own light-squared bishop would be the bad piece behind
  ...e6, so spend it on the f3-knight. **No plan in this chapter is better supported by club games:** those who took on f3 did 14 points better than those who didn't, and ...Bg4 alone was worth 12.
- **Order matters twice:** exchange on d4 before you pin (6...Bg4 7.dxc5 wins a pawn; *tool*: 10), and pin before you close with ...e6 (10).
- **After ...Bg4 8.Be2 e6 9.O-O Nge7 10.Nc3** the knight goes to **f5** at once (0; people score around 60 from there). Castling first (9) allows
  11.Nh4: the pin is gone, f5 is covered, and your knight never gets its square. ...Qb6 belongs a little later, when the d4-pawn has lost a defender; games where it comes in go
  better than chance.
- **5.exd5** instead of e5: ...Qxd5 or ...Nf6, equally good.

### 3.8 3.h4 Bg7 4.h5
- **White:** open the h-file at a king that hasn't moved. He has spent two moves on it.
- **You:** leave the pawn alone and develop towards d4. After hxg6 hxg6 and Rxh8 Bxh8 the rook is gone and so is the attack.
- ...gxh5 wins a pawn for a few moves and wrecks your kingside (7); ...Nf6 invites 5.h6 Bf8 6.e5 (17); ...e6 5.d4 (11). 3...h5 on the move before
  is the most popular answer among people and a sound one, and it scores best (51 from 186 games in the two online bands, against 39 from 37 for 3...Bg7).
- **After 4.h5 only ...Nc6 has worked at club level:** 54 from 12 games, and nothing from the ten games with any other move. Small numbers, but the tool agrees about the order.
- **Recapture with the h-pawn.** 5.hxg6 fxg6 (3) keeps the rook's file shut but gives White's bishop the diagonal to g8; nearly half of
  1800s do it.
- **5.d3** changes the picture: now h6 is a threat, because the c1-bishop protects the pawn. ...gxh5 6.Rxh5 d6 is suddenly best, ...Nf6 and ...d5 fine.
- **After 5.hxg6 hxg6 6.Rxh8 Bxh8 7.c3:** ...Nf6, ...d5 and ...d6 are all good, and White has nothing to show for the open file.

### 3.9 Cheap shots
- **4.Ng5** (after 3.Bc4 Bg7): 4...e6 and the knight has to go home. 5.Nxf7 Kxf7 6.Qf3+ Qf6 is nothing ([IllCom][ill3]).
- **2.Nc3 g6 3.Bc4 Bg7 4.Qf3:** 4...e6 5.Nb5 d6 6.Qg3 looks awful, and 6...Ke7! holds everything. The king is safe behind
  its pawns, and White's queen and knight have to come back (Anton-Bu Xiangzhi 2014, Pastor-Koziorowicz 2023).
- [Stack Exchange 14127][se14127]: against early queen raids, one blocking pawn move and then pieces. Seven pawn moves is how
  Black gets into trouble.

## 4. Trades and endgames

**Trades that help you**
- Any piece for the **f3-knight** while White is attacking.
- Your **a5- or d4-knight for the b3-bishop**, once you've checked it can't be shut out for nothing instead.
- **Queens**, after White has spent everything on the kingside. In the ...gxf5 line of [Garudapura's study][garu], ...Ng6,
  ...Nce5, ...Nxf3+ and ...Qh4 force it, and he calls the queen swap good only for Black.
- Your **light-squared bishop for the f3-knight** against the f4-e5-d4 chain.
- **Rooks on the h-file** after 3.h4.

**Trades that don't**
- The **g7-bishop for a c3-knight.** Everything dark around your king is then White's; both Anand-Gelfand 1996
  ([Copeland][copeland]) and most Grand Prix wins run through those squares.
- **...dxe4 when it opens the f-file or lets f5-f6 in** (9...b6 10.f5 dxe4 11.f6).
- **Letting Bxc6 happen** before you've decided what your c-pawns will do.

**Endings you get**
- *Two isolated d-pawns.* Rooks come off on the e-file. Then it's about minor pieces: Toufighi-Harika is the version to avoid
  (White's knight and rooks hit d5 and b7 while Black waits); Sismeiro-Martins is the version to copy (bishop and
  kingside pawns moving).
- *Queenless after ...gxf5.* Extra central pawns and usually a bishop against a loose e4-pawn. Macieja-Karjakin goes all the way to the
  win.
- *The 2.f4 blockade.* Sveshnikov-Ree reaches rook endings where White's d-pawn or yours is the only weakness.
- *A shut-out bishop.* You're a piece up where it counts; Cunha-Kramnik shows White giving the bishop up for a knight just to
  breathe and still losing.
- *Bowdler with 5.e5 d5.* The middlegame decides it, but the two bishops carry over: Black's king went to c7 in
  Yuksel-Fedorov and was fine.

## 5. Where the sources disagree

| Question | One side | The other | What the evidence says |
|---|---|---|---|
| Grand Prix 6.f5: how to answer? | ...gxf5: [IllCom][illgp], [Garudapura][garu] | ...Nge7: [notes on Trent][trent] (who fears "fantastic compensation"), [Toth notes][toth]; ...exf5 and ...h6: [Andrew Martin][martin] | *Tool*: ...gxf5 0, ...Nge7 2, ...exf5 3. Maia expects people to do better after ...Nge7; real games say otherwise, at club level (...gxf5 55, ...Nge7 53) and at 2300+ (60, 48). Masters choose ...Nge7 (97/101/155); ...gxf5 scores 7/6/16. Lesson 8 shows both |
| Is ...exf5 a mistake? | Yes: [Garudapura][garu], [Exeter][exeter] | No, if ...h6 follows: [Martin][martin] | On move 6 it's playable (3). With both sides castled it isn't (12). After ...d6 and Qe1 masters score badly with it (9/3/1) |
| Castle at once, or wait? | At once, then ...d5: [IllCom][illgp] | Wait with ...h6, ...g5, ...Ng6: [Toth notes][toth], [Martin][martin] | Both work; what fails is castling *after* ...exf5 without ...h6. At 2300+ 7.d3 d5 (not castling yet) does best (51 against 39); at club level both do well (55, 57) |
| 5.Bb5 Nd4 6.O-O | ...a6 (best results: 89/260/145) | ...Nxb5 (168/290/172), ...Nh6 (5/23/10, your trainer's move), ...e6 | *Tool*: ...a6 and ...Nh6 0, ...Nxb5 1, ...e6 3. In real games ...a6 does best in every band (in the course's master games 15 points from 17) and ...Nxb5, what most people play, a bit worse |
| 6.Nxd4 cxd4 7.Ne2 | ...a6 (reach.json) | ...Qb6 ([IllCom][illgp]: most practical), ...Nf6 ([Ilic][ilic1]) | *Tool*: ...Nh6 0, ...Nf6 1, ...a6 2, ...Qb6 4. ...Nf6 does best between people (57* from club games, 65* at 2300+; ...a6 41 and 59*) |
| 9.Bb3 in the main line | ...Na5 (8/19/33) | ...Nd4 (28/33/42); ...b6 ([Toth notes][toth]) | *Tool*: ...Nd4 0, ...b6 4, ...Na5 5. ...Nd4 also does best by far in practice; ...Na5 is a fair second plan |
| 3.Bc4 Bg7 4.c3 | ...e6, so that d4 is met by ...d5 (your trainer; [IllCom][ill3]) | ...d6 and ...Nf6, the set-up you use against 4.O-O | *Tool*: 0 and 1. ...d6 does better in all three bands: club 60 against 46, 2300+ 50 against 36, masters 42* against 34* |
| 6.Re1 after 4.O-O | ...O-O (6/15/9) | ...Nc6 (11/4/2, reach.json) | Level for the tool (...Nc6 0, ...O-O 1); people score 46 and 48. Either way 8...Bg4 is the move once he has d4 and e4 |
| Does ...e6 with ...g6 ruin the dark squares? | Yes: [Stack Exchange 35586][se35586], [forum][cc-bc4] | No: [17509][se17509] (d6 is the price, and ...d5 pays it back) | Only while the d-pawn is stuck. Once ...d5 is in there's nothing to attack |
| Is 2.Bc4 bad? | "Never play it" ([X_PLAYER_J_X][xp1]) | "Not bad by a long shot" (IM pfren, [thread][cc-pfren]) | Black equalises at once, no more. Masters after 2...e6: 22/25/46 |
| Bowdler: which plan? | Early ...d5 (most) | ...b5 and shut the bishop out ([pfren][cc-pfren]); or keep the pawns back and wait ([thread][cc-2bc42]) | Depends on a4 or a3. See lessons 5 to 7 |
| 2.f4 | 2...d5 (books) | 2...g6 (reach.json; the trainer has nothing) | Both fine; people do a little better with 2...d5 (club +4, 2300+ +5) than with 2...g6 (+2, 0). Learn the ...d5 idea either way |
| 5.a4 in the Grand Prix, then ...e6 6.e5 | ...d5 is the typical mistake: [Garudapura, another chapter](https://lichess.org/study/PzHgFw75/IdVtJTVU) | | *Tool*: 6...d5 is the best move there. The real trouble is 5...e6 itself: only 4 on the board, but Black scores 26 with it at club level and 29 at 2300+ (265 games). ...a6 (your trainer's move, and [Garudapura][garu] calls it the clever one), ...b6 or ...d6 |
| Two isolated d-pawns: how do you meet Bg5? | ...h6 or ...f6 and later ...g5 (the trainer's own line goes 12...f6 13.Bf4 g5) | ...Bg4 and take on f3 | *Tool*: ...Bg4 0, ...h6 2, ...f6 4. Real games agree: ...g5 -7, ...f6 -4, both together -13, taking on f3 +6. ...g5 is right only when ...Bg4 comes with it (12.Bh4 g5! 13.Bxc6 bxc6 14.Bg3 Bg4) |
| And the same ...g5 with the centre closed (3.Nc3 and 4.Bc4, ...d6, ...e6, ...Nge7)? | | | Now it helps (+7, +-5): no open file, and your king hasn't castled behind those pawns yet. *Tool*: 8.Qd2 h6 0, castling first 7 |
| Is the knight on f5 always welcome once he has f4 and e5? | Yes: [Naroditsky notes][danya109] | | Yes here: 10...Nf5 beats every other move in lesson 11, castling included |
| Answering the Bb5+ check: bishop or knight? | "Block with the bishop" (most guides) | | Depends what the knight is doing. 7.Bb5+ Bd7 when c5 needs guarding; 9.Bb5+ Nbc6 when the c-pawns are gone |

## 6. Confusions worth clearing up

1. **"Which square for the knight, f6 or e7?"** f6 if ...d6 is in and e4 needs hitting; e7 if ...e6 is in and ...d5 is next.
2. **"Doesn't ...e6 weaken d6?"** ([17509][se17509]) Yes, if the d-pawn stays home. That's why it goes with ...d5, not ...d6 and waiting.
3. **"Isn't ...Nd4 moving a piece twice?"** White has to move the b5-bishop again or trade, so nobody loses time.
4. **"Why not just ...a6 to ask the bishop?"** Because he takes on c6, which is what he came for.
5. **"Which pawn takes on f5?"** Ask which diagonal each capture opens. The e6-pawn is the lid on the c4-bishop.
6. **"Should I castle long to dodge the attack?"** ([32433][se32433]) Sometimes, in the ...gxf5 lines, where the g-file is yours.
   Not as a reflex: the c-file and a4 are waiting.
7. **"He pushed e5, so I moved my knight back."** Look for ...d5 first.
8. **"I got ...d5 in. Now what?"** Count d5, stop Bg5, then use what you gained: the e4-square, the c-file, space with ...c4 or ...d4.
9. **"Block the check with the knight, it develops."** Not when the knight was guarding c5 or gets pinned: 7.Bb5+ Nc6 8.dxc5.
10. **"His pawns are on my side of the board, I'm being crushed."** ([22849][se22849]) f4 and e5 leave holes on f5 and e4. Put a knight there.
11. **"He's moved the h-pawn, I must do something about it."** Not yet. Ask what he *didn't* do with those two moves.
12. **"The position is equal, so I'll wait."** ([18507][se18507]) White's plan runs by itself. Yours doesn't.
13. **"Why would I put a knight on h6?"** After 5.Bb5 Nd4 your d7-pawn is pinned, so you can't stop e4-e5 with ...d6, and on f6 the knight would be hit.
14. **"...Nxe4 and ...d5 won me the centre last week and lost me a knight today."** Ask who takes back on e4. If it's the c3-knight, d5 has lost its guard and the fork works; if it's the queen or a rook, the knight takes the d5-pawn.
15. **"...e6 is my move against f4 and Nc3."** It's your move against a bishop on c4. Before that bishop has committed itself, ...e6 gives it a better diagonal and gives his knight e4 and d6 (5.a4).

## 7. Model games

Links are to the game's moves on the Lichess masters database. All read in full.

**3.Bc4**
| Game | Why |
|---|---|
| [Nikitinyh-Shushpanov, St Petersburg 2010, 0-1](https://explorer.lichess.ovh/masters/pgn/GHPM7u91) | Castle first, then ...d5 against c3-d4; the isolated pawn, ...Nb6, ...Bf5, rook to c2 and a finishing tactic |
| [Yu Lie-Li Chao, China 2012, 0-1](https://explorer.lichess.ovh/masters/pgn/KXvqVMqj) | The slow game: ...Na5, ...b5, ...e5, ...d5-d4, ...c4: the whole board gained by pawns |
| [Markidis-Vouldis, Athens 2006, 0-1](https://explorer.lichess.ovh/masters/pgn/Tvuksaqh) | ...b5-b4 to break c3, then ...Ba6 and ...a5 |
| [Mrdja-Kiril Georgiev, Plovdiv 2012, 0-1](https://explorer.lichess.ovh/masters/pgn/GRZkRAAF) | Bb5 met by ...Bd7, ...a6, ...b5; the light squares |
| [Van Foreest-Carlsen, online 2021, 0-1](https://explorer.lichess.ovh/masters/pgn/tQDixu7k) | c3 and d4 allowed: ...b5-b4, ...Bb7, ...e6, ...d5, and a bishop on d5 that wins the ending |
| [Bernadskiy-Cahaya, Bandung 2025, draw](https://explorer.lichess.ovh/masters/pgn/IGQyHKEp) | Your exact 4.c3 e6 5.d4 d5 line, to move 35 |
| [Safarli-Iturrizaga, World Blitz 2014, 0-1](https://explorer.lichess.ovh/masters/pgn/djXy5i8B) | The 5...cxd4 version: ...h6, ...Bf5, ...Rc8, ...Na5 |
| [Mosadeghpour-Noroozi, Mashhad 2015, 0-1](https://explorer.lichess.ovh/masters/pgn/plIkZcH0), [Sismeiro-Martins, 2023, 0-1](https://explorer.lichess.ovh/masters/pgn/DUyEZzLc) | Two isolated d-pawns: Bg5 met by ...f6, then ...g5 |
| [Toufighi-Harika, Tashkent 2007, 1-0](https://explorer.lichess.ovh/masters/pgn/7GZkz2vZ), [Esipenko-Kryakvin, Sochi 2024, 1-0](https://explorer.lichess.ovh/masters/pgn/Rs2BiOj3) | Warnings: passivity with the isolated pawn; the check on e2 |
| [Berzinsh-A. Zhigalko, Vilnius 2010, 1-0](https://explorer.lichess.ovh/masters/pgn/qEGegBwJ), [Janev-Acher, Cannes 2002, 1-0](https://explorer.lichess.ovh/masters/pgn/mlDd2Qwf) | Warnings in your 6...Nc6 7.d4 line: what to do *after* 8...Bg4 matters |

**Nc3 and Bc4, slowly**
| Game | Why |
|---|---|
| [Kahrovic-Nabaty, 2014, 0-1](https://explorer.lichess.ovh/masters/pgn/u918hXOH) | ...d5-d4, ...e5, ...h6, ...Be6, ...b5, ...c4, ...f5: gaining time on every piece. 30 moves |
| [Kokarev-Inarkiev, Serpukhov 2002, 0-1](https://explorer.lichess.ovh/masters/pgn/GT2iIoPg) | ...d6 and ...Nf6, patience, then ...f6, ...e5 and ...d5. 24 moves |
| [Xheladini-Van Wely, 2005, 0-1](https://explorer.lichess.ovh/masters/pgn/7wDKMhWR) | ...a6, ...Rb8, ...b5, ...d5, ...c4: the bishop ends up on b1 |
| [Sebastian-P.H. Nielsen, Bundesliga 2010, 0-1](https://explorer.lichess.ovh/masters/pgn/0ML0Fgk5) | ...b6, ...Bb7, ...Rc8, ...Nd4, ...d5 |

**Bowdler**
| Game | Why |
|---|---|
| [Aschenbrenner-Ennsberger, Austria 2009, 0-1](https://explorer.lichess.ovh/masters/pgn/C0ELgxuB) | 5.e5 d5 6.exf6 dxc4 7.fxg7 Bxg7: every black piece arrives with tempo. 18 moves |
| [Prastalo-Trkulja, Banja Luka 2025, 0-1](https://explorer.lichess.ovh/masters/pgn/8ZwlfhGw) | Same gambit: ...Bb7, ...Rg8, ...h5, long castling |
| [Yuksel-Fedorov, 2018, draw](https://explorer.lichess.ovh/masters/pgn/L2kjPAng), [Yuksel-Sevgi, 2019, 1-0](https://explorer.lichess.ovh/masters/pgn/V2CB5ZEP) | 8.Qg4, the best try, and two answers |
| [Boricsev-Vypkhaniuk, 2018, 0-1](https://explorer.lichess.ovh/masters/pgn/Z2W1sEqG) | 6.Be2 Nfd7 7.f4 Nc6 8.Nf3 f6: a French centre taken apart |
| [Aschenbrenner-Tratar, Pula 2009, 0-1](https://explorer.lichess.ovh/masters/pgn/1c4MVYh0) | ...b5, ...Bb7, ...Na5, ...Rc8, ...c4. 28 moves |
| [Cunha-Kramnik, Rio 1991, 0-1](https://explorer.lichess.ovh/masters/pgn/51R5bx08) | ...c4 shuts the bishop on a2 out for the whole game |
| [Flores-Abdusattorov, 2019, 0-1](https://explorer.lichess.ovh/masters/pgn/8Ow3GIzu) | ...e6, ...g6, ...Nge7, ...d5 against h4 and f4 |

**Grand Prix with Bc4**
| Game | Why |
|---|---|
| [Ismagambetov-Jumabayev, World Blitz 2019, 0-1](https://explorer.lichess.ovh/masters/pgn/L6NjQTA1) | 6.f5 gxf5, ...d5, ...Be6, ...Ng6, **long castling**, ...h5-h4, ...d4. 24 moves |
| [Sluka-Babula, 2019, 0-1](https://explorer.lichess.ovh/masters/pgn/lWhP6QI0) | ...gxf5 and ...f4!, burying the c1-bishop; ...Ng6, ...Bb7, ...f5 |
| [Graham-Petrov, Hastings 2018, 0-1](https://explorer.lichess.ovh/masters/pgn/OJBPLfSe) | The same with short castling |
| [Meister-Manik, 1995, 1-0](https://explorer.lichess.ovh/masters/pgn/viZIcf46) | Warning: ...fxe4 and ...Ne5 too soon |
| [Tiviakov-Kasparov, Wijk aan Zee 2001, 0-1](https://explorer.lichess.ovh/masters/pgn/cQadxCg4) | The plan game: ...Na5, ...b6, ...Bb7, ...Nxb3, ...f5, rooks to e8 and g8 |
| [Macieja-Karjakin](https://explorer.lichess.ovh/masters/pgn/kgpDqgIU), [T.L. Petrosian-Karjakin](https://explorer.lichess.ovh/masters/pgn/EVDw6bxH), blitz 2004, both 0-1 | f5 met by ...gxf5, ...fxe4, ...Ng6 and into a better ending |
| [Aldama-Li Chao, Las Vegas 2012, 0-1](https://explorer.lichess.ovh/masters/pgn/D1aBTsDP), [Amir-Cheparinov, Olympiad 2010, 0-1](https://explorer.lichess.ovh/masters/pgn/2MJpuKUE), [Safranska-Palac, 2000, 0-1 in 11](https://explorer.lichess.ovh/masters/pgn/fsK8YQoI) | ...Na5 with ...b6 and ...c4 |
| [Badjarani-Akopian, Dubai 1999, 0-1](https://explorer.lichess.ovh/masters/pgn/JsGkuFb9), [Burovic-Cebalo, Pula 1992, 0-1](https://explorer.lichess.ovh/masters/pgn/5fqHSSFp) | ...Nd4, ...a5, ...dxe4 and ...d3 or ...b5 |
| [Boronyak-Osztobanyi, 2003, 1-0](https://explorer.lichess.ovh/masters/pgn/jtop4UNX), [Anand-Gelfand, Wijk aan Zee 1996, 1-0](https://explorer.lichess.ovh/masters/pgn/AhmSaksE) | How it goes wrong |

**Grand Prix with Bb5**
| Game | Why |
|---|---|
| [Shivaji-Stripunsky, Reno 2003, 0-1](https://explorer.lichess.ovh/masters/pgn/wDiFEgL7), [Heberla-Wojtaszek, 2002, 0-1](https://explorer.lichess.ovh/masters/pgn/GBA1AIti) | ...Nh6, ...O-O, ...d6, ...f5, ...Kh8, ...Bd7-c6: your trainer's structure played as a plan |
| [Mossong-P. Popovic, Vilnius 1995, 0-1](https://explorer.lichess.ovh/masters/pgn/bhot6UCw) | The same set-up with ...d5 and ...Nf5 |
| [Liu Qingnan-Wei Yi, China 2019, 0-1](https://explorer.lichess.ovh/masters/pgn/o1DWJRfQ), [Tari-Guseinov, online 2022, 0-1](https://explorer.lichess.ovh/masters/pgn/edeXsGNm) | 6...a6 7.Bd3 d6, ...Nf6, ...e5, ...Re8: 26 and 22 moves |
| [Kadric-Kozul, Sarajevo 2013, 0-1](https://explorer.lichess.ovh/masters/pgn/uVV8Y0wr) | 6...Nxb5 and ...d5-d4-d3 |
| [Samusenko-Zakhartsov, 2023, 0-1](https://explorer.lichess.ovh/masters/pgn/bDy2Dtgd), [Dolukhanova-Mekhitarian, Yerevan 2010, 0-1](https://explorer.lichess.ovh/masters/pgn/B6J9V3HQ), [Hodgson-Petursson, Reykjavik 1989, 0-1](https://explorer.lichess.ovh/masters/pgn/vvvR4K1H) | Three ways to use the d4-pawn |
| [G. Jones-Bates, Sunningdale 2010, 1-0](https://explorer.lichess.ovh/masters/pgn/IEExN24M), [Morozevich-Adams, Tilburg 1993, 1-0](https://explorer.lichess.ovh/masters/pgn/ggJUjmAJ) | Warnings |

**2.f4 and 3.h4**
| Game | Why |
|---|---|
| [Sveshnikov-Large, Oviedo 1992, 0-1](https://explorer.lichess.ovh/masters/pgn/PGBoKbRt) | Your exact line against its own inventor: ...Nf5, ...Bxf3, ...h5-h4, ...g5, knight to g3 |
| [Sveshnikov-Ree, Tilburg 1992, draw](https://explorer.lichess.ovh/masters/pgn/lKQCzT0I), [Noble-Banet, correspondence 2025, 0-1](https://explorer.lichess.ovh/masters/pgn/aOiGDP5c) | ...f6 to break the chain; ...Bxf3 and ...Qb6 to win d4 |
| [Larsen-Fischer, Denver 1971, 0-1](https://explorer.lichess.ovh/masters/pgn/tq8tGBgG) | The quiet 4.Be2: ...d6, ...e6, ...Nge7, ...a6, ...b5, ...Qc7 |
| [E. Pedersen-P.H. Nielsen, Denmark 1999, 0-1](https://explorer.lichess.ovh/masters/pgn/qtPiVOZB) | 4.Bc4 e6: ...d5, ...a6, ...b5, ...c4, ...Nd4 |
| [Skripchenko-Wojtkiewicz, New York 2004, 0-1](https://explorer.lichess.ovh/masters/pgn/cJP7DEq0), [Manish Anto-Pribelszky, Budapest 2021, 0-1](https://explorer.lichess.ovh/masters/pgn/Ig33ZElk) | 3.h4 Bg7 4.h5 met by development and a central break |

**Recent over-the-board games** (2020 to 2026, from the course database's master band; read in full with `ask model`, links from the tool, which I couldn't open). Several follow this
chapter's lines exactly, and nobody will have seen them in a book.

| Where | Game | What to look at |
|---|---|---|
| 3.Bc4, ...d6 set-up | [Topalov-Erdogmus, 2026, 0-1](https://lichess.org/broadcast/clash-of-generations-iii-veselin-topalov-vs-yagz-kaan-erdogmus/round-3/1yESZaqh/7vMjqq7N) | **The whole plan in one game.** ...Bg4xf3, ...e6, ...a6 and ...b5, ...Rb8, ...Rfc8; ...d5 only at move 19, when everything stands behind it; then ...b4 and a rook on b2. 33 moves |
| 4.O-O d6 5.c3, slow | [Vachier-Lagrave - Saric, Austria 2025, draw](https://lichess.org/broadcast/austrian-bundesliga-202425/round-9/MtTDys0f/EYyA6zix) | Lesson 1's position. ...Rb8, ...b5, ...a5-a4, ...e5, ...d5, each push hitting something; the 2700 player has nothing |
| | [Droin-Lacan Rus, France 2026, 0-1](https://lichess.org/broadcast/festival-apogee-2026-nimes-caissargues-pont-du-gard/round-5/Gn1qsPXs/v2pTAgfO) | ...a6, ...Rb8, ...b5, and ...b4 the moment he plays d4 |
| | [Stanciu-Parligras, Romania 2026, 0-1](https://lichess.org/broadcast/romanian-team-chess-championships-2026-mens-super-league/round-7/wPZRidjI/NBpjZ8bk) | ...e5 first; then ...a6, ...b5, ...Bb7, ...a5, ...c4, ...d5, ...f5 |
| | [Eugene-Medhus, Denmark 2026, 0-1](https://lichess.org/broadcast/kronborg-chess-open-2026--grand-master/round-7/U8RDRvtO/G2yqDhnN) | ...Na5 and ...c4, the c-file, and a better ending |
| ...and 6.e5 | [Baidetskyi-Orlov, Bundesliga 2026, 0-1](https://lichess.org/broadcast/german-bundesliga-202627-schachbundesliga/round-4/LHHlsufz/O8V2qS7P) | 6.e5 dxe5 7.Nxe5 O-O 8.d4 Nbd7 9.Qb3 e6 10.Nxf7: two pieces beat a rook and two pawns |
| Warning | [Kosakowski-Fedorovsky, Bundesliga 2024/25, 1-0](https://lichess.org/broadcast/german-bundesliga-202425--bundesliga/round-8/lW5HcvcH/0Xfla2RI) | 8.a4 d5 9.exd5 Nxd5 10.a5 and a6: the centre opened while his a-pawn runs |
| He has d4 and e4 | [Rapport-Mamedov, Gashimov Memorial blitz 2024, 0-1](https://lichess.org/broadcast/vugar-gashimov-memorial-2024--blitz/round-1/SiBjUJZ8/2TeViOkm) | From 4.c3 d6. ...Bg4, ...Nd7 to uncover the g7-bishop, ...Bxf3, ...e5, and the holes round his king |
| | [Celik-Durarbayli, 2026, 0-1](https://lichess.org/broadcast/american-cup-2026--blitz/round-3/2KXttzr5/NeZgznDm) | The other way: 7.Bb3 b5 8.d4 cxd4 9.cxd4 Bb7 and ...b4 |
| 4.c3 d6: the fork trick | [Vanczak-Pribelszky, Hungary 2026, 0-1](https://lichess.org/broadcast/hungarian-superleague-202526/round-7/nZDdz0tg/8vJJa89c) | **8.O-O Nxe4! 9.Nxe4 d5** 10.Bd3 dxe4 11.Bxe4 Nd7-f6, ...b6, ...Bb7-d5, a rook on c2: how to play against the lone d4-pawn |
| | [Vachier-Lagrave - Caruana, World Blitz 2025, draw](https://lichess.org/broadcast/fide-world-rapid--blitz-championships-2025--blitz-open-1-30/round-13/CZ7bYBmC/QeKSJsw1) | 8.h3 Nxe4 9.Nxe4 d5 at the very top |
| ...e6 and ...d5 | [N. Pedersen - A. Smith, Denmark 2026, 0-1](https://lichess.org/broadcast/danish-team-championship-20252026/round-6/LBRAOwIT/pExPeEQ9) | Lesson 2's Bg5 met by **...Re8**, with the knights still on b8 and e7; then ...Nbc6 and the b-pawn goes for activity |
| | [Klimkowski-Bogosavljevic, Croatia 2026, 1-0](https://lichess.org/broadcast/35-ekipno-prvenstvo-hrvatske-2026-croatian-team-championship-1-a-hsl/round-1/n3Mopgtr/fYfwXgpv) | 9.Qb3 at d5 and b7 |
| Nc3 and Bc4 | [Bartel-Vakhidov, online 2026, 0-1](https://lichess.org/broadcast/2026-chesscom-open--play-in-1/round-5/eMn7bScM/02rIVCL1) | Bg5, Qd2, h4-h5-h6 against ...a6, ...e6, ...Qc7, ...Nd7-e5: the attack is shut out |
| | [Movahed-Lazavik, Abu Dhabi, 0-1](https://lichess.org/broadcast/31st-abu-dhabi-international-chess-festival--blitz-open/round-6/FSoqt85Q/Qu0Jp0pa) | ...b6, ...Bb7, ...e6, ...a6, ...Qe7, ...Re8; ...e5 once his bishops have gone |
| | [Arizmendi-Yuffa, Spain 2023, 0-1](https://lichess.org/broadcast/spanish-league-honour-division/round-1/ACJOrvxA/kC5DpSj4), [Ding Yixin - Shuvalova, China 2026, 0-1](https://lichess.org/broadcast/2026-chinese-chess-league-division-a-finals/semifinals-game-1/8E8fYFLJ/2qZKznds) | ...Nge7 set-ups: ...Nd4, ...Bb7, ...d5; and ...h6, ...Kh7, ...e5, ...f5 |
| Bowdler | [Yuksel-Gurel, Turkey 2026, 0-1](https://lichess.org/broadcast/5-chess-365-training-camp-instructors-chess-tournament/round-2/49nba0WP/I4qTQaR5) | e4-e5 met by ...f5, then ...c4 and ...b5-b4 roll on the other side |
| | [Yuksel-Rzayev, Turkey 2026, 0-1](https://lichess.org/broadcast/5-chess-365-training-camp-instructors-chess-tournament/round-11/hScpcved/vnXV81YT) | 4.a4 Nc6, ...d5, ...Nd4xf3, ...Bd7-c6, and it's Black who attacks the king |
| Grand Prix 6.f5 Nge7 | [Biti-Palac, Croatia 2022, 0-1](https://lichess.org/broadcast/croatian-club-cup-final/round-2/kQvlsFd0/ZeDRkd2k), [Sluka-Fizer, Olomouc 2024, 0-1](https://lichess.org/broadcast/olomouc-chess-summer-2024--b1-im/round-3/XJOunc2h/HNb0EFvC), [Al-Mudahka - Karthik, 2023, 0-1](https://lichess.org/broadcast/world-rapid-team-championship-2023/round-3/txwhND86/0WKfQDTg) | Three ways to handle 7.fxe6: the f-pawn and ...b5, ...c4; the d-pawn and ...Nd4; the d-pawn, ...Na5xb3 and ...e5 |
| ...gxf5, a warning | [Schulze-Donchenko, German blitz 2024, 1-0](https://lichess.org/broadcast/german-blitz-championship-2024--open/round-7/rDoOWo04/Islkd6vr) | A pawn up, but ...Qc7 and ...Nd4 instead of ...d5: the c8-bishop first moves on move 29 |
| Grand Prix main line | [Martinovici-Bango, Tuscany 2026, 0-1 in 17](https://lichess.org/broadcast/2-tuscany-move/round-2/xIafdbZo/YTpoh0cu) | **The trap behind ...a5 and ...d3:** 14.Nc3 Nc6 15.cxd3?? Qb6+ and the b3-bishop has lost its guard |
| | [Hadzovic-Culum, 2024, 0-1](https://lichess.org/broadcast/it-chess-cup-agentlocator-2024/round-7/5ne1bQfQ/716HLHCY), [Rzayev-Atabayev, Turkey 2026, 0-1](https://lichess.org/broadcast/5-chess-365-training-camp-instructors-chess-tournament/round-8/3PMHZRP6/jQPPstCp) | ...d3 13.cxd3 Qxd3 and ...b6; and 11.Nd1 dxe4 12.Qxe4 Rb8, ...b5, ...Bb7 |
| Grand Prix 5.Bb5 Nd4 6.O-O a6 | [Tari-Flores, 2025, 0-1](https://lichess.org/broadcast/magistral-szmetan-giardelli--blitz/round-6/9sNDCnol/Hr5rFWTT), [Carrasco - Santos Ruiz, Spain 2021, 0-1](https://lichess.org/broadcast/spanish-championship/round-7/aVIhz3pN/qh9d3eNG) | ...dxc3, ...b5-b4, ...Nd7-e5; and ...b5, ...Bb7, ...Qb6-c6 on the long diagonal |
| | [Grgantov-Borrmann, Mitropa Cup 2026, 0-1](https://lichess.org/broadcast/mitropa-cup-2026--open/round-8/5wNaJEWe/M3FwOW0z), [Flierl-Handke, Bundesliga 2020, 0-1](https://lichess.org/broadcast/the-german-bundesliga-20192020/round-5/WvJMwWo2/HJa8lzEA) | ...a6 *and* ...Nh6: your trainer's knight with the easier sixth move |
| ...6...Nxb5 | [Tari-Predke, online 2023, 0-1](https://lichess.org/broadcast/aimchess-rapid-play-in/round-2/KV0TLIIu/PNeHQQlv) | Bishop pair, ...d6, ...Bd7, ...d5 |
| **Grand Prix 5.a4** | [Radovanovic-Kuru, Croatia 2025, 0-1](https://lichess.org/broadcast/croatian-team-championship-2025/round-5/G5AppNJ7/UaHsC7IS), [Akshat Sureka - Prazak, 2025, 0-1](https://lichess.org/broadcast/3rd-gambit-closed-tournament/round-2/mz8zaZcu/wYlRZghc), [Maltsevskaya - De La Riva, 2026, 0-1](https://lichess.org/broadcast/montenegro-open-mediterranean-championship-2026-open-a/round-5/4Yvn9DXr/bPMnmejP) | The trainer's 5...a6 against g3, Bc4 and Be2 |
| | [Paikidze-Krush, US championship 2026, 0-1](https://lichess.org/broadcast/us-chess-championships-2026-women/round-4/TydVB5RH/NlCQBSlZ) | 5...d6 6.Bb5 Bd7, then ...e6, ...Nd4 and ...d5 as in lesson 9 |
| | [tamojerry - OhanyanEminChess, online 2025, 1-0](https://lichess.org/game/9T0ef8y3), [Haunting_Games - LavishChess, online 2025, 1-0](https://lichess.org/game/ZuZGsOb4) | **Why 5...e6 fails:** 6.e5 d5 7.d4! and Nb5-d6; 6.e5 Nge7 7.Ne4 and Nd6 |
| 2.f4 chain, a warning | [Grafl-Ollenberger, Germany 2025, 1-0](https://lichess.org/broadcast/51-deutsche-meisterschaft-im-schnellschach-2025/round-6/B1a4WvdN/WnadvXsn) | 11.h3 and the bishop goes home to c8 instead of taking on f3 |

**Online games in the lessons' own lines** (same source):

| Lesson | Game | What to look at |
|---|---|---|
| 2b | [Rauddalstind - Karva](https://lichess.org/game/1PMl7J2y), both about 2000, 0-1 | 8.h3 Nxe4! 9.Nxe4 d5: ...Nd7-f6, ...b6, ...Bb7, ...Qd5, and in the end mate on g2 along the long diagonal |
| 2b | [Strange-Dark - Avempac3](https://lichess.org/game/D9iddQHm), [alexandr_gorokhov - Avempac3](https://lichess.org/game/yFTSBrJ9), 0-1 | The same with ...Nd5: trades into an ending where d4 is weak; and a knight sortie to b4 |
| 2b | [Goroshkov_Maksym - Lance5500](https://lichess.org/game/khWSof0c), 0-1 in 29; [evilhamburger - Popovich2020](https://lichess.org/game/RjhSmgSa), 1-0 | 11...Nc6 12.Bxc6 bxc6: the c-pawn takes d5; and the warning, 11...Bf5?? 12.Bxb7 |
| 5 | [dragan_majstor - Yellowstone2021](https://lichess.org/game/7y9ZhVfA), club level, 0-1 | 5.e5 d5 6.exf6 dxc4 7.fxg7 Bxg7 8.Nge2: ...Qh4, ...f5, ...Bd4+ |
| 6 | [HannosHenker - ronaldo77700](https://lichess.org/game/yMvvUcXk), 0-1 | The lesson's **11...Qd6** and the pawn trade on d5 and b2, move for move |
| 7 | [galan - gltv1](https://lichess.org/game/KxQ9m5xy), club level, 0-1 in 20 | 10.f4 d5 11.f5: how people really handle it |
| 4b | [Mikkel_Vinh - Chigorinez](https://lichess.org/game/diitnFLN), 0-1 in 29; [ro-bot - ex-champion](https://lichess.org/game/WlYbHMWU), 0-1 in 35; [BTSJ2000 - Ilya_champion](https://lichess.org/game/mvieZ6HG), 0-1 in 32 | ...h6, ...g5, ...Ng6, then ...h5 and ...g4. In all three the king never castles: it stands on e7 while a rook or two come down the h-file, with ...Nce5 and ...Qg5. The first is the cleanest |
| 4b | [Bartel - Moranda, Bundesliga 2026](https://lichess.org/broadcast/german-bundesliga-202526/round-13/zWMovFNV/nxJ5SaGi), 0-1; [Alexakis - Mamedov, 2023](https://lichess.org/broadcast/european-rapid-championship-2023/round-5/SbG5AJLh/glm5kYzd), 0-1; [Shevchenko - Vachier-Lagrave, 2023](https://lichess.org/broadcast/superbet-rapid--blitz-poland-25/blitz--round-6/ofT6WCog/yJyrjrsH) and [Carlsen - Nakamura, 2023](https://lichess.org/broadcast/airthings-masters--division-1/day-5--grandfinal/PEsybbFP/tvVlxKtW), draws | The same push by strong players against a slow set-up: ...g5 on move 4, 10, 8 and 7, and ...g4 soon after. I've only seen the moves around the push |
| 2c | [lowbrained - OlaugBollestad](https://lichess.org/game/wdtUkJ87), club level, 0-1 in 19 | 11...h6 12.Bf4 Bg4 13.h3 Bxf3 14.Qxf3 Nxd4: the whole idea in four moves, then ...Nf5, ...Nxb5 and ...Rc8 |
| 2c | [shuker29 - torolino](https://lichess.org/game/BUvcyvSv), club level, 0-1 in 33 | The same with 11...Bg4 at once, and ...Bxb2 as well |
| 2c | [Mohamad_123 - nonnevincopiuuna](https://lichess.org/game/92KE7KTZ), 0-1 in 20; [bingo95 - chapucero25](https://lichess.org/game/NzopYqRg), 0-1 in 29 | The lesson's exact position. The first (two players just under 2000) castles and still gets ...Bg4 in, because White forgot h3; in the second ...Bg4 comes on move 17 and breaks his kingside instead: gxf3 and ...Qh4 |
| 2c | [OneFinalDance - cutemouse83](https://lichess.org/game/NO4UmzTU), 0-1 in 25; [Suleyman_Chess06 - cutemouse83](https://lichess.org/game/pEqC2wPv), 0-1 in 50 | ...h6 and ...g5 done right, with ...Bg4 and ...Nf5 behind them; and the extra pawn turned into a win |
| 8b | [abedolah - Hossein_MZ](https://lichess.org/game/D3nEVpjR), 0-1 | **The 12.Bd3 trap for real:** 12...c4?? 13.Bxh7+ Kxh7 14.Qh4+ Kg8 15.Ng5, queens off on move 21 with White winning; the 2559-rated player got away with it |
| 8b | [Fititifi - MegatronusPrime911](https://lichess.org/game/VpOlBfw1), 0-1 | The same line with 11.Bb3: ...a6, ...c4, ...Ng6, ...Qb6+ and Qxb2 |
| 9 | [dr_xStranger - yoseph2013](https://lichess.org/game/8LeNqRrx), 0-1 | ...a5, ...Bd7-c6, ...Nd5-e3 |
| 11 | [princechinemerem2 - CrossingLine](https://lichess.org/game/5PPKiMQw), club level, 0-1 in 16 | The lesson's 10...Nf5 11.h3 Bxf3 12.Bxf3, and d4 falls |

**From the course database, first visit** (`ask model`; all won by Black, read in full). Mostly Lichess blitz of 2025 between 2300+ players, so expect mistakes on both
sides. They're useful because the plans are easy to see, and as a source of practice positions. The links come from the tool; I couldn't open them.

| Where | Game | What to look at |
|---|---|---|
| 8.cxd4 centre | [berval - fischerz](https://lichess.org/game/RXQ4uh2j) | ...Bg4 9.Qb3 O-O! 10.Qxb7 Na5, ...Nxc4, ...Bxf3, ...Qh4 |
| | [Miguelss - FastCavalier](https://lichess.org/game/BbeAhXeQ) | ...Bxf3, ...e5, ...Nd4, ...Nh5, ...Qh4, ...f5: dark squares after the g-pawn has moved |
| | [Shachar - Donchenko, Gibraltar 2020](https://lichess.org/broadcast/2020-gibraltar-masters-round-1/-/x7oi6EAF/2K06lsQU) | The quiet way: ...Bxf3, ...Rfc8, ...b5, ...Nd7-c4 |
| | [Carlsen - Nepomniachtchi, online 2020](https://lichess.org/broadcast/chess24-legends-of-chess-day-8/-/cjwGQfIL/qwZk1NaN) | Same pawns, ...Bg4-h5 and ...Nxg4 |
| Nc3 and Bc4 | [Funo09 - yoseph2013](https://lichess.org/game/9dsRgSi0) | ...e6, ...Nge7, ...d5-d4, ...h6, ...e5, ...f5 in 27 moves |
| | [afgano45 - Avempac3](https://lichess.org/game/eXj2MMDD) | Bg5, Qd2, Bh6 met by ...Bg4, ...Nd4, ...Be6, ...b5-b4, ...d5 |
| | [BTSJ2000 - dadragonwarrior](https://lichess.org/game/XpvEyW9r) | ...Bg4, ...Nd4, ...Be6, ...Nxb3, ...d5 |
| Bowdler, 5.e5 d5 | [karagioules - Dmiktor](https://lichess.org/game/lF0qm3V7) | The gambit with Nf3 and ...Nc6 in; ...Nb4. 22 moves |
| Bowdler, ...d5 | [My_Croft - timeisnigh](https://lichess.org/game/0WSBcfgg) | 7.Ba2: ...Nb4, ...O-O, ...d4, ...Bd6, ...Nbd5. 15 moves |
| | [HannosHenker - LightusDaleon](https://lichess.org/game/xUu6TRTv), [interestinglandscape - Prettyfishy](https://lichess.org/game/vcowczNV) | ...Be6, ...O-O, then ...d4 at the right moment; ...Nb4 and ...Nxd3 |
| 3.Nf3, 4.O-O | [Miguelss - ulfisawulf](https://lichess.org/game/spZMbk2t), [slimutr - Nagibator_pro-3000](https://lichess.org/game/wJL3rCdH) | ...d5 and quick development. 19 and 17 moves |
| 4.a3 | [ikica77 - evg85](https://lichess.org/game/ofxl22Sq) | ...Nf6, ...Be7, ...d5-d4, ...Bxe4, ...c4 |
| Grand Prix f5 | [Joejan - QuCaNi](https://lichess.org/game/mGQVVUPo) | ...gxf5, then ...d5 and ...Be6 at once, ...Nd4xb3, ...Bd4+. 19 moves (castling first is safer) |
| | [Dmitry_Kornilovich - gmsoonnegr](https://lichess.org/game/Au1Bny9d), [puri90 - Rekcul](https://lichess.org/game/hJDQqVRt) | Castling long behind ...gxf5 |
| | [konigon - BiletskiyDanylo](https://lichess.org/game/wEft6xSk), [Anonymous61 - DiabloDiabloDiablo](https://lichess.org/game/P5AJptVv) | ...Nge7 7.fxe6: taking back with the f-pawn (...Na5, ...c4) and the d-pawn (...h6, ...g5, ...Ng6) |
| Grand Prix main line | [ILLYA_Belov - SAMF64](https://lichess.org/game/pV752SJp) | ...Nd4, ...a5, ...dxe4, ...d3, ...Nc6-d4 |
| | [diego_corrales - Semkov](https://lichess.org/game/gZK0wtcC), [Davidenko_Evgeny - yoseph2013](https://lichess.org/game/crpy3XHH) | ...d3 with ...b6 or ...b5 and ...Bb7 |
| Grand Prix Bb5 | [lanchester1 - JeandeMurol](https://lichess.org/game/IIVDcy3Y) | The trainer's 6...Nh6: ...O-O, ...Ng4, ...d5, ...Ne3. 21 moves |
| | [AlObai - Ignathor](https://lichess.org/game/6OQGGfu5) | **9.Bb3 d3!** |
| | [Jeep80 - pbkttc](https://lichess.org/game/FcqI3R2F) | 9.b3 d3! 10.Nc3 Qb6+ and the b5-bishop falls |
| | [gangulenkov - Moonblaze](https://lichess.org/game/Q1lQ69Mh), [RoMoDi - maxnov_kon](https://lichess.org/game/zstEpema), [PI3K - RealCopyOfCopy](https://lichess.org/game/gQgI4I6m), [cingiz96 - We-Chess](https://lichess.org/game/KY38vq4u) | Four more ways to feed the d4-pawn; the last takes 14 moves |
| 6.Bc4 | [smeets - CakeinSpace](https://lichess.org/game/7uURyzwW), [ShahxaibKhan - SHIDFAR2007](https://lichess.org/game/NUdNi9cp) | The bishop goes back to c4 |
| Grand Prix 5.a4 | [Ignathor - rodion_romanovich64](https://lichess.org/game/mvxnf76Q) | 5...b6 |
| 2.f4 | [Ivan_Alekseevich - IsacApawn](https://lichess.org/game/1MpcO11Q) | ...Bg4, ...Nh6-f5, ...Bxf3, ...Qb6, ...g5. 28 moves |
| | [gmmitkov - friomarmol](https://lichess.org/game/mznhSP8F), [Demon_of_Draws - Big_Shamool](https://lichess.org/game/INBW5aH6) | ...Nh6-f5 and ...Qb6; ...f6 to break the chain |
| 3.h4 | [ayrtonsenna76 - shkomm](https://lichess.org/game/jFZGYjRU), [Valerii1122334455 - AP-2804](https://lichess.org/game/kw8uM61e) | 21 and 30 moves |
| | [tacticthunder - Bardiya___Daneshvar](https://lichess.org/game/aku7vw12) | 5.Bb5 d6 6.d3 Qa5+ wins a piece |
| 4.Qf3 | [GersonNdG - Journeytothrpeak96](https://lichess.org/game/CswsYKMr) | 6...Ke7 and out again |
| Two isolated d-pawns | [satlan - Androshka_Vladimirov](https://lichess.org/game/zWBSrH86), [OneFinalDance - cutemouse83](https://lichess.org/game/NO4UmzTU) | ...Bd7, ...Nf5, ...d4; ...h6, ...g5, ...Bg4, ...Nf5 |

## 8. Lesson outline

**How I chose.** First by how often you get the position times what people lose there, then by how much there is to understand. A
lesson mostly runs along one line of moves; where a step needs a position of its own (SCHEMA.md now allows that) I've written *own start*. Other side lines go into the plans' lines, the
practice positions or another lesson. Numbers in brackets are what the tool says the move gives up; **T** = the move the player's trainer drills (section 1). Level 1 = must know. A few
questions have one good answer (8.cxd4 in lesson 3, the last one in lesson 7, three of the four in lesson 4b, 12.exd5 in lesson 8b, 9.d3 and the last two in lesson 10b) and say so; all the others are real choices of plan.
Every first move with a number in brackets has been judged by the tool. The longer continuations are partly tool lines and partly mine, checked for legality only, so let `ask check` confirm
each one before it goes into a lesson.

| # | Position | Games % | Level | The question it answers |
|---|---|---|---|---|
| 1 | 3.Bc4 Bg7 4.O-O | 1.10 | 1 | Which set-up against the c4-bishop, and when do I hit e4? |
| 2 | 3.Bc4 Bg7 4.c3 | 1.21 | 1 | How do I meet d4 when a pawn stands behind it? |
| 2b | 4.c3 d6, the other road | part of 1.21 | 1 | He has the whole centre. When can I take on e4? |
| 2c | 4.c3 e6, and both sides have a lonely d-pawn | about 0.6 | 1 | The pawns look like twins. Whose is weaker, and what holds it up? |
| 3 | ...8.cxd4 | 0.18 | 2 | He has both centre pawns. Now what? |
| 4 | 3.Nc3 Bg7 4.Bc4 | 1.20 | 1 | Three set-ups, no hurry: how do I pick? |
| 4b | The same with the trainer's ...e6 and ...Nge7, then Bg5 and Qd2 | about 0.1 | 2 | Which move can I play now but not after castling? And which of his pieces has no squares? |
| 5 | Bowdler 3.Nc3, then 4.a4 | 0.88, 0.47 | 1 | The bishop came out first. Chase it, or hit the centre? |
| 6 | Bowdler 7.Bb3 | 0.22 | 2 | I got ...d5 in. Now what? |
| 7 | Bowdler 4.a3 b5 | 0.23 | 2 | Break in the centre, or stop f4-f5 first? And who takes back on f5? |
| 8 | Grand Prix 6.f5 | 0.11 (and every f5) | 1 | Which pawn takes, and when may I eat on e4? |
| 8b | The trainer's 11...c4 | rare | 2 | The same push, one move apart: best once, losing once. Why? |
| 9 | Grand Prix 8.Qe1 | about 0.35 | 2 | His attack is ready. Which piece do I trade? |
| 10 | Grand Prix 4.Nf3, then 5.Bc4, 5.a4 or 5.Bb5 | 1.84 | 1 | Same pawns, three bishops: which answer goes with which? |
| 10b | Grand Prix 5.Bb5 Nd4 | 0.92 | 1 | What is the d4-pawn good for, and has his bishop lost its way home? |
| 11 | 2.f4 with c3 and e5 | 0.45 | 2 | A big chain: where's the hole? |
| 12 | 3.h4, then h5 | 0.39 | 2 | He's coming down the h-file. Do I react? |

### 1. The bishop looks at f7
`1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.O-O` | then `d6 5.c3` | then `Nf6 6.d3 O-O 7.Nbd2 Nc6 8.Re1` | then `Rb8 9.Bb3 b5 10.Nf1 a5 11.h3 a4 12.Bc2 e5 13.Ne3`

**Ask 1, after 4.O-O.** The bishop eyes f7, and White can play e5, or c3 and d4. Set up your side.
- *...d6, then ...Nf6* (0): takes e5 away first, so the knight can go where it hits e4.
- *...Nc6* (2): keeps both set-ups open; what strong players mostly play.
- *...Nf6 at once* (4): only if you know 5.e5 Ng4 6.Bxf7+ Kxf7 7.Ng5+ Ke8 8.Qxg4. Nobody has lost a piece; you've lost castling.
- Tempting: *...e6* (6), the right idea one move too soon. 5.d4 cxd4 6.Nxd4, he takes back with a piece, c3 is free for his knight, and it's a
  good Open Sicilian for him. A third of 2000s play it and club players get away with it (53 from 106 games), so say "his kind of game", not "this loses".

**Ask 2, after 4...d6 5.c3.** What did that move cost him?
- *...Nf6* (0): e4 can't be guarded by a knight from c3 any more. He has to spend a move on it.
- *...Nc6* (4): fine, but 6.d4 Nf6 7.d5 gives him the space.
- Tempting: *...Bg4??* (29) 6.Bxf7+ Kxf7 7.Ng5+ and Qxg4: the g4-bishop has no protector until a knight stands on f6. *...a6* (7) is too slow
  for 6.d4. (Lesson 3 uses the same ...Bg4 at the right moment. Say so there.)

**Ask 3, after 8.Re1.** Nothing is hanging and he's in no hurry. What's your plan?
- *...a6, ...Rb8, ...b5, then ...b4* (0): take space, then break the c3-pawn that holds his centre.
- *...Na5, ...a6, ...b5, ...e5* (0): chase the bishop to c2, then build. Yu Lie-Li Chao is this plan start to finish.
- *...e5* (1): no d4 for him, ever; then ...h6, ...Be6 and ...d5 in your own time.
- *...d5* (1): open the centre while his d2-knight still shuts in the c1-bishop.
- *...Bg4* (3), the second most popular: not bad, just early. Nothing leans on the f3-knight until a pawn stands on d4 (lesson 3), and h3 makes the bishop decide.
- Tempting: *...b5?* (10) 9.Bxb5. Prepare it first.
- What club games say (section 1): ...b5-b4 helps a little, ...e5 and ...d5 cost a little. All are sound; the queenside is the easiest to play. If you do choose ...e5, you owe the position ...d5, and
  that's the next question.

**Ask 4, after 13.Ne3.** You've pushed his bishop back to c2, and his knight has walked from b1 to e3. What does he want there, and what's your best move?
- *...d5!* (0): now. It takes both squares he wanted, c4 for the pawn and d5 for the knight: 14.exd5 Nxd5 15.Nxd5 Qxd5. One 2000 in twelve plays it.
- *...Ba6* (3), *...Be6* (4): aimed at the same two squares, a move slower.
- Tempting: *...h6* (7), the tidy move; the stronger the players, the more of them choose it. 14.c4! and your queenside comes apart. *...Re8* (9) the same way. *...b4?* (17) hands him c4 and the
  a4-pawn.
- In the text: a move earlier, after 12.Bc2, three in ten want ...b4 (7), which leaves a4 to the bishop; ...e5 (0) comes first. The line is Vachier-Lagrave-Saric 2025, drawn a few moves later: a
  2700 player had nothing.

**Rule.** Answer the c4-bishop with ...d6 or ...e6 before the king's knight moves; when he plays c3, hit e4.
*Signs:* Bc4 with e4-e5 available; c3 occupied by a pawn. *Not when:* ...e6 with d4 still to come and his knight free to go to c3; or he has no bishop on c4 yet. In the Alapin (2.c3 Nf6!
3.e5 Nd5, both **T**) the knight goes out at once, because d5 is free.
**Models.** Vachier-Lagrave-Saric, Droin-Lacan Rus, Stanciu-Parligras, Yu Lie-Li Chao, Markidis-Vouldis. **Practice.** That Alapin position as the case where the rule is wrong; 6.Re1 O-O 7.h3? Nxe4! 8.Rxe4 d5 (the fork trick, or keep it for lesson 2b); a ...b5-b4 position; the
Bxf7+ trap with colours reversed.

### 2. He builds with c3
`1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.c3` | `e6 5.d4` | `d5 6.exd5 exd5 7.Bb5+` | `Bd7 8.Bxd7+ Nxd7 9.O-O Ne7 10.Re1 O-O 11.Bg5`

**Ask 1, after 4.c3.** He wants d4 with a pawn behind it. How will you meet it?
- *...e6* (0, **T**): so that d4 is answered by ...d5, hitting the bishop.
- *...d6, ...cxd4, ...Nf6* (1): let him have the centre, then attack it with pieces (lesson 3). It's the set-up you already have from lesson 1, and it does better between people in all three
  bands (section 1), so give it equal billing. Lesson 2b shows what comes next.
- *...Nc6* (3): the same, less precise: 5.d4 cxd4 6.cxd4 d6 and d5 will come with tempo.
- Tempting: *...Nf6* (8) 5.e5, and the knight has to move again (...Ng4 and ...Ng8 are equally good); he gets d4 for nothing.

**Ask 2, after 4...e6 5.d4.** Take, push or wait?
- *...cxd4 6.cxd4 d5* (0, **T**): simple and good. His knight gets c3, and after 7.exd5 exd5 both of you have a lonely d-pawn. That middlegame has its own lesson, 2c.
- *...d5* (1): keep the tension while his own c3-pawn sits on his knight's square. The rest of this lesson goes this way, because with the c-pawns still there each decision has a clear reason. Tell the
  player that it isn't the trainer's order.
- Tempting: *...Ne7* (9) or *...Nc6* (10), "develop first": 6.dxc5 and you never get the pawn back comfortably.

**Ask 3, after 7.Bb5+.** Which piece blocks?
- *...Bd7* (0): trades your problem bishop and lets the b8-knight recapture towards c5.
- *...Nd7* (2): keeps bishops on; harder to play, and people do badly with it.
- Tempting: *...Nc6* (8). It develops, but it's pinned and nobody guards c5: 8.dxc5.

**Ask 4, after 11.Bg5.** What does he threaten? Which defence leaves you best placed?
- *...Re8* (0): guards the knight and takes the open file. Next ...h6 and ...g5 (now they work) and ...Nf5, to win his last bishop: 12.Nbd2 h6 13.Bh4 g5 14.Bg3 Nf5. *...Nf6* (3): steps into the line, heads for e4. *...f6* (5): most popular, but e6 becomes a hole.
- Tempting: *...h6??, ...Qc7??, ...Qb6??, ...cxd4??* (all 40+): 12.Bxe7. Rook and bishop both hit e7, and the queen was the only guard.

**Rule.** Before he plays d4, know what you'll hit when he does. Block a check with the piece that has no other job.
*Signs:* c3 played, bishop on c4, your b8-knight guarding c5. *Not when:* his knight can take back on d4 (lesson 1).
**Models.** Bernadskiy-Cahaya (this line to move 35), N. Pedersen-A. Smith (11.Bg5 Re8), Safarli-Iturrizaga (...cxd4); Klimkowski-Bogosavljevic for 9.Qb3; Toufighi-Harika as the warning. **Practice.** 9.Bb5+ Nbc6! with two
isolated pawns (why the knight is right there); 7.Qe2+ Ne7; ...Nf5 against an isolated d4-pawn.

### 2b. He takes the whole centre. When can you take on e4?
*The other road against 4.c3, and a must if ...d6 is recommended (section 9).*
`1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.c3 d6 5.d4 cxd4 6.cxd4 Nf6 7.Nc3 O-O 8.O-O` | `Nxe4 9.Nxe4 d5 10.Bd3 dxe4 11.Bxe4 Nd7 12.Bc2 Nf6 13.Bb3` | *own start* `...7.Nc3 O-O 8.Bb3` |
`Bg4 9.O-O Nc6 10.Be3`

**Ask 1, after 8.O-O.** Two pawns in the middle, his pieces are out, his king is safe. What can you hit?
- *...Nxe4!* (0): 9.Nxe4 d5 and the pawn attacks bishop and knight. You get the piece back, and all that's left of his centre is a pawn on d4 with no neighbours. One 2000 in twelve plays it.
  Half of them answer 9.Bxf7+ Rxf7 10.Nxe4. Then you have both bishops, and only Ng5 to mind: *...h6* (0) or *...d5* (2). The favourite *...Bg4* (9) runs into 11.Neg5 and Qb3+, and *...Nc6* (6) into d5.
- *...Bg4* (2): sound as well, but his queen takes back on f3, nothing falls on d4 while your knight is on b8, and he keeps both pawns. *...a6 and ...b5* (3) the same.
- *...Nc6* (5) 9.d5 Na5: he gains time and space.
- Tempting: *...Nbd7* (12): in the way of your own bishop, and nothing leans on d4.

**Ask 2, after 13.Bb3.** Nothing hangs. His d-pawn will be alone for the rest of the game. What do you do about it?
- *...b6, ...Bb7 and ...Bd5* (0), with ...e6 behind it: stand in front of the pawn, and swap the bishop that looks at f7. Vanczak-Pribelszky: 17...Bd5 18.Bxd5 Qxd5, then a rook on c2.
- *...Nd5* (2), then ...b6 and ...Bb7: the knight holds the square (Strange-Dark - Avempac3: the pieces come off, your queen takes over d5 and a2 falls). *...Bf5-e4-d5* (2): the bishop goes there by another road.
- *...Bg4* (2): hit the knight that guards d4. Half of all players do; have an answer to 14.h3.
- I looked for a mistake people really make here and there isn't one, so say so: the whole question is which square you name. For the format take *...Qb6* (4) 14.Re1 e6 15.Ne5 Bd7 16.Nxd7 Nxd7 17.d5, with a
  `checked` note. Nobody stood on d5, so the weak pawn runs.

**Ask 3, own start after 8.Bb3.** The same position, but his bishop is one square further back. What now?
- *...Nc6* (0) or *...Bg4* (1): bring a second and third piece to bear on d4. *...a6* (3): ...Nc6-a5 and ...b5.
- Tempting: *...Nxe4??* (35) 9.Nxe4 d5: the fork has only one prong now. The knight walks away and you're a piece down. (Hardly anyone plays it here, so `checked`; it's the point of asking.)
  *...b5* (16) 9.e5. *...Nbd7* (6).
- In the text, three things to check before ...Nxe4. **His bishop is on c4** (not b3 or e2). **Only the knight can take back.** That's why the fork works: on e4 it no longer guards d5. If the queen or
  a rook takes instead, the knight stays on c3 and simply takes the d5-pawn: 8.Qe2 Nxe4?? 9.Qxe4 (38), 8...Nc6 9.Re1 Nxe4?? 10.Rxe4 (39). **You've castled** (7...Nxe4?? 8.Nxe4 d5 9.Bb5+, 35).
  All three hold after 8.O-O, 8.h3, 8.Bg5 and 8.Be3, which is what nine 2000s in ten play, and ...Nxe4 is the best move against each of them. Against 8.h3 and 8.Be3 it's the only good one: ...a6 and ...Nc6 give
  up 7 to 9.

**Ask 4, after 10.Be3.** Everything points at d4 and it's holding. One more useful move, or now?
- *...e5* (0), *...Nh5* (1) or *...Nd7* (2): now. After ...Nd7 11.h3 Bxf3 most 1800s take back with the queen, and 12.Qxf3 Nxd4 wins the pawn; so it has to be 12.gxf3, and his king has a draught.
  Rapport-Mamedov: 11.Ne2 Bxf3 12.gxf3 e5 13.dxe5 Ndxe5, then ...h5, ...Ng4 and ...Qh4.
- Tempting: *...Rc8* (7) and *...a6* (7), what half of 2000s choose: 11.h3 Bxf3 12.Qxf3, and his centre stands for good. *...Bxf3* (9) unasked does the same. *...Qa5* (11).

**Rule.** With his bishop on c4 and only a knight guarding e4, look at ...Nxe4 and ...d5 before anything else.
*Signs and Not when:* the three checks above.
**Models.** Vanczak-Pribelszky, Rauddalstind-Karva (two club players, 8.h3: blockade, ...Bb7 and mate on g2), Strange-Dark - Avempac3, Vachier-Lagrave - Caruana (8.h3, level), Rapport-Mamedov; warning
evilhamburger-Popovich2020 (11...Bf5?? 12.Bxb7). **Practice.** The same trick from the Four Knights, `1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6 4.Bc4 Nxe4!`; `1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.O-O d6 5.c3 Nf6 6.Re1 O-O
7.h3? Nxe4! 8.Rxe4 d5` (now a rook takes and it still works, because a pawn stands on c3 and no knight guards d5); 9.Re1 with the knight on c3 as the case where it fails.

### 2c. Two lonely d-pawns
*Both of the trainer's roads after 4...e6 end here (5.d4 cxd4, and 5.O-O Ne7 6.d4 cxd4), so it's the middlegame his own opening moves will bring him to most often in this chapter.*
`1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.c3 e6 5.O-O Ne7 6.d4 cxd4 7.cxd4 d5 8.exd5 exd5 9.Bb5+ Nbc6 10.Nc3` | *own start* `...10.Nc3 O-O 11.Bg5` | *own start* `...10.Nc3 Bg4 11.h3 Bxf3 12.Qxf3 O-O 13.Bxc6` | the same,
after `bxc6 14.Be3 Nf5 15.Rfd1 Re8 16.Rac1`

**Ask 1, after 10.Nc3.** Each of you has a pawn on the d-file with no neighbours. They look like twins. Whose is weaker, and what do you do about it before anything else?
- *...Bg4!* (0, **T**): his. It leans on the f3-knight, and your g7-bishop and c6-knight both look at it. 11.h3 Bxf3 12.Qxf3 O-O and nothing guards d4 any more. Either he
  spends a move on it (13.Be3 a6 and ...Nf5 hits it again) or he takes on c6 and gives your d5-pawn a neighbour (question 3). One player in twenty-five plays it.
- *...O-O* (3), what nine in ten play. Sound, but 11.h3! takes g4 from your bishop for good, and then they really are twins.
- *...h6* (4) or *...Be6* (4): useful moves that let him play h3 as well.
- Tempting: *...a6* (5), "ask the bishop": 11.Bxc6+ Nxc6 12.Bg5 and he gains time against d5. *...Nf5* (12), to hit d4 with a third piece: it lets go of d5. Hardly anyone plays it, so `checked`.

**Ask 2, own start after 10...O-O 11.Bg5.** Half of all 2000s play this instead of 11.h3. He's looking at the knight that guards d5. Your move?
- *...Bg4* (0): the chance is back. 12.Bxc6 bxc6 13.Re1 Re8 14.h3 Bxf3 15.Qxf3, and look at the pawns: yours has a neighbour now and his hasn't.
- *...h6* (2): if 12.Bh4, then *...g5!* (0) 13.Bxc6 bxc6 14.Bg3 Bg4: it breaks the pin, and the bishop comes to g4 with everything aimed at d4. If 12.Bxe7 Nxe7, you've got the bishop pair and an easy game.
- *...Be6* (4) or *...f6* (4): hold what you have. ...f6 leaves e6 bare; don't add ...g5 to it (see *In the text*).
- Tempting: *...Qb6* (7): 12.Bxc6 Nxc6 13.Nxd5. Your queen and the e7-knight held d5; the queen has just left, and the knight gets pulled away to c6. *...a6* (6) 12.Bxc6 bxc6 13.Re1.

**Ask 3, own start after 13.Bxc6.** Two ways to take back. Which pawns do you want?
- *...bxc6!* (0, **T**): d5 has a neighbour, d4 hasn't, and the b-file is yours.
- Tempting: *...Nxc6* (5), "keep the pawns healthy": 14.Be3, and your d5-pawn is as lonely as his again, and it's attacked twice.
- (There's no third plan here, so say that there are only two.)

**Ask 4, after 16.Rac1.** You're better. Nothing hangs. How do you use it?
- *...Nxe3* (0) 17.fxe3, then ...Re6 and ...Rae8: his e3-pawn is backward and all the open lines are yours.
- *...Re6* (0, **T**) with ...Rae8; the trainer's line goes 17.Na4 Nxe3 18.fxe3 Qg5. *...Nh4* (0): move the queen first.
- *...Rb8* or *...Qb6* (2): the b-file. The commonest choices, a little slower.
- Tempting: *...Qh4* (9): active, and in the way of your own knight and rook. (Few play it, so `checked`.) No common move is a mistake here. Say so: the point is that his weak squares are on the e-file, not the c-file.

**Rule.** When both sides have a lonely pawn, hit the piece that guards his before you tidy up your own side.
*Signs:* pawns on d4 and d5 with no neighbours, his knight on f3, your bishop on g7. *Not when:* he has played h3 already, or his bishop can take back on f3 and hit d5 (9.Bb3 or Be2 lines): count d5 first.
**In the text.** When may you push the g-pawn? After ...h6 and Bh4, with ...Bg4 to follow, ...g5 is the best move on the board. But ...f6 *and* ...g5 lose games: Black does 13 points worse with them than without (110 games, +-8; the
same in the version with the light-squared bishops off, 144 games, +-7). It hurts club players and 2300s alike, and masters not at all, so the pawns aren't wrong in themselves; most people don't know what to do next with their king.
The trainer drills exactly that in the 5.d4 line, 12.Bg5 f6 13.Bf4 g5. It also has 12...O-O there, which gives up nothing: recommend that one.
And 8.Bb3, which nearly half of 2000s play instead of the check in the 5.d4 line (the trainer has nothing on it): 8...Ne7 9.O-O O-O 10.Nc3 *...Nbc6* or *...Be6* (0). It's level and calm, but his bishop now looks at d5, so ...Bg4xf3 and ...Nxd4 costs you
that pawn in return. Count before you copy the trick.
**Models.** lowbrained-OlaugBollestad (club, 19 moves), shuker29-torolino, Mohamad_123-nonnevincopiuuna and bingo95-chapucero25 (this exact position), OneFinalDance-cutemouse83 (...h6 and ...g5 with ...Bg4 and ...Nf5).
**Practice.** Isolated pawns from another opening (Valasok01012014-discipline2026 is an English, FigureOfLife-ANecevski a Semi-Slav); one with h3 already played, where ...Be6, ...h6 or ...Qb6 is the plan; one
where ...Bxf3 is met by Bxf3 and d5 falls.

### 3. He gets both centre pawns
`1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.O-O d6 5.c3 Nf6 6.Re1 Nc6 7.d4 cxd4 8.cxd4` | `Bg4 9.d5` | `Ne5 10.Be2 Bxf3 11.Bxf3 O-O 12.Nc3`

**Ask 1, after 8.cxd4.** You're ready to castle. Should you?
- *...Bg4!* (0): the f3-knight is what holds d4. The pin works now and didn't on move 5: your f6-knight protects g4.
- Tempting: *...O-O* (7), two players in three: 9.d5 Ne5 10.Nxe5 dxe5 11.a4 and your pieces have no targets. *...d5* (22) 9.exd5 Na5 10.Bb5+ with your king
  still on e8. *...Nxe4* (29) 9.d5. *...a6* (9) is too slow.
- After 6...O-O the same position with your king safe: ...Bg4 again (0), and now ...d5 is playable (5).

**Ask 2, after 9.d5.** The knight is hit. Where to?
- *...Ne5* (0): into the middle, still leaning on f3.
- *...Bxf3 10.gxf3 Ne5* (5): his king has no pawns in front of it. Gives up a little on the board and scores best between people.
- *...Nb8, ...Nbd7, ...Nc5* (6): the slow, safe way round.
- Tempting: *...Na5* (13), out of play after 10.Bf1. *...Nb4??* 10.Qa4+.

**Ask 3, after 12.Nc3.** He has the bishop pair and more space. Why are you fine, and what's the plan?
- *...Nxf3+, then ...Nd7-e5 or -c5* (0): best on the board. Take the bishop before it gets back to e2 and f4 hits your knight. With his light-squared bishop gone, nothing
  covers c4 and d3 for him, and your other knight can use them. One 2000 in seventeen plays it: people don't like giving a good knight for a bishop that looks bad.
- *...Rc8, ...Qa5 or ...Nc4* (3): keep the pieces on, take the c-file and squeeze b2. Three points worse on the board, yet it scores better between people (55 against 50). A real
  choice, so show both and say why.
- *...a6 and ...b5, or ...Nfd7-c5* (4): slower; the knights head for c4 and d3.
- Tempting: *...e6* (9), to break up his d5-pawn: 13.dxe6 Nxf3+ 14.Qxf3 fxe6 15.Qe2 and 16.e5, and the weak pawns are yours. *...b5* (5) 13.Nxb5. Few play either, so the checker
  will want a `checked` note.

**Rule.** When he has two pawns side by side, hit what holds them up before you tidy your own house.
*Signs:* d4 leaning on one knight; your g7-bishop and c6-knight already aimed at it. *Not when:* g4 has no protector (Bxf7+), or e5 comes with tempo
(6...Bg4 7.e5).
**Models.** Carlsen-Nepomniachtchi, berval-fischerz, Shachar-Donchenko, Celik-Durarbayli (...b5 and ...Bb7 instead); warnings Berzinsh-Zhigalko and Janev-Acher. **Practice.** 9.Nc3 O-O! or ...Bxf3 (the bait on b2
works); a c3-d4 centre from another opening.

### 4. Nc3 and Bc4: no hurry, so what's the plan?
`1.e4 c5 2.Nf3 g6 3.Nc3 Bg7 4.Bc4` | `Nc6 5.d3` | `d6 6.O-O Nf6 7.Bg5 O-O 8.Qd2` | *own start* `1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.O-O d6 5.Re1 Nf6 6.d3 Nc6 7.Nc3 Bg4 8.h3 Bxf3 9.Qxf3 O-O 10.Qd1 e6
11.a3 a6 12.Ba2 b5 13.Bf4 Nh5 14.Be3 Rb8 15.Qc1 Qd7 16.Nd1 Rfc8 17.Bh6 Nf6 18.Bxg7 Kxg7 19.Qf4`

**Ask 1, after 4.Bc4.** What can he still do that you'd rather he didn't?
- *...Nc6* (0): now d4 costs him something.
- *...a6* (5) and ...b5, *...d6* (4), *...Nf6* (4): each good in the right hands, each lets something through (d4, or e5 and Bxf7+). Club players score 38 after
  ...Nf6 (34 games).
- Tempting: *...e6* (9): 5.d4 cxd4 6.Nxd4. Honest note: people score as well with it, so the price is a harder game, not a lost one.

**Ask 2, after 5.d3.** Everything reasonable is equal here. So choose by the pawn break you want.
- *...e6, ...Nge7, ...O-O, ...d5* (0), and ...d4 if he lets you: Kahrovic-Nabaty. Of everything you can aim for here, getting ...d5 in is what helps club players (+5, section 1).
- *...d6* (0, **T**). The trainer goes on with ...e6 and ...Nge7 (lesson 4b). This lesson takes *...Nf6 and ...O-O*, which is as good and is the set-up of lesson 1 again: then ...Bg4xf3, ...e6, ...a6 and ...b5, and ...d5 last of all: Topalov-Erdogmus. Or ...b6, ...Bb7 and patience: Kokarev-Inarkiev. In that order: 5...Nf6 at once (0) allows
  6.e5 Ng4 7.Bxf7+, level on the board, and it takes some nerve.
- *...a6, ...Rb8, ...b5* (2): space, and the bishop loses its diagonal: Xheladini-Van Wely. Say that it needs care: club players who go for ...b5 early do a little worse (-4).
- Nothing people often play here is wrong (0 to 2), so say that. The real mistake is to have no break in mind. For the format's one mistake take *...Nd4* (9): 6.Nxd4 cxd4 7.Qf3 threatens mate on f7
  before you can take the knight. Few play it, so the checker will want a `checked` note.

**Ask 3, after 8.Qd2.** Bh6 is coming, to swap the bishop that guards your king. Do you mind?
- *...Bg4* (0): break his kingside first. If 9.Bh6 Bxf3 10.gxf3 Nd4 and it's his king that's open.
  Most people step back with 9.Ne1: then ...Nd4, the bishop goes to d7 or e6 when f3 comes, and ...b5 is next.
- *...Be6* (0): offer his best bishop a trade. After 9.Bxe6 fxe6 the doubled pawns cover d5 and f5, and the f-file is yours.
- *...a6, ...b5* (1): let him have the swap (don't take on h6 yourself) and play on the other side.
- *...Re8* (3): meet Bh6 with ...Bh8 and keep the bishop.
- Tempting: *...Nd4* (7) 9.Nxd4 cxd4 10.Ne2 and the pawn needs care. *...d5?* (11) 9.exd5.
- In the text: *...e6* is fine here (1). With the pawn still on d7 it loses a piece to e5 (29). One pawn move makes the difference.

**Ask 4, own start after 19.Qf4** (Topalov-Erdogmus, the same set-up ten moves on). The dark-squared bishops are off, his queen stands alone near your king, and nothing hangs. Who's better, and what do
you do with it?
- *...a5* (0): Black is better, because your rooks and pawns are ready on the queenside and his pieces aren't ready anywhere. ...a4 and ...b4 next.
- *...d5* (2): the break the set-up was built for, now that everything stands behind it. What was played; the centre pawns decided the game. *...Nh5* (2): ask the queen first.
- Tempting: *...Nd4* (6), what one player in three does: it looks strong, but 20.Ne3 and c3 send it home. *...b4* (6): the a-file opens for his rook and a6 is weak. *...e5* (7) opens the diagonal of his a2-bishop and gives him d5.
- The best quiet question I found: all three plans come from asking which of your pieces are ready.

**Rule.** Pick the set-up by its pawn break, and name the break before move eight.
*Signs:* d3 played, so the centre is quiet; no piece in contact. *Not when:* he can still play d4: then ...Nc6 comes first.
**Models.** Topalov-Erdogmus, Kahrovic-Nabaty, Kokarev-Inarkiev, Bartel-Vakhidov (Bg5 and Qd2), Xheladini-Van Wely, afgano45-Avempac3. **Practice.** 6.Bg5 O-O 7.Qd2 and why ...e6?? loses to 8.e5; ...d5-d4 with
tempo; Bh6 against a castled king.

### 4b. Two pieces on one line, and the move you can only play now
*The trainer's own set-up against the slow Bc4 (...d6, ...e6, ...Nge7). The exact position is rare, but Bg5 and Qd2 is what people do against every fianchetto, and nearly every question here is one that most players get wrong.*
`1.e4 c5 2.Nf3 g6 3.Nc3 Bg7 4.Bc4 Nc6 5.O-O d6 6.d3 e6 7.Bg5 Nge7 8.Qd2` | `h6 9.Be3` | *own start* `...8.Qd2 h6 9.Bf4` | *own start* `...9.Bf4 g5 10.Bg3 a6 11.a4 Ng6 12.Rfe1`

**Ask 1, after 8.Qd2.** Queen and bishop on one line. What does he want, and which move can you play now but not later?
- *...h6!* (0, **T**): your rook and your bishop both guard h6, so his bishop has to go. After castling the rook is gone, he hits h6 twice, and ...h6 just drops a pawn. The price: while he keeps an eye on h6 you can't castle. The centre is
  closed, so your king can wait.
- *...a6* (7): useful, but 9.Bh6 swaps the bishop that guards your king and all your dark squares.
- Tempting: *...O-O* (7), what half of 2000s do: "king first". Here it's the one order that lets him have Bh6 for nothing. *...Nd4* (10). *...d5??* (38) 9.exd5 exd5 10.Nxd5: your e7-knight is pinned to
  the queen and can't take back. (Nobody plays it; keep it for the text, because question 2 turns on it.)
- One good move, so say so. The choices come later.

**Ask 2, after 8...h6 9.Be3.** Half of 1800s step back here, because the bishop still looks at h6. What has it stopped looking at?
- *...d5!* (0): your e7-knight isn't pinned any more, so ...d5 is backed up. It hits the c4-bishop, and after 10.exd5 exd5 the next push, ...d4, forks e3 and c3. The best he has is two pawns for a piece: 11.Nxd5 Nxd5 12.Bxc5 Be6. One player in
  five sees it.
- Tempting: *...a6* (21), *...g5* (21) and *...Nd4* (23, what nearly half of 2500s play): all sensible, all in no hurry. One move later, with his bishop back on b3, ...d5 hits nothing and he has time for Bxc5.
- The lesson inside the lesson: when a piece moves, ask what it has just stopped doing.

**Ask 3, own start after 9.Bf4.** Now it's looking at d6. What's your set-up?
- *...g5* (0, **T**), then ...Ng6: with gain of time, and your pawn and knight take h4, f4 and e5 from his pieces. Your king stays where it is.
- *...a6* (0): first no Nb5 (it would hit d6 with the bishop's help), then ...g5.
- *...e5* (4): shuts the bishop out, but d5 is his knight's for good.
- Tempting: *...d5* (7), the move that won last time: with the bishop on f4 there's no fork, and 10.exd5 exd5 11.Bb5 leaves you loose. *...Nd4* (8). *...Qc7??* (38) 10.Nb5.

**Ask 4, own start after 12.Rfe1.** An ordinary move. Go round his pieces one by one: if you attacked it, where would it go?
- *...g4!* (0, **T**): the f3-knight has nowhere. ...Ng6 covers h4 and e5, ...Nc6 covers d4, his own queen stands on d2 and his rook has just taken e1. 13.Nh4 Nxh4 14.Bxh4 Qxh4.
- Tempting: *...O-O* (32), half of all players up to 2200: 13.h3 and the knight has h2. *...e5, ...b6, ...Nd4* (34 to 42) the same.
- One good move again. After 12.h3 instead, it would be a quiet choice: ...O-O with ...Kh7 and ...f5, or ...h5 and ...g4 with the king on e7 (the model games).

**Rule.** With the centre closed, play ...h6 before you castle, and before every quiet move ask where each of his pieces could go.
*Signs:* pawns on d3 and e4 against c5, d6 and e6; your king still on e8; his queen and bishop on the c1-h6 diagonal. *Not when:* the e-file is open (lesson 2c), or you've castled already: then leave the h-pawn alone and play on the
queenside or with ...Bg4 (lesson 4).
**Models.** Mikkel_Vinh-Chigorinez (...h5, ...g4, ...Nce5, ...Qg5 with the king on e7), ro-bot - ex-champion and BTSJ2000-Ilya_champion (the h-file). It isn't only for blitz: Nakamura against Carlsen (2023), Vachier-Lagrave against
Shevchenko (2023), Mamedov against Alexakis (2023) and Moranda against Bartel (2026) all played ...g5 and ...g4 early against a slow Sicilian set-up (section 7). **Practice.** A Sicilian where ...h6 is no longer possible because Black has castled; one where a retreating bishop
unpins ...d5; Wojtaszek-Kalezic 2025 (colours reversed, 14.g5; section 9).

### 5. The bishop that came out first
*The trainer has nothing on the Bowdler (2% of the player's games), so lessons 5 to 7 are his whole preparation.*
`1.e4 c5 2.Bc4 e6 3.Nc3` | `a6 4.a4` | `Nf6 5.e5` | `d5 6.exf6 dxc4 7.fxg7 Bxg7 8.Qg4`

**Ask 1, after 3.Nc3.** His bishop has run into your e6-pawn. What are you going to do to it?
- *...a6* (0): threatens ...b5, so he has to spend a move: 4.a4, and b4 is yours for good, or 4.a3 (lesson 7).
- *...Nf6* (1): threatens ...d5 at once, before the bishop has a hole to hide in: 4.a3 d5 5.exd5 exd5 6.Ba2 d4!. And 4.e5 is met by 4...d5!, the same answer as in question 3 (0; ...Ng8 5).
- *...Nc6* (1): takes the sting out of Bb5+ first, then ...Nf6 and ...d5.
- Tempting: *...g6* (10), your own opening out of habit: with a pawn already on e6 it leaves d6 and f6 bare, and 4.d4! opens the game. Few play it (1 or 2%), so it needs a `checked` note, and be honest: in 56 club
  games it did well. "A worse version of your opening", not "a blunder".
- In the text: what his knight on c3 did was stop ...d5 for a moment. After 3.Nf3 nothing stops it, and 3...d5 at once is as good as anything (1).

**Ask 2, after 4.a4.** ...b5 is off. What do you do with your centre?
- *...Nf6 and ...d5* (0): hit e4, then the bishop.
- *...Nc6, ...Nf6, ...d5, ...Be7* (1): the same with Bb5+ taken care of. What most people play.
- *...b6 or ...Qc7, ...Bb7* (0-1): he has spent a move on a4 and given you b4; take the long diagonal.
- Tempting: *...b5?* (12) 5.axb5 Bb7 6.bxa6, and there's nothing for the pawn.

**Ask 3, after 5.e5.** Your knight is attacked.
- *...d5!* (0): so is his bishop. 6.exf6 dxc4 and the open lines are yours. 6.Be2 or Ba2 Nfd7 is a French with his bishop misplaced.
- *...Ng8* (3): you can go home and still be fine on the board, as he has to look after e5. Between people it isn't the same thing: ...d5 scored 10.5 from 14 games, ...Ng8 1 from 9.
- Tempting: *...Nd5* (16) 6.Nxd5 exd5 7.Bxd5 drops a pawn. *...Ng4??* 6.Qxg4.

**Ask 4, after 8.Qg4.** The queen hits g7 and c4. Which do you save?
- *...O-O!* (0): castle into it. 9.Qxc4 e5 and ...Nc6-d4, ...Be6: your pieces come out with threats against queen and c2.
- *...Rg8* (2): and castle long, or not at all.
- Tempting: *...Qf6* (13) 9.Ne4 Qg6 10.Qxg6 hxg6 11.Nd6+. *...Kf8* (14).

**Rule.** When a pawn kicks your piece, look for a kick of your own before you move it.
*Signs:* his pawn went past yours and left a square; a piece of his is within reach of a pawn. *Not when:* the trade opens lines at *your* king, or his capture hits a second
piece: with your bishop already on g7, `1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.c3 Nf6 5.e5 d5??` 6.exf6 attacks it, and you end up a piece down (24).
**Models.** Aschenbrenner-Ennsberger, Prastalo-Trkulja, karagioules-Dmiktor, dragan_majstor-Yellowstone2021 (club players); Boricsev-Vypkhaniuk for 6.Be2. **Practice.** The same shot in the Alapin or French
(e5 met by ...d5 or ...f6); 8.Nf3 instead of Qg4; that last line as the case where the rule is wrong.

### 6. You got ...d5 in. Now what?
`1.e4 c5 2.Bc4 e6 3.Nc3 a6 4.a4 Nf6 5.d3 d5 6.exd5 exd5 7.Bb3` | `Be7 8.Nge2 O-O 9.O-O Nc6 10.Bg5` | `Be6 11.Nf4`

**Ask 1, after 7.Bb3.** You have more space. What's the one thing you must look after?
- *...Nc6 and ...Be6* (0-1): d5 guarded, and castling long stays possible.
- *...Be7, ...O-O, ...Nc6* (2): king first.
- *...h6* (3): no Bg5, ever. The stronger the player, the more often it's chosen.
- Tempting: *...d4* (5), too soon: 8.Qe2+ Be7 9.Ne4. *...Bd6* (10): 8.Nxd5, because the bishop stands between your queen and d5.

**Ask 2, after 10.Bg5.** Count d5.
- *...Be6* (0): simplest. *...Nb4* (2): third guard and an eye on d3. *...Bg4* (3): make him loosen himself first.
- *...d4* (5): playable now, not best: 11.Bxf6 Bxf6 12.Ne4.
- Tempting: *...h6?* (6) 11.Bxf6 Bxf6 12.Bxd5. Asking the bishop is what costs the pawn. *...b6* (7) and *...Na5* (8) the same way.

**Ask 3, after 11.Nf4.** Now a third piece hits d5. How do you hold it?
- *...Qd6!* (0): guards d5 once more and hits the knight on f4. One player in twenty-five finds it. 12.Nxe6 fxe6 gives the d5-pawn a
  neighbour and you the f-file; 12.Bxf6 Bxf6 13.Nfxd5 Bxd5 14.Nxd5 Bxb2 is a pawn each.
- *...h6* (5): force matters: 12.Bxf6 Bxf6 13.Bxd5 Bxc3 14.Bxc6 Bxb2 and it burns out.
- *...Nd4* (10): gives the pawn up for activity (12.Bxf6 Bxf6 13.Bxd5 Bd7). Only just playable on the board, and it scores fine between people.
- Tempting: *...d4?* (22): "a tempo on the knight", but 12.Nxe6 fxe6 13.Bxf6 Rxf6 14.Ne4 leaves you a weak pawn on e6 and him a knight on e4 that no pawn can chase.

**Rule.** Count the attackers on d5 before every move; when it's safe, use the space.
*Signs:* your d-pawn has no pawn beside it; Nc3, Bb3 and Bg5 all point at it. *Not when:* ...d4 comes with tempo and he can't use e4.
**Models.** HannosHenker-ronaldo77700 (this line, with 11...Qd6); My_Croft-timeisnigh, HannosHenker-LightusDaleon, interestinglandscape-Prettyfishy (all three play ...d4 at the right moment). **Practice.** An isolated-pawn
position from the QGD or Tarrasch where Bg5 threatens the same; one where ...d4 wins.

### 7. The bishop on a2
`1.e4 c5 2.Bc4 e6 3.Nc3 a6 4.a3 b5 5.Ba2 Bb7 6.d3` | `g6 7.Nge2 Bg7 8.O-O` | `Ne7 9.Ng3 O-O 10.f4` | `f5 11.exf5 Nxf5 12.Nxf5`

**Ask 1, after 6.d3.** He kept the bishop, on a2. Where do you put your pieces so that it stays useless?
- *...Nc6, ...Nf6, ...Bd6 or ...Qc7* (0-2): classical development; ...d5 or ...c4 later.
- *...g6, ...Bg7, ...Ne7* (3): e5 and d4 covered, ...d5 in reserve. The set-up of your own opening; the lesson follows it for that reason.
- *...Qc7 and ...Nf6* with ...c4 in mind (Aschenbrenner-Tratar, Cunha-Kramnik): shut it out for good.
- Tempting: *...d5* (6) 7.exd5 exd5 8.Qf3: you've opened the diagonal of the piece you had just put to sleep.

**Ask 2, after 8.O-O.** Where does your last knight go, and what is White going to do about your king?
- *...Nf6* (0), *...Ne7* (1), *...Nc6* (1), *...d6* (1): four roads. ...Ne7 guards f5, ...Nf6 hits e4, ...Nc6 eyes d4.
- Tempting: *...d5?* (25), the break you've been building, with your king still on e8: 9.exd5 exd5 10.Re1+ Kf8. *...f5* (12) 9.exf5 gxf5 10.d4 fails the same way, and *...c4* (13)
  lets the queen in: 9.dxc4 bxc4 10.Qd6. In the next question, two moves later and castled, ...d5 and ...f5 are the two best moves on the board. That's the point of asking. (Hardly
  anyone plays these, so the checker will want a `checked` note.)

**Ask 3, after 10.f4.** The next move is f5. Break in the centre, or stop it?
- *...f5!* (0): his attack needed that square. After 11.exf5 take back with the knight (0, what nearly everyone does, and it hits g3) or the pawn (2). Then
  ...Nbc6, ...Qb6 or ...Qc7, ...Nd4 and a quiet edge. (Don't mention e4 here: it's the answer to the next question.)
- *...d5* (0 on the board): only if you know 11.f5 exf5 12.exf5 Nd7! and like defending. Most people don't: they score ten points worse.
- *...Nbc6* (7), *...b4* (7): let it come and hope.
- Tempting: *...d6* (17) 11.f5, and e6 falls: the a2-bishop has woken up.

**Ask 4, after 12.Nxf5.** Something has to take back. What, and what is it going to guard? (The e6-pawn can't: it's pinned by the bishop on a2.)
- *...gxf5!* (0): it looks as if it opens your king, but it covers e4, the one square his knight wanted. Then ...Rf6-h6, ...Kh8, ...Nc6, and it's you who attacks.
- Tempting: *...Rxf5* (10), what five players in six do: 13.Ne4, with d6 next, where no pawn of yours can chase it. The open f-file looks like more than it is.
- And your king? Half of them go 13.Qh5, a mistake: your rooks come to meet her: ...Rf6-h6 (1), or ...Bd4+ first to clear the file and then ...Kh8, ...Rg8-g4-h4 (0). ...Qf6 gives up 14. The g-file turns out to be yours.
- The best question in the lesson: quiet, common, and most people get it wrong for a good reason.

**Rule.** If f4-f5 is coming and your centre break lets it in, put your own pawn on f5 first, and keep a pawn there: it guards e4.
*Signs:* f4 with a knight on g3 or h4, his bishop behind your e6-pawn, your king on g8. *Not when:* his knight stands on f3, because then e4-e5 is a strong answer
(lesson 9: 7 to 10); or he has already played f5.
**Models.** Aschenbrenner-Tratar, Cunha-Kramnik, Flores-Abdusattorov, Tiviakov-Kasparov for the ...f5 stop. **Practice.** ...f5 in a Closed Sicilian or Grand Prix; a
buried bishop with ...c4.

### 8. Grand Prix: he throws in f5
`1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3 Nc6 5.Bc4 e6 6.f5` | `gxf5 7.d3 Nge7 8.O-O` | `O-O 9.Qe1`
*The trainer drills every move of this line. The lesson says what they're for, and lesson 8b goes on from here.*

**Ask 1, after 6.f5.** Three ways to answer. What does each one open?
- *...gxf5* (0, **T**): the e6-pawn stays as the lid on his bishop, and the g-file is yours. It holds up in real games, at club level (55 from 30) and at 2300+ (60 from 44).
- *...Nge7* (2): let him take. After 7.fxe6 fxe6 or dxe6 you're solid. The calmer game; most 2000s and most masters play it (R0b).
- *...d5* (5): 7.exd5 exd5 8.Bxd5, a pawn for quick play.
- Tempting: *...exf5* (3 now, 12 once both have castled): it takes the lid off. The trap is the follow-up ...fxe4?? 9.Ng5 (36).

**Ask 2, after 8.O-O.** You're a pawn up. Cash in?
- *...O-O* (0, **T**): king first; the knight on e7 already guards f5 and g6.
- *...h6* (6): no Ng5, at the price of a move. *...d5* (8): people like it and score with it; 9.exd5 exd5 10.Bb5 is the answer.
- Tempting: *...fxe4??* (32) 9.Ng5 with Qh5 to come. *...Ng6* (32) 9.exf5 exf5 10.Bg5. *...d6* (16) 9.Ng5.

**Ask 3, after 9.Qe1.** Qg3 or Qh4 is next. What now?
- *...fxe4* (0, **T**): now it's right. 10.dxe4 d5 and the centre opens while his queen is on the way.
- *...a6 and ...b5* (1): bury the bishop. *...d5* (4): the same idea, keeping more pawns.
- Tempting: *...Ng6* (17) 10.exf5 exf5 11.Bg5.

**Rule.** Before you take, ask what the capture opens. Keep the e6-pawn, and castle before you eat.
*Signs:* f5 with a bishop on c4 behind it. *Not when:* your knight is on h6: then answer f5 with ...d5 or ...e6, never ...gxf5. And with both sides castled, 8.f5 d5! first.
**Models.** Ismagambetov-Jumabayev, Sluka-Babula, Graham-Petrov, Macieja-Karjakin. **Practice.** 8.f5 d5! ([puri90 - Barry_Lindon](https://lichess.org/game/9Nl4Vj91#15)); the ...Nh6 exception; a ...gxf5 position with
long castling.

### 8b. ...c4: the best move, or the losing one?
*Short, and made for this player: his trainer plays 11...c4 and only looks at 12.Be2. If White takes on d5 instead, more than a third of 1800s and 2000s lose the game on their next move.*
`1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3 Nc6 5.Bc4 e6 6.f5 gxf5 7.d3 Nge7 8.O-O O-O 9.Qe1 fxe4 10.dxe4 d5 11.Bd3` | `c4 12.exd5` | *own start* `...10.dxe4 d5 11.exd5 exd5 12.Bd3`

**Ask 1, after 11.Bd3.** You're a pawn up and his bishop has stepped back. What do you do, and what do you have to see first?
- *...c4* (0, **T**): gains time on the bishop. 12.Be2 d4 and your pawns roll, as you've learnt. The other reply is the next question.
- *...Ng6* (3) or *...f5* (4): shut the diagonal to h7 first. Nothing to calculate, so a good choice when you don't trust your memory.
- Tempting: *...d4* (11), what a third of 2000s play: it closes the centre just when his queen and knights want to cross to the kingside (12.Ne2, then Ng3-h5). *...dxe4* (9) 12.Nxe4 gives his knight the
  square he wants. *...Nd4* (7).

**Ask 2, after 11...c4 12.exd5.** He ignores the threat and takes. What do you take?
- *...cxd3!* (0), the bishop: 13.dxc6 dxc2, and you're still a pawn up, with both bishops and an open board.
- Tempting: *...exd5??* (56), "of course I take back": 13.Bxh7+! Kxh7 14.Qh4+ Kg8 15.Ng5, and the f-file is open too. *...Nxd5* (17) 13.Bxc4.

**Ask 3, own start after 11.exd5 exd5 12.Bd3.** The same bishop on the same square. The same ...c4?
- *...Bf5!* (0): no. It looks at h7, and with your knight on e7 only the king guards that square. Block the line and swap the bishop that would do the damage.
- *...Ng6* (3): also shuts the diagonal; 13.Bg5 f6. *...f5* (3): shuts it with a pawn, but draughty.
- Tempting: *...c4??* (52). Three 2000s in ten play it, and even more of the 2500s: 13.Bxh7+ Kh8 14.Qh4, or 13...Kxh7 14.Qh4+ Kg8 15.Ng5. *...d4??* (53) and *...Bg4??* (51) lose the same way.
- What changed? In question 1 his own pawn on e4 shut the bishop in, and if he opened the line by taking on d5 your c-pawn took the bishop. Here the line is open already, and after ...c4 it's his move. By
  transposition it's exactly the losing position from question 2. abedolah-Hossein_MZ 2025 went this way, and Black, rated 2559 online, was lost on move 21 (he still won).

**Rule.** When his bishop looks at h7 and your knight stands on e7, count what guards h7 before you chase anything. And if he ignores your threat, carry it out before you take back.
*Signs:* a bishop on d3, a queen that can reach h4, a knight that can reach g5, no knight of yours on f6. *Not when:* a pawn or a piece blocks the b1-h7 diagonal: then ...c4 wins time.
**Models.** Fititifi-MegatronusPrime911 (11.Bb3 a6 and ...c4), strategicomplexity-DongLoren (11.Be2 d4); warning abedolah-Hossein_MZ. **Practice.** The sacrifice from White's side
([Q9ydH](https://lichess.org/training/Q9ydH), [nVnjM](https://lichess.org/training/nVnjM)); a position where you *can* take on h7 or simply guard it; an intermezzo from another opening, where taking back at once loses.

### 9. Grand Prix: the queen swings over
`1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3 Nc6 5.Bc4 e6 6.O-O Nge7 7.d3 O-O 8.Qe1` | `d5 9.Bb3` | `Nd4 10.Nxd4 cxd4 11.Ne2` | `dxe4 12.dxe4`

**Ask 1, after 8.Qe1.** Qh4, f5, Bh6, Ng5: the whole kit. What's your answer?
- *...d5* (3) with ...Nd4 next: hit the centre before the pieces arrive.
- *...Nd4* (0): trade the f3-knight first, then ...d5. The two usually meet.
- *...b6, ...Bb7, ...Na5* (1): fine on the board, but people do worse with it, because the attack arrives first.
- *...a6, ...Rb8, ...b5* (3): a fine plan in the Closed Sicilian, a move or two slow here; club players score 41 with it (17 games). Show the usual accident in the comment: a4, Qh4, axb5, f5 exf5?
- Tempting: *...f5* (7): stops f4-f5 for good, but with a knight on f3 behind it White answers 9.e5 and keeps the space. Compare lesson 7, where that knight is on g3
  and the same move is best.
- What club games say: getting ...d5 in is worth 8 points here, the second clearest result in the chapter.
- The trainer reaches this with a4 and ...a6 added (5.a4 a6 6.Bc4 e6 7.d3 Nge7 8.O-O d5 9.Bb3 O-O 10.Qe1) and plays 10...b6 there. That's best on the board (0), but he has to know what to do about 11.f5. *...Nd4* (2) is
  this lesson's plan, works there too, and people score far better with it (49 against 38 at 2000). Tell him both.

**Ask 2, after 9.Bb3.** One of his pieces makes the attack work. Which?
- *...Nd4!* (0): the f3-knight. Without it there's no Ng5.
- *...Na5* (5): the other candidate; take the b3-bishop and play ...b6, ...Bb7, ...f5 (Tiviakov-Kasparov).
- *...dxe4* (3) and then ...Nd4: the same ideas in the other order.
- Tempting: *...b6* (4) lets f5 come first; *...b5?* (8) 10.Nxb5.

**Ask 3, after 11.Ne2.** The d4-pawn stands alone in his camp. Asset or liability?
- *...dxe4!* (0): 12.dxe4 and the pawn can run to d3; the d-file and a6-f1 diagonal are yours.
- *...a5* (5): threatens ...a4 first; the bishop needs a hole.
- Tempting: *...b6* (11) 12.e5 shuts the g7-bishop in and takes on d4 later. *...Nc6* (8), *...b5* (7): the same 12.e5.

**Ask 4, after 12.dxe4.** The kingside attack has run out of pieces. Four plans, all good. Which is yours?
- *...b5, ...a5, ...Ba6 or ...Bb7* (0): roll the queenside pawns at his bishop. Few people find it.
- *...b6 and ...Ba6* (3): the bishop takes the a6-f1 diagonal the d-pawn has left.
- *...a5* (3): ...a4 is coming, so the bishop has to move or he has to loosen his queenside with a4 or c3. It has a trap in it: 13.a4 d3 14.Nc3 Nc6 15.cxd3?? Qb6+ and Qxb3, because the c-pawn was guarding
  the bishop (Martinovici-Bango 2026, over in 17 moves; White was rated 2501). At 2300+ it scored 9.5 from 13.
- *...d3* (5): give the pawn for open lines (13.cxd3 Qxd3), or let him take his time over it: 13.Nc3 b6 14.Be3 dxc2. What half of strong players do. Maia expects it to do well; in 18 online games it
  made only 5 points, so don't sell it as the best practical choice.
- *...Nc6* (3) and *...Qb6* (5) guard the pawn: natural, a little passive.
- Tempting: *...e5* (8), guarding d4 with a pawn: 13.fxe5 Nc6 14.Nf4, and he has the f-file for his rook and d5 for his knight, the attack you'd just switched off. It scores
  worst of all between people.

**Rule.** When he aims pieces at your king, trade the one that does the work and hit the centre while the rest are travelling.
*Signs:* queen on e1, knight on f3, bishop shut out by e6. *Not when:* the trade lets his other pieces in faster (check e5 and f5).
**Models.** Badjarani-Akopian, Martinovici-Bango, Hadzovic-Culum, Burovic-Cebalo, ILLYA_Belov-SAMF64, Tiviakov-Kasparov; warning Boronyak-Osztobanyi. **Practice.** 7.d3 d5 8.exd5 exd5; ...Nd4 against a Closed Sicilian
attack; ...d3 as a pawn sacrifice.

### 10. Grand Prix: answer the bishop, not the f-pawn
*The two most expensive decisions in the chapter (reach x loss) are here, 4.Nf3 and 5.Bb5, so write this one first.*
`1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3` | *own start* `...4.Nf3 Nc6 5.Bc4 e6 6.e5` | *own start* `...4.Nf3 Nc6 5.a4` | *own start* `...4.Nf3 Nc6 5.Bb5`

**Ask 1, after 4.Nf3.** His pawns are on e4 and f4 and his bishop is still at home. Which move will be right wherever it goes?
- *...Nc6* (0, **T**): d4 costs him something now, and you keep every answer: ...e6 against Bc4, ...Nd4 against Bb5, ...a6 against a4.
- *...a6* (1): waits as well, and settles b5 first. *...d6* (2): sound, but ...d5 will cost a second move later, and people do a little worse with it than they should.
- Tempting: *...e6* (8), one 2000 in four: 5.e5! and Ne4. That pawn was meant to shut out a bishop. There is no bishop, and it has given a knight e4, d6 and f6 instead. Be honest in the text: only one White player in
  six finds 5.e5 (the common 5.Bc4 lets you off), so people get away with it; when he does find it, Black scores 33.

**Ask 2, own start after 5.Bc4 e6 6.e5.** The same push, but his bishop is on c4 now. Are you in trouble again?
- *...d6* (0): hit the front of the chain. *...d5* (1): hit the bishop. Either way you gain the time he needed for Ne4. *...Nge7* (2) first is fine too.
- Tempting: *...a6* (13): lets him have Ne4 after all.
- Between people Black scores 57 from here at club level and 69 at 2300+; in question 1 it was 33.

**Ask 3, own start after 5.a4.** He has stopped ...b5, and the bishop hasn't shown itself. Is it time for ...e6?
- *...a6* (1, **T**): waits, and covers b5. He's playing your own game from question 1: every square his bishop can go to has a drawback, so he lets you commit yourself first ([Garudapura][garu], who
  calls 5...a6 the clever reply). *...b6* (0): the hole on b4 and the long diagonal are yours. *...d6* (2) or *...Nf6* (2): development.
- Tempting: *...e6* (4), what nearly half of people play: 6.e5! again, and nobody's bishop is hit by ...d5. 6...d5 7.d4! and Nb5-d6 (tamojerry-OhanyanEminChess); 6...Nge7 7.Ne4 and Nd6 (Haunting_Games-LavishChess).
  Only 4 on the board, but in real games the worst position in the chapter: 24 at club level, 28 at 2300+.
- In the text: after 5...a6 6.Bc4, where three quarters of them go, ...e6 is right again (0). In club games the same pawn move makes 27 on move 5 and 55 on move 6. What changed? His bishop.

**Ask 4, own start after 5.Bb5.** What is the bishop there for?
- *...Nd4!* (0): it wants your knight, so take the knight away and hit the bishop.
- *...Qb6* (7), *...Nf6* (6), *...d6* (6): you can live with Bxc6, but you've given him his game.
- Tempting: *...e6* (14) 6.Bxc6 bxc6 7.e5: the same push once more, now with doubled pawns and no light in your g7-bishop. *...a6* (9): asking a question he's happy to answer.

**Rule.** Answer his bishop, not the pawn on f4: on c4 ...e6, on b5 ...Nd4, still at home ...Nc6 or ...a6. Before every ...e6 ask what e4-e5 would hit, and what you'd hit back.
*Signs:* f4 and e4 side by side, a knight on c3 ready for e4. *Not when:* the bishop is on c4: then e4-e5 helps you.
**Models.** Radovanovic-Kuru, Akshat Sureka-Prazak, Maltsevskaya-De La Riva (5.a4 a6), Paikidze-Krush (5.a4 d6, then ...e6 and ...Nd4 after the bishop has moved). Warnings: tamojerry-OhanyanEminChess, Haunting_Games-LavishChess.
**Practice.** The 2.f4 version, `1.e4 c5 2.f4 g6 3.Nf3 Bg7 4.Bc4` (...e6, with the knight still on b1); 5.a4 b6 6.Bb5; as the exception 5.Bc4 e6 6.e5 a move later, or `1.e4 c5 2.Nc3 Nc6 3.Bb5` with ...Nd4.

### 10b. Grand Prix, 5.Bb5 Nd4: feed the pawn, then win the bishop
`1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3 Nc6 5.Bb5 Nd4 6.O-O` | `Nh6 7.Nxd4 cxd4 8.Ne2 O-O 9.d3` | `d5 10.e5` | `Qa5 11.Nxd4`

**Ask 1, after 6.O-O.** The knight hits two pieces. Take one, or keep the pressure?
- *...a6* (0): 7.Bd3 d6, ...Nf6, ...e5. The easiest to play. In real games it's level with the rest at club level, ahead at 2300+ and far ahead among masters (15 points from 17 games). Equal billing with the next one,
  and you can even play both: 6...a6 7.Bd3 Nh6 (Grgantov-Borrmann).
- *...Nh6* (0, **T**): then ...O-O and ...d5. The d7-pawn is pinned by the b5-bishop, so ...d6 isn't legal yet and nothing stops e4-e5: on f6 the knight would be hit,
  on h6 it isn't.
- *...Nxb5* (1): bishop pair, then ...d5 or ...a6 and ...b5. What most people play.
- *...e6, ...Ne7* (3): solid.
- *...Nf6* (3) 7.e5 Nh5: playable, if you don't mind where the knight goes.
- Tempting: nothing people often play is bad, so this step teaches choosing. For the format's mistake take *...Nxf3+* (7), which brings his queen out for free, or *...Qb6* (10)
  7.a4 a6 8.a5 and the queen goes home. Few play either; the checker will want a `checked` note.

- In the text: after 6...Nh6 the trainer looks at 7.d3. Then *...a6* (0, **T**) comes before castling; three in four castle at once (4), and 8.f5 hits a king whose knight stands on h6. 8.Bc4 e6 9.Nxd4 **Bxd4+** (0, **T**): the bishop takes
  with check and ...Qh4 gets the queens off. Most take with the pawn (4), because that's what they did after 7.Nxd4. It's playable, but
  then the pawn needs looking after, and here a piece can do the job with gain of time. Same capture, different answer: worth a sentence in the lesson.

**Ask 2, after 9.d3.** You have a pawn on d4. What's it worth if you wait?
- *...d5!* (0): the only move that keeps the advantage. 10.exd5 Qxd5 and his c1-bishop and e2-knight have no squares; 10.e5, which half of them play, is the next question.
- Tempting: *...d6* (11), *...a6* (12), *...Qb6* (11): 10.Bc4 stops ...d5 and now d4 is just weak. *...f5* (13).

**Ask 3, after 10.e5.** He closes the centre and wants to round up d4. What did he leave lying around?
- *...Qa5!* (0): the b5-bishop is attacked, has no protector and no safe square (your queen covers a4). 11.Nxd4 and 11.a4 both guard it, and both lose it to 11...a6. Only 11.c4 dxc3
  12.Nxc3 a6 13.Ba4 Bg4 holds, and your pieces are all coming. One 2000 in six finds ...Qa5.
- *...f6* (7) and *...Nf5* (7): break the chain, or guard d4. They score just as well between people; what you miss is the bishop, which gets back to a4 and b3.
- Tempting: *...Bg4* (15) 11.h3 Bxe2 12.Qxe2, and now ...Qa5 comes too late: 13.Bd7, the square your bishop was guarding. *...a6* (11) and *...Qb6* (10) chase the bishop to a4 and b3,
  where it's happy.

**Ask 4, after 10...Qa5 11.Nxd4.** The usual reply: the bishop is guarded and he's a pawn up. Done?
- *...a6!* (0): nothing has changed for the bishop. It still can't move, so hit it again: 12.Qe1 axb5 13.Qxa5 Rxa5 and you're a piece up.
- Tempting: *...Qb6* (37), the pretty pin on the g1-a7 diagonal and the favourite of four 2000s in ten: your queen lets go of a4, and after 12.Be3 the bishop walks out. *...Nf5* (26)
  12.Nxf5 Bxf5 13.c4.
- Lesson to draw: when a piece is trapped, attack it again before you do anything clever.

**Rule.** Use the pawn that lands on d4 before he can surround it; and when a piece has lost its way home, attack it before anything else.
*Signs:* his bishop on b5 with your queen able to reach a5; a pawn of yours on d4 that needs ...d5. *Not when:* ...Nd4 can simply be taken and the pawn on d4 falls (after c3).
**Models.** lanchester1-JeandeMurol (this exact line), Shivaji-Stripunsky, Heberla-Wojtaszek; for 6...a6 Tari-Flores, Carrasco-Santos Ruiz, Liu Qingnan-Wei Yi; warning Jones-Bates. **Practice.** 9.Bb3 d3!
([AlObai - Ignathor](https://lichess.org/game/6OQGGfu5)); 8.f5 with a knight on h6; a Rossolimo where the same ...Nd4 idea is right, or wrong.

### 11. The big chain: f4, e5, d4
`1.e4 c5 2.f4 g6 3.Nf3 Bg7 4.c3` | `d5 5.e5 Nc6 6.d4` | `cxd4 7.cxd4` | `Bg4 8.Be2 e6 9.O-O Nge7 10.Nc3`

**Ask 1, after 4.c3.** He wants d4 and a wall of pawns. Now or later?
- *...d5* (2): now, while c3 is taken from his knight. *...Nc6* (0): let him play d4, then ...d5. *...d6 and ...Nf6* (2): play it like a Pirc with ...c5 in.
- Tempting: *...e6* (7): 5.d4 cxd4 6.cxd4 and he has the wall with no argument.

**Ask 2, after 6.d4.** Three things to do: exchange, pin, close. In which order?
- *...cxd4* (0): exchange first. *...Nh6* (7): playable.
- Tempting: *...Bg4* (10) 7.dxc5: the pawn is gone and d4 is his knight's. *...e6* (10): the same, and the c8-bishop is locked in.

**Ask 3, after 7.cxd4.** Which of your pieces will be bad here, and how do you get rid of it?
- *...Bg4!* (0): the c8-bishop, out before the door shuts, and then for the f3-knight. No plan in the chapter has better support from club games (...Bg4 +12, taking on f3 +14).
  *...Nh6* (1): f5 first, the bishop next. *...Bf5* (4): out, but it's in the knight's way.
- Tempting: *...e6* (10): shuts your own bishop in. *...Qb6* (7): too early, 8.Nc3 hits d5.

**Ask 4, after 10.Nc3.** Everything is developed but one piece. Where's the best square on the board?
- *...Nf5!* (0): no pawn can chase it without g4. Then ...h5 to stop even that, ...Bxf3, ...Qb6 against d4.
- *...h5* (4): stop g4 first. *...Bxf3* (6): then ...Nf5.
- Where it goes from there (tool, 2000s): the two most played replies cost White a pawn, 11.h3 Bxf3 12.Bxf3 Nfxd4 and 11.Nb5 a6 12.Nd6+ Nxd6 13.exd6 Qxd6. 11.Bb5, taking your other
  attacker of d4, is his best. Good material for the plan's line.
- Tempting: *...O-O* (9), what most people play: 11.Nh4 ends the pin and covers f5. The king can wait; the square can't.

**Rule.** Against a chain on dark squares: exchange, pin, close, then sit on f5.
*Signs:* pawns on d4, e5, f4. *Not when:* he can still answer ...Bg4 with dxc5, or your knight on f5 can be hit by g4 with his king safe.
**Models.** Sveshnikov-Large, Noble-Banet, Ivan_Alekseevich-IsacApawn, princechinemerem2-CrossingLine (club players, 16 moves); warning Grafl-Ollenberger (11...Bc8 instead of ...Bxf3). **Practice.** The same chain with colours reversed or from the French Advance; when ...f6 is right (Sveshnikov-Ree).

### 12. The h-pawn runs
`1.e4 c5 2.Nf3 g6 3.h4` | `Bg7 4.h5` | `Nc6 5.hxg6 hxg6 6.Rxh8 Bxh8 7.c3` | `d5 8.exd5 Qxd5 9.d3 Bg4 10.Be2 O-O-O 11.Be3 Nf6 12.Nbd2`

**Ask 1, after 3.h4.** He's going for your g6-pawn before anyone is developed. Stop it, or get on with your game?
- *...h5* (1): stops it for good. The most popular answer from 2000 up, and it does best in real games (51 from 186; ...Bg7 39 from 37).
- *...Nf6* (0): hits e4, and h5 can be taken. *...Nc6* (1) or *...Bg7* (2): develop and let him come.
- Tempting: *...h6* (8), meaning to answer h5 with ...g5. 4.d4! and you're playing an Open Sicilian with a move that weakens you.

**Ask 2, after 3...Bg7 4.h5.** Two moves spent on a pawn. What do you do about it?
- *...Nc6* (0): nothing about it. Take the centre he gave up. Your g8-knight guards h6 and your rook guards h7. Club players made 6.5 from 12 with it, and 0 from 10 with everything else.
- *...d5* (6): the same thought, more forcing: 5.exd5 Qxd5 6.Nc3 costs you a move.
- *...gxh5* (7): a pawn for the roof over your king. Playable, not pretty: 5.d4 cxd4 6.Nxd4.
- Tempting: *...Nf6?* (17) 5.h6! Bf8 6.e5: the knight was guarding h6. *...e6* (11) 5.d4 cxd4 6.h6.

**Ask 3, after 7.c3.** The rooks are gone. What did his two pawn moves cost him?
- *...d5* (1): the centre, at once. Scores best between people. *...Nf6* (0): hit e4 and make him choose. *...d6* (2): slower, still comfortable.
- Tempting: *...e6* (7), which gives the time back: 8.d4.
- In the text: why ...hxg6 and not ...fxg6 (3), which nearly half of 1800s play: it keeps the rook but opens a2-g8 for his bishop.

**Ask 4, after 12.Nbd2.** You're developed, he isn't quite, and the h-file is open. Whose file is it? (The line to here is the likeliest one between 2000s.)
- *...Bf5* (2): hits d3, his only weak pawn, and frees g4 for the knight. Scores best between people by a distance.
- *...Qh5* (0): the file he opened is yours; ...Qh1+ is in the air and the queen dodges c3-c4 and Qb3. *...Bg7* (4): the h8-bishop back in play.
- Tempting: *...e5* (11), what one 2000 in four plays "to take the centre": it shuts in the h8-bishop, and after 13.Qa4 Bd7 14.Ne4 a7 is falling. *...Ne5* (10) 13.Nxe5 Bxe2 14.Nxg6!

**Rule.** A flank attack before development is answered in the centre. Before you move a piece, ask whether it was guarding the square his pawn wants.
*Signs:* h4-h5 with no pieces behind it. *Not when:* a bishop on c1 with d3 played backs up h6 (then ...gxh5 is best), or his queen can reach the h-file.
**Models.** Skripchenko-Wojtkiewicz, Manish Anto-Pribelszky, Valerii1122334455-AP-2804. **Practice.** 5.d3 gxh5!; tacticthunder-Bardiya___Daneshvar's ...Qa5+; h4-h5
against a castled king belongs to `defend-the-king`.

### In reserve
In the order I'd add them if there's time:
- **R0. Living with the isolated pawn** (quiet, and the first one I'd add). `1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.c3 e6 5.d4 d5 6.exd5 exd5 7.Bb5+ Bd7 8.Bxd7+ Nxd7 9.O-O Ne7 10.dxc5 Nxc5
  11.Nbd2 O-O 12.Nb3`. He offers to swap your best knight. *...Ne4* (0) or *...Ne6* (0) keep it, *...b6* (2) guards it. Tempting: *...Nxb3* (6), what one 1800 in five plays: 13.axb3 opens
  his a-file, and every knight that goes makes d5 weaker. Then Bernadskiy-Cahaya for what comes next: ...Re8, ...Qc7, ...Nc6-a5-c4. Rule: with an isolated pawn, keep pieces and
  look for squares next to it (e4, c4).
- **R0b. 6.f5 Nge7, the easier road.** `1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3 Nc6 5.Bc4 e6 6.f5 Nge7 7.fxe6`. Which pawn takes back? *...fxe6* (0): the f-file for your rook, and ...d5 with
  two pawns side by side. *...dxe6* (1): the d-file, and the f7-pawn stays home. Then ...O-O, ...b6 and ...a6, or ...h6, ...g5 and ...Ng6 (konigon-BiletskiyDanylo,
  Anonymous61-DiabloDiabloDiablo). It stays clear of the traps in lesson 8b. Models: Biti-Palac, Sluka-Fizer, Al-Mudahka-Karthik.
- **R1. The d4-wedge.** `...5.Bb5 Nd4 6.Nxd4 cxd4 7.Ne2 a6 8.Ba4 b5 9.Bb3`: 9...d3!, and what to do after 8.Bd3 or 8.Bc4 d5. (0.14%, but people often play it, and club players do badly with 7...a6: 41 from 37 games.)
- **R2. The quick-castling Bowdler.** `2.Bc4 e6 3.Nf3 Nc6 4.O-O d5 5.exd5 exd5 6.Bb5`: hard for strong players (39), fine at club level (50 from 1,824 games). ...Nf6, ...Be7, castle, then live with d5.
- **R5. The bishop goes back: 5.Bb5 Nd4 6.Bc4.** Black scores 35 with it at 2300+ and 67 at club level, so it can wait.
- **R6. Cheap shots.** 4.Qf3 and 6.Qg3 (...Ke7!), 4.Ng5 (...e6).

## 9. Notes for stage 2

**Choices for the manager.** Positions where another move is about as good as the one in `reach.json` (within 2 points unless noted). **T** = the trainer drills it; the others are only
Stockfish's quick choice, so nothing is lost by teaching something else there. My suggestion is in the last column; the lesson names both in every case. *Real games* = Black's score in the club band, at 2300+ and among masters (section 1 says how far to trust each).

| Position | `reach.json` | As good | I'd teach |
|---|---|---|---|
| 3.Bc4 Bg7 4.c3 | ...e6 (0, **T**) | ...d6 (1): the set-up of lesson 1 again. Real games: 60, 50, 42 against 46, 36, 34 for ...e6 | **Both as main, and if only one is recommended, ...d6.** It's the chapter's most frequent position, so this is the choice that matters most. Lesson 2 follows ...e6, because the trainer drills it; lesson 2b shows where ...d6 leads |
| Grand Prix 6.f5 | ...gxf5 (0, **T**) | ...Nge7 (2): calmer, and most people's move. Maia thinks it easier; real games don't bear that out (club 53 against 55, 2300+ 48 against 60) | ...gxf5 as main: best on the board and in practice, and the trainer drills it. It ends in a trap the player has to know (lesson 8b). ...Nge7 as the calm second; its own short lesson is in reserve (R0b) |
| 5.Bb5 Nd4 6.O-O | ...Nh6 (0, **T**) | ...a6 (0): easier. Real games: 48, 53, and 15 points from 17 among masters. Hardly anyone plays ...Nh6 at once (15 games) | Both as main, ...a6 recommended; the lesson follows ...Nh6, because the trainer drills it. 6...a6 7.Bd3 Nh6 has both |
| 3.h4 | ...Bg7 (2) | ...h5 (1), ...Nf6 (0). Real games online: ...h5 51 from 186, ...Bg7 39 from 37 | ...h5 as main, ...Bg7 as a good second, and then 4.h5 Nc6 |
| Grand Prix 5.a4 (lesson 10) | ...a6 (1, **T**) | ...b6 (0), ...d6 (2), ...Nf6 (2). Real games: ...a6 54, 46, 46; ...b6 75, 68, 50 from few games; ...d6 44, 39, 44; the automatic ...e6 26, 29, 47 | ...a6 as main, ...b6 as good, ...d6 as the solid one. ...e6 (4) is the mistake |
| 3.Bc4, 6.Re1 | ...Nc6 (0) | ...O-O (1) | Both. After 7.d4 cxd4 8.cxd4 the move is ...Bg4 either way |
| 4.c3 e6 5.d4 | ...d5 (1) | ...cxd4 (0, **T**) | Both: lesson 2 follows ...d5, lesson 2c the trainer's order. If only one is recommended, ...cxd4 |
| Bowdler 4.a4 | ...Nf6 (0) | ...Nc6 (1) | Both |
| Bowdler 6.d3 | ...g6 (3) | ...Nc6 (0), ...Nf6 (2) | The classical set-up as main, ...g6 as good. Three points, so the largest gap here |
| 4.Bc4 Nc6 5.d3 | ...d6 (0, **T**) | ...e6 (0), ...Nf6 (0). Real games: club players do equally well with all three (49 to 51); 2300+ do best with ...d6 (57) | All three; it's a lesson about choosing. Recommend ...d6. After it the trainer goes ...e6 and ...Nge7; ...Nf6 is as good and is the set-up of lesson 1 again. (5...Nf6 at once allows 6.e5 Ng4 7.Bxf7+: level, but it takes nerve) |
| **Trainer's own line:** f5, 11.Bd3 | ...c4 (0, **T**) | ...Ng6 (3) | ...c4 **with 12.exd5 cxd3!**, which the library doesn't have: 12...exd5 loses at once and a third of 1800s play it. Worth adding that branch to the trainer (not my file) |
| **Trainer's own line:** 4.c3 e6 5.d4 cxd4, 12.Bg5 | ...O-O or ...f6 (0, both **T**) | | ...O-O. The other one goes on with ...g5, and ...f6 with ...g5 costs people 13 points in this structure (lesson 2c) |
| **Trainer's own line:** 5.a4 a6, 10.Qe1 | ...b6 (0, **T**) | ...Nd4 (2): 49 against 38 between 2000s, by Maia | Both; ...Nd4 is the plan of lesson 9, so it costs nothing extra to learn |
| **Trainer's own line:** 5.Bb5 Nd4 6.O-O Nh6 7.d3 | ...a6 (0, **T**) | ...O-O (4), what three in four play, allows 8.f5 | ...a6. Then 8.Bc4 e6 9.Nxd4 **Bxd4+** (0, **T**): the bishop takes with check and ...Qh4 gets the queens off; ...cxd4 (4) is what people play |

**Ideas for `patterns` in chapter.json** (id: rule | signs | not when)
- `knight-f6-or-e7`: ...d6 first and the knight goes to f6; ...e6 first and it goes to e7 | a bishop on c4, e4-e5 available | no bishop on c4
- `who-takes-back`: ...Nxe4 and ...d5 | a bishop on c4, and only the c3-knight can take back on e4 | the queen or a rook can take on e4 and the knight still guards d5; the bishop has gone to b3; you haven't castled
- `hit-the-holder`: hit the piece that holds up his centre, before you tidy your own side | d4 leaning on one knight, whether it has a neighbour (lesson 3) or stands alone (lesson 2c) | your pinning piece has no protector (Bxf7+); when he takes back on f3, d5 falls
- `g-pawn`: ...h6 and ...g5 belong to closed centres | his bishop on g5 or f4, no open file near your king, or a piece of yours arriving with the push | the e-file is open and your king is on g8, above all when ...f6 has been played as well
- `finish-first`: if he ignores your threat, carry it out before you take back | your pawn attacks a piece and he takes something else | he took with check, or what he threatens next is bigger
- `name-the-break`: choose a set-up by its pawn break | a quiet centre, nothing in contact | he can still play d4
- `kick-for-kick`: answer a kick with a bigger kick | his pawn passes yours; a piece of his in reach of a pawn | exf6 also hits your bishop on g7; it opens lines at your king
- `guard-d5-first`: count d5 before every other plan | your d-pawn alone, Nc3, Bb3 and Bg5 | ...d4 comes with tempo
- `stop-f5`: put your own pawn (or knight) on f5 before he gets there | f4 with a knight on g3 or h4 | a knight on f3 supports e4-e5
- `what-does-it-open`: before you take, see which line you open | f4-f5 with a bishop on c4 | your knight is on h6
- `count-h7`: a bishop that drops back to d3 has found a new target | your knight isn't on f6; his queen can reach h4 and a knight g5 | a piece or pawn already blocks b1-h7
- `answer-the-bishop`: ...e6 only against a bishop on c4 | f4 and e4, a knight on c3 | the bishop is still at home or on b5: e4-e5 and Ne4 come, and ...d5 hits nothing
- `trade-the-attacker`: swap the f3-knight | Qe1, Bh6 or Ng5 in the air | the swap lets his other pieces in faster
- `feed-the-wedge`: support or push the pawn on d4 | after ...Nd4 and a trade | he can dissolve it with c3 at once
- `exchange-pin-close`: the order against a dark-square chain | pawns on d4, e5, f4 | he can still take on c5
- `centre-beats-flank`: a wing pawn is answered in the centre | h4-h5 with no pieces behind it | another piece backs the pawn up
- `block-with-the-idle-piece`: block a check with the piece that has no other job | Bb5+ with c5 or d5 to guard | the c-pawns are gone: then the knight is right

**Quiet lessons and later positions.** `coach/STANDARD.md` asks for a third of the lessons to be quiet and for play up to moves 10-25. Lessons 1, 4, 7, 9 and 11 are quiet
(several sound plans, nothing hanging). Lesson 1 runs to move 13, 2b to 13 and lesson 4 to 19; most of the others stop at moves 8-12, so here are later positions from the games in section 7, each with a calm question. The
moves are legal and Black is to move. **Only the ones with a *Tool* note have been checked with `ask pos`.** Those marked = grow out of the lesson's own line, so they can be its last question
(in lesson 2 it replaces 10.Re1 and 11.Bg5). The others can open a lesson of their own.

| | Position | Question | What was played |
|---|---|---|---|
| 1 = | `...8.Re1 Na5 9.Bb5 a6 10.Ba4 b5 11.Bc2 e5 12.Nf1 h6 13.a3 Nc6 14.Ne3 d5 15.b4` | He hits c5 from the side. Take, guard or push past? | Yu Lie-Li Chao: ...d4 and ...c4; the c-pawn ends up deciding the game. *Tool*: ...d4 0, ...cxb4 4; mistakes ...dxe4 (6) and ...c4 (10) |
| 2 = | `...9.O-O Ne7 10.dxc5 Nxc5 11.Nbd2 O-O 12.Nb3` | Your d-pawn will be alone for the rest of the game. Where do the pieces live? | Bernadskiy-Cahaya: ...Ne4, ...Re8, ...Qc7, ...Nc6-a5-c4. *Tool*: ...Ne4 and ...Ne6 0, ...b6 2, ...Nxb3 6. Good enough for a lesson of its own (R0) |
| 2c = | `...10.Nc3 O-O 11.Bg5 Bg4 12.Bxc6 bxc6 13.Re1 Re8 14.h3 Bxf3 15.Qxf3` | d4 hangs and your e7-knight is pinned. Take it, or unpin first? | *Tool*: ...Qd7 0, ...Qc7, ...Qd6 and ...h6 1, ...Bxd4 3: nothing is wrong, so ask for the plan. (Question 4 of the lesson uses the other line) |
| 3 | `1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.c3 d6 5.d4 cxd4 6.cxd4 Nf6 7.Nc3 O-O 8.Bb3 Nc6 9.h3 b5 10.O-O b4 11.Nd5 Nxd5 12.Bxd5 Bb7 13.Be3 Rc8 14.Qa4` | He kept his centre, you got the c-file. How do you make the centre move? | Van Foreest-Carlsen: ...e6, ...Na5, ...d5, and the bishop lands on d5 |
| 4 | `1.e4 c5 2.Nc3 Nc6 3.Nf3 g6 4.Bc4 Bg7 5.O-O e6 6.Re1 Nge7 7.d3 O-O 8.Bb3 d5 9.Bf4 d4 10.Ne2 e5 11.Bg5 h6 12.Bd2 Qd6 13.Ng3 Be6 14.Qe2` | The centre is locked. Which side is yours? | Kahrovic-Nabaty: ...b5 and ...c4, then ...f5 as well |
| 4 | `1.e4 c5 2.Nf3 Nc6 3.Nc3 g6 4.Bc4 Bg7 5.O-O d6 6.d3 Nf6 7.h3 O-O 8.a3 b6 9.Bg5 h6 10.Bh4 Bb7 11.Qd2 e6 12.Ba2 Kh7 13.Rfe1 Qd7 14.Rab1` | Nobody can attack anything. What do you improve? | Kokarev-Inarkiev: ...Nh5, ...Rae8, ...Ng8 and ...f6, ...e5, ...d5 |
| 5 | `1.e4 c5 2.Nc3 a6 3.Bc4 e6 4.a4 Nf6 5.e5 d5 6.exf6 dxc4 7.fxg7 Bxg7 8.Qe2 b6 9.Qxc4 Bb7 10.Nf3 Nc6 11.Qg4 Rg8 12.O-O` | He has castled onto your open file. How do you bring the rest? | Prastalo-Trkulja: ...h5, ...Nd4, ...c4, ...O-O-O, ...h4 |
| 6 | `1.e4 c5 2.Nf3 e6 3.Bc4 a6 4.a4 Nf6 5.d3 d5 6.exd5 exd5 7.Ba2 h6 8.O-O Nc6 9.Bf4 Bd6 10.Re1+ Be6 11.Qd2 O-O 12.Nc3 Nb4 13.Bb3 Re8 14.h3 Bxf4 15.Qxf4` | d5 is safe at last. Is it time? | interestinglandscape-Prettyfishy: ...d4 16.Na2 Nxd3 |
| 7 | `1.e4 c5 2.Nf3 Nc6 3.Bc4 e6 4.Nc3 a6 5.a4 Nf6 6.d4 d5 7.exd5 exd5 8.Ba2 c4 9.O-O Be7 10.h3 O-O 11.Bf4 Bf5 12.Ne2 Qb6 13.Qc1 Ne4 14.c3` | His a2-bishop is shut out. What do you do with being a piece up in play? | Cunha-Kramnik: ...Na5-b3, queens off, rooks to the e- and c-files |
| 8 | `1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bc4 e6 6.f5 gxf5 7.d3 a6 8.a4 Nge7 9.O-O d5 10.exd5 exd5 11.Ba2 Be6 12.Bf4 Ng6 13.Bg5 Qd7 14.Qd2 h6 15.Bf4` | Where does your king belong? | Ismagambetov-Jumabayev: castles **long**, ...h5-h4, ...d4 |
| 8 | `1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3 Nc6 5.Bc4 e6 6.f5 gxf5 7.d3 Nge7 8.O-O O-O 9.Bf4 a6 10.a4 d5 11.exd5 exd5 12.Bb3 Be6 13.Ne2 c4 14.Ba2 Ng6 15.Be3` | You're a pawn up with an airy king. What do you do with the extra pawn? | Graham-Petrov: ...cxd3, ...d4, ...Rae8, and the e-file wins |
| 9 = | `...11.Ne2 dxe4 12.dxe4 a5 13.a4 d3 14.Nc3` | Is that pawn on d3 strong or lost? | Badjarani-Akopian: ...Nc6-d4, ...e5, ...Nxb3, ...Be6. *Tool*: ...Nc6 0, ...dxc2 1, ...b6 2; no common move is bad, so use it to show the plan, not to ask |
| 9 | `1.e4 c5 2.Nc3 d6 3.f4 g6 4.Nf3 Bg7 5.Bc4 Nc6 6.O-O e6 7.d3 Nge7 8.Qe1 O-O 9.Bb3 Na5 10.Be3 b6 11.Bf2 Bb7 12.Bh4 Nxb3 13.axb3 Qd7 14.Qg3 f5 15.Rae1 Nc6 16.exf5 gxf5 17.Re2 Rae8 18.Rfe1` | All his pieces look at your king, and nothing is happening. Whose king is weaker? | Tiviakov-Kasparov: ...Kh8, ...Rg8-g6, ...Nd4, bishop pair and the g-file |
| 10 | `1.e4 c5 2.Nc3 Nc6 3.f4 g6 4.Nf3 Bg7 5.Bb5 Nd4 6.Nxd4 cxd4 7.Ne2 Nh6 8.O-O O-O 9.Ng3 d5 10.exd5 Qxd5 11.Be2 Nf5 12.Bf3 Qc5 13.Ne4 Qb6 14.Kh1 Bd7 15.g3 Rac8 16.c3` | He finally hits the d4-pawn. Swap it, hold it or push it? | Mossong-Popovic: ...Rfd8, ...Qa6, ...Be6-d5: it holds, and the squares behind it fall |
| 11 | `1.e4 c5 2.f4 g6 3.Nf3 Bg7 4.c3 d5 5.e5 Nc6 6.d4 cxd4 7.cxd4 Bg4 8.Bb5 Nh6 9.Nc3 Nf5 10.O-O e6 11.h3 Bxf3 12.Rxf3 h5 13.Be3 h4 14.Bf2 Rc8 15.Ne2 O-O 16.Rc3` | Your knight can't be chased from f5, and he's coming to the c-file. Where do you break? | Sveshnikov-Large: ...g5, ...Ng3 and ...f5 |
| 12 | `1.e4 c5 2.Nf3 g6 3.h4 Bg7 4.h5 d6 5.Bc4 Nc6 6.d3 Nf6 7.h6 Bf8 8.Bg5 e6 9.e5 dxe5 10.Bb5 Qa5+ 11.Nc3 Nd7 12.Bxc6 bxc6 13.Nxe5 c4 14.Nf3 cxd3 15.Qxd3` | His pawn reached h6. Is it a thorn, or a lost pawn? And where will your king live? | Skripchenko-Wojtkiewicz: ...f6, ...Be7, ...e5, castles, then the b-file |

**Where the usual rule fails** (the standard wants this practised in every second lesson). Every rule's *Not when* line names the case, and most lessons have a position for it
under **Practice** or in their own mistakes. The two that needed one:
- Lesson 1 (*...d6 or ...e6 before the knight*): the player's own answer to the Alapin, `1.e4 c5 2.c3 Nf6! 3.e5 Nd5` (both moves are drilled by the trainer). The knight goes out at once and
  may be chased, because no bishop stands on c4 and d5 is a good square. (With the c6-knight out it isn't an exception: see 5...Nf6 in the table above.)
- Lesson 10 (*answer the bishop*): the lesson is built on it. The same ...e6 is right in question 2 and wrong in the other three.
- Lesson 9 (*trade the f3-knight*): it's good when he has to take on d4, and bad when you take on f3 and his queen comes out for free. `...5.Bb5 Nd4 6.Bc4`: ...Nxf3+ gives up 6,
  because the queen lands on f3 with the c4-bishop already looking at f7. After 6.O-O it's 7.

**Plan maps for `chapter.json`** (three at most, so the 2.f4 chain stays in lesson 11)
1. *Everything aimed at your king.* `1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3 Nc6 5.Bc4 e6 6.O-O Nge7 7.d3 O-O 8.Qe1`
   - You: ...d5 and ...Nd4 before the queen reaches h4; if f5 comes, keep the e6-pawn (...gxf5, or ...d5); then push the pawn that landed on d4, or roll ...a5 and ...b5.
   - White: Qh4, f5, Bh6, Ng5; a4 to save the bishop; e5 if you play ...f5 with his knight on f3.
   - Trades: the f3-knight and the c4-bishop, yes. Queens, yes. Your g7-bishop for the c3-knight, no.
   - Ending: he has spent his pawns on the kingside, so e4 is loose and your centre pawns count.
2. *The centre with c3 and d4.* `1.e4 c5 2.Nf3 g6 3.Bc4 Bg7 4.O-O d6 5.c3 Nf6 6.Re1 Nc6 7.d4 cxd4 8.cxd4`
   - You: ...Bg4 at the knight that holds d4; ...Ne5 when he pushes; the c-file. If he never plays d4: ...a6, ...b5-b4 against c3.
   - White: d5 with gain of time, h3, and a bishop back on e2 with f4 to follow.
   - Trades: your c8-bishop for the f3-knight, yes; your e5-knight for the f3-bishop, yes, before it goes home.
   - Ending: he has more space; you have the c-file, and his light squares (c4, d3) once that bishop has gone.
3. *You got ...d5 in.* `1.e4 c5 2.Bc4 e6 3.Nc3 a6 4.a4 Nf6 5.d3 d5 6.exd5 exd5 7.Bb3 Be7 8.Nge2 O-O 9.O-O Nc6`
   - You: ...Be6 and ...Qd6 first, rooks to d8 and e8, then ...d4 or ...Nb4 when nothing hangs.
   - White: Bg5xf6 and Nf4, everything at d5.
   - Trades: your f6-knight is what he wants to swap, because it guards d5. You'd like his b3-bishop.
   - Ending: with few pieces left the d5-pawn is a worry, so win something for it first: space, the bishop pair, or a white bishop shut out on a2.

**Practice candidates** (found with `ask positions`, structure checked by the tool, **not yet looked at with `ask try`**)

| Lesson | Position | What was played |
|---|---|---|
| 1 | [maybe_maybe - BrittaBagels](https://lichess.org/game/MXvQoISl/black#25), [SnoopyDoggy - TerNemo](https://lichess.org/game/KzTBwtYT/black#15), [Krai458 - Kostik_Mostik](https://lichess.org/game/hdII9yv6/black#17) | ...b5 and ...b4 against c3 |
| 2 | [lqevsll - MONCLER_4_EVER](https://lichess.org/game/eEZ6i1ad/black#23) (same pawns), [conmutativo - MoonlightRider](https://lichess.org/game/l8Sch1Ow/black#29) (an Alapin) | Isolated d5-pawn: a knight goes to e5 and c4 |
| 2 | [Speedrunner202 - BoneCrusher2020](https://lichess.org/game/ohA6kmks/black#25) (a Caro-Kann), [Shtembuliak - Murzin, Aeroflot 2020](https://lichess.org/broadcast/aeroflot-open-2020-round-4/-/cN2TZkMX/mpwVLbF8#32) (QGD, colours reversed) | The same pawn: a knight goes to e4, or e5 for White |
| 2c | [Valasok01012014 - discipline2026](https://lichess.org/game/lLjsLE0b#17) (an English), [FigureOfLife - ANecevski](https://lichess.org/game/lWG24asT#19) (a Semi-Slav), [vgx1000 - Smartplayer2](https://lichess.org/game/LhmMcVoU#19) | ...Bg4xf3 and ...Nxd4 against a lonely d4-pawn |
| 4b | [Wojtaszek - Kalezic 2025](https://lichess.org/broadcast/european-rapid--blitz-chess-championships-2025--rapid/round-11/kG7iVSPx/ZuJyAhfy#26) and [Agrest - Martins 2021](https://lichess.org/broadcast/2021-fide-online-olympiad-division-2-pool-c/round-9/IlPNfes6/dsDwvYJZ#14) (English, colours reversed), [IrbekTheChessMaster - Emiir4](https://lichess.org/game/TlwXyLV0#20) (two club players) | g4-g5 or ...g5-g4 with the centre closed |
| 8b | Lichess puzzles [Q9ydH](https://lichess.org/training/Q9ydH), [nVnjM](https://lichess.org/training/nVnjM), [5RaQ1](https://lichess.org/training/5RaQ1) | Bxh7+ from White's side, so the player learns what it needs |
| 2b | [robert2300 - Yandr0s](https://lichess.org/game/POXca1Vj#16) (from a Smith-Morra: 10.Bxd5 Qxd5 11.Nc3 Qh5), [Kretalon - owais_123](https://lichess.org/game/OR3dbSi7#16) (9.Bxf7+ and the exchange back on f3) | ...Nxe4 and ...d5, both between players around 2150 |
| 3 | [Adams - Harikrishna, Biel blitz 2020](https://lichess.org/broadcast/2020-biel-chess-festival-blitz-rd-8/-/iww0Sil7/EJCfJgH8#17), [kaban4ic - wonderland305](https://lichess.org/game/dNnd6Ckv/black#17), [karagioules - enfermodelcerebro](https://lichess.org/game/CETVrrKU/black#17) | ...Bg4 against d4 and e4 |
| 4 | [Funo09 - yoseph2013](https://lichess.org/game/9dsRgSi0/black#15), [IhadTalent - Jan2010](https://lichess.org/game/xUy0ivOj/black#15) | ...d5-d4; ...d4 and then ...e5 |
| 4 | [Pogosyan - Can, Aeroflot 2020](https://lichess.org/broadcast/aeroflot-open-2020-round-8/-/eXt6gl1q/Hi0OgHXG#18), [PoppingCheckmates - SaraciNderim](https://lichess.org/game/1zULMb65/black#15) | The bishop goes to g4 (g5 with colours reversed) |
| 5 | [Ragnar_Lothbrok85 - Pescaderocalvo](https://lichess.org/game/9av9KCM1/black#13) | ...d5 with a knight already on d4 |
| 6 | [Unbroken_Warrior - IAmMateCheckMate](https://lichess.org/game/owMFjRuV/black#19), [AttackingBeast - Biriyani](https://lichess.org/game/z6WvyQYK/black#31), [Carlsen - Harikrishna 2020](https://lichess.org/broadcast/chessable-masters-day-3-group-a/-/0hvx7ekz/4l1B9wX0#22) | ...d4 at the right moment |
| 7 | [Fleetwood_Mac - Avempac3](https://lichess.org/game/zTJy5E0B/black#27), [Ratkovic_Miloje - caveman12345](https://lichess.org/game/lDBadfLX/black#19) | ...f5 to stop f4-f5 |
| 7 | [BZ2018 - heavythoughts](https://lichess.org/game/VoDk5E8S/black#11), [HusqvarnaTE - Satoru_Gojo_daddy](https://lichess.org/game/XE5REc3Q/black#11) | ...c4 as a pawn offer: 7.dxc4 b4 and ...Bxe4 |
| 8 | [kletochkaa_2007 - gefuehlter_FM](https://lichess.org/game/fpxIDQib/black#15), [shahruh94 - Tuzakli_Egitim](https://lichess.org/game/wASBnh0x/black#23), [puri90 - Barry_Lindon](https://lichess.org/game/9Nl4Vj91#15) | f5 met by ...d5 |
| 9 | [DingLiren7777777 - NewLife2023](https://lichess.org/game/Z3Hg2AtD/black#23), [Heisenberg01 - fmjoseherrera](https://lichess.org/game/pnc4mY0h/black#17), [Marek_Religa - Niksss2023](https://lichess.org/game/M5riIXSD/black#19) | ...Nd4 against Qe1-h4 |
| 10 | [Gullaksen - Storme, Norway 2020](https://lichess.org/broadcast/norwegian-team-league-20192020-round-6/-/tG6x5A2B/JcV74w45#17), [The_25830825 - UnfazedHope](https://lichess.org/game/gwB8HzjC/black#25), [TaranenkoEvhen - berval](https://lichess.org/game/d7E04aLm/black#23) | ...d5 to feed the d4-pawn |
| 11 | [Bllitzer11 - cutemouse83](https://lichess.org/game/xPw3iSin/black#15), [KirillGorkov - Hammurapi65](https://lichess.org/game/ipPQc1dz/black#19), [aspiringstar - Hungry_Dragon](https://lichess.org/game/fujmyEDv/black#17) | ...Nf5 against e5 and d4 |
| 12 | [Chess-Master2018 - Mintaaj](https://lichess.org/game/r0Cbm9tC/black#7) (2.a3, then h4-h5), [Butlerpigeon99 - Matviy2009](https://lichess.org/game/d5pqUUBH#10) (English, colours reversed: his rook already stands on h5) | A wing pawn met by ...d5, or d4 for White |
| any | Lichess puzzles [z5qIi](https://lichess.org/training/z5qIi), [Q1MnC](https://lichess.org/training/Q1MnC), [a7kFV](https://lichess.org/training/a7kFV), [E0QuZ](https://lichess.org/training/E0QuZ), [B38hT](https://lichess.org/training/B38hT) | **...Qa5+ picks up a bishop on b5** when no knight stands on c3. It turns up all over these openings; worth a warm-up in lesson 10, or offer it to `tactics-you-play` |

**Games I'd like reserved for this chapter** (nobody else's file mentions them): Tiviakov-Kasparov 2001, Sveshnikov-Large 1992, Yu Lie-Li Chao 2012,
Vachier-Lagrave-Saric 2025, Topalov-Erdogmus 2026, Rapport-Mamedov 2024, Martinovici-Bango 2026, Kahrovic-Nabaty 2014, Aschenbrenner-Ennsberger 2009, Aschenbrenner-Tratar 2009, Cunha-Kramnik 1991, Ismagambetov-Jumabayev 2019, Badjarani-Akopian 1999,
Bernadskiy-Cahaya 2025, Skripchenko-Wojtkiewicz 2004.

**Where I touch the neighbours**
- `defend-the-king`: f4-f5, Bh6 and h4-h5 against a castled king are theirs (THEMES.md has settled that). I keep to these openings' positions and, in lesson 12, to the time before castling.
- `closed-and-flank`: 2.Nc3 with g3, and ...f5 against a slow f4. My lesson 7 can point to them.
- `read-the-structure`: the isolated d-pawn and the e5-chain in general. Lessons 2, 6 and 11 use them in one position each.
- `tactics-against-you`: Bxf7+ with Ng5+ and Qxg4 is a mistake in lesson 1, not a lesson of its own. **The Bxh7+ shot in lesson 8b** is worth a place there too: nothing else in
  this chapter costs so much, so often, once you're in the position. I'll keep the position; they can use the pattern in other ones.
- `alapin`: 2.Nf3 g6 3.c3 Bg7 4.Bc4 comes into my lesson 2. The position of lesson 2b (c3 and d4, Bc4, your knight on f6) also comes from 2.c3 and from the Smith-Morra when Black plays ...d6 and ...g6.
- `tactics-you-play`: ...Nxe4 with ...d5 (lesson 2b) belongs in their list of ...d5 shots. I explain when it works; they can drill it in other openings.

## 10. Also read, and what I couldn't read

**Read and useful, not cited above**
- Books' free samples: [Lakdawala's *Anti-Sicilians: Move by Move*][lak] and [Ris's *Beat the Anti-Sicilians*][ris] (both used in 3.6), [Avrukh's Hyperaccelerated repertoire](https://www.newinchess.com/media/wysiwyg/product_pdf/6067.pdf) (3...e6 against 3.Bc4), [a Grand Prix sample](https://www.newinchess.com/media/wysiwyg/product_pdf/7851.pdf) with
  Radulski-Spasov 1994, where ...d5 with the king on e8 is punished by Nxd5!, and ...b5! first is the cure.
- White's side: [Trenholme's Grand Prix page](https://blog.samiam.org/GrandPrix.html) (he criticises ...exf5 too), [Chessable's introduction](https://www.chessable.com/blog/grand-prix-attack/), [RussBell's collection](https://www.chess.com/blog/RussBell/fighting-the-sicilian-with-the-grand-prix-attack).
- Book reviews and lists: [Kenilworthian on Palliser](https://kenilworthian.blogspot.com/2007/08/richard-pallisers-fighting-anti.html) and his [Grand Prix bibliography](http://kenilworthian.blogspot.com/2014/04/grand-prix-attack-b23-bibliography-2006.html).
- Lichess studies: [JZB66HVn](https://lichess.org/study/JZB66HVn/SysMXZbb), [4YicedBm](https://lichess.org/study/4YicedBm/PGt8DLTT). A [Toth video](https://youtube.com/watch?v=bvozvU8P3GE) (I read people's notes on it, not the video).
- Discussions: Stack Exchange [5077](https://chess.stackexchange.com/questions/5077), [5394](https://chess.stackexchange.com/questions/5394), [13220](https://chess.stackexchange.com/questions/13220), [36703](https://chess.stackexchange.com/questions/36703); [Red Hot Pawn on the Grand Prix](https://www.redhotpawn.com/forum/only-chess/grand-prix-attack-analysis-and-questions.50374);
  chess.com threads on the [Bowdler](https://www.chess.com/forum/view/chess-openings/bowdler-attack-1), [2.Bc4](https://www.chess.com/forum/view/chess-openings/countering-2-bc4-in-the-sicilian), [the "goddamned" Bowdler](https://www.chess.com/forum/view/chess-openings/the-goddamned-bowdler-1-e4-c5-2-bc4) and the [Grand Prix](https://www.chess.com/forum/view/chess-openings/how-to-play-against-grand-prix) ([another](https://www.chess.com/forum/view/chess-openings/for-sicilian-players-handling-the-annoying-grand-prix-attack)).

**What learners ask there**, in my words: how do I stop someone who just keeps pushing pawns at my king ([22849][se22849]); is ...e6 the way to blunt the bishop, or does it
wreck d6 ([17509][se17509]); what do I do when White sets up slowly and nothing is happening ([18507][se18507]); should I castle long to dodge the attack
([32433][se32433]). The outline is built around those four questions.

**Couldn't read:** Reddit (it refuses our page reader; I didn't try to get round that), Lichess game, study and forum pages (same; so the database games are known from the tool, not from
their pages, and the studies' comments through `ask notes`), ChessTier, one private study. **Left alone:** archive.org scans, Scribd and Studylib copies of books that looked pirated. One blog's game scores didn't match the
databases, so I don't cite it.

[rogo]: https://shop.chess-tigers.de/cdn/shop/files/Anti-Sicilians_A_Guide_for_Black.pdf
[wb4k]: https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...e5/2._Nf3/2...Nc6/3._Nc3/3...Nf6/4._Bc4
[exeter]: https://www.exeterchessclub.org.uk/content/closed-sicilian
[se22849]: https://chess.stackexchange.com/questions/22849/how-do-i-defend-against-players-who-keep-pawn-pushing-in-the-sicilian
[se200]: https://chess.stackexchange.com/questions/200/what-are-some-of-the-main-ideas-in-the-grand-prix-attack
[xp1]: https://www.chess.com/blog/X_PLAYER_J_X/sicilian-defence
[xp2]: https://www.chess.com/blog/X_PLAYER_J_X/sicilian-defence-1
[xp3]: https://www.chess.com/blog/X_PLAYER_J_X/understanding-the-grand-prix-attack
[cc-t1]: https://www.chess.com/forum/view/chess-openings/sicilian-players-what-do-you-do-against-bc4
[cc-7]: https://www.chess.com/forum/view/chess-openings/1-e4-c5-2bc4
[cc-2bc42]: https://www.chess.com/forum/view/chess-openings/sicilian-2bc42
[cc-pfren]: https://www.chess.com/forum/view/chess-openings/2-bc4-sicilian
[cc-bc4]: https://www.chess.com/forum/view/chess-openings/bc4-sicilian
[ill3]: https://lichess.org/study/JYNtexbe/sb4p2e9w
[illgp]: https://lichess.org/study/JYNtexbe/TXD5gyM6
[garu]: https://lichess.org/study/PzHgFw75/euIqbX2F
[hypno]: https://www.chess.com/blog/Hypnoticdemon/hitting-300km-h-with-the-grand-prix-attack
[trent]: https://lichess.org/study/T0mqtyVU/Bpmt7zlA
[toth]: https://lichess.org/study/AsIsKPrX/jMqMPqD0
[lord]: https://lichess.org/study/AsIsKPrX/stklGBuC
[ilic1]: http://web.archive.org/web/20010124052300/www.insidechess.com/theoreticals/grandprix.html
[ilic2]: http://web.archive.org/web/20010127131400/http://www.insidechess.com/theoreticals/grandprix2.html
[danya90]: https://lichess.org/study/dSNQO9Uq/1C1mGB8G
[danya106]: https://lichess.org/study/dSNQO9Uq/SdgO1nIi
[danya107]: https://lichess.org/study/dSNQO9Uq/SbUpml3W
[danya109]: https://lichess.org/study/dSNQO9Uq/wDYJbxxl
[danya133]: https://lichess.org/study/dSNQO9Uq/ya3bG6yX
[pickled]: https://lichess.org/study/XzBARWqC/UFRCH5sP
[pickled2]: https://lichess.org/study/XzBARWqC/XVOoU202
[penings]: https://lichess.org/study/VV8eF6Ge/axP7aHXU
[lordb]: https://lichess.org/study/AsIsKPrX/sF0DxkQM
[se18507]: https://chess.stackexchange.com/questions/18507/answering-slow-sicilian-set-up-including-bc4-as-black
[se17509]: https://chess.stackexchange.com/questions/17509/after-bc4-is-it-better-to-play-e6-to-stop-the-bishop
[se35586]: https://chess.stackexchange.com/questions/35586/why-is-bc4-bad-in-a-regular-sicilian-yet-played-almost-exclusively-in-the-smi
[se32433]: https://chess.stackexchange.com/questions/32433/black-answers-to-grand-prix-attack
[se14127]: https://chess.stackexchange.com/questions/14127/sicilian-defense-answer-to-bc4-and-qf3
[wikib]: https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c5/2._Bc4
[klub]: https://chessklub.com/bowdler-attack/
[martin]: https://en.chessbase.com/post/andrew-martin-refuting-the-grand-prix-attack
[copeland]: https://www.chess.com/blog/SamCopeland/best-chess-games-anands-sacrificial-miniature-anand-vs-gelfand-1996
[bsmith]: https://www.chess.com/article/view/the-anti-sicilian-without-a-name
[sves]: https://www.newinchess.com/media/wysiwyg/product_pdf/979.pdf
[lak]: https://www.scacco.it/data/attachments/6552/anti-sicilians-move-by-move.pdf
[ris]: https://shop.chess-tigers.de/cdn/shop/files/BEAT-THE-ANTI-SICILIANS-BIS.pdf
