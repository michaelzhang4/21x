// What the player did in Chessbird, the app these puzzles come from, brought over: from its backup file, or, as both apps are
// at the same address, straight from its database in this browser (IndexedDB "woodpecker"; see src/lib/db there). That
// database is only ever read, and never made where there is none. Bringing it over twice changes nothing.
// No DOM here, so the tests can run it in Node.
import { addDays, today } from "../../js/library.js";
import { idOf, minuteOf, packTries } from "./pack.js";
import { fromChessbird } from "./parse.js";
import { packProgram } from "./program.js";
import { YOURS } from "./puzzle.js";
import { Store } from "./store.js";

const NAME = "woodpecker", TABLES = ["sets", "programs", "attempts", "assessments", "meta"];

const list = (x) => (Array.isArray(x) ? x.filter((r) => r && typeof r === "object") : []);
const text = (x) => (typeof x === "string" ? x.trim() : "");
const dayOf = (ms) => (Number.isFinite(ms) && ms > 0 ? today(new Date(ms)) : null);
const tables = (raw) => Object.fromEntries(TABLES.map((t) => [t, list(raw[t])]));

/** A backup file of Chessbird's: what's in it, or null if it isn't one. */
export function readChessbird(file) {
  let raw = null;
  try { raw = JSON.parse(file); } catch { return null; }
  return raw && raw.schema === "woodpecker-backup@1" ? tables(raw) : null;
}

/** What Chessbird keeps in this browser, in the same form; null if it wasn't used here, or if there's no telling. */
export async function findChessbird(idb = globalThis.indexedDB) {
  // Opening a database makes it if it isn't there. So where the browser can't say which there are, it's left alone.
  if (!idb || typeof idb.databases !== "function") return null;
  const there = await idb.databases().catch(() => []);
  if (!there.some((d) => d.name === NAME)) return null;
  const db = await new Promise((done) => {
    const asked = idb.open(NAME); // (without a version: as it is)
    asked.onupgradeneeded = () => asked.transaction.abort(); // it has gone meanwhile: don't make a new one
    asked.onsuccess = () => done(asked.result);
    asked.onerror = () => done(null);
  });
  if (!db) return null;
  try {
    const names = TABLES.filter((t) => db.objectStoreNames.contains(t));
    if (!names.length) return null;
    const read = db.transaction(names, "readonly");
    const rows = await Promise.all(names.map((t) => new Promise((done, fail) => {
      const asked = read.objectStore(t).getAll();
      asked.onsuccess = () => done(asked.result);
      asked.onerror = () => fail(asked.error);
    })));
    const data = tables(Object.fromEntries(names.map((t, i) => [t, rows[i]])));
    return ["sets", "programs", "attempts", "assessments"].some((t) => data[t].length) ? data : null;
  } catch {
    return null;
  } finally {
    db.close();
  }
}

/** How a puzzle went. Chessbird writes it down when it's solved; asking for the solution counts as solved there too. */
const tryOf = (a) => ({ at: minuteOf(new Date(a.completedAt)), ms: Number.isFinite(a.msTotal) ? Math.max(0, a.msTotal) : 0, how: a.usedSolution === true ? "shown" : a.firstTryCorrect === true ? "right" : "wrong" });

/** One of its programs in our form, with its own numbers of days. */
function programOf(p, { puzzles, sets, status, attempts }) {
  const cycles = list(p.cycles).map((c, i) => {
    const mine = attempts.filter((a) => a.cycleIndex === i), days = c.allottedDays, open = c.status !== "locked";
    const began = open ? [dayOf(c.startedAt), ...mine.map((a) => dayOf(a.completedAt))].filter(Boolean).sort()[0] || null : null, due = open ? dayOf(c.deadlineAt) : null;
    return {
      days, rest: c.breakDaysAfter, seed: 0, began, from: due ? addDays(due, -days) : began, due, done: c.status === "completed" ? dayOf(c.completedAt) : null,
      resets: c.deadlineResetCount, tries: new Map(mine.map((a) => [idOf(a.puzzleId), tryOf(a)])),
    };
  });
  const times = [p.startedAt, ...list(p.cycles).flatMap((c) => [c.startedAt, c.completedAt]), ...attempts.map((a) => a.completedAt)].filter(Number.isFinite);
  return packProgram({ id: idOf(p.id).replace(/[^\w-]/g, "-").slice(0, 60), title: text(p.setTitle), sets, puzzles, gone: [], status, started: dayOf(p.startedAt), touched: Math.max(0, ...times), cycles });
}

/**
 * Bring over what's in there: { programs, tries, sets, checks }, how much of it was new here, and notes: what couldn't come along, in
 * sentences without the full stop at the end.
 */
export function bringOver(data, { index, store }) {
  const notes = [], name = (t, other) => `“${text(t) || other}”`;
  const shipped = new Map(index.sets.filter((s) => !s.own).map((s) => [s.id, s])), sure = index.sets.every((s) => s.ids);
  const there = new Set(index.sets.flatMap((s) => s.ids || []));

  // The sets. It keeps a copy of every set a program was begun with. Those that are here anyway stay behind; the others (the player's own,
  // and some that it had once and has no more) come along. First the ones that were made by hand: there may not be room for them all.
  const setIds = new Map(), own = [];
  for (const s of data.sets) {
    const puzzles = list(s.puzzles).map(fromChessbird).map((p) => ({ ...p, id: idOf(p.id) })), info = shipped.get(s.id), known = info && info.ids ? new Set(info.ids) : null;
    if (info && (!known || puzzles.filter((p) => known.has(p.id)).length * 2 >= puzzles.length)) { setIds.set(s.id, s.id); continue; }
    const id = info ? `${YOURS.id}-${s.id}` : idOf(s.id);
    setIds.set(s.id, id);
    own.push({ id, title: text(s.title), blurb: text(s.description), made: Date.parse(s.createdAt), puzzles, pool: /^pool-/.test(s.id) });
  }
  const sets = Store.read({ sets: own.sort((a, b) => Number(a.pool) - Number(b.pool)) }).sets, kept = store.fitting(sets);
  for (const s of sets) if (kept.includes(s)) for (const p of s.puzzles) there.add(p.id); else notes.push(`There's no room for the set ${name(s.title, "without a name")}`);
  const isHere = (id) => !sure || there.has(id), hasSet = (id) => index.sets.some((s) => s.id === id) || kept.some((s) => s.id === id);
  /** The sets some puzzles are in, for a program whose own set isn't here. */
  const homes = (ids) => { const wanted = new Set(ids); return index.sets.filter((s) => s.ids && s.ids.some((id) => wanted.has(id) && wanted.delete(id))).map((s) => s.id); };

  // The programs, each with how its puzzles went. Only one goes on.
  const attempts = data.attempts.filter((a) => a.solved === true && typeof a.puzzleId === "string" && Number.isFinite(a.completedAt) && a.completedAt > 0);
  const active = data.programs.filter((p) => p.status === "active"), row = data.meta.find((m) => m.key === "activeProgramId");
  const going = row ? active.find((p) => p.id === row.value) : [...active].sort((a, b) => b.startedAt - a.startedAt)[0];
  const programs = [], used = new Set();
  for (const p of data.programs) {
    const puzzles = [...new Set((Array.isArray(p.puzzleOrder) ? p.puzzleOrder : []).filter((x) => typeof x === "string").map(idOf))], here = puzzles.filter(isHere), title = name(p.setTitle, "A program");
    if (!here.length) { notes.push(`${title} couldn't come along: its puzzles aren't here`); continue; }
    if (here.length < puzzles.length) notes.push(`${title} goes on without ${puzzles.length - here.length} of its ${puzzles.length} puzzles, which aren't here`);
    const inIt = new Set(puzzles), mine = attempts.filter((a) => a.programId === p.id && inIt.has(idOf(a.puzzleId))), home = setIds.get(p.setId) || p.setId;
    mine.forEach((a) => used.add(a));
    const status = p.status === "completed" ? "done" : p === going ? "active" : "stopped";
    if (status === "active" && store.program && store.program.id !== p.id) notes.push(`${title} is set aside, because another program is going on here`);
    programs.push({ ...programOf(p, { puzzles, sets: hasSet(home) ? [home] : homes(here), status, attempts: mine }) });
  }

  // Puzzles solved in programs that are no more.
  const tries = {};
  for (const a of attempts) if (!used.has(a) && isHere(idOf(a.puzzleId))) tries[idOf(a.puzzleId)] = (tries[idOf(a.puzzleId)] || "") + packTries([tryOf(a)]);

  const checks = data.assessments.map((c) => ({ c, id: setIds.get(c.setId) || c.setId, items: list(c.items) })).filter(({ id }) => hasSet(id)).map(({ c, id, items }) => ({
    id: String(c.id), ids: [id], title: text(c.setTitle), day: dayOf(c.createdAt), n: items.length || c.sampleSize,
    right: items.length ? items.filter((i) => i.firstTryCorrect === true).length : Math.round(c.firstTryAccuracy * c.sampleSize), ms: c.medianMsToFirstMove, slow: c.slowCount,
  }));

  const news = store.merge({ ...Store.read({ tries: { "": tries }, programs, checks }), sets: kept });
  return { programs: news.programs, tries: news.tries, sets: news.sets, checks: news.checks, notes };
}
