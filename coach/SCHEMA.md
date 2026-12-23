# Lesson format

Authors write **source** files; `ask build` checks them, works out positions and evidence, and writes
the **built** files the app reads. Authors write moves in SAN and never write numbers for
evaluations, percentages or game counts.

```
coach/lessons/<chapter>/chapter.json      one per chapter
coach/lessons/<chapter>/<nn>-<slug>.json  one per lesson (nn = order: 01, 02, ...)
coach/build/index.json, coach/build/<chapter>.json   written by the build (then `npm run stamp`, see TOOLS.md)
```

## Shared pieces

- **Line**: a list of moves in SAN. Each item is `"Nf6"` or
  `{ "m": "Nf6", "t": "comment shown after this move", "arrows": [...], "squares": [...] }`.
  Comment on the moves that matter; don't leave more than about three moves in a row bare.
- **Arrow**: `"c6a5"` or `"c6a5 red"`. **Square**: `"d5"` or `"d5 red"`. Colours mean:
  `green` your move or plan (default for arrows), `red` the opponent's threat or plan,
  `blue` support, control or an alternative, `yellow` the target or key square (default for squares).
  Two to five arrows per board; more is noise.
- **Position**: `"start": { "moves": "1.e4 c5 2.Nf3 g6 ..." }` from the first move (preferred: Maia and
  the opening explorer use the history), or `"start": { "fen": "..." }`.
- `at` (in steps): moves in SAN to play on from the *previous step's* position to reach this step's
  position, e.g. `"at": "9.O-O Bd7"`. Leave out to stay in the same position.
- `start` on a step (optional, instead of `at`): begin this step from a position of its own, for example to ask the
  same question after another White move. The step after it goes on from there.
- Text is plain text; `**bold**` is allowed. Write squares and moves plainly (`...d5`, `Nc4`).

## chapter.json

```jsonc
{
  "id": "maroczy",
  "title": "The Maroczy Bind",
  "group": "openings | structures | tactics | endgames | thinking | games",
  "order": 3,
  "lines": ["1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4"],   // where it comes from (opening chapters)
  "blurb": "One or two sentences: what this is and what you'll be able to do.",
  "maps": [ {                          // the plan map: 1-3 boards that sum up the chapter
    "title": "What both sides want",
    "start": { "moves": "..." },
    "arrows": [], "squares": [],
    "you":   ["Your plan, in one line each: pieces, break, trades"],
    "them":  ["White's plan, in one line each"],
    "trades": ["Which trades help you, which don't, and why"],
    "endgame": "What a good and a bad endgame look like from here."
  } ],
  "patterns": [ {                      // the chapter's ideas; lessons and practice refer to them by id
    "id": "trade-when-cramped",
    "name": "Trade pieces when you have less space",
    "rule": "The rule in one sentence.",
    "signs": ["What you see on the board that says it applies"],
    "not_when": ["When it's wrong"]
  } ],
  "sources": [ { "title": "...", "url": "...", "used_for": "..." } ]
}
```

## A lesson

```jsonc
{
  "id": "maroczy-01-first-trade",      // starts with the chapter id
  "title": "Cramped? Trade a pair of knights first",
  "kind": "plan | tactic | defence | structure | endgame | game | thinking",
  "level": 1,                          // 1 must know, 2 useful, 3 deeper
  "side": "black",                     // the player's side
  "patterns": ["trade-when-cramped"],
  "goal": "One sentence: what you'll be able to do after this.",
  "start": { "moves": "1.e4 c5 ..." },
  "steps": [ /* read and ask steps, in order */ ],
  "takeaway": {
    "rule": "One sentence you can say to yourself in a game.",
    "signs": ["Sign 1", "Sign 2"],
    "not_when": ["When it doesn't apply"]
  },
  "practice": [ /* 2-4 fresh positions, see below */ ],
  "sources": [ { "title": "...", "url": "...", "used_for": "..." } ]
}
```

A lesson usually has one or two short `read` steps to set the scene and 1-4 `ask` steps. Don't give
an answer away in the title, the goal or a step before its question.

### read step

```jsonc
{ "type": "read", "at": "...", "title": "optional", "text": "...", "arrows": [], "squares": [],
  "line": [] }                         // optional: moves to step through from this position
```

### ask step

The player sees the board and the prompt, plays a move, and says their idea in words. Then
everything below the hints is revealed.

```jsonc
{
  "type": "ask",
  "at": "...",
  "prompt": "White has castled and wants f4-f5. What's your plan?",
  "alone": "...",                      // optional: the prompt for when this question comes back by itself in
                                       // practice. Needed when the prompt leans on the step before it ("this
                                       // time", "the same position", "back three moves", "again")
  "hints": ["A nudge towards what to look at", "A stronger nudge"],
  "opponent": {                        // what White wants here
    "text": "...", "arrows": ["..."],
    "line": []                         // optional: what happens if you do nothing useful. Starts with a
  },                                   // move by YOU (a passing move), then White carries it out
  "plans": [ {                         // 1-4, best first; at least one "main"
    "name": "Knight to c4",
    "tag": "main | good | playable",
    "style": "positional | active | sharp | solid | simplifying",
    "line": [ { "m": "Na5", "t": "..." }, "Bb3", ... ],   // from this position; the first move is the answer
    "also": ["Rc8"],                   // other first moves that serve the same plan here (optional)
    "idea": "2-5 sentences: what you're doing and why it works in this position.",
    "arrows": [], "squares": [],       // drawn on the question's position: the plan at a glance
    "goal": "What the board looks like when it has worked.",
    "choose_when": "Why or when you'd pick this over the others.",
    "fails_when": "What White can do, or what would have to change, for it to be wrong.",
    "query": "piece:N@c4"              // optional: database evidence for the plan (see TOOLS.md)
  } ],
  "mistakes": [ {                      // 1-4, the moves people really play here
    "move": "Ng4",
    "tempting": "Why it looks good.",
    "why": "Why it doesn't work.",
    "line": ["Ng4", "Bxg4", { "m": "Bxg4", "t": "..." }],   // starts with the mistake
    "arrows": []
  } ],
  "also_fine": [ {                     // optional, 0-3: sound moves that aren't the point of the lesson
    "move": "Rac8",                     // (they give up under 10, but don't earn a plan of their own)
    "why": "1-2 sentences: what it does, and what the plans above do better."
  } ],
  "ideas": [ {                         // 2-5: what a good answer in words would mention
    "text": "The knight belongs on c4, where it hits b2 and e3",
    "match": ["c4", "knight"]          // words that suggest the player said it
  } ]
}
```

### practice

New positions for the same idea, mixed into later reviews, so the player must *recognise* it. Take
them from real games or puzzles found with the tools; never a position from the lesson itself. Vary
the surface (other opening, colours reversed is fine with `"side": "white"`).

```jsonc
{ "id": "p1", "pattern": "trade-when-cramped", "side": "black",
  "start": { "fen": "..." }, "prompt": "Black to play. What's the plan?",
  "answers": ["Nxd4"],                 // every first move that deserves full marks
  "line": [ "Nxd4", { "m": "Bxd4", "t": "..." } ],
  "why": "2-4 sentences, linking it to the pattern.", "arrows": [], "squares": [],
  "from": "Lichess puzzle 01abC, or White - Black, event, year",
  "url": "..." }
```

## Built format

The same objects, plus what the build works out:

- every position: `fen` (after `at`); steps also get `path` (UCI moves from the start, when known)
- arrows as `{ "from", "to", "color" }`, squares as `{ "sq", "color" }`
- lines as `[{ "san", "uci", "fen", "cp", "t"?, "arrows"?, "squares"? }]` (`fen` after the move)
- `cp` is always from the **player's** side (the lesson's or practice position's `side`); mates are
  +/-(100000 - moves)
- ask steps and practice positions get `table`, for instant feedback on any move:
  `{ "<uci>": { "san", "cp", "win", "cls", "reply": ["san", ...], "maia": { "1800": 0.12, ... } } }` for
  every legal move. `win` is the player's winning chances (0-100); `cls` is `best` (within 2 points
  of the top), `good` (5), `ok` (10), `inaccuracy` (20), `mistake` (30), `blunder`
- ask steps get `evidence`:
  `{ "humans": { "1800": { "top": [["Na5", 0.31], ...], "win", "draw", "loss" }, ... },`
  `  "games": { "club": { "n", "score", "expected" }, "strong": {...}, "masters": {...} },`
  `  "threat": ["san", ...],  "model": [{ "white", "black", "whiteElo", "blackElo", "year", "event", "result", "url" }] }`
- plans and practice positions get their first move's `uci`, and plans get `evidence`:
  `{ "cp", "win", "humans": { "1800": 0.2, ... } (how many play it), "practical": { "1800": 54, ... }`
  `(Maia's predicted score for the player after it, 0-100), "games": {...}, "similar": { "label", "n_with",`
  `"score_with", "expected_with", "n_without", "score_without", "expected_without", "margin", "note" }`
  `(when there was a query; margin = how many points the difference between with and without can be off by chance, note =`
  `"more than chance" | "could be chance" | "too few games to mean anything"), "model": [...] }`
- mistakes and `also_fine` moves get `uci`, `cp`, `win`, `humans`

Anything the tools couldn't supply is left out, so the app must cope with any of it missing.

`index.json`: `{ "built", "chapters": [{ "id", "title", "group", "order", "blurb", "reach", "lessons": [{ "id",
"title", "kind", "level", "patterns", "asks", "practice" }], "patterns": [...] }] }`.
