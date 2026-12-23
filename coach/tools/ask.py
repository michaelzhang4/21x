"""Every `coach/ask` command. Run `coach/ask --help`, or see coach/TOOLS.md.

This file reads arguments and prints; the work is in look.py (engines), facts.py (the board), lessons.py (check, build),
gamesdb.py (databases) and studies.py (what people wrote in public studies).
"""
import argparse
import importlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, "coach", "data")

RATINGS = (1800, 2000, 2200, 2500)
PATIENCE = 12          # seconds; after that `pos`, `try`, `line` and `human` are content with a quick look (see service.Client)


def show(*a):
    print(*a, flush=True)


def looker(a, longer=False):
    """longer: the user asked for a longer search, so that's what they get."""
    from look import Looker
    from service import Client
    question = " ".join([a.command, a.position, *getattr(a, "moves", ())])
    return Looker(Client(patience=None if longer or a.wait else PATIENCE, thrifty=not longer, question=question))


def quick_note(eng):
    """Before the numbers: how far to trust them when the PC was too busy for the full search."""
    c = eng.c
    if c.rough:
        t = c.eta
        about = f"{max(10, round(t, -1)):.0f} seconds" if t < 90 else f"{round(t / 60)} minutes"
        show(wrap(f"QUICK LOOK, because the PC is busy: numbers marked ~ come from short searches and may change, usually by 1 or 2 points, one in ten by 4 or more. "
                  f"The full search follows when there's time. If something hangs on it, ask the same again later, or add --wait (about {about} just now).", 0) + "\n")
    if c.no_maia:
        show("Maia is still loading (it takes minutes after a restart when the disk is busy), so what people play is missing: ask again later, or add --wait.\n")


def pct(x):
    """A share as a whole percentage; '-' when hardly anyone."""
    return "-" if x < 0.005 else f"{100 * x:.0f}"


def pcts(d):
    return "/".join(pct(d[r]) for r in d)


def wrap(text, indent, width=150):
    """Long lists of moves and facts, folded with a hanging indent."""
    out, line = [], ""
    for w in text.split(" "):
        if line and len(line) + 1 + len(w) > width - indent:
            out.append(line)
            line = w
        else:
            line = f"{line} {w}" if line else w
    return ("\n" + " " * indent).join(out + [line])


def board_rows(board, f):
    import chess
    rows = []
    for r in range(7, -1, -1):
        rows.append(f"  {r + 1}  " + " ".join((lambda p: p.symbol() if p else ".")(board.piece_at(chess.square(c, r))) for c in range(8)))
    rows.append("     a b c d e f g h")
    side = lambda c: f"{c}: " + " ".join(f["pieces"][c]) + ("; pawns " + " ".join(f["pawns"][c]["squares"]) if f["pawns"][c]["squares"] else "; no pawns")
    rows[1] += "     " + side("Black")
    rows[6] += "     " + side("White")
    return rows


# ======================================================================== pos

def cmd_pos(a):
    import facts as F
    from look import MAIN, PVS, look
    from position import parse_position
    p = parse_position(a.position)
    eng = looker(a, longer=bool(a.nodes))
    d = look(eng, p, nodes=a.nodes or MAIN, pvs=a.lines or PVS)
    from reachable import library
    lib = library()
    d["trainer"] = [p.board.san(m) for m in lib.moves(p.board)] if lib else None
    if a.json:
        return show(json.dumps(d))
    from position import fmt_cp
    b, me = p.board, d["turn"]
    you = "White" if me == "Black" else "Black"
    q = lambda x: "~" if x["quick"] else ""
    quick_note(eng)
    if d["line"]:
        show(wrap(d["line"], 0))
    show(f"{me} to move, move {b.fullmove_number}.  FEN {d['fen']}\n")
    show("\n".join(board_rows(b, d["facts"])))
    if d["trainer"] is not None:
        name = " or ".join(("..." if me == "Black" else "") + m for m in d["trainer"])
        show("\nOPENING TRAINER: " + (("the player has learnt " if me == "Black" else "its White plays ") + f"{name} here" if name else "it doesn't have this position"))
    show("\nFACTS")
    words = F.in_words(d["facts"], a.full)
    for label, text in words:
        show(f"  {label:<14} {wrap(text, 17)}")
        if label == "Hanging":
            for x in d.get("free", []):
                if x["loss"] > 5:
                    show(f"  {'':<14} but {x['san']} gives up {q(x)}{x['loss']:.0f} points: see `ask try`")
    if "over" in d:
        return show(f"\nThe game is over: {d['over']}.")
    show(f"\nBEST MOVES for {me} (score in pawns and winning chances, both {me}'s; now {q(d)}{fmt_cp(d['cp'])}, {d['win']:.0f}%)")
    for x in d["best"]:
        show(f"  {x['san']:<7}{q(x) + fmt_cp(x['cp']):>7} {x['win']:>3.0f}%  {wrap(x['line'], 22)}")
    show(f"\nIF {me.upper()} DOES NOTHING (a free move for {you})")
    t, r = d["threats"], "~" if d["threats_quick"] else ""
    if t is None:
        show(f"  {me} is in check, so there is no passing.")
    else:
        real = [x for x in t if x["kind"] != "none"]
        for x in real[:3]:
            what = {"strong": "wins no material at once, but gains a lot", "relief": f"{you} would get its hanging piece out of trouble"}.get(x["kind"], x["words"])
            show(f"  {'THREAT ' if x['kind'] != 'relief' else 'Not a threat, but '}{x['san']}: {what} (worth {r}{x['worth']:.0f} points): {wrap(x['line'], 9)}")
        if not real:
            x = t[0]
            show(f"  No direct threat. {you} would most like {x['san']} (worth {r}{max(0, x['worth']):.0f} points): {wrap(x['line'], 2)}")
    if not d["people"]:
        return
    show(f"\nWHAT PEOPLE PLAY (Maia-3, %, both players rated)")
    show("  " + " " * 8 + "".join(f"{r:>6}" for r in RATINGS) + "   gives up")
    for x in d["people"][:10]:
        if max(x["people"].values()) >= 0.01 or x["loss"] <= 2:
            show(f"  {x['san']:<8}" + "".join(f"{pct(x['people'][r]):>6}" for r in RATINGS) + f"   {q(x)}{x['loss']:.0f}" + (f"  {x['cls']}" if x["loss"] > 5 else ""))
    show(f"  {'score':<8}" + "".join(f"{d['forecast'][r]:>6.0f}" for r in RATINGS) + f"   ({me}'s expected score from here, %, by Maia)")


# ======================================================================== try

def cmd_try(a):
    from look import CHILD, judge_moves
    from position import fmt_cp, parse_move, parse_position, PositionError, tokens
    p = parse_position(a.position)
    moves, bad = [], []
    for _, _, t in tokens(" ".join(a.moves)):
        try:
            m = parse_move(p.board, t)
            if m not in moves:
                moves.append(m)
        except PositionError as e:
            bad.append((t, str(e)))
    if not moves:
        raise PositionError("; ".join(f"{t}: {e}" for t, e in bad))
    eng = looker(a, longer=a.deep)
    d = judge_moves(eng, p, moves, nodes=CHILD * (4 if a.deep else 1))
    if a.json:
        return show(json.dumps(dict(d, illegal=dict(bad))))
    me = d["turn"]
    q = lambda x: "~" if x["quick"] else ""
    quick_note(eng)
    if d["line"]:
        show(wrap(d["line"], 0))
    show(f"{me} to move. Best: {d['best']} {q(d)}{fmt_cp(d['cp'])}, {d['win']:.0f}% winning chances for {me}.  {wrap(d['best_line'], 2)}")
    if d["best_practical"]:
        show(f"After it {me}'s expected score between people of 1800/2000/2200/2500 is {'/'.join(f'{v:.0f}' for v in d['best_practical'].values())}%.")
    show()
    for x in sorted(d["moves"], key=lambda x: x["loss"]):
        verdict = {"best": "as good as any", "good": "good", "ok": "playable"}.get(x["cls"], x["cls"].upper())
        show(f"{x['san']}  gives up {q(x)}{x['loss']:.0f} points: {verdict}   ({q(x)}{fmt_cp(x['cp'])}, {x['win']:.0f}%)")
        show(f"  Line     {wrap(x['line'], 11)}")
        if abs(x["gain"]) >= 100:
            show(f"  Result   {me} {x['story']}: {wrap(x['story_line'], 11)}")
        if x["people"]:
            show(f"  People   {'/'.join(pct(v) for v in x['people'].values())}% play it at 1800/2000/2200/2500; {me} then scores {'/'.join(f'{v:.0f}' for v in x['practical'].values())}%")
    for t, e in bad:
        show(f"{t}  not possible: {e}")


# ======================================================================== line

def cmd_line(a):
    from facts import story
    from look import LINE, walk
    from position import fmt_cp, label, parse_position, play
    p = parse_position(a.position)
    moves = play(p.board.copy(), " ".join(a.moves), numbers=not p.from_fen)
    eng = looker(a, longer=a.deep)
    d = walk(eng, p.board, moves, nodes=LINE * (4 if a.deep else 1))
    s = story(p.board, moves, p.board.turn, limit=len(moves))
    if a.json:
        return show(json.dumps({k: v for k, v in d.items() if k not in ("end", "vals", "boards")} | {"fen": d["end"].fen(), "material": s["words"]}))
    me = d["side"]
    q = lambda x: "~" if x["quick"] else ""
    quick_note(eng)
    if d["rows"] and p.line():
        show(wrap(p.line(), 0))
    show(f"Scores and winning chances are {me}'s. Before the line: {q(d)}{fmt_cp(d['cp'])}, {d['win']:.0f}%.\n")
    b = p.board.copy()
    for m, r in zip(moves, d["rows"]):
        n = label(b)
        note = "" if r["loss"] <= 5 else f"   <-- {r['side']} gives up {q(r)}{r['loss']:.0f} ({r['cls']})"
        if r["better"] and r["loss"] > 5:
            note += f"; better {wrap(r['better'], 8)}"
        elif r["loss"] > 2 and r["better_san"]:
            note = f"   ({r['better_san']} was {q(r)}{r['loss']:.0f} better)"
        show(f"  {n + r['san']:<12} {q(r) + fmt_cp(r['cp']):>7} {r['win']:>4.0f}%{note}")
        b.push(m)
    show(f"\nMaterial over the line: {me} {s['words']}." if s["words"] != "material stays level" else "\nMaterial stays level.")
    show(f"FEN at the end: {d['end'].fen()}")


# ======================================================================== human

def cmd_human(a):
    from look import likely
    from position import parse_position
    p = parse_position(a.position)
    eng = looker(a)
    d = likely(eng, p, elo=a.elo, plies=a.plies, oppo=a.oppo)
    if a.json:
        return show(json.dumps(d))
    me = d["turn"]
    quick_note(eng)
    if d["line"]:
        show(wrap(d["line"], 0))
    who = f"both players {d['elo']}" if d["elo"] == d["oppo"] else f"{me} {d['elo']}, the other side {d['oppo']}"
    show(f"{me} to move; {who}. {me}'s expected score now {d['start']:.0f}%.\n")
    show(f"MOST LIKELY LINE ({100 * d['share']:.1f}% of games go exactly this way" + (f"; {me} then scores {d['end']:.0f}%)" if d["end"] is not None else ")"))
    import chess
    b = p.board.copy()
    for x in d["main"]:
        n = f"{b.fullmove_number}{'.' if b.turn else '...'}"
        also = "  else " + ", ".join(f"{s} {100 * q:.0f}%" for s, q in x["others"]) if x["others"] else ""
        cost = f"  gives up {'~' if x['quick'] else ''}{x['loss']:.0f} ({x['better']} is better)" if x["loss"] > 5 and x["better"] else ""
        show(f"  {n + x['san']:<12} {100 * x['p']:>3.0f}%{also}{cost}")
        b.push(chess.Move.from_uci(x["uci"]))
    if d["branches"]:
        show("\nBRANCHES (share of games that turn off there, then the likeliest way on)")
        for x in d["branches"]:
            show(f"  {100 * x['share']:>3.0f}%  {wrap(x['line'], 8)}" + (f"   ({me} scores {x['end']:.0f}%)" if x["end"] is not None else ""))


# ======================================================================== reach

def cmd_reach(a):
    import reachable
    d = reachable.listing(a.position, by=a.by, limit=a.limit)
    if a.json:
        return show(json.dumps(d))
    t = d["at"]
    if t["reach"] is not None:
        show(f"{t['line'] or 'The start'}: {100 * t['reach']:.1f}% of the player's games as Black come through here.")
    else:
        show(f"{t['line']}: not in reach.json, so it comes up less than about once in {round(1 / max(d['floor'], 1e-9)):,} games as Black.")
    show(f"{d['found']} of their decisions are in or after it; the first {len(d['rows'])} by {'reach x what people lose there' if a.by == 'teach' else 'reach'}:\n")
    show("  games   1800  2000  2200  2500   their move        position")
    show("     %    points lost, on average")
    for r in d["rows"]:
        mark = "" if not r["trainer"] else " (trainer)" if r["repSan"] in r["trainer"] else f"; {r['trainer'][0]} (trainer)"
        show(f"  {100 * r['reach']:>5.2f} " + "".join(f"{r['loss'][str(x)]:>6.1f}" for x in RATINGS) + f"   {r['repSan'] + mark:<16}  {r['line']}")
    show("\n(trainer) = the opening trainer's library has this position, and the player has learnt that move. Without the mark it's only what\nStockfish would play: never tell the player that the trainer plays it.")


# ======================================================================== service

def cmd_service(a):
    import time
    import service
    h = service.find()
    if a.what == "stop" and h:
        service.post(h["port"], "/stop", {})
        while (service.find() or {}).get("pid") == h["pid"]:          # someone who waits may have started the next one already
            time.sleep(0.1)
        show("stopped")
        h = None
    if a.what == "restart" and h:
        service.spawn(["--launch", "--replace"], service.subprocess.DEVNULL)
        show("(the new one loads Maia first, which takes minutes when the disk is busy; until then the old one answers)")
        old, end = h["pid"], time.time() + 1800
        while (h := service.find() or {"pid": old})["pid"] == old and time.time() < end:
            time.sleep(0.5)
        if h["pid"] == old:
            show("it didn't take over; see `ask service log`")
            return 1
    if a.what in ("start", "restart"):
        service.ensure()
        h = service.find()
    if a.what == "log":
        with open(service.LOG, encoding="utf-8", errors="replace") as f:
            return show("".join(f.readlines()[-30:]).rstrip())
    if a.what != "stop":
        if a.json or not h:
            return show(json.dumps(h, indent=1) if a.json else "not running (it starts by itself)")
        took, wait = sorted(t for t, _ in h["took"]), h["waiting"] + [0]
        show(f"running on 127.0.0.1:{h['port']} for {h['up'] // 60} min; Maia: {h['maia']}; {h['active']} requests, {h['searching']} searches running; "
             f"waiting: {wait[4]} quick looks, {wait[0]} for answers, {wait[1]} for checks, {wait[2]} for builds, {wait[3]} that nobody is waiting for just now")
        show(f"{h['speed'] / 1000:.0f} thousand nodes a second lately; {h['threads']} engine threads allowed (other programs use {100 * h['others_busy']:.0f}% of the CPU); {h['searches']} searches and {h['predictions']} predictions done, {h['cache_hits']} answers from the cache"
             + (f"; the last {len(took)} answers took {took[len(took) // 2]:.0f} s (half of them), {took[int(.9 * len(took))]:.0f} s (nine in ten)" if took else ""))


# ======================================================================== the command line

def lessons():
    """Half of the start-up time, so it's only imported for check and build."""
    import lessons
    return lessons


def parser(command=None):
    """command: the one about to run. Other modules bring their own commands, and are only imported when it isn't one of those here."""
    ap = argparse.ArgumentParser(prog="ask", description="Chess tools for writing the course. A position is numbered SAN, UCI moves, or a FEN (optionally followed by moves); quote it.")
    sub = ap.add_subparsers(dest="command", required=True, metavar="command")

    def add(name, fn, help, position=True):
        q = sub.add_parser(name, help=help, description=help)
        if position:
            q.add_argument("position", help='"1.e4 c5 2.Nf3 g6", "e2e4 c7c5", or a FEN')
        q.add_argument("--json", action="store_true", help="machine-readable output")
        q.set_defaults(fn=fn)
        return q

    def patient(q):
        q.add_argument("--wait", action="store_true", help="wait for the full search, however busy the PC is, instead of a quick look")

    q = add("pos", cmd_pos, "Everything about one position: facts, best moves, the threat, what people play")
    q.add_argument("--full", action="store_true", help="every piece's safe squares")
    q.add_argument("--lines", type=int, help="how many best moves (5)")
    q.add_argument("--nodes", type=int, help="exactly so many nodes, however long it takes (600000, or half of that when the PC is slow)")
    patient(q)
    q = add("try", cmd_try, "Judge moves: what each gives up, the best reply, who plays it")
    q.add_argument("moves", nargs="+", help="moves for the side to move: Ng4 Nxe4 Rc8")
    q.add_argument("--deep", action="store_true", help="four times the search, however long it takes")
    patient(q)
    q = add("line", cmd_line, "Walk a line: the score after each move and where it goes wrong")
    q.add_argument("moves", nargs="+", help='"Na5 Bb3 Nc4", with or without move numbers')
    q.add_argument("--deep", action="store_true", help="four times the search, however long it takes")
    patient(q)
    q = add("human", cmd_human, "How the game is likely to go on between people of a rating")
    q.add_argument("--plies", type=int, default=8, help="half-moves to look ahead (8)")
    q.add_argument("--elo", type=int, default=2000, help="their rating (2000)")
    q.add_argument("--oppo", type=int, help="the rating of the side not to move, if different")
    patient(q)
    q = add("reach", cmd_reach, "The positions the player gets in a line, and how much people lose there")
    q.add_argument("--by", choices=("teach", "reach"), default="teach", help="teach = reach x points lost (default)")
    q.add_argument("--limit", type=int, default=30)
    q = add("check", lambda a: lessons().cmd_check(a), "Check lessons: format, moves, arrows, text, and the engines' view of every plan and line", position=False)
    q.add_argument("target", nargs="*", help="lesson files, chapter folders or chapter ids (all chapters when left out)")
    q.add_argument("--quick", action="store_true", help="format and text only, no engines (about a second)")
    q.add_argument("--all", action="store_true", help='also list the warnings silenced with "checked"')
    q = add("build", lambda a: lessons().cmd_build(a), "Check, attach the evidence and write coach/build/", position=False)
    q.add_argument("target", nargs="*", help="chapter ids or folders (all when left out)")
    q.add_argument("--out", help="write here instead of coach/build (for trying things out)")
    q.add_argument("--force", action="store_true", help="rebuild even what hasn't changed")
    q = add("service", cmd_service, "The engine service: status, start, stop, restart, log", position=False)
    q.add_argument("what", nargs="?", default="status", choices=("status", "start", "stop", "restart", "log"))
    for module in ("gamesdb", "studies"):
        if command in sub.choices or command == "notes" and module != "studies":
            continue
        try:
            importlib.import_module(module).register(sub)
        except Exception as e:
            if getattr(e, "name", None) != module:          # else it isn't there (yet)
                print(f"(the commands of {module}.py are unavailable: {type(e).__name__}: {e})", file=sys.stderr)
    return ap


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8", errors="replace", newline="\n")
    a = parser(argv[0] if argv else None).parse_args(argv)
    from position import PositionError
    from service import EngineError
    try:
        return a.fn(a) or 0
    except PositionError as e:
        print(f"Error: {e}", file=sys.stderr)
        return 2
    except EngineError as e:
        print(f"Error: {e}", file=sys.stderr)
        return 3
    except BrokenPipeError:
        return 0


if __name__ == "__main__":
    sys.exit(main())
