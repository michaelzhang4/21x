"""The database queries, checked by brute force with python-chess on a small database built from scratch.

    coach/.venv/Scripts/python.exe coach/tools/tests/test_games_db.py
"""
import io
import math
import os
import random
import shutil
import sys
import tempfile
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

import chess  # noqa: E402
import chess.pgn  # noqa: E402
import numpy as np  # noqa: E402

import gamesdb as G  # noqa: E402
import ingest  # noqa: E402
import ingest_build  # noqa: E402
import ingest_core as core  # noqa: E402

DRAGON = "e4 c5 Nf3 g6 d4 cxd4 Nxd4 Bg7 Nc3 Nc6 Be3 Nf6".split()
QGD = "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5".split()


def test_alike():
    """What counts as the same type of position. studies.py passes `want` as an array of one, the queries as a number."""
    f = lambda fen: core.features(*core.board_arrays(chess.Board(fen))) & np.uint32(0xFFFFF)
    board = lambda black, white: f"{black}/pppppppp/8/8/8/8/PPPPPPPP/{white} w - - 0 1"
    full, down, knight = (board("rnbq1rk1", x) for x in ("RNBQ1RK1", "RNBQ2K1", "R1BQ1RK1"))  # all there; a rook down; a knight down
    fewer, long, off = board("r1bq1rk1", "R1BQ1RK1"), board("rnbq1rk1", "1KRQB1NR"), board("rnb2rk1", "RNB2RK1")  # a knight less each; king on b1; no queens
    all_of = np.concatenate([f(x) for x in (full, down, knight, fewer, long, off)])
    for fen, want in ((full, [1, 0, 0, 1, 0, 0]), (down, [0, 1, 0, 0, 0, 0]), (knight, [0, 0, 1, 0, 0, 0]), (off, [0, 0, 0, 0, 0, 1])):
        for w in (f(fen), int(f(fen)[0])):  # `down` and `knight` have a negative balance
            assert G.alike(all_of, w).tolist() == [bool(x) for x in want], (fen, w)
    assert G.alike(all_of, f(full), kings=False).tolist() == [True, False, False, True, True, False]  # now the king on b1 as well


def window(san, start=None):
    """One game as the arrays find_plan wants."""
    b, mv, info = chess.Board(start) if start else chess.Board(), [], []
    for t in san.split():
        m = b.parse_san(t)
        cap = 1 if b.is_en_passant(m) else (b.piece_type_at(m.to_square) or 0)
        mv.append(m.from_square | m.to_square << 6), info.append(b.piece_type_at(m.from_square) | cap << 3 | b.is_castling(m) << 6)
        b.push(m)
    own = np.array([(i & 1) == 1 for i in range(len(mv))])[None, :]  # Black's moves
    return np.array([mv]), np.array([info]), own


def carried(plan, san, black=True, start=None):
    mv, info, own = window(san, start)
    end, begin = G.find_plan(G.parse_plan(plan), mv, info, own if black else ~own)
    return (int(begin[0]), int(end[0])) if end[0] < mv.shape[1] else None


def test_plans():
    base = "e4 c5 Nf3 g6 d4 cxd4 Nxd4 Bg7 Nc3 Nc6 Be3 Nf6 "
    assert carried("push:d5", base + "Bc4 O-O Bb3 d5 exd5") == (15, 15)
    assert carried("push:d5", base + "Bc4 O-O Bb3 d6") is None
    assert carried("push:d5", "e4 c5 c3 d5 exd5 Qxd5") == (3, 3)
    assert carried("push:d5", "e4 c5 c3 e6 d4 d6 Bd3 e5 d5", black=False) == (8, 8)
    assert carried("piece:Q@d5", "e4 c5 c3 d5 exd5 Qxd5") == (5, 5)
    assert carried("take:P@d4", base) == (5, 5)
    assert carried("take:d4", base) == (5, 5)
    assert carried("take:N@d4", base) is None
    assert carried("castle:short", base + "Bc4 O-O Bb3") == (13, 13)
    assert carried("castle:long", base + "Bc4 O-O Qd2 d6 O-O-O", black=False) == (16, 16)
    assert carried("trade:N@d4", base + "Bc4 Nxd4 Bxd4 O-O") == (13, 14)      # knights come off on d4
    assert carried("trade:N", base + "Bc4 Nxd4 Bxd4 O-O") == (13, 14)
    assert carried("trade:B@d4", base + "Bc4 Nxd4 Bxd4 O-O") is None
    assert carried("trade:N@d4", base + "Bc4 Nxd4 e5 Nxc2+") is None          # taken, not taken back there
    long = base + "Qd2 O-O O-O-O d6 Bc4 Bd7 Bb3 Rc8 h4 Ne5 h5 Rxc3 bxc3 Nxh5"
    assert carried("sac:R@c3", long) == (23, 24)
    assert carried("sac:R@c3+push:d5", long) is None
    assert carried("castle:short+sac:R@c3", long) == (13, 24)
    assert carried("sac:B@h7", "e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 Nf3 Be7 Bd3 O-O Bxh7+ Kxh7", black=False) == (12, 13)
    for short in ("e4", "e4 c5", "e4 c5 Nf3"):  # windows too short for the plan (puzzles have them)
        assert carried("sac:R@c3", short) is None and carried("trade:N", short) is None
    # nor is a knight that's taken a move later and won back
    carlsbad = " ".join(QGD) + " Bg5 Be7 e3 O-O Bd3 Nbd7 Nf3 Re8 O-O Ne4 Rc1 c6 Nxe4 dxe4 Bxe7 Rxe7"
    assert carried("sac:N@e4", carlsbad) is None
    assert carried("trade:N@e4", carlsbad) == (20, 21)
    assert carried("sac:N@e4", " ".join(QGD) + " Bg5 Be7 e3 O-O Bd3 Nbd7 Nf3 Re8 O-O Ne4 Rc1 c6 Bxe4 a6") == (17, 20)
    # an exchange of rooks on c3 isn't a sacrifice
    both = "2r3k1/2r5/8/8/8/2N5/8/1KR5 b - - 0 1"  # Black moves on the even columns here
    assert carried("sac:R@c3", "Rxc3 Rxc3 Rxc3", black=False, start=both) is None
    assert carried("trade:R@c3", "Rxc3 Rxc3 Rxc3", black=False, start=both) == (1, 2)
    assert carried("piece:N@c4+trade:B@e3", base + "Be2 O-O O-O d6 Qd2 Na5 Rad1 Nc4 Bxc4 Bd7") is None
    assert carried("piece:N@c4+trade:B@e3", base + "Qd2 O-O O-O-O d6 h4 Ne5 h5 Nc4 h6 Nxe3 Qxe3 Bh8") == (19, 22)
    for bad in ("push", "push:z9", "piece:c4", "castle:up", "jump:N@c4", "trade:@d4"):
        try:
            G.parse_plan(bad)
        except G.NoData:
            continue
        raise AssertionError(bad)


def random_games(n, seed=3):
    rng = random.Random(seed)
    out = []
    for i in range(n):
        b, book = chess.Board(), rng.choice([DRAGON, QGD, DRAGON[:4], QGD[:4], []])
        for t in book:
            b.push_san(t)
        while not b.is_game_over() and len(b.move_stack) < rng.randint(20, 90):
            ms = list(b.legal_moves)
            calm = [m for m in ms if not b.gives_check(m) and (b.is_castling(m) or b.is_capture(m) or b.piece_type_at(m.from_square) in (1, 2, 3))]
            b.push(rng.choice(calm if calm and rng.random() < 0.8 else ms))
        out.append((b.move_stack, rng.choice(["1-0", "0-1", "1/2-1/2"]), rng.randint(2300, 2800), rng.randint(2300, 2800)))
    return out


def trading_games(n, seed=5):
    """Random games in which pieces are swapped off whenever possible, so that they reach endgames."""
    rng = random.Random(seed)
    out = []
    for i in range(n):
        b = chess.Board()
        while not b.is_game_over() and len(b.move_stack) < 180:
            ms = list(b.legal_moves)
            caps = [m for m in ms if (b.piece_type_at(m.to_square) or 1) > 1]
            b.push(rng.choice(caps or ms))
        out.append((b.move_stack, rng.choice(["1-0", "0-1", "1/2-1/2"]), rng.randint(2300, 2800), rng.randint(2300, 2800)))
    return out


def evaluation(i, ply):
    """The made-up engine evaluation after a ply of game i: (as written in the PGN, White's winning chances in half points)."""
    if i % 3:
        return None, None
    x = (i * 7919 + ply * 104729) % 1201 - 600
    if x > 590 or x < -590:
        return ("#3" if x > 0 else "#-2"), 200 if x > 0 else 0
    return f"{x / 100:.2f}", round(200 / (1 + math.exp(-0.00368208 * x)))


def pgn(games):
    t = io.StringIO()
    for i, (moves, res, we, be) in enumerate(games):
        g = chess.pgn.Game.from_board(chess.Board())
        node = g
        for ply, m in enumerate(moves):
            node = node.add_variation(m)
            if evaluation(i, ply)[0]:
                node.comments = [f"[%eval {evaluation(i, ply)[0]}] [%clk 0:03:00]"]
        body = g.accept(chess.pgn.StringExporter(headers=False, columns=78)).rstrip("* \n") if moves else ""
        t.write(f'[Event "Rated Blitz game"]\n[LichessURL "https://lichess.org/{i:08d}"]\n[Date "2025.01.02"]\n[White "w{i % 40}"]\n[Black "b{i % 37}"]\n[Result "{res}"]\n'
                f'[WhiteElo "{we}"]\n[BlackElo "{be}"]\n[ECO "B27"]\n[Opening "Test: Opening {i % 5}"]\n[TimeControl "180+2"]\n[UTCDate "2025.01.02"]\n[Termination "Normal"]\n\n{body} {res}\n\n')
    return t.getvalue()


class Small:
    """A database of random games in a temporary folder, and the same games as python-chess boards."""

    def __enter__(self):
        self.d = tempfile.mkdtemp()
        self.old = G.DATA, ingest.DATA, ingest_build.DATA, ingest_build.MIN_GROUP
        G.DATA = ingest.DATA = ingest_build.DATA = self.d
        ingest_build.MIN_GROUP = 1
        self.games = random_games(400) + trading_games(80)
        p = os.path.join(self.d, "test.zip")
        with zipfile.ZipFile(p, "w") as z:
            z.writestr("test.pgn", pgn(self.games))
        ingest.parse("elite", p, os.path.join(self.d, "chunks"), everything=True)
        ingest_build.build(os.path.join(self.d, "chunks"), "t")
        G._open.clear()
        self.db = G.games_db()
        self.row = {self.db.one(g)["id"]: g for g in range(len(self.db.n))}
        return self

    def __exit__(self, *a):
        G._open.clear()
        G._recent.clear()
        self.db._hold.close()
        G.DATA, ingest.DATA, ingest_build.DATA, ingest_build.MIN_GROUP = self.old
        shutil.rmtree(self.d, ignore_errors=True)


def boards_of(moves):
    b, out = chess.Board(), [chess.Board()]
    for m in moves:
        b.push(m)
        out.append(b.copy(stack=False))
    return out


def test_database():
    with Small() as s:
        db = s.db
        ok = [i for i, g in enumerate(s.games) if len(g[0]) >= 10]
        assert len(db.n) == len(ok), (len(db.n), len(ok))
        every = {i: boards_of(s.games[i][0]) for i in ok}
        for i in ok[:60]:  # moves and headers come back
            g = s.row[f"{i:08d}"]
            assert db.moves(g) == s.games[i][0]
            c = db.card(g)
            assert (c["white"], c["whiteElo"], c["result"], c["year"]) == (f"w{i % 40}", s.games[i][2], s.games[i][1], 2025), c
        # exact positions
        for line in (DRAGON, DRAGON[:4], QGD, QGD[:3], []):
            b = chess.Board()
            for t in line:
                b.push_san(t)
            key = b.epd()
            want = {i for i in ok if any(x.epd() == key for x in every[i][:41])}
            got = {number(db, g) for g in db.at(b)[0]}
            assert got == want, (line, len(got), len(want))
            st = G.position_stats(b, "black")["strong"]
            pts = [{"1-0": 0, "0-1": 1, "1/2-1/2": .5}[s.games[i][1]] for i in want]
            assert st["n"] == len(want) and abs(st["score"] - 100 * sum(pts) / len(pts)) < 0.06
        # games replayed in numpy: the boards, the moves around them, what moved and what it took
        g = np.sort([s.row[f"{i:08d}"] for i in ok[:200]])
        who = [number(db, x) for x in g]
        r = np.array([len(s.games[i][0]) * (k % 7) // 6 for k, i in enumerate(who)])
        mb, past, after = db.whole(g).play(np.arange(len(g)), r, 20)
        for k, i in enumerate(who):
            assert mb[k].tolist() == codes(every[i][r[k]]), i
            for (mv, info), a, b in ((past, 0, r[k]), (after, r[k], min(r[k] + 20, len(s.games[i][0])))):
                want = [details(every[i][x], s.games[i][0][x]) for x in range(a, b)]
                assert list(zip(mv[k].tolist(), info[k].tolist())) == want + [(0, 0)] * (mv.shape[1] - len(want)), i
        # structures: the first moment each game has the same skeleton, kings' wings, queens and material balance
        for line in (DRAGON, QGD):
            b = chess.Board()
            for t in line:
                b.push_san(t)
            for lv in range(5):
                for kings in (True, False):
                    want = {}
                    for i in ok:
                        for ply, x in enumerate(every[i]):
                            if 6 <= ply and x.turn == b.turn and same(x, b, lv, kings) and in_reach(every[i], ply):
                                want[i] = ply
                                break
                    x = db.matches(b, lv, kings)
                    got = {number(db, a): int(c) for a, c in zip(x.g, x.r)}
                    assert got == want, (line, lv, kings, len(got), len(want), {k: (got.get(k), want.get(k)) for k in set(got) ^ set(want)})
        # the comparison splits games as a slow reading of the rules does
        for plan, line in (("push:d5", DRAGON), ("piece:N@c4", DRAGON), ("trade:N@d4", DRAGON), ("push:c5", QGD), ("piece:N@e4", QGD)):
            b = chess.Board()
            for t in line:
                b.push_san(t)
            c = G.compare(b, False, G.parse_plan(plan), 3)
            for k, gi in enumerate(c["g"]):
                i = number(db, gi)
                r0 = int(c["r"][k])
                san = slow_plan(plan, s.games[i][0], r0, G.WINDOW)
                assert bool(c["did"][k]) == san, (plan, i, r0)
        # a survey counts the same things
        G.SMALL, small = 2, G.SMALL
        for line in (DRAGON, QGD):
            b = chess.Board()
            for t in line:
                b.push_san(t)
            lv, n, plans = G.survey(b, "black", level=3)
            assert sum(n.values()) == len(db.matches(b, 3, stage=G.stage(b))) and len(plans) > 5, (n, len(plans))
            for d in plans:
                c = G.compare(b, False, G.parse_plan(d["plan"]), 3)
                assert d["n"] == c["with_"]["n"] and d["share"].get("strong", d["all"]) == round(100 * float(c["did"].mean()), 1), d
        G.SMALL = small
        check_evals(db, s, ok)
        check_endgames(db, s, ok, every)
        check_blocks(db, s, every)
        print("   ", len(ok), "games checked")


def number(db, g):
    """The games of the small database are called 00000000, 00000001, ..."""
    return int(db.one(g)["id"])


def codes(b):
    return [(lambda p: p.piece_type + (0 if p.color else 6) if p else 0)(b.piece_at(q)) for q in range(64)]


def details(b, m):
    """A move as the database has it: (from | to << 6 | promotion << 12, piece | taken << 3 | castled << 6)."""
    taken = 1 if b.is_en_passant(m) else b.piece_type_at(m.to_square) or 0
    return m.from_square | m.to_square << 6 | (m.promotion - 1 if m.promotion else 0) << 12, b.piece_type_at(m.from_square) | taken << 3 | b.is_castling(m) << 6


def check_blocks(db, s, every):
    """What's stored with each structure: when each game had it, and its moves and evaluations for long enough after that."""
    seen = 0
    for d in range(0, len(db.dir_key), 5):
        b, src = db.cached("struct", d, d + 1), db.moves_of("struct", d, d + 1)
        assert len(b.ply) == db.dir_start[d + 1] - db.dir_start[d] and (np.diff(b.fine.astype(object)) >= 0).all() and (np.diff(src.game) > 0).all()
        last = {}
        for row, ply, n, fine in zip(b.row.tolist(), b.ply.tolist(), b.len.tolist(), b.fine.tolist()):
            i = number(db, src.game[row])
            last[row] = max(ply, last.get(row, 0))
            for x in (every[i][ply], every[i][min(len(every[i]), ply + n) - 1]):  # the same pawns from the first board to the last
                k = [int(v[0]) & 0xFFFFFFFF for v in G.skeleton(x)]
                assert k[4] << 32 | k[3] == int(db.dir_key[d]) and k[2] << 32 | (k[1] & 0xFFFF) << 16 | k[0] & 0xFFFF == fine
        for row, g in enumerate(src.game.tolist()):
            i, a, e, n = number(db, g), int(src.at[row]), int(src.eat[row]), int(src.n[row])
            assert n == min(int(db.n[g]), max(last[row], 23) + 34)
            assert (src.mv[a:a + n] == db.one(g)["mv"][:n]).all() and (src.ev[e:e + int(src.en[row])] == db.one(g)["ev"][:n]).all()
            plies = np.arange(n + 1)
            assert np.array_equal(src.evals(np.full(n + 1, row), plies), db.chances(g, plies), equal_nan=True)
            seen += 1
    assert seen > 500, seen
    # an exact position's games: the same moves, whether they come from the block of its structure or from the whole games
    for line in (DRAGON, QGD, DRAGON[:3]):
        b = chess.Board()
        for t in line:
            b.push_san(t)
        g, r, _ = db.at(b)
        u, row = np.unique(g, return_inverse=True)
        x, y = db.locate(G.Found(g, r), b, 30), G.Found(g, r, db.whole(u), row)
        assert (x.src is y.src) or len(line) == 3 or x.src is db.moves_of("struct", *db.structures(b, 3)[:2])
        for v, w in zip(x.play(30), y.play(30)):
            assert all((p == q).all() for p, q in zip(v, w))
        assert np.array_equal(x.evals(r + 7), y.evals(r + 7), equal_nan=True)


def check_evals(db, s, ok):
    n = 0
    for i in ok[:120] + ok[-60:]:
        plies = np.arange(len(s.games[i][0]) + 1)
        got = db.chances(s.row[f"{i:08d}"], plies)
        assert np.isnan(got[0])
        for ply in plies[1:].tolist():
            want = evaluation(i, ply - 1)[1]
            assert (np.isnan(got[ply]) if want is None else abs(got[ply] - want / 2) < 1e-9), (i, ply, got[ply], want)
            n += want is not None
    assert n > 1000
    g = np.nonzero(db.n > 30)[0]
    x = G.allowing(G.Found(g, np.full(len(g), 20), db.whole(g), np.arange(len(g))), np.full(len(g), 20), False)
    assert x["n"] >= 40 and abs(x["gain"]) < 2 * x["margin"], x  # results had nothing to do with those evaluations


def material(b):
    """The pieces of an endgame, as a word; None if either side has more than two. Same or opposite bishops are told apart."""
    side = lambda c: [sum(1 for _ in b.pieces(2, c))] + [any(chess.BB_LIGHT_SQUARES >> x & 1 == v for x in b.pieces(3, c)) for v in (1, 0)] + [min(3, len(b.pieces(4, c))), min(3, len(b.pieces(5, c)))]
    w, k = side(True), side(False)
    if sum(w) > 2 or sum(k) > 2:
        return None
    one = w[1] + w[2] == 1 and k[1] + k[2] == 1
    return (w[0], w[1] + w[2], w[3], w[4], k[0], k[1] + k[2], k[3], k[4], ("same" if w[1:3] == k[1:3] else "opposite") if one else "")


def everything_on(b):
    """All that the index calls the material: colours of bishops included."""
    return tuple((min(3, len(b.pieces(2, c))), any(chess.BB_LIGHT_SQUARES >> x & 1 for x in b.pieces(3, c)), any(not chess.BB_LIGHT_SQUARES >> x & 1 for x in b.pieces(3, c)),
                  min(3, len(b.pieces(4, c))), min(3, len(b.pieces(5, c)))) for c in (True, False))


def check_endgames(db, s, ok, every):
    want = {}
    for i in ok:
        xs, start = [everything_on(b) for b in every[i]], 0
        for ply in range(1, len(xs) + 1):
            if ply == len(xs) or xs[ply] != xs[start]:
                if ply - start >= 6 and material(every[i][start]):
                    want[i, start] = material(every[i][start])
                start = ply
    got, kinds = {}, {}
    for k in range(len(db.ends_sig)):
        b, src = db.cached("ends", k, k + 1), db.moves_of("ends", k, k + 1)
        for row, (g, ply, w, p) in enumerate(zip(src.game.tolist(), src.first.tolist(), b.w.tolist(), b.b.tolist())):
            i = number(db, g)
            x, n, a = every[i][ply], int(src.n[row]), int(src.at[row])
            assert (int(x.pieces(1, True)), int(x.pieces(1, False))) == (w, p) and src.boards[row].tolist() == codes(x)
            assert n == min(len(s.games[i][0]) - ply, 34) and (src.mv[a:a + n] == db.one(g)["mv"][ply:ply + n]).all()
            plies = np.arange(ply, ply + n + 1)
            assert np.array_equal(src.evals(np.full(n + 1, row), plies), db.chances(g, plies), equal_nan=True)
            got[i, ply] = m = material(x)
            assert kinds.setdefault(m, k) == k and list(kinds.values()).count(k) == 1
    assert got == want and len(got) > 100, (len(got), len(want))
    # and what the commands make of them
    for (i, ply), m in list(want.items())[:12]:
        b = every[i][ply]
        assert G.is_endgame(b)
        found, far = G._endgames(db, b, b.turn, G.BANDS)
        g, r = found.g, found.r
        for a, c, board in zip(g.tolist(), r.tolist(), found.play(0)[0]):
            x = every[number(db, a)]
            assert board.tolist() == codes(x[c])
            assert c < len(x) and x[c].turn == b.turn and material(x[c]) == m
        assert (far[(g == s.row[f"{i:08d}"]) & (r == ply)] == 0).all()
        for d in G.practice(b, b.turn, limit=5):
            x = chess.Board(d["fen"])
            assert material(x if not d["colours_reversed"] else x.mirror()) == m and x.fen() != b.fen()
        for plan in (None, "push:h5", "piece:R@d7"):
            for d in G.models(b, b.turn, plan, limit=3):
                assert d["result"] == ("1-0" if b.turn else "0-1")


def test_eval_fit():
    """Games whose results follow the evaluation: the table should say how far those chances are from what ratings predict."""
    rng = np.random.default_rng(1)
    n, plies = 40000, 40
    p = rng.random(n)
    same = np.full(n, 2000, np.uint16)
    got = ingest_build.eval_fit(np.repeat((p * 200).astype(np.uint8), plies), np.arange(n + 1) * plies, np.full(n, plies), np.full(n, 1, np.uint8), (rng.random(n) < p) * 2, same, same, [[0, 400]] * 3)
    mid = (np.arange(40) + 0.5) / 40
    assert np.abs(got[1] - (mid - 0.5)).max() < 0.08 and not got[0].any() and not got[2].any()


def slow_plan(plan, moves, r, w):
    kind, arg = plan.split(":")
    b, caps = chess.Board(), []
    for ply, m in enumerate(moves[:r + w]):
        if ply >= r and b.turn == chess.BLACK:
            t = b.piece_type_at(m.from_square)
            if kind == "push" and t == 1 and not b.is_capture(m) and chess.square_name(m.to_square) == arg:
                return True
            if kind == "piece" and t == 2 and chess.square_name(m.to_square) == arg[2:]:
                return True
        cap = 1 if b.is_en_passant(m) else b.piece_type_at(m.to_square) or 0
        caps.append((m.to_square, cap))
        if kind == "trade":
            for gap in (1, 3):
                if ply - gap >= r and cap and caps[ply - gap][1] and caps[ply - gap][0] == m.to_square == chess.parse_square(arg[2:]) and 2 in (cap, caps[ply - gap][1]) \
                        and {cap, caps[ply - gap][1]} <= {2, 3} and (gap == 1 or caps[ply - 2][0] != m.to_square):
                    return True
        b.push(m)
    return False


def in_reach(boards, ply):
    """The index starts a structure at move 4 and ends at move 40."""
    return ply < 82


def same(x, b, lv, kings):
    f = lambda y: (int(y.pieces(1, True)), int(y.pieces(1, False)))
    (w, k), (w2, k2) = f(x), f(b)
    norm = {0: lambda w, k: (w, k),
            1: lambda w, k: ((w & ~0x8100) | (w & 0x8100) << 8, (k & ~(0x81 << 48)) | (k & (0x81 << 48)) >> 8),
            2: lambda w, k: (w & core.BG, k & core.BG, bool(w & core.A_FILE), bool(w & core.H_FILE), bool(k & core.A_FILE), bool(k & core.H_FILE)),
            3: lambda w, k: (w & core.CF, k & core.CF),
            4: lambda w, k: tuple((x & core.CF & ~(0xFF << 8 | 0xFF << 48)) | (x & core.CF & 0xFF << 8) << 8 | (x & core.CF & 0xFF << 48) >> 8 for x in (w, k))}[lv]
    if norm(w, k) != norm(w2, k2):
        return False
    cnt = lambda y, t, c: len(y.pieces(t, c))
    q = lambda y: tuple(cnt(y, 5, c) > 0 for c in (True, False))
    minor = lambda y, c: cnt(y, 2, c) + min(1, sum(1 for s in y.pieces(3, c) if chess.BB_LIGHT_SQUARES >> s & 1)) + min(1, sum(1 for s in y.pieces(3, c) if chess.BB_DARK_SQUARES >> s & 1))
    val = lambda y: sum((1 if c else -1) * (3 * minor(y, c) + 5 * min(3, cnt(y, 4, c)) + 9 * min(3, cnt(y, 5, c))) for c in (True, False))
    wing = lambda y: tuple((lambda f_: 1 if f_ >= 5 else 2 if f_ <= 2 else 0)(chess.square_file(y.king(c))) for c in (True, False))
    return q(x) == q(b) and val(x) == val(b) and all(abs(minor(x, c) - minor(b, c)) <= 1 for c in (True, False)) and (not kings or wing(x) == wing(b))


if __name__ == "__main__":
    for name, f in list(globals().items()):
        if name.startswith("test_"):
            f()
            print("ok", name, flush=True)
