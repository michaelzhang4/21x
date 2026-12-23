# Research: london-and-catalan

<!--progress-->
**Progress (stage 2), 23 December: 11 lessons written; the chapter was capped there to save tokens. Full `ask check london-and-catalan`: no errors, no warnings.**
Done: 01 triangle, 02 queens face to face, 03 before you offer the bishop, 04 White has castled, 05 knight on f3, 06 Nbd2 and the bishop on h4, 07 quiet London, 08 when everything touches, 11 Colle, 15 pawn up on c4, 16 a4 against the b-pawn, and chapter.json. (05/06, 07/08 and 15/16 are pairs; keep them next to each other.)
Next lessons, most useful first, with the file numbers left free for them: 09 London with 4.Nc3, 10 knight on e5 (Karjakin-Adams), 12 Zukertort, 19 g3 without c4, 17 Catalan 7.e3, 18 Catalan 6.Qa4, 21 Jobava, 13 2.Bg5, 14 Torre, 20 Stonewall. Everything found out for them (values, lines, model games, practice positions, two patterns that were put aside) is in the last section of this file, "Data for the next lessons".
<!--/progress-->

Scope: 1.d4 d5 when White doesn't play an early Nc3 with c4. That is the London (Bf4), the Colle and
other e3 systems, the Jobava (Nc3 + Bf4), early Bg5, g3 without c4, and the Catalan the player really
gets: 3.Nf3 Nf6 4.g3 Nc6 5.Bg2 dxc4.

How to read this file: every idea is in my own words with its source linked in brackets. Ideas come from
people. The part called **Checked on the board** says which ones hold up; trust that part where they differ.
"Reach" is the share of the player's Black games that get there. "Cost" is how many points of winning
chances an 1800 loses at that moment on average. Both are from `coach/data/reach.json`.

Short of time: section 2 (the idea), 14 (what held up on the board) and 15 (the 13 lessons). Appendix A has the game scores, appendix B the
sources' concrete lines sorted by lesson.

---

## 1. What comes up, and where the points are lost

| Position (Black to move) | Reach | Repertoire | Cost at 1800 | What people do instead |
|---|---|---|---|---|
| 2.Bf4 | 3.97% | 2...c5 | 0.9 | Nf6, e6, Nc6, Bf5 |
| 2.Bf4 c5 3.e3 Nc6 4.c3 | 1.53% | Nf6 | 0.8 | Bf5, Qb6, cxd4 |
| ...4.c3 Nf6 5.Nd2 Bf5 6.Ngf3 | 0.38% | Qb6 | 1.7 | three in four play e6 |
| ...6.Ngf3 Qb6 7.Qb3 | 0.23% | c4 | 3.3 | e6, or trade on b3 |
| ...5.Nd2 Bf5 6.Qb3 | 0.22% | Qd7 | 4.8 | half play Qb6 |
| 2.Bf4 c5 3.e3 Nc6 4.Nc3 | 0.28% | a6 | **7.4** | a third play Nf6 |
| 2.Bf4 c5 3.c3 Qb6 4.Qb3 Nc6 5.e3 c4 6.Qc2 | 0.11% | e5 | see 3.3 | most play Bf5?, which a deep search refutes |
| 2.Nf3 Nf6 3.Bf4 c5 4.e3 Nc6 5.c3 | 1.51% | Nh5 | 1.8 | half play Qb6 |
| ...5...Nh5 6.Bg5 h6 7.Bh4 g5 8.Bg3 Nxg3 9.hxg3 | 0.20% | g4 | 5.5 | more than half play Bg7 |
| 2.Bf4 c5 3.e3 Nc6 4.Nf3 cxd4 5.exd4 Bg4 6.c3 e6 7.Nbd2 | 0.32% | Bd6 | 1.1 | a third play Nf6 |
| 2.Nf3 Nf6 3.e3 e6 4.Bd3 | 1.00% | b6 | 0.8 | c5, Bd6, Be7 (all fine) |
| ...4...b6 5.Nbd2 c5 6.c3 | 0.15% | Bb7 | 3.4 | half play c4 |
| 2.e3 Nf6 3.Bd3 c5 4.c3 Nc6 5.f4 | 0.26% | Bg4 | 2.6 | e6, cxd4, c4 |
| 2.e3 Nf6 3.f4 Bf5 4.Nf3 e6 5.Bd3 | 0.12% | c5 | 3.2 | Bxd3, Bg6, Ne4 |
| 2.Nc3 Nf6 3.Bf4 | 0.78% | a6 | 1.7 | e6, Bf5, Nc6 |
| ...3...a6 4.e3 e6 5.g4 | 0.13% | Bb4 | 2.5 | Bd6, h6, c5 |
| 2.Bg5 c5 3.dxc5 | 0.31% | h6 | 3.9 | Nc6, Qa5+ |
| 2.Nf3 Nf6 3.Bg5 Ne4 4.Bh4 | 0.23% | h5 | 5.5 | all sorts |
| 2.c4 e6 3.Nf3 Nf6 4.g3 Nc6 5.Bg2 dxc4 6.O-O | **1.12%** | Rb8 | **4.9** | Be7, Bd6, b5, Bd7 |
| ...6.O-O Rb8 7.a4 | 0.35% | b6 | 2.0 | a6 |
| ...5...dxc4 6.Qa4 Bb4+ 7.Bd2 | 0.22% | Nd5 | 3.4 | nearly nine in ten take on d2 |
| 2.Nf3 Nf6 3.g3 c5 4.Bg2 cxd4 5.Nxd4 | 0.33% | e5 | 4.5 | half play Nc6 |

Reading it: the London is the biggest block, but its early moves are cheap to get wrong. The expensive
moments are single decisions in the Catalan (6...Rb8), the g3 line (5...e5), early Bg5, and 4.Nc3 in the London.
So the chapter needs both kinds of lesson: "what's the plan when nothing is hanging" for the London and Colle,
and "one move that decides who has the game" for the rest.

## 2. One idea for the whole chapter

White plays a system: roughly the same set-up against anything. These openings are sound, and authors on both
sides say so ([Kotronias and Ivanov][LondonFiles], [Lakdawala][LakLondon]). What Black can do is ask what the
set-up **leaves behind**:

- **Bf4** leaves b2 and d4 without their bishop, and once e3 is played the bishop can't go home.
- **e3 with the bishop still on c1** needs e3-e4 one day, or that bishop never plays.
- **f4 as well** gives up e4 for good, and all the light squares with it.
- **Nc3 in front of the c-pawn** means no pawn can help d4 when ...c5 comes.
- **g3 and c4** gives you a pawn; the bishop on g2 wants it back through b7 and c6.
- **g3 without c4** never hits d5, so you may take the whole centre.

---

## 3. London

### 3.1 What White wants
- Control of e5, then a knight there, Bd3, Qf3-h3 or Qh5, sometimes g4 or the h-pawn. White can wait with
  castling for a long time ([Schmücker][Schm], [Romero and De Prado][Agile], [Moskalenko][Mosk]).
- The middlegame is a fight for **e4 and e5**. If Black gets ...e5 in safely, White's opening has nothing left:
  even a London author treats ...e5 as the move White must stop, and calls slow castling "lame" because it
  allows ...Bxg3 and ...e5 ([Lakdawala][LakLondon], [De Prado][Prado]).
- White is happy to keep the f4-bishop and to have you trade on g3: the h-file opens towards your king
  ([De Prado][Prado], [Schmücker][Schm]).

### 3.2 What the bishop left behind: ...c5 and ...Qb6
- The Black repertoire book on the London builds everything on ...c5 with ...Qb6: White went to the kingside, so
  put the queenside under pressure ([Kotronias and Ivanov][LondonFiles]). A titled player on the forum gives
  the same advice: strike with ...c5 early, keep the c-pawn free, then look at b2 ([forum][F-counter1]).
- After **Qb3 c4!** White's queen has no good square. If the queens come off with Qxb6 axb6, Black has doubled
  b-pawns but also the a-file and a lever: ...b5 and ...b4 ([Illingworth][Ill]).
- The same thing works in reverse. If **you** take on b3, White gets the a-file and the useful spare b-pawn, which
  can go to b4 ([Schmücker][Schm]). So the rule is about who captures, not about doubled pawns being bad.
- If his queen comes to b3 before yours is on b6, guard b7 with ...Qc8 and push ...c4 next. A course by Pelletier uses the same
  answer ([publisher's page][Pel]).
- If White plays Nf3 before e3, ...cxd4 Nxd4 and the calm ...Nd7 (with ...e5 to come) may already be better for Black, according to the
  authors [Wikipedia][W-London] quotes. The knight's step back to d7 works in the classical set-up too: from there it backs up ...e5
  ([Chess Teacher][ChessTeacher]).
- An amateur who took on b3 reached a drawn-looking game but noted that White's doubled pawns were hard to attack
  and the a-file was real ([game 188][PM188]).

### 3.3 The ...Bf5 trick against a queen on c2: three positions that look alike
The trick: ...Bf5 hits the queen on c2, and if it takes, ...Qxb2 collects the rook in the corner
([Illingworth][Ill], [Wikipedia, Georgiev's line][W-London]). Whether it works depends on two pawns, d5 and c5.
- **Knights out and ...c4 played** (5.c3 Qb6 6.Qb3 c4 7.Qc2): **7...Bf5!** works. The f6-knight guards d5, so after Qxf5
  Qxb2 the white queen has nothing to grab.
- **Knights still at home, ...c4 played** (3.c3 Qb6 4.Qb3 Nc6 5.e3 c4 6.Qc2): 6...Bf5? fails to 7.Qxf5! Qxb2 **8.Qxd5!** Qxa1
  9.Qb5, and b7 and c4 fall as well. The right move is **6...e5!** first. It closes the fifth rank, so Qxd5 is off the menu
  when the queen takes on f5 later ([Grigoriants][Grig]). More than half of the players at 1800 and 2000 play 6...Bf5 here.
- **Knights out but no ...c4** (5.c3 Qb6 6.Qc2): 6...Bf5 allows **7.dxc5!**, which hits the b6-queen while the bishop hangs. Two
  writers call it a mistake ([Illingworth][Ill], [forum][F-equal]). On the board Black survives: 7...Bxc2 8.cxb6 axb6
  9.Na3 Ba4! 10.Nb5 Kd7. But the king is in the middle and White has all the fun, so ...g6 first is the easier road.

### 3.4 Hunting the bishop: ...Nh5
- Works best right after White plays c3 with the knight still on b1: Be5, Bg5 and Bg3 are all fine for Black. The
  test is 6.dxc5 Nxf4 7.exf4, when White has a pawn and a broken centre ([Kuzmin][Kuz]).
- With Nbd2 already in, 6.dxc5 is more dangerous, though the best players have gone there: 7...Qa5 and 7...g6 were
  both played in 2020 ([Kuzmin][Kuz], [Illingworth][Ill]).
- After Bg5 h6 Bh4 g5 Bg3 Nxg3 hxg3, the trade is good for Black only if he uses the time. The follow-up
  is not "tidy up with ...Bg7" but ...g4, hitting the knight that holds d4 and e5 (from `reach.json`; I found nobody
  who explains it).
- An amateur game shows the simple version of the idea: the bishop is traded, the dark squares are left behind, and
  Black's own bishop goes to the long diagonal ([Hegel][Hegel]).

### 3.5 The quiet middlegame: c3 and d4 against e6 and d5
After ...cxd4 exd4 the structure is the Exchange Queen's Gambit with colours reversed, or the Exchange Caro-Kann
with the same colours. That's useful: a century of advice exists for both.

Black's plans:
- **Minority attack** ...Rb8, ...b5, ...b4 to leave White with a weak pawn on c3 or d4. It belongs to the middlegame;
  in a pure endgame White's extra queenside pawn can become the asset ([statistics blog][Stat], [Vogel][Vogel]).
- **...f6 and ...e5** when e5 can be fought for; the trade of White's e5-knight for a bishop can also bring dxe5 and
  change everything ([Vogel][Vogel]).
- **A knight to c4** by ...Na5 or ...Nd6, or a knight on d6 that watches b5, c4 and e4 at once ([Vogel][Vogel]).
- **The c-file first.** An amateur lost this structure by sending his knight on a tour and playing ...f5, while White
  took the open file with both rooks. His own verdict: a rook to c8 at move 16 and the game is normal
  ([game 251][PM251]).

White's plans, which tell you what not to allow:
- A knight on e5 with the light bishop aiming at h7, then f4 and a kingside attack ([Fischer-Petrosian][Fischer]).
- **a4-a5.** It fixes b7 and takes the sting out of ...b5. In Ding-Nepomniachtchi, game 6, Black played ...h6 and
  ...a6, let a5 in, and never got a queenside game. The annotator wanted ...Qb6 while it still worked
  ([Yu][YuG6], [chess.com report][CC-G6]).
- Nb3-c5, sitting on b7 ([Yu][YuG6]).

Two piece rules:
- Get the c8-bishop to f5 or g4 **before** ...e6. After ...e6 it is a pawn, and White's dream is a knight on e5
  against that bishop ([Lee][LeeG12], [forum][F-equal]).
- Trade dark-squared bishops with ...Bd6. If White takes on d6 he has given you e5 to fight for; that's why most
  Londoners go Bg3 instead ([De Prado][Prado]). Don't rush ...Bxg3 if you've castled short.

### 3.6 When White attacks: Ne5, f4, Qf3-h3
- **Don't trade on e5 by reflex.** ...Nxe5 fxe5 or dxe5 drives your f6-knight away and wakes the d3-bishop. Two authors
  who play White say they want you to do it ([Palliser on the Colle][Killer], [Lakdawala][LakLondon]). In general the
  games don't show that trade costing much, so it isn't a law. But with your bishop on d6, your knight on f6 and his pawn on f4 it loses
  a piece: fxe5 forks both.
- The defence that works is a **knight on f5** (...Ne7-f5) and a **knight on e4**. Both stand on the b1-h7 diagonal.
  Adams-style: ...Ne7-f5, bishop back to e7, ...Nd6, ...Nfe4, and only then ...c4, ...b5, ...b4
  ([Karjakin-Adams][KarAd]).
- Other real defenders: ...Re8 with ...Nf8 to hold h7, and later ...Ng6 ([Agile London][Agile]).
- **The f6-knight is the guard.** With Bd3, Ne5 and Qh5 in the air, moving it at the wrong moment allows Bxh7+ with
  f7 falling next ([Lakdawala][LakLondon]).
- The queen on c7 opposite a bishop on g3 costs a pawn: ...Bd6, Bg3, ...Qc7 and dxc5!. The bishop on d6 stands between the
  g3-bishop and your queen, so it can't take back ([Lakdawala][LakLondon]). Black gets some play for it (section 14).

---

## 4. Colle, Zukertort and Stonewall

### 4.1 Which one is it?
- **c3** is the Colle: White wants dxc5 and e4, or e4 at once. **b3** is the Zukertort: White wants Bb2, Ne5, f4 and an
  attack ([Pavlovic][Pav], [Lakdawala][LakColle]). **f4 and c3** is the Stonewall.
- The Colle is a Semi-Slav with an extra move, so it's better than its name ([Lakdawala][LakColle]).

### 4.2 Colle: don't let go of d4
- White's whole game is e3-e4. While the pawn on c5 presses d4, e4 leaves White with an isolated pawn. The moment you play
  ...c4 that pressure is gone: Bc2 and e4 come for free ([Exeter][Exeter803]). (True as a description. But it's a trade-off, not a
  blunder; see **Checked on the board**.)
- After e4 the clean answer is ...cxd4 cxd4 dxe4 Nxe4 Nxe4 Bxe4 and play against d4. It's at its best while White's rook is still on f1.
  With the rook on e1 he takes back with the rook and swings it to h4 ([Exeter][Exeter803]).
- A bishop on d6 can be forked by e4-e5. If e4 is coming, ...Be7 is a real move, not a retreat ([De Prado][Prado]).
- Natural captures run into the Greek gift: Colle-O'Hanlon 1930 is the standard warning, with a bishop on d6, a rook on e8 and
  nobody guarding the kingside ([Exeter][Exeter803], [Wikipedia][W-Colle]).
- The Queen's Indian way: hold everything back, let e4 happen, then hit it. Capablanca did it to Colle in 1929
  ([Wikipedia][W-Colle]). An Exeter coach found that ...b6 set-ups scored well against the Colle in the games he looked at
  ([Exeter][Exeter816]).

### 4.3 Zukertort: Ne5 and f4
- Best defence: **...Ne4**. It blocks the b1-h7 diagonal, and ...f6 then chases the e5-knight. Several authors agree
  ([Palliser][Killer], [Sadler, parts 1-7][Sadler]). But not while your own knight stands on c6: it cuts the b7-bishop off from e4,
  and Nxe4 dxe4 Bxe4 wins the pawn. That's why ...Ne7 (or ...Nb4) comes first.
- **...Ne7!** is the move people miss. It opens the b7-bishop and the c-file, heads for f5, and backs up ...Ne4
  ([Sadler][Sadler]).
- ...Ba3 or ...Ba6 to trade a bishop is a full plan by itself: without the b2- or d3-bishop there's no attack
  ([Palliser][Killer], [Sadler][Sadler]).
- Slow queenside moves lose. ...b5 can even drop a pawn to Nxd7 and dxc5 ([Palliser][Killer]). In a club game Black
  played ...Ne4 correctly, then ...h5, ...g6 and ...c4, and White had both the f-file and a locked queenside to play with
  ([game 378][PM378]).

### 4.4 Stonewall: the light squares
- It's rare among strong players because Black can see it coming. The recommended set-up is ...Nc6, ...Bg4 before ...e6, then
  ...e6, ...Bd6, ...Bh5, ...cxd4 and ...Rc8 ([Exeter, from Fine][Exeter821]).
- ...e6 first shuts in the bishop and gives White the attack he dreams of ([Exeter][Exeter821], [annotated
  Horowitz game][GK-Stone]).
- After f4 nobody can ever chase a knight from e4 with a pawn, except by f3 which isn't possible any more
  ([Horowitz game][GK-Stone], [Wikipedia][W-Stone]).
- If White recaptures with a pawn on d3 the e4 hole is covered. A Stonewall coach tells his readers to do exactly that,
  so trade when he must take with the queen ([Stonewall blog][StoneBlog]).

---

## 5. Jobava (Nc3 and Bf4)

- One threat: **Nb5**. It usually costs Black ...Na6, and a knight on a6 takes several moves to come back
  ([Xirinac][Xir], [Williams][Will]).
- ...Bf5 looks natural and gives White f3, g4, h4 with tempo ([Williams][Will]).
- **...a6** is the calm answer: Nb5 is gone, ...c5 or ...b5 comes next, and White can't easily castle long into that
  ([Williams][Will], [Linearcat][Lin], [forum][F-Job]).
- Black lives off **...c5**. Nc3 stands in front of the c-pawn, so d4 has no pawn to help it ([Williams][Will],
  [Chess Corner][Corner]).
- White's best practical try in the quiet line is e3-e4 after dxc5 Bxc5. The choice is between trading (safe, a little
  dull) and ...d4, which needs exact answers ([Chess Corner][Corner]).
- A different set-up: ...c6, ...b5, ...Nb6-c4 ([Watson's review][Watson]).

## 6. Early Bg5

- After 2.Nf3 Nf6 3.Bg5, a book on this opening for White tells its readers **not** to play it once ...d5 is in, because
  of 3...Ne4! ([Palliser][Torre]).
- Why it's a problem, in my own reading of the repertoire lines: the knight hits the bishop, so White spends a move on
  it, and with the bishop gone from the queenside ...c5 and ...Qb6 arrive with a threat to b2 (4.Bf4 c5 5.e3 Qb6).
- Against 2.Bg5 there is also a slower way to use the same weakness: ...h6, ...c6 and ...Qb6 against b2 ([Wikipedia][W-Hodgson]).
- The Veresov (2.Nc3 Nf6 3.Bg5): ...Nbd7 keeps f6 covered by a knight, so Bxf6 gains nothing ([Wikibooks][WB-Ver]).
- I found almost no explanation of 2.Bg5 c5 3.dxc5 h6 or of 4.Bh4 h5, so these come from the board. After 3...h6 4.Bh4 g5 5.Bg3 Bg7 your
  bishop looks at b2 and White's own bishop is on the wrong side to help. 4.Bh4 h5 prepares ...f6 and ...g5,
  when the bishop on h4 runs out of squares, so White has to spend a move on it. (...g5 at once is wrong: 6.Nxg5! uncovers the queen
  against h5.)

---

## 7. Catalan: 4.g3 Nc6 5.Bg2 dxc4

### 7.1 What each side wants
- White's bishop on g2 presses c6 and b7 until the endgame. A Catalan author says the edge is tiny but lasts, and that
  opponents lose after a series of natural moves ([McDonald][McD]). ChessPub posters describe the same thing from the
  other side: slow pressure, nothing concrete ([ChessPub][Pub]).
- **...Nc6** stands in the way of that bishop, discourages Ne5, and can go to a5 ([Schandorff][Schan]).
- **...Rb8** steps off the diagonal, and that is what makes ...b5 possible. ...b5 at once runs into Ne5
  ([Schandorff][Schan], [Wikipedia][W-Cat]).
- White's levers against the chain: Ne5, a4, b3, and Qa4 ([Wikipedia][W-Cat]).

### 7.2 Hold it or give it back?
- Learners' usual question ([forum][F-Cat]). The useful answer isn't "never" or "always": the pawn on c4 is time. White
  spends moves getting it back, and you use them to get ...b5, ...Bb7 and ...c5, or ...e5, in.
- Give it back for something: a freed bishop on b7, an open c-file, a knight on d5 ([Schandorff][Schan],
  [World Chess][WC-Cat]).
- Black's set-ups here are sound, but it's harder for him to find an active plan than for White, and that's how games are lost. Doknjas
  shows Wang Hao pushing ...c5 too soon against Giri to be done with it, and getting squeezed ([Doknjas][Dok]).
- Don't open the position when you're behind in development. McDonald asks the right question about any freeing break: does it
  remove White's centre, or does it open lines for the side with more pieces out? ([McDonald][McD]).
- Carlsen-Rapport, 2022, with this exact ...Nc6 and ...Rb8: Black returned the pawn, was fine, then gave up the good
  bishop for a knight. With opposite-coloured bishops and a passed a-pawn White was suddenly winning
  ([chess.com][CC-Rapp], [ChessBase][CB-Rapp]).

### 7.3 6.Qa4 Bb4+ 7.Bd2 Nd5
- The knight steps to d5 instead of trading on d2. Strong players have gone there for decades: Korchnoi, Adams,
  Kramnik, Van Wely, Abdusattorov ([list of games][Ollo-Qa4]).
- The tactical point behind it: after 8.Bxb4 Nxb4 9.a3 **b5!** the queen is overloaded ([list of games][Ollo-Qa4]). If it takes,
  10...Nc2+ forks king and rook. White must answer 11.Kd2! (11.Kd1? loses), when 11...Bd7 12.Kxc2 Nxd4+ wins the queen back and
  the game is level.
- The other good move is the plain one: 7...Bxd2+ 8.Nbxd2 O-O 9.Qxc4 Qd6, giving the pawn back and playing for ...e5. It is
  what almost everyone below 2200 does, and the board has nothing against it.

### 7.4 3.g3 dxc4 4.Bg2 c5
- Same questions with ...c5 instead of ...Nc6-b8. White always keeps something on b7, so get the pieces off the
  long diagonal first ([McDonald][McD]).

## 8. g3 without c4: take the centre

- With no pawn on c4 there's nothing hitting d5. After ...cxd4 Nxd4 **...e5** you gain time on the knight and own the
  middle. A strong ChessPub poster likes even the version with c4 in for Black ([ChessPub][Pub]).
- White's play is then the Grünfeld with colours reversed: let Black have the centre and attack it with c4 or f4. The
  English with ...d5 and ...e5 has the same shape, and an Exeter coach notes that club players like it but don't
  know what to do next ([Exeter][Exeter840]).

## 9. e3 and Bg5 in Queen's Gambit clothes

- 3.Nf3 Nf6 4.e3 Be7: castle first, then choose ...c5 or ...b6. If Bd3 comes early, ...dxc4 gives you a Queen's Gambit
  Accepted with an extra move ([Swiercz][Swi]).
- 4.Bg5 dxc4 5.e3 b5: White has to spend time to win the pawn back; Swiercz gets to the same idea by ...Bb4+ first
  ([Swiercz][Swi]).

---

## 10. Trades and endgames

Thin in the sources; these are the points I could back up.

- **Dark-squared bishops (London).** ...Bd6 offers the trade that takes the guard off e5. White usually declines with Bg3
  ([De Prado][Prado]).
- **Your light bishop for his e5-knight or f3-knight.** Fine when it breaks his grip on e5, bad when it is the only piece that
  guards your light squares. In Carlsen-Rapport this one trade turned a healthy position into a lost one
  ([ChessBase][CB-Rapp]).
- **Queens off by ...c4 and Qxb6 axb6.** A middlegame without queens in which you have the a-file and ...b5-b4
  ([Illingworth][Ill]). The first job is to get ...b5 in before White plays a3 and b3.
- **Queens off by ...Qxb3 axb3.** The same thing for White ([Schmücker][Schm], [game 188][PM188]).
- **The minority attack is a middlegame plan.** It needs pieces behind it and it gets worse as pieces go: with everything
  traded, three pawns against two favours the side with three ([statistics blog][Stat]).
- **What White does against ...b5-b4** (the Queen's Gambit advice with colours reversed, from [ChessBase's training
  column][Minority]): a knight to d3, where it watches b4 and c5; b2-b4 himself, to plant a knight on c5; meeting ...b4 with c4;
  or taking on b4 and making a passed a-pawn. A weak pawn on c3 alone seldom loses, least of all when the knights are gone.
- **Opposite-coloured bishops with an outside passed pawn** favour the side with the pawn while the rooks are on
  ([ChessBase][CB-Rapp]).
- **After e4 in the Colle** the ending to aim for is the one against the isolated d-pawn ([Exeter][Exeter803]).

## 11. Where the sources disagree

1. **Taking on b2.** De Prado (White) says it usually ends badly for Black. ChessBase shows a line where it's fully playable
   if you know it. A trainer on the forum advises against it ([De Prado][Prado], [ChessBase][QSortie], [forum][F-equal]).
2. **...c4.** A mistake in the Colle, a strong move in the London, and in the classical London the plan one author meets most at
   club level and is glad to see, because his attack is faster ([Exeter][Exeter803], [Illingworth][Ill], [Lakdawala][LakLondon]).
   They're all right: it depends on what it gains (time on a queen on b3) and what it gives up (pressure on d4, so e4).
   Adams made it work because his knight already stood on e4 and White had castled into it.
3. **...cxd4.** Two authors who play White are happy to see it, because it opens the e-file for their rooks and firms up e5
   ([Lakdawala][LakLondon], [Palliser][Killer]). Sadler had the same worry, but his engine study came to like it: it stops dxc5 from
   opening the b2-bishop's diagonal, and it gives Black the c-file ([Sadler][Sadler]).
4. **...Bxg3 hxg3.** Usually called a favour to White ([De Prado][Prado], [forum][F-count]), yet the repertoire allows it in
   the reversed Carlsbad, where Black hasn't castled.
5. **The Catalan for Black: unpleasant or harmless?** ChessPub has both camps ([ChessPub][Pub]).
6. **...Bf5 or ...e5** when White's queen goes to c2 (section 3.3). Grigoriants wants ...e5 first when the knights are still at
   home, and a deep search agrees with him. The stored evaluation in `reach.json` for that position says the opposite; it was
   too shallow, so don't use it (nor the "cost" that comes from it).

## 12. Confusions worth clearing up

- When does ...Bf5 against Qc2 win and when does it lose?
- Are doubled b-pawns weak? (Who took, and who has the open file?)
- "The knight on e5 is strong, so I should take it." Why that helps White.
- Nothing has been traded, nothing is attacked: what now? The reversed Carlsbad ([forum: can Black do more than
  equalise?][F-combat]).
- When is the minority attack good and when ...e5? A learner asked this directly and got no real answer
  ([forum][F-CK]).
- Why the c8-bishop has to go out before ...e6.
- Is the extra Catalan pawn something to keep?
- Why the f6-knight must not move when the bishop is on d3.
- Remembering moves without the reason: a player who had watched a video on ...c5 and ...Qb6 won the fight for b2 and
  still wrote that he didn't know when to defend and when to push ([NDpatzer][NDp]).

## 13. Model games

Games marked with a star have a full score that I replayed for legality. For the others I only have the result and the
description, so get the moves from `ask games` or `ask model` before using them. Scores are in appendix A, except those of the club
games, which are at their links.

| Game | Why | Link |
|---|---|---|
| Karjakin-Adams, Wijk aan Zee 2016, 0-1 * | The whole defence against Ne5, f4, Qf3: ...Nf5, ...Nd6, ...Ne4, then ...c4, ...b5-b4 | [ChessBase][KarAd] |
| Ding-Nepomniachtchi, Astana 2023 (6), 1-0 * | Reversed Carlsbad gone wrong for Black: a5 and Nc5 | [Yu, PDF][YuG6] |
| Ding-Nepomniachtchi, Astana 2023 (12), 1-0 * | ...Bg4 before ...e6; both sides miss chances | [Lee, PDF][LeeG12] |
| Fischer-Petrosian, Belgrade 1970, 1-0 * | White's dream in the same structure: Ne5, a4, f4-f5 | [FIDE][Fischer] |
| Kamsky-Shankland 2014, 1-0 * | Natural moves, then Bxh7+; know the pattern | [Wikipedia][W-London] |
| Carlsen-Tomashevsky, Wijk aan Zee 2016, 1-0 * | Slow ...Ne7-g6 punished by Bxg6 and the h-file | [Wikipedia][W-London] |
| Colle-Capablanca 1929, 0-1 * | How to treat the Colle: let e4 come, then hit it | [Wikipedia][W-Colle] |
| Colle-O'Hanlon 1930, 1-0 * | The Greek gift against a sleepy set-up | [Exeter][Exeter803] |
| Kramnik-Giri, Stavanger 2017, 1-0 * | ...c4 and ...b5 taken too far | [Pavlovic, PDF][Pav] |
| Conquest-Royal, British Ch 2025, 1-0 * | Zukertort: right idea (...Ne7, ...Ne4), one missed ...f6 | [Sadler][Sadler] |
| Serrano Batova-Solodovnichenko 2023, 0-1 * (opening only) | Zukertort: ...cxd4, ...Nf5, ...Ne4 and the c-file | [Sadler][Sadler] |
| Carlsen-Rapport, Wijk aan Zee 2022, 1-0 | Our Catalan with ...Rb8; how the good position was lost | [chess.com][CC-Rapp] |
| Karpov-Van Wely, Dubai 2002, 0-1; Aronian-Kramnik, Shanghai 2010, 0-1 | 6.Qa4 Bb4+ 7.Bd2 Nd5 | [list][Ollo-Qa4] |
| Knaak-Taimanov, Bucharest 1973, 0-1; D. Gurevich-Adams, Biel 1993, 0-1 | Our 6.O-O Rb8, with 7.Nc3 and 7.Bg5 | [list][Ollo-OO] |
| Nesterov-Praggnanandhaa, Song-Santos Latasa, Rogule-Potkin, Erigaisi-Adhiban, all 0-1 | 7.e3 with ...a6 and ...Rb8: what Black does once the pawn is held (...h5, ...Bb7, ...Nb4) | [Schandorff][Schan] |
| Botvinnik-Goldberg 1945, 0-1 * | g3 with an early c4: Black takes the centre and keeps it (...Nb6, ...Be6, ...f6) | [Exeter][Exeter840] |
| Anisimov-Mamatov 2018, 1-0 * (to move 24) | London with the e5-knight and the kingside attack | [Lakdawala, PDF][LakLondon] |
| Nagy-Regis 2011, draw * | Jobava between club players, with honest notes | [Exeter][NagyRegis] |
| Club games 251 *, 173 *, 188 *, 378, 333 | The same structures with club players' mistakes | [251][PM251], [173][PM173], [188][PM188], [378][PM378], [333][PM333] |

### Games from the workshop's database (`ask model --band masters`), all won by Black

Full scores come back with `ask model "<position>" --band masters --full`. These are the best finds of the whole search: strong players in
the player's own lines. I'd like to reserve the ones in bold for this chapter. The "Why" column is my own reading of the moves; apart from the
openings, only parts of Almiron-Fier were checked with the engine, so check the rest before teaching from it.

| Game | Position | Why |
|---|---|---|
| **[Almiron-Fier, 2021](https://lichess.org/broadcast/fide-american-world-cup-qualification/round-3/1a9qBIxa/ZMl1djuY)** | 3.c3 Qb6 4.Qb3 Nc6 5.e3 c4 6.Qc2 | The repertoire move 6...e5!, then ...Bf5, ...g5, ...h5-h4, ...g4 |
| **[Visakh-Ganguly, 2021](https://lichess.org/broadcast/indian-qualifiers/round-of-16/YVvP1WGB/xsTOLoqB)** | 5.c3 Qb6 6.Qb3 c4 7.Qc2 | 7...Bf5! 8.Qc1 e6, White castles, and ...g5-g4 and the h-pawn roll while the black king sits safely in the middle |
| [Bellon Lopez-Vocaturo, 2020](https://lichess.org/broadcast/2020-gibraltar-masters-round-1/-/x7oi6EAF/tpCZBgrF) | ...7.Qxb6 axb6 | The a-file and ...c4 against White's queenside; White gives a piece for the c4-pawn and it isn't enough |
| **[Shimanov-Jumabayev, 2020](https://lichess.org/broadcast/aeroflot-open-2020-round-9/-/GGKKeYhj/dp38TOMP)** | 5.Nd2 Bf5 6.Ngf3 e6 7.Qb3 Qb6 8.Qxb6 axb6 | A whole queenless game with the doubled b-pawns: ...c4, ...b5, king in the centre, active rooks |
| [Giri-Van Foreest, 2021](https://lichess.org/broadcast/tata-steel-masters-2021-round-13/-/xxXcvwgx/qdQzy0lI) | London, ...h6, ...Be7, ...Qb6 | b7 under pressure for twenty moves, then a tactic with ...Ne4 |
| **[Tari-Firouzja, 2020](https://lichess.org/broadcast/norway-chess-round-6/-/lTWRncbl/CP0sdlQO)** | Exchange Caro-Kann, same structure | ...Nh5, ...f6, ...g5, ...Rg8 and only then ...e5: the break as the last piece of an attack |
| [Bulmaga-Gunina, 2021](https://lichess.org/broadcast/fide-womens-gp-gibraltar/round-8/r3KzXOyL/sTgRQhnV) | the same | ...Ne4; White hits it with c4 and ...Na5! wins the pawn |
| [Almeida Quintana-Mareco, 2021](https://lichess.org/broadcast/fide-american-world-cup-qualification/round-8/2fMCwpYv/ckwMrF2N), [Galinsky-Agdestein, 2020](https://lichess.org/broadcast/fagernes-chess-international-2020-round-7-gm-group/-/DSTZ3adL/MRpzukUK) | London with ...Bd6 | Trade the dark bishops, then ...e5 |
| [Zhalmakhanov-Aitbayev, 2020](https://lichess.org/broadcast/kazakhstan-cup-round-7/-/qoqoD7xE/j3jupxjL) | 2.Bf4 c5 3.e3 Nc6 4.Nc3 | The repertoire's 4...a6, then 5.dxc5 e5 and Black owns the centre |
| **[Goganov-Dubov, 2020](https://lichess.org/broadcast/the-russian-championship-super-final-round-8/-/U7buZgco/751rLmaX)** | Catalan, ...Nc6, 7.Bg5 | Black gives the pawn back for ...e5, then his queenside majority runs |
| [Lalith-Adams, 2020](https://lichess.org/broadcast/2020-gibraltar-masters-round-6/-/vbOXEulS/6N2kGswD) | the same | ...e5 again, and a long queen ending with an extra pawn |
| [Erigaisi-Adhiban, 2020](https://lichess.org/broadcast/aeroflot-open-2020-round-7/-/zuvZujcG/pnGtYT3Y) | 7.e3 with ...Rb8 and ...b5 | Holding the pawn: ...Bb7, ...Nb4, ...Bxg2, then ...f6 and ...e5 |
| **[Grischuk-Le Quang Liem, 2020](https://lichess.org/broadcast/fide-online-steinitz-memorial-day-2/-/WVMDAjPp/bPp3DEQb)**, [Yuffa-Savchenko, 2021](https://lichess.org/broadcast/28th-russian-team-championship-premiere-league/round-9/6tvPLhKl/Hjm0j2ee) | 6.Qa4 Bb4+ 7.Bd2 Nd5 | The same first seventeen moves in both (two of them in the other order): ...b6, ...Ba6, ...Qe8, ...Nd5. The pawn goes back, every piece works, and Black wins the ending |

---

## 14. Checked on the board

Done with `ask pos`, `ask try`, `ask line` and `ask human` on 22 December, and `--deep` where two sources disagreed. "Gives up N" means
points of winning chances. The game counts behind the database remarks are small in places, so I only repeat what was clear.

**Confirmed**
- *Catalan:* 6...Rb8 is the best answer to 6.O-O, 6...a6 the next. 6...b5? loses the exchange. After 7.a4 the move is ...b6; after 7.Nc3 or
  7.e3 it's ...b5. In real games too, those who played ...b5 a move early lost.
- *London, queens facing each other:* 7...c4! is clearly best; 7...Qxb3 is a real mistake (gives up 12).
- *...Nh5 line:* 9...g4! is best, because White threatens both dxc5 and Nxg5. 9...Bg7, the usual move, meets only the second:
  10.dxc5 wins a pawn. 9...Qb6 is nearly as good as 9...g4.
- *5.Nbd2 e6 6.c3 Nh5 7.Bg5 f6 8.Bh4:* 8...g5? loses a pawn to 9.Nxg5, uncovering the queen on h5. 8...g6 and 8...cxd4 are both fine.
- *Stonewall:* 5...Bg4! is clearly best.
- *4.Nc3 in the London:* 4...Nf6? is a real mistake because of 5.Nb5. 4...a6 and 4...cxd4 are equally good.
- *g3 without c4:* 5...e5! is best and 5...Nc6 is the typical slip.
- *2.Bg5 c5 3.dxc5:* 3...h6! is best. 3...Qa5+ is the favourite and does badly, on the board and in the games: 4.Nc3 develops and hits d5.

**Corrected**
- *6.Qc2 in the 3.c3 move order:* 6...Bf5? is bad (7.Qxf5! Qxb2 8.Qxd5!), and the repertoire's 6...e5! is right. The numbers stored in
  `reach.json` for this one position are wrong; its "best move" and its "loss" shouldn't be used.
- *5.c3 Qb6 6.Qc2 Bf5* is called a mistake by two sources. It's playable (gives up 3 or less) if you know 9...Ba4!. It does get harder to
  play the stronger the opponent is.
- *...c4 in the Colle* costs little here (gives up about 3), and the games don't show it hurting. The real slips are 6...Bd6 and above all
  6...Ba6??, which loses a piece to 7.Bxa6 Nxa6 8.Qa4+.
- *The classical London after 8.Bd3* (1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 O-O): 8...b6, 8...Qe7, 8...c4 and 8...cxd4 are
  all level, so the two moves the London authors enjoy seeing aren't mistakes by themselves. 8...b6 needs 9.e4 Be7!, out of the fork.
  8...Re8 gives up 3 (after 9.Ne5 the rook belongs back on f8, guarding f7). 8...Qc7 loses a pawn but gives up only 4.
- *7...Bxd2+ against 6.Qa4* isn't a mistake. It's the simple way: give the pawn back and play.
- *4.Bh4 against 3...Ne4:* 4...c5 is as good as the repertoire's 4...h5, and most other moves lose very little, so this is a
  "which plan do you like" question, not an only-move one.
- *6.Qb3 against 5...Bf5:* 6...Qc8 and the repertoire's 6...Qd7 are equal; people score better with 6...Qc8.
- *The Zukertort after 10.f4.* The textbook 10...Ne4 is a mistake there (11.Nxe4 dxe4 12.Bxe4), because the c6-knight blocks the
  b7-bishop, and 10...Nxe5 loses a piece to the fork 11.fxe5. 10...Nb4 is best; 10...cxd4, ...Rc8 and ...Ne7 are fine. In other positions with
  this structure the trade on e5 shows no clear cost in the games.

**The reversed Carlsbad, plan by plan** (from the games with the same pawns and both sides castled short)
- Carrying out ...e5 went with clearly better results than not doing so. ...b5-b4 pointed the same way but not beyond chance. A knight to
  c4 or e4, or ...Bxf3, made no visible difference. Remember that a plan which got carried out was often possible only because things
  were already going well.
- On the board, once White has a rook on e1 both breaks fail until your own rook stands behind them. Before that, ...e5 works at once
  (the two positions of lesson 5). That is the thing to teach.

**Not checked**
- Everything past about move 15 in the outline, apart from the lines quoted above. The Colle, the Zukertort, the Stonewall and the g3 line
  have no over-the-board wins for Black in the database yet (more master games are coming), so ask again before writing those lessons.

---

## 15. Outline: 13 lessons

The spread follows how often each family comes up and how much it costs. Points lost = reach times the average loss at 1800, added up over
the positions in `reach.json`, per 100 Black games.

| Family | Share of Black games | Points lost | Lessons |
|---|---|---|---|
| London (Bf4) | 5.7% | 32 | 1-5 |
| Catalan (g3 with c4) | 2.1% | 13 | 11, 12 |
| Nc3 without c4 (Jobava, Veresov, 4.Nc3 in the London) | about 1.5% | 11 | 10 |
| e3 systems (Colle, Zukertort, Stonewall) | about 2.3% | 11 | 7-9 |
| Early Bg5 | 1.4% | 10 | 6 |
| g3 without c4 | 0.9% | 6 | 13 |
| c4 with e3 or Bg5, no Nc3 | 1.6% | 3 | none: rarely goes wrong (section 9 has the ideas) |

Starting positions are given from move 1. "Gives up N" is what `ask try` says a move costs in winning chances (in points); it's for the
author, not for the lesson text.

### 1. London: which piece first?
- **Start:** 1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Nf6 5.Nd2 (0.71%).
- **Question:** White has built his triangle and nothing is attacked. Which piece goes out first, and where do the others go?
- **Plans:**
  1. *Bishop out, then the wall.* ...Bf5, then ...e6, ...Bd6 or ...Be7, ...O-O, ...Rc8.
  2. *Look at b2.* ...Qb6 at once, because the bishop that guarded b2 stands on f4.
  3. *Fix the centre.* ...cxd4 exd4 ...Bf5: the c-file is yours, the e-file is his. This leads to lesson 5.
  4. *The classical set-up.* ...e6, ...Bd6, ...O-O and later ...e5. Good, but the c8-bishop pays for it.
- **Second question:** 5...Bf5 6.Qb3 hits b7 and d5. Plans: 6...Qc8 or 6...Qd7, both guarding b7 and preparing ...c4 to kick the
  queen (7.Ngf3 c4 8.Qd1 b5). ...Qc8 does better in practice.
- **Tempting mistake:** 6...Qb6, the move about half of all players choose. It's White's turn, so 7.dxc5! Qxb3 8.axb3 gives him an
  open a-file for nothing, and you spend the next moves winning c5 back. (Gives up 6. The careless 6...e6? just drops b7.)
- **Rule:** his dark bishop left the queenside, so look at b2 and d4; and get your own light bishop out before ...e6.

### 2. London: the queens stare at each other
- **Start:** ...5.Nd2 Bf5 6.Ngf3 Qb6 7.Qb3 (0.23%).
- **Question:** take, wait or push?
- **Plans:**
  1. *Push past:* 7...c4! His queen must take or retreat. After 8.Qxb6 axb6 you own the a-file and the lever ...b5-b4.
  2. *Hold everything:* 7...e6. Playable, but 8.dxc5 Bxc5 9.Nd4 lets him use the tension first. (Gives up 6.)
- **Second question** (9.a3 or 9.Be2): what do you do with doubled b-pawns? Plans: ...b5 with ...b4 to come; ...h6 first, so
  the f5-bishop has a hole on h7 when Nh4 comes; then ...e6, ...Be7, ...O-O and a rook on the a-file.
- **Tempting mistake:** 7...Qxb3? 8.axb3. Now White has the a-file, c5 is hanging and b3-b4 is useful to him. (Gives up 12.)
- **Know this too:** White's best is a move people rarely find, 7.dxc5! instead of 7.Qb3, when 7...Qxb2 8.Nd4 is a real fight. One
  short step on it, so it isn't a shock.
- **Model for the a-file:** a strong online game went 9.a3 b5 10.Rc1 h6 11.Be2 e6 12.Bd1 Be7 13.Bc2 Bxc2 14.Rxc2 b4! 15.cxb4 Nxb4! 16.axb4 Ra1+
  and ...Rxh1 ([game](https://lichess.org/M0WyEjQJ)). Masters: Bellon Lopez-Vocaturo, Shimanov-Jumabayev.
- **Rule:** when queens face each other on the b-file, let him take; whoever recaptures gets the open rook's file.
- **Link to lesson 1:** the same face-off a move earlier went wrong because it was White's turn. With queens facing each other,
  the side to move hits the centre: dxc5 for him, ...c4 for you.

### 3. London: the ...Bf5 trick, three positions that look alike
- **Start:** 1.d4 d5 2.Bf4 c5 3.c3 Qb6 4.Qb3 Nc6 5.e3 c4 6.Qc2 (0.11%, and half the players get it wrong).
- **Question:** ...Bf5 attacks the queen and "wins" b2. Do you play it?
- **Plans:**
  1. *Close the rank first:* 6...e5! 7.dxe5 Bf5, or 7.Bxe5 Bf5 8.Qc1 Nxe5 9.dxe5 f6. Now the queen can't take on d5.
  2. *Quiet:* 6...g6 or 6...Nf6, giving White e4. (Give up 3.)
- **Tempting mistake:** 6...Bf5? 7.Qxf5! Qxb2 8.Qxd5! Qxa1 9.Qb5 and White collects b7 and c4 while your queen sits in the corner.
- **Second position:** 1.d4 d5 2.Nf3 Nf6 3.Bf4 c5 4.e3 Nc6 5.c3 Qb6 6.Qb3 c4 7.Qc2: now 7...Bf5! is right, because the f6-knight
  guards d5. White answers 8.Qc1 and you go on with ...Nh5.
- **Third position:** the same with 6.Qc2 at once. There's no ...c4, so 6...Bf5 meets 7.dxc5!. You live after 7...Bxc2 8.cxb6 axb6 9.Na3
  Ba4!, but 6...g6 or 6...Nh5 keeps the good parts without the adventure.
- **Rule:** before you offer the bishop, look where his queen goes next: is d5 guarded, and can c5 be taken with tempo?
- **Model games:** Almiron-Fier is the repertoire line itself (6...e5! 7.dxe5 Bf5 8.Qc1 g5 9.Bg3 h5 10.h3 Bg7 11.Nf3 Nh6 12.Nbd2 h4 13.Bh2 g4). A fine
  attack, but not flawless: after 14.hxg4 Nxg4 15.Bxc4? the move was 15...h3!, not Fier's 15...Bh6. Visakh-Ganguly is the ...Bf5! version, with
  ...g5-g4 against the castled king.

### 4. London: hunt the bishop
- **Start:** 1.d4 d5 2.Nf3 Nf6 3.Bf4 c5 4.e3 Nc6 5.c3 (1.51%).
- **Question:** the f4-bishop holds White's position together. How do you ask it a question?
- **Plans:** 5...Nh5 (win the bishop for a knight, or make it run); 5...Qb6 (lesson 3's positions); 5...e6 first, ...Nh5 later.
- **Second question:** 6.Bg5 h6 7.Bh4 g5 8.Bg3 Nxg3 9.hxg3. White threatens two things: dxc5, and Nxg5 (your h-pawn can't take back,
  the rook on h8 is behind it). Plans: 9...g4! answers both by hitting the knight first (10.Ng1, then ...h5, ...Bf5, ...e5);
  9...Qb6 guards c5 and looks at b2, with ...g4 next; 9...e6 is the quiet way.
- **Third question:** 5.Nbd2 e6 6.c3 Nh5 7.Bg5 f6 8.Bh4. Plans: 8...g6 (guard the knight, then ...Be7, ...e5) or 8...cxd4 9.cxd4 Be7.
- **Tempting mistakes:** 9...Bg7, the move most people play: it only sees one of the two threats, and 10.dxc5 wins a pawn. In the third
  position 8...g5? 9.Nxg5!, when the f3-knight steps away and the queen hits h5 (gives up 16; four in five 1800s play it).
- **Rule:** a knight on h5 has nobody behind it: before you push a pawn, ask what happens when the f3-knight moves. And
  once the bishop is gone, keep gaining time, or the trade was for nothing.

### 5. London: nothing is hanging (the reversed Carlsbad)
- **Start:** 1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.Nf3 cxd4 5.exd4 Bg4 6.c3 e6 7.Nbd2 Bd6 8.Bxd6 Qxd6 9.Bd3 Nf6 10.O-O O-O 11.Re1 (the middlegame
  that the 0.32% opening position leads to; the Exchange Caro-Kann gives the same one).
- **Question:** everyone is developed, nobody attacks anything. What are the next ten moves about?
- **Plans** (all sound; the point is that each one starts with a different quiet move):
  1. *The minority attack:* ...Rab8, ...b5, ...b4, to leave him a weak pawn on c3 or d4 and give your rooks the c-file.
  2. *The break:* ...Rfe8 and ...e5. In the games this is the plan that did best once it was carried out.
  3. *Trade the attacker:* ...Bh5-g6, or ...Bf5 at once, so nothing looks at h7 any more; then a knight to e4 or c4.
- **Tempting mistakes:** playing the break before the rook. 11...e5? 12.dxe5 Nxe5 13.Rxe5! Qxe5 14.Nxe5 Bxd1 15.Rxd1 loses two pieces for a
  rook. 11...b5? 12.Bxb5 is just a pawn. And 11...Nd7? takes the guard off h7: 12.Bxh7+! Kxh7 13.Ng5+ and 14.Qxg4.
- **Second position:** 8.Bg3 Nf6 9.Bd3 O-O 10.O-O. Nearly every move is playable: ...Bxg3, ...Rc8, ...Rb8, ...Re8. With no white rook on e1 yet,
  10...e5 works at once. Same break, different answer: that's the comparison to teach.
- **What White does meanwhile:** Ne5; a4-a5 against ...b5; Nf1-e3; Qb3. After a4-a5, switch wings (...e5) rather than insist.
- **Rule:** first put the rook behind the pawn you mean to push. Which rook you move is your plan.
- **Model games:** Tari-Firouzja (...f6, ...g5 and ...e5), Bulmaga-Gunina (a knight to e4 and c4), Ding-Nepomniachtchi 6 (what happens if
  a5 comes and you do nothing).

### 6. A bishop on g5 before you've even moved a knight
- **Start:** 1.d4 d5 2.Bg5 c5 3.dxc5 (0.31%).
- **Question:** White took a pawn. Win it back now, or ask the bishop a question first?
- **Plans:**
  1. *Push the bishop first:* 3...h6! 4.Bh4 g5 5.Bg3 Bg7 puts a bishop on the long diagonal against b2, where White's own bishop
     is missing. After 4.Bf4 e6 the c5-pawn comes back by itself.
  2. *Develop:* 3...Nf6, ready to recapture on f6 with the e-pawn and take on c5 with the bishop. (Gives up 4.)
- **Tempting mistake:** 3...Qa5+. It wins the pawn back at once, but 4.Nc3 develops and hits d5, and after ...Qxc5 the queen is chased
  again by Nf3-d4-b3. (Gives up about 12, and it's the favourite from 2000 to 2500.)
- **Next step:** after 4.Bh4 g5 5.Bg3 Bg7 6.c3, don't hurry to take on c5. 6...Nf6 and ...O-O, or the repertoire's 6...Na6, and the pawn
  comes back later while b2 and c3 stay under fire.
- **Second position:** 1.d4 d5 2.Nf3 Nf6 3.Bg5 Ne4 (0.58%). After 4.Bh4: 4...c5, 4...h5 (with ...f6 and
  ...g5 to come, when the bishop has no squares) or 4...h6 and ...g5, all good. After 4.Bf4 c5 5.e3 Qb6 it's lesson 1's idea with an extra knight on e4.
- **Rule:** a bishop that comes out alone on g5 is a target. Hit it while each hit also does something useful for you.

### 7. Colle: White has one idea, and it's e4
- **Start:** 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 b6 5.Nbd2 c5 6.c3 (0.15%, and the same set-up comes from many move orders).
- **Question:** White's pieces all point at e4. How do you set yours up so that e4 helps you?
- **Plans:**
  1. *Bishop to b7, knight to d7*, then ...Ne4 yourself: 6...Bb7 (or 6...Nbd7) 7.Qe2 Nbd7 8.O-O Ne4.
  2. *Let him do it:* 6...Be7, ...O-O, ...Bb7 and meet e4 with ...dxe4 and ...cxd4, playing against the d4-pawn.
  3. *Knight to c6* with ...Be7 and ...a5, for more pressure on d4.
- **Tempting mistakes:** 6...Bd6 looks natural and walks into 7.e4!, with e4-e5 forking bishop and knight, so the bishop goes to e7 a move
  late. 6...Ba6?? loses a piece to 7.Bxa6 Nxa6 8.Qa4+. The much-criticised 6...c4 is a trade-off, not a blunder: it wins space, takes the pressure off d4, and lets e4 in.
- **Rule:** keep the pawn on c5 looking at d4. As long as it does, e4 costs White something.

### 8. Zukertort: Ne5, f4 and the b1-h7 diagonal
- **Start:** 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 b6 5.O-O Bb7 6.b3 Bd6 7.Bb2 O-O 8.Ne5 c5 9.Nd2 Nc6 10.f4.
- **Question:** White has the knight on e5 and all his pieces look at h7. What do you do before Rf3-h3 and Qh5?
- **Plans:**
  1. *Ask the attacking bishop:* 10...Nb4. If it steps back to e2, the pressure on h7 is gone and the knight can return. The best move
     on the board and in practice.
  2. *Knight to f5, by way of e7:* 10...Ne7 opens the b7-bishop and the c-file, and only now is ...Ne4 a threat.
  3. *The c-file:* 10...cxd4 or 10...Rc8, letting him take on c6.
- **Tempting mistakes:** three natural moves that lose something at once.
  - 10...Ne4?, the textbook answer one move too early. Your knight on c6 stands in front of the b7-bishop, so 11.Nxe4 dxe4 12.Bxe4 wins a pawn.
  - 10...Nxe5?? 11.fxe5 forks d6 and f6.
  - 10...Qc7 11.dxc5! Bxe5 12.fxe5 Nd7 13.Qh5, and the queen arrives with a gain of time.
- **Second position:** his rook is on h3 and his queen on f3 (Karjakin-Adams): bring a knight to f5 or e4, bishop back to e7, then start on the
  queenside.
- **Rule:** first question or block the bishop on d3. And before ...Ne4, look behind you: can your own bishop see e4?
- **Model games:** Karjakin-Adams; Serrano Batova-Solodovnichenko.

### 9. Stonewall: f4 gives away e4
- **Start:** 1.d4 d5 2.e3 Nf6 3.Bd3 c5 4.c3 Nc6 5.f4 (0.26%).
- **Question:** White has built a wall. Where's the hole, and which piece goes out before you close your own?
- **Plans:**
  1. *Pin, then the wall:* 5...Bg4! 6.Nf3 e6, ...Bd6 or ...Be7, ...cxd4, ...Rc8, and a knight to e4.
  2. *Trade the light bishops another way:* 5...g6, then ...Bg4 or ...Bf5.
- **Tempting mistakes:** 5...e6 first (the c8-bishop stays behind and White gets the attack he came for) and 5...c4 (the d4-pawn is
  never attacked again). Each gives up 5.
- **Second position:** 1.d4 d5 2.e3 Nf6 3.f4 Bf5 4.Nf3 e6 5.Bd3. Trade, or let him trade? 5...c5, 5...Be7, 5...Bd6 and 5...Nbd7 are all
  good and leave the choice to him. 5...Bxd3 6.cxd3! covers e4 and opens his c-file, so it gives something back.
- **Rule:** after f4 no pawn will ever chase a piece from e4. Trade the bishop that guards it, then put a knight there.

### 10. Jobava: what does Nb5 do?
- **Start:** 1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.Nc3 (0.28%).
- **Question:** what does White threaten, and what's the cheapest way to stop it?
- **Plans:**
  1. *Stop the knight:* 4...a6. Then ...Bg4, ...e6 and ...Rc8.
  2. *Open the file first:* 4...cxd4 5.exd4 a6, the reversed Carlsbad with his knight in front of the c-pawn.
- **Tempting mistake:** 4...Nf6, played by a third of the people up to 2200. 5.Nb5! goes for c7, and with your knight on c6 there's no ...Na6 to
  cover it. You have to give a pawn with 5...e5, and that isn't enough. (Gives up 17 or more.) 4...e6 runs into the same 5.Nb5 and costs a pawn, but
  your pieces come out. (Gives up 7.)
- **Second position:** 2.Nc3 Nf6 3.Bf4 a6 4.e3 e6 (0.57%). After 5.Nf3: ...c5, ...Nbd7 with ...b6 and ...Bb7, or ...b5. After 5.g4: 5...Bb4
  (the knight that guards e4 is pinned) or 5...h6; and not 5...Be7, when g5 comes with nothing to show for it.
- **Rule:** the knight on c3 stands on its own pawn. Take b5 away from it, then hit d4 with ...c5.

### 11. Catalan: hold the pawn or not? (the most valuable single decision in the chapter)
- **Start:** 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.g3 Nc6 5.Bg2 dxc4 6.O-O (1.12%).
- **Question:** you're a pawn up on c4. What does the bishop on g2 want, and what does that make you do first?
- **Plans:**
  1. *Step off the diagonal:* 6...Rb8! and ...b5 next. Then 7.Nc3 b5 (8.Ne5 Nxe5 9.dxe5 Nd7), 7.e3 b5.
  2. *The other support:* 6...a6, then ...Rb8 and ...b5. White's best answer to it, 7.e3 Rb8 8.Nfd2, can be met by 8...e5!.
  3. *Give it back for the centre:* ...Be7, ...O-O and ...e5 once White has spent moves on c4 (Goganov-Dubov, Lalith-Adams).
- **Tempting mistakes:** 6...b5? 7.Ne5! Nxe5 8.Bxa8 loses the exchange: the pawn move opens the very diagonal you're standing on.
  6...Bd6 7.Nbd2! and the knight takes on c4 with a hit on your bishop. 6...Be7 7.Qa4 and Qxc4 is better, but the pawn went back for nothing.
- **Second question:** what will White do next at this level? Most often 7.a4, then e4 and d5. Show ...Nb4 as the answer to d5.
- **Rule:** before you defend a pawn, take your pieces off the line his bishop is looking down.

### 12. Catalan: what is the extra pawn for?
- **Start:** ...6.O-O Rb8 7.a4 (0.35%).
- **Question:** ...b5 is stopped. What now?
- **Plans:**
  1. *Bishop to the other side:* 7...b6! with ...Ba6 (guards c4) or ...Bb7 (stares back at g2).
  2. *Insist:* 7...a6 8.a5 b5 9.axb6 cxb6 and the b-pawn goes again. Fine, a little looser. (Gives up 3.)
- **Second position:** ...5...dxc4 6.Qa4 Bb4+ 7.Bd2 (0.22%). Plans: 7...Nd5 (keep everything: 8.Bxb4 Nxb4 9.O-O Rb8 10.Na3 O-O), or
  7...Bxd2+ 8.Nbxd2 O-O 9.Qxc4 Qd6, giving the pawn back and playing for ...e5. Both are good; nearly nine in ten 1800s take.
- **Third position (from Grischuk-Le Quang Liem):** 7...Nd5 8.Bxb4 Nxb4 9.Na3 O-O 10.O-O Rb8 11.Qb5 b6 12.Qxc4 Ba6 13.Nb5 Qe8! 14.Rfc1 Nd5: the pawn is gone, and
  every black piece has found a job because of it.
- **Tempting mistakes:** 7...a5?? 8.Bxb4 when the a-pawn is pinned to the rook on a8; and later, trading the good light bishop for a
  knight in a position with a passed a-pawn (Carlsen-Rapport).
- **Rule:** the pawn is time. Give it back at the moment it buys you something: a bishop on the long diagonal, ...e5, or a rook on
  the c-file.

### 13. g3 without c4: nobody is hitting d5
- **Start:** 1.d4 d5 2.Nf3 Nf6 3.g3 c5 4.Bg2 cxd4 5.Nxd4 (0.33%).
- **Question:** in the Catalan a pawn hits d5. Here it's still on c2. What does that allow?
- **Plans:**
  1. *Take the centre with tempo:* 5...e5!. After 6.Nb3: ...a5 (a5-a4 hits the knight again), ...Be7, ...Be6, ...h6. After 6.Nf3 Nc6: ...Be7,
     ...Be6, ...O-O.
  2. *Prepare it:* 5...h6 first, so Bg5 never comes.
- **Second question:** White hits back with c4 (6.Nf3 Nc6 7.O-O Be7 8.c4). Plans: 8...d4! and the pawn cramps him, or ...dxc4 with
  open lines. After 9.e3 O-O 10.exd4 exd4: is the d4-pawn strong or weak? (Strong while pieces stand behind it.)
- **Tempting mistake:** 5...Nc6, half of all players up to 2000. After 6.c4! e5 7.Nxc6 bxc6 White has the pawn on c4 that the g2-bishop was
  missing, and you have c6 and d5 to look after. (Gives up 7.)
- **Rule:** a bishop on g2 needs a c-pawn to help it. If the c-pawn is at home, take the centre and make his knight move twice.
- **Watch for:** Bg5 after 6.Nb3, which really threatens Bxd5.

---

## Appendix A: scores of the starred games

Taken from the linked pages and replayed for legality, without the annotation marks.

- **Ding-Nepomniachtchi 2023, game 6** (1-0): 1.d4 Nf6 2.Nf3 d5 3.Bf4 c5 4.e3 Nc6 5.Nbd2 cxd4 6.exd4 Bf5 7.c3 e6 8.Bb5 Bd6 9.Bxd6 Qxd6 10.O-O O-O 11.Re1 h6 12.Ne5 Ne7 13.a4 a6 14.Bf1 Nd7 15.Nxd7 Qxd7 16.a5 Qc7 17.Qf3 Rfc8 18.Ra3 Bg6 19.Nb3 Nc6 20.Qg3 Qe7 21.h4 Re8 22.Nc5 e5 23.Rb3 Nxa5 24.Rxe5 Qf6 25.Ra3 Nc4 26.Bxc4 dxc4 27.h5 Bc2 28.Nxb7 Qb6 29.Nd6 Rxe5 30.Qxe5 Qxb2 31.Ra5 Kh7 32.Rc5 Qc1+ 33.Kh2 f6 34.Qg3 a5 35.Nxc4 a4 36.Ne3 Bb1 37.Rc7 Rg8 38.Nd5 Kh8 39.Ra7 a3 40.Ne7 Rf8 41.d5 a2 42.Qc7 Kh7 43.Ng6 Rg8 44.Qf7
- **Ding-Nepomniachtchi 2023, game 12** (1-0): 1.d4 Nf6 2.Nf3 d5 3.e3 c5 4.Nbd2 cxd4 5.exd4 Qc7 6.c3 Bd7 7.Bd3 Nc6 8.O-O Bg4 9.Re1 e6 10.Nf1 Bd6 11.Bg5 O-O 12.Bxf6 gxf6 13.Ng3 f5 14.h3 Bxf3 15.Qxf3 Ne7 16.Nh5 Kh8 17.g4 Rg8 18.Kh1 Ng6 19.Bc2 Nh4 20.Qe3 Rg6 21.Rg1 f4 22.Qd3 Qe7 23.Rae1 Qg5 24.c4 dxc4 25.Qc3 b5 26.a4 b4 27.Qxc4 Rag8 28.Qc6 Bb8 29.Qb7 Rh6 30.Be4 Rf8 31.Qxb4 Qd8 32.Qc3 Ng6 33.Bg2 Qh4 34.Re2 f5 35.Rxe6
- **Karjakin-Adams 2016** (0-1): 1.d4 Nf6 2.Bf4 d5 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 O-O 8.Bd3 b6 9.Ne5 Bb7 10.f4 Ne7 11.Qf3 Nf5 12.Bf2 Be7 13.g4 Nd6 14.g5 Nfe4 15.O-O-O c4 16.Bc2 b5 17.Qh3 b4 18.Nxe4 dxe4 19.Be1 Bd5 20.Rg1 b3 21.axb3 cxb3 22.Bb1 f5 23.gxf6 Bxf6 24.Rg4 Nf5 25.Kd2 Qa5 26.Ke2 Bxe5 27.dxe5 Rad8 28.Kf2 Qa1 29.Bd2 Bc4 30.Qh5 Qxb2 31.Ke1 Rxd2
- **Kramnik-Giri 2017** (1-0): 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.O-O c4 6.Be2 b5 7.b3 Bb7 8.Nc3 b4 9.Na4 c3 10.Ne5 Bd6 11.a3 a5 12.Bb5+ Kf8 13.Nc5 Qb6 14.Nxb7 Qxb7 15.Qe2 g6 16.e4 Nxe4 17.Bh6+ Ke7 18.f3 Nd2 19.Rfe1 Kd8 20.Bf4
- **Conquest-Royal 2025** (1-0): 1.b3 Nf6 2.Bb2 c5 3.e3 d5 4.Nf3 e6 5.d4 Nc6 6.Nbd2 Bd6 7.Bd3 O-O 8.O-O b6 9.a3 Bb7 10.Ne5 Rc8 11.f4 Ne7 12.Qf3 b5 13.dxc5 Bxc5 14.b4 Bb6 15.Nb3 Ne4 16.Nd4 Nf5 17.Rad1 Qe7 18.Kh1 a6 19.Qh3 Nfd6 20.f5 f6 21.Ng6 hxg6 22.fxg6 Ng5 23.Qh5 Rfd8 24.Nf3 Ngf7 25.gxf7+ Nxf7 26.Qh7+ Kf8 27.Nh4 Ke8 28.Ng6
- **Serrano Batova-Solodovnichenko 2023** (0-1, to move 18): 1.d4 Nf6 2.Nf3 e6 3.e3 c5 4.Bd3 Nc6 5.Nbd2 d5 6.b3 b6 7.Bb2 Bb7 8.O-O Bd6 9.a3 O-O 10.Ne5 Rc8 11.f4 Ne7 12.Qf3 cxd4 13.exd4 Nf5 14.Rae1 Ne4 15.Nxe4 dxe4 16.Bxe4 Rxc2 17.Bxb7 Rxb2 18.d5
- **Fischer-Petrosian 1970** (1-0, opening to move 21): 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3 Na5 8.Qa4+ Bd7 9.Qc2 e6 10.Nf3 Qb6 11.a4 Rc8 12.Nbd2 Nc6 13.Qb1 Nh5 14.Be3 h6 15.Ne5 Nf6 16.h3 Bd6 17.O-O Kf8 18.f4 Be8 19.Bf2 Qc7 20.Bh4 Ng8 21.f5
- **Kamsky-Shankland 2014** (1-0): 1.d4 Nf6 2.Bf4 d5 3.e3 e6 4.Nd2 c5 5.c3 Nc6 6.Ngf3 Bd6 7.Bg3 O-O 8.Bd3 Qe7 9.Ne5 Nd7 10.Nxd7 Bxd7 11.Bxd6 Qxd6 12.dxc5 Qxc5 13.Bxh7+ Kxh7 14.Qh5+ Kg8 15.Ne4 Qc4 16.Ng5 Rfd8 17.Qxf7+ Kh8 18.Qh5+ Kg8 19.Rd1 e5 20.Qf7+ Kh8 21.e4 Ne7 22.Qxe7 Bb5 23.Rd2 Qxa2 24.Qf7 Qa1+ 25.Rd1 Qxb2 26.Qh5+ Kg8 27.Qh7+ Kf8 28.Qh8+ Ke7 29.Qxg7+ Kd6 30.Rxd5+ Kc6 31.Qf6+
- **Carlsen-Tomashevsky 2016** (1-0): 1.d4 Nf6 2.Nf3 e6 3.Bf4 b6 4.e3 Bb7 5.h3 Be7 6.Bd3 O-O 7.O-O c5 8.c3 Nc6 9.Nbd2 d5 10.Qe2 Bd6 11.Rfe1 Ne7 12.Rad1 Ng6 13.Bxg6 hxg6 14.Bxd6 Qxd6 15.Ne5 g5 16.f4 gxf4 17.Rf1 Nd7 18.Qh5 Nf6 19.Qh4 Qd8 20.Rxf4 Ne4 21.Nxe4 Qxh4 22.Rxh4 dxe4 23.dxc5 bxc5 24.Rd7 Rab8 25.b3 a5 26.Rc7 a4 27.bxa4 Ba8 28.a5 Rb7 29.Rxc5 Ra7 30.Nc4
- **Colle-Capablanca 1929** (0-1): 1.d4 Nf6 2.Nf3 b6 3.e3 Bb7 4.Nbd2 e6 5.Bd3 c5 6.O-O Nc6 7.c3 Be7 8.e4 cxd4 9.Nxd4 O-O 10.Qe2 Ne5 11.Bc2 Qc8 12.f4 Ba6 13.Qd1 Nc6 14.Rf3 g6 15.N2b3 Nxd4 16.Nxd4 Bb7 17.Qe2 Bc5 18.Rh3 Qc6 19.e5 Nd5 20.Qf2 Bxd4 21.cxd4 Rac8 22.Bd1 f6 23.Qh4 Rf7 24.Bf3 Qc4 25.Be3 Nxe3 26.Bxb7 Nf5 27.Qe1 Rc7 28.Be4 Qxd4+ 29.Kh1 fxe5 30.Bxf5 exf5 31.fxe5 Re7 32.Re3 Qxb2 33.e6 dxe6 34.Rxe6 Kf7
- **Colle-O'Hanlon 1930** (1-0): 1.d4 d5 2.Nf3 Nf6 3.e3 c5 4.c3 e6 5.Bd3 Bd6 6.Nbd2 Nbd7 7.O-O O-O 8.Re1 Re8 9.e4 dxe4 10.Nxe4 Nxe4 11.Bxe4 cxd4 12.Bxh7+ Kxh7 13.Ng5+ Kg6 14.h4 Rh8 15.Rxe6+ Nf6 16.h5+ Kh6 17.Rxd6 Qa5 18.Nxf7+ Kh7 19.Ng5+ Kg8 20.Qb3+
- **Nagy-Regis 2011** (draw): 1.d4 d5 2.Nc3 Nf6 3.Bf4 c5 4.e3 Nc6 5.Bb5 Qb6 6.a4 Bd7 7.Nf3 e6 8.Bxc6 Bxc6 9.b3 cxd4 10.exd4 Bb4 11.Bd2 Rc8 12.Ne2 O-O 13.Bxb4 Qxb4+ 14.c3 Qd6 15.O-O Ne4 16.Nd2 Nxd2 17.Qxd2 f6 18.f4 Be8 19.g4 Bg6 20.h4 h5 21.f5 Bh7 22.Rac1 hxg4 23.fxe6 Qxe6 24.Nf4 Qd7 25.h5 Rfe8 26.Qg2 Re3 27.Qd2 Rce8 28.Rfe1 Rxe1+ 29.Rxe1 Rxe1+ 30.Qxe1 Be4 31.Qe3 Qd6 32.c4 Qa3 33.cxd5 Qa1+ 34.Kf2 Qh1 35.d6 f5 36.d7 Qh4+ 37.Qg3 Qg5 38.Ne6 Qd2+ 39.Kg1 Qd1+ 40.Kf2
- **Anisimov-Mamatov 2018** (1-0, to move 24): 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 Bd6 5.Bg3 c5 6.c3 Nc6 7.Nbd2 O-O 8.Bd3 Re8 9.Ne5 Qc7 10.f4 b6 11.Bh4 Be7 12.Bxf6 Bxf6 13.h4 Bb7 14.Qh5 g6 15.Qf3 cxd4 16.exd4 Ne7 17.Qh3 Rac8 18.h5 g5 19.Ndf3 h6 20.Ng4 Bg7 21.Nf6+ Bxf6 22.fxg5 hxg5 23.h6+ Kh8 24.O-O
- **Botvinnik-Goldberg 1945** (0-1): 1.c4 Nf6 2.Nc3 c5 3.g3 d5 4.cxd5 Nxd5 5.Bg2 Nc7 6.Nf3 Nc6 7.O-O e5 8.b3 Be7 9.Bb2 O-O 10.Rc1 f6 11.Ne1 Bf5 12.Na4 Na6 13.Nc2 Qd7 14.Ne3 Be6 15.d3 Nd4 16.Qd2 Rad8 17.Nc3 Nb4 18.Ba1 f5 19.Nc4 Bf6 20.Rfd1 b5 21.Nb2 e4 22.e3 Nf3+ 23.Bxf3 exf3 24.Qe1 Rc8 25.d4 cxd4 26.exd4 Bg5 27.d5 Bf7 28.a3 Rfe8 29.Qf1 Bxc1 30.Rxc1 Nxd5 31.Nd3 Nxc3 32.Bxc3 Bxb3 33.Nf4 Bc4

## Appendix B: lines from the sources, by lesson

Raw material for the lessons. These are the authors' lines (not mine), replayed for legality. Unless it says "checked" here or section 14
mentions them, they haven't been checked for soundness, so run them through `ask line` before using them.

- **1, classical set-up** (1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 O-O 8.Bd3)
  - 8...b6 9.Ne5 Bb7 10.f4 Ne7, meaning ...Ne4 and ...f6 ([Moskalenko][Mosk], [Karjakin-Adams][KarAd]).
  - 8...Qe7 9.O-O Bxg3 10.hxg3 e5 is what Black hopes for, so White should play 9.Ne5 ([Lakdawala][LakLondon]).
  - 8...Re8 9.Ne5 Qc7 10.f4 Rf8, taking the rook back to guard f7, then ...Ne8 and ...f6. Instead 10...Nd7 allows 11.Bxh7+, and 10...c4 11.Bc2 b5
    12.Bh4 Be7 13.O-O leaves White's attack the faster one ([Lakdawala][LakLondon]). Checked at move 10: ...Rf8 is best, ...c4 is playable if
    ...Rf8 follows, 10...b6 gives up 8 and 10...Nd7 loses at once.
- **2 and 3, the b2-pawn:** 5.Nbd2 Qb6 6.dxc5 Qxb2 7.Rb1 Qc3 8.Bb5 e6 9.O-O Be7: White has a real attack for the pawn, so go there only prepared;
  6...Qxc5 7.c4 is worse ([ChessBase][QSortie]).
- **3, after 6...e5 7.dxe5 Bf5 8.Qc1 g5** ([Grigoriants][Grig])
  - 9.Bxg5 Nxe5 10.Nd2 f6 11.Bf4 Ne7, with ...Ng6 and ...h5-h4 to come.
  - 9.Bg3 h5 10.h4 g4 11.Ne2 Nge7 12.Nd4 Bg7 (Sadhwani-Yilmaz, 0-1).
  - 9.Bg3 h5 10.h3 Bg7 11.Nf3 g4 12.hxg4 hxg4 13.Rxh8 Bxh8 14.Nd4 Nge7 (Vojta-Postny, 0-1).
- **4, giving a pawn for the bishop**
  - 5.c3 Nh5 6.dxc5 Nxf4 7.exf4 e6 8.b4 (Laznicka-Sorm 2020) ([Kuzmin][Kuz]).
  - 5.Nbd2 Nh5 6.dxc5 Nxf4 7.exf4 g6 8.c3 Bh6 9.g3 O-O 10.Bg2 b6 11.cxb6 Qxb6: open files, two bishops and the centre for the pawn. After 6.Be5
    play 6...e6, since 6...f6 7.c4 fxe5 8.cxd5 Qxd5 9.Bc4 is dangerous ([Illingworth][Ill]).
- **5, Ding-Nepomniachtchi, game 6:** 13...Qb6 14.Nb3 a6 15.Bf1 a5 would have stopped a4-a5 for good; 27...Rxe5 28.dxe5 Qd8 was the last chance missed
  ([Yu][YuG6]). In [game 251][PM251] the quiet move that was needed was a rook to c8.
- **7, after 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.c3 Nbd7 6.Nbd2 Bd6 7.O-O O-O** ([Exeter][Exeter803])
  - 8.e4 cxd4 9.cxd4 dxe4 10.Nxe4 Nxe4 11.Bxe4 Qb6 suits Black.
  - 8.Re1 Qc7 9.e4 cxd4 10.cxd4 dxe4 11.Nxe4 Nxe4 12.Rxe4 Re8 13.Rh4 and White attacks (Landau-Book 1937, 1-0).
  - Bishop out before ...e6: 3...Bf5 4.Bd3 e6 5.Bxf5 exf5 6.Qd3 Qc8, or 3...Bg4 4.Nbd2 Nbd7 5.h3 Bh5 6.c4 e6 7.Qb3 Rb8 (Kovacevic-Timman 1984, about
    level) ([Exeter][Exeter816]).
- **8, with a3 and ...Rc8 added** (11.f4 Ne7 12.Qf3) ([Sadler][Sadler])
  - 12...cxd4 13.exd4 Nf5 14.Rae1 Ne4 15.Nxe4 dxe4 16.Bxe4 Rxc2 (Serrano Batova-Solodovnichenko).
  - 14.c3 Rc7 15.a4 Be7 16.Rae1 Qc8 17.Qh3 Ba6: ...Be7 makes room for ...Nd6, ...Qc8 prepares the trade of the attacker.
  - ...f6 has a right moment: in Conquest-Royal it was good at moves 17 and 18 and lost at move 20 to 21.Ng6.
  - Palliser's trap, with your knight on d7 and his queen on h3: 11...b5 12.Nxd7 Qxd7 13.dxc5 wins a pawn, because d7 can't be retaken by the knight that
    guards h7. 11...Ne4 is the defence ([Palliser][Killer]).
- **9:** 5...Bg4 6.Nf3 e6 7.Nbd2 Bd6 8.h3 Bh5 9.b3 cxd4 10.cxd4 Rc8 is comfortable; 5...e6 6.Nf3 Bd6 7.O-O O-O 8.Ne5 Qc7 9.Nd2 Re8 10.g4 is what White
  dreams of ([Exeter][Exeter821]).
- **10**
  - What ...Bf5 invites: 3...Bf5 4.f3 e6 5.g4 Bg6 6.h4 h6 7.e3 c5 8.h5 Bh7 9.Nb5 Na6 and Black is tied up; 7...a6 is the prudent move ([Williams][Will]).
  - 3...a6 4.e3 e6 5.Bd3 c5 6.dxc5 Bxc5 7.Nf3 Nc6 8.O-O O-O 9.e4 is the critical quiet line ([Chess Corner][Corner]). On the board 9...Be7, 9...dxe4, 9...Re8
    and 9...h6 are level and 9...d4 costs a little.
- **11, with ...a6 and ...Rb8 both in** ([Schandorff][Schan])
  - 7.e3 Rb8 8.Nfd2 e5 9.Bxc6+ bxc6 10.dxe5 Ng4 11.Nxc4 Be6, a pawn down with ...Bb4 and ...h5-h4 to come.
  - 8.Qe2 b5 9.b3 cxb3 10.axb3 Be7, then ...O-O, ...Bb7 and ...Nb4.
  - Carlsen-Rapport went 6...Rb8 7.Be3 Bd6 8.Qc1; 18...Bxf3 was the mistake and 18...Bd5 the move ([ChessBase][CB-Rapp]).
- **12, after 7...Nd5** ([list][Ollo-Qa4])
  - 8.Bxb4 Nxb4 9.a3 b5 10.Qxb5 Nc2+ (Ivanchuk-Korchnoi 1989, 0-1; Kasparov-Adams 2001, draw), or 10.Qd1 Nd5 (Karpov-Kramnik 1999, draw).
  - 9.Nc3 Bd7 10.O-O a5 (Aronian-Kramnik 2010, 0-1). Checked: 9...Bd7 is clearly the move here. 9...Rb8 and 9...O-O, right against other ninth
    moves, give up 8, even though Gelfand-Abdusattorov 2021 went 9...Rb8 10.a3 Nd5 and 0-1.
  - 9.O-O Rb8 10.Na3 O-O (Anand-Kramnik 2010 and Grischuk-Gelfand 2008, draws).
  - 8.Qb5 Bxd2+ 9.Nbxd2 c3 10.bxc3 Nxc3 (Vallejo Pons-Aleksandrov 2016, 0-1). Checked: this keeps the balance, quieter eighth moves give up 8.
  - 8.O-O Bxd2 9.Nfxd2 O-O 10.e3 e5 (Gukesh-Nepomniachtchi 2024, draw).
- **Queen's Gambit without Nc3** (no lesson of its own): 4.e3 Be7 5.Bd3 dxc4 6.Bxc4 a6; 4.Bg5 Bb4+ 5.Nbd2 dxc4 6.e3 b5 7.Be2 Bb7 8.O-O O-O 9.b3 c3
  ([Swiercz][Swi]).

[LondonFiles]: https://www.russell-enterprises.com/s/london_excerpt.pdf
[LakLondon]: https://www.newinchess.com/media/wysiwyg/product_pdf/8992.pdf
[LakColle]: https://www.newinchess.com/media/wysiwyg/product_pdf/7249.pdf
[Schm]: https://www.newinchess.com/media/wysiwyg/product_pdf/7656.pdf
[Agile]: https://www.newinchess.com/media/wysiwyg/product_pdf/9035.pdf
[Mosk]: https://www.newinchess.com/media/wysiwyg/product_pdf/9143.pdf
[Prado]: https://www.newinchess.com/media/wysiwyg/product_pdf/9119.pdf
[Ill]: https://www.chess.com/blog/Illingworth/a-london-opening-bomb-in-morphy-style
[Kuz]: https://en.chessbase.com/portals/all/2021/03/CBM%20200%20Opening%20articles/199%20Active%20vs%20London%20System.pdf
[Grig]: https://en.chessbase.com/newsroom/post/surprise-in-the-london-system
[QSortie]: https://en.chessbase.com/newsroom/post/london-queen-sortie
[Hegel]: https://chess.com/blog/jordanhegel/a-good-defense-against-the-london-system-a-case-study
[NDp]: https://www.chess.com/blog/NDpatzer/onward-to-1800-episode-3-london-calling
[W-London]: https://en.wikipedia.org/wiki/London_System
[F-counter1]: https://www.chess.com/forum/view/chess-openings/countering-the-london-1
[F-count]: https://www.chess.com/forum/view/chess-openings/countering-the-london-system
[F-equal]: https://chess.com/forum/view/chess-openings/the-best-equalizing-move-orders-against-the-london-system
[F-combat]: https://www.chess.com/forum/view/chess-openings/how-do-i-properly-combat-the-london-system
[F-CK]: https://www.chess.com/forum/view/chess-openings/caro-kann-exchange-variation-6
[Stat]: https://www.chess.com/blog/STATChessMD/a-data-driven-guide-to-winning-chess-chp-2-the-exchange-caro-kann
[Vogel]: https://en.chessbase.com/post/a-fresh-wind-with-bf5-2
[Minority]: https://en.chessbase.com/post/the-winning-academy-28-how-to-defend-against-a-minority-attack
[PM188]: https://www.pathtochessmastery.com/2018/05/annotated-game-188-simul-vs-wim-sabrina.html
[PM251]: https://www.pathtochessmastery.com/2020/09/annotated-game-251-repeated-patterns.html
[PM173]: https://www.pathtochessmastery.com/2017/04/annotated-game-173-i-like-london-system.html
[PM378]: https://www.pathtochessmastery.com/2026/12/annotated-game-378-how-to-win-in-colle.html
[PM333]: https://www.pathtochessmastery.com/2026/02/annotated-game-333-when-to-trust-attack.html
[Fischer]: https://old.fide.com/component/content/article/4-tournaments/2842-1333-a-look-back-at-the-1970-ussr-vs-rest-of-the-world.html
[YuG6]: https://new.uschess.org/sites/default/files/media/documents/wcc_2023_round6_r02_nr.pdf
[CC-G6]: https://www.chess.com/news/view/fide-world-chess-championship-2023-game-6
[LeeG12]: https://new.uschess.org/sites/default/files/media/documents/wcc2023_rd12_nr_r02.pdf
[KarAd]: https://en.chessbase.com/post/tata-steel-rd10-caruana-closes-in-on-carlsen
[Killer]: https://www.scacco.it/data/attachments/13286/killer-colle-zukertort-chess-opening-extract.pdf
[Pav]: https://www.newinchess.com/media/wysiwyg/product_pdf/7954.pdf
[Sadler]: https://matthewsadler.me.uk/attack/a-typical-colle-zukertort-position-part-1/
[Exeter803]: https://exeterchessclub.org.uk/node/803
[Exeter816]: https://exeterchessclub.org.uk/node/816
[Exeter821]: https://exeterchessclub.org.uk/node/821
[Exeter840]: https://exeterchessclub.org.uk/node/840
[W-Colle]: https://en.wikipedia.org/wiki/Colle_System
[W-Stone]: https://en.wikipedia.org/wiki/Stonewall_Attack
[GK-Stone]: https://gameknot.com/annotation.pl/the-stonewall-attack?gm=44025
[StoneBlog]: https://www.chess.com/blog/Chess4001/stonewall-attack-part-4
[Will]: https://www.newinchess.com/media/wysiwyg/product_pdf/8831.pdf
[Xir]: https://www.chess.com/blog/xirinac/typical-ideas-in-the-jobava-london-part-1
[Lin]: https://www.chess.com/blog/linearcat/the-rapport-jobava-london-basics
[Corner]: https://chess.com/blog/thechesscorner64/jobava-london-exploration
[F-Job]: https://www.chess.com/forum/view/chess-openings/what-do-you-play-against-the-jobava-london?lc=1
[Watson]: https://en.chessbase.com/post/jobava-london-john-watson-review
[NagyRegis]: https://exeterchessclub.org.uk/content/nagy-vs-regis-april-2011-12-12
[Torre]: https://www.newinchess.com/media/wysiwyg/product_pdf/7096.pdf
[W-Hodgson]: https://en.wikipedia.org/wiki/Hodgson_Attack
[WB-Ver]: https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._d4/1...d5/2._Nc3/2...Nf6/3._Bg5
[McD]: https://www.newinchess.com/media/wysiwyg/product_pdf/7685.pdf
[Dok]: https://www.newinchess.com/media/wysiwyg/product_pdf/8803.pdf
[Schan]: https://en.chessbase.com/post/active-vs-the-catalan
[W-Cat]: https://en.wikipedia.org/wiki/Catalan_Opening
[WC-Cat]: https://worldchess.com/chess-terms/catalan-opening
[Pub]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1536216813/all
[F-Cat]: https://www.chess.com/forum/view/chess-openings/question-about-the-catalan
[CC-Rapp]: https://www.chess.com/news/view/tata-steel-chess-2022-round-6
[CB-Rapp]: https://en.chessbase.com/newsroom/post/tata-steel-chess-2022-r6
[Ollo-Qa4]: https://thomasollo.net/categorie-produit/serie-e/e01-e09-1-d4-nf6-2-c4-e6-3-g3-d5-4-bg2-catalan-closed/e04-catalan-opening-open-defense/e04x-5nc6-6-qa4-bb4-7-bd2-nd5-open/
[Ollo-OO]: https://thomasollo.net/categorie-produit/serie-e/e01-e09-1-d4-nf6-2-c4-e6-3-g3-d5-4-bg2-catalan-closed/e04-catalan-opening-open-defense/e04t-5-nc6-6-o-o-rb8-open/
[Swi]: https://www.scacco.it/data/attachments/11808/dariusz-s-volume-2.pdf
[Pel]: https://shop.chessbase.com/en/products/pelletier_anti_london_system_english
[ChessTeacher]: https://chess-teacher.com/the-london-system-essential-theory/

## Data for the next lessons (stage 2, not used yet)

The number after a move is what it gives up in points of winning chances. "Maia" percentages are for 1800/2000/2200/2500. Many come from quick looks: ask again with `ask try` before a lesson hangs on one. In the library (memorised): 4.Nc3 a6; nothing at all against 2.Bg5, the Torre (3.Bg5), 2.e3, 2.Nc3 or 3.g3, so don't call those answers "your move".

**09 London with 4.Nc3** (1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.Nc3; threat Nb5). a6 0 (library; then 5.Nf3 Bg4 6.Be2 e6 7.O-O h5 8.h3 Bxf3, or 5.dxc5 e5 6.Bg3 Be6 7.Nf3 f6 8.Na4 Qa5+), cxd4 0 (better results in the big database), Bf5 2, c4 5. Mistakes: Nf6 17-19 (a third play it: 5.Nb5 e5 6.dxe5 a6 7.Nc3 d4 8.exf6 dxc3 9.Qxd8+ Nxd8 10.b3), e6 7 (5.Nb5 e5 6.dxe5 a6 7.Nd6+), Qb6 36 (5.Nxd5 Qa5+ 6.c3).
- 4...cxd4 5.exd4: Bf5 0 (6.Nb5 Rc8 7.c3 a6), a6 1, Nf6 5, e6 13, Qb6 17, f6 18. 5...a6 6.Nf3: Bg4 0, Bf5 1, Nf6 3.
- 5...Bf5 6.Nf3 e6 7.Ne5: Bd6 0, Nxe5 0, Bb4 1, h5 2, a6 3; mistakes Nf6 11 (White wants g4 and h4), Rc8 15. Then 7...Bb4 8.Bb5 Ne7 9.O-O Bxc3 10.bxc3 O-O: Black threatens ...Nxe5, ...Rc8, ...Qa5 against c3. A quiet later question is still to be found in Paehtz-Goryachkina 2021 (11.Qd2 Nxe5 12.Bxe5 Rc8 13.Rab1 h6 14.Rfe1): https://lichess.org/broadcast/fide-online-chess-olympiad-division-1-2021-pool-c/round-2/jqPlrFAk/0dUZSfgd . Also Danielsen-Lacasa Diaz 2026 (5...a6): https://lichess.org/broadcast/european-senior-chess-championship-2026-50/round-9/YYa8KVtV/7h836gv3

**10 Knight on e5** (Karjakin-Adams, score above; start 1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 O-O 8.Bd3 b6 9.Ne5 Bb7 10.f4). Three questions:
- 10.f4: Ne7 0 (16/37/63/84%), Qc7, Rc8, Nd7, Be7 2, cxd4 3, c4 4; a mistake is still to be found. White wants Bh4, Qf3-h3, g4-g5.
- 15.O-O-O (after Ne7 Qf3 Nf5 Bf2 Be7 g4 Nd6 g5 Nfe4): c4 0 (16.Bxe4 dxe4 17.Qg2 b5 18.Nb1 Bd5 19.h4 b4), Qc7 5, a5 6, Rc8 7; mistakes cxd4 10 (most popular), f6 16, Nxf2 17, b5 22, Nxd2 23.
- 17.Qh3 (after c4 Bc2 b5): b4 0, Nf5 4, a5 5 (most popular); mistakes Nxf2 68 (32/24/16/10%: the bishop is loose, but the knight was all that stood between c2 and h7, so Qxh7 is mate), g6 13. This one is the best question in the lesson.

**12 Zukertort** (1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 b6 5.O-O Bb7 6.b3 Bd6 7.Bb2 O-O 8.Ne5 c5 9.Nd2 Nc6 10.f4): Nb4 0 (11.Be2 Rc8 12.a3 Nc6), cxd4 and Rc8 2, Ne7 and Nd7 4; mistakes Qc7 10 (11.dxc5 Bxe5 12.fxe5 Nd7 13.Qh5), Ne4 20 (11.Nxe4 dxe4 12.Bxe4: the c6 knight blocks the b7 bishop), Nxe5 44. Model Aravindh-Vachier-Lagrave 2022: https://lichess.org/broadcast/2022-fide-world-blitz-championship--boards-1-40/round-17/pjFRcGKv/fjlp2iEv

**13 2.Bg5** c5 3.dxc5 (c5, b2 and the bishop are all loose): h6 0, Nf6 4, Nc6 5; favourite mistake Qa5+ 12 (4.Nc3 Nc6 5.Nf3 Be6 6.Nd4 Qxc5 7.Nb3). After h6 4.Bh4 g5 5.Bg3 Bg7 6.c3: Nf6 0, Na6 2, Nc6 4; mistakes a5 7, Qa5 8, e5 9, e6 12.
**14 Torre** (2.Nf3 Nf6 3.Bg5): ...Ne4; 4.Bh4 c5 0 (level with h5), h6 1, c6 4; 4.Bf4 c5 5.e3 Qb6.
**17 Catalan 7.e3** b5 8.a4 a6 9.axb5 axb5 10.b3 cxb3 11.Qxb3 Be7 12.Nc3 b4 13.Na4 (quiet: two queenside pawns against none): Bb7 0, O-O 1, Na5 and Ba6 2, h6 4, Bd7 6. Model Oro-Gurel 2025: https://lichess.org/broadcast/tata-steel-chess-2025--challengers/round-9/oTCZPVnO/vIlDH32V
**18 Catalan 6.Qa4** Bb4+ 7.Bd2: Nd5 0, Bxd2+ and Bd6 2, Be7 3, Qe7 12, a5 39. 8.Bxb4 Nxb4 9.Na3 O-O 10.O-O Rb8 11.Qb5 b6 12.Qxc4 Ba6 13.Nb5 Qe8 14.Rfc1 Nd5 (Grischuk-Le Quang Liem); 9.Nc3: Bd7 0, a6 4, Rb8 and O-O 8. Goganov-Dubov shows ...e5 for the pawn.
**19 g3 without c4** (2.Nf3 Nf6 3.g3 c5 4.Bg2 cxd4 5.Nxd4): e5 0, h6 2, e6 5, Nc6 7 (half play it). Models: Caruana-Carlsen 2022 (6.Nb3 h6 7.O-O Nc6 8.Nc3 Be6 9.e4 d4): https://lichess.org/broadcast/chesscom-speed-chess-championship--knockout-stage/quarterfinals--3/k7cf6T18/x2mqqt5m ; Neef-Wagner 2025 (6.Nb3 Nc6 7.Bg5 Be6 8.Nc3 d4): https://lichess.org/broadcast/german-bundesliga-202526/round-2/20EKKqrN/4JSnoFGf
**20 Stonewall** (2.e3 Nf6 3.Bd3 c5 4.c3 Nc6 5.f4): Bg4 0, g6 3, c4, cxd4 and e6 5. 3.f4 Bf5 4.Nf3 e6 5.Bd3: c5, Be7, Bd6, Nbd7 level, Bxd3 3 (6.cxd3 covers e4). Model Balinski-Pechac 2025: https://lichess.org/broadcast/prague-international-chess-festival-2025--open/round-2/u3jrpYiG/8nDxL2ch
**21 Jobava** (2.Nc3 Nf6 3.Bf4 a6 4.e3 e6): 5.g4: Bb4 and h6 0, Bd6 1, b5 and Nc6 2, c5 3, mistake Be7 6. 5.Nf3: Nbd7, c5, Be7, b5, Bd6, Bb4 level. 5.Bd3 c5 6.dxc5 Bxc5 7.Nf3 Nc6 8.O-O O-O 9.e4: Be7 and dxe4 0, Re8, h6, Nh5 1, d4 2, Nb4 7. Models: Sevian-Oparin 2026: https://lichess.org/broadcast/us-chess-championships-2026-open/round-4/kP3V8P2E/4AleSpmb ; Murzin-Caruana 2023: https://lichess.org/broadcast/2023-fide-world-blitz-championship--boards-1-30/round-14/mooqnVVq/xDnjuJv2

**Practice positions nobody has used** (https://lichess.org/training/<id>): I0HZc 8...Ne4 and 0ZzhM 10...Bxd3 11.Qxd3 c4 (Jobava); 5RIr3 10...Bd7, 8XRyO 8...Bxd3 9.Qxd3 c4, NC7pB 8...c4 (London, Black); plJ32 8...c5; iWgLb 15.Nxh6+ and Ny0au 9.Nxd7 (London, White); Dvgnc 18...g5; HpMzZ 14...Bh4; KgNIb 17...Bxf4 18.Qxf4 g5; yhOyZ 17...g5 18.Bg3 f5; 7f8Wj 13...g4; uQ4I1 11...dxe4 12.Nd2 h4; taojb 18...Qd8 19.Bg3 c4; X8PX2 15...Bh4 and DkUqE 16...g4 (Stonewall); mUysf 10...g5 and UF8Sq 17...Qb6+ (Zukertort). FENs come with `ask puzzles`.

**Two patterns put aside, ready for chapter.json:**
```json
[{"id": "block-the-diagonal", "name": "Block the bishop that looks at h7", "rule": "When White has a bishop on d3 and a knight on e5, first block or question the bishop with a knight on f5, e4 or b4; everything else comes after that.", "signs": ["White's bishop on d3 looks at h7 and the queen or a rook is on its way to h3 or h5", "Your knight on f6 is the only guard of h7"], "not_when": ["Your knight on c6 stands in front of your own b7 bishop: then a knight on e4 just hangs a pawn"]}, {"id": "e4-is-yours", "name": "After f4, e4 is yours", "rule": "Once White has played f4 and e3, no pawn can chase a piece from e4: trade the bishop that guards it and put a knight there.", "signs": ["White pawns on e3 and f4", "The bishop on d3 is the only real guard of e4"], "not_when": ["White recaptures on d3 with a c-pawn: then that pawn covers e4"]}]
```
