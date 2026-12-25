# Maia Offline

**▶ Live: [michaelzhang4.github.io/21x](https://michaelzhang4.github.io/21x/)**

Play chess against human-like bots rated **1000 to 2500**, on your phone or computer, with no
internet. The bots are [Maia-3](https://www.maiachess.com/) (the largest version, 79M), a neural
network trained on millions of Lichess games to play the moves real people of a given rating
play, mistakes included. It runs entirely in your browser: no server, no account, nothing you
play leaves the device.

It also has an **opening trainer** (a library of full games to memorise in the Hyperaccelerated
Dragon, with Stockfish's best move for you at every turn against Maia 2500's most likely choices,
and lines of attacking openings for White and for Black, picked by what they bring against stronger
players), a **course** on what to do after the opening (lessons on positions you really get, and guides to
look the plans up in), **puzzles** from your openings, the lessons and your own games, **Stockfish
analysis** of any game you finish, with your own ideas tried out as sidelines, and a **sandbox** to
explore openings in and turn into new studies.

The tabs are **Play**, **Openings** (the trainer), **Learn** (the course) and **Puzzles**.

## Playing

- Pick an opponent from the list, **Maia 1000, 1100, … 2500** (sixteen bots, 100 points apart),
  and your colour (White, Black or random). Your record against the chosen bot shows beside it.
- Move by tapping a piece and then a square, or by dragging. Legal moves are shown as dots. To
  castle, move the king two squares or put it on its rook, on every board of the app.
- **Take back** undoes your last move (and Maia's reply). **◀ ▶** (or the arrow keys) step
  through the game; tap any move in the list to see that position. **Flip** turns the board.
- Games end by checkmate, stalemate, resignation, insufficient material, threefold repetition or
  the fifty-move rule (the last two automatically, as on Lichess). **Copy PGN** puts the game on
  your clipboard, for analysis anywhere.
- A game in progress is saved, so you can close the app and carry on later.
- After a game, **Analyse** runs Stockfish over it (see [Analysis](#analysis)).

How Maia picks its moves is the switch at the bottom of the home screen (and in **Settings**):

- **Like a human** (default): Maia predicts how likely players of its rating are to play each
  move, and plays one with exactly those odds. This is what makes it play *like* a 1200 or a 1700,
  including their typical mistakes, and gives a different game each time.
- **Top move**: always the single most likely move. Steadier, and stronger than the
  rating suggests, because it never picks the occasional bad move a real player would.

Ratings are Lichess ratings (Lichess's average is around 1500; its ratings run higher than FIDE's
or chess.com's at the low end).

## Opening trainer

The **Openings** tab teaches openings by heart. It has two parts, with a switch between them at the
top, and each keeps lines, studies and progress of its own:

- **Dragon**: full games, from the first move to checkmate, in the Hyperaccelerated Dragon (1.e4 c5
  2.Nf3 g6, and ...c5, ...g6, ...Bg7 against White's other first moves).
- **Attack**: gambits and early sacrifices, for White and for Black. The lines stop where the book
  does, and the words with them say what each move is for.

Both work in the same way:

- **The Dragon's games.** White is Maia 2500. At each of White's first five moves the library follows
  Maia's three most likely moves, leaving out any it plays less than 1% of the time (at a
  recapture the other two are usually blunders no 2500 player makes), so every common set-up is
  there: 169 games. After that White plays its single most likely move. Your moves (Black) are
  always Stockfish 19's best, except that you start with ...c5, ...g6 and ...Bg7 whenever
  Stockfish rates the next of them within 0.3 pawns of its own choice. Against 1.d4 and 1.b4 it's Stockfish's moves from the start. Games are
  numbered from the most likely (#1 is the main line).
- **The attacking lines** come from a study of which openings score best for a 1900 against players
  of 2200 to 2500: Maia's forecast, checked against real games. The hundred or so positions of each
  colour that bring most are here, and the lines through them. #1 is the line that brings most (how
  often it comes up, times how much better you score with it), and each one after that adds most to
  those before it. Every opening says how often it comes up, what it brings, with its margin of
  error, and what real games show. The other side's moves have the odds that a player of that
  strength plays them. Moves with next to no real games, where Maia's word is all there is, are
  marked *forecast only*. Tricks that only work on somebody who moves in advance are left to the
  [puzzles](#puzzles).
- **Learn** (*Learn game #n*, or **Train** on any game): the app plays the other side's moves; a
  green arrow shows yours. Any other move is refused, with the right one named. In the attacking
  lines, what your move is for stands under the board.
- **Test** (from memory): no arrows. The other side keeps to the game as long as you do. If you
  leave the line, you're told the game's move and can take yours back; or play on, and Maia carries
  on from there at the rating you choose (default 2500). You pass by playing the whole game without
  leaving it.
- **Play on.** A line that stops before the game is over can be played on from there against Maia, at
  the same rating. It doesn't count in your record.
- **Reviews.** A game is *learned* once you pass a test. It comes back for review after 1, 3, 7,
  14, 30, 60 and 120 days as you keep passing; a slip brings it back the next day. **Review**
  on the trainer screen tests the most overdue game. Learning three or four new games a day gets
  through the library in six to eight weeks.
- **Browse** the library by White's choices (with how often Maia 2500 plays each) down to the
  games, or the attacking openings one by one and then by the other side's choices; tap a game to
  read it through, then train or test it.
- **You play** Black (the Dragon's side) or White (then you learn Maia's moves and the app plays
  Stockfish's). The attacking openings have other lines for each colour. Progress is kept for each side.
- **Change a game.** A game's page has **Edit**: an analysis board with the game's moves (the green
  arrow is the game's next move). Play a different move anywhere and the game changes from there:
  the moves after it go, and the other side answers with Maia 2500's most likely move, as in the
  library (Maia 2400's in the attacking openings). On your move Stockfish suggests one (the blue
  arrow; **Best** plays it: this is the small Stockfish in the browser, to depth 16, so a little
  weaker than the full Stockfish the library was made with, but still far stronger than any human);
  on the other side's move Maia's three most likely moves are shown, and any of them, or any move at
  all, can be played instead. **Finish** plays on to the end (Stockfish for you, Maia for the other
  side), **Cut** removes the moves after the position on the board. **Save** makes it *your version*
  of that game, in its place in the list (**Restore the original** on its page goes back), or **Save
  as new** keeps both. Saving changed moves starts that game's progress again.
- **Your own studies.** Make them in the [sandbox](#sandbox), or save a sideline from
  [analysis](#analysis). They're trained, tested and reviewed like the library's games, and come
  first in *Learn next*, in the part of the trainer you made them in.
- **Names and search.** **Rename** any game on its page. The search box finds games by name, by
  number (`#12`), or by moves, whole or begun (`Maroczy`, `Nc6`, `3.c3`, `2...g6`, `nf`); every word
  has to match. **Mine** lists your games, your versions and the ones you've named; **Learned**,
  **Due** and **New** go by your progress.
- **Back up.** Your games, changes, names and progress, in both parts, live in this browser only (on
  an iPhone the home-screen app has its own storage, apart from Safari's). **Back up my games and
  progress** saves them as a file; **Restore a backup** merges one in, which is also how to move
  them to another device.

## Learn

The trainer teaches the moves; the **Learn** tab teaches what to do when they run out. It's written
for this repertoire (the Dragon as Black, and the Queen's Gambit Declined set-ups against 1.d4),
and has two parts.

- **Lessons**: 124 short ones in 15 chapters, on the positions these openings lead to, on pawn
  structures and breaks, on finding a plan, and on tactics. You get a position, play your move on
  the board and say the idea in a few words. Then you see the plans a strong player would weigh up,
  with their lines to step through, what the opponent wants, what goes wrong, and what players
  rated 1800 to 2500 do there. If your move was a bad one, it says why: how it's answered, what
  that costs and what was better. Each lesson ends with new positions to try the idea on.
- **Reviews**: you rate your answers, and the questions come back by the trainer's schedule, those
  you missed first. **Mixed positions** takes them from every chapter, so that recognising the
  idea is part of the task.
- **Knowledge**, to look things up: a **guide** for each opening and each idea, with boards to step
  through, the common mix-ups, where teachers disagree and games to play through; every
  **pattern** of the course, with what gives it away and when it's wrong; and a **search** over
  guides, patterns and lessons (`isolated pawn`, `...d5`, `exchange sacrifice`).
- **Analyse**: every position in the lessons, the reviews, the guides and your games opens in the
  analysis (the button by the board, or `E`), and **Back** returns to exactly where you were. Move
  either side's pieces: each move is judged and explained, with a line to play through and the
  better move beside it. It also shows Stockfish's best moves, what the other side threatens, and
  what players of a rating would do. While a question isn't answered yet, what Stockfish says
  stays covered until you ask for it.
- **Play it out** takes a position from a question, a plan or a guide into a game against Maia
  (1800 to 2500), and **Check my moves** has Stockfish go over it.

Progress is kept in this browser. **Settings** there saves it to a file, or adds one from another
device.

## Puzzles

Positions to solve, on the same board as the lessons: a few now and then, or one set over and over
until you just see the moves. It grew out of an app of its own,
[Chessbird](https://github.com/michaelzhang4/Chessbird), and takes over its sets and its training.

- **The sets.** *Your openings*: tactics from Lichess's puzzle database, picked by where the pawns
  and pieces stand in the positions these openings lead to; a set for each opening chapter of the
  course, and one with White's tricks against them. And White's slips in the trainer's games, for
  you to punish. *Attacking openings*: a set for each opening that the study in `research/ev` picked,
  with its own moves and the answers to the usual mistakes, those worth most first; and *Blitz
  tricks*. *From the lessons*: the course's questions by themselves, and the lessons' natural
  mistakes seen from the other side. *The Woodpecker Method*: positions from the two books of that
  name, combinations in the first and quieter moves in the second. *Opening lines*: lines to know by
  heart, from the first move. *Your own games*: chances you had in them.
- **Solving.** The other side's last move slides in, and you play the best answer, and the moves
  after it. A wrong move goes back, and if it loses something you're told what. A sound one that
  isn't the point goes back too, but costs nothing. There are hints, and the solution. Then you can
  step through the line; a lesson's position also says why it works, and leads into its lesson.
- **Analyse** (the button by the board, or `E`) opens any puzzle in the analysis, and **Back** returns
  to it as it was. Until you've solved it, what Stockfish says stays covered until you ask for it.
  **Play on** takes the position into a game against Maia.
- **Mixed practice**: ten puzzles, or up to fifty, from the sets and at the level you choose. Those
  you miss are asked again at the end, and stay on a list until you get them right first time on
  another day. If you start something else before you're through, you're asked first.
- **The Woodpecker Method**: the same puzzles in four rounds of 7, 4, 2 and 1 days, faster each
  time, with a share for every day and a day off between the rounds. What you don't get to is spread
  over the days that are left. When that's too much for a day, or the time is over, you can give
  yourself more days, and it says how often you did. A program can have a name of its own, be set
  aside and taken up again. A set's page has a check whether it's the right level for it.
- **Progress**: what you did each day, how fast and how often right first time from round to round,
  the themes and sets you miss most, and the puzzles that stay stubborn.
- **Sets of your own**: paste positions with their moves, or open a file (one from Lichess's puzzle
  database works as it is). What can't be read is listed, with the reason. They can be renamed,
  saved to a file and deleted.
- **From Chessbird**: if you've used it in this browser, the Puzzles tab offers to bring over what
  you did there. **Settings** loads a backup file of it.

This is kept in the browser too. **Settings** saves it to a file, and loads one: added to what's
there, or in its place.

## Analysis

**Analyse**, on the card at the end of a game, opens it on the analysis board. Stockfish 19 (the
small WebAssembly build of [stockfish.js](https://github.com/nmrugg/stockfish.js), 1.9 MB, on the
device) goes through every position to depth 14 and marks the moves **?!** (inaccuracy), **?**
(mistake) and **??** (blunder) by how much they dropped the player's winning chances: 10, 20 and 30
percentage points, as Lichess marks them. Step through the game: under the board are the
evaluation (White's view) and what the last move was worth, with the better move if there was
one, then Stockfish's three best moves in the position with their evaluations; the blue arrow is
its best.

**Try your own ideas.** Move a piece in any position and that's a sideline (blue in the move
list), evaluated as you go, so you can see whether the move you had in mind was better. Keep
playing moves for either side, or tap one of Stockfish's. **↩ Game** goes back to the game, where
the moves you've tried in a position show, with their evaluations, to go back into. **Solve**
plays a sideline on to the end (Stockfish for you, Maia 2500 for the other side), and **Save**
keeps the game up to there and then the sideline as a study to learn.

Each position's result is kept on the device, so nothing is analysed twice; for its best move, a
position in the opening library uses the library's own (full Stockfish, much deeper).

## Sandbox

**Sandbox ›** (on the home screen, and on the trainer's screen) is a board where you move both
sides. Whenever the position is in one of your studies, whatever the move order that got there,
a green row says which and what they play next (the green arrow); **Follow** plays the rest of
that study. When it isn't, **Solve from here** plays on to the end (Stockfish for you, Maia 2500's
most likely moves for the other side), and **Save** keeps all the moves as a new study, to train,
test and review like the others. Stockfish's three best moves show in every position, and Maia's
three most likely on the other side's move. **Cut** removes the moves after the position on the
board; the sandbox keeps its moves until you change them. It goes with the part of the trainer that's
on show: those are the studies it knows, and that's where Save puts a new one.

## On your phone, offline

Open the live link once with internet, preferably on Wi-Fi: the app, the course and the puzzles
(3 MB) and the 80 MB Maia network are saved on the device ("✓ Ready, works offline" at the bottom of the home screen). An
interrupted download carries on where it stopped. Then add it to your home screen: **Share →
Add to Home Screen** (iOS) or **⋮ → Install app** (Android). It opens full screen and works with
no signal. (On iPhone, home-screen apps keep their own storage, so open it once from the home
screen while online too.)

What's saved can get lost: a browser that's short of room throws it away, and so can another app at
the same address. The next time you open this one with internet, it fetches what's missing. It leaves
what other apps have saved alone.

## How the bot works

Maia-3 is a transformer that treats the 64 squares as tokens (CSSLab, University of Toronto;
*Chessformer*, ICLR 2026). For each move it gets the current position, the seven positions
before it and both players' ratings; here both are set to the bot's level. It returns a
probability for every legal move, and a predicted result. There is no search, so its strength
comes entirely from imitating people at that rating. Maia-3 was trained with every 100-point
rating band from 600 to 2600 equally represented (everything above 2600 counts as one band),
which is why the bots go up to 2500.

This app uses **Maia3-79M**, the largest published Maia-3: 78 million parameters, stored as 8-bit
integers in 80 MB (the original float32 file is 316 MB). On 10,452 positions from held-out
Lichess games it predicts the move actually played 57.4% of the time, with or without the 8-bit
rounding (Maia3-23M: 56.9%; Maia3-5M: 55.9%; the paper also lists Maia-2 at 52.0%); details in
[model/README.md](model/README.md). An example of the difference: in a position from a real game
where the natural move walks into a discovered attack on the queen, the 79M version
gets less likely to play it as the rating rises (49% at 1500, 15% at 2500), while the 5M version
gets more likely (54% to 82%). At a given rating it still plays like people of that rating,
blunders included.

It runs in Web Workers on WebAssembly SIMD matrix kernels ([`js/kernels.js`](js/kernels.js),
assembled in the browser, no build step), split over up to four threads
([`js/parts.js`](js/parts.js)). On a 2017 desktop (Intel i7-8700, in Edge) a move takes about
0.5 s on one thread and 0.2 s on four. Browsers without WebAssembly SIMD fall back to plain
JavaScript, about ten times slower.

## Privacy

Nothing is sent anywhere. The page stores your settings, the game in progress, your
win/draw/loss record, your opening-trainer games, changes, names and progress, your answers and
progress in the course, and how the puzzles went and your own sets of them in the browser's local
storage, Stockfish's analysis in IndexedDB, and the app files, the course, the puzzles and the model
in its cache storage.

## Repository layout

| Path | What it is |
| --- | --- |
| `index.html`, `app.css`, `pieces.css` | The page, its styles, and the chess pieces as data URIs |
| `js/app.js` | Screens, game flow (play, train, test), the tabs, settings, saving |
| `js/board.js` | The board: drawing, tapping and dragging, promotion picker |
| `js/rules.js` | Chess rules: legal moves, SAN, FEN, how games end, PGN |
| `js/maia3.js` | Maia-3: reads and splits the weights, runs the network, predicts moves |
| `js/kernels.js` | Matrix multiplies: WebAssembly SIMD (assembled at load time) and a JavaScript fallback |
| `js/parts.js`, `js/part-worker.js` | Helper threads that each run a slice of the network |
| `js/engine-worker.js` | Web Worker that downloads/caches the model and answers "your move" |
| `js/kept.js` | Whether the browser still has the model, and having it fetched again if not |
| `js/library.js` | The opening libraries: reading them, your games and changes, browsing, search, review schedule, backups |
| `js/analysis.js` | Stockfish in a worker, move verdicts, the store of analysed positions |
| `coach/app/` | The Learn tab: its screens, boards, review schedule, search and styles |
| `coach/build/` | Its lessons as the app reads them, a JSON file for each chapter (made by `coach/ask build`) |
| `coach/knowledge/` | Its guides, as text with boards in it ([coach/GUIDES.md](coach/GUIDES.md)), and the list of them |
| `coach/lessons/`, `coach/research/`, `coach/tools/` | The lessons as they're written, the notes behind them, and the tools that check and build them ([coach/TOOLS.md](coach/TOOLS.md)) |
| `puzzles/app/` | The Puzzles tab: its screens, the rules of solving, the Woodpecker Method, saved progress |
| `puzzles/build/` | Its sets, a JSON file for each, and the list of them ([puzzles/SCHEMA.md](puzzles/SCHEMA.md) says what's in them) |
| `puzzles/tools/` | What makes the sets, from Lichess's puzzle database, the lessons, the opening library and Chessbird |
| `library/hyperdragon.json` | The Dragon library: 169 games as a tree of moves (made by `tools/build-library.js`) |
| `library/attack.json` | The attacking openings: lines for White and for Black as trees of moves, with odds and words (made by `tools/build-attack.js`) |
| `vendor/stockfish/` | Stockfish 19, lite single-threaded WebAssembly build of stockfish.js (GPL-3.0, `Copying.txt`) |
| `js/config.js` | The model's parts, their sizes and checksums; the bot ratings |
| `model/maia3-79m.*.bin` | Maia3-79M weights in four parts (AGPL-3.0, see [model/README.md](model/README.md)) |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Offline support and home-screen install |
| `test/` | Tests (Node), with reference data in `test/vectors/` |
| `tools/` | Model converter, reference implementation, test-data and asset generators |

## Development

No build step: the files are served as they are. To run it locally (any static server will
do; service workers need `localhost` or https):

```bash
npm run serve        # python -m http.server 8000, then open http://localhost:8000
```

Tests need [Node.js](https://nodejs.org/) 22+ and nothing else:

```bash
npm test             # rules, the Maia engine, threads, offline setup, board, opening library, analysis, course, puzzles (about 75 s)
```

- **Rules**: perft node counts on the six standard test positions (to depth 4 or 5, up to
  4.9 million positions each), and every move of 49 random games against
  [python-chess](https://python-chess.readthedocs.io/): legal-move counts, SAN, FEN, and the
  ending (checkmate, stalemate, insufficient material, threefold, fifty moves).
- **Maia**: the engine against a PyTorch reference implementation run in float64 on the same
  weights, on 51 positions from held-out Lichess games (October 2025, after Maia-3's training
  data) and crafted ones (promotions, en passant, castling, check, for both colours). Move logits
  agree to within 2e-4 (in practice up to 3e-5) and the top move always matches; also with the
  network split into parts, and with the JavaScript kernels.
- **Kernels**: the WebAssembly and JavaScript matrix multiplies against a float64 computation,
  for awkward shapes and layouts.
- **Threads**: a network split over real MessageChannels gives the same answers as one part,
  and a helper that fails or stops answering is noticed.
- **Offline**: every file the page loads is cached by `sw.js`, `sw.js`'s versions and hashes are
  current, and `js/config.js` matches the model files. `sw.js` itself is run with stand-ins for the
  browser's caches and the network: installing, a server that still sends old files, updating single
  lessons, no signal, files that have gone, and other apps at the same address. And when the model is
  fetched again: once if it has gone, and not at every visit if there's no room for it.
- **Board**: castling by putting the king on its rook, by tapping and by dragging, in a lesson's
  question too.
- **Opening library**: browsing, numbering, your games and changes, search and the review
  schedule on a small made-up library;
  and the real one move by move: every move legal, every game ending as recorded, one reply for
  Black everywhere, the ...c5 / ...g6 / ...Bg7 set-up where it should be.
- **Attacking openings**: the tool that makes them, on a small made-up study; that the two parts of the
  trainer never mix their lines, studies or progress; backups, old ones too; and the real file move by
  move: every move legal, one move of yours for every position, every line ending with it.
- **Analysis**: scores and the ?! / ? / ?? thresholds, and the shipped Stockfish itself (run by
  Node) finding a mate in one, and taking turns between the app and the course.
- **Course** (`coach/app/test/`): reading lessons and guides whatever is missing or odd in them,
  judging answers, the review schedule, saved progress and the search; every move on every board of
  the guides is legal, and every link in them leads somewhere.
- **Puzzles** (`puzzles/test/`): every puzzle of every set can be played, and the lessons' questions
  are as the lessons have them now; judging moves, practices, the Woodpecker Method's rounds and
  days, saved progress, reading sets of your own, and what comes over from Chessbird; and the
  screens, on a stand-in for the page: two tabs, a button pressed twice, midnight in the middle of a
  practice, a file in the place of what's there.

After changing any app file, a lesson, a guide or a puzzle set, run `npm run stamp` (the tests remind
you). It checks the guides and writes a hash of every file into `sw.js`; browsers then fetch what's
new: the app's files together, a lesson chapter, a guide or a puzzle set on its own. They keep nothing
that doesn't match its hash. So while a server still sends some of the old files, the old version stays
as it is; and an app file that goes online without its stamp, or the stamp without the file, holds up
the whole update.

How well the shipped engine predicts real moves, on any Lichess PGN
(e.g. from [database.lichess.org](https://database.lichess.org/)):

```bash
node tools/eval-accuracy.js games.pgn 60
```

On the first 28 rated blitz and rapid games of Lichess's October 2025 file (1,793 moves, after
Maia-3's training data), the app's engine predicts the move actually played 57.8% of the time
(the earlier Maia3-5M version: 56.3%).

### Building the opening library

`tools/build-library.js` makes `library/hyperdragon.json`. It needs a native Stockfish (from
[stockfishchess.org](https://stockfishchess.org/download/); the library was made with Stockfish 19)
and runs Maia in Node:

```bash
node tools/build-library.js --stockfish path/to/stockfish.exe            # 169 games, a few hours
node tools/build-library.js --stockfish path/to/stockfish.exe --branch 6 # branch at move 6 too: reuses the above
node tools/build-library.js --from-cache                                 # write out what's finished so far
```

Black's moves get 1M nodes of search each (4M for the first eight, which many games share).
`--tolerance 50` would keep the set-up moves within half a pawn instead of 0.3, and `--min-p 0`
would keep all of Maia's top three moves (241 games). Every result goes into
`tools/library-cache.json` (not in git) as it arrives, so a build can be stopped and resumed, and
a bigger `--branch` or another `--tolerance` or `--min-p` only works out what's new. It runs at
below-normal priority. See the top of the file for the options. After a new library, run
`npm run stamp`.

### Building the attacking openings

`tools/build-attack.js` makes `library/attack.json` out of what the study in `research/ev` found
(`research/ev/results/lines.json`), in a second or two. The study isn't in this repository, only what
came out of it: this file, and the `attack-` sets of the puzzles.

```bash
node tools/build-attack.js                  # the hundred positions of each colour that bring most
node tools/build-attack.js --positions 200  # more of them, so more lines and longer ones
npm run stamp
```

It keeps those positions, the ones on the way to them, and the ones nearly everybody's answer leads to,
and makes a line for each way the other side can go. The words are those of the puzzles
(`puzzles/tools/attack-words.js`), with a few more in `tools/attack-words.js`; a move that has none says
what can be counted on the board. A line whose moves are still the same after a new build keeps the
progress you've made on it; one whose moves have changed starts afresh.

### Building the puzzle sets

The sets in `puzzles/build/` come from the tools in `puzzles/tools/`, which use the app's own
Stockfish and Maia in Node. What they find is kept in `puzzles/tools/cache/` (not in git), so a run
can be stopped and goes on where it was:

```bash
node puzzles/tools/lessons.js                             # from the lessons (half an hour the first time)
node puzzles/tools/lines.js                               # from the games of the opening trainer
node puzzles/tools/games.js                               # from your own games (picked by hand, in games.js itself)
node puzzles/tools/chessbird.js path/to/Chessbird         # Chessbird's sets (an hour the first time)
node puzzles/tools/openings.js lichess_db_puzzle.csv.zst  # from Lichess's puzzle database (after chessbird.js)
node puzzles/tools/attack.js research/ev/results/lines.json   # the attacking openings (from the study)
node puzzles/tools/index.js                               # the list of the sets: after any of these
npm run stamp
```

To leave a set out, delete its file and run the last two.

### Regenerating the model and test data

The Python tools need `pip install -r tools/requirements.txt`:

```bash
# Maia3-79M from https://huggingface.co/UofTCSSLab/Maia3-79M (maia3-79m.pt) -> model/maia3-79m.*.bin
python tools/convert_maia3.py maia3-79m.pt model/maia3-79m --parts 4
# then paste the MODEL_VERSION and MODEL_PARTS lines it prints into js/config.js
python tools/make_test_vectors.py model/maia3-79m games.pgn test/vectors/maia3-79m.json
python tools/make_rules_vectors.py test/vectors/rules.json
```

`tools/maia3_reference.py` is the PyTorch reference the vectors come from. With Maia3-5M's
original float32 weights, on 21,633 positions from 300 held-out games (October 2025, ratings
900–2200), it matches 56.0% of the moves played (the paper reports 55.4%). The same check shows
the history input matters: with each past position seen from its own side to move, as Maia-3's
own engine feeds it, 56.0%; with every past position seen from the current player's side,
55.8%; with no history, 53.6%. The converter works for the 5M and 23M models too.

The pieces (`tools/make_pieces.py`) and icons (`tools/make-icons.js`, which uses Edge or
Chrome through `playwright-core`) can be redrawn too; see the top of each file.

## Publishing

GitHub Pages serves the repository root of `main`: **Settings → Pages → Deploy from a branch →
`main` / `(root)`**. Pushing updates the site within a minute or two; installed apps get the
new version the next time they're opened online.

## History

This repository used to hold *Train of Thought*, a mental maths trainer that grew out of a
trainer for the card game *21X*. That app is in the git history up to commit `65bc340`. The
first version of Maia Offline (commit `66def0d`) used Maia3-5M (10 MB) in plain JavaScript.

## Credits and licenses

- **App code**: [MIT](LICENSE).
- **Maia-3** model and architecture: CSSLab, University of Toronto
  ([github.com/CSSLab/maia3](https://github.com/CSSLab/maia3)). The weights in `model/` are
  **AGPL-3.0**, see [model/README.md](model/README.md). Because the app ships them, the app as
  a whole is distributed under the AGPL's terms: its complete source is this repository.
- **Stockfish** 19: the Stockfish developers
  ([github.com/official-stockfish/Stockfish](https://github.com/official-stockfish/Stockfish)),
  GPL-3.0. The app ships the lite single-threaded WebAssembly build of stockfish.js by Nathan Rugg
  and Chess.com ([github.com/nmrugg/stockfish.js](https://github.com/nmrugg/stockfish.js), v19.0.2),
  GPL-3.0, in `vendor/stockfish/` with the license text; its source is at those links. The
  opening library's moves for Black were worked out with the native Stockfish 19.
- **Puzzles**: the [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0), and the
  Lichess studies that each set's page links to. *The Woodpecker Method* and its second volume are
  books by Axel Smith and Hans Tikkanen.
- **Pieces**: Colin M.L. Burnett ("Cburnett"),
  [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces), used under
  the BSD license.

This project is not affiliated with or endorsed by the CSSLab, the Maia project, Stockfish or
Lichess.
