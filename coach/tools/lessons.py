"""`ask check` and (with build.py) `ask build`: everything SCHEMA.md asks of a lesson, checked against the board and the engines.

A lesson goes through three passes, each finding what it can even when an earlier one found errors:
  1. format and positions: fields, SAN, `at`, arrows (Lesson.read)
  2. words: moves and pieces named in the text, numbers, answers given away, repeated positions (Lesson.words)
  3. engines: plans that are sound, mistakes that are mistakes, lines without unmarked blunders (judge). Each step and practice
     position is judged by itself, and what was said about it is remembered until it changes.
ERROR is for what is certainly wrong, WARNING for a judgement call, which `"checked": "why"` beside it silences.
"""
import difflib
import hashlib
import json
import os
import re
import sqlite3
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

import chess

from facts import balance, captures_that_win
from look import Looker, after, common
from position import COLOR, NAMES, SAN, PositionError, bare, clean, explain, label, line_san, parse_move, parse_position, play, tokens, win
from prose import Scope, about_trainer, claims_material, empty_phrases, fits, gives_away, misplaced, moves_in, numbers, unmatched
from reachable import library
from service import DATA, Client, over, plain, reassure, step_aside

COACH = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LESSONS = os.path.join(COACH, "lessons")
BUILD = os.path.join(COACH, "build")

GROUPS = ("openings", "structures", "tactics", "endgames", "thinking", "games")
KINDS = ("plan", "tactic", "defence", "structure", "endgame", "game", "thinking")
TAGS = ("main", "good", "playable")
STYLES = ("positional", "active", "sharp", "solid", "simplifying")
COLORS = ("green", "red", "blue", "yellow")
ID = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
QUERY = re.compile(r"^(?:push:(?:\.\.\.)?[a-h][1-8]|piece:[NBRQK]@[a-h][1-8]|trade:[PNBRQ](?:@[a-h][1-8])?|sac:[PNBRQ](?:@[a-h][1-8])?|take:(?:[PNBRQK]@)?[a-h][1-8]|castle:(?:long|short))$")

# Points of winning chances. What a plan may give up by its tag before we warn, and when it's an error for any tag.
PLAN_WARN, PLAN_ERROR = {"main": 5, "good": 8, "playable": 10}, 12
MISTAKE_WARN, MISTAKE_ERROR = 5, 2
SLIP_WARN, SLIP_ERROR = 10, 20          # a move inside a line that nobody calls a mistake
# Nodes. The first look is short; a verdict it leaves open (NEAR a limit) gets a closer one, and if it's still open, a long one. What
# authors have already looked at with `ask pos`, `try` and `line` comes from the cache. 15k nodes for each position of a line, from its
# end on one engine: what a move gives up is off by 1.5 points on average, and of 19 real blunders in 258 moves 18 showed 7 or more.
FIRST, MOVE, POPULAR, GLANCE = 170_000, 60_000, 30_000, 15_000   # a question's position; the moves it judges; what people play; positions of lines
CLOSER, SURE = (150_000, 60_000), (500_000, 200_000)             # (moves the lesson judges, moves inside lines)
NEAR, VERY_NEAR = 4, 2          # points of winning chances
JUDGE = 1                       # raise it when the engine pass should say something else about lessons that didn't change
# A question that only makes sense after the one before it (it comes back alone in practice, so it needs "alone").
LEANS = re.compile(r"\b(this time|another game|once more|as before|(?:the )?same (?:position|game|question|gambit|opening|choice)|back (?:a|one|two|three|four|five) moves?|"
                   r"(?:in|from) the (?:first|last|previous|earlier) (?:lesson|question|game|position)|you've met this|you chose|say you|other choice|a moment ago|(?:runs|is|comes|nothing is|nothing's) (?:here |hanging )?again|"
                   r"instead of (?:saving|castling|retreating|guarding|deciding|taking|moving)|tried this instead)\b", re.I)
SAYS_SO = re.compile(r"\b(mistakes?|blunders?|errors?|wrong|bad(?:ly)?|los(?:es?|ing|t)|drops?|dropping|hangs?|careless|greedy|greed|too (?:slow|early|late|soon|much|greedy|optimistic|passive|far)|miss(?:es|ed)?|fails?|fall(?:s|ing)?|traps?|walks? (?:right |straight )?into|"
                     r"tempting|natural[- ]looking|passive|slips?|inaccura\w+|punish\w*|better (?:was|is)|should have|instead|gives? (?:up|away|back)|costs?|allows?|lets|overlooks?|forgets?|runs? into|helps you|co-?operat\w+|obliging|weak(?:er|ens|ening)?|not best|dubious|hop(?:es|ing))\b", re.I)


def pstr(path):
    out = ""
    for p in path:
        out += f"[{p}]" if isinstance(p, int) else (f".{p}" if out else str(p))
    return out or "(file)"


class Report:
    """What's wrong with one file."""

    def __init__(self, file, data=None):
        self.file, self.data, self.items, self.quieted = file, data, [], []

    def add(self, level, path, what, fix=""):
        path = tuple(path)
        item = {"level": level, "path": pstr(path), "what": what, "fix": fix}
        if any(x["path"] == item["path"] and x["what"] == what for x in self.items):
            return
        why = self.reason(path) if level == "WARNING" else None
        if why:
            self.quieted.append(dict(item, checked=why))
        else:
            self.items.append(item)

    def error(self, path, what, fix=""):
        self.add("ERROR", path, what, fix)

    def warn(self, path, what, fix=""):
        self.add("WARNING", path, what, fix)

    def reason(self, path):
        """The "checked" of the object nearest to the path."""
        obj, near = self.data, self.data if isinstance(self.data, dict) else None
        for p in path:
            try:
                obj = obj[p]
            except (KeyError, IndexError, TypeError):
                break
            if isinstance(obj, dict):
                near = obj
        why = near.get("checked") if isinstance(near, dict) else None
        return why if isinstance(why, str) and len(why.strip()) >= 8 else None

    def take(self, other):
        """Add what another report on the same file found."""
        self.items += other.items
        self.quieted += other.quieted

    @property
    def errors(self):
        return [x for x in self.items if x["level"] == "ERROR"]

    @property
    def warnings(self):
        return [x for x in self.items if x["level"] == "WARNING"]


# ======================================================================== Reading the format

class Fields:
    """Typed access to JSON objects that reports what doesn't fit instead of failing."""

    def __init__(self, rep):
        self.rep = rep

    def only(self, obj, path, keys):
        for k in obj:
            if k in keys or k == "checked" or k.startswith("_"):
                continue
            near = difflib.get_close_matches(k, keys, 1, 0.6)
            self.rep.warn(path + (k,), f"'{k}' isn't a field here, so it will be ignored", f"did you mean '{near[0]}'?" if near else f"fields here: {', '.join(keys)}")
        if "checked" in obj and not (isinstance(obj["checked"], str) and len(obj["checked"].strip()) >= 8):
            self.rep.warn(path + ("checked",), "'checked' needs the reason, in words", '"checked": "why the warning doesn\'t apply here"')

    def text(self, obj, path, key, need=True):
        v = obj.get(key)
        if isinstance(v, str) and v.strip():
            return v
        if v is None or v == "":
            if need:
                self.rep.error(path + (key,), f"'{key}' is missing", "write it (see SCHEMA.md)")
        else:
            self.rep.error(path + (key,), f"'{key}' must be text, not {type(v).__name__}")
        return ""

    def texts(self, obj, path, key, need=True):
        v = obj.get(key)
        if isinstance(v, list) and all(isinstance(x, str) and x.strip() for x in v) and (v or not need):
            return v
        if v is None or v == []:
            if need:
                self.rep.error(path + (key,), f"'{key}' is missing", "a list of texts (see SCHEMA.md)")
        elif isinstance(v, str):
            self.rep.error(path + (key,), f"'{key}' must be a list of texts", f'["{v[:40]}"]')
            return [v]
        else:
            self.rep.error(path + (key,), f"'{key}' must be a list of texts")
        return [x for x in v if isinstance(x, str)] if isinstance(v, list) else []

    def choice(self, obj, path, key, options, need=True):
        v = obj.get(key)
        if v in options and not isinstance(v, bool):
            return v
        if v is None and not need:
            return None
        near = difflib.get_close_matches(str(v), [str(o) for o in options], 1, 0.5)
        self.rep.error(path + (key,), f"'{key}' is missing" if v is None else f"'{key}' can't be {json.dumps(v)}", (f"did you mean {near[0]}? " if near and v is not None else "") + "one of: " + ", ".join(str(o) for o in options))
        return None

    def objects(self, obj, path, key, need=True):
        v = obj.get(key)
        if v is None or v == []:
            if need:
                self.rep.error(path + (key,), f"'{key}' is missing", "a list (see SCHEMA.md)")
            return []
        if not isinstance(v, list):
            self.rep.error(path + (key,), f"'{key}' must be a list")
            return []
        out = []
        for i, x in enumerate(v):
            if isinstance(x, dict):
                out.append((path + (key, i), x))
            else:
                self.rep.error(path + (key, i), f"must be an object {{...}}, not {json.dumps(x)[:60]}")
        return out

    def object(self, obj, path, key, need=True):
        v = obj.get(key)
        if isinstance(v, dict):
            return v
        if v is not None or need:
            self.rep.error(path + (key,), f"'{key}' is missing" if v is None else f"'{key}' must be an object {{...}}")
        return {}

    # ---- chess pieces of the format

    def start(self, obj, path):
        """{"moves": ...} or {"fen": ...} -> Position, or None"""
        s = self.object(obj, path, "start")
        if not s:
            return None
        path = path + ("start",)
        self.only(s, path, ("moves", "fen"))
        if "moves" in s and "fen" in s:
            self.rep.warn(path, "has both moves and a fen; the moves are used", "drop the fen")
        key = "moves" if "moves" in s else "fen"
        v = s.get(key)
        if not isinstance(v, str) or not v.strip():
            self.rep.error(path, "needs 'moves' (from the first move) or 'fen'")
            return None
        if key == "fen" and "/" not in v:
            self.rep.error(path + (key,), "that's moves, not a FEN", 'use "moves"')
        try:
            if key == "fen":
                parts = v.split()
                p = parse_position(v)
                if p.moves:
                    self.rep.error(path + (key,), "moves after the FEN aren't part of the format", "put them in the first step's 'at', or give the FEN of the position itself")
                elif len(parts) < 4:
                    self.rep.warn(path + (key,), "the FEN is short: castling rights or en passant may be lost", "copy the whole FEN from the tool")
                return p
            if "/" in v:
                self.rep.error(path + (key,), "that's a FEN, not moves", 'use "fen"')
            return parse_position(v)
        except PositionError as e:
            self.rep.error(path + (key,), str(e), "check it with `ask pos`")
            return None

    def line(self, obj, path, key, board, need=True):
        """A line of moves from `board` -> Line, cut at the first move that can't be played."""
        v = obj.get(key)
        line = Line(path + (key,), board)
        if v is None or v == []:
            if need:
                self.rep.error(path + (key,), f"'{key}' is missing", 'a list of moves: ["Na5", {"m": "Bb3", "t": "..."}]')
            return line
        if not isinstance(v, list):
            self.rep.error(path + (key,), f"'{key}' must be a list of moves", 'one move per item: ["Na5", "Bb3"]')
            v = [mv for _, _, mv in tokens(v)] if isinstance(v, str) else []
        b = board.copy(stack=False) if board else None
        for i, x in enumerate(v):
            p = path + (key, i)
            item = x if isinstance(x, dict) else {}
            if item:
                self.only(item, p, ("m", "t", "arrows", "squares"))
            san = item.get("m") if item else x
            if not isinstance(san, str) or not san.strip():
                self.rep.error(p, f"needs a move: {json.dumps(x)[:60]}", '"Nf6" or {"m": "Nf6", "t": "..."}')
                break
            if item and "t" in item and not (isinstance(item["t"], str) and item["t"].strip()):
                self.rep.error(p + ("t",), "the comment is empty", "write it or leave 't' out")
            if b is None:
                continue
            tk = tokens(san)
            if len(tk) != 1:
                self.rep.error(p, f"'{san}' isn't one move", "one move per item")
                break
            try:
                m = parse_move(b, tk[0][2])
            except PositionError as e:
                self.rep.error(p, f"{label(b)}{tk[0][2]} can't be played {'after ' + line_san(board, [n.move for n in line.nodes]) if line.nodes else 'in this position'}: {e}", "fix this move; the rest of the line isn't checked until then")
                line.broken = True
                break
            node = Node(p, item, b, m)
            line.nodes.append(node)
            b = node.after
            if item:
                self.marks(item, p, node.after)
        return line

    def marks(self, obj, path, board, need=False):
        """Arrows and squares, checked against the board they're drawn on."""
        arrows, squares = obj.get("arrows"), obj.get("squares")
        good, ends = [], {}
        for key, v in (("arrows", arrows), ("squares", squares)):
            if v is not None and not isinstance(v, list):
                self.rep.error(path + (key,), f"'{key}' must be a list", '["c6a5", "d4c6 red"]' if key == "arrows" else '["d5", "e4 red"]')
        for i, a in enumerate(arrows if isinstance(arrows, list) else []):
            p = path + ("arrows", i)
            m = re.fullmatch(r"([a-h][1-8])\s*-?>?\s*([a-h][1-8])(?:\s+(\w+))?", a.strip()) if isinstance(a, str) else None
            if not m or m[1] == m[2]:
                self.rep.error(p, f"{json.dumps(a)[:50]} isn't an arrow", '"c6a5" or "c6a5 red" (from-square, to-square, colour)')
                continue
            if m[3] and m[3] not in COLORS:
                self.rep.error(p, f"'{m[3]}' isn't a colour here", "green (you), red (the opponent), blue (support), yellow (target)")
            good.append((p, chess.parse_square(m[1]), chess.parse_square(m[2]), m[3] or "green"))
        for i, s in enumerate(squares if isinstance(squares, list) else []):
            p = path + ("squares", i)
            m = re.fullmatch(r"([a-h][1-8])(?:\s+(\w+))?", s.strip()) if isinstance(s, str) else None
            if not m:
                self.rep.error(p, f"{json.dumps(s)[:50]} isn't a square", '"d5" or "d5 red"')
            elif m[2] and m[2] not in COLORS:
                self.rep.error(p, f"'{m[2]}' isn't a colour here", "green, red, blue or yellow")
        if board is None:
            return
        # An arrow may start where another one ends: the piece's route in legs (c6a5, a5c4).
        def movers(a):
            """The pieces an arrow from this square can be about: those other arrows bring here, and the one standing there."""
            return ends.get(a, []) + ([board.piece_at(a)] if board.piece_at(a) else [])

        for _ in good:
            for p, a, b, c in good:
                ends[b] = ends.get(b, []) + [w for w in movers(a) if moves_like(w, a, b) and w not in ends.get(b, [])]
        for p, a, b, c in good:
            whose = {"green": self.side, "red": not self.side}.get(c)
            who = max(movers(a), key=lambda w: (moves_like(w, a, b), whose in (None, w.color)), default=None)
            na, nb = chess.square_name(a), chess.square_name(b)
            if not who:
                self.rep.error(p, f"there's no piece on {na}", "start arrows on a piece, or where another arrow ends" + self.nearest(board, b))
                continue
            if not moves_like(who, a, b):
                self.rep.warn(p, f"a {NAMES[who.piece_type]} can't go from {na} to {nb}", "draw each leg of its route (c6a5, a5c4), or mark the square instead")
            if c == "green" and who.color != self.side:
                self.rep.warn(p, f"the arrow starts on {COLOR[who.color]}'s {NAMES[who.piece_type]} but is green, the player's colour", f'"{na}{nb} red"')
            elif c == "red" and who.color == self.side:
                self.rep.warn(p, f"the arrow starts on the player's own {NAMES[who.piece_type]} but is red, the opponent's colour", f'"{na}{nb}" (green), or blue for support')
        if len(good) > 6:
            self.rep.warn(path + ("arrows",), f"{len(good)} arrows on one board is hard to read", "keep the two to five that carry the idea")
        if need and not good:
            self.rep.warn(path + ("arrows",), "no arrows", "two to five show the plan at a glance")

    @staticmethod
    def nearest(board, to):
        by = [f"{NAMES[board.piece_type_at(q)]} {chess.square_name(q)}" for c in (True, False) for q in board.attackers(c, to)]
        return f" (what reaches {chess.square_name(to)}: {', '.join(by)})" if by else ""


def moves_like(piece, a, b):
    """Could this piece go from a to b on an emptier board? (Kings may walk, pawns may run up their file.)"""
    df, dr = abs(chess.square_file(a) - chess.square_file(b)), chess.square_rank(b) - chess.square_rank(a)
    pt = piece.piece_type
    if pt == chess.KING:
        return True
    if pt == chess.KNIGHT:
        return {df, abs(dr)} == {1, 2}
    if pt == chess.PAWN:
        up = dr if piece.color else -dr
        return up > 0 and (df == 0 or (df == 1 and up == 1))
    straight, slant = df == 0 or dr == 0, df == abs(dr)
    return straight if pt == chess.ROOK else slant if pt == chess.BISHOP else straight or slant


class Node:
    """A move of a line, with the boards on both sides of it."""

    def __init__(self, path, item, before, move):
        self.path, self.item, self.before, self.move = path, item, before, move
        self.san = before.san(move)
        self.after = before.copy(stack=False)
        self.after.push(move)
        self.text = item.get("t") if isinstance(item.get("t"), str) else ""


class Line:
    def __init__(self, path, board):
        self.path, self.board, self.nodes, self.broken = path, board, [], False

    @property
    def boards(self):
        return ([self.board] if self.board else []) + [n.after for n in self.nodes]

    @property
    def moves(self):
        return [n.move for n in self.nodes]


class Step:
    def __init__(self, path, data, pos, came):
        self.path, self.data, self.pos, self.came = path, data, pos, came
        self.type = data.get("type")
        self.line = self.opponent = None
        self.plans, self.mistakes, self.fine = [], [], []          # [(path, data, Line, [also moves])], [(path, data, Line, move)], [(path, data, move)]

    @property
    def lines(self):
        return [x for x in [self.line, self.opponent] + [p[2] for p in self.plans] + [m[2] for m in self.mistakes] if x]

    @property
    def boards(self):
        return self.came + [b for l in self.lines for b in l.boards]


class Practice:
    def __init__(self, path, data, pos, line, answers):
        self.path, self.data, self.pos, self.line, self.answers = path, data, pos, line, answers


LESSON_KEYS = ("id", "title", "kind", "level", "side", "patterns", "goal", "start", "steps", "takeaway", "practice", "sources")


class Lesson(Fields):
    """One lesson file: read() finds format and position errors and leaves the parts ready for the other passes."""

    def __init__(self, file, chapter=None):
        self.file, self.chapter = os.path.abspath(file), chapter
        self.name = os.path.splitext(os.path.basename(file))[0]
        super().__init__(Report(self.file))
        self.data, self.steps, self.practice, self.start_pos, self.side = {}, [], [], None, chess.BLACK
        self.texts_seen = []          # (path, text, kind, Scope)
        self.read()

    def read(self):
        try:
            with open(self.file, encoding="utf-8-sig") as f:
                self.data = json.load(f)
        except OSError as e:
            return self.rep.error((), f"can't be read: {e}")
        except ValueError as e:
            self.data = {}
            return self.rep.error((), f"isn't valid JSON: {e}", "often a missing comma, a comment, or an unescaped quote just before that place")
        d = self.data
        if not isinstance(d, dict):
            self.data = {}
            return self.rep.error((), "must be one JSON object {...}")
        self.rep.data = d
        self.only(d, (), LESSON_KEYS)
        self.id = self.text(d, (), "id")
        ch = self.chapter
        if self.id and not ID.match(self.id):
            self.rep.error(("id",), f"'{self.id}' should be lower-case words joined by hyphens")
        if self.id and ch and ch.id and not self.id.startswith(ch.id + "-"):
            self.rep.error(("id",), f"must start with the chapter's id: '{ch.id}-...'", f"{ch.id}-{self.name}")
        nn = re.match(r"^(\d\d)-", self.name)
        if ch and not nn:
            self.rep.warn(("id",), f"the file is '{self.name}.json'; lessons are ordered by a number in front", "name it 01-<slug>.json")
        title = self.text(d, (), "title")
        self.choice(d, (), "kind", KINDS)
        self.choice(d, (), "level", (1, 2, 3))
        self.side = chess.WHITE if self.choice(d, (), "side", ("black", "white")) == "white" else chess.BLACK
        pats = self.texts(d, (), "patterns")
        self.goal = self.text(d, (), "goal")
        if len(title) > 80:
            self.rep.warn(("title",), "the title is long", "under about 60 characters")
        self.patterns_known(pats, ("patterns",))
        pos = self.start_pos = self.start(d, ())
        came = pos_boards(pos) if pos else []
        for i, (p, s) in enumerate(self.objects(d, (), "steps")):
            if "start" in s:
                if "at" in s:
                    self.rep.error(p + ("at",), "the step has a 'start' of its own as well", "use one: 'start' for a new position, 'at' to play on from the previous step")
                pos = self.start(s, p)
                came = pos_boards(pos) if pos else []
            elif "at" in s and pos is not None:
                if not isinstance(s["at"], str):
                    self.rep.error(p + ("at",), "'at' must be moves in one text", '"9.O-O Bd7"')
                    pos = None
                else:
                    try:
                        b = pos.board.copy()
                        new = play(b, s["at"], numbers=not pos.from_fen or bool(re.search(r"\d", s["at"])) and numbers_fit(pos.board, s["at"]))
                        came, pos = [pos.board] + [x for x in pos_boards(pos.after(*new))[-len(new):]] if new else [pos.board], pos.after(*new)
                    except PositionError as e:
                        self.rep.error(p + ("at",), f"doesn't follow from the {'previous step' if i else 'start'}'s position: {e}", "`at` plays on from the previous step's *position* (not from the end of its lines); for a position of its own a step can have a 'start'. Later steps aren't checked until this fits")
                        pos = None
            self.steps.append(self.step(p, s, pos, came))
            came = [pos.board] if pos else []
        asks = [s for s in self.steps if s.type == "ask"]
        if self.steps and not asks:
            self.rep.warn(("steps",), "the lesson never asks anything", "add an ask step: the player learns by answering first")
        if len(asks) > 4:
            self.rep.warn(("steps",), f"{len(asks)} questions in one lesson", "split it: 1-4 is right")
        self.take_away()
        self.practices()
        self.sources(d, ())

    def patterns_known(self, pats, path):
        if self.chapter and self.chapter.ok:
            for i, x in enumerate(pats if isinstance(pats, list) else [pats]):
                if x not in self.chapter.patterns:
                    near = difflib.get_close_matches(x, self.chapter.patterns, 1, 0.5)
                    self.rep.error(path + ((i,) if isinstance(pats, list) else ()), f"pattern '{x}' isn't in chapter.json", f"did you mean '{near[0]}'? " if near else f"patterns there: {', '.join(self.chapter.patterns) or 'none'}")

    def step(self, p, s, pos, came):
        st = Step(p, s, pos, came)
        board = pos.board if pos else None
        kind = self.choice(s, p, "type", ("read", "ask"))
        if kind == "read":
            self.only(s, p, ("type", "at", "start", "title", "text", "arrows", "squares", "line"))
            self.text(s, p, "text")
            self.text(s, p, "title", need=False)
            self.marks(s, p, board)
            st.line = self.line(s, p, "line", board, need=False)
            self.bare_moves(st.line)
        elif kind == "ask":
            self.ask(st, p, s, board)
        return st

    def ask(self, st, p, s, board):
        self.only(s, p, ("type", "at", "start", "prompt", "alone", "hints", "opponent", "plans", "mistakes", "also_fine", "ideas", "title", "arrows", "squares"))
        self.text(s, p, "prompt")
        self.text(s, p, "alone", need=False)
        leans = LEANS.search(s["prompt"]) if isinstance(s.get("prompt"), str) and not s.get("alone") else None
        if leans:
            self.rep.warn(p + ("prompt",), f"'{leans.group()}' leans on what came before, but in practice this question comes back on its own", 'add "alone": the same question for someone who sees only the board')
        self.marks(s, p, board)
        self.texts(s, p, "hints", need=False)
        if not s.get("hints"):
            self.rep.warn(p + ("hints",), "no hints", "one or two nudges: what to look at, then a stronger one")
        if board is not None:
            if not any(board.generate_legal_moves()):
                self.rep.error(p, "the game is over in this position, so there's nothing to ask")
            elif board.turn != self.side:
                self.rep.error(p, f"it's {COLOR[board.turn]}'s move here, but the player is {COLOR[self.side]}", "end `at` with the opponent's move")
        o = self.object(s, p, "opponent")
        if o:
            q = p + ("opponent",)
            self.only(o, q, ("text", "arrows", "squares", "line"))
            self.text(o, q, "text")
            self.marks(o, q, board)
            st.opponent = self.line(o, q, "line", board, need=False)
            if st.opponent.nodes and len(st.opponent.nodes) < 2:
                self.rep.warn(q + ("line",), "stops after your passing move", "go on with what the opponent then does")
            self.bare_moves(st.opponent)
        plans = self.objects(s, p, "plans")
        if len(plans) > 4:
            self.rep.warn(p + ("plans",), f"{len(plans)} plans", "keep the 1-4 a strong player would really choose between")
        if plans and not any(x.get("tag") == "main" for _, x in plans):
            self.rep.error(p + ("plans",), "no plan has the tag 'main'", 'the best one: "tag": "main"')
        firsts = {}
        for q, x in plans:
            self.only(x, q, ("name", "tag", "style", "line", "also", "idea", "arrows", "squares", "goal", "choose_when", "fails_when", "query"))
            self.text(x, q, "name")
            self.choice(x, q, "tag", TAGS)
            self.choice(x, q, "style", STYLES)
            idea = self.text(x, q, "idea")
            self.text(x, q, "goal")
            self.text(x, q, "choose_when", need=len(plans) > 1)
            self.text(x, q, "fails_when")
            if idea and len(sentences(idea)) > 7:
                self.rep.warn(q + ("idea",), f"{len(sentences(idea))} sentences", "2-5 short ones; move detail into the line's comments")
            self.marks(x, q, board, need=True)
            line = self.line(x, q, "line", board)
            self.bare_moves(line)
            if len(line.nodes) in (1, 2) and not line.broken and not line.nodes[-1].after.is_game_over():
                self.rep.warn(q + ("line",), "the line is too short to show the plan", "play it until the plan has visibly worked (often 6-12 moves)")
            also = []
            for i, san in enumerate(self.texts(x, q, "also", need=False)):
                try:
                    also.append(parse_move(board, san) if board else None)
                except PositionError as e:
                    self.rep.error(q + ("also", i), f"{san} can't be played in this position: {e}")
            if isinstance(x.get("query"), str):
                for part in x["query"].split("+"):
                    if not QUERY.match(part.strip()):
                        self.rep.error(q + ("query",), f"'{part}' isn't a plan the database knows", "push:d5, piece:N@c4, trade:N@d4, sac:R@c3, castle:long, joined with +")
            elif "query" in x:
                self.rep.error(q + ("query",), "'query' must be text")
            for m in ([line.nodes[0].move] if line.nodes else []) + [m for m in also if m]:
                if m in firsts:
                    self.rep.error(q, f"{board.san(m)} already starts '{firsts[m]}'", "each first move belongs to one plan: merge them, or start this one with a different move")
                firsts[m] = x.get("name")
            st.plans.append((q, x, line, [m for m in also if m]))
        mistakes = self.objects(s, p, "mistakes")
        if len(mistakes) > 4:
            self.rep.warn(p + ("mistakes",), f"{len(mistakes)} mistakes", "keep the 1-4 that people really make")
        for q, x in mistakes:
            self.only(x, q, ("move", "tempting", "why", "line", "arrows", "squares"))
            san = self.text(x, q, "move")
            self.text(x, q, "tempting")
            self.text(x, q, "why")
            line = self.line(x, q, "line", board)
            self.bare_moves(line)
            m = None
            if board is not None and san:
                try:
                    m = parse_move(board, san)
                except PositionError as e:
                    self.rep.error(q + ("move",), f"{san} can't be played in this position: {e}")
            if m and line.nodes and line.nodes[0].move != m:
                self.rep.error(q + ("line", 0), f"the line starts with {line.nodes[0].san}, not with the mistake {san}", f'start it with "{bare(san)}"')
            if m and m in firsts:
                self.rep.error(q + ("move",), f"{san} is also a plan here ('{firsts[m]}')")
            if m and len(line.nodes) == 1 and not line.broken:
                self.rep.warn(q + ("line",), "stops at the mistake", "show the punishment")
            self.marks(x, q, board)                   # the app draws them on the question's position, before the mistake
            st.mistakes.append((q, x, line, m))
        fine = self.objects(s, p, "also_fine", need=False)
        if len(fine) > 3:
            self.rep.warn(p + ("also_fine",), f"{len(fine)} moves", "three at most, the ones people really play; the rest gets its verdict from the build")
        wrong = {m: "a mistake" for *_, m in st.mistakes if m}
        for q, x in fine:
            self.only(x, q, ("move", "why"))
            san = self.text(x, q, "move")
            self.text(x, q, "why")
            if board is None or not san:
                continue
            try:
                m = parse_move(board, san)
            except PositionError as e:
                self.rep.error(q + ("move",), f"{san} can't be played in this position: {e}")
                continue
            if m in firsts or m in wrong:
                self.rep.error(q + ("move",), f"{san} is also " + (f"a plan here ('{firsts[m]}')" if m in firsts else wrong[m] + " here"), "a move belongs in one place")
            elif any(m == y for *_, y in st.fine):
                self.rep.error(q + ("move",), f"{san} is listed twice")
            else:
                st.fine.append((q, x, m))
        ideas = self.objects(s, p, "ideas")
        if ideas and not 2 <= len(ideas) <= 5:
            self.rep.warn(p + ("ideas",), f"{len(ideas)} idea{'s' if len(ideas) > 1 else ''}", "2-5: what a good answer in words would mention")
        for q, x in ideas:
            self.only(x, q, ("text", "match"))
            t = self.text(x, q, "text")
            v = x.get("match")
            if not v:
                self.rep.error(q + ("match",), "no 'match', so the app can't tell whether the player said it", '["c4", "outpost", "knight"]: words they might use')
                continue
            words = self.texts(x, q, "match")
            why = unmatched(t, words) if t and words else None
            if why:
                self.rep.warn(q + ("match",), why, "add the words people would really use for it, squares included")

    def bare_moves(self, line):
        run, worst, at = 0, 0, None
        for n in line.nodes:
            run = 0 if n.text else run + 1
            if run > worst:
                worst, at = run, n
        if len(line.nodes) >= 4 and not any(n.text for n in line.nodes):
            self.rep.warn(line.path, f"{len(line.nodes)} moves without a word", "say why the moves that matter are played")
        elif worst > 4:
            self.rep.warn(at.path, f"{worst} moves in a row without a comment", "about three at most: say what a move does, or cut the line")

    def take_away(self):
        t = self.object(self.data, (), "takeaway")
        if t:
            self.only(t, ("takeaway",), ("rule", "signs", "not_when"))
            self.text(t, ("takeaway",), "rule")
            self.texts(t, ("takeaway",), "signs")
            self.texts(t, ("takeaway",), "not_when")

    def practices(self):
        items = self.objects(self.data, (), "practice", need=False)
        if len(items) < 2:
            self.rep.warn(("practice",), f"{len(items) or 'no'} practice position{'' if len(items) == 1 else 's'}", "2-4 fresh ones, from `ask positions --like` or `ask puzzles`")
        elif len(items) > 4:
            self.rep.warn(("practice",), f"{len(items)} practice positions", "2-4 is enough")
        ids = set()
        for p, x in items:
            self.only(x, p, ("id", "pattern", "side", "start", "prompt", "hints", "answers", "line", "why", "arrows", "squares", "from", "url"))
            i = self.text(x, p, "id")
            if i in ids:
                self.rep.error(p + ("id",), f"'{i}' is used twice in this lesson")
            ids.add(i)
            pat = self.text(x, p, "pattern")
            if pat:
                self.patterns_known(pat, p + ("pattern",))
                if isinstance(self.data.get("patterns"), list) and pat not in self.data["patterns"]:
                    self.rep.warn(p + ("pattern",), f"'{pat}' isn't one of this lesson's patterns", "practise what the lesson taught")
            side = self.choice(x, p, "side", ("black", "white"))
            pos = self.start(x, p)
            keep, self.side = self.side, chess.WHITE if side == "white" else chess.BLACK
            board = pos.board if pos else None
            if board is not None:
                if not any(board.generate_legal_moves()):
                    self.rep.error(p + ("start",), "the game is over in this position")
                elif side and board.turn != self.side:
                    self.rep.error(p + ("start",), f"it's {COLOR[board.turn]}'s move in this position, but side is '{side}'",
                                   "a Lichess puzzle's FEN is one move earlier: play its first move, then ask" if "puzzle" in str(x.get("from", "")).lower() else "fix the side, or take the position a move later")
            self.text(x, p, "prompt")
            answers = []
            for k, san in enumerate(self.texts(x, p, "answers")):
                try:
                    m = parse_move(board, san) if board else None
                    if m in answers:
                        self.rep.warn(p + ("answers", k), f"{san} is listed twice")
                    answers.append(m)
                except PositionError as e:
                    self.rep.error(p + ("answers", k), f"{san} can't be played in this position: {e}")
            line = self.line(x, p, "line", board)
            self.bare_moves(line)
            if line.nodes and answers and line.nodes[0].move not in answers:
                self.rep.error(p + ("line", 0), f"the line starts with {line.nodes[0].san}, which isn't one of the answers")
            self.text(x, p, "why")
            self.marks(x, p, board)
            src = self.text(x, p, "from", need=False)
            if not src:
                self.rep.warn(p + ("from",), "doesn't say where the position is from", "the puzzle's id, or White - Black, event, year")
            url = x.get("url")
            if url is not None and not (isinstance(url, str) and re.match(r"^https?://\S+$", url)):
                self.rep.error(p + ("url",), f"{json.dumps(url)[:60]} isn't a link")
            elif not url and src:
                self.rep.warn(p + ("url",), "no link to the source", "the tools print one")
            self.practice.append(Practice(p, x, pos, line, [m for m in answers if m]))
            self.side = keep

    def sources(self, d, path):
        for p, x in self.objects(d, path, "sources", need=False):
            self.only(x, p, ("title", "url", "used_for"))
            self.text(x, p, "title")
            u = x.get("url")
            if u is not None and not (isinstance(u, str) and re.match(r"^https?://\S+$", u)):
                self.rep.error(p + ("url",), f"{json.dumps(u)[:60]} isn't a link")
        if not d.get("sources"):
            self.rep.warn(path + ("sources",), "no sources", "list the pages and games you learned this from")

    # ==================================================================== Pass 2: words

    def words(self, others=()):
        """Every text against the positions it is about. others: [(name, position key, piece placement)] of practice and
        question positions elsewhere in the course."""
        d, all_boards = self.data, [b for s in self.steps for b in s.boards] + (pos_boards(self.start_pos) if self.start_pos else [])
        whole = Scope(all_boards)
        T = self.say
        self.past, self.about = [], []
        T(("title",), d.get("title"), "title", whole)
        T(("goal",), d.get("goal"), "title", whole)
        for s in self.steps:
            sc = Scope(([s.pos.board] if s.pos else []) + s.boards)
            here = self.came_by(s.pos)
            for k in ("title", "text", "prompt", "alone"):
                T(s.path + (k,), s.data.get(k), "text", sc)
            for i, h in enumerate(s.data.get("hints") if isinstance(s.data.get("hints"), list) else []):
                T(s.path + ("hints", i), h, "text", sc)
            if isinstance(s.data.get("opponent"), dict):
                T(s.path + ("opponent", "text"), s.data["opponent"].get("text"), "text", sc)
            for q, x, line, *also in s.plans:
                mine = Scope(([s.pos.board] if s.pos else []) + line.boards).plus(sc)
                self.about = [(s.pos.board, m) for m in line.moves[:1] + also[0]] if s.pos else []
                for k, kind in (("name", "name"), ("idea", "text"), ("goal", "goal"), ("choose_when", "maybe"), ("fails_when", "maybe")):
                    T(q + (k,), x.get(k), kind, mine)
                self.material(q + ("idea",), x.get("idea"), line)
            for q, x, line, m in s.mistakes:
                mine = Scope(([s.pos.board] if s.pos else []) + line.boards).plus(sc)
                self.about = [(s.pos.board, m)] if s.pos and m else []
                T(q + ("tempting",), x.get("tempting"), "text", mine)
                T(q + ("why",), x.get("why"), "text", mine)
                self.material(q + ("why",), x.get("why"), line)
            for q, x, m in s.fine:
                self.about = [(s.pos.board, m)]
                T(q + ("why",), x.get("why"), "text", sc)
            self.about = here
            for i, x in enumerate(s.data.get("ideas") if isinstance(s.data.get("ideas"), list) else []):
                if isinstance(x, dict):
                    T(s.path + ("ideas", i, "text"), x.get("text"), "text", sc)
            for line in s.lines:
                self.comments(line, sc)
        self.past, self.about = [], []
        t = d.get("takeaway")
        if isinstance(t, dict):
            T(("takeaway", "rule"), t.get("rule"), "rule", whole)
            for k in ("signs", "not_when"):
                for i, x in enumerate(t.get(k) if isinstance(t.get(k), list) else []):
                    T(("takeaway", k, i), x, "rule", whole)
        for pr in self.practice:
            sc = Scope(pr.line.boards or ([pr.pos.board] if pr.pos else []))
            side, self.side = self.side, chess.WHITE if pr.data.get("side") == "white" else chess.BLACK
            self.came_by(pr.pos)
            T(pr.path + ("prompt",), pr.data.get("prompt"), "text", sc)
            self.about = [(pr.pos.board, m) for m in pr.answers] if pr.pos else []
            T(pr.path + ("why",), pr.data.get("why"), "text", sc)
            self.material(pr.path + ("why",), pr.data.get("why"), pr.line)
            self.comments(pr.line, sc)
            self.side = side
        self.secrets()
        self.repeats(others)

    def came_by(self, pos):
        """Notes how the game got to a position, for what the text says about the trainer. -> the player's last two moves: "the move
        your trainer taught you" in the text of a step means one of these."""
        self.past = []
        if pos:
            boards = pos_boards(pos)
            self.past = list(zip(boards, pos.moves)) + [(boards[-1], None)]
        self.about = [(b, m) for b, m in self.past if m and b.turn == self.side][-2:]
        return self.about

    def trainer(self, path, text, sc):
        """"The move your opening trainer taught you": is it? Only its library can tell."""
        said, past, about = about_trainer(text), self.past, self.about
        lib = library() if said else None
        for snippet, named, moves in said if lib else ():
            boards = sc.boards + [b for b, _ in past]
            if any(lib.knows(b, m) for b, m in about) or any(fits(b, m, x) for x in named for b in boards for m in lib.moves(b)):
                continue
            if not named and not moves and any(lib.moves(b) for b in sc.boards):
                continue                                       # about the position, which it has
            b = about[-1][0] if about else sc.boards[0]
            plays = " or ".join(label(b) + b.san(m) for m in lib.moves(b))
            far = [(x, m) for x, m in past if m and lib.knows(x, m)]
            self.rep.warn(path, f"'{snippet}': " + (f"there the trainer plays {plays}" if plays else "the trainer's library doesn't have that position" + (f"; on the way here it goes as far as {label(far[-1][0])}{far[-1][0].san(far[-1][1])}" if far else "")),
                          "leave the trainer out of it, or name what it really plays (`ask pos` and `ask reach` show it)")

    def comments(self, line, sc):
        for n in line.nodes:
            self.about = [(n.before, n.move)]
            if n.text:
                self.say(n.path + ("t",), n.text, "text", Scope([n.after, n.before] + line.boards).plus(sc))

    def say(self, path, text, kind, sc):
        """One text. kinds: text, title, name, goal (what the board will look like), maybe (conditions), rule (general)."""
        if not isinstance(text, str) or not text.strip():
            return
        for s, what in numbers(text):
            self.rep.error(path, f"'{s}' looks like {what}; numbers belong to the tools", "say it in words, or leave it out: the build shows the figures")
        for s, fix in empty_phrases(text):
            self.rep.warn(path, f"'{s}' says nothing about this position", fix)
        if not sc.boards:
            return
        if kind in ("text", "title", "name", "goal"):
            for m in sc.missing(text):
                b = sc.boards[0]
                if m.castle:
                    why = "nobody can castle that way, or has"
                elif m.capture:
                    why = "that capture isn't possible in any position here"
                else:
                    why = "nobody can play it, and no such piece is there, in any position here"
                if not m.castle and m.piece != chess.PAWN:
                    at = {c: " ".join(chess.square_name(q) for q in b.pieces(m.piece, c)) for c in (True, False)}
                    why += f" ({NAMES[m.piece]}s: White {at[True] or 'none'}, Black {at[False] or 'none'})"
                self.rep.warn(path, f"'{m.text}': {why}", "check the square, or show the moves that lead to it in a line")
        if isinstance(self, Lesson):
            self.trainer(path, text, sc)
        if kind in ("text", "title", "name"):
            for s, why in misplaced(text, sc, self.side):
                self.rep.warn(path, f"'{s}': {why}", "look at the board again with `ask pos`")

    def material(self, path, text, line):
        """'It wins a piece': does the line show that much changing hands?"""
        if not isinstance(text, str) or not line.nodes or line.broken:
            return
        base = balance(line.board, self.side)

        def settled(b):
            """The balance once the best capture on the board has been made: a trade isn't a gain half-way through."""
            take = captures_that_win(b)
            return balance(b, self.side) + (take[0][0] if take else 0) * (1 if b.turn == self.side else -1) - base

        def pieces(b):
            """Without the pawns: someone who gets two pawns for a knight has still lost a piece. Not counted half-way through a trade."""
            pawns = lambda x: 100 * (len(x.pieces(chess.PAWN, self.side)) - len(x.pieces(chess.PAWN, not self.side)))
            return 0 if captures_that_win(b) else balance(b, self.side) - pawns(b) - base + pawns(line.board)

        most = max(abs(settled(n.after)) for n in line.nodes)
        lost = max(abs(pieces(n.after)) for n in line.nodes)
        for s, least in claims_material(text):
            if most < least - 60 and (least < 200 or lost < least - 60):
                self.rep.warn(path, f"'{s}', but the line never shows it: {line_san(line.board, line.moves)} changes the material by {most / 100:g} at most", "play the line on until the material has gone, or say what you really win")

    def secrets(self):
        """Is an answer in the title, the goal, the prompt, the hints, or an earlier step?"""
        d, shown = self.data, []          # shown: (path, text) of the read steps so far
        for k, s in enumerate(self.steps):
            if s.type == "ask" and s.pos:
                b = s.pos.board
                ans = []
                for _, x, line, also in s.plans:
                    for m in ([line.nodes[0].move] if line.nodes else []) + also:
                        ans.append((b.piece_type_at(m.from_square), m.to_square, b.san(m)))
                names = [x.get("name", "") for _, x, *_ in s.plans if x.get("tag") == "main" and isinstance(x.get("name"), str)]
                for path, text, hard in [(("title",), d.get("title"), True), (("goal",), d.get("goal"), True), (s.path + ("title",), s.data.get("title"), True), (s.path + ("prompt",), s.data.get("prompt"), True), (s.path + ("alone",), s.data.get("alone"), True)] \
                        + [(s.path + ("hints", i), h, False) for i, h in enumerate(s.data.get("hints") or [])] + [(p, t, False) for p, t in shown]:
                    if not isinstance(text, str):
                        continue
                    for kind, snip, san in gives_away(text, ans, names):
                        at = pstr(s.path)
                        if kind == "move" and hard:
                            self.rep.error(path, f"'{snip}' gives away the answer to {at} ({san})", "ask without naming the move")
                        elif kind == "name":
                            self.rep.warn(path, f"says everything the plan '{snip}' does, so it gives away the answer to {at}", "describe the problem, not the solution")
                        else:
                            self.rep.warn(path, f"'{snip}' points straight at the answer to {at} ({san})", "a hint says what to look at, not what to play")
                # An earlier line that runs through this position and plays the answer.
                for e in self.steps[:k]:
                    for line in e.lines:
                        for n in line.nodes:
                            if plain(n.before.fen()) == plain(b.fen()) and any(n.before.san(n.move) == a[2] for a in ans):
                                self.rep.warn(n.path, f"plays {n.san} in the very position {pstr(s.path)} asks about later", "stop this line before that point, or ask first")
            if s.type == "read":
                for key in ("title", "text"):
                    if isinstance(s.data.get(key), str):
                        shown.append((s.path + (key,), s.data[key]))
                shown += [(n.path + ("t",), n.text) for n in (s.line.nodes if s.line else []) if n.text]
        for pr in self.practice:
            if pr.pos and pr.answers:
                b = pr.pos.board
                ans = [(b.piece_type_at(m.from_square), m.to_square, b.san(m)) for m in pr.answers]
                for kind, snip, san in gives_away(pr.data.get("prompt") or "", ans):
                    self.rep.error(pr.path + ("prompt",), f"'{snip}' gives away the answer ({san})", "ask without naming it")

    def positions(self):
        """[(where, key, placement)] of every position the lesson shows, and of its practice positions."""
        mine = [(pstr(s.path), plain(b.fen()), b) for s in self.steps for b in ([s.pos.board] if s.pos else []) + s.boards]
        fresh = [(pr.path, plain(pr.pos.board.fen()), pr.pos.board) for pr in self.practice if pr.pos]
        return mine, fresh

    def repeats(self, others):
        mine, fresh = self.positions()
        for path, key, b in fresh:
            same = next((w for w, k, _ in mine if k.split()[:2] == key.split()[:2]), None)
            if same:
                self.rep.error(path + ("start",), f"this position is in the lesson itself ({same})", "practice must be a fresh position: take one from `ask positions --like` or `ask puzzles`")
                continue
            near = next(((w, n) for w, _, x in mine for n in [different(b, x)] if n <= 4), None)
            if near:
                self.rep.warn(path + ("start",), f"differs from {near[0]} on only {near[1]} square{'s' if near[1] > 1 else ''}", "vary the surface: other opening, other side of the board, colours reversed")
        for i, (path, key, _) in enumerate(fresh):
            if any(k == key for _, k, _ in fresh[:i]):
                self.rep.error(path + ("start",), "the same practice position twice in this lesson")
            else:
                hit = next((w for w, k in others if k == key), None)
                if hit:
                    self.rep.warn(path + ("start",), f"also used in {hit}", "a fresh one teaches more")
        seen = {}
        for s in self.steps:
            if s.type == "ask" and s.pos:
                k = plain(s.pos.board.fen())
                if k in seen:
                    self.rep.warn(s.path, f"asks about the same position as {seen[k]}", "merge them, or move on in the game")
                seen[k] = pstr(s.path)


def different(a, b):
    """On how many squares two boards differ (99 when the side to move does)."""
    if a.turn != b.turn:
        return 99
    x = 0
    for pt in range(1, 7):
        for c in (True, False):
            x |= a.pieces_mask(pt, c) ^ b.pieces_mask(pt, c)
    return bin(x).count("1")


def pos_boards(pos):
    b = pos.start.copy()
    out = [b.copy(stack=False)]
    for m in pos.moves:
        b.push(m)
        out.append(b.copy(stack=False))
    return out


def numbers_fit(board, text):
    """From a FEN the counters may be anything: hold authors to their numbers only when the first one fits."""
    t = tokens(text)
    return bool(t) and t[0][0] == board.fullmove_number


def sentences(text):
    return [s for s in re.split(r"(?<![\d.])[.!?](?=\s|$)", text) if s.strip()]


# ======================================================================== The chapter file

class Chapter(Fields):
    def __init__(self, folder):
        self.folder, self.file = os.path.abspath(folder), os.path.join(os.path.abspath(folder), "chapter.json")
        super().__init__(Report(self.file))
        self.id, self.patterns, self.maps, self.lines, self.ok, self.data, self.side = os.path.basename(self.folder), [], [], [], False, {}, chess.BLACK
        self.read()

    def read(self):
        try:
            with open(self.file, encoding="utf-8-sig") as f:
                d = json.load(f)
        except OSError:
            return self.rep.error((), "there's no chapter.json", "write it first: the lessons refer to its patterns")
        except ValueError as e:
            return self.rep.error((), f"isn't valid JSON: {e}")
        if not isinstance(d, dict):
            return self.rep.error((), "must be one JSON object {...}")
        self.data = self.rep.data = d
        self.only(d, (), ("id", "title", "group", "order", "lines", "blurb", "maps", "patterns", "sources"))
        i = self.text(d, (), "id")
        if i and i != self.id:
            self.rep.error(("id",), f"'{i}' must be the folder's name, '{self.id}'")
        self.text(d, (), "title")
        self.text(d, (), "blurb")
        self.choice(d, (), "group", GROUPS)
        if not isinstance(d.get("order"), int) or isinstance(d.get("order"), bool):
            self.rep.error(("order",), "'order' must be a whole number", "see CHAPTERS.md")
        for k, x in enumerate(self.texts(d, (), "lines", need=False)):
            try:
                self.lines.append(parse_position(x))
            except PositionError as e:
                self.rep.error(("lines", k), str(e))
        if d.get("group") == "openings" and not d.get("lines"):
            self.rep.warn(("lines",), "an opening chapter without 'lines'", "the moves it starts from: the home page shows how often you meet them")
        for p, m in self.objects(d, (), "maps"):
            self.only(m, p, ("title", "start", "arrows", "squares", "you", "them", "trades", "endgame", "side"))
            self.text(m, p, "title")
            pos = self.start(m, p)
            self.maps.append((p, m, pos))
            self.marks(m, p, pos.board if pos else None)
            for k in ("you", "them", "trades"):
                self.texts(m, p, k)
            self.text(m, p, "endgame")
        if isinstance(d.get("maps"), list) and len(d["maps"]) > 3:
            self.rep.warn(("maps",), f"{len(d['maps'])} maps", "1-3 boards that sum up the chapter")
        for p, x in self.objects(d, (), "patterns"):
            self.only(x, p, ("id", "name", "rule", "signs", "not_when"))
            i = self.text(x, p, "id")
            if i and not ID.match(i):
                self.rep.error(p + ("id",), f"'{i}' should be lower-case words joined by hyphens")
            if i in self.patterns:
                self.rep.error(p + ("id",), f"'{i}' is used twice")
            self.patterns.append(i)
            for k in ("name", "rule"):
                self.text(x, p, k)
            for k in ("signs", "not_when"):
                self.texts(x, p, k)
        for p, x in self.objects(d, (), "sources", need=False):
            self.only(x, p, ("title", "url", "used_for"))
            self.text(x, p, "title")
            u = x.get("url")
            if u is not None and not (isinstance(u, str) and re.match(r"^https?://\S+$", u)):
                self.rep.error(p + ("url",), f"{json.dumps(u)[:60]} isn't a link")
        self.ok = True
        self.words()

    def words(self):
        say = Lesson.say
        for p, m, pos in self.maps:
            sc = Scope(pos_boards(pos)[-6:][::-1]) if pos else Scope([])
            say(self, p + ("title",), m.get("title"), "title", sc)
            for k in ("you", "them", "trades"):
                for i, t in enumerate(m.get(k) if isinstance(m.get(k), list) else []):
                    say(self, p + (k, i), t, "text", sc)
            say(self, p + ("endgame",), m.get("endgame"), "rule", sc)
        say(self, ("blurb",), self.data.get("blurb"), "rule", Scope([]))
        for i, x in enumerate(self.data.get("patterns") if isinstance(self.data.get("patterns"), list) else []):
            if isinstance(x, dict):
                for t, p in [(x.get("rule"), ("rule",))] + [(t, (k, n)) for k in ("signs", "not_when") for n, t in enumerate(x.get(k) if isinstance(x.get(k), list) else [])]:
                    say(self, ("patterns", i) + p, t, "rule", Scope([]))

    def files(self):
        try:
            return [os.path.join(self.folder, n) for n in sorted(os.listdir(self.folder)) if n.endswith(".json") and n != "chapter.json" and not n.startswith((".", "_"))]
        except OSError:
            return []


# ======================================================================== Pass 3: engines

class Values:
    """Each position's value, searched once at the most any use needs. Scores are for the side to move."""

    def __init__(self, eng, unit=0):
        self.eng, self.unit, self.want, self.got = eng, unit, {}, {}

    def need(self, board, nodes, unit=None):
        k = plain(board.fen())
        if nodes > max(self.want.get(k, (0,))[0], self.got.get(k, (0,))[0]):
            self.want[k] = (nodes, board, self.unit if unit is None else unit)

    def run(self):
        todo = [(k, *w) for k, w in self.want.items() if w[0] > self.got.get(k, (0,))[0]]
        self.want = {}
        if not todo:
            return
        res = self.eng.c.sf([{"fen": b.fen(), "nodes": n, "pvs": 1, "unit": u} for _, n, b, u in todo])
        for (k, n, *_), r in zip(todo, res):
            self.got[k] = (n, r["lines"][0]["cp"], [chess.Move.from_uci(u) for u in r["lines"][0]["pv"]])

    def know(self, board, nodes, cp, pv):
        """A value learnt from another position's search."""
        k = plain(board.fen())
        if nodes > self.got.get(k, (0,))[0]:
            self.got[k] = (nodes, cp, pv)

    def get(self, board):
        """The score of a position somebody asked about, else None."""
        g = self.got.get(plain(board.fen()))
        return g[1] if g else None

    def cp(self, board):
        return self.got[plain(board.fen())][1]

    def pv(self, board):
        g = self.got.get(plain(board.fen()))
        return g[2] if g else None

    def lost(self, node):
        """What a move gave up, for the player who made it."""
        return win(self.cp(node.before)) - win(after(self.cp(node.after)))


class Question:
    """An ask or practice position, with what the engines say about every move that matters in it.

    limits: {move the lesson judges: the points of winning chances at which what we say about it changes}"""

    def __init__(self, path, pos, limits):
        self.path, self.pos, self.limits = path, pos, limits
        self.people = None
        self.scores = {}

    def child(self, m):
        b = self.pos.board.copy(stack=False)
        b.push(m)
        return b

    def share(self, m):
        """How many play it, at the rating where it's most popular."""
        return max(x["moves"].get(m.uci(), 0) for x in self.people.values())

    def lost(self, m):
        return max(0.0, win(self.best) - win(self.scores[m]))

    def line(self, V, m, limit=8):
        """The move and how play goes on, in SAN."""
        pv = V.pv(self.child(m))
        if pv is None:
            pv = V.pv(self.pos.board)
            pv = pv[1:] if pv and pv[0] == m else []
        return line_san(self.pos.board, [m] + pv, limit)

    def score(self, V):
        """Every judged move's score for the player, and the best of them. The search of the position itself counts only for its
        best move, and only while nobody has searched the position after that."""
        self.scores = {}
        for m in self.pos.board.legal_moves:
            b = self.child(m)
            cp = V.get(b)
            if cp is None and not any(b.generate_legal_moves()):
                cp = over(b.fen())["lines"][0]["cp"]
            if cp is not None:
                self.scores[m] = after(cp)
        pv = V.pv(self.pos.board)
        if pv:
            self.scores.setdefault(pv[0], V.get(self.pos.board))
        self.best_move = max(self.scores, key=self.scores.get)
        self.best = self.scores[self.best_move]


def near(x, limits, margin):
    return any(abs(x - y) < margin for y in limits)


class Part:
    """A step or a practice position: what the engines judge as a whole. n: its number in this run."""

    def __init__(self, l, at):
        self.l, self.at, self.path, self.n, self.q, self.V = l, at, at.path, 0, None, None
        self.rep = Report(l.file, l.data)
        self.fresh = isinstance(at, Practice)
        self.side = at.pos.board.turn if self.fresh and at.pos else l.side
        lines = [("plan", at.line)] if self.fresh else [("read", at.line), ("threat", at.opponent)] + [("plan", x[2]) for x in at.plans] + [("mistake", x[2]) for x in at.mistakes]
        self.lines = [(kind, x) for kind, x in lines if x and x.nodes]
        self.odd = {}                                  # replies in a plan's line that hardly anyone plays: {node: what they play}
        if not (at.pos and any(at.pos.board.generate_legal_moves())):
            return
        if self.fresh:
            self.q = Question(at.path, at.pos, {m: (5, 10) for m in at.answers + at.line.moves[:1]})
        elif at.type == "ask":
            limits = {}
            for _, x, line, also in at.plans:
                limits.update({m: (PLAN_WARN["playable"],) for m in also})
                limits.update({m: (PLAN_WARN.get(x.get("tag"), PLAN_WARN["good"]), PLAN_ERROR) for m in line.moves[:1]})
            limits.update({m: (MISTAKE_ERROR, MISTAKE_WARN) for *_, m in at.mistakes if m})
            limits.update({m: (PLAN_WARN["playable"], PLAN_ERROR) for *_, m in at.fine})
            self.q = Question(at.path, at.pos, limits)

    @property
    def key(self):
        """The same for as long as the engines would say the same."""
        boards = [b.fen() for b in self.at.pos.boards()] if self.at.pos else []
        return hashlib.sha256(json.dumps([JUDGE, self.side, boards, self.at.data], sort_keys=True).encode()).hexdigest()

    def study(self, eng):
        """Search what the verdicts need. All of it goes to one engine if possible, because these positions are close relatives; lines
        go from their end, so that each position profits from the one after it."""
        V, q = Values(eng, self.n), self.q
        self.V = V
        if q:
            V.need(q.pos.board, FIRST)
            for m in q.limits:
                V.need(q.child(m), MOVE)
            for u in common(q.people, 0.05 if self.fresh else 0.12, 6):
                V.need(q.child(chess.Move.from_uci(u)), POPULAR)
        for _, line in self.lines:
            for b in reversed(line.boards):
                V.need(b, GLANCE)
        V.run()
        self.closer(*CLOSER, NEAR)
        self.closer(*SURE, VERY_NEAR)
        if q:
            q.score(V)

    def closer(self, nodes, inside, margin):
        """Search again, longer, whatever a verdict still hangs on."""
        V, q, first = self.V, self.q, margin == NEAR
        if q:
            q.score(V)
            again = {m: nodes for m, limits in q.limits.items() if near(q.lost(m), limits, margin)}
            if first:
                # Moves the lesson doesn't mention matter when they're as good as its own, or popular and bad.
                again.update({m: MOVE for m in q.scores if m not in q.limits and near(q.lost(m), (2,) if self.fresh else (3, 8), 2)})
                if q.best_move not in q.limits:
                    again[q.best_move] = nodes
            if again:
                again[q.best_move] = max(again.values())
            for m, n in again.items():
                V.need(q.child(m), n)
        for kind, line in self.lines:
            for n in judged_moves(kind, line):
                lost = V.lost(n)
                if lost >= SLIP_WARN - 4 if first else near(lost, (SLIP_WARN, SLIP_ERROR), margin):
                    V.need(n.after, inside)
                    V.need(n.before, inside)
        for end, limit in self.ends():
            if near(self.mine(end), (limit,), margin):
                V.need(end, inside)
        if first and q and not self.fresh:
            for _, _, line, _ in self.at.plans:
                self.odd_replies(line)
        V.run()

    def odd_replies(self, line):
        """The other side's first replies in a plan's line: is one of them neither good nor what people play?"""
        for i in (1, 3):
            n = line.nodes[i] if i < len(line.nodes) else None
            if not n or self.V.lost(n) <= 3:
                continue
            pos = self.q.pos.after(*line.moves[:i])
            people = self.V.eng.people([pos.boards()])[0]
            if max(x["moves"].get(n.move.uci(), 0) for x in people.values()) >= 0.03:
                continue
            avg = {}
            for x in people.values():
                for u, share in x["moves"].items():
                    avg[u] = avg.get(u, 0) + share / len(people)
            self.odd[n] = ", ".join(f"{n.before.san(chess.Move.from_uci(u))} {100 * x:.0f}%" for u, x in sorted(avg.items(), key=lambda t: -t[1])[:3])
            self.V.need(n.after, MOVE)
            self.V.need(n.before, MOVE)

    def mine(self, board):
        """The player's winning chances in a position somebody searched."""
        x = win(self.V.cp(board))
        return x if board.turn == self.side else 100 - x

    def ends(self):
        """Where the lines end that should show a punishment or a threat: [(position, chances the player mustn't have there)]"""
        if not self.q or self.fresh:
            return []
        best, o = win(self.q.best), self.at.opponent
        out = [(line.nodes[-1].after, best - 3) for _, _, line, m in self.at.mistakes if m and len(line.nodes) > 1 and not line.broken]
        return out + ([(o.nodes[-1].after, best - 2)] if o and len(o.nodes) > 1 and not o.broken else [])


def parts_of(lessons):
    """What the engines have to judge. Each lesson keeps its own parts too, for the build."""
    out = []
    for l in lessons:
        l.parts = [p for p in (Part(l, at) for at in l.steps + l.practice) if p.q or p.lines]
        out += l.parts
    for n, p in enumerate(out):
        p.n = n
    return out


class Verdicts:
    """What the engines said about parts of lessons (in coach/data/), so that nothing is judged twice until it changes."""

    def __init__(self, path=None):
        self.db = sqlite3.connect(path or os.path.join(DATA, "verdicts.sqlite"), timeout=600, isolation_level=None)
        self.db.execute("PRAGMA journal_mode=WAL")
        self.db.execute("CREATE TABLE IF NOT EXISTS verdict (key TEXT PRIMARY KEY, items TEXT, at REAL) WITHOUT ROWID")

    def recall(self, parts):
        """Puts what's known into the reports. -> the parts that still have to be judged"""
        todo = []
        for p in parts:
            r = self.db.execute("SELECT items FROM verdict WHERE key=?", (p.key,)).fetchone()
            if not r:
                todo.append(p)
                continue
            for x in json.loads(r[0]):                       # their paths start at the part: steps may have been added before it
                (p.rep.quieted if "checked" in x else p.rep.items).append(dict(x, path=pstr(p.path) + x["path"]))
            p.l.rep.take(p.rep)
        return todo

    def keep(self, p):
        items = [dict(x, path=x["path"][len(pstr(p.path)):]) for x in p.rep.items + p.rep.quieted]
        self.db.execute("INSERT OR REPLACE INTO verdict VALUES (?,?,?)", (p.key, json.dumps(items), time.time()))


def judge(parts, eng=None, store=None, tell=None):
    """The engine pass. Fills the lessons' reports, and leaves every part's values for the build. tell(part, how many are done) is
    called whenever one is finished; they're worked on side by side, roughly in order."""
    if not parts:
        return
    eng = eng or Looker()
    asks = [p for p in parts if p.q]
    for p, x in zip(asks, eng.people([p.q.pos.boards() for p in asks])):
        p.q.people = x

    def work(p):
        p.study(eng)
        verdicts(p)
        return p

    with ThreadPoolExecutor(min(24, len(parts))) as ex:
        for i, f in enumerate(as_completed([ex.submit(work, p) for p in parts])):
            p = f.result()
            p.l.rep.take(p.rep)
            if store:
                store.keep(p)
            if tell:
                tell(p, i + 1)


def verdicts(p):
    """What the searches say about one part."""
    at, q, V, rep = p.at, p.q, p.V, p.rep
    if p.fresh:
        return practice_verdicts(p)
    if at.line and at.line.nodes:
        slips(p, at.line, "read")
    if not q:
        return
    pc = lambda x: f"{100 * x:.0f}%"
    why = lambda m: q.line(V, m)
    b = q.pos.board
    best = f"best is {b.san(q.best_move)}"
    named, prev = {}, None
    for path, x, line, also in at.plans:
        if not line.nodes:
            continue
        m = line.nodes[0].move
        loss = named[m] = q.lost(m)
        tag = x.get("tag") if x.get("tag") in PLAN_WARN else "good"
        if loss > PLAN_ERROR:
            rep.error(path, f"the plan gives up {loss:.0f} points of winning chances ({best}): {why(m)}", "make it a mistake, or start with a better move" + better_order(q, line))
        elif loss > PLAN_WARN[tag]:
            rep.warn(path, f"the plan gives up {loss:.0f} points ({best}): {why(m)}", "say in 'choose_when' what you get for that, " + ("or tag it 'playable'" if tag != "playable" else "or drop it"))
        if prev is not None and loss < prev[0] - 5:
            rep.warn(path, f"is {prev[0] - loss:.0f} points stronger than '{prev[1]}' above it", "put the best plan first")
        prev = min(prev, (loss, x.get("name")), key=lambda t: t[0]) if prev else (loss, x.get("name"))
        for i, m2 in enumerate(also):
            named[m2] = q.lost(m2)
            if named[m2] > PLAN_WARN["playable"]:
                rep.error(path + ("also", i), f"{b.san(m2)} gives up {named[m2]:.0f} points ({best}): {why(m2)}", "leave it out")
        slips(p, line, "plan")
        for n in line.nodes:
            if n in p.odd and 4 < V.lost(n) < SLIP_WARN:
                pv = V.pv(n.before)
                rep.warn(n.path, f"{label(n.before)}{n.san} is neither what people play ({p.odd[n]}) nor the best reply ({n.before.san(pv[0]) if pv else '?'}; it gives up {V.lost(n):.0f})", "show a reply the player will meet, or the best one")
    for path, x, line, m in at.mistakes:
        if not m:
            continue
        loss = named[m] = q.lost(m)
        if loss < MISTAKE_ERROR:
            rep.error(path, f"{b.san(m)} isn't a mistake: it's as good as anything here (gives up {loss:.1f})", "make it a plan, or pick a move that really fails (`ask try`)")
        elif loss < MISTAKE_WARN:
            rep.warn(path, f"{b.san(m)} gives up only {loss:.0f} points", "call it second best rather than wrong, or pick a clearer mistake")
        if q.share(m) < 0.02 and loss >= MISTAKE_ERROR:
            pop = [(q.share(y), y) for y in q.scores if y not in named and q.lost(y) >= 6 and q.share(y) >= 0.05]
            pop = f"; they do play {', '.join(f'{b.san(y)} ({pc(z)}, gives up {q.lost(y):.0f})' for z, y in sorted(pop, key=lambda t: -t[0])[:3])}" if pop else ""
            rep.warn(path, f"hardly anyone plays {b.san(m)} here (under 2% at any rating)" + pop, "teach the mistakes people really make")
        slips(p, line, "mistake")
        if len(line.nodes) > 1 and not line.broken and loss >= MISTAKE_WARN:
            now = p.mine(line.nodes[-1].after)
            if now > win(q.best) - 3:
                rep.warn(line.path, f"the line doesn't show the punishment: your winning chances are {now:.0f} at its end, against {win(q.best):.0f} after the best move", f"best play is {q.line(V, m, 10)}")
    for path, x, m in at.fine:
        loss = named[m] = q.lost(m)
        if loss > PLAN_WARN["playable"]:
            (rep.error if loss > PLAN_ERROR else rep.warn)(path, f"{b.san(m)} isn't fine: it gives up {loss:.0f} points ({best}): {why(m)}", "make it a mistake, or leave it out")
    if at.opponent and len(at.opponent.nodes) > 1:
        slips(p, at.opponent, "threat")
        now = p.mine(at.opponent.nodes[-1].after)
        if now > win(q.best) - 2 and not at.opponent.broken:
            rep.warn(at.opponent.path, f"the opponent achieves nothing in this line: your winning chances are {now:.0f} at its end, and were {win(q.best):.0f} before it", "choose a passing move that lets them carry it out, or say there's no real threat")
    # What the lesson doesn't mention but should.
    if named and min(named.values()) >= 4 and q.best_move not in named:
        rep.warn(p.path + ("plans",), f"the best move, {b.san(q.best_move)}, is {min(named.values()):.0f} points better than your best plan and isn't mentioned: {why(q.best_move)}", "make it a plan, or say why it's too hard to find")
    others = [y for y in sorted(q.scores, key=lambda y: -q.share(y)) if y not in named and q.share(y) >= 0.12]
    fine = [y for y in others if q.share(y) >= 0.15 and q.lost(y) <= 3]
    if fine and named:
        rep.warn(p.path + ("plans",), f"many play {' or '.join(f'{b.san(y)} ({pc(q.share(y))})' for y in fine)}, as good as your plans, but the lesson doesn't mention {'it' if len(fine) == 1 else 'them'}", "add a plan for it, put it in 'also' of the plan it serves, or in 'also_fine' if it isn't the point here")
    for y in others:
        if q.lost(y) >= 8:
            rep.warn(p.path + ("mistakes",), f"{pc(q.share(y))} play {b.san(y)}, which gives up {q.lost(y):.0f} points, and the lesson doesn't mention it: {why(y)}", "add it to 'mistakes'")


def practice_verdicts(p):
    q, V, rep, pr = p.q, p.V, p.rep, p.at
    if q:
        b = q.pos.board
        for i, m in enumerate(pr.answers):
            loss = q.lost(m)
            say = f"{b.san(m)} gives up {loss:.0f} points; best is {b.san(q.best_move)}: {q.line(V, q.best_move)}"
            if loss > 10:
                rep.error(pr.path + ("answers", i), say, "fix the answer, or take another position")
            elif loss > 5:
                rep.warn(pr.path + ("answers", i), say, "add the better move too, or take another position")
        rest = [m for m in q.scores if m not in pr.answers and q.lost(m) <= 2 and (q.share(m) >= 0.05 or m == q.best_move)]
        if pr.answers and rest:
            many = sum(q.lost(m) <= 3 for m in q.scores) > 4
            rep.warn(pr.path + ("answers",), f"{', '.join(b.san(m) for m in rest[:4])} {'is' if len(rest) == 1 else 'are'} just as good", "add what serves the same idea; if several different plans are fine here, take a position where the idea stands out" if many else "add it if it serves the idea, or take a sharper position")
    if pr.line.nodes:
        slips(p, pr.line, "plan")


def better_order(q, line):
    """'...Nc4 first?' when a later move of the plan is good at once."""
    b = q.pos.board
    for n in line.nodes[2::2]:
        try:
            m = b.parse_san(n.san)
        except ValueError:
            continue
        if m in q.scores and q.lost(m) <= 5:
            return f" ({b.san(m)} at once is fine)"
    return ""


def judged_moves(kind, line):
    """The moves of a line that mustn't throw anything away, because the text around them doesn't say so."""
    for i, n in enumerate(line.nodes):
        if i == 0 and kind != "read":
            continue                                   # judged as the plan, the mistake or the passing move
        if kind == "threat" and n.before.turn == line.nodes[0].before.turn:
            continue                                   # doing nothing useful is the point
        if not SAYS_SO.search(" ".join(x.text for x in line.nodes[i:i + 2])):
            yield n


def slips(p, line, kind):
    """Moves inside a line that throw something away without the text saying so."""
    V, nodes = p.V, line.nodes
    for n in judged_moves(kind, line):
        loss = V.lost(n)
        if loss < SLIP_WARN:
            continue
        mine = n.before.turn == nodes[0].before.turn
        you = p.side if kind == "read" else nodes[0].before.turn
        who = "you" if n.before.turn == you else COLOR[n.before.turn]
        pv = V.pv(n.before)
        text = f"{label(n.before)}{n.san}: {who} give{'' if who == 'you' else 's'} up {loss:.0f} points here; better {line_san(n.before, pv, 8)}" if pv else f"{n.san} gives up {loss:.0f} points"
        fix = "play the better move, or say in the comment that it's a mistake and why"
        if kind == "plan" and not mine:
            fix = "a plan has to work against good defence: show the better reply, or say in the comment that this one is a mistake"
        if kind == "mistake" and mine:
            fix = "defend as well as you can after the mistake, so the punishment is real; or say that this is a second mistake"
        (p.rep.error if loss > SLIP_ERROR else p.rep.warn)(n.path, text, fix)


# ======================================================================== The commands

def find(targets):
    """Files, folders or chapter ids -> [(Chapter or None, [lesson files], whole chapter?)]"""
    if not targets:
        try:
            targets = sorted(n for n in os.listdir(LESSONS) if os.path.isdir(os.path.join(LESSONS, n)))
        except OSError:
            targets = []
    out, chapters = [], {}
    for t in targets:
        t = t.rstrip("/\\")
        if os.path.isfile(t) and os.path.basename(t) != "chapter.json":
            folder = os.path.dirname(os.path.abspath(t))
            if folder not in chapters:
                chapters[folder] = Chapter(folder) if os.path.exists(os.path.join(folder, "chapter.json")) else None
            out.append((chapters[folder], [os.path.abspath(t)], False))
            continue
        folder = os.path.dirname(os.path.abspath(t)) if os.path.basename(t) == "chapter.json" else t if os.path.isdir(t) else os.path.join(LESSONS, t)
        if not os.path.isdir(folder):
            names = [n for n in (os.listdir(LESSONS) if os.path.isdir(LESSONS) else [])]
            near = difflib.get_close_matches(os.path.basename(t), names, 1, 0.5)
            raise PositionError(f"there's no lesson file or chapter '{t}'" + (f"; did you mean {near[0]}?" if near else f". Chapters: {', '.join(names) or 'none yet'}"))
        c = Chapter(folder)
        out.append((c, c.files(), True))
    return out


def elsewhere(skip):
    """(where, position) of every practice and question position in the course's other lessons."""
    real = lambda f: os.path.normcase(os.path.realpath(f))              # the folder may be known by two names
    out, skip = [], {real(f) for f in skip}
    if not os.path.isdir(LESSONS):
        return out
    for ch in sorted(os.listdir(LESSONS)):
        folder = os.path.join(LESSONS, ch)
        for n in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
            f = os.path.join(folder, n)
            if not n.endswith(".json") or n == "chapter.json" or real(f) in skip:
                continue
            try:
                with open(f, encoding="utf-8-sig") as h:
                    d = json.load(h)
                for p in d.get("practice") or []:
                    out.append((f"{ch}/{n} {p.get('id', '')}".strip(), plain(parse_position(p["start"].get("moves") or p["start"]["fen"]).board.fen())))
            except (OSError, ValueError, KeyError, AttributeError, TypeError):
                continue
    return out


def examine(targets, everywhere=True):
    """Everything about the lessons named that needs no engine. -> [(Chapter or None, [Lesson], whole chapter?)]
    everywhere: look for repeated practice positions in the whole course, which takes a moment."""
    out = []
    for ch, files, whole in find(targets):
        ls = [Lesson(f, ch) for f in files]
        ids = {}
        others = elsewhere({l.file for l in ls}) if everywhere else []
        for l in ls:
            i = l.data.get("id")
            if i in ids and i:
                l.rep.error(("id",), f"'{i}' is also the id of {ids[i]}")
            ids[i] = os.path.basename(l.file)
            l.words(others)
            others = others + [(f"{os.path.basename(l.file)} {p.data.get('id', '')}", plain(p.pos.board.fen())) for p in l.practice if p.pos]
        if ch and whole and ch.ok:
            used = {p for l in ls for p in (l.data.get("patterns") or []) if isinstance(p, str)}
            for i, p in enumerate(ch.patterns):
                if ls and p not in used:
                    ch.rep.warn(("patterns", i), f"no lesson teaches '{p}'", "add it to a lesson's patterns, or drop it")
            if not ls:
                ch.rep.warn((), "no lessons yet")
        out.append((ch, ls, whole))
    return out


def counts(rep):
    e, w = len(rep.errors), len(rep.warnings)
    return (f"{e} error{'s' if e != 1 else ''}, {w} warning{'s' if w != 1 else ''}" if rep.items else "fine") + (f", {len(rep.quieted)} checked" if rep.quieted else "")


class Printer:
    """Findings, as they come, under the name of their file."""

    def __init__(self, all_=False):
        self.all, self.file = all_, None

    @staticmethod
    def name(rep):
        name = rep.file.replace("\\", "/")
        return name[name.rindex("/coach/") + 1:] if "/coach/lessons/" in name else name

    def show(self, rep):
        def in_order(x):
            top = re.match(r"\w*", x["path"])[0]
            return x["level"], LESSON_KEYS.index(top) if top in LESSON_KEYS else -1, re.sub(r"\d+", lambda m: m[0].zfill(3), x["path"])

        if (rep.items or self.all and rep.quieted) and self.file != rep.file:
            self.file = rep.file
            print(self.name(rep))
        for x in sorted(rep.items, key=in_order):
            print(f"  {x['level']:<7} {x['path']}\n          {x['what']}" + (f"\n          -> {x['fix']}" if x["fix"] else ""))
        for x in rep.quieted if self.all else ():
            print(f"  checked {x['path']}\n          {x['what']}\n          ({x['checked']})")
        sys.stdout.flush()


def show_report(rep, all_=False):
    Printer(all_).show(rep)


def cmd_check(a):
    if not a.quick:
        step_aside()
    found = examine(a.target, everywhere=not a.quick)
    reps = list({r.file: r for ch, ls, whole in found for r in ([ch.rep] if ch and (whole or ch.rep.errors) else []) + [l.rep for l in ls]}.values())
    parts = parts_of([l for _, ls, _ in found for l in ls])
    store = None if a.quick else Verdicts()
    todo = store.recall(parts) if store else []
    out = Printer(a.all)
    if not a.json:
        for r in reps:
            out.show(r)
        if todo:
            known = len(parts) - len(todo)
            print(f"({len(todo)} step{'s' if len(todo) != 1 else ''} and practice positions to judge with the engines" + (f"; {known} haven't changed" if known else "") + "; findings follow as they come)", flush=True)
    if todo:
        done, over_ = [0], threading.Event()
        threading.Thread(target=reassure, args=(lambda: f"{done[0]} of {len(todo)} judged", over_), daemon=True).start()

        def tell(p, n):
            done[0] = n
            if not a.json:
                out.show(p.rep)

        try:
            judge(todo, Looker(Client(rank=1, reassuring=False)), store, tell)
        finally:
            over_.set()
    if a.json:
        print(json.dumps([{"file": r.file, "issues": r.items, "checked": r.quieted} for r in reps]))
    else:
        for r in reps:
            print(f"{out.name(r)}: {counts(r)}")
        if len(reps) > 1:
            e, w = sum(len(r.errors) for r in reps), sum(len(r.warnings) for r in reps)
            print(f"Together: {e} error{'s' if e != 1 else ''}, {w} warning{'s' if w != 1 else ''} in {len(reps)} files")
        if a.quick:
            print("(format and text only; run it without --quick to have the moves judged)")
    return 1 if any(r.errors for r in reps) else 0


def cmd_build(a):
    import build
    return build.main(a)
