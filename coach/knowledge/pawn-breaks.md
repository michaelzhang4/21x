# Pawn breaks: when to push, and when not
group: structures
order: 2
chapters: pawn-breaks
side: black
names: pawn lever, pawn tension, central break
blurb: Is the break on now, after one more move, or not at all? Four quick checks, what each of your own breaks needs, and three ways to answer when White breaks first.

## In a minute

A break is a pawn move that hits an enemy pawn. It opens lines for both sides, and the pawn never comes back. So the question isn't "is this my break?". It's **now, next, or not?**
Four checks tell you:

- **Count.** How many white pieces and pawns hit the square you push to, and how many of yours guard it? **As many is enough.** One more guard adds nothing, and it costs a move.
- **Three replies.** White takes, pushes past, or leaves it alone. Have an answer to each.
- **Whose lines?** [A break is an appointment for your rooks](https://lichess.org/study/mKA4o9Sh/coydpVzC). Who gets to the open file or diagonal first?
- **What's left behind?** The square your pawn guarded, and the line it kept shut.

All four fine: **now**. One thing missing, and you can name the move that mends it: **next**. The lines are White's, or your pawn has a job where it stands: **not**.

Look for your break on every move, because most players miss a good one more often than they rush a bad one. And look twice before you push the f-pawn or the g-pawn: your own king lives behind them.

## The four checks on one board

```board White is one move from e4. What about you?
moves: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Bd3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.O-O O-O 8.Qe2
arrows: e6e5 green, e5e4 green, e3e4 red
squares: e5 yellow, d4 red, f3 red, c6 green, d6 green
line: 8...e5 {Now, because White's own break needs one more move.} 9.dxc5 Bxc5 10.e4 h6 11.exd5 Nxd5 12.Ne4 Bb6 {Your c8-bishop has a diagonal, and your rooks have two files to choose from.}
text: A Colle. Red squares hit e5, green ones guard it. Every white piece stands ready behind e4, but the pawn hasn't moved yet, and it's your turn.
```

- **Count.** Two hit e5, two guard it. Enough.
- **Three replies.** If White takes, your pieces come to the middle. If White leaves it alone, ...e4 forks a knight and a bishop.
- **Whose lines?** The e-file and the diagonal of your c8-bishop. You need both more than White does.
- **What's left behind?** The pawn on d5 has lost its guard, and White hits it with e4. That's a fair price.

So it's now. Your opening trainer sets up differently against the Colle and the London, but the checks don't care.

## One guard short

```board The same set-up, and a third red square
moves: 1.d4 d5 2.Nf3 Nf6 3.Bf4 c5 4.e3 Nc6 5.Nbd2 e6 6.c3 Bd6 7.Bg3 O-O 8.Bd3
arrows: d8e7 green, e6e5 green
squares: e5 yellow, d4 red, f3 red, g3 red, c6 green, d6 green
line: 8...Qe7 {The missing guard. Now it's three against three.} 9.O-O e5 10.dxe5 Nxe5 11.Nxe5 Bxe5 12.Bxe5 Qxe5 {You take last, and nothing is lost.}
text: A London. ...e5 at once loses a piece: everything comes off on that square, and White's g3-bishop takes last. This is what "next" looks like: put the queen behind the pawn, then push.
```

There are three ways to make up a missing guard:

- **Add one**, if the piece is happy there anyway.
- **Take one off.** ...b5-b4 chases a knight from c3. A knight on c4 shuts out a bishop on b3.
- **Wait for a gift.** A white knight leaves c3 or f3, and your square has one hit fewer.

And count again after every white move. In the London White often answers with a knight on e5, and then the break is off until that knight is traded or chased.

## Go first: White is one move away

Some breaks are fine today and gone tomorrow. The sign is a quiet white move in front of the centre, and the question is what it prepares.

```board A quiet move with a plan
moves: 1.e4 c5 2.g3 g6 3.Bg2 Bg7 4.Ne2 Nc6 5.O-O Nf6 6.c3
arrows: d7d5 green, f6d5 blue, d2d4 red, c3d4 red
squares: d4 yellow, d5 yellow
line: 6...d5 {Now, while White's d-pawn is still at home.} 7.exd5 Nxd5 8.d4 cxd4 9.Nxd4 Nxd4 10.cxd4 O-O {White got d4 in after all, but the pawn stands there alone.}
text: White wants d4, with a pawn on c3 to take back. If you castle, 7.d4 d6 8.d5 comes, then f4, and your knight is chased from square to square. You have exactly one move.
```

- **In the Dragon the move to watch for is c4.** With pawns on c4 and e4 White guards d5 twice, and [you're in the bind](#/guide/read-the-structure).
- **A white knight one jump away from d6** does the same when your pawn stands on e6: the d-pawn never moves again.
- **A guard short, and White is about to push?** Then stop the push first. After Nxc6 bxc6, with White's bishop on c4 and a rook on e1, ...d5 loses a pawn and White wants e5. So ...d6: one step now, the second one later.

## What comes first: the trade or the break?

Before you push, look at the pawns that touch already. One of yours may hang as soon as the break starts.

```board Right break, wrong order
moves: 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 c6 5.Nf3 Be7 6.e3 O-O 7.Bd3 h6 8.Bxf6 Bxf6 9.O-O Nd7 10.Rc1
arrows: d5c4 green, e6e5 green, c4d5 red
squares: d5 yellow
line: 10...dxc4 {The pawn White could win is off the board.} 11.Bxc4 e5 {And now the break, without a pause.} 12.Ne4 exd4 13.Nxf6+ Qxf6 14.Qxd4 Qxd4 15.Nxd4 Nb6
text: The count on e5 is fine. But after 10...e5 White takes on d5 first, and your own knight on d7 stands between the queen and that pawn. So trade on c4, then break. If you stop halfway, you've only given White the centre.
```

- **Trade first** when your pawn would hang, or when the trade takes away the pawn that would hit back.
- **Guard first** when a piece can do it with a hit. In the London ...Qb6 guards c5 and looks at b2.
- **Castle first** when the file that opens ends at your king.
- **Don't trade** when it wakes up a white piece. In the Colle with a white rook on e1, ...cxd4 and exd4 gives that rook its file. Break at once.

## Your breaks, one by one

### ...d5 in the Dragon

```board Two against two, so it goes at once
moves: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.Be2 O-O 8.O-O
arrows: d7d5 green
squares: d5 yellow, e4 red, c3 red, f6 green, d8 green
line: 8...d5 {White has no third piece for this square.} 9.Nxc6 bxc6 10.exd5 cxd5 11.Bd4 e6 12.Re1 Bb7
text: Put White's bishop on c4 instead of e2, and there's a third red square: then ...d6 is better. So the first thing to look at in a Dragon is where that bishop stands.
```

- **In one go**, when White's light bishop stands on e2 and there's no white pawn on f4.
- **Before White castles long.** Against f3 and Qd2, push while the king is on e1. One move later a rook stands behind White's queen, and the same push costs you a pawn or a move.
- **After you've removed the guards**, when White's bishop has gone to c4 or b3.
- **Not when e5 comes with a hit.** With a pawn on f4 or a bishop on d4 behind it, White's e-pawn steps past yours and attacks your knight.

### ...b5 and ...b4

- **Against a pawn on c4** it needs ...a6, a rook on c8, the queen on a5, and White's a-pawn still on a2. After a4 it's off. More in [the Maroczy guide](#/guide/maroczy).
- **Against a knight on c3**, ...b5-b4 is [really a break in the centre](https://lichess.org/study/czruExb6/ezI2RpZa): that knight guards both d5 and e4.
- **Not just to gain space.** The pawn [leaves c5, a5 and c6 behind for good](https://lichess.org/study/czruExb6/WKTPCtl3).

### ...f6 against a pawn on e5

```board One move early
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 6.e5 a6 7.Nc3 Nc6 8.Be2 Bg4 9.O-O
arrows: e7e6 green, f7f6 blue, f1e1 red, e1e6 red
squares: e6 red, e5 yellow
line: 9...f6 {The right break, but look at your king and White's rook.} 10.Re1 {White doesn't even hurry to take.} e6 11.exf6 Bxf6 12.h3 Bxf3 13.Bxf3 Kf7 {Now the king has to hold e6.} 14.Bg4 {And two white pieces look at it.}
text: The f-pawn leaves e6 and the e-file behind. Your king is on that file, and White's rook needs one move to get there. So shut it with 9...e6, castle, and push later, with a rook behind the pawn.
```

```board The same push at the right time
moves: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5 6.e5 a6 7.Nc3 Nc6 8.Bd3 Bg4 9.Be3 e6 10.h3 Bxf3 11.Qxf3
arrows: f7f6 green, c6e5 blue, g7e5 blue, d4e5 red
squares: e5 yellow
line: 11...f6 {Your pawn, your knight and the bishop behind them aim at e5, and only the d-pawn guards it.} 12.O-O fxe5 13.dxe5 Nxe5 {With a hit on the queen and the bishop.} 14.Qg3 Nxd3 {A pawn up, and White's best bishop has gone.}
text: e6 loses its neighbour here too. But White can't get at it: the king on e1 and the bishop on e3 are both in a rook's way. Wait for White to castle long, and the open lines are White's.
```

- **At once**, when White's king is still on e1, or something blocks the e-file.
- **After ...e6 and castling**, when White has castled short.
- **...g5 instead**, when White has pawns on e5 and f4. ...f6 would let e6 in. ...g5 hits the pawn that holds e5.

### ...e5, ...c5 and ...d4

- **...e5** at a pawn on d4 frees your light bishop. Play it when a knight and a bishop look at e5, and not when White has a pawn on e4 already: then d5 comes with a guard behind it.
- **...c5** at a pawn on d4 suits you if you like playing against a lonely pawn.
- **In the Carlsbad, look at d5 before you touch the c-pawn.** On c6 it's the only pawn that guards d5. After ...c5 White trades there, swaps off the pieces round d5, and takes it.
- **...d4** opens the d-file, so get your queen off it first. In the Queen's Gambit with White's bishop on f4 and queen on c2, White castles long, and a rook looks at her through your pawn. So a move like ...Qa5 comes first.

### ...f5 and ...a4

- **...f5** in a locked centre, when White's e-pawn can't take because something hangs behind it, or when the push hits a piece as well.
- **...a5-a4** at a pawn on b3, when White's rook has left a1. The a-file is yours, whether White takes or not.

## When to leave it alone

```board A pawn that keeps a door shut
fen: r1bqr1k1/pp1n1ppp/2pbpn2/8/2BP4/1PN1PN1P/PB3PP1/R2Q1RK1 b - - 0 11
arrows: b7b5 green, c8b7 green, c4f7 red, f3g5 red
squares: e6 yellow, f7 red
line: 11...b5 {White's bishop has to leave the diagonal, and yours gets b7.} 12.Bd3 Bb7 13.Ng5 h6 14.Nge4 Bf8 15.Rc1 a5 {And both of your breaks are still there.}
text: The count on e5 is fine, so ...e5 is the move the hand wants to play. But the pawn on e6 is all that stands between White's bishop and f7. After 11...e5 12.Ng5 two pieces hit f7, and yours have to run around to guard it.
```

```board The f-pawn is part of the king's house
fen: r2q1rk1/pp1bnpbp/2npp1pB/2p5/2P1P2P/2NP2P1/PP1Q1PB1/R3K1NR b KQ - 0 10
arrows: g7h6 green, f7f6 green, h4h5 red, d2h6 red
squares: g6 yellow
line: 10...Bxh6 {First the piece White attacks with.} 11.Qxh6 f6 {One step, not two. Now ...g5 answers h5, and White's queen would be locked in.} 12.Qd2 Nd4 13.Nce2 e5
text: ...f5 is the usual plan in this structure, and today it's wrong. White wants h5, and g6 needs its neighbour. After ...f5 you're attacking a pawn, and White is attacking a king.
```

- **Nothing is running away?** Then [the threat may be worth more than the break](https://lichess.org/study/mKA4o9Sh/g0DruLQT). Bring your worst piece first. When there's no move left that makes the break better, play it.
- **But don't wait for the perfect moment** if White's next move would stop you.

## When White breaks first

Now the three replies are yours. Don't take by reflex: [whoever takes often helps](https://lichess.org/study/3hXzTQFU/TMgTJIPK) an enemy piece to a better square.

- **Push past**, when your pawn takes a good square from White's pieces, and a piece of yours can take over what it guarded.
- **Leave it**, when your pawn is well guarded and White's pieces are in each other's way. First check whether White's pawn can go on and hit something.
- **Take**, when your pawn has no guard, or when it leaves White with a target. Against white pawns on d4, e5 and f4, ...cxd4 gives you d4 to attack for the rest of the game.

```board Push past, and let the bishop take over
moves: 1.d4 d5 2.c4 e6 3.Nf3 Nf6 4.g3 Nc6 5.Bg2 dxc4 6.O-O Rb8 7.e3 b5 8.a4
arrows: b5b4 green, c8a6 green, a6c4 blue, a4b5 red
squares: c3 yellow, c4 yellow
line: 8...b4 {White's knight has lost c3, and the a-file stays shut.} 9.Nbd2 Ba6 {The bishop does the pawn's old job.} 10.Qe2 Be7 11.b3 Na5 12.Ne5 O-O 13.Ndxc4
text: White wants to take on b5 and then on c4. If you take on a4, you remove the guard of c4 yourself. If ...Ba6 comes first, White takes on b5, and the bishop that takes back is hit by Nc3.
```

```board Leave it, and watch one square
moves: 1.d4 d5 2.Nf3 Nf6 3.e3 e6 4.Nbd2 c5 5.c3 Nc6 6.Bd3 Bd6 7.O-O O-O 8.dxc5 Bxc5 9.e4
arrows: d8c7 green, c7e5 green, e4e5 red
squares: e5 yellow
line: 9...Qc7 {If e5 comes now, ...Ng4 hits that pawn three times.} 10.Qe2 h6 11.e5 Ng4
text: White's bishop, knight and queen all have the e-pawn in their way. Take it, and you clear the road for them. Push past, and Nb3 wins the pawn. So let it stand, and look after the one thing White wants: e5.
```

## What people mix up

- **"One more guard, to be safe."** In the Dragon ...e6 prepares a break that works already, and the bishop on e3 gets c5 for it. Count, and if it's enough, go.
- **"The count is fine, so it's on."** It's the first check of four. Two boards of this guide have a good count and a bad break.
- **"It's a pawn move on my wing, so it's a break."** [Not every push opens something](https://lichess.org/study/mKA4o9Sh/k62DKXAP). If the pawn it hits can simply walk past, nothing does.

## Where teachers disagree

- **Front or back of a chain?** [One rule](https://lichess.org/study/mKA4o9Sh/68roJaId): the back when your pieces can gang up on what's left, the front when you want a file at the king.
- **At once, or improve first?** [Jan Markos](https://en.chessbase.com/post/the-winning-academy-24-the-most-suitable-moment-for-a-pawn-break) breaks at once when his pieces are better placed for what opens, and waits when he can still improve and the other side can't.
- **Keep the pawns facing each other, or take?** Some say never take first. Others say [the side with more room likes it that way](https://lichess.org/study/DfykLE85/99Nhg5Cj),
  and that you should [ask again whenever one side has finished developing](https://lichess.org/study/krKC6NO4/v4khIYS9).

## Games to play through

- [Vaishali - Adhiban, 2023](https://lichess.org/broadcast/tata-steel-challengers-2023/round-5/cBp9LSA8/dLvWNsKr#31): ...b5 against the bind, when there's nothing left to improve.
- [Kouskoutis - Galopoulos, 2024](https://lichess.org/broadcast/greek-team-championship-2024--boards-1-40/round-7/8av4DYFg/DVAbLdXd#29): ...b5 one move before a white bishop stops it for good.
- [Puranik - Lamard, 2025](https://lichess.org/broadcast/french-top-16-club-championship-2025--a-pool/round-4/EUmIHUUc/75XGU00B#25): White is ready for b4, so Black opens the centre first.
- [Gokerkan - Santos Latasa, 2025](https://lichess.org/broadcast/cct-chessable-masters-2025--play-in-swiss/round-3/ITM1JC7Y/Z8NoGEGC#35): ...f6 as a defence. It hits e5 and clears f7 for the rook that guards g7.
- [Pulian - antonioraimondo, 2026](https://lichess.org/game/dOyeS6Wu#31): ...g5 at the pawn that holds e5.
- [Galiana Fernandez - Espinosa Aranda, 2021](https://lichess.org/broadcast/spanish-championship/round-7/aVIhz3pN/61foyFQo#39): everybody looks at ...f6, and Black plays ...Nf5.

## Sources

- [Jan Markos: the most suitable moment for a pawn break](https://en.chessbase.com/post/the-winning-academy-24-the-most-suitable-moment-for-a-pawn-break): when to break at once and when to improve first
- [Max Illingworth: a sour central break](https://www.chess.com/blog/Illingworth/a-sour-central-break): what goes wrong when a good break comes too soon
- [Coach Heisman: questions and answers](https://www.chess.com/article/view/qampa-with-coach-heisman-nov-23-2012): trade, push past, or let the pawns stand
- [Chess.com forum: pawn pushing and breaks](https://www.chess.com/forum/view/general/pawn-pushing-and-breaks): what players ask about breaks
- [Lichess study on breaks in master games](https://lichess.org/study/mKA4o9Sh/9oYv43Iy): one move against the other side's break, and then your own
- [US Chess: a Lichess study of recent games](https://lichess.org/study/czruExb6/ezI2RpZa): what ...b5-b4 is really after
