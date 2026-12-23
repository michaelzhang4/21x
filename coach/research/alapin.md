# The Alapin and other c3 systems: research

<!-- progress -->
**Progress, stage 2** (token cap: 8 lessons in all, then `chapter.json`, then stop).
- Written, full check clean: 01, 02, 04, 06, 09, 11, 12, 14 and `chapter.json`. That is all 8 lessons of the cap.
- Next: nothing more for this chapter unless there are tokens left.
- Not written (material in sections 12 and 13): 03, 05, 07, 08, 10, 13.
- Tip for whoever continues: material and positions are below; the game Sindarov - Gukesh is used in lesson 14, so other chapters should leave it here.
<!-- /progress -->

Stage 1 notes for the `alapin` chapter. Two roads lead here:

- **Hyper move order**: 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4 d5, then 6.e5 a6 or 6.exd5 Nf6.
- **Real Alapin**: 1.e4 c5 2.c3 Nf6 3.e5 Nd5.

**How to read this.** Opinions, board checks and game results are kept apart:

- [S11] and so on: something a person wrote. My wording, link at the end. An opinion, not a fact.
- [E]: checked on the board with `coach/ask` on 22 December. "Costs 5" means five percentage points of winning
  chances less than the best move. Deeper searches than those in `reach.json`, so where the two differ, these count. "Stored" means the number comes
  from `reach.json` only and still needs a look.
- [M]: results of master games (Lichess masters database, both players about 2200 or more). Scores are Black's.
- [G]: results of real online games of 2300+ players from `ask games` and `ask similar`; see section 11 for the caveats.
- "Mine" marks a conclusion I drew myself.

Numbers are for us, never for the lessons.

## 1. Where the games go

Out of 100 games as Black (`reach.json`), with what opponents of 1800-2500 usually choose:

| Position | Games | What White does next |
|---|---|---|
| 2.Nf3 g6 3.c3 | 5.7 | 4.d4 84%; most of the rest is 4.Bc4 (belongs to `anti-sicilians-attack`) |
| ...Bg7 4.d4 cxd4 5.cxd4 | 4.7 | |
| ...d5 6.e5 | **3.6** | 76% of the time |
| ...d5 6.exd5 | 0.8 | 17% |
| ...d5 6.Nc3 | 0.2 | 4% |
| 6.e5 a6 7.Nc3 | 1.9 | 54%; then 8.h3, 8.Be3, 8.Be2, 8.Bd3 about equally often |
| 6.e5 a6 7.h3 | 0.8 | 21%; with the transposition, 7.h3 Nc6 8.Nc3 is reached in 0.83 |
| 6.e5 a6 7.Bd3 | 0.4 | 11% |
| 6.exd5 Nf6 7.Nc3 / 7.Bb5+ | 0.5 / 0.2 | 64% / 24% |
| 2.c3 | **3.7** | |
| 2.c3 Nf6 3.e5 Nd5 | 3.1 | 4.d4 68%, 4.Nf3 21%, 4.Bc4 7% |
| 4.d4 cxd4 | 2.1 | 5.cxd4 61%, 5.Nf3 31%, 5.Qxd4 7% |
| 5.cxd4 d6 6.Nf3 Nc6 7.Bc4 | 0.65 | |

Three things follow.

1. **The wedge (6.e5) is the chapter.** It is more than four times as common as 6.exd5, whatever books call critical.
2. **People don't lose these positions in one move.** Average losses per move are small, 1 to 7 points. The
   damage is drift: pieces on the wrong squares, a break never played. So the lessons must teach plans, and may call
   a move a mistake only where the board says so.
3. **The same three pawn structures come out of both roads** (section 2). Teach structures once and reuse them.

## 2. The big picture: one pawn on d4, three different jobs

White plays c3 so that ...cxd4 can be answered by cxd4. That works, and White gets the big centre. But look at what
it leaves: White's c-pawn is gone and the e-pawn will soon be on e5 or off the board. **So no White pawn can guard d4
any more**, unless you hand him one by trading on c3 or e3. Almost every plan in this chapter, for both sides, is about
that pawn. (Mine; the facts tool confirms "no pawn can guard d4" after 6.e5.)

It comes in three forms. The first question in any game is which one is on the board.

| | The wedge | The isolani | The pair |
|---|---|---|---|
| Pawns | d4 + e5 against d5 | d4 alone, no Black pawn on d5 | d4 + c3, after ...Nxc3 bxc3 |
| Comes from | 6.e5; 2.c3 Nf6 3.e5 Nd5 with ...d5 | 6.exd5; 2.c3 Nf6 with 6.exd6 or ...dxe5 | 6.exd5 Nf6 7.Nc3 Nxd5 8.Bc4 Nxc3 |
| Can d4 move? | No, ...d5 stands in front | Yes, unless a piece stands on d5 | Only with help from c3-c4 |
| So it is | a fixed target | a target **and** a threat (d4-d5) | strong if c4 comes, weak if it doesn't |
| Your first job | bring attackers to it, remove its guards | put a piece on d5 | hold c4 |
| Your break | ...f6 against e5 | none needed; ...e6 or ...e5 later | ...e5 or ...b5 later, once c4 is held |
| White's hope | space, kingside attack, a bad bishop on c8 | open lines, d4-d5 | c3-c4 and a rolling centre |

Three questions to ask yourself, in this order: **Which d4-pawn is it? Can it move? Who guards it?** (Mine.)

What people say about it:

- White gets a centre but pays with the c3 square: the knight wants it and the pawn is on it. Black should use that
  moment to hit the centre before it is supported. [S17][S9][S43]
- Playing "normal Dragon moves" (...d6, ...Nf6, ...O-O) and waiting is what makes Hyper players feel run over here. The
  c3 systems are the one Anti-Sicilian where the set-up must react at once. [S9][S5]
- White's c3 set-ups are safe rather than sharp: small edges come easily, real ones don't. Several strong players
  recommend them for exactly that. [S4][S50][S35]

## 3. The full centre: 5.cxd4, before White has backed it up

**What White wants.** Nc3, Be3, h3, Bd3 and castling, with pawns on d4 and e4 that take every good square from your
pieces. Once Nc3 is in, e4 is guarded and hitting it is slower.

**What decides it.** Right now e4 has no guard at all: the knight is still on b1, the bishop on f1. A pawn or knight that
hits e4 *now* makes White spend a move or commit a pawn.

**Black's ways to play** [E: all four within one point of each other]:

- **...d5**: the straight answer. White has to pick a structure: e5 (wedge), exd5 (isolani), or Nc3 (pawn swap that
  leaves White the isolani at once). Called the right move by [S43] (citing GM Perelshteyn), [S1] and [S11].
- **...Nf6**: hits e4 with a piece and invites e5; the knight goes to d5 (then it is a 2.c3 Nf6 line with ...g6 in) or to
  e4, where ...d5 backs it up. Good if you know those positions. Lugovskoy-Fedoseev shows it from the other move order.
- **...d6 or ...Nc6, then ...Nf6**: slower. The board says it is just as playable; the practical price is that White gets the
  set-up he wanted. Masters score worst with it: 36% after ...d6 against 43% after ...d5 [M].
- **...e6 is the one to unlearn** [E: costs 8]. It takes away the c8-bishop's way out, doesn't hit anything, and h4-h5
  comes at once.

**After 5...d5 6.Nc3 dxe4 7.Nxe4** White already has the isolani, and you didn't have to spend time winning the pawn on d5
back. Develop so that a piece lands on d5: ...Nf6 (offering a trade of knights, the best move [E]), or ...Nh6-f5 to hit d4. Not ...Bg4:
Bc4 and Qb3 hit f7 and b7. Section 5 applies.

## 4. The wedge: d4 and e5 against your d5

This is the player's most common structure from White's quiet Sicilians, and the one learners call unpleasant. It is a French Advance with three differences,
and each helps to explain a plan:

- **Your c-pawn has already been traded.** So there is no ...c5 break; ...f6 is your only pawn break, and the c-file is open for your rooks.
- **Your light bishop is not locked in** (yet). ...e6 waits until it's out.
- **Your king bishop stands on g7**, behind e5. It's asleep, but it is already aimed at e5 when ...f6 comes. (Mine; French advice from [S30][S44a][S45].)

### 4.1 What e5 took and what it gave

| It took from you | It gave you |
|---|---|
| f6 (your knight's square) and d6 | a pawn on d5 that no pawn can hit, because his c-pawn is gone |
| your g7-bishop's diagonal | f5 and g4 for the light bishop, f5 for a knight |
| room on the kingside | a d4 pawn that can't move and can't be guarded by a pawn; e5 depends on it |

[S42][S11][S37]

### 4.2 White's plans, and how to see each one coming

1. **Bb5xc6, then a knight to c5 (Nb3 or Na4).** It removes the one piece of yours that hits both d4 and e5 and leaves dark squares he can sit on. Sign: no ...a6 yet and your knight
   on c6. Kramnik-Vachier-Lagrave shows it. A strong clue from ChessPub: when White gives up this bishop for that knight, he knows what he's doing. [S2][S31]
2. **h4-h5.** Sign: you have played ...e6 with the bishop still on c8 and no knight near the kingside. [S46][S47][E]
3. **g2-g4**, to drive a piece from f5 or stop it getting there. Sign: h3 is in and your ...Bg4 has been swapped. The price for him: his own bishop loses g4, his king gets
   airy, and f4 is a hole. [S48][E]
4. **Nh4 or Ne1, swapping light bishops, then f2-f4.** Sign: the f3-knight is free to move because your queen doesn't see h4. [S46][E]
5. **Hold e5 with everything**: Bf4, Re1, Qe2. Sign: Bf4. [S47]
6. **Na4 with b6 and c5 in view.** Sign: you have played ...a6 and your queen or rook stands on b6 or c8. [E]
7. **Bg4 (his bishop) against e6.** Sign: your light bishop is gone and you are about to play ...f6. [E]

### 4.3 Where your pieces belong, and why

- **Queen's knight: c6.** It hits d4 and e5 together. This is the piece White most wants to remove, and what ...a6 protects from Bb5.
- **Light bishop: g4 (or f5), then usually off the board.** In most French structures this is the bad piece. Here it can leave, and trading it for the f3-knight takes a guard from both d4 and e5.
- **King's knight: f5.** It hits d4 and e3, and no pawn can chase it without g4. Two roads: through h6 or, after ...e6, through e7. [S30][S44a][S48]
- **Dark bishop: stays on g7.** It has one job, e5. Don't swap it for his dark bishop unless you get something for it. [S49][S47]
- **Queen: d8 for a while.** From there she guards d5, sees h4 and g5, and takes back on f6. ...Qb6 hits b2 and d4 but leaves d5: if White has a knight on c3, look at Nxd5 and Na4 first. [S11][S10][E]
- **Rooks: c8 always useful, f8 for ...f6.** White has no c-pawn, so c2 and c4 are entry squares.
- **King: short**, usually after the knight has reached f5.

### 4.4 When ...Bg4 is right

The point isn't the pin. The point is that the f3-knight guards d4 *and* e5, and you may swap it off.

- **Yes** when White's queen's knight is already on c3: nobody can recapture on f3 and guard d4 again as a knight. [E: best against 8.Be2; stored: also against 8.Be3, 8.Bd3 and 8.a3]
- **Less so** when that knight is still on b1: after Nbd2 a second knight takes over. Still fine, and then ...f6 follows at once while the pin helps. [E: 7.Bd3 Nc6 8.O-O Bg4 9.Nbd2 f6]
- **Look at b7 and f7 first.** Qb3 hits b7 and d5 when the bishop leaves c8 early. With White's bishop on c4 or b3, Bxf7+ and Ng5+ win your bishop. [E]
- After h3, **take**. A retreat to f5 runs into g4. [stored]

### 4.5 When ...f6 is right

The logic: he has built something on e5; you let him, then you knock it down and stand there yourself. [S13] What has to be true:

1. **e5 has no more guards than attackers.** You have the knight, the bishop on g7 (after the f-pawn goes) and the pawn. [S10]
2. **e6 stays safe.** Once the f-pawn has moved, e6 has lost its pawn guard, and his light bishop goes to g4 to hit it. You're fine in three cases: your bishop is still on c8; **your knight
   stands on f5, in the middle of the g4-e6 line**; or his own pawn stands on g4. [S10][S13] The board bears this out in four positions [E]: straight after ...Bxf3 the break costs 11 (Bg4!);
   after 12.g4 it costs nothing; with the knight on f5 it's the best move; and in Ceres-Bogdan, where that knight had been traded, it loses at once to Bxe6+. (The three cases are mine.)
3. **He can't answer with f2-f4.** A knight on f3 is in his own pawn's way. [S10][S13]
4. **He isn't ready for the open e-file**: king in the centre, or no rook on e1. [S12]

What comes out of it:

- **exf6 Nxf6**: your worst knight gets its best square and your bishop and rook wake up. His d4 is an isolani, your e7 or e6 is backward. Now ...Nh5-f4, ...Rxf3 ideas, ...Bf5. White's hope: a knight on e5.
- **exf6 Qxf6**: offers queens; d4 is left without the piece that guarded it.
- **fxe5 dxe5**: e5 has lost its base. But **look at your own d5**: the d-file is open, and his queen now looks at it. ...d4 or ...e6 at once.

### 4.6 "Nothing is hanging. What now?" The four plans

The normal picture: White Be3, Bf3, Nc3, Qd2, castled; you ...Nc6, ...Nf5, ...e6, ...Bg7, castled. The first three are within three points of each other [E].

1. **...f6.** d4 is the only guard of e5 and d4 itself is under fire. After exf6 Qxf6 all your pieces look at d4 and f3. Vykouk-Straka. Choose it when e5 has just one guard.
   In real games with these pawns the players who got it in did clearly better [G]. Afterwards watch Bg5: your queen on f6 is short of squares, so ...Nd6 (heading for c4 or e4) comes
   before the natural rook moves; in lesson 4's position ...Rad8 loses the exchange and ...Rf7 a piece, both to Bg5. [E]
2. **The c-file.** ...Rc8, then ...Na5-c4 or ...Nb4-c2, doubling on c4. Ceres-Bogdan. Choose it when White has spent moves on the kingside or his rook has left a1-c1.
   One warning: when the c6-knight leaves, d4 is free again and Bg5 may come with a hit on your queen.
3. **...Nxe3.** Swap the knight for the bishop that guards d4 and the dark squares. White's f-pawn comes to e3 and d4 is guarded by a pawn again, but his dark squares have lost their only keeper and e3 is backward. Then ...f6.
   Choose it when Bxf5 or g4 is coming anyway.
4. **...h5.** Keeps the knight on f5 by stopping g4. Good *before* you castle, when g4 is his only plan. After castling, players who pushed it did worse [G].

Most people play ...b5 here. It costs little, it just has nothing to hit. [E]

### 4.7 Trades

| Trade | For you? | Why |
|---|---|---|
| Light bishop for the f3-knight | yes | your problem piece for a guard of d4 and e5 |
| Light bishops | yes | same reason; but keep e6 in mind |
| f5-knight for the e3-bishop | often | removes a guard of d4, but gives d4 a pawn guard on e3 |
| c6-knight for his b5-bishop | no | he gives his good bishop, but gets the only piece that hits d4 and e5 together, and c5 becomes his [S2] |
| Dark bishops | no, while e5 stands | yours is the piece that makes ...f6 work, and it guards your king [S49][S47] |
| Queens | yes | his space is worth an attack, not an ending; d4 stays weak [S10][S30]. The plan that went best of all in real games [G] |

### 4.8 Endings

Good for you: queens off, his bishop stuck behind d4 or looking at nothing, your knight on f5, or on e4 after ...f6, your rook on the c-file. With d4 fixed he can never let go of it.
Stoyanov-Bogdan is the picture: the bishop tucked away on g8 to guard d5 and e6, rooks on the c-file, and d4 falls. [S46][S30]

Bad for you: his knight on e5 or c5 that you can't chase, your light bishop still on c8, or your e-pawn hit from the front with rooks on. [S30]

## 5. The isolani: White's d4 pawn with nothing beside it

Arises from 6.exd5 Nf6, from 5...d5 6.Nc3 dxe4, and from 2.c3 Nf6 when the e5-pawn comes off (6.exd6 Qxd6).

**What White wants.** Open lines for his bishops, a knight on e5, the queen on e2/f3/g3, a rook on e1, and the push d4-d5
that swaps his weakness off and opens the board for better-placed pieces. If he does nothing he slowly loses the pawn, so
he *has* to act; that is why passive play against him is dangerous and calm play is not. [S15a][S24]

**Your order of work: blockade, trade, attack.** The articles I read all give these three steps, and the Tal Academy adds that the usual
way to go wrong is to skip the first. [S24][S20][S51][S44b]

1. **Blockade.** A piece on d5, best a knight: it stops d4-d5, can't be hit by a pawn, and looks at b4, c3, e3 and f4. A
   second knight that can replace it makes the blockade last (...Nb6 and ...Nfd5, or ...Nd7-b6). [S20][S27][S28]
2. **Trade minor pieces.** Each trade takes away an attacker and leaves the pawn where it is. A useful count: with all four
   minor pieces each, the owner is happy; three is even; two or fewer favours you. [S25] The best ones remove a guard of d4
   or his good light bishop. [S15a][S24] **But don't give your light bishop for the f3-knight as a routine.** Players who did so with this
   structure scored worse, and those who put the bishop on e6, behind the d5 knight, scored better [G]. Swap on f3 when d4 falls at
   once (Acs-Almasi, De Dovitiis-Delgado), not to "follow the rule".
3. **Attack it, with the heavy pieces on.** Rook to d8 or d5, queen behind it, then a pawn break (...e5 or ...c-pawn if you
   have one) against a pinned pawn. If every rook and queen comes off, his king guards the pawn and it is often a draw.
   [S20][S23][S15d][S51]

**The Dragon bishop is already in place.** In the usual isolani from 1.d4 or the Caro-Kann, Black has to find a job for his
dark bishop. On g7 it looks at d4 from the first move. The price: no pawn on e6, so e7 and f7 can be hit down the e-file
and on the a2-g8 diagonal. (Mine.)

**What your pieces do:** knights b6 and d5 (or c6 once d4-d5 is stopped); light bishop to e6 to help hold d5; queen to d6 or d7;
rooks c8 and d8. ...h6 to ask a bishop on g5 is fine on the board but went badly for people, probably because it gives his queen and bishop a target. [E][G]

**When giving him the isolani is right:** when he is behind in development or pieces are already coming off. When he has all his
pieces out and pointing at your king, it is a real weapon. [S15d][S15b] Club players find owning one against a good
opponent painful, so don't be shy about giving it. [S15e]

**Endings.** With only minor pieces left, your king walks to d5 (or your knight sits there) and d4 falls. Kveinys-Malakhov is the
model: blockade, trade, trade, king to d5. [S15c] But with a second weakness you win faster than with one: make him
guard two things. [S26]

**Taking back on d5 (after 6.exd5).** ...Nf6 first, then take with the knight. Taking with the queen lets Nc3 hit her and gives
White a free move; on the board it costs only 4, but people score eight to ten points worse with it. [S43][S11][E] The pawn on d5 won't run away: after 7.Bb5+ Nbd7 the knight goes to b6 and there are two hits
on d5. The question whether to take at once or castle first is below in "Where sources disagree".

## 6. The pair: d4 and c3 after ...Nxc3

After 6.exd5 Nf6 7.Nc3 Nxd5 8.Bc4 Nxc3 9.bxc3 White no longer has an isolani. His c3 pawn guards d4 and wants to go to c4,
when the two pawns together take c5, d5, b5 and e5 from you.

- **If c3-c4 comes with his pieces behind it, he is better. If it never comes, c3 and c4 are a hole and a target on your
  half-open file.** That is the whole fight. (Mostly mine; [S15b] on turning one structure into the other.)
- So the first job is to stop c4 at the moment of the trade: ...Qc7 hits the bishop on c4 and lines up on c3. Then
  ...Nc6-a5, ...Be6 and a knight on c4. Hebden-Anand is the model game, and a knight on c4 is the plan with the clearest success in
  real games of all those I tested. [G]
- Until his bishop has left c4, keep ...Bg4 out of your head: Bxf7+, Ng5+ and Qxg4. After ...Nxc3 it loses at once, and after ...Nb6 9.Bb3 it is bad as well. [E]
- **Trading on c3 without that follow-up just repairs his pawns.** When you already hold d5 (for example 2.c3 Nf6 3.e5 Nd5 4.d4
  cxd4 5.cxd4 d6 6.exd6 Qxd6 7.Nc3), developing keeps the isolani on the board and is the better choice. (Mine, from [E].)
- The rule: *trade on c3 when you can stop the pawn that recaptures from moving on.*

## 7. 2.c3 Nf6 3.e5 Nd5: the same pawns, with your knight already in the centre

**What each side got.** White has space and a pawn on e5 that can be hit by ...d6 at once. You have a knight on d5 that no pawn can hit
except by c3-c4, which leaves a hole on d4 and makes c3 a wasted move. 3...Ne4 loses the knight to d3: every square it can go to is covered. [S32][S17]

**What you'll meet.** Strong players have moved from 4.d4 towards 4.Nf3 since about 2019 [S18], but at 1800-2500 4.d4 is still three times as common.

**Your three jobs**

1. **Hit the front pawn with ...d6.** e5 takes f6 and d6 from you. ...d6 makes White trade it, and then you are in an isolani
   (section 5) or an open position with good squares. [S42][S7]
2. **Bring ...Nc6 with a hit on d4**, then decide where the d5 knight lives.
3. **Solve the light bishop**: g4 or f5 before ...e6, or ...e6 and b7. If White's bishop reaches b3, trade it with ...Be6.

**The knight on d5 after Bc4.** ...Nb6 hits the bishop and gains a move, but leaves d5 and takes the knight away from the kingside.
Staying with ...e6 keeps it in the middle and shuts the c8 bishop in for a while. Strong players do both; pick by the pawn
structure you want. [S7][S8] If White takes on d5, ...exd5 opens the c8 bishop's diagonal and you are happy. [S16]

**The sleeping danger is e5-e6.** With White's bishop on b3 (or c4) and Black pawns on f7 and d6, a pawn on e6 is guarded by
the bishop and tears open your king. So before you play a quiet move, ask what e6 does. Taking on e5 first removes the
question. With the bishop on b5 instead, nothing stands behind e6 and almost every sensible move is fine. (Mine, from [E].)

**The bluff on f7.** After ...Nb6 about one opponent in seven at 2000 plays Bxf7+ Kxf7, Ng5+. You are clearly better on the board, and people still
score under half as Black. ...Kg8 is better than ...Ke8; answer Qf3 with ...Qe8 and then ...g6. Almost anything else allows Qf7 mate. [E]

**...e6 is a good move here,** once the light bishop has a job or a way to b7: Black did better in games where it came within ten moves. [G]

**5.Nf3 (instead of 5.cxd4).** White leaves the pawn on d4 and dares you to take on c3. The d4 pawn is what stands between his queen and
your knight on d5; take on c3 at once and the queen takes the knight. [S42][S27] Later, when the knight has moved, ...dxc3
is legal but Nxc3 gives White a big lead in development for a pawn that did nothing. Leave it there: it blocks his own
queen, and he will have to spend a move on taking it.

**White's long plan** is not an attack. Tiviakov and Sveshnikov, the two great experts for White, both describe the same recipe:
swap queens and pieces, keep the queenside majority (a, b and c pawns against a and b), and win a long ending with it.
Queens coming off doesn't mean you are equal. [S35][S49] In that ending your majority is on the other wing: king to the
centre first, then roll the e- and f-pawns. [S19]

**Dark-squared bishops.** While White has a pawn on e5, trading them helps him: it was your bishop that hit e5 and guarded the
squares around your king. [S49][S47]

## 8. Where sources disagree

1. **Is ...Bg7 before ...d5 wrong against 3.c3?** Greet, IllCom and others prefer 3...d5 at once; pfren says an early ...Bg7 complicates your
   life; GMVillads won't recommend ...g6 set-ups here at all. Sievers, Perelshteyn (through IllCom) and FightingDragon are happy with 3...Bg7
   and 5...d5. [S2][S43][S5][S9][S1] Even with 3...d5 4.exd5 Qxd5 the advice is not to hurry the bishop to g7, because of 5.d4 Bg7 6.Nbd2. [S3] Masters score the same either way, 41% and 40% [M]. The repertoire's move is fine; it just gives
   White the space he likes, so you must know what to do with a closed bishop.
2. **Which sixth move against the wedge?** ...Bg4 (Sievers, FightingDragon), ...Nc6 (most games), ...Nh6 (Gashimov, Guseinov), ...a6 (IllCom).
   [S1][S2][S43] The board puts ...a6 first and the others within three points [E]. Masters rarely choose ...a6 and did badly with it, 30% in 68 games, mostly because of
   7.h3 [M]. Strong online players did *best* with it, about six points better than their ratings predict, 7.h3 included [G: 239 games]. And opponents at
   1800-2500 answer 7.Nc3 more than half the time, when ...Bg4 comes anyway. So ...a6 is a good choice for this player, and 7.h3 is the test to prepare for.
3. **What should White play, 6.e5 or 6.exd5?** Ocal and MNb think 6.exd5 is harder for Black; Coldfield1994 and the board think 6.e5. [S11][S2][S42] Opponents play
   6.e5 four times as often, so the disagreement hardly matters.
4. **Attack the head (e5) or the base (d4)?** Nimzowitsch's rule says the base. Answers on Chess SE add: attack where your pieces already point,
   and take the head when the base is well guarded. [S14][S12][S13] In this structure both hang together: e5 is guarded by d4, so
   every extra attacker on d4 also makes ...f6 stronger.
5. **...f6 early or late?** Early, while the c8 bishop still guards e6 and the f3-knight blocks White's f-pawn [S10][S13]; or late, after ...Nf5 and castling, when
   the rook stands on the f-file. In real games the early break made no difference overall, the late one helped clearly [G]. On the board it depends on ...Bg4: when that move is
   available, play it first; when h3 has stopped it, break at once [E].
6. **Is the backward e-pawn after exf6 a serious weakness?** Exeter: White usually gets the better ending. Chess SE: a weakness counts only if it can be attacked, and it takes White
   a long time to get there. [S30][S12] Check who holds e5: if White gets a knight there for good, he's better.
7. **Taking back with the e-pawn, ...exf6.** It keeps the king covered and leaves holes on e6 and d6. The two model
   losses below (Ding, Smirin) speak against it. It costs 5 and people score about seven points worse with it [E].
8. **...Nb6 against Bc4 in the 2.c3 lines.** ThrillerFan calls it an amateur's mistake and wants the knight kept on d5; FrogCDE answers that it scores the same and that
   world-class players use it; pfren says all the replies are fine. [S7] The board agrees with pfren: ...Nb6, ...dxe5, ...Be6 and ...e6 are within three points [E]. Masters: ...Nb6 51%, ...e6 47%, ...dxe5 55% [M].
9. **After 6.exd5 Nf6 7.Nc3: take on d5 at once or castle first?** Ocal: now, or you may struggle to win it back. [S11] The numbers agree: 56% against 50% [M].
10. **How to beat an isolani: trade everything or keep the heavy pieces?** Everyone agrees on trading minor pieces. Silman, ChessBase and the attack-and-defence article warn against
    trading all the rooks and queens too. [S20][S51][S23] Exception: when your king gets to d5 first, as in Kveinys-Malakhov. And [G] adds: trading the light bishop for a knight is not free.
11. **Is 2...Nf6 fun or misery?** A learner writes that he only ever defends; stronger players say he gets free piece play. [S6][S8] The difference is ...d6 on time.

## 9. Confusions worth clearing up

1. **"My Dragon bishop is blocked, so the opening failed."** The bishop is the reason e5 needs guarding and the reason ...f6 works. It sleeps until then. Don't let it be traded
   for White's dark bishop while e5 stands. [S49][S10]
2. **"Attack the base, so ...f6 must be wrong."** See disagreement 4. In the French the base d4 is hit with ...c5; here your c-pawn has already gone, so ...f6 is the *only* pawn break you have.
   That's the biggest difference from the French, and the reason the break comes up in almost every lesson. (Mine.)
3. **"...e6 is always solid."** With the bishop still on c8 it's a wall in front of your own piece. The move belongs *after* ...Bg4 or ...Bf5. The reverse rule holds in the French only because Black has no choice.
4. **"The pawn on e6 will be weak after ...f6."** Only if White can attack it. Count what he can bring to the e-file and how long it takes. [S12][S30]
5. **"I should win the d5 pawn back with the queen."** It gives White Nc3 with a gain of time. The pawn can't be held; take it with a knight. [S43][S11]
6. **"Free pawn on c3!"** (2.c3 lines). First ask what the d4 pawn was blocking: his queen's view of d5. [S42][S27]
7. **"I must never give him the isolani / I must always trade on c3."** Two halves of one question: can you stop the pawn that is left from moving? [S15b][S20]
8. **"An isolani is weak."** On a full board it's strong. Count minor pieces, and check the square in front of it. [S25][S15c]
9. **"Knight to e7 or h6?"** Both go to f5. h6 lets White take it (and swap his poor bishop); e7 blocks the queen's guard of h4 and g5. Ask what each square lets White do. [S48]
10. **"...Bg4 is my move in this structure."** It works when the knight on f3 is a real guard of d4, when nobody can recapture and keep that guard, and when b7 and f7 are covered.
    With a white bishop on c4 or b3, Bxf7+ and Ng5+ are waiting.
11. **"I only defend here."** The feeling comes from waiting. In every structure you have one active job: ...f6 against the wedge, the blockade against the isolani, stopping c4 against the pair. [S6][S5]
12. **"What if he just gives me a pawn?"** With Bd3 and castling, White leaves d4 to a tactic: with your queen on b6, ...Nxd4 Nxd4 Qxd4 runs into Bb5+ and the queen is lost.
    The ...a6 you played switches the trick off. [S44a] But here ...Qb6 has another hole in it: Nc3 hits d5. Use ...f6, ...Nh6 or ...Bg4 instead. [E]

## 10. Model games

All from the Lichess masters database; I read the moves from the game itself. "Stop at" is the moment to ask a question; the FENs and the board's
verdict on each are in section 13 (the move played wasn't always the best one).

**The wedge**

| Game | What it teaches | Stop at |
|---|---|---|
| [Vykouk - Straka, Czech team championship 2020, 0-1](https://lichess.org/jdArUa33) | The whole plan in one game: ...Bg4xf3, knight to f5, castle, then ...f6 when d4 is the only guard of e5. Ends with a sacrifice on f3. **The best model for this chapter.** | 15.Bxf3; 19.Bxh6 |
| [Ceres - Bogdan 2018, 0-1](https://lichess.org/pu90WHhA) | The other plan: the c-file, because White has no c-pawn. The knight trip to c2 won the game; ...a5 or doubling rooks first was stronger | 17.Rab1 |
| [Dvoirys - Manik 2017, 0-1](https://lichess.org/Z9GSHoxG) | The isolani and the backward e-pawn face each other; ...e5 turns the weak pawn into the winning one | 25.f3 |
| [Neuman - Cicak 2004, 0-1](https://lichess.org/c7axnnOn) | Counting guards of d4 after ...f6 | 14.Bg4 |
| [Pridorozhni - Zvjaginsev 2023, 0-1](https://lichess.org/6p6E7ZbW) | 7.h3 and 8...f6 9.exf6 Nxf6: the knight goes h5-f4, d4 falls. At the stop, ...e5 was even better | 16.Nh2 |
| [Vlassow - Zvjaginsev 2016, 0-1](https://lichess.org/42vS0zRK) | Same structure; the rook on the f-file joins in on f4 | 19.Be7 |
| [Murzin - Galchenko 2023, draw](https://lichess.org/6SDXhFcA) | ...Rxf3: the exchange for the knight that guards d4 | 12.Bc2 |
| [Stoyanov - Bogdan 2017, 0-1](https://lichess.org/kuRAAbFr) | The ending of this structure: bishop tucked on g8, c-file, d4 falls | 25.Qxc7 |
| [Movsesian - Gashimov 2010, 0-1](https://lichess.org/HzG6Xp71), [Gharamian - Gashimov 2008, 0-1](https://lichess.org/pMmCvir6) | 6...Nh6 and ...Bf5-e4: living without ...a6 | 14.g4 |
| [Fressinet - Guseinov 2014, 0-1](https://lichess.org/GG0hhWcr) and [2019](https://lichess.org/k8Nf6G9H) | Knights to f5 and d4 | 15.Nc3 |

Warnings, White wins: [Kramnik - Vachier-Lagrave 2010](https://lichess.org/AKPHmVbH) (Bb5xc6 and a knight on c5: what ...a6 is for),
[Ding - Morozevich 2012](https://lichess.org/J6b3JWts) and [Smirin - Ivanchuk 1994](https://lichess.org/FZcMlekW) (taking on f6 with the e-pawn),
[Savitskiy - Vorobiov 2022](https://lichess.org/amj6sGWv) (grabbing e5 too soon). A famous opponent for the wedge:
[Carlsen - Nakamura 2021, draw](https://lichess.org/y52vf717), reported in [S52].

**The isolani and the pair**

| Game | What it teaches | Stop at |
|---|---|---|
| [Hebden - Anand, London rapid 2014, 0-1](https://lichess.org/6ExDYZOL) | The pair: ...Qc7, ...Be6, ...Na5-c4, and let him have the a-pawn. **Best model for ...Nxc3.** | 18.Qxa7 |
| [Kveinys - Malakhov 2000, 0-1](https://lichess.org/fdMO9Dym) | Blockade, trade, trade, king to d5, d4 falls. **Best model for the isolani.** | 15.O-O |
| [Glek - Reinderman 2001, 0-1](https://lichess.org/zsTF0o2D) | Two knights share d5; then ...Nxc3 at the right moment and ...Nc4 | 16.Rac1 |
| [Nakamura - Giri 2016, 0-1](https://lichess.org/Gk5cmKeJ) | He grabs b7 and you get the initiative. The game's ...Bd5 worked, but ...Qa5 was much stronger, so it's a tactics example, not a model of the plan | 12.Qxb7 |
| [Nanu - Navara 2009, 0-1](https://lichess.org/DbRBXqso) | ...Na5, ...Bb7, ...Rc8 against c3 and c4 | 12.Be3 |
| [Sveshnikov - Dvoirys 1996, 0-1](https://lichess.org/SMkw58PX) | The other choice, 8...Nb6, against White's great expert | |

**2.c3 Nf6**

| Game | What it teaches | Stop at |
|---|---|---|
| [Acs - Almasi 1995, 0-1](https://lichess.org/LBH8Tmyr) | Isolani with the Dragon bishop: swap the f3-knight and d4 drops | 13.h3 |
| [De Dovitiis - Delgado 2010, 0-1](https://lichess.org/yN8EUcL6) | The same trick with rooks on d8 and c8 | 17.h3 |
| [Jukic - Jankovic 2016, 0-1](https://lichess.org/j4QKbgGU) | Offer the queens and d4 is weak at once | 11.Qb3 |
| [Lugovskoy - Fedoseev 2017, 0-1](https://lichess.org/eiG3IehI) | ...g6 set-up against the wedge from this move order | 12.Re1 |
| [Karjakin - Carlsen 2019, 0-1](https://lichess.org/mpLNtEJj) | 8.Bb5 Bd7 9.exd6 e6: take back later, with a piece | 9.exd6 |
| [Mamedyarov - Giri 2020, 0-1](https://lichess.org/P7ehWlIy) | 8.Bb3 dxe5 9.d5 Na5: remove the bishop first | |
| [Tan - Mamedyarov 2022, 0-1](https://lichess.org/TwcGYaL2) | ...Be6 swaps the b3 bishop, then a race with ...h5 | 14.Qg4 |
| [Tiviakov - Bu 2013, 0-1](https://lichess.org/fBF8hhTb) | ...Bf6 against d4, with White's great expert on the other side | |
| [Erigaisi - Praggnanandhaa 2023, 0-1](https://lichess.org/2OcwACTJ) | A modern treatment with ...g6 and ...Bg7 | |
| [Savic - Can 2016, 0-1](https://lichess.org/fAGzh2uE) | 4.Nf3 d6 5.exd6 e6: the bishop takes back, not the pawn | |

## 11. What real games say about the plans

From `ask similar`: games with the same pawns, comparing players who carried a plan out within ten moves with those who didn't, ratings taken
out. The database today is 722,000 online games of 2300+ players and 8,000 master games; club games are still to come, so the numbers will move.
A plan that "worked" was often possible because things were already going well, so this is support, not proof. Only results bigger than their own
margin are listed first.

| Structure | Plan | Points better or worse |
|---|---|---|
| Quiet wedge, both castled (lesson 4) | trade queens | **+18** (±10) |
| | ...f6 | **+9** (±8) |
| | ...h5 | **-12** (±12) |
| The pair c3 + d4 (lesson 10) | a knight reaches c4 | **+14** (±7) |
| Isolani, Dragon bishop (lesson 9) | light bishop to e6 | **+5** (±4.5) |
| | light bishop given for the f3-knight | **-5** (±4.7) |
| | ...h6 | **-8** (±5.6) |
| Alapin main line, 7.Bc4 (lesson 11) | ...e6 within ten moves | **+5** (±4) |
| Alapin isolani, king still in the centre (lesson 12) | ...g6 | **-13** (±12) |

No clear difference: in the early wedge (move 7 on) ...f6, ...Bxf3, ...Qb6, the knight through e7 or through h6; in the quiet wedge ...Rc8, ...b5,
...Nc4, ...Qb6; in the open f-file structure ...Nh5, ...Nf4, ...e6, ...e5, ...Qd6; in the isolani trading knights, queens, ...e6 or ...e5.

Two more numbers worth knowing, from `ask games`:

- After 6.e5 strong online players scored about six points above expectation with 6...a6 (239 games), about as expected with ...Bg4 and ...Nc6, and five below
  with ...Nh6 (76 games).
- After 6.exd5 Nf6 7.Bb5+ they scored ten points *below* expectation as Black (82 games, 32%). That is the line where the player most needs a plan.

## 12. Outline: twelve lessons

Each lesson is one path on the board, because every step plays on from the one before. Contrasts from other lines become a short
`line` in a read step, or practice. A number after a move is what it costs [E]: up to 2 is as good as any, 5 good, 10 playable; a move is
called a mistake only at 6 or more. Percentages are how many people play it at 1800 / 2000 / 2200 / 2500. "Next" is what White really does.

Order = teaching order. Level 1 (must know): 1, 2, 3, 4, 6, 9, 11. Level 2: 5, 10, 12. Level 3: 7, 8.

W = 1.e4 c5 2.Nf3 g6 3.c3 Bg7 4.d4 cxd4 5.cxd4. A = 1.e4 c5 2.c3 Nf6 3.e5 Nd5 4.d4 cxd4.

### 1. Hit the centre before it sets
- **Start**: W. 4.7 games in 100.
- **Ask 1**: White owns the centre and has moved one knight. What do you do about it?
  - *Make him choose*: ...d5 (main, 0; 33/63/83/85%). *Invite e5, then use d5 or e4*: ...Nf6 (good, 0). *Set up first, hit later*: ...d6 or ...Nc6 with ...Nf6 (good, 0-1).
  - Tempting: **...e6** (8; 14% at 1800). It "prepares ...d5", but locks the c8 bishop in, and h4-h5 comes.
- **Ask 2**: 5...d5 6.Nc3 dxe4 7.Nxe4. He has an isolani already. How do you develop?
  - ...Nf6, offering the trade (main, 0); ...Nh6-f5 against d4 (good, 2); ...Bf5, gaining a move on e4 (good, 2).
  - Tempting: **...Bg4** (9; 15% at 1800): Bc4 hits f7, then Qb3 hits b7 as well.
- **Rule**: hit a big centre before the pieces stand behind it. *Signs*: pawns side by side, no knight on c3. *Not when*: it is already guarded; then develop and pick the moment.

### 2. The wedge: pieces first, pawns later
- **Start**: W d5 6.e5. 3.6 in 100, the most important position of the chapter.
- **Ask 1**: Your bishop has been shut in. Which pieces have to come out, to where, and which move comes first?
  - *Stop Bb5, then develop*: ...a6 (main, 0). *Swap the problem bishop now*: ...Bg4 (good, 2). *Aim at d4 from f5*: ...Nh6 (good, 2). *Hit both pawns*: ...Nc6 (good, 3; allows Bb5).
  - Tempting: **...e6** (10; 8% at 1800): a wall in front of your own bishop, and h4-h5.
- **Ask 2**: 6...a6 7.Nc3 (1.9 in 100). The bishop or the knight?
  - ...Nc6 (main, 0); ...Nh6 (good, 3); ...f6 (good, 3).
  - Tempting: **...Bg4** (6; 23/28/24/12%): right idea, one move early. Qb3 hits b7 and d5 together. Also ...e6 (10).
- **Read step**: the "what e5 took, what it gave" table from 4.1 as arrows.
- **Rule**: before you push a pawn, get out the pieces it would lock in. *Not when*: the piece has nowhere better to go; then it's a French and the pawn may move first.

### 3. Swap the guard he can't replace
- **Start**: W d5 6.e5 a6 7.Nc3 Nc6 8.Be2. 0.3 in 100; 8.Be3, 8.Bd3 and 8.a3 (another 0.8) get the same answer.
- **Ask 1**: Which white piece holds the centre together, and how do you get at it?
  - ...Bg4 (main, 0); ...Nh6, castle and ...f6 (good, 2).
  - Tempting: **...f6** at once (6), **...Bf5** (7: h3 and g4 follow), ...e6 (6).
- **Ask 2**: 8...Bg4 9.O-O e6 10.h3 Bxf3 11.Bxf3. The guard is gone. What next?
  - ...Nge7 and ...Nf5 (main, 0; over 80% find it); ...Rc8 (good, 0); ...h5 before the knight comes (good, 2); ...Qb6 (good, 3, sharp: he can let b2 go).
  - Tempting: **...f6** (11): Bg4! and e6 has no guard. Few play it, so use it to teach the condition.
- **Ask 3**: 11...Nge7 12.g4. He takes f5 away. What did that move give you?
  - **...f6** (main, 0): his own pawn stands on g4 now, so his bishop can't. ...h5, ...O-O and ...Qb6 cost nothing either: four plans in one healthy position. If he plays 12.Be3 instead, ...Nf5 (0) and
    neither ...f6 (6) nor ...Qb6 (6: Na4) yet. Show that as a `line`.
- **Rule**: trade off the piece that guards two things and can't be replaced. Before ...f6, ask what happens after Bg4: e6 needs your bishop on c8, your knight on f5, or his own pawn on g4.

### 4. Nothing is hanging. What now?
- **Start**: W d5 6.e5 a6 7.Nc3 Nc6 8.Be3 Bg4 9.Be2 e6 10.O-O. 8.Be3 is 0.36 in 100; the structure is the chapter's normal middlegame.
- **Ask 1**: Your last knight wants f5. Which road?
  - ...Nh6 (main, 0): keeps the queen's eye on h4 and g5, allows Bxh6. ...Nge7 (good, 3; about 85% play it): blocks that eye, so Nh4 is comfortable for him. ...Bxf3 first (good, 2).
  - Tempting: **...Qb6** (8: Na4), **...f6** (7).
  - Next: after ...Nge7 he plays h3 in more than half the games and Nh4 rarely, so that road usually reaches the next position too.
- **Ask 2**: 10...Nh6 11.h3 Bxf3 12.Bxf3 Nf5 13.Qd2 O-O 14.Rad1. *Nothing is hanging. What's your plan?* **The heart of the chapter.**
  - *Break with ...f6* (main, 0; only 10/15/25/39% play it). *The c-file, ...Rc8* (good, 2). *...Nxe3, then ...f6* (good, 3).
  - Tempting: **...Na5** or **...Nb4** at once (6): the knight stops hitting d4, and Bg5 gains a move on the queen. Most people play ...b5 (4): it costs little and hits nothing.
- **Ask 3**: 14...f6 15.exf6 Qxf6 16.Ne2. The break has worked. Where do your pieces go now, and what do you have to watch?
  - ...Nd6 (main, 0; 3% find it), on its way to c4 or e4, and it gives the queen f5. ...h5 (good, 4), ...Rac8 (good, 5; the usual move).
  - Tempting: **...Rad8** (13; about 10%) and **...Rf7** (46): Bg5. **...e5** (32): Bxd5+.
- **Rule**: when nothing hangs, count the guards of his two pawns. One guard on e5 means ...f6. *Not when*: the g4-e6 line is open for his bishop. Here your knight on f5 stands in it.
- **Say in words**: players who got ...f6 in did clearly better, those who swapped queens better still, those who pushed ...h5 after castling worse. [G]
- **Models**: Vykouk-Straka (...f6), Ceres-Bogdan (c-file), Dvoirys-Manik (what comes after).

### 5. The pawn he "forgets"
- **Start**: W d5 6.e5 a6 7.Bd3. 0.4 in 100. The bishop stands between his queen and d4.
- **Ask 1**: What has 7.Bd3 changed?
  - ...Nc6 (main, 0) or ...f6 at once (good, 0). ...Nh6 (good, 4). ...Bg4 (good, 5; scores well with people; 29/35/30/15%).
  - Tempting: **...e6** (11): h4.
- **Ask 2**: 7...Nc6 8.h3 (0.2 in 100, also through 7.h3). d4 has one guard. How do you use it?
  - ...f6 (main, 0; 14/19/35/70%): hits e5, which the same knight guards. ...Nh6-f5 (good, 3), a second attacker.
  - Tempting: **...Qb6** (14; 18% at 1800): Nc3 and d5 hangs. **...Bf5** (11). **...b5** (15). ...e6 (6).
- **Ask 3**: 8...f6 9.O-O fxe5 10.dxe5 Nxe5 11.Nxe5 Bxe5 12.Nc3. You're a pawn up. How do you keep it?
  - ...Nf6 (main, 0), and after Re1 the bishop goes to c7. ...e6 (good, 4).
  - Tempting: **...Bg7** (10; about 20%): Nxd5. **...Bxc3** (10): your king loses its best guard. **...Nh6** (38): Bxh6.
- **Read step**: 8.O-O instead. Then ...f6, ...Nh6 and ...Bg4 are equally good, and after ...Bg4 9.Nbd2 the follow-up is ...f6. Show the old trap (queen on b6, ...Nxd4 Nxd4 Qxd4, Bb5+) and how ...a6 turns it off.
- **Rule**: when a piece steps in front of the queen, ask what she was guarding.

### 6. He stopped your bishop, so use a pawn
- **Start**: W d5 6.e5 a6 7.h3 Nc6 8.Nc3. 0.8 in 100, and the most testing set-up.
- **Ask 1**: No ...Bg4 today. What did 7.h3 cost him?
  - ...f6 now (main, 0; 15/22/42/82%): he spent a move, his king is in the centre, the c8 bishop still guards e6. ...Nh6 and ...O-O first (good, 3). ...e6, then ...f6 (good, 4). ...Bf5 (good, 5).
  - Tempting: **...Qb6** (16) and **...Bd7** (9): Nxd5. **...b5** (13), **...h5** (9): moves that hit nothing.
- **Ask 2**: 8...f6 9.exf6. Take back with what?
  - ...Nxf6 (main, 0). ...exf6 (good on the board, 5, but people score about seven points worse): a hole on e6 and a sleeping bishop. Tempting: ...Bxf6 (5), which leaves the knight without its square.
- **Ask 3**: 9...Nxf6 10.Bd3 O-O 11.O-O. Which of your pieces isn't helping yet?
  - ...Nh5 and ...Nf4 (main, 0): opens the bishop and the rook. ...Qd6 (good, 1). ...Ne4 (good, 1). ...Kh8 first (good, 2).
  - Tempting: **...Bf5** (6): Bxf5 breaks your pawns. **...Qb6** (6).
- **Rule**: when he spends a move to stop a piece, hit the centre with a pawn.
- **Models**: Pridorozhni-Zvjaginsev, Vlassow-Zvjaginsev, Murzin-Galchenko; Stoyanov-Bogdan for the ending.

### 7. After every trade in the centre, look at your own pawn
- **Start**: W d5 6.e5 a6 7.h3 Nc6 8.Nc3 f6 9.Bf4. 0.37 in 100.
- **Ask 1**: He holds e5 with a second piece. Go ahead or wait?
  - ...fxe5 (main, 0). ...e6 (good, 2). ...Nh6 (good, 4). Tempting: **...Qb6** (10: Nxd5), **...Bf5** (7: Qb3).
- **Ask 2**: 9...fxe5 10.dxe5. What has just lost its cover?
  - ...d4 (main, 0; 15/17/21/31%): the pawn runs from danger and takes space. ...e6 (good, 3; most people's move, and they do well with it): then ...Nge7, ...O-O, ...Nf5.
  - Tempting: **...Nh6** (12: Qxd5), **...Bf5** (19: Qb3), **...Be6** (20: Ng5), **...Qc7** (25: Nxd5).
- **Ask 3**: 10...d4 11.Ne4. ...Bf5 (main, 0), ...Qd5 (good, 2), ...Qa5+ first (good, 3).
  - Tempting: **...Nxe5** (8), **...Bxe5** (7): the pawn costs too much time while your king is in the centre.
- **Rule**: after pawns come off in the centre, first ask which of *your* pawns has lost its guard.

### 8. The queen has left d1
- **Start**: W d5 6.e5 a6 7.Nc3 Nc6 8.Bd3 Bg4 9.Be3 e6 10.h3 Bxf3 11.Qxf3. 0.11 in 100, with the highest average loss in the wedge.
- **Ask 1**: The queen looks active on f3. What has she stopped doing?
  - ...f6 (main, 0; 1% find it below 2500): d4 has one guard left, and so has e5. If Qg4 hits e6, ...fxe5 is even better for you. ...Nb4 (good, 4), to swap the d3 bishop.
  - The routine ...Nge7 (6; about 80%) is playable but lets h4 come. Tempting: **...Qb6** (10), **...Nh6** (9: g4 sends it home).
- **Ask 2**: 11...f6 12.exf6. ...Qxf6 (main, 0): offers queens and hits d4. ...Nxf6 (good, 2). Tempting: ...Bxf6 (9): he castles long and storms.
- **Read step**: 8.Qb3 Nh6 9.Qxd5 Bg4: the queen goes pawn hunting and d4 is loose.
- **Honest note for the text**: ...Qb6 is worse on the board but scores best with people, because White goes wrong.
- **Rule**: when the queen moves, list what she was guarding.

### 9. The isolani: put a piece in front of it first
- **Start**: W d5 6.exd5. 0.8 in 100.
- **Ask 1**: How do you get the d5 pawn back?
  - ...Nf6 (main, 0; 26/53/80/94%). ...Qxd5 (4 on the board, but people score eight to ten points worse; 70% at 1800): Nc3 comes with a gain of time.
  - Tempting: **...Bg4** (10): it gives up the bishop and still doesn't win the pawn.
- **Ask 2**: 7.Bb5+. ...Nbd7 (main, 0), heading for b6. ...Bd7 (good, 2), with ...b5 after Bc4. Most people below 2200 choose the bishop, so explain both.
- **Ask 3**: 8.Nc3 O-O 9.O-O. ...Nb6 (main, 0): two knights look at d5. ...a5 (good, 3), ...a6 (good, 4).
- **Ask 4**: 9...Nb6 10.Re1 Nbxd5 11.Bg5. d5 is yours. What now? All of these are within three points, so the question is about plans.
  - *Hold d5 and build*: ...Be6, ...Rc8 (main; does best with people). *Change the pawns*: ...Nxc3 bxc3, then hold c4 (good; leads to lesson 10). *Ask the bishop*: ...h6 (good on the board, poor in real games). ...a6 (good).
  - The tempting move has to be picked from the full list in stage 2.
- **Rule**: blockade first, trade second, attack third.
- **Received wisdom tested**: giving the light bishop for the f3-knight went *worse* in this structure; the bishop on e6 went better. [G] The exception is when d4 falls at once.
- **Models**: Kveinys-Malakhov, Glek-Reinderman; practice Acs-Almasi, De Dovitiis-Delgado (the exception).

### 10. When to take on c3
- **Start**: W d5 6.exd5 Nf6 7.Nc3 Nxd5 8.Bc4. 0.3 in 100.
- **Ask 1**: Your knight is hit. Trade, step back or hold?
  - ...Nxc3 (main, 0), if you know the next move. ...Nb6 (good, 4). ...e6 (good, 5).
  - Tempting: **...Be6** (9: Qb3 hits b7 and d5).
- **Ask 2**: 8...Nxc3 9.bxc3. What does he want to do with those two pawns?
  - ...Qc7 (main, 0; 5/7/13/33%): hits c4 and looks at c3. ...O-O (good, 3; over 80%), then ...Qc7. ...Nc6 (good, 3).
  - Tempting: **...Bg4** (38; 5% at 1800): Bxf7+, Ng5+ and Qxg4.
- **Ask 3**: 9...Qc7 10.Qb3 O-O 11.O-O Nc6 12.Bd3. Where does each piece go? Six plans within three points.
  - *Swap or provoke with ...Bg4* (0; now safe, his bishop has left c4). *...Be6-d5* (1). *...Na5-c4* (2; most people's move). *...b6 and ...Bb7* (1). *...e5* (1).
  - On the way: 10...Nc6 loses f7 to Bxf7+ [stored]; 11...a6 (13) and 11...Nd7 (23) run into Ng5. Next: 12.Ng5 comes in about one game in six; ...e6 answers it.
- **Rule**: trade on c3 when you can stop the pawn that recaptured. The goal is a knight on c4. [G: the clearest success of all]
- **Models**: Hebden-Anand, Nanu-Navara; and an online game from exactly this position (section 13).

### 11. Hit the front pawn, and beware e5-e6
- **Start**: A 5.cxd4. 1.3 in 100 (3...Nd5 is 3.1).
- **Ask 1**: Which pawn do you hit first, d4 or e5? ...d6 (main, 0), ...Nc6 (good, 1), ...e6 (good, 1). [stored]
- **Ask 2**: 5...d6 6.Nf3 Nc6 7.Bc4. Move the knight, hold it, or take on e5? A pure choice of plan:
  - ...Nb6 (main, 0; gains a move, lets the bishop pick a square). ...dxe5 (good, 0; heads for an ending). ...e6 (good, 3; keeps the knight in the middle).
- **Ask 3**: 7...Nb6 8.Bb3. A quiet-looking move. What does he threaten?
  - ...dxe5 (main, 0). ...e6 (good, 4).
  - Tempting: **...Bg4** (8, and people score terribly; 20% at 1800): Bxf7+ and Ng5+. **...Bf5** (7), **...g6** (6), ...d5 (5).
- **Ask 4**: 8...dxe5 9.d5. The knight is hit. Where?
  - ...Na5 (main, 0): it takes the bishop that made d5 strong. ...Nb4 (good, 5).
  - Tempting: **...Nd4** (18; about 20%), **...e4** (37; about 10%): dxc6 comes first.
- **Read steps**: 8.Bb5: nothing stands behind e6, so ...dxe5, ...Bd7, ...e6 and ...a6 are all fine. 8.Bxf7+: the bluff (section 7), if it isn't given its own lesson.
- **Rule**: with his bishop looking at f7, e5-e6 is always in the air. Take the pawn or shut the line.

### 12. The pawn you shouldn't take, the bishop you should swap
- **Start**: A 5.Nf3. 0.64 in 100.
- **Ask 1**: A free pawn on c3? ...Nc6 (main, 0), ...d6 (good, 1), ...e6 (good, 2). Tempting: **...dxc3** (39; 10% at 1800): Qxd5.
- **Ask 2**: 5...Nc6 6.Bc4 Nb6 7.Bb3. The knight has moved. Is c3 free now?
  - ...d5 (main, 0), ...d6 (good, 0), ...e6 (good, 3). Tempting: **...dxc3** (9; 33% at 1800), ...g6 (6: Ng5).
- **Ask 3**: 7...d5 8.exd6 Qxd6 9.O-O. All his threats need one piece. Which?
  - ...Be6 (main, 0; 16/29/44/65%). ...Bf5 (good, 4).
  - Tempting: **...Bg4** (7, and people score about a third; 37% at 1800): Bxf7+ again. **...e6** (8). ...dxc3 (4 on the board, poor for people).
- **Ask 4**: 9...Be6 10.Bxe6 Qxe6 11.Nxd4 Nxd4 12.cxd4. An isolani with few pieces left: a good one for you.
  - ...Qd7 (main, 0), ...Rd8 (good, 0), ...Qc4 (good, 2), aiming at a queen trade. Then ...e6, ...Be7 or ...Bd6, ...Nd5. Not ...g6: there's no time with the king in the centre. [E: 4][G]
  - Tempting: **...Qd5** (9): Nc3 gains time and d4-d5 follows.
- **Rule**: ask what his pawn is blocking before you take it, and trade the piece that all his threats need.
- **Model**: Tan-Mamedyarov.

### Spares, in this order, if there is room
- **13. He sacrifices on f7** (A 5.cxd4 d6 6.Nf3 Nc6 7.Bc4 Nb6 8.Bxf7+ Kxf7 9.Ng5+). A short defence lesson: ...Kg8 (main), then 10.Qf3 Qe8!, 11.e6 g6 or 10.e6 Nd5. Rare, but the gap between the board and what people score is the
  biggest I found.
- **14. The isolani with the Dragon bishop** (A 5.cxd4 d6 6.exd6 Qxd6 7.Nc3, 0.11): develop with ...Nc6 and ...g6 instead of repairing his pawns. Acs-Almasi. [stored]
- **15. Win time instead of recapturing** (A 5.Qxd4 e6 6.Nf3 Nc6 7.Qe4, 0.14; 4.Nf3 d6 5.exd6 e6, 0.18). [stored]

### Patterns the chapter will define
`hit-centre-early`, `pieces-before-pawns`, `trade-the-guard`, `f6-count-e5-then-e6`, `queen-left-her-post`, `own-pawn-after-trade`, `blockade-first`, `trade-if-you-can-stop-the-pawn`, `beware-e6`,
`what-does-his-pawn-block`, and `bxf7-behind-bg4`: with White's bishop on the a2-g8 line, ...Bg4 loses to Bxf7+ and Ng5+. That one returns in lessons 1, 10, 11 and 12, and up to 37% of people fall for it.

### Plan maps for chapter.json
1. The wedge after 14.Rad1 (lesson 4). 2. The isolani with a knight on d5 (lesson 9). 3. 2.c3 Nf6 after 5.cxd4 d6 (lesson 11).

## 13. Practice positions

All Black to move, taken from the model games or from Lichess puzzles, none of them a lesson position. "Costs" as before. The first group is checked and
can be used as it stands; for the puzzles I have only seen the solution, so run `ask pos` and `ask try` first.

**Checked: good practice**

| Idea (lesson) | From | FEN | Full marks | Fails |
|---|---|---|---|---|
| ...f6 when e5 has one guard (4) | Vykouk-Straka, after 15.Bxf3 | `r2q1rk1/1p3pb1/p1n1p1pp/3pPn2/3P4/2N1BB1P/PP1Q1PP1/3R1RK1 b - - 0 15` | ...f6 (1), ...Rc8 (0), ...b5 (1), ...Qb6 (2) | nothing fails badly, so use it for "name two plans" |
| Look at e6 before ...f6; the c-file (3, 4) | Ceres-Bogdan, after 17.Rab1 | `2r2rk1/1p3pbp/pqn1p1p1/3pP3/3P2B1/1N2Q2P/PP3PP1/1R3RK1 b - - 2 17` | ...a5 (0), ...Rc7 (1) | **...f6** (47): Bxe6+. The game's ...Nb4 costs 6: Nc5 |
| The backward pawn runs (4) | Dvoirys-Manik, after 25.f3 | `6rk/pp3r2/2n1pq2/3p3p/3P2Pp/3R1P1P/PP2N3/3Q1RK1 b - - 0 25` | ...e5 (0) | ...hxg4 (1) is level too, but lets him off |
| Exchange for the guard of d4 (6) | Murzin-Galchenko, after 12.Bc2 | `r1bq1rk1/1p2p1bp/p1n3p1/3p3n/3P4/2N2N1P/PPB2PP1/R1BQ1RK1 b - - 5 12` | ...Rxf3 (0), ...Qd6 (1), ...e6 (2) | |
| ...e5 with everything behind it (6) | Pridorozhni-Zvjaginsev, after 16.Nh2 | `2rq1rk1/3b2bp/p1n1p1p1/1p1p3n/3P4/2N1B2P/PP3PPN/1BRQ1RK1 b - - 5 16` | ...e5 (0) | the game's ...Nf4 (8), ...b4 (11), ...Na5 (13) |
| Swap on f3 when d4 falls (9) | Acs-Almasi, after 13.h3 | `r4rk1/pp2ppbp/1nnq2p1/8/3P2b1/2N1BN1P/PP2BPP1/R2Q1RK1 b - - 0 13` | ...Bxf3 (0) | ...Bf5 (4) |
| The same with rooks on (9) | De Dovitiis-Delgado, after 17.h3 | `1qrr4/pp2ppkp/2n3p1/3n4/3PN1b1/5N1P/PP1QBPP1/R2R2K1 b - - 0 17` | ...Bxf3 (0) | ...Be6 (5) |
| Playing against the isolani (9) | Kveinys-Malakhov, after 15.O-O | `r1b1r1k1/pp2qpbp/1n4p1/8/3P4/3QBN2/PP2BPPP/R4RK1 b - - 5 15` | ...Nd5 (1, does best with people), ...Bf5 (0), ...Be6 (1) | |
| Trade on d5 or c3? (9, 10) | Glek-Reinderman, after 16.Rac1 | `2rq1rk1/pp2ppbp/1n2b1p1/3nN3/3P4/1BN2Q1P/PP1B1PP1/2R1R1K1 b - - 10 16` | ...Nb4 (0), ...Nxc3 (2) | ...Nc4 (38), ...Nf6 (13) |
| Bishop to d5, leave the a-pawn (10) | Hebden-Anand, after 18.Qxa7 | `2rr2k1/Qpq1ppbp/6p1/8/2bP4/2P1BN2/P4PPP/1RR3K1 b - - 0 18` | ...Bd5 (0), ...b5 (1) | ...Ra8 (9), ...Bxa2 (44) |
| ...Na5 or ...Bb7 against c3-c4 (10) | Nanu-Navara, after 12.Be3 | `r1bq1rk1/p3ppbp/1pn3p1/8/3P4/1QP1BN2/P3BPPP/R4RK1 b - - 1 12` | ...Bb7 (0), ...Na5 (1) | |
| Take back later, with a piece (11) | Karjakin-Carlsen, after 9.exd6 | `r2qkb1r/pp1bpppp/1nnP4/1B6/3P4/5N2/PP3PPP/RNBQK2R b KQkq - 0 9` | ...e6 (0) | ...exd6 (2) is playable; most people below 2200 choose it |
| Release the centre at the right time (11) | Lugovskoy-Fedoseev, after 12.Re1 | `r2q1rk1/pp2ppbp/1nnp2p1/4P3/3P1Bb1/1BN2N2/PP3PPP/R2QR1K1 b - - 5 12` | ...dxe5 (0), ...Bxf3 (1, does best with people) | ...Na5 (7) |
| Tactics from the wedge (4) | Movsesian-Gashimov, after 14.g4 | `r4rk1/pp2ppbp/2n3p1/q2pPnN1/N2Pb1P1/4B2P/PP2BP2/R2Q1RK1 b - - 0 14` | ...Nfxd4 (0), ...Bc2 (1) | ...Nxe3 (15; most people), ...h6 (32) |

Not for practice: Nakamura-Giri after 12.Qxb7 (best is ...Qa5, a tactic; the game's ...Bd5 costs 10), Tan-Mamedyarov after 14.Qg4 and Jukic-Jankovic after 11.Qb3 (several moves are equal),
Stoyanov-Bogdan after 25.Qxc7 (forced; start the ending a move later).

**Puzzles that show the same ideas** (from `ask puzzles`)

- Count d4's guards: [Rjgb2](https://lichess.org/training/Rjgb2) `2r2rk1/pp3pbp/1qn1p1p1/1B1pPn2/3P4/P1N1B2P/1P2QPP1/3R1RK1 b - - 0 15`, ...Ncxd4. The wedge itself, from a Smith-Morra.
- ...Nxd4 with a discovered attack on the c-file: [QqnvY](https://lichess.org/training/QqnvY), [tn38r](https://lichess.org/training/tn38r).
- The isolani with the Dragon bishop, bishop on c4 loose behind the knight: [l1ArT](https://lichess.org/training/l1ArT) `r2q1rk1/pp2ppbp/2n1b1p1/3n2B1/2BP4/2N2N2/PP3PPP/R2QR1K1 b - - 0 12`, ...Nxc3 and ...Bxc4. Close to lesson 9, ask 4.
- The same trick from other openings: [QmB8k](https://lichess.org/training/QmB8k), [1KAqp](https://lichess.org/training/1KAqp).
- The pair: [oGNc7](https://lichess.org/training/oGNc7), [EjM0c](https://lichess.org/training/EjM0c).
- There are about 1,900 puzzles filed under the Alapin with Black to move, so tactics practice won't run short.

**A model at exactly lesson 10's last position**, found with `ask model`: [Creep26 - tejachess, rapid 2025, 0-1](https://lichess.org/dqLg7bd5#23): ...Be6, ...Bd5, ...Na5, rooks to c8 and d8, ...Nc4. The whole plan in six moves.

## 14. Still to do in stage 2

- Run every line of the lessons through `ask line`; so far only the first moves and their best replies are checked. Re-check what is marked "stored".
- Lesson 11, ask 4: after 9...Na5 10.Nc3 both ...Nxb3 and ...e6 are fine (checked), so the line can follow what people play, ...Nxb3.
- Lesson 9, ask 4 and lesson 10, ask 3: all listed moves are fine, so pick the tempting mistakes from the full list in `ask pos`.
- Lesson 7: play out why ...Nxe5 and ...Bxe5 fail after 11.Ne4.
- Replace strong online usernames by over-the-board models where the master database (265,000 games, coming) has them.
- Repeat section 11 when the club band arrives; it is closer to the player's opponents.

**For the manager**

- Games this chapter would like to keep: Vykouk-Straka, Ceres-Bogdan, Dvoirys-Manik, Pridorozhni-Zvjaginsev, Murzin-Galchenko, Hebden-Anand (also named in passing in `closed-and-flank`), Kveinys-Malakhov,
  Glek-Reinderman, Nanu-Navara, Acs-Almasi, De Dovitiis-Delgado, Karjakin-Carlsen 2019, Lugovskoy-Fedoseev, Movsesian-Gashimov 2010.
- **8.Bxf7+ in the Alapin** (spare lesson 13) is the same trick that `DECISIONS.md` gives to `tactics-against-you` in the 4.Qxd4 lines. Either they take this version too, or we keep it here; please decide.
- The neighbours' files already cover 5.c3 against 4.Nxd4 (`dragon-quiet`) and the c3-d4 centre after 3.Bc4 (`anti-sicilians-attack`), so nothing falls between the chapters.

## 15. Sources

Forum opinions are opinions; usernames are as shown on the page.

**Discussions**

- [S1] ChessPub 2004, FM Stefan Sievers on 2...g6 against 2.c3
- [S2] ChessPub 2007-08, 3.c3 against the Hyper move order (IM Andrew Greet, FightingDragon, TimS, MNb)
- [S3] ChessPub 2021, 3.c3 d5 4.exd5 Qxd5 and when to play ...Bg7
- [S4] ChessPub 2024, how much White gets in the Alapin
- [S5] Chess.com 2025, a Hyperaccelerated player who feels lost against the Alapin (IM pfren answers)
- [S6] Chess.com, "I only seem to defend" in the 2...Nf6 Alapin
- [S7] Chess.com, how to counter the Alapin (ThrillerFan, FrogCDE, pfren on ...Nb6)
- [S8] Chess.com, how the Alapin should be played
- [S9] Chess.com, one system against all Anti-Sicilians (GMVillads)
- [S10] Chess.com, playing ...f6 against an advanced centre
- [S11] Chess SE 4096, active replies to the c3 Sicilian (this exact structure)
- [S12] Chess SE 5705, why ...f6 matters in the Advance French
- [S13] Chess SE 14134, the ...f6 break explained
- [S14] Chess SE 16222, attacking a pawn chain at its head
- [S15a] Chess SE 23613, understanding the isolani
- [S15b] Chess SE 5023, strategy with and against it
- [S15c] Chess SE 17001, why it is special
- [S15d] Chess SE 23606, when to give your opponent one
- [S15e] Chess SE 47404, club players and the isolani
- [S16] Chess SE 41316, why Bxd5 is not a great idea for White
- [S17] Chess SE 35423, the point of 2.c3
- [S18] Chess SE 44920, 4.Nf3 or 4.d4
- [S19] Chess SE 32103, four against three on one wing in Anti-Sicilian endings

**Articles and guides**

- [S20] Silman, the art and science of the isolated d-pawn
- [S23] Chess.com, attack and defence in isolani positions
- [S24] Tal Academy, the isolated queen's pawn ("blockade, exchange, attack")
- [S25] Wikipedia, isolated pawn (Gallagher's minor-piece count)
- [S26] Alberto Chueca, handling the isolated pawn
- [S27] Alberto Chueca, the Alapin
- [S28] Exeter Chess Club, pawn formations
- [S30] Exeter Chess Club, French Defence key ideas
- [S31] Wikibooks, 2.Nf3 g6
- [S32] Wikibooks, 2.c3 Nf6 3.e5 Nd5
- [S35] GM Alex Colovic on Tiviakov's Alapin
- [S37] Chessreps, the Alapin
- [S45] Chess.com, pawns on e5/d4 against e6/d5
- [S46] ChessBase, review of Sam Collins on the French Advance structure
- [S47] Chess Chatter, winning with more space (White's side)
- [S48] Chess.com blog, comparing the Advance French and Caro-Kann
- [S49] New In Chess, free sample of Sveshnikov, The Complete c3 Sicilian
- [S50] Everyman, free sample of Lakdawala, Anti-Sicilians: Move by Move
- [S51] ChessBase, how to deal with lonely pawns
- [S52] Chess.com news, Carlsen-Nakamura, New In Chess Classic 2021

**Public Lichess studies**

- [S42] Coldfield1994, the Alapin with 2...Nf6
- [S43] IllCom, the Hyper move order, chapter on 3.c3
- [S44a] noodledmynoodle, pawn structures: the Advance French
- [S44b] noodledmynoodle, pawn structures: the isolani

**Read for background, not cited above** (general overviews, or nothing the others didn't say better)

- [S21] Chess.com, an infestation of isolated d-pawns
- [S22] Gserper, Botvinnik's legacy, part three
- [S29] Exeter Chess Club, meat and potatoes
- [S33] Chessworld, the Hyper-Accelerated Dragon
- [S34] Chessworld, the Alapin
- [S36] GM Junta Ikeda, how he meets the Alapin (free preview only)
- [S38] Learnchess, the Alapin
- [S39] Chess Doctrine, the Alapin
- [S40] Chess.com, Sicilian Phobia part four
- [S41] Chess.com blog, notes on Christiansen's Alapin talk
- [S53] Theoria, the Hyperaccelerated Dragon

**What I could not or would not use**

- Reddit can't be opened by the page reader and searches gave no threads, so there is nothing from Reddit here.
- The Lichess player database needs a login; I left it alone. Club results can come from `ask games` once it is ready.
- Several sites refused the reader (thechessworld.com, modern-chess.com, some Lichess blog pages).
- Left out on purpose: Scribd uploads, full scanned books, and one site hosting what looks like a complete copy of
  a paid book on the c3 Sicilian.
- Pages were read through a summarising reader, so treat details of opinions as approximate. No quotations are given.

[S1]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1073509667/5
[S2]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1193573684/36
[S3]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1609835778/43
[S4]: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1732493527/0
[S5]: https://www.chess.com/forum/view/chess-openings/need-help-against-the-alapin
[S6]: https://www.chess.com/forum/view/chess-openings/seeking-advice-for-black-in-the-2-nf6-alapin
[S7]: https://www.chess.com/forum/view/chess-openings/how-to-counter-sicilian-alapin-variation-as-black
[S8]: https://www.chess.com/forum/view/chess-openings/how-should-the-alapin-sicilian-be-played
[S9]: https://www.chess.com/forum/view/chess-openings/system-against-anti-sicilians
[S10]: https://www.chess.com/forum/view/chess-openings/playing-f6-in-quotadvancequot-pawn-structures
[S11]: https://chess.stackexchange.com/questions/4096/dynamic-not-drawish-response-for-black-against-the-c3-sicilian
[S12]: https://chess.stackexchange.com/questions/5705/why-is-the-f6-pawn-break-in-advanced-french-so-important-for-black
[S13]: https://chess.stackexchange.com/questions/14134/explain-the-f6-break-in-the-french-defense
[S14]: https://chess.stackexchange.com/questions/16222/undermining-pawn-chains-at-the-wrong-end
[S15a]: https://chess.stackexchange.com/questions/23613/understanding-the-isolani-pawn
[S15b]: https://chess.stackexchange.com/questions/5023/strategy-in-isolated-queen-pawn-positions
[S15c]: https://chess.stackexchange.com/questions/17001/why-is-an-isolated-queen-pawn-so-special
[S15d]: https://chess.stackexchange.com/questions/23606/
[S15e]: https://chess.stackexchange.com/questions/47404/
[S16]: https://chess.stackexchange.com/questions/41316/why-taking-the-knight-on-d5-in-alapin-sicilian-is-not-so-good-for-white
[S17]: https://chess.stackexchange.com/questions/35423/what-is-the-point-of-c3-in-the-sicilian-alapin
[S18]: https://chess.stackexchange.com/questions/44920/alapin-sicilian-4th-move-after-2-nf6-3-e5-nd5
[S19]: https://chess.stackexchange.com/questions/32103/4-2-vs-3-3-only-pawn-endgames-arising-from-sicilian-anti-sicilian
[S20]: https://www.chess.com/article/view/the-art-and-science-of-the-isolated-d-pawn
[S21]: https://www.chess.com/article/view/an-infestation-of-isolated-d-pawns
[S22]: https://www.chess.com/article/view/botvinniks-legacy-part-three
[S23]: https://www.chess.com/article/view/attack-and-defense-in-the-iqp
[S24]: https://www.academiatal.com/en/blog/isolated-queens-pawn
[S25]: https://en.wikipedia.org/wiki/Isolated_pawn
[S26]: https://www.albertochueca.com/blog/handling-the-isolated-pawn-in-chess/
[S27]: https://www.albertochueca.com/blog/sicilian-defense-alapin-variation/
[S28]: https://www.exeterchessclub.org.uk/content/pawn-formations
[S29]: https://exeterchessclub.org.uk/content/meat-and-potatoes
[S30]: https://exeterchessclub.org.uk/node/659
[S31]: https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c5/2._Nf3/2...g6
[S32]: https://en.wikibooks.org/wiki/Chess_Opening_Theory/1._e4/1...c5/2._c3/2...Nf6/3._e5/3...Nd5
[S33]: https://www.chessworld.net/sicilian-hyper-accelerated-dragon.asp
[S34]: https://www.chessworld.net/sicilian-alapin.asp
[S35]: https://chess.com/blog/gmalexcolovic/tiviakovs-alapin-sicilian-a-practical-choice-for-white
[S36]: https://juntaikeda.substack.com/p/how-i-play-against-the-alapin-sicilian
[S37]: https://www.chessreps.com/opening/alapin-sicilian
[S38]: https://learnchess.ai/guides/openings/sicilian-alapin
[S39]: https://chessdoctrine.com/chess-openings/kings-pawn/sicilian-alapin/
[S40]: https://www.chess.com/article/view/sicilian-phobia-part-four---alapin-variation
[S41]: https://www.chess.com/blog/mc271/christiansens-alapin-sicilian-presentation-short-sweet
[S42]: https://lichess.org/study/thIgvA6x/CAVXaJZ0
[S43]: https://lichess.org/study/JYNtexbe/GroDAflp
[S44a]: https://lichess.org/study/W0TzSTBl/xWhAw2QR
[S44b]: https://lichess.org/study/W0TzSTBl/rEI71B3t
[S45]: https://www.chess.com/article/view/pawn-structures-e5-d4-white-and-e6-d5-black
[S46]: https://en.chessbase.com/post/sam-collins-the-french-advance-structure-050613
[S47]: https://chesschatter.substack.com/p/how-to-win-using-a-space-advantage
[S48]: https://www.chess.com/blog/ryanchen100/comparison-french-vs-caro-kann-part-1-advance-french
[S49]: https://www.newinchess.com/media/wysiwyg/product_pdf/944.pdf
[S50]: https://www.scacco.it/data/attachments/6552/anti-sicilians-move-by-move.pdf
[S51]: https://en.chessbase.com/post/how-to-deal-with-lonely-pawns
[S52]: https://www.chess.com/news/view/new-in-chess-classic-finals-day-2
[S53]: https://theoria.gg/openings/sicilian-defense-hyperaccelerated-dragon/
