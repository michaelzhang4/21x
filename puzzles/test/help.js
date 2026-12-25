// What the puzzles' tests share: a storage and a clock to play with, puzzles by the hundred, and sets to fetch.
import { infoOf, readSet } from "../app/puzzle.js";
import { packIds } from "../app/pack.js";
import { Sets } from "../app/sets.js";
import { Store } from "../app/store.js";

/** Like localStorage. full: how many letters it holds; blocked: it can't be used at all. */
export function storage(start = {}, { full = Infinity, blocked = false } = {}) {
  const m = new Map(Object.entries(start)), check = () => { if (box.blocked) throw new Error("SecurityError"); };
  const box = {
    m, full, blocked,
    getItem: (k) => { check(); return m.has(k) ? m.get(k) : null; },
    setItem: (k, v) => {
      check();
      const used = [...m].reduce((n, [key, x]) => n + (key === k ? 0 : key.length + x.length), 0);
      if (used + k.length + String(v).length > box.full) throw new Error("QuotaExceededError");
      m.set(k, String(v));
    },
    removeItem: (k) => { check(); m.delete(k); },
  };
  return box;
}

/** A clock for the store: `now()` is what it says; go(days, hours) puts it forward, on the calendar. */
export function clock(...args) {
  const c = { at: new Date(...(args.length ? args : [2026, 11, 24, 10, 0])), now: () => c.at };
  c.go = (days, hours = 0) => { c.at = new Date(c.at.getFullYear(), c.at.getMonth(), c.at.getDate() + days, c.at.getHours() + hours, c.at.getMinutes()); return c; };
  return c;
}

/** Numbers from 0 to 1, always the same ones. */
export function dice(seed = 1) {
  let a = seed;
  return () => { a = (a * 48271) % 2147483647; return a / 2147483647; };
}

// ---------- Puzzles ----------

/** Mates on the back rank, 480 different ones: the rook goes up its file. The king's f1 is always there as a wrong move. */
export function mate(i, set = "alpha", extra = {}) {
  const file = i % 5, rank = 1 + (Math.floor(i / 5) % 6), pawns = Math.floor(i / 30) % 16, rows = Array.from({ length: 8 }, () => Array(8).fill(""));
  rows[7][7] = "k"; rows[6][6] = rows[6][7] = "p"; rows[0][6] = "K";
  rows[rank - 1][file] = "R";
  [0, 1, 2, 3, 4].filter((f) => f !== file).forEach((f, k) => { if (pawns & (1 << k)) rows[6][f] = "p"; });
  const board = rows.reverse().map((row) => row.map((c) => c || "1").join("").replace(/1+/g, (n) => n.length)).join("/"), f = "abcde"[file];
  return { id: `${set}_${String(i).padStart(4, "0")}`, fen: `${board} w - - 0 1`, moves: `${f}${rank}${f}8`, ...extra };
}
export const WRONG = "g1f1";

/** A set of `count` of them, from the number `from` on. */
export const setOf = (id, count, { from = 0, extra = {}, ...head } = {}) => ({
  v: 1, id, title: `Set ${id}`, blurb: "", group: "woodpecker", kind: "tactics", order: 0, ...head, puzzles: Array.from({ length: count }, (_, k) => mate(from + k, id, typeof extra === "function" ? extra(from + k) : extra)),
});

/** The same puzzle with the colours changed round: you're Black in it. */
export const asBlack = (raw) => ({
  ...raw, id: `${raw.id}-b`, moves: raw.moves.replace(/[1-8]/g, (rank) => 9 - rank),
  fen: `${raw.fen.split(" ")[0].split("/").reverse().join("/").replace(/[a-z]/gi, (c) => (c < "a" ? c.toLowerCase() : c.toUpperCase()))} b - - 0 1`,
});

/** Legal's mate, as Lichess would have it: their move first, then three of yours. */
export const LEGAL = {
  id: "legal", fen: "rn1qkbnr/ppp2ppp/3p4/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 3 4", setup: 1, moves: "g7g6 f3e5 g4d1 c4f7 e8e7 c3d5",
};

// ---------- Sets to fetch, and a store ----------

/** The list of the sets as tools/index.js writes it. withIds: whether it says which puzzles are in them. */
export function indexOf(sets, { withIds = true } = {}) {
  const groups = [{ id: "openings", title: "Your openings", blurb: "" }, { id: "woodpecker", title: "The Woodpecker Method", blurb: "" }];
  return {
    v: 1, built: "2026-12-24", groups, sets: sets.map((raw) => {
      const { ids, dropped, own, ...info } = infoOf(readSet(raw));
      return { ...info, ...(withIds ? { ids: packIds(ids) } : {}) };
    }),
  };
}

/**
 * Everything the sessions need: { store, sets, time, box (the storage), loads (the names of the files that were fetched), files (what there is
 * to fetch: name -> object, or an Error) }.
 */
export function world(raws, { withIds = true, time = clock(), box = storage(), store = new Store(box, { now: time.now }) } = {}) {
  const files = new Map([["index.json", indexOf(raws, { withIds })], ...raws.map((s) => [`${s.id}.json`, s])]), loads = [];
  const fetchJson = async (url) => {
    const name = decodeURIComponent(url.split("/").pop()), file = files.get(name);
    loads.push(name);
    if (file === undefined) throw Object.assign(new Error("404"), { status: 404 });
    if (file instanceof Error) throw file;
    return structuredClone(file);
  };
  return { store, time, box, loads, files, fetchJson, sets: new Sets("https://example.org/puzzles/build/", { own: () => store.sets, fetchJson }) };
}

/** The page is loaded again: a new store and new sets on what was kept. */
export const reload = ({ box, time, fetchJson }) => {
  const store = new Store(box, { now: time.now });
  return { store, sets: new Sets("https://example.org/puzzles/build/", { own: () => store.sets, fetchJson }), box, time, fetchJson };
};

/** Solve the puzzle on show, after a wrong move, a hint, or by asking for the solution. Gives what session.finish() does. */
export function solve(session, how = "right") {
  const s = session.solver, { puzzle } = session.item;
  while (s.turn === "setup") s.advance();
  if (how === "wrong") s.play(WRONG);
  if (how === "hint") s.hint();
  if (how === "shown") s.show();
  while (!s.over) if (s.turn === "you") s.play(puzzle.moves[s.ply]); else s.advance();
  return session.finish();
}
