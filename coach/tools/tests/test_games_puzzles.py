"""The puzzle database against the CSV it came from, by python-chess: the position after the opponent's first move, the
solution, and the filters.

    coach/.venv/Scripts/python.exe coach/tools/tests/test_games_puzzles.py [rows]
"""
import io
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

import chess  # noqa: E402
import numpy as np  # noqa: E402

import gamesdb as G  # noqa: E402

CSV = os.path.join(G.DATA, "lichess_db_puzzle.csv.zst")


def test_positions(rows=4000):
    import zstandard
    if not os.path.exists(CSV):  # deleted once the database was built and checked (300 MB)
        return print("    skipped: needs https://database.lichess.org/lichess_db_puzzle.csv.zst in coach/data")
    db = G.puzzles_db()
    f = io.BufferedReader(zstandard.ZstdDecompressor().stream_reader(open(CSV, "rb")))
    f.readline()
    want = {}
    for i, line in enumerate(f):
        r = line.decode().rstrip("\n").split(",")
        if int(r[5]) >= db.meta["min_popularity"] and int(r[6]) >= db.meta["min_plays"]:
            want[r[0].encode()] = r
        if len(want) >= rows:
            break
    t = db.rows(0, db.meta["puzzles"])
    ids = np.nonzero(np.isin(np.ascontiguousarray(t.id).view("S5").ravel(), np.array(list(want), "S5")))[0]
    assert len(ids) == len(want), (len(ids), len(want))
    for j in ids.tolist():
        r = want[t.id[j].tobytes().rstrip(b"\0")]
        b = chess.Board(r[1])
        ms = r[2].split()
        b.push_uci(ms[0])
        mine = t.board(j)
        assert mine.fen(en_passant="legal").split()[:4] == b.fen(en_passant="legal").split()[:4], (r, mine.fen())
        assert mine.fullmove_number == b.fullmove_number, (r, mine.fen())
        assert [m.uci() for m in t.solution(j)] == ms[1:]
        assert set(db.themes_of(t.themes[j])) == set(r[7].split()), r
        assert int(t.rating[j]) == int(r[3])
        g = r[8].split("lichess.org/")[1].replace("game/", "").replace("/black", "")
        assert f"{t.game[j].tobytes().decode()}#{int(t.ply[j])}" == g, r
        s = mine.copy()
        for m in t.solution(j):
            assert m in s.legal_moves, r
            s.push(m)
    print("   ", len(ids), "puzzles match the CSV")


def test_filters():
    out, n = G.find_puzzles(None, "black", ["fork"], ["Accelerated Dragon"], (1500, 1800), None, 20)
    assert out and all(p["side"] == "black" and "fork" in p["themes"] and 1500 <= p["rating"] <= 1800 for p in out)
    assert all(" b " in p["fen"] for p in out)
    # however they're found, puzzles come with everything about them
    for p in out:
        b = chess.Board(p["fen"])
        for m in p["solution"]:
            b.push_uci(m)  # legal
    out, _ = G.find_puzzles(None, None, plan="sac:R@c3", limit=20)
    for p in out:
        b, ok = chess.Board(p["fen"]), False
        me = b.turn
        for u, v in zip(p["solution"], p["solution"][1:] + [None]):
            m = chess.Move.from_uci(u)
            if b.turn == me and b.piece_type_at(m.from_square) == chess.ROOK and m.to_square == chess.C3:
                ok = ok or v is not None
            b.push(m)
        assert ok, p
    P = "1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.c4 Nc6 6.Be3 Nf6 7.Nc3 O-O 8.Be2 d6 9.O-O"
    out, _ = G.find_puzzles(P, limit=30, level=0)
    want = G.as_board(P)
    for p in out:
        b = chess.Board(p["fen"])
        assert b.turn == (chess.WHITE if p["colours_reversed"] else chess.BLACK)
        b = b.mirror() if p["colours_reversed"] else b
        assert b.pieces(1, True) == want.pieces(1, True) and b.pieces(1, False) == want.pieces(1, False), p
    try:
        G.find_puzzles(None, None, ["no such theme"])
    except G.NoData as e:
        assert "Themes" in str(e)
    else:
        raise AssertionError


if __name__ == "__main__":
    test_positions(int(sys.argv[1]) if len(sys.argv) > 1 else 4000)
    print("ok test_positions")
    test_filters()
    print("ok test_filters")
