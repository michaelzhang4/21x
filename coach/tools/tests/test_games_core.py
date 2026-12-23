"""The numpy replayer against python-chess: same moves, same position keys, same structure segments.

    coach/.venv/Scripts/python.exe coach/tools/tests/test_games_core.py [chunk.npz]
"""
import glob
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

import chess  # noqa: E402
import numpy as np  # noqa: E402

import ingest_core as core  # noqa: E402

# tricky games: castling both ways, promotions, pinned pieces that would make a SAN ambiguous, en passant (legal, pinned)
GAMES = [
    "e4 c5 Nf3 g6 d4 cxd4 Nxd4 Bg7 Nc3 Nc6 Be3 Nf6 Bc4 O-O Bb3 d6 f3 Bd7 Qd2 Rc8 O-O-O Ne5 Kb1 Nc4 Bxc4 Rxc4 g4 Qa5",
    "e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6 d4 Nh5 O-O Qxh4 Qe1 Qxe1 Rxe1 O-O Bb3 Bf5",
    "d4 e6 c4 Bb4+ Nc3 Nf6 e3 c5 Nge2 cxd4 exd4 d5 c5 Ne4 Bd2 Nxd2 Qxd2 a5 a3 Bxc3 Nxc3 a4 b4 axb3 Rb1 O-O",
    "e4 e6 e5 d5 exd6 cxd6 d4 Nf6 Nf3 Be7 h4 O-O h5 h6 g4 e5 g5 e4 gxf6 exf3 fxg7 Kxg7 Rg1+ Kh8 Rg6 fxg6 hxg6 h5 g7+ Kh7 gxf8=N+ Kg8",
    "e4 d5 e5 f5 exf6 Kf7 fxg7 Kg6 gxh8=Q",
    "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3 b6 Ne5 Bb7 f4 Ne7 Qf3 Nf5 Bf2 Be7 O-O-O",
]


def python_side(moves):
    b, out = chess.Board(), {"h": [core.board_hash(chess.Board())], "mv": [], "info": [], "sk": [], "ft": []}
    snap = lambda: (int(b.pieces(1, True)), int(b.pieces(1, False)), int(core.features(*core.board_arrays(b))[0]))
    out["sk"].append(snap())
    for m in moves:
        mv = m if isinstance(m, chess.Move) else b.parse_san(m)
        cap = 1 if b.is_en_passant(mv) else (b.piece_type_at(mv.to_square) or 0)
        out["mv"].append(mv.from_square | mv.to_square << 6 | ((mv.promotion or 1) - 1) << 12)
        out["info"].append(b.piece_type_at(mv.from_square) | cap << 3 | b.is_castling(mv) << 6)
        b.push(mv)
        out["h"].append(core.board_hash(b))
        out["sk"].append(snap())
    return out


def segments(r, g):
    s = r["seg_game"] == g
    return list(zip(r["seg_ply"][s].tolist(), r["seg_w"][s].tolist(), r["seg_b"][s].tolist(), r["seg_feat"][s].tolist()))


def compare(moves, r, g, plies=40):
    p, n = python_side(moves), len(moves)
    assert r["n"][g] == n, (g, r["n"][g], n)
    assert r["mv"][g, :n].tolist() == p["mv"], g
    assert r["info"][g, :n].tolist() == p["info"], g
    k = min(n, plies) + 1
    assert r["H"][g, :k].tolist() == p["h"][:k], (g, [i for i in range(k) if int(r["H"][g, i]) != p["h"][i]][:3])
    want, last = [], None
    for ply, x in enumerate(p["sk"]):
        if x != last:
            want.append((ply, *x))
            last = x
    assert segments(r, g) == want, (g, set(segments(r, g)) ^ set(want))


def test_tricky():
    codes = [np.array([core.CODES[t] for t in g.split()]) for g in GAMES]
    r = core.replay(codes, [len(c) for c in codes])
    for g, t in enumerate(GAMES):
        compare(t.split(), r, g)


def random_game(rng, plies=120):
    b, san = chess.Board(), []
    while len(san) < plies and not b.is_game_over():
        ms = list(b.legal_moves)
        sharp = [m for m in ms if b.is_capture(m) or m.promotion or b.is_castling(m) or b.piece_type_at(m.from_square) == 1]
        m = rng.choice(sharp if sharp and rng.random() < 0.5 else ms)
        san.append(b.san(m))
        b.push(m)
    return san


def test_random():
    rng = random.Random(5)
    gs = [random_game(rng, rng.randint(1, 160)) for _ in range(300)]
    codes = [np.array([core.CODES[t] for t in g], np.int64) for g in gs]
    r = core.replay(codes, [len(c) for c in codes])
    for g, t in enumerate(gs):
        compare(t, r, g)


def test_broken_games_do_not_disturb_others():
    gs = [g.split() for g in GAMES]
    gs[1] = gs[1][:6] + ["Qh7"] + gs[1][6:]  # impossible move at ply 6
    codes = [np.array([core.CODES[t] for t in g]) for g in gs]
    r = core.replay(codes, [len(c) for c in codes])
    assert r["n"][1] == 6
    for g in (0, 2, 3, 4, 5):
        compare(gs[g], r, g)


def test_levels_are_nested():
    rng = random.Random(9)
    ws, bs = [], []
    for _ in range(4000):
        w = b = 0
        for f in range(8):
            for side in (0, 1):
                if rng.random() < 0.8:
                    bit = 1 << (rng.choice([1, 2, 3] if not side else [4, 5, 6]) * 8 + f)
                    w, b = (w | bit, b) if not side else (w, b | bit)
        ws.append(w), bs.append(b)
    k = core.skeleton_keys(ws, bs)
    for fine, coarse in zip(k, k[1:]):
        m = {}
        for a, c in zip(fine.tolist(), coarse.tolist()):
            assert m.setdefault(a, c) == c
    assert [len(set(x.tolist())) for x in k] == sorted((len(set(x.tolist())) for x in k), reverse=True)


def check_chunk(path, n=400):
    """Compare games of a real chunk with python-chess."""
    d = np.load(path)
    off, hoff = np.r_[0, np.cumsum(d["n"].astype(np.int64))], np.r_[0, np.cumsum(d["hn"].astype(np.int64))]
    for g in np.random.default_rng(1).choice(len(d["n"]), min(n, len(d["n"])), replace=False):
        ms = [chess.Move(int(m) & 63, int(m) >> 6 & 63, (int(m) >> 12 & 7) + 1 if int(m) >> 12 & 7 else None) for m in d["mv"][off[g]:off[g + 1]]]
        b = chess.Board()
        for m in ms:
            assert m in b.legal_moves, (g, m)
            b.push(m)
        p = python_side(ms)
        assert d["H"][hoff[g]:hoff[g + 1]].tolist() == p["h"][:hoff[g + 1] - hoff[g]], g
        assert d["info"][off[g]:off[g + 1]].tolist() == p["info"], g
    return n


if __name__ == "__main__":
    for name, f in list(globals().items()):
        if name.startswith("test_"):
            f()
            print("ok", name)
    for c in sys.argv[1:]:
        for f in glob.glob(c)[:3]:
            print("ok", os.path.basename(f), check_chunk(f), "real games")
