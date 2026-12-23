"""Build the puzzle database (coach/data/puzzles-*/) from the Lichess puzzle CSV. See gamesdb.py for what it answers.

    python -I coach/tools/ingest_puzzles.py [coach/data/lichess_db_puzzle.csv.zst] [--name v1]

In the CSV the FEN is one move early: the first move is the opponent's. We store the position after it, which is what the
solver sees, and the solution from there. Kept: puzzles people liked and that have been solved enough to have a real rating.
"""
import argparse
import io
import json
import os
import shutil
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # needed under -I

import numpy as np  # noqa: E402

import ingest_core as core  # noqa: E402
import ingest_pack  # noqa: E402
from ingest import low_priority  # noqa: E402
from ingest_build import DATA, Table, gather, switch  # noqa: E402

U = core.U
LUT = np.zeros(256, np.uint8)
for _i, _c in enumerate(b"PNBRQKpnbrqk"):
    LUT[_c] = _i + 1
SQ = np.array([(7 - i // 8) * 8 + i % 8 for i in range(64)])  # FEN order -> square


class Uci(dict):
    def __missing__(self, t):
        f, to = (t[1] - 49) * 8 + t[0] - 97, (t[3] - 49) * 8 + t[2] - 97
        self[t] = v = f | to << 6 | (b" nbrq".index(t[4:5]) if len(t) > 4 else 0) << 12
        return v


UCI = Uci()


def boards(fens):
    """FEN board fields -> n x 64 piece codes."""
    x = b"\n".join(fens)
    for d in range(1, 9):
        x = x.replace(b"%d" % d, b"." * d)
    x = x.replace(b"/", b"") + b"\n"
    a = np.frombuffer(x, np.uint8).reshape(len(fens), 65)[:, :64]
    out = np.zeros((len(fens), 64), np.uint8)
    out[:, SQ] = LUT[a]
    return out


def batch(mb, cr):
    b = core.Batch.__new__(core.Batch)
    n = len(mb)
    b.n, b.mb, b.rows, b.bad = n, mb, np.arange(n), np.zeros(n, bool)
    b.bb = np.zeros((n, 13), U)
    for pc in range(1, 13):
        b.bb[:, pc] = np.packbits(mb == pc, axis=1, bitorder="little").view(np.uint64).ravel()
    b.cr, b.ep = cr.astype(np.uint8), np.full(n, 8, np.uint8)
    b.h = np.zeros(n, U)
    return b


def build(path, name, min_pop, min_plays):
    import zstandard
    low_priority()
    t0 = time.time()
    out = os.path.join(DATA, "puzzles-" + (name or time.strftime("%Y%m%d-%H%M")))
    tmp = out + ".arrays.tmp"
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    A = {k: [] for k in ("id", "rating", "pop", "plays", "themes", "opening", "game", "ply", "side", "planes", "cr", "ep", "move", "n", "mv", "info", "feat", "keys", "w", "b")}
    themes, openings, seen, kept = {}, Table(), 0, 0
    f = io.BufferedReader(zstandard.ZstdDecompressor().stream_reader(open(path, "rb")), 1 << 24)
    head = f.readline()
    assert head.startswith(b"PuzzleId,FEN,Moves,Rating"), head
    last = time.time()
    while True:
        lines = f.readlines(1 << 26)
        if not lines:
            break
        rows = [x.rstrip(b"\r\n").split(b",") for x in lines]
        seen += len(rows)
        rows = [r for r in rows if int(r[5]) >= min_pop and int(r[6]) >= min_plays]
        n = len(rows)
        if not n:
            continue
        kept += n
        fen = [r[1].split(b" ") for r in rows]
        mb = boards([x[0] for x in fen])
        white = np.array([x[1] == b"w" for x in fen])  # the side making the first (given) move
        cr = np.array([sum(v for v, c in ((1, b"K"), (2, b"Q"), (4, b"k"), (8, b"q")) if c in x[2]) for x in fen], np.uint8)
        full = np.array([int(x[5]) for x in fen], np.uint16)
        codes = [np.array([UCI[t] for t in r[2].split(b" ")], np.int64) for r in rows]
        ln = np.array([len(c) for c in codes])
        w = int(ln.max())
        M = np.zeros((n, w), np.int64)
        for i, c in enumerate(codes):
            M[i, :len(c)] = c
        info = np.zeros((n, w), np.uint8)
        P = np.zeros((n, 4), U)
        ep = np.zeros(n, np.uint8)
        feat = np.zeros(n, np.uint32)
        wp, bp = np.zeros(n, U), np.zeros(n, U)
        cr2 = np.zeros(n, np.uint8)
        for first in (0, 1):  # puzzles whose first move is White's, then Black's
            idx = np.nonzero(white == (first == 0))[0]
            idx = idx[np.argsort(-ln[idx], kind="stable")]
            if not len(idx):
                continue
            b = batch(mb[idx], cr[idx])
            for k in range(int(ln[idx[0]])):
                m = int(np.searchsorted(-ln[idx], -k, "left"))
                x = M[idx[:m], k]
                typ, ct, castled = b.step(x & 63, x >> 6 & 63, x >> 12 & 7, first + k)
                info[idx[:m], k] = typ | ct << 3 | castled.astype(np.int64) << 6
                if k == 0:  # the position the solver sees
                    code = b.mb.astype(np.int64)
                    typs = np.where(code > 6, code - 6, code)
                    pk = lambda m_: np.packbits(m_, axis=1, bitorder="little").view(np.uint64).ravel()
                    P[idx] = np.stack([pk(typs & 1 > 0), pk(typs & 2 > 0), pk(typs & 4 > 0), pk(code > 6)], axis=1)
                    ep[idx], cr2[idx] = b.ep, b.cr
                    feat[idx] = core.features(b.bb, b.cr)
                    wp[idx], bp[idx] = b.bb[:, 1], b.bb[:, 7]
        A["id"].append(np.array([r[0] for r in rows], "S5"))
        A["rating"].append(np.array([int(r[3]) for r in rows], np.uint16))
        A["pop"].append(np.array([int(r[5]) for r in rows], np.int8))
        A["plays"].append(np.array([int(r[6]) for r in rows], np.uint32))
        t = np.zeros((n, 2), U)
        for i, r in enumerate(rows):
            for x in r[7].split(b" "):
                j = themes.setdefault(x, len(themes))
                t[i, j >> 6] |= U(1 << (j & 63))
        A["themes"].append(t)
        A["opening"].append(openings.add(b"\n".join(r[9] for r in rows), n).astype(np.uint16))
        # https://lichess.org/787zsVup/black#48 or, since 2026, https://lichess.org/game/787zsVup/black#48
        g = [r[8].split(b"lichess.org/")[1].replace(b"game/", b"") for r in rows]
        A["game"].append(np.array([x[:8] for x in g], "S8"))
        A["ply"].append(np.array([int(x.split(b"#")[1]) for x in g], np.uint16))
        A["side"].append(white.astype(np.uint8))  # the solver is the other side: 1 = black
        A["planes"].append(P)
        A["cr"].append(cr2)
        A["ep"].append(ep)
        A["move"].append((full + ~white).astype(np.uint16))
        A["n"].append((ln - 1).astype(np.uint8))
        mask = (np.arange(w)[None, :] >= 1) & (np.arange(w)[None, :] < ln[:, None])
        A["mv"].append(M[mask].astype(np.uint16))
        A["info"].append(info[mask])
        A["feat"].append(feat)
        A["w"].append(wp)
        A["b"].append(bp)
        if time.time() - last > 15:
            last = time.time()
            print(f"{seen} read, {kept} kept, {last - t0:.0f}s", flush=True)
    A = {k: np.concatenate(v) for k, v in A.items() if v}
    openings.save(tmp, "openings")
    names = [x.decode() for x in themes]
    cnt = {x: int(((A["themes"][:, j >> 6] >> U(j & 63)) & U(1)).sum()) for j, x in enumerate(names)}
    finish(A, {"built": time.strftime("%Y-%m-%d %H:%M"), "puzzles": kept, "in_file": seen, "min_popularity": min_pop, "min_plays": min_plays, "themes": names, "theme_counts": cnt,
               "openings": len(openings.items)}, tmp, out)
    print(f"done: {kept} of {seen} puzzles in {out}, {sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) / 1e6:.0f} MB, {time.time() - t0:.0f}s", flush=True)


def finish(A, meta, tmp, out):
    """Sort by structure, write, pack (see ingest_pack.py), and switch readers over."""
    k = core.skeleton_keys(A.pop("w"), A.pop("b"))
    lo = lambda x, m: x & U(m)
    dk = lo(k[4], 0xFFFFFFFF) << U(32) | lo(k[3], 0xFFFFFFFF)
    fine = lo(k[2], 0xFFFFFFFF) << U(32) | lo(k[1], 0xFFFF) << U(16) | lo(k[0], 0xFFFF)
    o = np.lexsort((A["rating"], fine, dk))
    dk = dk[o]
    st = np.nonzero(np.r_[True, dk[1:] != dk[:-1]])[0]
    save = lambda a, x: np.save(os.path.join(tmp, a + ".npy"), x)
    save("dir_key", dk[st])
    save("dir_start", np.r_[st, len(dk)].astype(np.uint32))
    save("fine", fine[o])
    off = np.r_[0, np.cumsum(A["n"].astype(np.int64))]
    n2 = A["n"][o].astype(np.int64)
    take = gather(off[:-1][o], n2)
    save("off", np.r_[0, np.cumsum(n2)].astype(np.uint32))
    save("mv", A.pop("mv")[take])
    save("info", A.pop("info")[take])
    for a, x in A.items():
        save(a, x[o])
    with open(os.path.join(tmp, "meta.json"), "w") as f:
        json.dump(meta, f, indent=1)
    packed = out + ".tmp"
    shutil.rmtree(packed, ignore_errors=True)
    os.makedirs(packed)
    ingest_pack.puzzles(tmp, packed)
    shutil.rmtree(tmp, ignore_errors=True)
    shutil.rmtree(out, ignore_errors=True)
    os.rename(packed, out)
    switch("puzzles", os.path.basename(out))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("csv", nargs="?", default=os.path.join(DATA, "lichess_db_puzzle.csv.zst"))
    p.add_argument("--name", default="")
    p.add_argument("--popularity", type=int, default=75, help="lowest popularity kept (-100 to 100)")
    p.add_argument("--plays", type=int, default=100, help="fewest plays kept")
    a = p.parse_args()
    build(a.csv, a.name, a.popularity, a.plays)
