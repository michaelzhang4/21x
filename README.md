# Maia Offline

**▶ Live: [michaelzhang4.github.io/21x](https://michaelzhang4.github.io/21x/)**

Play chess against human-like bots rated **1000 to 2000**, on your phone or computer, with no
internet. The bots are [Maia-3](https://www.maiachess.com/), a neural network trained on millions
of Lichess games to play the moves real people of a given rating play, mistakes included. It
runs entirely in your browser: no server, no account, nothing you play leaves the device.

## Playing

- Pick an opponent: **Maia 1000, 1100, … 2000** (eleven bots, 100 points apart), and your colour
  (White, Black or random). Under each bot you'll see your record against it.
- Move by tapping a piece and then a square, or by dragging. Legal moves are shown as dots.
- **Take back** undoes your last move (and Maia's reply). **◀ ▶** (or the arrow keys) step
  through the game; tap any move in the list to see that position. **Flip** turns the board.
- Games end by checkmate, stalemate, resignation, insufficient material, threefold repetition or
  the fifty-move rule (the last two automatically, as on Lichess). **Copy PGN** puts the game on
  your clipboard, for analysis anywhere.
- A game in progress is saved, so you can close the app and carry on later.

**Settings** has how Maia picks its moves:

- **Like a human** (default): Maia predicts how likely players of its rating are to play each
  move, and plays one with exactly those odds. This is what makes it play *like* a 1200 or a 1700,
  including their typical mistakes, and gives a different game each time.
- **Its top choice**: always the single most likely move. Steadier, and stronger than the
  rating suggests, because it never picks the occasional bad move a real player would.

Ratings are Lichess ratings (Lichess's average is around 1500; its ratings run higher than FIDE's
or chess.com's at the low end).

## On your phone, offline

Open the live link once with internet. The app and the 10 MB Maia network are saved on the
device ("✓ Ready, works offline" at the bottom of the home screen). Then add it to your home
screen: **Share → Add to Home Screen** (iOS) or **⋮ → Install app** (Android). It opens full
screen and works with no signal.

## How the bot works

Maia-3 is a transformer that treats the 64 squares as tokens (CSSLab, University of Toronto;
*Chessformer*, ICLR 2026). For each move it gets the current position, the seven positions
before it and both players' ratings; here both are set to the bot's level. It returns a
probability for every legal move, and a predicted result. There is no search, so its strength
comes entirely from imitating people at that rating.

This app uses **Maia3-5M**, the smallest Maia-3: 5 million parameters, 10.4 MB as float16. In the
paper it matches the human's actual move 55.4% of the time (the 79M version: 57.1%; Maia-2:
52.0%). Here it runs as plain JavaScript in a Web Worker
([`js/maia3.js`](js/maia3.js)): about 0.2 s per move on a desktop PC, so a phone should take
well under a second.

## Privacy

Nothing is sent anywhere. The page stores your settings, the game in progress and your
win/draw/loss record in the browser's local storage, and the app files and the model in its
cache storage.

## Repository layout

| Path | What it is |
| --- | --- |
| `index.html`, `app.css`, `pieces.css` | The page, its styles, and the chess pieces as data URIs |
| `js/app.js` | Screens, game flow, settings, saving |
| `js/board.js` | The board: drawing, tapping and dragging, promotion picker |
| `js/rules.js` | Chess rules: legal moves, SAN, FEN, how games end, PGN |
| `js/maia3.js` | Maia-3 in plain JavaScript: loads the weights, predicts moves |
| `js/engine-worker.js` | Web Worker that downloads/caches the model and answers "your move" |
| `js/config.js` | Model file, its version and size; the bot ratings |
| `model/maia3-5m.bin` | Maia3-5M weights (AGPL-3.0, see [model/README.md](model/README.md)) |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Offline support and home-screen install |
| `test/` | Tests (Node), with reference data in `test/vectors/` |
| `tools/` | Model converter, reference implementation, test-data and asset generators |

## Development

No build step: the files are served as they are. To run it locally (any static server will
do; service workers need `localhost` or https):

```bash
npm run serve        # python -m http.server 8000, then open http://localhost:8000
```

Tests need [Node.js](https://nodejs.org/) 20+ and nothing else:

```bash
npm test             # rules, the Maia engine, and the offline setup (about 30 s)
```

- **Rules**: perft node counts on the six standard test positions (to depth 4 or 5, up to
  4.9 million positions each), and every move of 49 random games against
  [python-chess](https://python-chess.readthedocs.io/): legal-move counts, SAN, FEN, and the
  ending (checkmate, stalemate, insufficient material, threefold, fifty moves).
- **Maia**: the JavaScript engine against a PyTorch reference implementation run in float64 on
  the same weights, on positions from held-out Lichess games (October 2025, after Maia-3's
  training data) and crafted ones (promotions, en passant, castling, check, for both colours).
  Move logits agree to within 1e-4 (in practice ~2e-6) and the top move always matches.
- **Offline**: every file the page loads is cached by `sw.js`, `sw.js`'s version is current,
  and `js/config.js` matches the model file.

After changing any app file, run `npm run stamp` to update the version in `sw.js` (the tests
remind you); browsers then pick up the new files.

How well the shipped engine predicts real moves, on any Lichess PGN
(e.g. from [database.lichess.org](https://database.lichess.org/)):

```bash
node tools/eval-accuracy.js games.pgn 60
```

On the first 28 rated blitz and rapid games of Lichess's October 2025 file (1,793 moves, after
Maia-3's training data), the app's engine predicts the move actually played 56.3% of the time.

### Regenerating the model and test data

The Python tools need `pip install -r tools/requirements.txt`:

```bash
# Maia3-5M from https://huggingface.co/UofTCSSLab/Maia3-5M (maia3-5m.pt) -> model/maia3-5m.bin
python tools/convert_maia3.py maia3-5m.pt model/maia3-5m.bin
# then update MODEL_VERSION and MODEL_BYTES in js/config.js (the tests tell you the values)
python tools/make_test_vectors.py model/maia3-5m.bin games.pgn test/vectors/maia3-5m.json
python tools/make_rules_vectors.py test/vectors/rules.json
```

`tools/maia3_reference.py` is the PyTorch reference the vectors come from. With the original
float32 weights, on 21,633 positions from 300 held-out games (October 2025, ratings 900–2200),
it matches 56.0% of the moves played (the paper reports 55.4%). The same check shows the history
input matters: with each past position seen from its own side to move, as Maia-3's own engine
feeds it, 56.0%; with every past position seen from the current player's side, 55.8%; with no
history, 53.6%.

The pieces (`tools/make_pieces.py`) and icons (`tools/make-icons.js`, which uses Edge or
Chrome through `playwright-core`) can be redrawn too; see the top of each file.

## Publishing

GitHub Pages serves the repository root of `main`: **Settings → Pages → Deploy from a branch →
`main` / `(root)`**. Pushing updates the site within a minute or two; installed apps get the
new version the next time they're opened online.

## History

This repository used to hold *Train of Thought*, a mental maths trainer that grew out of a
trainer for the card game *21X*. That app is in the git history up to commit `65bc340`.

## Credits and licenses

- **App code**: [MIT](LICENSE).
- **Maia-3** model and architecture: CSSLab, University of Toronto
  ([github.com/CSSLab/maia3](https://github.com/CSSLab/maia3)). The weights in `model/` are
  **AGPL-3.0**, see [model/README.md](model/README.md). Because the app ships them, the app as
  a whole is distributed under the AGPL's terms: its complete source is this repository.
- **Pieces**: Colin M.L. Burnett ("Cburnett"),
  [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces), used under
  the BSD license.

This project is not affiliated with or endorsed by the CSSLab, the Maia project or Lichess.
