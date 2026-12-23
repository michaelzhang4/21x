# tactics-against-you: White's tricks, seen before they happen

## Where I am (read this first)

- Instruction: 7 lessons in total, four practice positions each, then `chapter.json`, then stop. No more research.
- FINISHED within the cap: lessons 01-07 and `chapter.json`; full `ask check tactics-against-you`: 0 errors, 3 warnings left on purpose (two "hardly
  anyone plays this" reflex moves that carry the point; ...Rfe8 is mentioned in the text of 05).
- `coach/tmp/tactics-against-you/` is NOT emptied: the delete was blocked by a safety check. Nothing in it is needed any more.
- If there's budget later, next in line: "The bishop has left g7", "...e6 or ...e5, and nobody looks at d6" (Nb5), a mixed test ("Is there a puzzle on the board?").
- Pattern ids: before-you-take, open-line-loose-piece, e5-hits-f6, knight-to-d5, queen-runs-out, bishop-sees-f7, one-line.

## 1. Outline (often x costly; every lesson: White's wish, the natural move that fails, a false alarm; same check, section 3)

1. **You're about to take something** 2. **A line to your king is open, and something's loose** (Qa4+, Qd4, Qb3)
3. **Your knight on f6, and nothing stops e5** 4. **A white knight that can reach d5** 5. **Your queen has gone for a walk** (a3, b4)
6. **A white bishop looks at f7** 7. **Your queen and a white bishop on one line** (Nf5, c5)

Left out (other chapters cover part of it): Bh6/h-file (`defend-the-king`), Nb5, Nxc6, Bxf6, rooks on the e-file, a mixed test.

## 2. What costs Black points (real games, both players 1800-2500 unless said; numbers never go into lessons)

Mined from the analysed games in the database: ~35,000 moves by Black after which White could, and did, punish at once.
Sicilian families (Dragon, Maroczy, 4.Qxd4, Alapin, anti-Sicilians, Morra, flank), moves 5-25, 6,247 events, share of all
winning chances lost:

| What White's punishing move was | share | average cost | after Black's |
|---|---|---|---|
| Black had just captured something (all kinds) | 23.7% | 30 | ...Nxe4, ...Nxd4, ...Nxd5, ...Nxe5, ...Bxd5, ...dxe5 |
| White simply takes a piece | 19.3% | 34 | ...Nxd5, ...Nxe4, ...Nxd4, ...Bxc3 |
| any check | 15.4% | 38 | ...Bg4, ...Nf6, ...Be6, ...Qd8, ...e6 |
| something on g6, h6, h7, g7 | 6.3% | 31 | ...f6, ...Qb6, ...h6, ...Bd7 |
| a queen check | 5.7% | 43 | ...Be6, ...Rh8, ...f5, ...Qxc3 |
| a queen move that hits two things | 5.4% | 25 | ...a6, ...Qb6, ...Ne5, ...Nb4 |
| a discovered attack | 5.0% | 30 | ...e5, ...Qb6, ...Ng4, ...Qa5 |
| f- or g-pawn hits a piece | 4.6% | 21 | ...h5, ...f5, ...e5, ...Ne5 |
| a/b/c-pawn hits a piece | 3.3% | 19 | ...b5, ...a5, ...Nb4, ...Qa5 |
| Nd5 (all queens together) | 3.3% | 25 | ...Qc7, ...Qb6, ...Nxe4, ...Ng4 |
| a capture or check on f7 | 2.7% | 38 | ...Bg4, ...h6, ...Na5, ...b5 |
| e4-e5 | 2.6% | 21 | ...d5, ...e5, ...Nf6, ...dxe5 |
| Bxf6 or Bxe7 | 1.8% | 31 | ...h6, ...Rc8, ...d5 |
| rook to the 7th or 8th rank | 1.8% | 34 | ...Nd7, ...Qb6, ...Nxd4 |
| Nxc6 | 1.3% | 24 | ...e5, ...b5, ...d5, ...Nxe4, ...O-O |
| Nb5 | 1.3% | 21 | ...e6, ...e5, ...Qc7 |

Why the piece hung: the capturing piece could be retaken 7.2%; it was already attacked and Black didn't notice 6.6%; moved
into a capture 3.2%; its guard had just left 1.5% (these cost most, 48 on average); a line had just opened 0.9%.
Queen's-pawn games look the same (hanging 18.8%, recaptures 7.3%, king 7.1%, Nb5 2.0%).

Lichess puzzles that arise from these openings with White to solve (10,773): most common first moves Bxg7, Nxc6, Bxf6, Bxf7+, Bg5,
Nxf6, Nd5, Ng5, Nxe7, Nf6+, exf6, e5, Nd6, Nc7, Qa4.

### Positions the player gets (reach.json), with how many go wrong at 1800/2000

- 7.Bc4 Qa5 8.O-O d6 9.f4 Ng4? 10.Nxc6 bxc6: 85/88%, only 10...Qh5! is good.
- 9.Nb3 Qb4? (Dragon, queen a5): 13/14%, a3 traps her.
- 8.Nb3 Qb4 9.Bd3: only ...Nxe4, everything else runs into Bc5.
- 8.Bc4 Qb6 9.Bb3 Nxe4 10.Nd5 Qa5+ 11.c3 Nxd4? 12.Nxe7+ (24/18%); 11...Nf6 12.Nxc6 bxc6? 13.Nxe7+ (40/29%).
- 7.Qd2 O-O 8.O-O-O Ng4 9.Nxc6 bxc6 10.Bd4 e5? (60/64%); ...Bh6! is right.
- 5.Be3 Nf6 6.f3 e5? 7.Nb5; 6...d5 7.exd5 Nxd5? (53/38%).
- Maroczy 9.Qxd4 Nf6 10.O-O-O O-O? 11.e5 (66/56%).
- 4.Qxd4 Nc6 5.Bb5 Bg7? 6.e5 (41/28%); 4...Nf6 5.e5 Nc6 6.Qh4 Nd5? 7.Bc4 (52/48%); 6.Qc3 Ne4 7.Qe3 d5 8.exd6 Nxd6 9.Qc3 f6?
  10.Qb3 Na5 11.Bb5+ (48/45%); 5.Nc3 Nc6 6.Qa4 d6 7.Bg5 Bg7 8.O-O-O O-O? 9.e5 (49/40%); 6.Qa4 Nd5 7.Qe4 Nb6 8.Nc3 Bg7 9.Bf4 d5 10.exd6
  Bf5 11.dxe7 Nxe7? 12.Bb5+ (40/35%).
- 6.Nxc6 bxc6 7.Bc4 Nf6? 8.e5 (30/34%); 7...Qc7 8.Qf3 e6? 9.Bf4 (51/38%).
- Morra: 7.Qb3 e6? 8.Nb5 (95%); 7.Qb3 Na5 8.Bxf7+ Kf8 9.Qd5 e6?? (45/38%, ...Nf6! holds); 6.Bc4 Nf6? 7.e5.
- QGD: 5.Bg5 cxd4 6.Nxd4 e5 7.Bxf6 Qxf6? 8.Nxd5 Qd8 9.Nb5 (65/54%); Exchange with ...c5, 10.dxc5 Bxc5? 11.Bxf6 Qxf6 12.Nxd5 (82/68%).
- London/Jobava 2.Bf4 c5 3.e3 Nc6 4.Nc3 Nf6? 5.Nb5 (35%); Catalan 6...Rb8 7.Ne5 Nxd4? 8.e3 (16/21%).

## 3. The short check (the same words in every lesson)

**What's new? What's loose? What's next?**

- *What's new*: what did White's last move attack, open or leave?
- *What's loose*: which of my pieces and pawns has no guard, or one guard that already has a job?
- *What's next*: I play my move in my head. Which checks, captures and hits does White have then?

Rule: **if one white move touches two of the things on your list, there's a puzzle on the board.** A check alone is harmless. A
loose piece alone is harmless. One move that uses both is a trick. That also explains the false alarms: the check is there, but
nothing is loose; or something is loose, but no forcing move reaches it.

It's the five-second version of the course method's third question ("what does White want?"), not a new method.
Heisman's point: a glance isn't a check. You have to see the actual move and your actual answer to it.

## 4. Real positions by trick (from the mined games)

See the lessons; those used are linked there. The lists came from the analysed Lichess games (the eval before and after each move).

## 5. Sources

- Dan Heisman, "Passive vs Basic Hope Chess", https://www.chess.com/article/view/passive-vs-basic-hope-chess - check the opponent's
  checks, captures and threats *after* your intended move, every move.
- Ward Farnsworth, "The Loose Piece", https://chesstactics.org/introductory-matters/the-elements-of-tactics_a-primer/the-loose-piece/1_3_2_1.html
  - loose = without protection; a piece attacked once and guarded once is nearly as good a target.
- "Seeds of tactical destruction", https://newshutzchess.blogspot.com/2012/06/seeds-of-tactical-destruction.html - list of warning signs.
