# Good squares, bad bishops and working rooks
group: structures
order: 5
side: black
names: outpost, weak square, good and bad bishop, open file, rook on the seventh rank, rook lift
blurb: A piece is worth what its square is worth. How to find a square nobody can take from you, what to do with a bishop behind its own pawns, and how a rook gets in.

## In a minute

The same knight can be your best piece or your worst. The square decides. Before you send a piece somewhere, ask:

- **Which pawn could chase it away?** If there's one, stop that pawn first.
- **Who's looking at the square?** Count, as you would before a capture. A helper behind one of your own pieces doesn't count.
- **Who takes back if White trades it?** A second piece, and the square stays yours. A pawn, and you've filled it up yourself.

Each piece wants something else: a **knight** a square no pawn can hit, a **bishop** a line without its own pawns on it, a **rook** an open file with a way in at the end.

## A visit or a home?

A piece is worth as much as [it's hard to chase](https://lichess.org/study/krKC6NO4/v4khIYS9).

```board The knight has to go. Where can it stay?
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.Bc4 Qa5 8.O-O d6 9.Bb3 Ng4 10.Nxc6 bxc6 11.Bd4 Bxd4 12.Qxd4 Qe5 13.Qxe5 Nxe5 14.f4
arrows: f4e5 red, e5d7 green, d7c5 green, a7a5 blue
squares: b4 yellow, c5 yellow
line: 14...Nd7 {One step back, towards a square where it can stay.} 15.Rad1 {After 15.f5 you turn round: 15...Ne5. The f-pawn has gone past, so now e5 is a home too.} Nc5 {It hits e4 and the bishop.} 16.Bc4 a5 {And b4 is off. Now it lives here.} 17.Rfe1 Ba6 18.Bxa6 Rxa6
text: On e5 your knight looks grand, but it's only visiting. On c5 it can live. 14...Ng4 feels more active, and 15.h3 chases it on: to h6, where it sees neither e5 nor c5, or to f6, where e5 hits it again.
```

- **...a5 holds c5.** If White prepares b4 with a3, [push on to a4](https://lichess.org/study/kI8ikTU4/esM5CHox): then b4 can be taken in passing. White's right order is [b3 first](https://lichess.org/study/kI8ikTU4/0l2t7rbn), then a3 and b4. So when you see b3, expect the kick.
- **Look at the pawns that haven't moved.** With White's c-pawn on c2 and nothing in its way, a knight on d4 is only visiting: c3 sends it home, and [White wanted to play that anyway](#/lesson/anti-sicilians-attack-02-nobody-is-in-a-hurry).

## One square, two knights

```board Don't move in alone
moves: 1.c4 c5 2.Nc3 g6 3.g3 Bg7 4.Bg2 Nc6 5.e4 a6 6.Nge2 e6 7.O-O Nge7 8.d3 O-O 9.Be3
arrows: c6d4 green, e7c6 blue, d3d4 red
squares: d4 yellow
line: 9...Nd4 {Now, because the other knight is ready to follow.} 10.Qd2 d6 11.Rab1 Nec6 {If White trades the first, the second takes back. The square stays yours.}
text: White's c- and e-pawn have gone past d4, so no pawn can ever guard it. But the d-pawn can still step into the hole, and Be3 prepares that. Jump before your other knight is out, and White trades. Then your own c-pawn fills the hole, or your bishop takes back and Ne2 chases it.
```

**Can your helper see the square?** With a knight on f6, your g7-bishop doesn't look at d4. Jump in with the other one, and [in the English you lose a pawn](#/guide/closed-and-flank).

## A good square at the wrong moment

```board They're all waiting for you on c4
moves: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 Be7 6.e3 h6 7.Bh4 O-O 8.Bd3 c6 9.Nf3 Ne4 10.Bxe7 Qxe7 11.Qc2 Re8 12.O-O Bf5 13.Rab1 Nd7 14.b4 Nxc3 15.Qxc3 Bxd3 16.Qxd3 a6 17.Rfc1 Nb6 18.Nd2
arrows: b6c8 green, c8d6 green, d2c4 red, d3c4 red, c1c4 red
squares: c4 red, d6 yellow
line: 18...Nc8 {It looks like a retreat. It's a road.} 19.a4 Nd6 {It looks at b5, c4, e4 and f5, and White can't easily hit it.} 20.Qb3 h5 {One piece holds the queenside. The others can turn to White's king.}
text: Your knight came to b6 to go to c4, a square no white pawn can guard. But three pieces can: 18...Nc4 19.Nxc4 dxc4 20.Rxc4, and a pawn is gone. If it stays, White plays a4 and a5. So it needs another address, and the road there starts backwards.
```

A guarded square isn't forbidden. Count: with two of yours against two of White's, [the same jump was right](https://lichess.org/xAbBFXtC/black#27). And the way to a better square [often leads through your own first rank](https://lichess.org/study/kNn68T8l/d7P4UcVT).

## Your squares, opening by opening

White's pawn moves make them. **What a pawn has gone past, it can never guard again.**

- **c5** in the [Maroczy](#/guide/maroczy): first ...a5, then the knight by way of d7.
- **c4** in the [Dragon](#/guide/dragon-attack), while a white bishop on b3 stands in front of its own pawn. The road goes over e5.
- **e5** in [any Dragon](#/guide/dragon-quiet) where White's f-pawn has gone on to f5.
- **d4** against pawns on c4 and e4, as in the [English](#/guide/closed-and-flank).
- **d5** in front of [a lonely white pawn on d4](#/guide/alapin). The pawn itself [shields you from the front](https://lichess.org/study/JIEm0Eqe/tNGpG7yt).
- **f5** against pawns on d4 and e5, in the Alapin and [against f4 with c3](#/guide/anti-sicilians-attack). Only g4 can chase you, and that opens White's king.
- **c4** in the [Queen's Gambit](#/guide/qgd), once White's b-pawn is on b4 and the light bishops are off.
- **e4** in the [London](#/guide/london-and-catalan), once White has played f4. There your knight also stands between a bishop on d3 and h7.

## When the good square is White's

- **Ask what the piece does there.** A knight on e5 in the London looks proud and often threatens nothing. Go on with your plan.
- **Trade it, and look at who takes back.** On d5 that decides [what you play next](#/guide/maroczy).
- **Take its next squares away.** A bishop [three squares in front of a knight](https://lichess.org/study/kI8ikTU4/TtNSA6U1) covers all four of its jumps forward. Yours on d7 does that to a knight on d4.
- **Don't make the square yourself.** ...e5 gives up d5, ...e6 gives up d6 and f6, ...b5 gives up c5. Which white piece could use it? If there's none left, [it's a hole nobody can live in](#/guide/maroczy).

## A bishop behind its own pawns

A bishop works on one colour. When your own pawns stand on that colour and can't move, it has nothing to look at.

### Yours: give it a line

```board Two bishops, and neither can see
moves: 1.e4 c5 2.Nc3 g6 3.f4 Bg7 4.Nf3 Nc6 5.Bb5 a6 6.Bxc6 bxc6 7.Ne2 d6 8.c3 Nf6 9.Ng3 O-O 10.O-O Bb7 11.e5 dxe5 12.Nxe5
arrows: f6d7 green, d7e5 green, a6a5 blue, b7a6 blue
squares: a6 yellow, d3 yellow
line: 12...Nd7 {An ordinary knight for White's best piece, and the g7-bishop opens its eyes.} 13.Nxd7 Qxd7 14.d3 a5 {The a-pawn makes room for the other one.} 15.Be3 Ba6 {From here it hits d3, and White can't chase it.} 16.Bxc5 Rfd8 {A pawn less, but both bishops have open lines and d3 is under fire.}
text: The g7-bishop looks at your own knight, the b7-bishop at your own pawn. Most people play 12...Nd5: a fine square for the knight, and now the b7-bishop has two of your own in front of it. Before a good-looking move, ask which piece it wakes up.
```

- **Or give the pawn away.** ...c4 and then ...c5 is good here too: the pawn was weak anyway, and the b7-bishop sees all the way to g2.
- **The pawns can't move?** Then the bishop walks round them. [In this London](#/guide/finding-plans) it goes from d7 over e8 and g6 to d3.
- **Better: get it out before you shut the door.** In these openings that's usually your light bishop, [before ...e6](#/lesson/alapin-02-pieces-first). Look at b7 first, because that's what it leaves behind.

### White's: keep it in

```board White's worst piece has one way out
moves: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 b6 5.Nbd2 c5 6.c3 Bb7 7.O-O Nbd7 8.Qe2 Ne4 9.Ne5 Nxe5 10.dxe5 Qc7 11.Bb5+ Bc6 12.f3 Nxd2 13.Bxd2 c4 14.Bxc6+ Qxc6 15.f4 g6 16.Be1
arrows: e1h4 red, f8e7 green
squares: h4 yellow, f6 yellow
line: 16...Be7 {Your last piece comes out, and it shuts that way.} 17.Bf2 O-O 18.Rae1 Rfd8 {A rook behind the d-pawn, before the file opens.} 19.e4 dxe4 {Now it stands on an open file.} 20.Qxe4
text: White's pawns on c3, e3, e5 and f4 all stand on the bishop's colour. From h4 it would get to f6, next to your king, or trade itself for your good bishop. The natural 16...Bc5 lets it: 17.Bh4 O-O 18.Bf6, and White's worst piece is the best on the board.
```

As long as it's shut in, you're playing [with a piece more](https://lichess.org/study/vOEUBDcg/XmPkMmu9). So don't trade it, and keep your own bishop on e7. Once that leaves, White's goes to h4.

## Rooks: the way in

A rook on an open file hasn't done anything yet. It wants to get in, to the second rank, behind the pawns. White's rook wants the same from you.

### First shut your own door

```board The pawn on c2 is hanging. Take it?
moves: 1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 g6 5.Nc3 Bg7 6.Be3 Nf6 7.Be2 O-O 8.O-O d5 9.exd5 Nxd5 10.Nxd5 Qxd5 11.Bf3 Qc4 12.Nxc6 bxc6 13.b3 Qc3 14.Rb1 Bf5 15.Qd2 Qxd2 16.Bxd2 Rac8 17.Rfe1
arrows: e1e7 red, g7f6 green, f6e7 green, f5c2 blue
squares: e7 yellow, c2 yellow
line: 17...Bf6 {The rook on e1 has nothing to do now.} 18.g4 Bxc2 {And now the pawn.} 19.Rbc1 Bd3 20.Be3 Bb2 {It hits the rook, so it's the rook that takes on c6, and a pair comes off.} 21.Rxc6 Rxc6 22.Bxc6 {One pawn each, and no white rook behind your pawns.}
text: Take at once, and White's rook gets in: 17...Bxc2 18.Rbc1 Bf5 19.Rxe7, and a7 is next. That rook never has to leave. c2 can wait, because White has no good way to guard it. In an ending, look where a rook can get in before you count pawns.
```

### Then take the file

```board White guards the pawn, you take the file
fen: 2rr2k1/pp3pbp/1q2pnp1/8/3P4/1PN2N2/P2Q1PPP/3RR1K1 b - - 8 23
arrows: d8d7 green, d7c7 green, d2d4 red, f3d4 red
squares: c2 yellow, d4 yellow
line: 23...Rd7 {Room to double.} 24.Ne4 Nxe4 25.Rxe4 {White's rook has got a good square. That's the price.} Rdc7 {But the only open file is yours.} 26.Re2 Qb5
text: White's pieces have to look after d4, so they can't fight for the c-file as well. You needn't even attack that pawn: double, and aim for c2. Going for d4 is just as good here, but it takes more calculating.
```

- **Be there before the file opens.** Which pawn will be traded next? Put a rook behind it, like the one on d8 against the shut-in bishop. Open a file too early, and [White shares it](https://lichess.org/study/6lAUow5i/OdaYO3vk).
- **No file? Go along a rank.** In the Queen's Gambit [a rook on d6](#/lesson/qgd-10-the-pawn-on-e4) guards c6 from the side and can swing over to g6.
- **Don't leave a good file to guard a pawn.** Ask if the file you're going to is [better than the one you have](#/lesson/alapin-06-no-way-to-g4).

## Games to play through

- [Duda - Carlsen, 2026](https://lichess.org/broadcast/2026-chesscom-open--playoffs--winners/final--game-4/IDvCBFWr/ESwn91bW#17): first ...a5, so that a knight can live on c5. Black won.
- [Bobotsov - Petrosian, 1968](https://lichess.org/study/ldT4myAE/IlWFxuvR): a knight on d6 holds the queenside, and the others go for the king.
- [Samunenkov - Korobov, 2026](https://lichess.org/broadcast/chess-slovak-open-skalica-2026-masters/round-5/Wc6hmCOb/9HImHDs0): a knight goes from d7 back to b8, then to c6 and d4. Black won.
- [El Zein - Pichon, 2026](https://lichess.org/broadcast/2eme-tournoi-ferme-a-norme-de-mi/round-3/1FzfRYKk/Wn0c0TiO): the game with the shut-in bishop.

## Sources

- [Notes on Naroditsky's lessons (Lichess study)](https://lichess.org/study/krKC6NO4/v4khIYS9): a visit or a home
- [NoseKnowsAll's Lichess study on knights](https://lichess.org/study/kI8ikTU4/esM5CHox): ...a5, ...a4, and how White gets b4 in anyway
- [NoseKnowsAll's Lichess study on bishops](https://lichess.org/study/kNn68T8l/KBuiJIcU): a "bad" bishop with one good diagonal
- [A Lichess study on open files](https://lichess.org/study/6lAUow5i/OdaYO3vk): own the file before you open it
- [Mikhalchishin and Mohr: Maroczy structures (sample)](https://www.newinchess.com/media/wysiwyg/product_pdf/7965.pdf): the squares that pawns on c4 and e4 give up
