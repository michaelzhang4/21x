"""Chunks (from ingest.py parse) -> one indexed games database, switched in atomically. Called by `ingest.py build`.

First everything is worked out as plain arrays, in a folder of its own (.npy files; it needs about as much room again as the
database). Then ingest_pack.py puts them together the way gamesdb.py reads them. The arrays:
  games      off n res we be band speed date op wn bn wt bt event url      one entry per game; games sorted by their moves
  plies      mv (from | to<<6 | promotion<<12)  info (piece | captured<<3 | castled<<6)
  positions  pos_hash (sorted) pos_game pos_ply pos_mv                      every position up to move 20
  structures seg_* sorted by skeleton key, coarse to fine; dir_key/dir_start find a group at once
  evals      evg (game) evo (offset) ev (White's winning chances x2 after each ply, 255 = none)
             evalfit: how much better than their ratings predict White does, by band and by those chances in steps of 2.5
  endgames   eg_sig (sorted) eg_game eg_ply eg_w eg_b (pawns)              where each game reached each kind of endgame
"""
import glob
import json
import os
import shutil
import time

import numpy as np

import ingest_core as core

DATA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
SEG_PLIES = (6, 80)   # structures from move 4 to move 40
MIN_GROUP = 12        # drop structures (same c- to f-pawns) that fewer games than this reach
FULL_PLIES = 30       # keep every position to here; deeper ones only if at least two games share them


def fit(stats):
    """White's score as a function of the rating difference in one band: 1 / (1 + 10^(-(diff + adv) / scale))."""
    n, s, d = stats[:, 0], stats[:, 1], stats[:, 2]
    ok = n > 0
    if n.sum() < 1000:
        return [0.0, 400.0]
    x, y, w = d[ok] / n[ok] / 400, s[ok] / n[ok], n[ok]
    a, b = 0.05, 1.0  # logit10(p) = b * x + a
    ln10 = np.log(10)
    for _ in range(50):
        p = 1 / (1 + 10 ** -(b * x + a))
        g = np.array([(w * (y - p) * x).sum(), (w * (y - p)).sum()]) * ln10
        v = w * p * (1 - p) * ln10 ** 2
        hess = np.array([[(v * x * x).sum(), (v * x).sum()], [(v * x).sum(), v.sum()]])
        step = np.linalg.solve(hess, g)
        b, a = b + step[0], a + step[1]
        if abs(step).max() < 1e-9:
            break
    return [round(float(400 * a / b), 2), round(float(400 / b), 2)]


def eval_fit(ev, evo, n, band, res, we, be, fits):
    """Mean of White's score minus what the ratings predict, for positions the engine puts at 0-2.5%, 2.5-5% ... for White."""
    adv, scale = np.array(fits).T
    over = res / 2 - 1 / (1 + 10 ** (-(we.astype(float) - be + adv[band]) / scale[band]))
    tot = np.zeros((2, 3 * 40))
    for ply in range(12, 61, 4):
        k = np.nonzero(n >= ply)[0]
        v = ev[evo[:-1][k] + ply - 1]
        k, v = k[v != 255], v[v != 255]
        at = band[k].astype(np.int64) * 40 + np.minimum(v // 5, 39)
        tot += np.stack([np.bincount(at, over[k], 120), np.bincount(at, minlength=120)])
    return (tot[0] / np.maximum(tot[1], 1)).reshape(3, 40)


class Table:
    """Strings -> ids, stored as one blob plus offsets."""

    def __init__(self):
        self.ids, self.items = {}, []

    def add(self, blob, n):
        xs = blob.split(b"\n") if n else []
        if len(xs) != n:
            raise ValueError(f"{len(xs)} strings for {n} games")
        out = np.zeros(n, np.uint32)
        for i, x in enumerate(xs):
            k = self.ids.get(x)
            if k is None:
                k = self.ids[x] = len(self.items)
                self.items.append(x)
            out[i] = k
        return out

    def save(self, d, name):
        fixed = []
        for x in self.items:
            try:
                x.decode("utf8")
            except UnicodeDecodeError:
                x = x.decode("latin1").encode("utf8")
            fixed.append(x)
        np.save(os.path.join(d, name + "_txt.npy"), np.frombuffer(b"".join(fixed), np.uint8))
        np.save(os.path.join(d, name + "_off.npy"), np.r_[0, np.cumsum([len(x) for x in fixed], dtype=np.int64)].astype(np.uint32))


class Out:
    """An .npy file written piece by piece, so that nothing big has to be in memory at once."""

    def __init__(self, folder, name):
        self.n, self.dtype = 0, None
        self.f = open(os.path.join(folder, name + ".npy"), "wb")
        self.f.write(bytes(128))  # room for the header, which can only be written at the end

    def add(self, a):
        self.dtype = self.dtype or a.dtype
        assert a.dtype == self.dtype, (self.f.name, a.dtype, self.dtype)
        self.f.write(memoryview(np.ascontiguousarray(a)).cast("B") if len(a) else b"")
        self.n += len(a)

    def close(self):
        d = f"{{'descr': {np.lib.format.dtype_to_descr(self.dtype)!r}, 'fortran_order': False, 'shape': ({self.n},), }}"
        self.f.seek(0)
        self.f.write(b"\x93NUMPY\x01\x00" + (118).to_bytes(2, "little") + d.ljust(117).encode() + b"\n")
        self.f.close()


class Shares:
    """Rows dealt out by the top four bits of their key, so that each sixteenth can be sorted on its own."""

    def __init__(self):
        self.rows = [[] for _ in range(16)]

    def add(self, key, *cols):
        top = (key >> (key.dtype.type(key.dtype.itemsize * 8 - 4))).astype(np.int64)
        o = np.argsort(top, kind="stable")
        cut = np.searchsorted(top[o], np.arange(17))
        cols = [c[o] for c in (key, *cols)]
        for i in range(16):
            if cut[i + 1] > cut[i]:
                self.rows[i].append([c[cut[i]:cut[i + 1]].copy() for c in cols])

    def __iter__(self):
        for i in range(16):
            part, self.rows[i] = self.rows[i], None
            if part:
                yield [np.concatenate(c) for c in zip(*part)]


def build(chunks, name=""):
    import ingest_pack
    from ingest import low_priority
    low_priority()
    t0 = time.time()
    say = lambda *a: print(f"[{time.time() - t0:5.0f}s]", *a, flush=True)
    done = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(os.path.join(chunks, "*.done"))}
    files = [f for f in sorted(glob.glob(os.path.join(chunks, "*.npz"))) if ".tmp." not in f and ".stats." not in f and os.path.basename(f)[:-9] in done]
    stats = sum(np.load(f)["stats"] for f in glob.glob(os.path.join(chunks, "*.stats.npz")) if os.path.basename(f)[:-10] in done)
    say(f"{len(files)} chunks from {len(done)} files")
    G = {k: [] for k in ("n", "res", "we", "be", "band", "speed", "date", "wt", "bt", "evn", "hn")}
    names, openings, events = Table(), Table(), Table()
    wn, bn, op, evt, urls, mv, info, ev, head = [], [], [], [], [], [], [], [], []
    for f in files:
        d = np.load(f)
        n = len(d["n"])
        for k in G:
            G[k].append(d[k])
        wn.append(names.add(d["white"].tobytes(), n))
        bn.append(names.add(d["black"].tobytes(), n))
        eco, opn = d["eco"].tobytes().split(b"\n"), d["opening"].tobytes().split(b"\n")
        op.append(openings.add(b"\n".join(a + b"|" + b for a, b in zip(eco, opn)), n))
        e1, e2 = d["event"].tobytes().split(b"\n"), d["event2"].tobytes().split(b"\n")
        evt.append(events.add(b"\n".join((a or b) for a, b in zip(e1, e2)), n) if n == len(e1) == len(e2) else np.zeros(n, np.uint32))
        urls += [x.split(b"://lichess.org/", 1)[-1] for x in d["url"].tobytes().split(b"\n")]
        mv.append(d["mv"])
        info.append(d["info"])
        ev.append(d["ev"])
        off = np.r_[0, np.cumsum(d["n"].astype(np.int64))]
        h = np.zeros((n, 24), ">u2")  # the first 24 plies: the sort order, and how repeated games are recognised
        m = np.arange(24)[None, :] < d["n"][:, None]
        h[m] = d["mv"][(off[:-1, None] + np.arange(24))[m]] + 1
        head.append(h)
    G = {k: np.concatenate(v) for k, v in G.items()}
    N = len(G["n"])
    wn, bn, op, evt = (np.concatenate(x) for x in (wn, bn, op, evt))
    mv, info, ev = np.concatenate(mv), np.concatenate(info), np.concatenate(ev)
    off = np.r_[0, np.cumsum(G["n"].astype(np.int64))]
    evo = np.r_[0, np.cumsum(G["evn"].astype(np.int64))]
    head = np.concatenate(head)
    say(f"{N} games, {off[-1]} plies loaded")

    # one copy of each game: the same link, or (broadcasts repeat games) the same players and moves
    urls = np.array(urls, dtype=object)
    _, first = np.unique(urls.astype("S"), return_index=True)
    keep = np.zeros(N, bool)
    keep[first] = True
    sig = head.astype(np.uint64) @ (np.array(core._splitmix(3, 24), core.U) | core.U(1))
    sig ^= G["n"].astype(core.U) * core.U(0x9E3779B97F4A7C15) ^ G["res"].astype(core.U) << core.U(60)
    who = np.array([hash_name(x) for x in names.items], core.U)
    sig ^= who[wn] * core.U(3) ^ who[bn] * core.U(7)
    idx = np.nonzero(keep & (G["band"] == 2))[0]
    _, first = np.unique(sig[idx], return_index=True)
    dup = np.ones(len(idx), bool)
    dup[first] = False
    keep[idx[dup]] = False
    order = np.nonzero(keep)[0]
    order = order[np.argsort(head[order].view("S48").ravel(), kind="stable")]
    new = np.full(N, -1, np.int64)
    new[order] = np.arange(len(order))
    say(f"{len(order)} after removing {N - len(order)} repeats")
    del head, sig

    name = name or time.strftime("%Y%m%d-%H%M")
    out = os.path.join(DATA, f"games-{name}")
    tmp, packed = out + ".arrays.tmp", out + ".tmp"
    for x in (tmp, packed):
        shutil.rmtree(x, ignore_errors=True)
        os.makedirs(x)
    save = lambda k, a: np.save(os.path.join(tmp, k + ".npy"), a)
    n2 = G["n"][order].astype(np.int64)
    off2 = np.r_[0, np.cumsum(n2)]
    outs = Out(tmp, "mv"), Out(tmp, "info")
    for a in range(0, len(order), 50000):
        take = gather(off[order[a:a + 50000]], n2[a:a + 50000])
        outs[0].add(mv[take])
        outs[1].add(info[take])
    for x in outs:
        x.close()
    del mv, info, take
    save("off", off2.astype(np.uint32 if off2[-1] < 2 ** 32 else np.int64))
    for k in ("n", "res", "we", "be", "band", "speed", "date", "wt", "bt"):
        save(k, G[k][order])
    save("wn", wn[order])
    save("bn", bn[order])
    save("op", op[order].astype(np.uint16) if len(openings.items) < 65536 else op[order])
    save("event", evt[order])
    u = Table()
    u.items = [bytes(x) for x in urls[order]]
    u.save(tmp, "url")
    names.save(tmp, "names"), openings.save(tmp, "openings"), events.save(tmp, "events")
    e = np.nonzero(G["evn"][order] > 0)[0]
    save("evg", e.astype(np.uint32))
    en = G["evn"][order][e].astype(np.int64)
    save("evo", np.r_[0, np.cumsum(en)].astype(np.uint32))
    ev = ev[gather(evo[order][e], en)]
    save("ev", ev)
    save("evalfit", eval_fit(ev, np.r_[0, np.cumsum(en)], en, *(G[k][order][e] for k in ("band", "res", "we", "be")), [fit(x) for x in stats]))
    nev = len(e)
    del ev, urls, u, names, e, en
    mv2 = np.load(os.path.join(tmp, "mv.npy"), mmap_mode="r")
    say("games written")

    # positions
    rows, base = Shares(), 0
    for f in files:
        d = np.load(f)
        hn = d["hn"].astype(np.int64)
        g = np.repeat(new[base:base + len(hn)], hn)
        p = (np.arange(len(g)) - np.repeat(np.r_[0, np.cumsum(hn)][:-1], hn)).astype(np.uint8)
        ok = g >= 0
        rows.add(d["H"][ok], g[ok].astype(np.uint32), p[ok])
        base += len(hn)
    outs = [Out(tmp, "pos_" + k) for k in ("hash", "game", "ply", "mv")]
    nuni = 0
    for H, hg, hp in rows:
        o = np.argsort(H, kind="stable")  # rows came game by game, ply by ply, so that order holds within a position
        H, hg, hp = H[o], hg[o], hp[o]
        same = np.zeros(len(H), bool)
        eq = H[1:] == H[:-1]
        same[1:] |= eq
        same[:-1] |= eq
        ok = same | (hp <= FULL_PLIES)
        ok[1:] &= ~(eq & (hg[1:] == hg[:-1]))  # a game that repeats a position counts once: its first visit
        H, hg, hp = H[ok], hg[ok], hp[ok]
        nuni += int((H[1:] != H[:-1]).sum()) + 1
        at = off2[hg] + hp
        for x, a in zip(outs, (H, hg, hp, np.where(hp < n2[hg], mv2[np.minimum(at, len(mv2) - 1)], 0).astype(np.uint16))):
            x.add(a)
    npos = outs[0].n
    for x in outs:
        x.close()
    del H, hg, hp, at, o, same, eq, ok, rows, mv2  # (an open file would stop the folder being renamed)
    say(f"{npos} position rows, {nuni} different positions")

    # structures
    rows, base, nseg = Shares(), 0, 0
    E = {k: [] for k in ("sig", "game", "ply", "w", "b")}
    for f in files:
        d = np.load(f)
        n = len(d["n"])
        g, p, feat, sw, sb = d["seg_game"].astype(np.int64), d["seg_ply"].astype(np.int64), d["seg_feat"], d["seg_w"], d["seg_b"]
        end = np.r_[np.where(g[1:] == g[:-1], p[1:], 0), 0]
        end = np.where(end == 0, d["n"][g].astype(np.int64) + 1, end)
        # endgames: the first moment of each kind of material that then lasted three moves or more
        sig = core.endgame(feat)
        mat = feat & np.uint32(0xFFFF)
        run = np.nonzero(np.r_[True, (mat[1:] != mat[:-1]) | (g[1:] != g[:-1])])[0]
        last = np.r_[run[1:], len(g)] - 1
        i = run[(end[last] - p[run] >= 6) & (sig[run] > 0) & (new[base + g[run]] >= 0)]
        for k, a in zip(E, (sig[i], new[base + g[i]].astype(np.uint32), p[i].astype(np.uint16), sw[i], sb[i])):
            E[k].append(a)
        ok = (p < SEG_PLIES[1]) & (end > SEG_PLIES[0]) & (new[base + g] >= 0)
        g, p, end = g[ok], np.maximum(p[ok], SEG_PLIES[0]), end[ok]
        ks = core.skeleton_keys(sw[ok], sb[ok])
        lo = lambda x, m: x & core.U(m)
        dk = lo(ks[4], 0xFFFFFFFF) << core.U(32) | lo(ks[3], 0xFFFFFFFF)
        fine = lo(ks[2], 0xFFFFFFFF) << core.U(32) | lo(ks[1], 0xFFFF) << core.U(16) | lo(ks[0], 0xFFFF)
        rows.add(dk, fine, new[base + g].astype(np.uint32), p.astype(np.uint8), np.minimum(end - p, 255).astype(np.uint8), feat[ok])
        base += n
        nseg += len(g)
    E = {k: np.concatenate(v) for k, v in E.items()}
    o = np.argsort(E["sig"], kind="stable")
    for k, v in E.items():
        save("eg_" + k, v[o])
    nend = len(o)
    del E, o
    say(f"{nseg} structure segments, {nend} endgames")
    outs = [Out(tmp, k) for k in ("seg_fine", "seg_game", "seg_ply", "seg_len", "seg_feat")]
    dkeys, dstart = [], []
    for dk, *cols in rows:
        o = np.argsort(dk, kind="stable")
        k2, g2 = dk[o], cols[1][o]
        edge = np.r_[True, k2[1:] != k2[:-1]]
        grp = np.cumsum(edge) - 1
        ok = np.bincount(grp, weights=edge | np.r_[True, g2[1:] != g2[:-1]])[grp] >= MIN_GROUP
        o = o[ok]
        o = o[np.lexsort((cols[0][o], dk[o]))]  # by structure, coarse to fine; within one, game by game
        dk = dk[o]
        st = np.nonzero(np.r_[True, dk[1:] != dk[:-1]])[0] if len(dk) else np.zeros(0, np.int64)
        dkeys.append(dk[st])
        dstart.append(st + outs[0].n)
        for x, c in zip(outs, cols):
            x.add(c[o])
    nkept = outs[0].n
    for x in outs:
        x.close()
    save("dir_key", np.concatenate(dkeys))
    save("dir_start", np.r_[np.concatenate(dstart), nkept].astype(np.uint32))
    nstruct = sum(map(len, dkeys))
    say(f"{nkept} kept in {nstruct} structures")

    bands = np.bincount(G["band"][order], minlength=3).tolist()
    meta = {"built": time.strftime("%Y-%m-%d %H:%M"), "games": dict(zip(("club", "strong", "masters"), bands)), "plies": int(off2[-1]),
            "keys": core.KEYS, "endgames": nend, "position_rows": npos, "positions": nuni, "structures": nstruct, "segments": nkept, "with_evals": nev,
            "expected": {b: fit(stats[i]) for i, b in enumerate(("club", "strong", "masters"))},
            "rated_games_seen": {b: int(stats[i, :, 0].sum()) for i, b in enumerate(("club", "strong", "masters"))},
            "white_score": {b: round(float(stats[i, :, 1].sum() / max(1, stats[i, :, 0].sum())) * 100, 2) for i, b in enumerate(("club", "strong", "masters"))},
            "sources": sorted(done), "full_plies": FULL_PLIES, "seg_plies": SEG_PLIES, "min_group": MIN_GROUP}
    with open(os.path.join(tmp, "meta.json"), "w") as f:
        json.dump(meta, f, indent=1)
    ingest_pack.games(tmp, packed, say=say)
    shutil.rmtree(tmp, ignore_errors=True)
    shutil.rmtree(out, ignore_errors=True)
    os.rename(packed, out)
    switch("games", os.path.basename(out))
    size = sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out))
    say(f"done: {out}, {size / 1e6:.0f} MB", json.dumps(meta["games"]), meta["expected"])


def switch(kind, folder):
    """Point readers at a new database folder, in one step; then remove older ones nobody has open."""
    p, now = os.path.join(DATA, "databases.json"), {}
    if os.path.exists(p):
        with open(p, encoding="utf8") as f:
            now = json.load(f)
    # (build.py looks at games.current to see whether what it worked out from the games is still up to date)
    for path, text in ((p, json.dumps(now | {kind: folder})), (os.path.join(DATA, kind + ".current"), folder)):
        with open(path + ".tmp", "w", encoding="utf8") as f:
            f.write(text)
        for i in range(50):
            try:
                os.replace(path + ".tmp", path)
                break
            except PermissionError:
                time.sleep(0.1)
        else:
            raise SystemExit(f"could not switch {path}")
    for d in glob.glob(os.path.join(DATA, kind + "-*")):
        if os.path.isdir(d) and not d.endswith(".tmp") and os.path.basename(d) != folder:  # (.tmp: another build at work)
            try:
                os.rename(d, d + ".old")
                shutil.rmtree(d + ".old")
            except OSError:
                pass  # still open somewhere; the next build tries again


def hash_name(x):
    """'Carlsen, Magnus' and 'Carlsen,M' should meet: the family name and the first initial."""
    t = x.decode("latin1").lower().replace(".", "")
    a, _, b = t.partition(",")
    h = 1469598103934665603
    for c in (a.strip() + b.strip()[:1]).encode("latin1"):
        h = (h ^ c) * 1099511628211 & core.M64
    return h


def gather(start, n):
    """Indexes start[i] .. start[i]+n[i]-1, all games one after the other."""
    n = np.asarray(n, np.int64)
    if not n.any():
        return np.zeros(0, np.int64)
    out = np.ones(int(n.sum()), np.int64)
    end = np.cumsum(n)
    nz = np.nonzero(n)[0]
    s, e = np.asarray(start, np.int64)[nz], end[nz]
    out[0] = s[0]
    out[e[:-1]] = s[1:] - (s[:-1] + n[nz][:-1] - 1)
    return np.cumsum(out)
