# The Alapin and other c3 systems
group: openings
order: 5
chapters: alapin
side: black
names: c3 Sicilian, pawn chain (d4 and e5), isolated queen's pawn (IQP), isolated pawn couple, hanging pawns
blurb: White plays c3 to get pawns on d4 and e4. After that it's all about one pawn, the one on d4: which kind it is, whether it can move, and who guards it.

## In a minute

White plays c3 so that ...cxd4 can be answered with cxd4. It works: White gets two pawns in the middle. But look at what it cost. The
c-pawn is gone, and the e-pawn will soon stand on e5 or leave the board, so **no pawn is left to guard d4**. Nearly every plan in
these games, yours and White's, is about that pawn.

It comes in three kinds:

- **The wall.** Pawns on d4 and e5 against yours on d5. The d4-pawn can't move, so it's a fixed target.
- **The lonely pawn.** White has d4 and no neighbour. It's a target and a threat at once, because White wants to push it to d5.
- **The pair.** You've taken a knight on c3, and White has pawns on c3 and d4. They're strong if the c-pawn gets to c4, and weak if it never does.

So ask three things, in this order: **Which d4-pawn is it? Can it move? Who guards it?**

You get here in two ways, through 2.Nf3 g6 3.c3 and through 2.c3 at once, and the same three pictures come out of both.

## The big centre, before it sets

```board Two pawns in the middle, and nobody behind them
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4
arrows: d7d5 green, g8f6 blue
squares: e4 yellow
line: 5...d5 {White has to decide today: push, take, or guard.} 6.e5 {Most people push. Now it's the wall.} Bg4 7.Be2 Nc6 8.O-O e6 9.Nc3 Nge7
text: Nothing guards e4 yet: the knight is on b1 and the bishop on f1. Hit it now, and White has to commit a pawn. Wait two moves, and Nc3 has come.
```

- **...d5** makes White choose a structure at once. **...Nf6** hits e4 with a piece and goes to e4 or d5 when White pushes. Setting up with
  ...d6 or ...Nc6 first and hitting later is sound too, but it gives White the set-up they wanted: Nc3, Be3, h3 and Bd3.
- **The move to unlearn is ...e6.** It locks in your c8-bishop, hits nothing, and White's h-pawn starts walking to h5.
- **If White guards e4 with Nc3, take it.** After ...dxe4 and Nxe4 White has the lonely pawn already. Bring your pieces out so that one of them
  can land on d5, and don't put the bishop on g4 before you've castled: Bc4 and a knight check are waiting.

## The wall: d4 and e5 against your d5

Most of your games go this way. It looks like a French Advance, with three differences:

- **Your c-pawn is gone.** You can't hit d4 with ...c5, so **...f6 is your only pawn break**. In return the c-file is open for your rooks.
- **Your light bishop isn't locked in yet.** So ...e6 waits until it's out.
- **Your dark bishop stands on g7, behind e5.** It looks asleep. It's the piece that makes ...f6 work.

### Where your pieces go

```board What it looks like when everybody has arrived
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 6.e5 a6 7.Nc3 Nc6 8.Be3 Bg4 9.Be2 e6 10.O-O Nh6 11.h3 Bxf3 12.Bxf3 Nf5 13.Qd2 O-O 14.Rad1
arrows: c6d4 green, f5d4 green, f7f6 green
squares: d4 yellow, e5 yellow
line: 14...f6 {d4 is the only guard of e5, and d4 itself is under fire.} 15.exf6 Qxf6 {Queen, bishop and both knights look at d4.} 16.Ne2 Nd6 {On its way to c4 or e4.} 17.Bg5 Qf7 18.Rfe1 Rae8
text: Both knights hit d4. The light bishop has gone for the knight that guarded both white pawns. Your g7-bishop waits for the f-pawn to move.
```

- **One knight to c6.** It hits d4 and e5 together, so it's the piece White most wants to remove with Bb5. That's what ...a6 is for.
- **The light bishop to g4**, and then usually off the board. The knight on f3 guards both pawns of the wall, and you can take it.
- **The other knight to f5**, through h6, or through e7 once ...e6 is in. It hits d4, and no pawn chases it unless White plays g4.
- **The queen stays on d8 for a while.** She guards d5. On b6 she'd hit b2 and d4, but a knight on c3 could take on d5.
- **Rooks to c8 and f8.** White has no c-pawn, so c2 and c4 are ways in, and the f-file opens after ...f6.

### When ...Bg4 is right

The point isn't the pin. The point is to take a guard of d4 and e5 that White can't replace.

- **Yes**, when White's other knight is already on c3: nobody can take back on f3 and guard d4 the way a knight does.
- **Less so**, when that knight is still on b1: it comes to d2 and takes over. You can still do it, and follow with ...f6 while the pin helps.
- **Look at b7 and f7 first.** When the bishop leaves c8, Qb3 hits b7, and d5 too if a knight stands on c3. With a white bishop on c4 or b3, Bxf7+ and a knight check win your bishop.
- **After h3, take.** If you step back to f5, White gains more time with g4.

### When ...f6 is right

You let White build something on e5, and then you knock it down. Four things to look at first:

- **Is e5 guarded no more often than you attack it?** You have the knight on c6, the pawn, and the g7-bishop behind it.
- **Is e6 safe?** Once the f-pawn has moved, nothing but a piece guards e6. It's safe if your bishop is still on c8, if your knight on f5 stands in the way of a bishop on g4, or if White's own pawn stands on g4.
- **Can White answer with f4?** Not while a knight on f3 stands in front of the pawn.
- **Is White ready for an open e-file?** A king on e1, or no rook on e1, means no.

```board The same push, and this time it loses
fen: 2r2rk1/1p3pbp/pqn1p1p1/3pP3/3P2B1/1N2Q2P/PP3PP1/1R3RK1 b - - 2 17
arrows: g4e6 red, a6a5 green, c8c7 green
squares: e6 red
line: 17...f6 {It looks like the same idea.} 18.Bxe6+ {Check, and the rook on c8 hangs as well.}
text: From Ceres - Bogdan, 2018. Your knight has been traded, so nothing stands between White's bishop and e6. Here you leave the wall alone and use the c-file: ...a5, or a rook to c7 and the other one behind it.
```

When White takes on f6, take back with a piece. **...Nxf6** gives your worst knight its best square. **...Qxf6** offers the queens and leaves d4 short of a guard.
The e-pawn is the wrong one: it leaves holes on e6 and d6. And if you take on e5, look at your own d5 at once, because the d-file has opened.

### Nothing is hanging. What now?

In the first board of this section you have four real plans:

- **...f6**, when e5 has just one guard left.
- **The c-file**: ...Rc8 first, then ...Na5-c4, and double on the file. Choose it when White has spent moves on the kingside. If the knight leaves c6 too early, d4 is free again and Bg5 comes with a hit on your queen.
- **...Nxe3 and then ...f6.** It takes the bishop that holds d4 and the dark squares. White's f-pawn lands on e3 and guards d4 again, but nobody guards White's dark squares now.
- **Offer the queens** with ...Qa5. White has more room, and room is worth an attack, not an ending. The weak pawn stays.

Most people play ...b5 here. It isn't bad. It just has nothing to hit.

### What White wants, and how you see it coming

- **Bb5, take on c6, and a knight to c5.** The sign: your knight is on c6 and you haven't played ...a6.
- **The h-pawn to h5.** The sign: you've played ...e6 with the bishop still on c8, and nothing of yours looks at the kingside.
- **g4, to chase your piece from f5.** It has a price: White's king gets draughty, and f4 is a hole.
- **A knight to h4 or e1, and then f4.** The sign: your queen doesn't see h4 any more.
- **A bishop to g4, against e6.** The sign: your light bishop is gone and you're about to play ...f6.

### Trades and endings

- **Good for you**: your light bishop for the knight on f3, the light bishops, and above all the queens.
- **Often good**: your knight on f5 for the bishop on e3. You remove a guard of d4, and give it a pawn on e3 instead.
- **Bad for you**: your knight on c6 for White's bishop on b5, and the dark bishops while the pawn is on e5.
- **The ending to aim for**: queens off, a knight on f5 or e4, a rook on the c-file, and White tied to d4. **The one to avoid**: a white knight on e5 or c5 that you can't chase, or your light bishop still on c8.

## The lonely pawn: d4 and nothing beside it

White wants open lines, a knight on e5, and above all the push d4-d5, which swaps the weakness off and opens the board for the better pieces. Time is
against White, because the pawn only gets weaker as pieces come off. **Stop it, trade, attack**, in that order:

- **Stop it.** Put a piece on d5, best a knight: no pawn can chase it. A second one that can take over makes it last.
- **Trade the small pieces.** Every trade takes an attacker away and leaves the pawn where it was. With all of them on the board White is happy; with two each or fewer, you are.
- **Attack it**, with queen and rooks still on. If they all come off, White's king guards the pawn, and it's often a draw.

```board A knight on d5, and another one ready
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 6.exd5 Nf6 7.Bb5+ Nbd7 8.Nc3 O-O 9.O-O Nb6 10.Re1 Nbxd5 11.Bg5
arrows: c8e6 green, a8c8 green, d4d5 red, b5c4 red
squares: d5 yellow
line: 11...Be6 {A second guard for d5.} 12.Ba4 Rc8 13.Bb3 Nxc3 {Now that something else is ready for the square.} 14.bxc3 Bd5 15.Qd3 b5
text: You didn't hurry to win the pawn back: ...Nf6, castle, ...Nb6, and it fell by itself. Now the bishop goes to e6, behind the knight. White would love to chase the knight away and push.
```

- **Win d5 back with a knight, not with the queen.** After ...Qxd5 White's Nc3 gains a move. The pawn can't run away.
- **Your Dragon bishop is already on the right square**, looking at d4 from the first move. The price is that e7 and f7 can be hit, down the e-file and along the diagonal from b3.
- **Don't give your light bishop for the knight on f3 just because trades are good.** On e6 it holds d5. Take on f3 when d4 falls at once.
- **In the ending your king walks to d5** and White never gets rid of the weak pawn. White's best hope is an active rook, so be glad to trade rooks then.

```board Block it, trade, and walk the king in
fen: r1b1r1k1/pp2qpbp/1n4p1/8/3P4/3QBN2/PP2BPPP/R4RK1 b - - 5 15
arrows: b6d5 green, c8f5 blue
squares: d5 yellow
text: From Kveinys - Malakhov, 2000. The knight goes to d5 first. In the game the minor pieces came off one after the other, Black's king walked to d5, and d4 fell.
```

## The pair: pawns on c3 and d4

After 6.exd5 Nf6 7.Nc3 Nxd5 8.Bc4 Nxc3 9.bxc3 White's pawn has a neighbour again. The fight has one subject: **does c3-c4 come?** If it does, with White's pieces
behind it, the two pawns take c5, d5, b5 and e5 from you. If it doesn't, c3 is weak and c4 is a hole on your half-open file.

```board First stop the c-pawn
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 6.exd5 Nf6 7.Nc3 Nxd5 8.Bc4 Nxc3 9.bxc3
arrows: d8c7 green, b8c6 blue, c6a5 blue, a5c4 blue
squares: c4 yellow
line: 9...Qc7 {Hits the bishop on c4 and looks at c3.} 10.Qb3 O-O 11.O-O Nc6 12.Bd3 Be6 {Gains a move on the queen, and heads for d5.}
text: The queen comes to c7 with a hit on the bishop. After that a knight goes to a5 and c4, and a bishop to e6 or d5. A knight that sits on c4 is what you're playing for.
```

- While White's bishop is on c4, forget ...Bg4: Bxf7+, a knight check on g5, and the queen takes your bishop.
- **Trade on c3 only when you can stop the pawn that takes back.** If you already hold d5 and trade without a follow-up, you've just mended White's pawns.

## 2.c3 Nf6: your knight is in the middle already

After 3.e5 Nd5 White has room and a pawn on e5 that you can hit at once. Your knight stands on d5, and the only pawn that can chase it is the one that wanted to support d4. You have three jobs:

- **Hit e5 with ...d6.** Until it goes, it takes f6 and d6 away from you. This move on time is the difference between free piece play and suffering.
- **Bring ...Nc6 with a hit on d4**, and then decide where the d5-knight lives.
- **Find the light bishop a square**: g4 or f5 before ...e6, or e6 to trade it for a white bishop on b3.

```board Before a quiet move, ask what e5-e6 does
moves: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4 5.cxd4 d6 6.Nf3 Nc6 7.Bc4 Nb6 8.Bb3
arrows: d6e5 green, e5e6 red, b3f7 red, f3g5 red
squares: e6 red, f7 red
line: 8...dxe5 {Take the pawn that could do the damage.} 9.dxe5 Qxd1+ 10.Bxd1 g6 11.O-O Bg7 12.Re1 O-O 13.Nc3 Bg4
text: White has one real trick, and it's a pawn move. On e6 the pawn tears your king open, because the bishop stands behind it. With the bishop on b5 there's nothing behind it, and you have time.
```

- **...Bg4 fails here too.** 8...Bg4 9.Bxf7+ Kxf7 10.Ng5+, and the queen takes your bishop. Before every ...Bg4, look at f7.
- **If White takes on f7 at once**, on move eight, it's a bluff, but you have to know it: ...Kxf7, and after the knight check ...Kg8. Meet Qf3 with ...Qe8 and then ...g6.
- **If White leaves your pawn on d4** and plays 5.Nf3, look at what that pawn is blocking before you take on c3:

```board A free pawn?
moves: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4 5.Nf3
arrows: d1d5 red, d4c3 green, b8c6 blue
squares: d4 yellow, d5 yellow
line: 5...dxc3 {The pawn was the only thing between White's queen and your knight.} 6.Qxd5
text: The pawn on d4 stands between White's queen and your knight on d5. Develop with ...Nc6 instead, and let White spend a move on taking it.
```

White's long plan here is often an ending: trade pieces, and win with the queenside majority. So a queen trade alone doesn't make you level. Your majority is on the other side: king to the centre first, then the e- and f-pawns.

## What people mix up

- **"My Dragon bishop is blocked, so the opening has failed."** That bishop is why e5 needs guards, and why ...f6 works. It sleeps until then.
- **"Attack the base of the chain, so ...f6 must be wrong."** In the French you hit the base with ...c5. Your c-pawn has gone, so e5 is the end you can reach.
- **"...e6 is always solid."** With the bishop still on c8 it's a wall in front of your own piece.
- **"A lonely pawn is weak."** On a full board it's strong. Count the small pieces, and look at the square in front of it.
- **"I only defend here."** You have one active job in each picture: ...f6 against the wall, a piece on d5 against the lonely pawn, stopping c4 against the pair. The feeling comes from waiting.

## Where teachers disagree

- **...Bg7 first, or 3...d5 at once?** Some don't want the bishop on g7 so early, because White gets the wall. Others are happy with it. It works as long as you know what to do with a closed bishop.
- **...f6 early or late?** Early, while the bishop on c8 still guards e6. Or late, when the knight is on f5 and a rook stands on f8. If ...Bg4 is on, play that first. If h3 has stopped it, break at once.
- **...Nb6 against Bc4, or leave the knight on d5?** Moving it gains a move on the bishop and leaves the centre. ...e6 keeps it there and shuts the c8-bishop in for a while. Both are sound.

## Games to play through

- [Vykouk - Straka, 2020](https://lichess.org/jdArUa33): the whole plan against the wall. The bishop takes on f3, the knight comes to f5, then ...f6 when d4 is the only guard of e5.
- [Ceres - Bogdan, 2018](https://lichess.org/pu90WHhA): the other plan, around the wall and down the c-file.
- [Stoyanov - Bogdan, 2017](https://lichess.org/kuRAAbFr): the ending. A bishop tucked away on g8, a rook on the c-file, and d4 falls.
- [Kramnik - Vachier-Lagrave, 2010](https://lichess.org/AKPHmVbH): the warning. White takes on c6 and puts a knight on c5. That's what ...a6 is for.
- [Kveinys - Malakhov, 2000](https://lichess.org/fdMO9Dym): the lonely pawn, blocked and then eaten.
- [Hebden - Anand, 2014](https://lichess.org/6ExDYZOL): the pair. A knight goes to c4, and Black lets the a-pawn go.
- [Karjakin - Carlsen, 2019](https://lichess.org/mpLNtEJj): 2.c3 Nf6, with a pawn taken back later and with a piece.

## Sources

- [Chess Stack Exchange: replies to the c3 Sicilian](https://chess.stackexchange.com/questions/4096/dynamic-not-drawish-response-for-black-against-the-c3-sicilian): this structure, and why to take on d5 with a knight
- [Chess Stack Exchange: the ...f6 break explained](https://chess.stackexchange.com/questions/14134/explain-the-f6-break-in-the-french-defense): what it does and when it's ready
- [Chess.com: playing ...f6 against an advanced centre](https://www.chess.com/forum/view/chess-openings/playing-f6-in-quotadvancequot-pawn-structures): the conditions
- [ChessPub: 3.c3 against the Hyperaccelerated Dragon](https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1193573684/36): strong players on the move order
- [Tal Chess Academy: the isolated queen's pawn](https://www.academiatal.com/en/blog/isolated-queens-pawn): blockade, exchange, attack
- [IllCom's Lichess study](https://lichess.org/study/JYNtexbe/GroDAflp): the set-ups after 3.c3
- [FunnyAnimatorJimTV's Lichess study](https://lichess.org/study/AsIsKPrX/1u9ueKTT): the ideas after 2.c3 and 5.Nf3
