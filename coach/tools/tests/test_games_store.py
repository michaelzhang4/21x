"""The file format of the databases: what goes in comes out.

    coach/.venv/Scripts/python.exe coach/tools/tests/test_games_store.py
"""
import os
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

import numpy as np  # noqa: E402

import ingest_store as store  # noqa: E402


def test_round_trip():
    rng, d = np.random.default_rng(1), tempfile.mkdtemp()
    try:
        w = store.Writer(d)
        full = lambda t, n: rng.integers(0, np.iinfo(t).max, n, dtype=t, endpoint=True)
        whole = {f"{np.dtype(t).name}{how}{n}": (full(t, n), how) for t in (np.uint8, np.uint16, np.uint32, np.uint64, np.int8) for how in ("", "s", "d", "ds") for n in (0, 1, 1000)}
        whole |= {"sorted": (np.sort(full(np.uint64, 5000)), "ds"), "table": (full(np.uint64, 60).reshape(20, 3), "s"), "real": (rng.random((3, 40)), "s")}
        t = w.table("t", {"key": ("<u8", "ds", 1), "wide": ("|u1", "", 8), "pair": ("<u8", "s", 2), "n": ("|u1", "", 1), "list": ("<u2", "d", 1)})
        blocks = []
        for size in (5, 1, 0, 300, 40):
            n = full(np.uint8, size)
            blocks.append({"key": np.sort(full(np.uint64, size)), "wide": full(np.uint8, size * 8).reshape(-1, 8), "pair": full(np.uint64, size * 2).reshape(-1, 2), "n": n, "list": full(np.uint16, int(n.sum()))})
            t.add(blocks[-1])
        w.group("first", whole)
        w.group("second", {"t_at": t.index()})
        w.close({"made": "today"})
        s = store.Store(d)
        assert s.meta["made"] == "today" and "sorted" in s and "nothing" not in s
        for k, (a, _) in whole.items():
            b = getattr(s, k)
            assert b.dtype == a.dtype and b.shape == a.shape and (a == b).all(), k
        for i in range(6):
            for j in range(i, 6):
                x = s.blocks("t", i, j)
                for k in blocks[0]:
                    want = np.concatenate([b[k] for b in blocks[i:j]]) if j > i else blocks[0][k][:0]
                    assert getattr(x, k).shape == want.shape and (getattr(x, k) == want).all() and getattr(x, k).dtype == want.dtype, (i, j, k)
                    assert x.lengths(k).tolist() == [len(b[k]) for b in blocks[i:j]], (i, j, k)
        assert (s.blocks("t", 0, 5).get("list", [3, 0]) == np.r_[blocks[3]["list"], blocks[0]["list"]]).all()
        try:
            s.nothing
        except AttributeError:
            pass
        else:
            raise AssertionError
        s._hold.close()
    finally:
        shutil.rmtree(d, ignore_errors=True)


if __name__ == "__main__":
    test_round_trip()
    print("ok test_round_trip")
