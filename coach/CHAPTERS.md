# Chapters

Each chapter has one author, who owns `coach/lessons/<id>/` and `coach/research/<id>.md` and nothing
else. Stay inside your scope; where a neighbour covers something, leave it to them. Shares are how
often the player meets the line as Black against 1800-2500 opponents (see `ask reach`).

In `reach.json`, `eval` and `lines[].v` are centipawns from White's side; `loss` is in percentage
points of winning chances.

The opening is where a lesson *starts*; the plans it teaches should reach well into the middlegame
(moves 10-25), because that's where the player is lost. Use `ask human` to see where games really go.

## Openings (what you do in the positions you get)

| # | id | Scope |
|---|---|---|
| 1 | `dragon-attack` | Open Sicilian, 5.Nc3 Nc6 6.Be3 Nf6 with **7.Bc4 or 7.f3**: White attacks. Your ...Qa5, ...O-O, ...d5 in one go, the race against opposite-side castling, when White castles short with Bc4 (~9%) |
| 2 | `dragon-quiet` | Open Sicilian, **quiet set-ups**: Be2, h3, g3, short castling, f4; and 6.Nxc6 bxc6 with e5. Queenside pressure, ...Na5-c4, ...a5-a4, ...d5 breaks, life after ...bxc6 |
| 3 | `maroczy` | **Maroczy Bind**: c4+e4 against ...g6, from any move order (5.c4, 3.c4, 1.c4 or 1.Nf3 transposing), including 6.Be3 d6 7.Nc3 Nxd4 8.Bxd4 Bxd4 9.Qxd4 Nf6 |
| 4 | `queen-d4` | **4.Qxd4 Nf6** (5.e5, 5.Nc3, 5.Bb5) and 2.Nc3 g6 3.d4 cxd4 4.Qxd4: the early queen, tempo play, e5 pushes |
| 5 | `alapin` | **c3 systems**: 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 (6.e5 a6 and 6.exd5) and 2.c3 Nf6 3.e5 Nd5. Fighting a big centre, the e5 wedge, the isolated d-pawn (~9%) |
| 6 | `anti-sicilians-attack` | White aims at your king without d4: **Bc4 systems, Grand Prix (f4), 2.Nc3 with f4**, Bowdler, Ng5/Qf3/Qe1-h4 ideas (~13%) |
| 7 | `closed-and-flank` | Slow g3 games: **Closed Sicilian, King's Indian Attack, Symmetrical English, Reti** (1.c4, 1.Nf3, 1.g3). Manoeuvring, ...b5 and ...f5 expansions, ...Rb8, ...e5 or ...e6 set-ups (~15%) |
| 8 | `gambits-and-odd` | **Smith-Morra** (2.d4 and 3.c3; ~4% but costly), wing gambits, 1.b3 e5, 1.f4, 1.b4, 1.e3 and other surprises: taking material, giving it back, developing without fear |
| 9 | `qgd` | 1.d4 d5 2.c4 e6 with **Nc3**: Exchange (Carlsbad, minority attack), 4.Nf3 c5 (Semi-Tarrasch, isolated and hanging pawns), 4.Bg5 dxc4 (~10%) |
| 10 | `london-and-catalan` | 1.d4 d5 **without an early Nc3+c4**: London (Bf4), Colle and Zukertort (e3), Jobava, Catalan and 3.Nf3 Nf6 4.g3 Nc6 with ...dxc4 (~17%) |

## Middlegame plans (positions from these openings and beyond)

| # | id | Scope |
|---|---|---|
| 11 | `read-the-structure` | From pawn structure to plan, for every structure this repertoire gives: Dragon, Maroczy, ...bxc6 centre, isolated d-pawn (both sides), hanging pawns, Carlsbad, e5 wedge, locked centre, symmetrical. How to look at pawns and know where to play |
| 12 | `pawn-breaks` | The breaks and their timing: ...d5, ...b5, ...e5, ...f5, ...c5, ...a5-a4. Prepare, push, hold, or provoke; what each opens and for whom |
| 13 | `trades` | Which pieces to trade and which to keep: when cramped, bad bishops, the g7 bishop, knight against bishop, queens on or off, trading into good endgames |
| 14 | `sacrifices-for-position` | The exchange sacrifice on c3 and its cousins, pawn sacrifices for activity, dark-square compensation: judging what you got |
| 15 | `piece-play` | Quiet strength: worst piece, outposts, open files and the seventh rank, the long diagonal, rerouting knights, tying pieces to weaknesses |
| 16 | `finding-plans` | A thinking method for quiet positions: what changed, what they want, candidate plans, prophylaxis, when to calculate, how to choose when several plans are fine. Practised on real positions |
| 17 | `converting` | Winning won games and saving bad ones: restricting counterplay, two weaknesses, when to simplify, practical defence, setting problems |

## Tactics and attack

| # | id | Scope |
|---|---|---|
| 18 | `tactics-you-play` | The tactics Black gets in these openings, by motif, with what to look for before they appear (long diagonal, c-file, ...Qa5/...Qb6 forks, ...Nxe4, ...Ng4, ...d5 shots) |
| 19 | `tactics-against-you` | White's tricks in these openings and how to see them coming: Nd5, e5, Bxf7+, Nxc6 and Bd5, h-file, back rank. Spotting the threat before you move |
| 20 | `attack-the-king` | Attacking plans for Black: opposite-side castling, the h-pawn, files and diagonals towards the king, sacrifices, bringing the last piece |
| 21 | `defend-the-king` | Meeting h4-h5, Bh6, f4-f5, piece attacks: when to block, trade, run, or hit back in the centre |

## Endgames and games

| # | id | Scope |
|---|---|---|
| 22 | `endgames-from-your-openings` | Endgames these structures lead to: rook endings with a queenside majority, minor-piece endings, Maroczy and ...bxc6 endings, active king; which to enter |
| 23 | `endgames-to-know` | The essential theoretical and practical endings, taught through plans: king and pawn, Lucena, Philidor, activity, cutting off, outside passed pawns, opposite-coloured bishops |
| 24 | `model-games` | Whole games in these openings by strong players, as guess-the-plan: stop at each turning point, ask for the plan, show what they did and why |
| 25 | `what-they-get-wrong` | The typical mistakes 1800-2500 players make as White in your lines (from Maia and the database), and how to punish each one |
