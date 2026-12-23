# Finding a plan when nothing is hanging
group: thinking
order: 1
chapters: finding-plans
side: black
names: prophylaxis (what does White want?), worst-placed piece, schematic thinking (start from the picture), waiting move
blurb: It's your move and nobody is attacking anything. Two quick looks, three questions, and then the move that answers two of them: a way of thinking you can use at the board, shown on your own openings.

## In a minute

A plan is smaller than it sounds: **one thing you'd like to be different in about five moves, and the move that has to come first.** When you get there, you ask again.

Two quick looks, on every move:

- **Is it really quiet?** Checks, loose pieces, two pieces on one line, things that touch. If something rings, calculate. If nothing does, stop looking for tricks.
- **What did White's last move change?** What does it want, and what did it stop guarding?

Three questions, whenever something has changed:

- **What can I attack?** Best of all is a pawn that no pawn can guard.
- **Which of my pieces does the least?** Which square, line or trade would give it something to do?
- **What does White want?** Pass in your head, and let them play their best move.

Then look for **the move that answers two of the three**. Before you play it, [look for White's moves into your half of the board](https://lichess.org/study/3hXzTQFU/7Zyoq67X). There are rarely more than three, and it catches most double attacks.

## The whole round on one board

```board White has just pushed the f-pawn
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.Bc4 Qa5 8.O-O d6 9.h3 O-O 10.Bb3 Bd7 11.f4
arrows: c6d4 green, d7c6 green, f6e4 blue
squares: e4 yellow
line: 11...Nxd4 {The knight that stood in your bishop's way goes off with a trade. After Nf3 it would be too late.} 12.Bxd4 Bc6 {Your laziest piece now looks at White's weakest pawn.} 13.Qd3 Nd7 {The next step: the bishops can be traded, and the knight is on its way to c5.} 14.Bxg7 Kxg7 15.Kh2 Qc5 {She watches e5 and f5, where White's pawns want to go.} 16.Rad1 Rac8 17.Rfe1 b5 {Next is ...b4, and the last guard of e4 has to leave.}
text: Try it yourself before you read on. What did f4 change, what can you attack, which piece does the least, and what does White want?
```

- **What changed?** The pawn wants to go to f5 or e5. But it can never guard e4 again.
- **What can I attack?** So: e4. Only the knight on c3 holds it.
- **What does the least?** The bishop on d7. Your own knight stands on its best square.
- **What does White want?** Your king. And above all Nf3, which keeps the knights on and lets the queen go to e1 and h4.

One trade answers all of it. Compare 11...Rfe8, which looks just as sensible and answers nothing: 12.Nf3 a6 13.Ng5, and two pieces look at the pawn your rook has just left. The [lesson on this position](#/lesson/dragon-attack-02-now-what) goes on from here.

## Is it really quiet?

One alarm alone is often nothing. **Two that meet are a reason to calculate.**

```board Two alarms that meet
fen: r1bq1rk1/5pbp/p1p1p1p1/2p5/P3NP2/1P1P4/1B1PQ1PP/1R3RK1 b - - 0 17
arrows: g7b2 green, d8d4 blue
squares: b2 yellow, g1 yellow
line: 17...Bxb2 {First the trade, then the check. The other way round, 17...Bd4+, blocks the square your queen needs.} 18.Rxb2 Qd4+ {King and rook at once, and nobody guards the rook.} 19.Qe3 Qxb2 20.Nxc5
text: White's bishop has just one guard, and your queen has a check on d4. So forget your plans for a moment and count. A quiet move, 17...Qe7, lets White trade the bishops and go for c5.
```

And the other way round: a line that points at you isn't a threat yet. When White's queen and bishop look at h7, and your king and your f6-knight guard it, White needs g4 and g5 first. That's two moves. Use them for something of your own.

## What did the last move change?

A pawn that moves leaves something behind for good. Look at the squares beside it.

```board What did the f-pawn stop guarding?
moves: 1.e4 c5 2.Nf3 g6 3.g3 Bg7 4.Bg2 Nc6 5.O-O d6 6.d3 Nf6 7.c3 O-O 8.Be3 e5 9.h3 Bd7 10.Nbd2 b5 11.Nh2 a5 12.f4
arrows: f4f5 red, f6h5 green, h5g3 green
squares: g3 yellow
line: 12...Nh5 {Nothing guards g3 any more, so 13.f5 would cost White a pawn.} 13.Qe1 exf4 {Now that she guards it, you take before the pawn goes past.} 14.gxf4 f5 {Your pawn stands on the square White's wanted.} 15.exf5 Rxf5 16.Ne4 Qe7
text: You were about to go on with ...b4. But f5 would shut in your g7-bishop, and g4 and g5 come next, at your king. So this is first. After 12...b4 13.f5 you've won room on the wrong side of the board.
```

White has other moves here, and each one gets a different answer:

- **12.Qe2** changes next to nothing. That's a free move, so use it for your plan: 12...a4, and then a knight to a5 and b3.
- **12.Ng4** offers a trade. If you wait, Bg5 pins the knight that keeps White out of d5. So take, 12...Nxg4 13.hxg4, and then go on with ...a4.
- **If the honest answer is "nothing", believe it.** Don't invent a danger. Carry on.

## What does White want?

Pass, and play White's best move for them. Then you have three answers.

### Stop it, if it hurts and one useful move is enough

```board A harmless-looking push
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.h3 Nf6 5.d3 O-O 6.Be2 Nc6 7.O-O e5 8.Re1 d5 9.Nbd2 Qc7 10.Qc2
arrows: b2b4 red, c2c7 red, a7a5 green
squares: b4 yellow, c6 red
line: 10...a5 {It stops b4, and it takes space. You'd be glad to have it anyway.} 11.a4 h6 {The next one: no knight on g5 when your bishop comes to e6.} 12.Bf1 Be6 13.exd5 Nxd5
text: White wants b4. Your knight could just take that pawn, couldn't it? But the queens stand on one file. Once the c-pawns are gone the knight can't move, and then b5 hits it.
```

### Let it come, if it leads nowhere

```board It looks frightening. Count who's there
moves: 1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3 d6 5.Bb5+ Bd7 6.Bxd7+ Qxd7 7.O-O Nc6 8.d3 e6 9.a3 Nge7 10.Qe1 O-O 11.Qh4
arrows: f4f5 red, c1h6 red, c6d4 green, d4f3 green
squares: c2 yellow
line: 11...Nd4 {It hits c2, and it offers to trade the one piece the attack can't do without.} 12.Qf2 Rac8 13.Be3 Nxf3+ 14.Qxf3 d5 {Now you're the one who pushes.}
text: There's a queen and a knight, and that's all. The rook on a1 and the bishop on c1 haven't moved. So this is a wish, not a threat, and you have a move for yourself. Don't stop it with 11...h6: after 12.f5 exf5 13.Bxh6 the attack is real.
```

### Make it cost something, if you can't stop it

```board The e-pawn will go to e4. What does it guard now?
fen: r1bqrnk1/pp3pp1/2pb1n1p/3p4/3P4/2NBPP1P/PPQ1NBP1/R4RK1 b - - 2 15
arrows: e3e4 red, c6c5 green, c5d4 green
squares: d4 yellow
line: 15...c5 {Hit d4 before the e-pawn leaves it.} 16.e4 cxd4 17.Nxd4 dxe4 18.fxe4 Bc5 {White got e4 in, but no pawn stands beside it.} 19.Nce2 Qe7 {And now it needs looking after.}
text: A pawn and three pieces stand behind e4, so you can't win that count. But on e3 the pawn holds up d4. A useful-looking move such as 15...Bd7 lets White have both: 16.e4 dxe4 17.fxe4, and e5 comes next with a fork.
```

## What can I attack?

- **A pawn that no pawn can guard.** Then pieces have to do it, and a piece that guards isn't attacking you.
- **A square that no pawn can hit**, for a knight. More on that in [good squares and bad pieces](#/guide/piece-play).
- **The pawn that has just stepped up to stop you.** It's closer now, and one of your pawns may reach it.
- **The side White's pieces have left.** If there's no target there, an edge pawn can make one:

```board Everybody has gone to the queenside
moves: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 Be7 6.e3 h6 7.Bh4 O-O 8.Bd3 c6 9.Nf3 Ne4 10.Bxe7 Qxe7 11.Bxe4 dxe4 12.Nd2 Bf5 13.Qc2 Re8 14.O-O Nd7 15.Rab1 Nf6 16.b4 a6 17.a4 Rac8 18.Rfc1
arrows: b4b5 red, h6h5 green, h5h4 green, h4h3 green
squares: f3 yellow, g2 yellow
line: 18...h5 {It attacks nothing yet. It's walking to h3.} 19.b5 axb5 20.axb5 h4 {White should stop it now, with h3. Even then your pawn keeps the knights out of g3.} 21.Qb2 h3 22.g3 {The door is shut, but no pawn and no bishop can cover f3 and g2 now.} c5 {Next, open a file while the king is locked in.} 23.dxc5 Rxc5 24.Ne2 Rd5 25.Nb3 Bg4
text: b5 is coming, and it's slow and far from your king. The danger is that you answer every move over there and never start anything yourself. A tidy move like 18...Bg6 answers no question at all.
```

## Which piece does the least?

```board A bishop behind its own pawns
fen: r1r3k1/1p1bb1pp/2n1p3/1p3p2/2pP1B2/P1P1PB1P/1P1N2P1/2R2RK1 b - - 0 18
arrows: d7e8 green, e8g6 blue, g6d3 blue
squares: d3 yellow, e4 yellow
line: 18...Be8 {Backwards, because the way round your pawns starts there.} 19.Rce1 Rd8 20.Bh2 Bf6 {Three pieces look at d4, so e4 is hard to play.} 21.g4 Bg6 22.Bg3 fxg4 23.hxg4 Bd3 {From behind the pawns to the middle of White's position.}
text: Your pawns on b5, c4, e6 and f5 all stand on the bishop's colour, so it has nothing to look at. The c6-knight seems just as idle, but it holds e4 back: 18...Na5 19.e4, and two moves later it has to come home.
```

- **The test:** take the piece off the board in your mind. If nothing changes, find it a job. If White can suddenly do something, it was working, so leave it alone.
- **Three ways to give it a job:** another square, another line (move the pawn in front of it), or a trade, best of all for the piece that holds White's position together.
- **Which rook?** [Find a good square for both first](https://lichess.org/study/krKC6NO4/h2sVoXG0). The one with nothing to do where it stands is the one to move.

## When nothing needs doing

```board Your d5-pawn keeps two white pieces asleep
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.h3 Nf6 5.d3 O-O 6.Be2 Nc6 7.O-O e5 8.Re1 d5 9.Nbd2
arrows: d8c7 green, c7e5 green, d5c4 blue
squares: c4 yellow, e5 yellow
line: 9...Qc7 {She guards e5 before anybody attacks it.} 10.Bf1 Be6 11.Ng5 Bd7 12.exd5 {White opens the centre, and you're ready.} Nxd5 13.Qb3 Nde7 14.Ngf3 Be6 {White's knight went out and came home. Your bishop hits the queen.}
text: The knight on d2 can't go to c4, and the bishop on e2 looks at its own pawn. Take, 9...dxe4 10.Nxe4 Nxe4 11.dxe4, and that bishop gets to c4. So leave it, and make the small move you'll need later.
```

Waiting is right when **opening the position would help White more than you**, White has no real break coming, and you can say in one sentence what your small move does. It's over the moment White takes. Then rooks go to the open file: here to d8, against d3.

## Start from the picture

No idea where to begin? Let White pass five times. Where do your pieces stand now, and what was in the way? **That comes first.** Naroditsky called it [goal, obstacle, broom](https://lichess.org/study/dSNQO9Uq/TtaF4JiO). Here that's d3, the knight on c4, and ...Nb6.

```board The picture: the pawn on d3 has fallen
moves: 1.e4 c5 2.Nf3 d6 3.c3 Nf6 4.Be2 g6 5.O-O Bg7 6.d3 O-O 7.Nbd2 Nc6 8.a3 a5 9.a4 e5 10.Re1 h6 11.Bf1 Be6 12.Nc4 Qc7 13.h3 d5 14.exd5 Nxd5 15.Bd2 Kh7 16.Qc2 Rfe8 17.g3 Rad8 18.Rad1
arrows: d5b6 green, b6c4 green, c7d7 blue, d8d3 blue
squares: c4 yellow, d3 yellow
line: 18...Nb6 {It asks White's one good piece what it wants.} 19.Na3 Qd7 {Now she's free to go. The file is open, and h3 needs a guard too.}
text: From Lima - Sarana, 2021. For d3 to fall your queen has to leave c7. She can't, because White's c4-knight attacks e5. So the plan starts with that knight. The right move in the wrong order loses a pawn: 18...Qd7 19.Nfxe5.
```

**Check that the picture belongs to this board.** In the Dragon you know ...a6, ...b5 and ...Bb7. But as long as White has a knight on d4 and yours is on c6, ...b5 can run into Nxc6 and Nd5. Compare the knights first.

## Three good moves, and you can't choose

Often there is no one right move. So don't look for it; compare what each one costs.

- **Play the one that every plan needs.**
- **Leave for last what can't be taken back**: a trade, a pawn push.
- **Take the plan where White has the harder job.**

```board Which move do all your plans have in common?
moves: 1.d4 d5 2.Bf4 c5 3.c3 Qb6 4.Qb3 Nc6 5.Nf3 Nf6 6.e3 c4 7.Qc2 Bf5 8.Qc1 e6 9.Nbd2 Be7 10.Be2 O-O 11.O-O h6 12.h3
arrows: f8c8 green, b6d8 blue, b7b5 blue, b2b3 red
squares: c4 yellow
line: 12...Rfc8 {Behind c4 if you push the b-pawn, and on the open file if White plays b3.} 13.Bd1 Qd8 {Now she makes way for the b-pawn.} 14.a4 a6 15.Bc2 Bxc2 16.Qxc2 b5 {The pawns roll, and everything stands behind them.}
text: You'd like ...b5 and ...b4, and you could start with the queen or the pawns. The rook goes to c8 in every version, so it goes first. 12...Ne4 is the one to leave alone: after the trades your bishop has to run, and White gets e4.
```

## When to ask again

- **White has stopped you.** Is it true? [Play your move anyway](https://lichess.org/study/dSNQO9Uq/A2Q3wFpx), in your head. If it is, look at the pawn that did it.
- **The pawns have changed.** A plan belongs to its pawns.
- **The queens have come off.** Now the king goes to the middle and the rooks to open files, and you look at where a rook can get in before you count pawns. [This lesson](#/lesson/finding-plans-07-when-the-queens-come-off) shows it.
- **Something hangs.** A plan can wait a move. A loose pawn can't.

```board White has taken c4 away from your knight
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 6.e5 a6 7.Nc3 Nc6 8.Be3 Bg4 9.Be2 e6 10.O-O Nh6 11.h3 Bxf3 12.Bxf3 Nf5 13.Qd2 O-O 14.Rad1 f6 15.exf6 Qxf6 16.Ne2 Nd6 17.b3
arrows: a6a5 green, a5a4 green, a4b3 green, d6c4 blue
squares: b3 yellow, c4 yellow
line: 17...a5 {The pawn on b3 is in the way, so go and hit it.} 18.Rc1 a4 19.bxa4 Rxa4 {Your rook is in the game, a2 is weak, and no pawn guards c4 now.} 20.Rfd1 Nc4 {There it is, with a hit on the queen.}
text: From d6 the knight was going to c4, and b3 has shut that door. But a pawn that steps up to guard a square comes within reach. Doubling rooks on the c-file is just as good here.
```

## Where to look first in your own openings

- **The Dragon, White castled short:** if f4 has been played, trade on d4 and put the bishop on c6. If not, a rook to c8 and [a knight to c4](#/lesson/dragon-attack-09-knight-to-c4).
- **The Maroczy:** bishop on e6, queen on a5, rook on c8, pawn on a6, [and then ...b5](#/lesson/maroczy-03-nothing-is-happening).
- **The Alapin wall:** [count the guards of e5](#/lesson/alapin-04-nothing-is-hanging). One left: ...f6. More: the c-file.
- **The Morra, a pawn up:** ...a6, rook to c8, queen to a5, [and ...b5](#/lesson/gambits-and-odd-05-a-pawn-up-and-nothing-hanging).
- **The London after ...cxd4 and exd4:** [the b-pawn to b4](#/lesson/london-and-catalan-07-nothing-is-hanging), or a rook to e8 and ...e5.
- **The Queen's Gambit with c6 and d5 against d4 and e3:** one trade, with ...Ne4. Then [let White's first pawn move choose](#/lesson/qgd-09-read-white-first): against f3 hit the centre, against b4 send a knight to c4.

## What goes wrong

- **Drifting.** A row of normal moves, none of them wrong, none with a reason. If you can't say what a move does, it isn't improving anything.
- **A threat that lasts one turn.** On the first board 11...Nh5 looks at g3 and f4. Then 12.g4 sends it home. If a move only works when White misses the answer, it isn't a plan.
- **A break because it's there.** Ask what it hits and what your pawn leaves behind: [when a pawn break works](#/guide/pawn-breaks).
- **Going on as if nothing had happened.** On the London board, put White's knight on e5 instead of playing h3. Now 12...Qd8 is wrong, because 13.Nxc6 bxc6 takes your b-pawn off its file. One white move can spoil one of your plans.

## Where teachers disagree

- **Ask before every move, or only at turning points?** Some want you to name White's best move every time. Others say that you only need to judge when something has changed. That's why the two looks are for every move, and the three questions aren't.
- **"Improve your worst piece."** For many that's the answer to every quiet position. Attila Turzo says it's often not enough: while you tidy up, the other side gets going. Pass first. If White's best move is harmless, tidy up.
- **Wait or act?** Bryan Smith waits only without a good plan, with his pieces on their best squares, and ready for everything White can try. Others wait to make the opponent commit. Ask who gains when the position opens.

## Games to play through

- [firedanceofluna - mr-a7aaaa17a7a, 2025](https://lichess.org/VmGUipXb): the first board. White answers with e5 and e6, and Black doesn't take.
- [Lima - Sarana, 2021](https://lichess.org/broadcast/fide-world-rapid-championship-2021/round-3/4TBX94ye/fiS79aQJ): one target, d3. Black wins it, trades queens on that square and wins the ending. Even a grandmaster misses a loose pawn on the way: look at a4 after 20.Kh2.
- [Mazzilli - Maldonado Gonzales, 2026](https://lichess.org/broadcast/italian-team-championship-2026--group-b/round-7/3qNfTwJH/8rhbmnIO#25): the h-pawn walks while White is busy on the queenside.
- [Meshkovs - Vallejo Pons, 2023](https://lichess.org/broadcast/bundesliga-202324/round-1/OZ0Y15rT/xnCzUmeL#23): White's queen and bishop look at h7, and Black calmly pushes the b-pawn.
- [The King's Indian Attack game, 2026](https://lichess.org/game/zil6huCT): the warning. White plays 12.f4, Black goes on with ...b4, and the f-pawn goes past.

## Sources

- [Three questions, after Jacob Aagaard (Chess Chatter)](https://chesschatter.substack.com/p/these-3-questions-will-help-you-play): where the three questions come from
- [Finding the plan (Chess.com forum)](https://www.chess.com/forum/view/general/finding-the-plan): how a good position drifts away, and when to judge
- [Calm positions without an obvious move (Chess.com forum)](https://www.chess.com/forum/view/game-analysis/how-do-you-find-a-good-move-in-calm-positions-where-there-are-no-obvious-moves-to-play): your question, asked by others
- [Understanding before moving: prophylaxis (ChessBase)](https://en.chessbase.com/post/understanding-before-moving-65-prophylaxis): asking what the other side wants
- [Prophylaxis for lazy players (Chessworld)](https://www.chessworld.net/chessclubs/openingguide/prophylaxis-for-lazy-players.asp): which ideas are worth stopping
- [Attila Turzo: why "improve your worst piece" is often not enough](https://www.chess.com/blog/attilaturzo/why-improve-your-worst-piece-is-often-not-enough): what matters now?
- [Bryan Smith: The Art of Doing Nothing, part four](https://www.chess.com/article/view/the-art-of-doing-nothing-part-four): when to wait
- [Dan Heisman: there's not always a clear best move](https://www.chess.com/blog/danheisman/theres-not-always-a-clear-best-move): choosing among equals
- [The 7Q method](https://www.chess.com/blog/GMAvetik/7q-method-your-roadmap-to-formulating-chess-plans-in-any-position): from an aim back to a move
- [Notes on Naroditsky's lessons (Lichess study)](https://lichess.org/study/dSNQO9Uq/TtaF4JiO): goal, obstacle, and how to sweep it away
