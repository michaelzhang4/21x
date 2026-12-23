"""Which positions the user really gets against opponents rated 1800-2500, and where people go wrong in them.

White's moves: the mean of Maia-3's policies at RATINGS. Black's: the user's repertoire (the opening library's build
cache; elsewhere Stockfish with the same ...c5/...g6/...Bg7 rule). Worked out one move at a time, adding up all the
move orders that reach a position before leaving out the rare ones. Results are cached, so it can be stopped and rerun.
    coach/.venv/Scripts/python coach/tools/reach.py [--min 0.0006] [--engines 2]   -> coach/data/reach.json
"""
import argparse
import json
import math
import os
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor
from queue import Queue

import chess
import chess.engine

from maia_gpu import ROOT, Maia

RATINGS = [1800, 2000, 2200, 2500]
D = os.path.join(ROOT, "coach", "data")
a = argparse.ArgumentParser()
a.add_argument("--min", type=float, default=0.0006)
a.add_argument("--engines", type=int, default=2, help="Stockfish processes, one thread each (others share this PC)")
a.add_argument("--nodes", type=int, default=300000)
a = a.parse_args()
t0 = time.time()
lib = json.load(open(os.path.join(ROOT, "tools", "library-cache.json")))["sf"]
cpath = os.path.join(D, "reach-cache-gpu.json")
cache = json.load(open(cpath)) if os.path.exists(cpath) else {"maia": {}, "sf": {}}
maia = Maia()
print(f"maia on {maia.device}, loaded in {time.time() - t0:.1f}s", flush=True)
engines = Queue()
for _ in range(a.engines):
    e = chess.engine.SimpleEngine.popen_uci(os.path.join(ROOT, "coach", "bin", "stockfish.exe"), timeout=600, creationflags=subprocess.IDLE_PRIORITY_CLASS)
    e.configure({"Threads": 1, "Hash": 64})
    engines.put(e)


def boards_of(moves):
    b = chess.Board()
    out = [b.copy(stack=False)]
    for u in moves:
        b.push_uci(u)
        out.append(b.copy(stack=False))
    return out


def sf(moves):
    k = " ".join(moves)
    if k not in cache["sf"]:
        b = boards_of(moves)[-1]
        e = engines.get()
        try:
            r = e.analyse(b, chess.engine.Limit(nodes=a.nodes), multipv=10)
        finally:
            engines.put(e)
        cache["sf"][k] = [{"m": x["pv"][0].uci(), "v": x["score"].relative.score(mate_score=100000), "pv": " ".join(m.uci() for m in x["pv"][:8])} for x in r if x.get("pv")]
    return cache["sf"][k]


def ask_maia(nodes):
    todo = [(n, r) for n in nodes if " ".join(n) not in cache["maia"] for r in RATINGS]
    res = maia.predict([(boards_of(n), r, r) for n, r in todo]) if todo else []
    for (n, r), x in zip(todo, res):
        cache["maia"].setdefault(" ".join(n), {})[str(r)] = {"m": {u: round(p, 4) for u, p in x["moves"] if p >= 0.005}, "v": [round(x["win"], 3), round(x["draw"], 3), round(x["loss"], 3)]}


bv = lambda e: -e if isinstance(e, int) else (1e5 if str(e).startswith("#-") else -1e5)
win = lambda cp: 100 / (1 + math.exp(-0.00368208 * max(-3000, min(3000, cp))))
SETUP = [("c7c5", chess.C7, chess.PAWN), ("g7g6", chess.G7, chess.PAWN), ("f8g7", chess.F8, chess.BISHOP)]


def repertoire(moves, board, lines):
    c = lib.get(" ".join(moves))
    if c:
        if "setup" in c and bv(c["e"]) - bv(c["se"]) <= 30: return c["setup"]
        if "best" in c and bv(c["be"]) - bv(c["e"]) > 30: return c["best"]
        return c["move"]
    if moves[0] not in ("d2d4", "b2b4") and board.fullmove_number <= 8:
        for u, sq, pt in SETUP:
            if board.piece_at(sq) != chess.Piece(pt, chess.BLACK): continue
            l = next((x for x in lines if x["m"] == u), None)
            if l and lines[0]["v"] - l["v"] <= 30: return u
            break
    return lines[0]["m"]


black = {}
layer = {chess.Board().epd(): [1.0, 1.0, []]}  # position -> [reach, reach by its likeliest move order, that order]
while layer:
    layer = {k: v for k, v in layer.items() if v[0] >= a.min}
    pos = [(k, p, m, boards_of(m)[-1]) for k, (p, _, m) in layer.items()]
    pos = [x for x in pos if not x[3].is_game_over()]
    if not pos: break
    ask_maia([m for _, _, m, _ in pos])
    after = {}

    def add(board, uci, moves, p):
        b = board.copy(stack=False)
        b.push_uci(uci)
        e = after.setdefault(b.epd(), [0.0, 0.0, None])
        e[0] += p
        if p > e[1]: e[1], e[2] = p, moves + [uci]

    if pos[0][3].turn == chess.WHITE:
        for _, p, m, b in pos:
            for r in RATINGS:
                for u, q in cache["maia"][" ".join(m)][str(r)]["m"].items():
                    add(b, u, m, p * q / len(RATINGS))
    else:
        with ThreadPoolExecutor(a.engines) as ex:
            res = list(ex.map(lambda x: sf(x[2]), pos))
        for (k, p, path, b), lines in zip(pos, res):
            m = cache["maia"][" ".join(path)]
            d = black[k] = {"path": path, "key": k, "fen": b.fen(), "reach": p, "rep": repertoire(path, b, lines)}
            d["repSan"] = b.san(chess.Move.from_uci(d["rep"]))
            d["eval"] = -lines[0]["v"]
            d["lines"] = [{"san": b.san(chess.Move.from_uci(l["m"])), "v": -l["v"], "pv": b.variation_san([chess.Move.from_uci(u) for u in l["pv"].split()])} for l in lines]
            best, floor = win(lines[0]["v"]), win(lines[-1]["v"]) - 3
            by = {l["m"]: win(l["v"]) for l in lines}
            d["loss"] = {r: round(sum(q * (best - by.get(u, floor)) for u, q in m[r]["m"].items()), 2) for r in m}
            d["human"] = {r: [[b.san(chess.Move.from_uci(u)), q] for u, q in list(m[r]["m"].items())[:6]] for r in m}
            d["value"] = {r: m[r]["v"] for r in m}
            d["line"] = chess.Board().variation_san([chess.Move.from_uci(u) for u in path])
            add(b, d["rep"], path, p)
        json.dump(cache, open(cpath, "w"))
        print(f"{len(black)} Black decisions after move {pos[0][3].fullmove_number}, {time.time() - t0:.0f}s", flush=True)
    layer = after
out = sorted(black.values(), key=lambda d: -d["reach"])
tmp = os.path.join(D, "reach.json.tmp")
json.dump({"ratings": RATINGS, "positions": out}, open(tmp, "w"))
os.replace(tmp, os.path.join(D, "reach.json"))
print(f"complete: {len(out)} Black decisions, {time.time() - t0:.0f}s", flush=True)
while not engines.empty(): engines.get().quit()
