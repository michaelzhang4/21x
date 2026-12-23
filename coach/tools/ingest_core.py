"""Replay thousands of games at once with numpy: SAN tokens in; moves, position hashes and structure segments out.

About 100 times faster than python-chess, which the tests use to check it (tests/test_games_core.py). Also defines the
keys the databases are indexed by, so the query side (gamesdb.py) and the ingest side can't disagree.
"""
import re

import chess
import numpy as np

U = np.uint64
M64 = (1 << 64) - 1


def bitidx(x):
    """Index of the single bit set in each uint64 (-1 for zero)."""
    return np.frexp(x.astype(np.float64))[1] - 1


# ---------------------------------------------------------------- position hash (fixed seed: it is stored on disk)


def _splitmix(x, n):
    out = []
    for _ in range(n):
        x = (x + 0x9E3779B97F4A7C15) & M64
        z = ((x ^ (x >> 30)) * 0xBF58476D1CE4E5B9) & M64
        z = ((z ^ (z >> 27)) * 0x94D049BB133111EB) & M64
        out.append(z ^ (z >> 31))
    return out


_r = _splitmix(21, 12 * 64 + 16 + 8 + 1)
Z = np.zeros((13, 64), U)  # piece codes: 0 empty, 1-6 white PNBRQK, 7-12 black
Z[1:] = np.array(_r[:768], dtype=U).reshape(12, 64)
ZC = np.array(_r[768:784], dtype=U)
ZE = np.array(_r[784:792] + [0], dtype=U)  # by file of a legal en passant capture; 8 = none
ZT = U(_r[792])


def board_hash(b):
    """The same key for a python-chess board: pieces, side to move, castling rights, legal en passant."""
    h = 0
    for sq, p in b.piece_map().items():
        h ^= int(Z[p.piece_type + (0 if p.color else 6), sq])
    cr = sum(v for v, sq in ((1, chess.H1), (2, chess.A1), (4, chess.H8), (8, chess.A8)) if b.clean_castling_rights() >> sq & 1)
    h ^= int(ZC[cr])
    if b.has_legal_en_passant():
        h ^= int(ZE[chess.square_file(b.ep_square)])
    return h if b.turn else h ^ int(ZT)


# ---------------------------------------------------------------- pawn skeletons, from strict to loose
def _files(*fs):
    return sum(1 << (r * 8 + f) for r in range(8) for f in fs)


A_FILE, H_FILE = _files(0), _files(7)
BG, CF, CE = _files(1, 2, 3, 4, 5, 6), _files(2, 3, 4, 5), _files(2, 3, 4)
LIGHT, DARK = 0x55AA55AA55AA55AA, 0xAA55AA55AA55AA55
LEVELS = ["exact", "edges", "wings", "centre", "type"]  # each is a coarser version of the one before
KEYS = 2  # stored with a database; 1 had c- to e-pawns as the last level


def _mix(a, b, salt):
    m = U(0xD6E8FEB86659FD93)
    x = (a ^ U(salt)) * U(0x9E3779B97F4A7C15)
    x = ((x ^ (x >> U(32))) + b) * m
    x = (x ^ (x >> U(29))) * m
    return x ^ (x >> U(32))


def skeleton_keys(w, b, version=KEYS):
    """Pawn bitboards -> five uint64 keys. exact: every pawn; edges: a2=a3, h2=h3, a7=a6, h7=h6; wings: b- to g-pawns
    exact, a- and h-pawns only present or not; centre: c- to f-pawns; type: the same, with d7=d6, f2=f3 and so on, which
    leaves the open files and the pawns that have reached the fourth rank."""
    w, b = np.atleast_1d(np.asarray(w, U)), np.atleast_1d(np.asarray(b, U))
    lo, hi = U(0x81 << 8), U(0x81 << 48)  # a2 h2, a7 h7
    we = (w & ~lo) | ((w & lo) << U(8))
    be = (b & ~hi) | ((b & hi) >> U(8))
    edge = np.zeros(len(w), U)
    for i, (x, f) in enumerate(((w, A_FILE), (w, H_FILE), (b, A_FILE), (b, H_FILE))):
        edge |= ((x & U(f)) != U(0)).astype(U) << U(i)  # ranks 1 and 8 never hold pawns, so bits 0-3 are free
    out = [_mix(w, b, 1), _mix(we, be, 2), _mix((w & U(BG)) | edge, b & U(BG), 3), _mix(w & U(CF), b & U(CF), 4)]
    if version == 1:
        return out + [_mix(w & U(CE), b & U(CE), 5)]
    r2, r7, up = U(0xFF << 8), U(0xFF << 48), U(8)
    home = lambda x: (x & ~r2 & ~r7) | (x & r2) << up | (x & r7) >> up
    return out + [_mix(home(w & U(CF)), home(b & U(CF)), 6)]


# ---------------------------------------------------------------- what else is on the board, in 24 bits
def features(bb, cr):
    """bb: n x 13 piece bitboards. Per side: knights(2) light bishop(1) dark bishop(1) rooks(2) queens(2); then the
    kings' wings (2 bits each: 0 centre d/e, 1 kingside f-h, 2 queenside a-c), then castling rights (4)."""
    pop = np.bitwise_count
    out = np.zeros(len(bb), np.uint32)
    for i, o in enumerate((0, 6)):
        x = np.minimum(pop(bb[:, 2 + o]), 3).astype(np.uint32)
        x |= ((bb[:, 3 + o] & U(LIGHT)) != U(0)).astype(np.uint32) << 2
        x |= ((bb[:, 3 + o] & U(DARK)) != U(0)).astype(np.uint32) << 3
        x |= np.minimum(pop(bb[:, 4 + o]), 3).astype(np.uint32) << 4
        x |= np.minimum(pop(bb[:, 5 + o]), 3).astype(np.uint32) << 6
        f = bitidx(bb[:, 6 + o]) & 7
        out |= x << (8 * i) | np.where(f >= 5, 1, np.where(f <= 2, 2, 0)).astype(np.uint32) << (16 + 2 * i)
    return out | cr.astype(np.uint32) << 20


def endgame(feat):
    """Which endgame it is, for boards with at most two pieces a side besides the kings: a code for the material, the same
    for same-coloured and opposite-coloured bishops of either colour; 0 for anything bigger."""
    out, count = np.zeros(len(feat), np.uint32), []
    for i in (0, 8):
        f = feat >> np.uint32(i)
        n, b, r, q = f & 3, (f >> 2 & 1) + (f >> 3 & 1), f >> 4 & 3, f >> 6 & 3
        out |= (n | b << 2 | r << 4 | q << 6).astype(np.uint32) << i
        count.append(n + b + r + q)
    one = ((feat >> 2 & 1) + (feat >> 3 & 1) == 1) & ((feat >> 10 & 1) + (feat >> 11 & 1) == 1)
    same = (feat >> 2 & 3) == (feat >> 10 & 3)
    out |= np.where(one, np.where(same, 1, 2), 0).astype(np.uint32) << 16 | np.uint32(1 << 18)
    return np.where((count[0] <= 2) & (count[1] <= 2), out, 0).astype(np.uint32)


def board_arrays(b):
    """A python-chess board as (1 x 13 bitboards, castling rights) for features()."""
    bb = np.zeros((1, 13), U)
    for o, c in ((0, chess.WHITE), (6, chess.BLACK)):
        for t in range(1, 7):
            bb[0, t + o] = int(b.pieces(t, c))
    cr = sum(v for v, sq in ((1, chess.H1), (2, chess.A1), (4, chess.H8), (8, chess.A8)) if b.clean_castling_rights() >> sq & 1)
    return bb, np.array([cr], np.uint8)


# ---------------------------------------------------------------- tables
KN = np.zeros(64, U)
KI = np.zeros(64, U)
ROOK = np.zeros(64, U)
BISH = np.zeros(64, U)
BETWEEN = np.zeros((64, 64), U)
BIT = np.array([1 << i for i in range(64)], dtype=U)


def _tables():
    kn, ki, rk, bs = [0] * 64, [0] * 64, [0] * 64, [0] * 64
    for s in range(64):
        f, r = s & 7, s >> 3
        for df, dr in ((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)):
            if 0 <= f + df < 8 and 0 <= r + dr < 8:
                kn[s] |= 1 << ((r + dr) * 8 + f + df)
        for df in (-1, 0, 1):
            for dr in (-1, 0, 1):
                if not df and not dr:
                    continue
                x, y, path = f + df, r + dr, 0
                if 0 <= x < 8 and 0 <= y < 8:
                    ki[s] |= 1 << (y * 8 + x)
                while 0 <= x < 8 and 0 <= y < 8:
                    t = y * 8 + x
                    BETWEEN[s, t] = path
                    path |= 1 << t
                    if df and dr:
                        bs[s] |= 1 << t
                    else:
                        rk[s] |= 1 << t
                    x, y = x + df, y + dr
    KN[:], KI[:], ROOK[:], BISH[:] = kn, ki, rk, bs


_tables()
ATT = np.stack([np.zeros(64, U), KN, BISH, ROOK, ROOK | BISH, KI])  # by piece type 0..5 = P N B R Q K
FMASK = np.array([sum(1 << (r * 8 + f) for r in range(8)) for f in range(8)] + [M64], dtype=U)
RMASK = np.array([0xFF << (8 * r) for r in range(8)] + [M64], dtype=U)
CRMASK = np.full(64, 15, np.uint8)  # castling rights kept when a square is left or entered: K=1 Q=2 k=4 q=8
for _sq, _m in ((0, 13), (4, 12), (7, 14), (56, 7), (60, 3), (63, 11)):
    CRMASK[_sq] = _m
START = np.zeros(64, np.uint8)
START[:8] = [4, 2, 3, 5, 6, 3, 2, 4]
START[8:16] = 1
START[48:56] = 7
START[56:] = START[:8] + 6
ONE, ZERO = U(1), U(0)

# ---------------------------------------------------------------- SAN tokens -> codes
SAN = re.compile(r"^([NBRQK])?([a-h])?([1-8])?(x)?([a-h])([1-8])(?:=?([NBRQ]))?$")
SKIP, END, BAD = -1, -2, -3
RESULTS = {"1-0": 1, "0-1": 1, "1/2-1/2": 1, "*": 1}


class Codes(dict):
    """token -> packed int: to | piece<<6 | file<<9 | rank<<13 | promotion<<17 | castling<<20 | capture<<22"""

    def __missing__(self, tok):
        t = tok.decode("latin1") if isinstance(tok, bytes) else tok
        self[tok] = v = self.make(t)
        return v

    @staticmethod
    def make(t):
        if t in RESULTS:
            return END
        if t[0].isdigit() and t.rstrip(".").isdigit() or t[0] in "$." or t in ("e.p.", "ep"):
            return SKIP
        t = t.lstrip("0123456789.").rstrip("+#!?") if t[0].isdigit() and not t.startswith("0-0") else t.rstrip("+#!?")
        if t in ("O-O", "0-0"):
            return 6 | 5 << 6 | 8 << 9 | 8 << 13 | 1 << 20
        if t in ("O-O-O", "0-0-0"):
            return 2 | 5 << 6 | 8 << 9 | 8 << 13 | 2 << 20
        m = SAN.match(t)
        if not m:
            return BAD
        p, f, r, x, tf, tr, pr = m.groups()
        return ((ord(tr) - 49) * 8 + ord(tf) - 97) | " NBRQK".index(p or " ") << 6 | (ord(f) - 97 if f else 8) << 9 \
            | (ord(r) - 49 if r else 8) << 13 | (" NBRQ".index(pr) if pr else 0) << 17 | (1 << 22 if x else 0)


CODES = Codes()


def slider_attacks(k, rq, bq, occ):
    """Is square k[i] attacked along lines by the rook-like rq[i] or bishop-like bq[i] sliders, given occupancy occ[i]?"""
    hit = np.zeros(len(k), bool)
    for lines, bb in ((ROOK, rq), (BISH, bq)):
        rem = lines[k] & bb
        while True:
            live = rem != ZERO
            if not live.any():
                break
            lsb = rem & (~rem + ONE)
            s = bitidx(lsb)
            hit |= live & ((BETWEEN[k, s] & occ) == ZERO)
            rem = rem ^ lsb
    return hit


class Batch:
    """n games from the initial position, longest first. step() plays one ply for the first k of them."""

    def __init__(self, n):
        self.n = n
        self.mb = np.tile(START, (n, 1))
        self.bb = np.zeros((n, 13), U)
        for pc in range(1, 13):
            self.bb[:, pc] = sum(1 << int(s) for s in np.nonzero(START == pc)[0])
        self.cr = np.full(n, 15, np.uint8)
        self.ep = np.full(n, 8, np.uint8)  # file of a legal en passant capture, else 8
        h = 0
        for s in range(64):
            h ^= int(Z[START[s], s])
        self.h = np.full(n, h, U)  # pieces only; turn, castling and ep are added when read
        self.rows = np.arange(n)
        self.bad = np.zeros(n, bool)

    def hash(self, k, ply):
        h = self.h[:k] ^ ZC[self.cr[:k]] ^ ZE[self.ep[:k]]
        return h ^ ZT if ply & 1 else h

    def resolve(self, c, ply):
        """SAN codes -> from-squares (and marks games whose move makes no sense)."""
        k, side = len(c), ply & 1
        to, pt = c & 63, (c >> 6) & 7
        ff, fr, kind = (c >> 9) & 15, (c >> 13) & 15, (c >> 20) & 3
        to = np.where((kind > 0) & (side == 1), to + 56, to)
        mb, bb, rows = self.mb[:k], self.bb[:k], self.rows[:k]
        frm = np.full(k, 4 + 56 * side, np.int64)  # castling: the king's square
        i = np.nonzero((pt == 0) & (kind == 0))[0]
        if len(i):
            d = -8 if side else 8
            t = to[i]
            cap = (c[i] >> 22) & 1
            f = np.where(ff[i] < 8, ff[i], t & 7)
            one = (t - d) & ~7 | f
            ok1 = mb[i, one & 63] == 1 + 6 * side
            two = (t - 2 * d) & 63
            frm[i] = np.where(ok1 | (cap == 1), one & 63, two)
        i = np.nonzero((pt > 0) & (kind == 0))[0]
        if len(i):
            t, p = to[i], pt[i]
            occ = np.bitwise_or.reduce(bb[i, 1:], axis=1)
            cand = ATT[p, t] & bb[i, 1 + p + 6 * side] & FMASK[ff[i]] & RMASK[fr[i]]
            best, cnt, rem = np.full(len(i), 0, np.int64), np.zeros(len(i), np.int64), cand
            while True:
                live = rem != ZERO
                if not live.any():
                    break
                lsb = rem & (~rem + ONE)
                s = bitidx(lsb)
                ok = live & ((BETWEEN[s, t] & occ) == ZERO)
                best = np.where(ok, s, best)
                cnt += ok
                rem = rem ^ lsb
            frm[i] = best
            for j in np.nonzero(cnt > 1)[0]:  # another piece could go there but is pinned
                frm[i[j]] = self._unpinned(i[j], int(p[j]), int(t[j]), side, int(cand[j]), int(occ[j]))
            self.bad[i[cnt == 0]] = True
        own = mb[rows, frm]
        self.bad[:k] |= own != 1 + pt + 6 * side
        return frm, to

    def _unpinned(self, g, p, t, side, cand, occ):
        o = 6 * (1 - side)
        ksq = int(self.bb[g, 6 + 6 * side]).bit_length() - 1
        tb = 1 << t
        rq = (int(self.bb[g, 4 + o]) | int(self.bb[g, 5 + o])) & ~tb
        bq = (int(self.bb[g, 3 + o]) | int(self.bb[g, 5 + o])) & ~tb
        for s in range(64):
            if cand >> s & 1 and not int(BETWEEN[s, t]) & occ:
                oc = (occ & ~(1 << s)) | tb
                if not slider_attacks(np.array([ksq]), np.array([rq], U), np.array([bq], U), np.array([oc], U))[0]:
                    return s
        return 0

    def step(self, frm, to, promo, ply, need_ep=True):
        """Play the moves; returns (piece type 1-6, captured type 0-6, castled?) for each."""
        k, side = len(frm), ply & 1
        mb, bb, rows, own = self.mb[:k], self.bb[:k], self.rows[:k], 6 * side
        pc = mb[rows, frm]
        cap = mb[rows, to]
        new = np.where(promo > 0, promo + 1 + own, pc).astype(np.uint8)
        fb, tb = BIT[frm], BIT[to]
        h = self.h[:k]
        h ^= Z[pc, frm] ^ Z[new, to] ^ Z[cap, to]
        mb[rows, frm] = 0
        mb[rows, to] = new
        bb[rows, cap] &= ~tb
        bb[rows, pc] &= ~fb
        bb[rows, new] |= tb
        typ = np.where(pc > 6, pc - 6, pc)
        ct = np.where(cap > 6, cap - 6, cap)
        pawn = pc == 1 + own
        i = np.nonzero(pawn & (cap == 0) & (((frm ^ to) & 7) != 0))[0]  # en passant
        if len(i):
            s = to[i] + (8 if side else -8)
            v = mb[i, s]
            h[i] ^= Z[v, s]
            bb[i, v] &= ~BIT[s]
            mb[i, s] = 0
            ct[i] = 1
        castled = (pc == 6 + own) & (np.abs(frm - to) == 2)
        i = np.nonzero(castled)[0]
        if len(i):
            short = to[i] > frm[i]
            rf = np.where(short, to[i] + 1, to[i] - 2)
            rt = np.where(short, to[i] - 1, to[i] + 1)
            r = 4 + own
            h[i] ^= Z[r, rf] ^ Z[r, rt]
            mb[i, rf] = 0
            mb[i, rt] = r
            bb[i, r] = (bb[i, r] & ~BIT[rf]) | BIT[rt]
        self.cr[:k] &= CRMASK[frm] & CRMASK[to]
        self.ep[:k] = 8
        if need_ep:
            i = np.nonzero(pawn & (np.abs(frm - to) == 16))[0]
            if len(i):
                self._ep(i, frm[i], to[i], side)
        return typ, ct, castled

    def _ep(self, i, frm, to, side):
        opp, own = 6 * (1 - side), 6 * side  # opp = the side that may capture
        mb, bb = self.mb, self.bb
        dest = (frm + to) >> 1
        for df in (-1, 1):
            f = (to & 7) + df
            j = np.nonzero((f >= 0) & (f < 8) & (mb[i, (to + df) & 63] == 1 + opp))[0]
            if not len(j):
                continue
            g, t, s, d = i[j], to[j], to[j] + df, dest[j]
            occ = np.bitwise_or.reduce(bb[g, 1:], axis=1)
            occ = (occ & ~BIT[s] & ~BIT[t]) | BIT[d]
            ksq = bitidx(bb[g, 6 + opp])
            pinned = slider_attacks(ksq, bb[g, 4 + own] | bb[g, 5 + own], bb[g, 3 + own] | bb[g, 5 + own], occ)
            ok = g[~pinned]
            self.ep[ok] = (t[~pinned] & 7).astype(np.uint8)


def replay(codes, lengths, hash_plies=40, seg_from=0):
    """codes: list of int arrays (one per game, moves only), any order. Returns a dict of flat arrays:
    n plies kept per game (0 if broken before move 5), moves, info, hashes (n x hash_plies+1), segments."""
    n = len(codes)
    order = np.argsort(-np.asarray(lengths), kind="stable")
    L = np.asarray(lengths)[order]
    maxl = int(L[0]) if n else 0
    M = np.zeros((n, maxl), np.int32)
    for r, g in enumerate(order):
        M[r, :L[r]] = codes[g]
    b = Batch(n)
    mv = np.zeros((n, maxl), np.uint16)
    info = np.zeros((n, maxl), np.uint8)
    H = np.zeros((n, hash_plies + 1), U)
    good = L.copy()
    seg = []

    def snap(rows, ply):
        bb = b.bb[rows]
        seg.append((rows, np.full(len(rows), ply, np.int32), bb[:, 1], bb[:, 7], features(bb, b.cr[rows])))

    snap(np.arange(n), 0)
    prev_feat = seg[0][4].copy()
    neg = -L
    for ply in range(maxl):
        k = int(np.searchsorted(neg, -ply, side="left"))  # games with more than `ply` moves
        if ply <= hash_plies:
            m = int(np.searchsorted(neg, -ply, side="right"))
            H[:m, ply] = b.hash(m, ply)
        c = M[:k, ply].astype(np.int64)
        was = b.bad[:k].copy()
        frm, to = b.resolve(c, ply)
        newbad = b.bad[:k] & ~was
        if newbad.any():
            good[:k][newbad] = ply
        dead = b.bad[:k]
        if dead.any():  # keep broken games still: a null move on their own square
            frm = np.where(dead, to, frm)
        promo = (c >> 17) & 7
        if dead.any():
            promo = np.where(dead, 0, promo)
            keep = {a: getattr(b, a)[:k][dead].copy() for a in ("mb", "bb", "cr", "h", "ep")}
        typ, ct, castled = b.step(frm, to, promo, ply, need_ep=ply < hash_plies)
        if dead.any():
            for a, v in keep.items():
                getattr(b, a)[:k][dead] = v
        mv[:k, ply] = frm | to << 6 | promo << 12
        info[:k, ply] = typ | ct << 3 | castled.astype(np.int64) << 6
        # a new segment whenever the pawns, the pieces on the board, the kings' wings or castling rights change
        i = np.nonzero(((typ == 1) | (ct > 0) | (typ == 6) | (typ == 4)) & ~dead)[0]
        if len(i):
            ft = features(b.bb[i], b.cr[i])
            ch = (typ[i] == 1) | (ct[i] == 1) | (ft != prev_feat[i])
            prev_feat[i] = ft
            j = i[ch]
            seg.append((j, np.full(len(j), ply + 1, np.int32), b.bb[j, 1], b.bb[j, 7], ft[ch]))
    if maxl <= hash_plies and n:
        m = int(np.searchsorted(neg, -maxl, side="right"))
        H[:m, maxl] = b.hash(m, maxl)
    inv = np.empty(n, np.int64)
    inv[order] = np.arange(n)
    r, p, w, bl, f = (np.concatenate([s[a] for s in seg]) for a in range(5))
    ok = (p <= good[r]) & (p >= seg_from)
    g = order[r[ok]]
    o = np.lexsort((p[ok], g))
    return {"n": good[inv], "mv": mv[inv], "info": info[inv], "H": H[inv],
            "seg_game": g[o], "seg_ply": p[ok][o], "seg_w": w[ok][o], "seg_b": bl[ok][o], "seg_feat": f[ok][o]}
