# Pawn breaks: research and outline

Progress: 23 Dec 2026. FINISHED (cap of six lessons): 01 ready-or-not (...e5), 02 go-first (...d5), 03 which-comes-first (trade, then break), 04 knock-the-wedge-down (...f6), 05 white-breaks-first (take, push past, leave), 06 the-plan-can-wait (not breaking), chapter.json. Full check: 0 errors, 1 warning (02 practice p1 is meant to look like the lesson). Nothing is open; ideas for more are at the end of this file.

## Facts from the database (games with computer analysis, both players 1800-2500; my script tmp/pawn-breaks/feat.py, 21,300 breaks by Black)

- Share of breaks that cost 8+ points: outnumbered on the square by one 29%, by two 42%, by three 51%; **as many guards as attackers 22%, one more 19%, two more 20%**. So "as many" is enough; extra guards add nothing.
- By break: ...c5 14%, ...d5 15%, ...a4 17%, ...b5 and ...b4 21-22%, ...c4 23%, ...e5 23%, ...e4 26%, ...f5 29%, ...d4 31%, ...f4 32%, ...f6 33%, ...g5 31% (half of them when outnumbered). Breaks in front of your own king go wrong about twice as often as ...c5 and ...d5.
- King castled 21%, in the middle 25%: smaller than people think.
- From reach.json (positions the player gets): breaks are more often missed than mistimed. ...f6 (Alapin), ...c5 (Carlsbad 8.Qc2 Re8 9.Bd3, gap 4), ...d5 (Dragon with 5.Be3, English) are best and played by under a third at 2000.

## The words used in every lesson (keep them the same)

A **break** is a pawn move that hits an enemy pawn (same definition as `read-the-structure`). The question: **now, next, or not?** ("next" = name the one move that's missing.)
The break check: **Count** (their hitters against your guards; as many is enough). **Three replies**: they take, they push past, they leave it alone. **Whose lines?** (who gets to the opened file or diagonal first). **What's left behind?** (the square the pawn no longer guards).

Sources read so far:
- Markos, The Winning Academy 24 (chessbase.com/post/the-winning-academy-24-the-most-suitable-moment-for-a-pawn-break): don't break at the first chance; break at once if your army is better prepared; with more space wait; if you can still improve and they can't, delay. Sokolsky-Botvinnik 1938 (10...Nbd7! not 10...c5; 17...Bh6!! not 17...d4), Giri-Dominguez 2015 (14.e6?! gives lines away), Svidler-Malaniuk 1998 (18.f4 at once).
- Illingworth, A Sour Central Break (chess.com/blog/Illingworth/a-sour-central-break): a good break can come too soon; develop the pieces that support it first (...d5 with the c8 bishop still at home).
- Heisman Q&A (chess.com/article/view/qampa-with-coach-heisman-nov-23-2012): break move = attacks a fixed pawn so that you can open a file next.
- Chess.com forum "Pawn pushing and breaks": break when ahead in development, keep it closed while you catch up.

Candidate positions (from repeated analysed games, tmp/pawn-breaks/repeat2.txt; number = cost):
- London with ...Bd6: 1.d4 Nf6 2.Nf3 d5 3.Bf4 e6 4.e3 Bd6 5.Bg3 c5 6.c3 Nc6 7.Nbd2 O-O 8.Be2 e5? (44), 8...Re8 first (2). The count is one short.
- QGD: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 c6 5.Nf3 Be7 6.e3 O-O 7.Bd3 h6 8.Bxf6 Bxf6 9.O-O Nd7 10.Rc1: ...e5 (10), but 10...dxc4 11.Bxc4 and now ...e5 or ...c5 (0).
- Maroczy with ...e6, ...Nge7: 6.Be3 e6 7.Be2 Nge7 8.Nc3 O-O 9.O-O d5 (0), a6 (13), d6 (15). Also 6.Be3 Nf6 7.Nc3 O-O 8.Be2 e6 9.O-O d5 (0).
- Carlsbad with f3: ...c5 (17-21), ...b5 (0) after ...a5/Ne6/g6.
- Colle 9.e4 (White breaks): ...d4 (18), ...Qc7 (0).
- QGD Bf4 9.Qc2: ...d4 (11), ...Qa5 (0).

## Outline (most useful first; status in brackets)

| # | file | break | idea | verdict |
|---|------|-------|------|---------|
| 1 | 01-ready-or-not | ...e5, Colle and London | the break check: same set-up, one bishop on g3 makes the difference | now / not yet |
| 2 | 02-one-guard-short | ...d5, English and Dragon | ...Be6 adds the missing guard | next |
| 3 | 03-take-one-off | ...e5 and ...c5, London and QGD | the count is also fixed by trading a hitter: ...Bxg3, ...dxc4 | next |
| 4 | 04-b5-against-c4 | ...b5, Maroczy and English | second guard, then who owns the lines | next, then follow the game |
| 5 | 05-they-break-first | White's e4, e5 | take, push past, or leave it? | reply to a break |
| 6 | 06-leave-it-there | tension c4/d5, c5/d4 | not breaking or taking | NOT |
| 7 | 07-in-front-of-your-king | ...f5, KIA and Closed Sicilian | what the pawn leaves behind: ...h6 first | next / NOT |
| 8 | 08-knock-the-wedge-down | ...f6 | count e5, then look at e6 | now / next |
| 9 | 09-whose-lines | ...c5 in the Carlsbad | count is right, lines are White's | NOT |
| 10 | 10-the-threat-is-enough | ...b5 or ...d5 held back | improve first, they're tied | NOT |
| 11 | 11-a-hook-on-the-edge | ...a5-a4 | provoke b3 first | next |
| 12 | 12-a-pawn-for-the-break | ...b5 / ...e4 as a gift | what the pawn buys | now |
| 13 | 13-stop-it-or-let-it-come | White's d4-d5 | make it bad | White's break |

How to find pairs: tmp/pawn-breaks/showpairs.py <families> <square> count|all <n> (real games where one move made the break work).


## Timing pairs for more lessons (stored evaluations of real games: the break now, and after one more move)
[12] 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.Nc3 Be7 5.Bf4 O-O 6.e3 b6 7.cxd5 Nxd5 8.Nxd5 Qxd5 9.Be2 | now ...c5 costs 32 (1x) | ...Ba6 (4x) then O-O (10x) ...c5 costs 0 (7 g, 6 an)
[5] 1.d4 Nf6 2.Nf3 d5 3.Bf4 e6 4.e3 Bd6 5.Bg3 c5 6.c3 Nc6 7.Nbd2 O-O 8.Be2 | now ...e5 costs 44 (1x) | ...Re8 (2x) then Rc1 (1x) ...e5 costs 1 (1 g, 1 an)
[98] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.Nc3 Be7 5.Bf4 O-O 6.e3 c5 7.dxc5 Bxc5 8.a3 Nc6 9.Qc2 | now ...d4 costs 11 (2x) | ...Qa5 (67x) then Be2 (11x) ...d4 costs 0 (4 g, 3 an)
[98] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.Nc3 Be7 5.Bf4 O-O 6.e3 c5 7.dxc5 Bxc5 8.a3 Nc6 9.Qc2 | now ...d4 costs 11 (2x) | ...Re8 (21x) then Bg5 (16x) ...d4 costs 2 (9 g, 4 an)
[98] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.Nc3 Be7 5.Bf4 O-O 6.e3 c5 7.dxc5 Bxc5 8.a3 Nc6 9.Qc2 | now ...d4 costs 11 (2x) | ...Re8 (21x) then Bg3 (2x) ...d4 costs 0 (1 g, 1 an)
[174] 1.d4 Nf6 2.c4 e6 3.Nc3 d5 4.cxd5 exd5 5.Bg5 Nbd7 6.Qc2 Be7 7.e3 h6 8.Bh4 O-O 9.Bd3 c6 10.Nge2 Re8 11.O-O | now ...c5 costs 8 (2x) | ...a6 (3x) then f3 (6x) ...c5 costs 2 (5 g, 1 an)
[19] 1.c4 e6 2.d4 Nf6 3.Nf3 d5 4.g3 Be7 5.Bg2 c6 6.O-O O-O 7.Qc2 Nbd7 8.Nbd2 b6 9.e4 dxe4 10.Nxe4 | now ...c5 costs 14 (1x) | ...Bb7 (9x) then Bf4 (19x) ...c5 costs 0 (26 g, 1 an)
[55] 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.Nc3 Bb4 5.cxd5 exd5 6.Bg5 h6 7.Bh4 O-O 8.e3 Bf5 9.Be2 | now ...c5 costs 10 (1x) | ...Nbd7 (52x) then Qb3 (73x) ...c5 costs 2 (8 g, 5 an)
[10] 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.Bb5 O-O 8.O-O | now ...d5 costs 16 (1x) | ...a6 (8x) then Bd3 (4x) ...d5 costs 0 (2 g, 1 an)
[13] 1.d4 d5 2.Bf4 e6 3.e3 c5 4.c3 cxd4 5.exd4 Nc6 6.Nf3 Nf6 7.Bd3 Bd6 8.Bxd6 Qxd6 9.Nbd2 | now ...e5 costs 14 (1x) | ...O-O (12x) then O-O (126x) ...e5 costs 0 (62 g, 11 an)
[13] 1.d4 d5 2.Bf4 e6 3.e3 c5 4.c3 cxd4 5.exd4 Nc6 6.Nf3 Nf6 7.Bd3 Bd6 8.Bxd6 Qxd6 9.Nbd2 | now ...e5 costs 14 (1x) | ...O-O (12x) then h3 (2x) ...e5 costs 2 (5 g, 3 an)
[340] 1.d4 d5 2.Nf3 Nf6 3.c4 e6 4.Qc2 Be7 5.g3 O-O 6.Bg2 c6 7.O-O | now ...b5 costs 6 (2x) | ...a5 (9x) then Rd1 (65x) ...b5 costs 2 (5 g, 1 an)
[256] 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 Nc6 8.Qd2 | now ...d5 costs 6 (4x) | ...O-O (202x) then O-O-O (4220x) ...d5 costs 0 (2390 g, 343 an)
[256] 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 Nc6 8.Qd2 | now ...d5 costs 6 (4x) | ...O-O (202x) then h4 (53x) ...d5 costs 2 (19 g, 4 an)
[256] 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 Nc6 8.Qd2 | now ...d5 costs 6 (4x) | ...a6 (7x) then Be2 (4x) ...d5 costs 0 (1 g, 1 an)
[18] 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 h6 6.Bh4 O-O 7.Nf3 b6 8.cxd5 Nxd5 9.Bxe7 Qxe7 10.Nxd5 exd5 11.Rc1 | now ...c5 costs 12 (2x) | ...Be6 (15x) then Qa4 (28x) ...c5 costs 0 (34 g, 5 an)
[18] 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 h6 6.Bh4 O-O 7.Nf3 b6 8.cxd5 Nxd5 9.Bxe7 Qxe7 10.Nxd5 exd5 11.Rc1 | now ...c5 costs 12 (2x) | ...Be6 (15x) then Bd3 (18x) ...c5 costs 0 (26 g, 6 an)
[18] 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 h6 6.Bh4 O-O 7.Nf3 b6 8.cxd5 Nxd5 9.Bxe7 Qxe7 10.Nxd5 exd5 11.Rc1 | now ...c5 costs 12 (2x) | ...Be6 (15x) then Be2 (12x) ...c5 costs 0 (14 g, 3 an)
[18] 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 h6 6.Bh4 O-O 7.Nf3 b6 8.cxd5 Nxd5 9.Bxe7 Qxe7 10.Nxd5 exd5 11.Rc1 | now ...c5 costs 12 (2x) | ...Be6 (15x) then Qb3 (2x) ...c5 costs 2 (8 g, 1 an)
[37] 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 c6 5.Nf3 Be7 6.e3 O-O 7.Bd3 h6 8.Bxf6 Bxf6 9.O-O Nd7 10.Rc1 | now ...e5 costs 10 (1x) | ...dxc4 (26x) then Bxc4 (89x) ...e5 costs 1 (96 g, 21 an)
[237] 1.e4 g6 2.Nf3 Bg7 3.d4 c5 4.Nc3 cxd4 5.Nxd4 Nc6 6.Be3 Nf6 7.f3 | now ...d5 costs 6 (8x) | ...O-O (207x) then Qd2 (1268x) ...d5 costs 0 (1150 g, 153 an)
[237] 1.e4 g6 2.Nf3 Bg7 3.d4 c5 4.Nc3 cxd4 5.Nxd4 Nc6 6.Be3 Nf6 7.f3 | now ...d5 costs 6 (8x) | ...O-O (207x) then Bc4 (476x) ...d5 costs 1 (31 g, 7 an)
[237] 1.e4 g6 2.Nf3 Bg7 3.d4 c5 4.Nc3 cxd4 5.Nxd4 Nc6 6.Be3 Nf6 7.f3 | now ...d5 costs 6 (8x) | ...O-O (207x) then Be2 (80x) ...d5 costs 0 (80 g, 20 an)
[237] 1.e4 g6 2.Nf3 Bg7 3.d4 c5 4.Nc3 cxd4 5.Nxd4 Nc6 6.Be3 Nf6 7.f3 | now ...d5 costs 6 (8x) | ...O-O (207x) then Nb3 (60x) ...d5 costs 0 (11 g, 4 an)
[80] 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.g4 | now ...d5 costs 7 (2x) | ...Be6 (47x) then h4 (53x) ...d5 costs 0 (21 g, 1 an)
[80] 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Be3 Bg7 7.f3 O-O 8.Qd2 Nc6 9.g4 | now ...d5 costs 7 (2x) | ...Be6 (47x) then Be2 (9x) ...d5 costs 0 (2 g, 2 an)
[41] 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Nxc6 bxc6 8.e5 Ng8 9.f4 | now ...d6 costs 8 (1x) | ...Nh6 (30x) then Qd2 (69x) ...d6 costs 1 (7 g, 3 an)
[41] 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Nxc6 bxc6 8.e5 Ng8 9.f4 | now ...d6 costs 8 (1x) | ...Nh6 (30x) then Bd3 (25x) ...d6 costs 2 (5 g, 1 an)
[124] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.Nc3 Be7 5.Bf4 O-O 6.e3 Nbd7 7.c5 | now ...b6 costs 6 (4x) | ...c6 (51x) then Bd3 (146x) ...b6 costs 1 (98 g, 30 an)
[124] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.Nc3 Be7 5.Bf4 O-O 6.e3 Nbd7 7.c5 | now ...b6 costs 6 (4x) | ...c6 (51x) then h3 (110x) ...b6 costs 0 (140 g, 30 an)
[124] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.Nc3 Be7 5.Bf4 O-O 6.e3 Nbd7 7.c5 | now ...b6 costs 6 (4x) | ...c6 (51x) then b4 (90x) ...b6 costs 0 (50 g, 17 an)
[124] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.Nc3 Be7 5.Bf4 O-O 6.e3 Nbd7 7.c5 | now ...b6 costs 6 (4x) | ...c6 (51x) then Be2 (8x) ...b6 costs 0 (6 g, 1 an)
[124] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.Nc3 Be7 5.Bf4 O-O 6.e3 Nbd7 7.c5 | now ...b6 costs 6 (4x) | ...Nh5 (46x) then Bd3 (159x) ...b6 costs 1 (5 g, 2 an)
[17] 1.d4 d5 2.Nc3 Nf6 3.Bf4 Bf5 4.f3 e6 5.g4 Bg6 6.h4 h5 7.g5 Nfd7 8.e3 | now ...c5 costs 10 (3x) | ...Bb4 (4x) then Bd3 (30x) ...c5 costs 1 (3 g, 1 an)
[35] 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d4 O-O 6.c4 dxc4 7.Qc2 b5 8.a4 b4 9.Nbd2 | now ...c5 costs 8 (1x) | ...Bb7 (32x) then Nxc4 (123x) ...c5 costs 0 (67 g, 30 an)
[35] 1.Nf3 d5 2.g3 Nf6 3.Bg2 e6 4.O-O Be7 5.d4 O-O 6.c4 dxc4 7.Qc2 b5 8.a4 b4 9.Nbd2 | now ...c5 costs 8 (1x) | ...Bb7 (32x) then Rd1 (5x) ...c5 costs 2 (3 g, 1 an)
[44] 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Qd2 | now ...d5 costs 8 (3x) | ...O-O (30x) then f3 (120x) ...d5 costs 0 (1150 g, 153 an)
[44] 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Qd2 | now ...d5 costs 8 (3x) | ...O-O (30x) then Be2 (24x) ...d5 costs 0 (205 g, 24 an)
[30] 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Nde2 Nf6 7.g3 | now ...d5 costs 8 (1x) | ...O-O (15x) then a4 (1x) ...d5 costs 2 (1 g, 1 an)
[12] 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.g3 dxc4 5.Bg2 c6 6.a4 Bb4+ 7.Bd2 a5 8.Qc2 | now ...b5 costs 10 (1x) | ...Bxd2+ (2x) then Qxd2 (7x) ...b5 costs 0 (73 g, 40 an)
[55] 1.Nf3 d5 2.c4 e6 3.g3 Nf6 4.d4 Bd6 5.Bg2 O-O 6.b3 Nc6 7.O-O | now ...e5 costs 6 (1x) | ...dxc4 (44x) then bxc4 (258x) ...e5 costs 0 (255 g, 72 an)
[55] 1.Nf3 d5 2.c4 e6 3.g3 Nf6 4.d4 Bd6 5.Bg2 O-O 6.b3 Nc6 7.O-O | now ...e5 costs 6 (1x) | ...Re8 (2x) then Nbd2 (1x) ...e5 costs 0 (9 g, 1 an)
[25] 1.c4 c5 2.g3 g6 3.Bg2 Bg7 4.Nc3 Nc6 5.e3 Nf6 6.Nge2 O-O 7.O-O | now ...d5 costs 8 (1x) | ...e6 (2x) then b3 (34x) ...d5 costs 0 (26 g, 4 an)
[25] 1.c4 c5 2.g3 g6 3.Bg2 Bg7 4.Nc3 Nc6 5.e3 Nf6 6.Nge2 O-O 7.O-O | now ...d5 costs 8 (1x) | ...e6 (2x) then a3 (9x) ...d5 costs 0 (10 g, 1 an)
[25] 1.c4 c5 2.g3 g6 3.Bg2 Bg7 4.Nc3 Nc6 5.e3 Nf6 6.Nge2 O-O 7.O-O | now ...d5 costs 8 (1x) | ...e6 (2x) then d3 (9x) ...d5 costs 0 (22 g, 4 an)
[25] 1.c4 c5 2.g3 g6 3.Bg2 Bg7 4.Nc3 Nc6 5.e3 Nf6 6.Nge2 O-O 7.O-O | now ...d5 costs 8 (1x) | ...e6 (2x) then h3 (4x) ...d5 costs 0 (5 g, 1 an)
[15] 1.d4 Nf6 2.Nf3 d5 3.e3 e6 4.c4 c6 5.Nc3 Bd6 6.Be2 O-O 7.O-O Re8 8.b3 Nbd7 9.Bb2 | now ...e5 costs 9 (1x) | ...dxc4 (5x) then bxc4 (14x) ...e5 costs 0 (13 g, 3 an)
[34] 1.e4 c5 2.Nc3 Nc6 3.Nf3 g6 4.d4 cxd4 5.Nxd4 Bg7 6.Nxc6 bxc6 7.Bd3 | now ...d5 costs 7 (3x) | ...e6 (7x) then O-O (34x) ...d5 costs 2 (8 g, 2 an)
[34] 1.e4 c5 2.Nc3 Nc6 3.Nf3 g6 4.d4 cxd4 5.Nxd4 Bg7 6.Nxc6 bxc6 7.Bd3 | now ...d5 costs 7 (3x) | ...e6 (7x) then Bd2 (6x) ...d5 costs 2 (6 g, 3 an)
[34] 1.e4 c5 2.Nc3 Nc6 3.Nf3 g6 4.d4 cxd4 5.Nxd4 Bg7 6.Nxc6 bxc6 7.Bd3 | now ...d5 costs 7 (3x) | ...e6 (7x) then Be3 (5x) ...d5 costs 0 (4 g, 1 an)
[34] 1.e4 c5 2.Nc3 Nc6 3.Nf3 g6 4.d4 cxd4 5.Nxd4 Bg7 6.Nxc6 bxc6 7.Bd3 | now ...d5 costs 7 (3x) | ...Nf6 (10x) then Be3 (5x) ...d5 costs 0 (3 g, 1 an)
[21] 1.d4 e6 2.c4 d5 3.Nf3 Nf6 4.g3 c6 5.Bg2 Be7 6.O-O Nbd7 7.Qc2 | now ...c5 costs 8 (1x) | ...O-O (14x) then Nbd2 (857x) ...c5 costs 0 (16 g, 3 an)
[24] 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.Nc3 Be7 5.Bg5 O-O 6.e3 b6 7.cxd5 exd5 8.Bd3 | now ...c5 costs 7 (3x) | ...h6 (3x) then Bh4 (13x) ...c5 costs 1 (11 g, 3 an)
[24] 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.Nc3 Be7 5.Bg5 O-O 6.e3 b6 7.cxd5 exd5 8.Bd3 | now ...c5 costs 7 (3x) | ...h6 (3x) then Bf4 (3x) ...c5 costs 0 (5 g, 2 an)
[24] 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.Nc3 Be7 5.Bg5 O-O 6.e3 b6 7.cxd5 exd5 8.Bd3 | now ...c5 costs 7 (3x) | ...Nbd7 (4x) then Rc1 (1x) ...c5 costs 0 (3 g, 1 an)
[5] 1.d4 d5 2.Nf3 Nf6 3.Bf4 Bf5 4.e3 e6 5.Bd3 Bg6 6.O-O Bd6 7.Ne5 | now ...c5 costs 11 (1x) | ...O-O (2x) then Nd2 (4x) ...c5 costs 0 (3 g, 1 an)
[12] 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.g3 Bb4+ 5.Bd2 Be7 6.Bg2 O-O 7.O-O Nbd7 8.Qc2 c6 9.Rd1 b6 10.Bf4 Ba6 11.b3 Rc8 12.Nc3 | now ...c5 costs 7 (1x) | ...dxc4 (4x) then Nd2 (4x) ...c5 costs 2 (2 g, 1 an)
[11] 1.d4 d5 2.Nf3 Nf6 3.c4 e6 4.g3 Be7 5.Bg2 O-O 6.O-O b6 7.cxd5 exd5 8.Nc3 Bb7 9.Ne5 | now ...c5 costs 7 (3x) | ...Na6 (3x) then Bf4 (13x) ...c5 costs 0 (12 g, 1 an)
[11] 1.d4 d5 2.Nf3 Nf6 3.c4 e6 4.g3 Be7 5.Bg2 O-O 6.O-O b6 7.cxd5 exd5 8.Nc3 Bb7 9.Ne5 | now ...c5 costs 7 (3x) | ...Na6 (3x) then Qa4 (10x) ...c5 costs 0 (4 g, 1 an)
[11] 1.d4 d5 2.Nf3 Nf6 3.c4 e6 4.g3 Be7 5.Bg2 O-O 6.O-O b6 7.cxd5 exd5 8.Nc3 Bb7 9.Ne5 | now ...c5 costs 7 (3x) | ...Na6 (3x) then Bg5 (6x) ...c5 costs 0 (2 g, 1 an)
[6] 1.e4 c5 2.Nc3 g6 3.Nf3 Bg7 4.d4 cxd4 5.Nxd4 Nc6 6.Be3 Nf6 7.f3 O-O 8.g4 | now ...d5 costs 8 (1x) | ...Qb6 (4x) then Rb1 (10x) ...d5 costs 0 (2 g, 1 an)
[13] 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.g3 Be7 5.Bg2 O-O 6.O-O Nbd7 7.Qc2 c6 8.Rd1 b6 9.b3 Bb7 10.Nc3 Rc8 11.e4 | now ...c5 costs 6 (4x) | ...dxe4 (8x) then Nxe4 (67x) ...c5 costs 0 (26 g, 1 an)
[13] 1.d4 Nf6 2.c4 e6 3.Nf3 d5 4.g3 Be7 5.Bg2 O-O 6.O-O Nbd7 7.Qc2 c6 8.Rd1 b6 9.b3 Bb7 10.Nc3 Rc8 11.e4 | now ...c5 costs 6 (4x) | ...dxe4 (8x) then Ne5 (1x) ...c5 costs 0 (1 g, 1 an)
[5] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.g3 Bb4+ 5.Bd2 Be7 6.Bg2 O-O 7.O-O c6 8.Qc2 b6 9.Rd1 Nbd7 10.b3 Bb7 11.Nc3 Rc8 12.e4 | now ...c5 costs 9 (1x) | ...dxe4 (3x) then Nxe4 (21x) ...c5 costs 0 (13 g, 1 an)
[5] 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.g3 Bb4+ 5.Bd2 Be7 6.Bg2 O-O 7.O-O c6 8.Qc2 b6 9.Rd1 Nbd7 10.b3 Bb7 11.Nc3 Rc8 12.e4 | now ...c5 costs 9 (1x) | ...dxe4 (3x) then Ng5 (2x) ...c5 costs 0 (2 g, 1 an)
[8] 1.d4 d5 2.Bf4 Nf6 3.e3 c5 4.dxc5 e6 5.b4 a5 6.c3 Bd7 7.Nd2 | now ...b6 costs 6 (1x) | ...axb4 (7x) then cxb4 (23x) ...b6 costs 0 (46 g, 12 an)
[9] 1.e4 c5 2.Nc3 Nc6 3.g3 g6 4.Bg2 Bg7 5.f4 e5 6.d3 d6 7.Nf3 Nge7 8.O-O | now ...f5 costs 6 (1x) | ...O-O (4x) then h3 (32x) ...f5 costs 2 (12 g, 1 an)
67

## Not made because of the cap of six
- Lessons of their own for ...b5, ...a5-a4, ...f5 and ...c5 in the QGD (they're only in practice positions and the maps now).
- Good questions left over: QGD 5.Bf4 with 9.Qc2 (...d4 is tempting, ...Qa5 first); Maroczy 12.Qd3 (...b5 or ...Bc6); QGD Tartakower-type 11.Rc1 (...Be6, then ...c5).
