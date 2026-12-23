"""How often the player's games as Black come through a position, from coach/data/reach.json, and what the opening trainer has
taught them to play there (library/hyperdragon.json).

reach.json holds Black's decisions, each with its total probability. To answer "how many games enter any of these lines"
without counting a game twice, we need the whole graph: Black answers with the repertoire move, White's replies have the
probabilities reach.py used (the mean of Maia's at the four ratings, in its cache). Building it takes a second or so,
and it is kept in reach-graph.json until reach.json changes.
"""
import functools
import json
import os

import chess

from position import Position, line_san, parse_position
from service import write_atomic

COACH = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(COACH, "data")
FILE, CACHE, GRAPH, KNOWN = (os.path.join(DATA, n) for n in ("reach.json", "reach-cache-gpu.json", "reach-graph.json", "trainer.json"))
LIBRARY = os.path.join(os.path.dirname(COACH), "library", "hyperdragon.json")
START = chess.Board().epd()


def stamp():
    return [2] + [[round(os.path.getmtime(f), 3), os.path.getsize(f)] if os.path.exists(f) else None for f in (FILE, CACHE)]


class Library:
    """The opening trainer's lines: {position: moves}. With Black to move that's what it has taught the player (one move, or two where
    different lines meet); with White to move, what its White plays. Read from the library once, then kept in trainer.json."""

    def __init__(self, path=LIBRARY, known=KNOWN):
        now = [round(os.path.getmtime(path), 3), os.path.getsize(path)]
        try:
            with open(known, encoding="utf-8") as f:
                d = json.load(f)
            if d["stamp"] == now:
                self.at = d["at"]
                return
        except (OSError, ValueError, KeyError):
            pass
        self.at, b = {}, chess.Board()
        with open(path, encoding="utf-8") as f:
            todo = [(json.load(f)["tree"], 0)]
        while todo:                                    # (node, how many moves lead to it); b follows
            node, depth = todo.pop()
            while len(b.move_stack) >= max(1, depth):
                b.pop()
            if depth:
                b.push_uci(node["m"])
            for c in node.get("c", ()):
                here = self.at.setdefault(b.epd(), [])
                if c["m"] not in here:
                    here.append(c["m"])
                todo.append((c, depth + 1))
        write_atomic(known, json.dumps({"stamp": now, "at": self.at}, separators=(",", ":")))

    def moves(self, board):
        return [chess.Move.from_uci(u) for u in self.at.get(board.epd(), ())]

    def knows(self, board, move):
        return move.uci() in self.at.get(board.epd(), ())


@functools.lru_cache(1)
def library():
    """The trainer's library, or None when it isn't there."""
    try:
        return Library()
    except (OSError, ValueError, KeyError):
        return None


class Reach:
    def __init__(self):
        with open(FILE, encoding="utf-8") as f:
            self.nodes = json.load(f)["positions"]
        self.by = {d["key"]: d for d in self.nodes}
        self.floor = min((d["reach"] for d in self.nodes), default=1)
        self.edges = self.load()

    def load(self):
        """{position before White's move: [[position after it, probability], ...]}"""
        now = stamp()
        try:
            with open(GRAPH, encoding="utf-8") as f:
                g = json.load(f)
            if g["stamp"] == now:
                return g["edges"]
        except (OSError, ValueError, KeyError):
            pass
        with open(CACHE, encoding="utf-8") as f:
            policy = json.load(f)["maia"]
        edges = {}

        def add(path, board):
            k = board.epd()
            if k in edges or board.turn != chess.WHITE:
                return
            avg = {}
            for r in policy.get(" ".join(path), {}).values():
                for u, q in r["m"].items():
                    avg[u] = avg.get(u, 0) + q / 4
            out = []
            for u, q in avg.items():
                board.push_uci(u)
                out.append([board.epd(), round(q, 6)])
                board.pop()
            edges[k] = out

        add([], chess.Board())
        for d in self.nodes:
            b = chess.Board()
            for u in d["path"] + [d["rep"]]:
                b.push_uci(u)
            d["_after"] = b.epd()
            add(d["path"] + [d["rep"]], b)
        g = {"stamp": now, "edges": edges}
        write_atomic(GRAPH, json.dumps(g, separators=(",", ":")))
        return edges

    def after(self, d):
        """The position after the player's repertoire move in a Black decision."""
        if "_after" not in d:
            b = chess.Board(d["fen"])
            b.push_uci(d["rep"])
            d["_after"] = b.epd()
        return d["_after"]

    def chance(self, targets):
        """The share of games that pass through at least one of these positions (EPDs), each game counted once."""
        targets, memo = set(targets), {}
        if START in targets:
            return 1.0

        def white(k):
            if k in targets:
                return 1.0
            if k not in memo:
                memo[k] = 0.0                       # a repetition adds nothing
                memo[k] = sum(q * (1.0 if c in targets else black(c)) for c, q in self.edges.get(k, ()))
            return memo[k]

        def black(k):
            d = self.by.get(k)
            return white(self.after(d)) if d else 0.0

        return white(START)

    def below(self, key):
        """Black's decisions in this position or after it."""
        out, seen, todo = [], set(), [key]
        while todo:
            k = todo.pop()
            if k in seen:
                continue
            seen.add(k)
            if k in self.by:
                out.append(self.by[k])
                todo.append(self.after(self.by[k]))
            todo += [c for c, _ in self.edges.get(k, ())]
        return out


def listing(text, by="teach", limit=30):
    p, r = parse_position(text), Reach()
    k = p.board.epd()
    rows = r.below(k)
    cost = lambda d: sum(d["loss"].values()) / len(d["loss"])
    rows.sort(key=lambda d: -(d["reach"] * cost(d) if by == "teach" else d["reach"]))
    at = r.chance({k})
    lib = library()

    def taught(d):
        """What the trainer plays there, in SAN: usually one move, none when the library doesn't have the position."""
        b = chess.Board(d["fen"])
        return [b.san(m) for m in lib.moves(b)] if lib else []

    show = lambda d: dict({x: d[x] for x in ("reach", "rep", "repSan", "eval", "loss", "human", "value", "fen", "path")}, line=line_san(chess.Board(), [chess.Move.from_uci(u) for u in d["path"]]), teach=round(d["reach"] * cost(d), 5), trainer=taught(d))
    return {"at": {"line": p.line(), "fen": p.board.fen(), "reach": at if at > 0 or rows else None}, "floor": r.floor, "found": len(rows), "rows": [show(d) for d in rows[:limit]]}
