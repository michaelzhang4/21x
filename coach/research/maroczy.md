# Research: the Maroczy Bind (chapter `maroczy`)

**Progress (23 December 2026, 08:35): finished, capped at 8 lessons by the manager.** Files in `lessons/maroczy/`: 01 less-room (6.1), 02 who-goes-first (6.2, uses 13...Rfc8), 03 nothing-is-happening (6.3), 04 a-price-worth-paying (6.8),
05 the-knight-lands-on-d5 (6.4), 06 he-castles-long (6.6), 07 the-f-pawn-moves (6.5), 08 an-early-visitor (6.11), and chapter.json. The full `ask check maroczy` gives 0 errors; the 10 warnings left are about lines where White gains little or mistakes that few people make.
**Next, if someone goes on:** the unwritten lessons below. Until then chapter.json's third map answers each of them in one line.
**Found while checking (trust this over the text below):** 12.f4 Rc8 13.b3 b5? is refuted by 14.Nxb5, not 14.cxb5?? Rxc3. After 15.Bf3 O-O 16.Rac1 Nd7 17.Nd5 Bxd5 18.exd5 the break needs 18...Rb8 and ...a6 first (18...b5 costs 11).
10.Nd5 doesn't threaten the pawn on f6 while your queen is on d8; the point is the weak d6 after 11.Nxf6+ exf6. 13.b4 Bxd4+ 14.Qxd4 Qb6 15.Qxb6 Nxb6 16.e5 dxe5 17.a4 a5 18.b5 Bd7 19.c5: only 19...Rfc8 holds (19...Nc8 costs 32, 19...Nd5 a knight).
**Not written** (outline in section 6, figures in 7.3, practice in 8): 6.7 the best square (12.a3), 6.9 the other recapture (cxd5), 6.10 White won't trade (6.Nc2), 6.12 no knight on c3 yet (7.Be2), 6.13 White takes on c6.
**Decided:** 10...Be6 is recommended in 6.3 although it costs 3 (11.f4 Bd7 or 11...Qc7 is the answer). 6.Be3 d6 for every move order; the trainer's 6...Qb6 is explained in lesson 04.
**For writing you need** section 6, 8, 9 and 4; 7 has the figures behind each claim, 7.1 what works at which level.

Working notes for the lesson author. Ideas are in my own words with their source beside them; links are at the end. Labels:
**[cache]** = Stockfish line or Maia figure already stored in `reach.json` / `reach-cache-gpu.json`; **[board]** = attack and defence
counts or legality checked with python-chess; **[tools]** = settled with `coach/ask` (section 7 has the figures); **[games]** = comparison
of real games in the course database, **club** = both players 1800-2500 online, **strong** = 2300 and up. Forum pages were read through a
summarising fetcher, so re-read a post before quoting it.

## 1. What the player really gets

White plays 5.c4 in 7 / 13 / 23 / 37% of these positions at 1800 / 2000 / 2200 / 2500, so the bind matters more the
stronger the opponent. Reach is % of all Black games. "Loss" is winning chances lost there at 1800 / 2000 / 2200 / 2500.
All positions follow 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4 Nc6. **Bold** in the repertoire column = memorised in the opening trainer;
the rest is only Stockfish's choice, so never tell the player "your trainer plays this" about it.

| Position | Reach | Repertoire | Loss | What people do instead |
|---|---|---|---|---|
| 6.Be3 | 3.25 | **6...d6** | 1.1 / .7 / .5 / .4 | 6...Nf6 60-76%, a good move |
| 6...d6 7.Nc3 | 2.94 | **7...Nxd4** | .5 / .4 / .3 / .4 | 7...Nf6 68-81%, equally good |
| 8.Bxd4 | 2.94 | **8...Bxd4** | 1.3 / .8 / .3 / .1 | 8...Nf6 43-57% (equal), 8...e5? 14% at 1800 |
| 9.Qxd4 | 2.93 | **9...Nf6** | 1.7 / .8 / .2 / .1 | 9...e5? 18% at 1800 |
| 10.Be2 | 1.45 | **10...Be6** | .9 / .6 / .3 / .4 | 10...O-O 70-78%, equally good |
| 10...Be6 11.O-O | 1.02 | **11...Qa5** | **3.8 / 3.5 / 2.5 / 1.4** | 11...O-O about half (fine), 11...Rc8?! 19 / 18 / 13 / 4, 11...a6? |
| 11...Qa5 12.Nd5 | 0.38 | **12...Bxd5** | 2.7 / .9 / .1 / 0 | 12...Nxd5?? 6% at 1800, 12...O-O? 4% |
| ...13.exd5 | 0.21 | **13...Qb6** | 2.0 / 1.6 / 1.4 / 1.2 | 13...O-O 57-77% (fine), ...Rc8 12%, ...O-O-O 10% at 1800 |
| ...13.cxd5 | 0.16 | 13...O-O | 1.8 / 1.4 / 1.1 / .6 | 13...Rc8 (fine), 13...Qc5?! 9% |
| 12.f4 | 0.23 | 12...Rc8 | **6.0 / 4.1 / 1.9 / .9** | 12...O-O-O? 20%, 12...Qc5?! 12-18% at 1800-2000, 12...a6? |
| 12.b3 / 12.a3 | 0.22 / 0.18 | 12...Qe5 | 2.5 / 1.4 / .8 / .6 | ...O-O, ...Rc8 (fine), ...Qg5?! 15% at 1800 |
| 10.O-O-O | 0.36 | 10...Qa5 | **7.4 / 6.3 / 5.1 / 4.1** | 10...O-O? 66 / 56 / 48 / 38% |
| 10.Rd1 | 0.12 | 10...Bd7 | 5.1 / 4.6 / 3.8 / 3.5 | 10...O-O? 67-44%, 10...Be6? 8% (fine against 10.O-O-O, not here) |
| 10.Nd5 | 0.34 | 10...e5 | 2.1 / 1.9 / 1.8 / 1.5 | 10...O-O 45% (fine), ...Qa5+, ...e6??, ...Nxd5?? 5% |
| 10.e5 | 0.20 | 10...dxe5 | 1.4 / .5 / 0 / 0 | nearly everyone gets it right |
| 10.Bd3 / 10.f3 | 0.13 / 0.12 | 10...O-O / 10...Qa5 | .3-.5 / 2.0-1.6 | nothing to teach separately; same plans |
| 6...d6 7.Be2 | 0.22 | 7...Qa5+ | 1.8 at all levels | 7...Nf6 |
| 7...Qa5+ 8.Nc3 | 0.21 | 8...Bxd4 | **5.5 / 5.1 / 4.2 / 3.2** | 8...Nf6 35-57%, 8...Qb4 17% |
| 8...Bxd4 9.Bxd4 | 0.21 | 9...Nxd4 | **5.9 / 5.2 / 3.4 / 1.2** | 9...e5? 25 / 22 / 15 / 5% |
| 6.Nxc6 | 0.23 | 6...dxc6 | 1.0-1.3 | 6...bxc6 84-97% (fine) |
| 6.Nc2 | 0.22 | 6...d6 | 1.5-0.9 | 6...Nf6 (fine) |
| 6.Nc2 d6 7.Nc3 | 0.09 | 7...Bxc3+ | 1.7 / 1.5 / 1.1 / .6 | 7...Nf6 80-28% (fine) |
| 6.Nc3?? | 0.06 | 6...Bxd4 | **17 / 19 / 20 / 20** | 6...Nf6 19-32% and 6...d6 6-9%, developing by habit: d4 is attacked twice and guarded once, and 6...Nxd4 wins the knight too |

**Five findings that should shape the chapter**

1. **One position is the chapter.** The board after 9.Qxd4 Nf6 (each side has queen, two rooks, knight and light-squared
   bishop) is about 2.9% of all games. The 7.Be2 lines land in it too: 7.Be2 Qa5+ 8.Nc3 Bxd4 9.Bxd4 Nxd4 10.Qxd4 Nf6 is the
   *same position* as the main line with 10.Be2 Qa5, and 7.Be2 Nxd4 8.Bxd4 Bxd4 9.Qxd4 Nf6 10.Nc3 is the same as
   the main line after 10.Be2 [board]. So 7...Nxd4 against 7.Be2 needs no new knowledge. 7...Qa5+ is just as good on the board and
   people score best with it, but it has two moments where one natural move costs a lot.
2. **8...Bxd4 and 8...Nf6 are level, and one plan serves both roads.** Stockfish rates them the same. Maia gives 8...Nf6 a point or three
   more up to 2000 and nothing above; real games of players between 1800 and 2500 lean the other way (three pieces each: 2 points above
   prediction; bishops kept: 1.5 below; both within chance). So the main road stays first and 8...Nf6 is a full alternative. The active set-up
   **...Be6, ...Qa5, a rook to c8, ...a6 and ...b5** is right in both, so the player learns it once [tools, games].
3. **Most of the damage is done by routine moves**: castling into e5 (10.O-O-O, 10.Rd1), ...a6 or ...O-O-O when f4-f5 is coming,
   ...e5 to "gain a tempo", and forgetting what the queen on a5 was guarding (a7, and c7 against Nd5). The costliest common position
   (11.O-O) has no single trap: people lose a little with each of several half-useful moves. A few clear rules will save a lot.
4. **What works depends on who plays.** The books' slow plan (...Bd7-c6, ...a5, ...Nd7-c5) does well for strong players, but at 1800-2500 the moves it is made of go with
   *worse* results; ...Be6 with ...Qa5, ...a6 and ...b5 is the other way round, or good for both. This decides what
   lessons 2 and 3 recommend, and the player should be told why (section 7).
5. **What the trainer drills here, five of its 169 games.** One is the main road (...12.Nd5 Bxd5 13.exd5 Qb6, then the king to d7 and the knight to e4). In the other
   four Black **gives up the Dragon bishop with ...Bxc3+** to double White's c-pawns, an idea nobody has explained to the player: hence the new lesson 8. Note also that
   the trainer answers the *same position* (6.Be3) in two ways: 6...d6 after 3.d4, but **6...Qb6** when White plays 3.c4 first or starts 1.Nf3 [board]. Both are sound; the
   player should know it's one position with two answers.

## 2. The ideas

### What the bind gives and what it costs

- The pawns on c4 and e4 hold d5 and b5, which are Black's freeing squares ([chess.com glossary][cc-term], [Reeh][reeh]).
  The price: White's own light-squared bishop sits behind them, and the dark squares d4, c5, e5 and b4 can never again be
  covered by those pawns ([Mikhalchishin & Mohr][mm]).
- White's position looks ideal and is hard to improve; Black's is compact and springs open if White overreaches. That is Suba's
  Hedgehog argument, applied to the bind by [Panjwani][panj]. Black wins these games in two ways: White pushes too far, or
  waits too long and allows a break ([chess.com, "Binds"][f-binds]).
- Black has no weak pawns at the start ([Magesh & Arun][ma]). The trouble is the reverse: "no targets, no breaks, what do I
  do?" ([forum][f-calling]). One player's version: with slow play Black simply runs out of useful moves
  ([ChessPub][cp-fan]).

### Which trades help

- With less space, trades give the remaining pieces room; with more space, keep pieces on ([Markos 3][markos3], [Smith on
  space][smith-space]). [Nielsen & Hansen][nh] pass on Gulko's version: White wants all four minor pieces on, and the first
  exchange already eases Black's game. A White player says the same from the other side: once knights come off on d4 he
  has too little left to cramp anyone ([ChessPub][cp-how]).
- **It's what remains that counts, not how many trades** ([Markos 3][markos3]).
  - *Dream:* Black knight against White's light-squared bishop. The knight lives on c5 or e5; the bishop can't touch it
    ([Mikhalchishin & Mohr][mm], [forum answer][f-bishop]). A strong White player warns White off this
    ending as almost the only way to lose without a visible mistake ([ChessPub][cp-books]).
  - *Nightmare:* only queens and rooks left. Space decides, and White has e4-e5. Botvinnik-Toran 1967 is the example in
    [Mikhalchishin & Mohr][mm]; [Markos 36][markos36] also gives heavy-piece middlegames to White.
- White's c3-knight is the piece that makes the bind work, because it is the one that can use d5 ([Markos 36][markos36]). Black is happy to see
  it leave, even through ...Bxc3 when that cripples the queenside pawns ([M&M][mm]; Polugaevsky-Averbakh 1960, named in the
  [BCN review][bcn]).
- **Four minor pieces each is the squeeze.** In Gulko-Nielsen 2000 White retreated his knights to c2, a3 and b1, and Black's
  extra knights got in each other's way ([Nielsen & Hansen][nh]).
- A trade that gives White's bishop a way out helps White: in Larsen-Sorensen 1989 he first swapped his bad bishop with
  Bg4, then put the knight on d5 ([Markos 36][markos36]).
- **The Dragon bishop.** Learners are told to swap it and rarely told why ([forum][f-bishop]). The reason: White's dark-squared
  bishop is the only piece that covers the squares his pawns can't. Once both go, the dark squares are Black's by
  default. Keep it instead if White is about to open the long diagonal for you.

### Giving the Dragon bishop to wreck his pawns (...Bxc3)

- When only the b-pawn can take back, ...Bxc3 leaves White with pawns on c3 and c4 that no pawn can ever guard again, and no way
  back except c4-c5. The price is your dark squares: his bishop likes h6, where it stops you castling short. It is Stockfish's first choice in three positions the player meets: 6.Be3 Qb6 7.Nb3 Qd8 8.Nc3; 6.Be3 d6 7.Nc3 Qb6 8.Nb3; and 6.Nc2 d6 7.Nc3 [tools]. Four of
  the trainer's five Maroczy games contain it.
- *Black's plan:* everything at c4: ...b6 (which also holds up c4-c5), ...Ba6 or ...Be6, ...Na5 or ...Ne5, a rook on c8. *White's one wish* is c4-c5, which swaps the front pawn off; answer
  ...d5 if he does it before you have ...b6 (memorised: 10...d6 11.c5 d5) [tools].
- *When not:* if a piece can take back on c3; or if you leave e4 and the dark squares to him with your king still in the middle and Bh6 coming.
- Strong players score above prediction with it (7 points, beyond chance, 309 games); club players 5, but from 89 games only [games]. In the ordinary bind an even trade on c3 followed by
  ...Nxe4 is a different trick (lesson 10).

### Where Black's pieces belong (three-piece position)

- **Queen a5.** Guards a7 against the d4-queen **and c7 against a knight on d5**, leaves the d-file, looks at c3, and also covers e5
  along the rank, so e4-e5 needs f4 first [board]. From a5 it can go to c5, e5 or b6 to offer the exchange. The tactical risk is Nd5 hitting e7 with
  the queen offside ([US Chess Sales][uscf]), and b4 gaining time.
- **Bishop e6** aims at c4 with a rook behind it on c8. **Bishop d7-c6** aims at e4, provokes f3 and keeps clear of f4-f5.
  Forum players describe exactly this split ([forum][f-lsb]). On the board they are one plan in two steps: on e6 the bishop makes him
  spend b3; then its job is done and it goes ...Bd7-c6 against e4, with the queen on c5 [tools]. In real games ...Be6 does well at 1800-2500, beyond chance, and ...Bc6 makes no
  difference [games]. The e6-bishop's known problem is f4-f5 with tempo ([Khachiyan][khach], [Chess Doctrine][cd] on Fressinet-Kempinski).
- **Knight f6** hits e4 and holds h5, g4 and d5. While Black hasn't castled it also blocks the d4-queen from the h8-rook, so it
  cannot move or capture freely [board]. Later it goes d7-c5 or d7-e5. Support c5 with ...a5 *before* leaving,
  or b4 takes the square: [Nielsen & Hansen][nh] cite Smyslov-Golz 1968 and Razuvaev-Honfi 1976.
- **Rooks** c8 (against c4), then e8 or b8 depending on what White opens. After cxd5 it is usually the f-rook, because the a-rook guards a7; against 14.Rad1 the a-rook may go [tools]. **King:** usually g8; in the queenless lines it
  walks to d7/d8 and does useful work (Geller-Larsen).

### Black's breaks

- **...b5** is the one people call the most successful ([forum][f-beat]). At 1800-2500 the games agree: with three pieces each, ...a6 and ...b5 did clearly better than leaving it out.
  For strong players it only stands out together with ...Be6 and ...Qa5 [games]. It still has to be prepared. White covers b5 with the c4-pawn, the c3-knight and often the e2-bishop, so ...a6
  and a rook on c8 come first; then a capture on b5 uncovers c3 or costs e4. With the queen on a5, check b4 first: in
  Gulko-Nielsen ...b5 would have lost a pawn to cxb5 axb5, b4 ([Nielsen & Hansen][nh]). Example from [Chess Doctrine][cd]: after
  a4 b5 axb5 axb5, taking again with the c-pawn runs into ...Nxe4. Even as a pawn sacrifice it opens files at a king on c1
  ([Silman][silman2]). a4 stops it, at the cost of b4.
- **...f5** strikes at e4 when that pawn has no f3 behind it (Tartakower-Mieses 1908 in [M&M][mm]; Furman-Spassky 1957, named
  in the [BCN review][bcn]). But it leaves e6 and e7 weak, and [Nielsen & Hansen][nh] note that endings that are normally
  fine for Black turn bad after a loosening ...f5 (Kavalek-Larsen 1986).
- **...e6 and ...d5** works from the ...b6, ...Bb7 set-up ([ChessPub][cp-fan]). With the Dragon bishop still on, club games support it beyond chance; strong ones don't. With
  three pieces each it is rare [games].
- **...e5** gives up d5. Bad while White has a knight; fine when no knight is left, because White's light-squared bishop has no
  way to d5 past its own c4- and e4-pawns [board]. The hole needs a tenant.
  In the exd5 structure ...e5 (or ...e6) has another job: dxe6 Rxe6 swaps off the weak e7-pawn, once ...Qc5 has moved the queen from d4 [tools].
- **...a5-a4** holds c5 and gains space. With the bishops still on, ...a5, ...a5-a4 and ...Nd7-c5 help *strong* players beyond chance, while at 1800-2500 the same moves go with worse
  results (...a5 and ...Nd7 beyond chance) [games]. The likely reasons are on the board: the plan is slow, the knight stops guarding d5 and g4, and one careless move lets b4 in with a gain of
  time (lesson 3). And don't touch the a-pawn too soon: 12...a5 13.b3 a4? 14.b4 and he has the whole queenside [tools]. b4 is White's normal answer to ...a4, and it favours White, *unless his rook has already
  left a1*; then the a-file is Black's ([Nielsen & Hansen][nh]).
- **...g5 with ...Qe5, and ...h5**: the dark-square blockade. It stops f4, or answers f4-f5 by fixing the kingside
  (Cramling-Petursson; [M&M][mm]). White hits back with Nd5 and b4.
- Get a break in, or get the good trade, before drifting into an ending. Trading everything with no break left is just a
  worse ending ([Chess Doctrine][cd]).

### What White wants

- **f4-f5** to push the e6-bishop and open the king. **Nd5** when the queen is offside or e7 is loose. **e5** when the
  d-file is loaded or f6 is overworked. **b4 and c5** to roll the queenside. **g4-h4** if Black castles short, usually with
  O-O-O and f3, a plan several players find unpleasant to meet ([ChessPub][cp-why], [event report][cp-event]).
- White players are also told: recapture **cxd5** once Black has played ...b6 (c6 is weak), otherwise **exd5** with b4-c5 to
  follow ([ChessPub][cp-books]).
- **What hurts most in real games** [games]: with three pieces each, at 1800-2500, **e4-e5** and **a4** (which stops ...b5), both beyond chance. With the bishops on, strong Whites do best when
  **Bg4** gets the bad bishop out, or h3 prepares it; your knight on f6 guards g4, and ...Nd7 stops guarding it. f4-f5, Nd5 and b4 look frightening and don't stand out.
- Many club Whites play it badly: the bishop goes passive and they run short of ideas (a point credited to Davies in a [forum
  thread][f-hyper4], and Stigma on [ChessPub][cp-why]).

### After Nd5 and a trade on d5: read his recapture

- **In real games cxd5 is good news and exd5 is bad news.** Black does better than predicted after cxd5 (nearly 5 points, both levels, beyond chance) and worse after exd5 (about 4, beyond chance for strong
  players), yet people recapture either way about equally often [games].
- **One fact for both structures:** as long as his queen stands on d4, the pawn on e7 is the only guard of your knight on f6 [board]. So ...e5 or ...e6 loses material until ...Qc5 or ...Qb6 has driven her away [tools].
- **exd5.** White gets the e-file against e7; Black gets c5 and e5 for the knight. It comes down to whether Black can hold the
  e-file ([M&M][mm]). The d5-pawn also takes d7-c6-e6 away from Black's pieces, and ...g5 may be needed to win dark squares
  ([Smith][smith-exd5]). A ready-made set-up, from Petrakov-Mololkin 1994: ...Rfe8, ...a5, ...b6, ...Qc5 offering queens and
  driving the d4-queen back, ...Ra7. White then pushed b4 and Black took the a-file ([Nielsen & Hansen][nh]). Keeping the
  bishop instead of the knight is the losing version: Botvinnik-Kholodkevich 1927 ([M&M][mm]).
- **cxd5.** The c-file opens. White wants it when Black's queenside is already loosened, and gets little if there is no entry
  square (Botvinnik-Kholodkevich 1927, [M&M][mm]). White's bishop now stares at two of its own pawns, d5 and e4, and
  e4 needs guarding [board]. Trade rooks, then use c5. There is no open e-file, so e7 isn't weak and ...e5/...e6 is a mistake here even later [tools, games].
- **Which piece takes on d5?** Give the bishop, keep the knight. A GameKnot amateur took at the wrong moment and was
  left with a bishop facing a light-square grip ([game][gk3]).

### Offering queens: four ways to take back

White's d4-queen is his best piece, so an offer gains time: he trades or steps back ([Nielsen & Hansen][nh]; [Panjwani][panj] says
the need to avoid the swap is what makes White stiff). What changes is the pawn structure:

| Trade | You get | You give |
|---|---|---|
| ...Qc5, **...Rxc5** (rook already on c8) | pawns intact, active rook, ...b5 ready | nothing structural |
| ...Qb6, **...axb6** | a-file against a2, c5 firmly held | doubled b-pawns, b5 for his pieces |
| ...Qe5, **...dxe5** | d4 and f4 covered, f4 discouraged | doubled e-pawns, his queenside majority |
| ...Qc5, **...dxc5** | the d4-hole for a knight | the d-file and e4-e5, bad if f4 is already in |

One warning about queenless Maroczys: White's e4-e5 and b4-b5-c5 can roll before you are ready. In Razuvaev-Honfi 1976
he played b4, let the queens go on b6, then e5, b5 and c5, and the c-pawn could not be stopped ([Nielsen & Hansen][nh]).

The cache agrees: after 12.f4, 12...Qc5 (recapturing with the pawn) is clearly worse than 12...Rc8 and *then* ...Qc5. But
12.a3 Qc5 and 10.O-O-O Qa5 11.Kb1 Qc5, also with ...dxc5, are fine, because White isn't ready for e5 yet.

**Why the offer on c5 is so strong once he has played f4:** the f-pawn no longer blocks the g1-a7 diagonal, so the queen on d4 is pinned to her king on g1. She can only take or step back along that line, to e3 or f2 [board].

### The other road: keep the bishop (8...Nf6)

**Active plan (recommended at the player's level):** ...O-O, ...Be6, a rook to c8, ...a6, ...Qa5, ...b5, then ...b4 or ...Nd7-c5. It is the same plan as with three pieces each, it holds up move by move [tools], and it is the
one that goes with good results at 1800-2500 [games]. Model: Kletsmajoortje - lainix, two players of about 2100 (section 5).

Classical plan: ...O-O, ...Bd7-c6, ...a5, ...Nd7-c5, then ...Qb6 or ...Qd8 and pressure on e4 ([ChessPub][cp-why],
[Nielsen & Hansen][nh]). Solid and easy to remember; critics call it passive and point to f3 with O-O-O, or h3, as White's best
tries ([ChessPub][cp-why]). The knight on f6 blocks the g7-bishop, so moving it to d7 does two jobs
([ChessMood][mood]). If White swaps bishops on g7 and checks on d4, ...f6, ...Nc5, ...e5 and ...Ne6 aim the knight at d4
(Dokhoian-Glek 1994, [Nielsen & Hansen][nh]). If White offers Bh6, letting him have it can leave Black with good squares and White with
nothing on the kingside ([Sadler][sadler] on Trifunovic-Stoltz).

### White leaves the main road

- **6.Nc2** keeps pieces on, which is the correct principle for the side with space, and in strong and master games it is the sixth move after which Black does worst (masters: 11 points below prediction, beyond chance) [games]. Black hits c4 with everything (...Be6, ...Rc8,
  ...Na5 or ...Ne5), or goes ...Nf6-d7-c5 with ...Bxc3 in the air. The second is better value: ...Na5 goes with clearly worse results at 1800-2500 [games]. If he plays 7.Nc3, as half of all players at 2000 do, take it at once: 7...Bxc3+! [tools]. [Lalic][lalic]'s summary of the whole opening fits here:
  tie White to c4 and e4, then open lines with ...b5.
- **6.Nxc6** almost never helps White, because ...bxc6 adds a centre pawn and takes d5 from the c3-knight (Tarrasch-Rosselli 1923,
  [M&M][mm]). 6...dxc6 7.Qxd8+ Kxd8 is a level queenless game where White's bishop is already bad [cache]. Few people choose
  it, yet Maia expects Black to score 53-54 after 6...dxc6 at every rating, the best figure in the whole chapter [cache].

## 3. Where the sources disagree

| Question | One side | Other side | How to teach it |
|---|---|---|---|
| Can Black play for a win? | A draw at best, and suffering: [pfren][f-calling], [Turzo][turzo], [Syzygy][cp-why] | Yes, more so at club level: [Panjwani][panj], [Stigma][cp-why] | Both. White is a little better, and people under 2500 rarely show it |
| Swap the Dragon bishop? | Yes: most, incl. [M&M][mm] | Keep it unless paid for ([Chess Doctrine][cd2]); [chessmind][cmind] has *White* wanting the swap | Both are sound [tools]. Swap when a knight stays and his bad bishop stays. Results lean slightly towards the swap at 1800-2500, within chance [games] |
| ...Be6 or ...Bd7-c6? | ...Be6: active, hits c4 | ...Bd7: no f5 problem, hits e4 | ...Be6 first: it does better at 1800-2500, beyond chance [games], even where Stockfish gives it 3 points less (8...Nf6 road, move 10). Once he has played b3 it may go to d7-c6. Straight to d7 after 10.Rd1, where c5 hits the e6-bishop [tools] |
| Slow plan or active plan? | ...a5, ...Bc6, ...Nd7-c5: the books, e.g. [Nielsen & Hansen][nh], and strong players' results | ...a6, ...Qa5, ...b5: forum players ([thread][f-beat]) and club results | Active plan as the default, slow plan as the alternative with its one danger (13.b4) taught in full. Say why: the slow plan needs more exact moves [tools, games] |
| Queens off? | Good for Black: [Panjwani][panj], [Nielsen & Hansen][nh] | Slightly worse, no winning chances after Na4: [Turzo][turzo], [Syzygy][cp-why]; space still counts ([Smith][smith-space]) | Neither helps nor hurts at 1800-2500; leans Black's way for strong players, within chance [games]. Offer it to gain time or fix the structure, not to be safe |
| ...f5? | Main break | Wrecks later endings | No support in the games: slightly worse than leaving it out, within chance. Only with e4 short of support |
| Castle early? | Everyone's default | Wrong against 10.O-O-O and 10.Rd1 [tools] | Castle once the rooks are connected or the queen has left d8 |
| Knight to c5 or e5? | Both are called good homes ([M&M][mm], [forum][f-bishop]) | - | **c5** while he can still play f4: for strong players ...Nc5 helped and ...Ne5 hurt, both beyond chance; at club level neither stands out [games]. e5 only when f4 is stopped or already spent |
| Hit c4 with ...Na5 against 6.Nc2? | The books' plan | - | Playable on the board, but at 1800-2500 it goes with results 11 points worse, the clearest warning in the whole comparison [games]. ...Nd7-c5 with ...Bxc3 instead |

## 4. Confusions worth clearing up

1. "Why give up my best bishop?" Because of what it takes with it.
2. "Cramped, so trade everything." No. Keep one knight, and don't end with only queens and rooks.
3. "My king has no dark-squared bishop, so it's weak." White has no dark-squared bishop either; he needs a pawn or knight near
   f6 or h6 to use those squares. Checked in the worst-looking case (lesson 5 line, 12.Rac1 O-O 13.f4 Rac8 14.f5 Bd7 15.Qe3): no threat against the king, five different moves are within 2 points of the best, and White's most useful move
   is just g4 [tools].
4. "...e5 always loses d5." It depends on whether he still has a knight: compare 8...e5? with 10.Nd5 e5!
5. "...Rc8 is a natural developing move." Not before ...Qa5: a7 is hanging. It costs a pawn for some activity, not the game.
6. "Castle first, think later." Not with his queen and rook on the d-file and your bishop still on c8: your rooks aren't connected,
   so nobody recaptures on d8.
7. "Offering queens is timid." On c5 or e5 it moves his best piece or fixes his pawns.
8. "He recaptured on d5, so what?" exd5 means guard e7; cxd5 means take the c-file.
9. "Nothing is hanging, so I'll shuffle." There is a default: ...Qa5, castle, a rook to c8, ...Qc5 to drive his queen back, then
   ...Bd7-c6 or ...a6 with ...b5, watching for f5 and Nd5.
10. "...b5 is my break, so I'll push it." It is, and it works at your level, but only with a rook facing c3 and the reply b4 checked. Unprepared it drops a pawn.
11. "The knight is best in the middle, on e5." f4 comes with tempo. On c5 only b4 can move it, and ...a5 prevents that.
12. "My queen on a5 is just attacking." It is also guarding a7 and c7. Taking on a2 drops c7 to Nc7+.
13. "Why does my trainer give up the Dragon bishop with ...Bxc3+?" Because only the b-pawn can take back, and two pawns on c3 and c4 are targets for the rest of the game (lesson 8).
14. "The books say ...a5 and ...Nd7-c5, so that's the best plan." It's a good plan for people who play it exactly. At your level the shorter plan with ...a6 and ...b5 brings more points.
15. "e7 is weak, so I'll push it." First look where his queen is. From d4 she wins the knight on f6 as soon as the e-pawn moves.
16. "He took with the c-pawn, now he has a strong centre." His bishop is locked in behind it and the c-file is yours. It's the recapture you want.

## 5. Model games

Move lists marked * were replayed with python-chess and are legal.

| Game | Use | Link |
|---|---|---|
| Geller - Larsen, Monte Carlo 1967, 0-1* | **Belongs to `model-games`**; leave it alone here | [Nielsen & Hansen sample][nh] |
| **Cramling - Petursson, Reykjavik 1984, 0-1*** | Classical plan: ...a5-a4, ...Qc5 offer, ...e5 and ...g5 against f5 | [same][nh] |
| **Andersson - Larsen, Naestved 1985, draw*** | **The chapter's exact three-piece position** (from move 16): ...Qc5 offer, ...Bc6, ...b6, then exd5 defended calmly | [same][nh] |
| **Petrakov - Mololkin, Moscow 1994, 0-1*** (to move 24) | exd5 with queen, rooks and knight against bishop: the whole defensive set-up | [same][nh] |
| Razuvaev - Honfi 1976* (to move 21) | What goes wrong with queens off: e5, b5, c5 | [same][nh] |
| Botvinnik - Kholodkevich, Moscow 1927, 1-0* | exd5 when Black keeps the bishop, not the knight | [M&M][mm] |
| Gulko - Nielsen, Esbjerg 2000, draw* (to move 29) | White keeps all four minor pieces | [same][nh] |
| **Trifunovic - Stoltz, Prague 1946, 0-1*** | Dark squares after Bh6; knight on d4 | [Sadler][sadler] |
| Aronian - Duda, Norway Chess 2020 | Queens off, ...b5 and a surprise ...Nc5 | [ChessPub][cp-fier] |
| Dvoirys - Malakhov 2003 | ...Qxc3, ...Bxc3, then ...b5 in a queenless game | [Markos 36][markos36] |
| Larsen - Sorensen 1989 | White's model: swap the bad bishop, then Nd5 | [Markos 36][markos36] |
| Fressinet - Kempinski 2011, 1-0 | f4-f5 hits ...Be6; waiting moves lose | [Chess Doctrine][cd] |
| Alekseev - Malakhov, Russia 2006, 1-0* | Slow play punished by g4-g5, h4-h5 and exd5 | [ChessPub][cp-fan] |
| Botvinnik - Toran, Palma 1967 | The nightmare: no minor pieces left | [M&M][mm] |
| Karpov - Kavalek 1974 | A drawn-looking ending lost by passivity | [ChessBase][kav] |
| Ehlvest - Harika 2007; Botvinnik - Matulovic 1970 (draws) | Queenless technique, bishop trade by ...Nd7-e5-c6-d4 | [Silman][silman1] |

Ours, by coach/DECISIONS.md: Cramling-Petursson, Andersson-Larsen, Razuvaev-Honfi, Petrakov-Mololkin, Dokhoian-Glek, Trifunovic-Stoltz.

**From the database** (full moves in section 9; all replayed). These come from the player's own structures:

| Game | Why it's useful |
|---|---|
| **Kletsmajoortje (2192) - lainix (2078), rapid 2026, 0-1** ([game][g-klets]) | **The reader's own level.** The active plan with the bishop kept: ...Be6, ...Rc8, ...a6, ...Qa5, ...b5, ...b4, ...Nd7-c5, then ...c4! frees everything. Lesson 3's main line |
| Sharma - Avila Pavas, World Junior 2023, 0-1 ([game][g-sharma]) | The same plan over the board: ...Bg4-e6, ...Qa5, ...Rfc8, ...a6, ...b5 and the shot 17.Qxb5 Nxe4! |
| baemothblind (2415) - senecastar2 (2404), 0-1 ([game][g-baem]) | The same plan, then 16.Be3 Rxc3! 17.Qxc3 Qxc3 18.Rxc3 Ng4! |
| Sadzikowski - Vakhidov, World Rapid 2021 ([game][g-sadz]); Ochedzan - Sorm, Prague Open 2023 ([game][g-oche]); Hjartarson - Kazhgaleyev, World Senior Teams 2025 ([game][g-hjar]); Shvayger - Mordechai, Israel 2026 ([game][g-shva]), all 0-1 | **Lesson 8, from the exact position the trainer reaches after 10...d6:** ...b6, ...Ba6 and ...Na5 (first, second and fourth), or ...Be6, ...Rc8 and ...Qa5 (third) |
| HarrisonWells2 (2787) - PauArk (2694), 0-1 ([game][g-harr]) | The same idea a move later, 7.Nc3 Qb6 8.Nb3 Bxc3+: ...b6, ...Ne5, ...Be6 and the c4-pawn falls |
| **Kratos_Spartan (2651) - cutemouse83 (2946), blitz 2025, 0-1** ([game][g-krat]) | The chapter in one game: our three pieces each, ...Rc8, ...Qc5, castling, then Nd5 and exd5 leave **knight against bad bishop**: ...a5, ...Nd7-c5, king to e5, and the knight wins |
| Ainz_Ooal_Gown1951 - Alfilparanoico, blitz 2025, 0-1 ([game][g-ainz]) | The exact position after 10.O-O-O Qa5: ...Be6, ...O-O, ...Rfc8, then ...b5 against the king |
| LLLBJ - Nadigraj, blitz 2025, 0-1 in 23 ([game][g-lll]) | ...a5, ...Nd7-c5, ...a5-a4 when his rook has left a1; the a-file decides |
| TheOneTrapMan - Nadigraj, blitz 2025, 0-1 in 25 ([game][g-one]) | The same, with ...a4! bxa4 Qb4 |
| Barbapappa - Aristarch_Kukuev, rapid 2025, 0-1 ([game][g-barb]) | ...a4, b4 and the knight drops into b3 |
| **Le Quang Liem (2741) - Anton Guijarro (2665), Chess Olympiad 2024, 0-1** ([game][g-lequ]) | 6.Nc2 against a top player: 10...Bxc3 11.Bxc3 Nc5 12.b4 Nxe4, then ...e5, ...Be6, ...f5. Lesson 10 |
| angryWukong - TargetPractice22 ([game][g-angr]) and VIPA21 - Crew12 ([game][g-vipa]), blitz 2025, 0-1 | 6.Nc2 set-ups: ...Nd7-c5, then ...Bxc3 and ...Nxe4 wins a pawn when f3 is missing |

Our position after 9...Nf6 has only a few dozen games in the database (4 of them at club level), so its own score says nothing; the comparisons in section 7 use its pawn structure.

## 6. Lesson outline (13), corrected on the board

**M** = 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4 Nc6 6.Be3 d6 7.Nc3 Nxd4 8.Bxd4 Bxd4 9.Qxd4 Nf6.
**T** = M + 10.Be2 Be6 11.O-O Qa5. (n) after a move = winning chances it gives up; plans need 5 or less, mistakes more than 5.
A step can now have its own `start`, so the same question after another White move can go into the lesson itself. Practice: section 8.
The headings are working titles for us, and some give the answer away. The title the player sees is in square brackets. In the quiet lessons use the method from the pilot's second lesson by name:
what can I attack, which of my pieces does the least, what does White want?

**1. First trades** [Less room, all your pieces] (level 1, reach 2.9%). Start: after 7.Nc3; asks also at 8.Bxd4 and 9.Qxd4.
- *Question:* you have less room and all your pieces. What do you do about it?
- *Plans:* two trades, 7...Nxd4 8.Bxd4 Bxd4 9.Qxd4 Nf6 (memorised); keep the bishop, 7...Nf6 (or 7...Nxd4 8.Bxd4 Nf6), lesson 3; provoke first, 7...Qb6, lesson 8.
  7...Nh6 costs 4 (8.h3).
- *Tempting mistake:* 8...e5? (7) 9.Be3 and both Nb5 and c5 hit d6; 9...e5? (7) 10.Qd2 Nf6 11.O-O-O Be6 12.Qxd6. It gains a tempo and gives the c3-knight d5 and the d6-pawn.
- *A free piece, worth one short step with its own `start`:* 6.Nc3?? (rare, but between a quarter and two fifths of players develop by habit and miss it). d4 is attacked by knight and bishop and guarded only by the queen: 6...Nxd4 or
  6...Bxd4 wins a knight; 6...Nf6?? and 6...d6?? (47) let it go. It fits the lesson: before you plan, count d4.
- *Rule:* less space, so trade, but first decide which piece you want left: your knight, against the bishop behind his pawns.

**2. Three pieces each: who goes first?** [same] (level 1, 1.0%, quiet). Start: M + 10.Be2 Be6 11.O-O. The costliest common position, by many small slips.
- *Question 1:* which piece moves next, and what is it guarding? *Plans:* 11...Qa5 (memorised); 11...O-O 12.f4 Qa5 13.f5 Bd7. (11...Qb6 12.Qxb6 axb6 and 11...Qc7 cost 3.)
- *Mistakes:* 11...a6? (6), because 12.f4 Rc8 13.f5 comes first; 11...Rc8?! (4) 12.Qxa7 Bxc4 13.Bxc4 Rxc4 14.Qxb7: a pawn for some activity, so call it a slip.
- *Question 2:* after 12.Rac1 O-O 13.b3 nothing is attacked. Plan the next five moves. *Plans:* the break, 13...Rac8 14.Rfe1 a6 15.Bf1 b5 16.cxb5 axb5 17.Nxb5 Qxa2, **the
  one that does best at 1800-2500**; the queen drives his back and the bishop changes targets, 13...Rfc8 14.Kh1 Qc5 15.Qd2 Bd7 16.f4 Bc6 17.Bf3 a5; 13...Bd7 14.Rfe1 Bc6, the same at once.
  *Mistake:* 13...Qg5 (9). *What to watch:* e4-e5 and a4, the two White plans that do best at this level.
- *Question 3 (White's best try):* 12.b4. 12...Qb6! 13.c5 dxc5 14.bxc5 Qa5; not 12...Qd8 (12) or 12...Qc7 (10). 12...Qxb4 13.Rab1 costs 4.
- *Rule:* queen to a5 first. Then ask what each piece has already achieved: once he has played b3, the bishop's work on e6 is done.

**3. The other road: keep the bishop** [Nothing is happening] (level 1, quiet; branches off a 2.9% position, and many 1.c4 and 1.Nf3 move orders lead here). Start: 7...Nxd4 8.Bxd4 Nf6 9.Be2 O-O 10.O-O.
- *Question 1:* all your pieces are safe and nothing is happening. What do you build?
- *Plans:* **the active set-up, the same one as in lesson 2:** 10...Be6 (3) 11.Rc1 Rc8 12.b3 a6 13.f3 Qa5 14.Qd2 b5! 15.cxb5 axb5 16.Rfd1 b4 17.Na4 Nd7 and ...Nc5
  (Kletsmajoortje - lainix, players of 2192 and 2078; every Black move is best or nearly, and White's natural moves each give up a little). Against 11.f4 any of 11...Rc8, 11...Qa5 and
  11...Bd7 is right. **The classical set-up:** 10...Bd7 11.Qd2 Bc6 12.f3 a5 13.b3 Nd7 14.Be3 Nc5. 10...a5 and 10...a6 are level too.
- *Say honestly:* strong players do well with the classical set-up; at 1800-2500 the moves it is made of (...a5, ...Nd7) go with worse results and the active ones with better. Both are sound.
- *Question 2 (inside the classical set-up, after 12.f3):* ...a5 first or ...Nd7 first? 12...a5. 12...Nd7 is level on the board, but after **13.b4!** only 13...Bxd4+ 14.Qxd4 Qb6! holds.
  *Mistakes:* 13...a6? (36) 14.Bxg7 Kxg7 15.b5 traps your bishop, because your own knight stands on d7; 13...Ne5? (40) 14.f4; 13...b6 (8). Razuvaev - Honfi took the right road here and
  still lost it later: 14...Qb6 15.Qxb6 Nxb6 16.e5 dxe5 17.b5 Be8 18.c5.
- *Mistakes elsewhere:* 11.f4 Nd7? (31); 13...a4? (10) 14.b4 a3, the pawn runs past and he owns the queenside; ...Ne5, met by f4.
- *Rule:* bishop where it asks a question, queen on a5, rook on the c-file, ...a6, and only then ...b5. If you choose the slow plan, make c5 yours before you send the knight.

**4. The knight lands on d5** [same] (level 1, 0.38%). Start: T + 12.Nd5; then 12...Bxd5 13.exd5; then 13...O-O 14.Rfe1 Rfe8 15.Bf1.
- *Question:* who takes the knight? And once he has the e-file, how do you get rid of the weak pawn on e7?
- *Plans at move 13:* 13...Qb6 14.Qxb6 axb6 (memorised, and easiest to play): the king goes to d7 and guards e7, the knight to e4 and c5: 15.a4 Kd7 16.b3 Ne4. Tell the player what the memorised moves
  hide: 17.Bd3?! Nd2 and later 19.Rab1?! are White's mistakes. After the better 17.Rfc1 it's level: 17...Kc7 18.Bf3 Ng5 19.Rc3 e5 20.dxe6 fxe6, and the weak pawn is gone here too; 13...O-O with
  ...Rfe8; 13...Qc5 14.Qd2 O-O 15.Rad1 Rae8 16.b3 b6 17.Bf3 e5 18.dxe6 Rxe6.
- *Plans at move 15:* 15...Qc5 or 15...b6 first, then ...e5 dxe6 Rxe6 and the weakness is gone; 15...a6 16.Re3 Qc5 17.Qd2 b5; Petrakov - Mololkin's ...a5, ...b6, ...Ra7.
- *Mistakes:* 12...Nxd5?? (43) 13.Qxh8+; 12...O-O? (11) 13.Nxe7+; 13...O-O-O? (16); **15...e5?? (24) 16.dxe6 Kg7 17.e7**, the right idea with his queen still on d4.
- *One fact explains it and lesson 9:* while his queen stands on d4, the pawn on e7 is the only guard of your knight on f6. Drive the queen away before you touch that pawn.
- *Rule:* give the bishop, keep the knight, guard e7. Queen off d4, then trade the e7-pawn away.

**5. He wants f5** [The f-pawn moves] (level 1, 0.23%, very costly). Start: T + 12.f4; asks also after 12...Rc8 13.f5 and after 13.b3 Qc5 14.Qxc5 Rxc5.
- *Question:* what is the f-pawn for, and what do you hit before it moves again?
- *Plans:* 12...Rc8 against c4; 12...O-O (2), which people handle best. Then 13.b3 Qc5! 14.Qxc5 Rxc5 or 13.f5 Bd7 14.Nd5 Qc5 15.Qxc5 Rxc5 16.b4 Rc8 17.Nxf6+ exf6.
- *Why ...Qc5 is so strong here:* the f-pawn has left f2, so the queen on d4 is **pinned to g1**. He can only trade or block with Qe3 or Qf2 [board].
- *Mistakes:* 12...a6? (23) 13.f5; 12...O-O-O? (18) 13.Nb5; 12...Qc5?! (6) 13.Qxc5 dxc5 14.Rad1, the same offer one move too early, with no rook on c8 to take back.
- *Queenless, after 14...Rxc5:* castle, and when Bf3 comes guard b7 (...Nd7, ...b6 or ...Rb8) before ...a6 and ...b5: 15.Bf3 a6? (7) 16.e5. Andersson - Larsen for the calm
  set-up, Razuvaev - Honfi for the danger (e5, b5, c5).
- *Rule:* answer the f-pawn with the c-file, and offer queens on c5 once a rook can take back.

**6. He castles long: your king can wait** [He castles long] (level 1, 0.36% + 0.12% for the twin, the costliest routine move). Start: M + 10.O-O-O; asks also after 10...Qa5 11.Kb1 and at 11.Nd5.
- *Question:* half of all players castle here. Would you?
- *Plans:* 10...Qa5; 10...Be6 (also good: 11.c5 O-O! 12.cxd6 Rc8 with his king on the c-file); 10...Qb6 (5) 11.Qxb6 axb6, which people score best with.
  Then, after 11.Kb1: 11...Be6 12.Nd5 Bxd5 13.exd5 Qc5; 11...Qc5 12.Qxc5 dxc5, heading for d4; 11...O-O (2) 12.f3 Be6 13.g4 Rfc8 14.h4 and the race with ...b5.
- *Mistakes:* 10...O-O? (9) 11.e5! dxe5 12.Qxd8 Rxd8 13.Rxd8+, because your bishop on c8 cuts the rooks off from each other; 11.Nd5 Qxa2?? (34) 12.Nc7+; 11.Kb1 Bd7? (9) 12.Nd5!.
- *Same question, other move:* 10.Rd1, where 10...Bd7 or 10...Qa5 is right and 10...Be6? (9) runs into 11.c5!.
- *Rule:* his queen and rook on your queen's file, rooks not connected: leave the file first, castle second. *Not when* your bishop already stands on c6 or d7: then castling is fine.

**7. The best square on the board** [same] (level 2, 0.18% + 0.22%, quiet). Start: T + 12.a3; then 12...Qe5 13.Qe3 (or 13.Rad1). *Same question after 12.b3*, where 12...Qe5, 12...a6, 12...Rc8 and 12...O-O are
all level. A nice contrast: ...a6 is wrong against 12.a3, because b4 comes in one go, and among the best moves against 12.b3.
- *Question:* he made a quiet move. Which pawn move does he want next, and which square stops it?
- *Plans:* 12...Qe5, stopping f4 and e5: 13.Qe3 g5!, 13.Rad1 Qxd4 14.Rxd4 g5, 13.Qxe5 dxe5; 12...Qc5 (2) 13.Qxc5 dxc5, which works here because his f-pawn is still at home; 12...Rc8 (2) or 12...O-O (3), the normal plan.
- *Mistakes:* 12...a6? (6) 13.b4!; 12...Qg5?! (5, and 7 after 12.b3) 13.f4!, handing him the move for nothing; 12...O-O-O? (26) 13.Nb5; after 13.Qe3, 13...Ng4?? (30), which one in six plays at 1800:
  14.Bxg4 Bxg4 15.Nd5 O-O 16.f4 Qxb2 17.Rab1 Qg7 18.f5.
- *Rule:* when he isn't threatening anything, take the square his next pawn move needs.

**8. Give up the best bishop, on purpose** [A price worth paying?] (level 1; rare in `reach`, 0.09%, because the repertoire plays 6...d6, but the
player has memorised the idea in four of the trainer's five Maroczy games, and meets it whenever White starts 3.c4 or 1.Nf3). Three starts, one idea:
6.Be3 Qb6 7.Nb3 Qd8 8.Nc3; 6.Be3 d6 7.Nc3 Qb6 8.Nb3; and 6.Nc2 d6 7.Nc3 (half of all players at 2000 play the knight out here).
- *Question 1:* your trainer takes on c3 with the Dragon bishop. What do you get for it?
- *Plan:* ...Bxc3+ bxc3, and the pawns on c3 and c4 can never be guarded by a pawn again. Everything goes at c4: ...b6 (which also stops c4-c5, his only way to dissolve them), ...Ba6 or ...Be6, ...Na5 or
  ...Ne5, a rook on c8. Best on the board in all three positions. Alternatives: 8...d6 (2) or 8...Nf6 (3) in the first, 7...Nf6 (2) in the third: normal development, nothing gained.
- *Question 2 (after 9.bxc3 Nf6):* each of White's tries needs its own answer, so give them their own `start`. At 2000 people play 10.f3 and 10.Bd3 equally often.
  - *10.f3 d6 11.Be2* (commonest in real games): everything at c4. 11...b6, 11...Qc7 or 11...O-O 12.O-O b6, then ...Ba6 and ...Na5.
  - *10.f3 d6 11.c5*, dissolving the doubled pawns: 11...d5! (memorised) 12.exd5 Nxd5. *Mistakes:* 11...O-O? (10), played by a third of 1800s, when 12.cxd6 leaves you the weak pawn; 11...dxc5 (5) 12.Qxd8+ Nxd8 13.Nxc5.
  - *10.f3 d6 11.Bh6*, stopping you from castling short: there is no threat behind it. 11...Be6, 11...Rg8, 11...Qc7 and 11...Nd7 are level; castle long later or walk the king. 11...Ne5? (8) allows c4-c5.
  - *10.Bd3:* 10...d6 11.O-O Ne5 12.Be2 Qc7, or 10...O-O (1), 10...b6 (1).
- *Model games, all from this exact position:* Sadzikowski - Vakhidov 2021 and Ochedzan - Sorm 2023 (...b6, ...Ba6, ...Na5, and the c-pawns fall); Hjartarson - Kazhgaleyev 2025 (...Be6, ...Rc8, ...Qa5).
- *Mistakes:* in the second position 8...Nf6?? (46): his knight went to b3 and opened the e3-bishop's line to your queen; 8...Qb4 (14). In the first, taking on b2 against 7.Nb5: 7...Bxb2?? (42) 8.Bxb6.
- *Not when* a piece can take back on c3. One extra step with its own `start` shows it: 6...d6 7.Nc3 Qb6 8.Ndb5 instead of 8.Nb3. Now 8...Bxc3+? (5) 9.Nxc3 wrecks nothing and the Dragon bishop is gone;
  8...Qa5! 9.Be2 a6 10.Nd4 Nxd4 11.Bxd4 Bxd4 12.Qxd4 Nf6 is the main position with ...Qa5 and ...a6 already in. Nor when his dark-squared bishop gets at your king before you've castled (watch Bh6).
- *Rule:* the bishop is worth a knight and a wrecked queenside, as long as only the b-pawn can take back.

**9. The other recapture** [same] (level 2, 0.16%). Start: T + 12.Nd5 Bxd5 13.cxd5; second ask after 13...O-O 14.b4 or 14.Rfc1.
- *Question:* he took with the c-pawn. What did that change, and which rook goes to c8?
- *Say so:* this is the recapture you want to see. In real games Black does better than expected after cxd5 (beyond chance, at both levels) and worse after exd5 (beyond chance for strong players), yet people take
  either way about equally often.
- *Plans:* 13...O-O and ...Rfc8 (the a-rook stays for a7), rooks off, knight to c5; 13...Rc8 (1); 13...Qb6 (2) 14.Qxb6 axb6. Against 14.b4, 14...Qb6! 15.Qxb6 axb6 16.f3 Rfc8
  17.Rfc1 Rxc1+ 18.Rxc1 Rxa2.
- *Mistakes:* 13...Qc5?! (7) 14.Qxc5 dxc5 15.f3 and b4: his centre is safe and your pawn stands on the knight's square; 14.Rfc1 Rac8 15.Bf1 Rxc1 16.Rxc1 Qxa2 17.Rc7;
  13...Nd7?? 14.Qxh8+. Unlike lesson 4, the e-pawn stays at home: 14.Rad1 e5? (26) 15.dxe6 fxe6 16.Qxd6, and 14...e6?? (45) 15.Qxf6. There is no e-file, so e7 isn't weak and needs no cure.
- *Rule:* exd5, look at e7; cxd5, look at the c-file.

**10. He won't trade** [same] (level 2, 0.22%, quiet; the sixth move that troubles Black most in strong and master games). Start: 6.Nc2 d6 7.Be2 Nf6 8.Nc3 O-O 9.O-O; then after 9...Nd7 10.Bd2 Nc5 11.b4 and 11.f3.
- *Question:* he keeps the pieces on. What did the retreat give you?
- *Plans:* 9...Nd7 (hardly anyone finds it: 4 / 4 / 7 / 17%), uncovering your bishop on his knight and heading for c5: 10.Bd2 Nc5 11.f3 a5, or 11...Be6; 11.b4 Bxc3! 12.Bxc3 Nxe4 13.Bb2 e5 14.Bd3 f5, a pawn up with
  weak dark squares, so level. 10...Bxc3 at once is level as well, and beat a 2741 in Le Quang Liem - Anton Guijarro, Olympiad 2024. 9...Be6 (1) and 9...a6 (1), with ...Rc8; 9...a5 (2). In the other order, 7...Be6 8.O-O Rc8 9.Ne3 Nf6 10.Nc3 Na5 also holds.
- *Mistakes:* 11.b4 Nxe4?? (34) 12.Nxe4 Bxa1 13.Qxa1: take on c3 first; 9...Bd7 (4), which also scores worst; ...Ne5, where f4 hits the knight. ...Na5 does badly in club games.
- *Rule:* if he won't trade, look at what each retreat stopped guarding. Here it's c3 and e4.

**11. A hole nobody can use** [An early visitor] (level 2, 0.34% + 0.20% for 10.e5). Start: M + 10.Nd5; second ask after 10...e5 11.Nxf6+ Qxf6 12.Qd3.
- *Question:* can you play ...e5 here, when it was wrong two moves ago?
- *Plans:* 10...e5 (scores best in practice); 10...O-O 11.Nc3 Qa5 12.Be2 Be6, back to normal with nothing lost; 10...Be6 (1) 11.Nxf6+ exf6 with ...f5 to come. After 12.Qd3 there is no threat: castle, ...Be6, ...b6,
  a rook behind d6. His knight is gone and his bishop can't reach d5, so nobody will ever live there.
- *Mistakes:* 10...e6?? (42), "kicking" the knight: 11.Nxf6+ and f6 can't be retaken without losing the queen; 10...Nxd5?? (43) 11.Qxh8+; 10...Qa5+ (2) 11.b4 is no blunder but people score terribly with it.
- *Same question after 10.e5:* 10...dxe5 11.Qxe5 O-O and the bind is gone; 11...Qb6? (31) 12.Nd5!.
- *Rule:* a hole matters only if a piece can live in it.

**12. Same position, different door** [No knight on c3 yet] (level 2, 0.22%, very costly). Start: 6...d6 7.Be2; asks also at 8.Nc3 and 9.Bxd4.
- *Question:* no knight on c3 yet. Does that change your plan?
- *Plans:* 7...Nxd4 8.Bxd4 Bxd4 9.Qxd4 Nf6, straight back to lesson 2 (10.e5 costs White 9, so nothing to fear); 7...Qa5+ 8.Nc3 Bxd4 9.Bxd4 Nxd4 10.Qxd4 Nf6, level and best in practice if you know the next two moves; 7...Nf6 (2), classical.
- *Mistakes:* 8...Qb4? (17) 9.Nb5! Bxc3+ 10.Nxc3 Qxb2 11.Nd5; 8...Nf6 (4), forgetting why the queen came; 9...e5? (21) 10.Be3 Be6 11.O-O Nge7 12.Nb5, which a quarter plays at 1800; 9...Nf6? (16) 10.Bxf6 exf6 11.Qxd6.
- *Rule:* the check is a detail; the trades are the plan.

**13. Queens off on move seven** [He takes on c6] (level 3, 0.23%, quiet). Start: 6.Nxc6; second ask after 6...dxc6 7.Qxd8+ Kxd8 8.Nc3.
- *Question:* which pawn takes, and do you mind losing the right to castle?
- *Plans:* 6...dxc6, best practical score in the chapter; then 8...e5 (9.f3 Bh6!, his good bishop goes), ...Be6, the king to c7 or e8, the knight to d7 and c5, ...a5. 6...bxc6 (1) 7.Nc3 Nf6 8.Be2 d6 9.O-O Nd7, queens on and a bigger centre; nearly everyone plays it.
- *No refutable mistake exists here:* after 8.Nc3 everything sensible is level, so the king on d8 is no emergency. 8...Be6 costs 2, 8...Bxc3+ 3. The wrong idea to correct is giving up the bishop when no queens are left to use the holes; compare lesson 8.
- *Rule:* with queens off, count which bishop has squares. His can't leave its own pawns; yours can.

**Order for the player:** 1, 2, 3, 4, 5, 6, 8 (level 1), then 7, 9, 10, 11, 12, 13. Quiet lessons: 2, 3, 7, 10, 13.
Lesson 8 is new and lesson 3 has moved up from tenth place, because of what the player has memorised and what works at 1800-2500 (section 7).

**Patterns for chapter.json:** trade-when-cramped, keep-the-knight, queen-first, prepared-b5, leave-the-loaded-file, guard-e7-after-exd5,
c-file-after-cxd5, prepared-queen-offer, take-the-square-he-needs, wreck-the-c-pawns, hole-needs-a-tenant, c5-before-the-knight.

**Maps:** (1) the main position T with both sides' plans; (2) the dream, knight against light-squared bishop: Kratos_Spartan - cutemouse83 after 26.Ke3; (3) the nightmare, queens and rooks only with e5 coming.

**Left to neighbours:** technique in the resulting endings (22), the trade principle in general (13), breaks in general (12), whole games (24), g3/d3 set-ups after 1.c4 (7).

## 7. What the tools settled

Engine figures are winning chances given up against the best move ("costs 4"). "People" and "practice" are Maia's figures at
1800 / 2000 / 2200 / 2500; "practice" is Black's expected score. None of these numbers belongs in a lesson.

### 7.1 What holds up at 1800-2500, and what doesn't

**[games]** compares games in which Black carried the plan out within ten moves with those in which he didn't, ratings taken out: score points per 100 games, with
the 95% margin. **Bold = more than chance.** Club = both players 1800-2500 online; strong = 2300 and up. About 70 comparisons were made, so three or four bold figures
are luck: trust the ones that agree with their neighbours. And "did it" flatters plans that only work when things are already going well.

*Dragon bishop still on the board, the same or nearly the same pawns (club about 1,700 games, strong about 3,800):*

| Plan | Club | Strong | Verdict for the player |
|---|---|---|---|
| ...Be6 | **+4.9 ±4.9** | +1.6 ±3.1 | yes |
| ...Be6, ...Qa5 and ...b5 | +5.6 ±8.6 | **+7.8 ±5.3** | **yes, the main plan** |
| ...b5 | +3.1 ±5.7 | +2.0 ±3.8 | yes, prepared |
| ...e6 and ...d5 | **+9.3 ±8.2** | +2.3 ±6.0 | a good extra |
| ...d5 | **+4.5 ±4.0** | 0 | take the chance if it comes |
| even trade ...Bxc3 | +2.2 ±7.7 | **+5.4 ±4.8** | yes, when only a pawn can take back or e4 falls |
| knights off on d4 | -1.4 ±4.9 | **+4.1 ±3.1** | fine |
| queens off | +1.2 ±5.2 | +3.4 ±3.7 | fine, no more |
| ...Qa5; ...Bc6 | +2.0; +0.1 | -0.5; +1.8 | neutral by themselves |
| ...a5 | **-5.8 ±5.6** | **+4.5 ±2.8** | only as part of the slow plan, exactly played |
| ...a5-a4 | -1.8 ±7.4 | **+4.7 ±3.7** | once his rook has left a1 |
| ...Nd7 | **-6.8 ±4.7** | +0.1 | with a purpose, not as a routine |
| ...Nc5 | -4.5 ±6.0 | **+3.9 ±3.1** | after ...a5 |
| the slow plan, ...Bc6, ...a5 and ...Nc5 | -2.6 ±8.5 | **+5.9 ±4.2** | alternative, not default |
| ...Na5 | **-11.1 ±7.2** | -4.0 ±6.1 | **avoid** (exception: doubled c-pawns, lesson 8) |
| ...Ne5 | +1.1 ±4.9 | **-5.5 ±3.2** | only when f4 is gone or impossible |
| ...Ng4 | +2.8 | **-5.1 ±4.8** | only with a concrete point |
| ...f5; ...e5 | -1.9; -3.0 | -3.8 ±5.0; -1.4 | no support |

*Three pieces each (queen, rooks, knight and light-squared bishop):*

| Plan | Club | Strong | Verdict |
|---|---|---|---|
| ...a6 and ...b5 | **+8.1 ±6.8** | +0.9 ±4.8 | **yes, the main plan** |
| ...Be6 and ...Qa5 | **+8.2 ±6.4** | -3.7 ±5.0 | yes: the trainer's set-up |
| ...Qc5 | +4.9 ±5.8 | +3.7 ±4.5 | leans yes at both levels |
| ...Qb6 | +3.0 ±5.6 | +3.1 ±4.8 | the same |
| queens off | -0.8 | +3.4 ±4.7 | neutral |
| ...Nd7 | **-7.7 ±6.6** | +0.5 | not as a routine: d5 and e4 lose their guard |
| ...Nc5 | -5.6 ±5.8 | **+4.7 ±4.3** | for exact players |
| ...Ne5; ...a5; ...f5 | +5.6 ±6.1; -4.2 ±6.0; -3.9 | -3.5; +1.2; +0.7 | nothing to claim |
| ...h5, ...g5, ...Qe5 | nothing either way | nothing | judge by the position (lesson 7) |

*White's plans that hurt Black (White's gain):* three pieces each, club: **e4-e5 +7.6 ±7.0** and **a4 +7.9 ±7.4**; strong: **Bg4 +5.6 ±4.9**, while f3 costs White **4.7**. Bishops on, strong: **Bg4 +9.4 ±5.0**,
**h3 +4.3 ±3.4**, while Qe3 costs White **5.5**. f4-f5, Nd5 and b4 don't stand out anywhere.

*How the structures score (difference from prediction):*

| Structure | Club | Strong |
|---|---|---|
| three pieces each, both castled short | +1.8 ±3.3 (830 games) | **+2.5 ±2.2** |
| Dragon bishop kept | -1.5 ±1.9 (2,376) | -0.3 ±1.6 |
| after Nd5 and exd5 | -3.7 ±4.5 | **-4.2 ±2.9** |
| after Nd5 and cxd5 | **+4.6 ±4.3** | **+4.7 ±3.3** |
| doubled c-pawns after ...Bxc3 | +4.6 ±10.1 (89) | **+7.0 ±5.4** (309) |

After cxd5 a rook on c8 helps club players (**+10.6 ±8.8**), and ...e6 or ...e5 hurts strong ones (**-18.7 ±7.6**, **-13.2 ±9.7**). After exd5 nothing Black does stands out. With doubled c-pawns, castling
short helped club players (**+22 ±18**), from few games. Queenless samples are too small to say anything.

**Received wisdom that did not survive, worth teaching as such**
- "...a5, ...Bc6, ...Nd7-c5 is *the* plan." For strong players yes; between 1800 and 2500 it goes with worse results.
- "...Na5 hits c4, so it's active." The worst-scoring plan of all at club level.
- "Trade queens and you're safe." No effect at club level.
- "...e5 always gives away d5." Not without a white knight (lesson 11). And ...e5 is the cure for e7 after exd5, once his queen has left d4 (lesson 4), but a mistake after cxd5 (lesson 9).
- "After Nd5 a white pawn on d5 cramps you." Only the e-pawn's version. cxd5 is good news.
- "...Rc8 is a blunder before ...Qa5, it drops a7." It costs a little: there is play for the pawn.
- "The king on d8 is in danger in queenless lines." After 6.Nxc6 dxc6 7.Qxd8+ nothing sensible loses anything.

### 7.2 The choice at move 8

| | Engine | Practice | Real games |
|---|---|---|---|
| 8...Bxd4 9.Qxd4 Nf6 | best | 44 / 45 / 45 / 46 | exact position: 4 club games, too few; its structure leans Black's way (7.1) |
| 8...Nf6 | costs 1 | 47 / 46 / 46 / 46 | after 9.Be2 O-O 10.O-O: 169 club games, 2.7 below prediction (±7.0) |
| 7...Qb6 (extra option) | level | 47 / 45 / 43 / 47 | with move 6: club +3.5 ±6.9 (165), strong **+5.8 ±3.8**, masters -0.4 |
| 8...Kf8, 8...Bf6, 8...e5 | cost 4, 6, 7 | - | - |

**Recommendation:** main road 8...Bxd4 (one position serves five move orders and it's the one the player knows); 8...Nf6 as a full alternative, clearly labelled as equal. Neither Maia nor the games give a reason to switch.
At move 6: 6...Nf6 and 6...Qb6 level, 6...d6 costs 1; people play 6...Nf6 60-76%. Real games: 6...Nf6 club +0.5, strong +1.7; 6...d6 club -3.4 (390 games), strong +0.7.

In the exact position 8...Nf6 9.Be2 O-O 10.O-O (club): **10...Be6 52.5% from 80 games** (4.7 above prediction, ±10.2; strong +3.6, masters +10) against 10...Bd7 39.1% from 46 (7.8 below, ±13.5). After 10...Bd7
11.Qd2 Bc6 12.f3, 70 club games brought only 34.3% (**13.9 below, ±10.4**); strong players do well there with 12...a5 and badly with 12...Nd7.

### 7.3 Lesson by lesson (numbers as in section 6)

**1.** 6.Nc3?? Nxd4 (or 6...Bxd4) wins a knight; 6...Nf6, played by 19 / 25 / 32 / 30%, and 6...d6 give up 47. 7...Nxd4, 7...Nf6 and 7...Qb6 are level; 7...Nh6 costs 4 (8.h3 is the answer, not 8.f3). 8...e5 costs 7 and is played by 14 / 8 / 3%: after 9.Be3 White threatens Nb5 and c5 and d6 falls. 9...e5 costs 7
(10.Qd2 Nf6 11.O-O-O Be6 12.Qxd6; 18 / 7 / 2 / 0% play it), 9...f6 9 (10.c5).

**2.** After 11.O-O: 11...Qa5 and 11...O-O level; 11...Qc7 and 11...Qb6 cost 3; **11...Rc8 costs only 4** (12.Qxa7 Bxc4 13.Bxc4 Rxc4 14.Qxb7 O-O). **11...a6 costs 6** (12.f4 Rc8 13.f5). The free move White wants most is f4.
- After 11...Qa5 White's best tries are 12.b4 (12...Qb6! level; 12...Qxb4 13.Rab1 costs 4; 12...Qc7 and 12...Qd8 cost 10-12) and 12.Rfd1 (12...Qe5 or 12...O-O; after 12...Rc8 13.Nb5! loses a pawn).
- After 12.Rac1 O-O 13.b3 almost everything is level: 13...Rfc8 14.Kh1 Qc5 15.Qd2 Bd7 16.f4 Bc6 17.Bf3 a5; 13...Bd7 14.Rfe1 Bc6; 13...Rac8 14.Rfe1 a6 15.Bf1 b5 16.cxb5 axb5 17.Nxb5 Qxa2. ...Be6 and ...Bd7-c6 are one plan
  in two steps: the bishop on e6 makes him spend b3, then it goes to c6 and looks at e4. 13...Qg5 costs 9.

**3.** After 10.O-O: 10...a5, 10...Bd7, 10...a6 level, 10...Nd7 1, **10...Be6 3** (11.f4, when 11...Bd7 and 11...Qc7 are best, 11...b6, 11...Rc8, 11...Qa5, 11...Ne8 cost 1, 11...a6 3, **11...Nd7 31**), 10...Qa5 4 (11.f4). *The recommended move is 3 points
below the best, yet it scored best of the main moves in club, strong and master games (small samples, wide margins; the structure figures in 7.1 point the same way). Tell the player so.*
- Active line checked move by move, every move of both sides sound: 10...Be6 11.Rc1 Rc8 12.b3 a6 13.f3 Qa5 14.Qd2 b5 15.cxb5 axb5 16.Rfd1 b4 17.Na4 Nd7; White slides from 59 to 46.
- Slow line, 10...Bd7 11.Qd2 Bc6 12.f3: 12...Nd7 and 12...a5 level, 12...Qa5 2, 12...a6 and 12...Re8 3. After **12...Nd7 13.b4!**: 13...Bxd4+ 0 (14.Qxd4 Qb6 15.Qxb6 Nxb6 16.e5 dxe5 17.a4 a5 18.b5 Bd7; 43 / 55 / 66 / 76 find it), 13...Nb6 and
  13...b6 8, **13...a6 36** (14.Bxg7 Kxg7 15.b5: the c6-bishop has no retreat, your own knight is on d7), **13...Ne5 40** (14.f4; 20% play it at 1800). After 12...a5 13.b3: 13...Nd7 and 13...Qc7 0, 13...Qb8 and 13...Re8 1, **13...a4 10** (14.b4 a3).
- White's other good set-up is h3 with Qc2 (11.h3).

**4.** After 12.Nd5: 12...Bxd5 best; 12...Rc8 costs 3 but scores terribly (26-29); 12...O-O costs 11, 12...Qc5 26 (Nc7+), 12...O-O-O 41, 12...Nxd5 43.
- 13.exd5: 13...O-O, 13...Qc5 and 13...Qb6 level, and **13...Qb6 does best in practice** (47 / 47 / 49 / 50). 14.Qxb6 axb6: the quiet 15.Rfd1 Kd7 16.a4 Ne4 17.Rd3 Nc5 is level. The trainer's line
  15.a4 Kd7 16.b3 Ne4 is sound, but what follows needs White's help: 17.Bd3 gives up 8 (17...Nd2) and 19.Rab1 another 8. Better for him is 17.Rfc1, level: 17...Kc7 18.Bf3 Ng5 19.Rc3 e5 20.dxe6 fxe6.
- 14.Rfe1 Rfe8 15.Bf1: 15...a6 (then ...Qc5 and ...b5), 15...b6, 15...Qc5 and 15...Qb6 level; 15...Nd7 costs 3; 15...Rac8, everyone's choice (40-47%), costs 2.
- **15...e5 loses 24 at once** (16.dxe6 Kg7 17.e7), yet after ...Qc5 has driven the queen from d4 the same push is the cure: ...e5 (or ...e6), dxe6 Rxe6.

**5.** After 12.f4: 12...Rc8 best; 12...O-O costs 2 and does best in practice (49 / 49 / 49 / 48 against 44 / 45 / 47 / 48); 12...Qc5 6; 12...O-O-O 18; **12...a6 23** (13.f5).
- The test of 12...Rc8 is **13.f5 Bd7 14.Nd5** Qc5 15.Qxc5 Rxc5 16.b4 Rc8 17.Nxf6+ exf6. Taking on f5 costs 4, every other bishop move loses it.
- 13.e5 is harmless (13...dxe5 14.fxe5 Nd7). 13.b3 Qc5 or 13...a6 level; 13...b5 loses 24.
- After 13.b3 Qc5 14.Qxc5 Rxc5: castle; once Bf3 has come, guard b7 (...Nd7, ...b6, ...Rb8) *before* ...a6, because 15.Bf3 a6 costs 7 (16.e5 uncovers b7).

**6.** 10.O-O-O: 10...Qa5 best, **10...Be6 just as good** (11.c5 O-O! 12.cxd6 Rc8 and his king stands on the c-file; 11...dxc5 costs 7); 10...Bd7 2; 10...Qb6 5 but best in practice
(45 / 45 / 46 / 47); 10...O-O 9; 10...Qc7 and 10...a6 over 20. Only 38% of 2000s find 11.e5.
- Why castling fails: with the bishop on c8 the a8-rook can't reach d8, so 11.e5 dxe5 12.Qxd8 Rxd8 13.Rxd8+ wins a rook.
- 10.Rd1: 10...Bd7 or 10...Qa5; here **10...Be6 costs 9 (11.c5!)**, because his king isn't on the c-file.
- 10...Qa5 11.Kb1 guards a2 and so threatens Nd5: 11...Be6, 11...Qc5 best, 11...Qe5 and 11...O-O cost 2, **11...Bd7 9** (12.Nd5!).
- 11.Nd5 at once: 11...Be6!, and not **11...Qxa2?? 12.Nc7+** (34; a third to a half of all players take). The queen on a5 was guarding c7.

**7.** 12.a3: 12...Qe5 best (13.Rad1 Qxd4 14.Rxd4 g5!, or 13.Qxe5 dxe5, or 13.Qe3 g5!); 12...Qc5 costs 2 and does best in practice from 2000 up (45 / 46 / 48 / 51); 12...Rc8 2, 12...O-O 3,
12...Qg5 5 with the worst practical score (13.f4! gains the very move the queen should stop), 12...a6 6 (13.b4!), 12...O-O-O 26 (13.Nb5).
- 12.b3: 12...Qe5 and 12...a6 0, 12...Rc8 and 12...O-O 1, 12...Qc5 4, 12...Qg5 7, 12...O-O-O 24.
- After 13.Qe3: 13...g5 0, 13...O-O 4, **13...Ng4 30** (14.Bxg4 Bxg4 15.Nd5 O-O 16.f4 Qxb2 17.Rab1 Qg7 18.f5; 16 / 12 / 7 / 2% play it).

**8.** *6...Qb6 7.Nb3 Qd8 8.Nc3:* **8...Bxc3+ 0** (people find it 19 / 39 / 62 / 69), 8...d6 2, 8...Nf6 3. After 9.bxc3 Nf6 10.f3 d6 11.Be2: 11...Qc7, 11...b6, 11...O-O level, 11...Be6 2, 11...Nd7 3, 11...Bd7 6, 11...Ne5 7.
After 10.f3 d6 11.c5: 11...d5 0 (people 24 / 31 / 45 / 70), 11...dxc5 5, 11...Be6 6, 11...O-O 10 (31 / 24 / 16 / 8), 11...Ne5 11. After 11.Bh6: 11...Be6, 11...Rg8, 11...Qc7, 11...Nd7 0, 11...b6 1, 11...Qb6 3, 11...Bd7 5, 11...Ne5 8.
After 9...Nf6 10.Bd3: 10...d6 0, 10...O-O 1, 10...b6 1, 10...Ne5 2, 10...Qc7 2 (these three positions: short search). White's 11th move in 67 real games: 11.Be2 43%, 11.c5 25%, 11.Bh6 15%.
Other seventh moves: 7...Qb4+ 1 (best in practice, 54 / 52 / 50 / 49), 7...Qc7 2. 7.Nb5: 7...Qa5+ 0 (8.N5c3 Nf6 9.Nd2 O-O), 7...Qd8 2, **7...Bxb2 42**.
- *6...d6 7.Nc3 Qb6 8.Nb3* (White's commonest, and 5 worse for him than 8.Ndb5): **8...Bxc3+! 0** (9.bxc3 Qc7 10.Be2 Nf6 11.f3, then 11...Be6, 11...O-O, 11...Ne5 level, 11...b6 and 11...Nd7 2), 8...Qd8 5, 8...Qb4 14, **8...Nf6 46**.
  8.Ndb5 Qa5 0 (9.Be2 a6 10.Nd4 Nxd4 11.Bxd4 Bxd4 12.Qxd4 Nf6: the main position again), 8...Bxc3+ 5, 8...Qd8 9. 8.Nd5 or 8.Nxc6: 8...Qxb2!.
- *6.Nc2 d6 7.Nc3:* **7...Bxc3+ 0** (8.bxc3 Nf6 9.f3 Be6 10.Be2 Rc8 11.Ne3 Nd7 12.Rb1 b6; people 5 / 11 / 31 / 65), 7...Nf6 and 7...Be6 2. After 8.bxc3 Nf6 9.f3: 9...Be6 0, 9...O-O and 9...Qa5 1, 9...b6 and 9...Na5 2.

**9.** 13.cxd5: 13...O-O best and good in practice (50-53); 13...Rc8 costs 1, 13...Qb6 2, **13...Qc5 7** (14.Qxc5 dxc5 15.f3 and b4), 13...O-O-O 8 (14.e5!), 13...Nd7 47 (14.Qxh8+).
- 14.b4: 14...Qb6! (15.Qxb6 axb6 16.f3 Rfc8 17.Rfc1 Rxc1+ 18.Rxc1 Rxa2 wins a pawn; 57 in practice) or 14...Qa3.
- Against 14.Rfc1 or 14.a3 the right rook is the **f-rook**: 14.Rfc1 Rac8 15.Bf1 Rxc1 16.Rxc1 Qxa2 17.Rc7. People put the a-rook there (64 / 64 / 52 / 25%). Against **14.Rad1** it is the other way round, 14...Rac8 0 (15.Rd3 Qc5 16.Qxc5 Rxc5 17.Rb3 Rc2), 14...Rfc8 2.
- 14.Rad1: 14...Qb6 2, **14...e5 26** (15.dxe6 fxe6 16.Qxd6), **14...e6 45** (15.Qxf6).

**10.** At 2000 White answers 6...d6 with 7.Nc3 51% (lesson 8), 7.Be2 41%. 6...b6 and 6...e6 cost 1, 6...Nf6, 6...Nh6, 6...Qb6 2.
- After 7.Be2 Nf6 8.Nc3 O-O 9.O-O: **9...Nd7 0** (10.Bd2 a5 11.Be3 Nc5 12.f3 a4), 9...a6 and 9...Be6 1, 9...a5 2, 9...Bd7 and 9...Qa5 4.
- After 9...Nd7 10.Bd2: 10...a5, 10...b6, 10...Bxc3, 10...Nc5 and 10...Re8 all level, 10...a6 1, 10...Nde5 2. 10...Nc5 11.b4: 11...Bxc3 0 (12.Bxc3 Nxe4 13.Bb2 e5 14.Bd3 f5), 11...Ne6 1, 11...Nd7 3, **11...Nxe4 34** (12.Nxe4 Bxa1 13.Qxa1). 11.f3: 11...Bd7, 11...Be6, 11...a5, 11...Rb8, 11...Qb6 all 0-1.
- 7...Be6 8.O-O Rc8 9.Ne3 Nf6 10.Nc3: 10...Na5 0 (11.Qa4+ Nd7), 10...O-O 1, 10...a6 and 10...Nd7 2, 10...Ne5 and 10...Bd7 5.

**11.** 10.Nd5: 10...O-O 0 (11.Nc3 Qa5 12.Be2 Be6 13.O-O Rac8), 10...e5 0 (best practice, 49 / 48 / 48 / 48), 10...Be6 1 (11.Nxf6+ exf6 and ...f5), 10...Qa5+ 2 (11.b4 Qd8; practice only 34-41), 10...Bd7 8, **10...e6 42** (11.Nxf6+; 8 / 8 / 6 / 4%),
**10...Nxd5 43**.
- After 10...e5 White at 2000 plays 11.Nxf6+ 51%, 11.Qd3 19%, 11.Qe3 15% (then 11...Nxd5 12.cxd5 is good for Black), 11.Qd2 10% (11...Nxe4). After 11.Nxf6+ Qxf6 12.Qd3: 12...O-O, 12...Kf8, 12...b6, 12...Be6, 12...Qd8 0-1, 12...Ke7 6.
- 10.e5 costs White 9. 10...dxe5 11.Qxe5: 11...O-O 0 (12.Be2 Bg4 13.Rd1 Qb6), 11...Be6 1, 11...Bd7 2, 11...Bg4 3, **11...Qb6 31** (12.Nd5!).

**12.** 7.Be2: 7...Nxd4, 7...Qa5+ (best practice, 47 / 47 / 48 / 50) and 7...Qb6 level, 7...Nf6 2 (81% play it). 7...Nxd4 8.Bxd4 Bxd4 9.Qxd4 Nf6: 10.Nc3 and 10.f4 are best, 10.e5 costs White 9.
- 7...Qa5+ 8.Nc3: 8...Bxd4 0, 8...Nxd4 1, 8...Bd7 3, 8...Nf6 4, **8...Qb4 17** (9.Nb5! Bxc3+ 10.Nxc3 Qxb2 11.Nd5; 17 / 16 / 12 / 6%).
- 8...Bxd4 9.Bxd4: 9...Nxd4 0, **9...Nf6 16** (10.Bxf6 exf6 11.Qxd6), 9...f6 20, **9...e5 21** (10.Be3 Be6 11.O-O Nge7 12.Nb5; 25 / 22 / 15 / 5%).

**13.** 6...dxc6 0 (practice 53 / 54 / 54 / 54; only 3 / 5 / 8 / 15% play it), 6...bxc6 1 (54 / 53 / 52 / 52). After 7.Qxd8+ Kxd8 8.Nc3: 8...e5 0 (9.f3 Bh6!), 8...h5, 8...Bd4, 8...Kc7, 8...Ke8 0-1, 8...Nf6 1, 8...Be6 2, 8...Bxc3+ 3, 8...e6 4.
Real games: 6...bxc6 3 below prediction at club level (94 games); 6...dxc6 only 10 games.

## 8. Practice positions

All looked at with `ask pos`; Black to move unless it says White. After the arrow: the answers, with what each gives up if more than 0. **Same** = same structure, **other** = looks different,
**exception** = the usual rule is wrong. Pick three a lesson; the rest are spares. Never name the idea in the prompt, and copy the FEN from here (puzzles are already one move on).

**1. First trades**
- *Same:* `r2q1rk1/1p1bppbp/2np1np1/p7/2PNP3/2N1B2P/PP1QBPP1/R4RK1 b - - 1 11` -> Nxd4 only. [game](https://lichess.org/RWH0Lg1K/black#21)
- *Same:* `r1b2rk1/pp2ppbp/2np1np1/q7/2PNP3/P1N1B2P/1P1Q1PP1/R3KB1R b KQ - 0 10` -> Nxd4 only (11.Bxd4 Nxe4). [puzzle](https://lichess.org/training/LH3O1)
- *Other* (Open Sicilian, easy): `r3k2r/2qbppbp/p1np2p1/1p1P4/3N4/1B2BQ2/PPP2PPP/R4RK1 b kq - 0 13` -> Nxd4 only. [puzzle](https://lichess.org/training/pPHae)
- *Other* (Queen's Gambit, a plan for a cramped side): `r1bq1rk1/pp1nbpp1/2p1pn1p/8/2BP3B/2N1PN2/PP3PPP/2RQK2R b K - 0 10` -> a6, Nd5, b5 1, c5 1, b6 2. Turner - Lohia, 4NCL 2026.
  [game](https://lichess.org/broadcast/4ncl-division-1-2025-2026/round-6/67O0ouYy/zmSsOPYg#19)
- *Exception:* `r1bq1rk1/pp2ppbp/2np2p1/8/2PNP1B1/2N1B3/PP3P1P/R2QK2R b KQ - 0 10` -> Bxg4 only (the "good" trade Nxd4 costs 48, Bxd4 9). [game](https://lichess.org/askxYluP/black#19)

**2. Three pieces each: who goes first?**
- *Same:* `r1r3k1/1p2ppbp/p2pbnp1/q7/2P1P3/PPN1B3/3QBPPP/3R1RK1 b - - 0 14` -> b5, Rab8 2, Nd7 3 (Qxa3 11, played by 71%: 15.Ra1 Qb4 16.Ra4 Qxb3 17.Bd1). Ervan - Sindarov, Asian Hybrid 2021.
  [game](https://lichess.org/broadcast/asian-hybrid-championship-2021/round-2/8msi3Gu6/6F52OhvA#27)
- *Same:* `r1r3k1/1p2ppbp/p2pbnp1/q7/2P1P3/1PN1BP2/P2QB1PP/2R2RK1 b - - 0 14` -> b5, Rab8 1, b6 2 (Nd7 7). [game](https://lichess.org/RvUJFQGB/black#27)
- *Other* (colours reversed, White to move): `2rqk2r/p5bp/1pn1bpp1/2pnp3/8/P1NP1NP1/1P1BPPBP/2RQ1RK1 w k - 1 13` -> Nxd5 only (13...Bxd5 14.b4). [game](https://lichess.org/POzpSNYD#24)

**3. The other road: keep the bishop**
- *Same:* `r1r3k1/4ppbp/3pbnp1/qQ6/3BP3/1PN2P2/P3B1PP/2R2RK1 b - - 0 17` -> Nxe4 only (18.Bxg7 Qa7+; others 39 or more, and hardly anyone finds it). Sharma - Avila Pavas 2023, the moment of the shot. [game](https://lichess.org/broadcast/fide-world-junior-chess-championship-open/round-7/fXV7Jwk3/M2wID9aY#18)
- *Same:* `2r2rk1/1p2ppbp/p2pbnp1/q7/2PBP3/1PN2P2/P2QB1PP/2R2RK1 b - - 2 14` -> b5 only (others 4 or more). Kletsmajoortje - lainix; use it only if that game isn't the lesson's line.
- *Same, after a slow start:* `r4r2/1p1nppkp/1qbp2p1/p7/2P1PP2/1PN5/P3B1PP/2RQ1R1K b - - 2 16` -> a4, Nf6 2 (Nc5 4). [game](https://lichess.org/IDW2GHac)
- *Same:* `r5k1/4ppbp/3pbnp1/1p6/4P3/1PR1BP2/P3B1PP/5RK1 b - - 0 18` -> Ng4, Rxa2 2. baemothblind - senecastar2. [game](https://lichess.org/game/SlpBVxDp)
- *Other* (King's Indian, a quiet choice): `r1bqr1k1/pppn1pbp/3p1np1/4p3/2PPP3/2N2N2/PP3PPP/R1BQRBK1 b - - 3 9` -> exd4, h6, a6, a5, b6, Qe7 1. Duda - Carlsen 2026, 0-1 with 9...a5.
  [game](https://lichess.org/broadcast/2026-chesscom-open--playoffs--winners/final--game-4/IDvCBFWr/ESwn91bW#17)
- *Exception* (don't push ...b5 yet): `r1r3k1/1p1bppbp/p2p1np1/q7/2PBP1P1/2N2P2/PP1QB2P/1K1R3R b - - 0 14` -> Be6, Rab8 4 (b5 17, played by 75%: 15.g5 Nh5 16.Nd5 Qd8 17.Nb6). [game](https://lichess.org/Gydscg1e/black#27)

**4. The knight lands on d5**
- *Same:* `q1r3k1/3npp1p/1p1p2p1/3P4/1PPQ1P2/r4B2/6PP/1R2R2K b - - 0 26` -> Re8 only. Smirin - Zwardon 2021.
  [game](https://lichess.org/broadcast/european-hybrid-qualification-2021/round-11/hVuxN5Jw/e8GW8ISO#51)
- *Same:* `3rr3/1p2ppk1/p2p1n1p/2nP4/2P2B1q/1P2QP2/P1B1K1P1/2R1R3 b - - 0 37` -> e5 only. [puzzle](https://lichess.org/training/DuDFh)
- *Other* (Queen's Gambit): `r2qr1k1/1b1n1ppp/1pp2b2/pP1p4/P2P4/2N1PN2/4BPPP/2RQ1RK1 b - - 0 14` -> c5 only. Dubov - Niemann 2025.
  [game](https://lichess.org/broadcast/hans-niemann-vs-daniil-dubov--levitov-chess/game-14/mx3jb6ID/rIo3TgYa#27)
- *Same, several answers:* `r4rk1/1p1npp1p/3p2p1/p2P4/2PR4/8/PP2BPPP/4R1K1 b - - 1 17` -> a4, Rfe8, Nc5 2, Rfb8 2. [game](https://lichess.org/m4rVCsiL/black#33)
- *Exception* (no bishop left to give, so nobody takes): `5rk1/1p2ppbp/p1rp1np1/q2N2B1/2P1P3/3Q4/PP3PPP/3RR1K1 b - - 5 15` -> Re8 only (guard e7 and leave the knight alone; Nxd5 3, played by 57-66%; Qxa2 41).
  Petriashvili - Ansat, Turkish Super League 2024-25. [game](https://lichess.org/broadcast/turkiye-is-bankas-satranc-super-ligi-2024-2025-turkish-super-league/round-12/MS1mtg6T/KeSfrrg5#29)
- *Same* (either piece may take while your Dragon bishop is on): `r1r3k1/4ppbp/p2pbnp1/1p1N4/2P1P3/1P3P2/P2BB1PP/2R2RK1 b - - 0 16` -> Nxd5, Bxd5 2 (Nxe7+ was threatened; bxc4 39, played by 21% at 1800). [game](https://lichess.org/game/RvUJFQGB/black#31)

**5. He wants f5**
- *Same:* `2r2r2/1p2ppkp/p2p1np1/q3n3/2P1PP2/1PN5/P1NQ2PP/R4RK1 b - - 0 17` -> Nxc4 only. [puzzle](https://lichess.org/training/fESEt)
- *Other side of the board* (White to move): `r4r2/1p1nppkp/1qnpb1p1/8/p1P1PP2/2N1Q3/PPN1B1PP/1R3RK1 w - - 0 17` -> f5 only. [puzzle](https://lichess.org/training/uuLpI)
- *Exception* (the queen offer is wrong): `r1b2rk1/1p2pp1p/p2p1np1/q7/2PQPP2/2N4P/PP2B1P1/R4RK1 b - - 0 13` -> Be6, Rd8 2, Qc7 2 (Qc5 8, Bd7 7). [game](https://lichess.org/aM5vTHGK/black#25)
- *Spare:* `r1r3k1/1p2pp1p/p2p1np1/q3n3/2PQP3/P1N5/1P2BPPP/2RR2K1 b - - 2 16` -> Qc5, Ned7, Nc6 2. [game](https://lichess.org/Gh7oLs0t/black#31)

**6. He castles long: your king can wait**
- *Same* (e5 is threatened): `r4rk1/pp1qpp1p/3p1np1/8/2PQP3/2N5/PP3PPP/3R1RK1 b - - 4 13` -> Qc6, Qc7, Qc8 1, Rfd8 2 (Rac8 20, a6 21, Rfc8 16). [game](https://lichess.org/59f6FhBe/black#25)
- *Other side of the board* (White to move): `2r5/2qkpp1p/p1rp1bp1/8/2P1PB2/3Q4/P4PPP/2R2RK1 w - - 0 26` -> e5 only. [puzzle](https://lichess.org/training/opO3n)
- *Exception* (here castling is right): `2rqk2r/1p2ppbp/p2pbnp1/8/2PQP3/2N1BP2/PP4PP/1K1R1B1R b k - 0 14` -> O-O. [game](https://lichess.org/oEBP5hGd/black#27)

**7. The best square on the board**
- *Same:* `2r2rk1/Bp2ppbp/3pq1p1/8/2P1P1n1/1PN5/P2Q1PPP/3R1RK1 b - - 0 15` -> Qe5 only. [puzzle](https://lichess.org/training/cn8vh)
- *Same:* `r3k1r1/pb2pp1p/1p1pn3/q5p1/2P1Pb2/P1N1BP2/1P3QPP/2RR1BK1 b q - 4 18` -> Bxe3, Qe5 (all others 11 or more). [game](https://lichess.org/7Oo0WmSY/black#35)
- *Other* (Alapin, isolated pawn): `r1br2k1/p3bppp/1p2pn2/7q/1nBP4/P1N1BN2/1P2QPPP/R2R2K1 b - - 0 14` -> Nbd5 (Nc6 5). Yudin - Artemiev, World Blitz 2022.
  [game](https://lichess.org/broadcast/2022-fide-world-blitz-championship--boards-41/round-7/sjtJlHTH/QuQxTJbu#27)
- *Exception* (the square that was wrong in the lesson is right here, because no rook stands on f1, so f4 would simply lose a pawn): `r1r3k1/1p1npp1p/p2pb1p1/q7/2P1P3/1PN5/PQ2BPPP/1RR3K1 b - - 1 16` -> Qg5, Nf6 1, h5 1, Rab8 1, Qe5 2
  (b5 11; Nc5 38, because b4 forks). Moeller - Finek, Berlin 2025, 0-1. [game](https://lichess.org/broadcast/berlin-u25-open--rapid/round-5/fbn4j8HV/jPW32TOW#31)

**8. Give up the best bishop, on purpose**
- *Same* (don't grab): `r3k2r/pp2pp1p/2npbnp1/q7/2P1P3/2P2P2/P1N1B1PP/R1BQ1RK1 b kq - 2 11` -> Qa4, O-O, b6 1, Nd7 2, Rc8 2, Qxc3 2 (**Bxc4 40**: 12.Bxc4 Qxc3 13.Bb3; a third of 2500s fall for it). Gharibyan - Gabuzyan 2021.
  [game](https://lichess.org/broadcast/stepan-avagyan-memorial--2021/round-2/69uzmbdK/XH5UXEu8#21)
- *Same:* `r1b1k2r/ppqppp1p/2n2np1/8/2P1P3/1NPBB3/P4PPP/R2QK2R b KQkq - 4 10` -> Ne5 (O-O, d6, b6 3-4). Kazarian - Song Yuxin 2024, 0-1 (10...Ne5 11.Qe2 b6 12.a4 Ba6).
  [game](https://lichess.org/broadcast/sunway-formentera-festival-2024/round-5/plaUMzkq/2SWFkSn1#19)
- *Other* (Nimzo-Indian pawns): `r1bq1rk1/p4ppp/1pnppn2/2p5/2PP4/P1P1P1N1/4BPPP/R1BQ1RK1 b - - 1 10` -> Na5, Ba6 2 (h6 3, Bb7 4). Divya Deshmukh - Kourkoulos-Arditis, World Cup 2025, 0-1 (10...Ba6 11.e4 Na5 12.f4 cxd4 13.cxd4 Bxc4).
  [game](https://lichess.org/broadcast/fide-world-cup-2025--round-1/game-1/t8DzIZPc/Zwa3rVXq#19)
- *Same* (take first, then step back; hardly anyone does): `r1q2rk1/pp2ppbp/2np2p1/8/2P1P1b1/2N1BP2/PPN3PP/2RQ1RK1 b - - 0 13` -> Bxc3 only (14.bxc3 Be6; the plain Be6 7, played by 60-81%; Bd7 10). [game](https://lichess.org/game/4nQKTonW/black#25)
- *Same, two good trades:* `r1b2rk1/pp2ppbp/2np2p1/q1n5/2P1P3/2NBB3/PPNQ1PPP/1R3RK1 b - - 12 12` -> Nxd3, Bxc3 2 (b4 was threatened; Ne5 42, Be6 37). Das - Aswath, Bangalore 2024, 0-1 with 12...Bxc3 13.bxc3 Nxd3 14.Qxd3 Be6.
  [game](https://lichess.org/broadcast/1st-bangalore-international-grandmasters-open--group-a/round-8/JwQUpyD0/2ni6XEP7#23)

**9. The other recapture**
- *Same:* `2rq1rk1/p2bpp1p/1p1p2p1/3P4/3QPn2/2N2N2/PP3PPP/R4RK1 b - - 0 17` -> Rxc3 only. [puzzle](https://lichess.org/training/jUwxv)
- *Same:* `2r5/pp2ppkp/3p1np1/3P4/2q1P3/P1Nr4/1P2QPPP/2RR2K1 b - - 0 23` -> Rxc3 only (Rxd1+ 35, played by 70-39%). [puzzle](https://lichess.org/training/RwfrV)
- *Other* (London, White to move): `r4rk1/pp2bppp/1q2p3/3p1b2/B2P4/1Q2P1BP/PP3PP1/2R2RK1 w - - 1 19` -> Rc7, Rc3 3 (Qxb6 17, played by 47-39%). [game](https://lichess.org/game/VOjolBd9#36)
- *Same, quiet:* `r4rk1/pp1qppbp/3p1np1/3P4/3BP3/2N5/PP3PPP/R2Q1RK1 b - - 3 14` -> b5, Rfc8, Rfb8, Qc7, Qd8 2 (a6 3, Rac8 4, e5 7). [game](https://lichess.org/5rwdAkRu/black#27)
- *Exception* (now the e-pawn may move: his queen is off d4 and your king guards f6): `8/1p2ppk1/1q1p1np1/3Pr2p/p3P3/P6P/1P3PP1/1BQ1R1K1 b - - 0 29` -> e6, h4 1, Kg8 2 (4-6% find e6; Qd4 4, played by half; Qb3 and Qa5 41). Vogel - Morawietz, Bavarian Open 2026.
  [game](https://lichess.org/broadcast/29th-open-bavarian-chess-championship/round-4/4rWqhlP7/WsoA4kY0#57)

**10. He won't trade**
- *Same:* `2rq1rk1/4ppbp/p2pb1p1/1pn5/1PP1P3/2N1N3/PB2QPPP/1R1R2K1 b - - 0 17` -> Bxc3 only. [game](https://lichess.org/QsNcQuqv/black#33)
- *Same:* `r1bq1rk1/pp2ppbp/2np2p1/2n5/2P1P3/2N5/PPNBBPPP/2RQ1RK1 b - - 9 11` -> Bxc3, a5 2 (12.Bxc3 Nxe4). angryWukong - TargetPractice22. [game](https://lichess.org/rs5n6ya8)
- *Same:* `2r2rk1/pp2ppbp/3p2p1/q1n5/2P1P3/2NB4/PP1Q1PPP/R2R2K1 b - - 8 16` -> Nxd3, Bxc3. [game](https://lichess.org/zjwiyEnu/black#31)
- *Other* (Queen's Indian pawns): `r2q1rk1/pbpnb1pp/1p2p3/3n1p2/3PP3/P1NB1N2/1P3PPP/R1BQ1RK1 b - - 0 11` -> Nxc3 only (fxe4 52, played by 57-17%). [puzzle](https://lichess.org/training/xGSbH)

**11. A hole nobody can use**
- *Same:* `2r1kb1r/1pq2p1p/p2p1np1/4p3/2P1P3/3Q3P/PP3PP1/R1B1KB1R b KQk - 0 15` -> Qc6 (Bg7, Be7 4). [game](https://lichess.org/uFki5E2z/black#29)
- *Same:* `2r1k2r/1p2pp1p/3p2p1/2n5/1pP1P3/1PbBBP2/P3K1PP/2R4R b k - 3 20` -> e5, Kd7 1, Ra8 2, b6 2, e6 2 (Nxd3 7). [game](https://lichess.org/tnUWife1/black#39)
- *Same:* `r1bq1rk1/pp2ppbp/3p1np1/2n5/2PNPB2/2N2B2/PP3PPP/R2Q1RK1 b - - 0 10` -> e5 (a fork, so the hole doesn't matter). [puzzle](https://lichess.org/training/gfKEC)
- *Other* (Sveshnikov pawns): `r1bq1rk1/pp1nbppp/3p4/PN1Pp3/8/8/1PPBBPPP/R2QK2R b KQ - 0 12` -> f5, a6, h6 1, Nf6 2, Nc5 2. Vachier-Lagrave - Abdusattorov 2023.
  [game](https://lichess.org/broadcast/chessable-masters--division-2/day-4--winners-final/5kjvz8tY/Q1efQ6Ei#23)

**12. Same position, different door**
- *Same:* `r1bqkb1r/pp2pp1p/2np1np1/8/2PNP3/2N5/PP2BPPP/R1BQK2R b KQkq - 1 7` -> Nxd4, Bg7 2, Qa5 2, a6 2. [game](https://lichess.org/8JE89BlT/black#13)
- *Same:* `r1bq1rk1/1p2ppbp/2np2pB/p3n3/2PNP3/2N2P2/PP1QB1PP/2KR3R b - - 0 12` -> Nxd4 only (13.Bxg7 Nxe2+; 41-62% find it). [puzzle](https://lichess.org/training/cygPE)
- *Same:* `r1b2rk1/pp1qppbp/6p1/8/2PN4/1P2B3/1P2QPPP/R4RK1 b - - 0 14` -> Bxd4 only (15.Rfd1 e5). [puzzle](https://lichess.org/training/SFmNZ)
- *Other:* borrow one of lesson 1's two spares (Open Sicilian or Queen's Gambit).
- *A judgement question, both right* (trade first or push first?): `1r3rk1/1p1qppbp/p1np1np1/8/2PNP3/1PNQBP2/P5PP/R4RK1 b - - 0 13` -> b5, Rfd8 1, Nxd4 1 (played by 20-40%). Movsesian - Durarbayli, Lindores Abbey Blitz 2021.
  [game](https://lichess.org/broadcast/lindores-abbey-blitz/round-91/OnOK0zcI/zQaJSCzg#25)

**13. Queens off on move seven**
- *Same:* `r1bk1b1r/pp2pp1p/2p2np1/8/2P1P3/2N5/PP3PPP/R1B1KB1R b KQ - 1 8` -> e5, Nd7, Ke8, h5 2 (the natural Bg7 3, played by 73-44%). [game](https://lichess.org/L665fA7L/black#15)
- *Other* (Berlin-like): `r2r4/ppkn1n1p/2p1bpp1/4p3/2P1P3/1PNB1N1P/P2R1PP1/2KR4 b - - 6 19` -> Nc5, Nd6 1, b6 1, a6 1, a5 2. [game](https://lichess.org/game/iahjHcQ4/black#37)
- *Other:* `r1b4r/pp1nk2p/2p2ppn/4p3/2P1P3/2NB3P/PP1N1PP1/3R1RK1 b - - 3 13` -> Nc5, Nf7, Rd8, Re8 1, Nf8 2. [game](https://lichess.org/game/hZ0m5KGs/black#25)
- *Same, a tactic:* `2r2k2/R3pp1p/1p1p2p1/nP1K4/2P1P3/5P2/4B1PP/8 b - - 0 36` -> Nb3 only (Rc5+ 46). [puzzle](https://lichess.org/training/axvSf)
- *Exception, mild* (giving the bishop is as good as keeping it, because ...Be6 already hits c4): `r2k2nr/pp2ppbp/2p1b1p1/8/2P1P3/2N3P1/PP3P1P/R1B1KB1R b KQ - 0 9` -> Nf6, Bxc3+ 1, Ke8 2, h5 2, Kc7 2. [game](https://lichess.org/game/zUBfdk9l/black#17)

## 9. Moves of the main model games

All replayed as legal. *Part* means the source gives only these moves.

- **Geller - Larsen 1967:** 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7 6.Be3 d6 7.Be2 Nh6 8.O-O O-O 9.Qd2 Ng4 10.Bxg4 Bxg4 11.Nc3 Qa5 12.Rac1 Rfc8 13.b3 a6 14.Rc2 b5 15.Nd5 Qxd2 16.Rxd2 Bxd4 17.Bxd4 Rab8 18.Rc1 Kf8 19.Bb2 bxc4 20.Rxc4 Ke8 21.Rdc2 Kd7 22.f3 Be6 23.Rd2 a5 24.h4 Rb5 25.Ra4 f6 26.Kh2 Bxd5 27.Rxd5 Rxd5 28.exd5 Nb4 29.Rxa5 Rc2 30.a3 Rxb2 31.axb4 Rxb3 32.Ra7+ Ke8 33.Ra8+ Kf7 34.Rb8 Rd3 35.Rb5 Rd4 36.Kg3 g5 37.hxg5 fxg5 38.Kf2 Rd2+ 39.Kg3 h5 40.Kh3 Rd3 41.Kg3 Kf6 42.Kf2 Rd2+ 43.Kg3 Rd4 44.Kh3 g4+ 45.fxg4 Rxg4 46.Rb8 Rd4 47.Rb5 Re4 48.Rb8 Re5 49.Rb5 e6 50.Rb8 Rxd5 51.b5 Rd4 52.Rh8 Rb4 53.Rh6+ Kf7 54.Rxh5 Kg6 55.g4 d5 56.Re5 Kf7 57.Kh4 Rxb5 58.Re1 d4 59.Ra1 Kf6 60.Ra8 Rd5 61.Kg3 d3 62.Ra1 Ke5 63.Kf2 Kd4 64.Ra7 e5 65.g5 e4 66.Ra4+ Ke5 0-1
- **Cramling - Petursson 1984:** 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7 6.Be3 Nf6 7.Nc3 O-O 8.Be2 d6 9.O-O Bd7 10.Rc1 Nxd4 11.Bxd4 Bc6 12.Qd3 a5 13.f4 a4 14.Kh1 Qa5 15.Qe3 Nd7 16.Bxg7 Kxg7 17.Bg4 Qc5 18.Qe2 Nf6 19.Bh3 e5 20.f5 g5 21.Bg4 h6 22.h4 Rh8 23.Bh5 Kf8 24.Nd5 Bxd5 25.cxd5 Qa5 26.Rc4 b5 27.Rc3 Ke7 28.Rfc1 Ra7 29.Bf3 Rd7 30.a3 Rb8 31.Rc6 Qd8 32.Qe1 Qg8 33.Qb4 Rbd8 34.Be2 gxh4 35.R6c3 Qg5 36.Bxb5 Rg8 37.Bf1 Qf4 38.Rc7 Rgd8 39.Qe1 Nxe4 40.R7c4 Ng3+ 41.Kg1 Qxf5 42.Rxa4 Qg5 43.Rc2 f5 44.Bb5 Rb7 45.Ba6 Rb3 46.Qa5 Rxb2 47.Rc7+ Kf8 48.Rb4 Rd2 49.Rb1 h3 0-1
- **Andersson - Larsen 1985:** 1.Nf3 g6 2.d4 Nf6 3.c4 c5 4.Nc3 cxd4 5.Nxd4 Bg7 6.e4 O-O 7.Be2 d6 8.O-O Nc6 9.Be3 Re8 10.f3 Nd7 11.Qd2 Nc5 12.Rfd1 Qa5 13.Rab1 Nxd4 14.Bxd4 Bxd4+ 15.Qxd4 Ne6 16.Qf2 Bd7 17.f4 Qc5 18.g3 Bc6 19.b4 Qxf2+ 20.Kxf2 b6 21.Rd2 Rac8 22.Rb3 Kf8 23.Nd5 Red8 24.h4 h6 25.Re3 Ng7 26.Ra3 Rd7 27.Ne3 Rdc7 28.Nd5 Bxd5 29.exd5 Ne8 30.g4 Nf6 31.Rd4 Nd7 32.g5 Kg7 33.Re3 hxg5 34.hxg5 Nf8 35.Kg3 a5 36.a3 axb4 37.axb4 Ra7 38.Rde4 Rcc7 39.Bg4 Nh7 40.Be2 Kf8 41.Rb3 Ra4 42.Kf2 f6 43.Rh3 Kg7 44.Rhe3 Kf7 45.Rh3 Nf8 46.gxf6 exf6 47.Rb3 Ra2 48.c5 bxc5 49.bxc5 dxc5 50.d6 Rd7 51.Ke3 Rxe2+ 52.Kxe2 Rxd6 53.Rb7+ Rd7 54.Rb6 g5 55.fxg5 draw. The source faults 27.Ne3 (27...Bxe4 was possible).
- **Petrakov - Mololkin 1994 (part):** as Cramling - Petursson to 14...Qa5, then 15.Nd5 Bxd5 16.exd5 Nd7 17.Bxg7 Kxg7 18.Rfe1 Rfe8 19.Bf1 Nf6 20.Qd4 b6 21.h3 Qc5 22.Qd2 Ra7 23.b4 axb3 24.axb3 Rea8, and Black won later.
- **Razuvaev - Honfi 1976 (part):** as Cramling - Petursson to 11...Bc6, then 12.f3 Nd7 13.b4 Bxd4+ 14.Qxd4 Qb6 15.Qxb6 Nxb6 16.e5 dxe5 17.b5 Be8 18.c5 Nd7 19.Nd5 e6 20.Ne7+ Kg7 21.c6
- **Dokhoian - Glek 1994 (part):** same, then 12.f3 a5 13.b3 Nd7 14.Bxg7 Kxg7 15.Qd4+ f6 16.Rfd1 Nc5 17.Rb1 Qb8 18.Bf1 Rd8 19.Qe3 e5 20.Rd2 Ne6 21.Rbd1 b6 22.g3 Ra7 23.Bh3 Ng5 24.Bg2 Ne6 draw. (Move 12 is inferred from the note it sits in.)
- **Trifunovic - Stoltz 1946:** 1.e4 c5 2.Ne2 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7 6.Be3 Nf6 7.Nc3 Ng4 8.Qxg4 Nxd4 9.Qd1 Nc6 10.Qd2 Qa5 11.Rc1 b6 12.Be2 Bb7 13.O-O d6 14.Rfd1 O-O 15.Bh6 Qe5 16.Bxg7 Qxg7 17.Nd5 Rad8 18.Bf1 e5 19.Rc3 Nd4 20.Ra3 Bxd5 21.exd5 Rd7 22.f4 f6 23.Re3 g5 24.fxg5 fxg5 25.Bd3 Rf4 26.Rf1 Rdf7 27.Ree1 h6 28.Qe3 Qf8 29.Rxf4 gxf4 30.Qf2 f3 31.g3 Qg7 32.Re3 Qg5 33.Be4 a5 34.Kf1 Qg4 35.Ke1 Nf5 36.Bxf5 Qxf5 37.Kd2 Qb1 38.Kc3 Qc1+ 39.Kd3 Qd1+ 40.Kc3 Qd4+ 41.Kb3 Rc7 42.a4 Rxc4 0-1

From the database (links in section 5). *To move N* means I copied the moves only that far; `ask games "<position>" --show 10` prints the rest.

- **Kletsmajoortje - lainix 2026, 0-1 (to move 34):** 1.Nf3 c5 2.c4 Nc6 3.d4 cxd4 4.Nxd4 g6 5.e4 Bg7 6.Be3 d6 7.Nc3 Nf6 8.Be2 O-O 9.O-O Nxd4 10.Bxd4 Be6 11.Rc1 Rc8 12.b3 a6 13.f3 Qa5 14.Qd2 b5 15.cxb5 axb5 16.Rfd1 b4 17.Na4 Nd7 18.Bxg7 Kxg7 19.Qd4+ Kg8 20.Bf1 Nc5 21.Nxc5 dxc5 22.Qf2 c4 23.Bxc4 Bxc4 24.Rxc4 Rxc4 25.bxc4 Rc8 26.Rc1 Qa3 27.Rc2 Qd3 28.Qe2 Qxe2 29.Rxe2 Rxc4 30.Rb2 Kg7 31.Kf2 Kf6 32.Ke3 Ke5 33.Kd3 Rc3+ 34.Kd2 Ra3
- **Sharma - Avila Pavas 2023, 0-1 (to move 26):** 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Nc6 5.c4 Nf6 6.Nc3 d6 7.Be2 Nxd4 8.Qxd4 Bg7 9.O-O O-O 10.Qd3 Bg4 11.f3 Be6 12.Be3 Qa5 13.Bd4 Rfc8 14.b3 a6 15.Rac1 b5 16.cxb5 axb5 17.Qxb5 Nxe4 18.Nxe4 Bxd4+ 19.Kh1 Rxc1 20.Rxc1 Qxb5 21.Bxb5 Rxa2 22.Ba4 Rb2 23.h4 Bxb3 24.Bxb3 Rxb3 25.h5 Kg7 26.Kh2 d5
- **baemothblind - senecastar2, 0-1 (to move 19):** 1.e4 g6 2.d4 Bg7 3.c4 c5 4.Ne2 cxd4 5.Nxd4 Nc6 6.Be3 Nf6 7.Nc3 O-O 8.Be2 d6 9.O-O Nxd4 10.Bxd4 Be6 11.f3 Qa5 12.Qd2 Rfc8 13.b3 a6 14.Rac1 b5 15.cxb5 axb5 16.Be3 Rxc3 17.Qxc3 Qxc3 18.Rxc3 Ng4 19.fxg4 Bxc3
- **Kratos_Spartan - cutemouse83 2025, 0-1:** 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7 6.Be3 Qb6 7.Nb3 Qd8 8.Nd4 d6 9.Nc3 Qa5 10.Qd2 Nxd4 11.Bxd4 Bxd4 12.Qxd4 Nf6 13.Be2 Be6 14.O-O Rc8 15.b3 Qc5 16.Qd2 O-O 17.Rac1 Qa5 18.Rfd1 a6 19.Nd5 Qxd2 20.Nxe7+ Kg7 21.Rxd2 Rc7 22.Nd5 Bxd5 23.exd5 a5 24.f3 Nd7 25.Kf2 Nc5 26.Ke3 Re8+ 27.Kd4 Rce7 28.Bd3 Re1 29.Rcd1 R1e3 30.Bc2 f5 31.Bd3 f4 32.Kc3 Kf6 33.a3 Ra8 34.Re2 Rxe2 35.Bxe2 Re8 36.Bd3 b6 37.b4 Nd7 38.Be4 Ra8 39.Kb3 Ke5 40.Rd2 axb4 41.axb4 Ra1 42.Ra2 Rxa2 43.Kxa2 Kd4 44.Kb3 Ne5 45.c5 bxc5 46.b5 Nd7 47.Ka4 c4 48.Ka5 Kc5 49.h4 Nb6 50.h5 gxh5 51.Bxh7 Nxd5 52.Ka6 Nc7+
- **Ainz_Ooal_Gown1951 - Alfilparanoico 2025, 0-1 (to move 23):** 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4 Nc6 6.Be3 d6 7.Nc3 Nxd4 8.Bxd4 Bxd4 9.Qxd4 Nf6 10.O-O-O Qa5 11.f4 Be6 12.Be2 O-O 13.Kb1 Rfc8 14.Nd5 Bxd5 15.exd5 Rc7 16.g4 Rac8 17.g5 Nd7 18.h4 b5 19.h5 Rxc4 20.Bxc4 Rxc4 21.Qd2 Qxd2 22.Rxd2 Rxf4 23.Re2 Ne5
- **LLLBJ - Nadigraj 2025, 0-1:** 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nc6 5.c4 Nf6 6.Nc3 g6 7.Be2 Nxd4 8.Qxd4 Bg7 9.Be3 Bd7 10.O-O Bc6 11.f3 a5 12.Rab1 O-O 13.Qd2 Nd7 14.Rfc1 Nc5 15.b3 Qb6 16.Nd5 Bxd5 17.exd5 Qb4 18.Qd1 a4 19.Bd2 Qb6 20.Kh1 axb3 21.axb3 Ra2 22.Be3 Qb4 23.Bd2 Qxd2
- **TheOneTrapMan - Nadigraj 2025, 0-1:** 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Nf6 6.Nc3 d6 7.Be2 Bg7 8.Be3 Nxd4 9.Bxd4 Bd7 10.O-O Bc6 11.f3 O-O 12.Kh1 a5 13.b3 Nd7 14.Bxg7 Kxg7 15.f4 Qb6 16.Rc1 a4 17.bxa4 Qb4 18.Qd4+ e5 19.Qf2 exf4 20.Qxf4 Rae8 21.Bf3 Ne5 22.Qd2 Qxc4 23.Be2 Qb4 24.Rb1 Qa5 25.Nd5 Qxd2
- **Barbapappa - Aristarch_Kukuev 2025, 0-1 (to move 23):** 1.Nf3 g6 2.e4 Bg7 3.d4 c5 4.c4 cxd4 5.Nxd4 Nc6 6.Be3 Nf6 7.Nc3 O-O 8.Be2 d6 9.O-O Nxd4 10.Bxd4 Bd7 11.Qd2 Bc6 12.f3 Nd7 13.Bf2 a5 14.b3 Nc5 15.Rab1 Qd7 16.Rfe1 f5 17.exf5 Qxf5 18.Bd4 Qf4 19.Qxf4 Rxf4 20.Bxg7 Kxg7 21.a3 a4 22.b4 Nb3 23.Bd1 Rxc4
- **Le Quang Liem - Anton Guijarro 2024, 0-1:** 1.Nf3 c5 2.c4 g6 3.d4 cxd4 4.Nxd4 Nc6 5.e4 Nf6 6.Nc3 d6 7.Nc2 Bg7 8.Be2 Nd7 9.Bd2 O-O 10.O-O Bxc3 11.Bxc3 Nc5 12.b4 Nxe4 13.Bb2 e5 14.a3 Be6 15.Ne3 f5 16.Qd3 a5 17.f3 Ng5 18.b5 Ne7 19.c5 dxc5 20.Qc3 Nf7 21.Rad1 Qc7 22.f4 Rad8 23.fxe5 Ng5 24.Bc4 Rd4 25.Qb3 Rxc4 26.Nxc4 Nd5 27.b6 Qe7 28.Nd6 c4 29.Qxc4 Ne3 30.Qc7 Nh3+ 31.gxh3 Qg5+ 32.Kf2 f4 33.Ke2 f3+ 34.Kd3 Nxf1 35.Bd4 Qg2 36.Kc3 f2 37.Qe7 Qxh3+ 38.Rd3 Ne3 39.Bxe3 f1=Q 40.Kd4
- **angryWukong - TargetPractice22 2025, 0-1:** 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Nc6 5.c4 Nf6 6.Nc3 d6 7.Nc2 Bg7 8.Be2 O-O 9.O-O Nd7 10.Bd2 Nc5 11.Rc1 Bxc3 12.Bxc3 Nxe4 13.Be1 e5 14.b4 Nf6 15.b5 Ne7 16.Bb4 Nf5 17.g4 Nh4 18.Bxd6 Re8 19.Ne3 Ne4 20.Bb4 Qg5 21.Bf3 Qf4 22.Bg2 Be6 23.Qe2 Rad8 24.Rcd1 Rd4 25.Nd5 Bxd5 26.cxd5 Rxb4
- **Sadzikowski - Vakhidov 2021, 0-1 (to move 46):** 1.Nf3 g6 2.e4 c5 3.c4 Bg7 4.d4 cxd4 5.Nxd4 Nc6 6.Be3 Qb6 7.Nb3 Qd8 8.Nc3 Bxc3+ 9.bxc3 Nf6 10.f3 d6 11.Be2 O-O 12.O-O b6 13.Nd4 Na5 14.Nb3 Nc6 15.Nd4 Qc7 16.Nb5 Qd7 17.Bg5 Rd8 18.Qe1 Ba6 19.Qh4 Ne8 20.f4 f6 21.Bh6 Qe6 22.f5 Qf7 23.fxg6 hxg6 24.Rf3 Bc8 25.Rg3 Ne5 26.Rf1 Qh7 27.Qf4 Kh8 28.h4 Be6 29.Nd4 Bg8 30.Nf3 Nc7 31.Nxe5 dxe5 32.Qc1 Ne6 33.Qe3 Nc5 34.h5 g5 35.Bxg5 Nxe4 36.Bh4 Nxg3 37.Qxg3 Qg7 38.Qe3 Bh7 39.Rf3 Rg8 40.Qf2 Raf8 41.c5 Qh6 42.cxb6 axb6 43.Qxb6 Be4 44.Rg3 Rxg3 45.Bxg3 Rg8 46.Qf2 Qc1+
- **Ochedzan - Sorm 2023, 0-1 (to move 32):** 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4 Nc6 6.Be3 Qb6 7.Nb3 Qd8 8.Nc3 Bxc3+ 9.bxc3 Nf6 10.f3 d6 11.Bh6 Nd7 12.Be2 b6 13.O-O Ba6 14.Nd4 Na5 15.Qa4 Qc8 16.Nb5 Bxb5 17.cxb5 Qxc3 18.Rac1 Qb2 19.Rf2 Nc5 20.Qd1 O-O-O 21.Bd2 Qxa2 22.Bxa5 Qxa5 23.Qd4 Kb8 24.Qb2 Na4 25.Qb3 Qd2 26.Rd1 Nc5 27.Qxf7 Qg5 28.Qa2 Qe3 29.Bc4 Rc8 30.Ra1 Rc7 31.Kh1 Rhc8 32.Re2 Qf4
- **Hjartarson - Kazhgaleyev 2025, 0-1 (to move 34):** 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7 6.Be3 Qb6 7.Nb3 Qd8 8.Nc3 Bxc3+ 9.bxc3 Nf6 10.f3 d6 11.Bh6 Be6 12.Rb1 Rc8 13.Nd4 Qa5 14.Nxe6 fxe6 15.Rxb7 Qxc3+ 16.Qd2 Qa1+ 17.Kf2 Kf7 18.Rg1 Rb8 19.Rb5 Qd4+ 20.Be3 Qxd2+ 21.Bxd2 a6 22.Rxb8 Rxb8 23.Bc3 Nb4 24.c5 Nxa2 25.Ba1 Nb4 26.cxd6 exd6 27.e5 Nc2 28.Bxa6 Ra8 29.exf6 Rxa6 30.Bc3 Ra3 31.Bd2 Kxf6 32.Rb1 Nd4 33.Rb7 Ra2 34.Ke3 h5
- **Shvayger - Mordechai 2026, 0-1 (to move 27):** 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4 Nc6 6.Be3 Qb6 7.Nb3 Qd8 8.Nc3 Bxc3+ 9.bxc3 Nf6 10.f3 d6 11.Be2 O-O 12.O-O b6 13.a4 Ba6 14.a5 Nxa5 15.Nxa5 bxa5 16.c5 Bxe2 17.Qxe2 dxc5 18.Qa6 Qd6 19.Rxa5 Rfc8 20.Rfa1 Rc7 21.Qc4 Nd7 22.Ra6 Qe5 23.f4 Qh5 24.e5 e6 25.Rd6 Rb8 26.Qd3 Rbb7 27.c4 Qf5
- **HarrisonWells2 - PauArk, 0-1 (to move 18):** 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.c4 Bg7 6.Be3 d6 7.Nc3 Qb6 8.Nb3 Bxc3+ 9.bxc3 Qc7 10.Be2 Nf6 11.f3 b6 12.O-O Ne5 13.Nd2 Be6 14.Bd4 Rc8 15.f4 Nxc4 16.Nxc4 Bxc4 17.e5 dxe5 18.fxe5 Nd5
- **The trainer's own lines (library/hyperdragon.json), for reference:** main road ...13.exd5 Qb6 14.Qxb6 axb6 15.a4 Kd7 16.b3 Ne4 17.Bd3 Nd2 18.Rfe1 Nxb3 19.Rab1 Nc5 20.Bc2 Nxa4; doubled pawns A, 6.Be3 Qb6 7.Nb3 Qd8 8.Nc3 Bxc3+
  9.bxc3 Nf6 10.f3 d6 11.c5 d5 12.exd5 Nxd5 13.Bh6 Rg8 14.Bc4 Be6 15.O-O Nxc3 16.Qxd8+ Nxd8 17.Bxe6 Nxe6 18.Rfe1 O-O-O; doubled pawns B, 1.Nf3 c5 2.c4 g6 3.Nc3 Bg7 4.d4 cxd4 5.Nxd4 Nc6 6.Nc2 Bxc3+ 7.bxc3 d6 8.e4 Nf6 9.f3 Qa5 10.Bd2 Ne5
  11.Ne3 Be6 12.Nd5 Rc8; doubled pawns C, the same to 7.bxc3, then 7...Qa5 8.Bd2 Nf6 9.f3 b6 10.e4 Ba6 11.Ne3 Rc8 12.Be2 Ne5 13.Qb3 O-O 14.O-O Qc5 15.Kh1 Nxc4.

## 10. Sources

Could not be opened (refused or down), so not used: Lichess pages, Reddit, chessgames.com, 365chess, masterinchess, chesspublishing,
modern-chess, jeremysilman.com, chesspathways. Chess Stack Exchange searches found nothing relevant. Scans of books on archive.org and Scribd were
left alone.

Publishers' free samples: [Mikhalchishin & Mohr, *Understanding Maroczy Structures*][mm]; [Nielsen & Hansen, *The Sicilian
Accelerated Dragon*][nh]; [Panjwani, *The Hyper Accelerated Dragon*][panj]; [Lalic, *Play the Accelerated Dragon*][lalic].
Other pages read but adding little: [Wikipedia][wiki], [Silman on the bind][silman3], [Biarien][biarien], [chaotikitat][chaot], [flatseven][flat],
[yian123][yian], [forum: which plan][f-plan], [forum: help][f-help], [GameKnot part 1][gk1], [Smith, the lines][smith-lines].

[g-krat]: https://lichess.org/CEweGKoT
[g-ainz]: https://lichess.org/UmbObsSP
[g-lll]: https://lichess.org/zoVxFsCv
[g-one]: https://lichess.org/IDW2GHac
[g-barb]: https://lichess.org/T9j4ovNY
[g-angr]: https://lichess.org/rs5n6ya8
[g-vipa]: https://lichess.org/YolfpXTs
[g-klets]: https://lichess.org/game/K6Gk0Fep
[g-sharma]: https://lichess.org/broadcast/fide-world-junior-chess-championship-open/round-7/fXV7Jwk3/M2wID9aY#18
[g-baem]: https://lichess.org/game/SlpBVxDp
[g-sadz]: https://lichess.org/broadcast/fide-world-rapid-championship-2021/round-8/6VxJmuQO/zcAuTyw3#20
[g-oche]: https://lichess.org/broadcast/2023-prague-open/round-7/vFr76GAN/9pXAG015#20
[g-hjar]: https://lichess.org/broadcast/world-senior-team-chess-championship--open-50/round-4/HYb6iNsi/DUwstTsM#20
[g-shva]: https://lichess.org/broadcast/israel-team-championship-2026-group-a/round-7/YJLXx89Q/brD4AErQ#20
[g-harr]: https://lichess.org/eWnQmd0t
[g-lequ]: https://lichess.org/broadcast/45th-chess-olympiad-budapest-2024--open-i/round-10/KXN73ABF/U98Q49Gn#19
[mm]: https://www.newinchess.com/media/wysiwyg/product_pdf/7965.pdf
[nh]: https://www.newinchess.com/media/wysiwyg/product_pdf/7961.pdf
[panj]: https://www.newinchess.com/media/wysiwyg/product_pdf/7701.pdf
[lalic]: https://www.newinchess.com/media/wysiwyg/product_pdf/7380.pdf
[markos36]: https://en.chessbase.com/post/the-winning-academy-36-the-most-important-piece-in-the-maroczy-structure-2
[markos3]: https://en.chessbase.com/newsroom/post/the-winning-academy-3-the-art-of-exchanging-minor-pieces?page=0
[smith-exd5]: https://www.chess.com/article/view/sicilian-endgames-exd5
[smith-lines]: https://www.chess.com/article/view/sicilian-endgames-the-lines
[smith-space]: https://www.chess.com/article/view/space-in-the-endgame
[silman1]: https://www.chess.com/article/view/more-maroczy-amp-making-master
[silman2]: https://www.chess.com/article/view/more-maroczy-madness
[silman3]: https://www.chess.com/article/view/accelerated-dragon-maroczy-bind
[ma]: https://www.chess.com/article/view/the-maroczy-bind-by-gm-magesh-and-gm-arun
[khach]: https://www.chess.com/article/view/accelerated-dragon
[cc-term]: https://www.chess.com/terms/maroczy-bind
[reeh]: https://en.chessbase.com/newsroom/post/tactic-blog-oliver-reeh-2019_45_e?page=0
[bcn]: https://britishchessnews.com/?p=16935
[cd]: https://chessdoctrine.com/chess-openings/kings-pawn/maroczy-bind/
[cd2]: https://chessdoctrine.com/chess-openings/kings-pawn/accelerated-dragon/
[cmind]: https://chessmind.ai/openings/accelerated-dragon-counter-maroczy-bind
[sadler]: https://matthewsadler.me.uk/?p=28363
[turzo]: https://www.chess.com/blog/attilaturzo/the-maroczy-bind-against-the-accelerated-dragon
[mood]: https://chessmood.com/blog/tv-concept-in-chess
[uscf]: https://www.uscfsales.com/chess-blog/the-maroczy-bind/
[biarien]: https://www.chess.com/blog/Biarien/the-accelerated-dragon-part-3
[chaot]: https://www.chess.com/blog/chaotikitat/the-maroczy-bind
[flat]: https://www.chess.com/blog/flatseven/maroczy-bind-for-black
[yian]: https://www.chess.com/blog/yian123/accelerated-dragon-reflection-part-3-dark-complexities
[kav]: https://en.chessbase.com/news/2011/games/kavalek45g0.htm
[wiki]: https://en.wikipedia.org/wiki/Mar%C3%B3czy_Bind
[f-bishop]: https://www.chess.com/forum/view/chess-openings/black-squared-bishop-in-accelerated-dragon
[f-lsb]: https://www.chess.com/forum/view/chess-openings/where-does-blacks-lsb-belong-in-the-accelerated-dragon
[f-beat]: https://www.chess.com/forum/view/chess-openings/need-help-beating-the-maroczy-bind
[f-calling]: https://www.chess.com/forum/view/chess-openings/calling-all-accelerated-dragon-players
[f-binds]: https://www.chess.com/forum/view/chess-openings/binds
[f-hyper4]: https://www.chess.com/forum/view/chess-openings/hyper-accelerated-dragon4
[f-plan]: https://www.chess.com/forum/view/chess-openings/maroczy-bind---which-typical-plan-should-we-prefer
[f-help]: https://www.chess.com/forum/view/chess-openings/maroczy-bind-help
[cp-how]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1126634841
[cp-why]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1609835778/all
[cp-books]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1242471717
[cp-fan]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1162847498/all
[cp-event]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1589782175/all
[cp-fier]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1644658534/all
[gk1]: https://m.gameknot.com/annotation.pl/playing-against-the-maroczy-bind-part-1?gm=40446
[gk3]: https://gameknot.com/annotation.pl/playing-against-the-maroczy-bind-part-3?gm=40832
