"""Maia-3 (79M) on the GPU, batched: what would a human of a given rating play here, and how would the game go?

    from maia_gpu import Maia
    maia = Maia()                                  # loads model/*.bin from the app (about 2 s)
    maia.predict([(boards, 1800, 1800), ...])      # boards: python-chess positions so far, oldest first
      -> [{"moves": [(uci, probability), ...best first], "win": w, "draw": d, "loss": l}, ...]  (side to move's view)
"""
import glob
import os
import sys

import chess
import numpy as np
import torch

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from maia3_reference import MOVE_INDEX, Maia3Reference, load_bin, mirror_uci  # noqa: E402


def tokens(board):
    """(64, 12) one-hot from the side to move's point of view (same as the reference's tokenize, in numpy)."""
    t = np.zeros((64, 12), dtype=np.float32)
    black = board.turn == chess.BLACK
    for sq, p in board.piece_map().items():
        t[sq ^ 56 if black else sq, p.piece_type - 1 + (0 if p.color == board.turn else 6)] = 1
    return t


def legal(board):
    """The legal moves (UCI), and where the network's output has them."""
    moves = [m.uci() for m in board.legal_moves]
    return moves, [MOVE_INDEX[u if board.turn == chess.WHITE else mirror_uci(u)] for u in moves]


def once(f):
    """f of each board, worked out once: the ratings of one position share its boards."""
    seen = {}
    return lambda b: seen[id(b)] if id(b) in seen else seen.setdefault(id(b), f(b))


class Maia:
    def __init__(self, device=None):
        self.device = device or ("cuda" if torch.cuda.is_available() else "cpu")
        header, weights = load_bin(sorted(glob.glob(os.path.join(ROOT, "model", "maia3-79m.*.bin"))))
        self.model = Maia3Reference(header["config"], weights)
        self.model.w = {k: v.to(self.device) for k, v in self.model.w.items()}
        self.model.to(self.device)
        self.ready = torch.cuda.Event(blocking=True) if self.device == "cuda" else None

    def predict(self, items, batch=96):
        out, tok, moves = [], once(tokens), once(legal)
        for i in range(0, len(items), batch):
            part = items[i:i + batch]
            xs = []
            for boards, _, _ in part:
                t = [tok(b) for b in boards[-8:]]
                xs.append(np.concatenate([t[0]] * (8 - len(t)) + t, axis=1))
            x = torch.from_numpy(np.stack(xs)).to(self.device)
            se = torch.tensor([p[1] for p in part], device=self.device)
            oe = torch.tensor([p[2] for p in part], device=self.device)
            logits, value = self.model(x, se, oe)
            logits, value = logits.float(), torch.softmax(value.float(), 1)
            if self.ready:                  # sleep until the GPU has finished; .cpu() on its own keeps a CPU busy all that time
                self.ready.record()
                self.ready.synchronize()
            logits, value = logits.cpu().numpy(), value.cpu().numpy()
            for j, (boards, _, _) in enumerate(part):
                us, idx = moves(boards[-1])
                z = logits[j][idx] if us else np.zeros(0)
                p = np.exp(z - z.max()) if us else z
                p = p / p.sum() if us else p
                loss, draw, win = (float(v) for v in value[j])
                out.append({"moves": sorted(((u, float(q)) for u, q in zip(us, p)), key=lambda t: -t[1]), "win": win, "draw": draw, "loss": loss})
        return out
