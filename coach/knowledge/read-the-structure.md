# Pawn structures and the plans in them
group: structures
order: 1
chapters: read-the-structure
side: black
names: Carlsbad structure, isolated queen's pawn (IQP, isolani), hanging pawns, pawn chain, Maroczy Bind, minority attack
blurb: Six questions that turn a row of pawns into a plan, and the eleven structures you meet most: your break, White's break, what to trade, and who likes the ending.

## In a minute

Pieces can go back, pawns can't. So what the pawns tell you now will usually still be true in ten moves: where you have room, which squares are weak for good, and
which pieces are worth keeping. When nothing is hanging and you don't know what to do, ask six questions:

- **Where is my break?** A break is a pawn move that hits an enemy pawn.
- **Where is White's?** The same question from the other side of the board.
- **Which squares can no pawn ever guard again?** They belong to a knight, if there's one that can get there.
- **Which wing is mine?** [Draw an arrow through your pawn chain](https://lichess.org/study/W0TzSTBl/xWhAw2QR): it points to the side where you have room.
  No chain? Then [name the pawn you're missing](https://lichess.org/study/ldT4myAE/QLNAocXd). Your rooks look down that file.
- **Which trades help me?** Swap the piece that guards your target. Keep the one that belongs on your best square.
- **Who likes the ending?** Take the queens off in your head, and look at who has something to guard.

**One question comes before all six: is something hanging, or is a king in danger?** Then count first. The pawns will still be there afterwards.

## One position, read aloud

```board You both want b4, and it's your move
moves: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Bc4 O-O 8.Bb3 Re8 9.O-O d6 10.h3 Na5 11.Re1 a6 12.Qe2 b5 13.Rad1 Nxb3 14.axb3 Qc7 15.Nd5 Qb7 16.Nxf6+ Bxf6 17.Bh6 Qb6 18.c3
arrows: b5b4 green, b4c3 green, b3b4 red
squares: b4 yellow, c3 yellow
line: 18...b4 {The pawn on c3 is something to hit. One move later White would have shut you out.} 19.Qd2 bxc3 20.bxc3 a5 21.Kh1 Bb7 22.f4 Qc5 {She takes the c-file and looks at c3. A rook can come behind her.}
text: White has just played c3 to back up the knight. You want b4 to open the queenside, White wants it to lock the queenside.
```

- **Your break** is ...b4. The pawn that came to c3 has put itself within reach.
- **White** has no break here, but a lock: a pawn on b4. Then a6 and b5 need looking after, and the knight goes by way of b3 to a5, where none of your pawns can chase it.
- **Squares.** Don't give one away yourself. After ...e5 the knight goes to c2 and e3, and no black pawn will ever guard d5 again.
- **Your wing** is the queenside. You're missing the c-pawn, so that's the file for your rooks.
- **Trades.** Your b-pawn for White's c-pawn: what's left on b3 and c3 can only be guarded by pieces.
- **The ending** is yours: two centre pawns against one.

## The Dragon: two centre pawns against one

White gave a centre pawn for your c-pawn. That's [why White attacks in a hurry](https://lichess.org/study/W0TzSTBl/QGmsNuEj): if nothing comes of it, you have the better pawns.

- **Your break** is ...d5. The e4-pawn, the knight on c3 and often a bishop on b3 guard that square. ...b5-b4 chases the knight, and a knight on c4 shuts the bishop out.
- **White's plans.** A knight to d5: if you trade there, a white pawn lands on d5, your break is gone, and the e-file is open against e7.
  Or c4, if you give time for it: then you're in the bind. Or f5 and h5 at your king, mostly after castling long.
- **Trades.** The bishop on b3 and the knight on c3, gladly, and queens too. Your g7-bishop for a knight only if it wrecks White's pawns.
- **The ending** is yours as long as ...d5 is possible. With white pawns on c4 and e4 and a knight on d5, it's White's.

```board Three guards on d5, so take them away one by one
moves: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6 6.Bc4 Bg7 7.O-O O-O 8.Bb3 d6 9.h3 Bd7 10.Be3 a6 11.Re1 Rc8 12.f3
arrows: c6e5 green, e5c4 green, b7b5 blue
squares: d5 yellow, e4 red, c3 red, b3 red
line: 12...Ne5 {On its way to c4, where it stands in the bishop's line.} 13.Bf2 b5 14.a3 Nc4 15.Qc1 e6 16.a4 b4 {And now the second guard has to go.} 17.Nce2 d5 {Only the e-pawn is left.} 18.exd5 Nxd5
text: The three red squares guard d5. If you push at once, White takes and you're a pawn down. First a knight to c4, in front of the bishop, then the b-pawn at the other knight.
```

```board Queens off, and it's now or never
moves: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.a4 g6 7.Be2 Bg7 8.O-O O-O 9.Be3 Nc6 10.Qd2 Bd7 11.Rfd1 Rc8 12.f3 Re8 13.Bf1 Ne5 14.b3 Qa5 15.Nce2 Qxd2 16.Bxd2
arrows: d6d5 green, d5e4 green, c2c4 red
squares: d5 yellow
line: 16...d5 {One guard today. With a pawn on c4 there are two, and you can't chase a pawn.} 17.exd5 Nxd5 18.c4 Nf6 19.a5 Nd3 20.Bc3 Nc5 21.b4 Na4
text: Kramnik - Firouzja, 2021. The knight has left c3, so only the e-pawn guards d5, and White's next move is c4. The break works, because your own knight stands on e5 and the e-pawn can't push past.
```

## White's pawn on e5

With white pawns on d4 and e5 against your d5 there are two targets. **The front pawn, e5, you hit with a pawn: ...f6. The back pawn, d4, you hit with pieces**, because
White has no pawn left to guard it.

- **The front first**, when e6 has a guard and e5 has few. It's urgent when White's bishop is on its way to g5 and f6.
- **The back first**, when one piece guards both ends and you can take it right now.
- **White's plan** is f4-f5 or the h-pawn, straight at your king.
- **Trades.** The knight on f3, and queens: the attack goes and d4 stays weak. Keep your dark bishop as long as there are holes round your king.
- **The ending** is yours while d4 needs a piece to guard it and you have the c-file.
- **No white pawn on d4?** Then there's only a front, and ...d6 may hit it as well as ...f6.

```board One knight guards both ends of the chain
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 6.e5 a6 7.Nc3 Nc6 8.Be2 Bg4 9.O-O e6 10.Be3 Nge7 11.Rc1 O-O 12.b3
arrows: g4f3 green, e7f5 green, f5d4 green, f3h4 red
squares: d4 yellow, e5 yellow
line: 12...Bxf3 {The only piece that guarded both pawns is gone.} 13.Bxf3 Nf5 14.Na4 Nxe3 15.fxe3 Bh6 {The bishop has found a line outside the chain.}
text: The knight on f3 is about to go to h4. That swaps White's sleepy bishop for your good one, and afterwards the knight comes back to f3. So take it now, and then pile up on d4.
```

There's much more on this one in [the Alapin guide](#/guide/alapin).

## The locked centre: c5 against e4 and d3

Nothing gets past in the middle. **Break where White's pawn stands.** A pawn on e4 asks for ...d5 or ...f5, a pawn on c4 for ...b5 or ...d5. And ...b5-b4 suits you nearly always: it
chases the knight from c3 and opens your g7-bishop's diagonal.

- **White's plans.** f4, g4 and f5, with everything at your king. Or c3 and d4, if you leave d4 alone.
- **Your square** is d4. If White takes your knight there, the c-pawn takes back and you have the c-file.
- **Trades.** The bishop that wants to come to h6, and the knight on e2 or f3 for yours on d4.
- **The ending** is usually yours, because you're further on the queenside.

```board First the helper, then the break
moves: 1.e4 c5 2.Ne2 Nf6 3.Nbc3 d6 4.g3 Nc6 5.Bg2 g6 6.d3 Bg7 7.h3 O-O 8.O-O Rb8 9.a4
arrows: a7a6 green, b7b5 green, f2f4 red, f4f5 red
squares: b5 yellow, d4 yellow
line: 9...a6 {White's a-pawn holds you up, so your a-pawn helps.} 10.Nd5 Nd7 11.f4 b5 12.axb5 axb5 13.g4 Nd4 {Only a pawn on c3 could chase it, and your b-pawn would hit that one.}
text: White has stopped ...b5 for one move. ...d5 at once would be the right break without its helpers: after exd5 White's g2-bishop looks straight at d5. In the game Caruana prepared exactly that push, with ...Ne8-c7 and ...e6.
```

### The same pawns on both sides

In the quiet English it's c5 and d6 against c4 and d3, and both sides have the same two breaks. The first one that works decides whose game it is. ...b5 needs a rook on b8 and often ...a6.
...d5 needs a pawn on e6 and a knight on e7. **If White is ahead with one break, play the other.**

```board White is a move ahead on the b-file
moves: 1.g3 c5 2.Bg2 Nc6 3.Nf3 g6 4.O-O Bg7 5.c4 e6 6.d3 Nge7 7.Nc3 O-O 8.Rb1
arrows: d7d5 green, e6d5 blue, e7d5 blue, b2b4 red
squares: d5 yellow
line: 8...d5 {The helpers are in place, and the rook on b1 does nothing against this.} 9.cxd5 Nxd5 10.Bg5 Qd7 {She steps aside, and next come ...b6 and ...Bb7.} 11.Qd2 b6 12.Bh6 Bb7
text: White's rook has just gone to b1, for a3 and b4. Copy it with ...a6 and ...Rb8, and White gets there first. But your e-pawn and your knight are ready for the other break.
```

## The London: your two pawns against three

White's pawns stand on d4 and c3, yours on d5 and e6, and your c-pawn is gone. You have fewer pawns on the queenside, and that's the point: **send the b-pawn to b4, trade it, and what's left
on c3 or d4 can only be guarded by pieces.**

- **White's plan** is a knight on e5 and an attack at h7. Or b4 or a4, to stop your pawn.
- **Your pieces.** Rooks to b8 and c8, a knight to c4 by way of a5 or b6.
- **Trades.** White's dark bishop is a good one to get rid of. Keep the rooks and a knight: without them nothing of yours can hit c3.
- **The ending** is yours if c3 is weak and there are rooks on. If the b-pawn never got to b4, it's level.

```board White attacks a king, you attack a pawn
moves: 1.e4 c6 2.d4 d5 3.exd5 cxd5 4.Bd3 Nc6 5.c3 Nf6 6.Bf4 Bg4 7.Qb3 Na5 8.Qa4+ Nc6 9.Nd2 e6 10.Ngf3 Bd6 11.Bxd6 Qxd6 12.O-O O-O 13.Rae1 a6 14.Ne5 Rfc8 15.Re3
arrows: b7b5 green, b5b4 green, b4c3 green, e3h3 red
squares: c3 yellow, h7 yellow
line: 15...b5 {White isn't threatening anything yet, so there's time, and this comes with a hit on the queen.} 16.Qb3 b4 17.h3 Bh5 18.Rfe1 a5
text: Aronian has White, and his rook is on its way to h3. Trading knights on e5 looks natural and loses a piece: the d-pawn takes back and forks your queen and your knight.
```

## The Carlsbad: the same attack, against you

Now it's you with pawns on c6 and d5 against d4 and e3, and White sends the b-pawn to b5 to leave you with a weak pawn on c6. **What you do depends on where that b-pawn is.**

- **At home:** a knight to e4, a rook to e8, and your pieces to the kingside. Don't touch your own b-pawn: with b3 White keeps your knight out of c4.
- **On b4:** ...b5, and a knight to c4. No white pawn can ever chase it, and it shuts the c-file in front of the pawn White wanted to attack.
- **On b5:** ...c5 rather than ...cxb5, which opens files for White and leaves d5 on its own.
- **White's other plan** is f3 and e4, with the knight on e2.
- **Trades.** White's light bishop. Keep a knight, for c4 and e4.
- **The ending** is White's if c6 is left alone, and level if b5 never comes.

```board The pawn has gone to b4, so c4 is yours
moves: 1.d4 d5 2.c4 e6 3.cxd5 exd5 4.Nf3 Nf6 5.Nc3 c6 6.Bg5 h6 7.Bh4 Bf5 8.e3 Nbd7 9.Bd3 Bxd3 10.Qxd3 Be7 11.O-O O-O 12.Rab1 a5 13.a3 Re8 14.b4
arrows: b7b5 green, d7b6 green, b6c4 green, b4b5 red
squares: c4 yellow
line: 14...b5 {White's b-pawn stops here, and it can't go back to b3.} 15.Rfc1 axb4 16.axb4 Nb6 17.Ne5 Rc8 18.Ne2 Nc4
text: One move ago ...b5 would only have left a hole on c5. Now b4 has given up c4. The knight on d7 needs two moves to get there.
```

## The lonely d-pawn, White's and yours

A pawn on the d-file with no neighbours. Its owner has the open lines and the first attack, the other side has the ending. So the useful question is
[whose turn is it to hurry?](https://lichess.org/study/W0TzSTBl/rEI71B3t)

### White's: block it, trade, then attack it

- **Block** with a knight on d5 and something behind it. A pawn that can't move opens no lines.
- **Trade** the small pieces, above all the knight on c3 and the light bishop.
- **Attack** with rook and queen, last. With only rooks left, it's still weak and still can't go anywhere.
- **Look before you take on c3.** The b-pawn takes back, and the lonely pawn has a neighbour. That's fine when your rook is on the c-file already and you can stop c4. If c4 comes, you've helped White.

```board Get to d5 before White gets going
moves: 1.e4 c5 2.Nf3 a6 3.c3 d5 4.exd5 Qxd5 5.d4 e6 6.Be3 cxd4 7.cxd4 Nf6 8.Nc3 Qd8 9.Bd3 Be7 10.O-O Nc6 11.Rc1 O-O 12.Bb1 b6 13.Ne4
arrows: c6b4 green, b4d5 green, c1c6 red, b1h7 red
squares: d5 yellow
line: 13...Nb4 {White's knight has just left c3, so nothing can take on d5 any more.} 14.Bd2 Nxe4 15.Bxe4 Nd5 16.Ne5 Bb7 {Blocked, one pair of knights gone, and the bishop behind the knight.}
text: Your knight leaves the c-file and heads for d5. The natural ...Bb7 loses two pieces for a rook: White trades on f6, takes on c6, and a queen on c2 hits c6 and h7 together. That's the early attack a lonely pawn gives its owner.
```

### Yours: push it while there's company

- **Your break** is ...d4. Afterwards the lonely pawn is gone, and your pieces are the active ones.
- **Keep the pieces on**, and use e4 and c4. The one trade you want is the white knight that sits on d4.
- **The ending** is White's, unless ...d4 has gone through.

## Two pawns side by side: c5 and d5

Together they cover the four squares in front of them. White wants to [make one of them move, and then sit in front of the other](https://en.wikipedia.org/wiki/Pawn_structure).

- **Leave them side by side** until your pieces stand behind them.
- **...d4** when a rook stands on d8, the pawn hits something, and White can't simply take it.
- **...c4** when it hits a pawn on b3 and no white piece can settle on d4. It gives that square away for good.
- **Trades** are bad for you, above all the knight on f6, which guards d5. **The ending** is White's, unless one of the pawns has got through.

[The Queen's Gambit guide](#/guide/qgd) has a board for your lonely pawn and one for this pair.

## The pawn on c6

White took your knight on c6, and you took back with the b-pawn. You have an extra pawn in the middle and the b-file. **Use both early**, because later a7 and c6 need nursing.

- **Your break** is ...d5, before White has c4 in.
- **Also:** a rook to b8 against b2, ...Ba6 to trade White's light bishop, and ...a5 when a white pawn has gone to b4.
- **White wants** e5, to shut out your bishop and your knight, or a knight on c5 or a5.
- **Trades.** That bishop, gladly. Keep your rooks: they're what makes the b-file worth something, also in the ending.

```board The extra pawn wants a job, not a guard
fen: r4rk1/p1q1ppbp/b1pp1np1/8/4P3/1P4P1/PBP1NPBP/R2Q1RK1 b - - 6 12
arrows: d6d5 green, d5e4 green, c6d5 blue, c2c4 red
squares: d5 yellow
line: 12...d5 {Now, because after c4 the d-pawn never moves again.} 13.exd5 cxd5 14.Re1 e5 {Two black pawns side by side in the middle, and no white one.} 15.Nc3 {It attacks d5, and it walks straight into the next push.} d4
text: Vitiugov - Abdusattorov, 2021. White wants c4. Before you push, check e5: here your knight goes to d7, and three of your pieces hit the pawn.
```

## The bind: white pawns on c4 and e4

You have less room, so **trade a pair of knights first**. Then break with ...b5 (it needs ...a6, a rook on c8 and the queen on a5), or with ...f5 if White hasn't played f3. A knight belongs on c5, and
it stays on the board: with only queens and rooks left you have no break and nothing to attack. The plans are in [the Maroczy guide](#/guide/maroczy).

## What people mix up

- **"...e5 can't be wrong, it takes space."** It's the wrong pawn on three boards of this guide. On the first one and in the English it gives away d5 for good. With the pawn on c6 it
  shuts in your g7-bishop, and White's c4 stops the d-pawn. There it's strong two moves later, after ...d5.
- **"White has doubled pawns, so I'm better."** A pawn is weak when one of your pieces can hit it. [Ask which one, and when.](https://lichess.org/study/W0TzSTBl/pCZQrmIR)
- **"There's a hole in my position."** [It matters if a white piece can get there](https://lichess.org/study/W0TzSTBl/rk4u377x). Count White's holes too.
- **"It's the right break, so I play it."** The structure tells you which break, not when. That's another skill: [when to push](#/guide/pawn-breaks).
- **"The structure hasn't changed, it was only a trade."** Trades on c6, d5, c3 and d4 make new pawns. Ask the six questions again.

## Games to play through

- [Kramnik - Firouzja, 2021](https://lichess.org/broadcast/paris-rapid--blitz-2021--grand-chess-tour/day-4-blitz/Pr39msFD/XgGRdF6W): the Dragon without queens. The plan doesn't change.
- [Mochalov - Sivakumar, 2025](https://lichess.org/broadcast/fide-world-cadet--youth-rapid--blitz-championships-2025--blitz-open-u18/round-11/AOegI0fe/X2mXP6mh#27): the pawn on e5 hit from the front, just before a bishop settles on f6.
- [Kadric - Caruana, 2026](https://lichess.org/broadcast/2026-saint-louis-masters/round-2/hsApxc1b/0qEy0stK#17): the locked centre. White stops ...b5, so ...d5 is prepared, and later ...b5 comes as well.
- [Aronian - Arca, 2026](https://lichess.org/broadcast/fide-world-team-rapid-blitz-chess-championships-2026-blitz-pool-c/round-4/FzJF5g8U/p9Nn3dbj#31): the b-pawn keeps going while White aims at h7.
- [Pezelj - Navara, 2023](https://lichess.org/broadcast/european-blitz-championship-2023/round-6/TKHjapOK/eGPkFwkV#25): the mirror. White spends three moves on a knight, and ...b5 comes without ...a6.
- [Andreikin - Matlakov, 2022](https://lichess.org/broadcast/chesscom-rapid-chess-championship-2022--week-6/knockout-stage/49kRD8oU/21G6RZl5#33): White's lonely pawn, and a trade on c3 at the right moment.

## Sources

- [Exeter Chess Club: pawn formations](https://exeterchessclub.org.uk/content/pawn-formations): every kind of centre, and which side has which break
- [Exeter Chess Club: the isolated queen's pawn](https://exeterchessclub.org.uk/node/1666): block, trade, attack, and what a trade on c3 changes
- [Lichess study on common structures](https://lichess.org/study/W0TzSTBl/QGmsNuEj): two centre pawns against one, and why White is in a hurry
- [Lichess study on the Carlsbad](https://lichess.org/study/ldT4myAE/7mZUJoau): how the attack with fewer pawns works, and how ...b5 stops it
- [Mauricio Flores Rios: the Carlsbad in practice](https://www.chess.com/blog/mauricioflores/chess-structures-in-practice---carlsbad-structure): which pieces each side wants to trade
- [Lichess study on pawn structure](https://lichess.org/study/oG1vtq5c): plans for both sides, one structure at a time
- [Wikipedia: pawn structure](https://en.wikipedia.org/wiki/Pawn_structure): the names, and the two pawns side by side
