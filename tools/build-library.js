// Builds the opening library the trainer uses (library/hyperdragon.json): full games to memorise,
// where White is Maia3-79M at 2500 and Black plays Stockfish's best move.
//
// White branches: at each of its first --branch moves, Maia's three most likely moves each start
// their own game, leaving out any Maia plays less than --min-p of the time (default 1%: at a
// recapture the other two are usually blunders no 2500 player makes); after that it plays its
// single most likely move. Black plays Stockfish's best
// move, except that against everything but 1.d4 and 1.b4 it starts with the Hyperaccelerated
// Dragon set-up, ...c5, ...g6 and ...Bg7 (in that order), whenever Stockfish rates the next set-up
// move within --tolerance centipawns of its best. Every game is played to its end (checkmate or a
// draw by the rules), or to move 100.
//
//   node tools/build-library.js --stockfish path/to/stockfish.exe
//     [--branch 5] [--min-p 0.01] [--nodes 1000000] [--opening-nodes 4000000] [--tolerance 30]
//     [--engines 4] [--threads 2] [--maia-workers 3] [--cache tools/library-cache.json]
//     [--out library/hyperdragon.json]
//   node tools/build-library.js --from-cache [same options]
//     writes the library from the games the cache already has to the end, running no engines
//     (to try the trainer while a build is still going)
//
// Stockfish searches a fixed number of nodes per move (--opening-nodes for Black's first 8 moves,
// which many games share). Every result is saved to the cache file as it arrives, so the build can
// be stopped and run again, and a later build with a larger --branch or another --tolerance reuses
// all of it (the cache keeps the scores of both moves wherever the set-up move was weighed).
// Everything runs at below-normal priority, so other work on the machine comes first.
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { BISHOP, BLACK, BLACK_BIT, PAWN, WHITE, Position, gameResult, moveToUci } from "../js/rules.js";

const ELO = 2500;
const MAX_PLY = 200;
const OPENING_MOVES = 8; // Black's first moves get --opening-nodes, and the set-up is tried in them
const NO_SETUP = ["d2d4", "b2b4"]; // White first moves the set-up isn't played against
// The set-up, in order: [move, its square, the piece that must still be there for it to be due].
const SETUP = [["c7c5", 50, PAWN | BLACK_BIT], ["g7g6", 54, PAWN | BLACK_BIT], ["f8g7", 61, BISHOP | BLACK_BIT]];

function replay(moves) {
  const positions = [Position.start()];
  for (const uci of moves) {
    const pos = positions[positions.length - 1];
    const m = pos.moveFromUci(uci);
    if (!m) throw new Error(`illegal move ${uci} after ${moves.join(" ")}`);
    positions.push(pos.play(m));
  }
  return positions;
}

// ---------- Maia worker thread ----------

async function maiaWorker() {
  const { loadModel } = await import("../js/maia3.js");
  const { readModelFile } = await import("./model-file.js");
  const model = loadModel(readModelFile());
  parentPort.on("message", async ({ id, moves }) => {
    try {
      const positions = replay(moves);
      const pos = positions[positions.length - 1];
      const frames = positions.slice(-8).map((p) => ({ board: p.board, blackToMove: p.turn === BLACK }));
      const { moves: policy } = await model.predict(frames, pos.legalMoves().map(moveToUci), ELO, ELO);
      parentPort.postMessage({ id, top: policy.slice(0, 5).map((m) => [m.uci, Math.round(m.p * 1e4) / 1e4]) });
    } catch (err) {
      parentPort.postMessage({ id, error: String((err && err.stack) || err) });
    }
  });
  parentPort.postMessage({ ready: true });
}

// ---------- Stockfish ----------

class Engine {
  constructor(path, threads, hashMb) {
    this.proc = spawn(path, [], { stdio: ["pipe", "pipe", "inherit"] });
    try { os.setPriority(this.proc.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* not allowed */ }
    this.listener = null;
    let buf = "";
    this.proc.stdout.setEncoding("utf8");
    this.proc.stdout.on("data", (d) => {
      buf += d;
      for (let i; (i = buf.indexOf("\n")) >= 0;) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (this.listener) this.listener(line);
      }
    });
    this.send("uci");
    this.send(`setoption name Threads value ${threads}`);
    this.send(`setoption name Hash value ${hashMb}`);
    this.name = "";
  }

  send(cmd) { this.proc.stdin.write(cmd + "\n"); }

  until(test, onLine) {
    return new Promise((resolve) => {
      this.listener = (line) => {
        if (onLine) onLine(line);
        if (test(line)) { this.listener = null; resolve(line); }
      };
    });
  }

  async ready() {
    const named = this.until((l) => l === "uciok", (l) => { if (l.startsWith("id name ")) this.name = l.slice(8); });
    await named;
    const ok = this.until((l) => l === "readyok");
    this.send("isready");
    await ok;
    return this;
  }

  /** { best, score: { cp } | { mate }, depth } for the side to move after `moves`. */
  async search(moves, nodes, only) {
    let last = null;
    const done = this.until((l) => l.startsWith("bestmove"), (l) => {
      if (l.startsWith("info ") && / score (cp|mate) /.test(l) && !/bound/.test(l) && / pv /.test(l)) last = l;
    });
    this.send(`position startpos${moves.length ? " moves " + moves.join(" ") : ""}`);
    this.send(`go nodes ${nodes}${only ? " searchmoves " + only : ""}`);
    const best = (await done).split(/\s+/)[1];
    if (!last) throw new Error(`no score from Stockfish after ${moves.join(" ")}`);
    const s = last.match(/ score (cp|mate) (-?\d+)/);
    return { best, score: s[1] === "cp" ? { cp: Number(s[2]) } : { mate: Number(s[2]) }, depth: Number(last.match(/ depth (\d+)/)[1]) };
  }

  quit() { try { this.send("quit"); } catch { /* gone */ } }
}

/** A score as one number for comparing (side-to-move's view; mates beyond any centipawns). */
const value = (s) => ("cp" in s ? s.cp : s.mate > 0 ? 100000 - s.mate : -100000 - s.mate);
/** Black's score as White's evaluation: centipawns, or "#n" / "#-n" for mate. */
const whiteEval = (s) => ("cp" in s ? -s.cp : s.mate > 0 ? `#-${s.mate}` : `#${-s.mate}`);
/** A White's-view evaluation as a number for comparing from Black's side. */
const blackValue = (ev) => -value(typeof ev === "number" ? { cp: ev } : { mate: Number(String(ev).slice(1)) });

/**
 * A cached Stockfish entry under a given tolerance. Entries keep both scores whenever a set-up
 * move was weighed against Stockfish's best, so the tolerance can change without searching again.
 */
function decide(e, tol) {
  if (e.setup !== undefined && blackValue(e.e) - blackValue(e.se) <= tol) {
    return { ...e, move: e.setup, e: e.se, best: e.move, be: e.e, setup: undefined, se: undefined };
  }
  if (e.best !== undefined && blackValue(e.be) - blackValue(e.e) > tol) {
    return { ...e, move: e.best, e: e.be, setup: e.move, se: e.e, best: undefined, be: undefined };
  }
  return e;
}

/** The next set-up move if it is due and legal now, else null. */
function setupMove(moves, pos) {
  if (NO_SETUP.includes(moves[0]) || pos.fullmove > OPENING_MOVES) return null;
  for (const [uci, sq, piece] of SETUP) {
    if (pos.board[sq] !== piece) continue; // already played (or that piece has gone)
    return pos.moveFromUci(uci) ? uci : null; // in order: don't jump ahead to a later one
  }
  return null;
}

// ---------- The build ----------

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const m = argv[i].match(/^--([\w-]+)$/);
    if (!m) throw new Error(`unexpected argument ${argv[i]}`);
    out[m[1]] = m[1] === "from-cache" ? true : argv[++i];
  }
  return out;
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const a = parseArgs(process.argv.slice(2));
  const fromCache = !!a["from-cache"];
  if (!a.stockfish && !fromCache) {
    console.error("usage: node tools/build-library.js --stockfish path/to/stockfish [options] (see the top of this file)");
    process.exit(1);
  }
  const BRANCH = Number(a.branch ?? 5);
  const MIN_P = Number(a["min-p"] ?? 0.01);
  const NODES = Number(a.nodes ?? 1e6);
  const OPENING_NODES = Number(a["opening-nodes"] ?? 4e6);
  const TOLERANCE = Number(a.tolerance ?? 30);
  const ENGINES = Number(a.engines ?? 4);
  const THREADS = Number(a.threads ?? 2);
  const MAIA_WORKERS = Number(a["maia-workers"] ?? 3);
  const MAX = Number(a["max-ply"] ?? MAX_PLY);
  const cachePath = a.cache ?? join(root, "tools", "library-cache.json");
  const outPath = a.out ?? join(root, "library", "hyperdragon.json");
  try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* not allowed */ }

  // Cache: Maia's top moves and Stockfish's choice, by the moves that led to the position.
  const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, "utf8")) : { maia: {}, sf: {} };
  let dirty = false;
  const flush = () => {
    if (!dirty) return;
    mkdirSync(dirname(cachePath), { recursive: true });
    writeFileSync(cachePath + ".tmp", JSON.stringify(cache));
    renameSync(cachePath + ".tmp", cachePath);
    dirty = false;
  };
  const sfFor = (key, nodes) => {
    const e = cache.sf[key];
    return e && e.n >= nodes ? decide(e, TOLERANCE) : null;
  };

  const lines = { done: [], maia: [], sf: [] }; // finished games; games waiting on Maia / Stockfish
  let running = 0, maiaRuns = 0, sfRuns = 0, sfNodes = 0;
  const t0 = Date.now();

  /** Play a game on from the cache as far as it goes; queue it where it needs an engine. */
  function advance(line) {
    for (;;) {
      const pos = line.positions[line.positions.length - 1];
      const end = gameResult(line.positions) || (line.moves.length >= MAX ? { result: "*", reason: "move limit" } : null);
      if (end) { lines.done.push({ ...line, end }); return; }
      const key = line.moves.join(" ");
      let uci;
      if (pos.turn === WHITE) {
        const top = cache.maia[key];
        if (!top) { lines.maia.push(line); return; }
        const choices = pos.fullmove <= BRANCH ? top.slice(0, 3) : top.slice(0, 1);
        for (let i = 1; i < choices.length; i++) {
          if (choices[i][1] < MIN_P) continue; // too rare to be worth learning (a game's id keeps Maia's ranks)
          advance(extend({ ...line, ranks: [...line.ranks, i], weight: line.weight * choices[i][1] }, choices[i][0]));
        }
        if (pos.fullmove <= BRANCH) { line.ranks = [...line.ranks, 0]; line.weight *= choices[0][1]; }
        uci = choices[0][0];
      } else {
        const e = sfFor(key, pos.fullmove <= OPENING_MOVES ? OPENING_NODES : NODES);
        if (!e) { lines.sf.push(line); return; }
        uci = e.move;
      }
      line = extend(line, uci);
    }
  }
  function extend(line, uci) {
    const pos = line.positions[line.positions.length - 1];
    return { ...line, moves: [...line.moves, uci], positions: [...line.positions, pos.play(pos.moveFromUci(uci))] };
  }
  /** The most likely waiting game. */
  const takeBest = (queue) => {
    let best = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].weight > queue[best].weight) best = i;
    return queue.splice(best, 1)[0];
  };

  let engineName = cache.engine || "Stockfish";
  if (fromCache) {
    advance({ moves: [], positions: [Position.start()], ranks: [], weight: 1 });
    console.error(`from the cache: ${lines.done.length} games finished, ${lines.maia.length + lines.sf.length} not yet`);
  } else {
    engineName = await build();
  }

  async function build() {
  // Maia workers.
  const maiaIdle = [];
  const maiaJobs = new Map();
  let jobId = 0;
  const workers = await Promise.all(Array.from({ length: MAIA_WORKERS }, () => new Promise((resolve, reject) => {
    const w = new Worker(fileURLToPath(import.meta.url));
    w.once("error", reject);
    w.on("message", (m) => {
      if (m.ready) { maiaIdle.push(w); resolve(w); return; }
      const line = maiaJobs.get(m.id);
      maiaJobs.delete(m.id);
      if (m.error) { console.error(m.error); process.exit(1); }
      cache.maia[line.moves.join(" ")] = m.top;
      dirty = true;
      maiaRuns++;
      running--;
      maiaIdle.push(w);
      advance(line);
      pump();
    });
  })));

  // Stockfish engines.
  const engines = await Promise.all(Array.from({ length: ENGINES }, () => new Engine(a.stockfish, THREADS, 64).ready()));
  const sfIdle = [...engines];
  cache.engine = engines[0].name;

  async function runSf(engine, line) {
    const pos = line.positions[line.positions.length - 1];
    const nodes = pos.fullmove <= OPENING_MOVES ? OPENING_NODES : NODES;
    const r = await engine.search(line.moves, nodes);
    let entry = { move: r.best, e: whiteEval(r.score), d: r.depth };
    const setup = setupMove(line.moves, pos);
    if (setup && setup !== r.best) {
      const s = await engine.search(line.moves, nodes, setup);
      if (value(r.score) - value(s.score) <= TOLERANCE) {
        entry = { move: setup, e: whiteEval(s.score), d: s.depth, best: r.best, be: whiteEval(r.score) };
      } else {
        entry.setup = setup; // too far behind Stockfish's best: noted, not played
        entry.se = whiteEval(s.score);
      }
      sfNodes += nodes;
    }
    sfNodes += nodes;
    cache.sf[line.moves.join(" ")] = { ...entry, n: nodes };
    dirty = true;
    sfRuns++;
    running--;
    sfIdle.push(engine);
    advance(line);
    pump();
  }

  let finished;
  const allDone = new Promise((resolve) => { finished = resolve; });
  function pump() {
    while (maiaIdle.length && lines.maia.length) {
      const line = takeBest(lines.maia), w = maiaIdle.pop(), id = ++jobId;
      maiaJobs.set(id, line);
      running++;
      w.postMessage({ id, moves: line.moves });
    }
    while (sfIdle.length && lines.sf.length) {
      running++;
      runSf(sfIdle.pop(), takeBest(lines.sf)).catch((err) => { console.error(err); process.exit(1); });
    }
    if (!running && !lines.maia.length && !lines.sf.length) finished();
  }

  const report = () => {
    const mins = (Date.now() - t0) / 60000;
    process.stderr.write(`${mins.toFixed(1)} min: ${lines.done.length} games finished, ${lines.maia.length + lines.sf.length + running} in progress; ` +
      `${maiaRuns} Maia and ${sfRuns} Stockfish positions this run (${(sfNodes / 1e6 / Math.max(1e-9, mins * 60)).toFixed(2)} M nodes/s)\n`);
  };
  const timer = setInterval(() => { flush(); report(); }, 30000);
  const stop = () => { flush(); for (const e of engines) e.quit(); process.exit(130); };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);

  console.error(`${cache.engine}, ${ENGINES} engines x ${THREADS} threads; Maia ${ELO} on ${MAIA_WORKERS} workers; branch ${BRANCH}`);
  advance({ moves: [], positions: [Position.start()], ranks: [], weight: 1 });
  pump();
  await allDone;
  clearInterval(timer);
  dirty = true;
  flush();
  report();
  for (const e of engines) e.quit();
  for (const w of workers) w.terminate();
  return cache.engine;
  }

  // The library: the games as a tree, White's alternatives in Maia's order.
  const games = lines.done.sort((x, y) => cmpRanks(x.ranks, y.ranks));
  const tree = { c: [] };
  for (const g of games) {
    let node = tree;
    for (let i = 0; i < g.moves.length; i++) {
      const uci = g.moves[i], key = g.moves.slice(0, i).join(" ");
      let child = node.c && node.c.find((c) => c.m === uci);
      if (!child) {
        if (i % 2 === 0) {
          const top = cache.maia[key];
          child = { m: uci, p: top.find((t) => t[0] === uci)[1] }; // as cached: 4 decimals
        } else {
          const e = decide(cache.sf[key], TOLERANCE);
          child = { m: uci, e: e.e };
          if (e.best !== undefined) { child.best = e.best; child.be = e.be; } // the set-up move, played instead
          if (e.setup !== undefined) { child.setup = e.setup; child.se = e.se; } // the set-up move, too far behind
        }
        (node.c ||= []).push(child);
      }
      node = child;
    }
    node.end = { result: g.end.result, reason: g.end.reason, id: g.ranks.join("") };
  }
  const library = {
    name: "Hyperaccelerated Dragon",
    side: "b",
    made: new Date().toISOString().slice(0, 10),
    white: `Maia3-79M at ${ELO}: its 3 most likely moves at each of White's first ${BRANCH} moves ` +
      `(leaving out any it plays less than ${MIN_P * 100}% of the time), then its most likely move`,
    minP: MIN_P,
    black: `${engineName}, ${NODES / 1e6}M nodes a move (${OPENING_NODES / 1e6}M for the first ${OPENING_MOVES}); ` +
      `...c5, ...g6, ...Bg7 when within ${TOLERANCE / 100} pawns of Stockfish's best (not against 1.d4 or 1.b4)`,
    branch: BRANCH,
    games: games.length,
    tree,
  };
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(library));
  const ends = {};
  for (const g of games) ends[`${g.end.result} ${g.end.reason}`] = (ends[`${g.end.result} ${g.end.reason}`] || 0) + 1;
  console.log(`${outPath}: ${games.length} games, average ${(games.reduce((s, g) => s + g.moves.length, 0) / games.length / 2).toFixed(1)} moves`);
  console.log(Object.entries(ends).map(([k, v]) => `  ${v} x ${k}`).join("\n"));
}

function cmpRanks(x, y) {
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d;
  }
  return 0;
}

if (isMainThread) await main();
else await maiaWorker();
