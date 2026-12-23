"""How the databases are stored: in one file, laid out so that a query reads a few long stretches of the disk.

A hard disk needs 10 to 80 ms to get to a place and hardly longer to read a megabyte there, so what is used together lies
together. A database folder holds data.bin, and meta.json, which says where everything is:

  groups   arrays that are needed whole, read in one go
  tables   rows in blocks. A block is read in one go; each of its columns can be unpacked on its own

Everything is compressed (zstd). A finished database is never written to, so any number of programs can read it at once.
"""
import json
import os

import numpy as np
import zstandard

U = np.uint64


def pack(a, how, z):
    """One array, compressed. how: d = store the differences (sorted numbers); s = all first bytes, then all second bytes ..."""
    a = np.ascontiguousarray(a)
    if "d" in how:
        a = np.diff(a, prepend=a.dtype.type(0))  # unsigned: wraps around, and so does the sum that undoes it
    b = a.reshape(-1).view(np.uint8)
    if "s" in how:
        b = b.reshape(-1, a.itemsize).T
    return z.compress(b.tobytes())


def unpack(data, dtype, how, width, z):
    b, dtype = np.frombuffer(z.decompress(data), np.uint8), np.dtype(dtype)
    if "s" in how:
        b = np.ascontiguousarray(b.reshape(dtype.itemsize, -1).T).reshape(-1)
    a = b.view(dtype)
    if "d" in how:
        a = np.cumsum(a, dtype=dtype)
    return a.reshape(-1, width) if width > 1 else a


class Writer:
    def __init__(self, folder, level=9):
        self.folder, self.at, self.groups, self.tables = folder, 0, {}, {}
        self.f, self.level = open(os.path.join(folder, "data.bin"), "wb"), level
        self.z = zstandard.ZstdCompressor(level=level)

    def _put(self, *parts):
        for x in parts:
            self.f.write(x)
            self.at += len(x)

    def group(self, name, arrays):
        """arrays: {name: (array, how)}, written one after the other."""
        start, rows = self.at, {}
        for k, (a, how) in arrays.items():
            a = np.asarray(a)
            x = pack(a, how, self.z)
            rows[k] = [a.dtype.str, how, list(a.shape), len(x)]
            self._put(x)
        self.groups[name] = {"at": start, "bytes": self.at - start, "arrays": rows}

    def table(self, name, columns):
        """columns: {name: (dtype, how, width)}. Then call add() with one block after the other."""
        return TableWriter(self, name, columns)

    def close(self, meta):
        self.f.close()
        with open(os.path.join(self.folder, "meta.json"), "w", encoding="utf8") as f:
            json.dump(dict(meta, store={"bytes": self.at, "groups": self.groups, "tables": self.tables}), f)


class TableWriter:
    def __init__(self, store, name, columns):
        self.store, self.name, self.columns, self.at = store, name, columns, [store.at]
        store.tables[name] = {k: list(v) for k, v in columns.items()}

    def add(self, cols):
        self.put(self.packed(cols, self.store.z))

    def packed(self, cols, z):
        out = []
        for k, (dtype, how, width) in self.columns.items():
            a = np.asarray(cols[k])
            assert a.dtype == np.dtype(dtype), (self.name, k, a.dtype, dtype)
            out.append(pack(a, how, z))
        return out

    def put(self, parts):
        self.store._put(np.array([len(x) for x in parts], np.uint32).tobytes(), *parts)
        self.at.append(self.store.at)

    def index(self):
        """Where each block begins, and where the last one ends: goes into a group that is read first."""
        return np.array(self.at, U), "ds"


class Store:
    """A database, opened for reading. The arrays of the groups are attributes, read when first asked for."""

    def __init__(self, folder):
        self.folder, self.path = folder, os.path.join(folder, "data.bin")
        with open(os.path.join(folder, "meta.json"), encoding="utf8") as f:
            self.meta = json.load(f)
        self._hold = open(self.path, "rb")  # so that nobody deletes it under us
        self._where = {k: g for g, x in self.meta["store"]["groups"].items() for k in x["arrays"]}

    def read(self, at, n):
        """One stretch of the file. (Opened each time: a shared file position isn't safe between threads.)"""
        out = bytearray(int(n))
        view, got = memoryview(out), 0
        with open(self.path, "rb", buffering=0) as f:
            f.seek(int(at))
            while got < len(out):
                k = f.readinto(view[got:got + (1 << 26)])
                if not k:
                    raise OSError(f"{self.path} ends too early")
                got += k
        return out

    def __getattr__(self, k):
        if k.startswith("_") or k not in self._where:
            raise AttributeError(k)
        self.load(self._where[k])
        return self.__dict__[k]

    def __contains__(self, k):
        return k in self._where

    def load(self, group):
        g = self.meta["store"]["groups"][group]
        data, at, z = memoryview(self.read(g["at"], g["bytes"])), 0, zstandard.ZstdDecompressor()
        for k, (dtype, how, shape, n) in g["arrays"].items():
            self.__dict__[k] = unpack(data[at:at + n], dtype, how, 1, z).reshape(shape)
            at += n

    def blocks(self, table, i, j):
        return Blocks(self, table, int(i), int(j))


class Blocks:
    """Neighbouring blocks i .. j-1 of a table, read in one go. Columns are attributes, unpacked when first asked for."""

    def __init__(self, store, table, i, j):
        at = getattr(store, table + "_at")[i:j + 1].astype(np.int64) if j > i else np.zeros(1, np.int64)
        self._cols, self._z = store.meta["store"]["tables"][table], zstandard.ZstdDecompressor()
        self._data = memoryview(store.read(at[0], at[-1] - at[0]) if j > i else b"")
        self.size, self.count, k = len(self._data), j - i, len(self._cols)
        self._parts = []  # for each block, where each column starts
        for a in (at[:-1] - at[0]).tolist():
            self._parts.append(a + 4 * k + np.r_[0, np.cumsum(np.frombuffer(self._data[a:a + 4 * k], np.uint32), dtype=np.int64)])

    def __getattr__(self, k):
        if k.startswith("_") or k not in self._cols:
            raise AttributeError(k)
        self.__dict__[k] = a = self.get(k)
        return a

    def get(self, k, only=None):
        """A column of all the blocks, or of `only` some of them (numbers from 0), end to end."""
        c, (dtype, how, width) = list(self._cols).index(k), self._cols[k]
        out = [unpack(self._data[p[c]:p[c + 1]], dtype, how, width, self._z) for p in (self._parts if only is None else [self._parts[x] for x in only])]
        return out[0] if len(out) == 1 else np.concatenate(out) if out else np.zeros((0, width) if width > 1 else 0, dtype)

    def lengths(self, k):
        """How many entries of a column each block has (from the header of its frame, without unpacking it)."""
        c, (dtype, _, width) = list(self._cols).index(k), self._cols[k]
        size = np.dtype(dtype).itemsize * width
        return np.array([zstandard.frame_content_size(self._data[p[c]:p[c + 1]]) // size for p in self._parts], np.int64)
