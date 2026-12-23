# Sacrifices that last: a pawn, or a rook for a knight
group: structures
order: 4
side: black
names: exchange sacrifice (...Rxc3, ...Rxf3, ...Rxe3), positional sacrifice, pawn sacrifice, compensation, colour complex
blurb: You give a pawn, or a rook for a knight, and nothing comes back at once. When that's a good deal, when to keep your rook, how to play afterwards, and what to do when White does it to you.

## In a minute

Some sacrifices win by force. These don't. You give a pawn, or a rook for a knight or a bishop (that's called the exchange), and then you simply play on. So what you get has to last. An attack can run out. A good square, broken pawns and a colour nobody guards stay on the board.

Four questions before you give anything:

- **What is that piece holding?** You don't take a knight for the knight. You take it for what falls next.
- **What takes back?** A pawn leaves a hole behind. A piece often leaves nothing.
- **What will White's extra rook do?** With no open file [it's a spectator](https://lichess.org/study/h3ccaYFE/WnmImhnb). With open files and no queens [it eats you alive](https://lichess.org/study/h3ccaYFE/N2WPw9r8).
- **What will you attack?** Name it before you start.

Then make [two columns](https://lichess.org/study/h3ccaYFE/5OOguTH3), what you have and what White has. Yours is longer, and White can't take any of it away quickly? Play it.

## The knight on c3

In the Dragon your rook looks down the c-file at this knight, and it often holds more than any other white piece. Look at it again when White's f-pawn runs past e4, and when White castles long.

```board One knight holds the whole middle
fen: 2rq1rk1/pp1bppbp/3p1np1/4nP2/3NP3/2N1B3/PPP1B1PP/R2Q1R1K b - - 4 13
arrows: c8c3 green, f6e4 green, c3e4 red
squares: e4 yellow
line: 13...Rxc3 {White's f-pawn has gone past, so nobody else guards e4.} 14.bxc3 Nxe4 {One pawn, and the knight looks at c3 as well.} 15.Bd3 Nxc3 {Two, with a hit on the queen.} 16.Qd2 Nxd3 {The bishop that looked at your king goes.} 17.Qxd3 Qc7 {She guards the knight. Next comes ...Rc8, against c2.}
text: No check, and nothing hangs. But count the guards of e4: there's only one, and your rook can take it. Your column afterwards: two pawns, two bishops, and weak white pawns on a2 and c2. White's: a rook for a knight, and the b-file for it.
```

```board White has castled long: same knight, another job
fen: r1r3k1/pp2ppbp/3pbnp1/q7/3BP1PP/2N2P2/PPPQ4/1K1R1B1R b - - 0 14
arrows: c8c3 green, a5a2 green, e6a2 green
squares: a2 yellow
line: 14...Rxc3 15.Qxc3 {Only the queen can take. After the pawn or the bishop, ...Qxa2+ and ...Qa1 is mate.} Qxa2+ 16.Kc1 Qa1+ {First drag the king out. The natural 16...Rc8 lets White offer the queens with 17.Qa3, and your attack is gone.} 17.Kd2 Qa4 {Now ...Nxe4+ is the threat: after fxe4 you take on d4.} 18.Ke1 Rc8 {With a hit on the queen, and White's rooks still have no open file.}
text: Here the f-pawn guards e4 too, so that pawn isn't the point. What else does the knight hold? a2, and behind it the king. You get only one pawn for the exchange. But White's king ends up in the middle, with the queens still on.
```

```board White has castled short: now it fails
fen: r1r3k1/pp2ppbp/3pbnp1/q7/3BP3/2N2P2/PPPQB1PP/3R1RK1 b - - 0 14
arrows: d4c3 red, c3a5 red, a5b4 green
squares: c3 yellow
line: 14...Rxc3 15.Bxc3 {The bishop takes back, and your queen is hit.} Qc7 {After 15...Qxa2 16.Ra1 she's lost. This time it wasn't check.} 16.Bd4 {White has a rook for a knight, and not one broken pawn.}
text: Almost the same Dragon. But the f-pawn guards e4, the bishop on d4 can take back, and a2 is only a pawn. Nothing falls, so there's nothing to buy. Play 14...Qb4, which looks at b2 and d4, and after 15.b3 go on with ...Nh5.
```

Two more reasons to keep the rook. **White's queen can take back and stands well:** in [one Maroczy](#/guide/tactics-you-play) she goes on to b4 and holds everything, so hit the knight a second time first. And **the queens are about to come off:** in an ending the extra rook finds its files.

## The knight on f3

Once the f-file is open, your other rook can do the same. When it sees a knight on f3, ask what that knight is holding.

```board The pawn on d4 has two guards. Take one
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 6.e5 a6 7.h3 Nc6 8.Nc3 f6 9.exf6 Nxf6 10.Bd3 O-O 11.O-O Nh5 12.Bc2
arrows: f8f3 green, c6d4 green, g7d4 green, f3d4 red
squares: d4 yellow
line: 12...Rxf3 {One guard goes, and the other has to leave to take back.} 13.Qxf3 Nxd4 {The pawn falls, with a hit on the queen.} 14.Qd1 e5 {Two pawns side by side in the centre, both yours.} 15.Bb3 Be6 16.Be3 Nxb3 17.Qxb3 Qd7 {The threat is ...d4. If a rook comes to c1 or d1 now, that push wins a piece.}
text: The Alapin wall, and your f-pawn has opened the file. You hit d4 twice and White guards it twice, so 12...Nxd4 only loses a knight. With the rook you get a pawn, the whole centre and two bishops for the exchange. If you'd rather keep everything, 12...Nf4 is good as well.
```

Sindarov did it [in the World Championship 2026](#/guide/queen-d4), for the same reason: White's knight was holding d4.

## The dark bishop

```board Carlsen buys a colour
moves: 1.c4 g6 2.Nc3 c5 3.Nf3 Bg7 4.e3 Nf6 5.d4 cxd4 6.exd4 O-O 7.d5 e6 8.Be2 exd5 9.cxd5 d6 10.h3 Re8 11.O-O Nbd7 12.Be3
arrows: e8e3 green, d7c5 blue
squares: e3 yellow, c5 yellow
line: 12...Rxe3 {White's dark bishop goes. Now no bishop can meet yours on g7.} 13.fxe3 Qe7 {And there's a target that no pawn can guard.} 14.Kh2 Nc5 15.Qd2 Bd7 16.Bd3 Re8 {Queen and rook look at e3, and ...Bh6 can come as well.}
text: Niemann - Carlsen, 2022. White's e-pawn went long ago, so when the f-pawn takes back, e3 is weak for good. You don't have to do this: 12...Nc5 is just as good. But see what the rook buys. It isn't an attack, and it won't run out.
```

Against Fedoseev he gave [a pawn and a rook for that bishop](https://lichess.org/study/T3ixjwmg/Ca5TbP8a). White's pawns all stood on light squares, so nothing could fight for the dark ones again.

## A pawn for a square, a line or time

```board The pawn that hits you has let go of d4
fen: r1bq1rk1/1p3pbp/p1np1np1/3Pp3/P3P3/2N2N1P/1P2BPP1/R1BQ1K1R b - - 0 11
arrows: d5c6 red, c6d4 green, g7d4 blue
squares: d4 yellow, c5 yellow
line: 11...Nd4 12.Nxd4 exd4 13.Qxd4 {A pawn for White.} Nd7 {Your own e-pawn was the lid on your g7-bishop. Now it's gone, and the bishop hits the queen.} 14.Qb4 Nc5 {The best square on the board, and White's rook is still stuck on h1.}
text: White has just pushed the d-pawn at your knight. Most people go back to e7. Then White plays a5, brings a knight to c4, and you're squeezed. Look at the square the pawn has left.
```

- **For a line.** If a pawn stands in your best piece's way, [it isn't worth a pawn](https://lichess.org/study/kNn68T8l/i0AYXTc0). In [this Grand Prix](#/lesson/finding-plans-04-the-piece-without-a-job) you can give one with ...c4 and then play ...c5, only to let the b7-bishop out.
- **For time.** A pawn is cheap when White's king stands where the lines open and the rest of White's army is at home. Then every move of yours has to hit something. The models are [White's king on c1](#/guide/dragon-attack) and [the early queen on d4](#/guide/queen-d4).

## Afterwards

- **First a calm move.** Guard what's loose and bring your last piece, like ...Qc7 on the first board. Then go for pawns.
- **Don't hurry to win it back.** A knight that nobody can chase may be [better than the rook](https://lichess.org/study/h3ccaYFE/5OOguTH3) you could take with it.
- **Keep the queens on** if you're after the king, or if you've bought time. With a square you can do without them: in [the Maroczy](#/guide/maroczy) a knight on c5 makes up for a pawn even in an ending.
- **Find a target.** What you've bought keeps you safe. [To win, you need something to hit](https://lichess.org/study/h3ccaYFE/TXAYV179).

## When White does it to you

```board Your e-pawn is the lid on the file
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.h3 Nf6 5.d3 O-O 6.Be2 Nc6 7.O-O e5 8.Re1 d5 9.Nbd2 Qc7 10.Qc2 a5 11.a4 h6 12.Bf1 Be6 13.exd5 Nxd5 14.Nc4
arrows: a8d8 green, d8d3 green, e1e6 red
squares: e5 yellow, d3 yellow
line: 14...Nf4 {It looks like the start of an attack.} 15.Bxf4 exf4 {The lid is off, and White's rook sees your bishop.} 16.Rxe6 fxe6 17.Qe2 {You're a rook for a bishop up. But your light bishop is gone, White's isn't, and e6 and g6 are weak.}
text: You're better, because d3 is weak and a rook on d8 will look at it. That's your trainer's move. 14...Nf4 wins material and throws the rest away: White gives a rook and gets the light squares.
```

- **Your c6-knight has a job too.** It holds e5 and d4. Nigel Short [gave a rook for it in 2003](https://lichess.org/V9IXct6Y/black#32), and took both pawns.
- **Watch f6 in the Dragon.** White plays f5-f6 and even gives a rook there, only to be rid of your g7-bishop. Then Nd5 comes. [At fifteen Petrosian lost in nineteen moves like that](https://lichess.org/study/T3ixjwmg/utD9f5DK).
- **Give something back.** When you have the material and White has all the play, a pawn or the exchange [for something you can name](#/guide/gambits-and-odd) is a fair price.

## What people mix up

- **"I'm attacking, so I may give something."** Aronian gave Caruana the exchange for an attack. It was over in a few moves, and [he was simply behind](https://lichess.org/study/h3ccaYFE/dcD3fC6h).
- **"It has to be sound."** Kasparov's exchange against Karpov in 1990 was [not quite enough](https://lichess.org/study/h3ccaYFE/4lwEgjRr), says one teacher. But all his pieces played, and White had to be careful for twenty moves. Ask [whose next moves are easy](https://lichess.org/study/czruExb6/bQgKPCp3).
- **"You only do it to attack."** Petrosian once put a rook where it could be taken, because White's centre was about to roll. His knight got d5, the pawns stopped, and White's rooks [had nothing to look at](https://lichess.org/study/h3ccaYFE/YNI3sgTZ).

## Games to play through

- [Verdik - avsokol, 2025](https://lichess.org/game/Z5ly2VX3/black#25): the first board. In [this game](https://lichess.org/game/cH2lCluZ/black#29) the pawns look different and the idea is the same.
- [hajeko - gmcyborek, 2025](https://lichess.org/game/M9tS8WnA/black#27): the second board. Black takes on g4 before he brings the rook.
- [Niemann - Carlsen, 2022](https://lichess.org/H9pt34ZP/black#23): the board with the rook on e3, to the end.
- [Navara - Erigaisi, 2022](https://lichess.org/onvDcL2L/black#39): a Dragon. Black puts a rook where White's dark bishop can take it, and then his own bishop eats on b2.
- [Carlsen - Aronian, 2011](https://lichess.org/r4HWCsZI/black#23): Black gives the exchange twice, the second time for the bishop from g2, and his own light bishop rules.

## Sources

- [NoseKnowsAll's Lichess study on giving the exchange](https://lichess.org/study/h3ccaYFE/5OOguTH3): the two columns, and good and bad examples
- [NoseKnowsAll on bishops and colours](https://lichess.org/study/T3ixjwmg/Ca5TbP8a): buying a colour
- [US Chess on the 2026 title match](https://lichess.org/study/czruExb6/bQgKPCp3): why a level position can be easy for one side
- [Chris Ward: a positional Dragon](https://en.chessbase.com/post/the-monthly-dragon-a-positional-dragon): the rook takes on c3 when White's pawns have run ahead
