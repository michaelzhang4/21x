# Tools

One command, run from the repo root in Git Bash: `coach/ask <command> ...`

A **position** is any of: numbered SAN (`"1.e4 c5 2.Nf3 g6"`), UCI moves (`"e2e4 c7c5"`), or a FEN, which may be
followed by moves (`"<fen> Nd5 Bxd5"`). Prefer moves from the start, because Maia uses the previous
positions. Quote it. If a move is illegal or ambiguous, the error says what that piece can do instead.

A small service on 127.0.0.1 does the engine work (Stockfish on the CPU, Maia on the GPU) and starts by itself on first use.
Add `--json` to any command for machine-readable output.

**When the PC is busy you get a quick look first.** The user is compiling on this PC and that goes first: Stockfish only gets what's
left, and all of you share it. Rather than let you wait for minutes, `pos`, `try`, `line` and `human` then answer after some 5-20
seconds with short searches, and say so:

```
QUICK LOOK, because the PC is busy: numbers marked ~ come from short searches and may change, usually by 1 or 2 points, one in ten by 4 or more. ...
Rc8  gives up ~4 points: good   (~-0.63, 44%)
```

A number without `~` is settled. A quick look is enough to see blunders, threats and who is better, and to choose what deserves a
closer look. It isn't enough to say whether a plan gives up 4 points or 9. When a lesson hangs on such a number, **ask the same
question again**: the full search has been done by then, or you wait up to 90 seconds for it. **`--wait`** waits as long as it takes
(half a minute to a few minutes; run it in the background). `check` and `build` never use quick looks. To keep things fast for
everyone:

- At most **two queries at a time**, and put all the moves you wonder about into **one `try`**; check whole lines with `line` instead
  of position by position.
- Start with `pos`: the moves it lists come free in a later `try`, and its position in `line` and `check`. Everything is kept on
  disk, so anything asked before, by any of you, comes at once. Moves from the start and the same position as a FEN count as one.
- `reach` and the databases don't use Stockfish at all, and `human` very little.
- Run `check` (without `--quick`) and `build` in the background. If a command is stopped, the searches it was waiting for keep their
  place for half an hour: run it again and it goes on from there.
- If it says that Maia is still loading (for some minutes after a restart), ask again later for what people play.

## Looking at a position

| Command | What you get |
|---|---|
| `ask pos "<position>"` | Everything for one position: the board, facts, Stockfish's best moves with lines, what the opponent threatens, and what people at 1800/2000/2200/2500 play. **Start here.** |
| `ask try "<position>" Ng4 Nxe4 Rc8` | Those moves judged: how much each gives up, the best reply and line, how many people play it at each rating, Maia's practical chances after it |
| `ask line "<position>" "Na5 Bb3 Nc4 Bxc4 Rxc4"` | A line walked move by move: score after each, where it goes wrong and what was better, what it wins |
| `ask human "<position>" --plies 8 --elo 2000` | How the game is likely to go on between people of that rating: the most likely line, with branches |

**Scores** are always for the side named in the output (the side to move; in `line`, the side to move at its start).
"Gives up 12 points" means 12 percentage points of winning chances less than the best move leaves:
up to 2 is as good as any, up to 5 good, up to 10 playable, up to 20 an inaccuracy, up to 30 a mistake,
more a blunder. A plan should give up under 10, a "mistake" over 5.

**Reading `ask pos`**, from 7...O-O 8.f3 in the Dragon (shortened; Black to move):

```
FACTS
  Last move      White's f3 (from f2): now guards e4; no longer guards Be3 (now undefended)
  Hanging        nothing, by counting captures on each square
  Attacked       Black: Nc6 (1 v 2: Nd4 v b7 d7), f7 (1 v 2: Bc4 v Rf8 Kg8)
                 White: Nd4 (1 v 2: Nc6 v Be3 Qd1), e4 (1 v 2: Nf6 v f3 Nc3)
  Undefended     White: b2 g2 Be3 Bc4
  Uncovers       if Black's Nf6 moves, Bg7 hits Nd4
  Files          half-open for White d (at d7; Qd1 there); half-open for Black c (at c2)
  Breaks         Black: ...d5 (hits e4; loses a pawn as things stand), ...f5 (hits e4; once Nf6 moves)
  Safe moves     Black: Nc6 5, Nf6 2 (e8 h5), Bg7 1 (h8), Bc8 0
BEST MOVES for Black (score in pawns and winning chances, both Black's; now +0.26, 52%)
  Qb6      +0.26  52%  8...Qb6 9.Bb3 Nxe4 10.Nd5 Qa5+ 11.c3 Nc5 12.Nxc6 bxc6 13.Nxe7+
IF BLACK DOES NOTHING (a free move for White)
  THREAT Qd2: wins no material at once, but gains a lot (worth 11 points): 9.Qd2 e6 10.Bb3 d5 11.exd5 Nxd5
WHAT PEOPLE PLAY (Maia-3, %, both players rated)
            1800  2000  2200  2500   gives up
  Qb6         37    50    61    74   0
  d6          13    11    11    10   8  ok
```

Before the facts, *OPENING TRAINER* says what the player has learnt by heart in this position, if its library has it.

What the facts mean, so you can lean on them (they're computed, so trust them over your own reading):

- *Hanging*: something can be taken with profit, counting the captures **on that square** with legal moves. It
  doesn't see tricks elsewhere; when the engine disagrees, the next line says so.
- *Attacked*: `Nd4 (1 v 2: Nc6 v Be3 Qd1)` = one attacker against two defenders, pieces lined up behind each
  other included. *Undefended*: no defender at all (rooks still in their corners left out).
- *Uncovers*: a discovered attack waiting to happen. *Pins*: to the king, or to something worth more.
- *Breaks*: pawn moves that make contact with an enemy pawn, whether they cost a pawn right now, and what's in the way.
- *Strong squares*: no enemy pawn can ever attack a piece there (except by capturing onto another file);
  with the knight's route if it has one within three moves.
- *Safe moves*: how many squares a piece can go to without losing material there (`--full` lists them all). Few = your worst piece.
- *Pawns*: isolated, doubled, passed; backward (its neighbours have gone past, an enemy pawn holds it
  back, and it stands on a half-open file); "no pawn can guard d4" (its neighbours have gone past).
- *If Black does nothing*: a real search with an extra move for the opponent. "THREAT ... wins a knight for a pawn" is
  played out, not guessed. "No direct threat" is worth telling the reader too.

**`ask try`** on the same position:

```
Qb6  gives up 0 points: as good as any   (+0.09, 51%)
  Line     8...Qb6 9.Bb3 Nxe4 10.Nd5 Qa5+ 11.c3 Nc5 12.Nxc6 bxc6 13.Nxe7+ Kh8 14.Nxc8
  People   37/50/61/74% play it at 1800/2000/2200/2500; Black then scores 59/60/62/62%
Nxe4  gives up 40 points: BLUNDER   (-5.67, 11%)
  Line     8...Nxe4 9.fxe4 Qa5 10.Bb3 Qc5 11.Nce2 Ne5 12.h3 b6 13.O-O Bb7 14.Rf2
  Result   Black loses a knight for a pawn: 8...Nxe4 9.fxe4
```

"Black then scores" is Maia's forecast for people of that rating, so it shows practical value: here 8...Qb6
is level for the engine but scores far better than the other moves, because people go wrong as White.
Add `--deep` to `try` or `line` when a lesson hangs on a close call.

**`ask human`** prints the likeliest line with what each move gives up, then the branches with their share of games.
Use it to see where games really go, and what the opponent will do next, before you choose what to teach.
`--elo 1800 --oppo 2500` sets the two sides apart.

## The player's repertoire

`ask reach "1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4" [--by teach|reach] [--limit 30]` lists the positions they
get in or after that position (other move orders included): how often, their move, and how much people lose there.
`teach` = often x costly.

```
1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4: 3.8% of the player's games as Black come through here.
  games   1800  2000  2200  2500   their move        position
     %    points lost, on average
   1.02    3.8   3.5   2.5   1.4   Qa5 (trainer)     1.e4 c5 2.Nf3 g6 ... 9.Qxd4 Nf6 10.Be2 Be6 11.O-O
   0.36    7.4   6.3   5.1   4.1   Qa5               1.e4 c5 2.Nf3 g6 ... 9.Qxd4 Nf6 10.O-O-O
```

**`(trainer)`** marks the moves the player really knows: the opening trainer's library has that position and drills that move.
Without the mark, "their move" is only what Stockfish would play, so never write "your trainer plays this" about it. The library
holds White's three likeliest moves at each of its first five moves, and only the likeliest one after that. `ask pos` tells you
for any position, and `ask check` looks out for it.

## Databases (real games and puzzles)

What people really did, and how it went. Bands: `club` = both players 1800-2500 online, `strong` = 2300+ online,
`masters` = over the board, both 2200+. No bots, no bullet. `--side black` is the default everywhere: scores and plans
are Black's unless you say `--side white`.

| Command | What you get |
|---|---|
| `ask games "<position>" [--show N]` | That exact position (any move order): results by band, the moves played and how each scored; `--show N` lists the N strongest games |
| `ask similar "<position>"` | What the player's side goes on to do in games with this pawn structure: the commonest plans, how often each band carries them out, when, and how it goes |
| `ask similar "<position>" --plan Q` | One plan in depth: games with the structure where the player's side carried out Q within 10 moves, against those where it didn't |
| `ask model "<position>" [--plan Q] [--full]` | Wins by the player's side to learn from (this position first, then its structure), with players, year, link and the moves around the plan; `--full` prints whole games |
| `ask positions --like "<position>" [--plan Q]` | Other real positions with that structure, just before Q was carried out: for practice. Colours reversed are included and marked |
| `ask puzzles [--like "<position>"] [--plan Q] [--opening X] [--theme Y] [--side black] [--rating 1500-2200]` | Lichess puzzles: the position the solver sees, solution, themes, links |

All take `--limit N` and `--json`; the games commands take `--band club` (or `strong`, `masters`; repeatable). The databases are
on the external disk: the first question after a pause takes a few seconds, 10 to 20 while the PC is very busy; the next are quicker.

**Q, a plan**, is for the player's side. Join with `+` for all of them: `piece:N@c4+trade:B@e3`.

| Plan | Means |
|---|---|
| `push:d5` | a pawn moves to d5 (not by capturing) |
| `piece:N@c4` | a knight arrives on c4 (N B R Q K) |
| `trade:N@d4`, `trade:Q` | that piece comes off in an even trade on that square, or anywhere |
| `sac:R@c3` | a rook is given up for something smaller on c3 (also `sac:N@d5`, `sac:B@h7`) |
| `take:P@d4`, `take:d4` | a pawn, or anything, captures on d4 |
| `castle:long`, `castle:short` | |

**Start with the list of plans**, `ask similar` without `--plan`. Where club players and masters choose differently is often what's
worth teaching. The Maroczy, for example (shortened): club players go for ...a6, which scores badly; masters hold the queenside
with ...a5 and bring the knight to c5. The last column is for all bands together; `--plan` splits it: trading on d4 went well for
strong players (+4.1, ±3.1), but for club players nothing shows (-1.4, ±4.9). That suggests teaching what to do after the trade,
not only the trade.

```
                   club   strong  masters   when   with it against without it, ratings taken out
trade:N@d4          39%      50%      47%   +2     +2.6 (±2.5) *
push:a6             58%      41%      37%   +3     -3.7 (±2.2) *
push:a5             20%      40%      47%   +4     +2.3 (±2.3) *
piece:N@d7          36%      54%      64%   +5     -1.7 (±2.3)
piece:N@c5          18%      29%      38%   +6     +1.7 (±2.5)
```

**Reading the numbers.** *Predicted* is the score those players' ratings give on average with that colour (White's first-move
edge is counted, so an ordinary position for Black sits near 0 difference). The *difference* is what the position or plan
was worth to them. `±` is the 95% margin: a difference smaller than its margin may be nothing. A star marks fewer than 30
games, which means nothing at all. Never write these numbers in a lesson; the build attaches them. Do let them decide what you
stress, and say so in words ("most players trade a pair of knights here, and it does them good").

**What `similar` compares.** Each game counts once, from the first moment it has the structure at about the same stage of the
game, with the same side to move, the kings on the same wings (kingside, centre, queenside), queens on or off alike, the
same material balance and about as many minor pieces. It starts with exactly the same pawns and loosens only until there are
enough games: edge-pawn moves like a3/h3/...a6/...h6 ignored; then only the b- to g-pawns; then only the centre (c to f); then
the same *type* of centre (the same open files and far-advanced pawns, with d7 counting as d6, f2 as f3 and so on). The output
says which level it used and what the others gave. `--level exact|edges|wings|centre|type` forces one, `--within 15` allows more
moves.

**Its traps**, which you must respect:

- "Did it" means the plan *got carried out*. Often that was possible only because things were already going well, and those
  who wanted it but were stopped are in the other row. So it flatters plans. With analysed games it prints the winning chances
  before the plan: if they had already gone up, the plan was partly a sign of success, not its cause. The line *Allowing for
  that* compares those games with others that stood equally well at that moment. When the two disagree, believe this one.
- A plan can score well because opponents answer it badly. That's worth teaching too, but call it practical.
- Games that ended before the plan is usually played are left out, as are games where it had already happened.
- It doesn't know whether the plan is *good in your exact position*. `ask try` and `ask line` decide that.
- "Could be chance" means: don't claim it helps or hurts. A star, "more than chance", still comes up by luck once in 20 plans.
  (Made-up plans at random moments come out within 0.2 points of zero, so the comparison itself doesn't lean either way.)

**Endgames.** With at most two pieces a side besides the kings, `model` and `positions` go by those pieces instead of the
structure (same and opposite bishops told apart), with the most similar pawns first: `ask positions --like "<endgame FEN>"`.

**Practice positions.** `positions` and `puzzles` check only the structure and that the plan was played; look at each with
`ask pos` and `ask try` before you use it. Copy the FEN and the link they print. In `puzzles`, `--plan` looks for the plan in
the solution (`--plan sac:R@c3`), which works without `--like` too.

**What's in it.** 1.8 million games in the player's openings and structures: 820,000 `club` (Lichess, November 2026), 737,000
`strong` (Lichess Elite Database, June to November 2025) and 263,000 `masters` (Lichess broadcasts, 2020 to 2026, CC BY-SA 4.0;
a few are online events), and 4.7 million Lichess puzzles. There are no games from before 2020: for the classics, search the web
and check the moves with `ask line`.

## What people have written

`ask notes "<position>" [--like] [--limit 10] [--full] [--json]` looks a position up in what teachers and strong players have written
about it: the comments, arrows and side lines of 156 public Lichess studies, and Wikibooks' "Chess Opening Theory" (CC BY-SA 4.0: link the page). Use it before you write: how do people explain this, what do they
warn about, which picture or name do they use? It needs no engine and answers in about a second.

```
ON THE MOVES FROM HERE
3. [on 7...Qa5] IllCom, "Sicilian - Hyperaccelerated Dragon": 4. Nxd4 Variations
   https://lichess.org/study/JYNtexbe/6GYDom2b
      An important sideline to know. The idea is to force white to castle short (because of tactics with Nxe4). ...
   Arrows: red c3e4 d1d2; green e1g1 h1f1; yellow f2f3 d4b3.  Squares: blue c4
   Goes on: 8.O-O O-O 9.Bb3 d6 10.h3 Bd7  |  or 8.f3 Qb4 9.Nxc6 bxc6  |  or 8.Qd2 Nxe4 9.Nxc6 Qxc3
```

- Without `--like`: comments on **this very position** (any move order), on **the moves from it**, a little **later** in the same line, and, when
  there's little else, on the positions you came through. "Goes on" is what the author gives next, his main line first.
- `--like`: comments on **other positions with the same pawn structure**, colours reversed included and marked. The best use for quiet
  middlegames, where nobody has written about your exact position. Each says how alike it is ("the same pawns", "the same centre", ...).
- `ask notes --chapter converting` lists the best of a chapter's studies; `ask notes --words "bad bishop"` finds comments with all those words.
- The best explanations come first (how much they explain, how good the source is); near-copies are left out ("also in 3 other places").
- **They're people's opinions, unchecked.** Some moves and verdicts are wrong: check with `ask try` and `ask line`, and if they are, that's
  often a lesson in itself. Arrow colours are the author's own, not ours.
- **Take the idea, not the words.** Write it in your own way, and list the page's link in the lesson's `sources`. The texts stay in our local index.
- `coach/research/human-ideas.md` has the best ideas, pictures and rules of thumb chapter by chapter, with links.

## Checking and building lessons

`ask check <lesson.json | chapter id | folder>` (several at once is fine). Run it with `--quick` as you write: format, moves,
arrows and text, in a second or two. Without it the engines judge every plan, mistake and line as well. That takes from a few
seconds, when you've looked at the moves with `pos`, `try` and `line`, to a few minutes for a lesson they have never seen while
the user compiles; run it in the background. What needs no engine is printed at once, and each step's findings as soon as they're
there. Steps that haven't changed since the last check aren't judged again, so the next check takes seconds.

```
coach/lessons/maroczy/01-first-trade.json
  ERROR   steps[1].plans[0].line[3]
          12.Bb3 can't be played after 10...Nxd4 11.Bxd4 Bc6: White's bishops can go: e2 (d1, d3, f3, g4, h5); d4 (a7, b6, c5, e3, e5, f6)
          -> fix this move; the rest of the line isn't checked until then
(4 steps and practice positions to judge with the engines; findings follow as they come)
  ERROR   steps[2].mistakes[0].line[1]
          13.Nd5: White gives up 66 points here; better 13.Bxb6 axb6 14.Rac1 Nd7 15.b4 Ra6 16.b5 Bxb5
          -> play the better move, or say in the comment that it's a mistake and why
  WARNING steps[1].plans
          many play Rc8 (22%) or Re8 (18%), as good as your plans, but the lesson doesn't mention them
          -> add a plan for it, put it in 'also' of the plan it serves, or in 'also_fine' if it isn't the point here
coach/lessons/maroczy/01-first-trade.json: 2 errors, 1 warning, 1 checked
```

The path counts from 0: `steps[1].plans[0]` is the second step's first plan. When a move in a step's `at` can't be played, the
steps that go on from it aren't checked either, up to the next one with its own `start`.

**Fix every ERROR**: the build leaves such a lesson out. **Read every WARNING**; most are right. If you've looked and it's fine
as it is, put `"checked": "the reason"` in the same object `{...}` (it silences all warnings there; `--all` lists what's
silenced). Errors can't be silenced.

What it holds you to (points are winning chances given up against the best move, as in `ask try`):

| | warning | error |
|---|---|---|
| A plan's first move | over 5 (`main`), 8 (`good`), 10 (`playable`) | over 12 |
| A mistake | under 5, or under 2% play it at every rating | under 2: it isn't one |
| A move inside a line, by either side | over 10, unless its comment (or the next) says it's a mistake | over 20 |
| A move in `also_fine` | over 10 | over 12 |
| A practice answer | over 5, or another move is just as good | over 10 |

- **Lines**: White has to defend well in a plan's line. If White goes wrong because people do, say so in that move's comment.
  A mistake's line has to end with you worse off; the opponent's line has to achieve something.
- **What's missing**: popular moves you don't mention (good ones belong in a plan, its `also` or `also_fine`, bad ones in
  `mistakes`), and a best move that's much better than your plans.
- **Text**: a move you name must be possible in some position of that step's lines, or after the moves named just before it; a
  "knight on c4" must stand there in one of them. "Wins a piece" must be visible in the line. No percentages, evaluations or
  game counts, and none of the empty phrases in BRIEF.md.
- **The trainer**: "the move your trainer taught you" must be in its library, in that position (see `ask reach`).
- **Arrows** of a step, plan, mistake or `opponent` are drawn on the question's position, before any move; those of a line's item
  after that move. Each starts on a piece, or where another arrow ends (`c6a5`, then `a5c4`).
- **Secrets**: the answer can't be in the title, goal, prompt, hints or an earlier step; nor may an earlier line run through
  a later question's position and play its answer.
- **Practice**: never a position from the lesson, or nearly one. A Lichess puzzle's FEN is one move early: the tools print the
  position the solver sees, so copy that.
- **`match`**: someone who says your idea word for word must be recognised. Give squares, piece moves and synonyms.

`ask build [chapter ...]` checks what changed, attaches the evidence and writes `coach/build/<chapter>.json` and
`index.json`, which the app reads. A new chapter takes minutes, more while the user compiles, so run it in the background;
unchanged lessons cost nothing. A lesson with errors stays out (or keeps its last good version), and the build says so. Several
of you can build different chapters at the same time. `--out <folder>` writes somewhere else, to try things out.

**After a build, run `npm run stamp`** in the app's folder: browsers keep the lessons for offline use and only fetch those whose
version in `sw.js` has changed. (On this PC, at `localhost`, new lessons show without it.)

What the build adds, so you needn't write it: scores after every move, a verdict and an answer for every legal move in each
question and practice position, how many people play each move, how they score after each plan, results of real games, model
games, the opponent's threat, and how often the player meets the chapter (from its `lines`).
