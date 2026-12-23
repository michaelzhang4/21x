# The standard, and how to write a chapter

Read both lessons in `coach/lessons/dragon-attack/` (01-before-the-storm: timing; 02-now-what: a quiet position)
from start to finish before you write. That's the level to match, in depth and in voice. Don't copy their
structure every time.

02 gives the player a method for quiet positions, which other chapters can use and name: **what can I attack, which
of my pieces does the least, and what does White want? Then look for the move that answers two of them.**

## What makes that lesson good

- It asks for a plan in a position where **nothing is hanging**, then follows the same game into two
  more decisions, so the plan is seen working.
- `opponent` shows where harmless-looking moves lead, played out move by move.
- Each plan is really different, with a reason to pick it and **a concrete way it fails**, with moves.
- The mistakes are moves people really play, treated with respect: why it's tempting, what it gives up,
  how much it matters ("It isn't a blunder. You get the ordinary Dragon...").
- Comments explain causes: what a move stops guarding, what it opens, who gains the time.
- It keeps telling the player what to look at next time ("Check for that every time, before you move
  a piece that's attacked").

## Do this as well

- **At least a third of your lessons are quiet**: no tactic, several sound plans, and the question is what to
  aim for in the next five to ten moves. Take the player to moves 10-25, where games are decided.
- **Practice: three positions a lesson**, from real games or puzzles, and never with the idea named. One in the
  same structure, one that looks different (another opening, or colours reversed), and, in at least every
  second lesson, one where **the usual rule is wrong** and something else is right. Knowing when an idea
  doesn't work is half of knowing it.
- In `ideas`, write what a player would really say, with generous `match` words: squares, piece names, plain
  verbs ("swap", "trade", "exchange").
- Say it once. If another lesson has explained something, name the pattern and move on.
- When received wisdom and the board disagree, show both and say who's right here.
- If a game is mentioned, it comes from the tools or a page you read, and its link is in `sources`.
- Mark the player's memorised move when it's a plan ("this is the move your opening trainer taught you; here's
  what it's for"). When you recommend something else, say so. **Careful:** only positions in the trainer's library
  (`library/hyperdragon.json`) are memorised; for the others, "their move" in `ask reach` is just Stockfish's choice.
  Don't say the player knows a move unless `ask reach` marks it as a library move (or you've looked it up).
- Two new things in SCHEMA.md: a step can have its own `start` (the same question after another White move), and
  `also_fine` is the place for sound moves that are neither a plan nor a mistake.
- Every question comes back later in practice, **by itself**. If its prompt leans on the step before ("this time White...",
  "the same position, with one small change"), keep it, and add `alone`: the same question for someone who sees only the board.
- Two to four questions make a good lesson. If it needs five, it's probably two lessons.
- The plan maps in chapter.json are shown after the lessons, so they may give answers away.

## How to work

1. Read again, as they have changed: `coach/TOOLS.md`, `coach/DECISIONS.md`, `coach/SCHEMA.md`. Skim your own research.
2. Write the most useful lessons first (often x costly), one file at a time, then `chapter.json` last, when you
   know what the chapter says. Finish and check one lesson before starting the next.
3. `reach.json` comes from a quick search: good for "how often" and "how costly", not for judging a move. Its best
   move is sometimes wrong. Judge moves with `ask pos` and `ask try`, and with `--deep` when a lesson hangs on it.
4. The engines share the PC with the user's own work and may be slow. Put all the moves you want to know about in one
   `ask try`, run at most two queries at a time, and write while you wait.
5. Run `ask check` on each lesson and fix it. Don't run `ask build`; the manager does that when the PC is quiet.
6. If your context gets long, everything you need is in your research file and the finished lessons. Note progress at
   the top of the research file so you can pick up from there.

Write every lesson in your outline, unless you find that one isn't worth it. More good lessons are welcome; padding isn't.
