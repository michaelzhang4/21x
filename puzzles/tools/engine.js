// Stockfish for the tools that make the sets: the app's own (vendor/stockfish/, WebAssembly, one thread each), in several
// processes at once, at below-normal priority so that the PC stays free for other things. What it finds is written to a
// file in puzzles/tools/cache/ as it comes, so a run can be stopped at any time and goes on from there the next time.
//
//   const engines = new Engines({ workers: 4, cache: "lessons" });           // the cache file's name, one for each tool
//   const { lines } = await engines.analyse(fen, { depth: 18, multipv: 2 }); // ask as many at once as you like: they queue up
//   await engines.close();
//
// lines: the best `multipv` moves, best first, each { uci, pv: [uci], cp, mate, win }. All scores are from the side to move:
// cp in centipawns, a mate as +/-(100000 - moves) as in the lessons (so cp can always be compared), mate the moves to it
// (negative: it's you who's mated; null without one), win the winning chances, 0-100. No legal move: no lines.
//
// The same position with the same settings always gives the same answer, whatever was searched before: the engine forgets
// everything between two searches. A process that dies or goes silent is replaced, and its position searched again.
import { spawn } from "node:child_process";
import { constants, setPriority } from "node:os";
import { fileURLToPath } from "node:url";
import { position } from "../../coach/app/chess.js";
import { chances } from "../../coach/app/grade.js";
import { Kept } from "./cache.js";

const STOCKFISH = fileURLToPath(new URL("../../vendor/stockfish/stockfish-19-lite-single.js", import.meta.url));
const TRIES = 3; // for one position, each with a new process after the first

/** How many engines a tool is told to use on the command line: --engines=1 when the PC is busy, --engines=0 for only what's known already. */
export function enginesAsked(args = process.argv, usual = 4) {
  const asked = args.find((a) => a.startsWith("--engines=")), many = asked ? Number(asked.slice("--engines=".length) || NaN) : usual;
  if (!Number.isInteger(many) || many < 0) throw new Error(`Not a number of engines: ${asked}`);
  return many;
}

export class Engines {
  /**
   * workers: how many processes. 0: none, only what's known already; asking for anything else fails, and the error has `unknown`.
   * silence: how long (ms) a search may go without a word before it counts as hanging. It's long because on a PC that's busy with
   * other things these processes hardly get a turn: what takes five seconds otherwise has taken more than three minutes.
   * For the tests: script, folder, and low (whether it runs at below-normal priority).
   */
  constructor({ workers = 4, cache = "", hash = 64, silence = 1800000, script = STOCKFISH, folder, low = true } = {}) {
    Object.assign(this, { hash, silence, script, low });
    this.found = new Kept(cache, folder); // what's known: position and settings -> { depth, lines: [[moves, score]] }
    this.asked = new Map();               // what's being searched: the same name -> its promise
    this.queue = [];
    this.workers = Array.from({ length: workers }, () => ({ engine: null, job: null }));
    this.searched = 0; // how many positions this run has searched
  }

  /**
   * The best `multipv` moves in a position, searched to `depth`; `nodes` can end it earlier (that's a limit on the time which
   * gives the same answer on any PC). only: just these moves (UCI). Resolves to { depth, lines }; see the top of this file.
   */
  async analyse(fen, { depth = 18, multipv = 2, nodes = 0, only = [] } = {}) {
    const pos = position(fen);
    if (!pos) throw new Error(`Not a position: ${fen}`);
    const legal = pos.legalMoves().length;
    if (!legal) return { depth: 0, lines: [] };
    const name = [pos.key(), `d${depth}`, `m${multipv}`, nodes && `n${nodes}`, only.length && [...only].sort().join("+")].filter(Boolean).join(" ");
    if (!this.found.has(name) && !this.workers.length) throw Object.assign(new Error(`Not looked at yet: ${name}`), { unknown: true });
    if (!this.found.has(name) && !this.asked.has(name)) {
      const job = { name, fen: `${pos.key()} 0 1`, depth, multipv, nodes, only, want: Math.min(multipv, only.length || legal), tries: 0 };
      this.asked.set(name, new Promise((resolve, reject) => { this.queue.push(Object.assign(job, { resolve, reject })); }));
      this.next();
    }
    if (!this.found.has(name)) await this.asked.get(name);
    const { depth: reached, lines } = this.found.get(name);
    return {
      depth: reached,
      lines: lines.map(([moves, cp]) => ({
        uci: moves.split(" ")[0], pv: moves.split(" "), cp, mate: Math.abs(cp) > 50000 ? Math.sign(cp) * (100000 - Math.abs(cp)) : null, win: chances(cp),
      })),
    };
  }

  /** Give every free process something to do. */
  next() {
    for (const w of this.workers) if (!w.job && this.queue.length) this.run(w, this.queue.shift());
  }

  async run(w, job) {
    w.job = job;
    try {
      w.engine ||= launch(this.script, this);
      this.found.keep(job.name, await w.engine.search(job));
      this.searched++;
      job.resolve();
      this.asked.delete(job.name);
    } catch (err) {
      if (w.engine) w.engine.kill();
      w.engine = null;
      if (this.closed || ++job.tries >= TRIES) {
        job.reject(new Error(`${err.message} (${job.name})`));
        this.asked.delete(job.name);
      } else this.queue.unshift(job);
    }
    w.job = null;
    if (!this.closed) this.next();
  }

  /** Stop the processes. What was still to be searched is dropped. */
  async close() {
    this.closed = true;
    for (const job of this.queue.splice(0)) job.reject(new Error("Closed"));
    await Promise.all(this.workers.map((w) => w.engine && w.engine.kill()));
  }
}

/** One process: { search(job) gives { depth, lines: [[moves, score]] }, kill() }. A search fails if the process dies or goes silent. */
function launch(script, { hash, silence, low }) {
  const proc = spawn(process.execPath, [script], { stdio: ["pipe", "pipe", "ignore"], windowsHide: true });
  if (low) try { setPriority(proc.pid, constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* it has gone already: "exit" says so */ }
  let hear = null, fail = null, rest = "", timer = null, gone = false;
  const over = new Promise((resolve) => proc.once("exit", resolve).once("error", resolve));
  over.then(() => { gone = true; if (fail) fail(new Error("Stockfish stopped")); });
  proc.stdin.on("error", () => {}); // (written to after it died)
  proc.stdout.setEncoding("utf8");
  proc.stdout.on("data", (d) => {
    if (timer) timer.refresh();
    const lines = (rest + d).split(/\r?\n/);
    rest = lines.pop();
    for (const line of lines) if (hear) hear(line);
  });
  // It goes with this process, however that ends (it also goes by itself when nobody writes to it any more).
  const end = () => proc.kill();
  process.once("exit", end);
  over.then(() => process.off("exit", end));
  const say = (...commands) => proc.stdin.write(`${commands.join("\n")}\n`);
  say("uci", `setoption name Hash value ${hash}`);

  return {
    kill() { if (!gone) proc.kill(); return over; },
    search: ({ fen, depth, multipv, nodes, only, want }) => new Promise((resolve, reject) => {
      const lines = [];
      const done = (settle, x) => { clearTimeout(timer); timer = hear = fail = null; settle(x); };
      fail = (err) => done(reject, err);
      if (gone) { fail(new Error("Stockfish stopped")); return; }
      timer = setTimeout(() => fail(new Error("Stockfish went silent")), silence);
      hear = (line) => {
        if (line.startsWith("bestmove")) {
          const best = line.split(/\s+/)[1];
          if (lines.length < want || lines.some((l) => !l) || lines[0].moves.split(" ")[0] !== best) fail(new Error(`Stockfish gave no answer: ${line}`));
          else done(resolve, { depth: Math.min(...lines.map((l) => l.depth)), lines: lines.map((l) => [l.moves, l.cp]) });
          return;
        }
        const s = / score (cp|mate) (-?\d+)/.exec(line), pv = / pv (.+)$/.exec(line);
        if (!line.startsWith("info ") || !s || !pv || /bound/.test(line)) return;
        const n = Number(s[2]);
        lines[Number((/ multipv (\d+)/.exec(line) || [0, 1])[1]) - 1] = {
          moves: pv[1].trim(), cp: s[1] === "cp" ? n : n > 0 ? 100000 - n : -100000 - n, depth: Number((/ depth (\d+)/.exec(line) || [0, 0])[1]),
        };
      };
      say(`setoption name MultiPV value ${multipv}`, "ucinewgame", `position fen ${fen}`,
        `go depth ${depth}${nodes ? ` nodes ${nodes}` : ""}${only.length ? ` searchmoves ${only.join(" ")}` : ""}`);
    }),
  };
}
