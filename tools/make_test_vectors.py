"""Write test/vectors/maia3-79m.json: reference outputs (float64) of the PyTorch implementation in
maia3_reference.py, for checking js/maia3.js.

    python tools/make_test_vectors.py model/maia3-79m games.pgn test/vectors/maia3-79m.json

The model is given by its prefix: the parts model/maia3-79m.0.bin, .1.bin, ... are read in order.

games.pgn: any Lichess PGN dump, e.g. the start of a monthly file from https://database.lichess.org
(CC0). Games after July 2025 are outside Maia-3's training data.
"""
import glob
import hashlib
import json
import random
import re
import sys

import os

import chess
import chess.pgn
import torch

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # so it also runs under python -I
from maia3_reference import Maia3Reference, history_tokens, legal_logits, load_bin

CRAFTED = [
    # (description, FEN, self Elo, opponent Elo)
    ("white promotes: push or capture", "r3k3/1P6/8/8/8/8/8/4K3 w - - 0 1", 1500, 1500),
    ("black promotes: push or capture", "4k3/8/8/8/8/8/1p6/R3K3 b - - 0 1", 1500, 1500),
    ("white en passant", "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", 1300, 1300),
    ("black en passant", "4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 1", 1300, 1300),
    ("white castles either side", "r3k2r/pppqbppp/2np1n2/4p3/4P3/2NP1N2/PPPQBPPP/R3K2R w KQkq - 4 8", 1800, 1800),
    ("black castles either side", "r3k2r/pppqbppp/2np1n2/4p3/4P3/2NP1N2/PPPQBPPP/R3K2R b KQkq - 4 8", 1100, 1900),
    ("black in check", "rnbqkbnr/ppp1pppp/3p4/1B6/4P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2", 1000, 1000),
    ("endgame, few pieces", "8/5pk1/6p1/8/3R4/6P1/5PKP/3r4 b - - 3 41", 2000, 2000),
]
ELO_CASES = [(1000, 1000), (2000, 2000), (1500, 1100), (1234, 1876), (0, 5000), (6000, -100)]


def model_parts(prefix):
    parts = glob.glob(glob.escape(prefix) + ".*.bin")
    parts.sort(key=lambda p: int(re.search(r"\.(\d+)\.bin$", p).group(1)))
    if not parts:
        raise SystemExit(f"no {prefix}.0.bin, {prefix}.1.bin, ...")
    return parts


def main(model_prefix, pgn_path, out_path):
    parts = model_parts(model_prefix)
    header, weights = load_bin(parts)
    model = Maia3Reference(header["config"], weights, dtype=torch.float64)
    rng = random.Random(2026)

    # Real games, one per rating band, from the PGN.
    bands = [(lo, lo + 200) for lo in range(1000, 2200, 200)] * 2
    picked, games = [], []
    with open(pgn_path, encoding="utf-8") as f:
        while bands:
            g = chess.pgn.read_game(f)
            if g is None:
                break
            h = g.headers
            if "FEN" in h or ("Blitz" not in h.get("Event", "") and "Rapid" not in h.get("Event", "")):
                continue
            try:
                we, be = int(h["WhiteElo"]), int(h["BlackElo"])
            except (KeyError, ValueError):
                continue
            moves = [m.uci() for m in g.mainline_moves()]
            band = next((b for b in bands if b[0] <= (we + be) / 2 < b[1]), None)
            if band is None or len(moves) < 40:
                continue
            bands.remove(band)
            games.append({"site": h.get("Site", ""), "white_elo": we, "black_elo": be, "moves": moves})

    cases = []

    def add(start_fen, moves, ply, self_elo, oppo_elo, note, game=None):
        board = chess.Board(start_fen) if start_fen else chess.Board()
        boards = [board.copy()]
        for u in moves[:ply]:
            board.push_uci(u)
            boards.append(board.copy())
        toks = history_tokens(boards).unsqueeze(0)
        lm, lv = model(toks, torch.tensor([self_elo]), torch.tensor([oppo_elo]))
        logits = legal_logits(board, lm[0])
        case = {"note": note, "ply": ply, "fen": board.fen(), "self_elo": self_elo, "oppo_elo": oppo_elo,
                "logits": {k: round(v, 7) for k, v in logits.items()},
                "value": [round(float(x), 7) for x in lv[0]],
                "top": max(logits, key=logits.get)}
        if game is not None:
            case["game"] = game
        else:
            case["start_fen"] = start_fen
            case["moves"] = moves[:ply]
        cases.append(case)

    for gi, g in enumerate(games):
        n = len(g["moves"])
        for ply in sorted({rng.randrange(0, 7), rng.randrange(7, 30), rng.randrange(30, n)}):
            white = ply % 2 == 0
            se, oe = (g["white_elo"], g["black_elo"]) if white else (g["black_elo"], g["white_elo"])
            add(None, g["moves"], ply, se, oe, f"game {gi} ply {ply}", game=gi)
    for note, fen, se, oe in CRAFTED:
        add(fen, [], 0, se, oe, note)
    # A game started from a FEN, a few moves in: history padded with the starting position.
    add(CRAFTED[4][1], ["e1c1", "e8g8", "h2h3"], 3, 1600, 1600, "history from a FEN start")
    mid = games[0]
    for se, oe in ELO_CASES:
        add(None, mid["moves"], 24, se, oe, f"Elo {se} vs {oe}", game=0)

    out = {
        "model": model_prefix.replace("\\", "/").split("/")[-1],
        "model_sha256": hashlib.sha256(b"".join(open(p, "rb").read() for p in parts)).hexdigest(),
        "computed_in": "float64 (tools/maia3_reference.py)",
        "games": games,
        "cases": cases,
    }
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f, separators=(",", ":"))
        f.write("\n")
    print(f"{len(games)} games, {len(cases)} cases -> {out_path}")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
