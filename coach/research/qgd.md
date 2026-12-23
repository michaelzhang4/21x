# Research: Queen's Gambit with Nc3 (`qgd`)

## Progress (23 December 2026): start here to go on

**Written and in `lessons/qgd/`:** 01 the pin, 02 three ways to take back, 03 your isolated pawn, 04 hanging pawns, 06 the big centre (5.e4), 08 White's isolated
pawn, 09 the Carlsbad (choose a plan), 10 the pawn on e4, 12 f3 and e4, 13 the minority attack before b5; `chapter.json` with three plan maps.

**Text drafted, moves only partly checked: `research/qgd-drafts/`** (copy to `lessons/qgd/`, add the patterns named below, give each three practice positions, run `ask check`):
- 11 White's king still on e1 (9.Qc2 c5). Pattern `centre-while-king-waits`. A third question could be White castling long. Practice idea: puzzle NQP25 (...d4).
- 14 when b5 has landed (...c5!). Pattern `choose-your-weakness`. Practice ideas: Fedoseev-Shevchenko 2024 `r4rk1/1p2qpp1/2pb1n1p/1P1p4/3P4/3BPN2/3Q1PPP/RR4K1 b - - 0 18` (...c5),
  Dubov-Niemann 2025 `r2qr1k1/1b1n1ppp/1pp2b2/pP1p4/P2P4/2N1PN2/4BPPP/2RQ1RK1 b - - 0 14` (...c5), Giri-Nepomniachtchi `r2qr1k1/1p3pp1/p1pb1n1p/1P1p4/P2P4/1Q2PNP1/5PBP/R2R2K1 b - - 0 18` (...axb5).

**Not written yet** (numbers in points of winning chances given up):
- 07 the trainer's 5.e4 b5. 6.e5 h6! (Be7, Bb4 and Nd5 all lose a lot); 7.Bh4 g5 8.Bg3 Nd5! (b4 -25, Nfd7 -18); 7.exf6 hxg5 8.fxg7 Bxg7 9.Nxb5 Nc6! (Bb7 -6, a6 -10 and very popular);
  6.Nxb5 Bb4+! 7.Nc3 c5 (Bb7 -2, Be7 -3, h6 -10, c6 -11, a6 -13). Models: Cresswell-FeegLood https://lichess.org/4Gou5BOQ , Artem_chess01-elconceto https://lichess.org/YNiDY9yr .
- 05 who takes first (4.Nf3 c5 5.e3 a6). 6.Bd3 dxc4! 7.Bxc4 b5 (Nc6 -4, b5 -9); quiet question after 8.Bd3 Bb7 9.O-O Nbd7 10.Qe2: Be7, Rc8, Bd6, Qc7 fine, cxd4 -4, c4 -5;
  6.cxd5 exd5 7.Bd3: c4 or Nc6 (Bg4 -2, cxd4 and Be7 -3).

Scope: 1.d4 d5 2.c4 e6 3.Nc3 Nf6, then the Exchange (Carlsbad), 4.Nf3 c5, and 4.Bg5 dxc4.
All ideas are in my own words. The numbers here are for planning only and must not go into lesson prose.

**Marks.** [tool] = checked with `ask pos`/`try`/`human`. [games] = `ask games`/`similar`/`model` on real games.
[reach] = the engine lines stored in `data/reach.json`, a shallower search; where the two differ, [tool] wins.
[open] = a source says it and nobody has checked it on our board yet.

---

## 1. What the player really gets

Reach = % of Black games. Loss = winning chances people lose there on average, at 1800 / 2500 [reach].

| Position | Reach | Repertoire | Loss | What goes wrong |
|---|---|---|---|---|
| 4.Nf3 c5 5.cxd5 | 1.9 | ...cxd4 | 2.1 / 1.7 | Nothing yet: all three captures are equally good [tool]. The trouble comes later, because people don't know which structure they picked |
| 5.Bg5 cxd4 6.Nxd4 | 1.1 | ...e5 | 4.8 / 1.8 | Half play ...Be7, a fifth ...Nc6: both playable [tool]. Almost nobody at 1800 finds ...e5, and the big mistakes come two moves later |
| - then 7.Nf3 d4 8.Ne4 | 0.1 | ...Nxe4! | **25 / 11** | Nearly half at 1800 step out of the pin with ...Be7. ...Nxe4 wins at least a piece [tool] |
| - then 7.Nf3 d4 8.Nd5 | 0.1 | ...Be7 | | The same trick **loses** the queen here, and one in ten at 2500 falls for it [tool] |
| - then 7.Bxf6 | 0.1 | ...gxf6! | **17 / 6** | Two thirds take with the queen; Nxd5 and the knights flood in [tool] |
| 5.cxd5 cxd4 6.Qxd4 | 1.0 | ...exd5 | 2.6 / 0.3 | Two in five at 1800 take with the knight, which is fine too [tool] |
| 5.cxd5 cxd4 6.Nxd4 | 0.6 | ...Nxd5 | 2.4 / 0.7 | A third play ...exd5 and give themselves an isolated pawn they didn't need. It costs little [tool] |
| 4.Nf3 c5 5.e3 | 1.2 | ...a6 | 0.7 / 0.4 | Little is lost, but few know what they're waiting for |
| Exchange, 9.Nge2 | 0.6 | ...Nbd7 | 3.3 / 0.8 | ...Bg4 (nearly half at 1800) invites f3 |
| - then 10.O-O | 0.4 | ...Ne4 | 2.1 / 0.9 | Six plans are equally good [tool]; most people play ...Re8 without having one |
| Exchange, 9.Qc2 | 0.3 | ...c5 | 2.9 / 1.4 | Nobody even considers ...c5. Quiet moves are just as sound [tool] |
| - then 10.dxc5 | 0.15 | ...d4! | **12 / 4.2** | Four in five at 1800 play ...Bxc5, which drops d5. ...d4, ...Nc6 and ...Nbd7 are all fine [tool] |
| 6.Qc2 ... 8...Re8 9.Bd3 | 0.3 | ...c5 | 4.0 / 1.5 | ...c6 |
| Exchange, 9.Nf3 | 0.24 | ...Ne4 | 2.0 / 0.8 | ...Bg4 |
| 4.Bf4 | 0.4 | ...dxc4 | 2.9 / 2.3 | Quiet development. After ...dxc4 5.e4 Bb4 the e4-pawn falls |
| 4.Bg5 dxc4 5.e4 | 1.35 | ...b5 | 1.9 / 0.5 | Two thirds at 1800 play ...Be7: playable, but White gets his pawn back and keeps the centre |
| - 6.Nxb5 | 0.6 | ...Bb7 | 4.5 / 1.1 | A fifth at 1800 chase the knight with ...a6 or ...c6 and lose time. The check on b4 is best [tool] |
| - 6.e5 | 0.65 | ...h6! | 4.4 / 0 | ...b4 just survives. ...Be7 and ...Bb4 lose a piece, ...Nd5 the queen [tool] |
| 4.Bg5 dxc4 5.e3 ... 9.O-O | 0.6 | ...Nc6 | 1.1 | White's isolated pawn: small slips, but people drift for ten moves |
| - 10.a3 h6 11.Bh4 | 0.17 | ...Nh5 | 2.7 / 1.1 | After 12.Bxe7 nearly everyone takes with the queen |

So the chapter has two halves: a few **sharp moments** where one move matters, and four **structures** the player lives in
for twenty moves: Carlsbad, White's isolated pawn, their own isolated pawn, and the hanging pawns that grow out of it.

---

## 2. What real games say about the plans [games]

`ask similar`: games where Black carried the plan out within ten moves, against games in the same structure where he didn't.
"Yes" = more than chance. I made about 130 comparisons, so five or six would pass by luck alone: trust those that also make chess
sense, that the engine doesn't contradict, and above all those that passed twice (a knight on c4, ...cxb5, ...d4). Points are score
differences with ratings taken out.

| Structure (games) | Plans that stand out | Plans that make no difference |
|---|---|---|
| Carlsbad, both kings castled short, from move 9 (about 4,200) | **...f5: 10 worse, yes** | ...c5 +2.4, ...Nh5 +1.6, ...Ne4 +1.4, ...b5 +1.0, ...a5 0, ...Nd6 -2.2, ...Nf8 -2.8, ...g5 -3.5 |
| Same, White's king still in the centre (4,800) | **...c5: 4 better, yes** | ...b5 +0.9 |
| Same, White has played f3 (700-1,800) | **...Nf8: 6 worse, yes** | ...c5, ...b5, ...a5, ...Ba6, ...Nh5 |
| White has played b4 (2,100) | **a knight on c4: 9 better, yes; ...b5: 5 better, yes** | ...a6 -1.8, ...a5 -1.6, ...Nd6 +0.7, ...c5 -2.1, ...Re6 0 |
| b5 has landed, or may still come (10,000+; only the centre pawns had to match) | **a knight on c4: 4 better, yes; ...cxb5: 3 worse, yes** | ...c5 0, ...a5 +0.8, ...Re6 0 |
| Your isolated pawn (1,500-2,500) | **...d4: 4 to 6 better, yes (two samples)** | every piece placement: ...Ne4, ...Be6, ...Bg4, ...Qb6, ...Qa5, ...Rc8, ...Rd8; trading queens |
| Your hanging pawns c5 and d5 (2,400) | **...d4: 5 better, yes; a knight traded off on d5: 12 worse, yes** | ...c4 +2.1, trading queens -3.6 |
| Your c6 and d5 before ...c5 (1,600) | **...d4 later: 13 better, yes; ...Rb8: 6 worse, yes** | ...Ba6, ...Be6 (few games, both on the bad side) |
| White's isolated pawn (4,300) | **bishops traded on e7: 8 better; ...Bb7: 3 better; ...Rd8: 3 better: all yes** | ...a6 0, ...b5 0, ...Nd5 0, ...Nb4 -1.3, ...Nxc3 -0.9, trading queens +0.7 |
| White's pair c3 and d4 (2,100) | **a rook on c8: 7 better, yes** | ...Bb7 +1.9, ...Na5 -1.7 |
| White's plans in the Carlsbad | **b5 once b4 and ...a6 are in: 5 better, yes** | f3, e4, b4 on its own, f4, Ne5, castling long |

**Four things to build lessons on.**
1. In the Carlsbad no single plan is *the* plan. Knowing one and carrying it out matters more than which. The exception to avoid
   is ...f5.
2. Against the minority attack the thing worth playing for is **a knight on c4**, and it holds up at every level of matching. ...a6, ...a5 and
   an early ...c5, the standard advice, don't stand out. Once b5 is actually on the board it's different: then ...c5 is often the
   only good move (lesson 13). [tool]
3. With your own isolated or hanging pawns, where the pieces go hardly shows. **Whether you get ...d4 in does.**
4. Against White's isolated pawn, **get the dark-squared bishops off**, then ...Bb7 and ...Rd8.

---

## 3. The ideas, by structure

### 3.1 Carlsbad: pawns d5/c6 against d4/e3

**White has five plans, not one.** Minority attack (b4-b5); f3 and e4 with a knight on e2; Ne5 and f4 with a
knight on f3; castling long and storming; e4 with a knight on f3, accepting an isolated pawn.
([Webb's review of Zlotnik's manual](http://britishchessnews.com/category/middlegame/))
Your answers differ, so *which knight move White chose* is the first thing to read.

**Your early ...h6 changes White's options.** Semkov's 2025 book on this line argues that once ...h6 Bh4 is in,
a knight on f3 is badly met by ...Ne4, because the bishop can no longer drop back to f4 and avoid the trade.
So White should put the knight on e2 and prepare f3 and e4, after first holding back ...b5 with a4. He calls
...Ne4 perhaps Black's most important resource, and the c8-bishop Black's biggest long-term problem.
([Squeezing the QGD, publisher's sample](https://www.newinchess.com/media/wysiwyg/product_pdf/89020.pdf))
This matches our numbers: 9.Nge2 is the move the player meets most.

**Move ten is a free choice.** After 9.Nge2 Nbd7 10.O-O, ...a5, ...Ne4, ...Nh5, ...b5, ...Re8 and ...Nb6 are all equally good;
only ...c5 is worse there. [tool] That's the ideal place for "what's your plan?".

**...Ne4 against Nge2: what if White takes twice?** After ...Ne4 Bxe7 Qxe7 Bxe4 dxe4 your e-pawn is far from home.
Semkov: without a knight on d7 you need ...f5 to hold it, and White undermines with f3; with the knight on d7
you hold it by ...Nf6 and ...Bf5, and White plays on the queenside instead (h3, Qc2, Ng3, Qa4, b4). (same sample)
That is the reason for ...Nbd7 *before* ...Ne4 in the repertoire.
- If White keeps the tension with Qc2, ...Ndf6, ...Nxc3 and ...Nd6 are equally good. ...f5 holds for the moment and gives up a
  little [tool], but it gives away e5 for good and does badly in practice (section 2).

**...Nh5, trading the bishops another way.** Ntirlis builds his whole Exchange repertoire on ...h6 and ...Nh5:
fewer pieces, less cramp, and White's best attacking bishop is gone. Against Rab1 he answers ...a5.
([Playing 1.d4 d5, publisher's sample](https://www.newinchess.com/media/wysiwyg/product_pdf/7741.pdf))
Once White has played f3 it's a step too slow: he trades and plays e4 at once, or drops the bishop to f2 and gains time with g4. [tool]

**...c5 is the thematic hit, and timing is everything.**
- It works while White's king is still in the centre [games], or when White has spent a move on f3 (e3 and d4 lose
  their support). Exeter's note: when White prepares e4 with f3, hit back with ...c5.
  ([Exeter, Semi-Slav and Exchange](https://www.exeterchessclub.org.uk/content/playing-black-against-queens-pawn-openings-2-semi-slav-and-exchange))
- Against b4-b5, ...c5 dodges the weak c6-pawn. You get an isolated d-pawn, but White's own b-pawn and the
  c3/c4 squares are loose too. ([Markos](https://en.chessbase.com/post/the-winning-academy-28-how-to-defend-against-a-minority-attack))
- Davies on the obvious worry: the d5-pawn is usually easy to guard. What you really give White is the d4-square
  for a knight; what you get is c5 and c4. ([QGD: Move by Move, sample](https://www.newinchess.com/media/wysiwyg/product_pdf/7743.pdf))
- Played late, it is a different move. In Smyslov-Keres 1948 ...c5 came after White's rook already stood on b7,
  and it only swapped one weakness for another. ([Exeter, queenside attack](https://www.exeterchessclub.org.uk/content/queens-side-attack))

**A knight on d6 or c4.** With three pairs of minor pieces gone and a knight on d6, Markos says Black is already a touch
better: b5 is covered, c4 and e4 are in reach, and White's own f2-e3-d4 chain keeps his pieces from crossing to defend the
king. Routes: ...Ne4-d6 or ...Ne8-d6. In our games the knight that pays is the one that goes on to **c4** (section 2); d6 is the
waiting room, not the goal.

**Meeting the minority attack: before b5 lands.**
- ...b5 yourself, when a knight can reach c4 in time. Kramnik against Nikolic, 1998: the knight on c4 plugs the
  c-file and the game moves to the kingside, where Black has more to play for. It works best with the
  light-squared bishops off. (Zlotnik review) This is the plan our games support.
- ...a6 (or ...a5) so the a-pawns come off. Then you have one weakness (c6), not two (c6 and a7). Petrosian-Krogius
  1959 shows what happens when you don't. (Zlotnik review)
- Look at c5 first. In Donner-Hort 1973 the same ...b5 left a hole there and White's knight got in.
  ([Exeter, minority attack](https://www.exeterchessclub.org.uk/content/whos-afraid-big-bad-minority-attack))
  A warning, not a rule: in 620 games with b4 and ...b5 both in, a white knight on c5 made no difference, and a black knight on c4
  did. [games]
- Develop so that ...Rc8 is ready: then b5 is always met by ...c5. (Davies sample)

**After b5 lands: three answers** (Markos): ...c5; ...cxb5 and ...a5 with a passed a-pawn, only if d5 is safe and
White has no way in; or let White take on c6 and use the time on the kingside. ...cxb5 is the one that does worst in our games.
- If c6 does become weak, guard it **from the side**: a rook on e6 also looks at the king, a rook on c8 only
  suffers. Davies calls this the third-rank rook. (Markos; Exeter)
- One weak pawn is not a lost game. A regular on chess.com's forum makes the point well: below about 2000 the fear
  is worse than the attack. ([thread](https://www.chess.com/forum/view/general/minority-attack-how-to-play-against-blacks-idea-of-b5-in-the-qgd))

**f3 and e4, the plan people underestimate.** Kasparov-Short 1993 and Botvinnik-Keres 1952 are the warnings: Black
shuffles, White gets e4 in, and the f- and e-files roll. Piece play in front of the centre can hold it
(Timman-Yusupov 1995). Three ways to spoil it: ...b5, ...a5 and ...Ba6, swapping the bad bishop before e4 arrives
[tool: best after 10.O-O Re8 11.f3 and after 10.Qc2 Re8 11.f3]; ...c5 at once, since e3 no longer has a pawn behind it
(Deze-Tadic 1989, Barrish-Petrov 2020); or let e4 happen, trade once and aim the pieces at the broad centre with ...Ne6, as a
club expert did in almost this position ([GameKnot](https://m.gameknot.com/annotation.pl/a-short-fight-against-the-classical-pawn-center?gm=17618)).
- Two thirds at 1800-2000 answer f3 with ...Nf8, as if nothing had happened. The engine forgives it; the results don't.
- **When e4 comes, take.** After 11...Nf8 12.e4, taking on e4 is fine for you. Letting him play e5 is what loses. [tool]
- The kingside attack that works against the minority attack fails here, because White's centre moves.
  ([lichess thread, seen as a search excerpt only](https://lichess.org/forum/general-chess-discussion/what-to-do-vs-minority-attack))

**If White castles long.** It looks frightening and is rare (about one game in ten with Qc2), and it doesn't score better for White
[games]. Semkov says ...c5 in the centre is often enough, unless your knight has already gone to g6. Exeter has two short examples,
Paduch-Ghafour and Tisdall-Inkiov (Semi-Slav and Exchange page). One paragraph inside lesson 10, not a lesson of its own.

**Endgames.** Only c6 weak and everything else fixed: usually a draw on the board, miserable by hand. What helps:
...h5 to stop g4 and keep White from fixing h7, an active king and an active rook. Kotov-Pachman 1950 was lost by
one passive king move when an active rook held. (Zlotnik review) Another annotated rook ending makes the same
point: doubling on the c-file does nothing without a break.
([Path to Chess Mastery](https://www.pathtochessmastery.com/2026/02/annotated-game-335-all-rook-endgames.html))

### 3.2 White's isolated d-pawn (4.Bg5 dxc4 5.e3 c5 6.Bxc4 cxd4 7.exd4)

**What the pawn gives White:** e5 and c5 for knights, open lines, a kingside attack, and the push d5.
**What it costs:** d4 needs guarding for ever, d5 belongs to you, and endings are yours.
([Exeter, IQP](https://www.exeterchessclub.org.uk/content/queens-gambit-acceptedisolated-queens-pawn))

**Your jobs, in this order.**
1. Stop d5. Count attackers and defenders of that square every move.
2. Finish developing. The queen's bishop belongs on b7, looking at d5 and e4. (Silman,
   [Art and Science of the Isolated d-Pawn](https://www.chess.com/article/view/the-art-and-science-of-the-isolated-d-pawn))
3. Trade minor pieces: ...Nd5, ...Nb4-d5, or ...Nh5 to swap the g5-bishop. Fewer pieces, less attack. The trade that pays most
   in our games is the dark-squared bishops.
4. Only then go for the pawn: a rook in front on d5, heavy pieces behind, and ...e5 when the pawn is pinned.
   Korchnoi-Karpov 1981, game 9 is the model.
   ([Copeland](https://www.chess.com/blog/SamCopeland/karpov-teaches-isolated-pawn-strategy-best-of-the-1980s-korchnoi-vs-karpov-1981))

**...a6 and ...b5: less bad here than its reputation.** The books show it losing to d5 when White's rook is on e1 and his
bishop on a2 (Stoltz-Thomas 1946), or to a knight on c5 (the note to Botvinnik-Euwe 1934/5, which reached the player's
exact position after 9...Nc6). It develops the bishop but takes no control of d5. In the player's own line it costs little,
because after d5 you can take with the knight and trade down [reach: 10.Re1 a6 11.Bb3 b5 12.d5 Nxd5], and strong players score
the same with it as without it [games]. So the lesson is not "never": it's "know your answer to d5 before you play ...b5".

**Trade a knight first.** Igor Epshteyn's lecture notes make the point that knights and isolated pawns work well
together, so the side playing against the pawn wants one white knight gone, then a blockade, then pressure from every
side. If that isn't enough, make a second weakness.
([UMBC lesson 3](https://userpages.cs.umbc.edu/sherman/Chess/masterprep/lectures/fall95/lesson3.html))

**...h6 is about timing.** Before White lines up queen and bishop against h7 it gains a useful move. After Qd3 and
Bc2 it is a target: in Grandelius-Zatonskih 2017 Black's ...h6 ran straight into Bxh6 and the game was over. (Zlotnik review)

**Another way to win: change the structure.** ...Nd5xc3, bxc3 turns the isolated pawn into the pair c3 and d4. You
stop c4 and lay siege to it, with a rook on c8 first [games]. Nimzowitsch's two recipes, as Exeter tells them, are exactly
these: steer for the endgame, or take on c3 and besiege.

### 3.3 Your own isolated d-pawn (4.Nf3 c5 5.cxd5 cxd4 6.Qxd4 exd5)

**Why this version is a good one.** White's queen had to take on d4, so ...Nc6 hits it and wins a move. GM Illingworth
names this exact order as Black's most active isolated-pawn try; White's compensation is the pin 7.Bg5.
([A Crash Course in Understanding 1.d4](https://www.chess.com/blog/Illingworth/a-crash-course-in-understanding-1-d4))

**What you play for:** free development, e4 and c4 for knights, open e- and c-files, and ...d4 to dissolve the pawn or
open the game while you're better developed. **What you fear:** trades, and a white knight that sits on d4 for ever.
Marshall's plan was simple: swap the dark-squared bishops, put a knight on d4, and wait. ...f5 made it worse because
e6 fell too. ([Sadler](https://matthewsadler.me.uk/lessons-from-the-masters/the-lasker-marshall-rivalry-part-4-marshall-against-the-qgd-tarrasch/))

**Don't nurse the pawn.** Modern-Chess's course on this line says White's serious try is to keep queens on, and Black's answer
is activity, giving the pawn up at the right moment; its main line lines up ...d4 with ...h6, ...Qb6 and ...Rd8.
([course page, seen as an excerpt only](https://www.modern-chess.com/course/semi-tarrasch-cxd4-the-berlin-wall-of-1-d4/87694/))
Karpov-Spassky, Montreal 1979 shows the other fate: passive defence, then everything lands on d5. (Zlotnik review)

**Most of the player's games don't stay here.** After 8.e3 Nc6 two thirds of 2000s and 2200s play 9.Bb5, and two thirds of those then
take on c6. [tool] The isolated pawn becomes the pair c6 and d5, and ...c5 makes it hanging pawns. So lessons 3 and 8 are one story.

### 3.4 Hanging pawns (c5 and d5, or White's c4 and d4)

- They are strong while pieces are on and both can still move, weak once one is forced forward at a bad moment.
- **In the player's line** (9.Bb5 O-O 10.Bxc6 bxc6 11.O-O), ...h6, ...c5, ...Be6 and ...Rb8 are equally good, with ...h6 first the most
  exact. ...c5 at once scores best between people. ...Bg4?? loses a piece: he takes on f6, and
  that knight was guarding g4. [tool]
- Isolated and hanging pawns turn into each other through trades, so you can't understand one without the other. Against
  them there are three methods: trade towards an ending, provoke one pawn forward and block the pair, or hit them with
  a pawn from the next file. (Epshteyn, [lesson 5](https://userpages.cs.umbc.edu/sherman/Chess/masterprep/lectures/fall95/lesson5.html)
  and [playing against them](https://userpages.cs.umbc.edu/sherman/Chess/masterprep/lectures/spring96/less9.html))
- Have a plan for them: push ...d4 when nothing blocks it, or ...c4 when that opens squares for your pieces.
  Andrew Martin gives three choices: advance, dissolve, or keep them flexible.
  ([ECF newsletter](https://englishchessfederation.substack.com/p/hanging-pawns))
- Playing with them, avoid trades and aim for ...d4 (Korchnoi-Karpov 1981, game 1, 24...d4).
  ([Simplify Chess](https://simplifychess.com/pawn-structures/pawn-structure-101-queens-gambit-hanging-pawns/index.html))
  Our games agree strongly: ...d4 is the plan that pays, and a knight traded on d5 is the thing to avoid.
- Playing against them, hit them at once and take away d4 and c4; a knight on f3 is often the wrong piece, it does
  more from f4 or d3. ([Markos on restless knights](https://en.chessbase.com/post/the-winning-academy-22-the-restless-knight))

### 3.5 Semi-Tarrasch moments: 5.Bg5 cxd4 6.Nxd4 and 5.cxd5 cxd4 6.Nxd4

- After 5.Bg5 cxd4 6.Nxd4 the knight stands on d4 with nothing behind it and White has not castled. ...e5 and ...d4
  push both knights around with tempo. If you do nothing, he wins a pawn by taking on d5 or f6. [tool]
  Ndb5 is met by ...a6 (the ECO books call that the Krause Variation); ...d4 at once is popular and a little worse. [tool]
- **When does ...Nx beat the pin?** Your queen goes, you check on b4, and everything depends on what White can put on d2.
  - 7.Nf3 d4 8.Ne4 Nxe4! Your knight covers d2, so whatever lands there falls. At least a piece. [tool]
  - 7.Nf3 d4 8.Nd5 Nxd5?? Now the f3-knight drops to d2 and nothing of yours hits it. Queen for a knight. [tool]
  - 7.Ndb5 d4 8.Nd5 Nxd5! No knight can go to d2, so his queen must. You get yours back and the ending is level: the best
    move, but no win. [tool] ([Stupin-Vnebo](https://lichess.org/RoFYvmMH), which Black went on to win)
- Fine-Yudovich, Moscow 1937 is the famous accident: Fine relied on this line, and Yudovich showed the hole.
  ([Tartajubow, moves only as an image](https://tartajubow.blogspot.com/2024/12/mikhail-yudovich-sr.html?m=1))
- After 5.cxd5 cxd4 6.Nxd4 Nxd5 7.e4 Nxc3 8.bxc3 White has no d-pawn, so the c3-pawn is just weak. ...Be7, ...e5 and ...Bc5
  are equally good; ...Nc6 is the one to avoid, because he takes and trades queens into a wrecked ending. [tool]

### 3.6 The waiting war: 5.e3 a6

- Both sides want the other to resolve the centre first. If White's bishop has already moved and you then take on c4,
  he spends a second move recapturing. ([QGD, Wikipedia](https://en.wikipedia.org/wiki/Queen%27s_Gambit_Declined))
- The idea is real but small: ...dxc4 after 6.Bd3 or 6.a3 is a few points better than any other move, and a few points better
  than taking a move earlier. [tool] Don't oversell it.
- ...a6 is a useful waiting move: it prepares ...dxc4 and ...b5, and keeps Bb5 out. It has scored at least as well as anything else. [games]
- After cxd5 exd5 and Bd3, ...c4 grabs space with tempo; ...Nc6 is as good. [tool] Ehlvest traces ...c4 to Tarrasch: control the
  light squares, pin with ...Bb4, take on c3 at the right moment. Radjabov-Eljanov 2010 is his example.
  ([Grandmaster Opening Preparation, sample](https://www.newinchess.com/media/wysiwyg/product_pdf/7826.pdf))
  The price is that d5 is now a base you must hold, and White's break is e4.
- After dxc5 Bxc5 you have an isolated pawn with every piece pointing at his king. Haimovich-Kobo 2021 (section 6) is a 20-move win.

### 3.7 4.Bg5 dxc4 5.e4 b5

- Why it isn't mad: the c3-knight has two jobs, guarding e4 and attacking b5. If it takes on b5, e4 hangs. And the
  c4-pawn shuts in White's light-squared bishop and supports a knight landing on d3 or b3.
  ([Say Chess, on the sister line with 4.Nf3](https://saychess.substack.com/p/a-secret-weapon-the-queens-gambit))
- **Be honest about it.** ...b5 is as good as anything, but at 1800 people score *better* with ...c5 or even ...Be7. [tool] It pays
  only if you know the next three moves, which is what lesson 5 is for.
- With the bishop on g5 you can't take on e4 with the knight at once (your queen hangs), so ...Bb7 does the job.
- On e5, ...h6 and ...g5 break the pin. In the Botvinnik Semi-Slav White answers ...g5 with Nxg5.
  ([Semi-Slav, Wikipedia](https://en.wikipedia.org/wiki/Semi-Slav_Defense)) **Here there is no knight on f3**, so
  that sacrifice doesn't exist. One sentence that makes the whole line make sense.
- White's best answer to ...h6 is the quiet Bd2; then ...Nd5, ...Nfd7 and ...b4 are all level. [tool]
- After 6.Nxb5 Bb7 7.e5, ...Qd5?? loses the queen to Nxc7+; one in ten at 1800 plays it. Give the check on b4 first and
  ...Qd5 becomes a normal move. [tool]
- Hardly anything is written for club players about this exact move order; this lesson has to be built with the tools.

---

## 4. Where sources disagree

| Question | One side | The other side | What we do |
|---|---|---|---|
| How dangerous is the minority attack? | Exeter: a real threat from about 1800 up | Forum players: below 2000 it's overrated | b4 alone gives White nothing; b5 does [games]. So stop b5, calmly |
| ...a5 or ...a6? | Polugaevsky, as quoted by Exeter: same thing | Exeter: they lead to different games (open a-file, or passed a-pawn) | Results are the same [games]. Show both, with what each is for |
| Is ...b5 good against b4? | Kramnik, Botvinnik, Sveshnikov: yes, for c4 | Tal disliked it; Donner-Hort shows the hole on c5 | Yes, if your knight gets to c4. Our games side with Kramnik |
| Trade light-squared bishops? | Semkov: it's your bad bishop, life gets easier | Zlotnik on Krogius: the trade left c6 helpless | Trade if a knight can still use c4 or ...c5 is ready |
| Kingside first, or stop the queenside first? | Exeter's attacking games | Markos, Pogonina: queenside measures first | Depends on White. Against f3-e4 neither: act in the centre, or swap bishops with ...Ba6 |
| ...Nh5 against White's isolated pawn | Chen: gives White time | A Daily Telegraph column (seen as a search excerpt only) gave it an exclamation mark | Teach it as one good plan; ...Nxe7 must follow |
| Is your own isolated pawn a problem? | Sadler, Marshall: a lasting weakness | Illingworth, Modern-Chess: activity is worth it | Both true: it depends on whether ...d4 comes |
| First move after castling in the Carlsbad | Classical: ...Re8 and ...Nf8 | Chessable, Semkov: ...a5 and ...b5, or ...Ne4 | All equal [tool], but ...Nf8 scores worst, clearly so after f3 [games] |
| Is ...c5 right against 9.Qc2? | The repertoire: yes | [tool]: quiet moves are a shade better | One good plan out of three; between people it scores best |

---

## 5. Confusions worth clearing up

0. "An isolated pawn is a liability early and a strength in the endgame, so trade pieces if you own it." A learner on
   chess.com was taught this; it's exactly backwards, as the replies say.
   ([thread](https://www.chess.com/forum/view/general/principles-of-isolated-pawns-particularly-the-iqp))
1. "The Semi-Tarrasch avoids the isolated pawn." Widely said ([Wikipedia](https://en.wikipedia.org/wiki/Semi-Tarrasch_Defense),
   [Chessable](https://www.chessable.com/blog/semi-tarrasch/)). It's true of ...Nxd5, **not** of the player's ...cxd4 and ...exd5.
2. "...c5 gives me a weakness." Yes: one you can guard, in return for open lines. c6 is a weakness you can't use.
3. "I must defend c6." With a rook on c8 you're only waiting. From e6 or d6 the rook also attacks.
4. "Isolated pawn: trade or not?" If it's yours, keep pieces. If it's theirs, trade minor pieces, not all the rooks.
5. "...Bg4 is natural." Against Nge2 it invites f3, which White wanted to play anyway.
6. "Recapture with the queen, it develops." After Bxe7 with White's isolated pawn, the knight recapture keeps d5 covered.
7. "...a6 and ...b5 is active." Against the isolated pawn it does nothing about d5. Playable, if you know your answer to d5.
8. "When does ...Ne4 work?" Look at what happens if White takes twice and your pawn lands on e4: who attacks it, who
   guards it?
9. "My kingside attack never arrives." It needs White busy on the queenside. If he's playing f3 and e4 it's the wrong plan.
10. "The pin on f6 means I can't move." Check what he can put on d2 first: in lesson 1 moving the pinned knight is twice the
    best move on the board and once a blunder.
11. "...f5 holds my knight on e4." For now. It also hands him e5 and f3-e4, and it's the one common Carlsbad plan that clearly
    does badly.

---

## 6. Model games

### 6.1 In the player's own positions, from our database

All reached the exact position named. "Blitz" games are online games between strong players: good for showing how a plan
runs, not proof of theory. (`ask model "<position>" --full` prints the scores.)

| Game | Result | From | Use it for |
|---|---|---|---|
| [Colovic - Salgado Lopez](https://lichess.org/broadcast/european-hybrid-qualification-2021/round-12/cYDvnbjv/W6Y6AVAT#18), 2021 | 0-1, 33 | 9.O-O Nc6 10.a3 | ...b6, ...Bb7, ...Bf8: quiet moves, and White's sacrifice on e6 fails |
| [Flear - McShane](https://lichess.org/broadcast/capling-hastings-online-day-1/-/9mEGTnpW/KqdvJ670#18), 2021 | 0-1, 39 | same, by transposition | The whole story: ...Nh5 trade, blockade, queens off, siege, win |
| [Barrish - Petrov](https://lichess.org/broadcast/2020-gibraltar-masters-round-4/-/1AGiC5GZ/yl2VjOQE#21), Gibraltar 2020 | 0-1, 53 | 10.O-O Re8 11.f3 | f3 met by ...c5; White's kingside pawns become holes |
| [Carlsen - Firouzja](https://lichess.org/broadcast/norway-chess-round-2/-/4r7OWswi/QgZGSoKB#21), Norway 2020 | draw | 10.O-O Re8 11.f3 | f3 met by ...b5, ...Bb7, ...b4 and ...c5 |
| [Gharibyan - Kantor](https://lichess.org/broadcast/european-hybrid-qualification-2021/round-1-tiebreaks/XUvLfKmo/Rp6EK5Ih#12), 2021 | 0-1, 60 | 6.Qxd4 exd5 | ...Be6, ...h6, ...Qb6: gives the d-pawn, takes b2, then the queen for two rooks |
| [Haimovich - Kobo](https://lichess.org/broadcast/israeli-championship-round-4/-/MHYuV87j/7xXNz96i#10), Israeli Ch. 2021 | 0-1, 20 | 5.e3 a6 | Isolated pawn as an attack: ...Ba7, ...Re8, ...Ne4, ...Qg5, ...Nxf2 |
| [Caruana - Van Foreest](https://lichess.org/broadcast/tata-steel-masters-2021-round-1/-/lkKsUhbr/t4RI3hKi#10), Wijk aan Zee 2021 | draw | 5.e3 a6 | ...c4, ...Bb4 and a bishop to d3 |
| [Dubov - Giri](https://lichess.org/broadcast/tata-steel-masters-2020-round-10/-/zPnkNnXY/jZ7UgKXs#11), Wijk aan Zee 2020 | draw | 5.Bg5 cxd4 6.Nxd4 | The quiet ...Be7 |
| [Fran4477 - Bllitzer11](https://lichess.org/q3f0XYfz#18), blitz | 0-1, 19 | 9.Qc2 c5 | 10.dxc5 d4!, then ...Nb4 forks queen and bishop |
| [LichForLabs - Move_and_Move123](https://lichess.org/JCSLDRHp#20), blitz | 0-1, 54 | 10.O-O Ne4 | White takes twice; the e4-pawn, ...h5-h4 and ...c5 |
| [BlindMonster - hierasousse](https://lichess.org/3v8Wc8uB#20), blitz | 0-1, 49 | 10.O-O Ne4 | 12.Qc2 Ndf6, then f3 met by ...Nxc3 and ...c5 |
| [bbybyyo1 - Unbroken_Warrior](https://lichess.org/Hx9coeW1#20), blitz | 0-1, 31 | 10.O-O Nh5 | A minority attack from start to finish: ...a5, ...axb4, b5 c5! |
| [Letslolgamer - Yiyi1984](https://lichess.org/zzvaf3Pi#19), blitz | 0-1, 34 | 10.O-O a5 | ...a5, ...b5, ...Ba6: bishops off, then ...c5 |
| [shuriks91 - yhm250903](https://lichess.org/0Ke1XC1F#20), rapid | 0-1, 44 | 9.Nf3 Ne4 | b4 met by trades, ...a6, ...b5 and a knight to c4 |
| [romaucb - Checkson](https://lichess.org/ViB9hM4E#16), blitz | 0-1, 29 | 9.Bb5 O-O 10.Bxc6 bxc6 | Hanging pawns: ...h6, ...c5, ...Rfd8 and ...d4 |
| [Journeytothrpeak96 - Edgarhay012](https://lichess.org/pXgQ8FlW#16), blitz | 0-1, 25 | 9.Bb5 O-O 10.Qa4 | The same, with ...Bd7-e8 guarding c6 first |
| [Crew12 - gogotaniye](https://lichess.org/g1X9OYiJ#12), blitz | 0-1, 59 | 6.Nxd4 Nxd5 | ...Nd7-c5, ...Qc7, ...Rd8, ...Be5: living off the weak c3-pawn |
| [Cresswell - FeegLood](https://lichess.org/4Gou5BOQ#10), blitz | 0-1, 35 | 5.e4 b5 | 6.e5 h6 7.Bh4 g5 8.Bg3 Nd5, and how to use the extra pawn |
| [Artem_chess01 - elconceto](https://lichess.org/YNiDY9yr#10), blitz | 0-1, 24 | 5.e4 b5 | 6.Nxb5 Bb4+ 7.Nc3 c5: open lines for the pawn |

### 6.2 Classics and annotated games

Scores I replayed move by move: all except Lasker-Reshevsky, Donner-Hort (first twelve moves only) and the four Markos positions,
which come without scores. Exeter pages: [minority](https://www.exeterchessclub.org.uk/content/whos-afraid-big-bad-minority-attack),
[Semi-Slav and Exchange](https://www.exeterchessclub.org.uk/content/playing-black-against-queens-pawn-openings-2-semi-slav-and-exchange),
[IQP](https://www.exeterchessclub.org.uk/content/queens-gambit-acceptedisolated-queens-pawn),
[weak pawns](https://www.exeterchessclub.org.uk/content/weak-pawns),
[queenside attack](https://www.exeterchessclub.org.uk/content/queens-side-attack).

| Game | Result | Use it for | Source |
|---|---|---|---|
| Botvinnik - Euwe, Hastings 1934/5 | 0-1 | The player's own position after 9.O-O Nc6. ...h6, ...Nb4, then ...b5 only when d5 is covered | Exeter, IQP |
| Korchnoi - Karpov, Merano 1981, g9 | 0-1 | ...Nh5, ...Nxe7, blockade, ...e5 on the pinned pawn | [Chen's notes](https://franklinchen.com/blog/2014/08/28/the-chess-improver-what-not-to-do-if-you-have-the-isolated-pawn/), [Weeks](https://mark-weeks.com/chess/81kk$$.htm) |
| Stoltz - Thomas, Zaandam 1946 | 1-0 | ...a6 and ...b5 punished by d5 | Exeter, weak pawns |
| Lasker - Reshevsky, Nottingham 1936 | 0-1 | ...Nxc3 bxc3, then siege on the light squares | Exeter, weak pawns |
| Deze - Tadic, 1989 | 0-1 | Almost the player's line: f3 answered by ...c5 | Exeter, Semi-Slav and Exchange |
| Kasparov - Short, 1993, g15 | 1-0 | What happens if you let f3 and e4 in | Exeter, minority |
| Timman - Yusupov, Riga 1995 | draw | Piece play against the big centre | Exeter, minority |
| Botvinnik - Keres, Moscow 1952 | 1-0 | The same warning, slower | Zlotnik review |
| Guo Qi - Pogonina, Sochi 2015 | 0-1 | ...Nd6, ...g5-g4, h-file, then ...a5 | [Flores Rios](https://www.chess.com/blog/mauricioflores/chess-structures-in-practice---carlsbad-structure) |
| Portisch - Kasparov, Skelleftea 1989 | 0-1 | Bishops off, knight on d6, kingside pawns, queenless attack | Exeter, minority |
| Nikolic - Kramnik, Monte Carlo 1998 | 0-1 | b4 met by ...b5 and a knight on c4 | Zlotnik review |
| Topalov - Kramnik, Linares 1998 | 0-1 | b5 met by ...c5, later ...c4 | Zlotnik review |
| [Vidit - Howell](https://lichess.org/broadcast/mrdodgy-invitational-20/quarterfinal/Pr6MzyRo/sXYJtbZS#21), 2021 | 0-1 | b4 met by ...axb4 and ...b5, then a rook on the second rank | Our database |
| [Carlsen - Caruana](https://lichess.org/broadcast/clutch-chess-international-finals/-/xyMVSeJW/qDddVnfN#39), 2020 | draw | A knight to c4, held by ...b5 | Our database |
| Bobotsov - Petrosian, Lugano 1968 | 0-1 | Knight on d6 against nothing | Markos |
| Miron - Berkes, 2013 | 0-1 | b5 met by ...c5 | Markos |
| Bu - Malakhov, 2010 | 0-1 | b5 met by ...cxb5 and ...a5 | Markos |
| Navara - Magalashvili, 2005 | draw | Holding with c6 weak, rook on e6 | Markos |
| Donner - Hort, 1973 | 1-0 | ...b5 played when c5 mattered more | Exeter, minority |
| Smyslov - Keres, 1948, g17 | 1-0 | ...c5 too late | Exeter, queenside attack |
| Pillsbury - Lasker, St Petersburg 1896 | 0-1 | 5.Bg5 cxd4 6.Qxd4 Nc6: activity over structure | [Franco, sample](https://www.newinchess.com/media/wysiwyg/product_pdf/7886.pdf) |
| Bertok - Fischer, Stockholm 1962 | 0-1 | Hanging pawns played well: ...Qb7, ...a5, ...c4, rook to b8 | [ECF](https://englishchessfederation.substack.com/p/hanging-pawns) |
| Radjabov - Eljanov, Astrakhan 2010 | 0-1 | Early ...c4 with ...Bb4xc3 | Ehlvest sample |
| Karpov - Spassky, Montreal 1979 | 1-0 | Your own isolated pawn defended passively: the warning game | [UMBC lesson 3](https://userpages.cs.umbc.edu/sherman/Chess/masterprep/lectures/fall95/lesson3.html), [GameKnot notes](https://gameknot.com/annotation.pl/how-to-exploit-the-iqp?gm=59543) |
| Korchnoi - Karpov, Merano 1981, g1 | 0-1 | Your hanging pawns: ...Qb6 on b2, then ...d4 | [UMBC lesson 5](https://userpages.cs.umbc.edu/sherman/Chess/masterprep/lectures/fall95/lesson5.html) (score has typing errors), Weeks |

---

## 7. Lesson outline

Thirteen lessons, grouped by how often the line comes up. S = 1.d4 d5 2.c4 e6 3.Nc3 Nf6. "Q1" is the first question, the
others come later in the same lesson. Plans are sound unless it says otherwise.

### Group A: 4.Nf3 c5 (the most common)

**1. The knight with nothing behind it** (sharp, level 1)
- Start: S 4.Nf3 c5 5.Bg5 cxd4 6.Nxd4. Q1: White is ahead in development and pins you. His d4-knight has no pawn behind it. What now?
- Plans: ...e5 and ...d4, chasing both knights (main) / ...Qb6, hitting d4 and b2 / ...dxc4, simplify and make him win the pawn
  back / ...Be7, swap bishops and accept a quiet game (Dubov-Giri). Nothing popular is a real mistake here. [tool]
- Q2, after 6...e5 7.Nf3 d4 8.Ne4: ...Nxe4! Tempting mistake: ...Be7, stepping out of the pin. [tool]
- Q3, the same position with the knight on d5 instead: now ...Nxd5?? loses the queen. What changed? [tool]
- Q4, after 7.Bxf6: ...gxf6! ugly, but the queen must stay home to watch d5 and c7. Two thirds take with the queen. [tool]
- Practice: 7.Ndb5 d4 8.Nd5, where the same trick is best but only gets the queen back (Stupin-Vnebo). Three knights, three results.
- Rule: before you believe a pin, give the check in your head and see what he can put in the way.

**2. White takes on d5: pick your structure** (level 1)
- Start: S 4.Nf3 c5 5.cxd5. Q1: three captures, all good. [tool] Which game do you want?
- Plans: ...cxd4, making *his* recapture awkward (main) / ...Nxd5, the classical way: he gets a big centre, you trade pieces and
  aim for an ending / ...exd5, keep the tension and live with an isolated pawn.
- Q2, 5...cxd4 6.Nxd4: ...Nxd5 or ...exd5? Both playable; one of them leaves you no weakness. [tool]
- Q3, 6...Nxd5 7.e4 Nxc3 8.bxc3: he has a centre pawn and a weak c-pawn. Plans: ...Be7, castle, ...Nd7-c5 and ...Qc7 (Crew12 -
  gogotaniye) / ...e5 at once / ...Bc5. Tempting mistake: ...Nc6, developing into a trade that wrecks your pawns. [tool]
- Q4, 6.Qxd4 exd5 7.e4 Nc6 8.Bb5: take on e4 and let the queens go; ...Bd7 costs you. [reach]
- Rule: every capture picks a structure. Pick the one whose plan you know.

**3. Your isolated pawn: get ...d4 in** (level 1)
- Start: ... 5.cxd5 cxd4 6.Qxd4 exd5 7.Bg5 Be7 8.e3 Nc6 9.Qd1 O-O 10.Be2. Q1: the pawn is on its own. What do you want to do with it, and
  which pieces help?
- Plans: ...Qb6, hitting b2 and backing ...d4 (scores best between people) / ...Be6 and a rook to d8 or c8 / ...h6, asking the bishop first /
  ...Ne4, using the square the pawn gives you to trade the pinning bishop. The first three are equal, the last just behind. [tool]
- Tempting mistake: the same ...Ne4 a move earlier, before castling: he trades on e7 and wins the pawn. [tool]
- Q2: a position where ...d4 is on (choose from puzzles [NQP25](https://lichess.org/training/NQP25),
  [UMpDH](https://lichess.org/training/UMpDH), [mLGgu](https://lichess.org/training/mLGgu)). Q3: he offers a trade. Which one
  would you refuse?
- Model: Gharibyan-Kantor and Haimovich-Kobo. The warning: Karpov-Spassky 1979.
- Rule: count what stops ...d4, then remove one of them each move.

**4. The waiting war** (level 2)
- Start: S 4.Nf3 c5 5.e3. Q1: nobody has to take. What useful move can you make while White decides?
- Plans: ...a6 / ...Nc6 and castle / ...cxd4 exd4, then play against his centre. All three are fine; so is ...dxc4. [tool]
- Q2, 5...a6 6.Bd3: now ...dxc4 and ...b5: he has moved the bishop twice. The best moment, though other moves don't lose. [tool]
- Q3, 6.cxd5 exd5 7.Bd3: ...c4 for space, or ...Nc6 and keep the tension? Equal. [tool]
- Q4, after 7.Be2 Nc6 and dxc5 Bxc5: an isolated pawn with all your pieces aimed at his king (Haimovich-Kobo).
- Tempting mistake: ...b5 before taking on c4. cxb5 wins a pawn. [tool]
- Rule: take on c4 after his bishop has moved, not before.

### Group B: 4.Bg5 dxc4

**5. A pin is only as strong as the bishop** (sharp, level 1)
- Start: S 4.Bg5 dxc4 5.e4. Q1: White has the centre. How do you make him prove it?
- Plans: ...b5 / ...c5 / ...Bb4 / ...Be7, the quiet one. All are good. [tool] Say plainly that ...b5 needs knowledge and ...c5 is easier.
- Q2, 5...b5 6.e5: ...h6! Tempting mistakes: ...Be7 and ...Nd5, which lose a piece and the queen. [tool]
- Q3, 7.Bh4 g5 8.Bg3: ...Nd5! One in six plays ...b4, one attack too many. [tool] Then: what is your plan with a pawn more and a loose
  king? (Cresswell-FeegLood)
- Q4, 7.exf6 hxg5 8.fxg7 Bxg7 9.Nxb5: two bishops, an open h-file, a pawn on c4. ...Nc6 is best, ...Bb7 good, ...c6 the slow one. [tool]
- Why it works here and not in the Botvinnik Semi-Slav: no white knight on f3, so no Nxg5.
- Practice: the same greed against 4.Bf4 dxc4 5.e4 Bb4 6.Bxc4 Nxe4. [reach]
- Rule: when he pins you with nothing to back it up, chase the bishop.

**6. He took the pawn: go for e4** (sharp, level 2)
- Start: S 4.Bg5 dxc4 5.e4 b5 6.Nxb5. Q1: his knight has left c3. What has he stopped guarding?
- Plans: ...Bb4+ and ...c5, opening lines (best, and what strong players choose) / ...Bb7 at e4 / ...Be7. [tool]
- Tempting mistake: ...a6 or ...c6, chasing the knight back to c3, where it guards e4 again. [tool]
- Q2, 6...Bb7 7.e5: ...h6! again. ...Qd5?? walks into Nxc7+. [tool]
- Q3, 7.Nc3: ...Be7, and now ...Nxe4 is a threat. Taking on e4 at once loses the queen or a bishop. [tool]
- Q4, 7.f3 c6 8.Nc3 Be7 9.Bxc4: ...Nxe4! wins the pawn back by swapping everything off; almost nobody sees it. [tool]
- Rule: his knight can't take on b5 and guard e4.

**7. White's isolated pawn: stop d5, then trade** (level 1)
- Start: S 4.Bg5 dxc4 5.e3 c5 6.Bxc4 cxd4 7.exd4 Be7 8.Nf3 O-O 9.O-O Nc6 10.a3 (also 10.Re1, 10.Rc1). Q1: what is
  White's one good push, and what do you want off the board?
- Plans: ...b6, ...Bb7 and ...Rc8 (Colovic-Salgado) / ...h6 and ...Nh5 or ...Nd5, to get the bishops off / ...a6 and ...b5, if you know your
  answer to d5 / ...Nb4-d5 when there's no a3.
- Q2, 10.a3 h6 11.Bh4 Nh5 12.Bxe7: take with the knight, so d5 stays covered. Nearly everyone takes with the queen. [reach]
- Q3, from Flear-McShane or Korchnoi-Karpov 1981 g9: the pawn is blocked and pieces are gone. How do you win it?
- Practice: the ...Nxc3 trick that wins a loose bishop on b5 ([u2OjE](https://lichess.org/training/u2OjE)).
- Received wisdom to correct: ...a6 and ...b5 isn't the disaster books suggest *here*.
- Rule: count attackers and defenders of d5 every move, and get the dark-squared bishops off.

**8. Hanging pawns, yours and his** (level 1 or 2; this is where lesson 3 usually ends up)
- Q1, yours: ... 8.e3 Nc6 9.Bb5 O-O 10.Bxc6 bxc6 11.O-O. Plans: ...h6 first, then ...c5 / ...c5 at once, hitting the queen / ...Be6 and a rook
  to c8. Tempting mistake: ...Bg4??, which loses a piece. [tool]
- Q2: a position where ...d4 is on (romaucb-Checkson, move 18). What must be true before you push?
- Q3, his: S 4.Bg5 dxc4 ... 10.a3 h6 11.Bh4 Nd5 12.Bg3 Nxc3 13.bxc3 b6. Plans: ...Rc8 and stop c4 / let c4 come and hit both pawns /
  ...Na5 and the light squares. Has White really got rid of his weakness? [open]
- Rule: side by side they're strong. Ask every move whether ...d4 is on.

### Group C: the Exchange

**9. Your plan in the Carlsbad: choose one** (level 1)
- Start: S 4.cxd5 exd5 5.Bg5 Be7 6.e3 h6 7.Bh4 O-O 8.Bd3 c6 9.Nge2 Nbd7 10.O-O. Q1: you're a little cramped and nothing
  is attacked. What do you want, and what's the first step?
- Plans: ...Ne4 / ...Nh5, trading bishops / ...a5 and ...b5, space first / ...Re8 and then one of these. All equally good [tool], each
  with a won game from this exact position (section 6.1). Weaker: ...c5, a move too early here. [tool]
- Q2, 10...Ne4 11.Bxe7 Qxe7 12.Qc2: ...Ndf6, ...Nd6 or ...Nxc3. A third or more play ...f5: it holds for now, gives away e5, and is the one
  common Carlsbad plan that does badly.
- Q3, 12.Bxe4 dxe4 13.Ng3 Nf6: your pawn is far from home. How do you keep it, and what does it do for you?
- Practice: he takes on e4 with the wrong piece and ...dxe4 Bxe4 Qxe4 wins one ([NZbXS](https://lichess.org/training/NZbXS)).
- Rule: with an early ...h6 his bishop can't run back to f4, so ...Ne4 and ...Nh5 force a trade of some kind.

**10. Hit the centre while his king is in it** (sharp, level 1)
- Start: ... 8.Bd3 c6 9.Qc2. Q1: White hasn't touched his kingside. Quiet move, or something faster?
- Plans: ...c5 / ...Re8 / ...Nbd7. All good; ...c5 is the one nobody considers and the one that scores best between people. [tool]
- Q2, 10.dxc5: ...d4, opening the centre (scores best between people: four in five take with exd4 and you win the pawn back
  with the better pieces) / ...Nc6, with ...Nb4 or ...d4 to follow / ...Nbd7, taking back with the
  knight. Tempting mistake: ...Bxc5, the automatic move: Bxf6 and Nxd5 wins the d-pawn, and four in five at 1800 play it. [tool]
- Q3, sister position 6.Qc2 O-O 7.e3 h6 8.Bh4 Re8 9.Bd3: ...c5 again, with ...Nb4 to come against queen and bishop. [reach]
- What if he castles long? One plan, one line: the centre first.
- Model: Fran4477 - Bllitzer11, nineteen moves.
- Rule: queen and bishop lined up on c2 and d3 are a target for ...Nc6-b4.

**11. White wants f3 and e4** (level 2)
- Start: ... 9.Nge2 Nbd7 10.O-O Re8 11.f3 (10.Qc2 Re8 11.f3 is the same story). Q1: what is he building, and how do you spoil it?
- Plans: ...b5, ...a5 and ...Ba6, trading your bad bishop before e4 comes (best [tool]; Letslolgamer-Yiyi1984) / ...c5, hitting d4 now
  that e3 is weak (Barrish-Petrov, Deze-Tadic) / ...Nf8-e6, let him have e4, trade once and shoot at the centre.
- Q2, 11...Nf8 12.e4: take! Developing with ...Ng6 or ...Be6 lets e5 in. [tool]
- Tempting mistake: ...Nh5, a move too late: he trades and plays e4 at once. [tool: playable, clearly worse]
- Rule: when a pawn leaves f2, look at e3 and d4. When e4 comes, take.

**12. The minority attack: before b5** (level 2)
- Start: ... 9.Nf3 Ne4 10.Bxe7 Qxe7 11.Qc2 Re8 12.O-O Bf5 13.Rab1 Nd7 14.b4, straight from the player's own line. Q1: what does b5 do to
  you, and what do you do first?
- Plans: ...Nxc3, bishops off, ...a6 and ...b5, then a knight to c4 (shuriks91 - yhm250903) / ...Nb6, heading for c4, or c8 and d6 / ...a6, so
  the a-pawns go / ...b5 at once. All equally good. [tool]
- Q2: he has played e4 or a4 against your ...b5 chain. Which knight move holds it? (choose from the model games)
- Tempting mistake: to be found with `ask try` at a later move; Donner-Hort is the picture (...b5 when his knight reaches c5 first).
- Rule: the square you're playing for is c4. Ask of each move: does it get a knight there?

**13. The minority attack: after b5** (level 2)
- Start: ... 9.Nge2 Nbd7 10.O-O Nh5 11.Bxe7 Qxe7 12.Rb1 a5 13.a3 Re8 14.b4 axb4 15.axb4 Nhf6 16.b5, the player's own line. Q1: b5 has
  landed. Something of yours will be weak. Which weakness do you choose?
- Plans: ...c5!, a weak d-pawn with lively pieces instead of a weak c-pawn with sad ones (bbybyyo1 - Unbroken_Warrior; best, and only one
  in five at 1800 finds it) / ...Ra3, the open a-file first, hitting c3 / ...Nf8 or ...Qd6, let him take on c6 and bring the pieces to the
  king. The others are a little behind. [tool]
- Tempting mistakes: ...cxb5, which opens files for him and leaves d5 alone; ...Nb6 towards c4, right idea, one move too late: bxc6 comes
  first. [tool]
- Q2, with the a-pawns still on (Zakhartsov-Alekseev 2021, `2r1r1k1/1p1n1p1p/p1pnq1p1/1P1p4/P2P4/3BPN1P/Q4PP1/1R3RK1 b - - 0 21`): which pawn
  takes? ...axb5 first, then ...c5. ...c5 at once is the bigger mistake, because bxa6 comes first; ...cxb5 leaves d5 alone. The order
  matters. [tool]
- Q3: the ending with only c6 weak (Kuzubov-Sargsyan 2021, `r7/1p2kpp1/p1p1r2p/1P1p4/P2P4/4P2P/2R2PP1/5RK1 b - - 0 23`). Where do the rook
  and king go, and why ...h5? The ending is level [tool]: the king comes to d7 beside c6, the rook goes behind his pawns on a2.
- Rule: trade the a-pawns, then ...c5. If c6 has to be weak, defend it with a piece that also does something else.

**Plan maps for `chapter.json`:** (1) Carlsbad after 9.Nge2 Nbd7 10.O-O, (2) your isolated pawn after 8.e3 Nc6, with the arrow to the hanging
pawns, (3) White's isolated pawn after 9.O-O Nc6.

---

## 8. Gaps and cautions

- Reddit, Chess Stack Exchange, lichess forum and study pages, Modern-Chess, 365chess and chessgames refuse automated reading
  here. Where I cite one of them I only saw a search excerpt, and it says so.
- Several search results were scans of copyrighted books. I didn't open them.
- The deeper search disagrees with `reach.json` in places (9.Qc2 c5 is the clearest: fine, not best). Use `ask try` for every plan.
- Section 2 compares what people did, not what is true in one position. Plans that worked got carried out, so they look a bit
  better than they are.
- 5.e4 b5 has very little written about it and few games. Lessons 5 and 6 rest on the tools.
