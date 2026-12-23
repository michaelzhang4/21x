"""`ask check` and `ask build`: every kind of mistake an author makes is caught, and a clean lesson passes. The engines are
faked here, so this runs in seconds and always gives the same answer.

    coach/.venv/Scripts/python.exe coach/tools/tests/test_engine_lessons.py
"""
import contextlib
import copy
import io
import json
import os
import re
import shutil
import sys
import tempfile
import threading
import types
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

import chess  # noqa: E402

import build as B  # noqa: E402
import lessons as L  # noqa: E402
import reachable as R  # noqa: E402
from look import RATINGS  # noqa: E402
from service import over, plain  # noqa: E402

START = "1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4 Nc6 6.Be3 Nf6 7.Nc3 O-O 8.Be2 d6 9.O-O"
CHAPTER = {
    "id": "bind", "title": "The Maroczy Bind", "group": "openings", "order": 3, "lines": ["1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4"],
    "blurb": "White puts pawns on c4 and e4 and squeezes. You'll learn what to trade and where to hit back.",
    "maps": [{"title": "What both sides want", "start": {"moves": START}, "arrows": ["c6d4", "f6d7", "d7c5"], "squares": ["c5", "d5 red"], "you": ["Trade a pair of knights, then put the other one on c5"],
              "them": ["Keep pieces on, and use the d5 square"], "trades": ["Every pair of minor pieces that goes gives you room"], "endgame": "Good: your knight on c5 against a bishop shut in by its own pawns."}],
    "patterns": [{"id": "trade", "name": "Trade when cramped", "rule": "With less space, swap a pair of minor pieces first.", "signs": ["Your pieces want the same squares"], "not_when": ["When it helps their worst piece"]}],
    "sources": [{"title": "Maroczy Bind", "url": "https://en.wikipedia.org/wiki/Maroczy_Bind", "used_for": "background"}],
}
LESSON = {
    "id": "bind-01-room", "title": "Cramped? What to do first against the bind", "kind": "plan", "level": 1, "side": "black", "patterns": ["trade"],
    "goal": "You'll know what to do with your pieces when White has more space.", "start": {"moves": START},
    "steps": [
        {"type": "read", "title": "The bind", "text": "White's pawns on c4 and e4 hold d5. You have less room, and the bishop on c8 and the knight on c6 both need squares.", "arrows": ["c4d5 red", "e4d5 red"], "squares": ["d5 red"],
         "line": [{"m": "Bd7", "t": "Developing, and clearing the back rank."}]},
        {"type": "ask", "at": "9...Bd7 10.Qd2", "prompt": "White has more space. What do you do about your cramped pieces?", "hints": ["Count the pieces that want the same squares.", "Which of them can leave the board on good terms?"],
         "opponent": {"text": "White would like to keep everything on and squeeze, with a knight on d5 one day.", "arrows": ["c3d5 red"], "line": ["Re8", {"m": "f3", "t": "White guards e4 once more."}]},
         "plans": [
             {"name": "Trade a pair of knights", "tag": "main", "style": "positional", "also": ["Rc8"],
              "line": [{"m": "Nxd4", "t": "One cramped piece leaves, and White's strongest knight goes with it."}, "Bxd4", {"m": "Bc6", "t": "The bishop takes the square the knight has left, and hits e4."}, "f3", {"m": "a5", "t": "White can't play b4 now, so c5 belongs to your knight."}],
              "idea": "You have less space, so fewer pieces means more room for the rest. After the trade the bishop gets c6 and the other knight can go to c5.", "arrows": ["c6d4", "d7c6", "f6d7 blue"], "squares": ["c5"],
              "goal": "A knight on c5 and a pawn on a5.", "choose_when": "Almost always.", "fails_when": "If White could answer with a strong c5, the trade would help White.", "query": "trade:N@d4"},
             {"name": "Hit the bishop on e3", "tag": "good", "style": "active", "line": [{"m": "Ng4", "t": "This goes after the bishop that guards d4."}, {"m": "Bxg4", "t": "White gives one bishop to keep the other."}, "Bxg4"],
              "idea": "You get the two bishops.", "arrows": ["f6g4"], "squares": ["e3"], "goal": "Two bishops against a bishop and a knight.", "choose_when": "When you like bishops.", "fails_when": "If White had played h3 or f3 the square g4 would be covered."}],
         "mistakes": [{"move": "a5", "tempting": "It stops b4 and prepares a home for the knight.", "why": "It comes one move too soon: the knight jumps to b5 and no pawn can chase it any more.",
                       "line": [{"m": "a5", "t": "Now ...a6 is gone for good."}, {"m": "Ndb5", "t": "The knight settles in."}], "arrows": ["d4b5 red"]}],
         "ideas": [{"text": "Trade knights to get more room", "match": ["trade", "exchange", "swap"]}, {"text": "Put the bishop on c6 against e4", "match": ["c6", "e4"]}]}],
    "takeaway": {"rule": "With less space, trade a pair of pieces, then give the last knight a square it can keep.", "signs": ["White has pawns on c4 and e4"], "not_when": ["When trading lets White push a pawn with gain of time"]},
    "practice": [
        {"id": "p1", "pattern": "trade", "side": "black", "start": {"moves": "1.Nf3 c5 2.c4 g6 3.d4 cxd4 4.Nxd4 Nc6 5.e4 Nf6 6.Nc3 d6 7.Be2 Bg7 8.Be3 O-O 9.f3 Bd7 10.Qd2 a6 11.h4"}, "prompt": "Black to play. What's the plan?", "answers": ["Nxd4"],
         "line": [{"m": "Nxd4", "t": "One cramped piece leaves."}, "Bxd4"], "why": "The same picture: a pair of knights comes off and the bishop gets c6.", "from": "A - B, club game, 2024", "url": "https://lichess.org/abcd1234"},
        {"id": "p2", "pattern": "trade", "side": "white", "start": {"fen": "r3r1k1/pp1q1ppp/2n1bn2/3p4/8/1NN1P3/PP2BPPP/R2Q1RK1 w - - 0 14"}, "prompt": "White to play. What do you want?", "answers": ["Nb5"], "line": ["Nb5", {"m": "Re7", "t": "Keeping c7 covered."}],
         "why": "The knight heads for d4 in front of the isolated pawn.", "from": "A - B, club game, 2024", "url": "https://lichess.org/abcd1235"}],
    "sources": [{"title": "Maroczy Bind", "url": "https://en.wikipedia.org/wiki/Maroczy_Bind", "used_for": "background"}],
}


class Fake:
    """An engine that thinks every position is level, except where it's told otherwise: {plain fen: cp for the side to move}."""

    def __init__(self, scores=None, people=None):
        self.scores, self.popular, self.c, self.asked = scores or {}, people or {}, self, []

    def sf(self, jobs, progress=None):
        out = []
        for j in jobs:
            b, done = chess.Board(j["fen"]), over(j["fen"])
            if done:
                out.append(done)
                continue
            self.asked.append((plain(j["fen"]), j["nodes"]))
            kids = []
            for m in b.legal_moves:
                b.push(m)
                kids.append((-self.scores.get(plain(b.fen()), 0), m.uci()))
                b.pop()
            kids.sort(reverse=True)
            cp = self.scores.get(plain(j["fen"]), 0)
            out.append({"lines": [{"cp": cp if not i else min(cp, c), "pv": [u]} for i, (c, u) in enumerate(kids[:j["pvs"]])], "depth": 20, "nodes": j["nodes"]})
        return out

    def people(self, boards, ratings=RATINGS, progress=None):
        out = []
        for bs in boards:
            b = bs[-1]
            some = {u: p for u, p in self.popular.items() if chess.Move.from_uci(u) in b.legal_moves}
            rest = [m.uci() for m in b.legal_moves if m.uci() not in some]
            left = (1 - sum(some.values())) / max(1, len(rest))
            out.append({r: {"moves": {**some, **{u: left for u in rest}}, "win": 0.4, "draw": 0.2, "loss": 0.4} for r in ratings})
        return out


def child(moves, san):
    """The plain FEN after a move from a position given by its moves."""
    from position import parse_position
    b = parse_position(moves).board
    b.push_san(san)
    return plain(b.fen())


ASK = START + " 9...Bd7 10.Qd2"
# With a5 giving up a lot, the lesson is true in this fake world.
WORLD = {child(ASK, "a5"): 250, child(ASK, "Ng4"): 30, child(ASK + " 10...a5", "Ndb5"): -250, child(ASK + " 10...Re8", "f3"): -60}


class Course(unittest.TestCase):
    """A chapter on disk; each test changes a copy of the clean lesson."""

    def setUp(self):
        self.home = tempfile.mkdtemp(prefix="coach-test-")
        self.dir = os.path.join(self.home, "bind")
        os.makedirs(self.dir)
        self.keep = L.LESSONS, L.DATA, L.library
        L.LESSONS = L.DATA = self.home
        L.library = lambda: None
        self.write(CHAPTER, "chapter.json")

    def tearDown(self):
        L.LESSONS, L.DATA, L.library = self.keep
        shutil.rmtree(self.home, ignore_errors=True)

    def write(self, data, name="01-room.json"):
        with open(os.path.join(self.dir, name), "w", encoding="utf-8") as f:
            f.write(data if isinstance(data, str) else json.dumps(data))
        return os.path.join(self.dir, name)

    def check(self, data=None, engine=None, name="01-room.json"):
        """-> the lesson's Report"""
        path = self.write(LESSON if data is None else data, name)
        l = L.Lesson(path, L.Chapter(self.dir))
        l.words(L.elsewhere({path}))
        if engine:
            L.judge(L.parts_of([l]), engine)
        return l.rep

    def expect(self, change, level, path, words, engine=None):
        """After `change`, exactly the kind of issue we want, at that path."""
        d = copy.deepcopy(LESSON)
        change(d)
        rep = self.check(d, engine)
        hits = [x for x in rep.items if x["level"] == level and x["path"] == path and re.search(words, x["what"] + " " + x["fix"])]
        self.assertTrue(hits, f"no {level} at {path} about /{words}/; got {[(x['level'], x['path'], x['what']) for x in rep.items]}")
        return rep


class Clean(Course):
    def test_a_clean_lesson_passes(self):
        rep = self.check(engine=Fake(WORLD))
        self.assertEqual([(x["level"], x["path"], x["what"]) for x in rep.items], [])
        self.assertEqual([x["what"] for x in L.Chapter(self.dir).rep.items], [])


def put(*path, value):
    """A change: set (or, with DROP, remove) something deep inside the lesson."""
    def change(d):
        for p in path[:-1]:
            d = d[p]
        if value is DROP:
            del d[path[-1]]
        else:
            d[path[-1]] = value
    return change


DROP = object()
S1, PLAN, MISTAKE = ("steps", 1), ("steps", 1, "plans", 0), ("steps", 1, "mistakes", 0)

FORMAT = [
    # moves
    ("illegal move in a line", put(*PLAN, "line", 3, value="Bb3"), "ERROR", "steps[1].plans[0].line[3]", "can't be played"),
    ("ambiguous move", put(*MISTAKE, "line", 1, value={"m": "Nb5", "t": "Which knight?"}), "ERROR", "steps[1].mistakes[0].line[1]", "Ncb5|Ndb5"),
    ("two moves in one item", put(*PLAN, "line", 0, value="Nxd4 Bxd4"), "ERROR", "steps[1].plans[0].line[0]", "one move"),
    ("at that doesn't follow", put(*S1, "at", value="10.Qd2"), "ERROR", "steps[1].at", "doesn't follow"),
    ("at with the wrong number", put(*S1, "at", value="8...Bd7 9.Qd2"), "ERROR", "steps[1].at", "9\\.\\.\\."),
    ("illegal start", put("start", "moves", value="1.e4 c5 2.Nf4"), "ERROR", "start.moves", "isn't possible after 1.e4 c5"),
    ("broken FEN", put("practice", 1, "start", value={"fen": "8/8/8/8/8/8/8/8 w - - 0 1"}), "ERROR", "practice[1].start.fen", "king"),
    ("question when it's the opponent's move", put(*S1, "at", value="9...Bd7"), "ERROR", "steps[1]", "White's move"),
    ("mistake's line starts with another move", put(*MISTAKE, "line", 0, value={"m": "a6", "t": "Hm."}), "ERROR", "steps[1].mistakes[0].line[0]", "not with the mistake"),
    ("answer that isn't legal", put("practice", 0, "answers", value=["Nxe2"]), "ERROR", "practice[0].answers[0]", "can't be played"),
    ("a capture that takes nothing", put(*PLAN, "line", 3, value="fxe3"), "ERROR", "steps[1].plans[0].line[3]", "can't be played"),
    ("a capture on an empty square", put("practice", 0, "answers", value=["Nxe5"]), "ERROR", "practice[0].answers[0]", "nothing to take on e5"),
    ("a mate that isn't one", put(*PLAN, "line", 0, value="Nxd4#"), "ERROR", "steps[1].plans[0].line[0]", "isn't mate"),
    ("line that doesn't start with an answer", put("practice", 0, "answers", value=["b5"]), "ERROR", "practice[0].line[0]", "isn't one of the answers"),
    ("two plans with one first move", put("steps", 1, "plans", 1, "also", value=["Nxd4"]), "ERROR", "steps[1].plans[1]", "already starts"),
    ("a plan that is also a mistake", put(*PLAN, "also", value=["a5"]), "ERROR", "steps[1].mistakes[0].move", "also a plan"),
    # fields
    ("missing field", put(*PLAN, "goal", value=DROP), "ERROR", "steps[1].plans[0].goal", "missing"),
    ("unknown field", put(*PLAN, "chose_when", value="x"), "WARNING", "steps[1].plans[0].chose_when", "did you mean 'choose_when'"),
    ("a question that leans on the one before", put(*S1, "prompt", value="The same position, with one small change. What do you do about your pieces?"), "WARNING", "steps[1].prompt", "comes back on its own"),
    ("the answer in the wording for practice", put(*S1, "alone", value="White has more space. Is Nxd4 good here?"), "ERROR", "steps[1].alone", "gives away"),
    ("bad choice", put(*PLAN, "tag", value="best"), "ERROR", "steps[1].plans[0].tag", "main, good, playable"),
    ("no main plan", put(*PLAN, "tag", value="good"), "ERROR", "steps[1].plans", "main"),
    ("level as text", put("level", value="1"), "ERROR", "level", "can't be"),
    ("unknown pattern", put("patterns", value=["trades"]), "ERROR", "patterns[0]", "did you mean 'trade'"),
    ("id outside the chapter", put("id", value="maroczy-01"), "ERROR", "id", "chapter's id"),
    ("idea without match", put(*S1, "ideas", 0, "match", value=DROP), "ERROR", "steps[1].ideas[0].match", "can't tell"),
    ("match words that don't match", put(*S1, "ideas", 0, "match", value=["outpost", "file"]), "WARNING", "steps[1].ideas[0].match", "isn't recognised"),
    ("a query the database doesn't know", put(*PLAN, "query", value="swap knights"), "ERROR", "steps[1].plans[0].query", "trade:N@d4"),
    ("text instead of a list", put("takeaway", "signs", value="One sign"), "ERROR", "takeaway.signs", "list"),
    ("no hints", put(*S1, "hints", value=DROP), "WARNING", "steps[1].hints", "no hints"),
    ("a source that isn't a link", put("sources", 0, "url", value="wikipedia"), "ERROR", "sources[0].url", "isn't a link"),
    # arrows
    ("arrow from an empty square", put(*PLAN, "arrows", value=["e5d4"]), "ERROR", "steps[1].plans[0].arrows[0]", "no piece on e5"),
    ("arrow a piece can't follow", put(*PLAN, "arrows", value=["c6c4"]), "WARNING", "steps[1].plans[0].arrows[0]", "knight can't go"),
    ("a mistake's arrow is drawn before the mistake", put(*MISTAKE, "arrows", value=["a5a4"]), "ERROR", "steps[1].mistakes[0].arrows[0]", "no piece on a5"),
    ("arrow in the wrong colour", put("steps", 0, "arrows", value=["c4d5"]), "WARNING", "steps[0].arrows[0]", "red"),
    ("not an arrow", put(*PLAN, "arrows", value=["Nc6-d4"]), "ERROR", "steps[1].plans[0].arrows[0]", "isn't an arrow"),
    ("a colour we don't have", put(*PLAN, "squares", value=["c5 orange"]), "ERROR", "steps[1].plans[0].squares[0]", "colour"),
    ("a plan without arrows", put(*PLAN, "arrows", value=[]), "WARNING", "steps[1].plans[0].arrows", "no arrows"),
    # lines
    ("a long bare line", put("steps", 0, "line", value=["Bd7", "Qd2", "a6", "f3", "Rc8", "Rac1"]), "WARNING", "steps[0].line", "without a word"),
    ("a line that shows no plan", put(*PLAN, "line", value=[{"m": "Nxd4", "t": "Off they go."}]), "WARNING", "steps[1].plans[0].line", "too short"),
    # practice
    ("practice from the lesson itself", put("practice", 0, "start", "moves", value=ASK), "ERROR", "practice[0].start", "in the lesson itself"),
    ("practice almost from the lesson", put("practice", 0, "start", "moves", value=START + " 9...Bd7 10.Qd3"), "WARNING", "practice[0].start", "differs"),
    ("a puzzle's FEN taken a move early", put("practice", 1, "side", value="black"), "ERROR", "practice[1].start", "White's move"),
    ("only one practice position", lambda d: d["practice"].pop(), "WARNING", "practice", "1 practice position"),
]

WORDS = [
    ("a percentage", put(*PLAN, "idea", value="It scores 54% here. You get room."), "ERROR", "steps[1].plans[0].idea", "54%"),
    ("an evaluation", put(*PLAN, "idea", value="After this White is +0.6 at most."), "ERROR", "steps[1].plans[0].idea", "\\+0.6"),
    ("a count of games", put(*PLAN, "idea", value="Black did this in 1,200 games."), "ERROR", "steps[1].plans[0].idea", "count of games"),
    ("an impossible move in the text", put(*PLAN, "idea", value="The point is ...Bxb2, winning a pawn."), "WARNING", "steps[1].plans[0].idea", "Bxb2"),
    ("a piece that isn't there", put("steps", 0, "text", value="Look at the knight on e4 first."), "WARNING", "steps[0].text", "knight on e4|no knight is ever on e4"),
    ("the wrong owner", put("steps", 0, "text", value="Your knight on c3 is a fine piece."), "WARNING", "steps[0].text", "White's"),
    ("an empty phrase", put(*PLAN, "idea", value="This improves your position and gives you counterplay."), "WARNING", "steps[1].plans[0].idea", "say which piece"),
    ("the engine as an argument", put(*PLAN, "idea", value="Stockfish prefers this move."), "WARNING", "steps[1].plans[0].idea", "say why"),
    ("material that never changes hands", put(*PLAN, "idea", value="This wins a piece by force."), "WARNING", "steps[1].plans[0].idea", "never shows it"),
    ("the answer in the title", put("title", value="Play ...Nxd4 when cramped"), "ERROR", "title", "gives away"),
    ("the answer in the goal", put("goal", value="You'll know why Nxd4 is right."), "ERROR", "goal", "gives away"),
    ("the answer in the prompt", put(*S1, "prompt", value="Should you play Nxd4 here?"), "ERROR", "steps[1].prompt", "gives away"),
    ("the answer in a hint", put(*S1, "hints", value=["Look at Nxd4."]), "WARNING", "steps[1].hints[0]", "straight at the answer"),
    ("the plan's name in the title", put("title", value="Trade a pair of knights when cramped"), "WARNING", "title", "gives away"),
    ("the answer in the step before", put("steps", 0, "text", value="Soon you will want to take with ...Nxd4."), "WARNING", "steps[0].text", "answer"),
    ("an earlier line that plays the answer", put("steps", 0, "line", value=[{"m": "Bd7", "t": "First."}, "Qd2", {"m": "Nxd4", "t": "Then this."}]), "WARNING", "steps[0].line[2]", "asks about later"),
    ("the answer in a practice prompt", put("practice", 0, "prompt", value="Is Nxd4 good?"), "ERROR", "practice[0].prompt", "gives away"),
]

JUDGED = [
    ("a plan that loses", {child(ASK, "Nxd4"): 300}, None, "ERROR", "steps[1].plans[0]", "gives up .* points of winning chances"),
    ("a plan that costs something", {child(ASK, "Ng4"): 120}, None, "WARNING", "steps[1].plans[1]", "gives up"),
    ("another first move that loses", {child(ASK, "Rc8"): 300}, None, "ERROR", "steps[1].plans[0].also[0]", "gives up"),
    ("a mistake that isn't one", {child(ASK, "a5"): 0}, None, "ERROR", "steps[1].mistakes[0]", "isn't a mistake"),
    ("a mistake that hardly is", {child(ASK, "a5"): 40}, None, "WARNING", "steps[1].mistakes[0]", "gives up only"),
    ("a blunder inside a plan", {child(ASK + " 10...Nxd4 11.Bxd4 Bc6", "f3"): 400}, None, "ERROR", "steps[1].plans[0].line[3]", "White gives up"),
    ("a slip inside a plan", {child(ASK + " 10...Nxd4", "Bxd4"): 130}, None, "WARNING", "steps[1].plans[0].line[1]", "White gives up"),
    ("an answer that isn't best", {child(LESSON["practice"][0]["start"]["moves"], "Nxd4"): 300}, None, "ERROR", "practice[0].answers[0]", "gives up"),
    ("better than any plan, and not mentioned", {**{child(ASK, m): 100 for m in ("Nxd4", "Ng4", "Rc8")}, child(ASK, "Qa5"): -100}, None, "WARNING", "steps[1].plans", "isn't mentioned"),
    ("a popular move as good as the plans", {}, {"a7a6": 0.3}, "WARNING", "steps[1].plans", "many play a6"),
    ("a popular mistake left out", {child(ASK, "a6"): 300}, {"a7a6": 0.3}, "WARNING", "steps[1].mistakes", "30% play a6"),
    ("a mistake nobody makes", {}, {"a7a5": 0.001}, "WARNING", "steps[1].mistakes[0]", "hardly anyone plays a5"),
    ("a threat that threatens nothing", {child(ASK + " 10...Re8", "f3"): 0}, None, "WARNING", "steps[1].opponent.line", "achieves nothing"),
    ("a mistake that isn't punished", {child(ASK + " 10...a5", "Ndb5"): 0}, None, "WARNING", "steps[1].mistakes[0].line", "doesn't show the punishment"),
]


class Issues(Course):
    pass


def table_test(change, level, path, words):
    def test(self):
        self.expect(change, level, path, words)
    return test


def judged_test(scores, people, level, path, words):
    def test(self):
        self.expect(lambda d: None, level, path, words, Fake({**WORLD, **scores}, people))
    return test


for name, *row in FORMAT + WORDS:
    setattr(Issues, "test_" + re.sub(r"\W+", "_", name), table_test(*row))
for name, *row in JUDGED:
    setattr(Issues, "test_" + re.sub(r"\W+", "_", name), judged_test(*row))


class Rules(Course):
    def test_checked_silences_warnings_but_not_errors(self):
        def change(d):
            d["steps"][1]["plans"][0].update(idea="This wins a piece by force. It scores 54%.", checked="the piece falls two moves after the line ends")
        rep = self.expect(change, "ERROR", "steps[1].plans[0].idea", "54%")
        self.assertFalse([x for x in rep.warnings if "never shows" in x["what"]])
        self.assertTrue([x for x in rep.quieted if "never shows" in x["what"]])

    def test_arrows_in_legs(self):
        """A route may pass over a square where something else stands now, or be drawn in any order."""
        for arrows in (["c3d5 red", "d5e7 red"], ["d7c5", "f6d7", "c5e4"], ["d8a5", "a5c3"], ["a7a5", "c6d4 blue", "f8c8"]):
            d = copy.deepcopy(LESSON)
            d["steps"][1]["plans"][0]["arrows"] = arrows
            self.assertEqual([x["what"] for x in self.check(d).items], [], arrows)

    def test_a_piece_for_two_pawns_is_still_a_piece(self):
        from position import parse_position
        def said(text, moves):
            b, rep = parse_position("1.e4 e5 2.Nf3 Nc6 3.Bc4 h6").board, L.Report("x")
            line = L.Line(("x",), b.copy())
            for san in moves.split():
                m = b.parse_san(san)
                line.nodes.append(L.Node(("x",), {}, b.copy(), m))
                b.push(m)
            L.Lesson.material(types.SimpleNamespace(side=chess.WHITE, rep=rep), ("x",), text, line)
            return len(rep.items)
        self.assertEqual(said("White has lost a piece.", "Bxf7+ Kxf7 O-O Nf6"), 0)
        self.assertEqual(said("White has lost a rook.", "Bxf7+ Kxf7 O-O Nf6"), 1)
        self.assertEqual(said("White wins a piece.", "Nxe5 Nxe5"), 0)
        self.assertEqual(said("White wins a piece.", "O-O Nf6 Re1 d6"), 1)

    def test_a_step_with_a_position_of_its_own(self):
        d = copy.deepcopy(LESSON)
        d["steps"] += [{"type": "read", "start": {"moves": "1.e4 c5 2.Nf3 g6"}, "text": "Back to the start: White hasn't played d4 yet.", "line": [{"m": "d4", "t": "Now it comes."}]},
                       {"type": "read", "at": "3.d4 cxd4", "text": "From here it goes on."}]
        rep = self.check(d, Fake(WORLD))
        self.assertEqual([x["what"] for x in rep.items], [])
        paths = lambda: [x["path"] for x in self.check(d).errors]
        d["steps"][1]["at"] = "9...Zz"                            # a broken step doesn't stop the checks of one that starts afresh
        d["steps"][3]["at"] = "3.d5"
        self.assertEqual(paths(), ["steps[1].at", "steps[3].at"])
        d = copy.deepcopy(LESSON)
        d["steps"][1].update(start={"moves": ASK})
        self.assertEqual(paths(), ["steps[1].at"])                # one or the other
        del d["steps"][1]["at"]
        self.assertEqual(paths(), [])
        d["steps"][1]["start"] = {"moves": "1.e4 c5 2.Nf4"}
        self.assertEqual(paths(), ["steps[1].start.moves"])

    def test_words_for_when_the_question_comes_back(self):
        leaning = "This time White has more space. What do you do about your cramped pieces?"
        self.assertTrue(L.LEANS.search(leaning))
        d = copy.deepcopy(LESSON)
        d["steps"][1].update(prompt=leaning, alone="White has more space. What do you do about your cramped pieces?")
        self.assertEqual([(x["level"], x["path"], x["what"]) for x in self.check(d).items], [])

    def test_moves_that_are_fine_too(self):
        def check(*moves, scores=None, people=None):
            d = copy.deepcopy(LESSON)
            d["steps"][1]["also_fine"] = [{"move": m, "why": "It does no harm, but your pieces stay cramped."} for m in moves]
            return [(x["level"], x["path"], x["what"]) for x in self.check(d, Fake({**WORLD, **(scores or {})}, people)).items]
        a6, popular = child(ASK, "a6"), {"a7a6": 0.3, "a7a5": 0.1}
        self.assertEqual(check("a6", scores={a6: 40}, people=popular), [])          # and it isn't "missing" any more
        for cp, level in ((120, "WARNING"), (160, "ERROR")):
            (got, path, what), = check("a6", scores={a6: cp})
            self.assertEqual((got, path), (level, "steps[1].also_fine[0]"))
            self.assertIn("isn't fine: it gives up", what)
        got = [(path.removeprefix("steps[1].also_fine"), what[:28]) for _, path, what in check("Rc8", "a5", "Nxe2", "a6", "a6")]
        self.assertEqual(got, [("", "5 moves"), ("[0].move", "Rc8 is also a plan here ('Tr"), ("[1].move", "a5 is also a mistake here"), ("[2].move", "Nxe2 can't be played in this"), ("[4].move", "a6 is listed twice")])

    def test_what_the_trainer_plays(self):
        from position import parse_position
        at = lambda moves: parse_position(moves).board.epd()
        lib = R.Library.__new__(R.Library)
        lib.at = {at(START): ["c8d7"], at(START + " 9...Bd7"): ["d1d2", "f2f3"], at(ASK): ["c6d4"]}
        L.library = lambda: lib
        def said(text, *path):
            d = copy.deepcopy(LESSON)
            put(*path, value=text)(d)
            return [(x["path"], x["what"]) for x in self.check(d).items if "trainer" in x["what"]]
        taught = "This is the move your opening trainer taught you."
        self.assertEqual(said(taught, *PLAN, "choose_when"), [])
        (path, what), = said(taught, "steps", 1, "plans", 1, "choose_when")
        self.assertEqual((path, what), ("steps[1].plans[1].choose_when", f"'{taught}': there the trainer plays 10...Nxd4"))
        (path, what), = said("The move you know from the trainer.", *PLAN, "line", 2, "t")
        self.assertIn("doesn't have that position; on the way here it goes as far as 10.Qd2", what)
        self.assertEqual(len(said("Your trainer plays this at once.", *MISTAKE, "why")), 1)
        for text in ("Your trainer put the bishop on d7 a move ago. What now?", "The trainer's White likes 10.f3 more. What now?", "Your trainer doesn't play this. What now?", "You know this position from the trainer. What now?"):
            self.assertEqual(said(text, *S1, "prompt"), [], text)

    def test_reading_the_trainers_library(self):
        path, known = os.path.join(self.home, "lib.json"), os.path.join(self.home, "known.json")
        line = lambda *ms: {"m": ms[0], "c": [line(*ms[1:])] if len(ms) > 1 else []}
        with open(path, "w") as f:
            json.dump({"tree": {"c": [line("e2e4", "c7c5", "g1f3", "g7g6"), line("g1f3", "c7c5", "e2e4", "d7d6"), line("d2d4", "g8f6")]}}, f)
        for lib in (R.Library(path, known), R.Library(path, known)):       # read, then remembered
            b = chess.Board()
            self.assertEqual([b.san(m) for m in lib.moves(b)], ["e4", "Nf3", "d4"])
            for san in ("e4", "c5", "Nf3"):
                b.push_san(san)
            self.assertEqual(sorted(b.san(m) for m in lib.moves(b)), ["d6", "g6"])       # two lines meet here
            self.assertTrue(lib.knows(b, chess.Move.from_uci("d7d6")) and not lib.knows(b, chess.Move.from_uci("b8c6")))

    def test_checked_needs_a_reason(self):
        self.expect(put(*PLAN, "checked", value="ok"), "WARNING", "steps[1].plans[0].checked", "reason")

    def test_a_comment_that_owns_up_silences_the_blunder(self):
        f3 = ASK + " 10...Nxd4 11.Bxd4 Bc6"
        world = {**WORLD, child(f3, "f3"): 400, child(f3 + " 12.f3", "a5"): -400}
        d = copy.deepcopy(LESSON)
        d["steps"][1]["plans"][0]["line"][3] = {"m": "f3", "t": "A natural mistake: it leaves the bishop on d4 loose."}
        self.assertEqual(self.check(d, Fake(world)).errors, [])

    def test_bad_json_says_where(self):
        rep = self.check('{"id": "bind-01",\n "title": }')
        self.assertIn("line 2", rep.errors[0]["what"])

    def test_every_error_at_once(self):
        """One bad move doesn't hide the others."""
        d = copy.deepcopy(LESSON)
        d["steps"][1]["plans"][0]["line"][2] = "Bb1"
        d["steps"][1]["mistakes"][0]["line"][1] = "Nd6"
        d["practice"][1]["answers"] = ["Qh5#"]
        self.assertEqual({x["path"] for x in self.check(d).errors}, {"steps[1].plans[0].line[2]", "steps[1].mistakes[0].line[1]", "practice[1].answers[0]"})

    def test_odd_input_is_reported_not_crashed_on(self):
        for bad in ([], 1, {}, {"steps": 3}, {"steps": [None, {"type": "ask", "plans": [None, {"line": 3}], "mistakes": "x", "ideas": [1]}]}, {**LESSON, "steps": [{"type": "ask", "at": 5}], "practice": [{"start": 1}, "p"]},
                    {**LESSON, "start": {"moves": 5}}, {**LESSON, "patterns": "trade"}, {**LESSON, "practice": [{**LESSON["practice"][0], "answers": "Nxd4", "line": "Nxd4 Bxd4"}]}):
            self.assertTrue(self.check(bad, Fake(WORLD)).errors, bad)

    def test_the_same_practice_position_in_two_lessons(self):
        self.write(LESSON, "02-again.json")
        self.assertTrue([x for x in self.check().warnings if "also used in bind/02-again.json" in x["what"]])


class Engines(Course):
    """How `ask check` uses the engines: only as much as a verdict needs, and never twice for the same step."""

    def run_check(self, data, engine):
        path = self.write(data)
        said, old = io.StringIO(), L.Looker
        L.Looker = lambda *a: engine
        try:
            with contextlib.redirect_stdout(said):
                L.cmd_check(types.SimpleNamespace(target=[path], quick=False, json=False, all=False))
        finally:
            L.Looker = old
        return said.getvalue()

    def depths(self, engine, fen):
        return [n for f, n in engine.asked if f == fen]

    def test_a_clear_verdict_needs_one_short_search_and_a_close_one_more(self):
        a5, ng4 = child(ASK, "a5"), child(ASK, "Ng4")
        e = Fake(WORLD)
        self.check(engine=e)
        self.assertEqual((self.depths(e, a5), self.depths(e, ng4)), ([L.MOVE], [L.MOVE]))
        e = Fake({**WORLD, a5: 60, ng4: 75})                     # gives up about 5: is it a mistake? About 7: may a good plan do that?
        self.check(engine=e)
        self.assertEqual((self.depths(e, a5), self.depths(e, ng4)), ([L.MOVE, L.CLOSER[0], L.SURE[0]],) * 2)

    def test_only_what_changed_is_judged_again(self):
        bad = Fake({**WORLD, child(ASK, "Nxd4"): 300})
        first = self.run_check(LESSON, bad)
        self.assertIn("the plan gives up", first)
        self.assertIn("4 steps and practice positions to judge", first)
        bad.asked = []
        again = self.run_check(LESSON, bad)
        self.assertEqual(bad.asked, [])
        self.assertIn("steps[1].plans[0]\n          the plan gives up", again)
        self.assertNotIn("to judge", again)
        # A step put in front moves the others along, and their verdicts with them.
        more = copy.deepcopy(LESSON)
        more["steps"].insert(0, {"type": "read", "text": "White has more space here."})
        more["steps"][1]["line"][0]["t"] = "It develops, and clears the back rank."
        third = self.run_check(more, bad)
        self.assertIn("(1 step and practice positions to judge with the engines; 3 haven't changed", third)
        self.assertIn("steps[2].plans[0]\n          the plan gives up", third)

    def test_what_needs_no_engine_is_said_first(self):
        d = copy.deepcopy(LESSON)
        d["steps"][1]["mistakes"][0]["arrows"] = ["e4e5 red", "h5h4"]
        said = self.run_check(d, Fake({**WORLD, child(ASK, "Nxd4"): 300}))
        self.assertLess(said.index("there's no piece on h5"), said.index("to judge with"))
        self.assertLess(said.index("to judge with"), said.index("the plan gives up"))


class Build(Course):
    def setUp(self):
        super().setUp()
        self.engine, self.out = Fake(WORLD), os.path.join(self.home, "..", os.path.basename(self.home) + "-out")
        self.patch = {(B, "Looker"): lambda *a: self.engine, (B, "reach_of"): lambda: lambda ch: 0.038, (B, "Games"): types.SimpleNamespace}
        games = type("NoGames", (B.Games,), {"__init__": lambda s: (setattr(s, "db", self.Db), setattr(s, "trouble", None))[0]})
        self.patch[(B, "Games")] = games
        self.old = {k: getattr(*k) for k in self.patch}
        for (m, n), v in self.patch.items():
            setattr(m, n, v)

    def tearDown(self):
        for (m, n), v in self.old.items():
            setattr(m, n, v)
        shutil.rmtree(self.out, ignore_errors=True)
        super().tearDown()

    class Db:
        @staticmethod
        def position_stats(fen, side):
            return {"strong": {"n": 40, "score": 51.0, "expected": 48.0}} if side == "black" else {}

        @staticmethod
        def similar_stats(fen, side, query):
            return {"label": query, "n_with": 50, "score_with": 52, "expected_with": 48, "margin": 9, "note": "could be chance"}

        @staticmethod
        def model_games(fen, side, query, limit):
            return [{"white": "A", "black": "B", "result": "0-1", "url": "https://lichess.org/abcd1234"}]

    def build(self, force=False):
        said = io.StringIO()
        with contextlib.redirect_stdout(said):
            code = B.main(types.SimpleNamespace(target=["bind"], out=self.out, force=force, json=False))
        return code, said.getvalue()

    def read(self, name):
        with open(os.path.join(self.out, name), encoding="utf-8") as f:
            return json.load(f)

    def test_what_is_built(self):
        fine = {"move": "a6", "why": "It keeps the knight out of b5, but your pieces stay cramped."}
        self.write({**LESSON, "steps": [dict(LESSON["steps"][0], checked="a note for the checker"), dict(LESSON["steps"][1], also_fine=[fine])]})
        code, said = self.build()
        self.assertEqual(code, 0, said)
        c = self.read("bind.json")
        self.assertNotIn("checked", json.dumps(c))
        self.assertEqual(c["maps"][0]["arrows"][0], {"from": "c6", "to": "d4", "color": "green"})
        self.assertEqual(c["maps"][0]["squares"], [{"sq": "c5", "color": "yellow"}, {"sq": "d5", "color": "red"}])
        d = c["lessons"][0]
        read, ask = d["steps"]
        self.assertTrue(read["path"].startswith("e2e4 c7c5") and ask["path"].endswith("c8d7 d1d2"))
        b = chess.Board(ask["fen"])
        # Every legal move is in the table, with its own class and an answer that can be played.
        self.assertEqual(set(ask["table"]), {m.uci() for m in b.legal_moves})
        for u, x in ask["table"].items():
            n = b.copy()
            self.assertEqual(n.san_and_push(chess.Move.from_uci(u)), x["san"])
            for san in x["reply"]:
                n.push_san(san)
            self.assertEqual(set(x["maia"]), {"1800", "2000", "2200", "2500"})
        self.assertEqual((ask["table"]["a7a5"]["cp"], ask["table"]["a7a5"]["cls"], ask["table"]["c6d4"]["cls"]), (-250, "blunder" if L.win(0) - L.win(-250) > 30 else "mistake" if L.win(0) - L.win(-250) > 20 else "inaccuracy", "best"))
        # Lines: each move from the position before it, scores from the player's side.
        for start, line in [(ask["fen"], p["line"]) for p in ask["plans"] + ask["mistakes"]] + [(p["fen"], p["line"]) for p in d["practice"]]:
            n = chess.Board(start)
            for x in line:
                self.assertEqual(n.san_and_push(chess.Move.from_uci(x["uci"])), x["san"])
                self.assertEqual(n.fen(), x["fen"])
        self.assertEqual([x["cp"] for x in ask["mistakes"][0]["line"]], [-250, -250])
        plan, mistake = ask["plans"][0], ask["mistakes"][0]
        self.assertEqual((plan["uci"], plan["evidence"]["cp"], plan["evidence"]["similar"]["note"], plan["evidence"]["model"][0]["black"]), ("c6d4", 0, "could be chance", "B"))
        self.assertEqual(set(plan["evidence"]["practical"].values()), {50.0})
        self.assertNotIn("similar", ask["plans"][1]["evidence"])
        self.assertEqual((mistake["uci"], mistake["cp"]), ("a7a5", -250))
        self.assertEqual((set(ask["also_fine"][0]) - set(fine), ask["also_fine"][0]["uci"], ask["also_fine"][0]["cp"]), ({"uci", "cp", "win", "humans"}, "a7a6", 0))
        self.assertEqual(set(ask["evidence"]["humans"]), {"1800", "2000", "2200", "2500"})
        self.assertEqual(ask["evidence"]["games"]["strong"]["n"], 40)
        self.assertEqual((d["practice"][0]["uci"], len(d["practice"][1]["table"])), ("c6d4", chess.Board(d["practice"][1]["fen"]).legal_moves.count()))
        i = self.read("index.json")["chapters"][0]
        self.assertEqual((i["id"], i["reach"], i["lessons"][0]["asks"], i["lessons"][0]["practice"], i["patterns"][0]["id"]), ("bind", 0.038, 1, 2, "trade"))

    def test_only_what_changed_is_built_again(self):
        self.write(LESSON)
        self.build()
        self.engine.asked = []
        self.build()
        self.assertEqual(self.engine.asked, [])
        self.write({**LESSON, "goal": "You'll know how to breathe when White has more space."})
        self.build()
        self.assertTrue(self.engine.asked)
        self.assertIn("breathe", self.read("bind.json")["lessons"][0]["goal"])

    def test_many_builds_at_once_keep_each_others_chapters(self):
        cache = os.path.join(self.out, ".cache")
        os.makedirs(cache)
        def add(i):
            with open(os.path.join(self.out, f"c{i}.json"), "w") as f:
                f.write("{}")
            B.index(self.out, cache, [{"id": f"c{i}", "order": i, "group": "openings"}], None)
        ts = [threading.Thread(target=add, args=(i,)) for i in range(12)]
        [t.start() for t in ts], [t.join() for t in ts]
        self.assertEqual([c["id"] for c in self.read("index.json")["chapters"]], [f"c{i}" for i in range(12)])

    def test_a_lesson_with_errors(self):
        """It's left out, loudly; one that was fine before keeps its last good version."""
        self.write(LESSON)
        self.write({**LESSON, "id": "bind-02", "practice": [], "steps": [{**LESSON["steps"][1], "at": "9...Zz"}]}, "02-broken.json")
        code, said = self.build()
        self.assertEqual((code, len(self.read("bind.json")["lessons"])), (1, 1), said)
        self.assertIn("steps[0].at", said)
        self.write({**LESSON, "title": "Play ...Nxd4!"})
        code, said = self.build()
        self.assertEqual((code, self.read("bind.json")["lessons"][0]["title"]), (1, LESSON["title"]), said)
        self.assertIn("last good build", said)


if __name__ == "__main__":
    unittest.main()
