# Trades: what to swap, what to keep
group: structures
order: 3
side: black
names: exchanging pieces, simplifying, bishop pair, good and bad bishop, opposite-coloured bishops
blurb: A trade is worth what's left after it. Four questions before you take, when to look for swaps and when to avoid them, when the Dragon bishop may go, and what changes once the queens are off.

## In a minute

Two pieces are about to come off, and everybody compares those two. But a moment later they're both gone. **Look at what stays.**

Four questions, before you take and before you let White take:

- **What does each piece do today?** A knight that holds three squares is worth more than a bishop behind its own pawns.
- **Who takes back, and with what?** A pawn that takes back opens a file. A queen that takes back gets a new square for nothing.
- **Who wants fewer pieces?** The side with less room, the side under attack, the side with the extra pawn.
- **What did it guard?** One of you can use those squares now.

To find the right swap, [compare in pairs](https://lichess.org/study/vKQpFX4j/T7l0Ar7R): queens, rooks, small pieces. Trade where yours is worse, keep where it's better. And don't swap [just to make things clear](https://lichess.org/study/dSNQO9Uq/TC9OegDY): you can nearly always do it a move later, and never undo it.

## Look at what stays

```board A piece for a piece. Which of yours do you keep?
fen: r4rk1/pp2pp1p/1nbp2p1/3N4/2P1P3/5P2/PP2B1PP/2R2RK1 b - - 1 16
arrows: c6d5 green, b6d7 blue, d7c5 blue, c1c7 red
squares: c5 yellow
line: 16...Bxd5 {All this bishop could ever look at was a guarded pawn.} 17.cxd5 Rac8 {The pawn that took back hits nothing, so you're in time for the open file.} 18.b3 Nd7 19.Kf2 a5 {Now b4 can't send the knight away.} 20.Ke3 Nc5 {White's bishop lives on light squares. It will never touch this knight.}
text: A Maroczy. Both your bishop and your knight can take on d5. If the knight takes, White's pawn takes back and hits the bishop. While you save it, the rook comes to c7 and b7 falls. And the piece you've kept has nothing to attack.
```

- **Leave White the piece that's stuck behind its own pawns:** the light bishop behind c4 and e4, or the dark bishop behind d4 in the Alapin.
- **Swap your own buried piece first.** With every other swap it becomes a bigger part of your army. One of Grischuk's opponents gave his only active knight and played on with [a "tall pawn"](https://lichess.org/study/kNn68T8l/XmQpWtZ3).
- **Know where the swaps end.** Your knight against that bishop is the dream. Only queens and rooks is the bad dream, because then room decides. More in [the Maroczy guide](#/guide/maroczy).

## The one piece in your way

Sometimes one white piece stands between you and your plan. Trade it, even for a better one.

```board One knight, and your break is gone for good
moves: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.Nf3 Nc6 5.d4 d6 6.Bc4 Nb6 7.Bb5 cxd4 8.cxd4 a6 9.Bxc6+ bxc6 10.O-O Bg4 11.h3 Bh5 12.Nc3 e6 13.Ne4 d5 14.Ng3 Bg6 15.Bg5 Qd7 16.Rc1 h6 17.Be3 Nc4 18.Qe2 Be7 19.b3 Nxe3 20.Qxe3 O-O 21.Ne2 Rfc8 22.Nf4 Bh7 23.Nd3
arrows: h7d3 green, c6c5 blue, d3c5 red
squares: c5 yellow
line: 23...Bxd3 {A beautiful bishop for a knight. A move later that knight sits on c5.} 24.Qxd3 c5 {At once, or the bishop was given for nothing.} 25.dxc5 Bxc5 {The weak pawn is gone, and every piece has a line.} 26.Rc2 Ba3
text: Sindarov - Gukesh, last game of the World Championship 2026. Black has a weak pawn on c6 and one good break, ...c5. Look at where White's knight is going.
```

Every trade in this game is about ...c5. On move 15 Black kept his bad-looking dark bishop at home, because [it helps the break](https://lichess.org/study/iCORwmvf/4Houen19). On move 19 his knight took the bishop on e3, the other piece that made ...c5 hard.

- **In an attack it's one piece too.** The Grand Prix needs the f3-knight on g5, so trade it [with ...Nd4](#/guide/anti-sicilians-attack).
- **Against a quiet c3 and d3** it can be a knight on c4. ...Nb6 [asks it what it wants](#/lesson/finding-plans-08-start-from-the-picture).

## Not your best piece for a sleeping one

```board It spoils White's pawns, and your game with them
moves: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 c5 5.cxd5 cxd4 6.Qxd4 exd5 7.Bg5 Be7 8.e3 Nc6 9.Qd1 O-O 10.Be2 h6 11.Bh4 Qb6 12.Qd2 g5 13.Bg3 Ne4 14.Qc1
arrows: c8e6 green, f8d8 green, a8c8 green
squares: e4 yellow, b2 yellow
line: 14...Be6 {Your knight isn't in danger, so first bring the pieces that don't play yet.} 15.O-O Rfd8 16.Bd3 Rac8 17.Rd1 Nxg3 {Now the swap. White has castled, so the h-file is worth nothing.} 18.hxg3 Bf6
text: 14...Nxc3 gives your best piece for a knight that did nothing. The b-pawn lands on c3, so your queen has lost her target on b2, and d4 has one more guard. White's queen gets out by a3. White's pawns look worse, and everything else is better.
```

## Who takes back?

```board Whoever takes gives the other side a file
moves: 1.d4 d5 2.Bf4 c5 3.e3 Nc6 4.c3 Nf6 5.Nd2 Bf5 6.Ngf3 Qb6 7.Qb3
arrows: c5c4 green, a7b6 blue, a2b3 red
squares: b3 yellow, b6 yellow
line: 7...c4 {You don't take. White's queen has no good square, so White has to.} 8.Qxb6 axb6 {Your rook has an open file and hasn't even moved. And the c-pawn keeps White's pieces off b3 and d3.}
text: A London. If you take on b3, White's a-pawn takes back. The a1-rook is in the game, c5 hangs, and the doubled pawn goes to b4 and holds what White wins there. If you wait, White plays dxc5 and gets the same.
```

- **Doubled pawns towards the middle come with a file.** In the Maroczy you even [offer queens on b6](#/lesson/maroczy-05-the-knight-lands-on-d5), to take back with the a-pawn.
- **What can White's pawn do when yours has moved?** In the Alapin wall ...Ne4 looks perfect. But if White's light bishop can take, your d5-pawn has to take back, and the d4-pawn it was blocking [runs](#/lesson/alapin-04-nothing-is-hanging).
- **Two swaps are possible?** Start with the one that pulls a guard away. In [a Maroczy with White's bishop on g4](#/lesson/maroczy-01-less-room), ...Bxg4 comes first. The queen takes back and lets go of d4, and ...Nxd4 wins the knight there. The other way round you lose a piece.

## When to look for trades, and when not

### Look for them if

- **You have less room.** [Every swap is air](https://lichess.org/study/VV8eF6Ge/5lnvLBGh), and the first pair of knights already helps.
- **White is attacking.** [Three pieces rarely mate where five would](https://lichess.org/study/T3ixjwmg/rzpEeuuM). When White has run at your king with four pawns, [offer the queens](#/guide/closed-and-flank): without them, those pawns are only weak.
- **You're a pawn up.** Queens first. But stay out of bishops of opposite colours, where one extra pawn often isn't enough.
- **White has a lonely pawn**, and something of yours stays in front of it.

### Avoid them if

- **You've given a pawn** [for open lines](#/guide/sacrifices-for-position). The queens above all.
- **You have more room.** Let White's pieces [trip over each other](https://lichess.org/study/kNn68T8l/Ic8sVrjO).
- **White offers, and you can't see why.** An offer isn't a threat. Often the best answer is to let White take.

## The Dragon bishop

"Never trade it" is half true. Ask [who can still use the squares it guards](https://lichess.org/study/T3ixjwmg/klOcPnT0).

```board Nobody is near your king, so it may go
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.Be2 O-O 8.O-O d6 9.Qd2 Bd7 10.h3 Nxd4 11.Bxd4 Bc6 12.Bd3
arrows: f6d7 green, d7c5 green, e4e5 red
squares: c5 yellow
line: 12...Nd7 {It offers the bishops, holds up e5 and heads for c5.} 13.Bxg7 Kxg7 14.Rad1 Nc5 {It hits e4 and the bishop on d3.} 15.Qe3 Qb6 {If the knight ever leaves with a threat, White's queen is hit as well.}
text: White wants the rooks in the middle, and then e5. Without the dark bishops that push has lost its bite, and your knight gets a fine square. Your king misses the bishop only if White's queen and rook reach the kingside, so keep the queens in contact.
```

- **Keep it** when White has castled long and the h-pawn is coming. Then it's White's e3-bishop you want off the board, with ...Ng4, [as long as there's no pawn on f3](#/guide/dragon-attack).
- **Keep it** when it's the piece that hits White's weak pawns. ...Bxc3 makes them ugly, and then nothing is left to attack them with.
- **White plays Bh6?** Take when White's queen leaves something behind and no white knight can join her on g5. [In the Closed Sicilian](#/lesson/closed-and-flank-09-rook-b8-and-then) she lets go of c2. Otherwise let White take, and use the move.

## When the queens come off, look again

```board The pawn falls, and White is happy
moves: 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.Nf3 d6 5.Bb5+ Bd7 6.Bc4 e6 7.d4 cxd4 8.cxd4 dxe5 9.dxe5 Bb4+ 10.Bd2 Bxd2+ 11.Qxd2 Bc6 12.O-O Nb6 13.Qxd8+ Kxd8 14.Be2
arrows: d8e7 green, h8d8 green, e2f3 red, f3b7 red
squares: b7 yellow
line: 14...Ke7 {Without queens your king is safe here, and your rooks can come out.} 15.Nd4 Rd8 16.Rd1 Ba4 {You keep the bishop, and it hits the rook.} 17.b3 Nc6 18.Nxc6+ Bxc6 {All your pieces play, and e5 needs a guard.}
text: 14...Bxf3 takes the only guard of e5, so that pawn falls. But White's bishop lands on f3, eats b7, and nothing of yours can chase it from the long diagonal. Without queens, a bishop on an open board is worth more than a pawn.
```

- **Queens off isn't the same as safe.** In game 5 of the 2026 title match Black held a difficult position, then offered queens and lost. [His weak pawns stayed, and his threats had gone](https://lichess.org/study/iCORwmvf/IhJWIQ6X).
- **Rooks on an open file:** take only if you have a second rook ready, or if [White's other rook isn't the one that takes back](https://lichess.org/study/czruExb6/inApZ44E). Otherwise you've handed over the file.

## What people mix up

- **"It's my bad bishop, so off it goes."** [Bad isn't useless](https://lichess.org/study/kNn68T8l/FwlGQnkK). By the book White's f4-bishop in the London is a bad one, and it's often White's best piece.
- **"I've got the two bishops."** They need open lines. [Can a pawn still open the board?](https://lichess.org/study/yVTyl4v6/Y12DnG1I) If not, a knight may be worth more.
- **"A fair swap, so nothing has changed."** A file, a square or a move went with it. Find out whose.

## Where teachers disagree

- **A pawn down, do the queens have to stay?** That's the rule. But [Naroditsky once let them go](https://lichess.org/study/krKC6NO4/1cperqRq), because the pressure didn't need them. Ask whether yours does.
- **Is your bad bishop always the one to swap?** It's [the trade to look for](https://lichess.org/study/kNn68T8l/467VfNtg), says one teacher. But it may be [guarding good pawns](https://lichess.org/study/kNn68T8l/Ic8sVrjO), and then you don't offer it for a white bishop that does nothing.

## Games to play through

- [Sindarov - Gukesh, 2026](https://lichess.org/study/iCORwmvf/4Houen19): two trades and one refused, all for the sake of ...c5.
- [Niemann - Abdusattorov, 2022](https://lichess.org/broadcast/chesscom-rapid-chess-championship-2022--week-17/round-2-swiss/WzRDqyWK/iPHzWmf9#37): the first board again, with the bishop on e6. It takes on d5, and the knight stays.
- [Andreikin - Matlakov, 2022](https://lichess.org/broadcast/chesscom-rapid-chess-championship-2022--week-6/knockout-stage/49kRD8oU/21G6RZl5#33): Black swaps off his own blocker in front of a lonely pawn, because the queen can take over at once.
- [Korchnoi - Karpov, 1981](https://www.chess.com/blog/SamCopeland/karpov-teaches-isolated-pawn-strategy-best-of-the-1980s-korchnoi-vs-karpov-1981): the small pieces go, the big ones stay, and then the lonely pawn falls.

## Sources

- [Jan Markos: the art of exchanging minor pieces](https://en.chessbase.com/newsroom/post/the-winning-academy-3-the-art-of-exchanging-minor-pieces?page=0): what's left is what counts
- [NoseKnowsAll's Lichess study on bishops](https://lichess.org/study/kNn68T8l/467VfNtg): good ones, bad ones, which to swap
- [Pickled-Pawns' Lichess study](https://lichess.org/study/XzBARWqC/UFRCH5sP): look at what stays
- [Heineccius' Lichess study](https://lichess.org/study/yVTyl4v6/JvR9QZvm): two bishops, and how to play against them
- [Mikhalchishin and Mohr: Maroczy structures (sample)](https://www.newinchess.com/media/wysiwyg/product_pdf/7965.pdf): good and bad endings against the bind
- [Chess.com forum: the dark bishop in the Accelerated Dragon](https://www.chess.com/forum/view/chess-openings/black-squared-bishop-in-accelerated-dragon): when to let it go
