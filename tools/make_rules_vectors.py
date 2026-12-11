"""Write test/vectors/rules.json: random games played out with python-chess, recording each
move's SAN, the number of legal moves, FENs along the way and how the game ended, to check
js/rules.js against.

    python tools/make_rules_vectors.py test/vectors/rules.json

Games end the way the app ends them (as Lichess does): checkmate, stalemate, insufficient
material, threefold repetition or the fifty-move rule, all without a claim.
"""
import json
import random
import sys

import chess


def status(board):
    if board.is_checkmate():
        return ("0-1" if board.turn == chess.WHITE else "1-0"), "checkmate"
    if board.is_stalemate():
        return "1/2-1/2", "stalemate"
    if board.is_insufficient_material():
        return "1/2-1/2", "insufficient material"
    if board.is_repetition(3):
        return "1/2-1/2", "threefold repetition"
    if board.halfmove_clock >= 100:
        return "1/2-1/2", "fifty-move rule"
    return None


def _mates(board, move):
    board.push(move)
    try:
        return board.is_checkmate()
    finally:
        board.pop()


def play(rng, style, start=chess.STARTING_FEN, max_plies=400):
    board = chess.Board(start)
    moves, sans, counts, fens = [], [], [], {}
    while True:
        legal = list(board.legal_moves)
        counts.append(len(legal))
        end = status(board)
        if end or len(moves) >= max_plies:
            break
        mates = [m for m in legal if _mates(board, m)] if style in ("aggressive", "endgame") else []
        if style in ("aggressive", "endgame") and mates and rng.random() < 0.9:
            pool = mates
        elif style == "aggressive":   # prefer captures, checks and promotions: more tactics and mates
            hot = [m for m in legal if board.is_capture(m) or board.gives_check(m) or m.promotion]
            pool = hot if hot and rng.random() < 0.7 else legal
        elif style == "repeat" and len(moves) >= 2 and rng.random() < 0.8:
            last = chess.Move.from_uci(moves[-2])     # this side's previous move, reversed
            back = chess.Move(last.to_square, last.from_square)
            pool = [back] if back in legal else legal
        elif style == "shuffle":    # few pawn moves: repetitions and the fifty-move rule
            quiet = [m for m in legal if board.piece_type_at(m.from_square) != chess.PAWN and not board.is_capture(m)]
            pool = quiet if quiet and rng.random() < 0.95 else legal
        else:
            pool = legal
        mv = rng.choice(pool)
        sans.append(board.san(mv))
        moves.append(mv.uci())
        board.push(mv)
        if len(moves) % 10 == 0:
            fens[len(moves)] = board.fen()
    return {"start": start, "moves": moves, "sans": sans, "legal_counts": counts, "fens": fens,
            "final_fen": board.fen(), "end": list(end) if end else None}


def main(out_path):
    rng = random.Random(21)
    games = [play(rng, style) for style in ["uniform"] * 6 + ["aggressive"] * 14 + ["shuffle"] * 4 + ["repeat"] * 6]
    # Starts that reach the rarer endings (stalemate, mates with few pieces, castling repetitions).
    for fen in ["k7/8/1Q6/8/8/8/8/7K w - - 0 1", "7k/8/6QK/8/8/8/8/8 w - - 0 1",
                "8/8/8/8/8/5k2/5p2/5K2 b - - 0 1", "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1",
                "6rk/5Q2/8/8/8/8/8/K7 w - - 0 1", "8/8/8/4k3/8/8/2B5/4K1N1 w - - 0 1"]:
        for _ in range(3):
            games.append(play(rng, "endgame", fen))
    games.append(play(rng, "repeat", "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1"))
    ends = {}
    for g in games:
        key = g["end"][1] if g["end"] else "max plies"
        ends[key] = ends.get(key, 0) + 1
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump({"games": games}, f, separators=(",", ":"))
        f.write("\n")
    print(f"{len(games)} games, {sum(len(g['moves']) for g in games)} moves -> {out_path}; endings {ends}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
