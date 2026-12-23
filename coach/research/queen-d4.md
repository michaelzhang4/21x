# Research: queen-d4

> **Status, 23 December 2026: finished at the cap of 8 lessons.** Full `ask check queen-d4`: 0 errors, 2 harmless warnings. Not written, if there's ever room: a pawn up against long castling (6.Qh4, Q on h4), 5.Bb5 (only a map in chapter.json), the ending a pawn down, Gukesh-Sindarov.
> Lesson scripts and the kit are in `coach/tmp/queen-d4/w/` (`L01.py`... write the JSON files; edit those, not the JSON). Data for lessons that weren't written (5.Bb5, 6.Qh4 a pawn up, the ending, Gukesh-Sindarov) is in sections 4, 10, 10a and 10b.

Scope: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 **4.Qxd4 Nf6**, then **5.e5, 5.Nc3, 5.Bb5** (5.Bg5 briefly), and the same thing by
another door: 1.e4 c5 **2.Nc3** g6 3.d4 cxd4 4.Qxd4 Nf6.

Not mine: 2.c3 Nf6 3.e5 Nd5 with Qxd4 (alapin), 2.d4 cxd4 3.Qxd4 (gambits-and-odd), 5.Nc3/6.Be3 Dragon attacks (dragon-attack).

How to read this file. Every idea is in my own words, with its source in brackets like [S1]; links are at the end. `[R]`
is `coach/data/reach.json`: how often the player gets the position, what people play, and Stockfish's stored lines. `[DB]` is the
Lichess masters database, with game links. `[L]` is the player's own library (`library/hyperdragon.json`): the games they
memorised. `[T]` is a check I ran with `coach/ask` (Stockfish and Maia). `[G]` is what happened in real games, counted with `coach/ask games`,
`similar` and `model` after the database was enlarged on 22 December 2026: *club* is online with both players 1800-2500, the reader's own level; *strong* is online 2300+; *masters* is over the board, both 2200+. "+6" means Black scored six points in a hundred more than the two ratings predict, "±" is the margin of error, and * means fewer than 30 games,
which proves nothing. "Costs 7" means a move gives up seven points of winning chances (up to 5 is a good move, over 10 a mistake). None of these numbers goes into a lesson; they decide
what I stress. Anything marked **(mine)** is my reading of the board, not somebody's teaching. Section 11 lists what the checks confirmed and what they overturned; practice positions are in section 10b.

---

## 1. The whole chapter on one page

1. **Why 4.Qxd4 is a threat at all.** ...g6 has opened the diagonal d4-h8 and ...Bg7 hasn't been played, so the rook on h8 is
   hanging. 4...Nf6 is the only good move: it blocks the diagonal, develops and looks at e4 [R, S16, S17]. In exchange White's
   queen stands in the middle where a knight can hit it.
2. **Answer a threat with a bigger threat.** After 5.e5 your knight is attacked. Don't move it. Play 5...Nc6 and attack the queen; if
   White takes the knight you take the queen. The teaching pages agree: don't touch the knight yet, gain a tempo on the queen [S17, S19].
3. **The queen's next square decides your move.** This is the heart of the chapter. The queen on d4 guards e5 and g4. Wherever it goes
   next it sees a different set of squares, and one of the squares it can't see is your move. See the table and the grid in section 3.
4. **The e5 pawn is a wedge and a liability.** It takes f6 and d6 away from you, but it has run ahead of its pieces. Your whole
   opening is about removing it: ...d5 (taken en passant), ...d6, or ...f6. Which of the three you choose decides what kind of game you
   get (section 5).
5. **After the wedge goes, look at the pawns.** In most lines White's e-pawn is swapped for your d-pawn. Then you have the only
   centre pawn (e7) and four pawns against three on the kingside; White has three against two on the queenside. That's a comfortable, normal Sicilian
   structure **(mine; it comes up in five of the lines below)**.
6. **If White's knight is already on c3, d5 is gone** and the same moves need new answers: 5.Nc3 Nc6 6.Qa4 **d6!** and (with 2.Nc3) 5.e5 Nc6 6.Qf4
   **Nh5!** [S8, S13].

## 2. What the player really gets

Reach = chance per game as Black against the 1800-2500 bots; loss = winning chances people lose there on average (four ratings); eval is
centipawns from White's side. "Rep" is the move `ask reach` gives. [R]

**(learnt)** means the opening trainer drills that move, so the player knows it by heart. The other moves in that column are only Stockfish's choice, and a lesson mustn't say the player knows them. The trainer's lines here are 6.Qa4 (7.Qe4 Nb6 8.Nc3 Bg7 9.Bf4 d5 10.exd6 Bf5 and on), 5.Nc3 (with 8...Bg7 and 9.Bb5), 5.Bb5 (with 6.e5)
and the 2.Nc3 order (5.e5 and 5.Be3). Everything after 6.Qc3, 6.Qh4, 6.Qf4, 6.Qe3, 6.Qc4 and 6.Qd1, and after 7.c4, 7.Bc4 and 7.Qb3, is new ground: about two thirds of what the player meets in this chapter.

| Position | reach % | loss | eval | rep | what people play instead, and what it costs [R] |
|---|---|---|---|---|---|
| 4.Qxd4 | 4.62 | 2.0 | 37 | Nf6 (learnt) | ...f6 7 (6% at 1800; holds, but takes the knight's square); ...Nc6 and ...Bg7 43 (drop a rook, a bishop) |
| 5.e5 | 3.09 | 0.5 | 21 | Nc6 (learnt) | ...Nh5 11, ...Ng8 16 |
| 6.Qa4 | 1.01 | 1.2 | 5 | Nd5 (learnt) | ...Nh5 and ...Ng8 13; ...Ng4 39 (hangs) |
| **6.Qc3** | 0.93 | **2.9** | -23 | Ne4 | ...Nd5 3 (over half, at every rating) and ...e6 5 (32% at 1800): slips rather than mistakes. Only 11-18% find ...Ne4 |
| 5.Nc3 | 0.85 | 1.1 | 31 | Nc6 (learnt) | ...Bg7 9 (26% at 1800). ...d6 costs 1, so it's as good as ...Nc6 |
| 2.Nc3, 4.Qxd4 | 0.67 | 1.8 | 29 | Nf6 (learnt) | ...f6 12 (9% at 1800), ...Nc6 and ...Bg7 43 |
| 6.Qc3 Ne4 7.Qe3 | 0.63 | 0.3 | -25 | d5 | ...Qa5+ 1 (26% at 1800) and ...f5 2 are fine as well |
| **7.Qe4** (after 6.Qa4 Nd5) | 0.52 | **2.7** | 0 | Nb6 (learnt) | ...e6 7 (35% at 1800); ...Ndb4 2 and ...Nc7 4 are good |
| **5.Nc3 Nc6 6.Qa4** | 0.51 | **3.5** | 30 | d6 (learnt) | ...Bg7 7 (73/61/31/7%), ...a6 12 |
| ...8.exd6 (6.Qc3 line) | 0.45 | 0.2 | -62 | Nxd6 | then it's a quiet game with no plan in sight |
| **5.Bb5** | 0.33 | **4.7** | -37 | a6 (learnt) | ...Bg7 11 (41% at 1800), ...Nc6 7 (30%; playable but passive), ...Qa5+ 10 |
| 6.Qf4 | 0.30 | 0.1 | 12 | Nd5 | ...Nh5 1 (17% at 1800) is just as good; ...Ng8 11 |
| **6.Qh4** | 0.27 | **7.3** | -16 | Nxe5 | ...Nd5 13 (52/48/41/39%), ...Nh5 and ...Ng8 12, ...Qa5+ 33 |
| 7.c4 | 0.24 | 0.2 | -9 | Nc7 | few errors (...Nb6 0, ...Ndb4 5), but nobody knows what to do next |
| 5.Nc3 ...7.e5 | 0.24 | 0.7 | 31 | dxe5 (learnt) | ...Ng4 3 (sharp, 8%), ...Nd7 8 |
| 8.Nc3 (after ...Nb6) | 0.24 | 1.1 | -5 | Bg7 (learnt) | ...d6 3, ...d5 4; slow moves 14 and more |
| ...8.Nxe5 (5.Nc3 line) | 0.24 | 2.5 | 28 | Bg7 (learnt) | ...Bd7 0 and ...Qd4 2 are good; ...Qc7 (14% at 1800), ...Qd6 and ...Qb6 17+ |
| **6.Qd1** | 0.22 | 2.8 | -118 | Nxe5 | ...Ng4 2 is nearly as good; ...Ne4 9; ...Nd5 52 (hangs) |
| **6.Qc3 Ne4 7.Qc4 d5 8.exd6 Nxd6 9.Qc3** | 0.18 | **7.9** | -121 | e5 | ...f6 9 (41%), ...Qa5 12 (21%), ...Rg8 7; only 18-24% find ...e5, which sets a trap most Whites walk into |
| 5.Bb5 a6 6.e5 axb5 7.exf6 | 0.17 | 3.2 | -27 | Nc6 (learnt) | ...exf6 8 (56% at 1800); ...e6 3 is good |
| **6.Qe3** | 0.16 | **5.5** | -107 | Ng4 | ...Nd5 11 (half of them, at every rating) |
| 5.Bb5 a6 6.Ba4 b5 7.Bb3 | 0.13 | 2.5 | -37 | Nc6 | ...Bb7 11 (6%), ...Bg7 32+ (11% at 1800) |
| 5.Be3 (2.Nc3 order) | 0.14 | 0 | 43 | Bg7 (learnt) | |
| 7.Bc4 (after ...Nd5) | 0.11 | 1.0 | -82 | Nb6 | ...Nc7 10 (5%). After ...Nb6 the shot 8.Bxf7+ comes 34% of the time (45% at 2500): chapter `tactics-against-you` |
| 2.Nc3: 5.e5 Nc6 6.Qf4 | 0.11 | 1.5 | 10 | Nh5 (learnt) | ...Ng8 11, ...Ng4 37, ...Nd5 over 40 |
| **6.Qc4** | 0.10 | **8.0** | -24 | d5 | ...Nxe5 40 (hangs a piece; one in ten at every rating), ...Ng8 14; ...Nh5 5 is playable |
| 9.Bf4 (after ...Nb6, ...Bg7) | 0.10 | 2.9 | 32 | d5 (learnt) | ...O-O 4 (88% at 1800), which lets White castle first; ...d6 0; slow moves 11-16 |

What White does next, for planning the replies (Maia, average of the four ratings; the four numbers are 1800/2000/2200/2500):

- After 5.e5 Nc6: **Qa4 33% (7/17/41/65), Qc3 30% (62/40/15/3)**, Qf4 10, Qh4 9, Qd1 7, Qe3 5, Qc4 3. Weak opponents go to c3; strong ones to a4.
- After 6.Qa4 Nd5: Qe4 33, c4 24, Bc4 11, Qb3 10, Bb5 6, Nc3 3. After 7.Qe4 Nb6: Nc3 47, Bb5 20, Bf4 7, c4 6. After 8.Nc3 Bg7: Bf4 63, Bb5 11, Bg5 8.
- After 9.Bf4 d5 10.exd6 Bf5: dxe7 46, Qe3 30, Qe2 23.
- After 7.c4 Nc7: Nc3 51; then ...Bg7 9.Bf4 94%. After 9...O-O: O-O-O 32, Be2 30, Bd3 15, Rd1 10.
- After 6.Qc3 Ne4: Qe3 68, Qc4 15, Qd3 13. After 7.Qe3 d5: exd6 71, Bd3 12. After 8...Nxd6: Nc3 34, Bd3 22, Qc3 19, Bb5 7, Be2 6.
- After 9.Qc3 e5: Nxe5 74, **which loses a piece** (section 4.5).
- After 6.Qh4 Nxe5 7.Nxe5 Qa5+ 8.Nc3 Qxe5+: Be3 59, Be2 41. After 9.Be3 Bg7 10.O-O-O O-O: Bd4 37, Bc4 25, Bd3 12.
- After 6.Qe3 Ng4: **Qf4 42 (loses material to ...Bh6!, section 4.7)**, Qe4 30, Qc3 11, Qe2 10. After 6.Qc4 d5: exd6 56, Qa4 15, Qb3 7.
- After 5.Nc3 Nc6: **Qa4 60% (23/45/79/95), Qd1 20% (44% at 1800)**, Qe3 9, Qd3 6. After 6.Qa4 d6: e5 57 (13/39/79/96), Bb5 15, Bg5 15.
- After 8.Nxe5 Bg7: Nxc6 67, Bb5 28. After 10.Qxc6+ Bd7: Qf3 68, Qa6 21. After 11.Qf3 O-O: Bd3 48, Bc4 19, h3 10, Be2 9.
- After 5.Bb5 a6: e5 50% (13/32/66/88), Ba4 44% (75/61/31/11). After 6.e5 axb5 7.exf6 Nc6: fxe7 40, Qe3 17, Qd3 12, Qe4 8, Qh4 8.
  After 6.Ba4 b5 7.Bb3 Nc6: Qe3 46, Qd3 26, Qd1 10, **Ne5 9 (23% at 2500: a trap, section 4.9)**.
- 2.Nc3 order after 4...Nf6: e5 30, Nf3 21 (back to 5.Nc3), Be3 20, Bb5 8, Bg5 7. After 5.e5 Nc6: Qf4 53, Qe3 29. After 6.Qf4 Nh5: Qe4 45, Qe3 41.

## 3. The map: where did the queen go?

After 5.e5 Nc6. The table is **(mine)**, built from the board and [R]; the individual moves are taught in [S7, S9, S16, S17, S21].

| White's queen | still guards | no longer guards | so you play | because |
|---|---|---|---|---|
| a4 | a5 (no ...Qa5+), g4 along the rank | e5, d5 | **...Nd5** | The knight has a free central square and will hit the queen again from b6. ...Nxe5? loses a piece because there's no check on a5; ...Ng4? drops the knight. |
| c3 | e5 and a5 | e4 | **...Ne4!** | The knight jumps forward and hits the queen again. The queen also sits on its own knight's square. |
| f4 | e5 | d5, a5 (but a check there is met by Bd2 or Nc3) | **...Nd5** (or ...Nh5) | It hits the queen again, and White spends a third queen move, usually Qe4. ...Nh5 hits her too and is just as good [R]: 7.Qa4 Qc7 and e5 falls. |
| h4 | e4 and g4 along the rank, nothing that hurts you | **e5 and a5** | **...Nxe5!** | 7.Nxe5 Qa5+ picks the knight up again. You've won the wedge for nothing. |
| d1 | d5 (so ...Nd5?? loses a knight) | **e5 and a5** | **...Nxe5!** or **...Ng4** | Same check on a5; or simply attack e5 twice. |
| e3 | e5 | g4 | **...Ng4!** | Hits the queen and e5 together. After 7.Qe4 d5! the queen is hit again. |
| c4 | **c3** (so the a5 trick fails: ...Nxe5? Nxe5 Qa5+ **Qc3!**) and d5 (so ...Nd5?? loses a knight) | e5 | **...d5!** | The pawn hits the queen (exf6 dxc4), frees the c8 bishop, and exd6 Qxd6 leaves you ahead in development. The rim move ...Nh5 is playable [R]. |

This is the best single teaching object in the chapter. The same trick (...Nxe5, ...Qa5+) works against two queen squares and loses a piece
against the other five. The player can work out which by asking one question: *can the queen take on e5, cover a5, or drop back to c3?*

**The same map as a grid (mine; worked out on the board, not from memory).** It explains every knight move in the chapter at once:

| Queen on | sees e5 | sees a5 | sees c3 | sees d5 | sees e4 | sees g4 | what's left for you |
|---|---|---|---|---|---|---|---|
| a4 | - | yes | - | - | yes | yes | d5 is the only good square: **...Nd5** |
| c3 | yes | yes | (on it) | - | - | - | d5, e4 and g4 are all free: **...Ne4** hits the queen, so it's best |
| f4 | yes | - | - | - | yes | yes | d5 is free and hits the queen: **...Nd5** (h5 does the same) |
| h4 | - | - | - | - | yes | yes | e5, a5 and c3 are all unguarded: **...Nxe5!** and ...Qa5+ |
| d1 | - | - | - | yes | - | - | the same: **...Nxe5!**; g4 is free too: ...Ng4 |
| e3 | yes | - | yes | - | yes | - | g4 is free and hits the queen: **...Ng4!** |
| c4 | - | - | yes | yes | yes | yes | every square in front of the knight is covered (only h5 is free), so the pawn does the job: **...d5!** |

Two rules fall out. *Capture on e5 only when the queen sees none of e5, a5 and c3.* *Otherwise send the knight to the free square that hits the queen, and if there isn't one, use the d-pawn.*
With White's knight already on c3, d5 and e4 are covered as well: after 5.Nc3 Nc6 6.Qa4 the f6 knight has no good square left, which is why you need ...d6 **before** e5 comes; and in the 2.Nc3
line after 6.Qf4 only h5 is left, which is why ...Nh5 is the move there.

What a wrong guess costs [R]: ...Nxe5 costs 33-43 against Qa4, Qc3, Qf4, Qe3 and Qc4 (a whole piece). The habit move ...Nd5 costs 3 against Qc3, 11 against Qe3, 13 against Qh4 and a knight against Qd1 and Qc4. So
"take on e5" is the move to be sure about, and ...Nd5 is the one to stop playing by reflex.

## 4. The branches

### 4.1 5.e5 Nc6 6.Qa4 Nd5 7.Qe4: three homes for one knight

- What White wants: to gain time on the knight, then Nc3, Bf4 and long castling with a spearhead on e5 that keeps your king short of
  defenders [S1, S7].
- **...Nb6** is what most teachers now give [S7 (Perelshteyn), S12 (Swiss_Dragon), S16, S17]. The point is the d-pawn: from b6 the knight supports
  ...d5, and with the queen on e4 the push comes **with an attack on the queen**; ...Bf5 then hits it again. The knight can come back into play at c4 or a4.
  Its price: on b6 it does nothing until the centre opens.
- **...Ndb4** is the sharp one: it eyes c2 and prepares ...d5. Silman calls it extremely complicated and thinks White does well [S7]; Wikibooks gives White an edge [S18]. The answer to know is
  8.Bb5! (then ...Bg7 or ...a6 holds; ...Qa5 is the greedy one [T]), and one ChessPub regular shows White even giving up the exchange for an attack: 8...Qa5 9.Nc3 Bg7 10.O-O O-O 11.a3 d5 12.exd6 Bf5 13.axb4 [S12]. The trap
  that makes it attractive: 8.c3 d5 9.Qe2?? Na6 (Turov-Mrva 2001 [S21]). And if you play it, know that 8.a3 has only one good answer, **8...d5!**; the retreat ...Na6 and the pin ...Qa5 both cost 14 [T].
- **...Nc7** is solid and a bit cramped [S17]. The knight heads for e6 and supports ...d5 and ...b5. Silman: common, but White scores well [S7]. A study shows 8.Nc3 Bg7 9.Bf4 b5!? as a
  temporary pawn sacrifice, and that's how Najer-Guseinov 2008 went [S21, DB]; the tools agree it's the best move there, and hardly anyone plays it [T].
- **...e6** is what a third of 1800s play. It looks tidy (the knight stays in the middle, the f8 bishop is free) but the c8 bishop is shut in, d6 becomes a hole and
  8.c4 kicks the knight anyway: 8...Nde7 9.Nc3 Bg7 10.Bf4 [R].
- Masters: ...Nb6 129 games (White/draw/Black 38/39/23), ...Ndb4 126 (45/28/27), ...Nc7 106 (49/32/19) [DB].
- In real games [G]: **...Nb6** is the one that does well at both levels, club +8 (57 games), strong +3 (162). **...Nc7** leans the wrong way at club level, -11 (30, ±17), and does as predicted among strong players (45). **...Ndb4** is a strong player's move: +13 (48, ±13) there, +3* at club level. So the books are right that it's the risky one, and it
  pays if you know it. That belongs in *choose_when*: ...Nb6 if you want the plan with ...d5, ...Ndb4 if you want a fight and know 8.Bb5 and 8.a3 d5. The slip ...e6 wasn't punished in the 25 games we have*, so the lesson's tone is "you can do better", not "this loses".

### 4.2 7...Nb6 8.Nc3 Bg7 9.Bf4: breaking the wedge

White's bishop backs up e5 and long castling comes next. Three ways to break the wedge first (...f6 at once is a fourth, and the weakest: 10.exf6 Bxf6 11.Rd1, and White's bishops come to h6 and c4 with gain of time [R, T]):

- **...d5!** at once. After 10.exd6 **Bf5!** you're a pawn down for a moment and every one of your next moves hits something: the queen, c2, then the e-file or
  c3. Swiss_Dragon says Black is close to equal here [S12]; Abrahamyan follows it to 11.Qe3 O-O 12.O-O-O exd6 13.Rxd6 Qc8 14.Bh6 Re8 15.Qd2 Bh8 with balance [S1].
  Taking on e7 is the most popular reply, and Black often goes wrong at once. Two answers hold: **11...Qd7** (leave the pawn; 12.Qe3 Nb4, or 12.Qe2 Bxc3+ and ...Nd5) and **11...Bxc3+** 12.bxc3 Bxe4 13.exd8=Q+ Rxd8. What people play instead is
  ...Nxe7?, ...Qxe7 and ...Bxe4? [T].
- **...O-O** first. 88% of 1800s do this. After 10.O-O-O the break still has to come at once: ...d5, ...d6 or ...Re8 followed by ...d6 all leave you a pawn down with play; White is a bit more comfortable than after 9...d5 [R, T]. Sindarov beat Pranav this way in 2022 (...Re8, then ...d5).
  **Don't copy the title-match ...f6 here.** 10...f6? runs into 11.Bc4+!, and the natural ...e6 simply drops the pawn with check: White's rook looks down the open d-file, so d7 is pinned to your queen (12.Bxe6+ dxe6? 13.Rxd8). The best you can do is 11...Nxc4 12.Qxc4+ Kh8 13.e6, with a white pawn wedged into your position [T].
  In the Gukesh game White has the same check and it does nothing, because his bishop stands on d2 and shuts his own rook in: 11.Bc4+ e6! holds (12.Bxe6+? dxe6 just wins a bishop), your knight hits the bishop on c4 and ...fxe5 comes next [T]. Same push, same check, opposite result, and one blocked file decides it. That's a good pair of positions to teach from.
- **...d6** at once: 10.O-O-O Bf5 11.Qe3 O-O 12.exd6 exd6 13.Rxd6. Same ideas, slightly different order [R].
- 8...d5 (a move earlier) is playable: 9.exd6 Bf5 10.Qe2 Qxd6, with ...Qb8 ready when Nb5 or a rook on d1 hits the queen [S16]. In master games it scores worse for Black than 8...Bg7 [DB]; online it's the other way round (52 games, +8, against 81 games, -1) [G]. Call them equals.
- A second good answer to 10.exd6: **...Bxc3+** 11.bxc3 Bf5 12.dxe7 Qd7 13.Qe2 Nd5 [R]. White keeps the pawn for now, but his queenside is broken before he can castle there. Hardly anyone plays it.
- **In practice this is where Black suffers** [G]: after 9.Bf4 strong players scored 13 below prediction (53 games, ±12), and with ...d5 no better (42 games); the 17 club games went well, which proves nothing. The moves are right and the position is hard to play. So the lesson has to teach what comes *after* 13.Rxd6, not only the pawn offer. The sixteen who got there
  and played 13...Qc8 did well*.

**After 13.Rxd6: a pawn down, what have you got?** (from the games in section 9) **13...Qc8** is the move that keeps the balance; ...Qe7 and ...Qe8 let White swap queens and keep the pawn [T]. From c8 the queen is off the d-file and lines up with
the bishop on f5 against c2; ...Re8 takes the open file with gain of time on the queen; ...Nb4, ...Na4 or ...Nc4 bring a knight to the king; and ...Bxc3 breaks the king's cover when the
queens and rooks can follow up. Count **moves that come with a threat**, not pawns.

### 4.3 Kings on opposite sides: Gukesh-Sindarov, World Championship 2026, game 6

1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Qxd4 Nf6 5.e5 Nc6 6.Qa4 Nd5 **7.Bd2** Bg7 8.Nc3 Nb6 9.Qf4 O-O 10.O-O-O **f6** 11.exf6 Rxf6 12.Qg3 **d5** 13.Be3 **Rxf3!** 14.Qxf3 d4 15.Ne4 Be6 16.Bf4 Bd5
17.a3 Qd7 18.Nc5 Qc8 19.Ne4 Na5 20.Bd3 Qc6 21.Qe2 Nac4 22.Rde1 Rc8 23.Qg4 Na4 24.Re2 Naxb2 25.Bxc4 Qxc4 0-1 [S1]. It's the player's own opening, move for move until White's seventh, won by the challenger in the title match.

Ideas, with who said them:

- **7.Bd2** only wants Nc3 without doubled pawns. 8...Nxc3 9.Bxc3 is comfortable for White because the bishop then props up e5 [S1].
- **10...f6, ...d5 or ...d6.** Abrahamyan calls ...d5 the more thematic break (11.exd6 exd6 12.Be3 d5 13.Bb5 Be6) [S1]. The tools put all three within a hair of each other, with ...f6 first [T]. ...f6 opens the f-file for the rook, which is why the rook is ready to take on f3 three moves later. The price is
  a looser king: White can think about h4 at once (11.h4!?) or 12.Qh4 with Bh6 and Ng5 [S1]. The obvious check, 11.Bc4+, is met by ...e6! (4.2 explains why it works here); the most popular answer is to step aside with ...Kh8, and that does hand White the better game [T].
- **13...Rxf3!** Ask what the f3 knight *does*: it holds d4 and e5 and covers the way to White's king. When it's gone, ...d4 comes with tempo and the g7 bishop sees b2 [S3, S5]. US Chess's
  annotator found Black's side "much more intuitive" to play [S2]. That's the practical lesson: the side with the easy moves wins.
- **14.gxf3** may be the better capture, because after 14...d4 15.Qh4 White can trade the attacking bishop with Bh6 [S1, crediting Svidler]. So the sacrifice is good because it's hard to meet, not because it wins by force: [T] calls it best but only level, and at 1800-2500 just 3-4% would play it.
- **15...Qd5? 16.Bd2!** and 15...dxe3? 16.Rxd8+ are the traps for you [S1, S6].
- **Black's plan writes itself**: ...Rc8, ...Qd5 (or ...Qc6), a knight to c4, a4 or b4. White has no plan at all, because all his pieces are on duty [S1]. At move 17 half the people would play ...e5, which shuts their own bishop in and throws the advantage away [T].
- **19...Na5** turned down a repetition. Knight to c4 with the rook on c8 behind it, then the second knight to a4, and b2 falls [S1, S5].
- White's mistakes were natural ones: 21.Qe2 and 23.Qg4 leave the king alone; 21.Rhe1 was needed [S1, S4].

### 4.4 6.Qa4 Nd5 and the quieter sevenths: c4, Bc4, Qb3

- **7.c4** is what a quarter of your opponents play and the books hardly mention it (four master games [DB]). White takes space, but neither the c-pawn nor the e-pawn can ever guard d4 again, and no pawn is left to back up e5 except the f-pawn. So **d4 (and d3) are holes, and e5 needs pieces to guard it** (mine; the board facts in [T] agree).
  - **...Nc7** and then **...Ne6** hits f4 and looks at d4. Calzetta Ruiz showed a lovely plan in 2022: ...Ne6, ...b6, ...Bb7, then ...g5 and ...h5 chasing the bishop that holds e5. Bryakin (2024) went ...Ne6, ...Qb6-a5, ...f6 and ...d6, taking the centre to pieces, then
    ...Be6-f7 and ...e5 [DB]. A third version: ...Ne6, ...d6, exd6 exd6, and the f-pawn runs at the g3 bishop, ...f5-f4. After 10.Be2 Ne6 11.Bg3 that's clearly the best plan, and hardly anybody finds it; ...f6 comes next, ...b6 and the popular ...Nc5 are a move too slow [T, table 10a].
  - **...O-O, ...a6 and ...b5** plays against c4 instead: 9...O-O 10.Qa3 a6 11.Rd1 b5 [R]. After 10.O-O-O you have the pick of ...Ne6, ...b6, ...a6 and ...h5; Black is doing well, and after 10...Ne6 11.Bg3 the strongest move is the small **...a5!**, which takes b4 from the queen on a4 before ...Nc5 comes [T].
  - **...Nb6** is the move most people play, and it's just as good [T]. The plan is simple: hit the wedge at once. 8.Qb3 d6 9.exd6 Qxd6 (Galkin-Savchenko 2004, 0-1) [DB]; [R] prefers 8.Qb3 d5 9.cxd5 Qxd5. After the usual 8.Qc2 Bg7 9.Bf4 you can castle, play ...d6 or play ...d5,
    and it comes to the same: 10.Nc3 (or 10.Be2) d6 11.exd6 **e5!** Instead of taking back you shut White's extra pawn in and hit the bishop, ...Nd4 comes next, and the pawn on d6 falls later [T]. NebulaOrchestra-Alfilparanoico (2025, 0-1, https://lichess.org/cc4JkKe9) shows it.
- **7.Bc4? Nb6** forks queen and bishop. 8.Qb3 Nxc4 9.Qxc4 leaves you with the two bishops. The shot people try, 8.Bxf7+ Kxf7, belongs to `tactics-against-you` (coach/DECISIONS.md); here it gets one sentence: take it, and walk the king to g8.
- **7.Qb3**: ...Nc7 8.Ng5 Ne6 (not 8...Nxe5?? 9.Bf4) or ...Nb6 8.Bf4 Bg7 9.Nc3 O-O 10.O-O-O d5 11.exd6 Be6 [S1]. On paper the two are equal [R]; between people they aren't: **...Nc7 does as predicted (138 games, and 13 better at club level), ...Nb6 nineteen points worse (67 games, and just as bad at both levels)** [G]. The likely reason is on the board: the a-pawn runs at the b6 knight, 8.a4 d6 9.a5 [R].
  So teach ...Nc7: 8.Bc4 Ne6 9.Nc3 **Na5!** hits queen and bishop and takes one of them (10.Qa4 Nxc4) [R]. 7...e6 is the common slip again, a small one [R].

### 4.5 6.Qc3 Ne4!

The commonest queen move at 1800, and the position where every rating goes wrong at the same rate. White's idea is natural: one square that covers both e5 and a5, out of reach of the c6 knight. But the queen has taken the b1 knight's square, and there's another knight jump.

- **...Ne4** hits the queen again. It isn't a stray knight, because ...d5 will support it. 7.Qe3 **d5** 8.exd6 **Nxd6** and the wedge has gone; you're level in development with an extra centre pawn [R, S21]. Alternatives at move 7: ...Qa5+ 8.c3 d5 (Rizouk-Frois 2003) and ...f5 [R, DB].
- **...Ng4** attacks e5 instead. White's best is 7.e6! f6 [S21, R]: sharp, and equally good on paper.
- **...Nd5** is the move people know from 6.Qa4. It's not bad, but it lets White off: 7.Qb3 is exactly the position after 6.Qa4 Nd5 7.Qb3, so White has corrected the slip.
- **...e6** shuts in the bishop and leaves d6 weak for good. It costs little on paper (5), so call it playable and explain the kind of game it gives; don't call it a mistake.
- All three master games with 6.Qc3 went 6...Ne4 [DB].
- **The trick at move 9**: 7.Qc4 d5 8.exd6 Nxd6 **9.Qc3** hits the rook, because the f6 knight has gone and ...Bg7 isn't in. **...e5!** blocks and takes the centre, and the pawn is poisoned. Three Whites in four take it, and 10.Nxe5? loses the knight: **10...Qe7!** pins it to the king (or 10...Bg7! pins it to the queen) [T]. Not 10...Nxe5? 11.Qxe5+, which really does lose a pawn.
  If White doesn't take, ...Be6, ...Bg7 and ...O-O follow and you're simply ahead. Most people play ...f6, which blocks but does nothing else, or offer queens with ...Qa5 [R].

**The quiet position after ...Nxd6** (0.45% of games; people make few errors but have no plan). White usually continues Nc3, Bd3, O-O. Ideas from [R], and from Aranovitch-Vogt 2002 and Wei Yi-Bu 2015 (same structure) [DB]: **...Bf5** to trade the bishop White would attack with; **...Nb4** to take it; **...e5** and later ...f5 or ...e4, using the extra
centre pawn (Vogt's ...f6, ...e5, ...e4 and ...Nd3); **...Rc8 with ...Nc4** on the half-open c-file.
After 9...Bg7 10.Bd3 O-O 11.O-O the tools rate ...Bf5, ...Re8, ...Nb4, ...Be6 and ...Nf5 almost the same, and even ...Bg4 and ...e5 cost little [T]. So this is a true "several good plans" position: nothing wins, nothing loses, and the lesson is about choosing.

### 4.6 6.Qh4 and 6.Qd1: the check on a5

- 6...Nxe5! 7.Nxe5 Qa5+ 8.Nc3 Qxe5+ and you're a pawn up. Every master who faced 6.Qh4 took (ten games, White won two) [DB].
- Against 6.Qh4 the most common human move is 6...Nd5, out of habit. It isn't a disaster, but it passes up a free pawn, and after 7.Bc4 (what half of them play) Nb6 8.Bb3 White is developing smoothly with the bishop aimed at f7. White's flashy 7.Bh6 is nothing to fear [T]. At every level about half go ...Nd5, and it costs them: 17 below prediction (47 games), against 2 below for taking the pawn (57) [G].
- **Now you have to live with a pawn and an attack.** White plays 9.Be3 or 9.Be2, castles long, and throws the g-pawn. What works: castle quickly (after 10.O-O-O, 10...d6? allows 11.Bb5+ Kf8 [R]); put the queen on a5 or c7, where Bd4 and f4 don't hit it; then ...d6, ...Be6 and a rook to c8. Against 11.Bd4: ...Qa5 or ...Qc7 (...Qh5 and the other squares give something back). Against 11.Bc4: ...d6 or ...Qc7 (...e6, ...a6 and ...d5 give something back) [T]. The moment that decides these games comes once White's last rook has arrived on e1: see 10a. General advice fits here: hit back in the centre, trade the strongest attacker or the queens, and prefer one king move to several pawn moves in front of him [S29]; when you're attacked on the wing, centralise [S27]. Be honest with the reader: White has real play for the pawn, and Black is only a little better. You have both
  centre pawns and White has none, so ...d5 or ...e5 is your answer to g4-g5.
  Kovacevic-Dragojlovic 2004 (0-1, 22 moves) and Strache-Siebrecht 2009 (0-1, 14 moves) are short and clear [DB].
- Against 6.Qd1, 6...Ng4 (two attackers on e5) is what half the people play and it's also good [R].

### 4.7 6.Qe3 and 6.Qc4: keep the queen running

- **6.Qe3 Ng4!** The most popular reply is **7.Qf4?**, and then **7...Bh6!** wins material: queen and c1 bishop stand on one diagonal, and the g4 knight covers h6. 8.Qxg4 Bxc1 or 8.Ng5 Ngxe5. Only about one in ten finds it; most take on e5 [T]. In the nineteen real games that got there two did [G].
- 7.Qe4 d5! 8.exd6 and now 8...Qxd6 or 8...Bf5. In Uuriintuya-Paehtz (Women's World Rapid 2024, 0-1) White had made four queen moves by move ten: ...Bf5, ...Bg7, ...Nd4 and ...b5 followed [DB].
- **6.Qc4 d5!** is the move that ten out of ten masters chose [DB]. 7.exd6 Qxd6 8.Nc3 Be6 and Black is simply ahead in development: Nakamura-Wirig 2005 (0-1) [DB]. 7.Qa4 Ne4 or 7.Qh4 Ne4 keep hitting (not 7.Qh4 Nh5? 8.g4) [S9, R].
- Two traps to know: 6.Qc4 Nxe5?? 7.Nxe5 Qa5+ 8.Qc3; and a line recommended on a forum, 6...Qa5+? 7.Bd2, where queen and knight both hang: even the best try, 7...Nxe5 8.Bxa5 Nxc4 9.Bxc4, leaves you a piece for a pawn down (the forum only looks at 8.Qxf7+) [S9, T].

### 4.8 5.Nc3 Nc6 6.Qa4 d6!

- **Why this is the critical test.** IM pfren: the real problem of the move order is 5.Nc3, not 5.e5 or 5.Bb5; the edge is small and technical but it lasts [S9]. Wells: e4-e5 is stronger when the knight can't go to d5, so prepare it [S8]. A student calls it "annoying" [S22].
- **6...Bg7?** is the natural Dragon move and the most common one at 1800 and 2000. 7.e5 and the knight has no good square: the c3 knight covers d5, the queen covers g4 along the rank, h5 invites g2-g4, and g8 is where it came from. ...Ng8 is in fact the only move that doesn't lose a piece, and a third of 1800s play ...Ng4?? [T]. Wells gives the same story with 5...Bg7 6.e5 Nc6 7.Qh4 [S8].
- **6...d6** answers e5 before it's played. A study calls it almost forced [S21]. After 7.e5 dxe5 8.Nxe5:
  - **...Bd7** (most played, 264 master games): let White have the bishop pair, 9.Nxd7 Qxd7, and develop. Then the queen goes to **c8, not c7**, so that Nb5 doesn't hit it [S16]. Plan: ...O-O, ...a6, ...b5, ...Rac8 or ...Rfd8, knight to e5-c4. Models: Adhiban-Guseinov 2015 and Wei Yi-Bu 2015 [DB]. Gawain Jones is
    quoted as calling White's edge a nagging one [S13].
  - **...Bg7** (the move the player has learnt): offers a pawn. 9.Nxc6 bxc6 10.Qxc6+ Bd7 and you have the b- and c-files, a lead in development, and c2 and b2 to hit. After 11.Qf3 O-O 12.Bd3 the pawn is fully paid for, and the knight does the work in every good line: **...Ng4-e5**, hitting the queen and the d3 bishop, with ...Rb8, ...Rc8 or ...Be6 around it. The common ...Bg4 is slower [T]. Perunovic-Guseinov 2018 and Salinas Herrera-Guseinov 2019 (both 0-1) [DB]. The study's remark that this was never played by masters is out of date: 121 games [S21, DB].
  - **...Qd4**: queens off, structure worse. It scores worst of the three (90 games, White 50%) [DB].
  - **In real games this is the branch where club players suffer** [G]: after 6.Qa4 they score 9 below prediction (158 games, ±7), strong players as predicted (668). Two reasons show. 44% of them play 6...Bg7, which does badly at every level (-10, 131 games). And at move 8 the "solid" **...Bd7 is a disaster at club level: 25 below prediction (40 games, ±11)**; in the
    29 online games where one player was under 2300, Black won 4 and lost 21. Strong players hold it as predicted (343), and the engine calls it level. The pawn offer **...Bg7 does 6 better than predicted among strong players (161, ±7)** and no worse at club level*. The likely reason **(mine)**: after 9.Nxd7 White has two bishops and moves that play themselves (Be3, Rd1, Bb5), and Black has
    to find quiet ones; after ...Bg7 it's Black who makes the threats. So the learnt move is the better practical choice and lesson 10 should say so.
- 5...d6 at once is as good as 5...Nc6 on paper [R] (6.e5 Nc6 7.Bb5 dxe5 8.Qxd8+ Kxd8), but it isn't the player's move order.
- **7...Ng4** (instead of taking) keeps it messy: 8.exd6 Qxd6 9.Bf4 is Wells-Paschall, and 9...e5?! 10.Bg3 Qb4? 11.Bb5! was winning for White [S8].
- **6.Qd1**, a very common club move (44% at 1800), is a Dragon where White has spent two moves with the queen to swap a d-pawn for your c-pawn. You're level with no problems: ...Bg7, ...O-O, ...d6, ...a6 and ...b5; the f3 knight can be pinned by ...Bg4 because it never went to d4 [R; plan **mine**].

### 4.9 5.Bb5 a6!

- White's idea: make ...Nc6 useless as an attack on the queen (Bxc6), and threaten e5 with the knight short of squares.
- **5...a6!** asks the question at once. FM Stefan Sievers recommends it with an exclamation mark [S11]; so do the games Silman chose [S7] and the 2.Nc3 thread for the same bishop move [S13].
  - **6.e5 axb5 7.exf6 Nc6!** hits the queen before touching f6. It's the same rule as at move 5. 8.fxe7 Qxe7+ 9.Qe3 and now ...Qxe3+, ...Bg7 or ...b4, all good [T]; 8.Qd3 b4 9.O-O e6 and ...Qxf6; 8.Qh4 Ra4 [S11, S16, R]. In both, taking on f6 now is only 2 to 4 worse than the best move [T]: you've hit the queen first, and that was the point.
    Black's trumps are long-term: the two bishops, the a-file and the b4 pawn, which stops Nc3 [S11 (alumbrado), S16]. In Gombac-Gjuran 2010 Black gave the d-pawn for even more activity with 12...d5!? [S7].
  - **7...exf6?** is the common mistake. It takes the pawn but wastes the chance to hit the queen, and 8.Nc3 Nc6 9.Qe4+ Qe7 10.Qxe7+ Bxe7 11.Nxb5 picks up b5 [R].
  - **6.Ba4 b5 7.Bb3 Nc6** and you've gained two moves on the queenside. Then ...Bg7, ...O-O, ...d6, ...Bb7, ...Na5 and ...Rc8: Guid-Amato 2019 is the model [DB]. After 8.Qe3 Bg7 9.O-O O-O 10.Nc3 the plan is ...d6 and ...Bb7, then **...Nd7** to open the bishop and ...Nce5 or ...Na5, with ...b4 in the air [T].
    **Watch 8.Ne5!**: 8...Nxd4?? 9.Bxf7 is mate, a cousin of Legal's mate. Two thirds of 1800s take the queen (42% at 2000, 22% at 2200). The answer is **8...Nxe5!** 9.Qxe5 Bg7 with a good game [T].
- **5...Nc6** is playable, but 6.Bxc6 dxc6 7.Qxd8+ gives a slightly worse ending because White stops ...e5 [S11]; others ask if Black can't do better [S15]. Sindarov beat Abdusattorov from it in 2021, so it's a matter of taste [DB].
- **5...Bg7?!** 6.e5 again. **5...Qa5+** is met by 6.Qc3! [S11].
- In real games [G]: 5...a6 does 5 better than predicted (146 games), 5...Nc6 6 better (84), 5...Bg7 sixteen worse (33). After 6.Ba4 b5 7.Bb3 Nc6 strong players did well and club players badly, 13 and 18 games*: the pieces go to the right squares by themselves, but you do need to know what comes next (second half of lesson 11b).

### 4.10 By the other door: 2.Nc3 g6 3.d4 cxd4 4.Qxd4 Nf6

- **5.e5 Nc6 6.Qf4 Nh5!** The knight hits the queen, and d5 wasn't available. It looks offside, but the wedge falls next: 7.Qe3 d5! or 7.Qe4 d6 (7...f5 is also possible) [S13, R]. The tools like ...Bg7 just as much as ...d6 against both queen moves; what loses ground is ...Qa5 and ...Ng7 [T]. Caruana-Hou Yifan 2017 (0-1) follows this [DB].
  6...Ng8? is slow and leaves White with a free hand. In real games 6...Nh5 does as predicted (58 games) [G].
- **5.Nf3** goes back to 5.Nc3 above. **5.Bb5 a6!** again [S13].
- **5.Be3 Bg7 6.Qd2** is a Dragon in which White has recaptured with the queen and taken a step back. The usual Dragon plan works: ...Nc6, ...O-O, ...d6, ...Qa5, ...Be6, ...Rfc8. White's best results are here (Carlsen-Duda 2022, 1-0) [DB], and in real games too: Black scores 8 below prediction (287 online games; strong -7 ±6) [G]. That's `dragon-attack` and `dragon-quiet` territory, but their authors may want to know.

### 4.11 5.Bg5

Rare. White wants quick development or Bxf6 with doubled pawns. 5...Nc6 hits the queen at once (6.Bxf6? Nxd4); 5...Bg7 is also fine [R].

## 5. Themes across the lines

**Which break, and when**

| Break | Best when | It gives you | It costs |
|---|---|---|---|
| ...d5 (exd6) | White's queen is on e4 or c4, so the push hits it, or your knight on e4 needs support; White is behind in development | open d-file, the c8 bishop on f5 with tempo | often a pawn for a while |
| ...d6 | White hasn't enough pieces on d6; you're about to castle | a clean trade, the e-pawn stays | White's rook gets the d-file |
| ...f6 | you've castled, White has castled long, the f3 knight is worth hitting, **and you can answer Bc4+ with ...e6** (is d7 free to take back, or pinned down an open d-file?) | the f-file for the rook | g5, h5, e6 become looser; e7 is backward |

(**mine**, from [S1, R] and the games)

The idea behind all three is the Alekhine's: let the pawn come, then undermine it before White's pieces have caught up with it [S27].

**Trades**

- Queens off is usually fine for you: White's trump in these lines is time, and it's gone when the queens are. Panjwani makes the point for the Accelerated Dragon in general: queen trades tend to suit Black, so White avoids them [S25]. Grooten gives the deeper reason: after ...cxd4 Black has two centre pawns to White's one, and what White gets for that is activity, most of which leaves with the queens [S28]. Exceptions: the 5.Bb5 Nc6 ending, and 8...Qd4 in the 5.Nc3 line.
- **The g7 bishop for the c3 knight**: do it when it wrecks the castled king's pawns and you can follow up at once (Haug-Skrondal, and the player's own memorised 14...Bxc3). Don't do it just to double pawns: your own king misses the bishop.
- **The d3 bishop** is White's best attacker in the quiet positions. ...Bf5 or ...Nb4 takes it off.

**What the plans did in practice** [G]

`ask similar` compares games with the same pawns in which Black carried a plan out with those in which he didn't. I compared about a hundred plans on the enlarged database, for all players and again for club players only. By luck alone five would stand out and thirteen did, so these are still leanings: I rely on one
when the board gives a reason and the engine agrees. Numbers are the difference in points; bold = more than chance.

| Structure (lesson), games found | Did better | Did worse | No visible difference |
|---|---|---|---|
| Quiet, extra centre pawn (5), 1,600 | **trading the d3 bishop +10 (±5)**; ...Nd4 leans up | **...Qa5 -4 (±4)** | a rook to d8, c8 or e8, ...e5, ...Bf5, ...Be6, ...Nb4, ...a6, ...b5 |
| A pawn up against long castling (3), 940 | trading queens leans up (+7 ±7; club +12 ±12) | ...e5 leans down (-7 ±8) | ...Qc7, ...d5, ...d6, ...Rc8, ...Be6, ...Bf5 |
| A pawn down after 13.Rxd6 (7), 770 | **...Nb4 +17 (±11), club +23 (±17); a knight taking on c3 +20 (±14)** | trading queens leans down (-7 ±7); **at club level ...Nc4 -21 (±15)** | ...Re8, ...Rc8, ...Rd8, ...Qc8, ...Bxc3 |
| The c4-e5 clamp (9), 290 | ...d5 and ...d6 lean up | **...b6 -25 (±14); ...Ne6 -16 (±14)**; ...Qa5 leans down | ...f6, ...Nc5, ...Nd4, ...a6 |
| A pawn down with open files, ...Bg7 line (10), 2,400 | **...Ng4 +12 (±8); ...Be6 +7 (±5)**; a rook to d8 or c8 leans up | **a rook to b8 -10 (±8), club -17 (±10); ...Bc6 -8 (±6)** | ...Qb6, ...Qa5, ...Qc7, ...Ne5 |
| ...Bd7 line (10), 860 | | | everything I tried |
| 6.Ba4, queenside space (11b), 2,000 | **trading a pair of knights +7 (±6); ...Qc7 +5 (±5); ...Nc4 at club level +5 (±3)** | **taking on b3 at club level -8 (±8)** | ...Bb7, ...Na5, ...Ne5, ...b4, ...e6, ...d5 |
| The ending a pawn down (12), 4,900 | ...Bxc3 leans up | **a rook to b8 -6 (±4), club -10 (±7)** | ...Nb6-c4, ...e5, ...a5, king moves |
| 5.Bb5, queens off (11a), 74 | too few games to say anything | | |

What holds up, and what doesn't:

- **Holds up: the knight to b4 in lesson 7.** Best move for the engine, best plan in games at both levels, and the board says why: a2, c2 and d3 at once, and the c-file opens behind it.
- **Holds up: ...Ng4 in lesson 10**, on its way to e5. The bishop belongs on e6, not on c6, where it stands in front of its own rook **(mine)**.
- **Holds up: a pawn down keep the queens (7), a pawn up under attack trade them (3).** Both only lean that way in games, but the engine agrees in both positions. The rule is about who has the pawn, not about liking trades.
- **Holds up: hit the pawn that cramps you before you play on the wing (9).** ...b6 did worst of all, and it costs 8 with White's king still on e1.
- **Doesn't hold up: a rook to b8 against b2.** It's what most people do with the open file and the engine has nothing against it, but in two different structures it did clearly worse than the other plans. The b2 pawn is easy to guard; c2 and c3 aren't, and the rook has left their file **(the reason is mine)**. That's worth saying in lessons 10 and 12.
- **Doesn't hold up: ...Ne6 against the clamp as a plan of its own.** The engine's first choice, and yet it did badly. I think I know why: after 10...Ne6 11.Bg3 only one in twenty-five plays the ...d6 that makes sense of it; the rest play ...Nc5 and drift. So the lesson must teach the pair, or offer ...d6 at once.
- **Gone: "a rook on the open d-file".** With the small database it did better in three structures and I'd made it the first move to look at. With twice the games nothing is left of it. It's a normal, sound move and no more. In lesson 5 it even has two traps: take your queen off the file first (14.Rd2 **Qc7!**),
  and don't bother when White already has both rooks there (chesslaos-Sjandy, 20.Qh3: ...Rd8 costs 11, the quiet ...h5 nothing) [T, table 10a].
- **Gone: the case against the memorised 14...Bxc3.** It had done badly in this structure; now it's within the margin. It's still a special case, because it works in the player's game for a concrete reason: the queen lands on f6 hitting two things.
- For most plans there's no measurable difference. That's a finding too: several sound plans really are equal, so the lesson can let the reader choose by taste.

**How strong players won these positions** [G] (patterns from about 90 complete wins; links in section 9)

- *Quiet, extra centre pawn.* chesslaos-Sjandy plays the whole plan from the exact position of lesson 5: ...Nb4xd3 (the attacker goes), ...Bd7-c6 and ...Rac8 (every piece gets a job), ...Nf5, then **...e5**, and the knight lands on d4.
- *After 13.Rxd6.* The same three steps every time: ...Qc8, ...Re8 (hits the queen), then a knight. To b4 (Quo_Vadis3-MMM_Zhukovskiy: 14.Nd5 Re8 15.Qd2 Nxd5 16.Rxd5 Nb4! hits the rook, a2 and c2), or to a5 and c4 (Tuguldur0429-Kjetil_Lie80, sincerity_rules-FlashNeo). c2 is the square that breaks: Khv_Chess-friomarmol ended with mate there.
- *A pawn up against the storm.* Meet g4-g5 in the centre: fyall7777-justeunejoueuse went 12.g4 e5 13.g5 exd4. Or give the pawn back to open lines: thefinal_move-Nadigraj, 12.Bc4 b5 13.Bxb5 Ba6 with both rooks on the c-file.
- *The clamp.* When a knight reaches c5 the queen on a4 has to move, usually to c2, and the other knight comes to b4 hitting queen and bishop: Squatter_King-Atomicmoves7, 11.h4 f6 12.h5 fxe5 13.hxg6 hxg6 14.Bd3 Nc5 15.Qc2 Nb4 (the engine likes 11...d6 better, practice 9b-S2). Or offer the d-pawn: Phoenix67-Journeytothrpeak96, 11...d6 12.exd6 Nc5 13.Qd1 Re8 14.O-O Bf5. Slower: ...Nc5, ...a5-a4, ...Qb6, ...b6 and ...Ba6
  against c4 (josefghng-friomarmol).
- *...Bg7, a pawn down.* After 12.Bd3 Ng4 13.O-O **Qb8!** the queen looks at b2 and h2 at the same time (dadragonwarrior-thundertwister, AnonPatzer-chel64). The other set-up is ...Bc6 with ...Qb7, against b2 and g2 together (Shami_Kavi-FlashNeo, GeNer4tion_KiLL-mate-in-four).
- *...Bd7.* 11.Rd1 **Qg4** trades queens on your terms (okriak-TigerSiberian), or ...Qc8, ...a6, ...b5, ...Rb8 and ...Ne5-c4 (Samid2002-sergolvz).
- *...Ndb4.* The point is 8.a3 **d5!** instead of retreating: the queen on e4 is hit, so the knight on b4 isn't really attacked yet (lebed777-Sadzin, Augustinyan-oneinarow). It's move 5 all over again.

**Endings you can steer for**

- *Extra centre pawn, no queens.* Jones-D.Gurevich 2010: after 13...bxc6 14.Be3 Nd5 15.Nxd5 cxd5 Black has two centre pawns and the b-file, and ...a5 gets ready to press b2; Silman calls it an excellent position [S7].
- *A pawn down, but it's the wrong pawn.* From the player's library: after ...Bxc3 White's extra pawn is one of three weak ones (a2 and the doubled c2 and c3), and the knight on c4 rules. Stockfish's stored scores lean towards Black although he's a pawn down.
- *Doubled b-pawns.* Norri-Seeman 2008: queens and several pieces off, ...Bf5, ...Rc2 and the rook eats the queenside [DB].

## 6. The games the player has memorised, and what each is about [L]

These come up in this chapter. The lessons should point at them: "you know these moves; here's the reason".

1. **5.e5 Nc6 6.Qa4 Nd5 7.Qe4 Nb6 8.Nc3 Bg7 9.Bf4 d5 10.exd6 Bf5 11.Qe3 O-O 12.O-O-O exd6 13.Bxd6?** (13.Rxd6 keeps the balance) **Re8 14.Qf4? Bxc3!** 15.bxc3 Qf6 16.Nd4 Re4 and mate on a2 by move 24. About: the pawn bought time; ...Re8 came with tempo; and ...Bxc3 works because the queen arrives on f6 hitting d6 and c3 at once.
2. **5.Nc3 Nc6 6.Qa4 d6 7.e5 dxe5 8.Nxe5 Bg7 9.Bb5 O-O 10.Nxc6 bxc6 11.Bxc6 Bd7 12.O-O Rc8 13.Bxd7 Qxd7 14.Qxd7 Nxd7 15.Bd2 Nb6 16.Rab1 Nc4 17.Bc1 Bxc3! 18.bxc3 Rc7**, then ...Rfc8, ...Kf7, ...g5, ...h5, ...e5. About: activity and split pawns are worth more than the pawn. Nobody can learn this from the moves; it needs a lesson.
3. **5.Bb5 a6 6.e5 axb5 7.exf6 Nc6 8.fxe7 Qxe7+ 9.Qe3 Qxe3+ 10.Bxe3 b4 11.Nbd2 Bg7 12.Nc4 O-O 13.O-O Ra6! 14.Rfd1 d5! 15.Rxd5? Be6**. About: ...Ra6 stops Nb6 and keeps the rook active along the rank; then ...d5 gives a pawn so that both bishops and both rooks work.
4. **2.Nc3 ... 5.e5 Nc6 6.Qf4 Nh5 7.Qe4 Bg7 8.g4? d5! 9.Nxd5 Bxg4! 10.Qxg4 Qxd5**. About: a flank pawn push is answered in the centre.
5. **2.Nc3 ... 5.Be3 Bg7 6.Qd2 Qa5 7.f3 Nc6 8.O-O-O d6 9.Kb1 Be6 10.Nge2 Nd7 11.Nd4 Rc8 12.Nxe6? fxe6 13.Bc4 Bxc3! 14.Qxc3 Qxc3 15.bxc3 Kf7**. About: the "ugly" pawn on e6 takes d5 and f5 away from White, while White's c2 and c3 pawns become targets and the knight gets c4 and a5.

## 7. Where people disagree

- **Is 4.Qxd4 anything to worry about?** No: IM Andrew Greet ("should not worry Black unduly") [S14], a Daily Chess poster [S23], the Ris course page [S24]. Yes, a bit: FightingDragon on the same ChessPub thread [S14], pfren and Wells because of 5.Nc3 [S8, S9]. The engine gives White a small, normal edge after 5.Nc3 and nothing after the rest [R].
- **7...Nb6, ...Ndb4 or ...Nc7?** See 4.1. Current teaching leans to ...Nb6; older games are spread evenly; in real games strong players do best with ...Ndb4 and club players with ...Nb6 [G]. I'd teach ...Nb6 as the main plan and present ...Ndb4 honestly: riskier on paper, hard to meet if you know it.
- **8...Bg7 or 8...d5?** Chessable's article gives ...d5 [S16]; ChessPub's Swiss_Dragon and the results favour ...Bg7 first [S12, DB]. After 8...d5 9.exd6 Bf5 10.Qh4 Qxd6 it's level [T], and online 8...d5 did better [G], so this is taste.
- **5.Bb5: ...a6 or ...Nc6?** Sievers, Silman's games and the engine: ...a6. More master games went ...Nc6, and it scores about as well [DB].
- **5.Nc3 main line: ...Bd7 or ...Bg7?** On paper both are fine: ...Bd7 is cleaner, ...Bg7 more active and a pawn down. Between people it isn't close at club level (4.8) [G], so ...Bg7 is the recommendation and ...Bd7 gets full marks with an honest warning.
- **Queen to c8 or c7** after ...Bd7 9.Nxd7 Qxd7 and Rd1? c8 [S16]; one study is happy with c7 and ...Qe5 [S21]; Bu went to g4 and f5 against Wei Yi. The engine sees no difference between c8, c7, f5 and g4, but between people c8 and g4 do better than c7, the move most of them choose [T]. So teach the reason (Nb5 and Bf4 hit c7), not a rule.
- **7.Qb3: ...Nc7 or ...Nb6?** Equal for the engine, clearly ...Nc7 between people (4.4).
- **Plans against the c4-e5 clamp.** My first check, with White castled long, had ...Ne6, ...a6 with ...b5, ...b6 and ...h5 level. Against 10.Be2, where White is a move slower, it's different: ...Ne6 and then ...d6 at once. The games lean the same way. So "break e5" is the main plan, and the slow plans belong to the position with White's king on c1.
- **Sindarov's ...f6 against ...d5, and gxf3 against Qxf3.** See 4.3.
- **Is 5.e5 bad for White?** AmateurDragoneer called it "abysmal"; alumbrado disagreed [S11]. It's equal, and it's what your opponents play two times out of three.

## 8. What learners get wrong, and the confusions worth clearing up

1. **"My knight is attacked, so I must move it."** At move 5 no; at move 6, after Qa4, yes. The difference is whether you have something bigger to attack.
2. **Playing ...Nd5 by habit.** It's right against Qa4 and Qf4, second-best against Qc3, a mistake against Qe3 and Qh4, and loses the knight against Qd1 and Qc4. [R] shows this is *the* recurring error, at every rating.
3. **...Bg7 on autopilot.** Fine in most Sicilians, a mistake after 5.Nc3 (Qa4) and 5.Bb5, because e5 then gains time. Ask first: *if e5 comes, where does my knight go?*
4. **"Isn't ...d5 just losing a pawn?"** Often it is, for a few moves. What you buy is the c8 bishop's diagonal and three moves with a threat.
5. **Protecting a piece with ...e6.** It holds the knight on d5 for one move (c4 kicks it anyway) and buries the bishop on c8 for ten.
6. **Recapturing on f6 automatically** (5.Bb5 a6 6.e5 axb5 7.exf6). The pawn on f6 isn't going anywhere; the queen on d4 is.
7. **Doubled b-pawns look ugly.** On b5 the front one covers c4; on b4 it stops Nc3; and the a-file is open for the rook. They're weak only when the pieces have gone and you're passive.
8. **"I can't get my pieces to good squares, I can't get ...d5 in"** (keaaww, [S9]). This is a plan problem: if ...d5 isn't there, use ...d6 or ...f6; if none of the three works yet, castle and improve the b6 knight.
9. **"Is 3...cxd4 forced? Can I avoid this?"** [S12] 3...Bg7 is possible but it's another opening (dxc5 or c4). The repertoire takes. Two opening sites call 4.Qxd4 the price of the 2...g6 move order [S19, S20]; what you buy with it is never facing the Rossolimo (3.Bb5 against ...Nc6) [S8, S17].
10. **Winning the pawn after 6.Qh4 and then drifting.** Finding ...Nxe5 is half the job; then White castles long and plays g4-g5, and you need to know where the queen goes and what to trade **(mine)**.
11. **Counting pawns in the 5.Nc3 ...Bg7 lines.** Learners think they're "just a pawn down".
12. **"Solid" means easy.** 8...Bd7 in the 5.Nc3 line trades a knight for a bishop, keeps the pawns healthy, and club players lose with it (4.8). A solid position still needs a plan **(mine, from [G])**.
13. **The open b-file.** Everybody puts a rook on b8 against b2. White guards it with one move and your rook has left the c-file (section 5) [G].
14. **Grabbing what's offered.** 8...Nxd4?? (mate on f7) and White's 10.Nxe5? (pinned on e7) are the same lesson from both sides: when something is free, look at what the capturing piece leaves behind [T].

## 9. Model games

For lessons (all from the Lichess masters database unless marked):

| Theme | Game | Why |
|---|---|---|
| Opposite castling, exchange sacrifice | **Gukesh-Sindarov, World Ch. 2026 (6), 0-1** [study](https://lichess.org/study/czruExb6/bQgKPCp3) | section 4.3 |
| ...O-O and ...Re8, then the centre | **Pranav-Sindarov, World Rapid 2022, 0-1 (33)** [link](https://lichess.org/LfwzMn0D) | ...d5, ...Bg4, ...f6, ...fxe5, ...Na4 |
| 9...d5 pawn offer | **Pavlidis-Zvjaginsev, World Blitz 2015, 0-1 (20)** [link](https://lichess.org/hE52dUP9) | ...Re8, ...d5-d4 against a king on c1 |
| 9...d5, 13.Rxd6 | **Haug-Skrondal, Norway 2019, 0-1** [link](https://lichess.org/3RiBzO35); Pranav-Pranesh 2022, 0-1 [link](https://lichess.org/BuYKmOsL); Matinian-Zvjaginsev 2013, draw [link](https://lichess.org/hkGL5xWR); Saric-Hou Yifan 2015, draw [link](https://lichess.org/qhXVTZSE) | what the pawn buys |
| 11.dxe7 | Ortiz Suarez-Guseinov 2018, draw [link](https://lichess.org/VVRn5UgZ); Vykouk-Straka 2018, 1-0 [link](https://lichess.org/pKGuwzmL) | the forcing line, and how it can go wrong |
| 7...Nc7 and 7...Ndb4 | Najer-Guseinov 2008, 0-1 [link](https://lichess.org/SY4jAy6L); Amin-Al Modiahki, World Blitz 2014, 0-1 [link](https://lichess.org/ir4WB83n) | ...b5-b4 and ...Bb7 on the long diagonal; ...d5 with ...Na6-c7 |
| 8...d5 at once | Kovalev-Tukmakov 2018, 0-1 [link](https://lichess.org/W9AG6jQ2); Suyarov-Sindarov 2024, 0-1 [link](https://lichess.org/EnVWZLPi); Cheng-Perelshteyn 2006, 0-1 [link](https://lichess.org/VRESZqav) | ...Qb8 against Nb5, then the centre pawns run (...e5-e4-e3) |
| 7.c4 | **Hernandez Estevez-Calzetta Ruiz 2022, 0-1** [link](https://lichess.org/8iL6iiJG); **Perosevic-Bryakin 2024, 0-1** [link](https://lichess.org/EFECor3f); Galkin-Savchenko 2004, 0-1 [link](https://lichess.org/Ug0W7FwN); Fiore-Dragojlovic 2011, 1-0 [link](https://lichess.org/rhaGJ2SE) | plans against the c4-e5 clamp |
| 6.Qc3 | Aranovitch-Vogt 2002, draw [link](https://lichess.org/Rwmn2FNN); Rizouk-Frois 2003, draw [link](https://lichess.org/UXl4EOuI) | the extra centre pawn at work |
| 6.Qh4 | **Kovacevic-Dragojlovic 2004, 0-1 (22)** [link](https://lichess.org/Oo5BLR5L); Strache-Siebrecht 2009, 0-1 (14) [link](https://lichess.org/9UmQyquy) | a pawn up against an attack |
| 6.Qe3 / 6.Qc4 | **Uuriintuya-Paehtz, Women's World Rapid 2024, 0-1** [link](https://lichess.org/CdEKCld6); **Nakamura-Wirig 2005, 0-1** [link](https://lichess.org/er8tmQxm) | chasing the queen into a lead in development |
| 5.Nc3, ...Bd7 | **Adhiban-Guseinov, World Rapid 2015, 0-1** [link](https://lichess.org/GqSzEg9s); **Wei Yi-Bu 2015, 0-1** [link](https://lichess.org/gTeU0nYY) | ...a6, ...b5, ...Ne5-c4; ...e6-e5 and ...Nd4 |
| 5.Nc3, ...Bd7, more | Hamdouchi-Gashimov 2005, 0-1 [link](https://lichess.org/ZZ21S8bG); Vocaturo-Leon Hoyos 2011, 0-1 [link](https://lichess.org/kiaVmWqf) | ...Ne5-c4 and the queenside attack without queens |
| 5.Nc3, 7.e5 Ng4 | Gavrilescu-Praggnanandhaa, Superbet Rapid 2025, 0-1 (25) [link](https://lichess.org/cabLReWl) | ...Qxd6, ...Ne5, ...Bd4 and pieces towards the king |
| 5.Nc3, ...Bg7 | **Perunovic-Guseinov 2018, 0-1** [link](https://lichess.org/FfE8atkP); Salinas Herrera-Guseinov 2019, 0-1 [link](https://lichess.org/KTaiOKsC); Liang-Jones 2020 [link](https://lichess.org/taSJJYJC) | a pawn for play |
| 5.Bb5 a6 6.e5 | **Hunt-Turner 2005, 0-1** [link](https://lichess.org/1Ly5hbsr); Norri-Seeman 2008, 0-1 [link](https://lichess.org/RJzEKrIF); Chandler-Turner 2002, 0-1 [link](https://lichess.org/OajfO7mL); Gombac-Gjuran 2010 [S7] | bishops, a-file, ...b4 |
| 5.Bb5 a6 6.Ba4 | **Guid-Amato 2019, 0-1** [link](https://lichess.org/rlYi0H0R); Ljepic-Bryakin 2022, 0-1 [link](https://lichess.org/QiLdGdLz); Asmundsson-Brendel 2003, 0-1 [link](https://lichess.org/CobWyk9K) | the slow plan: ...Bb7, ...d6, ...Na5, ...Rc8 |
| 5.Bb5 a6 6.Qa4? | Carlsson-Guseinov, World Rapid 2019, 0-1 [link](https://lichess.org/rrT9QdXW) | ...Nxe4! wins a pawn |
| 5.Bb5 Nc6, the ending | Abdusattorov-Sindarov 2021, 0-1 [link](https://lichess.org/sbqVwVA5); Hansen-Sloth 2016, 0-1 [link](https://lichess.org/tLzKZ5Zj) | the "worse" ending is still a game: ...Ke8, ...Nh5, ...f5 |
| 2.Nc3, 5.e5 | Caruana-Hou Yifan, chess.com 2017, 0-1 [link](https://lichess.org/jgLWuHmb) | ...Nh5 and ...d6 |
| White's side, to respect | Shabalov-Perelshteyn 2009, 1-0 [link](https://lichess.org/xyDNUD6n); Wells-Paschall 1998, 1-0 [S8]; Carlsen-Duda 2022, 1-0 [link](https://lichess.org/bKWm0dHu); Rasulov-Hafiz 2017, 1-0 [link](https://lichess.org/WseYExeN) | how it goes wrong |

Gukesh-Sindarov belongs to this chapter (lesson 8); `model-games` leaves it alone (coach/DECISIONS.md). `alapin` owns a Vykouk-Straka game from 2020; the one above is another, from 2018, so there's no clash.

**Recent online games** (both players 2300+, 2025, all won by Black; from `coach/ask model` and `ask games`). Use them for plans, not for names; the moves are in the database, so `ask model --full` prints them again.

| Lesson | Game | What it shows |
|---|---|---|
| 1, practice | R-A-J-A-A - Consent_to_treatment [link](https://lichess.org/99dhbXsq); Starbox2010 - nickVet [link](https://lichess.org/AOuy5kyf) | hitting the queen with ...Nc6 in other openings; the second is also a fine attack on a king on c1 |
| 3 | fyall7777 - justeunejoueuse [link](https://lichess.org/c4Bny5xt) | 12.g4 e5!: the answer to a flank attack is in the centre |
| 3 | thefinal_move - Nadigraj [link](https://lichess.org/4mTfMqsY); thefinal_move - TigerSiberian [link](https://lichess.org/MoYiy851) | the pawn goes back for the c-file; and 12...Be6 13.Bxa7 Qh5, queens off, rook to a2 |
| 4 | troublehate - jarrok [link](https://lichess.org/ltSuAa7u) | 9.Qc3 e5 10.Nxe5 Qe7: the pin wins the knight |
| 4, 5 | **chesslaos - Sjandy** [link](https://lichess.org/K4waIpC9) | the whole quiet plan, from 6.Qc3 to a won ending |
| 5, 10 | Qcfxi_dizsdicx - Training_2023 (rapid) [link](https://lichess.org/HA00HCo1) | ...Rd8 at once, ...Qc7-e5, then ...e5; White grabs b7 and gets pinned |
| 6 | lebed777 - Sadzin [link](https://lichess.org/6QzdCoUD); Augustinyan - oneinarow [link](https://lichess.org/qh74iDHO) | 7...Ndb4 8.a3 d5! |
| 7 | Quo_Vadis3 - MMM_Zhukovskiy [link](https://lichess.org/G6Qo3mmX); Khv_Chess - friomarmol [link](https://lichess.org/sRAZJfqU); Tuguldur0429 - Kjetil_Lie80 [link](https://lichess.org/bbXzh4ua); sincerity_rules - FlashNeo [link](https://lichess.org/SOQFLsvl) | ...Qc8, ...Re8 and a knight to b4 or c4 |
| 9 | Squatter_King - Atomicmoves7 [link](https://lichess.org/klR6wcp0); Phoenix67 - Journeytothrpeak96 [link](https://lichess.org/FkRDqjfU); josefghng - friomarmol [link](https://lichess.org/RKaLi7GS); BetterCollSoul - yoseph2013 [link](https://lichess.org/vp9Psylj) | ...f6 against h4-h5 (...d6 is stronger still); ...d6 as an offer; the slow squeeze on c4; ...a6, ...b5 and ...Bb7 against long castling |
| 10 | dadragonwarrior - thundertwister [link](https://lichess.org/2q1V2cXQ); Shami_Kavi - FlashNeo [link](https://lichess.org/OWzinbqI); Vnebo - gelyaromanova [link](https://lichess.org/3TPfTHfw) | ...Ng4 and ...Qb8; ...Bc6 and ...e5; ...Rb8 and ...Qb6 |
| 10 | okriak - TigerSiberian [link](https://lichess.org/NF1CJL8o); Samid2002 - sergolvz [link](https://lichess.org/1ifFSOnH) | the ...Bd7 line: ...Qg4, or ...b5 and ...Nc4 |
| 11 | evilhamburger - Journeytothrpeak96 [link](https://lichess.org/kRCYns6K); Romaa2011 - yoseph2013 [link](https://lichess.org/Z25fN3dI); petergo - King_of_zenda [link](https://lichess.org/54dqiWsd) | the slow plan with ...Bb7 and ...Nd7-c5; 8.Ne5 Nxe5!; the queenless ending with ...d5 and ...b4 |

## 10. Lesson outline (17 lessons)

All start from 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Qxd4 (called **A**) unless it says so. A lesson follows **one line of play**: each question starts from where the last one ended (coach/SCHEMA.md, and that's how the pilot lesson works). White's queen has seven
squares, so each queen move that needs its own answer gets its own short lesson, and the others come back as practice. I kept the old numbers and added letters, so "lesson 8" is still Gukesh-Sindarov. Costs in points decide the tags (main, good, playable, mistake) and never appear in a lesson.
**Quiet lessons** (no tactic, several sound plans): 3, 5, 9b, 12, and the second half of 7, 10 and 11b. For those I've written down the answers to the pilot lesson's three questions (*what can I attack, which of my pieces does the least, what does White want?*), because the best move usually answers two or three of them **(mine, checked against the engine's choice)**.
A step may now start from its own position (coach/SCHEMA.md), so the sister positions marked **own start** can be asked inside the lesson. Sound moves that are neither a plan nor a mistake go into `also_fine`. "The trainer's move" is used only where the player has really learnt it (section 2). Later positions are in 10a, practice positions in 10b (numbered by lesson: 2c-X belongs to lesson 2c, and X means the usual rule is wrong there).

**1. Hit the queen first** (tactic, level 1). Line: A, 4...Nf6 5.e5 Nc6 6.Qa4 Nd5.
- Ask 1, after 4.Qxd4: ...Nf6 only. Mistakes: ...Nc6 (hits the queen and loses the rook), ...f6 (holds, but takes the knight's square).
- Ask 2, after 5.e5: ...Nc6 only. Mistakes: ...Nh5, ...Ng8.
- Ask 3, after 6.Qa4: ...Nd5. Mistakes: ...Nh5, ...Ng4?? (she sees g4 along the rank). There's nothing left to hit, so now the knight does move, to the square where it hits her again.
- What would change your mind: a queen that can leave with a check or a capture. Then your counter-threat is worth nothing (practice 1-X).
- Rule: *Before you save a piece, look for something bigger to attack. Then move it to a square where it gains time.*

**1b. The other door** (tactic, level 1). Line: 1.e4 c5 2.Nc3 g6 3.d4 cxd4 4.Qxd4 Nf6 5.e5 Nc6 6.Qf4 Nh5 7.Qe4 Bg7.
- Ask 1, after 6.Qf4: ...Nh5! only. Mistakes: ...Nd5?? (the c3 knight takes it), ...Ng4?? (the queen does), ...Ng8 (safe and slow).
- Ask 2, after 7.Qe4: ...Bg7 or ...d6 (both main: everything goes for e5), ...f5 (playable). Mistakes: ...Qa5, ...Ng7.
- Rule: *A knight on the rim is fine if it got there with gain of time and the centre is about to be yours.*

**2a. The pawn the queen let go** (tactic, level 1). Line: A, 4...Nf6 5.e5 Nc6 6.Qh4 Nxe5 7.Nxe5 Qa5+ 8.Nc3 Qxe5+ 9.Be3 Bg7.
- Ask 1, after 6.Qh4: ...Nxe5! Mistakes: ...Nd5 (half of all players, at every rating: the habit from lesson 1), ...Nh5, ...Qa5+.
- Ask 2, after 9.Be3: a pawn up, your queen in the middle, and White is about to castle long. ...Bg7 (main), ...Qa5 (good). Mistakes: ...Nd5 (10.Qd4!), ...d5, ...d6 (10.Bb5+).
- The board to close with is the grid in section 3, with arrows from the queen.
- Rule: *Each time the queen moves, ask what she stopped guarding. Take on e5 only when she sees none of e5, a5 and c3.*

**2b. Keep the queen running** (tactic, level 1). Line: 6.Qe3 Ng4 7.Qf4 Bh6 8.Qxg4 Bxc1.
- Ask 1, after 6.Qe3: ...Ng4! Mistake: ...Nd5 (half of them again).
- Ask 2, after 7.Qf4 (the most popular reply): ...Bh6! It hits her, and the c1 bishop is behind her. Mistakes, though you stay better: ...Ngxe5 (what a third to two thirds play: it wins a pawn and lets most of the prize go), ...d6. ...Qa5+ throws it all away.
- Read step with a line: 7.Qe4 d5! hits her again, and 8.exd6 isn't answered by ...exd6, because the e7 pawn is pinned to your king: ...Bf5! (hit her a third time, then take) or ...Qxd6 (good, simpler, what most play).
- Rule: *If your developing moves hit the queen, keep making them. Look along the line she stands on: is something behind her?*

**2c. No good knight move? Push** (tactic, level 1). Line: 6.Qc4 d5 7.exd6 Qxd6 8.Nc3 Be6.
- Ask 1, after 6.Qc4: ...d5! ...Nh5 is playable. Mistakes: ...Nxe5?? (7.Nxe5 Qa5+ 8.Qc3: one in ten at every rating), ...Qa5+? (7.Bd2, and queen and knight both hang), ...Ng8.
- Read step with lines, after 7.exd6: ...Qxd6 (what four out of five play), ...Be6 (hit her first, take later) and ...exd6 are equally good. Teach ...Qxd6 and name the others.
- Ask 3, after 8.Nc3: ...Be6 (main: develop and hit her again), ...Bg7.
- What would change your mind: the queens facing each other on the d-file with White's bishop on c4 (practice 2c-X: Bxf7+ and your queen falls).
- Rule: *When every square in front of the knight is covered, let a pawn hit the queen.*

**3. A pawn up, with a storm coming** (quiet, level 2). Line: 2a goes on, 10.O-O-O O-O 11.Bc4 d6 12.Rhe1 Be6.
- Ask 1, after 10.O-O-O: ...O-O (main), ...b6 or ...Qc7 (good). Mistakes: ...d6 (11.Bb5+ and the king goes to f8), ...Qa5, ...h6.
- Ask 2, after 11.Bc4: ...d6 (main), ...Qc7 (good: off the e-file before a rook gets there, eye on c4). ...e6, ...a6 and ...d5 give something back.
- Ask 3, after 12.Rhe1: all White's pieces are out and nothing seems to hang. ...Be6! (main), ...Qf5 (good), ...Qa5 (playable, what most people do). Mistakes: ...Re8, ...Ng4, ...Qh5 (queens off, but e7 falls). See 10a. *Three questions:* attack the c4 bishop; the c8 bishop does the least; White wants Bd4 and then Rxe7. ...Be6 answers all three.
- Compare (own start): 11.Bd4 Qa5 12.Bc4 d6 13.Rhe1. With the bishop on d4, ...e5! hits it, and then d6 needs care (practice 3-X).
- Rule: *A pawn up under attack: castle, count what the rook on the open file can take, close that file or trade the piece that hurts you most.*

**4. Jump forward** (tactic, level 1). Line: 6.Qc3 Ne4 7.Qc4 d5 8.exd6 Nxd6 9.Qc3 e5 10.Nxe5 Qe7.
- Ask 1, after 6.Qc3: ...Ne4! (main), ...Ng4 (main on paper, sharp: 7.e6 f6), ...Nd5 (good: 7.Qb3 and White has corrected the slip), ...e6 (good by the numbers, but passive for the whole game). Nobody blunders here, so there's no popular mistake to show; the only slip that costs more than 5 is ...Nh5 (one in a hundred). The teaching is in the comparison.
- Ask 2, after 7.Qc4: ...d5 (main), ...Qa5+ (playable, a quarter of 1800s). Mistakes: ...f5, ...Nxf2??
- Ask 3, after 9.Qc3: ...e5! Mistakes: ...f6 (the favourite), ...Qa5, ...Rg8.
- Ask 4, after 10.Nxe5: is the pawn free? ...Qe7! or ...Bg7! Mistake: ...Nxe5? 11.Qxe5+.
- Rule: *An attacked knight can go forwards, if a pawn can back it up. And block a long-range threat with a pawn that gains space, after checking what happens if they take it.*

**5. One extra centre pawn** (quiet, level 2). Line: 6.Qc3 Ne4 7.Qe3 d5 8.exd6 Nxd6 9.Nc3 Bg7 10.Bd3 O-O 11.O-O Bf5 12.Rd1 Bxd3 13.Rxd3 Nb4 14.Rd2 Qc7.
- Ask 1, after 7.Qe3: ...d5 (main), ...Qa5+ and ...f5 (good).
- Ask 2, after 11.O-O: ...Bf5 (trade the attacker), ...Nb4 (take it), ...Re8 or ...Be6 (finish developing), ...Nf5 (towards d4). All sound, so the teaching is in *choose_when*.
- Ask 3, after 14.Rd2: ...Qc7! (main). Mistakes: ...Nc4?? and ...Nf5?? (15.Rxd8: the knight was holding the file shut), ...Re8, ...Rc8. See 10a. *Three questions:* the d6 knight wants c4; the queen does the least, because she needs that knight as a shield; White wants more pieces on the d-file. ...Qc7 answers all three, and after the natural 15.a3? the jump ...Nc4 works.
- What to aim for: ...e5 with a knight on d4, as in chesslaos-Sjandy (section 5).
- Rule: *With the only centre pawn, trade the piece that holds it back, take your queen off the rook's file, then push.*

**6. Three homes for one knight** (plan, level 1). Line: 6.Qa4 Nd5 7.Qe4 Nb6 8.Nc3 Bg7.
- Ask 1, after 7.Qe4: ...Nb6 (main), ...Ndb4 (good, sharp), ...Nc7 (good, solid). Mistake: ...e6 (a third of 1800s).
- Ask 2, after 8.Nc3: ...Bg7 (main), ...d6 and ...d5 (good). Mistakes: ...a6 and every other slow move, because Bf4 and long castling come fast.
- Read step with a line: 7...Ndb4 8.a3 **d5!** (the only move: ...Na6 and ...Qa5 give a lot back). It's lesson 1 again: hit the queen before you save the knight.
- Rule: *Retreat to the square that helps your next pawn break.*

**7. A pawn for three moves** (plan, level 2). Line: 7...Nb6 8.Nc3 Bg7 9.Bf4 d5 10.exd6 Bf5 11.Qe3 O-O 12.O-O-O exd6 13.Rxd6 Qc8 14.Bh6 Re8 15.Qd2 Bh8 16.Bd3.
- Ask 1, after 9.Bf4: ...d5 (main), ...d6 (just as good), ...O-O (good; what nearly everybody plays, and it lets White castle first). Mistakes: ...a6, ...e6, ...f6.
- Ask 2, after 10.exd6: ...Bf5 (main), ...Bxc3+ (good). Mistakes: ...O-O, ...Be6, ...Bg4. ...Qxd6?? drops the queen, and ...exd6 isn't legal: the queen on e4 pins the pawn.
- Ask 3, after 13.Rxd6: what have you got for the pawn? ...Qc8. Mistakes: ...Qe7, ...Qe8 (queens off, and it's just a pawn).
- Ask 4, after 16.Bd3: ...Nb4! (main: it hits a2 and the d3 bishop, opens the c-file for your queen, and ...Nc4 comes next), or ...Bxd3 first and then ...Nb4 (main). You're clearly better here. Mistakes: ...Be6 (a fifth of them step back from the trade), ...Ne5, ...Bg4, ...Na5. The knight to b4 is also the one plan in this structure that did well in practice (section 5).
- Read steps: 11.dxe7 (nearly half take it: ...Qd7 or ...Bxc3+, not ...Nxe7? 12.Bb5+), and the memorised 13.Bxd6 Re8 14.Qf4 Bxc3!, with why it's an exception.
- Rule: *Give a pawn when each of your next three moves hits something and their king is still in the way. Afterwards keep the queens on.*

**8. Kings on opposite sides** (game, level 2). Line: Gukesh-Sindarov from 10.O-O-O to the end.
- Ask 1, after 10.O-O-O: ...f6 (Sindarov), ...d5 (thematic), ...d6. All good.
- Read step with a line: the check you'd worry about, 11.Bc4+ e6! It works because White's own bishop on d2 blocks the d-file.
- Ask 2, after 13.Be3: ...Rxf3! (main), ...Rf8 and ...Rf5 (good). Mistake: ...d4? 14.Nxd4. Which white piece holds everything together?
- Ask 3, after 17.a3: ...Qd7 (Sindarov: makes room for the rook on c8 or d8 and looks at g4), ...Rc8 (behind the c6 knight, towards c2), ...Na4 (straight at b2). Mistake: ...e5, half the people's choice, which buries the g7 bishop.
- Read step, 17...Qd7 18.Nc5 Qc8 19.Ne4 **Na5**: the knights head for c4. ...Qe6 and ...Qd7 (a repetition) are just as good, ...Qf5 (queens off, what nearly half would play) is good too, and ...e5 would again shut in the g7 bishop.
- Ask 4, after 23.Qg4?: the finish. ...Na4! (only move; one in five finds it): a quiet move that adds an attacker to b2. ...Nxb2 at once, the favourite, throws most of it away. It's the lesson's rule once more: first another attacker, then the blow.
- What would change your mind: put White's bishop on f4 instead of d2 (practice 8-X). The d-file is open, ...e6 no longer answers Bc4+, and the same ...f6 is the wrong break.
- Rule: *Ask what each defender does. Remove the one that does two jobs, even with a rook.*

**9a. Break the wedge at once** (plan, level 1). Line: 6.Qa4 Nd5 7.c4 Nb6 8.Qc2 Bg7 9.Bf4 O-O 10.Nc3 d6 11.exd6 e5 12.Bg5 Qxd6.
- Ask 1, after 7.c4: ...Nb6 (main: the move most people play) and ...Nc7 (main as well, lesson 9b). ...Ndb4 is playable at best.
- Ask 2, after 9.Bf4: ...O-O, ...d6 and ...d5 all lead to the same place. Mistake: ...Nb4.
- Ask 3, after 11.exd6: ...e5! (main: don't take back, shut the pawn in and hit the bishop; one in twenty finds it), ...exd6 (good, what most play; then ...d5 or ...Be6), ...Bf5 (playable: hit the queen first; it does well in practice). Mistakes: ...Nb4, and ...Qxd6?? (12.Bxd6) while the bishop still looks down that diagonal.
- White's choice at move 12 (read step, then a question with its own start after 12.Be3). After 12.Bg5 (best) and 12.Bg3 you take the pawn back, ...Qxd6, with a good game. **12.Be3 looks the same and isn't**: 12...Qxd6? 13.c5! forks queen and knight, because the bishop now guards c5. There it's 12...Nd4! first. Seven in ten at 1800 and four in ten at 2200 take the pawn. Practice 9a-X adds the last twist: there the pawn on d6 hits your knight on c7, so you do take it back at once.
- Rule: *A pawn that has run ahead of its pieces: hit it before they catch up. If it takes, ask whether you can shut it in instead of taking back.*

**9b. Take the hole, then break** (quiet, level 2). Line: 7.c4 Nc7 8.Nc3 Bg7 9.Bf4 O-O 10.Be2 Ne6 11.Bg3 d6 12.exd6 exd6 13.O-O Nc5 14.Qc2 Bf5 15.Qd2 Re8.
- Ask 1, after 10.Be2: ...Ne6 (main: hits f4, eyes d4; most people find it), ...d6 (main as well, and simpler: break at once), ...a6 with ...b5 (good: hit c4). ...b6 is playable. ...f6 comes a move early: it costs little only when the knight is already on e6.
- Ask 2, after 11.Bg3: ...d6! (main, and one in twenty-five finds it), ...f6 (good). Playable: ...Qa5. Mistakes: ...Nc5 (the favourite: 12.Qa3 and the knight has nothing to do), ...b6. This is the question that matters: in games ...Ne6 *without* the break did badly (section 5), so sell the two moves as a pair. *Three questions:* attack e5, which only pieces guard; the c8 bishop does the least, shut in by the d7 pawn; White wants to castle and put a rook on d1. ...d6 answers all three.
- Ask 3, after 13.O-O: ...f5 (main: 14.h3 f4 and the bishop is shut in on h2), ...Re8, ...Ncd4 or ...Ned4 with ...Bd7-c6, ...Bd7 (good). ...Nc5 is playable. Mistake: ...Ne5. *Three questions:* attack the g3 bishop, which has nowhere to go; the f8 rook does the least; White wants Rad1 and d6. That's why the f-pawn comes first.
- Ask 4, after 15.Qd2 (the line people really get): ...Re8, ...Qa5, ...Qb6, ...Bxc3, ...Ne4, all equal. Mistake: ...Ne5, the most popular move of all. It blocks the e-file you need and lets go of d4: 16.Rad1 Re8 17.Nd4 hits your bishop.
- Read step: White castles long instead. 10.O-O-O Ne6 11.Bg3 **a5!** and the queen on a4 is short of squares (...Nc5, ...Nb4). ...b6 is good, ...a6 and ...Nc5 are playable, and queen moves run into 12.Nd5.
- Rule: *Pawns that have run past a square leave it to you. Put a piece next to the hole (d4), then break up e5 so that your bishop joins in.*

**10. d5 is gone** (plan, level 1). Line: A, 4...Nf6 5.Nc3 Nc6 6.Qa4 d6 7.e5 dxe5 8.Nxe5 Bg7 9.Nxc6 bxc6 10.Qxc6+ Bd7 11.Qf3 O-O 12.Bd3 Ng4 13.O-O.
- Ask 1, after 6.Qa4: ...d6! Mistakes: ...Bg7 (three quarters of 1800s), ...a6.
- Ask 2, after 8.Nxe5: ...Bg7 (main, the trainer's move: a pawn for open files, and you make the threats) and ...Bd7 (main on paper: solid). Be honest about ...Bd7: strong players hold it, club players lose with it again and again (4.8), because White gets two bishops and easy moves. ...Qd4 (good: queens off, little to play for). Mistakes: ...Qc7, ...Qd6, ...Qb6.
- Ask 3, after 12.Bd3: a pawn down, what's the plan? ...Ng4 (main: on to e5, where it hits the queen and the d3 bishop), ...Rb8 (b2) and ...Rc8 (c3, c2) (main as well), ...Be6, ...Qb6, ...Qc7 (good). They all hold the balance [T], and they all aim at b2, c2 and the d3 bishop. Mistake: ...e5; the popular ...Bg4 is just slow. In practice ...Ng4 and ...Be6 did best and a rook on b8 worst (section 5): b2 is easy to guard, c2 and c3 aren't.
- Ask 4, after 12...Ng4 13.O-O: ...Ne5 (main: hits the queen and the d3 bishop; then ...Qa5 and ...Rfd8), ...Be6, ...Rc8 and ...Rb8 (main as well), ...Qb8 (good: h2 and b2 at once). Playable at best: ...Qc7 (a quarter to a third play it: one threat, and 14.Bf4 answers it with a useful move), ...Bxc3 (your best piece for one more weak pawn). Mistake: ...Be5.
- Read step: the ...Bd7 line comes to the same idea. 9.Nxd7 Nxd7 10.Bb5 **Bg7!** lets White have c6 again, 11.Bxc6 bxc6 12.Qxc6 Rc8 (or ...O-O), and the open files pay for it. Whoever prefers ...Bd7 should know this. (11.Qa6 in the ...Bg7 line needs nothing special: castle.)
- Rule: *Before ...Bg7, ask where your knight goes when e5 comes. If the answer is "nowhere", play ...d6 first.*

**11a. Make the bishop decide** (tactic, then an ending; level 1). Line: 5.Bb5 a6 6.e5 axb5 7.exf6 Nc6 8.fxe7 Qxe7+ 9.Qe3 Qxe3+ 10.Bxe3.
- Ask 1, after 5.Bb5: ...a6! (main), ...Nc6 (playable, passive). Mistakes: ...Bg7, ...Qa5+.
- Ask 2, after 7.exf6: ...Nc6! (main), ...e6 (good). Mistake: ...exf6 (half of them).
- Ask 3, after 9.Qe3: ...Qxe3+ (main), ...Bg7 (good, let White trade), ...b4 (take c3 away first). Weaker: ...Nb4.
- Ask 4, after 10.Bxe3: no queens, two bishops, doubled b-pawns. ...b4 (main: keeps the knight from c3) or ...Bg7 (level, and what nearly everybody plays). The memorised game shows the rest: ...O-O, ...Ra6, ...d5 (section 6, no. 3).
- Rule: *Same as move 5: hit the queen before you take back. Doubled pawns with two bishops and an open file aren't a weakness.*

**11b. Is it free?** (tactic, then a plan; level 1). Line: 5.Bb5 a6 6.Ba4 b5 7.Bb3 Nc6 8.Ne5 Nxe5 9.Qxe5 Bg7 10.O-O.
- Ask 1, after 7.Bb3: ...Nc6 (main). Mistakes: ...Bg7?? (e5 comes and the knight falls), ...Bb7.
- Ask 2, after 8.Ne5: ...Nxe5! Mistake: ...Nxd4?? 9.Bxf7 mate (two thirds of 1800s). The player *must* see this once.
- Ask 3, after 9.Qxe5 Bg7 10.O-O: quiet, and a nice choice. ...O-O (after it, any move of the f6 knight attacks the queen), ...d6 (hit her at once), ...Bb7 (e4), ...a5 (the pawn comes to a4 and the b3 bishop has to run) are equally good, so the teaching is in *choose_when*. *Three questions:* attack the queen (...d6); the c8 bishop does the least (...Bb7); White wants Qf4 and e5 (be castled by then: ...Nh5 answers the push and hits the queen). One move for each question: that's why they're all right. White's 10.Nc3 and 10.Qf4 are just as good as castling; 10.Bg5 and 10.Bd5 help you.
- The quiet main line, 8.Qe3 Bg7 9.O-O O-O 10.Nc3, in a read step: ...d6, ...Bb7 and ...Nd7-e5; or ...b4 and ...Na5; or ...e6 with ...Ra7-d7.
- Rule: *When something is free, look at what the capturing piece leaves behind.*

**12. A pawn down and pressing** (ending, quiet, level 2): the player knows this line by heart and can't know why it works. Line: 5.Nc3 Nc6 6.Qa4 d6 7.e5 dxe5 8.Nxe5 Bg7 9.Bb5 O-O 10.Nxc6 bxc6 11.Bxc6 Bd7 12.O-O Rc8 13.Bxd7 Qxd7 14.Qxd7 Nxd7 15.Bd2 Nb6 16.Rab1 Nc4 17.Bc1.
- Ask 1, after 15.Bd2: ...Nb6 (main: on to c4), ...e6 (main: a useful quiet move), ...Rb8, ...Rfd8 (good). Playable: ...Ne5 and ...Nc5, which look active and hit nothing. *Three questions:* b2 can be attacked from c4; the d7 knight does the least; White wants to guard b2 and set the a- and b-pawns going. ...Nb6 answers all three.
- Ask 2, after 17.Bc1: ...Bxc3 (main: the bishop for three weak pawns), ...Nxb2 (main: take the pawn back, 18.Nd5 Rxc2), ...Na3, ...Rb8, ...Rfd8 (good). Nothing here loses, so it's all *choose_when*. A third of 1800s put the rook on b8. It's sound, but that's the plan that did worst in such endings (section 5): b2 is easy to guard, c2 and c3 aren't.
- Rule: *An extra pawn only counts if it can move. Tie the rooks to the weak ones, and don't hurry.*

Left out on purpose: the Dragon by the back door (2.Nc3 and 5.Be3), because `dragon-attack` teaches those plans, and 6.Qd1 against 5.Nc3 (a free game, two sentences in lesson 10).

Order to write them in (often x costly, then what the player asked for): 1, 4, 2a, 10, 11a, 3, 5, 9b, 6, 11b, 7, 2b, 9a, 12, 1b, 2c, 8. Lessons 3, 5, 9b and 12 answer "what do I do when nothing is hanging?", so they matter more than their loss figures suggest. Lesson 10 moved up in my eyes: it's the branch where club players do worst (4.8).

## 10a. Later positions: where the games really go, moves 11-20

Chosen with `ask human` (most likely line between players of the same strength, 1800-2500) and checked with `ask pos`. People's figures are 1800/2000/2200/2500. These exact positions have been reached in fewer than a dozen strong games each, so I rely on the board and the engine here, not on results.

| Lesson | Position (Black to move) | Best, and what the others cost | What people play | What it teaches |
|---|---|---|---|---|
| **3**, main | 2a, 10.O-O-O O-O 11.Bc4 d6 12.Rhe1 `r1b2rk1/pp2ppbp/3p1np1/4q3/2B4Q/2N1B3/PPP2PPP/2KRR3 b` | **...Be6!** ...Qf5 3, ...Qa5 6, ...Re8 9, ...Qh5 14, ...Ng4 14 | ...Qa5 more than half; ...Qh5 a quarter; ...Be6 6/5/6/11 | White threatens 13.Bd4 and Rxe7. The bishop shuts the e-file and offers White's best attacker a trade. After 13.Bg5 Qf5 14.Bxe6 fxe6 the ugly pawns cover d5 and f5 |
| **3**, sister | the same with 11.Bd4 Qa5 12.Bc4 d6 13.Rhe1 `r1b2rk1/pp2ppbp/3p1np1/q7/2BB3Q/2N5/PPP2PPP/2KRR3 b` | **...e5** ...Qd8 4, ...Re8 7, ...Qc7 8, ...Bf5 34 | ...e5 52/55/60/66; ...Re8 a sixth | The threat is Rxe7. With the bishop on d4 the push gains time; with the bishop on e3 it wouldn't |
| **3**, practice 3-X | then 13...e5 14.Be3 `r1b2rk1/pp3pbp/3p1np1/q3p3/2B4Q/2N1B3/PPP2PPP/2KRR3 b` | **...Bg4!** ...b5 4, ...Bf5 8, ...d5 12, ...Be6 14, ...Qc7 16, ...Rd8 46 | ...Be6 19-32; ...Bg4 1-3 | ...e5 left d6 without a guard. Now the trade that was right above (...Be6) costs the pawn: 15.Bxe6 fxe6 16.Rxd6 |
| **3**, practice 3-S2 | 11.Bd4 Qa5 12.g4 `r1b2rk1/pp1pppbp/5np1/q7/3B2PQ/2N5/PPP2P1P/2KR1B1R b` | **...d6!** ...Rb8 8, ...Re8 9, ...e5 10, ...h6 10, ...d5 15 | ...d6 62/64/63/62; ...e5 a fifth | The quiet move is the counter-attack: it opens the c8 bishop's view of g4. 13.g5 is met by ...Nh5 |
| **5**, main | 11.O-O Bf5 12.Rd1 Bxd3 13.Rxd3 Nb4 14.Rd2 `r2q1rk1/pp2ppbp/3n2p1/8/1n6/2N1QN2/PPPR1PPP/R1B3K1 b` | **...Qc7!** ...Qe8 7, ...Rc8 8, ...Re8 10, ...Nc4 49, ...Nf5 50 | ...Nc4?? 20/26/41/62 (the stronger they are, the more they fall for it); ...Qc7 41/34/22/11 | The d6 knight stands between your queen and White's rook: 14...Nc4 15.Rxd8 Nxe3 16.Rxf8+ and White is a knight up. Queen off the file first; then after the natural 15.a3? the same jump wins the exchange |
| **5**, practice 5-X | chesslaos-Sjandy after 20.Qh3 `2r1r1k1/pp2ppbp/2b3p1/q4n2/8/1PN4Q/PBPRNPPP/3R2K1 b` | **...h5, ...b5** ...a6 4, ...b6 5, ...e5 8 (the game), ...Rcd8 11, ...Red8 12, ...e6 13, ...Bb5 20 | ...Rcd8 14-18 | "A rook to the open file" is wrong when White already has two there. Make the knight on f5 safe from g2-g4 instead |
| **9a**, sister | 11...e5 12.Be3 `r1bq1rk1/pp3pbp/1nnP2p1/4p3/2P5/2N1BN2/PPQ2PPP/R3KB1R b` | **...Nd4!** ...Bg4 15, ...e4 19, ...Be6 19, ...Bf5 20, ...Qxd6 32 | ...Qxd6 70/60/43/24; ...Bf5 13/18/25/29; ...Nd4 7/13/24/42 | After 12.Bg5 or 12.Bg3 you take the d6 pawn. Here 12...Qxd6? 13.c5 forks queen and knight. ...Nd4 hits the queen first, and the pawn runs nowhere |
| **9b**, main | 9...O-O 10.Be2 Ne6 11.Bg3 `r1bq1rk1/pp1pppbp/2n1n1p1/4P3/Q1P5/2N2NB1/PP2BPPP/R3K2R b` | **...d6!** ...f6 3, ...Qa5 6, ...b6 8, ...Nc5 9 | ...Nc5 17/15/13/10; ...d6 4/3/3/5 | Break at once, while White's king is still on e1 |
| **9b**, main | then 11...d6 12.exd6 exd6 13.O-O `r1bq1rk1/pp3pbp/2npn1p1/8/Q1P5/2N2NB1/PP2BPPP/R4RK1 b` | **...f5** ...Re8, ...Ncd4, ...Bd7 4, ...Ned4 5, ...Nc5 6, ...Ne5 12 | ...Nc5 25/31/37/39; ...Bd7 25/16/8/4; ...f5 1-3 | Really several plans. The f-pawn shuts the bishop in (14.h3 f4 15.Bh2); the knights take d4 and one of them gets traded there. White wants Rad1 and d6 |
| **9b**, main | then 13...Nc5 14.Qc2 Bf5 15.Qd2 `r2q1rk1/pp3pbp/2np2p1/2n2b2/2P5/2N2NB1/PP1QBPPP/R4RK1 b` | **...Re8, ...Qa5, ...Qb6, ...Rc8, ...Bxc3, ...Ne4**, all within 2; ...Ne5 10 | ...Ne5 29/40/47/42 | d6 may go if your pieces get e4 and the e-file. ...Ne5 blocks your own file, and 16.Rad1 with Nd4 comes with gain of time |
| **9b**, read step | 10.O-O-O Ne6 11.Bg3 `r1bq1rk1/pp1pppbp/2n1n1p1/4P3/Q1P5/2N2NB1/PP3PPP/2KR1B1R b` | **...a5!** ...b6 4, ...a6 5, ...Nc5 5, ...f6 8, ...Qc7 15, ...Qb6 16, ...Qa5 17 | ...a6 30-42; ...Nc5 21/18/16/12; ...a5 1 | The a-pawn covers b4 and leaves the queen on a4 short of squares: ...Nc5 comes next |

## 10b. Practice positions

Numbered by lesson: S = same structure, D = looks different (another opening, or colours reversed), X = the usual rule is wrong here. "Full marks" are all moves within 2 points of the best, "good" within 5. The figures say how many people at 1800/2000/2200/2500 find a full-marks move, and which wrong moves tempt at least one in twelve (with their cost). The best ones to use are those where a wrong move is popular.
**Twin** in the Kind column: it differs from a position in its own lesson on four squares or fewer, and `ask check` will warn. For an exception that's the point (nearly the same, and the other move is right), so give it a `checked` note. Otherwise take the fresher ones first. **Spare**: use it only as its reason says.
Several full answers in one row are meant that way: those are for "say your plan, then see the others", the player's own question about positions where nothing hangs.
Puzzle links go to Lichess; "one move earlier" means I took the position before the mistake that the puzzle punishes, a good way to find positions where the obvious move is wrong.

| No. | Kind | Position | Full marks | What people play (1800/2000/2200/2500) | Why it's here | From |
|---|---|---|---|---|---|---|
| 1-S | same, twin | `rnbqkb1r/pp2pppp/3p1n2/4P3/3Q4/5N2/PPP2PPP/RNB1KB1R b KQkq - 0 5` | **...Nc6** | full marks 65/68/73/83; ...dxe5 costs 7 (20/20/18/12) | 4.Qxd4 in the 2...d6 Sicilian. The knight on f6 is attacked; hit the queen and look again. Taking on e5 lets White trade queens and leaves your king on d8. | [Belenkaya - Guseva, Russian Women's Higher League 2021](https://lichess.org/broadcast/russian-womens-higher-league/round-3/Gxvocd5p/euRrIIlZ) |
| 1-S2 | same | `r2qr1k1/p1Nbppbp/6p1/8/5Q2/3B4/P1P2PPP/1R3RK1 b - - 0 17` | **...e5** | full marks 87/92/96/98 | An Accelerated Dragon. The knight on c7 forks both your rooks, and moving one of them only saves one. But the queen is that knight's only guard, and ...e5 hits her. After 18.Qc4 comes ...Rc8, and he loses the knight or more. (Easy.) | [puzzle 9rmIv (Accelerated Dragon)](https://lichess.org/training/9rmIv) |
| 1-D | different | `r1b1kb1r/ppqp1pp1/2n1p3/2p4p/2B1P1n1/2N2N1P/PPPPQPP1/R1B1R1K1 b kq - 0 8` | **...Nd4** | full marks 75/82/87/89; ...a6 costs 39 (13/13/10/8) | A Closed Sicilian. The g4 knight is attacked by a pawn. Instead of moving it, ...Nd4 hits the queen and the f3 knight that guards h2. | [puzzle 0WzmC](https://lichess.org/training/0WzmC) |
| 1-X | exception | `r1bqkbnr/1p3ppp/p1npp3/1B4B1/3PP3/5N2/PP3PPP/RN1QK2R b KQkq - 0 7` | **...Qa5+** | full marks 22/29/40/43; ...Be7 costs 36 (45/41/34/34); ...f6 costs 42 (17/15/12/9); ...Qb6 costs 45 (3/4/7/9) | White does here what you do at move 5: his b5 bishop is attacked, and he hits your queen with Bg5 instead of moving it. It fails, because your queen leaves with check. The rule holds only if she can't. | [puzzle QSHC5](https://lichess.org/training/QSHC5) |
| 1b-S | same | `2rqk2r/1p3pbp/pn1Bpnp1/3p4/3P1Q2/2PB4/PP1NRPPP/R5K1 b k - 0 16` | **...Nh5** | full marks 47/53/60/72; ...Rc6 costs 50 (25/23/19/12); ...Nc4 costs 53 (10/8/5/2) | A London. Your own pawn stands on d5, e4 and g4 are covered, h5 is free. From there the knight hits the queen, and she's the only guard of the bishop on d6. | [puzzle WV5wF](https://lichess.org/training/WV5wF) |
| 1b-D | different | `r1b5/pp1ppkb1/1q3npp/2p5/7P/1P1P1PQ1/P1PBN3/R3K2R b KQ - 0 17` | **...Nh5** | full marks 54/59/63/71; ...d5 costs 36 (15/18/19/17); ...d6 costs 41 (10/7/5/6) | A Closed Sicilian. The knight goes to the rim with gain of time, and the g7 bishop sees a1. | [puzzle L1q0t](https://lichess.org/training/L1q0t) |
| 1b-X | exception, twin | `r1bqkb1r/pp1ppp1p/2n2np1/4P3/8/2N1Q3/PPP2PPP/R1B1KBNR b KQkq - 2 6` | **...Ng4** (good: ...d5) | full marks 87/90/93/96 | The queen went to e3 instead of f4. Now g4 is free and hits her: don't play ...Nh5 out of habit. (Easy; it's there to keep the last lesson honest.) | [own line; Ankurgokhale2511 - AAlmeidaTX 2025](https://lichess.org/game/pmBrt201) |
| 2a-S | same | `r1bqk1nr/pp3pbp/2n3p1/1B4B1/3p4/3P1N2/PP3PPP/RN1QK2R b KQkq - 0 10` | **...Qa5+** | full marks 38/48/58/69; ...Ne7 costs 40 (32/32/29/22); ...Nf6 costs 40 (10/6/4/3); ...f6 costs 46 (9/7/4/2) | The player's own opening. Bg5 hits the queen; the check on a5 gets her out and picks up the bishop on b5. | [puzzle Q1MnC](https://lichess.org/training/Q1MnC) |
| 2a-D | different | `r1b1kb1r/pp1n1pp1/1qp2n1p/4B3/8/3BPN1P/PPP2PP1/RNQ1K2R b KQkq - 0 9` | **...Nxe5** | full marks 84/89/94/97 | A queen's pawn opening. Take on e5, let him take back, and the check on a5 finds the knight standing loose on the same rank. | [puzzle QDOs7](https://lichess.org/training/QDOs7) |
| 2a-X | exception, twin | `r1bqkb1r/pp1ppp1p/2n2np1/4P3/8/3Q1N2/PPP2PPP/RNB1KB1R b KQkq - 2 6` | **...Ng4** | full marks 68/72/75/83; ...Nxe5 costs 40 (13/16/17/11) | 6.Qd3 looks like another free pawn. But she can drop back to c3, so ...Nxe5? 7.Nxe5 Qa5+ 8.Qc3 just loses a knight. ...Ng4 is right: now two knights look at e5, and after 7.h3 Ngxe5 8.Nxe5 Qa5+ 9.Qc3 Qxe5+ it works. | [own line, 9 strong games](https://lichess.org/game/5P72IYhz) |
| 2b-S | same | `r2qk1nr/1b1p1pbp/p1n1p1p1/1p2P3/5Q2/1PN2N2/PBP2PPP/2KR1B1R b kq - 0 10` | **...Bh6** | full marks 26/32/45/68; ...Nge7 costs 74 (46/42/32/15); ...Qc7 costs 66 (13/13/11/7) | The queen on f4 and the king on c1 stand on one diagonal, and the knight on g8 covers h6. | [puzzle EElRo](https://lichess.org/training/EElRo) |
| 2b-D | different | `r2qkb1r/p1pn1p2/1p1ppn2/4P3/2BP1Qp1/6B1/PPP2PP1/RN3RK1 b kq - 0 13` | **...Bh6** | full marks 26/31/39/50; ...Nh5 costs 49 (31/34/34/32); ...dxe5 costs 43 (29/24/18/13); ...d5 costs 48 (9/8/7/5) | An English Defence. Count the squares the queen on f4 has left before you decide which piece to develop. | [puzzle HwuT5](https://lichess.org/training/HwuT5) |
| 2b-X | exception | `r1bq1rk1/pp2ppbp/2np1np1/3N3P/2B2N2/8/PP3PP1/1RBQ1RK1 b - - 2 12` | **...Nxd5, ...Bf5, ...Ne5** (good: ...e6, ...e5) | full marks 70/74/78/84; ...Bg4 costs 67 (13/10/7/3) | ...Bg4 hits the queen, but only the f6 knight guards the bishop, and that knight can be taken with check: 13.Nxf6+ and 14.Qxg4. | [Beppo03 - little_wonder (puzzle 1Hycr, one move earlier)](https://lichess.org/5tnuNvB3) |
| 2c-S | same | `r1bqkb1r/pp1ppp1p/2n3p1/4P3/1n2Q3/5N2/PPPB1PPP/RN2KB1R b KQkq - 0 8` | **...d5** | full marks 30/54/75/84; ...a5 costs 35 (21/18/13/10); ...Na6 costs 48 (21/14/7/3); ...Qb6 costs 38 (11/7/3/2) | The knight on b4 needs no saving: the d-pawn hits the queen, and after 9.exd6 the bishop on c8 hits her again. She has nowhere good to go. | [puzzle 07itL](https://lichess.org/training/07itL) |
| 2c-S2 | same | `r1bqk2r/1p1p1pbp/2n1p1p1/p3P3/1n2Q3/P1N2N2/1PPB1PPP/R3KB1R b KQkq - 0 11` | **...d5** | full marks 7/10/21/52; ...Na6 costs 52 (77/79/70/40); ...Nd5 costs 53 (12/8/6/5) | Harder. A pawn attacks the knight on b4, and four out of five at 1800 move it back. ...d5 instead: after 12.exd6 it's the f-pawn's turn (...f5), and wherever the queen goes, she can't keep guarding c2, where the knight forks king and rook. | [puzzle d0SbV](https://lichess.org/training/d0SbV) |
| 2c-D | different | `r1bqkbnr/1p2pppp/p2p4/8/2BQPB2/8/PPP2PPP/RN2K2R b KQkq - 0 7` | **...e5** | full marks 83/88/93/95 | A pawn does the work of a fork: queen and bishop at once. | [puzzle JeTpA](https://lichess.org/training/JeTpA) |
| 2c-X | exception | `r1bqkb1r/pp2pp1p/5np1/4p3/2BQ4/2P5/PP3PPP/RNB1K2R w KQkq - 0 9` | **Bxf7+** | full marks 43/62/80/92; Qxe5 costs 44 (30/20/8/2); Qxd8+ costs 48 (24/15/11/5) | Seen from White's side. Black has just hit your queen by taking on e5, and it's a blunder: the queens face each other on the d-file, and Bxf7+ drags the king away from his queen. | [puzzle 1OXUA, White](https://lichess.org/training/1OXUA) |
| 3-S | same | `r1b2rk1/pp1pp1bp/1qn2np1/6B1/7Q/2N2N2/PPP2PPP/2KR1B1R b - - 5 12` | **...d5** (good: ...e6) | full marks 8/9/11/15; ...d6 costs 16 (55/59/57/51) | The storm with level material. Your f-pawn is gone, so a check on c4 is in the air. ...d5 takes that square away and opens the c8 bishop's diagonal; ...d6, what more than half play, opens the diagonal too but lets Bc4+ in. | [Starbox2010 - nickVet 2025](https://lichess.org/AOuy5kyf) |
| 3-S2 | same, twin | `r1b2rk1/pp1pppbp/5np1/q7/3B2PQ/2N5/PPP2P1P/2KR1B1R b - - 0 12` | **...d6** | full marks 62/64/63/62; ...e5 costs 10 (16/18/20/22) | White has begun: g4. The quiet move is the counter-attack, because it lets the c8 bishop look at g4. 13.g5 is met by ...Nh5. | own line |
| 3-S3 | same | `r4rk1/pb1pppbp/2n3pB/1B5n/3q4/2N2P2/PPPQN1P1/2KR3R b - - 1 13` | **...Qxd2+** | full marks 90/91/93/96 | A pawn up with a bishop on h6 and the h-file half open: trade queens and the attack is over. (Easy.) | [faintconsciousness - Physics-F 2025](https://lichess.org/FY9d7jXN) |
| 3-D | different | `r1bq1rk1/4pp1p/p1p3pb/8/3B4/P1Q2P2/1PP3PP/1K1R1B1R b - - 0 15` | **...e5** | full marks 16/23/35/46; ...Qc7 costs 68 (42/39/30/19); ...Be6 costs 62 (10/12/14/18); ...Bg7 costs 69 (9/11/10/10) | A Najdorf with White's king on b1 and his queen and bishop lined up on the long diagonal. ...e5 shuts it and hits the bishop, and the bishop can't run: it's all that stands between your queen and the unguarded rook on d1. The favourite, ...Qc7, only steps aside: the diagonal stays open and White is winning. | [puzzle FY9DO (Najdorf)](https://lichess.org/training/FY9DO) |
| 3-X | exception, twin | `r1b2rk1/pp3pbp/3p1np1/q3p3/2B4Q/2N1B3/PPP2PPP/2KRR3 b - - 1 14` | **...Bg4** (good: ...b5) | full marks 3/2/2/1; ...Be6 costs 14 (19/19/20/32); ...Ng4 costs 15 (12/15/17/19); ...Bf5 costs 8 (16/14/10/9) | The twin of lesson 3. There ...Be6, offering to trade the best attacker, is right. Here ...e5 has left d6 without a guard, so ...Be6 drops it (15.Bxe6 fxe6 16.Rxd6). ...Bg4 comes first, and if 15.Rxd6 then ...Rac8 with play. | own line |
| 4-S | same | `rnb1kb1r/pp1ppp1p/5np1/2q1P3/8/2B5/PPP2PPP/RN1QKBNR b KQkq - 0 6` | **...Ne4, ...Nd5** | full marks 90/92/95/98 | The e-pawn hits your knight and the knight goes forward. e4 and d5 are both right: from either square it hits the c3 bishop. Going to the rim or home is what costs. | [ninjador - chesshamster2020 2025](https://lichess.org/3z2JzBXX) |
| 4-S2 | same | `r2qkbnr/p2bpp1p/2pp2p1/1B6/3QP3/2N5/PPP2PPP/R1B1K2R b KQkq - 0 8` | **...e5** | full marks 32/37/54/76; ...Nf6 costs 35 (57/57/43/22) | The queen on d4 looks down the long diagonal at your rook, as in the lesson. ...e5 shuts it and hits her, and the bishop on b5 will still be there next move. ...cxb5?? at once loses the rook (9.Qxh8); ...Nf6, the favourite, saves the rook and lets the bishop go. | [puzzle DZrAM (Sicilian)](https://lichess.org/training/DZrAM) |
| 4-D | different | `r1b1kb1r/ppp2ppp/2n1p3/3P3q/6n1/2NB1N2/PPP1QPPP/R1B2RK1 b kq - 0 9` | **...Nd4** | full marks 65/71/78/88; ...Nce5 costs 67 (19/16/13/8) | A French. Attacked by a pawn, the knight jumps to d4: the queen on e2 is hit, and the f3 knight that guards h2 is under attack. | [puzzle CNv5S](https://lichess.org/training/CNv5S) |
| 4-X | exception | `r1bqk2r/pp1pppbp/2n2np1/4P3/Q7/2N2N2/PPP2PPP/R1B1KB1R b KQkq - 0 7` | **...Ng8** | full marks 48/70/85/92; ...Ng4 costs 30 (32/18/8/3); ...Nh5 costs 27 (17/9/5/4) | Forward isn't always possible. The c3 knight covers d5 and e4, the queen covers g4, and h5 runs into g2-g4. Go home and live: ...Ng8 is the only move that keeps the piece. (Lesson 10 comes back to it: this is where the natural ...Bg7 leads.) | [own line, 58 strong games](https://lichess.org/game/dyKg4Qwg) |
| 5-S | same | `r1bq1rk1/pp1nppbp/6p1/8/3NBB2/8/PPP1QPPP/3R1RK1 b - - 0 13` | **...e5** | full marks 52/63/76/85; ...Qb6 costs 40 (31/27/18/12) | Exactly the lesson's pawns: you have the extra one in the centre, White on the queenside. ...e5 is what that pawn is for, and here it hits the knight on d4 and the bishop on f4 at once. ...Qb6 looks active and only sends the knight to b5. | [puzzle iYORF](https://lichess.org/training/iYORF) |
| 5-S2 | same, twin | `r4rk1/ppq1ppbp/1nn3p1/5b2/8/2NBQN2/PPP2PPP/R1BR2K1 b - - 7 14` | **...Bxd3, ...Rfd8, ...Qc8, ...Qd7** (good: ...Rad8, ...Bg4, ...Be6) | full marks 66/69/73/75 | The quiet position with other pieces, and four full answers: trade the bishop that eyes your king, bring a rook to d8, or give the f5 bishop a second guard with the queen (...Qc8, ...Qd7). There's nothing to find, only something to decide. | [RastaTry - friomarmol 2025](https://lichess.org/SHJSpm8z) |
| 5-S3 | same | `r2q1rk1/pp2ppbp/3n2p1/8/3n1B2/2NQ4/PPP1BPPP/R2R2K1 b - - 3 14` | **...Rc8, ...e5, ...Nxe2+, ...N6f5, ...Re8** (good: ...Qb6, ...Qa5) | full marks 84/85/86/88 | Another one to decide, not to find: five moves are level. The clearest idea is ...e5, where the extra centre pawn holds the d4 knight and hits the bishop. Half the players at 1800 take on e2, which is just as good and gives away the best knight. | [BlitzTrainer27 - teknasw 2025](https://lichess.org/loMfhKlD) |
| 5-D | different | `r1bq1rk1/ppp2ppp/3b1n2/8/2Q5/5NP1/PP2PPBP/R1B2RK1 w - - 2 13` | **Re1, e4, Rd1, Nd4** (good: b3, Bg5, Bf4) | full marks 22/25/31/39 | Colours reversed: now you have the only centre pawn. e4 at once, or a rook behind the pawn first; both are right. Bg5, what half of them play, pins a knight and does nothing for the pawn. | [PreciousOcean14 - ForAmusement 2025, White](https://lichess.org/e30cPpfV) |
| 5-X | exception | `2r1r1k1/pp2ppbp/2b3p1/q4n2/8/1PN4Q/PBPRNPPP/3R2K1 b - - 8 20` | **...h5, ...b5** (good: ...a6, ...b6) | full marks 11/16/29/42; ...Rcd8 costs 11 (14/17/18/18); ...Red8 costs 12 (11/12/13/15); ...e6 costs 13 (12/11/8/6) | A rook to the open file is the usual move. White already has two rooks there. Make the knight on f5 safe (...h5 stops g2-g4) or start the queenside pawns. | [chesslaos - Sjandy 2025](https://lichess.org/K4waIpC9) |
| 6-S | exception, twin | `r1bqkb1r/pp1ppp1p/2n3p1/3nP3/7Q/5N2/PPP2PPP/RNB1KB1R b KQkq - 4 7` | **...d6** (good: ...Bg7) | full marks 2/3/6/12 | The queen went to h4, so nothing attacks your knight and there's no reason to choose a home yet. Leave it on d5 and hit e5 before White gets c4 and Nc3 in. (...Bg7, what nearly everybody plays, is fine too.) | [Nikson135 - TigerSiberian 2025](https://lichess.org/G4C3Hg1D) |
| 6-D | different | `rnbqkb1r/pp2pppp/8/2pn4/8/2N3P1/PP1PPPBP/R1BQK1NR b KQkq - 1 5` | **...Nc7, ...Nxc3, ...e6, ...Nb6** (good: ...Nf6) | full marks 93/97/99/100 | An English. The knight on d5 is attacked twice. Several moves hold, and ...Nc7 has the best story: from there it watches d5 while ...e5 and ...Nc6 build a clamp. The retreat is chosen for what comes next. | [136 strong games; Maniac604 - BeWater11 2025](https://lichess.org/game/aicjiaDR) |
| 6-X | exception | `rn1qr1k1/ppp2ppp/8/3n4/2PP2b1/5N2/P3BPPP/R1BQ1RK1 b - - 0 11` | **...Nc3** | full marks 65/69/76/85; ...Nf6 costs 49 (21/19/12/5); ...Nb6 costs 51 (6/8/9/9) | Attacked by the c-pawn, the knight 'should' go back to b6 or f6. Look forwards first: c3 hits the queen, and the bishop on e2 is short of guards. | [puzzle UBv4p](https://lichess.org/training/UBv4p) |
| 7-S | same | `r4rk1/pp3pbp/1qn3p1/8/5Q2/2NR4/PPP1NPPP/2K4R b - - 0 16` | **...Nb4, ...Rac8, ...Rae8** | full marks 54/60/63/60; ...Rfe8 costs 6 (9/10/13/21); ...Rad8 costs 8 (14/10/7/5); ...Ne5 costs 5 (9/9/10/11) | A pawn down, queens on, White's king on c1. The knight comes to b4 and hits the rook, a2 and c2 at once. | [RobertoValas - ElSid20 2025](https://lichess.org/n2kPoA70) |
| 7-S2 | same | `r2qr1k1/pp3pbp/1n4p1/3nBb2/3Q4/2N2N2/PPP2PPP/2KR1B1R b - - 5 15` | **...Bxe5** (good: ...Nxc3) | full marks 39/35/33/31; ...Rxe5 costs 29 (2/5/15/35) | White's pieces stand on the d- and e-file in front of your rook. ...Bxe5 and ...Nxc3 both win, because once the queens are off, ...Nxa2+ comes with check. ...Rxe5, which strong players like best, gives most of it back. | [thefinal_move - HandsomeSecurity 2025](https://lichess.org/41O9pPkQ) |
| 7-D | different | `r1bq1rk1/pp1n1p1p/6p1/2b1B3/4Q3/3B4/PPP2PPP/2KR2NR b - - 1 11` | **...Nxe5** | full marks 50/45/39/38; ...Re8 costs 10 (25/27/33/49); ...Qg5+ costs 19 (17/20/20/8) | Another opening, a pawn down, White castled long. Every move should hit the queen: 11...Nxe5 12.Qxe5 Bd4! and she has to run again. ...Re8 looks like the same idea and is a move slower. | [PchelkinVK - Minarque 2025](https://lichess.org/VZ3HiC54) |
| 7-X | exception, spare | `2rq1rk1/p2Bppbp/5np1/8/Q7/2N5/PPP2PPP/R1B2RK1 b - - 0 13` | **...Qxd7** | full marks 61/68/74/84; ...Nxd7 costs 11 (38/32/26/16) | A pawn down you normally keep the queens on. Here you offer the trade: White's extra pawn is one of three weak ones and your rooks are already on the right files. (Spare, because the player knows this move by heart and lesson 12 is about it.) | [own line (memorised); Herzog2012 - thundertwister 2025](https://lichess.org/game/pQT0XpdX) |
| 8-S | same | `r1b2rk1/pp4bp/1qn1p1p1/3pP1B1/3P2P1/2N2N1P/PP1Q4/R4RK1 b - - 0 18` | **...Rxf3** | full marks 10/11/13/15; ...Nxe5 costs 65 (32/45/51/50); ...Bd7 costs 36 (41/35/30/32) | Your own opening. The f3 knight does two jobs: it guards d4 and it stands between your rook and his. Take it: after 19.Rxf3 Nxd4 the knight hits the rook and your queen looks through at g1. Only one in eight sees it; up to half try the same idea in the wrong order with ...Nxe5. | [puzzle JUXzl (Hyperaccelerated Dragon)](https://lichess.org/training/JUXzl) |
| 8-S2 | same | `1r3rk1/p5bp/3pb1p1/q3p3/2Pn4/1PN1BB2/P2Q1PPP/1R2R1K1 b - - 0 19` | **...Rxf3** | full marks 36/50/65/76; ...Nxf3+ costs 47 (54/45/33/23) | Which piece takes on f3? With the rook: 20.Bxd4 exd4 and your pawn hits the c3 knight, so he takes your rook, you take his knight, and you have two pieces for a rook. With the knight you swap off your best piece and get nothing. | [puzzle a3LNE (Accelerated Dragon)](https://lichess.org/training/a3LNE) |
| 8-D | different | `2r2rk1/ppqnp1bp/4R1p1/6B1/6n1/2N2N2/PP3PPP/R2Q2K1 b - - 0 15` | **...Rxf3** | full marks 56/60/65/64; ...Ndf6 costs 65 (12/11/8/4); ...Nde5 costs 61 (7/8/8/11); ...Bxc3 costs 46 (7/5/5/9) | White's king has castled short this time. The f3 knight guards h2: remove it and the queen gets in with check, all the way to a1. | [puzzle mdpmo (3.Bb5+ Sicilian)](https://lichess.org/training/mdpmo) |
| 8-D2 | different | `r1r3k1/pp2ppbp/3pbnp1/q7/3BP1PP/2N2P2/PPPQ4/1K1R1B1R b - - 0 14` | **...Rxc3** | full marks 72/72/68/64; ...Rab8 costs 8 (1/3/8/15); ...b5 costs 5 (6/7/8/9) | The classic exchange sacrifice on c3: the knight that guards the king and e4 goes, and your queen and bishop take over. | [hajeko - gmcyborek 2025](https://lichess.org/M9tS8WnA) |
| 8-X | exception, twin | `r1bq1rk1/pp1pppbp/1nn3p1/4P3/4QB2/2N2N2/PPP2PPP/2KR1B1R b - - 10 10` | **...d6, ...Re8, ...d5** | full marks 30/30/43/72; ...e6 costs 10 (19/14/6/1); ...a5 costs 15 (17/16/12/4); ...a6 costs 10 (9/13/12/4) | After lesson 8 your hand goes to ...f6. But White's bishop is on f4, not d2: 11.Bc4+ comes, and ...e6 fails because his rook looks down the d-file at your queen. Break with the d-pawn (...d6, ...d5) or start with ...Re8. | [own line, 9 strong games](https://lichess.org/game/oyunusRz) |
| 9a-S | same | `rnbq1rk1/1p3ppp/p2Pp3/8/1bPN1Bn1/2N5/PPQ2PPP/R3KB1R b KQ - 0 10` | **...e5** | full marks 61/73/84/91; ...Bxd6 costs 19 (26/18/10/4) | A Kan. White has taken on d6; don't take back, hit two pieces with ...e5. | [mikmikci - Arkenmeister2025 2025 (Kan)](https://lichess.org/IppfOjEc) |
| 9a-D | different | `r1bq1rk1/1p1n1pp1/p2Pp2p/8/P1PR1Q2/2N2B2/1P3PPP/4R1K1 b - - 0 17` | **...e5** | full marks 60/79/91/97 | An Old Indian. The pawn on d6 can wait: ...e5 forks queen and rook. (Easy.) | [puzzle gEfSr (Old Indian)](https://lichess.org/training/gEfSr) |
| 9a-X | exception | `r1bq1rk1/ppn1ppbp/3P2p1/8/2PN1B2/2N5/PP2QPPP/R3K2R b KQ - 0 13` | **...exd6, ...Ne6** (good: ...Re8) | full marks 86/85/81/74; ...Bxd4 costs 36 (12/13/16/21) | White has taken on d6 again, but now that pawn hits your knight on c7, so there's no time for ...e5 (14.dxc7). Take back with the e-pawn, and the e-file opens towards his queen and king. 13...Bxd4? 14.dxe7 hits queen and rook. | [BellaCiao92 - LavishChess, rapid 2025](https://lichess.org/game/HmIggYtc) |
| 9b-S | same, twin | `r1bq1rk1/ppnpppbp/2n3p1/4P3/2P1Q3/2N2N2/PP2BPPP/R1B1K2R b KQ - 5 10` | **...d5, ...d6** (good: ...Re8, ...h5, ...Ne6) | full marks 36/37/36/35; ...b6 costs 5 (11/9/10/9) | White has brought the queen to e4 and his king is still in the middle. Hit the wedge at once, with ...d6, or with ...d5, which hits the queen as well. ...Ne6, the favourite, is a move slower. | [filolog - berval 2025](https://lichess.org/W56WDuIT) |
| 9b-S2 | same, twin | `r1bq1rk1/pp1pppbp/2n1n1p1/4P3/Q1P4P/2N2NB1/PP3PP1/R3KB1R b KQ - 0 11` | **...d6** | full marks 6/6/6/11; ...h5 costs 9 (18/25/26/20); ...Nc5 costs 9 (16/14/14/12); ...Ned4 costs 20 (13/12/12/14) | White starts a wing attack with his king in the middle. Answer in the centre: ...d6, and after 12.exd6 Bxc3+ 13.bxc3 Nc5 the knight hits the queen and looks at d3. ...h5 and ...Nc5 leave the wedge standing. | [Squatter_King - Atomicmoves7 2025](https://lichess.org/klR6wcp0) |
| 9b-D | different | `r1bqnrk1/pp1pppbp/6p1/4P3/2PQ4/2N2N2/PP2BPPP/R3K2R b KQ - 0 10` | **...d6, ...Qa5** (good: ...h6, ...f6) | full marks 70/76/81/84; ...Nc7 costs 6 (14/13/14/12) | A King's Indian with the same wedge. The knight on e8 is there for this one move. | [Daniel_20132000 - gustavo40 2025 (King's Indian)](https://lichess.org/NfdxCsKA) |
| 9b-X | exception | `r1bq1rk1/pp1pppb1/2n3pp/2n1P3/2P4P/2NB1NB1/PP3PP1/R2QK2R b KQ - 10 13` | **...d6, ...Re8** (good: ...Qb6, ...a5, ...Nxd3+) | full marks 12/13/16/26 | You can take the d3 bishop, and most people do. It isn't bad, but it does White's work: his queen gets d3 and e5 still stands. Break first; the knight isn't going anywhere. | [MagnusMastermind - VuvukVuveliy 2025](https://lichess.org/pqyNCSy9) |
| 10-S | same | `1r1q1rk1/p3ppbp/2B2np1/5b2/Q7/2N5/PPP2PPP/R1BR2K1 b - - 4 13` | **...Qc7, ...Qc8** (good: ...Qb6) | full marks 47/49/56/70 | A pawn down with open files. Your queen stands opposite White's rook, and his bishop on c6 has only the queen for a guard: move yours to where she hits it (c7 is best, b6 nearly as good). He has to spend a move on the bishop, and you've left the d-file with gain of time. | [Vnebo - gelyaromanova 2025](https://lichess.org/3TPfTHfw) |
| 10-S2 | same, spare | `r2qk2r/p2nppbp/2Q3p1/8/8/2N5/PPP2PPP/R1B1K2R b KQkq - 0 12` | **...Rc8, ...O-O** | full marks 97/98/99/100 | The other main line, ...Bd7, comes to the same idea: let White have c6 and take the open files. ...Rc8 with gain of time, or castle first. (Only if the lesson's read step stops before 12.Qxc6.) | the other main line; Chinguun - Duda 2024 went this way |
| 10-D | different | `rnbqkb1r/pppppp1p/5np1/8/3PP3/2N5/PPP2PPP/R1BQKBNR b KQkq - 0 3` | **...d6, ...c6, ...c5** (good: ...d5) | full marks 55/59/65/74; ...Bg7 costs 5 (41/36/28/15) | 1.d4, and the same question. If e5 comes, where does the knight go? The c3 knight covers d5 and e4, the queen covers g4, h5 runs into g2-g4: so after ...Bg7 it's back to g8. ...d6 stops e5. ...d5 is good too, because it gives the knight e4 (4.e5 Ne4), and between people it does best of all (4 to 7 above prediction, ...d6 7 to 8 below). | [King's Indian order against 1.d4, 1,264 games; BrokyLoveKFC - doughnut42 2025 went ...Bg7, e5 Ng8](https://lichess.org/game/umW91EpW) |
| 10-X | exception, twin | `r1bqkb1r/pp1ppp1p/2n2np1/8/4P3/2N1QN2/PPP2PPP/R1B1KB1R b KQkq - 4 6` | **...d5, ...Bg7, ...d6** (good: ...Ng4, ...a6) | full marks 88/90/92/95 | The queen went to e3, not a4. Ask the same question (if e5 comes, where does the knight go?) and this time there's an answer: ...Ng4, hitting her. So ...Bg7 is fine at once, and even ...d5 works. (Easy: it checks that the rule is a question, not a reflex.) | own line |
| 11a-S | same | `r4rk1/1q1pppBp/p4np1/2p2P2/1p2P3/2NP3P/PPPQ2P1/2KR3R b - - 0 16` | **...bxc3** | full marks 53/65/72/73; ...Kxg7 costs 37 (47/35/28/27) | White has taken on g7. Taking back can wait: ...bxc3 hits the queen first. | [puzzle pkVIT](https://lichess.org/training/pkVIT) |
| 11a-D | different | `rn1q1rk1/pb1n1pBp/1p2p1p1/2p3N1/2B5/2NP3P/PPP2PP1/R2Q1RK1 b - - 0 12` | **...Qxg5** | full marks 19/18/18/23; ...Kxg7 costs 37 (81/82/82/77) | White took on g7 and left a knight on g5. Take the knight: if the bishop then grabs the rook, ...Qxg2 is mate. | [puzzle 7IlhV](https://lichess.org/training/7IlhV) |
| 11a-D2 | different | `2r1k2r/1bq1ppbp/B2n2p1/2pP4/1p6/3QBN2/1PP2PPP/1R2R1K1 b k - 0 18` | **...c4** | full marks 32/38/45/54; ...O-O costs 35 (39/44/44/39); ...Bxa6 costs 36 (26/17/11/7) | Your bishop on b7 can take a6 at once. First the pawn hits the queen and cuts her off from a6. | [puzzle NwsgR](https://lichess.org/training/NwsgR) |
| 11a-S2 | same, twin | `r1b1k2r/1p1p1pbp/2n3p1/1p6/8/2P1BN2/PP3PPP/RN2K2R b KQkq - 0 11` | **...b4, ...d6, ...O-O, ...d5** (good: ...h6) | full marks 97/98/99/99 | The ending of the lesson with White's pawn on c3. ...b4, ...d6, ...d5 and castling are all good; the point is to have a reason. ...b4 hits c3, where your g7 bishop is looking. | [Deutsch - Mordechai 2026](https://lichess.org/broadcast/israel-national-team-championship-bottom-playoff/round-6/JC15eocf/IPsl2PKO) |
| 11a-S3 | same | `r1b2rk1/1p1p1ppp/p1n5/8/8/2B4P/P1P1BPP1/2KR3R b - - 4 16` | **...d5, ...Re8, ...d6, ...Rb8** (good: ...h6, ...b5, ...Rd8) | full marks 27/31/39/53 | A pawn up, but White has the two bishops, and your pawn on d7 shuts in the c8 bishop. Give it back (...d5, or ...Re8 and then ...d5): the bishop comes to e6 with gain of time. | [Podrebo - chac_sparrow 2025](https://lichess.org/game/7dbpAYqn) |
| 11b-S | same | `r2qkb1r/1p2pppp/p2p1n2/2p1N3/4P1b1/1BPPB3/PP3PPP/RN1QK2R b KQkq - 0 8` | **...dxe5** | full marks 31/46/61/88; ...Bxd1 costs 35 (69/53/38/12) | White has left his queen to be taken. Look at f7 before you do. Two players above 1900 had this in a rapid game, and it was mate next move. | [PH348am - ShukhratUS (puzzle 7SLsQ, one move earlier)](https://lichess.org/3Rp4MpdU) |
| 11b-S2 | same, twin | `r1bq1rk1/3pppbp/p1n2np1/1p6/4P3/1BN2N1P/PPP2PP1/R1BQ1RK1 b - - 1 10` | **...b4, ...d6, ...Qc7** (good: ...Bb7, ...Rb8, ...Na5) | full marks 35/42/53/73 | The quiet side of the lesson from another opening: ...b4 or ...d6 first, then the bishop to b7. ...Bb7 at once lets e5 in. | [Pouya1360 - Lucifer-7 2025](https://lichess.org/TZPrPybQ) |
| 11b-X | exception | `r2q1rk1/1p1bNp1p/3p2p1/p1n2P2/2P1P3/8/PP1QB1PP/R4R1K b - - 0 18` | **...Qxe7** | full marks 99/99/99/98 | It looks like a trap: the knight on e7 pulls your queen away, then f6 and Qh6. This time it really is free, because the queen can take on e4 and the knight comes back to e6. (Easy, unless the lesson has made you timid. That's what it tests.) | [puzzle UIxyb](https://lichess.org/training/UIxyb) |
| 12-S | same | `2r2rk1/pp2ppbp/6p1/n4n2/8/2N2N1P/PPP2PP1/R1B2RK1 b - - 1 16` | **...Bxc3** (good: ...Rfd8, ...Rfe8) | full marks 56/54/54/58; ...Nc4 costs 10 (19/24/29/29) | No queens. Give the g7 bishop for the c3 knight: after 17.bxc3 Rxc3 you're a pawn up, and a2 and c2 need guards. ...Nc4, the move from the lesson, tempts a quarter of them, but White steps back with Nd1, plays c3, and nothing is left to hit. | [Konstantin_Bazarov - LionSt 2025](https://lichess.org/game/XKba3CFm) |
| 12-S2 | same | `r1bq1rk1/pp3pbp/5pp1/8/3Q4/2N2P2/PPP3PP/1K1R1B1R b - - 0 15` | **...Qxd4, ...Be6** | full marks 51/48/55/72; ...Qa5 costs 6 (27/35/36/26); ...Qc7 costs 11 (14/12/6/2) | A Dragon with level pawns, two of yours doubled. Trade the queens: after 16.Rxd4 f5 hits the rook, and then ...Bxc3 leaves White with the weak pawns of the lesson. | [CheesssDalfillll - Barbara_Streizen_uUu 2025 (Dragon)](https://lichess.org/game/WdLgJ2Oh) |
| 12-D | different | `r3r1k1/1pp2pp1/1b5p/p3nb2/P3N3/B5PP/4PPB1/2RR2K1 w - - 2 19` | **Nc5, Bc5** | full marks 62/69/76/84; Nc3 costs 24 (14/11/8/6); g4 costs 37 (9/7/6/5) | You're White, a pawn down, with your rooks on the c- and d-file. Nc5 hits b7 and offers to swap the bishop on b6, the guard of c7. Nc3 lets ...Nc4 in, and g4 loses material to ...Bxe4. | [MQ0423 - byrize11 2025, White](https://lichess.org/game/OBIJyRXM) |

## 10c. What the player has learnt, and where I'd teach something else

The opening trainer drills only these moves in this chapter (`ask reach` marks them "(trainer)"): 4...Nf6; 5.e5 **Nc6** 6.Qa4 **Nd5** 7.Qe4 **Nb6** 8.Nc3 **Bg7** 9.Bf4 **d5** 10.exd6 **Bf5** and on; 5.Nc3 **Nc6** 6.Qa4 **d6** 7.e5 **dxe5** 8.Nxe5 **Bg7** 9.Bb5 **O-O** and on; 5.Bb5 **a6** 6.e5 **axb5** 7.exf6 **Nc6** and on; and in the 2.Nc3 order 5.e5 **Nc6** 6.Qf4 **Nh5** and 5.Be3 **Bg7**.
Everything else is new ground: the player has nothing by heart against 6.Qc3, 6.Qh4, 6.Qf4, 6.Qe3, 6.Qc4, 6.Qd1, 7.c4, 7.Bc4, 7.Qb3, 6.Ba4 or 9.Nxc6. That's about two thirds of what they meet, and it's where lessons 2a-2c, 3, 4, 5, 9a, 9b and 11b come in.

**Learnt moves with a natural rival that's level** (DECISIONS.md: within 2 points, teach the easier one, name the other and tell the player; people's figures are 1800/2000/2200/2500 [R]):

| Position | Learnt | What people play | Proposal |
|---|---|---|---|
| 5.Nc3 ... 8.Nxe5 | ...Bg7 (5/7/13/32) | ...Bd7 (71/75/75/59), level | **...Bg7.** Level on paper, but at club level it does far better than ...Bd7 (4.8), so the learnt move is the easier one. ...Bd7 gets full marks and an honest warning |
| 5.Nc3 ... 9.Bb5 ... 11.Bxc6 | ...Bd7 (16/19/24/32) | ...Rb8 (79/76/72/66), level | Keep **...Bd7**: lesson 12 is about that line. Name ...Rb8 |
| 5.Bb5, 9.Qe3 | ...Qxe3+ (46/33/21/15) | ...Bg7 (41/48/50/38), 2 worse | Keep **...Qxe3+**, name ...Bg7 |
| 5.Bb5, 10.Bxe3 | ...b4 (1-6) | ...Bg7 (85-88), level | Both; ...b4 has the better story (it keeps the knight from c3) |

So nowhere in this chapter do I teach against the trainer. The learnt 9.Bf4 **d5** also stays: the popular ...O-O costs 4.

**Not learnt: Stockfish's first choice against the natural move.** Here nobody needs telling, so I simply teach what's easier to play:

| Position | Stockfish's choice | What people play | I teach |
|---|---|---|---|
| 7.c4 | ...Nc7 (17/24/34/45) | ...Nb6 (80/74/64/53), level on paper and in Maia's forecasts | **...Nb6** first (9a), because the plan is simpler; ...Nc7 has its own quiet lesson (9b) |
| 6.Qc3, quiet line, 9.Nc3 | ...Nb4 (1-2) | ...Bg7 (92-95), level | **...Bg7** (lesson 5), ...Nb4 named |
| 5.Bg5 | ...Bg7 (38/26/12/5) | ...Nc6 (61/73/88/95), slightly *better* | **...Nc6**: hit the queen, lesson 1 again |
| 5.c4 | ...Bg7 (25/15/6/2) | ...Nc6 (73/83/92/95), level | **...Nc6**, the same reason |
| 6.Qd1 | ...Nxe5 (28/38/48/53) | ...Ng4 (56/52/47/43), 2 worse | **...Nxe5**: it's the trick they've just learnt from 6.Qh4 |

Not level, so the best move is taught: 6.Qc3 **...Ne4** (...Nd5 costs 3), 7.Qe3 d5 8.Bd3 **...Bg7** (...Bf5 costs 5), 7.c4 Nc7 8.Bf4 **...Ne6** (...Bg7 costs 3). 7.Qb3 is the odd one: the engine calls ...Nc7 and ...Nb6 equal, people do far better with ...Nc7 (4.4), so ...Nc7.

## 11. What the checks confirmed, and what they overturned

Every line quoted above was played through on a board (all legal). [R] and [L] lines are Stockfish's stored ones; results and moves of games come from the PGNs. In all I've run about two hundred checks with `coach/ask`, not counting the database. The coordinator asked to keep the overturned claims as things to teach, so each says where it goes.

**Overturned** (I'd written it, or a source says it, and it's wrong):

- 9.Qc3 e5 10.Nxe5: I expected ...Nxe5 with compensation. It's a blunder; **...Qe7!** wins the knight. *Lesson 4, last question.*
- Sindarov's **...f6 doesn't transfer** to the 7.Qe4 / 9.Bf4 line: 11.Bc4+, and d7 is pinned, so ...e6 fails. It costs 5 there and nothing in his game. (I first blamed the queen on e4. White has the same check in the title game too; it's his own bishop on d2, blocking the d-file, that makes ...e6 work there.) *Lesson 8, read step and practice.*
- "...Bg4 and ...e5 are mistakes" in the quiet ...Nxd6 position: they aren't. Several plans really are equal there. *Lesson 5, second question.*
- 6.Qc3 **...Nd5 and ...e6 as mistakes**: they're slips that cost 3 and 5. The lesson says what they give away and calls them playable. *Lesson 4.*
- "Against the c4-e5 clamp four plans are level": only with White's king on c1. Against 10.Be2, ...Ne6 and ...d6 at once is best, and the slow plans fall behind. *Lesson 9b.*
- "Trade the piece that attacks you": right in one position (12.Rhe1 **Be6!**), wrong in its twin (14.Be3 **Bg4!**, and ...Be6 drops d6). *Lesson 3 and its practice.*
- "The rook belongs on the open file": not when White already has two there. *Lesson 5, practice.*
- The memorised **14...Bxc3** as a model: it works in that game because the queen lands on f6 with two threats, not because the trade is good in general. *Lesson 7, read step.*
- 7.c4 **...Nb6 as "just the simple move"**: it's as good as ...Nc7, and 11...e5! is stronger than taking back. *Lesson 9a.*
- "After 11...e5 the pawn on d6 falls": not at once if the bishop went to e3. 12.Be3 Qxd6? 13.c5 costs a piece; ...Nd4! first. *Lesson 9a, at White's choice on move 12.*
- **"...Bd7 is the solid, safe choice" after 8.Nxe5**: level on paper and the worst practical choice at club level (4.8). *Lesson 10.*
- **"Put the rook on b8 against b2"**: the engine doesn't mind, but in two structures it did clearly worse than other plans. *Lessons 10 and 12.*
- **"A rook belongs on the open d-file"** was my own finding from the small database. With twice the games it's gone. *Not taught as a rule.*
- "Play ...d6 before ...Bg7 against 5.Nc3": only when the queen is on a4. After 6.Qe3 the knight has g4, and ...Bg7 is fine at once. *Lesson 10, practice 10-X.*
- "...Nc4 is where the knight belongs in the endings": in practice 12-S it costs 10, and ...Bxc3 wins a pawn by force. *Lesson 12.*
- 6.Qh4 Nd5 is a missed chance rather than a disaster, and 7.Bh6 (which I'd feared) is a mistake by White. *Lesson 2a, in the tone of the mistake.*
- The 2.Nc3 thread's ...d5/...d6 after 6.Qf4 Nh5 isn't the only way: plain ...Bg7 is as good. *Lesson 1b.*
- The forum's 6.Qc4 Qa5+ loses a piece after 7.Bd2. *Lesson 2c, a sentence.*

**Confirmed**: the f7 mate and ...Nxe5; 6...Bg7? 7.e5 (only ...Ng8); 6.Qe3 Ng4 with 7.Qf4 Bh6!; 7...Ndb4 8.a3 d5! as the only move; 13...Rxf3 as best but level; 10...f6, ...d5 and ...d6 as equals in the title game; full value for the pawn after 11.Qf3 O-O 12.Bd3, where ...Ng4, ...Rb8, ...Be6 and ...Rc8 are level (and between people ...Ng4 does best); 16...Nb4! in the main line of lesson 7, best for the engine and in games; 19...Na5 and 23...Na4! in the title game; the memorised ending
(after 14...Nxd7) is level although White has the pawn and scores better with it in practice, so it needs teaching; the d4 and d3 holes after 7.c4.

**Still unchecked**

- Lines in section 4 that come only from a source or a game and carry no [T] or [R]: the forum's exchange sacrifice after 7...Ndb4 8.Bb5 Qa5, and what Calzetta Ruiz, Bryakin, Vogt, Kovacevic and the other models did after about move 12. They're there to read; a lesson that quotes one has to run `ask line` first.
- In the later positions (10a) only the first move and the engine's main line behind it are checked, not every White try.
- Practice positions: all 65 now have an exact answer. In 5-S2, 5-S3 and 11a-S2 almost every sensible move is right: there the lesson should grade the reason, not the move.

Gaps in the reading: Reddit is closed to our reader; chessgames.com, modern-chess.com, thechessworld.com and Lichess's web pages refuse it too (Lichess studies and games came through its public export); Chess Stack Exchange has nothing on this line. The Accelerated Dragon books and courses
(Panjwani, Ris, Perelshteyn, Hansen) are paid, so I only used their public pages.

## 12. Sources

- [S1] Tatev Abrahamyan, annotated Gukesh-Sindarov game 6 (public Lichess study): https://lichess.org/study/czruExb6/bQgKPCp3
- [S2] US Chess, round 6 report: https://new.uschess.org/news/wcc-round-6-enter-dragon
- [S3] ChessBase, game 6 report: https://en.chessbase.com/post/world-championship-2026-6
- [S4] Chess.com, game 6 report: https://www.chess.com/news/view/2026-fide-world-chess-championship-game-6
- [S5] Envision Chess Academy on game 6: https://envisionchessacademy.com/blog/world-chess-championship-2026-game-6
- [S6] Other game 6 write-ups: https://chessmars.com/blog/world-chess-championship-2026-game-6-gukesh-sindarov/ ; https://chessspace.app/blog/gukesh-sindarov-2026-game-6-dragon/ ; https://senseichess.com/2026-world-chess-championship-gukesh-sindarov-game-6 ; https://chessiro.com/gukesh-vs-sindarov/game-6 ; https://luftchess.com/events/fide-world-chess-championship-2026/game-6/gukesh-vs-sindarov ; https://mychess.blog/world-championship-2026-game-6-sindarov-beats-gukesh/ ; https://ramachess.com/world-chess-championship-2026/game-6/ ; https://chessbase.in/news/indian-youngsters-give-their-thoughts-on-gukesh-sindarov-world-championship-2026
- [S7] Jeremy Silman, "Death By Accelerated Dragon": https://www.chess.com/article/view/death-by-accelerated-dragon
- [S8] NSCF, "Attacking the Hyper Accelerated Dragon", with Peter Wells's notes to Wells-Paschall 1998: https://nscfchess.org/attacking-the-hyper-accelerated-dragon/
- [S9] Chess.com forum, early 4.Qxd4: https://www.chess.com/forum/view/chess-openings/hyper-accelerated-dragon-against-early-4qxd4
- [S10] chessmagic5's blog on the same: https://www.chess.com/blog/chessmagic5/hyper-accelerated-dragon-against-ealry-4qxd4
- [S11] ChessPub, 5.Bb5 (Sievers, alumbrado, MNb): https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1073509667
- [S12] ChessPub, 7.Qe4 and the knight's squares (ArKheiN, Swiss_Dragon): https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1355919813/all
- [S13] ChessPub, 2.Nc3 g6 3.d4 (quotes Gawain Jones): http://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1204547904
- [S14] ChessPub, is it playable (Andrew Greet, FightingDragon): https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1193573683/45
- [S15] ChessPub, the 5.Bb5 Nc6 ending: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1130149429
- [S16] Chessable blog, the Accelerated Dragon: https://www.chessable.com/blog/the-accelerated-dragon/
- [S17] Biarien, The Accelerated Dragon part 4: https://www.chess.com/blog/Biarien/the-accelerated-dragon-part-4
- [S18] Wikibooks, 2...g6: https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c5/2._Nf3/2...g6
- [S19] Chess Doctrine: https://chessdoctrine.com/chess-openings/kings-pawn/accelerated-dragon/
- [S20] Theoria: https://theoria.gg/openings/sicilian-defense-hyperaccelerated-dragon/
- [S21] IllCom's public Lichess study: https://lichess.org/study/JYNtexbe/5lVJ65aP
- [S22] Chess.com forum, Accelerated Dragon: https://www.chess.com/forum/view/chess-openings/accelerated-dragon-18
- [S23] Daily Chess forum: https://www.dailychess.com/forum/only-chess/is-the-hyper-accelerated-dragon-unsound.35494/page-5
- [S24] Ris, Hyper Accelerated Dragon vol. 1 (public course page): https://shop.chessbase.com/en/products/ris_hyper_accelerated_dragon_vol_1
- [S25] Panjwani, The Accelerated Dragon (publisher's free excerpt): https://thinkerspublishing.com/wp-content/uploads/2019/08/The-accelerated-dragon-2018-teaser.pdf
- [S26] Chessiverse on recapturing with the queen in 2...d6 lines (contrast only): https://chessiverse.com/resources/openings/chekhover-sicilian
- [S27] Cyrus Lakdawala, The Alekhine Defence: Move by Move (publisher's free sample): https://www.debestezet.nl/catalog/images/PDF/Alekhine%20Def%20MBM%20extract.pdf
- [S28] Herman Grooten, Understanding before Moving 104: https://en.chessbase.com/post/understanding-before-moving-104-play-the-sicilian-6
- [S29] Waleed Naeem, opposite-side castling: https://www.chess.com/blog/OnlineChessTeacher/opposite-side-castling-attacks-how-to-win-the-pawn-storm-race
- [DB] Lichess masters explorer (public API), and each game's link above
- [G] and the practice positions: Lichess games (2025) and Lichess puzzles from the local databases (coach/TOOLS.md); links beside each
