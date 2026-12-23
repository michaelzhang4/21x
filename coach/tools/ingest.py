"""Build the games database (coach/data/games-*/) from downloaded PGN files. See gamesdb.py for what it answers.

    python -I coach/tools/ingest.py parse elite    <zip> ...          --out coach/data/chunks
    python -I coach/tools/ingest.py parse masters  <pgn.zst> ...      --out coach/data/chunks
    python -I coach/tools/ingest.py parse club     <part.zst>         --out coach/data/chunks
    python -I coach/tools/ingest.py build --chunks coach/data/chunks  [--name v1]

parse: PGN text -> compact chunks of the relevant games, human players only (one process per file, --jobs at a time).
build: all chunks -> a new database folder (ingest_build.py, ingest_pack.py), then coach/data/databases.json is switched to it.
"""
import argparse
import glob
import io
import json
import os
import re
import subprocess
import sys
import time
import zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # needed under -I

import numpy as np  # noqa: E402

import ingest_core as core  # noqa: E402

DATA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
BATCH = 16384
BANDS = ["club", "strong", "masters"]
HEAD = re.compile(rb'^\[(\w+) "((?:[^"\\]|\\.)*)"\]', re.M)
EVAL = re.compile(rb"\{[^}]*?\[%eval ([^\],]+)[^}]*\}")
COMMENT = re.compile(rb"\{[^}]*\}")
PAREN = re.compile(rb"\([^()]*\)")
FLAG = 1 << 26  # codes at or above this are evaluations of the position after the previous move
TITLES = ["", "GM", "IM", "FM", "CM", "NM", "WGM", "WIM", "WFM", "WCM", "WNM", "LM"]
RES = {b"1-0": 2, b"1/2-1/2": 1, b"0-1": 0}
SPEEDS = ["bullet", "blitz", "rapid", "classical"]


def low_priority(cpus=0xF00):
    """Idle priority and only the last four logical CPUs, so that the user's own work on this PC isn't slowed down."""
    if os.name == "nt":
        import ctypes
        k = ctypes.windll.kernel32
        k.GetCurrentProcess.restype = ctypes.c_void_p
        me = ctypes.c_void_p(k.GetCurrentProcess())
        k.SetPriorityClass(me, 0x40)
        k.SetProcessAffinityMask(me, ctypes.c_size_t(cpus))


def _make(self, tok):
    if tok[:1] == b"%":  # evaluation, kept as White's winning chances 0-200 (half points)
        t = tok[1:].decode()
        try:
            cp = (30000 if t[1:2] != "-" else -30000) if t[0] == "#" else float(t) * 100
            v = FLAG + int(round(200 / (1 + np.exp(-0.00368208 * max(-3000, min(3000, cp))))))
        except ValueError:
            v = core.SKIP
    else:
        v = core.Codes.make(tok.decode("latin1"))
    self[tok] = v
    return v


class Tokens(dict):
    __missing__ = _make


TOKENS = Tokens()


def text(b):
    try:
        return b.decode("utf8")
    except UnicodeDecodeError:
        return b.decode("latin1")


def games(stream, size=1 << 24):
    """Raw game texts (without the leading '[Event ') from a binary PGN stream."""
    rest = b""
    while True:
        d = stream.read(size)
        if not d:
            break
        parts = (rest + d).split(b"[Event ")
        rest = parts.pop()
        if len(parts) and not parts[0].strip():
            parts = parts[1:]
        yield parts
        rest = b"[Event " + rest
    if rest.strip():
        yield [rest[7:]]


class Slice(io.RawIOBase):
    """Bytes start..end of a file."""

    def __init__(self, path, start, end):
        self.f, self.left = open(path, "rb"), end - start
        self.f.seek(start)

    def readable(self):
        return True

    def readinto(self, b):
        d = self.f.read(min(len(b), self.left))
        b[:len(d)] = d
        self.left -= len(d)
        return len(d)


def frames(path, part, parts):
    """Lichess dumps are many independent zstd frames, so several processes can each take a share of one file."""
    size = os.path.getsize(path)
    magic, cut = b"\x28\xb5\x2f\xfd", []
    with open(path, "rb") as f:
        for i in (part, part + 1):
            at = size * i // parts
            if at in (0, size):
                cut.append(at)
                continue
            f.seek(at)
            cut.append(at + f.read(1 << 25).index(magic))
    return Slice(path, *cut)


def open_pgn(path, part=0, parts=1):
    if path.endswith(".zip"):
        z = zipfile.ZipFile(path)
        return z.open(max(z.infolist(), key=lambda i: i.file_size))
    import zstandard
    src = open(path, "rb") if parts == 1 else frames(path, part, parts)
    return zstandard.ZstdDecompressor(max_window_size=2 ** 31).stream_reader(src, read_across_frames=True)


def speed(tc):
    """Lichess's own classes: base + 40 increments."""
    try:
        base, inc = tc.split(b"+")
        s = int(base) + 40 * int(inc)
    except ValueError:
        return None
    return 0 if s < 180 else 1 if s < 480 else 2 if s < 1500 else 3


OTB = re.compile(rb"^\W*(\d+)\s*(?:min\w*|m|')?\s*\+\s*(\d+)")


def otb_speed(h):
    """Broadcast time controls come as 90+30, 5400+30, 90min + 30sec ... or not at all; then the event's name must do."""
    name = (h.get(b"BroadcastName", b"") + b" " + h.get(b"Event", b"")).lower()
    m = OTB.match(h.get(b"TimeControl", b""))
    if b"bullet" in name:
        return 0
    if m:
        a, b = int(m[1]), int(m[2])
        s = (a if a > 150 else a * 60) + 40 * b
        return 1 if s < 480 else 2 if s < 1800 else 3
    return 1 if b"blitz" in name or b"titled" in name else 2 if b"rapid" in name else 3


ELOS = re.compile(rb'\[Result "([^"]+)"\][^{]*?\[WhiteElo "(\d+)"\]\n\[BlackElo "(\d+)"\]')
# openings that seldom lead to the player's structures (1.e4 e5, most of the French, Najdorf, Indian defences, Dutch, ...):
# from the big monthly dump only one in twelve is looked at, for endgames and variety
RARE = re.compile(rb'\[ECO "(?:C0[03-6]|C1|C[2-9]|B0[1-57-9]|B1[015-9]|B[4-6]|D[7-9]|E[1-9]|A[4-9])')


def count(stats, band, r, w, b):
    """Every rated game seen counts towards what ratings predict, whatever its opening."""
    d = max(-800, min(800, w - b)) // 25 + 32
    stats[band, d, 0] += 1
    stats[band, d, 1] += r / 2
    stats[band, d, 2] += w - b


def keep_header(kind, g, stats, chance=1.0):
    """Quick checks on the raw header. Returns the parsed header or None."""
    if kind == "club":
        if g[:12] == b'"Rated Bulle' or g[:12] == b'"Rated Ultra' or b" bullet " in g[:60]:
            return None
        m = ELOS.search(g, 0, 900)
        if not m:
            return None
        r, w, b = RES.get(m[1]), int(m[2]), int(m[3])
        if r is None or not (1800 <= w and 1800 <= b) or max(w, b) > 2500 and min(w, b) < 2300:
            return None
        count(stats, 0 if max(w, b) <= 2500 else 1, r, w, b)
        if chance > 1 / 12 and RARE.search(g, 0, 900):
            return None
    i = g.find(b"\n\n")
    if i < 0:
        i = g.find(b"\r\n\r\n")
        if i < 0:
            return None
    h = dict(HEAD.findall(b"[Event " + g[:i]))
    r = RES.get(h.get(b"Result"))
    if r is None or b"FEN" in h or h.get(b"Variant", b"Standard") not in (b"Standard", b"Rated", b""):
        return None
    if h.get(b"WhiteTitle") == b"BOT" or h.get(b"BlackTitle") == b"BOT":
        return None
    try:
        w, b = int(h.get(b"WhiteElo", b"0")), int(h.get(b"BlackElo", b"0"))
    except ValueError:
        return None
    sp = speed(h.get(b"TimeControl", b"")) if kind != "masters" else otb_speed(h)
    if sp is None or sp == 0 or h.get(b"Termination") in (b"Abandoned", b"Rules infraction", b"Unterminated"):
        return None
    lo, hi = min(w, b), max(w, b)
    if kind == "masters":
        if lo < 2200 or hi > 2900:
            return None
        band = 2
    elif kind == "elite":
        band = 1
    elif hi <= 2500:
        band = 0
    elif lo >= 2300:
        band = 1
    else:
        return None
    if kind != "club":
        count(stats, band, r, w, b)
    return h, i, r, w, b, band, sp | (128 if h.get(b"Termination", b"").lower() in (b"time forfeit", b"timeout") else 0)


def movetext(t):
    ev = b"%eval" in t
    if ev:
        t = EVAL.sub(rb" %\1 ", t)
    if b"{" in t:
        t = COMMENT.sub(b" ", t)
    while b"(" in t:
        t, k = PAREN.subn(b" ", t)
        if not k:
            break
    return t, ev


class Relevant:
    """Is a game worth keeping? Its structures are ones the player meets (reach.json), or its opening is."""

    def __init__(self, path):
        import chess
        self.keys = [set(), set()]
        for p in json.load(open(path))["positions"] if os.path.exists(path) else []:
            b = chess.Board(p["fen"])
            ply = 2 * b.fullmove_number - 1
            k = core.skeleton_keys([int(b.pieces(1, True))], [int(b.pieces(1, False))])
            if ply >= 7:
                self.keys[0].add(int(k[2][0]))  # same b- to g-pawns
        self.arr = np.array(sorted(self.keys[0]), core.U)

    def __call__(self, out, n):
        g, ply, w, b = out["seg_game"], out["seg_ply"], out["seg_w"], out["seg_b"]
        keep = np.zeros(n, bool)
        k = core.skeleton_keys(w, b)[2]
        i = np.searchsorted(self.arr, k)
        hit = (i < len(self.arr)) & (self.arr[np.minimum(i, len(self.arr) - 1)] == k) & (ply >= 8) & (ply <= 40) if len(self.arr) else np.zeros(len(g), bool)
        keep[g[hit]] = True
        bit = lambda x, s: (x >> core.U(s)) & core.U(1) == core.U(1)
        early = (ply <= 18)
        # Black: ...g6 with the c-pawn on c5 or traded, White not in a King's Indian / Gruenfeld (d4 and c4 with ...d6/...d5)
        c_file = core.U(core._files(2))
        dragon = bit(b, 46) & ~bit(b, 50) & (bit(b, 34) | (b & c_file == core.U(0)) | bit(b, 42) & ~bit(w, 27))
        # Black: ...d5 with ...e6 or ...c5 against d4 (not the French or Caro-Kann: those count if their structure is shared)
        qgd = bit(b, 35) & bit(w, 27) & (bit(b, 44) | bit(b, 34)) & ~bit(w, 28) & ~bit(w, 36)
        keep[g[early & (ply >= 4) & (dragon | qgd)]] = True
        return keep


def parse(kind, path, out, limit=0, sample=0.12, everything=False, part=0, parts=1):
    """One PGN file -> chunk files."""
    low_priority()
    t0, name = time.time(), re.sub(r"\W+", "-", os.path.basename(path).replace(".pgn.zst", "").replace(".zip", ""))
    if kind == "club":
        name = "club-" + os.path.basename(os.path.dirname(os.path.abspath(path))) + (f"-{part + 1}of{parts}" if parts > 1 else "")
    if glob.glob(os.path.join(out, name + ".done")):
        print(name, "already done", flush=True)
        return
    os.makedirs(out, exist_ok=True)
    rel = Relevant(os.path.join(DATA, "reach.json"))
    stats = np.zeros((3, 65, 3))
    rng = np.random.default_rng(7)
    seen = passed = kept = nchunk = broken = 0
    buf = []

    def flush():
        nonlocal buf, kept, nchunk, broken
        if not buf:
            return
        codes, lens, evs = [], [], []
        for h, t, *_ in buf:
            t, ev = movetext(t)
            a = np.array([TOKENS[x] for x in t.split()], np.int64)
            mv = (a >= 0) & (a < FLAG)
            stop = np.nonzero(a == core.BAD)[0]
            if len(stop):
                a, mv = a[:stop[0]], mv[:stop[0]]
            if ev:
                e = np.nonzero(a >= FLAG)[0]
                at = np.cumsum(mv)[e] - 1
                m = int(mv.sum())
                v = np.full(m, 255, np.uint8)
                ok = (at >= 0) & (at < m)
                v[at[ok]] = a[e[ok]] - FLAG
                evs.append(v if m and (v != 255).mean() > 0.5 else None)
            else:
                evs.append(None)
            codes.append(a[mv][:400])
            lens.append(min(400, int(mv.sum())))
        r = core.replay(codes, lens)
        n = len(buf)
        good = r["n"]
        broken += int((good < np.array(lens)).sum())
        ok = (good >= 10) & (good == np.array(lens))
        k = np.ones(n, bool) if everything else rel(r, n) | (rng.random(n) < sample)
        k &= ok
        ids = np.nonzero(k)[0]
        if len(ids):
            new = np.full(n, -1, np.int64)
            new[ids] = np.arange(len(ids))
            ln = good[ids]
            mask = np.arange(r["mv"].shape[1])[None, :] < ln[:, None]
            s = k[r["seg_game"]]
            hd = [buf[i][0] for i in ids]
            g = lambda a: b"\n".join(x.get(a, b"").replace(b"\n", b" ") for x in hd)
            tt = lambda a: np.array([TITLES.index(x) if x in TITLES else 0 for x in (h.get(a, b"").decode("latin1") for h in hd)], np.uint8)
            site = "GameURL" if kind == "masters" else "Site" if kind == "club" else "LichessURL"
            ev = [evs[i][:good[i]] if evs[i] is not None else None for i in ids]
            hv = r["H"][ids]
            hm = np.arange(hv.shape[1])[None, :] <= ln[:, None]
            np.savez(os.path.join(out, f"{name}-{nchunk:04d}.tmp.npz"),
                     n=ln.astype(np.uint16), mv=r["mv"][ids][mask], info=r["info"][ids][mask],
                     hn=hm.sum(1).astype(np.uint8), H=hv[hm],
                     seg_game=new[r["seg_game"][s]].astype(np.uint32), seg_ply=r["seg_ply"][s].astype(np.uint16),
                     seg_w=r["seg_w"][s], seg_b=r["seg_b"][s], seg_feat=r["seg_feat"][s],
                     res=np.array([buf[i][2] for i in ids], np.uint8), we=np.array([buf[i][3] for i in ids], np.uint16),
                     be=np.array([buf[i][4] for i in ids], np.uint16), band=np.array([buf[i][5] for i in ids], np.uint8),
                     speed=np.array([buf[i][6] for i in ids], np.uint8), wt=tt(b"WhiteTitle"), bt=tt(b"BlackTitle"),
                     date=np.array([int(re.sub(rb"\D", b"", h.get(b"UTCDate", b"") if kind != "masters" else h.get(b"Date", h.get(b"UTCDate", b"")))[:8] or 0) for h in hd], np.uint32),
                     evn=np.array([0 if e is None else len(e) for e in ev], np.uint16),
                     ev=np.concatenate([e for e in ev if e is not None] or [np.zeros(0, np.uint8)]),
                     white=np.bytes_(g(b"White")), black=np.bytes_(g(b"Black")), opening=np.bytes_(g(b"Opening")), eco=np.bytes_(g(b"ECO")),
                     event=np.bytes_(g(b"BroadcastName") if kind == "masters" else b""), event2=np.bytes_(g(b"Event") if kind == "masters" else b""),
                     url=np.bytes_(g(site.encode())))
            os.replace(os.path.join(out, f"{name}-{nchunk:04d}.tmp.npz"), os.path.join(out, f"{name}-{nchunk:04d}.npz"))
            nchunk += 1
            kept += len(ids)
        buf = []

    last = time.time()
    try:
        for block in games(open_pgn(path, part, parts)):
            luck = rng.random(len(block)).tolist()
            for g, x in zip(block, luck):
                seen += 1
                h = keep_header(kind, g, stats, x)
                if h is None:
                    continue
                passed += 1
                hd, i, *meta = h
                buf.append((hd, g[i:], *meta))
                if len(buf) == BATCH:
                    flush()
            if time.time() - last > 20:
                last = time.time()
                print(f"{name}: {seen} seen, {passed} eligible, {kept} kept, {last - t0:.0f}s", flush=True)
            if limit and seen >= limit:
                break
    except Exception as e:  # a cut-off download ends mid-frame: keep what came before
        if "zst" not in type(e).__module__ and not isinstance(e, EOFError):
            raise
        print(f"{name}: stream ended early ({e})", flush=True)
    flush()
    np.savez(os.path.join(out, name + ".stats.npz"), stats=stats)
    with open(os.path.join(out, name + ".done"), "w") as f:
        json.dump({"name": name, "kind": kind, "seen": seen, "eligible": passed, "kept": kept, "broken": broken, "seconds": round(time.time() - t0)}, f)
    print(f"{name}: done. {seen} seen, {passed} eligible, {kept} kept, {broken} broken, {time.time() - t0:.0f}s", flush=True)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest="cmd", required=True)
    a = s.add_parser("parse")
    a.add_argument("kind", choices=["elite", "masters", "club"])
    a.add_argument("files", nargs="+")
    a.add_argument("--out", default=os.path.join(DATA, "chunks"))
    a.add_argument("--jobs", type=int, default=1)
    a.add_argument("--limit", type=int, default=0)
    a.add_argument("--sample", type=float, default=0.12, help="share of the other games to keep (endgames, variety)")
    a.add_argument("--everything", action="store_true")
    a.add_argument("--part", default="1/1", help="2/4 = the second quarter of a .zst file, for running in parallel")
    b = s.add_parser("build")
    b.add_argument("--chunks", default=os.path.join(DATA, "chunks"))
    b.add_argument("--name", default="")
    a = p.parse_args()
    if a.cmd == "parse":
        files = [f for x in a.files for f in (glob.glob(x) or [x])]
        if len(files) == 1 and a.jobs == 1:
            i, n = map(int, a.part.split("/"))
            return parse(a.kind, files[0], a.out, a.limit, a.sample, a.everything, i - 1, n)
        running, code = [], 0
        work = [(f, "1/1") for f in files] if len(files) > 1 else [(files[0], f"{i + 1}/{a.jobs}") for i in range(a.jobs)]
        for f, part in work:
            while len(running) >= a.jobs:
                for r in [r for r in running if r.poll() is not None]:
                    code |= r.returncode
                    running.remove(r)
                time.sleep(0.3)
            cmd = [sys.executable, "-I", os.path.abspath(__file__), "parse", a.kind, f, "--out", a.out, "--limit", str(a.limit), "--sample", str(a.sample), "--part", part]
            running.append(subprocess.Popen(cmd + (["--everything"] if a.everything else []), creationflags=0x40 if os.name == "nt" else 0))
        for r in running:
            code |= r.wait()
        sys.exit(code)
    import ingest_build
    ingest_build.build(a.chunks, a.name)


if __name__ == "__main__":
    main()
