# Research: dragon-attack

**Progress** (23 December 2026): lessons 01-09 and `chapter.json` are written, and the full check is clean. The work stopped here to save tokens.

**Next lessons, in this order** (checked facts, lines and practice positions are in section 12; the numbers in section 10 are the old outline):
10 a whole master game, Abdusattorov - Carlsen 2026 (follows lesson 02's plan; please reserve it for this chapter); 11 the 9.exd5 lines with
open files; 12 the e5 wedge while White's king is still at home; 13 the c-file after 10.O-O-O Qc7; 14 the race after 7.Qd2 O-O 8.O-O-O Ng4;
15 the early f-pawn (9.f4 Ng4 and 10.Nxc6 Qh5!); 16 endings after 9.O-O-O dxe4; spare: 8.g4 Qb6.
What 01-09 teach: 01 ...d5 before the storm; 02 a plan when both kings are safe; 03 8.f3/8.Qd2 and other habits after 7.Bc4 Qa5; 04 the attacked
queen; 05 8.Bc4 in front of d5; 06 the missing h3 (...Ng4); 07 the queen's square; 08 the ...Nxe4 trick one move later (your trainer's line); 09 ...Ne5-c4.

Scope: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6, then **7.Bc4**, **7.f3** or
**7.Qd2** (White wants to castle long and attack, or plays Bc4 and castles short).

How to read this file: every idea is in my own words with its source in brackets like [S1]; the list
of sources is at the end. Moves in the "ideas" part come from people. The part called **Checked with
the tools** says which of them hold up. Trust that part where they differ.

---

## 1. The one fact everything hangs on

In the normal Dragon Black has already spent a move on ...d6. Here the d-pawn is still on d7, so it
can go ...d7-d5 **in one move** [S1, S5, S6, S11]. That single tempo decides who is attacking:

- If White plays Dragon moves on autopilot (f3, Qd2, O-O-O), ...d5 arrives before the attack does
  [S1, S4, S6, S13]. One annotator puts the two openings side by side: 7.f3 O-O 8.Qd2 **d6** 9.O-O-O
  **d5** is a famous main line of the normal Dragon, so 8...**d5** at once is that same position with
  White's king still on e1 [S13]. That comparison explains the tempo better than any variation.
- **7.Bc4 exists to stop ...d5** [S3, S4, S12, S16]. Learners often don't know this; they ask why White puts a
  bishop on a square where ...Na5 hits it [S16]. (The forum's answer to 7...Na5 is 8.Bxf7+ or 8.e5. The
  engine data in `reach.json` doesn't agree that ...Na5 is bad, so don't repeat this without checking.)
- The bishop on c4 costs White something: it's loose, it can be hit, and White usually has to spend
  another move on Bb3 [S3, S9]. So White stopped ...d5 but is no faster.

A sharper way to see the tempo: play 7.f3 O-O 8.Qd2 d5 9.Nxc6 bxc6 10.O-O-O. That is move for move the
position the normal Dragon reaches with 9.O-O-O d5 10.Nxc6 bxc6, which grandmasters are content to play as Black
[S22, S23]. There it's White's move. Here it's **yours**.

Names people use: "Weekend Variation" for f3 lines, because amateurs play it at weekend tournaments
[S16].

## 2. What White wants, and how you can tell

- **The dream**: f3, Qd2, O-O-O, Bc4-b3, then h4-h5xg6 and Bh6 to trade the bishop that guards the
  king. The Bh6 trade is the key trade for White in every Dragon race [S14].
- **Bc4-b3 has two jobs**: hold d5, and look at f7 once the e- or f-pawn moves. If the bishop is
  traded (...Na5xb3 or ...Nc5xb3) both jobs disappear and ...d5 comes back [S4, S10a].
- **Short castling with Bc4**: White's play is slower and central: f4-f5 or e5, Nd5 to swap
  the f6 knight, Re1 and Rad1 with pressure on e7 after exd5 [S7b, S9]. Black's king is not in a race,
  so there's time for a plan. This is the position where people say they "don't know what to do" [S8d, S15].
- After ...Qa5, White's quiet regrouping **Nb3 and Be2, then f4 and g4-g5 or f5** is the set-up strong
  sources respect most (Tiviakov is reported to have avoided ...Qa5 because of it) [S9c]. The knight on
  b3 is a price: it covers few squares and has left the centre [S9c].

## 3. ...Qa5: what it does and what happens when it's done

What it does: pins and pressures the c3 knight, looks at e4 along the fifth rank/diagonal through c3, and
makes long castling awkward because White's natural f3 or Qd2 run into tactics
[S1, S11]. The trick set, all of which only works while White hasn't castled:

- 8.f3 Qb4! hits c4, b2 and d4 together. 9.Bb3 Nxe4! 10.Nxc6 Bxc3+! 11.bxc3 Qxc3+ 12.Ke2 dxc6 [S1].
- 8.Qd2 Nxe4! 9.Nxc6 Qxc3! or 9.Nxe4 Qxd2+ and the d4 knight falls [S1, S11].
- 8.Nb3 Qb4! 9.Bd3 Nxe4! [S1].
- 8.Bb3 Nxe4! (simply a pawn).

So White castles short, and the attack on your king is off. **The queen's main job is finished**, and
the hard part starts. This is the biggest disagreement in the literature (section 7).

What the queen can do next (people's suggestions): stay on a5 and support ...b5 or a c-file rook;
go to h5 to trade queens or bother the kingside [S15]; go back to d8 or c7 when Nb3 comes [S9a]; keep an eye on c5 for an
endgame after ...Bxd4 [S15].

## 4. Plans for Black when White has castled short

Collected from [S7a, S8d, S9, S10, S12, S15, S17]. Each is a plan a strong human really gives:

1. **Trade on d4, bishop to c6, lean on e4.** ...Nxd4 Bxd4, ...Bc6, then ...Nd7-c5 or ...Rad8/...Rfe8 with
   ...e5 or ...e6 in reserve. Reason given: Black has a bit less room, so one pair of knights fewer
   helps, and the c6 bishop has a real target. "Solid but a bit passive" is the usual warning.
2. **Rook to c8 and knight to c4** (...Rac8/...Rfc8, ...Ne5 or ...Na5, ...Nc4): hits b2 and e3, prepares ...Rxc3.
3. **...a6 and ...b5-b4**: chase the c3 knight, the piece that holds e4 and d5. The queen on a5 blocks the
   a-pawn but supports ...b5.
4. **...Na5xb3** to take the bishop that stops ...d5 (needs the queen off a5; one coach's main advice when White
   castles short in the 7...O-O lines, with ...b6 and ...Bb7 to follow).
5. **...Rxc3** as a positional sacrifice when it breaks the pawns in front of the king or wins e4.
6. **...d5** when the bishop or the e4 pawn is overloaded.
7. **Queen to h5 when White's queen leaves d1.** Radjabov's plan against Carlsen (Bazna 2010, notes by
   Rogozenco): 8...O-O 9.Bb3 d6 10.h3 Bd7 11.Re1 Rfc8 12.Qe2 Qh5! 13.Nf3 h6 14.Rad1 g5. The queen that seemed
   out of play offers a trade White doesn't want, and the g-pawn takes space while White has no attack. The
   notes give 16.exd5 Ne5 17.Nxe5 Qxe2 18.Rxe2 Bxe5 as an equal endgame; Black lost much later, in a
   rook ending, not because of the opening [S20].

GM Gawain Jones's themes for the Dragon, from his book's free sample [S21, S22]: White's trump in the Sicilian is
space, so when ...d5 works Black has usually solved the opening; ...g6 gives White a "hook" for the h-pawn; the e-pawn is
reluctant to move because d6 would be weak; with a pawn on c6 and the b-file open, quick ...Qa5 and
...Rb8 makes Black's attack the faster one; always look for tactics that open the g7 bishop (...Nxe4, ...Nxf3).

Carsten Hansen on the pawn sacrifice exd5 cxd5 Nxd5 Nxd5 Qxd5: the pawn is the price of open files and diagonals and quick
development, and Black does not have to allow the queen trade: ...Qc7! and if Qxa8 then ...Bf5, when the
rooks for the queen aren't a good deal for a king with no cover [S23].

GM Bryan Smith's points about Dragon structures in general, useful here too [S19]:
- White often has **no useful open file**: the d-file runs into d6, which the e7 pawn holds. That's why giving the
  exchange on c3 is so often fine.
- **d5 is only a half-weakness.** Black can trade a knight that lands there; White retakes with the e-pawn and presses
  e7, and Black needs queenside play in return.
- **The g7 bishop is the life of the position**; he'd rather lose a rook than let it be swapped at the wrong moment.
- It isn't "White on the kingside, Black on the queenside": centre play and simplification decide many games.

Larsen's idea, quoted by several: Black swaps a wing pawn (c) for a centre pawn (d), so Black has two
centre pawns to one. If nothing happens, that's an endgame plus for Black, so Black isn't in a hurry [S8c].

## 5. Trades

- **Dark-squared bishops** (Bh6 or Bd4xg7): good for White when White is attacking, because h7/h6/g7 lose
  their guard. Fine for Black when White has castled short and the structure is about squares: White's pawns
  on e4 and f3/c2-c3 leave the dark squares e5 and c5 for Black's knights.
- **One pair of knights on d4**: helps Black breathe and clears c6 for the bishop.
- **Queens**: Black is usually glad when White's attack was the point (opposite castling), and must be
  careful with e7 when the pawn structure becomes d6 v d5 after Nd5 Nxd5 exd5.
- **Bishop on b3 for a knight**: nearly always good for Black; it's White's best attacking piece and
  the guard of d5.
- **Two-knights-for-rook-and-pawn type tricks** and simplifications after ...Nxe4 are common, so
  count at the end of the line, not at the beginning.

## 6. What learners get wrong

- They play **...d6 by habit**, and transpose into the Yugoslav Attack they wanted to avoid [S1, S3, S6].
- They use a **trick when its condition is missing**: ...Qb6 against slow f3 when White has no Bc4 [S3]; ...Qb4
  after White has castled [S8a]; ...Qb4 when a knight on b3 (and a3) takes away the queen's squares.
  The rule given by one coach: ...Qb6 pins yourself unless the bishops on e3 and c4 are both loose [S10b].
- They think of **7.f3 as "slow, so I can do anything"** [S3], or of **7.Bc4 as "just a developing move"** [S16].
- They don't know **what to do after 8.O-O** and shuffle [S8d, S15].
- They **panic when the kingside pawns advance**, and give up material ("my opponent became desperate and
  played ...Nxe4 and ...Bxb2") [S9c].
- They answer h4-h5 by **moving pieces around the king instead of hitting the centre** [S8f, S14]. In an amateur game
  with notes, Black kept the bishop with ...Re8 and ...Bh8, made no central break, and was mated down the
  h-file by move 25 [S18].
- They think ...d6-d5 later is "the same" as ...d5 now.
- White players at club level **don't change their set-up** when the tempo count changes; they play f3, Qd2,
  O-O-O against everything [S4]. That's a practical reason to know the refutation well.

## 7. Where the sources disagree

1. **Is 7...Qa5 any good?**
   - For: Silman (and Dzindzichashvili as he reports it) likes it because it ends long castling at once; an IM on
     chess.com calls it the safer choice though White keeps a small initiative; several strong club players say it's tricky for
     opponents and close to equal [S1, S2, S9e, S9g].
   - Against: Lalic calls it a one-trick pony: after 8.O-O the queen is misplaced and ...d5 no longer works; a
     correspondence IM and others say you get a normal Dragon set-up with a queen on an odd square, and that
     Nb3 later gains time [S6, S9b, S15, S17].
   - What to do with it: teach *what to do after the trick is gone*. The queen has bought something (White's king is on g1),
     so don't defend the queen's honour; move it when it has a better square.
2. **8...Qa5 or 8...a5 after 7...O-O 8.Bb3.** Not our repertoire, but the discussion of what makes White
   castle short is the same [S2, S6, S17].
3. **After 7.f3 O-O 8.Bc4 Qb6 9.Bb3: 9...Nxe4 or 9...Ng4?** Silman, Lalic and Wikipedia-type sources give ...Nxe4; an IM on
   chess.com thinks it only equalises and likes 9...Ng4 for a small plus in the endgame; a study author agrees with
   him [S13, S16].
4. **After 7.f3 O-O 8.Qd2 d5 9.Nxc6 bxc6 10.O-O-O: 10...Qa5 (as in the normal Dragon) or 10...Qc7?** One study gives
   10...Qa5 "a tempo up on one of the sharpest lines"; three studies prefer 10...Qc7 with ...Bf5 to follow [S10b, S10c, S13].
5. **10...Nxd5 or 10...cxd5** when White takes on d5: Davies and the studies take with the knight in some positions
   and the pawn in others. The reasons matter: knight = open lines against the king; pawn = a big centre.
6. **Exchange on d4 early or keep the tension** in the short-castling lines: Silman (in his book, as
   quoted by a forum player) thinks ...Nxd4 and ...Bc6 is soundest; others want ...Rac8 first [S15].

## 8. Lines worth checking and model games people cite

- Krnic - Velimirovic, Pula 1971 (7.f3 O-O 8.Qd2 d5, king caught in the centre) [S5].
- Hofmann - Kratochvilova 1973 and Solak - Djukic 2007 (8.O-O Qb4 or relatives: what goes wrong) [S8a].
- Hjartarson - Larsen, Gausdal 1985 (7.Bc4 O-O 8.Bb3 d6 9.f3 Nd7-c5xb3, then ...f5) [S7].
- Fischer - Reshevsky, New York 1958 (8...Na5? 9.e5 Ne8 10.Bxf7+! and Ne6) [S6].
- Gabrielian - Zvjaginsev, St Petersburg 2013 (...Re8, ...Na5) [S5].
- Carlsen - Radjabov, Bazna 2010 (7...Qa5, ...Rfc8, ...Qh5, ...h6 and ...g5) [S20].
- Fischer - Olafsson 1961 (White's plan after Nb3 and Be2: Rf2, Bf3, Rd2) [S9c].
- A Naroditsky speedrun game, 7.Bc4 O-O 8.f3 Qb6 9.Qd2 Nxe4 10.fxe4 Bxd4 11.Bxd4 Qxd4, then opposite castling and ...Rac8,
  ...Ne5, ...Rxc3! [S13b].

## 9. Checked with the tools

Done with `coach/ask` on 22 December 2026. "Points" = winning chances given up. Numbers are for authors only.

**What held up**

- **7.f3 O-O 8.Qd2 d5** really is the moment. Everything else gives up 6 points or more: ...d6 6, ...a6 8, ...Nxd4 12,
  ...Re8 13, ...Qb6 21. 8...d6 isn't a blunder, it's the ordinary Dragon a move down.
- **The value of the tempo can be shown exactly, twice.** 8...d6 9.O-O-O d5 10.Nxc6 bxc6 is the position of 8...d5 9.Nxc6
  bxc6 10.O-O-O with White to move instead of Black. And 10...Qc7 11.exd5 cxd5 12.Nxd5 Nxd5 13.Qxd5 is the well-known
  position of the ordinary Dragon (9.O-O-O d5 10.exd5 Nxd5 11.Nxc6 bxc6 12.Nxd5 cxd5 13.Qxd5 Qc7) with Black to move.
- **One slow move ruins ...d5.** After 8...Re8 9.O-O-O d5 10.exd5 Nxd5 White wins a clean pawn on d5.
- **Trade on d4 and ...Bc6 against f4** (S15). After 7.Bc4 Qa5 8.O-O d6 9.h3 O-O 10.Bb3 Bd7 11.f4 the trade on
  d4 with ...Bc6 is the best plan, as the forum says. ...b5 gives up 2, ...Qc7 3, ...a6 4, ...Rac8 5, ...Rfc8 6.
- **...b5-b4 scores.** Among real games with this structure, players who got ...b4 in did clearly better than those who didn't
  (more than chance). For trading on d4 with ...Bc6, a rook on c8, or a knight on c4 there's no measurable difference.

**What didn't, or only half**

- **"A bishop on c4 stops ...d5."** Not by itself. After 7.f3 O-O 8.Bc4 d5 9.exd5 Nb4 Black gets the pawn back and stands
  level. But people score much better with 8...Qb6, so it's a practical choice, not a refutation.
- **"After ...bxc6 any developing move will do."** 10...e6 (10 points) and 10...Bb7 (8-9) are played by a third of 1800s and
  are the two that spoil the position. ...Qc7, ...Rb8, ...Qa5 and ...Be6 are all within 4.
- **...Be6 out of habit.** With White's king on c1 people keep choosing ...Be6 where ...Bf5, against c2, is far stronger
  (13.Qxd5 position; the same in Lichess puzzle rk1ts, where ...Be6 even loses).
- **"White's Kb1 is a quiet move."** With queens on a5 and d2 it takes the check out of ...Qxd2, so Nxd5 with Nxe7+ becomes a
  threat. After 10...Qa5 11.Kb1 only ...Rb8 is good; two natural moves lose.
- **The e5 push after ...Nxd4 and ...Bc6** (13.e5 dxe5 14.fxe5) is what most 1800-2000 players do. Only 14...Nh5 is good; the
  centralising ...Nd5 (13 points), ...Nd7 (15) and ...Ne4 (22) are all played more or about as often.
- **11.Re1 instead of 11.f4**: ...Rac8, ...Rfc8, ...Rfe8, ...Qc7 and ...Nxd4 are all level. There the plan matters, not the move.
- **11.Qd2** allows ...Nxd4 12.Qxd4 Ng4!, which most people miss. Material for a later lesson.


**What the player has memorised here.** The opening trainer (`library/hyperdragon.json`) has exactly one line in this chapter's
scope, because its White plays Maia's likeliest move from move 6 on: 7.Bc4 Qa5 8.O-O d6 9.h3 Bd7 10.Bb3 O-O 11.Re1 Rac8 12.Nd5 Rfe8
13.c3 Nxe4 14.Qf3 Nf6 15.Nxf6+ Bxf6 16.Rad1 a6 17.Nxc6 Bxc6 18.Qg3 Rcd8 19.Bd4 e5 20.Be3 d5 ... **7.f3 and 7.Qd2 aren't in it at all.**
`reach` prints a "their move" there too, but that one comes from a quick Stockfish search, not from the trainer. So only say
"your opening trainer taught you this" about the line above.

## 10. Lesson outline

Picked by how often the player gets the position and how much people lose there (`reach.json`). Order =
suggested teaching order. **01 and 02 are the pilot lessons.**

| nn | slug | kind | Where it starts | The question | Why this one |
|---|---|---|---|---|---|
| 01 | before-the-storm (written) | tactic (timing) | 7.f3 O-O 8.Qd2 | What does White's set-up not cover, and for how long? | The commonest decision in the chapter that people get wrong |
| 02 | now-what (written) | plan | 7.Bc4 Qa5 8.O-O d6, White completes development | White's king is safe, so is yours. What now? | "What do I do when nothing is hanging?" in its purest form |
| 03 | why-not-castle-long | tactic | 7.Bc4 Qa5 8.f3 / 8.Qd2 / 8.Nb3 / 8.Bb3 | Which piece is loose now? | Biggest single losses at 1800-2000 are in these lines (one correct capture order) |
| 04 | when-the-trick-is-gone | thinking | 7.Bc4 Qa5 8.O-O (...Qb4?) and 9.Nb3 | Does the trick still work? Where does the queen belong? | A quarter of 1800s play ...Qb4 on move 8; 9.Nb3 is the costliest quiet move for people |
| 05 | two-bishops-half-open-files | structure | 8.Qd2 d5 9.Nxc6 bxc6 10.O-O-O | Where do the pieces go against a king on c1? | Three plausible moves are played more often than the best ones |
| 06 | e5-wedge | plan | 8.Qd2 d5 9.Nxc6 bxc6 10.e5 | How do you take White's centre apart? | ...f6 is under-played at 1800 |
| 07 | bishop-hunt | plan | 7.Bc4 Qa5 8.O-O d6 9.Bb3 | Is there a piece you can win outright? (...Ng4) | Best move is played by a third of 1800s; then Bd4 needs care |
| 08 | loose-bishops | tactic | 7.f3 O-O 8.Bc4 | White has stopped ...d5. What did it cost? (...Qb6, b2 and d4) | Frequent, and the follow-up loses a lot |
| 09 | the-race | plan | 7.Qd2 O-O 8.O-O-O | They've castled long without f3 | ...Ng4 wins the key bishop; then the race with the b-file |
| 10 | the-line-you-know | structure | 9.h3 Bd7 10.Bb3 O-O 11.Re1 Rac8 12.Nd5 (the trainer's own game) | Take on d5, or leave it? What happens to e7? | The one line of this chapter the player has memorised, so explain why each move is played; also White's main positional plan when castled short |
| 11 | f4-f5 | defence | 9.h3 and f4 lines | When to hit e4, when to block | White's main attacking plan when castled short |
| 12 | endgames-you-want | endgame | 8.Qd2 d5 9.exd5, queens off | Bishop pair against weak pawns | Many of these lines end here by move 15 |

Not in our scope but close: 5.Be3 Nf6 6.f3 (White delays Nc3). It is costly for people (`...e5` then `...d5`), and no
chapter clearly owns it. Someone should decide who teaches it.

## 11. Sources

Read in full or in the relevant part. "Sample" = the publisher's free PDF.

- S1 Jeremy Silman, *Commenting on Reader Comments*: https://www.chess.com/article/view/commenting-on-reader-comments
- S2 Forum, *acc dragon: 7...Qa5 vs 8...a5* (with WGM Pogonina and IM pfren): https://www.chess.com/forum/view/chess-openings/acc-dragon-7qa5-vs-8a5
- S3 Forum, *Accelerated Dragon & the Yugoslav Attack*: https://www.chess.com/forum/view/chess-openings/accelerated-dragon-amp-the-yugoslav-attack
- S4 Forum, *Confusion in the accelerated dragon*: https://www.chess.com/forum/view/chess-openings/confusion-in-the-accelerated-dragon
- S5 Nigel Davies, *Opening Repertoire: The Accelerated Dragon* (sample): https://newinchess.com/media/wysiwyg/product_pdf/8983.pdf
- S6 Peter Lalic, *Play the Accelerated Dragon* (sample): https://www.newinchess.com/media/wysiwyg/product_pdf/7380.pdf
- S7 Peter Heine Nielsen and Carsten Hansen, *Sicilian Accelerated Dragon* (sample): https://www.newinchess.com/media/wysiwyg/product_pdf/7961.pdf
- S8a Stack Exchange, 7...Qa5 and why not 8...Qb4: https://chess.stackexchange.com/questions/19467
- S8b Stack Exchange, what's wrong with castling long: https://chess.stackexchange.com/questions/15206
- S8c Stack Exchange, what "accelerated" means, two centre pawns to one: https://chess.stackexchange.com/questions/26359
- S8d Stack Exchange, plans when White castles short: https://chess.stackexchange.com/questions/23273
- S8e Stack Exchange, 8.Bb3 a5: https://chess.stackexchange.com/questions/19413
- S8f Stack Exchange, which pawn to push, answering a wing attack in the centre: https://chess.stackexchange.com/questions/29647 and https://chess.stackexchange.com/questions/32072
- S9a ChessPub, *Accelerated Dragon questions from a newbie*: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1355919813/all
- S9b ChessPub, *Why do coaches recommend the Accelerated Dragon?*: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1609835778/all
- S9c ChessPub, *9.Nb3 Qc7 and now??*: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1243808350/all
- S9d ChessPub, *7.Bc4 Qa5 8.0-0 0-0 9.h3*: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1337569533/all
- S9e ChessPub, *B35: Accelerated Dragon with 7...Qa5*: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1271760511/all
- S9f ChessPub, *Main Line: 7...Qa5 or 7...0-0?*: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1403452692/all
- S9g ChessPub, *Any Accelerated Dragon fan here?*: https://www.chesspub.com/cgi-bin/chess/YaBB.pl?num=1162847498/all
- S10a Lichess study by jjdChess: https://lichess.org/study/gE4VTHb5
- S10b Lichess study by IllCom: https://lichess.org/study/JYNtexbe
- S10c Lichess study by Dartheolly: https://lichess.org/study/BXkPdH5H
- S11 Wikipedia, *Sicilian Defence, Accelerated Dragon*: https://en.wikipedia.org/wiki/Sicilian_Defence,_Accelerated_Dragon
- S12 Chess Tensai, *Accelerated Dragon*: https://chesstensai.com/lessons/openings/sicilian-defense/accelerated-dragon
- S13 Lichess study by AlexPapou (annotated repertoire and Naroditsky games): https://lichess.org/study/TS13HJQL
- S13b Lichess study by Daan_vr, notes on Naroditsky's speedruns: https://lichess.org/study/krKC6NO4
- S14 Race principles: https://www.academiatal.com/en/blog/sicilian-dragon and https://georgelichess.com/glossary/opposite-side-castling
- S15 Forum, *Accelerated Dragon Theoretical Question*: https://www.chess.com/forum/view/chess-openings/accelerated-dragon-theoeretical-question
- S16 Forum, *7.Bc4? Am I missing something?*: https://www.chess.com/forum/view/chess-openings/accelerated-dragon-7-bc4-am-i-missing-something
- S17 Forum, *Is avoiding the Yugoslav Attack antipositional?*: https://www.chess.com/forum/view/chess-openings/is-avoiding-the-yugoslav-attack-with-the-accelerated-dragon-antipositional
- S19 GM Bryan Smith, *Attack and Defense in the Dragon*: https://www.chess.com/article/view/attack-and-defense-in-the-dragon
- S20 ChessBase report, Carlsen - Radjabov with notes by GM Dorian Rogozenco: https://en.chessbase.com/post/medias-r7-carlsen-wins-fourth-game-in-a-row
- S21 Gawain Jones, *The Dragon 1* (sample with the chapter "Dragon Themes"): https://www.newinchess.com/media/wysiwyg/product_pdf/4235.pdf
- S22 Gawain Jones, *The Dragon 2* (sample, 9.O-O-O d5): https://www.newinchess.com/media/wysiwyg/product_pdf/7539.pdf
- S23 Carsten Hansen, *The Sicilian Dragon: Move by Move* (sample, 9.O-O-O d5 10.exd5): https://www.newinchess.com/media/wysiwyg/product_pdf/7618.pdf
- S18 Amateur games with notes: https://gameknot.com/annotation.pl/a-interesting-fight-in-the-accelerated-dragon?gm=15183 , https://gameknot.com/annotation.pl/dubious-novelty-against-the-accelerated-dragon?gm=14843 , https://gameknot.com/annotation.pl/accelarating-the-dragon?gm=26114 , https://gameknot.com/annotation.pl/amateur-dragon-series-6?gm=6596 (Bc4, h3, O-O against the Dragon, and why ...d5 is the point)

- S24 On Jacob Aagaard's three questions for finding a move (weaknesses, worst piece, opponent's idea): https://chesschatter.substack.com/p/these-3-questions-will-help-you-play
- S25 GM Avetik, *7Q method*: https://www.chess.com/blog/GMAvetik/7q-method-your-roadmap-to-formulating-chess-plans-in-any-position

Not reachable: Reddit (closed to our search and fetch tools), lichess.org/opening, thechessworld.com and
masterinchess.com (blocked automated requests). Not used on purpose: scans of commercial books on file-sharing sites, and
one public Lichess study (2bNfMg1B, in Portuguese) whose comments read like a translation of a commercial book on
this opening. I opened it, saw what it was, and took nothing from it. S13's notes look professional too, but I
couldn't tell where they come from, so treat that source with some care.

## 12. Facts for the next lessons

The number after a move is how many points of winning chances it gives up (0 = best); numbers in brackets are how many people play it, in percent, at
1800/2000/2200/2500 (or the range). For the author only, never for the lesson text. Most come from quick looks, so run `ask try` once per question. `q/` was a temporary folder.

### Lesson 10: whole master game (ask the coordinator to reserve it in DECISIONS.md)
Abdusattorov, Nodirbek (2785) - Carlsen, Magnus (2869), 0-1, FIDE World Team Rapid & Blitz Chess Championships 2026, Blitz Knockout, quarter-finals game 1: https://lichess.org/broadcast/fide-world-team-rapid-blitz-chess-championships-2026-blitz-knockout/quarter-finals-game-1/bbrp88lo/iz5UGMdg. It follows lesson 02's main plan: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.Bc4 Qa5 8.O-O O-O 9.Bb3 d6 10.h3 Bd7 11.f4 Nxd4 12.Bxd4 Bc6 13.Qd3 Nd7 14.Bxg7 Kxg7 15.Rae1 Qc5+ 16.Kh2 Rac8 17.Qg3 b5 18.e5 dxe5 19.f5 a5 20.a4 bxa4 21.Nxa4 Qb4 22.Ra1 Nf6 23.Qxe5 Qe4 24.Qg3 Nh5 25.Qf2 Qe5+ 26.g3 gxf5 27.Nb6 Rcd8 28.Nc4 Qc7 29.Rxa5 Be4 30.Rc5 Qd7 31.g4 Nf6 32.gxf5 Kh8 33.Qf4 Rg8 34.Ne3 Qd2+ 35.Rf2 Qc1 36.Ng4 Qh1+ 37.Kg3 Nh5+ 0-1. No human commentary found; it was a blitz game, so be honest where moves aren't best.
Plan: read (context), 4 questions (15.Rae1; 17.Qg3; 18.e5 dxe5 19.f5; 20.a4 bxa4 21.Nxa4), then a read step with the finish annotated. Pattern run-at-the-b3-bishop plus one more. Don't let a line of question 1 run into 17.Qg3 b5.
- 15.Rae1: Qc5+ 0 (5/7/13/25), f6 0, Rac8 1, a6 1, Rad8 1, Qb6+ 1, Nc5 2 (66/61/49/25), Kg8 3.
- 17.Qg3: b5 0 (10/16/26/41), Rce8 0, a5 1, a6 1, e6 2, Nf6 4 (36/32/25/20), Bb5 4, Qd4 5, Qh5 8.
- 18.e5 (threat e6): e6 0 (1/1/3/5), dxe5 0 (63/54/41/28), b4 1 (20/25/35/51), a5 7, d5 14.
- 19.f5: a5 0 (about 20; threatens ...a4), Rcd8 3, b4 6 (36-53; 20.Ne4 Bxe4 21.Rxe4 Qd6), f6 10, Nf6 12 (22-9), e4 14.
- 21.Nxa4: Qb4 0 (12/15/21/31), Qb5/Qa7/Qd4 0-1, Qd6 2, Bxa4 9 (75/73/67/59); threat Nxc5.
- Later: 22.Ra1 (Nc3 5 better), 23.Qxe5 good, 23...Qe4 (Rfd8 4 better), 26.g3 gives up 12 (26.Kg1), 26...gxf5 gives up 9 (26...Rcd8), then about level; 29...Be4 gives up 6 (29...e6), 30.Rc5 gives up 9 (30.Ra7); **33.Qf4?? is the losing move (30; 33.Rg1 Bb7 34.Ra5 Qc7+ 35.Qg3 holds)**, 33...Rg8 and White is lost.

### Remaining lessons (planned; merge or drop thin ones; at least a third quiet; results are in `q/`)
**11 9.exd5: open files, bishops against bishop (quiet/endgame).** 7.f3 O-O 8.Qd2 d5 9.exd5 Nxd5 10.Nxd5 Qxd5 11.Nxc6 Qxc6: White c3 0 (20-52), Qc1 0, O-O-O 10 (68-42), Bd3 33; threat ...Bxb2. 12.O-O-O: Bf5 0 (42-55), Be6 3 (53-42), Qa4 6, a5 12, Qc7 13; line Bf5 13.Bd3 Rad8 14.Kb1 Bxd3 15.cxd3 Rd5 16.Rhe1 e6 17.Qc2. 12.c3: Bf5 0 (62), Be6 0 (30), Qc7/Be5 1; lines Bf5 13.Qc1 Rfd8 14.Be2 Bd3 15.Bxd3 Rxd3; Be6 13.Be2 Rfd8 14.Qc2 h5. 10.Nxc6 bxc6 11.Bd4: e5 0 (61-72), Bxd4 7, Qa5 12, Nxc3 14 (24-14). 12.Bc5: **Nxc3! 0** (6/8/12/20; 13.bxc3 e4 14.Bxf8 Qxf8 15.fxe4 Be5), Rb8 1, Be6 8, Re8 10 (90-67), Bf5 13.
**12 The e5 wedge with White's king still at home.** 9.Nxc6 bxc6 10.e5: Ne8 0 (15-11), Nd7 1 (82-88), d4 26, Nh5 29. Ne8 11.f4: f6 0 (28/34/50/69; 12.Bd4 fxe5 13.Bxe5 Bxe5 14.fxe5 Qc7 15.O-O-O Qxe5), Qa5 3, Rb8 4, Nc7 7 (19), Bf5 9 (22-4), e6 21 (13-2). Nd7 11.f4: e6 0 (41-68; 12.Na4 f6 13.exf6 Qxf6 14.Be2 d4), Rb8 1, Nb6 4 (21-4), Qc7 7, f6 14 (16-19), c5 26; White threatens h4.
**13 10.O-O-O Qc7 11.exd5 cxd5 12.Bh6 (quiet structure).** Bxh6 0 (21-41; 13.Qxh6 Rd8 14.Qe3 e5 15.Qg5 Kg7), Rd8 3 (17-11), Bb7 4, e6/Rb8 7, Be6 10, Bf5 17, d4 20 (12-19). 10.O-O-O: Qc7 0, Rb8 2-4, Be6 3, Qa5 3, Bb7 8-9, e6 10, dxe4 51.
**14 The race: 7.Qd2 O-O 8.O-O-O.** Ng4 0 (22-35), d5 2 (40-58), Rb8 4, d6 8, a6 10, Qa5 12. Ng4: White Nxc6 1 (48-73), Nb3 0 (1%; Nxe3 10.Qxe3 Qb6 11.Qxb6 axb6), f3 17, h3 15, Bg5/Bf4 35. 9.Nxc6 bxc6 10.Bd4: **Bh6! 0** (18-27; 11.Be3 Nxe3 12.fxe3 Qb6), e5 26 (60), Bxd4 26, Nf6 42; 10.Bf4 e5 11.Be3 Nxe3 12.Qxe3 Rb8. d5: 9.exd5 Nxd5 10.Nxc6 bxc6 11.Bd4 e5 12.Bc5 Be6 13.Bc4 Re8.
**15 The f-pawn early.** 8.O-O d6 9.f4: Ng4 0 (48-64), Qc5 14, O-O 15 (26), Qb4 16, Bd7 17, Bg4 20. 10.Nxc6 (67-84): **Qh5! 0** (2-3%; 11.h3 Nxe3 12.Qxh5 gxh5), bxc6 24 (85-95), Nxe3 65; 10.Nb3 Qh5. 9.h3 Bd7 10.f4: O-O 0, Nxd4/Rc8 1, a6/Nh5 3, Qb4 5. Also 9.f3, 9.Qd2 (Ng4 0, O-O 2), 9.a3 (Ng4 0, O-O 4).
**16 Endings after 9.O-O-O dxe4.** 10.Nxc6 Qxd2+ 11.Rxd2 bxc6 12.Nxe4: Nd5 0 (16-33), Nxe4 2 (75-66), Be6 3, Rb8 9. 10.fxe4: Qa5 0 (20-8), Qc7 3, Bd7/Nxd4 4, Ng4 8 (26-65), Bg4 15. 10.Nxe4 Nxe4 11.fxe4: **Bxd4! 0** (hardly anyone; 12.Bxd4 Bg4 13.Be2 Bxe2 14.Qxe2 Nxd4), Qc7 14, Qb6 18, Nxd4 20 (45-50), Bg4 29 (31-37). 8.Qd2 Nxe4 9.Nxe4 Qxd2+ 10.Bxd2 Nxd4 11.O-O-O: Nc6 0, O-O 1, d6 3, b5 11, e6 17.
**Spare: 8.g4** (7.f3 O-O 8.g4): Qb6 0 (17-44), d5 5-8 (52-35), h5 7, d6 13; 9.Qd2 (31-39%) Nxg4 wins a pawn, 9.Na4 Qa5+, 9.g5 or 9.Rb1 Nxe4!, 9.Nxc6/Nb3? Qxe3+.
Reach %: 7.f3 2.5 (8.Qd2 1.66; 9.Nxc6 0.64, 9.exd5 0.57, 9.O-O-O 0.37, 10.e5 0.25), 7.Bc4 3.5, 7.Qd2 0.8 (8.O-O-O 0.29), 9.f4 0.10, 9.f3 0.18, 9.Qd2 0.15, 9.a3 0.14.

### Model games and database findings still useful
- 9.exd5 Nxd5: Ferrari011 - PauArk 0-1 https://lichess.org/QTuL09F2 (10.Nxc6 bxc6 11.Bd4 e5 12.Bc5 Rb8 13.O-O-O e4 14.Bd4 e3 15.Qd3 Bf5); A-X-L - Kjetil_Lie80 0-1 https://lichess.org/U0K80DUx (12...Re8 13.O-O-O Be6 14.Ne4 h6 15.Bc4 Qc7). 7.Qd2: notnoshure - dawid1398 0-1 https://lichess.org/zntjo02Q (8...Ng4 9.Nxc6 bxc6 10.Bf4 d6 11.h3 Ne5 12.Bh6 Bxh6 13.Qxh6 Qb6). https://lichess.org/HDVXElf2 (½, 8.Be2 d5 ending with ...a5, ...Ba6), https://lichess.org/eznYjmb2 (e5 wedge, 0-1). nileshvyas - sergiosiro https://lichess.org/b2JZqJLn (7.Be2 O-O 8.Qd2 d5 9.Nxc6 bxc6 10.Rd1; Qc7/Be6 0, Qa5 3).
- 10...Bd7 structure: Durarbayli - Sindarov 0-1 (2026), Kadric - Maze 0-1 (2022 World Blitz), Carlsen - Radjabov 2010; 8.Bc4 Qb6: Oparin - So 0-1 2022, Vuppala - Fier 0-1 2025.
- Practice candidates (check with `try`/`pos` first; puzzle links `https://lichess.org/training/<id>`, 8-letter ids are games): **DbhBgWvR** `1rb2rk1/p3ppbp/2p2np1/q2p4/4P3/1PN1BP2/P1PQB1PP/1K1R3R b - - 0 13` (dxe4/Rb4 0, Qa3 3, Be6 16, Rd8 38, e6 40; for 13/14); E9nuVQiO `r1bq2k1/pp4pp/4p3/3pB3/4Q3/2P1P3/PP3rPP/2KR3R b - - 0 17` (Qb6); FB9sN `r1b1k2r/pp1pppbp/2n2np1/2q5/2BNP3/2NQBP2/PPP3PP/R3K2R b KQkq - 0 9` (Ne5); 6BOWT `r1b2rk1/pp1ppp1p/1Nn3p1/8/2BbP1n1/4BP2/PPP3PP/R2Q1RK1 b - - 0 11` (Nxe3); 55DQh `r1b2rk1/pp1pppbp/5np1/q2N4/1n1NP3/P3BP2/1PPQ2PP/R3KB1R b KQ - 0 10` (Nfxd5); U76Qw `r1bqnrk1/p4pbp/1p1pp1p1/5P2/3NP1n1/1BN5/PPPQ2PP/2KR2BR b - - 0 14` (Bh6; race); oG6jD `r1b2rk1/pp3pbp/2n2npB/q2p4/3N4/PBN2P2/1PPQ2PP/2KR3R b - - 0 14` (Nxd4); wWkC2 `r1br2kb/pp1ppp1p/2n2npB/q7/3NP1P1/2N2P2/PPPQ3P/2KR1B1R b - - 0 11` (Nxd4 12.Qxd4 Nxg4); AoVa3 `1Bb2rk1/3pppbp/p1n2np1/q7/4P3/1PN2P2/P1PQ2PP/2KR1BNR b - - 0 12` (Nxe4); wFC49 `r1bq1rk1/1p3p1p/4p1p1/pPPnb3/2B5/2P2Q2/PB3PPP/RN3RK1 b - - 0 13` (Qh4); 4kfwC `2bqr1k1/1p3pbp/1N4p1/r2np3/1B6/1B3P2/PPP1N1PP/R2QK2R b KQ - 0 16` (Qh4+); nZtQm `r1bq1rk1/3p1pb1/p1N1pnp1/7p/Pp2P2P/1BN1BP2/1PPQ2P1/R3K2R b KQ - 0 13` (bxc3); HCKtdkYH `1rr3k1/p3pp1p/3p2p1/q3b3/Q7/1BP1BP2/PP4PP/2KR3R b - - 0 18` (Rxc3+); RffhRC3S `1rr3k1/p1q1p1bp/3ppnp1/8/3BPP2/1PN5/P1PQ2PP/1K1R3R b - - 0 18` (e5); jNXjyQM5 `4r2k/pp1p1pbp/5np1/8/4P3/1Qq2P2/P1P1B1PP/1K1R3R b - - 0 17` (Nxe4); y95QxHgT `r4r2/1p2ppkp/4b1p1/8/p7/qP1B1P2/P1P3PP/1KQR3R b - - 0 18` (axb3); DA0Jw5c4 `r1b2rk1/ppq1ppbp/5np1/3N4/2BBP3/8/PPP1QPPP/R4RK1 b - - 0 11` (Nxd5 12.Bxg7 Nf4); AzI8Vyxu `r1b2rk1/p3p1bp/2p2np1/q2N4/2B5/4B3/PPPQ1PPP/2KR3R b - - 0 15` (Qxd2+); DkGG4i3Q `r1bqr1k1/pp3pbp/2n3p1/3p4/3N4/1B2BP2/PPPQ2PP/R4RK1 b - - 0 13` (Rxe3 14.Nxc6 Qb6); e5Jm3Xwv `r1bqr1k1/p4pbp/2p2pp1/3p4/8/2P1BP2/PP2BKPP/RN1Q3R b - - 0 12` (Rxe3); IDoRU50s Vnebo - Rechlis `r4rk1/p1q1ppbp/1p2P1p1/4n3/4NBn1/5N2/PPP3PP/R3QR1K b - - 2 17` (f5); 7n5id `r1b2rk1/ppq1pp1p/2np1bp1/3N4/3NP3/1B3P2/PPP3PP/R2QK2R b KQ - 0 11` (Qa5+); 3rgdH `r1bq1rk1/pp1p1p2/2n1p1p1/1B5P/4P2b/2P2P2/PP3B2/RN1QK2R b KQ - 0 13` (Bxf2+, Qb6+); CegSM `2r1r1k1/4ppbp/pB1pbnp1/q7/1p2P1PP/P1N1QP2/1PP1B3/1K1R3R b - - 0 17` (Rxc3); DtUeu `3qk2r/1p2ppb1/3pb1p1/Q6p/2r1P2P/1N2BP2/PPP3P1/2KR3R b k - 0 17` (Rxc2+); GUNdVOLvA_24 - SwitzerlandChair https://lichess.org/6Bpd62Wb `r1bq1rk1/pp2ppb1/2np3p/7B/7p/2P2N1P/PP1N1PP1/R2Q1RK1 b - - 2 15` (d5 0, e5 4); iKZLedQ1 `r1b2rk1/pp1pppbp/2n2np1/qN6/3NP3/4BQ2/PPP2PPP/2KR1B1R b - - 5 9` (Qxa2 0). Already used: RpMYN, wbhH2, aiOdVccM, tYgRIIAA, xjDH5, KheJm, OJCYSK8F, rJ3stksW, Larrea - Corrales, Yu - Duda, Sanhueza - Flores, D44ow, pAHql, iUZsm, nA2OO, kbMKB, WYrj87H7, RDHmwnyF, YMHw59RM, 2bmhdrLh, rk1ts, cikV7.
