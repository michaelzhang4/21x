# Research: closed-and-flank

<!-- PROGRESS -->
## Progress (stage 2, writing the lessons)

Started 22 Dec 2026, 22:25. Order: 1, 2, 4, 5, 8, 11, then 3, 6, 7, 9, 10, 12, then the spare 13, `chapter.json` last.

**What the trainer's library really holds** (looked up in `library/hyperdragon.json`; everything else that this file calls "the trainer's move" or "repertoire" is only Stockfish's choice from reach.json):

- The library has 1.Nf3, 1.e4 and 1.d4, **not 1.c4 or 1.g3**. English positions are memorised only where they come from 1.Nf3.
- English with Nf3, after 5.Nf3: **5...d6** (three move orders) or **5...e6** (one). *Not* 5...Rb8. Then 5...d6 6.O-O: 6...Be6, 6...Rb8 or 6...Nh6, by move order. 5...e6 6.O-O Nge7 7.e3 O-O 8.d4 cxd4 9.Nxd4 d5. 5...d6 6.O-O Rb8 7.e3 Nf6 8.d4 O-O 9.d5 Na5. 5...d6 6.O-O Nh6 7.d4 cxd4 8.Bxh6 Bxh6 9.Nxd4 Bd7.
- With 5.d3: 5...Rb8 6.Bg2 d6 7.O-O e6 8.a3 Nge7 9.Rb1 O-O 10.Bd2 a5.
- 4.e3: 4...Nf6 5.d4 cxd4 6.exd4 d5 7.cxd5 Nxd5 (7.Be2 isn't there; 5.Be2 O-O 6.O-O Nc6 7.d4 cxd4 8.exd4 d5 **9.c5 Ne4** is).
- Not there at all: 5.e4 and 5.e3 (Botvinnik and Nge2 English), 5.a3, 1.Nf3 c5 2.d4, 1.e4 c5 2.Nf3 g6 3.g3 (KIA by 1.e4), 5.d3 d6 6.f4, 5.Nge2 d6 6.d3.
- Closed Sicilian Be3: 6...Rb8 7.Qd2 b5 8.Nge2, then 8...h5 or 8...b4 9.Nd1 Nd4 10.O-O h5 (by move order). f4 early: 5.f4 e6 6.Nf3 Nge7 7.O-O O-O 8.d3 d6 9.Be3 Rb8 10.a4 Nd4. 5.Nge2 d6 6.O-O e6 7.d3 Nge7 8.Be3 O-O 9.Qd2 Nd4 10.Rae1 Rb8.
- Reti 5.c3 e5 6.e4 Nge7 7.d3 O-O 8.Be3 **b6** 9.d4 exd4 10.cxd4 d5. Reti 5.d3 d5 6.Nbd2 Nf6 7.e4 O-O 8.Re1 **dxe4** 9.dxe4 Qc7 10.c3 e5 11.Qe2 Rd8.
- KIA with Nc3: 5...d6 6.O-O e5 7.d3 Nge7 8.Nd2 O-O 9.Nc4 Be6 10.Ne3 f5 11.exf5 gxf5.

Done: the chapter is finished at 8 lessons (cap set by the coordinator).
- 01, 02, 03, 05, 06, 07, 09, 12 and chapter.json: written, `ask check closed-and-flank` clean.
- Not written: 4, 8, 10, 11 and 13 of the outline in section 12. The data for them is in the outline, if somebody wants to go on.
<!-- /PROGRESS -->

Scope: the slow g3 games. **Closed Sicilian** (2.Nc3 and g3), **King's Indian Attack** (Nf3, g3, d3, e4),
**Symmetrical English and Reti** (1.c4, 1.Nf3, 1.g3 against ...c5, ...g6, ...Bg7, ...Nc6).

How to read this file: ideas are in my own words, with the source in brackets like [S1]; the list is at
the end. "Masters" means the public Lichess masters database. Numbers here are working notes for authors,
not text for lessons. Section 11 says what has been checked on the board and what hasn't.

---

## 1. What the player really gets

`reach` = how often per game as Black. Loss = winning chances people lose there on average (1800-2500).

| Position | reach | repertoire | loss | what people play (1800 / 2500) |
|---|---|---|---|---|
| 1.c4 c5 2.Nc3 g6 3.g3 Bg7 4.Bg2 Nc6 **5.Nf3** | 1.23% | ...Rb8 | 1.4 | ...Nf6, ...d6, ...e6 / ...d6, ...e6, ...e5 |
| the same, **5.Nf3 Rb8 6.O-O** | 0.93% | ...Nh6 | 1.2 | ...a6 at every level |
| 1.Nf3 c5 2.g3 g6 3.Bg2 Bg7 4.O-O Nc6 **5.c4** | 0.73% | ...e6 | 1.7 | ...Nf6, ...e6, ...d6 / ...d6, ...e6, ...e5 |
| English **5.e3** (then 6.Nge2, O-O, d4) | 0.61% | ...e6 | 0.8 | ...Nf6, ...e6, ...d6 |
| Reti without c4: **5.d3** | 0.42% | ...d5 | 2.2 | ...Nf6, ...d6, ...e6 (few play ...d5) |
| English **5.e4** (Botvinnik) | 0.41% | ...a6 | 1.7 | ...d6, ...e6, ...Nf6 |
| 1.Nf3 c5 2.d4 cxd4 **3.Nxd4** | 0.37% | ...d5 | 3.2 | ...Nc6 at every level |
| KIA: 1.e4 c5 2.Nf3 g6 3.g3 Bg7 4.Bg2 Nc6 **5.O-O** | 0.36% | ...e5 | 1.0 | ...d6, ...Nf6, ...e6 |
| English 3.Nf3 Bg7 **4.e3** | 0.32% | ...Nf6 | **3.4** | ...Nf6 and ...Nc6 about equally |
| Closed Sicilian 5.d3 d6 **6.Be3** | 0.29% | ...Rb8 | 0.7 | ...Nf6 (two in three at 1800) |
| Botvinnik 5...a6 **6.Nge2** | 0.27% | ...Rb8 | 1.1 | ...e6 / ...b5 |
| Closed Sicilian 5.Nge2 d6 **6.d3** | 0.25% | ...e5 | 1.0 | ...Nf6 |
| Closed Sicilian 6.Be3 Rb8 **7.Qd2** (then b5 8.Nge2) | 0.19% | ...b5 | 0.5 | ...b5 |
| Closed Sicilian 5.d3 d6 **6.f4** (then 7.Nf3 b5 8.O-O) | 0.17% | ...Rb8 | 0.6 | ...Nf6 / ...e6 |
| KIA by 3.d3, 4.g3, 5.Bg2 Nc6 **6.O-O** | 0.15% | ...d5 | 1.3 | ...O-O |
| KIA 5...e5 **6.c3** | 0.15% | ...Nge7 | 1.4 | ...Nge7, ...d6 |
| Reti 5.d3 d5 6.Nbd2 Nf6 **7.e4** | 0.13% | ...O-O | 0.8 | ...dxe4 / ...O-O |

Two things stand out. In the main positions **four to six moves are within a quarter of a pawn of each other**,
so this chapter is about choosing and carrying out a plan, not about finding an only move. And the costly
spots are the two where White does *not* play the slow way (3.Nxd4 and 4.e3): there the right answer is
to hit the centre at once, and people carry on with their set-up moves.

---

## 2. The big picture

1. **It's one family.** White's English queenside play is Black's play in the Closed Sicilian with colours reversed
   [S2, S3]. If you understand ...Rb8, ...b5-b4 against the Closed Sicilian, you understand what White is doing to you
   with Rb1, b4-b5 in the English, and the other way round. One GM calls this whole family the
   "wide battle": one side owns the queenside, the other the kingside, and the middle hardly moves [S7].
2. **Nobody is winning by force, so knowing the ideas wins.** Said by nearly everyone, from both sides of the board
   [S3, S6, S11]. The danger isn't a mating attack out of the blue; it's being squeezed slowly because you made moves
   without a plan [S11, S3 on Carlsen - Wojtaszek 2014].
3. **The key square is d4.** The g7 bishop, the c6 knight and the c5 pawn all look at it. Most of Black's opening
   choices are about who gets it: White wants d2-d4 (or c2-c3 and d4), you want a knight there or at least to make d4
   cost something.
4. **Where to play: look at your space and your pawn chain.** Ask "who has more space, and where?" and play there
   [S30, S8]. With pawns on c5 and d6 your chain points to the queenside, so ...b5. With ...e5 in, it points to both
   wings and ...f5 becomes a second break.
5. **A wing attack is answered in the centre.** In these openings the central answer is ...d5 [S1]. It's rarely playable
   early, so many quiet moves are really about getting it ready.
6. **Same black pawns, different break: look where his pawn stands.** With c5, d6, e5 and g6 the plan isn't fixed. If White has a
   pawn on c4 and none on e4 (English), your breaks are ...d5 and ...b5, because they hit c4; ...f5 hits nothing and only
   loosens e6 and d5. If he has a pawn on e4 and none on c4 (KIA, Closed Sicilian), ...f5 hits it, and ...f4 and ...g5
   follow. Real games show the difference clearly (section 11). None of the sources says it in one sentence, so it's worth a
   lesson of its own.

### Three set-ups for Black, and when each is right

| Set-up | Pieces | Good when | Price |
|---|---|---|---|
| **...e6, ...Nge7** | ...O-O, ...d5 (or ...b6, ...Bb7), knight to f5 or d4 | White plays f4 early, or has played Nf3 and c4: it makes f4-f5 and d4 hard | d6 and the dark squares; the c8 bishop is slower |
| **...e5, ...Nge7** | ...d6, ...O-O, ...h6, ...Be6, ...Qd7, then ...f5 or ...d5 | White hasn't played f4 and his knight is on e2 or he plays the KIA: the pawn takes d4 and f4 from his knights and stops e4-e5 | a hole on d5 for good |
| **...Rb8, ...a6/...b5 with the e-pawn at home** | ...d6, knight to h6-f5 or f6-d7 | White has done nothing in the centre, so the wing is free | d4 is still possible for White, so you need a piece ready for it |

Source backing: strong club players give the same split for the Closed Sicilian: ...e5 while White has *not* yet
played f4, ...e6 with ...Nge7 and ...f5 (or ...d5) once f4 comes early [S15]. Exeter's guide and the USCF article say the same about ...e6/...Nge7
stopping f4-f5 [S1, S10]. Fischer used ...e6/...Nge7 against the English [S2].

---

## 3. Ideas, position by position

### 3.1 Symmetrical English with Nf3: which set-up?

- **Copying isn't neutral.** White moves first, so in a mirror White gets the first central break. 5...Nf6 and castling lets
  White play d4 and you're in a fianchetto King's Indian with less room [S20, S29-17296]. It's playable, it's just White's
  game. An article on answering 1.c4 says the same about the main line with ...Nf6 and White's d4 and doesn't recommend it [S34]. Another makes the
  general point: copying gets dangerous when one side can break first [S9].
- **...Nge7 rather than ...Nf6** keeps the g7 bishop's diagonal and the f-pawn free, supports ...d5, and heads for f5 [S2, S4].
- **After ...e6 there's one thing to watch: d6.** If you dawdle, d4 cxd4, Nb5 heads for it. That's why ...Nge7 comes at
  once. Grandmasters do allow 6.d4 straight after ...e6 and answer ...cxd4, Nb5 **...d5!** (Grischuk - Carlsen 2016,
  Ding - So 2019, both 0-1).
- **...Nh6 isn't a knight on the rim**: f5 is its real square, and there it hits d4 and can't be chased by a pawn unless White
  loosens himself with g4 or gives up d4 with e4 (Carlsen used it twice in 2010, below).
- **...Nh6 has one real test: d4 at once.** In the ...d6 version 7.d4 cxd4 8.Bxh6 Bxh6 9.Nxd4 White gives his bishop for the knight and gets the freer game; Black scores only
  about 40% in 70 master games, and **McShane - Carlsen, December 2010, 1-0** came two months after Carlsen's two wins with ...Nh6. Against every quiet 7th move (d3, a3, b3) Black scores very well. So the
  honest rule is: ...Nh6 is at its best when White has already spent his move on something small.
- **With ...Rb8 in place of ...d6 (our repertoire) the test is sharper, and nobody I read mentions it.** After 5...Rb8 6.O-O Nh6 7.d4 cxd4 **8.Nxd4!** the routine
  8...Nxd4 loses a rook: 9.Bxh6 Bxh6 10.Qxd4 hits h8 and a7 at once, and after 10...O-O 11.Qxa7 the rook on b8 has nowhere to go. (9...Nxe2+ first doesn't help: 10.Nxe2 Bxh6 11.Qd4 is the same fork. Only if he takes back with the queen have you won a pawn.) With the rook still on a8 the a7 pawn is
  covered and the same trade is playable, which is why the ...d6 games don't show it. The good answers are **8...Ng4** (the knight leaves h6 with gain of time, then ...Nf6 or
  ...Nge5) and 8...O-O. The scary-looking 8.Bxh6 is the harmless one: 8...Bxh6 9.Nxd4 **Bg7**.
- **...Rb8 first** says: ...b5 is coming, and I haven't told you where my king's knight goes. It's rare in master play (only 19 games after
  5.Nf3), but it runs into normal positions: Flores - Carlsen reaches the same set-up by another road.
- **...e5 with ...Nge7** is the one set-up where all three breaks stay possible: ...f5, ...b5 or ...d5 [S34]. White's plans against it are an early d4, and the slow Ne1-c2-e3, which puts everything on d5. On
  the board it's fine; in real games it's the set-up people handle worst here, mostly because they go for ...f5 (see 2.6).
- **Light bishop first** (...d6, then ...Bf5, ...Bg4 or ...Bd7, with ...Qd7 or ...Qc8) is the most popular choice at the top now. The bishop leaves before ...e6 or
  ...e5 shuts it in. The modest **...Bd7, ...Qc8, ...Bh3** trades off White's best piece and does best of all in strong online games.
- **The clearest plan of the lot is ...d6, ...Bf5, ...Qd7 and ...Bh3.** After 7.d3 Qd7 Black has scored 63% in about 200 master games. If White lets you trade on g2, his king has lost its guard and the light squares are yours. If he saves the bishop with Re1 and Bh1, it's shut in the corner, and you have
  two good ways on: **...h5-h4** and open the h-file while your king is still in the middle (**Dzagnidze - Hou Yifan 2019**, **Jones - Gunnarsson 2015**), or **...h6** to keep a knight out of g5, then ...Nf6, ...O-O, ...Ng4 and ...g5 or ...f5 (**Hjartarson - Landa 2015**, **Sriram - Salgado 2014**).
  The order matters: bishop to h3 first, *then* the h-pawn, because with the bishop there he can't stop the pawn with h2-h4. For the same reason **don't move the bishop when a knight comes to g5** (what a 2000 plays most): ...h4! at once. If he takes on h3, play ...hxg3 *before* you take back: the file opens and the knight is still hit (between people of 2000 that order scores 78%, taking back at once 64%).
  If the bishop runs to g4 or f5 instead, h4 shuts the file for good (Jones - Gunnarsson again). And leave h8 free for the second rook. The finish everyone should know is ...hxg3, hxg3 Bxg2, Kxg2 Qh3+ [S36]. It's slow to set up, and it works because White's pieces are busy on the other wing. A chess.com series on the
  h-file makes the same point from the defender's side: whoever fianchettoes has to be ready for the h-pawn [S37].
  If he stops ...Bh3 with h3 and Kh2, he has spent two moves on it, so change plan: ...Nf6, ...h6 and ...g5 at the king that h3 has loosened (**Caruana - So 2018**), or ...e5, ...Nge7 and ...d5 in the middle (**Yakubboev - Abdusattorov 2024**).

### 3.2 The ...d5 break

- With ...e6, ...Nge7 and ...O-O in place, **...d5** is the point of the set-up: c4 gets challenged and lines open for pieces that
  already stand well. Without the preparation it's worse: White answers d4 himself.
- What happens to White's queenside play afterwards is the instructive part. In **Petrosian - Fischer 1970** White gets b4 in, Black
  trades twice (...cxb4, ...dxc4) and puts a rook on c8: White's c-pawn is now alone in front of Black's pieces, and pushing it
  only makes it easier to win [S2].
- **...d4** instead of trading is a different good answer: close it with gain of space, then ...e5 and ...f5 (Dubov - Cheparinov 2019).

### 3.3 White plays e3 and d4

- 5.e3 e6 6.Nge2 Nge7 7.O-O O-O 8.d4 cxd4 is so level that one guide calls it an offer of a draw [S2]; players on Chess Stack Exchange say the
  same [S29-17296]. In masters nine games in ten are drawn after 8.d4 cxd4. But the side that keeps asking questions still wins some: **Kramnik - So
  2018** (Black trades knights on d4 and light bishops, then surrounds the d4 pawn).
- If you don't want that, **5...e5** changes the game: you take a grip on d4 with a pawn and accept the hole on d5
  (**Nakamura - Svidler 2017**).
- With a White knight already on f3 it's different: **3.Nf3 Bg7 4.e3** prepares d4 with a pawn that recaptures. Now ...Nc6 is the
  wrong knight, because after d4 cxd4, exd4 the pawn goes on to d5 and hits it. **4...Nf6** and ...d5 in one go stops that. The board forgives 4...Nc6 (it costs about as much as a
  wasted move), real games don't: Black scores 39% after 5.d4 online and 20% in masters if he then takes on d4. The outright mistake comes one move later: 4...Nf6 5.d4 cxd4
  6.exd4 **Nc6?** 7.d5 and the knight has to go home.
- **After 6...d5 don't hurry to take on c4.** Let him move the f1 bishop first, then ...dxc4 wins a tempo and leaves him with a lone d4 pawn. Karpov's version is the clearest: ...Bf5, ...dxc4, ...Rc8, ...Be6, ...Qa5 and the rooks to the d-file. If he pushes c5 instead (about as common at 2000 as cxd5), the d4 pawn is
  backward and the answer is **...Ne4** once you've castled and brought the c6 knight out: it hits c3 and opens your g7 bishop onto d4. Nine masters in ten play it and Black scores 65%; ...Bg4 and ...Bxf3 goes for the same pawn, and ...b6 breaks up the chain next.

### 3.4 The Botvinnik set-up (c4, e4, g3, d3, Nge2)

- What White gets: a grip on d5 and three breaks to choose from: f4-f5, b4, and sometimes d4 [S2, S5, S6].
- What White gives: **d4 can never be guarded by a pawn again** and the g2 bishop looks at its own e4 pawn [S2, S6, S29-42707].
- Black's plans people actually recommend:
  - **...a6, ...Rb8, ...b5** at once, before White's a-pawn and rook are ready. Two club annotators call it the best practical plan
    against this set-up [S24, S25].
  - Even **...b5 without ...Rb8**: 5...a6 6.Nge2 **b5** is a pawn offer (7.cxb5 axb5 8.Nxb5 **Ba6**, and the light squares d3 and b5 hurt). It's the best-scoring move in masters, and the people who play it most at
    2500 agree. Two short wins: Esposito - Belotti 1998 (17 moves) and Kovacik - Jurcik 2015.
  - **...e6, ...Nge7, ...Nd4 and ...f5**: fight on the kingside too, and meet f4 with ...f5 (three GM wins below).
  - **The knight trip**: ...Nf6-e8-c7-e6-d4 [S6] or ...Nf6-d7-f8-e6-d4 (Hautot - Popov 2006). It also unblocks the f-pawn. The whole trip in one short game, from our own move order: MattPiper - SP1200 2025 (section 10).
- **Guard c5 before you plan.** With pawns on b5 and c5 and the d-pawn at home, Be3 comes with an attack. On the board ...d6 comes first (or ...b4 and then ...d6); ...e6, ...bxc4 and ...Nd4 without it cost something, and people play them.
- **Trading on d4** is the big question. If a pawn has to recapture, it can become a "dead point" that blocks your own bishop
  [S5]. But in three GM games ...cxd4 followed by **...e5 and ...f5** won: the d4 pawn takes c3 and e3 from White's knights, and
  Black's play has moved to the kingside. So: recapture with a pawn only when you'll play on the kingside next. The board is stricter than the players: in Filguth - Mestel 1980 the jump to d4 before the king's knight is out gives up 8 points against ...Nf6 or ...Nge7 first, and
  a fifth of all people make that jump. Development first, then the hole.
- When White plays f4 early, the trade ...exf4 followed by ...Nh5 and ...f5 is the critical try in the set-ups with ...e5 [S5].

### 3.5 Closed Sicilian with Be3 and Qd2

- White's idea: Bh6 to trade the bishop that guards your king and your long diagonal, then f4-f5 or h4-h5.
- **Is Bh6 a threat?** Learners worry about it a lot [S29-46568]. The helpful answer: with White's knight on e2 (no Ng5) the queen on h6
  attacks nothing by itself, and it has left c2. So ...Bxh6, Qxh6 **...Nd4** is good for Black. Checked on the board in the position from that question: it's the best move by a distance, half of all
  players ignore the bishop with ...a5, and hardly anyone takes. It's different if White's knight is on f3 and the h-pawn is running.
- Black's play: **...Rb8, ...b5, ...b4**; then something must happen on the queenside: ...a5-a4-b3, a bishop on a6, a rook
  on the a- or c-file, a knight on d4. a3 or a4 doesn't stop the b-pawn, it opens lines for you [S1].
- **...Nd4** stops d3-d4 and looks at c2, which White's queen has to keep guarding (so it can't go wandering to h6) [S10]. One
  warning: before White has put a knight on e2 or f3 it's too early, because Nce2 and c3 throw it out [S3].
- White's odd-looking retreats (Nd1, Nc1) have a purpose: avoid trades, prepare c3, then d4 [S10]. If you know that, you know what to stop.
- **...h5** turns up again and again: it stops White's g4 and h4-h5, gives a knight g4 or f5, and costs nothing while your king is
  still in the centre [S3, and McShane - Vitiugov 2021].

### 3.6 Closed Sicilian with f4

- White wants **f5, g4, then Qe1-h4 or Bh6**: Spassky's attack. It works when Black sits still. In Spassky's match with Geller (1968) the
  annotator says Geller stood better in the first two of these games and lost them in time trouble; only the third was a mating attack [S13].
  So the opening is fine for Black, and the attack is still what beats you when you lose the thread.
- **Race rule**: Black's expansion is about as fast as White's; it only feels slower because White's aims at the king
  [S29-2558]. What decides it is whether Black's moves make *contact*: ...b4 hits a knight, ...a5-a4-a3 or the a-file gets a rook to a2.
- **Brakes**: ...e6 and ...Nge7 keep an eye on f5, and ...f5 can be played when White has pushed g4. **Centre**: ...e5 and ...d5 when White has spent moves on
  the wing (**McShane - Zhang Pengxiang 2005**).
- Don't castle into f5 and Qh5 without a piece that can meet it: Holland - Whiteley 1995 in [S1] is lost in a few moves after ...O-O with a
  pawn on e5 and White ready for f5.
- A club player's own post-mortem shows how it goes wrong [S33]: ...e5 is played *after* f4 is ready, f5 comes as a pawn sacrifice, the g7 bishop has no diagonal left, and Black counts
  five attackers against four defenders. His own conclusion: keep pushing on the queenside and defend only what stops mate.
- After ...exf4 the knight usually belongs on **e5**, not d4 [S1, S3]: it holds the kingside squares and looks at d3, c4 and f3.
- The move order matters in the ...Nf6 line: 9.h3 b5 **10.g4** scores clearly better for White (in masters and online) than 10.a3 a5, where Black does well. On the board 10.g4 is nothing special:
  ...b4, ...a5, ...Nd7 and ...e6 all hold.
- **In the ...e6/...Nge7 set-up the natural ...Nd4 comes too soon.** After 7.Nf3 Nge7 8.O-O O-O 9.Be3 most strong players jump to d4, and 10.e5! cuts the g7 bishop off from the knight, which now hangs by the
  c-pawn alone, with Ne4 coming. On the board Black still holds (10...dxe5, ...Bd7, ...Nxf3+ or ...Nef5), but people lose from here: 29% in 56 strong online games. **...b6** or **...Rb8** first does clearly
  better, in masters and online. The break to aim for in this set-up is ...d5.
- **...h5 is a brake against Be3, not against f4.** With the f-pawn already on f4 it does badly in real games: it takes g4 from White but gives his knight g5 and your king nowhere to live.

### 3.7 Closed Sicilian with Nge2: ...e5

- The e2 knight wants f4 or d4. **...e5 takes both.** Then f4 by White opens lines that Black's e7 knight and g7 bishop also like.
- White's Nd5 isn't the end of the world: trade it when White must take back with the e-pawn; then d5 is filled, your e7 square is free for the other
  knight, and f5 becomes a strong square (**Smyslov - Botvinnik 1954**: ...Nxd5, ...Ne7, ...Nf5, ...h5) [S1].
- Forum players ask why this set-up isn't more popular if White's version is respected; the honest problem is *finding a plan* and
  worrying about the hole on d5 [S21].

### 3.8 King's Indian Attack: deny e5

- White's KIA dream is e4-e5 with a kingside attack. With ...g6 and ...Bg7 and **...e5**, that dream is over and the g2 bishop bites on its own
  e-pawn [S16, S17, S29-28434, S29-34690]. Several sources name the same formation for Black: c5, d6, e5, g6, Nc6, Nge7, Bg7 [S29-176, S22].
- Sveshnikov's reason why this is a good moment: the KIA makes most sense when Black has already played ...e6 and shut in his c8 bishop; here you haven't,
  so that bishop can go to g4 or e6 [S28]. McDonald (writing for White) agrees that ...e6 then ...e5 costs a move and that without ...e6 Black's dark squares stay
  sound [S4].
- Endgames: trade the light bishop for the f3 knight (...Bg4xf3) and you often get a good knight against the g2 bishop [S16].
- Two follow-ups: **...d6, ...h6, ...Be6, ...Qd7, ...f5** (the storm) or **...d5** (the centre). Which one depends on what White did: after b4-b5 closes the
  queenside, storm; after c3 and slow moves, ...d5.
- Exact spot: after 5...e5 **6.c3** White threatens d4. ...Nge7 is the move that lets you take on d4 and answer in the centre; slower moves (...h6, ...a5,
  ...Rb8, ...Nf6) allow 7.d4 (or 7.b4) with advantage. And ...d5 needs ...Nge7 first: 6...d5? 7.exd5 Qxd5 8.Nxe5! uses the g2 bishop, and a centre pawn goes. The same trap sits in the 3.d3 move order (4...d5, 5...Nc6, 6...e5?).
- **...e6 is the wrong pawn here.** It gives White c3, d4 and e5 back. It costs little on the board but it's the worst choice in real games, by a wide margin and over thousands of them.
- What a 2000 will most often do is c3, d3 and **Be3**. That isn't a quiet move: it attacks c5, so the breaks you'd like to play at once (...d5, or ...h6 and ...f5) lose a pawn to Bxc5. Play ...d6 or ...b6 first. Then he wants d4, and
  you choose how to take: ...cxd4 and lean on the new d4 pawn with ...Bg4 (**Danielian - Hou Yifan 2011**), or ...exd4 and ...d5, opening the middle for your better-placed pieces (**Beshukov - Filippov 1997**, the same position; **Zaitsev - Vaulin 1998**).
- White's other plan is **Nc3, Nd2, Nc4, Ne3 or Nd5**: he gives up on e5 and goes for the d5 square instead. ...Be6 is the answer, ready to take on d5 when a pawn has to take back
  (**Belli - Granda Zuniga 1995**, **Fridman - Miezis 2024**). One tactic to know: after Nc4 the move Nb5 hits d6, so ...h6 or ...b5 at that moment drops a pawn.

### 3.9 White's a3 and b4

- White's main plan against ...e5 when c3 is in. Don't trust the first number you see: with 7.a3 at once Black has scored badly in masters, but
  that's 31 games. The normal position (6.c3 Nge7, a3, b4 and d3 against ...O-O and ...d6) has nearly 400 and is level. What Black does next matters:
  **...a6 scores best, ...h6 well, ...b6 level, and taking with ...cxb4 clearly worst.** The board agrees: ...a6 first, then ...h6 and ...b6; ...cxb4 and the careless ...Be6 (b5 hits the knight, d4 next) are the poor ones.
- Why ...cxb4 is bad: White recaptures with a pawn from a3 or c3, gets a half-open file, and the c5 pawn that held d4 is gone.
- Grandmaster answers, all winning:
  - **...a6**: b5 can now be taken, and ...b5 is coming (**TL Petrosian - Carlsen 2017**, **Amin - Cheparinov 2020**, **Adly - Vidit 2015**).
  - **...h6, ...Be6, ...b6 and wait for b5**, then **...Nb8-d7**: the knight comes round to c5 or f6, and ...f5 or ...d5 follows (**Amin - Vachier-Lagrave 2019**,
    **Amin - Nepomniachtchi 2016**).
  - **...b6, and after b5 ...Na5**: White usually trades it off (Bd2xa5), the queenside is shut, and Black storms with ...f5-f4, ...g5-g4, ...h5-h4
    (**Damljanovic - Christiansen 1992**, **Kozul - Dominguez 2016**: nearly the same storm 24 years apart). The knight on a5 is also the risk: **Movsesian - Wang Hao 2009** was won by White.
  - **...a5** against a3: White answers a4 and has given up b4; then ...d5 (**Movsesian - Salem 2014**), or push on with ...a4 (**Neverov - Volokitin 2016**).
  - **Hit the centre at once** if b4 comes too soon: 7.b4 cxb4 8.d4 **d5!** (**Azmaiparashvili - Kasparov 2003**).
- Chess Stack Exchange's answer to "how do I stop b4 in the English?" is: you don't, but ...a5 still helps because it gives the
  a-file and removes a target; then play on the other side [S29-13046]. Against that, Smith warns that opening the a-file usually helps the side that is playing there [S7].

### 3.10 Reti and KIA with ...d5: the tension

- If White delays c4, take the centre: **...d5**, then ...Nf6, ...O-O and ...e5. It's a King's Indian with colours reversed and an extra move for White; the first question for him is
  what to do with it.
- After e4 most people below 2200 take on e4. It isn't a blunder, but Dvoretsky's criticism (reported by a poster) of ...dxe4 and ...e5 is that White gets a
  clear plan against c4, d5 and f5 [S29-9036]. With ...g6 you've already covered f5, so it's less bad here. Holding with **...O-O** keeps White guessing between e5,
  exd5 and c3.
- After exd5 Nxd5 the plan is ...e5 (if not in), ...f6 or ...Re8 when he hits e5 with Nc4 and Re1, ...Be6, ...Qd7, rooks to the centre, then ...f5 (**Paravyan - Sethuraman 2019**). Don't take the queen off d8 while
  the d5 knight has no other guard: then e5 falls.
- After e5 (possible when you've played ...e6 or put the knight where it has no good square) the answers are ...Nd7 and ...f6, or ...b5-b4 on the other side.

### 3.11 White gives you the centre (1.Nf3 c5 2.d4 cxd4 3.Nxd4)

- White has swapped his d-pawn for your c-pawn *without* playing e4. So **...d5** is free, and after 4.g3 so is **...e5**: two pawns in the
  centre and tempo on the knight.
- ...Nc6 is what most people play. It lets White go e4 and you're in an Open Sicilian you don't play. If you want your own game, **...g6** is honest: 4.e4 is your main
  line and 4.c4 a Maroczy.
- After 3...d5 White plays 4.g3 in about a third of these games and **4.c4** in a quarter. The answer to 4.c4 is ...e5 again: it hits the knight, and when that goes back to f3, ...d4 takes the space (**Flak - Cyborowski 2021**). Only 15 master games, but Black scores 65% with ...e5. Taking on c4 is as good on the board and does worse between people.
- **When he hits the pair with f4, don't push on to e4.** It looks natural, more than half of all 1800s do it, and it loses the thread: f4-f5 chases the e6 bishop home and both pawns need guarding. Check on b6 first, develop, or take on f4 and use the open lines (**Harika - A. Muzychuk 2012**).

---

## 4. Where the pieces belong

- **Bishop g7**: your best piece in all of this. Trade it only for something: when the queen on h6 has left c2 and there's no knight coming to g5, or when White
  is the one with weak dark squares afterwards.
- **King's knight**: e7 with ...e6 or ...e5; h6-f5 when the e-pawn is at home; f6 when you want ...d5 at once or meet f4 (then it goes to d7 to open the bishop and
  head for c5, b6 or e5).
- **Queen's knight**: c6, then d4 when it can't be kicked by c3 for free; or e5 after the f4 pawn is gone. In Yudasin - Gelfand 1991 a knight goes f6-d7-b8-c6-d4: five
  moves for one square, and there was time for it.
- **Light bishop**: a6 or b5 against d3 once the b-pawn is on b4; h3 to trade the g2 bishop when White's king needs it; g4 to take a knight on f3 when the g2 bishop is
  going to be bad; b7 when ...d5 is coming.
- **Rooks**: b8 first. Later the a-file if it opens (...Ra8-a2 in McShane - Volokitin 2006), or c8 if the c-file opens. Don't leave both on the kingside "for defence".
- **Queen**: d7 (with ...Bh3 or ...Be6 and ...f5), a5 or b6 with the b-pawn, a8 or b7 on the long diagonal after ...d5.

## 5. The breaks and when they work

First look where his pawn stands (2.6): c4 without e4 calls for ...d5 or ...b5, e4 without c4 calls for ...f5 (or ...d5 when you're developed). With both pawns there (Botvinnik), either side can be yours, and what he does with f4 or b4 decides.

- **...b5**: needs ...Rb8 or ...a6. Works when White has no quick d4 or e5 hitting your loose king's side. Once it's on b4: ask what the next contact is.
- **...f5**: with ...e5 or ...e6 in and the king's knight *not* on f6. Works when White has castled and played b4-b5, or as the answer to f4 (locks g4) or to g4 (hits it). Doesn't work if
  e4xf5 leaves you with weak light squares and no pieces near.
- **...d5**: with ...e6/...Nge7, or as the reply when White has spent moves on a wing. Check e4-e5 and exd5 first. In the ...e5 set-up count guards against attackers: with ...Be6 in, knight, bishop and queen hold d5 against c4, Nc3 and Bg2; one move earlier the same push loses a pawn.
- **...c4**: opens the c-file and the d3 pawn, when the b4 pawn has chased the knight off c3. Too early it only gives White d4 (Short - Zhang 2003 goes wrong after an early ...c4).
- **...h5**: a brake on g4 and h4-h5 first, a lever (...h4) second.

## 6. Trades

- **Good for you**: White's light-squared bishop when he has pushed f4-f5 or g4 (the king misses it); your bad light bishop for the f3 knight in the ...e5 set-ups; one pair of
  knights on d4 *if* a piece can go back there; White's d5 knight when the e-pawn has to recapture.
- **Bad for you**: your g7 bishop when White's h-pawn and a knight on f3 are ready; the d4 knight if it only brings White's bishop to d4; the b4 pawn for White's a-pawn if White ends up with a passed
  pawn on the outside (**Adams - Anand 1998** is the warning).

## 7. Endgames to aim for and avoid

- **Aim for**: knight on d4 or e5 against the g2 bishop behind its own e4 pawn; a rook on b2 with White's c2 or d3 pawn fixed (**Short - Nakamura 2013**); dark-squared bishop alone against pawns on light and
  dark holes after f4-f5 (**Jobava - Wojtaszek 2012**).
- **Avoid**: White's outside a-pawn (Adams - Anand 1998); a "dead" pawn on d4 with your bishop behind it and nothing on the kingside; a pawn on b4 or b3 with no pieces left to support it.

---

## 8. Confusions worth clearing up

1. "Does a3 (or a4) stop ...b5-b4?" No. After a3 you play ...a5 and then ...b4 anyway, and the a-file opens [S1, S15].
2. "Should I support ...b5 with ...a6 or ...a5?" ...a6 is for getting the pawn to b5; ...a5 is for getting it to b4. In the Botvinnik English ...a5 too early gives up ...b5 [S29-4694].
3. "Must I stop Bh6?" Only if something follows it [S29-46568].
4. "White's attack is on my king, so it must be faster." Count moves to first contact instead [S29-2558].
5. "Why does White put his knight back on d1?" To avoid trades and play c3 [S10].
6. "I have a hole on d5 after ...e5. Am I worse?" A hole counts when a piece can stay there. If you can trade the knight and he recaptures with a pawn, it's gone [S21, Smyslov - Botvinnik].
7. "I don't want to block my bishop, so I never play ...Nf6." It's fine if ...d5 or ...Nd7 follows.
8. "It's symmetrical, so I'll copy and it's a draw." See 3.1 [S9, S19, S20].
9. "I have no plan in the Closed Sicilian" is a question in its own right on more than one site [S29-24755, S21].
10. Castling long to escape the attack: walks into the ...Rb8/...b5 side that *you* opened, or for White into yours [S1, S29-8877].
11. "Which way do I recapture on d4?" With a piece if you want the square; with the pawn if you're going to play ...e5 and ...f5.
12. "...Qb6 looks active": a club player lost time with it in the KIA; ...e5 or ...Rb8 was the move [S22].
13. "...Ne7 or ...Nf6 when he plans f4-f5?" ...Ne7 (after ...e6) guards f5 and leaves the f-pawn free; ...Nf6 hits e4 and goes to d7, but f5 is then harder to stop [S32].
14. "Can ...f5 go together with ...b5?" Yes when the centre is closed or your pieces still guard the light squares; that's the game in [S24]. In the open positions pick one [S32].
15. "When do I need ...a6?" When White has a4 in, or when b5 would be loose. If ...b5 is already supported by the rook on b8, it's a wasted move [S15, S33].
16. "Be3 is just a developing move." In this family it nearly always hits c5. In the KIA and in the Botvinnik English the natural breaks fail for that one reason until ...d6 (or ...b6) is in.
17. "He won't let me trade his bishop, he went to h1." Then the bishop guards the king from inside a cupboard. The h-file next to it is the target.

## 9. Where the sources disagree

| Question | One view | Other view | What to do with it |
|---|---|---|---|
| ...e5, ...e6 or ...Rb8 against 6.Be3 and 6.f4 | Each is somebody's main recommendation [S1, S3, S10, S15] | | Teach the condition: has f4 been played, where is White's king's knight |
| Move 8 against Be3/Qd2/Nge2 | ...b4 at once (nearly everybody) | ...Nd4 (Gelfand, Ki. Georgiev) or ...h5 (our repertoire) | All three are sound; they lead to different plans |
| Knight to d4 or e5 | d4 is the natural outpost [S6, S10] | e5 is usually better after ...exf4 [S1, S3] | Is there a White f-pawn that can hit e5? |
| Recapturing on d4 with a pawn | "Dead point" that blocks your bishop [S5] | Three GM wins with ...cxd4, ...e5, ...f5 | Depends on whether the kingside is yours |
| Stop b4 with ...a5? | Yes, it wins the a-file or b4 [S29-13046] | The open a-file mostly helps White [S7] | Ask whose rook gets there first |
| Copy White in the Symmetrical | Fine for about ten moves [S19] | White's d4 punishes it [S20, S29-17296] | Copy until d4 is ready, then don't |
| After b4-b5, where does the c6 knight go? | ...Na5, and if he trades it the queenside is shut (Christiansen, Dominguez) | ...Nb8-d7, back to the good side (Vachier-Lagrave, Nepomniachtchi) | ...Na5 if you're going to storm at once; ...Nb8 if you still want the knight |
| ...dxe4 in the Reti/KIA | Nothing wrong, very common | Gives White a clear plan [S29-9036] | Hold unless you gain something |
| Is the Closed Sicilian dangerous? | "Equal, patient" [S3, S11] | The attack stays dangerous all game [S29-8877] | Both: equal, and you still have to know what to do |

---

## 10. Model games

All moves come from the masters database (link goes to the game), from the page named, or, where it says "online", from strong Lichess blitz games found with `ask model`. "1-0" games are warnings.

**Symmetrical English**
- Flores - Carlsen, Olympiad 2010, 0-1: https://lichess.org/zgUaSB7H . ...d6, ...Nh6-f5, ...Rb8, ...a6, ...b5-b4, then ...f5 and ...e5, trade on g2, finally ...d5. The whole repertoire plan in one game.
  The ChessBase notes give 15...f5 and 16...e5 exclamation marks and say 23.f3 is the mistake that loosens White's king [S35].
- Warning: McShane - Carlsen, London 2010, 1-0: https://lichess.org/yM5RH18b ; Grachev - Sasikiran 2011, 1-0: https://lichess.org/hRPdFeG3 . The test of ...Nh6: d4 and Bxh6 before Black is ready, then Qb3, Rfd1, Qa3 and b4.
- Andreikin - Carlsen, World Blitz 2010, 0-1: https://lichess.org/b2BHA9nK . ...Nh6-f5 with ...b6, ...Bb7, ...Qd7; late ...d5 and ...d4.
- Jirovsky - Navara, Czech ch 2024, 0-1: https://lichess.org/ihykAtVQ . Exactly 5...Rb8 6.O-O; ...Nh6-f5, dark bishops traded, then ...h5-h4-h3.
- Payen - Roos, France 2008, 0-1: https://lichess.org/G4L8yCcj . 5...Rb8 and ...a6; knight f6-e8-c7, ...Bc6 trades, ...b5.
- Gukesh - Firouzja 2025, 0-1: https://lichess.org/EEjaJjmA . 5...a6, 6...Rb8, ...b5-b4.
- Petrosian - Fischer, Belgrade 1970, 0-1: moves and short notes in [S2]. ...e6, ...Nge7, ...d5; b4 met by ...cxb4, ...dxc4, ...Rc8.
- Smyslov - Fischer, Palma 1970, 0-1: in [S2]. ...e6, ...Nge7, ...d5 and 12...Ba6 as a pawn sacrifice.
- Dubov - Cheparinov, World Blitz 2019, 0-1: https://lichess.org/ndi4c3rX . ...d5 and then ...d4, ...e5, ...f5.
- Mamedyarov - Ivanchuk 2012, 0-1: https://lichess.org/61QZ5Qqn . 7.a3 a5 8.d4 cxd4 9.Nb5 O-O and ...d5.
- Durarbeyli - Alekseev 2013, 0-1: https://lichess.org/mUGNu3Gg . 7.a3, 8.b4 d6, ...b6, ...d5; pressure on the c-file.
- Grischuk - Carlsen 2016, 0-1: https://lichess.org/oLtfPGjz ; Ding - So 2019, 0-1: https://lichess.org/bnVIRg1p . 6.d4 cxd4 7.Nb5 d5!
- ...Bf5, ...Qd7, ...Bh3 against Re1 and Bh1: Dzagnidze - Hou Yifan 2019, 0-1: https://lichess.org/epqhgHRo and Jones - Gunnarsson 2015, 0-1: https://lichess.org/hCd4K5uD (...h5-h4); Hjartarson - Landa 2015, 0-1: https://lichess.org/3xXM9a9O , Sriram - Salgado Lopez 2014, 0-1:
  https://lichess.org/kMiDLJsK and TL Petrosian - Idani 2015, 0-1: https://lichess.org/9ObA7FGq (...h6 and castling). An online miniature with the same attack, mate on h2 at move 20: https://lichess.org/dMc06R0i .
- The same, when White trades on h3 or g2: Wojtaszek - Piorun 2018, 0-1: https://lichess.org/vx8Jom4R (queens off, ...d5, knight to c3); Hausrath - Dominguez 2014, 0-1: https://lichess.org/IRcTLhae ; Nguyen - Rodshtein 2024, 0-1: https://lichess.org/8t3DpLju (...e5 and ...f5-f4); Hauchard - Salgado Lopez 2016, 0-1: https://lichess.org/ESfRf2uB .
- When White plays h3 and Kh2: Caruana - So 2018, 0-1: https://lichess.org/1MnXF9fd ; Yakubboev - Abdusattorov 2024, 0-1: https://lichess.org/crVhvU8I ; Svidler - Dubov 2017, 0-1: https://lichess.org/QG3KbFLs .
- Carlsen - Aronian 2011, 0-1: https://lichess.org/r4HWCsZI . a3 and Rb1 met by ...a5, ...e5, ...Rb8 and ...b5 with an exchange sacrifice.
- Kramnik - So 2018, 0-1: https://lichess.org/EpD0Sjfd . 5.e3 e6: two pairs of light pieces come off, then the isolated d4 pawn falls.
- Nakamura - Svidler 2017, 0-1: https://lichess.org/xTCYhUk8 . 5.e3 e5.
- The right breaks after 5.e3 e5, all strong online games of 2025, 0-1: lestri - Victor_Tyutyunnik: https://lichess.org/Hz5YMclS (...a5, ...Rb8, ...b6, ...Be6, ...Qd7, then ...d5); SQreen - Ditrealman: https://lichess.org/J5bdYTnL (...Be6 and ...d5-d4 at once);
  AlekVS - miatzlmichl64: https://lichess.org/ZRWcLanZ (...a6, ...Rb8, ...b5 and later ...d5).
- Psakhis - Kasparov, La Manga 1990, 0-1: in [S2]. Closed Sicilian colours: ...e5, ...f5, ...g5, ...f4 against b4-b5.

**Botvinnik set-up**
- Dominguez - Gelfand 2014, 0-1: https://lichess.org/Yc6oy6vz ; Dominguez - Wojtaszek 2016, 0-1: https://lichess.org/toUbabIc ; Tikkanen - Vitiugov 2011, 0-1: https://lichess.org/tC7YhdpA .
  All three: ...e6, ...Nge7, ...b6, ...Bb7, ...Nd4, pawn takes on d4, ...e5, ...f5.
- Murashko - Kruppa 1999, 0-1: https://lichess.org/D8ylqO8W ; Shinkevich - Filippov 1995, 0-1: https://lichess.org/S5nn07lp ; Mikhailuk - Barcenilla 2010, 0-1: https://lichess.org/buwA5tmG . ...a6 and ...b5 at once, then ...Rb8.
- Esposito - Belotti 1998, 0-1: https://lichess.org/70oKpPDj ; Kovacik - Jurcik 2015, 0-1: https://lichess.org/LfjSY9Z2 . White takes twice on b5; ...Ba6 and the light squares.
- Filguth - Mestel 1980, 0-1: https://lichess.org/18GXohSO . ...b4, ...e5, ...Nd4, pawn takes d4, ...f5.
- Warning: Popchev - Damljanovic 1991, 1-0: https://lichess.org/Kp48I7xJ . ...b4 lets the knight into d5; White turns to the kingside with h4-h5-h6.
- Rogers - Sadler 2000, 0-1: https://lichess.org/tU28Mhjd . a4 answered by ...e6, ...b6, ...Bb7; endgame with a passed a-pawn.
- Hautot - Popov 2006, 0-1: https://lichess.org/ua0IU0KR . Knight f6-d7-f8-e6-d4.
- MattPiper - SP1200, online 2025, 0-1: https://lichess.org/FZcPZwiK . ...a6, ...Rb8, ...b5, ...Bd7, then the knight goes f6-e8-c7-e6-d4 and Black wins by move 24. UtKaLrAnJaNsAhOo - novik70, online 2025, 0-1: https://lichess.org/e9otfaht . ...b4, ...e5, ...f5-f4, and a knight that lands on d4 gives mate on e2.
- Nazarov - Sermek 2002, 0-1: https://lichess.org/7mytzUeJ ; Musalov - Dvoirys 2011, 0-1: https://lichess.org/JItXjIgD . White goes f4 at once: ...Bd7, ...bxc4 and the b-file (Dvoirys takes on b2).
- Club game with notes, 1650-1700 level [S24]: ...a6, ...Rb8, ...Nd7, ...f5 and ...b5; Black gets a fine position and spoils it with 23...Rf7.

**Closed Sicilian, Be3**
- Yudasin - Gelfand, Munich 1991, 0-1: https://lichess.org/1bJMly9A . ...b5-b4, ...a5-a4-b3, bishop a6, knight tour to d4.
- McShane - Vitiugov 2021, 0-1: https://lichess.org/7cWjT4bO . ...h5-h4-h3 with the king in the centre; knight to e5.
- Tischbierek - Ki. Georgiev 2001, 0-1: https://lichess.org/cNSWpldF . ...Nd4, ...e6, ...Ne7-c6, ...b4, ...d5.
- Adams - Kasparov, Linares 1999, 0-1: https://lichess.org/ujN8M5lk . 6...Nf6, ...e5 and 9...b5 as a pawn sacrifice for the b-file.
- Artemiev - Kovalev 2018, 0-1: https://lichess.org/jANgWiW6 . Bishops traded on h6, then ...Nd4 and the d4 pawn squeezes White.
- C. Hansen - Smirin 1996, 0-1: https://lichess.org/QoSh3BzY ; Short - Mamedov 2017, 0-1: https://lichess.org/IydYhAQt . 6...e5.
- Warning: Adams - Anand, Dortmund 1998, 1-0: https://lichess.org/UoF7QCWH . Outside a-pawn.
- Warning: Carlsen - Wojtaszek, Olympiad 2014, 1-0: https://lichess.org/Q9aufomI , discussed in [S3]. Nothing goes wrong at once; Black just has no plan.

**Closed Sicilian, f4**
- McShane - Volokitin 2006, 0-1: https://lichess.org/TNaIhPSc . ...Nd7, ...Bb7, ...Ra8-a2.
- McShane - Zhang Pengxiang 2005, 0-1: https://lichess.org/AtVmek8D . ...Nd4, ...e5 and ...d5 in answer to f5.
- Bejtovic - P.H. Nielsen 2011, 0-1: https://lichess.org/mKW9KIYG . ...Ra8, ...e6, ...Ne7, ...d5.
- Schmittdiel - Bauer 2004, 0-1: https://lichess.org/nWgu0wKL ; Siaperas - Huebner 1972, 0-1: https://lichess.org/4Kk4p3c8 . 6...Rb8 7.Nf3 b5 8.O-O and ...e6.
- Godena - Ye 1992, 0-1: https://lichess.org/bHjcLz0o . ...b4, ...e6, ...Nge7, ...f5, ...d5.
- Cubas - Delgado 2019, 0-1: https://lichess.org/D0ZU3MTr . ...e6, ...b6, ...Bb7; g4 met by ...f5.
- Firouzja's win, Abdelnabbi - Firouzja 2019, 0-1: https://lichess.org/WdqmBTzT . ...b4, ...c4, knight to b3.
- Savage - Gheorghiu 1979, 0-1: in [S1]. ...exf4 and ...Ne5 with ...b5, ...a5, ...b4, ...c4.
- Warning: Short - Zhang Pengxiang 2003, 1-0: https://lichess.org/V9IXct6Y . 10.g4 c4 and White breaks the centre with an exchange sacrifice.
- Warning: Holland - Whiteley 1995, 1-0: in [S1]. Castling into f5 and Qh5.

**Closed Sicilian, Nge2**
- Smyslov - Botvinnik, World ch 1954, 0-1: in [S1]. ...e5; Nd5 traded; ...Nf5, ...h5; endgame with ...Re5.
- Jobava - Zhigalko 2011, 0-1: https://lichess.org/GmdtcKUE ; Korchnoi - Huebner 1989, 0-1: https://lichess.org/EZPVTs0E . 8.f4.
- Fernandez Romero - Spraggett 2009, 0-1: https://lichess.org/AHosb2Te . The Botvinnik plan again: ...Nf5, ...h5, ...f5-f4, ...e4.
- Eljanov - Najer 2009, 0-1: https://lichess.org/jD90CX1p . a3, Rb1, b4 against ...e5.
- Short - Nakamura 2013, 0-1: https://lichess.org/OIyjKmiI . ...b5-b4, ...a5, ...e5, ...d5; winning rook ending.
- Jobava - Wojtaszek 2012, 0-1: https://lichess.org/OtioGQZS . Dark-squared bishop decides the endgame.

**King's Indian Attack**
- Damljanovic - Christiansen 1992, 0-1: https://lichess.org/BHkVuXGI ; Kozul - Dominguez 2016, 0-1: https://lichess.org/JfeiLFmK . The storm after b5.
- Adly - Vidit 2015, 0-1: https://lichess.org/vEeeuf54 ; Adly - Vidit 2019, 0-1: https://lichess.org/DQCyw3D6 . Same opening twice, two different plans.
- TL Petrosian - Carlsen, World Blitz 2017, 0-1: https://lichess.org/uTxCudwP ; Amin - Cheparinov 2020, 0-1: https://lichess.org/KcfP434a . ...a6 against b4.
- Amin - Vachier-Lagrave 2019, 0-1: https://lichess.org/yt9Zl3cI ; Amin - Nepomniachtchi, World Blitz 2016, 0-1: https://lichess.org/Qoq8gB2d . b5 met by ...Nb8-d7.
- Asanov - Dvoretsky 1979, 0-1: https://lichess.org/ZW0oMkuA . ...h6, ...b6, ...Rb8, ...a6; White's f4 is met by ...exf4, ...Ne5 and ...b5.
- Svidler - Grischuk 2014, draw: https://lichess.org/RBdGJlaX . ...b5 and ...a5 straight at b4.
- Warnings: Movsesian - Wang Hao 2009, 1-0: https://lichess.org/1uhFBFDr (knight on a5, then g5 met by g4 and f5); Adly - Flores 2016, 1-0: https://lichess.org/uyQed8xS (...cxb4 and ...Nxb4 win a pawn; later e5 opens White's bishop onto the rook on a8).
- Movsesian - Salem 2014, 0-1: https://lichess.org/cieTHMru ; Neverov - Volokitin 2016, 0-1: https://lichess.org/NW0xGIrQ . ...a5.
- Azmaiparashvili - Kasparov 2003, 0-1: https://lichess.org/2vzIsgUo . 7.b4 cxb4 8.d4 d5.
- Andriasian - So 2013, 0-1: https://lichess.org/IZMCk47q ; Stefanova - Hou Yifan 2015, 0-1: https://lichess.org/8uZcE7h6 . ...d6, ...h6, ...Be6, ...Qd7, ...f5.
- Quinteros - Portisch 1982, 0-1: https://lichess.org/nDmDH8qc . White rushes with h4, Ng5 and f4; ...Be6, ...Qd7 and tactics on g4 and h3.
- White's likeliest plan, c3 and Be3: Danielian - Hou Yifan 2011, 0-1: https://lichess.org/coeZvUvv (11.d4 cxd4 and ...Bg4, leaning on d4); Beshukov - Filippov 1997, 0-1: https://lichess.org/jfyjUKIU (the same position, 11.d4 exd4 and
  ...d5); Zaitsev - Vaulin 1998, 0-1: https://lichess.org/dn3k1zqK (8...b6, then ...exd4 and ...d5 at once); Stratil - Wedberg 1988, 0-1: https://lichess.org/z6bmNUPa (9.Nh4 and f4: ...exf4, ...f5, later ...d5);
  Biyiasas - Dzindzichashvili 1980, 0-1: https://lichess.org/CJk6oPfe (9.Nfd2 and c4: ...f5-f4, ...h5, ...g5-g4 against the king).
- White's plan Nc3, Nd2, Nc4: Belli - Granda Zuniga 1995, 0-1: https://lichess.org/CRBRWsZA ; Kallio - Bruzon 2000, 0-1: https://lichess.org/CWdcuiMU ; Itkis - Marin 1996, 0-1: https://lichess.org/fNXDWohz ;
  Fridman - Miezis 2024, 0-1: https://lichess.org/LgytZKGa ; Trushnikov - Komov 2023, 0-1: https://lichess.org/tCpaOQmo ; Isanzhulov - Sadhwani 2023, 0-1: https://lichess.org/r2XahvIh ;
  Movsziszian - Topalov 1999, 0-1: https://lichess.org/dgHlU1YH (9.f4 exf4). Warnings, both very fast games: Carlsen - Grischuk 2016, 1-0: https://lichess.org/QUeUD132 (...b5 and ...b4 open the a-file and c4 for him) and https://lichess.org/hPKUMMsr (...h6 and ...f5 before ...Be6; his f4 breaks the centre open).
- Paravyan - Sethuraman 2019, 0-1: https://lichess.org/bOfqCVfB ; Amin - Inarkiev 2019, 0-1: https://lichess.org/OCqcRAzD ; Fedorov - Movsesian 1999, 0-1: https://lichess.org/Tx8kfmps . ...d5 and ...e5.
- TL Petrosian - Wang Yue 2019, 0-1: https://lichess.org/QQsPXsjy . 8...d4 instead.
- Amonatov - Fridman 2018, 0-1: https://lichess.org/Ofe6Y2MT . ...e6, White's e5, and ...f6.

**e3 and d4, and the free centre**
- Bisguier - Karpov, Olympiad 1972, 0-1: https://lichess.org/3fbtHZnp (...Bf5 first, ...dxc4 once White's bishop has moved, then everything against d4); Bareev - Kasparov, Paris rapid 1991, 0-1: https://lichess.org/RuDZOrMU (the same position, won in 19 moves after White grabs b7); Sammalvuo - P.H. Nielsen 2008, 0-1:
  https://lichess.org/j6Yx5vFx ; Hovhanisian - Andersson 2012, 0-1: https://lichess.org/BouxBuRD .
- Against 7.c5, all ...Ne4: Brumen - Smirin 2004, 0-1: https://lichess.org/cjkRd2Yt ; Kapnisis - Lupulescu 2010, 0-1: https://lichess.org/3QqPFRoa ; Huang Qian - Lei Tingjie 2014, 0-1: https://lichess.org/KGQQxGHg .
- Niemann - Carlsen 2022, 0-1: https://lichess.org/H9pt34ZP (6...O-O 7.d5: ...e6, ...exd5 and an exchange sacrifice on e3); Adly - Ivanchuk 2011, 0-1: https://lichess.org/MnpH7hXG (6...d5: he pushes d5-d6 and loses the thread); Kozul - Ragger 2019, 0-1: https://lichess.org/s8KGxbka .
  Hebden - Anand 2014 (https://lichess.org/6ExDYZOL ) comes from here too, but `alapin` uses it.
- Giorgadze - Ivanchuk 1987, 0-1: https://lichess.org/yIqgUdTM ; Pantev - Petkov 2012, 0-1: https://lichess.org/UOV6PtdU ; Harika - A. Muzychuk 2012, 0-1: https://lichess.org/gTq56KAr . ...d5 and ...e5 against 3.Nxd4 and g3. Against 4.c4 e5: Flak - Cyborowski 2021, 0-1: https://lichess.org/zZ4WNKdL (5.Nf3 d4, then ...Bg4 and ...e4);
  Prokhorov - Skorohodov 2002, 0-1: https://lichess.org/2Ew0E0DO (5.Nc2 dxc4, queens off, knight to d4).

---

## 11. Checked on the board

Checked on 22 December 2026 with `ask try`, `ask pos`, `ask line`, `ask human`, `ask games` and `ask similar`. How to read it:

- A number after a move is what it gives up against the best move, in points of winning chances. Up to 5 is fine; over 5 can serve as a mistake; over 20 loses something.
- The pair in brackets says how many people play it at 1800 / 2500, in per cent. "rare" = under 2 at every rating; `ask check` won't accept those as a tempting mistake.
- "Real games" are strong online games (both players 2300+) unless I say masters. The figure is Black's score compared with what the ratings predict, or compared with
  games where the plan wasn't carried out, with its 95% margin. The warning in TOOLS.md applies: "the plan got carried out" flatters plans.

### 11.1 What the board and the games changed

1. **Our own line has a trap nobody mentions.** 5.Nf3 Rb8 6.O-O Nh6 7.d4 cxd4 **8.Nxd4**, and now 8...Nxd4 (28), which 82-89% of players at 1800-2500 play. See 3.1 for how the rook falls. Right are **8...Ng4** (0; about one player in a hundred finds it) and 8...O-O (2),
   and after 8...Ng4 9.e3 there are two more: castling (35) leaves the g4 knight to the queen, and ...d6 (18), which a fifth of all people play, allows 10.Bxc6+ bxc6 11.Nxc6 with a fork of queen and rook. Even with best play Black is worse there (43%). The trainer's 6...Nh6 gives up 4 by itself; 6...d6 and 6...a6 give up 0-1. At 2000 one opponent in eight plays 7.d4 (d3 33%, e3 27%), so it isn't common, but it loses on the spot.
   *For whoever looks after the repertoire: play 6...d6 first and ...Nh6 once White has spent a move on d3 or e3, or teach 6...Nh6 together with this trap.* With ...d6 in and the rook still on a8 the same trade is harmless (checked).
2. **Break where his pawn stands** (2.6). English with ...e5: **...d5** +8.4 ±6.3 (after 5.Nf3 e5), +7.7 ±6.5 (with ...d6 and White castled), +17 ±13 (after 5.e3 e5); ...b5 +9.5 ±8.7 in the second of these;
   **...f5** -9.5 ±6.6 with ...Nge7, about zero elsewhere. KIA with ...e5: ...f5 alone does nothing measurable, but **...f4** +7.1 ±5.6 and **...g5** +9.4 ±5.6 after it.
   The board says the same at three stops, and people miss it each time: in the English, 14.Qc2 and 10.a3 (lesson 5) want ...d5, and ...f5 gives up 6; in the KIA, 11.Nc4 (lesson 11) wants ...f5, and the set-up move ...Qd7 gives up 9.
   Between 7 and 16% of players at 1800-2000 find the break.
3. **...e5 suits the KIA and the Nge2 Closed Sicilian better than the English.** In the exact positions: KIA 5.O-O e5 +6.5 (98 games), 5.Nge2 d6 6.d3 e5 +7.9 (64), KIA 5...d6 6.c3 e5 +14 ±10 (68). English 5...d6 6.O-O e5 -5.2 (296).
   On the board it's fine everywhere (0-2), so it's the plan afterwards that people get wrong.
4. **...Bf5, ...Qd7 and ...Bh3 is the plan to teach against 5.Nf3.** Masters after 5...d6 6.O-O Bf5: Black 57% in 462 games, and 63% in 207 after 7.d3 Qd7. When White answers ...Bh3 by hiding the bishop on h1, Black has 14 wins, 7 draws and 4 losses. On the board it isn't better than other set-ups (all 0-1), but White's natural replies go wrong one after the other. Two follow-ups: ...h5-h4 with the king in the middle (Hou Yifan, Gunnarsson), or
   ...h6, ...Nf6, ...O-O and then ...Ng4 with ...g5 or ...f5 (Landa).
5. **...e6 is the wrong pawn against the KIA**: -5.8 ±2.9 over more than 3,600 games, and -12 ±7.5 in the exact position 5.O-O e6. It's also below par against 6.Be3 (-4.2 ±3.5). Against 6.f4 it's fine, because there it has
   a job (f5). On the board it never costs more than 5, so it can't be marked as a mistake; say it in words.
6. **Against f4: ...b5 yes, ...h5 and ...e5 no.** ...b5 +7.3 ±5.0, ...h5 -8.9 ±5.9, ...e5 -6.9 ±4.9. Trading light-squared bishops on g2 +9.2 ±8.9. In the ...e6/...Nge7 set-up the break is ...d5: +6.7 ±4.3, but not before the pieces are out (9.Be3 d5 costs 13).
7. **Bh6 answered by ...Bxh6 and ...Nd4 is right** in the position from the Stack Exchange question [S29-46568]: everything else gives up 7-8. Half of all players go ...a5; 2% take.
8. **Castle against the Be3 set-up.** Those who did scored +6.2 ±3.9 better than those who didn't. The fear of Qd2 and Bh6 costs more than Bh6 does.
9. **After ...b4 and ...a4, ...b3 is the move that keeps the queenside yours**: 0 on the board against 5 for ...a3, and well above par in the few games that have it (35).
10. Two of my own guesses were wrong: ...Nf6 against 5.Nge2 is not a mistake (1), and in Petrosian - Fischer after 11.b4 trading on c4 first is as good as trading on b4 (both 0). Waiting is what costs there.
11. **The first choices are nearly free, the next ones aren't.** At most of the starting positions every popular move is within 3 points. The errors that people really make come 3-8 moves later, when the natural set-up move is a move too late or too early (11.2, last column). Lessons should spend their "mistake" there.
12. **The mistakes most people make**, by how popular they are (cost; % at 1800/2500). These are the ones worth building a stop on:
    ...Nxd4 in the h6-knight trap (28; 82/89, lesson 1) and ...d6 a move later (18; 21/27); ...Rh8 when that square belongs to the other rook (6; 48/44, lesson 2); ...Bg4 or ...Bf5 when ...h4 should come (9; 22/17 and 15/7, lesson 2); ...e4 when f4 hits d5 and e5 (11; 58/19, lesson 7); ...Qd7 when ...f5 is due (9; 49/35, lesson 11); ...a5 instead of taking on h6 (8; 49/41, lesson 8); ...f5 on the square the knight wants (7; 34/18, lesson 10);
    ...Rfd8 and ...h6 when f4 is coming (6; 27/46 and 15/28, lesson 12); ...f5 and ...Bh3 when ...d5 is ready (6; 25/18 and 24/9, lesson 5); ...Nd4 before the other knight is out (8; 21/15, lesson 4); ...b4 when the centre calls (6; 20/32, lesson 9); ...cxb4 (6; 20/4, lesson 13);
    ...Nf6 against c3 (6; 19/3, lesson 11); ...e6 against e3 and d4 (6; 17/2, lesson 6); ...e6 with c5 loose (6; 16/17, lesson 4). Lesson 3 has no mistake that popular (the biggest is ...Qc7: 15; 10/1); it teaches a plan instead.

### 11.2 Stop by stop

| Position | Fine | Costly |
|---|---|---|
| L1, 5.Nf3 | ...Rb8 0 (rare), ...d6 0 (25/34), ...e6 0 (23/26), ...Nh6 1 (0/6), ...a6 1 (3/2), ...e5 1 (5/17), ...Nf6 2 (37/11), ...Nd4 3 (rare) | ...d5 15 (rare) |
| L1 and L3, 5...e6 6.O-O | ...Nge7 0 (85/98), ...d5 1 (5/1), ...d6 2 (rare), ...a6 3 (3/0), ...e5 5 (rare) | ...Nf6 7 (5/0) |
| L1, 5...e5 6.O-O Nge7 7.Ne1 | ...O-O 0 (68/62), ...Rb8 0 (rare), ...d6 0 (23/35), ...h5 2 (rare) | ...a6 6 (rare), ...d5 23 (rare) |
| L1, 5...Nf6 6.O-O O-O 7.d4 | ...d6 0 (7/16), ...Nxd4 1 (rare), ...cxd4 1 (83/79), ...d5 2 (5/4) | ...e6 16 (rare) |
| L1, 5...Rb8 6.O-O | ...d6 0 (15/25), ...a6 1 (37/63), ...b6 1 (14/1), ...e5 3 (2/1), ...Nf6 4 (20/3), ...Nh6 4 (0/3), ...f5 5 (rare) | none |
| L1, 6...Nh6 7.d4 | ...cxd4 0 (87/95) | ...d6 7 (rare), ...Nf5 14 (3/1), ...O-O 15 (2/0), ...Nxd4 34 (5/4) |
| L1, 7...cxd4 8.Nxd4 | ...Ng4 0 (rare), ...O-O 2 (11/7) | ...Nf5 11 (2/1), ...Nxd4 28 (82/89), ...d6 33 (rare) |
| L1, 8...Ng4 9.e3 | ...Nf6 0 (7/3), ...Nge5 1 (27/29), ...h5 1 (14/37) | ...Nxd4 6 (9/2), ...d6 18 (21/27), ...O-O 35 (14/2) |
| L1 practice, 6...d6 and 8.d4 | ...O-O 0 (9/62), ...a6 1 (rare), ...Bf5 2 (rare), ...cxd4 5 (82/26) | none |
| L1 practice, 16.Qb3 | ...Re8 0 (rare), ...h5 0 (2/9), ...Ne5 1 (7/3), ...Nb4 2 (32/52), ...Qd7 2 (rare), ...Nce7 3 (7/1), ...Qc7 3 (8/14), ...Ba8 4 (7/6), ...Nfe7 4 (15/8) | ...d5 7 (8/2) |
| L2, 5...d6 6.O-O | ...Nh6 0 (1/7), ...Bd7 1 (12/8), ...Bf5 1 (3/15), ...Rb8 1 (1/5), ...e5 2 (12/24) | none |
| L2, 9.Bh1 | ...h6 0 (4/7), ...Nf6 1 (40/3), ...Rb8 1 (rare), ...Rc8 1 (rare), ...h5 1 (40/89), ...Nh6 5 (2/0) | ...O-O-O 17 (2/0) |
| L2, 10.Ng5 | ...h4 0 (43/73) | ...Bf5 9 (15/7), ...Bg4 9 (22/17), ...f6 19 (9/1) |
| L2, 11.Nxh3 | ...hxg3 0 (25/59), ...Qxh3 4 (75/41) | none |
| L2, 12.Nf4 | ...gxh2+ 0 (28/7) | ...gxf2+ 9 (53/73), ...Rxh2 30 (5/10), ...e5 32 (6/3) |
| L2, 13.Bg2 | ...Nf6 0 (3/6), ...O-O-O 0 (2/2), ...Rh5 2 (10/14), ...Rh7 3 (33/33) | ...Rh8 6 (48/44) |
| L2 practice, 13.Nf4 (Jones) | ...Bg4 0 (43/79), ...Bf5 2 (24/11) | ...Nd4 37 (4/2), ...e5 37 (7/3) |
| L2 practice, 14.f3 (Jones) | ...Bh6 0 (4/7), ...e5 5 (12/41) | ...Bf5 7 (30/17), ...Nh5 8 (3/7), ...Bh3 12 (8/2), ...Nd4 13 (rare), ...Be6 17 (19/5), ...Bh5 19 (16/16) |
| L2 practice, 12.hxg3 (Hou Yifan) | ...Nf6 0 (32/53), ...e6 1 (5/11), ...Nd4 5 (7/6) | ...Nh6 6 (1/3), ...O-O-O 12 (6/3) |
| L2 practice, 12.hxg3 (10.a3) | ...Nf6 0 (25/38), ...Nd4 3 (11/13), ...Nh6 4 (1/6) | ...O-O-O 6 (6/3), ...e6 10 (rare) |
| L3, 8.Bd2 | ...b6 0 (11/16), ...d5 0 (54/62), ...Rb8 1 (3/2), ...d6 1 (4/9), ...a6 2 (21/8) | ...e5 6 (rare) |
| L3, 11.b4 | ...cxb4 0 (54/78), ...dxc4 0 (13/18), ...d4 1 (14/2), ...Rc8 5 (2/0) | ...Qd7 10 (2/0) |
| L3, 15.bxc5 | ...Na5 0 (4/4), ...Ba8 2 (54/76) | ...Qc7 15 (10/1), ...Qa5 16 (rare), ...Ne5 42 (2/0), ...Qd3 47 (rare) |
| L4, 5.e4 | ...Nf6 0 (19/10), ...Rb8 0 (rare), ...a6 0 (3/6), ...d6 0 (34/40), ...e6 1 (24/29), ...Nd4 2 (2/0), ...e5 2 (14/11) | none |
| L4, 5...a6 6.Nge2 | ...b5 0 (4/63), ...d6 2 (22/3), ...Nf6 3 (12/1), ...Rb8 3 (13/29), ...e6 3 (33/3), ...h5 3 (rare) | ...Nd4 8 (2/0) |
| L4, 8.O-O | ...b4 0 (20/5), ...d6 0 (21/61) | ...bxc4 6 (14/4), ...e6 6 (16/17), ...Nd4 14 (5/1) |
| L4, 12.Be3 (knight trip) | ...Ne8 0 (11/47), ...e5 1 (5/13), ...Qc8 4 (30/8), ...b4 4 (15/9) | ...Nd4 17 (rare) |
| L4, 15.f5 | ...Ned4 0 (98/100) | ...Nc7 8 (rare), ...gxf5 19 (rare), ...Ncd4 46 (rare) |
| L4, 16.g4 | ...Qa5 0 (9/16), ...b4 0 (24/22), ...Be5 1 (2/4), ...Re8 1 (2/3), ...bxc4 2 (12/8), ...Nxe2+ 4 (31/18) | ...e6 7 (8/23) |
| L4 practice, 13.Be3 (Mestel) | ...Nf6 0 (12/13), ...Nge7 1 (51/57) | ...Nd4 8 (21/15), ...f5 12 (2/2) |
| L4 practice, 14.f4 | ...Rad8 0 (6/6), ...Kh7 1 (5/8), ...Rab8 1 (3/2), ...Rac8 1 (4/6), ...f5 1 (39/56), ...Rae8 2 (1/2), ...Nec6 3 (8/8), ...Nxe2+ 3 (17/5) | ...d5 6 (8/4), ...cxb4 9 (rare), ...e5 12 (5/1) |
| L5, 5.e3 | ...e6 0 (28/27), ...d6 1 (22/23), ...Nf6 2 (33/12), ...e5 2 (7/21), ...h5 2 (0/4), ...Nh6 3 (0/7) | none |
| L5, 5...e5 and 9.a3 | ...Rb8 0 (8/17), ...Be6 2 (24/33), ...a5 2 (15/27), ...f5 4 (14/6) | ...d5 29 (rare) |
| L5, 14.Qc2 | ...d5 0 (8/41), ...h6 3 (5/4), ...Rfd8 4 (14/11) | ...Bh3 6 (24/9), ...f5 6 (25/18) |
| L5 practice, 9.Rb1 Be6 10.a3 | ...d5 0 (7/29), ...Rb8 4 (9/2), ...a5 5 (30/56) | ...Qd7 6 (27/8), ...f5 6 (7/1) |
| L5 practice, 9.Rb1 a6 and 12.axb4 | ...b5 0 (68/99) | ...Be6 7 (8/0), ...f5 18 (5/0), ...d5 30 (rare) |
| L5 practice, 5...e6 and 8.d4 | ...cxd4 0 (81/85), ...d5 1 (12/3), ...d6 1 (2/10) | ...Rb8 6 (rare), ...b6 9 (3/1) |
| L6, 3.Nf3 Bg7 4.e3 | ...Nf6 0 (35/69), ...d6 3 (10/3), ...Nc6 4 (30/21) | ...e6 6 (17/2) |
| L6, 4...Nc6 5.d4 | ...b6 0 (3/0), ...d6 0 (5/24), ...cxd4 1 (86/61), ...Nf6 3 (2/12) | ...e6 6 (3/1) |
| L6, 4...Nf6 5.d4 cxd4 6.exd4 | ...d5 0 (24/82), ...O-O 2 (50/17), ...d6 3 (14/1), ...b6 5 (2/0) | ...Nc6 11 (6/0) |
| L6, 9.h3 | ...dxc4 0 (19/39), ...b6 1 (6/18), ...Bf5 2 (23/22), ...Be6 3 (8/12) | ...Ne4 14 (7/0) |
| L6, 13.Qd2 | ...Nd5 0 (69/65), ...Qa5 0 (1/4), ...Na5 2 (2/9), ...Re8 2 (7/8), ...h5 2 (rare) | none |
| L6 practice, 7.c5 and 9.O-O | ...Ne4 0 (11/45), ...Bf5 1 (12/9), ...Bg4 1 (27/22), ...Re8 2 (23/1), ...b6 2 (10/20) | ...e5 12 (2/0) |
| L6, 9.Bf4 | ...Bg4 0 (25/39), ...Bf5 3 (12/7), ...dxc4 3 (16/28), ...Be6 4 (4/12) | ...Ne4 11 (5/0) |
| L7, 3.Nxd4 | ...d5 0 (7/18), ...Nf6 3 (15/24), ...e5 4 (11/11), ...Nc6 5 (42/33), ...g6 5 (9/8) | none |
| L7 practice, 3...d5 4.c4 | ...e5 0 (29/61), ...dxc4 1 (43/24), ...Nf6 5 (11/10) | ...Nc6 6 (7/2) |
| L7, 5.Nb3 | ...Nf6 0 (38/25), ...a5 0 (2/7), ...Bb4+ 1 (rare), ...Nc6 1 (40/56), ...Be6 2 (7/4), ...h6 5 (1/6) | ...d4 9 (2/0) |
| L7, 7.O-O | ...h6 0 (9/20), ...Be7 1 (8/26), ...Qd7 1 (4/11), ...Nf6 2 (41/21), ...a5 2 (1/5), ...f5 5 (9/3) | none |
| L7, 8.f4 | ...Nf6 1 (8/13), ...exf4 2 (15/48) | ...f6 7 (10/5), ...e4 11 (58/19), ...d4 15 (rare) |
| L8, 6.Be3 | ...Nf6 0 (69/25), ...Rb8 0 (1/22), ...Nd4 1 (1/5), ...e6 1 (6/19), ...b5 2 (rare), ...e5 2 (6/22) | none |
| L8, 8.Nge2 | ...Nd4 0 (2/7), ...a5 0 (9/1), ...b4 0 (75/87), ...h5 0 (rare), ...Nf6 1 (4/1), ...e6 2 (3/2) | none |
| L8 practice, Bh6 | ...Bxh6 0 (2/2) | ...Nd4 7 (4/29), ...e5 7 (4/9), ...a5 8 (49/41) |
| L8, 17.Rab1 | ...b3 0 (21/23), ...Bb7 2 (10/20), ...Qa5 2 (4/4), ...Qc7 2 (6/7), ...e6 2 (9/17), ...Ra8 5 (rare), ...a3 5 (17/12) | ...Nb6 6 (9/2), ...e5 14 (9/3) |
| L8, 19.h4 | ...Nb8 0 (58/86), ...e6 3 (3/4), ...h5 5 (22/5) | ...Nf6 9 (6/1), ...e5 18 (3/0), ...d5 20 (rare) |
| L9, 6.f4 | ...Rb8 0 (1/15), ...e6 0 (15/38), ...Nf6 2 (59/23), ...Nh6 3 (2/2), ...e5 4 (6/14), ...Nd4 5 (rare) | none |
| L9, 8.O-O | ...b4 0 (65/86), ...Nf6 1 (6/2), ...Nd4 2 (3/1), ...e6 4 (6/6) | ...e5 14 (rare) |
| L9 practice, 10.g4 | ...Nd7 0 (8/12), ...e6 0 (5/3), ...Qb6 1 (4/1), ...a5 1 (16/6), ...b4 1 (32/65), ...Ne8 3 (2/5), ...c4 3 (rare), ...Bd7 4 (6/1) | ...Nd4 6 (4/5), ...h5 10 (6/1) |
| L9 practice, 8...b4 and 10.h3 | ...Nf6 0 (16/11), ...Ba6 1 (11/16), ...e6 1 (9/13), ...a4 5 (40/47) | none |
| L9, 15.g4 | ...Qb6 0 (7/9), ...Ra8 0 (39/70), ...Re8 1 (2/0), ...Qc7 2 (13/10), ...e6 2 (14/6), ...Nb6 3 (7/1), ...Nf6 3 (2/0) | ...e5 8 (8/0), ...Nd4 11 (rare) |
| L9 practice, 14.f5 | ...d5 0 (0/3), ...gxf5 3 (26/35) | ...b4 6 (20/32), ...Nxf3+ 10 (8/7), ...Nxe2+ 11 (3/3) |
| L9 practice, 6...e6 and 9.Be3 | ...Nd4 0 (14/56), ...Rb8 0 (11/20), ...b6 2 (21/18), ...f5 3 (9/3) | ...d5 13 (3/0) |
| L10, 6.d3 | ...e5 0 (6/19), ...e6 0 (6/27), ...Nf6 1 (63/25), ...Rb8 1 (1/16), ...h5 2 (1/6), ...Nd4 3 (rare) | none |
| L10, 6.O-O instead | ...Rb8 0 (1/13), ...e5 0 (7/16), ...e6 0 (6/27), ...Nf6 2 (65/29) | none |
| L10, 11.f4 | ...Nf5 0 (2/7), ...exf4 1 (24/21), ...Bd7 2 (1/2), ...Qc7 2 (rare) | ...b5 7 (3/12), ...f5 7 (34/18) |
| L10, 14.Qd2 | ...Nf5 0 (43/55), ...h5 2 (0/2) | ...b5 12 (7/11), ...Qb6 13 (rare), ...exf4 13 (7/5), ...f5 13 (11/7) |
| L11, 5.O-O | ...d6 0 (39/44), ...e5 0 (4/17), ...Nf6 1 (28/18), ...d5 3 (2/0), ...Rb8 4 (1/2), ...e6 4 (21/18) | none |
| L11, 5...e5 6.c3 | ...Nge7 0 (50/86), ...d6 2 (27/10), ...a6 4 (rare) | ...Nf6 6 (19/3), ...h6 6 (rare), ...d5 32 (rare) |
| L11, Reti order with 5.c3 | ...e5 0 (6/52), ...Nf6 2 (30/15), ...d5 2 (18/18), ...d6 4 (21/6) | none |
| L11, 8.Be3 | ...b6 0 (30/34), ...d6 0 (66/63) | ...h6 9 (rare), ...d5 15 (2/2) |
| L11, 11.Nc4 | ...f5 0 (13/30), ...b6 4 (5/14) | ...Kh7 6 (8/6), ...Qd7 9 (49/35), ...Bxc4 20 (6/0) |
| L11 practice, 11.d4 | ...exd4 0 (14/35), ...cxd4 3 (68/49), ...f5 3 (8/4), ...b6 4 (6/10) | ...Bg4 15 (2/1) |
| L11 practice, 9.Nc4 | ...Be6 0 (21/47), ...f5 0 (20/17), ...Rb8 2 (6/15), ...a6 3 (25/5) | ...Nd4 6 (5/9), ...h6 7 (14/6), ...b5 25 (6/0) |
| L11 practice, 11.f4 | ...exf4 0 (40/70), ...Nd4 2 (6/4), ...f5 5 (29/10) | ...Qd7 12 (10/13), ...d5 13 (rare), ...Kh7 43 (8/1) |
| L12, 6.Nbd2 | ...Nf6 0 (34/63), ...e6 2 (14/14), ...Bg4 5 (7/2), ...e5 5 (35/17) | none |
| L12, 7.e4 | ...O-O 0 (15/78), ...e5 1 (4/9), ...dxe4 2 (53/6), ...d4 4 (15/2), ...e6 5 (9/3) | ...Bg4 6 (3/1) |
| L12, 10.Nc4 | ...f6 0 (9/14), ...Re8 3 (68/82), ...Bg4 4 (11/0) | ...Be6 9 (rare), ...Qc7 11 (6/3), ...e4 12 (rare) |
| L12, 16.c3 | ...Kh8 0 (2/6), ...Bh3 2 (8/1) | ...Rfd8 6 (27/46), ...h6 6 (15/28), ...Nde7 8 (7/6), ...f5 16 (13/3), ...b5 44 (8/1) |
| L12 practice, 3.d3 order, 6.O-O | ...Nf6 0 (21/50), ...d4 1 (9/6), ...dxe4 3 (26/24), ...Nh6 4 (rare), ...e6 5 (11/11) | ...e5 35 (8/5) |
| L13, 9.b4 | ...a6 0 (7/28), ...d5 3 (rare), ...f5 3 (6/4), ...h6 3 (4/27), ...Bg4 4 (6/2), ...b6 5 (51/23) | ...cxb4 6 (20/4), ...Be6 7 (3/2), ...b5 8 (1/5) |
| L13, 12.b5 | ...Nb8 0 (75/82), ...Na5 4 (16/8), ...c4 4 (1/4) | ...Bxb3 6 (7/6) |
| L13, 15.Nbd2 | ...f4 0 (46/75) | ...Qd7 11 (6/4), ...Rb8 12 (15/7), ...Kh7 13 (2/1), ...fxe4 20 (13/2), ...g5 20 (8/5) |

### 11.3 Where games between two players of 2000 really go (`ask human`)

- English, 5...Rb8 6.O-O: 6...a6 (half), 7.e3 b5 8.cxb5 axb5 9.d4 b4 10.Ne2 or Ne4 c4. After 6...Nh6: 7.d3 Nf5 8.e4 Nfd4, or 7.e3 Nf5 8.d4 cxd4 9.exd4.
  After the recommended 6...d6: 7.e3 (34%) or 7.d3 (28%); 7.d4 only 6%. With 7.e3 Nf6 8.d4 three in four take on d4, and castling is 5 better: don't trade while he still has to decide. ...Nh6-f5 is the other good answer to 7.e3.
- English 5...d6 6.O-O Bf5: 7.d3 Qd7 8.Re1 Bh3 9.Bh1 h5 10.Ng5 h4 11.Nxh3 (83%) is the likeliest game of all, so lesson 2 is really what happens. After 11...hxg3 White is expected to score 22%; he plays 12.Nf4 (35%), or 12.Bg2, fxg3 or hxg3 (16-18% each). 7.e3 (16%) and 7.e4 (14%, then ...Bg4) are the ways off.
- Botvinnik after 5...a6 6.Nge2: White castles, plays d3, **Be3, Qd2, Bh6**. The Bh6 question of the Closed Sicilian comes back here, with the same answer.
- Closed Sicilian with f4: 6...Rb8 7.Nf3 b5 8.O-O b4 9.Ne2 (three in four), then h3, Rb1 and g4.
- KIA after 5...e5: 6.c3 (40%) or 6.d3 (33%), then d3 and **Be3** far more often than a3 and b4; after 8...d6 mostly 9.Nbd2 h6 10.a4 Be6 11.Nc4 Qd7, where Black twice misses that ...f5 is due.
- 1.Nf3 with 5.d3 d5: 6.Nbd2 and now two in five play 6...e5 (5), when 7.e4 d4 gives a King's Indian with colours reversed.
- English 4.e3 line after 6...d5: 7.c5 and 7.cxd5 (23% each), 7.Be2 and 7.Bg5 (13% each).

### 11.4 Not checked

The endgames in section 7, the middlegames of most of the model games, and whether the ideas in section 4 hold square by square. Practice positions named inside the lessons of section 12 are all checked. The candidates listed after the lessons are legal but not checked for soundness.

---

## 12. Lesson outline

Twelve lessons and one spare, most useful first inside each group. Every start position is one the player reaches in their own repertoire. "Stop" = an ask step, main plan first. Later stops follow
a real game from that same position, or the likeliest line between two players of 2000, so each lesson runs into moves 10-25. All sequences have been checked as legal moves.

How to read the numbers (working notes, not for lesson text): (0) = what a move gives up, from 11.2. For mistakes the second part says how many play it at 1800 / 2500: "(12; 11/7)". A mistake that nobody plays makes a
dull question, so where every popular move is sound I say so: the question is then *which plan and what does it need*, and the mistakes come at the next stop.

### A. English and Reti

**1. `which-knight` (level 1). Where does the g8 knight go, and what was it guarding?**
- Start: 1.c4 c5 2.Nc3 g6 3.g3 Bg7 4.Bg2 Nc6 5.Nf3 (reach 1.23%, the most common spot in the chapter; the 1.Nf3 order adds 0.73%).
- Stop 1: White will castle and play d4. Which set-up do you want, and where does the g8 knight belong in it? Plans: ...d6 and the light bishop out before the e-pawn moves (0; lesson 2); ...e6 and ...Nge7 for ...d5 (0; lesson 3); ...Rb8, then ...a6 and
  ...b5 (0, repertoire; this lesson); ...e5 and ...Nge7, then ...d5 or ...b5, not ...f5 (1; lesson 5). Playable: ...Nf6 (2), the most common move at 1800. It's sound, but White gets d4 in first. Say in words why ...d5 at once drops a pawn (6.cxd5); nobody plays it.
- Stop 2: 5...Rb8 6.O-O (0.93%). White wants d4. Plans: ...d6 first, then ...Nh6-f5 (0); ...a6 and ...b5 (1, what half of all people play); ...Nh6 at once (4, repertoire): f5 is the right square, but you must know the next two stops. At 2000 one opponent in eight answers d4.
- Stop 3: 6...Nh6 7.d4 cxd4 8.Nxd4. If the knights come off on d4, what is left hanging? Plans: ...Ng4 (0), leaving h6 with gain of time; ...O-O (2), which guards h8 first. Mistake: ...Nxd4 (28; 82/89): 9.Bxh6 Bxh6 10.Qxd4 hits h8 and a7, and
  after ...O-O Qxa7 the rook on b8 is caught. (The clever try 9...Nxe2+ changes nothing: 10.Nxe2 Bxh6 11.Qd4, the same fork.) Also ...Nf5 (11; 2/1): 9.Nxf5 gxf5 and your kingside is broken.
- Stop 4: 8...Ng4 9.e3. The same question again: what did that quiet pawn move uncover? Plans: ...Nf6 (0), ready for ...O-O and ...d6; ...h5 (1; 14/37), so the knight stays; ...Nge5 (1; 27/29), looking at c4 and d3. Mistakes: ...O-O (35; 14/2): the pawn has left e2, so the queen takes on g4; ...d6 (18; 21/27): 10.Bxc6+ bxc6 11.Nxc6 forks queen and rook, because the b8 rook stands a knight's jump from c6. Also ...Nxd4
  (6; 9/2): 10.exd4 gives him the centre, and h3 soon sends your knight back to h6.
- Practice: Jirovsky - Navara after 16.Qb3 (6...d6 7.d3 a6 8.a4 Nh6 9.Bd2 Nf5 10.Rb1 O-O 11.Na2 b6 12.Bc3 Bb7 13.Bxg7 Kxg7 14.Nd2 a5 15.e3 e6 16.Qb3): White's pieces have walked to the queenside. ...h5 with ...Rh8 and ...h4 (0), or ...Nb4 and ...d5 with the
  rooks behind it (2); ...d5 at once drops a pawn (7; 8/2). Second practice: 6...d6 7.e3 Nf6 8.d4: castle first (0; 9/62). Four in five at 1800 take on d4 (5; 82/26), which hands him the centre (9.exd4) before you've castled. (7.d4 Nxd4 before taking with the
  pawn (34; 5/4) is the trap of stop 3 one move earlier: a sentence in the lesson, too close for a practice position.)
- Rule: before a routine trade, and after every quiet move of his, ask what each piece was guarding. And judge a knight by its next square, not by the one it's on.

**2. `front-door-bishop` (level 1). Go for the bishop that guards his king**
- Start: 1.c4 c5 2.Nc3 g6 3.g3 Bg7 4.Bg2 Nc6 5.Nf3 d6 6.O-O (the ...d6 road from lesson 1). After 6...Bf5 every move up to 11.Nxh3 is what two players of 2000 are likeliest to play, so this is the most realistic lesson of the chapter, and an attack besides.
- First step (read, or an easy stop): which White piece would you most like to be rid of, and how do you get at it? ...Bf5 with ...Qd7 and ...Bh3 (1), the best record in master play; ...Bd7 with ...Qc8 for the same trade (1), which does best in strong online games; ...Nh6-f5 (0) and ...Rb8 (1) are
  fine too. ...e5 (2) is popular with strong players and does worst in real games here. No mistake at this point.
- Stop 1: 6...Bf5 7.d3 Qd7 8.Re1 Bh3 9.Bh1. He has hidden the bishop in the corner instead of trading it. What does that cost him? Plans: ...h5-h4 at once, while your own king is still in the middle (1; what most people play and what works best for them); ...h6 first (0), which keeps a
  knight out of g5, then ...Nf6 and ...Ng4 with ...g5 or ...f5 (Hjartarson - Landa, Sriram - Salgado); ...Nf6 and castle (1). Mistake: ...O-O-O (17; 2/0): your king was the only guard of f7, so 10.Ng5 wins it with a fork of the rooks.
- Stop 2: 9...h5 10.Ng5. A knight attacks your bishop. Where should it go? Plan: nowhere, ...h4 (0; 43/73). Mistakes: ...Bg4 (9; 22/17) and ...Bf5 (9; 15/7): 11.h4, and the file stays shut for good; ...f6 (19; 9/1): 11.Nxh3 Qxh3 12.b4. One good answer and three natural bad ones.
- Stop 3: 10...h4 11.Nxh3 (four in five at 2000). Take the knight back now? Plans: ...hxg3 first (0; 25/59): the file opens and the knight is still hit, 12.hxg3 Rxh3; ...Qxh3 at once (4; 75/41) is playable, but 12.Bg2 chases the queen and the file is still shut. Between people of 2000 the first order scores
  78%, the second 64%: the biggest practical difference I found. (12.Nf4 is the likeliest reply, and it's bad: both pawn captures win, ...gxh2+ (0) and ...gxf2+ (9; the one most people choose); not ...e5 (32) or ...Rxh2 (30).)
- Stop 4: 11...hxg3 12.hxg3 Rxh3 13.Bg2. Your rook is attacked. Where does it go? Plans: ...Rh5 (2) or ...Rh7 (3; 33/33), then ...Nf6, ...O-O-O and the other rook to h8; ...Nf6 at once (0; 3/6), because 14.Bxh3 Qxh3 is a winning attack. Mistake: ...Rh8 (6; 48/44), what half of all people play: that square belongs to the
  other rook.
- Practice: Jones - Gunnarsson 2015 (2642 - 2443, 0-1), where White declined: 11.Nd5 hxg3 12.hxg3 Nf6 13.Nf4. Now two knights attack the bishop. Same answer as before? No: ...Bg4 (0; 43/79) or ...Bf5 (2; 24/11); ...e5 (37; 7/3) and ...Nd4 (37; 4/2) lose a rook for a knight, 14.Nfxh3 Rxh3 15.Nxh3.
  The same game after 13...Bg4 14.f3: ...Bh6 (0; 4/7) hits the g5 knight, and if he takes your bishop you take his piece, 15.fxg4 Bxg5; after 15.Nd5 Bxg5 16.Bxg5 Rxh1+ 17.Kxh1 Bxf3+ 18.exf3 Qh3+ his king is in the open. ...e5 (5; 12/41) was the game. ...Bf5 (7; 30/17), ...Be6 (17; 19/5) and ...Bh5 (19; 16/16) just run.
  Dzagnidze - Hou Yifan 2019 after 10.Rb1 h4 11.Nd5 hxg3 12.hxg3: what is his one good piece? ...Nf6 (0; 32/53) to trade it, then ...Ne5 and ...Rh7 with the queen's rook to follow (the game); ...e6 (1). If a knight comes to g5, ...Kf8 is enough. ...O-O-O (12; 6/3) walks into 13.b4.
- Rule: a fianchetto bishop is the king's front door. If he saves it by stepping into the corner, open the h-file next to it: pawn first, pieces second. And when your bishop is attacked, count before you move it.

**3. `d5-when-ready` (level 1). Six quiet moves and then ...d5**
- Start: 1.Nf3 c5 2.g3 g6 3.Bg2 Bg7 4.O-O Nc6 5.c4 e6 6.Nc3 Nge7 7.d3 O-O 8.Bd2 (6.Nc3: 0.61%).
- Stop 1: what were those moves for? Plans: ...d5 now (0); ...b6 and ...Bb7 or ...Ba6 first (0); ...Rb8 or ...a6 for ...b5 (1-2). No popular mistake; explain in words why ...e5 (6) would spoil ...e6 and leave d5 to White.
- Stop 2 (Petrosian - Fischer): 8...d5 9.a3 b6 10.Rb1 Bb7 11.b4. White has got his plan in and now threatens to break up your centre. Plans: ...cxb4, ...dxc4 and ...Rc8 against the c-pawn (0); ...d4 and ...e5 (1). Mistake: waiting with ...Qd7 (10; 2/0): 12.cxd5. This is a
  moment when holding the tension is wrong.
- Stop 3: 11...cxb4 12.axb4 dxc4 13.dxc4 Rc8 14.c5 bxc5 15.bxc5. The c-pawn is alone in front of your rook, but look at b7 first. Plans: ...Na5 (0; only one in twenty-five finds it: it guards b7 and uncovers the rook, which now hits c5); ...Ba8 (2, what most play). Mistakes:
  ...Qc7 (15; 10/1): 16.Nb5 and d6 is his; ...Ne5 (42; 2/0): 16.Rxb7.
- Rule: a break works when the pieces behind it already stand on the lines it opens.

**4. `hole-on-d4` (level 1). He can never guard d4 with a pawn again**
- Start: 1.c4 c5 2.Nc3 g6 3.g3 Bg7 4.Bg2 Nc6 5.e4 (0.41%, and 1.e4 c5 2.c4 or 3.c4 come here too).
- Stop 1: what has White gained, what has he given away? Plans: ...a6, ...Rb8, ...b5 (0, repertoire); ...e6, ...Nge7, ...Nd4 and ...f5 later (1); the knight trip ...Nf6, then e8-c7 or d7-f8, then e6 and d4 (0). No bad move here: the point is to name the square.
- Stop 2: 5...a6 6.Nge2. Plans: ...b5 at once (0): a pawn for the light squares if he takes twice (7.cxb5 axb5 8.Nxb5 Ba6); ...Rb8 first (3); ...e6 and ...Nge7 (3), what most 1800s play. Mistake: ...Nd4 (8; 2/0): 7.Rb1 and b4, and the knight has nobody behind it.
- Stop 3: 6...b5 7.d3 Rb8 8.O-O. The b-pawn has arrived. Before you plan anything: which of your pawns does Be3 hit? Plans: ...d6 (0), which guards c5 once and for all; ...b4 (0), shutting the queenside (Filguth - Mestel 1980). Mistakes: ...e6 (6; 16/17): 9.Be3 hits c5, and
  ...d6 comes a move late, because 10.d4 opens the middle before you're developed; ...bxc4 (6; 14/4): he takes back, plays Rb1 and b3, and your b-file ends there; ...Nd4 (14; 5/1): 9.Nxd4 cxd4 10.Nd5, the knight goes on to b4, he takes on b5 and plays a4, and your b-pawn is the one in trouble.
- Stop 4 (an online game, MattPiper - SP1200 2025, https://lichess.org/FZcPZwiK ): 8...d6 9.Rb1 Bd7 10.b3 Nf6 11.h3 O-O 12.Be3. Nothing is hanging. Which of your pieces has no future where it stands, and where is its best square? Plans: ...Ne8-c7-e6-d4 (0; 11/47), one knight behind the other, and the g7 bishop opens onto d4 on the way (the game); ...e5 (1; 5/13), which fixes d4 for good, with ...Nd4 to follow. Playable: ...b4 (4) and ...Qc8 against h3 (4), what most 1800s play. Say in words why ...Nd4 at once fails (17; nobody plays it): your own knight on f6 blocks the bishop, so after 13.Nxd4 cxd4 14.Bxd4 the pawn is gone. That is what the trip to e8 is for.
- Stop 5: 12...Ne8 13.Qd2 Nc7 14.f4 Ne6 15.f5 Ned4 16.g4. (Everybody finds 15...Ned4, so just tell that move.) Your knight has arrived, and now his pawns come at your king. What do you do about them? Plans: ...Qa5 (0; 9/16), which offers the queens: without them there is no attack, and your knight on d4 stays. People do far better with it than with anything else here (54% at 2000, the others 42-46%). ...b4 (0; 24/22) chases the c3 knight, but it lands on d5. Playable: ...Nxe2+ (4; 31/18), the most common move, which trades your best piece. Mistake: ...e6 (7; 8/23), played in the game: 17.Bg5 Bf6 18.Bxf6 Qxf6 19.e5 breaks through the middle. White missed it and Black won, so be honest about that.
- Practice: jumping in too soon, Filguth - Mestel 1980 after 13.Be3 (8...b4 9.Na4 d6 10.Rb1 Bd7 11.b3 e6 12.Bf4 e5 13.Be3): ...Nf6 or ...Nge7 first (0-1); ...Nd4 at once (8; 21/15): 14.Nxd4 cxd4 and your own pawn sits in the hole; ...f5 (12; 2/2). Mestel played ...Nd4 and won, so say honestly that it's a matter of timing. Dominguez - Wojtaszek after 14.f4 (...f5 or ...Rad8; not ...e5 (12; 5/1): 15.fxe5 dxe5 16.bxc5 bxc5 17.Nd5; nor ...d5 (6; 8/4)). And the plan 2000s really use, Be3, Qd2 and Bh6: is it a threat?
- Rule: a hole is worth what you put into it. Recapture on d4 with a pawn only when your next plan is on the kingside.

**5. `which-break` (level 1). Same pawns, different plan**
- Start: 1.c4 c5 2.Nc3 g6 3.g3 Bg7 4.Bg2 Nc6 5.e3 (0.61%).
- Stop 1: White will play Nge2, castle and d4. Dead level or alive? Plans: ...e6, ...Nge7, ...O-O and ...d5 (0, repertoire: after 8.d4 cxd4 9.exd4 d5 it's level); ...e5 (2): a grip on d4 for a hole on d5; ...Nf6 (2).
- Stop 2: 5...e5 6.Nge2 Nge7 7.O-O O-O 8.d3 d6 9.a3. Which pawn break is yours, and what must be ready first? Plans: ...Rb8, ...a6 and ...b5 (0); ...a5 against b4, then ...Be6, ...Qd7 and ...d5 (2); ...Be6 first (2). Playable but pointless: ...f5 (4; 14/6): there's no white pawn
  on e4 to hit, and after 10.b4 he's first on the queenside. Say in words why ...d5 at once loses a pawn (10.cxd5): count the guards.
- Stop 3 (an online game between two 2400-2600 players, lestri - Victor_Tyutyunnik 2025, https://lichess.org/Hz5YMclS ): 9...a5 10.Nb5 Rb8 11.Nec3 b6 12.b3 Be6 13.Bb2 Qd7 14.Qc2. Is ...d5 ready now? Plans: ...d5 (0): every piece already guards it and it's his c-pawn that gets hit, yet only one in ten at 1800-2000 plays it; ...h6 (3) or ...Rfd8 (4) first, but then 15.Nd5 sits on
  the square you wanted. Mistakes: ...f5 (6; 25/18), the King's Indian reflex: 15.Nd5, and there's nothing on e4 to hit; ...Bh3 (6; 24/9): 15.Bxh3 Qxh3 16.Nxd6, because the queen has left d6. This is the best stop in the chapter for the main rule.
- The quick version of the same idea, also from an online game (SQreen - Ditrealman 2025, https://lichess.org/J5bdYTnL ): 9.Rb1 Be6 10.a3 **d5** straight away (0; 7/29). With the bishop on e6 there are as many guards as attackers; one move earlier ...d5 just loses a pawn (29). Everything else costs 4-6: ...Rb8 (4), ...a5 (5; 30/56), ...Qd7 (6; 27/8), ...f5 (6; 7/1). The best practice position for this lesson: one clear answer, and few people find it.
- Practice: ...b5 *and* ...d5 in one game, AlekVS - miatzlmichl64 2025 (https://lichess.org/ZRWcLanZ ; 9.Rb1 a6 10.a3 Rb8 11.b4 cxb4 12.axb4 b5, later ...d5). The same black pawns against a White e4 (KIA): now ...f5-f4 and ...g5. And 5...e6 6.Nge2 Nge7 7.O-O O-O 8.d4: take first (0);
  ...b6 (9; 3/1) lets in 9.d5.
- Rule: break where his pawn stands. No pawn to hit, no break. Then count: at least as many guards as he has attackers.

**6. `before-d5-hits-you` (level 1). When the usual ...Nc6 is wrong**
- Start: 1.c4 c5 2.Nc3 g6 3.Nf3 Bg7 4.e3 (0.32%, the costliest position in the chapter).
- Stop 1: White will play d4 and take back with the pawn. Which knight first? Plans: ...Nf6 and ...d5 in one go (0); ...d6 (3), slower. ...Nc6 (4) is what a third of people play: the board forgives it, but after 5.d4 you're already defending. Mistake: ...e6 (6; 17/2):
  5.d4 Nf6 6.dxc5, and your queen has to fetch the pawn while he develops.
- Stop 2: 4...Nf6 5.d4 cxd4 6.exd4. Plans: ...d5 (0); ...O-O and let d5 come, then ...d6 and ...e6 against it (2; Niemann - Carlsen 2022). Mistake: ...Nc6 (11; 6/0): 7.d5 and the knight goes home to b8.
- Stop 3 (Bisguier - Karpov 1972; Bareev - Kasparov 1991 from the same position): 6...d5 7.Be2 O-O 8.O-O Nc6 9.h3. Two pairs of pawns face each other. Who should take, and when? Plans: ...dxc4 now (0; 19/39), because his bishop has already spent a move on e2: 10.Bxc4 and your knights and rooks go for the lone d4 pawn; ...Bf5 first, then take (2, Karpov and Kasparov); ...b6 and ...Bb7 (1). Playable: ...Be6 (3), leaning on c4. Mistake: ...Ne4 (14; 7/0): 10.Nxd5 and a pawn is gone. In the practice position the same jump is right, because there his pawn has gone to c5: a good pair.
- Stop 4: 9...Bf5 10.Be3 dxc4 11.Bxc4 Rc8 12.Be2 Be6 13.Qd2. Bh6 is coming, but look at d4. Plans: ...Nd5 (0), which blocks the pawn and is what two thirds of all people play; ...Qa5 with ...Rfd8-d6 and the other rook behind it, everything against d4 (0, Karpov; hardly anybody thinks of it); ...Re8 to keep the g7 bishop (2). No mistake here: the stop is about what each plan needs, and it shows how to besiege a lone pawn in three moves.
- Practice: 7.c5, what 2000s play most: 7...O-O 8.Be2 Nc6 9.O-O. Plans: ...Ne4 (0; 11/45), hitting c3 and opening the g7 bishop onto d4 (nine masters in ten play it, Black scores 65%); ...Bg4 and ...Bxf3 against the same pawn (1), what most people play; ...b6 to break up the chain (2). In words: ...e5 (12; 2/0) opens the middle too soon, 10.Nxe5 Nxe5 11.dxe5. Because three answers are good, accept all three, or make it a stop instead of a practice position.
- Note: 7.cxd5 Nxd5 (just as common) is exactly the position from 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 6.exd5 Nf6 7.Nc3 Nxd5, so it belongs to `alapin`: send the reader there in one sentence.
- Rule: before a routine developing move, look one pawn push ahead: can he hit that piece for free?

**7. `free-centre` (level 1). He has given you the middle**
- Start: 1.Nf3 c5 2.d4 cxd4 3.Nxd4 (0.37%).
- Stop 1: what is missing from an Open Sicilian here? Plans: ...d5 (0; one in ten finds it); ...Nf6 with ...d5 or ...e5 later (3); ...g6 (5), your own opening after 4.e4 or a Maroczy after 4.c4. ...Nc6 (5) is what most play: fine, but e4 then gives an Open Sicilian you don't play.
- Stop 2: 3...d5 4.g3 e5 5.Nb3. You have two centre pawns; his bishop on g2 will lean on them. Plans: ...Nc6 and ...Be6, holding them (0-1); ...Nf6 (0); ...a5-a4 against the b3 knight (0; Pantev - Petkov 2012). Mistake: ...d4 (9; 2/0): it opens the long diagonal for his bishop, lets
  go of c4 and e4, and e3 will hit the pawn before you're developed.
- Stop 3: 5...Nc6 6.Bg2 Be6 7.O-O. He'll hit your centre with c4, e4 or f4, or pin and take on f6. How do you develop so that it holds? Plans: ...h6, then ...Nf6 with no Bg5 (0); ...Be7 and ...Nf6 (1), the easiest; ...Qd7 (1) with ...Bh3 or ...O-O-O, which few people play and which does best for them. Playable: ...Nf6 at once (2), the most common move: 8.Bg5 and Bxf6 leaves you with doubled f-pawns, but you keep the centre and the two bishops. ...f5 (5; 9/3) looks strong, but the f-pawn can no longer guard e5, and 8.c4 hits the rest. No real mistake here: the stop asks which piece each plan needs.
- Stop 4 (Harika - A. Muzychuk 2012): 7...Be7 8.f4. He hits the pair from the side. Plans: ...Qb6+ first (0), so the queen is off the d-file with check before anything opens, or ...Nf6 (1) and let him take; ...exf4 (2) and use the open lines with an isolated but active d-pawn (the game: ...Nf6, ...Rc8, ...Ne4), what most strong players choose. Mistake: ...e4 (11; 58/19), the natural move to shut his bishop out: 9.f5 and the e6 bishop has to go home, 9...Bc8 10.Nc3, and both pawns need guarding. ...f6 (7; 10/5) runs into the same f5. A very good stop: more than half of all 1800s get it wrong, for a reason they can see once it's shown.
- Practice: 4.c4 instead of 4.g3 (a quarter of these games). ...e5 (0; 29/61) hits the knight, and ...d4 follows when it goes to f3 (Flak - Cyborowski 2021); ...dxc4 (1; 43/24) is as good on the board, but people do clearly better with ...e5, so accept both and
  recommend one. ...Nc6 (6; 7/2) lets him take twice, 5.Nxc6 bxc6 6.cxd5.
- Rule: a wing pawn for a centre pawn is only a good deal for White if he gets e4 in. If he doesn't, put a pawn on d5, and keep it there until pushing it wins something.

### B. Closed Sicilian

**8. `rook-b8-and-then` (level 1). ...Rb8, ...b5, ...b4, and then what?**
- Start: 1.e4 c5 2.Nc3 g6 3.g3 Bg7 4.Bg2 Nc6 5.d3 d6 6.Be3 (0.29%).
- Stop 1: what are Be3 and Qd2 for, and what is your own play? Plans: ...Rb8 and ...b5 (0); ...Nf6 and castle (0), what most people play; ...e5 and ...Nge7 (2). ...e6 (1) is the one that does badly in real games.
- Stop 2: 6...Rb8 7.Qd2 b5 8.Nge2. Plans: ...b4 (0, what nearly everybody plays); ...Nd4 (0, best results); ...h5 (0, the trainer's move). Is Bh6 a threat? (No: practice position from [S29-46568], where half of all people panic with ...a5 (8).)
- Stop 3 (Yudasin - Gelfand): 8...Nd4 9.O-O b4 10.Nd1 a5 11.c3 Nxe2+ 12.Qxe2 Ba6 13.Re1 Nf6 14.f4 O-O 15.Nf2 a4 16.c4 Nd7 17.Rab1. What stays closed, what opens? Plans: ...b3 (0); ...Bb7, ...e6 or ...Qc7 first (2). ...a3 (5) shuts your own side. Mistakes: ...e5 (14; 9/3):
  18.f5, and his pawns roll with g4 behind them; ...Nb6 (6; 9/2): 18.e5, and the centre opens while your knight stands aside.
- Stop 4: 17...b3 18.a3 Rc8 19.h4. Nothing is hanging. Which piece is worst and where is its best square? Plans: ...Nb8-c6-d4 (0); ...e6 first (3). Mistakes: ...Nf6 (9; 6/1): 20.e5 Nd7 21.e6; ...e5 (18; 3/0): 20.f5. "Doing something" before the pieces are there.
- Rule: a pawn storm has to hit something. After ...b4, name the next contact; if there isn't one, improve the worst piece.

**9. `race-against-f4` (level 1). His f5 against your b4**
- Start: ...5.d3 d6 6.f4 (0.17%, plus 0.11% after 7.Nf3).
- Stop 1: choose the brake or the race. Plans: ...Rb8 and ...b5 (0); ...e6 and ...Nge7 (0), then ...b6 or ...Rb8 before ...Nd4, and ...d5 later; ...Nf6 and ...O-O (2), what most people play. ...e5 (4) does badly in real games.
- Stop 2: 6...Rb8 7.Nf3 b5 8.O-O. Plans: ...b4 (0, what most people play); ...Nf6 (1, repertoire); ...e6 (4). Say in words what goes wrong with ...e5 (14): 9.fxe5 dxe5 10.Nd5, and f4 has opened his rook's file for him.
- Stop 3 (McShane - Volokitin): 8...Nf6 9.h3 O-O 10.a3 a5 11.Be3 b4 12.axb4 axb4 13.Ne2 Nd7 14.Qc1 Bb7 15.g4. His pawns are coming. Plans: ...Ra8-a2 (0); ...Qb6 with ...Ra8 (0); ...e6 and ...d5 (2). Mistake: ...e5 (8; 8/0), which gives f5 a target and shuts your bishop in.
- Practice: 10.g4 instead (...b4, ...a5 or ...Nd7; not ...h5 (10; 6/1) or ...Nd4 (6; 4/5)). McShane - Zhang after 14.f5: ...d5 answers the wing in the centre (0; almost nobody finds it), trading on e2 or f3 (10-11; 8/7) helps him. 6...e6 7.Nf3 Nge7 8.O-O O-O 9.Be3: why ...d5 is a move too early (13; 3/0).
  The repertoire's other road, 8...b4 9.Ne2 a5 10.h3: ...Nf6 (0), ...e6 (1) or ...Ba6 (1). ...a4 at once (5; 40/47) is what most people play: on the board a little early (11.a3), between people it does as well as anything, so don't call it wrong.
- Rule: count moves to first contact, not to mate. If you're a move behind, hit the centre.

**10. `take-his-squares` (level 2). ...e5 against the e2 knight**
- Start: ...4.Bg2 Nc6 5.Nge2 d6 6.d3 (0.25%).
- Stop 1: which squares does the e2 knight want? Plans: ...e5 (0); ...e6 with ...Nge7 and ...Nd4 (0); ...Rb8 (1). Playable: ...Nf6 (1), what most people play, but then f4-f5 comes.
- Stop 2 (Smyslov - Botvinnik): 6...e5 7.Nd5 Nge7 8.c3 Nxd5 9.exd5 Ne7 10.O-O O-O 11.f4. What happened to the hole on d5? Plans: ...Nf5 (0; almost nobody finds it); ...exf4 and ...h6, ...g5 (1); ...Bd7 and ...Qc7 (2, Botvinnik). Mistake: ...f5 (7; 34/18): it puts a pawn on the one square your
  knight wants. Also ...b5 (7; 3/12).
- Stop 3: 11...Bd7 12.h3 Qc7 13.Be3 Rae8 14.Qd2. Now only one plan is good: ...Nf5, hitting e3, with ...h5 to keep it there (0; ...h5 first costs 2). Mistakes: ...f5 (13; 11/7), ...exf4 (13; 7/5), ...b5 (12; 7/11).
- Rule: a hole only matters if his piece can stay in it. Trade the first one that lands there, make a pawn take back, and use the squares that pawn has left.

### C. King's Indian Attack and Reti with ...d5

**11. `take-e5-away` (level 1). The King's Indian Attack without its attack**
- Start: 1.e4 c5 2.Nf3 g6 3.g3 Bg7 4.Bg2 Nc6 5.O-O (0.36%, and 5.c3 or 5.d3 orders).
- Stop 1: what does White dream of here? Plans: ...e5 (0, repertoire); ...d6 and ...e5 next (0); ...Nf6 (1). ...e6 (4) looks solid and is the worst choice in real games: it gives him c3, d4 and e5 back.
- Stop 2: 5...e5 6.c3 (the most likely move). What is he threatening, and is ...d5 possible? Plan: ...Nge7 (0), which prepares both ...exd4 and ...d5; ...d6 (2). Mistake: ...Nf6 (6; 19/3): 7.d4 opens the middle while your king is still in it, and after the trades d6 is weak (10.Nb5). Say in words why ...d5 (32) fails: 7.exd5 Qxd5 8.Nxe5.
- Stop 3: 6...Nge7 7.d3 O-O 8.Be3. What does the bishop attack? Plans: ...d6 (0) or ...b6 (0). Mistake: ...d5 (15; 2/2): the move you want to play, but 9.Bxc5 is a pawn.
- Stop 4, the likeliest game at 2000: 8...d6 9.Nbd2 h6 10.a4 Be6 11.Nc4. You have developed everything. What are you waiting for? Plans: ...f5 now (0; one in six at 2000 plays it): it hits e4 just when his knight has left d2, and Black is clearly better, one of the best positions you get in this chapter; ...b6 first (4), which guards c5. Mistakes: ...Qd7 (9; 49/35), the set-up move that half of all 2000s play: 12.b4 cxb4 13.cxb4 Nxb4 14.Qd2 hits b4 and h6 together; ...Bxc4 (20; 6/0): 12.dxc4 mends his pawns and takes d5 for good. (10...Be6 before ...f5 already cost something, 7.) Together with stop 3 of lesson 5 this is the pair that teaches the break rule.
- Practice: 9.Na3 h6 10.Qd2 Kh7 11.d4: which pawn takes? ...exd4, then ...f5 or ...d5 (0; Beshukov - Filippov 1997); ...cxd4, then ...d5 or ...Bg4 (3; Danielian - Hou Yifan 2011); not ...Bg4 at once (15; 2/1): 12.dxc5 dxc5 13.Bxc5. Stefanova - Hou Yifan 2015 after 11.f4: ...exf4 and ...f5 (0); the quiet
  ...Qd7 (12; 10/13) and ...Kh7 (43; 8/1) miss f4-f5, which traps the e6 bishop. 6.Nc3 Nge7 7.d3 d6 8.Nd2 O-O 9.Nc4: ...Be6 (0), not ...h6 (7; 14/6): 10.Nb5, nor ...b5 (25; 6/0): 10.Nxb5.
- Practice from the Reti: 1.Nf3 c5 2.g3 g6 3.Bg2 Bg7 4.O-O Nc6 5.c3 (0.23%). What does c3 prepare, and which pawn stops it? ...e5 (0; 6/52), before d4 comes; ...Nf6 and ...d5 (2) let it in and give a symmetrical centre with White to move, ...d6 (4; 21/6) more so.
- Rule: find the one pawn move his whole system is built on, and make it impossible.

**12. `hold-the-tension` (level 2). Don't take on e4 yet**
- Start: 1.Nf3 c5 2.g3 g6 3.Bg2 Bg7 4.O-O Nc6 5.d3 d5 6.Nbd2 (5.d3: 0.42%; the same centre comes from 1.e4 c5 2.Nf3 g6 3.d3).
- Stop 1: you have the centre. Which piece or pawn next? Plans: ...Nf6 (0), a guard for d5 before anything else; ...e6 and ...Nge7 (2). Playable: ...e5 (5; 35/17), what two in five play at 2000: two pawns side by side with nothing behind them, and 7.c4 hits them at once (7...Nge7 8.cxd5 Nxd5 9.Qa4); ...Bg4 (5; 7/2). No real mistake here.
- Stop 2: 6...Nf6 7.e4. Take, push, or hold? Plans: ...O-O (0); ...e5 (1); ...dxe4 (2), what half of 1800s play, and what it gives away. Mistake: ...Bg4 (6; 3/1): 8.h3, and you either give him the two bishops or go home. ...d4 (4) and ...e6 (5) are playable and passive.
- Stop 3: 7...O-O 8.Re1 e5 9.exd5 Nxd5 10.Nc4. Your e5 pawn is hit three times. Plans: ...f6 (0); ...Re8 (3), what most people play. Mistake: ...Qc7 (11; 6/3): it guards e5 but the queen had a job on d8, guarding d5. 11.Ncxe5 Nxe5 12.Nxe5 Bxe5 13.Bxd5 and he's a pawn up with the two bishops.
- Stop 4 (Paravyan - Sethuraman): 10...f6 11.a4 Be6 12.Nfd2 Qd7 13.Ne4 b6 14.a5 Rab8 15.axb6 axb6 16.c3. Nothing is hanging, but what does his next pawn move do? Plans: ...Kh8 (0), out of the way before f4; ...Bh3 (2), trading the bishop that holds his king; ...Rfd8 (6) and ...h6 (6, the game) are what most people play, and both
  allow 17.f4. Mistakes: ...f5 at once (16; 13/3): 17.Ng5; ...b5 (44; 8/1): 17.Nxc5.
- Practice: the 3.d3 order, 4...d5 5.Bg2 Nc6 6.O-O: why ...e5 (35; 8/5) loses a pawn and ...Nf6 doesn't.
- Rule: the side that releases tension should be able to say what he got for it. And two pawns side by side in the centre need a knight behind them first.

### Spare, if there's time

**13. `three-answers-to-b4` (level 2). He wants b4**
- Start: ...5.O-O e5 6.c3 Nge7 7.d3 O-O 8.a3 d6 9.b4 (6.c3: 0.15%; the plan is known from books more than from games with 2000s, who prefer Be3). It's spare because it's rarer, not because it's weak: stop 3 is one of the best in the chapter.
- Stop 1: take it, stop it, or let it come? Plans: ...a6 (0), so that b5 can be taken and ...b5 is yours; ...h6 with ...Be6 and ...b6 (3); ...b6 and ...Na5 with the storm (3-5), what half of 1800s play. Mistakes: ...cxb4 (6; 20/4), which gives up the guard of d4 and opens a file for him; ...Be6
  (7; 3/2): 10.b5; ...b5 (8; 1/5): 10.a4.
- Stop 2: 9...h6 10.Nbd2 Be6 11.Nb3 b6 12.b5 (Amin - Vachier-Lagrave). Where does the c6 knight go? ...Nb8 and ...Nd7 (0); ...Na5 to trade (4). Mistake: ...Bxb3 (6; 7/6).
- Stop 3 (Kozul - Dominguez, a practice position): 9...b6 10.b5 Na5 11.c4 h6 12.a4 Be6 13.Bd2 f5 14.Bxa5 bxa5 15.Nbd2. The queenside is closed. ...f4 now (0), then ...g5-g4 and ...h5-h4. Everything else gives up 11 or more, because White takes on f5 and plays Nh4: ...Rb8 (12; 15/7), ...fxe4 (20; 13/2),
  ...g5 (20; 8/5), ...Qd7 (11; 6/4).
- Rule: when he closes his own wing, the game is on yours. First lock the centre, then push the pawns.

### Where a lesson would leave the trainer's move
For the rule in `DECISIONS.md` (teach the easier move when both are level, and tell the player):
- After 5.Nf3 Rb8 6.O-O: teach **...d6** or **...a6** (0-1), with ...Nh6 one move later. The trainer's 6...Nh6 gives up 4 and runs into the trap in lesson 1.
- Against 5.Nf3 itself: 5...Rb8 is fine (0), but **5...d6 with ...Bf5, ...Qd7 and ...Bh3** is just as good on the board, has the better record in master play and is a plan you can carry out by yourself. That's why it has a lesson of its own (2); ...Rb8 stays as the other road.
- Closed Sicilian with Be3, 8.Nge2: teach **...b4** and **...Nd4**; name the trainer's 8...h5 (all three 0).
- Closed Sicilian with f4, 8.O-O: teach **...b4** (0) next to the trainer's 8...Nf6 (1).
- Botvinnik, 6.Nge2: **...b5** at once (0) next to the trainer's 6...Rb8 (3).
- Closed Sicilian 5.Nge2 d6: against 6.d3 the trainer plays ...e5, against 6.O-O it switches to ...e6. **...e5** is just as good there (both 0), so teach one plan for both move orders and name ...e6.

### Games this chapter would like to keep
Dzagnidze - Hou Yifan 2019, Jones - Gunnarsson 2015, Hjartarson - Landa 2015, Jirovsky - Navara 2024, Petrosian - Fischer 1970, Filguth - Mestel 1980, Dominguez - Wojtaszek 2016, Bisguier - Karpov 1972, Niemann - Carlsen 2022, Harika - A. Muzychuk 2012, Pantev - Petkov 2012, Flak - Cyborowski 2021, Yudasin - Gelfand 1991, McShane - Volokitin 2006,
McShane - Zhang 2005, Smyslov - Botvinnik 1954 (game with ...Nxd5 and ...Nf5), Stefanova - Hou Yifan 2015, Danielian - Hou Yifan 2011, Beshukov - Filippov 1997, Paravyan - Sethuraman 2019, Amin - Vachier-Lagrave 2019, Kozul - Dominguez 2016. Hebden - Anand 2014 belongs to `alapin`; I don't need it.

### Practice candidates from real games and puzzles
Found with `ask positions` and `ask puzzles`; legality checked, soundness not yet (`ask pos`, `ask try`). Black to move in all of them.

- L2: `r3k1nr/pp1qppbp/2np2p1/2p5/2P5/2NP1NPb/PP1BPPBP/1R1Q1RK1 b kq - 4 9` 9...h5 10.a3 h4: ...h5 and ...h4 before he has done anything on the queenside. (Future_WCC_07 - Dr-CRO, online 2025, https://lichess.org/0xYBDcAW/black#17)
- L2: `r4rk1/pp2ppbp/2np1np1/2p2q2/2P1P3/PPNP1NP1/1BQ2PKP/R4R2 b - - 0 13` 13...Qxf3+ 14.Kxf3 Nd4+ 15.Kg2 Nxc2: what the trade on g2 leaves behind: only the king guards f3, and the d4 square is waiting. (puzzle, rated 1606, https://lichess.org/training/1omxy)
- L2 or L4: `N4rk1/1p2ppbp/p1np1np1/2p5/2P1P1q1/P2P1NPb/1PQ2PBP/R1B2RK1 b - - 0 13` 13...Bxg2 14.Kxg2 Qxf3+ 15.Kxf3 Nd4+ 16.Kg2 Nxc2: the same trick, with the trade on g2 as the first move. (puzzle, rated 2021, https://lichess.org/training/Zn1TG)
- L3: `r1bq1rk1/pp2npbp/2n1p1p1/2pp4/2P5/2NP1NP1/PP1BPPBP/1R1Q1RK1 b - - 1 9` 9...d4 10.Na4 b6: ...d4 instead of trading: gain space and leave the knight on a4. (teem1 - durian12345, online 2025, https://lichess.org/ozl7gP6A/black#17)
- L5: `r4rk1/pp3p1p/2np1qp1/2p1p3/2P3b1/P2PPNP1/1P3PBP/1R1Q1RK1 b - - 0 14` 14...e4 15.dxe4 Ne5: the third break in this structure: ...e4 hits d3, and the pinned knight on f3 falls. (puzzle, rated 1623, https://lichess.org/training/s2eh8)
- L5: `r4rk1/p2n1pb1/3p2pp/1Pp1p2q/P1P3n1/B1NPPQPb/3N1PBP/1R3RK1 b - - 0 17` 17...e4 18.Ncxe4 Nde5: ...e4 again, to open e5 for the knight. (puzzle, rated 2047, https://lichess.org/training/URcn8)
- L8: `1r1q1rk1/1b2pp1p/2np2pQ/2p1n3/1p2P3/3P2PP/1PP1NPBK/R2N1R2 b - - 0 17` 17...b3 18.f4 bxc2: the queen went to h6 and left c2: ...b3. (Dark_Cast1gator - Fiepsi, online 2025, https://lichess.org/Hy3VGyyv/black#33)
- L8: `1r1q1r2/1b1nppk1/3p2p1/2p4p/pp2PP2/3PN1PP/PPP1QRBK/5R2 b - - 2 19` 19...b3 20.axb3 axb3 21.c3 Ra8: ...b3 opens the a-file for the rook. (AfricanJo - Dr-CRO, online 2025, https://lichess.org/3WNJ6jOi/black#37)
- L8: `1rbq1rk1/4ppbp/p1np1np1/1pp5/P3PB2/2NP1NPP/1PP2PB1/R2QR1K1 b - - 5 11` 11...b4 12.Ne2 e5 13.Be3 b3: ...b4 with tempo, ...e5 with tempo, then ...b3. (RnV4ever - white-arkangel, online 2025, https://lichess.org/u5lBarab/black#21)
- L9: `r1bq1rk1/p3npbp/1pnpp1p1/2p5/4PP2/2NPBNP1/PPPQ2BP/R4RK1 b - - 1 10` 10...d5 11.exd5 exd5: in the ...e6, ...Nge7 set-up the break is ...d5, once c5 is guarded. (pmn4568 - SackOnTheKing930, online 2025, https://lichess.org/sMyYaQ1q/black#19)
- L9: `1rbq1rk1/p3npbp/1pnpp1p1/2p5/4PP1P/2NPBNP1/PPP3B1/1R1Q1RK1 b - - 0 11` 11...d5 12.Bf2: he pushes the h-pawn, you hit the centre. (PIV2022 - GutovAndrey, online 2025, https://lichess.org/ZbUYgW3k/black#21)
- L10: `r2q1rk1/p3npbp/1p1p2p1/2pPp3/P1Nn4/2PP2P1/1P3PBP/R1BQ1RK1 b - - 0 13` 13...Ndf5 14.f4 exf4: which square does the attacked knight want? (f5, not c-anything). (CHEHONTE - Ali_valizadeh, online 2025, https://lichess.org/rQH4Vh9u/black#25)
- L10: `r2qrbk1/pp3ppp/2np1n2/2pPp3/P7/2PP2P1/1P1NQPBP/R1B2RK1 b - - 0 13` 13...Ne7 14.c4 Nf5: ...Ne7-f5-d4 with a pawn fixed on d5. (Vnebo - KAPUTVSEMU, online 2025, https://lichess.org/vekuZL0u/black#25)
- L11: `r1bq1rk1/pp2npb1/2np2pp/2p1p3/P3P3/N1PP1NP1/1P2QPBP/R1B2RK1 b - - 1 10` 10...f5 11.Nc4 f4: ...f5 and ...f4 before the slow moves. (Christened - Midnight_Chess, online 2025, https://lichess.org/cNWPwTjW/black#19)
- L11: `r4rk1/pp1qnpb1/2npb1pp/P1p1p3/Q1N1P3/2PP1NP1/1P3PBP/R1B2RK1 b - - 2 12` 12...f5 13.Nh4 f4: his queen is on a4, so the kingside is yours. (coluichenontiaspetti - FeegLood, online 2025, https://lichess.org/dc6YTkIh/black#23)
- L11 or L13: `4rrk1/pp1qnpb1/2npb1pp/P1p1p3/4P3/2PPNNP1/1P2QPBP/R1B1R1K1 b - - 2 14` 14...f5 15.Nd2 f4 16.Nd5 g5: the whole storm: ...f5, ...f4, ...g5, ...Ng6, ...h5, ...g4. (Hripach007 - AngelitoRT, online 2025, https://lichess.org/Dh2OqBz4/black#27)
- L13: `r1bq1r2/1p2npbk/p1np2pp/2p1p3/P1B1P3/2PP1N1P/1PN2PP1/R1BQR1K1 b - - 3 12` 12...f5 13.Ne3 f4 14.Nd5 g5: the same storm with ...f3 at the end. (sapphire_phoenix - m72730315, online 2025, https://lichess.org/4NW5s6jr/black#23)

### Pattern names for chapter.json
"Break where his pawn stands", "The square he can't guard" (d4), "Trade the first knight on d5", "Take his key push away" (e5 against the KIA), "First contact" (counting a race), "Storm after he locks his own wing", "What was that piece guarding?" (the h6/a7/h8 trap), "Go for the front-door bishop"
(...Bf5, ...Qd7, ...Bh3, then the h-file).

### What goes to neighbours
Isolated d-pawn play after ...d5 (`read-the-structure`, `alapin`, `qgd`), general timing of breaks (`pawn-breaks`), the storm as an attack (`attack-the-king`), good knight
against bad bishop as a trade question (`trades`), Closed Sicilian with f4 before g3 (`anti-sicilians-attack`), 1.b3 and 1.f4 (`gambits-and-odd`), c4+e4+d4 (`maroczy`).

---

## Sources

- [S1] Exeter Chess Club, The Closed Sicilian: https://exeterchessclub.org.uk/content/closed-sicilian
- [S2] Exeter Chess Club, The Ideas behind the English Opening: https://exeterchessclub.org.uk/node/840
- [S3] Carsten Hansen, The Closed Sicilian: Move by Move (publisher's sample): https://www.newinchess.com/media/wysiwyg/product_pdf/7715.pdf
- [S4] Neil McDonald, The King's Indian Attack: Move by Move (publisher's sample): https://www.newinchess.com/media/wysiwyg/product_pdf/7277.pdf
- [S5] Williams and Palliser, The Iron English (publisher's sample): https://www.newinchess.com/media/wysiwyg/product_pdf/8371.pdf
- [S6] Silman, English Opening: Botvinnik System: https://www.chess.com/article/view/english-opening-botvinnik-system
- [S7] Bryan Smith, The "Wide Battle" in Attack and Defense: https://www.chess.com/article/view/the-ldquowide-battlerdquo-in-attack-and-defense
- [S8] Silman, Space, Negativity and Dreams: https://www.chess.com/article/view/space-negativity-and-dreams
- [S9] Gserper, The Deadly Chess Symmetry: https://www.chess.com/article/view/the-deadly-symmetry
- [S10] US Chess Sales, Take Up the Powerful Closed Sicilian: https://www.uscfsales.com/chess-blog/take-up-the-powerful-closed-sicilian/
- [S11] Vassily Smyslov and the Closed Sicilian: https://www.chess.com/article/view/vassily-smyslov-and-the-closed-sicilian
- [S12] The Closed Sicilian, past games and modern approach: https://www.chess.com/blog/thechesscorner64/the-closed-sicilian-past-games-and-modern-approach
- [S13] ChessBase, Spassky plays the Sicilian: https://en.chessbase.com/post/spassky-plays-the-sicilian
- [S14] Sicilian Phobia, part two (White's view): https://www.chess.com/article/view/sicilian-phobia-part-two---closed-sicilian
- [S15] Forum, What to do against Closed Sicilian: https://chess.com/forum/view/chess-openings/what-to-do-against-closed-sicilian
- [S16] Forum, King's Indian Attack vs 2...d6 Sicilian: https://www.chess.com/forum/view/chess-openings/kings-indian-attack-vs-2-d6-sicilian-defense
- [S17] How to beat the King's Indian Attack: https://chesslab.academy/openings/how-to-beat-the-kings-indian-attack/
- [S18] Forum, Help against Reti / King's Indian Attack: https://www.chess.com/forum/view/chess-openings/help-against-reti-kings-indian-attack
- [S19] Forum, Tips on the symmetrical defence: https://www.chess.com/forum/view/chess-openings/looking-for-tips-advice-on-the-symmetrical-defense-of-english-opening
- [S20] Forum, How to combat the copy cat: https://chess.com/forum/view/chess-openings/english-opening-how-to-combat-the-copy-cat
- [S21] Forum, Botvinnik system as Black, why is this not more popular: https://www.chess.com/forum/view/chess-openings/botvinnik-system-as-black-why-is-this-not-more-popular
- [S22] RedHotPawn, King's Indian Attack against the Sicilian: https://www.redhotpawn.com/forum/only-chess/kings-indian-attack-against-the-sicilian.74721
- [S23] RedHotPawn, Symmetrical English: https://www.redhotpawn.com/forum/only-chess/symmetrical-english.35653
- [S24] GameKnot annotated game, Battle on all fronts: https://gameknot.com/annotation.pl/battle-on-all-fronts?gm=12008
- [S25] GameKnot annotated game, Challenge from strayshift: https://gameknot.com/annotation.pl/challenge-from-strayshift?gm=31816
- [S26] GameKnot annotated game, King's Indian Attack: https://m.gameknot.com/annotation.pl/kings-indian-attack?gm=22626
- [S27] GameKnot annotated game, CCC 2 mini tournament: https://gameknot.com/annotation.pl/ccc-2-mini-tournament?gm=628
- [S28] Sveshnikov vs. the Anti-Sicilians (publisher's sample): https://www.newinchess.com/media/wysiwyg/product_pdf/9003.pdf
- [S29] Chess Stack Exchange, by question number, as https://chess.stackexchange.com/questions/NUMBER : 46568, 13046, 2558, 24755, 12330, 8877, 16912, 17296, 42707, 4694, 176, 9758, 28434, 34690, 14937, 17326, 9036, 37110
- [S30] Where do you attack in closed positions when pawn chains point both ways: https://www.chess.com/blog/mizant/where-do-you-attack-in-closed-positions-when-pawn-chains-point-both-ways
- [S31] ChessMood, how to play against 1.c4 (public contents page): https://chessmood.com/course/english-opening-1.c4-how-to-play-for-black
- [S32] RedHotPawn, Advice on closed Sicilian line (a learner's questions about ...Ne7, ...f5 and the h-pawn attack): https://www.redhotpawn.com/forum/only-chess/advice-on-closed-sicilian-line.87218
- [S33] How about a Closed Sicilian? (a club player looks at his own loss): https://www.chess.com/blog/ArminaBelzzz/how-about-a-closed-sicilian
- [S34] Meeting 1.c4: https://www.chess.com/article/view/meeting-1c4
- [S35] ChessBase report on Olympiad 2010 round 8, with short notes to Flores - Carlsen: https://en.chessbase.com/post/2010-chess-olympiad-ukraine-and-russia-1-draw-in-round-8
- [S36] Exeter Chess Club, The Fianchetto: a user's guide: https://exeterchessclub.org.uk/node/728
- [S37] Gserper, Typical Patterns Everyone Should Know: The Dangerous "h" File, part 2: https://www.chess.com/article/view/edit--deletetypical-patterns-everyone-should-know-the-dangerous-h-file-part-2
- Games: Lichess masters database, linked one by one above; online games marked "online" come from the strong-player database behind `ask model`, `ask positions` and `ask puzzles`.
