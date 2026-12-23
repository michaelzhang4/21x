"""The last step of building a database: plain arrays (from ingest_build.py or ingest_puzzles.py) -> the file that gamesdb.py
reads, laid out so that a query needs a handful of disk reads. ingest_store.py has the format.

Games
  base     what every query needs: ratings, results and lengths of all games; where the blocks of the tables are
  cards    names, events, openings
  pos      every position, sorted by hash, 4096 rows to a block: which game, at which ply, and what was played
  struct   one block for each structure (same c- to f-pawns; neighbours have the same type of centre): when each game had it
           (sorted by the stricter keys), and those games' moves and evaluations up to 34 plies after that. So a game is in
           there once for each structure it went through, and one read answers a question about a structure
  ends     one block for each kind of endgame: pawns, board, and the next 34 plies
  game     every game in full, 256 to a block
Puzzles
  base     where the structures and the blocks are
  filters, moves   for searches through all of them
  rows     every puzzle in full, in the order of the structures, 2048 to a block
"""
import os
import time
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import zstandard

import ingest_core as core
import ingest_store as store
from ingest_build import gather

U = core.U
AHEAD = 34         # plies kept after a structure or endgame was reached: plans are looked for in the next 20 to 30
GAMES, POS, PUZZLES = 256, 4096, 2048   # rows to a block
THREADS = 2


class Pool:
    """Compresses blocks in a few threads and writes them in order."""

    def __init__(self, level):
        self.ex, self.level, self.jobs = ThreadPoolExecutor(THREADS), level, []

    def add(self, table, cols):
        size = sum(x.nbytes for x in cols.values())
        self.jobs.append((table, size, self.ex.submit(lambda: table.packed(cols, zstandard.ZstdCompressor(level=self.level)))))
        while sum(x[1] for x in self.jobs) > 200 << 20 or len(self.jobs) > 200:
            self.write()

    def write(self):
        table, _, job = self.jobs.pop(0)
        table.put(job.result())

    def flush(self):
        while self.jobs:
            self.write()


class Big:
    """A .npy file read a piece at a time. (Through a memory map, a hard disk would fetch it in very small pieces.)"""

    def __init__(self, path):
        a = np.load(path, mmap_mode="r")
        self.path, self.dtype, self.at, self.n = path, a.dtype, a.offset, len(a)

    def __len__(self):
        return self.n

    def __getitem__(self, s):
        a, b, _ = s.indices(self.n)
        return np.fromfile(self.path, self.dtype, max(0, b - a), offset=self.at + a * self.dtype.itemsize)


def strings(folder, name):
    a, b = (np.load(os.path.join(folder, f"{name}_{k}.npy")) for k in ("txt", "off"))
    return {name + "_txt": (a, ""), name + "_off": (b, "ds")}


def links(txt, off):
    """Links -> (what comes before the last part: a table and each game's entry in it; the last part). Entry 0 is Lichess's own."""
    table, pre, last = {"": 0}, np.zeros(len(off) - 1, np.uint32), np.zeros(len(off) - 1, "S8")
    blob, off = txt.tobytes(), off.tolist()
    for i in range(len(pre)):
        a, _, b = blob[off[i]:off[i + 1]].rpartition(b"/")
        if a and a != b"game":
            pre[i] = table.setdefault(a.decode("utf8"), len(table))
        assert len(b) <= 8, b
        last[i] = b
    items = [x.encode("utf8") for x in table]
    return items, pre, last


def games(src, out, level=9, say=print):
    big = lambda k: Big(os.path.join(src, k + ".npy"))
    A = lambda k: np.load(os.path.join(src, k + ".npy"))
    import json
    meta = json.load(open(os.path.join(src, "meta.json"), encoding="utf8"))
    w, pool = store.Writer(out, level), Pool(level)
    n, off, mv, ev = A("n").astype(np.int64), A("off").astype(np.int64), A("mv"), A("ev")
    evg, evo = A("evg").astype(np.int64), A("evo").astype(np.int64)
    N = len(n)
    en, eo = np.zeros(N, np.int64), np.zeros(N, np.int64)
    en[evg], eo[evg] = np.diff(evo), evo[:-1]
    text = strings(src, "names") | strings(src, "events") | strings(src, "openings")
    rounds, pre, last = links(A("url_txt"), A("url_off"))
    text |= {"rounds_txt": (np.frombuffer(b"".join(rounds), np.uint8), ""), "rounds_off": (np.r_[0, np.cumsum([len(x) for x in rounds])].astype(np.uint32), "ds")}
    say("loaded")

    # the games themselves
    t = w.table("game", {"date": ("<u4", "s", 1), "event": ("<u4", "s", 1), "round": ("<u4", "s", 1), "id": ("|u1", "", 8), "wt": ("|u1", "", 1), "bt": ("|u1", "", 1),
                         "mv": ("<u2", "", 1), "en": ("<u2", "s", 1), "ev": ("|u1", "d", 1)})
    date, event, wt, bt = A("date").astype(np.uint32), A("event").astype(np.uint32), A("wt"), A("bt")
    for a in range(0, N, GAMES):
        s = slice(a, min(N, a + GAMES))
        g = np.arange(s.start, s.stop)
        pool.add(t, {"date": date[s], "event": event[s], "round": pre[s], "id": last[s].view(np.uint8).reshape(-1, 8), "wt": wt[s], "bt": bt[s],
                     "mv": mv[off[s.start]:off[s.stop]], "en": en[s].astype(np.uint16), "ev": ev[gather(eo[g], en[g])]})
    pool.flush()
    index = {"game_at": t.index()}
    say(f"games: {w.at / 1e6:.0f} MB")

    # positions
    t = w.table("pos", {"hash": ("<u8", "ds", 1), "game": ("<u4", "s", 1), "ply": ("|u1", "", 1), "mv": ("<u2", "s", 1)})
    P, top = {k: big("pos_" + k) for k in ("hash", "game", "ply", "mv")}, []
    step = POS * 512
    for a in range(0, len(P["hash"]), step):
        part = {k: x[a:a + step] for k, x in P.items()}
        for i in range(0, len(part["hash"]), POS):
            cols = {k: x[i:i + POS] for k, x in part.items()}
            top.append(cols["hash"][0])
            pool.add(t, cols)
    pool.flush()
    del P, part
    index.update(pos_top=(np.array(top, U), "ds"), pos_at=t.index())
    say(f"positions: {w.at / 1e6:.0f} MB")

    def moves(g, first, m):
        """The columns for moves first .. first+m-1 of games g, and for the engine's views of the boards after them (in a
        structure block, from the start of the game) or before and after them (endgames)."""
        k = np.maximum(0, np.minimum(en[g] - first, m))
        return mv[gather(off[g] + first, m)], k.astype(np.uint8), ev[gather(eo[g] + first, k)]

    # structures
    t = w.table("struct", {"fine": ("<u8", "ds", 1), "row": ("<u4", "ds", 1), "ply": ("|u1", "", 1), "len": ("|u1", "", 1), "feat": ("<u4", "s", 1),
                           "game": ("<u4", "ds", 1), "n": ("|u1", "", 1), "mv": ("<u2", "", 1), "en": ("|u1", "", 1), "ev": ("|u1", "d", 1)})
    key, start = A("dir_key"), A("dir_start").astype(np.int64)
    Q, i, said, total = {k: big("seg_" + k) for k in ("fine", "game", "ply", "len", "feat")}, 0, time.time(), [0, 0]
    while i < len(key):
        j = max(i + 1, int(np.searchsorted(start, start[i] + 1_000_000, "right")) - 1)  # read many structures at a time
        part = {k: x[int(start[i]):int(start[j])] for k, x in Q.items()}
        for d in range(i, j):
            c = {k: x[start[d] - start[i]:start[d + 1] - start[i]] for k, x in part.items()}
            s = np.sort(c["game"].astype(np.int64) << 7 | c["ply"])
            s = s[np.r_[s[1:] >> 7 != s[:-1] >> 7, True]]  # the last time each game got there
            g = s >> 7
            m = np.minimum(n[g], np.maximum(s & 127, 23) + AHEAD)
            c["row"] = np.searchsorted(g, c.pop("game").astype(np.int64)).astype(np.uint32)
            c["game"], c["n"] = g.astype(np.uint32), m.astype(np.uint8)
            c["mv"], c["en"], c["ev"] = moves(g, 0, m)
            total[0], total[1] = total[0] + len(g), total[1] + int(m.sum())
            pool.add(t, c)
        i = j
        if time.time() - said > 30:
            said = time.time()
            say(f"structures: {start[i] / start[-1]:.0%}, {w.at / 1e6:.0f} MB")
    pool.flush()
    del Q, part
    index.update(dir_key=(key, "ds"), dir_start=(start.astype(np.uint32), "ds"), struct_at=t.index())
    say(f"structures: {total[0]} copies of games, {total[1]} plies, {w.at / 1e6:.0f} MB")

    # endgames
    t = w.table("ends", {"game": ("<u4", "ds", 1), "ply": ("<u2", "s", 1), "w": ("<u8", "s", 1), "b": ("<u8", "s", 1), "board": ("|u1", "", 32),
                         "n": ("|u1", "", 1), "mv": ("<u2", "", 1), "en": ("|u1", "", 1), "ev": ("|u1", "d", 1)})
    sig, E = A("eg_sig"), {k: A("eg_" + k) for k in ("game", "ply", "w", "b")}
    kinds, first = np.unique(sig, return_index=True)
    for a, b in zip(first.tolist(), np.r_[first[1:], len(sig)].tolist()):
        c = {k: x[a:b] for k, x in E.items()}
        g, p = c["game"].astype(np.int64), c["ply"].astype(np.int64)
        m = np.minimum(n[g] - p, AHEAD)
        c["board"] = np.concatenate([half(boards_at(mv, off, g[x:x + 20000], p[x:x + 20000])) for x in range(0, b - a, 20000)])
        c["n"] = np.maximum(m, 0).astype(np.uint8)
        c["mv"], _, _ = moves(g, p, np.maximum(m, 0))
        k = np.clip(en[g] - (p - 1), 0, c["n"].astype(np.int64) + 1)  # the view of the first board, and of each one after
        c["en"], c["ev"] = k.astype(np.uint8), ev[gather(eo[g] + p - 1, k)]
        pool.add(t, c)
    pool.flush()
    index.update(ends_sig=(kinds, "s"), ends_at=t.index())
    say(f"endgames: {len(sig)}, {w.at / 1e6:.0f} MB")

    w.group("cards", text | {"wn": (A("wn").astype(np.uint32), "s"), "bn": (A("bn").astype(np.uint32), "s"), "op": (A("op").astype(np.uint32), "s")})
    w.group("base", {k: (A(k), "s") for k in ("band", "res", "we", "be", "n", "speed")} | {"evalfit": (A("evalfit"), "s")} | index)
    w.close(dict(meta, ahead=AHEAD, rows={"game": GAMES, "pos": POS}))
    say(f"written: {w.at / 1e6:.0f} MB, groups " + ", ".join(f"{k} {x['bytes'] / 1e6:.1f} MB" for k, x in w.groups.items()))


def half(mb):
    """64 piece codes (0-12) -> 32 bytes."""
    return mb[:, ::2] | mb[:, 1::2] << 4


def boards_at(mv, off, g, p):
    """The boards of games g before ply p."""
    from gamesdb import Moves
    m = Moves(mv[gather(off[g], p)], p)
    return m.play(np.arange(len(g)), p, 0)[0]


def puzzles(src, out, level=9, say=print):
    import json
    A = {f[:-4]: np.load(os.path.join(src, f)) for f in os.listdir(src) if f.endswith(".npy")}
    meta = json.load(open(os.path.join(src, "meta.json"), encoding="utf8"))
    w, pool, n, off = store.Writer(out, level), Pool(level), A["n"].astype(np.int64), A["off"].astype(np.int64)
    bytes_ = lambda a: a.view(np.uint8).reshape(len(a), -1)
    A["id"], A["game"] = bytes_(A["id"]), bytes_(A["game"])
    how = {"fine": "ds", "themes": "s", "planes": "s", "feat": "s", "plays": "s", "rating": "s", "opening": "s", "ply": "s", "move": "s", "pop": ""}
    cols = [k for k in A if k not in ("off", "mv", "info", "dir_key", "dir_start", "openings_txt", "openings_off")]
    t = w.table("rows", {k: (A[k].dtype.str, how.get(k, ""), A[k].shape[1] if A[k].ndim > 1 else 1) for k in cols} | {"mv": ("<u2", "", 1), "info": ("|u1", "", 1)})
    for a in range(0, len(n), PUZZLES):
        s = slice(a, min(len(n), a + PUZZLES))
        pool.add(t, {k: A[k][s] for k in cols} | {k: A[k][off[s.start]:off[s.stop]] for k in ("mv", "info")})
    pool.flush()
    say(f"rows: {w.at / 1e6:.0f} MB")
    w.group("moves", {"n": (A["n"], ""), "mv": (A["mv"], ""), "info": (A["info"], "")})
    w.group("filters", {k: (A[k], how.get(k, "")) for k in ("side", "themes", "opening", "rating", "pop", "plays")})
    w.group("base", {"dir_key": (A["dir_key"], "ds"), "dir_start": (A["dir_start"], "ds"), "rows_at": t.index(),
                     "openings_txt": (A["openings_txt"], ""), "openings_off": (A["openings_off"], "ds")})
    w.close(dict(meta, rows={"rows": PUZZLES}))
    say(f"written: {w.at / 1e6:.0f} MB, groups " + ", ".join(f"{k} {x['bytes'] / 1e6:.1f} MB" for k, x in w.groups.items()))
