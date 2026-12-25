# The puzzles

The **Puzzles** tab: positions to solve, in sets. A quick mixed practice, and the Woodpecker Method: the same set over and
over, faster each time. It grew out of an app of its own, [Chessbird](https://github.com/michaelzhang4/Chessbird), and takes
its sets and its training programs over.

| Path | What it is |
| --- | --- |
| `puzzles/app/` | The screens and what's behind them. They're shown by the course's half of the page (`coach/app/main.js`), and share its board, analysis and settings |
| `puzzles/build/` | The sets as the app reads them, a JSON file for each, and `index.json`, the list of them. All made by the tools |
| `puzzles/tools/` | What makes them (Node 22, nothing to install) |
| `puzzles/test/` | Tests |

`index.json` is made from the set files and nothing else: to leave a set out, delete its file, then run
`node puzzles/tools/index.js` and `npm run stamp`. For each set it has what's at the top of its file, and `count`, `rating`
(the lowest, the middle one and the highest), `themes` (`[["fork", 120], ...]`, the most frequent first) and `ids`: the
puzzles in it, written small (`packIds` in `puzzles/app/pack.js`).

## A set: `puzzles/build/<id>.json`

```jsonc
{
  "v": 1,
  "id": "open-maroczy",             // also the file's name
  "title": "Tactics in the Maroczy Bind",
  "blurb": "One sentence: what's in it.",
  "group": "openings",              // see below
  "kind": "tactics",                // tactics: one move is right, every other is wrong
                                    // moves: a question from a lesson; sound moves that aren't the point do no harm
                                    // drill: a line of an opening from the first move
  "order": 3,                       // its place in its group
  "side": "b",                      // the side you play; "" when it varies
  "chapter": "maroczy",             // the chapter of the course it goes with ("" for none)
  "source": { "name": "Lichess puzzle database", "url": "https://database.lichess.org/#puzzles", "licence": "CC0" },
  "puzzles": [ /* in the order they're listed: easy ones first */ ]
}
```

The groups, in this order: `openings` (the player's own openings), `attack` (the attacking openings of the study in `research/ev`,
as White and as Black), `lessons` (positions from the course), `woodpecker` (the Woodpecker Method), `drills` (repertoire lines),
`games` (from the player's own games). Sets the player makes in the app are in the group `yours`; they're kept in the browser, in
the same form.

## A puzzle

```jsonc
{
  "id": "lichess_EEAVF",            // never changes: what the player did is kept under it. The same puzzle has the same id in every set
                                    // (letters, digits and - _ . : , not "_" at either end)
  "fen": "r4r2/1b2ppkp/6p1/...",    // where it starts
  "moves": "f1e1 d5g2",             // UCI: the moves of both sides in turn
  "setup": 1,                       // how many of them are played for you first (left out: 0). After those it's your move, and yours
                                    // is the side to move then
  "ask": 1,                         // how many moves you have to find. What's left of `moves` is shown afterwards. Left out: all of yours
  "also": ["d5h5"],                 // other first moves that are as good. They solve it too
  "fine": ["a7a6"],                 // sound first moves that aren't the point: no harm done, look again
  "rating": 1500,                   // Lichess puzzle rating
  "miss": 0.42,                     // the share of players rated 1800 who'd go wrong here (Maia), where it's known
  "themes": ["fork", "short"],      // Lichess's names for them
  "from": "Lichess puzzle EEAVF",   // where it comes from, in words
  "url": "https://lichess.org/training/EEAVF",
  "lesson": { "id": "maroczy-04-a-price-worth-paying", "key": "maroczy-04-...:1a2b3c", "part": "ask" },
                                    // the course's question it was made from (its key as readLesson in coach/app/course.js gives it).
                                    // part: ask | practice (its question itself: the words come from the lesson, so they aren't repeated
                                    // here) | slip (a mistake out of one of the question's lines has just been played: punish it)
  "prompt": "...", "why": "...",    // words of its own: what's asked, and what's said when it's over. At a lesson's question they take the
                                    // place of the lesson's, where those only make sense inside the lesson
  "reasons": { "a7a6": "..." }      // what's said about a first move that isn't it, in the place of the lesson's words about it ("" for
                                    // none of them), while you're still looking: it never names a right move
}
```

Only `id`, `fen` and `moves` are always there. Whatever isn't known is left out, so the app copes with any of the rest missing.

## Judging a move

1. **Right**: the next move of `moves`; any move that gives checkmate; at your first move, one of `also` (that solves it at once).
2. **Fine**: at your first move, one of `fine`; in a drill, at any move, what another line of the same set plays in that
   position. It goes back and you look again. It isn't counted.
3. **Wrong**: anything else. It goes back and you can try again, but the puzzle counts as missed.

A puzzle is solved when `ask` of your moves have been found, or it's mate. It counts as *right first time* without a wrong
move, without a hint or the solution, and without having looked at the analysis before.

## Addresses

| Address | Screen |
| --- | --- |
| `#/puzzles` | The sets, what to go on with, and mixed practice |
| `#/puzzles/set/<id>` | A set |
| `#/puzzles/solve` | The puzzles being solved now |
| `#/puzzles/program` | The Woodpecker Method: today's part, or starting one |
| `#/puzzles/stats` | How it's going |
| `#/puzzles/add` | Sets of your own |
