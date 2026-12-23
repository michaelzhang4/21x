# Maia Offline

**▶ Live: [michaelzhang4.github.io/21x](https://michaelzhang4.github.io/21x/)**

Play chess against human-like bots rated **1000 to 2500**, on your phone or computer, with no
internet. The bots are [Maia-3](https://www.maiachess.com/) (the largest version, 79M), a neural
network trained on millions of Lichess games to play the moves real people of a given rating
play, mistakes included. It runs entirely in your browser: no server, no account, nothing you
play leaves the device.

It also has an **opening trainer** (a library of full games to memorise in the Hyperaccelerated
Dragon, with Stockfish's best move for you at every turn against Maia 2500's most likely choices),
a **course** on what to do after the opening (lessons on positions you really get, and guides to
look the plans up in), **Stockfish analysis** of any game you finish, with your own ideas tried out
as sidelines, and a **sandbox** to explore openings in and turn into new studies.

The tabs are **Play**, **Openings** (the trainer) and **Learn** (the course).

## Playing

- Pick an opponent from the list, **Maia 1000, 1100, … 2500** (sixteen bots, 100 points apart),
  and your colour (White, Black or random). Your record against the chosen bot shows beside it.
- Move by tapping a piece and then a square, or by dragging. Legal moves are shown as dots.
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

The **Openings** tab is the opening trainer's library: full games to learn by heart, from the
first move to checkmate, in the Hyperaccelerated Dragon (1.e4 c5 2.Nf3 g6, and ...c5, ...g6,
...Bg7 against White's other first moves).

- **The games.** White is Maia 2500. At each of White's first five moves the library follows
  Maia's three most likely moves, leaving out any it plays less than 1% of the time (at a
  recapture the other two are usually blunders no 2500 player makes), so every common set-up is
  there: 169 games. After that White plays its single most likely move. Your moves (Black) are
  always Stockfish 19's best, except that you start with ...c5, ...g6 and ...Bg7 whenever
  Stockfish rates the next of them within 0.3 pawns of its own choice. Against 1.d4 and 1.b4 it's Stockfish's moves from the start. Games are
  numbered from the most likely (#1 is the main line).
- **Learn** (*Learn game #n*, or **Train** on any game): the app plays White's moves; a green
  arrow shows yours. Any other move is refused, with the right one named.
- **Test** (from memory): no arrows. White keeps to the game as long as you do. If you leave the
  line, you're told the game's move and can take yours back; or play on, and Maia carries on
  from there at the rating you choose (default 2500). You pass by playing the whole game without
  leaving it.
- **Reviews.** A game is *learned* once you pass a test. It comes back for review after 1, 3, 7,
  14, 30, 60 and 120 days as you keep passing; a slip brings it back the next day. **Review**
  on the trainer screen tests the most overdue game. Learning three or four new games a day gets
  through the library in six to eight weeks.
- **Browse** the library by White's choices (with how often Maia 2500 plays each) down to the
  games; tap a game to read it through, then train or test it.
- **You play** Black (the library's side) or White (then you learn Maia's moves and the app plays
  Stockfish's). Progress is kept for each side.
- **Change a game.** A game's page has **Edit**: an analysis board with the game's moves (the
  green arrow is the game's next move). Play a different move anywhere and the game changes from
  there: the moves after it go, and the other side answers with Maia 2500's most likely move, as
  in the library. On your move Stockfish suggests one (the blue arrow; **Best** plays it: this is
  the small Stockfish in the browser, to depth 16, so a little weaker than the full Stockfish the
  library was made with, but still far stronger than any human); on the
  other side's move Maia's three most likely moves are shown, and any of them, or any move at all,
  can be played instead. **Finish** plays on to the end (Stockfish for you, Maia for the other
  side), **Cut** removes the moves after the position on the board. **Save** makes it *your
  version* of that game, in its place in the list (**Restore the original** on its page goes
  back), or **Save as new** keeps both. Saving changed moves starts that game's progress again.
- **Your own studies.** Make them in the [sandbox](#sandbox), or save a sideline from
  [analysis](#analysis). They're trained, tested and reviewed like the library's games, and come
  first in *Learn next*.
- **Names and search.** **Rename** any game on its page. The search box finds games by name, by
  number (`#12`), or by moves, whole or begun (`Maroczy`, `Nc6`, `3.c3`, `2...g6`, `nf`); every word
  has to match. **Mine** lists your games, your versions and the ones you've named; **Learned**,
  **Due** and **New** go by your progress.
- **Back up.** Your games, changes, names and progress live in this browser only (on an iPhone the
  home-screen app has its own storage, apart from Safari's). **Back up my games and progress**
  saves them as a file; **Restore a backup** merges one in, which is also how to move them to
  another device.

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
board; the sandbox keeps its moves until you change them.

## On your phone, offline

Open the live link once with internet, preferably on Wi-Fi: the app, the course (3 MB) and the
80 MB Maia network are saved on the device ("✓ Ready, works offline" at the bottom of the home screen). An
interrupted download carries on where it stopped. Then add it to your home screen: **Share →
Add to Home Screen** (iOS) or **⋮ → Install app** (Android). It opens full screen and works with
no signal. (On iPhone, home-screen apps keep their own storage, so open it once from the home
screen while online too.)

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
win/draw/loss record, your opening-trainer games, changes, names and progress, and your answers and
progress in the course in the browser's local storage, Stockfish's analysis in IndexedDB, and the
app files, the course and the model in its cache storage.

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
| `js/library.js` | The opening library: reading it, your games and changes, browsing, search, review schedule |
| `js/analysis.js` | Stockfish in a worker, move verdicts, the store of analysed positions |
| `coach/app/` | The Learn tab: its screens, boards, review schedule, search and styles |
| `coach/build/` | Its lessons as the app reads them, a JSON file for each chapter (made by `coach/ask build`) |
| `coach/knowledge/` | Its guides, as text with boards in it ([coach/GUIDES.md](coach/GUIDES.md)), and the list of them |
| `coach/lessons/`, `coach/research/`, `coach/tools/` | The lessons as they're written, the notes behind them, and the tools that check and build them ([coach/TOOLS.md](coach/TOOLS.md)) |
| `library/hyperdragon.json` | The opening library: 169 games as a tree of moves (made by `tools/build-library.js`) |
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
npm test             # rules, the Maia engine, threads, offline setup, opening library, analysis, course (about 75 s)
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
- **Offline**: every file the page loads is cached by `sw.js`, `sw.js`'s versions are current,
  and `js/config.js` matches the model files. `sw.js` itself is run with stand-ins for the
  browser's caches and the network: installing, updating single lessons, and no signal.
- **Opening library**: browsing, numbering, your games and changes, search and the review
  schedule on a small made-up library;
  and the real one move by move: every move legal, every game ending as recorded, one reply for
  Black everywhere, the ...c5 / ...g6 / ...Bg7 set-up where it should be.
- **Analysis**: scores and the ?! / ? / ?? thresholds, and the shipped Stockfish itself (run by
  Node) finding a mate in one, and taking turns between the app and the course.
- **Course** (`coach/app/test/`): reading lessons and guides whatever is missing or odd in them,
  judging answers, the review schedule, saved progress and the search; every move on every board of
  the guides is legal, and every link in them leads somewhere.

After changing any app file, a lesson or a guide, run `npm run stamp` (the tests remind you). It
checks the guides and updates the versions in `sw.js`; browsers then fetch what's new: the app's
files together, a lesson chapter or a guide on its own.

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
- **Pieces**: Colin M.L. Burnett ("Cburnett"),
  [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces), used under
  the BSD license.

This project is not affiliated with or endorsed by the CSSLab, the Maia project, Stockfish or
Lichess.
