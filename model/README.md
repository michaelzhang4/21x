# Maia-3 weights

`maia3-79m.0.bin` … `maia3-79m.3.bin` (joined in order, one 79.8 MB file) are **Maia3-79M**, the
largest published Maia-3 model, by the [CSSLab at the University of Toronto](https://csslab.cs.toronto.edu/):
Daniel Monroe, George Eilender, Philip Chalmers, Zhenwei Tang and Ashton Anderson.

- Paper: *Chessformer: A Unified Architecture for Chess Modeling*, ICLR 2026
  ([arXiv:2605.19091](https://arxiv.org/abs/2605.19091))
- Code: <https://github.com/CSSLab/maia3>
- Weights: <https://huggingface.co/UofTCSSLab/Maia3-79M>, file `maia3-79m.pt`
  (revision `a107d6ceb7b298cb04ae1da4edffe2939858b894`,
  SHA-256 `3fc6181d5db789b45a15305732148757ae74efa3e0028e81ba335b462dac45c2`)
- Website: <https://www.maiachess.com/>

## License

The Maia-3 code and weights are published under the **GNU Affero General Public License v3.0**
(see [LICENSE](LICENSE), copied from the Maia-3 repository; the model card defers to the
repository for the weights' license). These files are a modified version of those weights, under
the same license. The complete source used to produce and run them is in this repository:
[`tools/convert_maia3.py`](../tools/convert_maia3.py), [`js/maia3.js`](../js/maia3.js) and
[`js/kernels.js`](../js/kernels.js).

This project is not affiliated with or endorsed by the CSSLab or the Maia project.

## Changes from the original

Made with `python tools/convert_maia3.py maia3-79m.pt model/maia3-79m --parts 4` (the output is
the same byte for byte every time):

- The weight matrices (99.3% of the parameters) are stored as 8-bit integers with one float scale
  per row, instead of 32-bit floats: 80 MB instead of 316 MB. The input projection, biases, norms,
  Elo embeddings and the small output layers stay float32.
- The move-time ("ponder") head is left out; nothing else is changed.
- Tensors are renamed from the checkpoint's older "smolgen" naming to "gab", as Maia-3's own
  loader does.
- The file is split into four parts of 20 MB, so downloads can resume and no file is over
  GitHub's 50 MB recommendation.

What the 8-bit weights cost, measured with the PyTorch reference (`tools/maia3_reference.py`) on
10,452 positions from 150 held-out Lichess blitz and rapid games (October 2025, both players
rated 900–2200), as the share of positions where the model's top move is the move played:

| Model | float32 | float16 | 8-bit (as here) |
| --- | --- | --- | --- |
| Maia3-5M | 55.91% | 55.91% | |
| Maia3-23M | 56.89% | 56.89% | 56.88% |
| **Maia3-79M** | **57.36%** | 57.37% | **57.35%** |

With 8-bit weights, Maia3-79M's top move is the same as with float32 in 99.71% of those
positions, and move probabilities differ by at most 1.3 percentage points (mean KL divergence
3e-5).

The file is a small JSON header followed by the raw tensors; the format is described at the top
of `tools/convert_maia3.py`, and the 8-bit layout at the top of `js/kernels.js`.
