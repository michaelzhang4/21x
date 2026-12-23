"""The engine service: one process per PC that runs Stockfish (CPU) and Maia-3 (GPU) for every `ask` command.

It listens on 127.0.0.1 only, is started by the first client that needs it, keeps every answer in
coach/data/engine-cache.sqlite, and exits after 3 idle hours. Clients use this module too:

    from service import Client
    c = Client()
    c.sf([{"fen": fen, "nodes": 1_500_000, "pvs": 1}])    -> [{"lines": [{"cp", "pv": [uci, ...]}], "depth", "nodes"}]
        ("unit": n on related searches lets one engine do them in turn, so that each profits from the one before)
    c.maia([{"boards": [fen, ...up to 8, oldest first], "elo": 1800}]) -> [{"moves": {uci: p}, "win", "draw", "loss"}]

A Client(patience=12) takes a quick look ("quick": True in the answer) when the real thing takes longer than that. The full search stays
in the queue, and whoever asks again gets it, or waits for it a while.

Scores (cp) are from the side to move; a mate in n is +/-(100000 - n). Maia's win/draw/loss are the side to move's too.
"""
import collections
import hashlib
import http.client
import json
import os
import queue
import random
import select
import socket
import sqlite3
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from socketserver import ThreadingMixIn

HERE = os.path.dirname(os.path.abspath(__file__))
COACH = os.path.dirname(HERE)
DATA = os.path.join(COACH, "data")
STATE = os.path.join(DATA, "service.json")
LOG = os.path.join(DATA, "service.log")
CACHE = os.path.join(DATA, "engine-cache.sqlite")
STOCKFISH = os.path.join(COACH, "bin", "stockfish.exe")
API = 1                      # raise it when requests or answers change shape: clients then restart an older service
PORTS = range(47321, 47331)
# The user's own work comes first (they compile a lot): Stockfish runs at idle priority on the last four of the PC's twelve
# logical CPUs, and gets four more only while nothing is being built and the PC is otherwise quiet (see Governor).
NARROW, WIDE = (4, 0xF00), (8, 0xFF0)          # (engine threads in total, the CPUs they may use)
SIZES = (4, 2, 1)            # threads per search; engines keep their size, because changing it costs about 0.1 s
HASH = {4: 128, 2: 64, 1: 64}
IDLE = 3 * 3600
MATE = 100000
# Who goes first: a quick look for someone who waits; the full answer; a check; a build; what someone who got a quick look may ask for again.
GLANCE, ANSWER, CHECK, BUILD, LATER = -1, 0, 1, 2, 3


def glance(nodes, pvs=1, rate=50_000):
    """How long a quick look is, in place of a search of so many nodes for so many lines: a tenth, or what takes a second when the PC
    is really slow (rate: nodes a second for each thread), but not too short. What a move gives up was off by 1.8 points on average with
    20k nodes for five lines, 1.5 with 60k; with one line, 1.6 with 5k and 1.2 with 10k. One in ten was off by about 4, the worst by 6."""
    return min(nodes, max(6000 + 3500 * (pvs - 1), min(nodes // 10, int(rate))))


# ======================================================================== Stockfish

class Dead(Exception):
    pass


class Engine:
    """One Stockfish process, at idle priority and on a few CPUs only. A busy PC therefore makes answers slower, never weaker:
    searches are counted in nodes and run to their end."""

    def __init__(self, threads, cpus):
        self.threads, self.pvs, self.used, self.busy, self.out = threads, 1, 0.0, False, []        # out: what it has said since the last command
        self.units = collections.deque(maxlen=6)          # what it worked on last: (client, unit), in its hash table still
        flags = subprocess.IDLE_PRIORITY_CLASS | subprocess.CREATE_NO_WINDOW
        self.p = subprocess.Popen([STOCKFISH], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, creationflags=flags, cwd=os.path.dirname(STOCKFISH))
        self.pin(cpus)
        self.send("uci")
        self.until("uciok")
        self.send(f"setoption name Hash value {HASH[threads]}", f"setoption name Threads value {threads}", "isready")
        self.until("readyok")

    def pin(self, cpus):
        kernel32().SetProcessAffinityMask(int(self.p._handle), cpus)

    def time_used(self):
        """CPU seconds since this was last asked."""
        t = process_time(int(self.p._handle))
        d, self.used = max(0.0, t - self.used), max(t, self.used)
        return d

    def send(self, *cmds):
        try:
            self.p.stdin.write(("\n".join(cmds) + "\n").encode())
            self.p.stdin.flush()
        except OSError as e:
            raise Dead(str(e)) from None

    def until(self, word):
        self.out = out = []
        while True:
            line = self.p.stdout.readline()
            if not line:
                raise Dead(f"Stockfish stopped (exit code {self.p.poll()})")
            line = line.decode("ascii", "replace").strip()
            out.append(line)
            if line.startswith(word):
                return out

    def close(self):
        try:
            self.p.kill()
            self.p.stdin.close()
            self.p.stdout.close()
        except OSError:
            pass

    def search(self, fen, nodes, pvs, moves):
        if pvs != self.pvs:
            self.send(f"setoption name MultiPV value {pvs}")
            self.pvs = pvs
        self.send("position fen " + fen, f"go nodes {nodes}" + (" searchmoves " + " ".join(moves) if moves else ""))
        # A starved search may take many minutes and is left alone; after two hours something is broken.
        hung = threading.Timer(7200, self.close)
        hung.daemon = True
        hung.start()
        try:
            return self.until("bestmove")
        finally:
            hung.cancel()

    def analyse(self, fen, nodes, pvs=1, moves=()):
        res = read_lines(self.search(fen, nodes, pvs, moves))
        if not res["lines"]:
            raise Dead("no lines")
        # Stopped just as a new best move turned up: a short extra look settles its score and gives a line.
        if res.pop("unsettled"):
            more = read_lines(self.search(fen, max(100000, nodes // 4), pvs, moves))
            if not more.pop("unsettled") and len(more["lines"]) == len(res["lines"]):
                more["nodes"] += res["nodes"]
                res = more
        return res


def read_lines(out):
    """Stockfish's output -> its final lines, best first.

    A search that runs out of nodes often ends on a bound ("cp -66 upperbound") with a one-move line. Then the last
    exact line for the same move gives the moves, and the bound corrects its score."""
    exact, final, depth, nodes = {}, {}, 0, 0
    for l in out:
        if not l.startswith("info ") or " pv " not in l or " score " not in l:
            continue
        head, pv = l.split(" pv ", 1)
        w, pv = head.split(), pv.split()
        g = lambda k, d=None: w[w.index(k) + 1] if k in w else d
        kind, v = w[w.index("score") + 1], int(w[w.index("score") + 2])
        cp = v if kind == "cp" else (MATE - v if v > 0 else -MATE - v)
        bound = "lower" if "lowerbound" in w else "upper" if "upperbound" in w else ""
        i, depth, nodes = int(g("multipv", 1)), int(g("depth", 0)), int(g("nodes", 0))
        final[i] = (cp, bound, pv, depth)
        if not bound:
            exact[pv[0]] = (cp, pv, depth)
    lines, seen, unsettled = [], set(), False
    for i in sorted(final):
        cp, bound, pv, d = final[i]
        if pv[0] in seen:
            continue
        seen.add(pv[0])
        if bound:
            e = exact.get(pv[0])
            if e:
                cp = min(cp, e[0]) if bound == "upper" else max(cp, e[0])
                pv = e[1]
            elif i == 1:
                unsettled = True
        lines.append({"cp": cp, "pv": pv[:24]})
    lines.sort(key=lambda x: -x["cp"])
    return {"lines": lines, "depth": depth, "nodes": nodes, "unsettled": unsettled}


# Who asked for a search, for how many lines, their callback, the call it belongs to, and the question they're trying to answer.
Want = collections.namedtuple("Want", "client rank unit pvs done call question", defaults=(None, None))


class Job:
    """One search, and everyone who wants it."""

    def __init__(self, want, fen, nodes, moves):
        self.fen, self.nodes, self.pvs, self.moves, self.wanted, self.started, self.long, self.engine = fen, nodes, want.pvs, moves, [want], False, False, None
        self.key = fen, moves, want.rank == GLANCE           # what it can be shared with
        self.questions = set()                               # those that got a quick look and left this for later


class Waiting:
    """A client's searches of one rank that haven't started yet."""

    def __init__(self, rank):
        self.rank, self.since, self.jobs, self.left = rank, time.time(), [], 0         # left: when the client went away

    @property
    def nodes(self):
        return sum(j.nodes for j in self.jobs)


def enough(have_nodes, have_pvs, nodes, pvs):
    """Does a search with more lines say as much? Five lines in 1.5M nodes were as accurate about the best move as one line
    in 400k, compared with 1.5M nodes for one line; a search that stopped a little early counts too."""
    return have_pvs >= pvs and have_nodes >= nodes * max(0.95, 0.7 * have_pvs / pvs)


def children(fen, res):
    """What a search with several lines says about the position after each line's first move, as searches of their own: then
    `try` needn't look again at the moves `pos` has just shown."""
    import chess
    b, out = chess.Board(fen), []
    nodes = int(res["nodes"] / (0.7 * len(res["lines"])))
    for l in res["lines"]:
        if len(l["pv"]) > 1:
            b.push_uci(l["pv"][0])
            cp = -l["cp"] - (l["cp"] > MATE - 1000)            # a mate is one move nearer
            out.append((plain(b.fen()), {"lines": [{"cp": cp, "pv": l["pv"][1:]}], "depth": res["depth"], "nodes": nodes}))
            b.pop()
    return out


class Pool:
    """Runs searches within the thread budget. Who is next?

    By rank: quick looks, then people waiting for an answer (pos, try, line, human), checks, and builds. But one node in four goes to
    those further back (and one in four of those to the next), so that everyone gets on. What clients with a quick look left for later
    is only done when nothing else is waiting. Among equals, whoever has waited longest for the size of what they still want (highest response ratio next): sharing out evenly
    would make everyone wait for everyone. When the PC leaves us little, long searches may use only half the threads, because a quick
    look can't wait until one of them has finished; and what was left behind never uses more than half, or one when the PC is slow."""

    LEFT, KEEP = 1800, 100_000_000           # what a client that went away still had waiting: kept for so long, and so many nodes in all
    LONG, SLOW = 3, 60_000                   # a long search, in seconds; a slow PC, in nodes a second for each thread

    def __init__(self, cache):
        self.cache = cache
        self.lock = threading.Lock()
        self.limit, self.cpus = NARROW
        self.used, self.long, self.later, self.idle, self.engines = 0, 0, 0, {k: [] for k in SIZES}, set()        # threads used: all, by long searches, for LATER
        self.queues, self.owed = {}, {}        # (client, rank) -> Waiting; rank -> nodes it owes to those further back
        self.inflight, self.running, self.count = {}, set(), 0         # inflight: Job.key -> jobs waiting or running
        self.done = collections.deque([(time.time(), 0)], maxlen=4000)          # (when, nodes) of finished searches
        self.rate = 50_000                     # nodes a second for each thread, lately; careful until we know
        self.closed = False

    def resize(self, limit, cpus):
        with self.lock:
            self.limit, self.cpus = limit, cpus
            engines = list(self.engines)
        for e in engines:
            e.pin(cpus)
        self.dispatch()

    def submit(self, want, fen, nodes, moves):
        moves = tuple(sorted(moves or ()))
        hit = self.cache.sf_get(fen, want.pvs, moves, nodes)
        if hit:
            return want.done(hit)
        with self.lock:
            jobs = self.inflight.setdefault((fen, moves, want.rank == GLANCE), [])
            for job in jobs:
                if want.rank == LATER:
                    job.questions.add(want.question)
                if not job.started and job.pvs == want.pvs:
                    job.nodes = max(job.nodes, nodes)              # still waiting: one search, long enough for both
                if enough(job.nodes, job.pvs, nodes, want.pvs):
                    q = None if job.started else self.queues[job.queue]
                    if q and q.left:
                        job.wanted = []                            # only a client that has gone wanted it
                    job.wanted.append(want)
                    mine = self.queues.get((want.client, want.rank))
                    if q and (q.left or (want.rank, (mine.nodes if mine else 0) + job.nodes) < (q.rank, q.nodes)):
                        self.move(job, want)                       # to whoever would get it sooner
                    return
            job = Job(want, fen, nodes, moves)
            if want.rank == LATER:
                job.questions.add(want.question)
            jobs.append(job)
            self.enqueue(job, want)
        self.dispatch()

    def peek(self, fen, pvs, moves, nodes):
        """For a quick look: what a search that's running now has found so far, None when that isn't enough yet; False when none is running."""
        with self.lock:
            job = next((j for j in self.inflight.get((fen, tuple(sorted(moves or ())), False), ()) if j.started and j.pvs >= pvs), None)
            if not job:
                return False
            res = read_lines(list(job.engine.out)) if job.engine else {"nodes": 0}
        return dict(res, lines=res["lines"][:pvs]) if res["nodes"] >= nodes and not res.pop("unsettled") else None

    def enqueue(self, job, want, since=None, left=0):
        job.queue, job.unit, job.kin = (want.client, want.rank), want.unit, (want.client, want.unit)
        q = self.queues.setdefault(job.queue, Waiting(want.rank))
        q.left, q.since = left or time.time() * (want.rank == LATER), min(q.since, since or q.since)
        at = len(q.jobs)
        while at and q.jobs[at - 1].unit > job.unit:           # part by part, so that some parts are finished early
            at -= 1
        q.jobs.insert(at, job)

    def take(self, job):
        q = self.queues[job.queue]
        q.jobs.remove(job)
        if not q.jobs:
            del self.queues[job.queue]
        return q

    def move(self, job, want, left=0):
        """To another queue, where it keeps the time it has waited."""
        self.enqueue(job, want, self.take(job).since, left)

    def slow(self):
        return self.rate < self.SLOW

    def is_long(self, job):
        return job.nodes > self.LONG * self.rate

    def again(self, question, fen, moves):
        """Has someone with the same question made do with a quick look, and left this search for later?"""
        with self.lock:
            return any(j.queue[1] == LATER and question in j.questions for j in self.inflight.get((fen, tuple(sorted(moves or ())), False), ()))

    def eta(self, more=0):
        """Roughly how many seconds until everyone who is waiting for a full answer now has it, and `more` nodes are done too."""
        with self.lock:
            nodes = more + sum(q.nodes for q in self.queues.values() if q.rank <= ANSWER) + sum(j.nodes for j in self.running) / 2
            return nodes / (self.rate * (max(1, self.limit // 2) if self.slow() else self.limit))

    def choose(self):
        """Takes the next search out of its queue. None when those that wait have to leave some threads free."""
        now, slow, half = time.time(), self.slow(), max(1, self.limit // 2)
        fits = lambda j: (not slow or self.long < half or not self.is_long(j)) and (j.queue[1] != LATER or self.later < (1 if slow else half))
        queues = [q for q in self.queues.values() if any(map(fits, q.jobs))]
        if not queues:
            return None
        ranks = sorted({q.rank for q in queues} - {LATER}) or [LATER]

        def first(rank):
            # Of what was left behind, the newest: that's what someone may ask for again soon.
            q = max((q for q in queues if q.rank == rank), key=lambda q: q.left if rank == LATER else (now - q.since) / q.nodes)
            jobs = [j for j in q.jobs if fits(j)]
            # Best something that belongs with what a free engine has done before: its memory then holds half the answer.
            warm, busy = {u for es in self.idle.values() for e in es for u in e.units}, {e.units[-1] for e in self.engines if e.busy}
            return next((j for j in jobs if j.kin in warm), None) or next((j for j in jobs if j.kin not in busy), jobs[0])

        if len(ranks) == 1:
            self.owed.clear()
        i = next((i for i, r in enumerate(ranks) if self.owed.get(r, 0) < 1), len(ranks) - 1)
        job = first(ranks[i])
        for r in ranks[:i]:
            self.owed[r] -= job.nodes
        if i < len(ranks) - 1:
            self.owed[ranks[i]] = self.owed.get(ranks[i], 0) + job.nodes / 3
        self.take(job)
        job.started = True
        return job

    def dispatch(self):
        start = []
        with self.lock:
            self.tidy()
            while self.used < self.limit and self.queues and not self.closed:
                job = self.choose()
                if not job:
                    break
                rivals = job.nodes + sum(q.nodes for q in self.queues.values() if q.rank <= job.queue[1])
                free, job.long = self.limit - self.used, self.is_long(job)
                if job.long and self.slow():
                    free = min(free, max(1, self.limit // 2) - self.long)
                share = min(free * job.nodes / rivals, job.nodes / 150_000)          # threads don't help short searches
                k = next((s for s in SIZES if s <= share), 1)
                self.used += k
                self.long += k * job.long
                self.later += k * (job.queue[1] == LATER)
                self.running.add(job)
                es = self.idle[k]
                e = es.pop(next((i for i, e in enumerate(es) if job.kin in e.units), 0)) if es else None
                if e:
                    e.busy = True
                    e.units.append(job.kin)
                start.append((job, k, e))
        for x in start:
            threading.Thread(target=self.run, args=x, daemon=True).start()

    def run(self, job, k, e):
        res, err = None, "?"
        for _ in range(2):
            try:
                if not e:
                    cpus = self.cpus
                    e = Engine(k, cpus)
                    e.busy = True
                    e.units.append(job.kin)
                    with self.lock:
                        self.engines.add(e)
                    if cpus != self.cpus:
                        e.pin(self.cpus)
                t, e.out, job.engine = time.time(), [], e
                res = e.analyse(job.fen, job.nodes, job.pvs, job.moves)
                if res["nodes"] >= 5000:
                    self.rate += 0.2 * (res["nodes"] / k / max(0.001, time.time() - t) - self.rate)
                break
            except Exception as x:      # a dead engine: try once more with a new one
                if self.closed:
                    return
                err = f"{type(x).__name__}: {x}"
                log("stockfish", err, job.fen)
                if e:
                    e.close()
                    with self.lock:
                        self.engines.discard(e)
                    e = None
        if res:
            self.cache.sf_put(job.fen, job.pvs, job.moves, res)
            if job.pvs > 1:
                for fen, r in children(job.fen, res):
                    self.cache.sf_put(fen, 1, (), r)
        with self.lock:
            if e:
                e.busy = False
                self.idle[k].append(e)
            self.used -= k
            self.long -= k * job.long
            self.later -= k * (job.queue[1] == LATER)
            self.running.discard(job)
            self.count += 1
            self.done.append((time.time(), res["nodes"] if res else 0))
            self.forget(job)
            wanted = job.wanted
        self.dispatch()
        for w in wanted:
            w.done(dict(res, lines=res["lines"][:w.pvs]) if res else {"error": err})

    def forget(self, job):
        jobs = [j for j in self.inflight.get(job.key, ()) if j is not job]
        if jobs:
            self.inflight[job.key] = jobs
        else:
            self.inflight.pop(job.key, None)

    def leave(self, client, call=None, served=False):
        """A call is over before its searches are: the client was stopped, or it was content with a quick look (served). Someone will
        probably ask again, so what nobody else is waiting for stays in the queue for a while, further back, and gets done."""
        with self.lock:
            for (c, rank), q in list(self.queues.items()):
                for job in list(q.jobs) if c == client and not q.left else ():
                    others = [w for w in job.wanted if w.call is not call]
                    if len(others) == len(job.wanted):
                        continue
                    if others:
                        job.wanted = others
                        if others[0].client != client:
                            self.move(job, others[0])
                    elif rank == GLANCE:
                        self.take(job)
                        self.forget(job)
                    else:
                        self.move(job, job.wanted[0]._replace(rank=LATER if served else max(rank, CHECK)), left=time.time())
            self.tidy()

    def tidy(self):
        """Forget what clients left behind when it's old or too much."""
        left = sorted(((q.left, name) for name, q in self.queues.items() if q.left), reverse=True)
        total = 0
        for t, name in left:
            total += self.queues[name].nodes
            if time.time() - t > self.LEFT or total > self.KEEP:
                for job in self.queues.pop(name).jobs:
                    self.forget(job)

    def waiting(self):
        """How many searches wait: [for answers, for checks, for builds, left behind by clients that went away, quick looks]"""
        with self.lock:
            return [sum(len(q.jobs) for q in self.queues.values() if (-2 if q.left else q.rank) == r) for r in (ANSWER, CHECK, BUILD, -2, GLANCE)]

    def speed(self, seconds=120):
        """Nodes a second lately, all engines together."""
        now = time.time()
        with self.lock:
            part = [(t, n) for t, n in self.done if now - t <= seconds]
        return sum(n for _, n in part) / min(seconds, max(1, now - self.done[0][0]))

    def close(self):
        self.closed = True
        for e in list(self.engines):
            e.close()


# ======================================================================== Keeping out of the user's way

def kernel32():
    import ctypes
    k = ctypes.WinDLL("kernel32", use_last_error=True)
    P = ctypes.c_void_p
    k.GetCurrentProcess.restype = k.CreateToolhelp32Snapshot.restype = P
    k.SetProcessAffinityMask.argtypes, k.SetPriorityClass.argtypes = [P, ctypes.c_size_t], [P, ctypes.c_uint32]
    k.GetProcessTimes.argtypes, k.GetSystemTimes.argtypes = [P] * 5, [P] * 3
    k.Process32FirstW.argtypes = k.Process32NextW.argtypes = [P, P]
    k.CloseHandle.argtypes = [P]
    return k


def step_aside():
    """For a program of ours that computes for more than a few seconds: idle priority, on the CPUs Stockfish may use."""
    k = kernel32()
    k.SetPriorityClass(k.GetCurrentProcess(), subprocess.IDLE_PRIORITY_CLASS)
    k.SetProcessAffinityMask(k.GetCurrentProcess(), NARROW[1])


def process_time(handle):
    """The CPU seconds a process has used."""
    import ctypes
    t = [ctypes.c_uint64() for _ in range(4)]
    return (t[2].value + t[3].value) / 1e7 if kernel32().GetProcessTimes(handle, *map(ctypes.byref, t)) else 0.0


def system_times():
    """(busy, total) CPU seconds of the whole PC since it started, all CPUs together."""
    import ctypes
    idle, kernel, user = (ctypes.c_uint64() for _ in range(3))
    kernel32().GetSystemTimes(ctypes.byref(idle), ctypes.byref(kernel), ctypes.byref(user))      # kernel time includes idle
    return (kernel.value + user.value - idle.value) / 1e7, (kernel.value + user.value) / 1e7


def programs():
    """The names of all running programs, lower case, without .exe."""
    import ctypes
    from ctypes import wintypes as w

    class Entry(ctypes.Structure):
        _fields_ = [("size", w.DWORD), ("usage", w.DWORD), ("pid", w.DWORD), ("heap", ctypes.c_size_t), ("module", w.DWORD), ("threads", w.DWORD), ("parent", w.DWORD), ("priority", ctypes.c_long), ("flags", w.DWORD), ("name", w.WCHAR * 260)]

    k, e, out = kernel32(), Entry(), set()
    e.size = ctypes.sizeof(e)
    snap = k.CreateToolhelp32Snapshot(2, 0)
    ok = k.Process32FirstW(snap, ctypes.byref(e))
    while ok:
        out.add(e.name.lower().removesuffix(".exe"))
        ok = k.Process32NextW(snap, ctypes.byref(e))
    k.CloseHandle(snap)
    return out


BUILDS = {"cargo", "cargo-clippy", "clippy-driver", "rustc", "rustdoc", "link", "lld-link", "rust-lld", "cl", "msbuild", "ninja"}


class Governor:
    """Gives Stockfish four CPUs, or eight while nothing has been built for two minutes and the rest of the PC is quiet."""

    QUIET, BUSY = 0.25, 0.35         # the rest of the PC's use of all its CPUs: below QUIET we may widen, above BUSY we narrow

    def __init__(self, pool):
        self.pool, self.wide, self.built, self.rest, self.at = pool, False, time.time(), 1.0, (*system_times(), time.process_time())
        threading.Thread(target=self.run, daemon=True).start()

    def look(self, now, names):
        """One look round: is something being built, how busy is everything that isn't ours, and what follows?"""
        building = bool(names & BUILDS)
        if building:
            self.built = now
        busy, total, own = *system_times(), time.process_time()
        with self.pool.lock:
            engines = list(self.pool.engines)
        ours = own - self.at[2] + sum(e.time_used() for e in engines)
        if total > self.at[1]:
            self.rest = max(0.0, (busy - self.at[0] - ours) / (total - self.at[1]))
        self.at = (busy, total, own)
        want = now - self.built >= 120 and self.rest < (self.BUSY if self.wide else self.QUIET)
        if want != self.wide:
            self.wide = want
            self.pool.resize(*(WIDE if want else NARROW))
            log(f"stockfish: {self.pool.limit} threads ({'nothing is being built' if want else 'a build is running' if building else 'the PC is busy'})")

    def run(self):
        while True:
            time.sleep(3 if self.wide else 15)            # quick to make room, slow to take it
            try:
                self.look(time.time(), programs())
            except Exception as e:
                log("governor:", type(e).__name__, e)


# ======================================================================== Maia

class MaiaWorker:
    """One GPU thread. Requests that arrive together, from any client, go through in one batch."""

    BATCH = 64

    def __init__(self, cache):
        self.cache, self.jobs, self.asked, self.cond = cache, [], {}, threading.Condition()
        self.state, self.count, self.model, self.t0 = "loading", 0, None, time.time()

    def start(self):
        threading.Thread(target=self.run, daemon=True).start()

    def loading(self):
        """For how many seconds; 0 when it's ready."""
        return max(1, round(time.time() - self.t0)) if self.state == "loading" else 0

    def submit(self, client, boards, elo, oppo, done):
        key = maia_key(boards, elo, oppo)
        hit = self.cache.maia_get(key)
        if hit:
            return done(hit)
        with self.cond:
            if key in self.asked:
                return self.asked[key].append(done)
            self.asked[key] = [done]
            self.jobs.append((key, boards, elo, oppo, client))
            self.cond.notify()

    def take(self):
        """Up to a batch of jobs, one from each client in turn."""
        if len(self.jobs) <= self.BATCH:
            part, self.jobs = self.jobs, []
            return part
        by, part = {}, []
        for j in self.jobs:
            by.setdefault(j[4], []).append(j)
        while len(part) < self.BATCH:
            for c in list(by):
                part.append(by[c].pop(0))
                if not by[c]:
                    del by[c]
        part = part[:self.BATCH]
        taken = {j[0] for j in part}
        self.jobs = [j for j in self.jobs if j[0] not in taken]
        return part

    def load(self):
        import torch
        from maia_gpu import Maia
        self.torch = torch
        self.model = Maia()
        self.model.predict([([self.model_board()], 1800, 1800)])      # warm up
        self.state = self.model.device

    @staticmethod
    def model_board():
        import chess
        return chess.Board()

    def run(self):
        try:
            self.load()
            log("maia ready on", self.state)
        except Exception as e:
            self.state = f"failed: {type(e).__name__}: {e}"
            log("maia", self.state)
        while True:
            with self.cond:
                while not self.jobs:
                    self.cond.wait()
            time.sleep(0.003)                      # let others who asked at the same time join in
            with self.cond:
                part = self.take()
            for (key, *_), r in zip(part, self.predict(part)):
                if "error" not in r:
                    self.cache.maia_put(key, r)
                with self.cond:
                    done = self.asked.pop(key)
                for f in done:
                    f(r)
            self.count += len(part)

    def predict(self, part):
        import chess
        if self.model is None:
            return [{"error": f"Maia isn't available ({self.state})"}] * len(part)
        try:
            boards = {f: chess.Board(f) for job in part for f in job[1]}
            items = [([boards[f] for f in fens], elo, oppo) for _, fens, elo, oppo, _ in part]
            for attempt in (1, 2):
                try:
                    res = self.model.predict(items, batch=self.BATCH // attempt ** 3)
                    break
                except self.torch.OutOfMemoryError:       # a game or browser is using the GPU: smaller batches, then the CPU
                    self.torch.cuda.empty_cache()
                    log("maia: GPU memory is full")
                    if attempt == 2:
                        from maia_gpu import Maia
                        self.model = Maia("cpu")
                        self.state = "cpu"
                        res = self.model.predict(items, batch=8)
            return [{"moves": {u: round(p, 5) for u, p in r["moves"]}, "win": round(r["win"], 4), "draw": round(r["draw"], 4), "loss": round(r["loss"], 4)} for r in res]
        except Exception as e:
            log("maia", type(e).__name__, e)
            return [{"error": f"{type(e).__name__}: {e}"}] * len(part)


def maia_key(boards, elo, oppo):
    """The last 8 positions (pieces and side to move are all the network sees), and the last one's castling and en passant
    rights, which decide the legal moves."""
    last = boards[-1].split()
    s = "|".join(" ".join(f.split()[:2]) for f in boards[-8:]) + f" {last[2]} {last[3]} {elo} {oppo}"
    return hashlib.blake2b(s.encode(), digest_size=16).digest()


# ======================================================================== Cache

class Cache:
    """Every answer so far, in SQLite. The disk may be slow and busy with other things, so nobody waits for a write: new answers stay
    in memory until a thread of their own has stored them. The file is read once at the start, which leaves it in Windows' memory."""

    def __init__(self, path=CACHE):
        connect = lambda: sqlite3.connect(path, check_same_thread=False, isolation_level=None, timeout=600)
        self.db, self.out, self.path = connect(), connect(), path
        self.db.executescript("""PRAGMA journal_mode=WAL; PRAGMA cache_size=-256000;
            CREATE TABLE IF NOT EXISTS sf (fen TEXT, pvs INT, moves TEXT, nodes INT, res TEXT, PRIMARY KEY (fen, pvs, moves, nodes)) WITHOUT ROWID;
            CREATE TABLE IF NOT EXISTS maia (key BLOB PRIMARY KEY, res TEXT) WITHOUT ROWID;""")
        self.out.executescript("PRAGMA synchronous=NORMAL;")
        self.lock, self.some, self.storing, self.hits = threading.Lock(), threading.Event(), threading.Lock(), 0
        self.sf, self.maia = {}, {}              # not stored yet: {(fen, moves): {(pvs, nodes): res}} and {key: res}, as JSON
        threading.Thread(target=self.keep_storing, daemon=True).start()

    def warm(self):
        try:
            with open(self.path, "rb") as f:
                while f.read(1 << 22):
                    pass
        except OSError:
            pass

    def keep_storing(self):
        self.warm()
        while True:
            self.some.wait()
            time.sleep(0.5)
            try:
                self.store()
            except sqlite3.Error as e:
                log("cache:", type(e).__name__, e)
                time.sleep(5)

    def store(self):
        with self.storing:
            with self.lock:
                self.some.clear()
                sf = [(fen, pvs, moves, nodes, r) for (fen, moves), rs in self.sf.items() for (pvs, nodes), r in rs.items()]
                maia = list(self.maia.items())
            try:
                self.out.execute("BEGIN IMMEDIATE")
                self.out.executemany("INSERT OR REPLACE INTO sf VALUES (?,?,?,?,?)", sf)
                self.out.executemany("INSERT OR REPLACE INTO maia VALUES (?,?)", maia)
                self.out.execute("COMMIT")
            except sqlite3.Error:
                if self.out.in_transaction:
                    self.out.execute("ROLLBACK")
                self.some.set()                      # everything is still in memory: try again
                raise
            with self.lock:
                for fen, pvs, moves, nodes, r in sf:
                    rs = self.sf[fen, moves]
                    if rs[pvs, nodes] is r:
                        del rs[pvs, nodes]
                        if not rs:
                            del self.sf[fen, moves]
                for k, r in maia:
                    if self.maia[k] is r:
                        del self.maia[k]

    def close(self):
        self.store()
        self.db.close()
        self.out.close()

    def sf_get(self, fen, pvs, moves, nodes):
        # Any search of the same position that says as much will do.
        moves = " ".join(moves)
        with self.lock:
            rows = [(n, p, r) for (p, n), r in self.sf.get((fen, moves), {}).items() if p >= pvs]
            rows += self.db.execute("SELECT nodes, pvs, res FROM sf WHERE fen=? AND pvs>=? AND moves=?", (fen, pvs, moves)).fetchall()
            r = next((r for r in sorted(rows, key=lambda r: -r[0] / r[1]) if enough(r[0], r[1], nodes, pvs)), None)
            self.hits += bool(r)
        if not r:
            return None
        res = json.loads(r[2])
        res["lines"] = res["lines"][:pvs]
        return res

    def sf_put(self, fen, pvs, moves, res):
        nodes = 10 ** 12 if len(res["lines"]) and res["depth"] >= 100 else res["nodes"]     # solved: no search will say more
        with self.lock:
            self.sf.setdefault((fen, " ".join(moves)), {})[pvs, nodes] = json.dumps(res, separators=(",", ":"))
        self.some.set()

    def maia_get(self, key):
        with self.lock:
            r = self.maia.get(key)
            if not r:
                r = self.db.execute("SELECT res FROM maia WHERE key=?", (key,)).fetchone()
                r = r and r[0]
            self.hits += bool(r)
        return json.loads(r) if r else None

    def maia_put(self, key, res):
        with self.lock:
            self.maia[key] = json.dumps(res, separators=(",", ":"))
        self.some.set()


# ======================================================================== Server

def log(*a):
    print(time.strftime("%d %b %H:%M:%S"), *a, flush=True)


def write_atomic(path, text):
    """Readers see the old file or the new one, never half of one."""
    tmp = f"{path}.{os.getpid()}.{threading.get_ident()}.tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    for i in range(100):
        try:
            return os.replace(tmp, path)
        except PermissionError:                    # Windows: someone has it open just now
            if i == 99:
                os.remove(tmp)
                raise
            time.sleep(0.05)


class Server(ThreadingMixIn, HTTPServer):
    daemon_threads = True
    allow_reuse_address = False
    request_queue_size = 128

    def server_bind(self):
        # On Windows only an exclusive bind stops a second service from sharing the port.
        self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        self.socket.bind(self.server_address)
        self.server_address = self.socket.getsockname()
        self.server_name, self.server_port = self.server_address[:2]

    def handle_error(self, request, client_address):
        pass


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def local(self):
        """Only our own clients: a web page can reach 127.0.0.1 but can't send this header or forge the host."""
        return self.headers.get("X-Coach") == "1" and self.headers.get("Host", "").split(":")[0] in ("127.0.0.1", "localhost")

    def answer(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.local():
            return self.answer(403, {"error": "local tools only"})
        s = self.server
        if self.path == "/health":
            p = s.pool
            return self.answer(200, {"api": API, "pid": os.getpid(), "coach": COACH, "maia": s.maia.state, "up": round(time.time() - s.t0), "stopping": s.stopping,
                                     "active": s.active, "searching": len(p.running), "waiting": p.waiting(), "speed": round(p.speed()), "rate": round(p.rate), "threads": p.limit, "others_busy": round(s.governor.rest, 2), "took": list(s.took),
                                     "searches": p.count, "predictions": s.maia.count, "cache_hits": s.cache.hits})
        self.answer(404, {"error": "no such page"})

    def do_POST(self):
        if not self.local():
            return self.answer(403, {"error": "local tools only"})
        s = self.server
        try:
            req = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
        except ValueError as e:
            return self.answer(400, {"error": str(e)})
        if self.path == "/stop":
            s.stopping = True
            self.answer(200, {"stopping": True})
            return threading.Thread(target=s.finish, daemon=True).start()
        if s.stopping:
            return self.answer(503, {"error": "stopping"})
        if self.path not in ("/sf", "/maia"):
            return self.answer(404, {"error": "no such page"})
        with s.count_lock:
            s.active += 1
            s.last = time.time()
        t = time.time()
        try:
            self.stream(str(req.get("client", "?")), req)
            if self.path == "/sf" and int(req.get("rank", 0)) == ANSWER:
                s.took.append((round(time.time() - t, 1), sum(j["nodes"] for j in req.get("jobs", []))))
        except (ConnectionError, TimeoutError):
            pass
        finally:
            with s.count_lock:
                s.active -= 1
                s.last = time.time()

    def gone(self):
        """Has the client hung up?"""
        return bool(select.select([self.connection], [], [], 0)[0]) and not self.connection.recv(1, socket.MSG_PEEK)

    def stream(self, client, req):
        """One JSON line per answer, as each is ready; something at least every few seconds, to show we're alive.

        With "quick" in the request the client is glad of a quick look ("q" instead of "r") when the full answers take more than about
        3 seconds. It's told how long those will take ("eta"), and hangs up when it doesn't want to wait for them. When the PC is slow the
        full searches of such clients are done "later", when nobody is waiting, so that those who can't do without get theirs soon:
        clients that don't want quick looks, and those who ask "again". With "thrifty", full searches are half as long when the PC is
        slow: what a move gives up is then off by 1.0 points on average instead of 0.8."""
        pool, maia, out, items, call = self.server.pool, self.server.maia, queue.Queue(), req.get("jobs", []), object()
        engines, quick, rank, t = self.path == "/sf", bool(req.get("quick")), int(req.get("rank", 0)), time.time()
        slow = engines and pool.slow()
        if slow and req.get("thrifty"):
            items = [dict(j, nodes=int(j["nodes"]) // 2) for j in items]
        question = req.get("question")
        again = slow and quick and any(pool.again(question, j["fen"], j.get("moves")) for j in items)
        if slow and quick and not again:
            rank = LATER

        def ask(i, rank, nodes, kind):
            j = items[i]
            pool.submit(Want(client, rank, int(j.get("unit", 0)), int(j.get("pvs", 1)), lambda r: out.put((i, kind, r)), call, question), j["fen"], nodes, j.get("moves"))

        def known(j, nodes):
            return pool.cache.sf_get(j["fen"], int(j.get("pvs", 1)), sorted(j.get("moves") or ()), nodes)

        def look_quickly(which):
            for i in sorted(which):
                j = items[i]
                nodes = glance(int(j["nodes"]), int(j.get("pvs", 1)), pool.rate)
                so_far = pool.peek(j["fen"], int(j.get("pvs", 1)), j.get("moves"), nodes)
                r = so_far or known(j, nodes)
                if r:
                    out.put((i, "q", r))
                elif so_far is False and i not in asked:
                    asked.add(i)
                    ask(i, GLANCE, nodes, "q")

        self.send_response(200)
        self.send_header("Content-Type", "application/x-ndjson")
        self.end_headers()
        left, looked, asked, wait = set(range(len(items))), set(), set(), 0
        try:
            if slow and quick:
                look_quickly(i for i, j in enumerate(items) if not known(j, int(j["nodes"])))
            for i, j in enumerate(items):
                if engines:
                    ask(i, rank, int(j["nodes"]), "r")
                else:
                    maia.submit(client, j["boards"][-8:], int(j["elo"]), int(j.get("oppo", j["elo"])), lambda r, i=i: out.put((i, "r", r)))
            while left:
                if engines and quick and wait and (time.time() - t > 3 or pool.eta() > 3):
                    look_quickly(left - looked)
                got = []
                try:
                    got.append(out.get(timeout=wait))          # at first only what was in the cache
                    while not out.empty():
                        got.append(out.get())
                except queue.Empty:
                    if self.gone():
                        raise ConnectionAbortedError from None
                wait = 1 if quick else 5
                left -= {i for i, kind, _ in got if kind == "r"}
                got = [x for x in got if x[1] == "r" or x[0] in left]
                looked |= {i for i, kind, _ in got if kind == "q"}
                eta = pool.eta(sum(int(items[i]["nodes"]) for i in left) if rank == LATER else 0) if engines else 0
                state = [{"eta": round(eta, 1), "later": rank == LATER, "again": again, "loading": maia.loading()}] if quick else []
                self.wfile.write(("".join(json.dumps(x, separators=(",", ":")) + "\n" for x in [{"i": i, kind: r} for i, kind, r in got] + state) or "\n").encode())
                self.wfile.flush()
            self.wfile.write(b'{"done":true}\n')
        finally:
            if engines and left:
                if left <= looked:
                    self.server.took.append((round(time.time() - t, 1), 0))
                pool.leave(client, call, served=left <= looked)


def serve(replace=False):
    """replace: take over from the running service, which goes on answering until this one has loaded Maia (minutes, from a busy disk)."""
    os.makedirs(DATA, exist_ok=True)
    server, ports, t0 = None, list(PORTS), time.time()
    while ports and not server:
        try:
            server = Server(("127.0.0.1", ports[0]), Handler, bind_and_activate=False)
            server.server_bind()
            server.server_activate()
        except OSError:
            server.server_close()
            server, h = None, health(ports[0]) or {}
            if not ours(h) or replace or h["stopping"] and time.time() - t0 > 10:
                ports.pop(0)                       # some other program's port, or that of one of ours that is going or will go
            elif h["stopping"]:
                time.sleep(0.2)                    # give it a moment
            else:
                return log("another service is already running on port", ports[0])
    if not server:
        return log("no free port")
    server.t0 = server.last = time.time()
    server.active, server.stopping, server.count_lock, server.took = 0, False, threading.Lock(), collections.deque(maxlen=60)
    server.cache = Cache()
    server.pool = Pool(server.cache)
    server.governor = Governor(server.pool)
    server.maia = MaiaWorker(server.cache)

    def finish():
        # Clients in the middle of something ask the next service for the rest, so there's no need to wait for them long.
        end = time.time() + 2
        while server.active and time.time() < end:
            time.sleep(0.1)
        time.sleep(0.2)
        log("stopping")
        server.pool.close()
        try:
            server.cache.close()
        except sqlite3.Error as e:
            log("cache:", type(e).__name__, e)
        os._exit(0)

    def watch():
        while True:
            time.sleep(60)
            if not server.active and time.time() - server.last > IDLE:
                log("idle")
                finish()

    server.finish = finish
    if replace:
        server.maia.start()
    while replace and server.maia.state == "loading":
        time.sleep(0.2)
    old = find() if replace else None
    write_atomic(STATE, json.dumps({"port": server.server_port, "pid": os.getpid(), "api": API}))
    log("listening on", server.server_port, "pid", os.getpid())
    threading.Thread(target=watch, daemon=True).start()
    if old:
        log("taking over from pid", old["pid"])
        post(old["port"], "/stop", {})             # its clients ask us for the rest
    if not replace:
        threading.Timer(0.5, server.maia.start).start()        # importing torch keeps everything else waiting: first tell the others where we are
    server.serve_forever()


# ======================================================================== Client

def ours(h):
    """Is that the service of this folder? The folder can have two names, because it may be a link."""
    try:
        return os.path.samefile(h["coach"], COACH)
    except (KeyError, OSError):
        return False


def health(port, timeout=60):
    try:
        h = http.client.HTTPConnection("127.0.0.1", port, timeout=timeout)
        h.request("GET", "/health", headers={"X-Coach": "1"})
        r = h.getresponse()
        return json.loads(r.read()) if r.status == 200 else None
    except (OSError, ValueError, http.client.HTTPException):
        return None


def find():
    """The running service's health (with its port), or None."""
    try:
        with open(STATE) as f:
            port = json.load(f)["port"]
    except (OSError, ValueError, KeyError):
        return None
    h = health(port)
    return dict(h, port=port) if h and ours(h) else None


def spawn(args, out):
    """Start this file as a process of its own: no window, no handles of ours, outside our job object if allowed."""
    flags = subprocess.CREATE_NO_WINDOW | subprocess.CREATE_NEW_PROCESS_GROUP
    env = dict(os.environ, PYTHONUTF8="1", PYTHONUNBUFFERED="1")
    for extra in (subprocess.CREATE_BREAKAWAY_FROM_JOB, 0):
        try:
            return subprocess.Popen([sys.executable, os.path.abspath(__file__), *args], stdin=subprocess.DEVNULL, stdout=out, stderr=out, cwd=COACH, env=env, close_fds=True, creationflags=flags | extra)
        except PermissionError:
            continue


def ensure(wait=600):
    """The service's port, starting it if needed. A lock file lets one client start it while the others wait."""
    import msvcrt
    h = find()
    if h and h["api"] == API and not h["stopping"]:
        return h["port"]
    os.makedirs(DATA, exist_ok=True)
    end = time.time() + wait
    with open(os.path.join(DATA, "service.lock"), "a+b") as f:
        while True:
            f.seek(0)
            try:
                msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
                break
            except OSError:
                time.sleep(0.1)
                h = find()
                if h and h["api"] == API and not h["stopping"]:
                    return h["port"]
                if time.time() > end:
                    raise RuntimeError(f"the engine service didn't start; see {LOG}") from None
        try:
            started = None
            while time.time() < end:
                h = find()
                if h and h["api"] != API and not h["stopping"]:
                    post(h["port"], "/stop", {})
                elif h and not h["stopping"]:
                    return h["port"]
                elif not h and (started is None or time.time() - started > 120):          # a slow disk isn't a failure
                    started = time.time()
                    spawn(["--launch"], subprocess.DEVNULL)
                time.sleep(0.05)
            raise RuntimeError(f"the engine service didn't start; see {LOG}")
        finally:
            f.seek(0)
            msvcrt.locking(f.fileno(), msvcrt.LK_UNLCK, 1)


def post(port, path, obj):
    h = http.client.HTTPConnection("127.0.0.1", port, timeout=300)         # between lines; the service sends one every 5 seconds
    h.request("POST", path, json.dumps(obj), {"X-Coach": "1", "Content-Type": "application/json"})
    return h.getresponse()


class EngineError(RuntimeError):
    pass


def plain(fen):
    """One spelling for one position: the counters only matter to the engine when the 50-move rule is near."""
    f = fen.split()
    return " ".join(f[:4] + (["0", "1"] if len(f) < 6 or int(f[4]) < 40 else [f[4], "1"]))


def over(fen):
    """The result for a finished position, which engines won't search."""
    import chess
    b = chess.Board(fen)
    if any(b.generate_legal_moves()) and not b.is_insufficient_material():
        return None
    return {"lines": [{"cp": -MATE if b.is_checkmate() else 0, "pv": []}], "depth": 0, "nodes": 0, "over": True}


said, saying = [0], threading.Lock()


def reassure(state, over):
    """Until `over` is set: says after 20 seconds, and then every two minutes, that we're still working, so that nobody gives up."""
    t0 = time.time()
    while not over.wait(1):
        now = time.time()
        with saying:
            if now - t0 < 20 or now - said[0] < 120:
                continue
            said[0] = now
        print(f"(still working: {state()} after {now - t0:.0f} s. The PC's other work goes first; waiting is fine, asking again won't help.)", file=sys.stderr, flush=True)


class Client:
    """What the tools use. progress(done, total) is called as answers arrive. Waits as long as it takes, and picks up where
    it was when the service is restarted; after 20 seconds it says that it's still working."""

    AGAIN = 90          # patience, in seconds, when what we ask for has been asked for before and only got a quick look

    def __init__(self, rank=ANSWER, reassuring=True, patience=None, thrifty=False, question=None):
        """patience: once the client is so many seconds old it takes quick looks for answers, and sooner when the full answers won't
        come by then. `rough` counts those it took, `eta` is how long the full ones would have taken; `no_maia` is set when Maia was
        still loading, and then her answers are None. thrifty: content with half the nodes when the PC is slow. question: what this is
        all for, in any words; the same question asked again is worth waiting for a little longer."""
        self.id, self.port, self.rank, self.reassuring = f"{os.getpid()}-{random.randrange(1 << 30)}", None, rank, reassuring
        self.start, self.until = time.time(), None if patience is None else time.time() + patience
        self.rough, self.eta, self.no_maia, self.thrifty, self.question = 0, 0, False, thrifty, question

    def call(self, path, jobs, progress=None, wait=False):
        """wait: whatever happens, take only full answers."""
        res, over = [None] * len(jobs), threading.Event()
        if jobs and self.reassuring:
            threading.Thread(target=reassure, args=(lambda: f"{sum(r is not None for r in res)} of {len(res)} answers", over), daemon=True).start()
        try:
            return self.ask(path, jobs, res, progress, self.until is not None and not wait)
        finally:
            over.set()

    def ask(self, path, jobs, res, progress, hurry):
        tries, quick = 0, {}
        while jobs and any(r is None for r in res):
            todo = [i for i, r in enumerate(res) if r is None]
            try:
                self.port = self.port or ensure()
                r = post(self.port, path, {"client": self.id, "rank": self.rank, "quick": hurry, "thrifty": self.thrifty, "question": self.question, "jobs": [jobs[i] for i in todo]})
                if r.status == 503:                # it's being restarted
                    self.port = None
                    time.sleep(0.3)
                    continue
                if r.status != 200:
                    raise EngineError(r.read().decode())
                for line in r:
                    m = json.loads(line) if line.strip() else {}
                    if "r" in m:
                        res[todo[m["i"]]] = m["r"]
                        tries = 0
                        if progress:
                            progress(sum(x is not None for x in res), len(res))
                    elif "q" in m and "error" not in m["q"]:
                        quick[todo[m["i"]]] = dict(m["q"], quick=True)
                    elif "done" in m:
                        break
                    elif "eta" in m and hurry and self.content(path, m, [i for i in todo if res[i] is None], quick):
                        r.close()
                        return [quick.get(i) if x is None else x for i, x in enumerate(res)]
                else:
                    raise ConnectionError("the service stopped in the middle of an answer")
            except (OSError, http.client.HTTPException, ValueError) as e:
                self.port = None
                tries += 1
                if tries > 6:
                    raise EngineError(f"the engine service keeps failing ({type(e).__name__}: {e}); see {LOG}") from None
                time.sleep(0.5 * tries)
        for r in res:
            if "error" in r:
                raise EngineError(r["error"])
        return res

    def content(self, path, m, missing, quick):
        """Do we go on with what we have, instead of waiting for the full answers?"""
        now = time.time()
        if path == "/maia":
            late = m["loading"] > 20 or m["loading"] and now > self.until          # a slow disk: it can take minutes
            self.no_maia |= late
            return late
        if m["again"]:
            self.until = max(self.until, self.start + self.AGAIN)
        if not missing or not all(i in quick for i in missing) or not m["later"] and now + m["eta"] <= self.until:
            return False
        self.rough += len(missing)
        self.eta = max(self.eta, m["eta"])
        return True

    def sf(self, jobs, progress=None):
        res, todo = [None] * len(jobs), []
        for i, j in enumerate(jobs):
            res[i] = over(j["fen"])
            if not res[i]:
                todo.append((i, dict(j, fen=plain(j["fen"]))))
        for (i, _), r in zip(todo, self.call("/sf", [j for _, j in todo], progress) if todo else []):
            res[i] = r
        return res

    def maia(self, jobs, progress=None, wait=False):
        """wait: even while Maia is loading, however patient we are otherwise."""
        return self.call("/maia", jobs, progress, wait)


if __name__ == "__main__":
    if "--launch" in sys.argv:
        # A go-between that exits at once, so the service is nobody's child and outlives the command that started it.
        big = os.path.exists(LOG) and os.path.getsize(LOG) > 2_000_000
        spawn(["--serve"] + ["--replace"] * ("--replace" in sys.argv), open(LOG, "wb" if big else "ab"))
    elif "--serve" in sys.argv:
        # It does little itself, but must answer in time; a program that had stepped aside may have started it.
        k = kernel32()
        k.SetPriorityClass(k.GetCurrentProcess(), subprocess.BELOW_NORMAL_PRIORITY_CLASS)
        k.SetProcessAffinityMask(k.GetCurrentProcess(), (1 << os.cpu_count()) - 1)
        sys.stdout = open(LOG, "a", encoding="utf-8")               # appends even while the service it replaces is writing too
        serve("--replace" in sys.argv)
    else:
        print(__doc__)
