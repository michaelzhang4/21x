"""The real engines: Maia on the GPU against the reference's test vectors, and `ask` used by eight programs at once.
Slow (a minute or more; longer while the PC is busy), and it uses the running service.

    coach/.venv/Scripts/python.exe coach/tools/tests/test_engine_live.py [Maia|Service]
"""
import json
import math
import os
import random
import subprocess
import sys
import time
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(TOOLS))
sys.path.insert(0, TOOLS)

import chess  # noqa: E402

import service as S  # noqa: E402

BASH = os.path.join(os.environ.get("ProgramFiles", r"C:\Program Files"), "Git", "bin", "bash.exe")


class Maia(unittest.TestCase):
    def test_against_the_reference(self):
        """Every probability and value within 0.0001 of the vectors the browser app is tested with."""
        from maia_gpu import Maia as Model
        with open(os.path.join(ROOT, "test", "vectors", "maia3-79m.json"), encoding="utf-8") as f:
            v = json.load(f)
        items = []
        for c in v["cases"]:
            b = chess.Board(c.get("start_fen") or chess.STARTING_FEN)
            boards = [b.copy(stack=False)]
            for u in v["games"][c["game"]]["moves"][:c["ply"]] if "game" in c else c["moves"]:
                b.push_uci(u)
                boards.append(b.copy(stack=False))
            self.assertEqual(b.fen(), c["fen"])
            items.append((boards, c["self_elo"], c["oppo_elo"]))
        soft = lambda xs: [math.exp(x - max(xs)) / sum(math.exp(y - max(xs)) for y in xs) for x in xs]
        worst = [0, 0]
        for c, r in zip(v["cases"], Model().predict(items)):
            got = dict(r["moves"])
            self.assertEqual(set(got), set(c["logits"]))
            worst[0] = max([worst[0]] + [abs(got[u] - p) for u, p in zip(c["logits"], soft(list(c["logits"].values())))])
            worst[1] = max([worst[1]] + [abs(r[k] - p) for k, p in zip(("loss", "draw", "win"), soft(c["value"]))])
        print(f"\n  {len(items)} positions; largest difference {worst[0]:.1e} in a move's probability, {worst[1]:.1e} in a value")
        self.assertLess(max(worst), 1e-4)


class Service(unittest.TestCase):
    def ask(self, *args):
        return subprocess.Popen([BASH, os.path.join(ROOT, "coach", "ask"), *args], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8")

    def test_eight_at_once(self):
        """Eight writers ask about the same few fresh positions: every answer is complete, legal and the same for all."""
        rng, fens = random.Random(time.time_ns()), []
        while len(fens) < 2:
            b = chess.Board()
            for _ in range(rng.randrange(8, 30)):
                b.push(rng.choice(list(b.legal_moves)))
                if b.is_game_over():
                    break
            else:
                fens.append(b.fen())
        t = time.time()
        runs = [self.ask("pos", fens[i % 2], "--nodes", "60000", "--json") for i in range(8)]
        out = [p.communicate()[0] for p in runs]
        print(f"\n  8 at once: {time.time() - t:.0f} s")
        self.assertEqual([p.returncode for p in runs], [0] * 8)
        for i, text in enumerate(out):
            d = json.loads(text)
            b = chess.Board(fens[i % 2])
            self.assertEqual(d["best"], json.loads(out[i % 2])["best"])
            for x in d["best"] + d["people"]:
                self.assertIn(b.parse_san(x["san"]), b.legal_moves)
            self.assertAlmostEqual(sum(d["people"][k]["people"]["1800"] for k in range(len(d["people"]))), 1, delta=0.35)

    def test_errors_reach_the_writer(self):
        p = self.ask("try", "1.e4 c5", "Nf4")
        out, err = p.communicate()
        self.assertEqual(p.returncode, 2)
        self.assertIn("Nf4", err)

    def test_only_our_own_tools_may_use_it(self):
        """A web page can send requests to 127.0.0.1; without our header it gets nothing."""
        import http.client
        port = S.ensure()
        for headers, path in (({}, "/health"), ({"X-Coach": "1", "Host": "evil.example"}, "/health")):
            h = http.client.HTTPConnection("127.0.0.1", port, timeout=30)
            h.request("GET", path, headers=headers)
            self.assertEqual(h.getresponse().status, 403)


if __name__ == "__main__":
    unittest.main()
