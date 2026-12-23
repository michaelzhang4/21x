# tactics-you-play: Black's shots, known by their build-up

## Where I am (read this first)

- **New cap from the manager (23 Dec): 6 lessons in all, most frequent motifs first, 4 practice positions each, then `chapter.json`, then stop.**
  Final list: 1 long diagonal, 2 quiet queen move with two targets, 3 knight forks, 4 a pawn hits two pieces, 5 guard taken away, 6 c-file.
  The other motifs of the outline (in-between move, ...Nxe4, trapped pieces, ...Nxd4, ...Ng4, ...d5) are only touched on inside these six.
- **Finished (23 Dec).** Six lessons and `chapter.json`; the last full `ask check tactics-you-play` had 0 errors and 0 warnings. Temp files deleted.
- If someone wants to go on: outline items 7-13 below aren't written (in-between move, ...Nxe4, trapped pieces, ...Nxd4, ...Ng4, ...d5, mixed test).
  Section 4 lists real games for each of them. Good fails, all checked: C7X2FRAq (Catalan, 14...Nxd4?), aqrnl1pf (used), 7GlD7wG1 (used).
- Move orders that differ from the trainer: lessons 1, 3 and 6 use Maroczy games where Black keeps the g7 bishop; the trainer trades it with 8...Bxd4.

## 1. Outline (order = how often it turns up)

Every lesson has the same skeleton: a quiet-looking position ("which ingredients are here, and what's missing?"), the moment the
shot is on, the calm move that keeps what you won, and one where it looks on but fails for a reason you can see beforehand.
Words used in all of them: **target, line, tempo** (what's loose; what's in the way; the move White has to answer). Two of the three
are there? The third one is your plan. Then the check: count the forcing moves, and look for White's move in between.

1. Long diagonal: something of yours stands between the g7 bishop and something loose (d4, c3, b2, e5, a1)
2. A quiet queen move with two targets (...Qa5, ...Qb6, ...Qb4, ...Qa3, ...Qc5, ...Qh4+)
3. Knight forks: from which square, and who guards that square (f3, c2, d3, e3, e2)
4. A pawn hits two pieces (...e5, ...d5, ...d4, ...e4, ...b4)
5. Take the guard away / the guard with two jobs
6. The c-file: ...Rxc3, the pinned c-piece, c2
7. The move in between
8. ...Nxe4: three versions of one small combination
9. No squares left: the queen, the b3 bishop, the b3 knight
10. ...Nxd4: what does the piece that takes back leave behind?
11. ...Ng4: e3, f2, h2
12. ...d5 as a shot
13. Is there a shot? (mixed; some yes, some no)

## 2. How often (numbers never go into lessons)

Lichess puzzles from these structures with Black to solve, rating 1000-2600, move 34 or earlier: 19,385 from Sicilians and flank openings
with ...g6, 37,066 from 1.d4 d5. Share of puzzles in which the motif is part of the solution (they overlap), and median rating
(all puzzles: 1568 and 1537).

| Motif | ...g6 Sicilians | median | 1.d4 d5 |
|---|---|---|---|
| long diagonal (opened, or bishop takes along it) | 14.8% | 1587 | 1.5% |
| knight fork (two targets) | 12.9% | 1504 | 11.9% |
| quiet queen move with two targets | 10.3% | 1394 | 9.7% |
| discovered attack (any) | 8.2% | 1534 | 8.4% |
| pin | 7.5% | 1604 | 6.7% |
| a pawn hits a piece | 5.9% | 1679 | 5.9% |
| guard removed, overloaded, blocked | 4.9% | 1607 | 5.1% |
| rook takes on the c-file | 3.6% | 1684 | 3.2% |
| in-between move | 3.3% | 1581 | 2.9% |
| pawn fork | 2.8% | 1560 | 3.1% |
| ...Nxe4 | 2.7% (open Dragon 3.4%) | 1680 | 1.3% |
| queen trapped | 2.2% | 1630 | 3.0% |
| ...Nxd4 first | 2.0% (3.0% open, 5.7% Alapin) | 1641 | 1.3% |
| ...Ng4 | 1.8% | 1638 | 1.1% |
| bishop or knight trapped | 1.1% | 1670 | 1.2% |
| ...e5 / ...d5 as first move | 0.7% / 0.5% | 1703 / 1806 | 0.6% / - |
| ...Rxc3 | 0.5% | 1821 | 0.1% |
| back rank | 0.5% | 1139 | 0.3% |

Knight forks by square: f3 3.6%, e2 1.0, e3 1.0, c3 0.9, c2 0.8, f2 0.8, d3 0.7, b3 0.6. In 1.d4 d5: c2 1.8, d3 1.5, f3 1.4.

Analysed real games (list of games: the mirror chapter's `fam.npz`), White gives away 11+ points of winning chances, moves 5-30:
27,439 slips. Black punished at once in 57% (rated 1500-1900), 58% (1900-2100), 62% (2100-2300), 66% (2300+); gave back 9+ points
in 35 / 34 / 31 / 26%. **A third of White's presents are handed back.** Kinds of punishing move: a pawn hits a piece 9.8% (after e4, Ng5,
f4, g4, Be3; squares d4, e5, e4, d5, c4), takes a loose piece 10.2%, knight fork 3.4%, queen with two targets 1.4%, rook takes on the c-file 1.3%,
...e5 1.2%, ...Nxd4 1.2%, ...Nxe4 1.1%, ...Ng4 1.0%, ...d5 0.7%.

### Positions the player gets where people miss Black's shot (reach.json)

Owned by the opening chapters (name them, don't reuse): 8.f3 Qb4, 8.Qd2 Nxe4, 8.Nb3 Qb4, 9.f4 Ng4, 9.Bb3 Ng4 10.Nxc6 bxc6 (dragon-attack); 8...d5 9.exd5
Nxd5 ... Qxg2 (dragon-quiet); 5.e5 Nc6 6.Qc3 Ne4 ... 9...e5 (queen-d4); 5.Bg5 cxd4 6.Nxd4 e5 7.Nf3 d4 8.Ne4 Nxe4 (qgd).
Free, as far as I can see: 7.Qd2 O-O 8.O-O-O Ng4 9.Nxc6 bxc6 10.Bd4 Bh6; 7.f3 O-O 8.Qd2 d5 9.O-O-O dxe4 10.Nxe4 Nxe4 11.fxe4 Bxd4; 4.Qxd4 Nf6 5.e5 Nc6 6.Qe3 Ng4 7.Qf4 Bh6;
5.Be3 Nf6 6.Bd3 O-O 7.O-O d5; 4.Bg5 dxc4 5.e4 b5 6.Nxb5 Bb7 7.f3 c6 8.Nc3 Be7 9.Bxc4 Nxe4; 2.d4 cxd4 3.c3 dxc3 ... 9.Rd1 Bg4 10.e5 Nxe5.

## 3. Ideas from teachers

- Ward Farnsworth, chesstactics.org: a discovered attack needs an *attacker*, a *masker* and a *target*; when one is missing, ask which
  exchange or forcing move supplies it. Strategy is getting the weapons ready. Loose piece: https://www.chesstactics.org/introductory-matters/the-elements-of-tactics_a-primer/the-loose-piece/1_3_2_1.html ,
  strategy and tactics: https://www.chesstactics.org/introductory-matters/the-elements-of-tactics_a-primer/strategy-vs-tactics/1_3_4_1.html , building knight discoveries:
  https://www.chesstactics.org/the-discovered-attack/knight-discoveries/building-knight-discoveries/3_3_3_1.html
- Dan Heisman's "seeds of tactical destruction" (list at https://newshutzchess.blogspot.com/2012/06/seeds-of-tactical-destruction.html): loose pieces, pieces in a line, overworked pieces, pieces
  with few squares, a king without cover. They tell you *when to look*.

## 4. Real games with the build-up (Lichess ids; the shot was found; `lichess.org/game/<id>`)

Long diagonal: M2wID9aY (World Junior, Maroczy 14.b3 a6 15.Rac1 b5 16.cxb5 axb5 17.Qxb5 Nxe4!), a94N6Y8P (World Blitz 2022, 16...a5 17.Qb5 Nxe4), 7ipA4vqj (English 11...Qa5
12.b3 Ng4!), xQDl5lI4 (15.b3 .. 16.Kh1 Ng4), uCZKiY03 (17.Bd3 Bxd4), dU1ursQ2 (14.Ng5 Bxd4+), Zr9hhHnh (9.Bd3 Nxd4 .. Bxa1), zhMrZnX9 and four more: 7.f3 O-O 8.Qd2 d5 9.O-O-O dxe4 10.Nxe4 Nxe4
11.fxe4 Bxd4! 12.Bxd4 Bg4 (reach.json: nobody plays ...Bxd4).
Queen forks: P8EWkerJ (8.f3 Qb6 9.Na4 Qd8 10.Nxc6 dxc6 11.e5 Qa5+), tPCLJ2pj (11.Bc4 Qa5 12.O-O Qb4), t3HSvPft (8.Bc4 Qb6 9.Nce2 Qb4+), yFHgVakW (11.Bb5+ Kf8 12.d3 Qa5+), T11zF45i (QGD ..Qb4+), rWS60hoC
(14.f4 Bxc3 15.bxc3 Qa3+), kneML3Vp (13.Nb3 Qe4+), GmV9D3u1.
Knight forks: fivziV12 (17...Nc6 18.Ne3 Ne5 19.O-O-O Nd3+), jenKSB5n (17.Bd3 Bxh3 18.gxh3 Nf3+), j8mZuUZW (15...Ne5 16.Qf4 Nd3), VJG3bRkY, VAk1JCJI (14...Nce5 15.Bd4 Nxf3+), thN7WzG3 (15...Nc5 16.Qe3 Nd3+), cEujVd9h
(..Ncb4-c2xe3), mx0NQmLs (17.Rc1 Nb4 18.Qf4 Nd3), OtLm5mhe, 7t6gZDFY, YyY4CKKY (..Nc4-b2).
Pawn forks: ...d4 against c3+e3: OveWmTDP, H8A36QMv, GgPFlFXC, BjXWvWrC, d1CfUyfX, ocuBfV7E. ...e4 against d3+f3: voDqGqkU, K0iSO7F7, HA9ldeRX, kOsudvNe. ...f6 against e5+g5: aDwFjiM5, V4x3o5G7, tjn8nWNB, hLzyduZy, wZhVxWLg.
...e5 against d4+f4: uKvWS7GW, xSCVwEj4. ...d5: ffEw8ofm, dyHcM5K9, klA7aV5S.
c-file: N8YfLwPz (14.a3 b5 15.b4 Qd8 16.cxb5 axb5 17.Bxb5 Rxc3 18.Bxc3 Qb6+), aU7UZFUG (13.b3 a6 14.f3 b5 15.cxb5 Rxc3), MIRAFyXK (16.Bxb5 Rxc3 17.Qxc3 Nxe4 18.Qc2 Qa5+), mdKwIJ4J (12...Nbxd5 13.Nxd5 Nxd5
14.Rd1 Rxc4 15.Qxc4 Nxe3).
...Nxe4: p20nVgma (11.Qd2 Nxd4 12.Bxd4 Nxe4! 13.Nxe4 Qxd2 14.Nxd2 Bxd4), lSRAygKP, fcble2DF, AslFepv9, vzZkMOVJ, Qwg4a6nh, eg0XTqrK (fork trick), JgXr9hGF, FHy9fRba, dkRCnIXb.
...Ng4: 5D2tmInL (13...h5 14.Qe2 Ng4), kWemgiMQ, sqSDHeYG and FdzlF8PF (g4 Nxg4), LcOmcxoF, nV08ynJW, 2FHWfQvM.
...Nxd4: 3VOlBDTR, cFP64ANv (11.O-O-O Nxd4 .. Qxa2), zV2XhBBn, 1QlYuVQ5, 6otKTS4L, MAyJlhY4.
...d5: YCN4zAXm (8.g4 d5), against Bc4: 0VghBlGH, Gt5VxFYM, wf5FpQlc, DWrv9kSZ, ahGG8c6n; hBu8Jq7i, T6nF8lki.
