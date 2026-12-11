# Maia-3 weights

`maia3-5m.bin` is **Maia3-5M**, the smallest Maia-3 model, by the
[CSSLab at the University of Toronto](https://csslab.cs.toronto.edu/): Daniel Monroe, George
Eilender, Philip Chalmers, Zhenwei Tang and Ashton Anderson.

- Paper: *Chessformer: A Unified Architecture for Chess Modeling*, ICLR 2026
  ([arXiv:2605.19091](https://arxiv.org/abs/2605.19091))
- Code: <https://github.com/CSSLab/maia3>
- Weights: <https://huggingface.co/UofTCSSLab/Maia3-5M>, file `maia3-5m.pt`
  (revision `b6559de2398d7140b985f28fd2c19fb5e47ddabe`,
  SHA-256 `ba14208b2992d85502f5fb501934abf6aaaeb355e9f3fdf90e326911f562524f`)
- Website: <https://www.maiachess.com/>

## License

The Maia-3 code and weights are published under the **GNU Affero General Public License v3.0**
(see [LICENSE](LICENSE), copied from the Maia-3 repository; the model card defers to the
repository for the weights' license). This file is a modified version of those weights, under
the same license. The complete source used to produce and run it is in this repository:
[`tools/convert_maia3.py`](../tools/convert_maia3.py) and [`js/maia3.js`](../js/maia3.js).

This project is not affiliated with or endorsed by the CSSLab or the Maia project.

## Changes from the original

Made with `python tools/convert_maia3.py maia3-5m.pt model/maia3-5m.bin`:

- Weight matrices stored as float16 instead of float32 (10.4 MB instead of 21 MB). On 6,938
  positions from held-out Lichess games, the top move is the same as with float32 in 99.97% of
  them and move probabilities differ by at most 0.11 percentage points.
- The move-time ("ponder") head is left out; nothing else is changed.
- Tensors are renamed from the checkpoint's older "smolgen" naming to "gab", as Maia-3's own
  loader does.

The file is a small JSON header followed by the raw tensors; the format is described at the top
of `tools/convert_maia3.py`.
