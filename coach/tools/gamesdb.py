"""Real games and puzzles: what happened in practice from a position, and from positions like it.

    coach/.venv/Scripts/python.exe coach/tools/gamesdb.py games "1.e4 c5 2.Nf3 g6"       (or: coach/ask games "...")

For the lesson compiler (all scores are percentages, 0-100, from `side`'s point of view; side is "white" or "black"):
    position_stats(fen, side="black")            {"club": {"n", "score", "expected"}, "strong": ..., "masters": ...}
    similar_stats(fen, side, query)              {"label", "n_with", "score_with", "expected_with", "n_without", ...} or None
    model_games(fen, side, query=None, limit=3)  [{"white", "black", "whiteElo", "blackElo", "year", "event", "result", "url"}]

The data is in coach/data/games-*/ and coach/data/puzzles-*/ (built by ingest.py and ingest_puzzles.py) and is only ever read:
any number of processes can do that at once, and a rebuilt database is picked up by the next call. It's on a hard disk, which
needs up to a tenth of a second for each place it has to go to. So everything one question needs lies together (ingest_pack.py
says how), and a query goes to between 4 and 15 places. Afterwards it's all in Windows's file cache.
"""
import argparse
import json
import os
import re
import sys
import textwrap
import threading
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
START = os.path.join(DATA, "start-files.txt")  # the files that the imports below read


def at_once(f, xs):
    """[f(x) for x in xs], for things that read the disk: it sorts requests itself when it has many."""
    if len(xs) < 2:
        return [f(x) for x in xs]
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(32) as ex:
        return list(ex.map(f, xs))


def _warm_up():
    """Loading numpy takes 90 small files. When they're no longer in memory (after a restart, or a big build), a busy hard disk
    needs 5 to 17 s for them one by one, as Python asks for them, but only 2 s for all of them together."""
    def get(p):
        t = time.perf_counter()
        with open(p, "rb") as f:
            f.read()
        return time.perf_counter() - t
    try:
        with open(START, encoding="utf8") as f:
            names = f.read().splitlines()
        if sorted(get(x) for x in names[::len(names) // 4 + 1])[1] > 0.004:  # from memory it's a tenth of a millisecond
            at_once(get, names)
    except (OSError, IndexError):
        return _note_files  # no list yet, or not today's files: make one after the imports


def _note_files():
    names = [getattr(getattr(m, "__spec__", None), "cached", None) or getattr(m, "__file__", None) or "" for m in list(sys.modules.values())]
    names = [x for x in names if "site-packages" in x and os.path.exists(x)]
    libs = os.path.join(os.path.dirname(os.path.dirname(np.__file__)), "numpy.libs")
    names += [os.path.join(libs, x) for x in (os.listdir(libs) if os.path.isdir(libs) else ())]
    try:
        with open(f"{START}.{os.getpid()}", "w", encoding="utf8") as f:
            f.write("\n".join(names))
        os.replace(f.name, START)
    except OSError:
        pass


_later = _warm_up()
import chess  # noqa: E402
import numpy as np  # noqa: E402

import ingest_core as core  # noqa: E402
import ingest_store as store  # noqa: E402

if _later:
    _later()
U = core.U
BANDS = ["club", "strong", "masters"]
BAND_TEXT = {"club": "club (online, both 1800-2500)", "strong": "strong (online, 2300+)", "masters": "masters (over the board, both 2200+)"}
SPEED = ["bullet", "blitz", "rapid", "classical"]
VALUE = np.array([0, 1, 3, 3, 5, 9, 0, 0], np.uint8)  # by piece type
TYPE = np.array([0, 1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6], np.uint8)  # piece codes -> types
WINDOW = 20      # plies in which a plan must be carried out: ten moves each
CAP = 60000      # games looked at per query; more are sampled evenly
ENOUGH = 300     # stop loosening the structure when this many games carried the plan out
SMALL = 30       # below this, a result means nothing


class NoData(Exception):
    """Something the person asking should read, not a crash."""


# ---------------------------------------------------------------- opening the files
KEEP = 40 << 20  # compressed bytes of blocks kept in memory: one question often leads to the next about the same structure
_open = {}


def _current(kind, cls):
    """The database in use. databases.json names the folders; it's looked at again each time, in case there's a newer one."""
    p = os.path.join(DATA, "databases.json")
    try:
        stamp = os.stat(p).st_mtime_ns
    except OSError:
        raise NoData(f"The databases aren't built yet (no {p}).") from None
    if kind not in _open or _open[kind][0] != stamp:
        for tries in range(3):  # a rebuild may be switching folders right now
            try:
                with open(p, encoding="utf8") as f:
                    name = json.load(f).get(kind)
                if not name:
                    raise NoData(f"The {kind} database isn't built yet.")
                folder = os.path.join(DATA, name)
                _open[kind] = (stamp, _open[kind][1] if kind in _open and _open[kind][1].folder == folder else cls(folder))
                break
            except OSError:
                if tries == 2:
                    raise
    return _open[kind][1]


class Database(store.Store):
    """What the two databases have in common."""

    def __init__(self, folder):
        super().__init__(folder)
        self._kept, self._lock = {}, threading.Lock()

    def text(self, table, i):
        a, b = getattr(self, table + "_off")[int(i):int(i) + 2]
        return getattr(self, table + "_txt")[a:b].tobytes().decode("utf8", "replace")

    def cached(self, table, i, j):
        """Blocks i .. j-1 of a table, from memory if they were needed a moment ago."""
        key = (table, i, j)
        with self._lock:
            x = self._kept.pop(key, None) or self.blocks(table, i, j)
            self._kept[key] = x  # the latest is last
            while len(self._kept) > 1 and sum(b.size for b in self._kept.values()) > KEEP:
                del self._kept[next(iter(self._kept))]
        return x

    def fetch(self, table, rows):
        """Bring in the blocks of these rows, each a read of its own, all at once."""
        size = self.meta["rows"][table]
        new = [i for i in dict.fromkeys(int(r) // size for r in rows) if (table, i, i + 1) not in self._kept]
        for i, x in zip(new, at_once(lambda i: self.blocks(table, i, i + 1), new)):
            with self._lock:
                self._kept[table, i, i + 1] = x

    def structures(self, board, level):
        """The structures (entries i .. j-1 of dir_key) whose pawns are like this board's at a level (0 = exact ... 4 = type),
        and the range of finer keys that fits (None: all of them)."""
        exact, edges, wings, centre, typ = (int(k[0]) for k in skeleton(board))
        find = lambda x: len(self.dir_key) if x > core.M64 else int(np.searchsorted(self.dir_key, U(x)))
        top = (typ & 0xFFFFFFFF) << 32
        if level == 4:
            return find(top), find(top + (1 << 32)), None
        i = find(top | centre & 0xFFFFFFFF)
        if i == len(self.dir_key) or int(self.dir_key[i]) != top | centre & 0xFFFFFFFF:
            return 0, 0, None
        if level == 3:
            return i, i + 1, None
        a, width = (wings & 0xFFFFFFFF) << 32, 1 << 32
        if level <= 1:
            a, width = a | (edges & 0xFFFF) << 16, 1 << 16
        if level == 0:
            a, width = a | exact & 0xFFFF, 1
        return i, i + 1, (a, a + width)


class Moves:
    """The moves of some games, laid end to end. Row i has n[i] of them, from ply first[i] of its game on, where the board was
    boards[i] (without these: from the start of the game). ev has en[i] winning chances for White (x2; 255 = unknown): after
    each ply, and with boards also before the first."""

    def __init__(self, mv, n, ev=None, en=None, first=None, boards=None, game=None):
        n = n.astype(np.int64)
        self.mv, self.n, self.at, self.ev, self.first, self.boards, self.game = mv, n, np.cumsum(n) - n, ev, first, boards, game
        if en is not None:
            self.en = en.astype(np.int64)
            self.eat = np.cumsum(self.en) - self.en

    def play(self, i, r, width):
        """Play the games in rows i up to ply r (one for each) and `width` plies further. Returns the boards at r (n x 64 piece
        codes), and two pairs (moves, info), n x plies: those before r, and those from r on; zeros where there's none.
        info is the piece that moves | the piece it takes << 3 | castling << 6."""
        n, before = len(i), r if self.first is None else r - self.first[i]
        have = np.minimum(self.n[i], before + width)
        pre = int(before.max()) if n else 0
        o = np.argsort(-have, kind="stable")  # longest first: the games still going on are always the first k
        have, stop, at = have[o], before[o], self.at[i[o]]
        ply = np.arange(pre + width)[:, None]
        mv = self.mv[np.where(ply < have, at + ply, 0)] if len(self.mv) else np.zeros((pre + width, n), np.uint16)
        mv[ply >= have] = 0
        info = np.zeros(mv.shape, np.uint8)
        mb = np.tile(core.START, (n, 1)) if self.boards is None else self.boards[i[o]]
        out, flat, base = np.empty_like(mb), mb.reshape(-1), np.arange(n) * 64
        due = np.argsort(stop, kind="stable")  # whose board is wanted after how many plies
        cut = np.searchsorted(stop[due], np.arange(pre + width + 2))
        going = np.searchsorted(-have, -np.arange(pre + width), "left")
        for t in range(pre + width + 1):
            if cut[t + 1] > cut[t]:
                out[due[cut[t]:cut[t + 1]]] = mb[due[cut[t]:cut[t + 1]]]
            k = int(going[t]) if t < pre + width else 0
            if not k:
                if t >= pre:
                    break
                continue
            x, b = mv[t, :k], base[:k]
            frm, to = (x & 63).astype(np.int64), (x >> 6 & 63).astype(np.int64)
            f, g = b + frm, b + to
            pc = flat[f]
            typ, cap = TYPE[pc], TYPE[flat[g]]
            passing = np.nonzero((typ == 1) & (cap == 0) & ((frm ^ to) & 7 != 0))[0]
            if len(passing):
                cap[passing] = 1
                flat[b[passing] + (frm[passing] & 56 | to[passing] & 7)] = 0
            jump = np.nonzero((typ == 6) & (np.abs(frm - to) == 2))[0]
            info[t, :k] = typ | cap << 3
            flat[f] = 0
            up = x >> 12 & 7
            flat[g] = np.where(up > 0, up + 1 + 6 * (pc > 6), pc) if up.any() else pc
            if len(jump):
                info[t, jump] |= 64
                y, short = g[jump], to[jump] > frm[jump]
                flat[y + np.where(short, 1, -2)] = 0
                flat[y + np.where(short, -1, 1)] = 4 + 6 * (pc[jump] > 6)
        back = np.empty(n, np.int64)
        back[o] = np.arange(n)
        boards = out[back]
        gone = (np.arange(pre)[:, None] < stop)
        past = tuple(np.ascontiguousarray(np.where(gone, v[:pre], 0)[:, back].T) for v in (mv, info))
        rows = stop + np.arange(width)[:, None]
        nxt = tuple(np.ascontiguousarray(np.take_along_axis(v, rows, 0)[:, back].T) for v in (mv, info))
        return boards, past, nxt

    def evals(self, i, ply):
        """The computer's winning chances for White (0-100, nan if not analysed) in rows i before a ply of each game."""
        out = np.full(len(i), np.nan)
        if self.ev is None or not len(self.ev):
            return out
        k = ply - 1 if self.first is None else ply - self.first[i]
        ok = (k >= 0) & (k < self.en[i])
        v = self.ev[self.eat[i[ok]] + k[ok]].astype(np.float64)
        out[ok] = np.where(v == 255, np.nan, v / 2)
        return out


class Found:
    """Some games, the ply at which each got where we're looking, and where its moves are: row[i] of src."""

    def __init__(self, g, r, src=None, row=None):
        self.g, self.r, self.src, self.row = g, r, src, row

    def __len__(self):
        return len(self.g)

    def __getitem__(self, k):
        return Found(self.g[k], self.r[k], self.src, None if self.row is None else self.row[k])

    def play(self, width, at=None):
        return self.src.play(self.row, self.r if at is None else at, width)

    def evals(self, ply):
        return self.src.evals(self.row, ply)


NONE = Found(np.zeros(0, np.int64), np.zeros(0, np.int64), Moves(np.zeros(0, np.uint16), np.zeros(0, np.int64)), np.zeros(0, np.int64))


class Games(Database):
    def __init__(self, folder):
        super().__init__(folder)
        fit = self.meta["expected"]
        self.adv = np.array([fit[b][0] for b in BANDS])
        self.scale = np.array([fit[b][1] for b in BANDS])

    def expected(self, g, white):
        """The score the ratings predict, White's first-move advantage included (both measured per band)."""
        b = self.band[g]
        d = self.we[g].astype(np.float64) - self.be[g] + self.adv[b]
        p = 1 / (1 + 10 ** (-d / self.scale[b]))
        return p if white else 1 - p

    def result(self, g, white):
        r = self.res[g] / 2.0
        return r if white else 1 - r

    def score(self, g, white):
        """{"n", "score", "expected", "margin"} for a set of games; margin is 95%."""
        n = len(g)
        if not n:
            return {"n": 0}
        r, e = self.result(g, white), self.expected(g, white)
        sd = float(np.std(r - e)) if n > 1 else 0.5
        return {"n": n, "score": round(float(r.mean()) * 100, 1), "expected": round(float(e.mean()) * 100, 1),
                "margin": round(196 * max(sd, 0.2) / n ** 0.5, 1)}

    # ---- exact positions
    def at(self, board):
        """(games, plies, moves played) for a position, by any move order."""
        h = U(core.board_hash(board))
        i, j = max(0, int(np.searchsorted(self.pos_top, h)) - 1), int(np.searchsorted(self.pos_top, h, "right"))
        b = self.cached("pos", i, max(i, j))
        k = b.hash == h
        return b.game[k].astype(np.int64), b.ply[k].astype(np.int64), b.mv[k]

    def locate(self, x, board, ahead):
        """Finds the moves, to some plies further on, of games that reached exactly this position."""
        i, j, _ = self.structures(board, 3)
        if j > i:  # they're with the other games of this structure, unless it's too early in the game
            src = self.moves_of("struct", i, j)
            row = np.minimum(np.searchsorted(src.game, x.g), len(src.game) - 1)
            if ((src.game[row] == x.g) & (src.n[row] >= np.minimum(self.n[x.g], x.r + ahead))).all():
                return Found(x.g, x.r, src, row)
        g, row = np.unique(x.g, return_inverse=True)
        return Found(x.g, x.r, self.whole(g), row)

    # ---- structures
    def size(self, board, level):
        """How many times games had pawns like these."""
        i, j, want = self.structures(board, level)
        if want is None:
            return int(self.dir_start[j]) - int(self.dir_start[i])
        lo, hi = self.fits(self.cached("struct", i, j), want)
        return hi - lo

    @staticmethod
    def fits(block, want):
        if want is None:
            return 0, len(block.ply)
        lo = int(np.searchsorted(block.fine, U(want[0])))
        return lo, int(np.searchsorted(block.fine, U(want[1]))) if want[1] <= core.M64 else len(block.fine)

    def moves_of(self, table, i, j):
        """The moves stored with blocks i .. j-1, as one Moves; row numbers count through them all."""
        b = self.cached(table, i, j)
        if "_moves" not in b.__dict__:
            ends = table == "ends"
            boards = np.stack([b.board & 15, b.board >> 4], axis=2).reshape(len(b.board), 64) if ends else None
            b.__dict__["_moves"] = Moves(b.mv, b.n, b.ev, b.en, b.ply.astype(np.int64) if ends else None, boards, b.game.astype(np.int64))
        return b.__dict__["_moves"]

    def matches(self, board, level, kings=True, turn=None, bands=None, stage=0):
        """The first moment each game has this structure with a similar board, one entry per game.
        stage: not before this ply, so that an opening position isn't compared with one a few moves less developed."""
        i, j, want = self.structures(board, level)
        if i == j:
            return NONE
        b = self.cached("struct", i, j)
        lo, hi = self.fits(b, want)
        f = int(core.features(*core.board_arrays(board))[0])
        ok = alike(b.feat[lo:hi], f, kings)
        ply = b.ply[lo:hi].astype(np.int64)
        turn = board.turn if turn is None else turn
        ply2 = np.maximum(ply, stage)
        ply2 += (ply2 & 1) != (0 if turn else 1)
        ok &= ply2 < ply + b.len[lo:hi]
        row = b.row
        if b.count > 1:  # rows count from 0 in each block
            each = b.lengths("n")
            row = row + np.repeat(np.cumsum(each) - each, b.lengths("ply"))
        row, ply2 = row[lo:hi][ok].astype(np.int64), ply2[ok]
        src = self.moves_of("struct", i, j)
        g = src.game[row]
        if bands:
            k = np.isin(self.band[g], [BANDS.index(x) for x in bands])
            g, ply2, row = g[k], ply2[k], row[k]
        o = np.lexsort((ply2, g))
        g, ply2, row = g[o], ply2[o], row[o]
        first = np.r_[True, g[1:] != g[:-1]] if len(g) else np.zeros(0, bool)
        return Found(g[first], ply2[first], src, row[first])

    # ---- whole games
    def whole(self, g):
        """The moves of these games (sorted, no repeats), from the blocks that hold every game in full. Gaps are read through
        when that's quicker than jumping over them."""
        size = self.meta["rows"]["game"]
        need = np.unique(g // size)
        run = np.cumsum(np.r_[0, self.game_at[need[1:]].astype(np.int64) - self.game_at[need[:-1] + 1].astype(np.int64) > 1 << 21])

        def get(x):
            mine = need[run == x]
            b = self.blocks("game", int(mine[0]), int(mine[-1]) + 1)
            return [b.get(k, (mine - mine[0]).tolist()) for k in ("mv", "ev", "en")]

        mv, ev, en = (np.concatenate(v) for v in zip(*at_once(get, range(int(run[-1]) + 1))))
        rows = (need[:, None] * size + np.arange(size)).ravel()
        rows = rows[rows < len(self.n)]
        every = Moves(mv, self.n[rows], ev, en)
        k = np.searchsorted(rows, g)
        every.at, every.n, every.eat, every.en, every.game = every.at[k], every.n[k], every.eat[k], every.en[k], g
        return every

    def one(self, g):
        """Everything about one game."""
        size, g = self.meta["rows"]["game"], int(g)
        b, k, lo = self.cached("game", g // size, g // size + 1), g % size, g - g % size
        n, en = self.n[lo:lo + size].astype(np.int64), b.en.astype(np.int64)
        a, e = int(n[:k].sum()), int(en[:k].sum())
        return {"date": int(b.date[k]), "event": int(b.event[k]), "round": int(b.round[k]), "id": b.id[k].tobytes().rstrip(b"\0").decode(),
                "mv": b.mv[a:a + int(n[k])], "ev": b.ev[e:e + int(en[k])]}

    def moves(self, g):
        return [chess.Move(m & 63, m >> 6 & 63, (m >> 12 & 7) + 1 if m >> 12 & 7 else None) for m in map(int, self.one(g)["mv"])]

    def chances(self, g, plies):
        """White's winning chances in one game before some plies (nan: not analysed)."""
        ev = self.one(g)["ev"]
        return np.array([ev[p - 1] / 2 if 0 < p <= len(ev) and ev[p - 1] != 255 else np.nan for p in plies])

    def url(self, g, ply=None, black=False):
        d = self.one(g)
        own = d["round"] == 0  # not a broadcast: Lichess's links were lichess.org/<id>, and are lichess.org/game/<id> since 2026
        u = f"game/{d['id']}" + "/black" * bool(black) if own else self.text("rounds", d["round"]) + "/" + d["id"]
        return "https://lichess.org/" + u + (f"#{ply}" if ply else "")

    def card(self, g):
        x = self.one(g)
        ev = re.sub(r"\s*[-|]\s*Round \d+$", "", self.text("events", x["event"])).replace('\\"', '"') if self.band[g] == 2 else ""
        if not ev:
            ev = f"Lichess rated {SPEED[int(self.speed[g]) & 3]}"
        return {"white": self.text("names", self.wn[g]), "black": self.text("names", self.bn[g]), "whiteElo": int(self.we[g]), "blackElo": int(self.be[g]),
                "year": x["date"] // 10000 or None, "event": ev, "result": ("0-1", "1/2-1/2", "1-0")[int(self.res[g])], "url": self.url(g)}

    def opening(self, g):
        eco, _, name = self.text("openings", self.op[g]).partition("|")
        return eco, name


def games_db():
    return _current("games", Games)


# ---------------------------------------------------------------- positions and what makes them alike
def skeleton(board):
    """The board's pawns as keys, strictest first."""
    return core.skeleton_keys([int(board.pieces(1, True))], [int(board.pieces(1, False))])


def _minors(f):
    return (f & 3) + (f >> 2 & 1) + (f >> 3 & 1)


def _balance(f):
    """Non-pawn material, White minus Black, in pawns."""
    side = lambda x: 3 * _minors(x) + 5 * (x >> 4 & 3) + 9 * (x >> 6 & 3)
    return side(f & 255) - side(f >> 8 & 255)


def alike(feat, want, kings=True):
    """Boards a player would call the same type of position: kings on the same wings, queens on or off alike, the same
    material balance, and at most one minor piece more or fewer on each side. `want` is a number or an array of one."""
    want = int(np.ravel(want)[0])
    f = np.arange(65536)  # decided once for every set of pieces there can be
    ok = ((f >> 6 & 3) > 0) == ((want >> 6 & 3) > 0)
    ok &= ((f >> 14 & 3) > 0) == ((want >> 14 & 3) > 0)
    ok &= _balance(f) == _balance(want)
    for sh in (0, 8):
        ok &= np.abs(_minors(f >> sh & 255) - _minors(want >> sh & 255)) <= 1
    out = ok[feat & 0xFFFF]
    if kings:
        out &= (feat >> 16 & 15) == (want >> 16 & 15)
    return out


LEVEL_TEXT = ["the same pawns", "the same pawns (a3/h3/...a6/...h6 ignored)", "the same b- to g-pawns (a- and h-pawns anywhere)",
              "the same centre (c- to f-pawns)", "the same type of centre (same open files and far-advanced pawns, c- to f-files)"]
WING = {0: "in the centre", 1: "on the kingside", 2: "on the queenside"}


def board_text(board, kings=True):
    f = int(core.features(*core.board_arrays(board))[0])
    w, b = f >> 16 & 3, f >> 18 & 3
    q = "queens on" if f >> 6 & 3 and f >> 14 & 3 else "queens off" if not (f >> 6 & 3 or f >> 14 & 3) else "one queen"
    k = "kings anywhere" if not kings else f"both kings {WING[w]}" if w == b else f"White's king {WING[w]}, Black's {WING[b]}"
    return f"{k}, {q}"


def flip(board):
    return board.mirror()


def is_endgame(board):
    """At most two pieces a side besides the kings."""
    return bool(core.endgame(core.features(*core.board_arrays(board)))[0])


def stage(board):
    """The ply from which another game counts as being at about the same stage: a move before this one, or move 12 at
    the latest, by when the pieces are out."""
    return max(0, min(board.ply() - 2, 23))


def stage_text(board):
    s = stage(board)
    return f"; from move {s // 2 + 1} on" if s >= 8 else ""


# ---------------------------------------------------------------- plans
PLAN = re.compile(r"^(push|piece|trade|sac|take|castle):(?:\.\.\.)?(?:([PNBRQK])?@?([a-h][1-8])?|(long|short|queenside|kingside))$", re.I)
PIECES = " PNBRQK"
NAMES = ["", "pawn", "knight", "bishop", "rook", "queen", "king"]
PLAN_HELP = "A plan is push:d5, piece:N@c4, trade:N@d4, trade:Q, sac:R@c3, take:P@d4 or castle:long; join with + for all of them."


def parse_plan(q):
    parts = []
    for t in re.split(r"[+\s]+", q.strip()):
        m = PLAN.match(t)
        if not m:
            raise NoData(f"'{t}' isn't a plan. {PLAN_HELP}")
        kind, p, sq, wing = m[1].lower(), m[2], m[3], m[4]
        piece = PIECES.index(p.upper()) if p else 0
        if kind == "castle":
            if not wing:
                raise NoData(f"'{t}': write castle:long or castle:short.")
            parts.append((kind, 0, 1 if wing.lower() in ("short", "kingside") else 2))
            continue
        if wing or (kind in ("push", "piece", "take") and not sq) or (kind in ("piece", "trade", "sac") and not piece):
            raise NoData(f"'{t}' isn't complete. {PLAN_HELP}")
        parts.append((kind, piece, chess.parse_square(sq) if sq else -1))
    return parts


def plan_text(q, white):
    out = []
    for kind, p, s in parse_plan(q):
        sq = "" if s < 0 else chess.square_name(s) if kind != "castle" else ""
        dots = "" if white else "..."
        out.append({"push": f"{dots}{sq}", "piece": f"{NAMES[p]} to {sq}", "trade": f"trade {NAMES[p]}s" + (f" on {sq}" if sq else ""),
                    "sac": f"give up a {NAMES[p]}" + (f" on {sq}" if sq else ""), "take": f"capture on {sq}" + (f" with a {NAMES[p]}" if p else ""),
                    "castle": "castle " + ("kingside" if s == 1 else "queenside")}[kind])
    return " and ".join(out)


def find_plan(parts, mv, info, own):
    """For each game (row), the column where the whole plan has been carried out and where its first part was played;
    `width` if it wasn't. own: columns where the plan's side moves."""
    n, w = mv.shape
    to, pt, cap = (mv >> 6 & 63).astype(np.uint8), info & 7, info >> 3 & 7
    end, start = np.zeros(n, np.int64), np.full(n, w, np.int64)

    def first(m):
        """The first column that's true in each row, or w."""
        out, i = np.full(n, w, np.int64), np.flatnonzero(m)
        r = i // w
        k = np.r_[True, r[1:] != r[:-1]] if len(i) else np.zeros(0, bool)
        out[r[k]] = i[k] - r[k] * w
        return out

    worth = VALUE[cap] if any(k in ("trade", "sac") for k, _, _ in parts) else None
    for kind, p, s in parts:
        begin = None
        at = (to == s) if s >= 0 and kind != "castle" else True
        if kind == "push":
            hit = first((own & (pt == 1)) & (cap == 0) & at)
        elif kind == "piece":
            hit = first(own & (pt == p) & at)
        elif kind == "take":
            hit = first(own & (cap > 0) & at & ((pt == p) if p else True))
        elif kind == "castle":
            hit = first(own & ((info & 64) > 0) & ((to & 7) == (6 if s == 1 else 2)))
        else:
            hit = np.full(n, w, np.int64)
            begin = np.full(n, w, np.int64)
            for gap in (3, 1):  # recaptured at once, or after an in-between move
                if w <= gap:
                    continue
                m = np.zeros((n, w), bool)
                a, b = slice(None, w - gap), slice(gap, None)
                m[:, a] = (cap[:, b] > 0) & (to[:, a] == to[:, b]) & (pt[:, a] > 0)
                if gap == 3:
                    m[:, a] &= (to[:, 1:w - 2] != to[:, a])
                here = (to == s) if s >= 0 else True
                if kind == "trade":
                    m &= (cap > 0) & here
                    m[:, a] &= (worth[:, a] == worth[:, b]) & ((cap[:, a] == p) | (cap[:, b] == p))
                else:  # sac: the piece goes there, takes something smaller (or nothing), and is taken
                    m &= own & (pt == p) & here & (worth < VALUE[p])
                    m[:, a] &= cap[:, b] == p
                    back = gap + 1  # not a sacrifice if something as big is won back on the square at once
                    if w > back:
                        m[:, :w - back] &= ~((to[:, back:] == to[:, :w - back]) & (worth[:, back:] >= VALUE[p]))
                f = first(m)
                hit = np.where(f + gap < np.where(hit < w, hit, w), f + gap, hit)
                begin = np.minimum(begin, f)
        end = np.maximum(end, hit)
        start = np.minimum(start, hit if begin is None else begin)
    end = np.minimum(end, w)
    return end, np.where(end < w, start, w)


def possible(parts, mb, white, rights=None):
    """Could the plan still be carried out from these boards (n x 64 codes)? rights: castling rights, if known; otherwise king
    and rook at home is taken as good enough."""
    o = 0 if white else 6
    ok = np.ones(len(mb), bool)
    for kind, p, s in parts:
        if kind == "push":
            files = mb[:, s & 7::8]  # that file, first rank to eighth
            r = s >> 3
            ok &= (files[:, :r] == 1).any(1) if white else (files[:, r + 1:] == 7).any(1)
            ok &= files[:, r] != 1 + o
        elif kind in ("piece", "sac"):
            have = mb == p + o
            if p == 3 and s >= 0:  # a bishop of that colour
                have &= np.array([(x + (x >> 3) + s + (s >> 3)) % 2 == 0 for x in range(64)])
            ok &= have.any(1)
            if kind == "piece":
                ok &= mb[:, s] != p + o
        elif kind == "trade":
            ok &= (mb == p).any(1) | (mb == p + 6).any(1)
        elif kind == "castle":
            home = 0 if white else 56
            here = (mb[:, home + 4] == 6 + o) & (mb[:, home + (7 if s == 1 else 0)] == 4 + o)
            ok &= here if rights is None else (rights >> ((0 if white else 2) + (0 if s == 1 else 1)) & 1) > 0
    return ok


# ---------------------------------------------------------------- what the compiler and the commands use
def as_board(x):
    if isinstance(x, chess.Board):
        return x
    try:
        import position  # the shared parser: moves, UCI or FEN, with helpful errors
        try:
            return position.parse_position(x).board
        except position.PositionError as e:
            raise NoData(str(e)) from None
    except ImportError:
        pass
    x = x.strip()
    if x.count("/") == 7:
        return chess.Board(x)
    b = chess.Board()
    for t in re.sub(r"\d+\.(\.\.)?|…", " ", x).split():
        try:
            b.push_san(t) if not re.fullmatch(r"[a-h][1-8][a-h][1-8][qrbn]?", t) else b.push_uci(t)
        except ValueError:
            raise NoData(f"'{t}' can't be played here: {b.fen()}") from None
    return b


def is_white(side):
    if isinstance(side, bool):
        return side
    return str(side).lower().startswith("w")


def position_stats(fen, side="black"):
    """Results of real games from exactly this position (any move order), from `side`'s point of view, by band."""
    db, b = games_db(), as_board(fen)
    g, _, _ = db.at(b)
    out = {}
    for i, name in enumerate(BANDS):
        s = db.score(g[db.band[g] == i], is_white(side))
        if s["n"]:
            out[name] = {k: s[k] for k in ("n", "score", "expected")}
    return out


def position_moves(board, side):
    """What was played from this position: [{"san", "uci", "n", "share", bands...}], most played first."""
    db = games_db()
    g, ply, mv = db.at(board)
    out, total = [], int((mv > 0).sum())
    for m in np.unique(mv[mv > 0]):
        k = mv == m
        move = chess.Move(int(m) & 63, int(m) >> 6 & 63, (int(m) >> 12 & 7) + 1 if int(m) >> 12 & 7 else None)
        if move not in board.legal_moves:
            continue
        d = {"san": board.san(move), "uci": move.uci(), "n": int(k.sum()), "share": round(100 * float(k.sum()) / max(1, total), 1)}
        for i, name in enumerate(BANDS):
            s = db.score(g[k & (db.band[g] == i)], is_white(side))
            if s["n"]:
                d[name] = s
        out.append(d)
    return sorted(out, key=lambda d: -d["n"])


_recent = {}


def alike_games(board, level, kings=True, bands=None, window=WINDOW, cap=CAP):
    """The games to compare at one structure level, one row each: when they got there, the board there, the moves before and
    after. The last few answers are kept: several plans are often asked about for one position."""
    db = games_db()
    key = (db.folder, board.fen(), level, kings, tuple(bands or ()), window, cap)
    if key not in _recent:
        x = db.matches(board, level, kings, bands=bands, stage=stage(board))
        found = len(x)
        if found > cap:
            x = x[np.linspace(0, found - 1, cap).astype(np.int64)]
        if found:
            mb, past, nxt = x.play(window)
            x = {"found": found, "games": x, "mb": mb, "past": past, "next": nxt}
        while len(_recent) >= 3:
            _recent.pop(next(iter(_recent)), None)
        _recent[key] = x if found else None
    return _recent[key]


def compare(board, white, parts, level, kings=True, bands=None, window=WINDOW, games=None):
    """Games of one structure level split by whether the plan was carried out within the window. None if there are none."""
    db = games_db()
    x = games or alike_games(board, level, kings, bands, window)
    if x is None:
        return None
    # leave out games where it had already happened, or where it can't happen from there
    pre = x["past"][0].shape[1]
    done, _ = find_plan(parts, *x["past"], ((np.arange(pre) & 1) == (0 if white else 1))[None, :])
    done = done < pre
    can = possible(parts, x["mb"], white)
    keep = can & ~done
    games = x["games"][keep]
    g, r = games.g, games.r
    mv, info = (v[keep] for v in x["next"])
    turn_col = (r[0] & 1) if len(r) else 0
    own = (((np.arange(window) + turn_col) & 1) == (0 if white else 1))[None, :]
    end, start = find_plan(parts, mv, info, own)
    did = end < window
    wait = int(np.median(end[did])) if did.any() else 0
    long_enough = db.n[g].astype(np.int64) >= r + wait + 1
    without = ~did & long_enough
    out = {"found": x["found"], "sampled": len(x["games"]), "already": int(done.sum()), "impossible": int((~can & ~done).sum()),
           "short": int((~did & ~long_enough).sum()), "games": games, "g": g, "r": r, "end": end, "start": start, "did": did, "without": without,
           "with_": db.score(g[did], white), "without_": db.score(g[without], white)}
    if did.any():
        out["when"] = [int(x) // 2 + 1 for x in np.percentile(end[did], [25, 50, 75])]
    return out


def verdict(a, b):
    """How much better the games with the plan went than those without, ratings taken out."""
    if not a["n"] or not b["n"]:
        return None
    d = (a["score"] - a["expected"]) - (b["score"] - b["expected"])
    m = (a["margin"] ** 2 + b["margin"] ** 2) ** 0.5
    if min(a["n"], b["n"]) < SMALL:
        t = "too few games to mean anything"
    elif abs(d) < m:
        t = "could be chance"
    else:
        t = "more than chance"
    return {"gain": round(d, 1), "margin": round(m, 1), "text": t}


def allowing(games, ply, white):
    """Results of games compared with what their ratings AND the engine's view just before a ply would lead you to expect;
    from analysed games only, and only from positions that were still a game (15-85%)."""
    if not len(games):
        return None
    db, e = games_db(), games.evals(ply)
    k = (e >= 15) & (e <= 85)
    g, e = games.g[k], e[k]
    if len(g) < SMALL:
        return None
    usual = db.evalfit[db.band[g], np.minimum((e / 2.5).astype(np.int64), 39)]
    d = db.result(g, True) - db.expected(g, True) - usual
    d = d if white else -d
    return {"n": len(g), "gain": round(100 * float(d.mean()), 1), "margin": round(196 * float(d.std()) / len(g) ** 0.5, 1)}


NOTE = ("'Did it' means the plan got carried out. That is often possible only because things were already going well, and games where "
        "the player wanted it but was stopped count as 'didn't', so this flatters a plan. Trust the engine for whether it's good here; "
        "use this to see that people do it, when, and how it tends to go.")


def similar(board, side, query, level=None, bands=None, window=WINDOW, stop=ENOUGH):
    """The comparison at each level, tightest first, until enough games carried the plan out. Returns (rows, chosen)."""
    white, parts = is_white(side), parse_plan(query)
    if not possible(parts, np.frombuffer(code_rows(board), np.uint8)[None, :], white, core.board_arrays(board)[1])[0]:
        raise NoData(f"'{query}' isn't possible for {'White' if white else 'Black'} from this position (no such piece or pawn, or it's already done).")
    rows, last, db = [], 0, games_db()
    for lv in ([level] if level is not None else range(5)):
        size = db.size(board, lv)
        if rows and size < 1.25 * last:  # nearly the same games again: nothing new to learn
            continue
        last = size
        c = compare(board, white, parts, lv, bands=bands, window=window)
        if c is None or not len(c["g"]):
            continue
        c.update(level=lv, kings=True, label=f"{LEVEL_TEXT[lv]}; {board_text(board)}" + stage_text(board))
        rows.append(c)
        if min(c["with_"]["n"], c["without_"]["n"]) >= stop:
            break
        if lv >= 2 and size >= db.size(board, 3) and min(c["with_"]["n"], c["without_"]["n"]) >= ENOUGH // 2:
            break  # the same centre is as loose as it should get unless there's next to nothing
    if level is None and (not rows or min(rows[-1]["with_"]["n"], rows[-1]["without_"]["n"]) < SMALL):
        c = compare(board, white, parts, 3, kings=False, bands=bands, window=window)
        if c is not None and len(c["g"]) and c["with_"]["n"] > (rows[-1]["with_"]["n"] if rows else 0):
            c.update(level=3, kings=False, label=f"{LEVEL_TEXT[3]}; {board_text(board, False)}" + stage_text(board))
            rows.append(c)
    if not rows:
        return [], None
    enough = [c for c in rows if min(c["with_"]["n"], c["without_"]["n"]) >= stop]
    return rows, enough[0] if enough else max(rows, key=lambda c: min(c["with_"]["n"], 10 ** 9 if not c["without_"]["n"] else c["without_"]["n"]))


def survey(board, side, bands=None, window=WINDOW, limit=16, level=None):
    """What `side` goes on to do in games with this structure: the commonest plans, how often each band carries them out, when,
    and how those games went against the others. Returns (level, number of games by band, plans) or None."""
    db, white, got = games_db(), is_white(side), None
    for lv in ([level] if level is not None else range(4)):  # the strictest level that has plenty of games
        x = alike_games(board, lv, bands=bands, window=window, cap=20000)
        got = (lv, x) if x is not None else got
        if x is not None and len(x["games"]) >= 2000:
            break
    if got is None:
        return None
    lv, x = got
    g, r = x["games"].g, x["games"].r
    mv, info = x["next"]
    own = ((np.arange(window) + (r[0] & 1)) & 1) == (0 if white else 1)
    a, i = mv[:, own].astype(np.int64), info[:, own].astype(np.int64)
    pt, cap = i & 7, i >> 3 & 7
    kind = np.where(i & 64, 3, np.where(pt > 1, 2, np.where(cap > 0, 1, 0)))
    code = np.where(pt > 0, kind << 9 | pt << 6 | a >> 6 & 63, -1)
    u = np.sort((np.arange(len(g))[:, None] << 11 | code)[code >= 0])
    u = u[np.r_[True, u[1:] != u[:-1]]]  # each game once for each plan
    count = np.bincount(u & 2047, minlength=2048)
    plans, sq = [], lambda s: chess.square_name(int(s))
    for c in np.argsort(-count, kind="stable")[:60].tolist():
        k, p, s = c >> 9, c >> 6 & 7, c & 63
        if count[c] >= max(SMALL, len(g) / 50) and not (k == 2 and p == 6):
            plans.append(("push:" + sq(s), "take:P@" + sq(s), f"piece:{PIECES[p]}@{sq(s)}", "castle:" + ("short" if s & 7 == 6 else "long"))[k])
    plans = plans[:limit]
    for what, pieces, least in (("trade", (2, 3, 4, 5), 25), ("sac", (2, 3, 4), 100)):
        for p in pieces:
            end, start = find_plan([(what, p, -1)], mv, info, own[None, :])
            k = np.nonzero(end < window)[0]
            on = np.bincount(mv[k, start[k]] >> 6 & 63, minlength=64)
            plans += [f"{what}:{PIECES[p]}@{sq(s)}" for s in np.argsort(-on, kind="stable")[:2] if on[s] >= max(SMALL, len(g) / least)]
    out = []
    for q in plans:
        c = compare(board, white, parse_plan(q), lv, window=window, games=x)
        if not c["did"].any():
            continue
        b, v = db.band[c["g"]], verdict(c["with_"], c["without_"])
        d = {"plan": q, "n": c["with_"]["n"], "when": c["when"][1], "share": {}, "gain": None}
        for j, name in enumerate(BANDS):
            if (b == j).sum() >= SMALL:
                d["share"][name] = round(100 * float(c["did"][b == j].mean()), 1)
        d["all"] = round(100 * float(c["did"].mean()), 1)
        if v and min(c["with_"]["n"], c["without_"]["n"]) >= SMALL:
            d.update(gain=v["gain"], margin=v["margin"], note=v["text"])
        out.append(d)
    return lv, dict(zip(BANDS, np.bincount(db.band[g], minlength=3).tolist())), sorted(out, key=lambda d: -d["all"])


def similar_stats(fen, side, query):
    """The compiler's version: one row, or None when there's nothing to compare."""
    try:
        rows, c = similar(as_board(fen), side, query)
    except NoData:
        return None
    if c is None or not c["with_"]["n"]:
        return None
    a, b = c["with_"], c["without_"]
    v = verdict(a, b)
    out = {"label": "Games with " + c["label"], "n_with": a["n"], "score_with": a["score"], "expected_with": a["expected"], "n_without": b["n"]}
    if b["n"]:
        out.update(score_without=b["score"], expected_without=b["expected"])
    if v:
        out.update(margin=v["margin"], note=v["text"])
    return out


# ---- model games
def strength(db, g):
    """For choosing games to learn from: both players' ratings, with over-the-board ratings put on the online scale."""
    e = np.minimum(db.we[g], db.be[g]).astype(np.float64) * 0.6 + np.maximum(db.we[g], db.be[g]) * 0.4
    sp = db.speed[g] & 3
    return e + np.where(db.band[g] == 2, 330, 0) + np.where(sp >= 2, 60, 0) - np.where(db.speed[g] & 128, 150, 0)


def models(board, side, query=None, limit=5, bands=None):
    """Wins by `side` in which the plan was carried out: from exactly this position first, then from its structure."""
    db, white = games_db(), is_white(side)
    parts = parse_plan(query) if query else None
    out, used = [], set()

    def take(x, how, far=0.0):
        k = db.res[x.g] == (2 if white else 0)
        if bands:
            k &= np.isin(db.band[x.g], [BANDS.index(b) for b in bands])
        k &= db.n[x.g] >= x.r + 8
        x, far = x[k], np.broadcast_to(far, len(k))[k]
        if len(x) > CAP:
            o = np.argsort(far - strength(db, x.g), kind="stable")[:CAP]
            x, far = x[o], far[o]
        w = 30
        if parts and len(x):
            x = x if x.src else db.locate(x, board, w)
            _, _, (mv, info) = x.play(w)
            own = (((np.arange(w) + (x.r[0] & 1)) & 1) == (0 if white else 1))[None, :]
            end, start = find_plan(parts, mv, info, own)
            k = end < w
            x, far, end, start = x[k], far[k], end[k], start[k]
        else:
            end = start = np.zeros(len(x), np.int64)
        g, r = x.g, x.r
        s = strength(db, g) - far - 4.0 * end  # sooner is easier to follow
        if parts and len(g):  # where the engine has looked, the plan should have been sound, and not just mopping up
            before, after = x.evals(r + start), x.evals(np.minimum(r + end + 1, db.n[g]))
            if not white:
                before, after = 100 - before, 100 - after
            s += np.where(np.isnan(before) | np.isnan(after), -40, np.where((before < 25) | (before > 80), -300, 0) + np.where(after < before - 6, -300, 60))
        for i in np.argsort(-s, kind="stable"):
            if len(out) >= limit:
                break
            gi = int(g[i])
            who = {db.text("names", db.wn[gi]), db.text("names", db.bn[gi])}
            key = (gi,)
            if key in used or sum(len(who & o["_who"]) > 0 for o in out) >= max(1, limit // 3):
                continue  # not five wins by the same player
            used.add(key)
            out.append(dict(_who=who, _g=gi, reached=how, ply=int(r[i]), plan_ply=int(r[i] + end[i]) if parts else None, plan_start=int(r[i] + start[i]) if parts else None))

    def looked_up():
        db.fetch("game", [d["_g"] for d in out])
        return [db.card(d["_g"]) | d for d in out]

    # (one side to move in all of them: the search for the plan counts on it)
    take(Found(*db.at(board)[:2]), "this exact position")
    if is_endgame(board):
        x, far = _endgames(db, board, board.turn, bands or BANDS)
        take(x, "the same material and similar pawns", far)
        return looked_up()
    for lv in (0, 1, 2, 3):
        if len(out) >= limit:
            break
        take(db.matches(board, lv, stage=stage(board)), LEVEL_TEXT[lv])
    return looked_up()


def model_games(fen, side, query=None, limit=3):
    keys = ("white", "black", "whiteElo", "blackElo", "year", "event", "result", "url")
    try:
        return [{k: d[k] for k in keys} for d in models(as_board(fen), side, query, limit)]
    except NoData:
        return []


def san_line(start, moves, n=None):
    """Numbered SAN from a board."""
    b, out = start.copy(stack=False), []
    for i, m in enumerate(moves[:n] if n else moves):
        out.append((f"{b.fullmove_number}." if b.turn else f"{b.fullmove_number}..." if i == 0 else "") + b.san(m))
        b.push(m)
    return " ".join(out)


def game_lines(db, d):
    """Adds the moves of a model game: all of them, and the part around the plan."""
    ms = db.moves(d["_g"])
    d["moves"] = san_line(chess.Board(), ms)
    b = chess.Board()
    for m in ms[:d["ply"]]:
        b.push(m)
    d["fen"] = b.fen()
    stop = (d["plan_ply"] if d["plan_ply"] is not None else d["ply"] + 10) + 8
    d["from_here"] = san_line(b, ms[d["ply"]:stop])
    d["last_move"] = (len(ms) + 1) // 2
    if d["plan_ply"] is not None:
        d["plan_move"] = d["plan_ply"] // 2 + 1
        ev = db.chances(d["_g"], (d["plan_start"], d["plan_ply"] + 1, min(len(ms), d["plan_ply"] + 11)))
        if not np.isnan(ev).any():
            d["white_chances"] = [round(float(x)) for x in ev]  # before the plan, after it, five moves later
    d["opening"] = " ".join(db.opening(d["_g"])).strip()
    return d


# ---------------------------------------------------------------- practice positions
def practice(board, side, query=None, limit=10, bands=None, level=None, both_colours=True):
    """Positions with this structure from strong games, just before the plan is carried out (without a plan: where the
    structure settled), best first and from different openings. Colours reversed are included. For an endgame (at most
    two pieces a side), the same material and the most similar pawns."""
    db, white = games_db(), is_white(side)
    parts0 = parse_plan(query) if query else None
    bands = bands or ["strong", "masters"]
    eg, rows = level is None and is_endgame(board), []
    for rev in ((False, True) if both_colours else (False,)):
        b, w = (flip(board), not white) if rev else (board, white)
        parts = [(k, p, s if k == "castle" or s < 0 else s ^ 56) for k, p, s in parts0] if parts0 and rev else parts0
        if level is None and is_endgame(b):
            found = [_endgames(db, b, w, bands)]
        else:
            found = []
            for lv in ([level] if level is not None else range(5)):
                x = db.matches(b, lv, bands=bands, turn=w, stage=0 if parts else stage(b))
                found.append((x, np.full(len(x), 60.0 * lv)))
                if len(x) > 3000:
                    break
        for x, far in found:
            k = db.res[x.g] != (0 if w else 2)  # not a loss for the side with the plan
            x, far = x[k], far[k]
            if len(x) > CAP:
                k = np.sort(np.argsort(far - strength(db, x.g), kind="stable")[:CAP])
                x, far = x[k], far[k]
            if not len(x):
                continue
            end = np.zeros(len(x), np.int64)
            p = x.r
            if parts:
                _, _, (mv, info) = x.play(24)
                own = ((np.arange(24) & 1) == 0)[None, :]
                end, start = find_plan(parts, mv, info, own)
                k = (end < 24) & (start % 2 == 0)  # begun by the side itself
                x, far, start, end, mv = x[k], far[k], start[k], end[k], mv[k]
                if not len(x):
                    continue
                if parts[0][0] in ("piece", "push"):  # a knight on its way through a5 to c4: ask before ...Na5
                    start = walk_back(mv, start)
                p = x.r + start
            g, r = x.g, x.r
            s = strength(db, g) - far - 3 * end + 40 * (db.res[g] == (2 if w else 0))
            before, after = x.evals(p), x.evals(np.minimum(r + end + 1, db.n[g]))
            if not w:
                before, after = 100 - before, 100 - after
            s += np.where(np.isnan(before) | np.isnan(after), -40, np.where((before < 25) | (before > 85), -400, 0) + np.where(after < before - 6, -400, 60))
            k = np.argsort(-s, kind="stable")[:600]
            rows.append((s[k], g[k], p[k], (r + end)[k], np.full(len(k), rev), x[k].play(0, p[k])[0]))
    if not rows:
        return []
    s, g, p, end, rev, mb = (np.concatenate(x) for x in zip(*rows))
    target = {r_: skeleton(flip(board) if r_ else board) for r_ in (False, True)}

    def nearness(w, b, rev):
        """How alike the pawns are at that moment (the structure may have changed since the game entered it): a level, or 9."""
        keys, out = core.skeleton_keys(w, b), np.full(len(rev), 9)
        for r_, t in target.items():
            for lv in range(4, -1, -1):
                out = np.where((rev == r_) & (keys[lv] == t[lv][0]), lv, out)
        return out

    pk = lambda m: np.packbits(m, axis=1, bitorder="little").view(np.uint64).ravel()
    near = nearness(pk(mb == 1), pk(mb == 7), rev)
    here = {code_rows(board), code_rows(flip(board))}
    order = np.argsort(-s, kind="stable")
    chosen, seen, per = [], set(), {}
    for rnd in (1, 2, 5):  # one from each opening first
        for i in order:
            if len(chosen) >= limit:
                break
            gi, fam, at = int(g[i]), db.opening(g[i])[1].split(",")[0], mb[i].tobytes()
            if gi in seen or per.get(fam, 0) >= rnd or at in here or (not eg and near[i] > (4 if level is None else level)):
                continue
            seen.add(gi), here.add(at), chosen.append(i)
            per[fam] = per.get(fam, 0) + 1
    db.fetch("game", g[chosen])
    out = []
    for i in chosen:
        gi, e = int(g[i]), int(end[i])
        ms, b, d = db.moves(gi), chess.Board(), db.card(gi)
        for m in ms[:p[i]]:
            b.push(m)
        like = LEVEL_TEXT[near[i]] if near[i] < 5 else "the same material"
        d.update(fen=b.fen(), side="white" if b.turn else "black", colours_reversed=bool(rev[i]), like=like, opening=" ".join(db.opening(gi)).strip(),
                 played=san_line(b, ms[p[i]:max(e + 5, p[i] + 6)]), plan_move=e // 2 + 1 if parts0 else None, url=db.url(gi, int(p[i]), not b.turn))
        ev = db.chances(gi, (int(p[i]), min(len(ms), e + 1 if parts0 else int(p[i]) + 6)))
        if not np.isnan(ev).any():
            d["chances"] = [round(float(x if b.turn else 100 - x)) for x in ev]
        out.append(d)
    return out


def _endgames(db, board, white, bands):
    """Games that reached the same kind of endgame, and how different their pawns are from the board's (in points)."""
    kind = core.endgame(core.features(*core.board_arrays(board)))[0]
    i = int(np.searchsorted(db.ends_sig, kind))
    if i == len(db.ends_sig) or db.ends_sig[i] != kind:
        return NONE, np.zeros(0)
    b, src = db.cached("ends", i, i + 1), db.moves_of("ends", i, i + 1)
    row = np.nonzero(np.isin(db.band[src.game], [BANDS.index(x) for x in bands]))[0]
    r = src.first[row]
    r = r + ((r & 1) != (0 if white else 1))
    row, r = row[r <= db.n[src.game[row]]], r[r <= db.n[src.game[row]]]
    pw, pb = (np.array([int(board.pieces(1, c))], U) for c in (True, False))
    far, w, b = np.zeros(len(row)), b.w[row], b.b[row]
    for files in (core._files(0, 1, 2), core._files(3, 4), core._files(5, 6, 7)):
        for x, y in ((w, pw), (b, pb)):
            far += 30.0 * np.abs(np.bitwise_count(x & U(files)).astype(np.int64) - np.bitwise_count(y & U(files)).astype(np.int64))
    for x, y in ((w, pw), (b, pb)):  # and pawns on other squares
        far += 6.0 * np.bitwise_count(x ^ y)
    return Found(src.game[row], r, src, row), far


def code_rows(board):
    mb = np.zeros(64, np.uint8)
    for sq, p in board.piece_map().items():
        mb[sq] = p.piece_type + (0 if p.color else 6)
    return mb.tobytes()


def walk_back(mv, start):
    """If the piece making the plan's move got there in steps (...Na5, then ...Nc4), the column of its first step."""
    n, w = mv.shape
    rows = np.arange(n)
    s = np.where(start < w, start, 0)
    for _ in range(2):  # at most two steps before
        frm, best = mv[rows, s] & 63, s
        for back in (4, 2):
            q = np.maximum(s - back, 0)
            best = np.where((s >= back) & (mv[rows, q] > 0) & ((mv[rows, q] >> 6 & 63) == frm), q, best)
        s = best
    return np.where(start < w, s, start)


# ---------------------------------------------------------------- puzzles
class Rows:
    """Some puzzles, columns as attributes: rows lo .. hi-1 of a block (or of the arrays with every puzzle)."""

    def __init__(self, src, lo, hi, first):
        self.src, self.lo, self.hi, self.first = src, lo, hi, first  # first: the number of row lo in the whole database

    def __getattr__(self, k):
        if k.startswith("_"):
            raise AttributeError(k)
        if k == "off":
            a = np.r_[0, np.cumsum(self.src.n.astype(np.int64))][self.lo:self.hi + 1]
        else:
            a = getattr(self.src, k)
            a = a if k in ("mv", "info") else a[self.lo:self.hi]
        self.__dict__[k] = a
        return a

    def __len__(self):
        return self.hi - self.lo

    def window(self, i, width):
        """Moves and info of the solutions in rows i."""
        k = np.arange(width)[None, :]
        n = self.n[i].astype(np.int64)[:, None]
        at = np.where(k < n, self.off[i][:, None] + k, 0)
        return np.where(k < n, self.mv[at], 0), np.where(k < n, self.info[at], 0)

    def board(self, i):
        b = chess.Board(None)
        pl = [int(x) for x in self.planes[i]]
        for sq in range(64):
            t = (pl[0] >> sq & 1) | (pl[1] >> sq & 1) << 1 | (pl[2] >> sq & 1) << 2
            if t:
                b.set_piece_at(sq, chess.Piece(t, not pl[3] >> sq & 1))
        b.turn = not self.side[i]
        cr = int(self.cr[i])
        b.castling_rights = sum(chess.BB_SQUARES[sq] for v, sq in ((1, chess.H1), (2, chess.A1), (4, chess.H8), (8, chess.A8)) if cr & v)
        if self.ep[i] < 8:
            b.ep_square = chess.square(int(self.ep[i]), 5 if b.turn else 2)
        b.fullmove_number = int(self.move[i])
        return b

    def solution(self, i):
        return [chess.Move(m & 63, m >> 6 & 63, (m >> 12 & 7) + 1 if m >> 12 & 7 else None) for m in map(int, self.mv[self.off[i]:self.off[i + 1]])]


class Puzzles(Database):
    def all(self):
        """Every puzzle, with the columns that filters and plans look at."""
        return Rows(self, 0, self.meta["puzzles"], 0)

    def rows(self, lo, hi):
        """Rows lo .. hi-1 with everything about them: one read."""
        size = self.meta["rows"]["rows"]
        i = lo // size
        return Rows(self.cached("rows", i, max(i, (hi + size - 1) // size)), lo - i * size, hi - i * size, lo)

    def like(self, board, level):
        """The puzzles with this board's pawns, at a level."""
        i, j, want = self.structures(board, level)
        lo, hi = int(self.dir_start[i]), int(self.dir_start[j])
        x = self.rows(lo, hi)
        if want is None or hi == lo:
            return x
        a, b = int(np.searchsorted(x.fine, U(want[0]))), int(np.searchsorted(x.fine, U(want[1]))) if want[1] <= core.M64 else hi - lo
        return Rows(x.src, x.lo + a, x.lo + b, lo + a)

    def themes_of(self, x):
        return [t for j, t in enumerate(self.meta["themes"]) if int(x[j >> 6]) >> (j & 63) & 1]


def puzzles_db():
    return _current("puzzles", Puzzles)


def words(x):
    return re.sub(r"[^a-z0-9]+", " ", x.lower().replace("'", "")).split()


def find_puzzles(like=None, side=None, themes=(), openings=(), rating=None, plan=None, limit=10, level=None, player="black"):
    """Puzzles that fit all the filters, best liked first; with `like`, the closest structures first."""
    db = puzzles_db()
    names = db.meta["themes"]
    masks = []
    for t in themes:
        i = [x.lower() for x in names].index(t.lower()) if t.lower() in [x.lower() for x in names] else -1
        if i < 0:
            close = [x for x in names if t.lower()[:5] in x.lower()] or names
            raise NoData(f"No theme '{t}'. " + ("Did you mean: " if close is not names else "Themes: ") + ", ".join(close))
        masks.append((i >> 6, U(1 << (i & 63))))
    ops = None
    if openings:
        off = db.openings_off
        blob = db.openings_txt.tobytes().decode("utf8", "replace").lower().replace("_", " ")
        table = [blob[a:b] for a, b in zip(off[:-1].tolist(), off[1:].tolist())]
        ops = np.zeros(len(table), bool)
        for o in openings:
            ops |= np.array([all(w in t for w in words(o)) and bool(t) for t in table])
        if not ops.any():
            raise NoData(f"No puzzle opening matches '{' / '.join(openings)}'. Tags look like 'Sicilian Defense Hyperaccelerated Dragon', 'Queens Gambit Declined Exchange Variation'.")
    parts0 = parse_plan(plan) if plan else None

    def narrow(t, i, solver, flipped):
        """Rows i of t -> those that pass every filter. solver: None, True (white) or False."""
        if solver is not None:
            i = i[t.side[i] == (0 if solver else 1)]
        for w, m in masks:
            i = i[(t.themes[i, w] & m) != U(0)]
        if ops is not None:
            i = i[ops[t.opening[i]]]
        if rating:
            i = i[(t.rating[i] >= rating[0]) & (t.rating[i] <= rating[1])]
        if parts0 and len(i):
            keep = []
            parts = [(k, p, s if k == "castle" or s < 0 or not flipped else s ^ 56) for k, p, s in parts0]
            for j in range(0, len(i), 100000):
                q = i[j:j + 100000]
                mv, info = t.window(q, max(2, int(t.n[q].max())))
                own = (np.arange(mv.shape[1]) % 2 == 0)[None, :]
                keep.append(q[find_plan(parts, mv, info, own)[0] < mv.shape[1]])
            i = np.concatenate(keep)
        return i

    def everything(t):
        for k, p, s in parts0 or ():  # solutions with the right piece on the plan's square: a fraction of them all
            if s >= 0 and k in ("push", "piece", "sac"):
                at = np.nonzero((t.mv & np.uint16(0xFC0)) == np.uint16(s << 6))[0]
                at = at[(t.info[at] & 7) == (p or 1)]
                i = np.searchsorted(t.off, at, "right") - 1
                return i[np.r_[True, i[1:] != i[:-1]]] if len(i) else i
        return np.arange(len(t))

    quality = lambda t, i: t.pop[i].astype(np.float64) + 4 * np.log10(t.plays[i].astype(np.float64) + 1)
    want = None if side is None else is_white(side)
    out, seen, per = [], set(), {}

    def take(t, i, how, rev):
        i = i[np.argsort(-quality(t, i), kind="stable")]
        if t.src is db:
            db.fetch("rows", i[:limit])
        for j in i:
            if len(out) >= limit:
                return
            op = int(t.opening[j])
            if like is not None and not openings and op and per.get(op, 0) >= max(2, limit // 4):
                continue
            x, j = (db.rows(int(j), int(j) + 1), 0) if t.src is db else (t, j)
            game = x.game[j].tobytes().rstrip(b"\0").decode()
            if game in seen:
                continue
            seen.add(game)
            per[op] = per.get(op, 0) + 1
            b, sol, pid = x.board(j), x.solution(j), x.id[j].tobytes().rstrip(b"\0").decode()
            out.append({"id": pid, "url": f"https://lichess.org/training/{pid}", "fen": b.fen(), "side": "white" if b.turn else "black", "rating": int(x.rating[j]),
                        "popularity": int(x.pop[j]), "plays": int(x.plays[j]), "themes": db.themes_of(x.themes[j]), "opening": db.text("openings", op).split(" ")[-1].replace("_", " "),
                        "solution": [m.uci() for m in sol], "solution_san": san_line(b, sol), "game": f"https://lichess.org/game/{game}#{int(x.ply[j])}", "like": how, "colours_reversed": rev})

    if like is None:
        t = db.all()
        i = narrow(t, everything(t), want, False)
        take(t, i, None, False)
        return out, len(i)
    board, me, total = as_board(like), is_white(player if side is None else side), 0
    boards = [(False, board, me)] + ([(True, flip(board), not me)] if side is None else [])
    for lv in ([level] if level is not None else range(5)):
        for kings in (True, False):
            for rev, b, solver in boards:
                t = db.like(b, lv)
                k = (t.feat >> 16 & 15) == (int(core.features(*core.board_arrays(b))[0]) >> 16 & 15)
                i = narrow(t, np.nonzero(k if kings else ~k)[0], solver, rev)
                total += len(i)
                take(t, i, LEVEL_TEXT[lv] + ("" if kings else ", but kings elsewhere"), rev)
        if len(out) >= limit:
            break
    return out, total


# ---------------------------------------------------------------- commands
def cmd_puzzles(a):
    rating = None
    if a.rating:
        m = re.fullmatch(r"(\d+)(?:\s*[-:]\s*(\d+))?", a.rating.strip())
        if not m:
            raise NoData("--rating looks like 1500-2200.")
        rating = (int(m[1]), int(m[2] or m[1])) if m[2] else (int(m[1]) - 100, int(m[1]) + 100)
    split = lambda xs: [y for x in xs or [] for y in x.split(",") if y.strip()]
    out, total = find_puzzles(a.like, a.side, [x.strip() for x in split(a.theme)], a.opening or [], rating, a.plan, a.limit, core.LEVELS.index(a.level) if a.level else None)
    t = [f"{total:,} puzzles fit; the best liked first." if not a.like else f"{total:,} puzzles looked at fit, the closest structures first."] if out else ["No puzzles fit. Loosen a filter (rating, theme, opening), or use --level centre."]
    for i, d in enumerate(out, 1):
        t.append(f"{i}. {d['fen']}   {d['side'].capitalize()} to move" + ("  [colours reversed]" if d["colours_reversed"] else ""))
        t.append(f"   Solution: {d['solution_san']}")
        t.append(f"   {d['url']}  rating {d['rating']}, popularity {d['popularity']}, {d['plays']:,} plays; {' '.join(d['themes'])}")
        t.append("   " + (f"{d['opening']}. " if d["opening"] else "") + (f"Alike: {d['like']}. " if d["like"] else "") + f"Game: {d['game']}")
    _print(a, out, "\n".join(t))


def _print(args, data, text):
    if getattr(args, "json", False):
        print(json.dumps(data, ensure_ascii=False, indent=1))
    else:
        print(text)


def when(d):
    return f"{d['event']}, {d['year']}" if d["year"] else d["event"]


def wrap(t, indent="  "):
    return textwrap.fill(t, 118, initial_indent=indent, subsequent_indent=indent)


def fmt(s):
    return f"{s['n']:>7,}  {s['score']:5.1f}%   {s['expected']:5.1f}%   {s['score'] - s['expected']:+5.1f} (±{s['margin']:.1f})" if s.get("n") else "      0"


def side_name(white):
    return "White" if white else "Black"


def cmd_games(a):
    db, b = games_db(), as_board(a.position)
    white = is_white(a.side)
    g, ply, mv = db.at(b)
    data = {"fen": b.fen(), "side": side_name(white).lower(), "bands": {}, "moves": position_moves(b, white)}
    for i, name in enumerate(BANDS):
        k = g[db.band[g] == i]
        if len(k):
            r = db.res[k]
            data["bands"][name] = dict(db.score(k, white), white=round(100 * float((r == 2).mean()), 1), draw=round(100 * float((r == 1).mean()), 1), black=round(100 * float((r == 0).mean()), 1))
    if not len(g):
        rows = [(lv, len(db.matches(b, lv))) for lv in range(4)]
        data["structure_games"] = {core.LEVELS[lv]: n for lv, n in rows}
        return _print(a, data, "No games with exactly this position. Games with a similar one: " + ", ".join(f"{n:,} with {LEVEL_TEXT[lv]}" for lv, n in rows) + ". Try `similar` or `model`.")
    out = [f"{len(g):,} games reached this position (any move order). {side_name(b.turn)} to move. Scores are {side_name(white)}'s.", "",
           f"{'':42s}  games   score  predicted  difference      White/draw/Black %"]
    for name, s in data["bands"].items():
        out.append(f"{BAND_TEXT[name]:42s}{fmt(s)}   {s['white']:.0f}/{s['draw']:.0f}/{s['black']:.0f}")
    out += ["", "Moves played, with each band's games, score, and (score minus what ratings predict):", f"{'':8s} share " + "".join(f"{n:>17s}{'':10s}" for n in data["bands"])]
    shown = data["moves"][:a.limit or 12]
    if not a.limit:  # by default, leave out what almost nobody plays
        shown = [m for i, m in enumerate(shown) if i < 3 or m["n"] >= max(3, len(g) / 1000)]
    for m in shown:
        cells = "".join(f"{m[n]['n']:>10,} {m[n]['score']:5.1f} ({m[n]['score'] - m[n]['expected']:+5.1f})" + ("*" if m[n]["n"] < SMALL else " ") if n in m else " " * 26 for n in data["bands"])
        out.append(f"{m['san']:8s}{m['share']:5.1f}% {cells}".rstrip())
    if len(data["moves"]) > len(shown):
        out.append(f"... and {len(data['moves']) - len(shown)} rarer moves (--limit 50 lists them)")
    if a.show:
        o = np.argsort(-strength(db, g), kind="stable")[:a.show]
        db.fetch("game", g[o])
        data["games"] = [dict(db.card(int(g[i])), url=db.url(int(g[i]), int(ply[i])), next=san_line(b, db.moves(int(g[i]))[int(ply[i]):], 12)) for i in o]
        out += ["", "The strongest of them:"]
        for d in data["games"]:
            out += [f"  {d['white']} ({d['whiteElo']}) - {d['black']} ({d['blackElo']})  {d['result']}  {when(d)}  {d['url']}", f"      {d['next']}"]
        out.append("")
    out.append("* fewer than 30 games: means nothing. 'Predicted' is what their ratings and the colour would give on average.")
    _print(a, data, "\n".join(out))


def cmd_survey(a):
    b = as_board(a.position)
    white = is_white(a.side)
    got = survey(b, white, a.band, 2 * a.within, level=core.LEVELS.index(a.level) if a.level else None)
    if got is None:
        return _print(a, {"plans": []}, "No games with a similar structure and board. Try --level centre, or a position a move or two earlier or later.")
    lv, n, plans = got
    label = f"{LEVEL_TEXT[lv]}; {board_text(b)}{stage_text(b)}"
    names = [k for k in BANDS if n[k] >= SMALL]
    out = [f"What {side_name(white)} does within {a.within} moves, in games with {label}.", "Games: " + ", ".join(f"{n[k]:,} {k}" for k in names) + ".", "",
           f"{'':14s}" + "".join(f"{k:>9s}" for k in names) + "   when   with it against without it, ratings taken out"]
    for d in plans:
        gain = "" if d["gain"] is None else f"{d['gain']:+5.1f} (±{d['margin']:.1f})" + (" *" if d["note"] == "more than chance" else "")
        out.append(f"{d['plan']:14s}" + "".join(f"{d['share'][k]:8.0f}%" if k in d["share"] else " " * 9 for k in names) + f"   +{d['when']:<4d} {gain}".rstrip())
    out += ["", wrap("The percentages are the share of games in which it was carried out (where it was still possible); 'when' is how many moves later, usually. "
                     "* more than chance, though in a list this long one or two get a star by luck. Look closer with --plan, which splits it by band, and check the plan here with `try` or `line`.", "")]
    _print(a, {"side": side_name(white).lower(), "label": label, "level": core.LEVELS[lv], "games": n, "plans": plans}, "\n".join(out))


def cmd_similar(a):
    if not a.plan:
        return cmd_survey(a)
    b = as_board(a.position)
    white = is_white(a.side)
    lv = core.LEVELS.index(a.level) if a.level else None
    rows, c = similar(b, white, a.plan, level=lv, bands=a.band, window=2 * a.within)
    if c is None:
        return _print(a, {"plan": a.plan, "chosen": None}, "No games with a similar structure and board. Try --level centre, or a position a move or two earlier or later.")
    db = games_db()
    did, wo, g = c["did"], c["without"], c["g"]
    v = verdict(c["with_"], c["without_"])
    data = {"plan": a.plan, "side": side_name(white).lower(), "label": c["label"], "level": core.LEVELS[c["level"]], "with": c["with_"], "without": c["without_"], "verdict": v,
            "when": c.get("when"), "found": c["found"], "sampled": c["sampled"], "left_out": {k: c[k] for k in ("already", "impossible", "short")},
            "levels": [{"level": core.LEVELS[r["level"]], "kings": r["kings"], "with": r["with_"], "without": r["without_"]} for r in rows], "bands": {}, "note": NOTE}
    for i, name in enumerate(BANDS):
        k = db.band[g] == i
        x, y = db.score(g[did & k], white), db.score(g[wo & k], white)
        if x["n"] or y["n"]:
            data["bands"][name] = {"with": x, "without": y, "verdict": verdict(x, y)}
    data["allowing"] = allowing(c["games"][did], (c["r"] + c["start"])[did], white)
    flip_ = lambda e: e if white else 100 - e
    e0, e1 = flip_(c["games"].evals(c["r"])), flip_(c["games"].evals(c["r"] + np.minimum(c["start"], db.n[g] - c["r"])))
    if (did & ~np.isnan(e0) & ~np.isnan(e1)).sum() >= SMALL and (wo & ~np.isnan(e0)).sum() >= SMALL:
        k = did & ~np.isnan(e0) & ~np.isnan(e1)
        data["engine"] = {"n_with": int(k.sum()), "start_with": round(float(e0[k].mean()), 1), "before_plan": round(float(e1[k].mean()), 1),
                          "n_without": int((wo & ~np.isnan(e0)).sum()), "start_without": round(float(e0[wo & ~np.isnan(e0)].mean()), 1)}
    out = [f"Plan for {side_name(white)}: {plan_text(a.plan, white)}, within {a.within} moves.", f"Compared: games with {c['label']}." + (f" {c['found']:,} games; an even sample of {CAP:,} was used." if c["found"] > CAP else ""), "",
           f"{'':12s}  games   score  predicted  difference", f"{'did it':12s}{fmt(c['with_'])}", f"{'did not':12s}{fmt(c['without_'])}"]
    if v:
        out.append(f"=> With the plan, {side_name(white)} did {abs(v['gain']):.1f} points {'better' if v['gain'] >= 0 else 'worse'} than without it, ratings taken out (±{v['margin']:.1f}): {v['text']}.")
    elif not c["with_"]["n"]:
        out.append("=> Nobody carried this plan out here within that time.")
    if c.get("when"):
        q = c["when"]
        out.append(f"When: usually {q[1]} move{'s' * (q[1] != 1)} later (half of them between {q[0]} and {q[2]}). {100 * c['with_']['n'] / max(1, len(g)):.0f}% of the games did it.")
    if len(data["bands"]) > 1:
        out.append("By band: " + "; ".join(f"{n} {d['with']['n']:,} did, {d['without']['n']:,} didn't" + (f", {d['verdict']['gain']:+.1f} (±{d['verdict']['margin']:.1f})" if d["verdict"] else "") for n, d in data["bands"].items()))
    if len(rows) > 1:
        out.append("Other levels: " + "; ".join(f"{LEVEL_TEXT[r['level']]}{'' if r['kings'] else ', kings anywhere'}: {r['with_']['n']:,} did, {r['without_']['n']:,} didn't" + (f", {verdict(r['with_'], r['without_'])['gain']:+.1f} (±{verdict(r['with_'], r['without_'])['margin']:.1f})" if verdict(r["with_"], r["without_"]) else "") for r in rows if r is not c))
    if "engine" in data:
        e = data["engine"]
        out.append(f"Were they better already? In the {e['n_with']:,} computer-analysed games with the plan, {side_name(white)}'s winning chances were {e['start_with']:.0f}% at the start "
                   f"({e['start_without']:.0f}% in games without it) and {e['before_plan']:.0f}% just before the plan.")
    if data["allowing"]:
        e = data["allowing"]
        out.append(f"Allowing for that: from where they stood just before the plan, those {e['n']:,} games went {abs(e['gain']):.1f} points {'better' if e['gain'] >= 0 else 'worse'} than such positions usually do "
                   f"(±{e['margin']:.1f}): {'could be chance' if abs(e['gain']) < e['margin'] else 'more than chance'}.")
    out.append(f"Left out: {c['already']:,} games where it had already happened, {c['impossible']:,} where it wasn't possible, {c['short']:,} that ended before it's usually played.")
    out += ["", wrap("Note: " + NOTE, "")]
    _print(a, data, "\n".join(out))


def cmd_model(a):
    b, db = as_board(a.position), games_db()
    white = is_white(a.side)
    ds = [game_lines(db, d) for d in models(b, white, a.plan, a.limit, a.band)]
    for d in ds:
        for k in [k for k in d if k.startswith("_")]:
            del d[k]
    if not ds:
        return _print(a, [], f"No wins by {side_name(white)} from this position or structure" + (f" with {plan_text(a.plan, white)}" if a.plan else "") + ".")
    out = []
    for i, d in enumerate(ds, 1):
        out.append(f"{i}. {d['white']} ({d['whiteElo']}) - {d['black']} ({d['blackElo']})  {d['result']}  {when(d)}")
        out.append(f"   {d['url']}#{d['ply']}   {d['opening']}")
        out.append(f"   Reached: {d['reached']}, move {d['ply'] // 2 + 1}" + (f"; plan carried out on move {d['plan_move']}" if a.plan else "") + f"; game lasted {d['last_move']} moves.")
        if "white_chances" in d:
            x = d["white_chances"] if white else [100 - v for v in d["white_chances"]]
            out.append(f"   {side_name(white)}'s winning chances (engine): {x[0]}% before the plan, {x[1]}% after it, {x[2]}% five moves later.")
        out.append(wrap(d["from_here"], "   "))
        if a.full:
            out.append(wrap("Whole game: " + d["moves"], "   "))
    _print(a, ds, "\n".join(out))


def cmd_positions(a):
    b = as_board(a.like)
    ds = practice(b, a.side, a.plan, a.limit, a.band, core.LEVELS.index(a.level) if a.level else None, not a.same_colours)
    out = []
    for i, d in enumerate(ds, 1):
        out.append(f"{i}. {d['fen']}   {d['side'].capitalize()} to move" + ("  [colours reversed]" if d["colours_reversed"] else ""))
        out.append(f"   {d['white']} ({d['whiteElo']}) - {d['black']} ({d['blackElo']}), {when(d)}, {d['result']}   {d['url']}")
        out.append(f"   {d['opening']}. Alike: {d['like']}." + (f" Winning chances (engine) for the side to move: {d['chances'][0]}% here, {d['chances'][1]}% after the plan." if "chances" in d else ""))
        out.append(f"   Played: {d['played']}")
    _print(a, ds, "\n".join(out) or "Nothing found. Try without --plan, or --level centre.")


def add_common(p, plan=True, position=True):
    if position:
        p.add_argument("position", help="moves, UCI moves or a FEN, quoted")
    p.add_argument("--side", choices=["black", "white"], default="black", help="whose point of view / whose plan (default black)")
    p.add_argument("--band", action="append", choices=BANDS, help="only these games (can be repeated)")
    if plan:
        p.add_argument("--plan", metavar="Q", help=PLAN_HELP)


def register(sub):
    """Add the database commands to an argparse subparsers object. Each sets func(args); a global --json is honoured."""
    p = sub.add_parser("games", help="that exact position in real games: results by band, moves played")
    add_common(p, plan=False)
    p.add_argument("--limit", type=int, help="moves listed (default: 12 at most, without the rarest)")
    p.add_argument("--show", type=int, default=0, metavar="N", help="also list the N strongest games, whoever won")
    p.set_defaults(func=run(cmd_games))
    p = sub.add_parser("model", help="good human games that reached it, or its structure")
    add_common(p)
    p.add_argument("--limit", type=int, default=5)
    p.add_argument("--full", action="store_true", help="print whole games")
    p.set_defaults(func=run(cmd_model))
    p = sub.add_parser("similar", help="games with the same structure: what people do (no --plan), or the plan against games without it")
    add_common(p)
    p.add_argument("--level", choices=core.LEVELS, help="how alike the pawns must be (default: as strict as there are games for)")
    p.add_argument("--within", type=int, choices=range(1, 17), metavar="MOVES", default=WINDOW // 2, help="moves in which the plan must happen (default 10, at most 16)")
    p.set_defaults(func=run(cmd_similar))
    p = sub.add_parser("positions", help="other real positions with that structure, for practice")
    p.add_argument("--like", required=True, metavar="POSITION")
    add_common(p, position=False)
    p.add_argument("--level", choices=core.LEVELS)
    p.add_argument("--same-colours", action="store_true", help="leave out positions with colours reversed")
    p.add_argument("--limit", type=int, default=10)
    p.set_defaults(func=run(cmd_positions))
    p = sub.add_parser("puzzles", help="Lichess puzzles by opening, theme, rating, structure or plan")
    p.add_argument("--opening", action="append", help="words of the opening's name: 'Accelerated Dragon', 'Maroczy' (can be repeated: any of them)")
    p.add_argument("--theme", action="append", help="fork, pin, rookEndgame, quietMove, ... (can be repeated: all of them)")
    p.add_argument("--side", choices=["black", "white"], help="who solves it")
    p.add_argument("--rating", help="1500-2200")
    p.add_argument("--like", metavar="POSITION", help="same pawn structure as this position; the player is Black unless --side says otherwise")
    p.add_argument("--plan", metavar="Q", help="the solution carries out this plan. " + PLAN_HELP)
    p.add_argument("--level", choices=core.LEVELS)
    p.add_argument("--limit", type=int, default=10)
    p.set_defaults(func=run(cmd_puzzles))
    for name in ("games", "model", "similar", "positions", "puzzles"):
        q = sub.choices[name]
        q.add_argument("--json", action="store_true", default=argparse.SUPPRESS, help="machine-readable output")
        q.set_defaults(fn=q.get_default("func"))  # ask.py calls it fn


def run(f):
    def g(a):
        try:
            return f(a)
        except NoData as e:
            if getattr(a, "json", False):
                print(json.dumps({"error": str(e)}))
            else:
                print(e)
            return 1
    return g


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf8")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--json", action="store_true")
    register(p.add_subparsers(dest="cmd", required=True))
    a = p.parse_args()
    sys.exit(a.func(a) or 0)


if __name__ == "__main__":
    main()
