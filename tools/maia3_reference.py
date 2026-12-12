"""Reference PyTorch implementation of the Maia-3 (Chessformer) forward pass, used to check the
browser engine (js/maia3.js). Written from the architecture in CSSLab/maia3 (maia3/models.py) and
the paper "Chessformer: A Unified Architecture for Chess Modeling" (ICLR 2026), using the same
torch building blocks (nn.MultiheadAttention with an additive attention bias, nn.RMSNorm, GELU).

It loads weights from the app's model file (model/*.bin), so the reference and the browser engine
run on identical numbers, and it can run in float64 to give a near-exact answer to compare with.
"""
import json
import math
import struct

import chess
import numpy as np
import torch
import torch.nn.functional as F


def load_bin(paths):
    """Read the app's weights file (a path, or the list of its parts in order) into float32
    arrays, decoding int8 ("q8") matrices exactly as the browser engine does (int8 * scale)."""
    if isinstance(paths, str):
        paths = [paths]
    buf = b"".join(open(p, "rb").read() for p in paths)
    assert buf[:4] == b"MA3W", "not a Maia-3 weights file"
    n = struct.unpack("<I", buf[4:8])[0]
    header = json.loads(buf[8:8 + n])
    base = 8 + n
    weights = {}
    for t in header["tensors"]:
        shape = t["shape"]
        if t["dtype"] == "q8":
            rows, cols = shape
            g = t["group"]
            q = np.frombuffer(buf, dtype=np.int8, count=rows * cols, offset=base + t["offset"])
            q = q.reshape(rows // 16, cols, 16).transpose(0, 2, 1).reshape(rows, cols)
            s = np.frombuffer(buf, dtype="<f4", count=rows * cols // g, offset=base + t["scale_offset"])
            s = s.reshape(rows // 16, cols // g, 16).transpose(0, 2, 1).reshape(rows, cols // g)
            weights[t["name"]] = q.astype(np.float32) * np.repeat(s, g, axis=1)
        else:
            dt = {"f16": "<f2", "f32": "<f4"}[t["dtype"]]
            arr = np.frombuffer(buf, dtype=dt, count=int(np.prod(shape)), offset=base + t["offset"])
            weights[t["name"]] = arr.astype(np.float32).reshape(shape)
    return header, weights


class Maia3Reference(torch.nn.Module):
    def __init__(self, config, weights, dtype=torch.float32):
        super().__init__()
        self.cfg = config
        self.dtype = dtype
        self.w = {k: torch.from_numpy(np.array(v)).to(dtype) for k, v in weights.items()}
        d, h = config["dim_vit"], config["num_heads"]
        self.mhas = torch.nn.ModuleList()
        self.norm1s = torch.nn.ModuleList()
        self.norm2s = torch.nn.ModuleList()
        for i in range(config["num_blocks"]):
            p = f"transformer.layers.{i}."
            mha = torch.nn.MultiheadAttention(d, h, dropout=0.0, batch_first=True, bias=False)
            mha.load_state_dict({"in_proj_weight": self.w[p + "self_attn.mha.in_proj_weight"],
                                 "out_proj.weight": self.w[p + "self_attn.mha.out_proj.weight"]})
            # Maia-3 uses RMSNorm(eps=None) in float32, i.e. eps = float32 machine epsilon; it is
            # set explicitly so a float64 run keeps the same eps.
            eps = float(np.finfo(np.float32).eps)
            n1 = torch.nn.RMSNorm(d, eps=eps)
            n2 = torch.nn.RMSNorm(d, eps=eps)
            n1.load_state_dict({"weight": self.w[p + "norm1.weight"]})
            n2.load_state_dict({"weight": self.w[p + "norm2.weight"]})
            self.mhas.append(mha); self.norm1s.append(n1); self.norm2s.append(n2)
        self.to(dtype)
        self.eval()

    def lin(self, x, name, bias=True):
        return F.linear(x, self.w[name + ".weight"], self.w.get(name + ".bias") if bias else None)

    def ln(self, x, name):
        return F.layer_norm(x, (x.shape[-1],), self.w[name + ".weight"], self.w[name + ".bias"], 1e-5)

    def elo_emb(self, elos):
        w_low = torch.clamp(elos, 0, 5000).to(self.dtype) / 5000
        low = self.w["elo_embedding_low.weight"][0]
        high = self.w["elo_embedding_high.weight"][0]
        return w_low.unsqueeze(1) * low + (1 - w_low).unsqueeze(1) * high

    @torch.no_grad()
    def forward(self, tokens, self_elos, oppo_elos):
        """tokens (B, 64, 12*history); elos: long tensors (B,). Returns move logits (B, 4352)
        and value logits (B, 3) = [loss, draw, win] for the side to move."""
        cfg = self.cfg
        B = tokens.shape[0]
        H, G = cfg["num_heads"], cfg["gab_gen_size"]
        tokens = tokens.to(self.dtype)
        se = self.elo_emb(self_elos).unsqueeze(1).expand(-1, 64, -1)
        oe = self.elo_emb(oppo_elos).unsqueeze(1).expand(-1, 64, -1)
        x = self.lin(torch.cat([tokens, se, oe], dim=-1), "token_projection")
        gab_w = self.w["gab_shared_weight"]                      # (4096, G)
        for i in range(cfg["num_blocks"]):
            p = f"transformer.layers.{i}.self_attn."
            if cfg["gab_per_square_dim"] == 0:
                y = x.mean(dim=1)
            else:
                y = self.lin(x, p + "sm1").reshape(B, -1)
            y = self.ln(F.gelu(self.lin(y, p + "sm2")), p + "ln1")
            y = self.ln(F.gelu(self.lin(y, p + "sm3")), p + "ln2").view(B, H, G)
            bias = torch.einsum("bhi,oi->bho", y, gab_w).reshape(B * H, 64, 64)
            sa, _ = self.mhas[i](x, x, x, need_weights=False, attn_mask=bias)
            x = self.norm1s[i](x + sa)
            q = f"transformer.layers.{i}."
            x = self.norm2s[i](x + self.lin(F.gelu(self.lin(x, q + "linear1")), q + "linear2"))
        x = self.ln(x, "transformer.norm")
        hd = cfg["head_hid_dim"]
        sq_from = self.lin(x, "proj_sq_from", bias=False)
        sq_to = self.lin(x, "proj_sq_to", bias=False)
        scores = torch.einsum("bid,bjd->bij", sq_from, sq_to) / math.sqrt(hd)
        promo_bias = self.lin(sq_to[:, 56:64, :], "promo_bias_proj", bias=False) * math.sqrt(hd)
        promo = [scores[:, 48 + ff, 56 + tf] + promo_bias[:, tf, pc]
                 for ff in range(8) for tf in range(8) for pc in range(4)]
        logits_move = torch.cat([scores.reshape(B, 4096), torch.stack(promo, dim=1)], dim=1)
        v = self.ln(x.mean(dim=1), "last_ln")
        logits_value = self.lin(F.relu(self.lin(v, "fc_value_hid")), "fc_value")
        return logits_move, logits_value


# ---- Position encoding (matches CSSLab/maia3 maia3/dataset.py and uci.py --use-uci-history) ----

PIECE_CHANNEL = {chess.PAWN: 0, chess.KNIGHT: 1, chess.BISHOP: 2, chess.ROOK: 3, chess.QUEEN: 4, chess.KING: 5}


def tokenize(board):
    """(64, 12) one-hot, from the side-to-move's point of view (board mirrored if Black to move)."""
    t = torch.zeros((64, 12))
    if board.turn == chess.BLACK:
        board = board.mirror()
    for sq, piece in board.piece_map().items():
        t[sq][PIECE_CHANNEL[piece.piece_type] + (6 if piece.color == chess.BLACK else 0)] = 1
    return t


def history_tokens(boards, history=8):
    """boards: the game's positions, oldest first, ending with the current one. Uses the last
    `history` of them, each seen from its own side to move, padding with the earliest."""
    toks = [tokenize(b) for b in boards[-history:]]
    toks = [toks[0]] * (history - len(toks)) + toks
    return torch.cat(toks, dim=1)


ALL_MOVES = ([chess.square_name(f) + chess.square_name(t) for f in range(64) for t in range(64)]
             + [f"{a}7{b}8{p}" for a in "abcdefgh" for b in "abcdefgh" for p in "qrbn"])
MOVE_INDEX = {m: i for i, m in enumerate(ALL_MOVES)}


def mirror_uci(u):
    return u[0] + str(9 - int(u[1])) + u[2] + str(9 - int(u[3])) + u[4:]


def legal_logits(board, logits_row):
    """{uci: logit} for every legal move of `board` (moves in the real board's orientation)."""
    out = {}
    for mv in board.legal_moves:
        u = mv.uci()
        idx = MOVE_INDEX[u if board.turn == chess.WHITE else mirror_uci(u)]
        out[u] = float(logits_row[idx])
    return out
