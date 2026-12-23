"""What the engines say about positions, moves and lines, as data. ask.py prints it; lessons.py checks and builds with it.

Winning chances ("win", 0-100) and scores ("cp") are for the side named in each function; "loss" is how many points of
winning chances a move gives up against the best one. "quick" marks what comes from a quick look, because the client didn't want to
wait for the full search (see service.Client); while Maia is loading, what people play is None.
"""
from concurrent.futures import ThreadPoolExecutor

import chess

from facts import captures_that_win, facts, passed_to, story
from position import COLOR, MATE, Position, classify, line_san, win
from service import Client

RATINGS = (1800, 2000, 2200, 2500)
# Nodes. Errors measured in points of winning chances, against much longer searches: one move, judged from the position after it,
# is off by 1.2 on average with 30k nodes, 1.0 with 60k, 0.6 with 120k; an engine that has just searched the position before needs
# only half of that. Five lines in 300k: 0.8. Twenty writers share what the user's own work leaves, often 100k nodes a second for all
# of them, so each look is as short as it can be, and only what a verdict hangs on is searched again.
MAIN, PVS = 600_000, 5          # the first look at a position; says as much about each of its five moves as CHILD does
CHILD = 150_000                 # one move, judged from the position after it
LINE = 60_000                   # each position of a line, from its end; anything that looks wrong is searched again at DEEP
DEEP = 200_000
QUICK = 50_000                  # moves people play, judged in passing
FREE = 120_000                  # what the other side would do with a free move


class Looker:
    def __init__(self, client=None):
        self.c = client or Client()

    # ---- Maia

    def people(self, boards_list, ratings=RATINGS, progress=None):
        """For each list of boards (a position's last ones, oldest first): {1800: {"moves": {uci: p}, "win", "draw", "loss"}, ...}, or None"""
        jobs = [{"boards": [b.fen() for b in bs], "elo": r} for bs in boards_list for r in ratings]
        res = self.c.maia(jobs, progress) if jobs else []
        n = len(ratings)
        return [{r: res[i * n + k] for k, r in enumerate(ratings)} if all(res[i * n:(i + 1) * n]) else None for i in range(len(boards_list))]

    # ---- Stockfish

    def values(self, boards, nodes, progress=None):
        """[{"cp" (side to move), "pv": [Move], "quick"}], one search each."""
        res = self.c.sf([{"fen": b.fen(), "nodes": nodes, "pvs": 1} for b in boards], progress)
        return [{"cp": r["lines"][0]["cp"], "pv": [chess.Move.from_uci(u) for u in r["lines"][0]["pv"]], "quick": "quick" in r} for r in res]

    def children(self, board, moves, nodes, progress=None):
        """{move: {"cp" (for the side making the move), "pv" (from the move on)}}"""
        bs = []
        for m in moves:
            b = board.copy(stack=False)
            b.push(m)
            bs.append(b)
        return {m: {"cp": after(v["cp"]), "pv": [m] + v["pv"], "quick": v["quick"]} for m, v in zip(moves, self.values(bs, nodes, progress))}


def after(cp):
    """A score for the side to move -> for the side that just moved; a mate is one move further away for it."""
    if cp > MATE - 1000:
        return -cp
    if cp < -MATE + 1000:
        return -cp - 1 if cp > -MATE else MATE - 1
    return -cp


def score_of(r):
    """Maia's forecast, as the side to move's expected score 0-100."""
    return 100 * (r["win"] + r["draw"] / 2)


def common(people, least=0.04, most=8):
    """The moves people really play: at least `least` at some rating, most popular first."""
    top = {}
    for r in people.values() if people else ():
        for u, q in r["moves"].items():
            top[u] = max(top.get(u, 0), q)
    return [u for u, q in sorted(top.items(), key=lambda x: -x[1]) if q >= least][:most]


# ======================================================================== ask pos

def threat(board, base, res):
    """What the other side would do with a free move. base: the side to move's best score; res: the search after passing.

    "kind" is mate, material (it wins some, and it stays won), strong (a big gain without material), relief (its own
    piece hangs, and the free move would save it) or none. "worth" counts points of winning chances."""
    if res is None:
        return None
    foe = not board.turn
    b = passed_to(board, foe)
    now = 100 - win(base)
    hangs = bool(captures_that_win(board))
    out = []
    for l in res["lines"]:
        pv = [chess.Move.from_uci(u) for u in l["pv"]]
        if not pv:
            continue
        s = story(b, pv, foe)
        worth = win(l["cp"]) - now
        mate = l["cp"] > MATE - 1000
        kind = "mate" if mate else "material" if s["gain"] >= 100 and worth >= 6 else "strong" if worth >= 10 else "none"
        if hangs and (kind == "strong" or kind == "material" and s["plies"] > 7):
            kind = "relief"
        if out and kind in ("strong", "relief") or (out and kind == "material" and (s["plies"] > 3 or worth < out[0]["worth"] / 2)):
            continue                        # after the first threat, only the plain ones: mates and quick wins of material
        n = (MATE - l["cp"]) if mate else None
        out.append({"san": b.san(pv[0]), "uci": pv[0].uci(), "kind": kind, "worth": round(worth, 1), "words": f"mate in {(n + 1) // 2}" if mate else s["words"], "mate_in": (n + 1) // 2 if mate else None,
                    "line": line_san(b, pv, s["plies"] if kind == "material" else len(pv) if mate else 6), "pv": [m.uci() for m in pv], "sans": sans(b, pv), "plies": s["plies"] if kind == "material" else len(pv) if mate else 6})
    return out


def sans(board, moves, limit=24):
    b = board.copy(stack=False)
    return [b.san_and_push(m) for m in moves[:limit]]


def judge(best, cp):
    loss = max(0.0, win(best) - win(cp))
    return {"cp": cp, "win": round(win(cp), 1), "loss": round(loss, 1), "cls": classify(loss)}


def look(eng, p, nodes=MAIN, pvs=PVS, extra=()):
    """Everything `ask pos` shows, as data. extra: more moves to judge."""
    b = p.board
    out = {"line": p.line(), "fen": b.fen(), "turn": COLOR[b.turn], "facts": facts(b)}
    if not any(b.generate_legal_moves()):
        out["over"] = "checkmate" if b.is_check() else "stalemate"
        return out
    free = passed_to(b, not b.turn)
    free_ok = free is not None and free.is_valid() and any(free.generate_legal_moves())

    with ThreadPoolExecutor(2) as ex:
        ppl = ex.submit(lambda: eng.people([p.boards()])[0])
        res = eng.c.sf([{"fen": b.fen(), "nodes": nodes, "pvs": pvs}] + ([{"fen": free.fen(), "nodes": FREE, "pvs": 2}] if free_ok else []))
        ppl = ppl.result()
    top = {chess.Move.from_uci(l["pv"][0]): {"cp": l["cp"], "pv": [chess.Move.from_uci(u) for u in l["pv"]], "quick": "quick" in res[0]} for l in res[0]["lines"]}
    want = [chess.Move.from_uci(u) for u in common(ppl)] + [m for _, m in captures_that_win(b)[:3]] + list(extra)
    kids = eng.children(b, [m for m in dict.fromkeys(want) if m not in top], QUICK)
    known = {**kids, **top}
    best = max(v["cp"] for v in known.values())
    out.update(cp=best, win=round(win(best), 1), depth=res[0]["depth"], nodes=res[0]["nodes"], quick=any(v["quick"] for v in known.values()))
    share = lambda m: {r: x["moves"].get(m.uci(), 0) for r, x in ppl.items()} if ppl else None
    row = lambda m, v: {"san": b.san(m), "uci": m.uci(), **judge(best, v["cp"]), "quick": v["quick"], "line": line_san(b, v["pv"], 10), "sans": sans(b, v["pv"]), "people": share(m)}
    out["best"] = [row(m, v) for m, v in top.items()]
    out["people"] = out["forecast"] = None
    if ppl:
        seen = [m for m in known if m in kids or max(share(m).values()) >= 0.01]
        out["people"] = sorted((row(m, known[m]) for m in seen), key=lambda x: -sum(x["people"].values()))
        out["forecast"] = {r: round(score_of(x), 1) for r, x in ppl.items()}
    out["threats"] = threat(b, best, res[1]) if free_ok else None
    out["threats_quick"] = free_ok and "quick" in res[1]
    # Captures that look free: say what the engine thinks of them.
    out["free"] = []
    for g, m in captures_that_win(b):
        if m in known:
            out["free"].append({"san": b.san(m), "gain": g, **judge(best, known[m]["cp"]), "quick": known[m]["quick"]})
    return out


# ======================================================================== ask try

def judge_moves(eng, p, moves, nodes=CHILD):
    """Each move against the best one, both judged from the position after them; the reply, and how people do with it."""
    b, side = p.board, p.board.turn
    main = eng.c.sf([{"fen": b.fen(), "nodes": MAIN, "pvs": PVS}])[0]
    first = chess.Move.from_uci(main["lines"][0]["pv"][0])
    todo = list(dict.fromkeys([first] + list(moves)))
    with ThreadPoolExecutor(2) as ex:
        ppl = ex.submit(lambda: eng.people([p.boards()] + [p.after(m).boards() for m in todo]))
        kids = eng.children(b, todo, nodes)
        ppl = ppl.result()
    # The first look can be wrong about which move is best: anything it liked nearly as much gets the same closer look.
    more = [m for l in main["lines"][1:] for m in [chess.Move.from_uci(l["pv"][0])] if m not in kids and win(l["cp"]) > win(kids[first]["cp"]) + 1]
    kids.update(eng.children(b, more, nodes))
    best_move = max(kids, key=lambda m: kids[m]["cp"])
    best = kids[best_move]["cp"]
    out = {"line": p.line(), "fen": b.fen(), "turn": COLOR[side], "cp": best, "win": round(win(best), 1), "best": b.san(best_move), "best_line": line_san(b, kids[best_move]["pv"], 8), "quick": kids[best_move]["quick"], "moves": []}
    here, there = ppl[0], dict(zip(todo, ppl[1:]))
    top = there.get(best_move) or eng.people([p.after(best_move).boards()])[0]
    practical = lambda ppl: ppl and {r: round(100 - score_of(x), 1) for r, x in ppl.items()}
    out["best_practical"] = practical(top)
    for m in moves:
        v = kids[m]
        s = story(b, v["pv"], side)
        d = {"san": b.san(m), "uci": m.uci(), **judge(best, v["cp"]), "quick": v["quick"] or kids[best_move]["quick"], "sans": sans(b, v["pv"]), "line": line_san(b, v["pv"], 12), "story": s["words"], "gain": s["gain"],
             "story_line": line_san(b, v["pv"], max(s["plies"], 2)), "people": here and {r: here[r]["moves"].get(m.uci(), 0) for r in here}, "practical": practical(there[m])}
        out["moves"].append(d)
    return out


# ======================================================================== ask line

def walk(eng, start, moves, nodes=LINE, confirm=5, progress=None, deep=DEEP):
    """A line, position by position. Scores are for the side to move at the start ("me").

    -> {"cp": before the first move, "rows": [{"san", "side", "cp", "win", "loss" (what that move gave up, for whoever
    played it), "better": SAN line that was better, "quick"}]}.  Moves that seem to lose `confirm` points or more are looked at again,
    longer, before we say so."""
    me = start.turn
    bs = [start.copy(stack=False)]
    for m in moves:
        b = bs[-1].copy(stack=False)
        b.push(m)
        bs.append(b)
    vals = eng.values(bs[::-1], nodes, progress)[::-1]          # from the end, so that each position profits from the one after it

    def lost(i):          # what move i gave up, seen by the player who made it
        return win(vals[i]["cp"]) - win(after(vals[i + 1]["cp"]))

    again = sorted({k for i in range(len(moves)) if lost(i) >= confirm for k in (i, i + 1)}, reverse=True)
    if again and deep > nodes:
        for k, v in zip(again, eng.values([bs[k] for k in again], deep)):
            vals[k] = v
    # A move can't be better than the best move: if it scores higher after than before, the look before was too short.
    rows = []
    for i, m in enumerate(moves):
        b = bs[i]
        cp = after(vals[i + 1]["cp"])
        l = max(0.0, lost(i))
        better = vals[i]["pv"]
        mine = b.turn == me
        rows.append({"san": b.san(m), "uci": m.uci(), "side": COLOR[b.turn], "mine": mine, "cp": cp if mine else -cp, "win": round(win(cp if mine else -cp), 1), "loss": round(l, 1), "cls": classify(l), "quick": vals[i]["quick"] or vals[i + 1]["quick"],
                     "better": line_san(b, better, 8) if better and better[0] != m and l > 2 else None, "better_san": b.san(better[0]) if better and better[0] != m else None, "fen": bs[i + 1].fen()})
    return {"cp": vals[0]["cp"], "win": round(win(vals[0]["cp"]), 1), "quick": vals[0]["quick"], "side": COLOR[me], "rows": rows, "end": bs[-1], "vals": vals, "boards": bs}


# ======================================================================== ask human

def likely(eng, p, elo=2000, plies=8, oppo=None, least=0.05, most=10, branch=4):
    """How a game between people rated `elo` goes on: the likeliest line, and the branches off it."""
    def ask(ps):
        js = [{"boards": [b.fen() for b in q.boards()], "elo": elo if q.board.turn == p.board.turn else (oppo or elo), "oppo": (oppo or elo) if q.board.turn == p.board.turn else elo} for q in ps]
        return eng.c.maia(js, wait=True) if js else []

    over = lambda q: not any(q.board.generate_legal_moves())
    me = p.board.turn
    view = lambda q, r: round(score_of(r) if q.board.turn == me else 100 - score_of(r), 1)
    main, q, share, side = [], p, 1.0, []
    r = ask([q])[0]
    out = {"line": p.line(), "fen": p.board.fen(), "turn": COLOR[me], "elo": elo, "oppo": oppo or elo, "start": view(p, r)}
    for i in range(plies):
        if over(q):
            break
        ranked = sorted(r["moves"].items(), key=lambda x: -x[1])
        for u, pr in ranked[1:6]:
            if share * pr >= least:
                m = chess.Move.from_uci(u)
                side.append({"at": i, "p": pr, "share": share * pr, "pos": q.after(m), "moves": [(m, pr)], "from": q})
        m = chess.Move.from_uci(ranked[0][0])
        main.append({"san": q.board.san(m), "uci": m.uci(), "p": ranked[0][1], "others": [[q.board.san(chess.Move.from_uci(u)), x] for u, x in ranked[1:4] if x >= 0.05]})
        share *= ranked[0][1]
        q = q.after(m)
        if i < plies - 1 or not over(q):
            r = ask([q])[0]
    out["main"] = main
    out["share"] = share
    out["end"] = view(q, r) if not over(q) else None
    side.sort(key=lambda s: -s["share"])
    side = side[:most]
    for _ in range(branch):
        live = [s for s in side if not over(s["pos"]) and not s.get("done")]
        for s, rr in zip(live, ask([s["pos"] for s in live])):
            s["last"] = view(s["pos"], rr)
            u, pr = max(rr["moves"].items(), key=lambda x: x[1])
            m = chess.Move.from_uci(u)
            s["moves"].append((m, pr))
            s["pos"] = s["pos"].after(m)
    live = [s for s in side if not over(s["pos"])]
    for s, rr in zip(live, ask([s["pos"] for s in live])):
        s["last"] = view(s["pos"], rr)
    out["branches"] = [{"at": s["at"], "p": s["p"], "share": s["share"], "line": line_san(s["from"].board, [m for m, _ in s["moves"]]), "ps": [round(x, 3) for _, x in s["moves"]], "end": s.get("last"), "sans": sans(s["from"].board, [m for m, _ in s["moves"]])} for s in side]
    # What each move of the main line gives up, so it's clear where people go wrong.
    w = walk(eng, p.board, [chess.Move.from_uci(x["uci"]) for x in main], nodes=30_000, confirm=6, deep=CHILD)
    for x, row in zip(main, w["rows"]):
        x["loss"], x["better"], x["quick"] = row["loss"], row["better_san"], row["quick"]
    out["line_sans"] = line_san(p.board, [chess.Move.from_uci(x["uci"]) for x in main])
    return out
