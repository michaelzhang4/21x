# Writing a theme chapter (11-25)

The opening chapters teach what to do in one position. A theme chapter teaches **an idea the player can use in all of
them**. The test for every lesson: next week, in a different opening, would they recognise the moment?

You work in one go: research, outline, write. No approval in between. Read, in this order: `BRIEF.md`, `STANDARD.md` with
both pilot lessons, `CHAPTERS.md`, `DECISIONS.md`, `SCHEMA.md`, `TOOLS.md`, then this file.

## How a theme lesson differs

- **One idea, at least two openings.** Teach it in one position and test it in others: another of the player's openings, the
  same structure with an unusual face, colours reversed. The practice positions carry the transfer, so choose them with as
  much care as the main one. Three at least; in tactics lessons five or six, since `ask puzzles` has plenty.
- **Start from what goes wrong.** `ask human` shows what 1800-2500 players do as Black. The best lessons sit where a sensible
  player goes wrong for a reason that can be explained.
- **Say when it doesn't work.** Every lesson has a position where the idea looks right and isn't.
- **Give the player the words.** A short name for the idea and a question to ask at the board ("what is that knight tied to?").
  Use the same words each time. The method from pilot lesson 02 (what can I attack, which piece does the least, what does
  White want?) is the course's method: build on it, don't invent another.
- **Positions they really get**: from their openings, moves 10-35, found with `ask positions`, `ask games`, `ask similar`,
  `ask puzzles` and `ask reach`. The pawn structure has to be one their repertoire gives. The two endgame chapters may go further.
- **Black's side of the board**, unless the lesson is about reading White's plan.

## Where to look

- `lessons/<opening>/` and `research/<opening>.md`: ten authors have studied these positions for hours. Build on their
  findings and name the lesson ("you met this in 'Before the storm'"), but use other positions than theirs.
- `ask notes` (when `tools/READY-notes` exists) and `research/human-ideas.md`: what teachers wrote in Lichess studies.
- The web: articles, forum answers, annotated games, openly readable book samples about your theme. Look for how people
  explain it and what confuses learners. About an hour, not three; the positions matter more.
- The databases, for proof: does the plan score better than expected in this structure, and in how many games? They show what
  goes together, not what causes what, and small samples prove little. Say so when it matters.

## Size and order

Ten to twelve lessons, more if each has its own idea. Outline them at the top of `research/<id>.md`, most useful first, and
write in that order: the player may start before you've finished. `chapter.json` last. Keep your place in the research file.

## Who treats what

| Topic | Taught in | Others |
|---|---|---|
| What a structure asks of you, for each structure | `read-the-structure` | one lesson per structure; no move-by-move timing there |
| When to push a break, when to hold it | `pawn-breaks` | the first ...d5 in the Dragon stays with the opening chapters |
| Isolated d-pawn | overview in `read-the-structure`; ...d5 and d4-d5 in `pawn-breaks`; which pieces to trade in `trades`; the square in front of it in `piece-play` | `alapin` and `qgd` have the openings |
| Whether to trade, and into which ending | `trades` | how to play that ending: `endgames-from-your-openings` |
| Exchange sacrifice on c3, pawn sacrifices for activity | `sacrifices-for-position` | `attack-the-king` may use one as a tool |
| What does White want, prophylaxis, choosing between good plans | `finding-plans` | everyone uses the method |
| Being ahead, being worse | `converting` | |
| A motif Black plays / a motif White plays | `tactics-you-play` / `tactics-against-you` | the same motif may appear in both, from the other side |
| h4-h5, Bh6, f4-f5 against your king | `defend-the-king` | the opening's own move order stays with `dragon-attack` |
| Habits and positional mistakes of White at 1800-2500 | `what-they-get-wrong` | one-move tactics go to `tactics-you-play` |
| Whole games | `model-games` | a game listed in `DECISIONS.md` belongs to the chapter named there |

When you want a well-known game or a topic that isn't listed, check that nobody has it (search `lessons/` and `research/`) and
note it at the top of your research file. If two chapters really clash, ask the manager.

## The PC

It's busy, and the user's own work comes first. At most two queries at a time, all candidate moves in one `ask try`, quick
looks for choosing and `--wait` only where a lesson hangs on the number. No loops that call `ask` every few seconds. Put temporary
files in `coach/tmp/<id>/` (it's on D:), never on C:, and empty it when you've finished.
