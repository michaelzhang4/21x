"""`ask build`: lessons that pass the check, with the evidence attached, as the files the app reads (SCHEMA.md, "Built
format"). A lesson is worked out again only when it, its chapter's patterns, this program or the games database changed;
engine answers come from the shared cache, so building twice is quick.
"""
import hashlib
import json
import os
import re
import sys
import time

import chess

import lessons as L
from facts import story
from look import FREE, RATINGS, Looker, after, classify, score_of, threat
from position import MATE, PositionError, win
from service import DATA, Client, step_aside, write_atomic
from facts import passed_to

VERSION = 2                     # raise it when the built files should change although no lesson did
# Nodes: one search over all the legal moves, then a proper look at those that could be good or that people play, and a long one at
# the best. What the check, `ask pos` and `ask try` have searched already isn't searched again.
TABLE, FAIR, BEST = 300_000, 60_000, 150_000


# ======================================================================== Pieces of the built format

def strip(x):
    """The author's notes to the checker and to themselves stay out of the app."""
    if isinstance(x, dict):
        return {k: strip(v) for k, v in x.items() if k != "checked" and not k.startswith("_")}
    return [strip(v) for v in x] if isinstance(x, list) else x


def marks(d, src):
    """Arrows and squares as objects."""
    for key in ("arrows", "squares"):
        d.pop(key, None)
        out = []
        for s in src.get(key) or []:
            m = re.fullmatch(r"([a-h][1-8])\s*-?>?\s*([a-h][1-8])?(?:\s*(\w+))?", s.strip())
            if m:
                out.append({"from": m[1], "to": m[2], "color": m[3] or "green"} if key == "arrows" else {"sq": m[1], "color": m[3] or "yellow"})
        if out:
            d[key] = out
    return d


def place(d, pos):
    """The position, and how it came about when that's known."""
    d["fen"] = pos.board.fen()
    if not pos.from_fen:
        d["path"] = " ".join(m.uci() for m in pos.moves)
    return d


def before(cp):
    """The mover's score -> the same for the side to move after the move; a mate is one move nearer."""
    return -cp - 1 if cp > MATE - 1000 else -cp


class Maker:
    """Turns checked lessons into built ones. V holds every position's value (see lessons.Values)."""

    def __init__(self, V, games):
        self.V, self.games = V, games

    def value(self, board, side):
        """A position's score for `side`."""
        cp = self.V.get(board)
        if cp is None:
            o = L.over(board.fen())
            cp = o["lines"][0]["cp"] if o else None
        return None if cp is None else cp if board.turn == side else -cp

    def line(self, line, side):
        out = []
        for n in line.nodes:
            d = {"san": n.san, "uci": n.move.uci(), "fen": n.after.fen()}
            cp = self.value(n.after, side)
            if cp is not None:
                d["cp"] = cp
            if n.text:
                d["t"] = n.text
            marks(d, n.item)
            out.append(d)
        return out

    def table(self, q):
        """Every legal move, judged: instant feedback on whatever the player tries."""
        out, b = {}, q.pos.board
        for m in sorted(q.scores, key=lambda m: -q.scores[m]):
            loss, child = q.lost(m), q.child(m)
            pv = self.V.pv(child) or []
            n = 8 if loss <= 5 else max(4, min(12, story(child, pv, child.turn)["plies"]))
            reply, c = [], child.copy(stack=False)
            for r in pv[:n]:
                reply.append(c.san_and_push(r))
            out[m.uci()] = {"san": b.san(m), "cp": q.scores[m], "win": round(win(q.scores[m]), 1), "cls": classify(loss), "reply": reply,
                            "maia": {str(r): round(q.people[r]["moves"].get(m.uci(), 0), 4) for r in RATINGS}}
        return out

    def humans(self, q, m):
        return {str(r): round(q.people[r]["moves"].get(m.uci(), 0), 4) for r in RATINGS}

    def ask(self, d, step, q, free, practical, side):
        """Everything an ask step gets besides its position."""
        b, name = q.pos.board, chess.COLOR_NAMES[side]
        src = step.data
        if step.opponent is not None and isinstance(src.get("opponent"), dict):
            d["opponent"] = marks(dict(d["opponent"]), src["opponent"])
            d["opponent"].pop("line", None)
            if step.opponent.nodes:
                d["opponent"]["line"] = self.line(step.opponent, side)
        ev = {"humans": {}}
        for r in RATINGS:
            x = q.people[r]
            top = sorted(((u, p) for u, p in x["moves"].items() if p >= 0.02), key=lambda t: -t[1])[:8]
            ev["humans"][str(r)] = {"top": [[b.san(chess.Move.from_uci(u)), round(p, 4)] for u, p in top], "win": x["win"], "draw": x["draw"], "loss": x["loss"]}
        self.add(ev, "games", self.games.at(b, name))
        t = threat(b, q.best, free) if free else None
        if t and t[0]["kind"] in ("mate", "material", "strong"):
            ev["threat"] = t[0]["sans"][:max(1, t[0]["plies"])]
        self.add(ev, "model", self.games.model(b, name, None))
        d["evidence"] = ev
        d["plans"] = []
        for p, x, line, also in step.plans:
            m = line.nodes[0].move
            y = marks(strip(x), x)
            y.update(uci=m.uci(), line=self.line(line, side))
            e = {"cp": q.scores[m], "win": round(win(q.scores[m]), 1), "humans": self.humans(q, m), "practical": practical[m]}
            self.add(e, "games", self.games.at(q.child(m), name))
            query = x.get("query")
            if query:
                self.add(e, "similar", self.games.similar(b, name, query))
            self.add(e, "model", self.games.model(b, name, query) if query else self.games.model(q.child(m), name, None))
            y["evidence"] = e
            d["plans"].append(y)
        d["mistakes"] = []
        for p, x, line, m in step.mistakes:
            y = marks(strip(x), x)
            y.update(uci=m.uci(), cp=q.scores[m], win=round(win(q.scores[m]), 1), humans=self.humans(q, m), line=self.line(line, side))
            d["mistakes"].append(y)
        if step.fine:
            d["also_fine"] = [dict(strip(x), uci=m.uci(), cp=q.scores[m], win=round(win(q.scores[m]), 1), humans=self.humans(q, m)) for _, x, m in step.fine]
        d["table"] = self.table(q)

    @staticmethod
    def add(d, key, value):
        if value:
            d[key] = value

    def lesson(self, l, frees, practicals):
        d = strip(l.data)
        place(d, l.start_pos)
        by = {p.path: p.q for p in l.parts if p.q}
        steps = []
        for s in l.steps:
            y = marks(strip(s.data), s.data)
            place(y, s.pos)
            y.pop("line", None)
            if s.line and s.line.nodes:
                y["line"] = self.line(s.line, l.side)
            q = by.get(s.path)
            if q:
                self.ask(y, s, q, frees.get(s.path), practicals[s.path], l.side)
            steps.append(y)
        d["steps"] = steps
        d["practice"] = []
        for pr in l.practice:
            q, side = by[pr.path], pr.pos.board.turn
            y = marks(strip(pr.data), pr.data)
            place(y, pr.pos)
            y.update(uci=pr.answers[0].uci(), line=self.line(pr.line, side), table=self.table(q))
            d["practice"].append(y)
        return d


class Games:
    """The databases, when they're there. A failure costs the evidence, never the build."""

    def __init__(self):
        self.db, self.trouble = None, None
        try:
            import gamesdb
            self.db = gamesdb
        except Exception as e:
            self.trouble = f"{type(e).__name__}: {e}"

    @staticmethod
    def stamp():
        out = []
        for n in ("games.current", "gamesdb.py"):
            p = os.path.join(DATA, n) if n.endswith("current") else os.path.join(L.COACH, "tools", n)
            try:
                with open(p, "rb") as f:
                    out.append(hashlib.sha1(f.read()).hexdigest()[:12] + (str(os.stat(p).st_mtime_ns) if n.endswith("current") else ""))
            except OSError:
                out.append("none")
        return "-".join(out)

    def call(self, f, *a):
        if not self.db:
            return None
        try:
            return getattr(self.db, f)(*a)
        except Exception as e:
            self.trouble = f"{f}: {type(e).__name__}: {e}"
            return None

    def at(self, board, side):
        return self.call("position_stats", board.fen(), side)

    def similar(self, board, side, query):
        return self.call("similar_stats", board.fen(), side, query)

    def model(self, board, side, query):
        return self.call("model_games", board.fen(), side, query, 3)


# ======================================================================== One chapter

def work_out(ls, eng, games):
    """Everything the built files need beyond what the check already searched. -> [built lesson]"""
    if not ls:
        return []
    V = L.Values(eng)
    for l in ls:
        for p in l.parts:
            for k, g in p.V.got.items():
                if g[0] > V.got.get(k, (0,))[0]:
                    V.got[k] = g
    qs = [(p.n, p.q) for l in ls for p in l.parts if p.q]
    for (_, q), r in zip(qs, eng.c.sf([{"fen": q.pos.board.fen(), "nodes": TABLE, "pvs": q.pos.board.legal_moves.count(), "unit": n} for n, q in qs])):
        for x in r["lines"]:
            m = chess.Move.from_uci(x["pv"][0])
            V.know(q.child(m), r["nodes"] // len(r["lines"]), before(x["cp"]), [chess.Move.from_uci(u) for u in x["pv"][1:]])
    for near, nodes in ((8, FAIR), (2.5, BEST)):            # a move can turn out better on a second look, so the best ones get a third
        for n, q in qs:
            q.score(V)
            for m in q.scores:
                if q.lost(m) <= near:
                    V.need(q.child(m), nodes, n)
                elif q.share(m) >= 0.05:
                    V.need(q.child(m), FAIR, n)
        V.run()
    for _, q in qs:
        q.score(V)
    # What the other side would do with a free move, and how people do after each plan.
    asks = [(l, p.at, p.q) for l in ls for p in l.parts if p.q and not p.fresh]
    jobs, where = [], []
    for k, (l, s, q) in enumerate(asks):
        b = passed_to(q.pos.board, not q.pos.board.turn)
        if b is not None and b.is_valid() and any(b.generate_legal_moves()):
            jobs.append({"fen": b.fen(), "nodes": FREE, "pvs": 2})
            where.append(k)
    frees = {(id(asks[k][0]), asks[k][1].path): r for k, r in zip(where, eng.c.sf(jobs) if jobs else [])}
    firsts = [(l, s, m, q.pos.after(m).boards()) for l, s, q in asks for m in dict.fromkeys(line.nodes[0].move for _, _, line, _ in s.plans)]
    prac = {}
    for (l, s, m, _), r in zip(firsts, eng.people([bs for *_, bs in firsts])):
        prac.setdefault((id(l), s.path), {})[m] = {str(k): round(100 - score_of(x), 1) for k, x in r.items()}
    make = Maker(V, games)
    return [make.lesson(l, {p: r for (i, p), r in frees.items() if i == id(l)}, {p: r for (i, p), r in prac.items() if i == id(l)}) for l in ls]


def chapter(ch, files, out, cache, eng, games, reach, force=False, say=print):
    """Build one chapter. -> (index entry or None, number of lessons with errors)"""
    if not ch.ok or ch.rep.errors:
        L.show_report(ch.rep)
        say(f"{ch.id}: not built, because chapter.json has errors")
        return None, 1
    store = os.path.join(cache, ch.id + ".json")
    try:
        with open(store, encoding="utf-8") as f:
            old = json.load(f)
    except (OSError, ValueError):
        old = {}
    common = json.dumps([VERSION, ch.id, ch.patterns, Games.stamp()])
    keys, fresh = {}, []
    for f in files:
        with open(f, "rb") as h:
            keys[f] = hashlib.sha256(common.encode() + h.read()).hexdigest()
        if force or old.get(os.path.basename(f), {}).get("key") != keys[f]:
            fresh.append(f)
    ls = [L.Lesson(f, ch) for f in fresh]
    others = L.elsewhere({os.path.abspath(f) for f in files})
    for l in ls:
        l.words(others)
    parts = L.parts_of([l for l in ls if not l.rep.errors])            # a lesson with errors already isn't worth the searches
    L.judge(parts, eng, L.Verdicts())
    good = [l for l in ls if not l.rep.errors]
    new, failed, ids, built = dict(zip([l.file for l in good], work_out(good, eng, games))), 0, {}, []
    now = {}
    for f in files:
        n = os.path.basename(f)
        l = next((x for x in ls if x.file == os.path.abspath(f)), None)
        if l and l.rep.errors:
            failed += 1
            L.show_report(l.rep)
            last = old.get(n)
            say(f"  {n} has errors: " + ("its last good build stays in the course until they're fixed" if last else "left out until they're fixed"))
            if not last:
                continue
            now[n], d = last, last["built"]
        elif l:
            d = new[l.file]
            now[n] = {"key": keys[f], "warnings": len(l.rep.warnings), "built": d}
        else:
            now[n], d = old[n], old[n]["built"]
        if d["id"] in ids:
            say(f"  {n}: its id '{d['id']}' is also {ids[d['id']]}'s; left out")
            failed += 1
            continue
        ids[d["id"]] = n
        built.append(d)
    top = strip(ch.data)
    top["maps"] = [place(marks(strip(m), m), pos) for _, m, pos in ch.maps if pos]
    write_atomic(os.path.join(out, ch.id + ".json"), json.dumps({**top, "lessons": built}, ensure_ascii=False, separators=(",", ":")))
    write_atomic(store, json.dumps(now, ensure_ascii=False, separators=(",", ":")))
    share = reach(ch)
    entry = {k: top[k] for k in ("id", "title", "group", "order", "blurb") if k in top}
    if share is not None:
        entry["reach"] = share
    entry["lessons"] = [{**{k: d[k] for k in ("id", "title", "kind", "level", "patterns") if k in d}, "asks": sum(s["type"] == "ask" for s in d["steps"]), "practice": len(d["practice"])} for d in built]
    entry["patterns"] = top.get("patterns", [])
    warn = sum(x.get("warnings", 0) for x in now.values())
    say(f"{ch.id}: {len(built)} lesson{'s' if len(built) != 1 else ''} ({len(good)} new or changed), {sum(x['asks'] for x in entry['lessons'])} questions, {sum(x['practice'] for x in entry['lessons'])} practice positions"
        + (f"; the player meets it in {100 * share:.1f}% of games as Black" if share is not None else "") + (f"; {failed} with errors" if failed else "") + (f"; {warn} warnings (`ask check {ch.id}`)" if warn else ""))
    return entry, failed


def reach_of():
    """A function giving the share of the player's games that enter a chapter's lines, each game counted once."""
    state = {}

    def share(ch):
        if not ch.lines:
            return None
        if "r" not in state:
            try:
                from reachable import Reach
                state["r"] = Reach()
            except Exception as e:
                state["r"] = None
                print(f"(no reach: {type(e).__name__}: {e})", file=sys.stderr)
        return round(state["r"].chance({p.board.epd() for p in ch.lines}), 5) if state["r"] else None

    return share


# ======================================================================== The index

class Lock:
    """One at a time, across processes."""

    def __init__(self, path):
        self.path = path

    def __enter__(self):
        import msvcrt
        self.f = open(self.path, "a+b")
        for _ in range(6000):
            self.f.seek(0)
            try:
                return msvcrt.locking(self.f.fileno(), msvcrt.LK_NBLCK, 1)
            except OSError:
                time.sleep(0.1)
        raise RuntimeError(f"{self.path} stays locked")

    def __exit__(self, *_):
        import msvcrt
        self.f.seek(0)
        msvcrt.locking(self.f.fileno(), msvcrt.LK_UNLCK, 1)
        self.f.close()


def index(out, cache, entries, home):
    """index.json: these chapters' entries, and those already there whose chapter still exists."""
    path = os.path.join(out, "index.json")
    with Lock(os.path.join(cache, "index.lock")):
        try:
            with open(path, encoding="utf-8") as f:
                all_ = {c["id"]: c for c in json.load(f)["chapters"]}
        except (OSError, ValueError, KeyError):
            all_ = {}
        all_.update({e["id"]: e for e in entries})
        keep = [c for c in all_.values() if os.path.exists(os.path.join(out, c["id"] + ".json")) and (not home or os.path.isdir(os.path.join(home, c["id"])))]
        rank = {g: i for i, g in enumerate(L.GROUPS)}
        keep.sort(key=lambda c: (c.get("order", 999), rank.get(c.get("group"), 9), c["id"]))
        write_atomic(path, json.dumps({"built": time.strftime("%Y-%m-%dT%H:%M:%S"), "chapters": keep}, ensure_ascii=False, separators=(",", ":")))
    return keep


def main(a):
    out = os.path.abspath(a.out) if a.out else L.BUILD
    cache = os.path.join(out, ".cache") if a.out else os.path.join(DATA, "build-cache")
    os.makedirs(out, exist_ok=True)
    os.makedirs(cache, exist_ok=True)
    say = (lambda *x: print(*x, flush=True)) if not a.json else (lambda *x: None)
    found = L.find(a.target)
    for ch, files, whole in found:
        if not whole:
            raise PositionError(f"build works on whole chapters: ask build {os.path.basename(os.path.dirname(files[0]))}")
    if not found:
        raise PositionError("there are no chapters yet in coach/lessons")
    step_aside()
    eng, games, reach, entries, failed = Looker(Client(rank=2)), Games(), reach_of(), [], 0
    for ch, files, _ in found:
        e, bad = chapter(ch, files, out, cache, eng, games, reach, a.force, say)
        failed += bad
        if e:
            entries.append(e)
            index(out, cache, [e], None if a.out else L.LESSONS)
    if games.trouble:
        print(f"(some database evidence is missing: {games.trouble})", file=sys.stderr)
    if a.json:
        print(json.dumps({"out": out, "chapters": entries, "failed": failed}))
    else:
        say(f"Written to {out}")
    return 1 if failed else 0
