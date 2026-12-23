"""Positions as people type them, board facts, exchanges, what a line wins, text checks, and the service's bookkeeping. No engine
is needed, so this runs in seconds.

    coach/.venv/Scripts/python.exe coach/tools/tests/test_engine_facts.py
"""
import os
import random
import shutil
import sqlite3
import sys
import tempfile
import threading
import time
import types
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

import chess  # noqa: E402

import facts as F  # noqa: E402
import prose as T  # noqa: E402
import service as S  # noqa: E402
from look import after  # noqa: E402
from position import MATE, PositionError, classify, fmt_cp, line_san, parse_move, parse_position, play, win  # noqa: E402

DRAGON = "1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.Bc4 O-O 8.f3"
BIND = "1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4 Nc6 6.Be3 Nf6 7.Nc3 O-O 8.Be2 d6 9.O-O"


def words(position, full=False):
    """{label: text} of the facts about a position."""
    return dict(F.in_words(F.facts(parse_position(position).board), full))


class Positions(unittest.TestCase):
    def test_ways_to_write_one_position(self):
        want = parse_position("1.e4 c5 2.Nf3").board.fen()
        for text in ("1. e4 c5 2. Nf3", "e2e4 c7c5 g1f3", "e4 c5 Nf3", "1.e4 c5 2.Nf3!", "1.e4 c5\n2.Nf3", "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2 Nf3"):
            self.assertEqual(parse_position(text).board.fen(), want, text)
        self.assertEqual(parse_position("1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.0-0 Nf6").board.king(chess.WHITE), chess.G1)

    def test_errors_say_what_would_be_legal(self):
        for text, say in (("1.e4 c5 2.Nd4", "f3"), ("1.e4 c5 3.Nf3", "2"), ("1.e4 e5 2.Nf3 d6 3.Bb5+ Nd7 4.Ng3", "knight"), ("8/8/8/8/8/8/8/8 w - - 0 1", "king"), ("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQ1BNR w KQkq - 0 1", "White has no king"),
                          ("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR b KQkq - 1 3", "in check but it's")):
            with self.assertRaises(PositionError, msg=text) as e:
                parse_position(text)
            self.assertIn(say, str(e.exception))

    def test_moves_that_claim_too_much(self):
        b = parse_position("1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6").board
        for text, say in (("Nxd4", "nothing to take on d4"), ("Bxf7#", "isn't mate"), ("Ng5+", "doesn't give check")):
            with self.assertRaises(PositionError, msg=text) as e:
                parse_move(b, text)
            self.assertIn(say, str(e.exception))
        self.assertEqual(parse_move(b, "Bf7").uci(), "c4f7")                    # a capture without its x is clear enough
        self.assertEqual(parse_move(b, "Bxf7+").uci(), "c4f7")

    def test_ambiguous(self):
        with self.assertRaises(PositionError) as e:
            parse_move(parse_position(BIND + " 9...Bd7 10.Qd2 a5").board, "Nb5")
        self.assertRegex(str(e.exception), "Ncb5.*Ndb5|Ndb5.*Ncb5")

    def test_numbers(self):
        b = parse_position("1.e4 c5 2.Nf3").board
        self.assertEqual(line_san(b, play(b.copy(), "2...g6 3.d4 cxd4")), "2...g6 3.d4 cxd4")
        with self.assertRaises(PositionError):
            play(b.copy(), "3.g6")

    def test_scores(self):
        self.assertAlmostEqual(win(0), 50)
        self.assertEqual([classify(x) for x in (0, 2, 2.1, 5, 10, 20, 30, 31)], ["best", "best", "good", "good", "ok", "inaccuracy", "mistake", "blunder"])
        self.assertEqual((fmt_cp(MATE - 2), fmt_cp(-MATE + 3), fmt_cp(-52)), ("mates in 2", "mated in 3", "-0.52"))
        # A mate in 3 against the side to move is a mate in 4 for the move that led there; and the other way round.
        self.assertEqual((after(-MATE + 3), after(MATE - 3), after(-MATE), after(-40)), (MATE - 4, -MATE + 3, MATE - 1, 40))


class Exchanges(unittest.TestCase):
    def test_what_hangs(self):
        for fen, want in (("4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1", ["exd5"]), ("4k3/8/4p3/3p4/4P3/8/8/4K3 w - - 0 1", []), ("4k3/8/4p3/3r4/4P3/8/8/4K3 w - - 0 1", ["exd5"]), ("4k3/8/4p3/3n4/8/8/8/3RK3 w - - 0 1", []),
                          ("3rk3/8/8/3n4/8/8/3R4/3RK3 w - - 0 1", ["Rxd5"]), ("4k3/8/2p5/3n4/8/8/6B1/4K3 w - - 0 1", [])):
            b = chess.Board(fen)
            self.assertEqual([b.san(m) for _, m in F.captures_that_win(b)], want, fen)

    def test_exchanges_against_a_full_search(self):
        """The exchange value against a plain search of every capture order on that square, on random positions."""
        def best(b, sq):
            """The most the side to move can win by capturing on sq (0: it needn't)."""
            top = 0
            for m in list(b.legal_moves):
                if m.to_square == sq and b.is_capture(m):
                    top = max(top, gain(b, m))
            return top

        def gain(b, m):
            v = F.VALUE[b.piece_type_at(m.to_square)] if not b.is_en_passant(m) else F.VALUE[chess.PAWN]
            up = F.VALUE[m.promotion] - F.VALUE[chess.PAWN] if m.promotion else 0
            b.push(m)
            r = v + up - best(b, m.to_square)
            b.pop()
            return r

        rng, n, off = random.Random(5), 0, []
        while n < 400:
            b = chess.Board()
            for _ in range(rng.randrange(10, 70)):
                ms = list(b.legal_moves)
                if not ms:
                    break
                b.push(rng.choice(ms))
            for m in list(b.legal_moves):
                if b.is_capture(m) and not m.promotion:
                    n += 1
                    if F.see(b, m) != gain(b, m):
                        off.append((b.fen(), b.san(m), F.see(b, m), gain(b, m)))
        # The quick count always takes with the cheapest piece; a pin or a promotion on the way can make another order better.
        self.assertLess(len(off) / n, 0.02, off[:5])

    def test_what_a_line_wins(self):
        def tell(position, line):
            p = parse_position(position)
            return F.story(p.board, play(p.board.copy(), line, numbers=False), p.board.turn)["words"]
        self.assertEqual(tell(DRAGON, "Nxe4 fxe4"), "loses a knight for a pawn")
        self.assertEqual(tell(BIND, "Nxd4 Bxd4"), "material stays level")
        self.assertEqual("wins the queen", tell("4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1", "Nxd5"))


class Facts(unittest.TestCase):
    def test_dragon(self):
        f = words(DRAGON)
        self.assertIn("f3", f["Last move"])
        self.assertIn("nothing", f["Hanging"])
        self.assertIn("Be3", f["Undefended"])
        self.assertRegex(f["Uncovers"], "Nf6 moves, Bg7 hits Nd4")
        self.assertRegex(f["Breaks"], r"\.\.\.d5 \(hits e4")

    def test_bind(self):
        f = words(BIND)
        self.assertIn("Maroczy", f["Structure"])
        self.assertRegex(f["Files"], "Black c")

    def test_carlsbad_and_isolated_pawn(self):
        f = words("1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5 c6 6.e3")
        self.assertIn("Carlsbad", f["Structure"])
        g = words("r1bqkb1r/pp3ppp/2n1pn2/8/3P4/2N2N2/PP3PPP/R1BQKB1R w KQkq - 0 7")
        self.assertIn("isolated", " ".join(g.values()))

    def test_pawns_and_strong_squares_by_walking_every_pawn(self):
        """The same facts found the slow way: by letting each enemy pawn walk to the end of the board."""
        rng, seen = random.Random(11), 0
        for _ in range(150):
            b = chess.Board()
            for _ in range(rng.randrange(10, 120)):
                ms = list(b.legal_moves)
                if not ms:
                    break
                b.push(rng.choice(ms))
            f = F.facts(b)
            for c, name in ((chess.WHITE, "White"), (chess.BLACK, "Black")):
                up = 1 if c else -1
                mine = [(chess.square_file(q), chess.square_rank(q)) for q in b.pieces(chess.PAWN, c)]
                foes = [(chess.square_file(q), chess.square_rank(q)) for q in b.pieces(chess.PAWN, not c)]
                hit, met = set(), set()                 # squares an enemy pawn can attack, or stand on, now or after walking on
                for x, y in foes:
                    while 0 <= y <= 7:
                        met.add((x, y))
                        hit |= {(x - 1, y - up), (x + 1, y - up)}
                        y -= up
                key = lambda s: (ord(s[0]) - 97, int(s[1]) - 1)
                p = f["pawns"][name]
                self.assertEqual({key(s) for s in p["isolated"]}, {(x, y) for x, y in mine if not any(abs(x - u) == 1 for u, _ in mine)})
                runs = {(x, y) for x, y in mine if (x, y) not in hit and not any((x, z) in hit | met for z in range(8) if (z - y) * up > 0) and not any(u == x and (v - y) * up > 0 for u, v in mine)}
                self.assertEqual({key(s) for s in p["passed"]}, runs, b.fen())
                for o in f["outposts"][name]:
                    seen += 1
                    self.assertNotIn(key(o["sq"]), hit, (b.fen(), o))
        self.assertGreater(seen, 100)

    def test_every_position_gives_facts(self):
        rng = random.Random(3)
        for _ in range(60):
            b = chess.Board()
            for _ in range(rng.randrange(0, 160)):
                ms = list(b.legal_moves)
                if not ms:
                    break
                b.push(rng.choice(ms))
            self.assertTrue(F.in_words(F.facts(b), True))


class Prose(unittest.TestCase):
    P = parse_position(BIND).board

    def missing(self, text, *line):
        b, boards = self.P.copy(), [self.P.copy()]
        for san in line:
            b.push_san(san)
            boards.append(b.copy())
        return [m.text for m in T.Scope(boards).missing(text)]

    def test_moves_that_can_be_played(self):
        for text in ("...Nxd4 and ...Bd7 come next", "White wants Qd2 and Rfd1.", "the Nc6 has no good square", "after ...Nxd4 Bxd4 the bishop on d4 is strong", "If White had played h3, ...Ng4 wouldn't work", "...Nd7-c5 is the plan", "12.f3 guards e4", "White's Be3 looks at a7"):
            self.assertEqual(self.missing(text), [], text)

    def test_moves_that_cannot(self):
        for text, want in (("...Bxb2 wins a pawn", ["...Bxb2"]), ("White will castle with O-O-O", ["O-O-O"]), ("Nb8 is a retreat for White's knight, and Rh7 follows.", ["Rh7"])):
            self.assertEqual(self.missing(text), want, text)

    def test_pieces_said_to_be_somewhere(self):
        sc = T.Scope([self.P])
        ok = lambda t: self.assertEqual(T.misplaced(t, sc, chess.BLACK), [], t)
        bad = lambda t: self.assertEqual(len(T.misplaced(t, sc, chess.BLACK)), 1, t)
        for t in ("the knight on c6", "White's bishop on e3", "your bishop on g7", "Put a knight on c5", "if the rook were on c8", "the c4 pawn", "their pawns on c4 and e4"):
            ok(t)
        ok("In the lines where White's bishop stands on b5 this can work.")
        ok("With the bishop on b5 this would hit two pieces.")
        bad("With the bishop on b5 White hits two pieces.")
        for t in ("the knight on e4 is strong", "your bishop on e3", "White's d6 pawn", "the rook on c8 is active"):
            bad(t)

    def test_numbers_and_empty_phrases(self):
        for t in ("It wins 60% of the time", "White is +0.4 here", "worth 1.5 pawns", "in 12,000 games", "nine out of ten players", "Black is −+"):
            self.assertTrue(T.numbers(t), t)
        for t in ("12.f3 a5 13.b3", "two pawns for a piece", "move 12", "3 v 2 on the queenside", "White has 2 bishops", "...Rc8 and ...Nd7-c5"):
            self.assertEqual(T.numbers(t), [], t)
        self.assertTrue(T.empty_phrases("Stockfish prefers this"))
        self.assertEqual(T.empty_phrases("The knight improves on c5, where nothing can chase it."), [])

    def test_match_words(self):
        self.assertIsNone(T.unmatched("Trade knights to get room", ["trade", "swap"]))
        self.assertIsNone(T.unmatched("Swap with ...Nxd4", ["knight d4"]))
        self.assertIn("isn't recognised", T.unmatched("Trade knights", ["outpost"]))
        self.assertIn("common", T.unmatched("Move the knight", ["knight"]))


class Bookkeeping(unittest.TestCase):
    def test_when_a_stored_search_will_do(self):
        self.assertTrue(S.enough(1_000_000, 5, 285_000, 1))
        self.assertFalse(S.enough(1_000_000, 5, 400_000, 1))
        self.assertTrue(S.enough(96_000, 1, 100_000, 1))
        self.assertFalse(S.enough(5_000_000, 1, 100_000, 5))

    def test_a_search_with_several_lines_answers_for_its_moves(self):
        fen = S.plain(self_fen := parse_position("1.e4 e5 2.Qh5 Nc6 3.Bc4 Nf6").board.fen())
        res = {"nodes": 700_000, "depth": 20, "lines": [{"cp": MATE - 1, "pv": ["h5f7"]}, {"cp": 40, "pv": ["h5f3", "f8c5"]}, {"cp": -MATE + 2, "pv": ["a2a3", "f6h5"]}, {"cp": MATE - 3, "pv": ["h5e5", "c6e5"]}]}
        got = {f: r for f, r in S.children(fen, res)}
        b = chess.Board(self_fen)
        want = {}
        for u, cp in (("h5f3", -40), ("a2a3", MATE - 2), ("h5e5", -MATE + 2)):
            b.push_uci(u)
            want[S.plain(b.fen())] = cp
            b.pop()
        self.assertEqual({f: r["lines"][0]["cp"] for f, r in got.items()}, want)
        self.assertEqual({r["nodes"] for r in got.values()}, {250_000})

    def test_the_governor(self):
        pool = types.SimpleNamespace(lock=threading.Lock(), engines=set(), limit=4)
        pool.resize = lambda limit, cpus: setattr(pool, "limit", limit)
        clock, times, log = [0.0, 0.0], S.system_times, S.log
        S.system_times, S.log = lambda: tuple(clock), lambda *a: None
        try:
            g = S.Governor.__new__(S.Governor)
            g.pool, g.wide, g.built, g.rest, g.at = pool, False, 1000, 1.0, (0.0, 0.0, S.time.process_time())

            def look(now, names, busy):
                clock[0] += busy * 1200
                clock[1] += 1200
                g.look(now, set(names))
                return pool.limit

            self.assertEqual([look(1015, ["cargo"], .9), look(1100, [], .1), look(1136, [], .5), look(1140, [], .1), look(1143, [], .3), look(1146, [], .5), look(1149, [], .1), look(1152, ["rustc"], .1), look(1160, [], .1)], [4, 4, 4, 8, 8, 4, 8, 4, 4])
        finally:
            S.system_times, S.log = times, log

    def test_seeing_the_pc(self):
        self.assertIn("python", S.programs())
        busy, total = S.system_times()
        self.assertTrue(0 < busy < total)


class Stored(unittest.TestCase):
    """The cache: what's put in can be had at once, whatever the disk is doing, and survives."""

    def setUp(self):
        self.dir = tempfile.mkdtemp(prefix="coach-test-")
        self.path = os.path.join(self.dir, "c.sqlite")
        self.sleep, S.time.sleep = S.time.sleep, lambda s: None if s == 5 else self.sleep(s)
        self.log, S.log = S.log, lambda *a: None

    def tearDown(self):
        S.time.sleep, S.log = self.sleep, self.log
        shutil.rmtree(self.dir, ignore_errors=True)

    def result(self, nodes, *cps, depth=20):
        return {"lines": [{"cp": c, "pv": ["e2e4"]} for c in cps], "depth": depth, "nodes": nodes}

    def test_what_is_put_in_can_be_had_at_once_and_later(self):
        c = S.Cache(self.path)
        c.sf_put("A", 1, (), self.result(100_000, 10))
        c.sf_put("A", 5, (), self.result(2_000_000, 20, 15, 10, 5, 0))
        c.maia_put(b"k", {"win": 0.5})
        ask = lambda c: [(c.sf_get("A", 1, (), n) or {"nodes": None})["nodes"] for n in (90_000, 400_000, 700_000)] + [len(c.sf_get("A", 3, (), 400_000)["lines"]), c.sf_get("A", 1, ("e2e4",), 1), c.maia_get(b"k"), c.maia_get(b"x")]
        want = [2_000_000, 2_000_000, None, 3, None, {"win": 0.5}, None]
        self.assertEqual(ask(c), want)
        c.store()
        self.assertEqual((c.sf, c.maia), ({}, {}))
        self.assertEqual(ask(c), want)
        c.sf_put("A", 1, (), self.result(900_000, 12))
        self.assertEqual(c.sf_get("A", 1, (), 700_000)["nodes"], 900_000)
        c.close()
        c = S.Cache(self.path)
        self.assertEqual((ask(c)[:3], c.sf_get("A", 5, (), 1_000_000)["lines"][0]["cp"]), ([900_000] * 3, 20))
        c.close()

    def test_a_disk_that_fails_for_a_while(self):
        c = S.Cache(self.path)
        other = sqlite3.connect(self.path, isolation_level=None)
        other.execute("BEGIN IMMEDIATE")                         # someone keeps the file to themselves
        c.out.execute("PRAGMA busy_timeout=50")
        c.sf_put("A", 1, (), self.result(100_000, 10))
        with self.assertRaises(sqlite3.Error):
            c.store()
        self.assertEqual(c.sf_get("A", 1, (), 100_000)["nodes"], 100_000)
        other.execute("COMMIT")
        other.close()
        c.close()
        c = S.Cache(self.path)
        self.assertEqual(c.sf_get("A", 1, (), 100_000)["nodes"], 100_000)
        c.close()


class Talk(unittest.TestCase):
    """The service and its client, with engines that answer when the test says so."""

    def setUp(self):
        self.asked, self.left, self.late, self.slow = [], [], [], True
        answer = lambda nodes, pvs: {"lines": [{"cp": nodes, "pv": ["e2e4"]}] * pvs, "depth": 9, "nodes": nodes}

        def submit(want, fen, nodes, moves):
            self.asked.append((want.rank, fen, nodes))
            if want.rank == S.GLANCE or fen in self.fast:
                want.done(answer(nodes, want.pvs))
            else:
                self.late.append(lambda: want.done(answer(nodes, want.pvs)))

        self.server = S.Server(("127.0.0.1", 0), S.Handler)
        self.server.pool = types.SimpleNamespace(submit=submit, peek=lambda *a: self.peek, eta=lambda more=0: self.eta, slow=lambda: self.slow, again=lambda question, *a: self.again and question, rate=20_000, cache=types.SimpleNamespace(sf_get=lambda fen, pvs, moves, nodes: self.cached if self.cached and self.cached["nodes"] >= nodes else None),
                                                 leave=lambda client, call, served: self.left.append(served))
        self.server.maia = types.SimpleNamespace(state="loading", loading=lambda: self.loading, submit=lambda client, boards, elo, oppo, done: self.late.append(lambda: done({"moves": {}, "win": 1, "draw": 0, "loss": 0})))
        self.server.active, self.server.stopping, self.server.count_lock, self.server.took = 0, False, threading.Lock(), []
        self.fast, self.eta, self.peek, self.again, self.cached, self.loading = (), 60, False, False, None, 5
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()

    def client(self, **more):
        c = S.Client(reassuring=False, **more)
        c.port = self.server.server_port
        return c

    def ask(self, c, *fens, nodes=200_000, **more):
        return [(r["nodes"], r.get("quick", False)) for r in c.sf([{"fen": S.plain(chess.Board(f).fen()), "nodes": nodes} for f in fens], **more)]

    A, B = chess.STARTING_FEN, "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3"

    def until(self, there):
        for _ in range(500):
            if there():
                return
            time.sleep(0.01)
        self.fail("it took too long")

    def test_a_busy_pc_gives_quick_looks(self):
        self.fast = (S.plain(self.B),)
        c = self.client(patience=5)                                                     # the full answer would take a minute: no use waiting
        t = time.time()
        self.assertEqual(self.ask(c, self.A, self.B), [(20_000, True), (200_000, False)])
        self.assertLess(time.time() - t, 4)
        self.assertEqual((c.rough, c.eta, self.asked), (1, 60, [(S.GLANCE, S.plain(self.A), 20_000), (S.GLANCE, S.plain(self.B), 20_000), (S.LATER, S.plain(self.A), 200_000), (S.LATER, S.plain(self.B), 200_000)]))
        self.until(lambda: self.left)
        self.assertEqual(self.left, [True])                                             # it had its answer

    def test_whoever_asks_again_waits_for_the_full_answer(self):
        self.eta, self.again = 20, True
        c = self.client(patience=0.5, question="pos A")
        threading.Timer(1.5, lambda: [f() for f in self.late]).start()
        self.assertEqual((self.ask(c, self.A), c.rough, self.asked[-1][0]), ([(200_000, False)], 0, S.ANSWER))
        self.eta = 300                                                                  # but not for ever
        self.assertEqual((self.ask(self.client(patience=0.5, question="pos A"), self.A)), [(20_000, True)])

    def test_full_answers_that_come_soon_are_waited_for(self):
        self.eta, self.slow = 1, False
        c = self.client(patience=30)
        threading.Timer(1.5, lambda: [f() for f in self.late]).start()
        self.assertEqual((self.ask(c, self.A), c.rough), ([(200_000, False)], 0))

    def test_without_patience_only_the_full_answer_will_do(self):
        threading.Timer(1.5, lambda: [f() for f in self.late]).start()
        self.assertEqual(self.ask(self.client(), self.A), [(200_000, False)])
        self.assertEqual([r for r, *_ in self.asked], [S.ANSWER])

    def test_half_the_nodes_when_the_pc_is_slow(self):
        self.fast = (S.plain(self.A),)
        self.assertEqual(self.ask(self.client(thrifty=True), self.A), [(100_000, False)])
        self.slow = False
        self.assertEqual(self.ask(self.client(thrifty=True), self.A), [(200_000, False)])

    def test_a_search_that_is_running_gives_the_quick_look(self):
        self.slow, self.peek = False, {"lines": [{"cp": 7, "pv": ["e2e4"]}], "depth": 5, "nodes": 77_000}
        self.assertEqual(self.ask(self.client(patience=1), self.A), [(77_000, True)])
        self.assertEqual([r for r, *_ in self.asked], [S.ANSWER])                      # so there was no need for a search of its own

    def test_an_earlier_quick_look_will_do(self):
        self.peek, self.cached = None, {"lines": [{"cp": 7, "pv": ["e2e4"]}], "depth": 5, "nodes": 30_000}         # running, but it hasn't got as far yet
        self.assertEqual(self.ask(self.client(patience=5), self.A), [(30_000, True)])
        self.assertEqual([r for r, *_ in self.asked], [S.LATER])

    def test_a_client_that_is_killed(self):
        self.peek = None                                                                # running, but there's nothing to tell yet
        c = self.client(patience=60)
        r = S.post(c.port, "/sf", {"client": "x", "quick": True, "jobs": [{"fen": S.plain(self.A), "nodes": 200_000}]})
        r.close()
        self.until(lambda: self.left)
        self.assertEqual(self.left, [False])

    def test_while_maia_is_loading(self):
        c = self.client(patience=0.5)
        self.assertEqual((c.maia([{"boards": [self.A], "elo": 1800}]), c.no_maia), ([None], True))
        self.loading = 21                                                               # it's slow today: go on without it at once
        self.assertEqual(self.client(patience=60).maia([{"boards": [self.A], "elo": 1800}]), [None])
        threading.Timer(1.5, lambda: [f() for f in self.late]).start()
        self.assertEqual(c.maia([{"boards": [self.A], "elo": 1800}], wait=True)[0]["win"], 1)


class Queue(unittest.TestCase):
    """The pool's queue without engines: thread starts and the clock are caught."""

    def setUp(self):
        self.pool, self.ran, self.now = S.Pool(types.SimpleNamespace(sf_get=lambda *a: None)), [], 100.0
        self.pool.limit, self.pool.rate = 0, 200_000
        self.old = S.threading.Thread, S.time.time
        S.threading.Thread = lambda target, args, daemon: types.SimpleNamespace(start=lambda: self.ran.append(args))
        S.time.time = lambda: self.now

    def tearDown(self):
        S.threading.Thread, S.time.time = self.old

    def ask(self, client, *fens, nodes=200_000, rank=0, unit=0, done=None, call=None, question=None):
        for f in fens:
            self.pool.submit(S.Want(client, rank, unit, 1, done, call, question), f, nodes, ())

    def go(self, n):
        """The next n searches to start."""
        for _ in range(n):
            self.pool.limit = self.pool.used + 1
            self.pool.dispatch()
        self.pool.limit, self.pool.rate = 0, 200_000
        return [job.fen for job, *_ in self.ran[-n:]]

    def test_short_requests_go_first_and_long_ones_get_their_turn(self):
        self.ask("big", *(f"b{i}" for i in range(6)), nodes=1_000_000)
        self.now = 101
        self.ask("small", "s", done="x")
        self.ask("other", "s", nodes=100_000, done="y")          # the same position: shares the search
        self.assertEqual(self.pool.waiting(), [7, 0, 0, 0, 0])
        self.now = 102
        self.assertEqual(self.go(2), ["s", "b0"])
        self.assertEqual([w.done for w in self.ran[0][0].wanted], ["x", "y"])
        self.now = 130
        self.ask("late", "l")
        self.now = 130.5                                         # the big one has waited much longer for its size
        self.assertEqual(self.go(1), ["b1"])

    def test_answers_come_before_checks_and_checks_before_builds(self):
        """But one node in four goes to those further back."""
        self.ask("build", *(f"b{i}" for i in range(9)), rank=2)
        self.ask("check", *(f"c{i}" for i in range(9)), rank=1)
        self.now = 101
        self.ask("pos", *(f"p{i}" for i in range(24)))
        self.now = 102
        ran = "".join(f[0] for f in self.go(32))
        self.assertEqual(ran, "pc" + "pppb" + "pppc" * 3 + "pppb" + "pppc" * 2 + "pp")
        self.assertEqual("".join(f[0] for f in self.go(6)), "cbccbb")

    def test_what_a_killed_client_wanted_keeps_its_place(self):
        self.ask("check-1", "x", "y", "z", rank=1)
        self.now = 110
        self.ask("check-2", "v", rank=1)
        self.pool.leave("check-1")
        self.assertEqual(self.pool.waiting(), [0, 1, 0, 3, 0])
        self.now = 111
        self.ask("check-3", "y", "z", rank=1)                    # it asks again: the searches move over, with the time they've waited
        self.assertEqual((self.pool.waiting(), self.pool.queues["check-3", 1].since, len(self.pool.inflight)), ([0, 3, 0, 1, 0], 100, 4))
        self.assertEqual(self.go(1), ["x"])                      # nobody asked again, but it will be wanted
        self.pool.leave("check-3")
        self.now = 111 + S.Pool.LEFT + 1
        self.assertEqual(self.go(1), ["v"])
        self.assertEqual((self.pool.waiting(), sorted(self.pool.inflight)), ([0] * 5, [("v", (), False), ("x", (), False)]))

    def test_quick_looks(self):
        """They go first; those who are content with them leave the full search behind, and get it when they ask again."""
        self.ask("check", *(f"c{i}" for i in range(9)), rank=1)
        self.ask("pos", "p", call=1)
        self.ask("pos", "p", nodes=S.glance(200_000), rank=S.GLANCE, call=1)             # not the same search as the full one
        self.assertEqual(self.pool.waiting(), [1, 9, 0, 0, 1])
        self.go(1)
        self.assertEqual((self.ran[-1][0].fen, self.ran[-1][0].nodes), ("p", 20_000))
        self.ask("pos", "q", "r", call=2)                                               # the same client's next question
        self.now = 105
        self.pool.leave("pos", 1, served=True)
        self.assertEqual(self.pool.waiting(), [2, 9, 0, 1, 0])
        self.ask("else", "e", call=3)
        self.now = 110
        self.pool.leave("else", 3, served=True)
        self.assertEqual("".join(f[0] for f in self.go(13)), "qcrcccccccc" + "ep")       # what was left behind comes last, the newest of it first
        self.ask("late", "l", call=4)
        self.ask("late", "k", nodes=9000, rank=S.GLANCE, call=4)
        self.pool.leave("late", 4)                                                      # killed: the quick look is of no use to anyone
        self.assertEqual((self.pool.waiting(), self.pool.queues["late", 1].left), ([0, 0, 0, 1, 0], 110))
        self.ask("again", "l", call=5)
        self.assertEqual((self.pool.waiting(), list(self.pool.queues)), ([1, 0, 0, 0, 0], [("again", 0)]))

    def test_searches_for_later(self):
        """What someone with a quick look didn't wait for: nobody's in a hurry, until it's asked for again."""
        self.ask("one", "x", "y", rank=S.LATER, call=1, question="pos x")
        self.now = 101
        self.ask("two", "z", "y", rank=S.LATER, call=2, question="try x Nf6")
        self.assertEqual((self.pool.waiting(), [self.pool.again(*q, None) for q in (("pos x", "x"), ("try x Nf6", "x"), ("try x Nf6", "y"), ("pos x", "w"))]), ([0, 0, 0, 3, 0], [True, False, True, False]))
        self.pool.leave("one", 1, served=True)
        self.assertEqual(self.pool.waiting(), [0, 0, 0, 3, 0])
        self.ask("one again", "y", call=3)
        self.assertEqual((self.pool.waiting(), self.pool.queues["one again", 0].since), ([1, 0, 0, 2, 0], 100))
        self.ask("check", "c", rank=1)
        self.assertEqual(self.go(4), ["y", "c", "z", "x"])

    def test_room_for_quick_looks_when_the_pc_is_busy(self):
        self.pool.rate, self.pool.limit = 20_000, 4
        self.ask("one", *"abcdef", nodes=600_000)
        self.assertEqual((self.pool.used, self.pool.long), (2, 2))                      # two threads stay free
        self.ask("two", *"uvwxyz", nodes=15_000, rank=S.GLANCE)
        self.assertEqual((self.pool.used, self.pool.long), (4, 2))
        self.assertAlmostEqual(self.pool.eta(), (sum(j.nodes for j in self.pool.running) / 2 + self.pool.queues["one", 0].nodes + self.pool.queues["two", -1].nodes) / 40_000)
        self.pool.rate = 200_000
        self.pool.used -= 2
        self.pool.dispatch()
        self.assertEqual(self.pool.used, 4)

    def test_what_was_left_behind_never_takes_all_threads(self):
        self.ask("gone", *"abcdef", nodes=150_000, call=1)
        self.pool.leave("gone", 1, served=True)
        for rate, most in (20_000, 1), (200_000, 2):
            self.pool.rate, self.pool.limit = rate, 4
            self.pool.dispatch()
            self.assertEqual((self.pool.used, self.pool.later), (most, most))

    def test_how_long_a_quick_look_is(self):
        self.assertEqual([S.glance(n, pvs, rate) for n, pvs, rate in ((600_000, 5, 90_000), (600_000, 5, 30_000), (600_000, 5, 5_000), (150_000, 1, 50_000), (150_000, 1, 4_000), (3_000, 1, 50_000))], [60_000, 30_000, 20_000, 15_000, 6_000, 3_000])

    def test_a_search_that_others_wait_for_isnt_dropped(self):
        self.ask("one", "x", rank=1, call="first")
        self.ask("two", "x", rank=1, call="second")
        self.pool.leave("one", self.pool.queues["one", 1].jobs[0].wanted[0].call)
        self.assertEqual((self.pool.waiting(), list(self.pool.queues)), ([0, 1, 0, 0, 0], [("two", 1)]))
        self.ask("three", "x")                                   # more urgent: it moves up
        self.assertEqual((self.pool.waiting(), list(self.pool.queues)), ([1, 0, 0, 0, 0], [("three", 0)]))

    def test_a_shared_search_waits_with_whoever_gets_it_sooner(self):
        self.ask("big", *"abcdef", rank=1)
        self.ask("small", "x", "c", rank=1)
        self.assertEqual([j.fen for j in self.pool.queues["small", 1].jobs], ["x", "c"])
        self.assertEqual([j.fen for j in self.pool.queues["big", 1].jobs], list("abdef"))

    def test_parts_are_finished_one_by_one_and_stay_with_their_engine(self):
        self.ask("c", "0a", "0b", unit=0)
        self.ask("c", "1a", "1b", unit=1)
        self.ask("c", "0c", unit=0)
        self.assertEqual([j.fen for j in self.pool.queues["c", 0].jobs], ["0a", "0b", "0c", "1a", "1b"])
        class Engine:
            def __init__(self, *units):
                self.units, self.busy = list(units), False

        cold, warm = Engine(("d", 0)), Engine(("d", 0), ("c", 1))
        self.pool.idle[1], self.pool.engines = [cold, warm], {cold, warm}
        self.assertEqual(self.go(1), ["1a"])
        self.assertIs(self.ran[-1][2], warm)
        self.assertEqual(self.go(2), ["0a", "0b"])               # nothing else is free for part 1, whose engine is busy
        self.assertEqual(warm.units[-1], ("c", 1))


if __name__ == "__main__":
    unittest.main()
