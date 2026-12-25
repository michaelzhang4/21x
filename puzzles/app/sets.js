// The sets: the list of them (puzzles/build/index.json) and the sets themselves, each loaded when it's first wanted, together
// with those the player made, which are kept in the browser. And puzzles from several sets as one pool, without doubles.
// No DOM here, and the fetching can be passed in, so the tests can run it in Node.
import { getJson } from "../../coach/app/course.js";
import { YOURS, infoOf, readIndex, readSet } from "./puzzle.js";

/**
 * What makes two puzzles the same: the position it's your move in, that is the pieces, who's to move, castling and en passant (but not the
 * move counters), and the moves that are played for you first: after another last move of theirs it's another puzzle. The lines of a drill
 * all begin in the same position, so there it's all of the moves.
 */
export const sameKey = ({ puzzle, set }) => [puzzle.fen.split(" ").slice(0, 4).join(" "), ...(set.kind === "drill" ? puzzle.moves : puzzle.moves.slice(0, puzzle.setup))].join(" ");

/** Every position once, in the order they came: [{ puzzle, set }]. Of two the one with the longer line stays, in the first one's place. */
export function withoutDoubles(items) {
  const out = new Map();
  for (const x of items) {
    const key = sameKey(x), was = out.get(key);
    if (!was || x.puzzle.moves.length > was.puzzle.moves.length) out.set(key, x);
  }
  return [...out.values()];
}

export class Sets {
  #index = null; #loading = new Map(); #own = new Map();

  /** base: the folder of the sets (a URL). own: () => the player's own sets, as they're stored. */
  constructor(base, { own = () => [], fetchJson = getJson } = {}) {
    this.base = base;
    this.own = own;
    this.fetchJson = fetchJson;
  }

  /** The player's own sets, read. (Each is only read again when it has changed.) */
  #mine() {
    const before = this.#own;
    this.#own = new Map();
    for (const raw of this.own()) {
      const was = before.get(raw.id), set = was && was.raw === raw ? was.set : readSet(raw, { own: true });
      if (set) this.#own.set(raw.id, { raw, set });
    }
    return [...this.#own.values()].map((x) => x.set);
  }

  /** The list of the sets (see readIndex), the player's own ones at the end. Fails if it can't be loaded; it can be tried again. */
  async index() {
    this.#index ||= this.fetchJson(new URL("index.json", this.base).href).then(readIndex);
    const loading = this.#index;
    loading.catch(() => { if (this.#index === loading) this.#index = null; });
    const index = await loading, mine = this.#mine().filter((s) => !index.sets.some((x) => x.id === s.id)).map(infoOf);
    return mine.length ? { ...index, groups: [...index.groups, YOURS], sets: [...index.sets, ...mine] } : index;
  }

  /** A set with its puzzles; null if there's no such set. Fails if it can't be loaded now; it can be tried again. */
  async set(id) {
    const { sets } = await this.index(), info = sets.find((s) => s.id === id);
    if (!info) return null;
    if (info.own) return this.#mine().find((s) => s.id === id) || null;
    if (!this.#loading.has(id)) {
      const p = this.fetchJson(new URL(`${encodeURIComponent(id)}.json`, this.base).href)
        .catch((err) => { if (err && err.status === 404) return null; throw err; }) // (in the list, but not there: gone)
        .then((raw) => readSet(raw));
      this.#loading.set(id, p);
      p.catch(() => this.#loading.delete(id));
    }
    return this.#loading.get(id);
  }

  /** The puzzles of several sets as one pool: { items: [{ puzzle, set }] (every position once), all (how many before that), gone (ids of sets that aren't there) }. */
  async pool(ids) {
    const sets = await Promise.all([...new Set(ids)].map((id) => this.set(id)));
    const all = sets.filter(Boolean).flatMap((set) => set.puzzles.map((puzzle) => ({ puzzle, set })));
    return { items: withoutDoubles(all), all: all.length, gone: [...new Set(ids)].filter((_, i) => !sets[i]) };
  }

  /**
   * Some puzzles by their ids: Map(id -> { puzzle, set }), without those that are nowhere. Only the sets they're in are loaded; where
   * there's a choice, those in `prefer`. Fails if one of them can't be loaded now, so that what's missing is really gone (strict: false
   * goes on without it).
   */
  async find(ids, { prefer = [], strict = true } = {}) {
    const { sets } = await this.index(), wanted = new Set(ids), found = new Map(), rank = (s) => (prefer.includes(s.id) ? 0 : 1);
    for (let left = [...sets].sort((a, b) => rank(a) - rank(b)); found.size < wanted.size;) {
      const claimed = new Set(), claims = (s) => s.ids.filter((id) => wanted.has(id) && !found.has(id) && !claimed.has(id)).map((id) => claimed.add(id)).length > 0;
      let now = left.filter((s) => s.ids && claims(s));
      if (!now.length) now = left.filter((s) => !s.ids).slice(0, 1); // (the list doesn't say what's in it)
      if (!now.length) break;
      for (const set of await Promise.all(now.map((s) => (strict ? this.set(s.id) : this.set(s.id).catch(() => null))))) {
        for (const puzzle of set ? set.puzzles : []) if (wanted.has(puzzle.id) && !found.has(puzzle.id)) found.set(puzzle.id, { puzzle, set });
      }
      left = left.filter((s) => !now.includes(s));
    }
    return found;
  }
}

/** How far the player is in a set: { count, tried, right (right first time, the last time), missed (still to be got right) }; null while the list doesn't say what's in it. */
export function progressOf(info, store) {
  if (!info.ids) return null;
  const seen = info.ids.map((id) => store.about(id)).filter(Boolean);
  return { count: info.count, tried: seen.length, right: seen.filter((a) => a.last.right).length, missed: seen.filter((a) => a.missed).length };
}

/** Of the puzzles still to be got right (see store.missed), those that are in the sets, or in some of them (ids). */
export function missedIn(index, store, ids = null) {
  const sets = index.sets.filter((s) => !ids || ids.includes(s.id));
  if (sets.some((s) => !s.ids)) return store.missed();
  const there = new Set(sets.flatMap((s) => s.ids));
  return store.missed().filter((id) => there.has(id));
}
