// Analysis: scores and move verdicts, and the Stockfish wrapper with the real engine (the browser's
// stockfish.js, run by Node in a child process standing in for the Web Worker).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Stockfish, STOCKFISH_URL, toWhite, formatScore, winPercent, judge } from "../js/analysis.js";

test("scores from White's view and as text", () => {
  assert.deepEqual(toWhite({ cp: 35 }, true), { cp: -35 });
  assert.deepEqual(toWhite({ mate: 3 }, true), { mate: -3 });
  assert.deepEqual(toWhite({ cp: 35 }, false), { cp: 35 });
  assert.equal(formatScore({ cp: 44 }), "+0.4");
  assert.equal(formatScore({ cp: -120 }), "−1.2");
  assert.equal(formatScore({ cp: 0 }), "0.0");
  assert.equal(formatScore({ cp: 1530 }), "+15");
  assert.equal(formatScore({ mate: 3 }), "#3");
  assert.equal(formatScore({ mate: -5 }), "#−5");
});

test("verdicts follow the drop in the mover's winning chances", () => {
  assert.equal(Math.round(winPercent({ cp: 0 })), 50);
  assert.ok(winPercent({ cp: 300 }) > 75);
  assert.equal(winPercent({ mate: 2 }), 100);
  assert.equal(judge({ cp: 30 }, { cp: 10 }, true), null);
  assert.equal(judge({ cp: 30 }, { cp: -80 }, true), "inaccuracy");
  assert.equal(judge({ cp: 30 }, { cp: -200 }, true), "mistake");
  assert.equal(judge({ cp: 30 }, { cp: -500 }, true), "blunder");
  assert.equal(judge({ cp: 30 }, { cp: 500 }, false), "blunder"); // Black's move let White win
  assert.equal(judge({ mate: -3 }, { cp: 200 }, false), "blunder"); // Black had a mate and lost it
  assert.equal(judge({ cp: 900 }, { cp: 700 }, true), null);      // still winning easily
});

/** stockfish.js as a Web Worker would run it, in a Node child process. */
function nodeWorker(url) {
  const proc = spawn(process.execPath, [fileURLToPath(url)], { stdio: ["pipe", "pipe", "inherit"] });
  const w = { onmessage: null, onerror: null, postMessage: (cmd) => proc.stdin.write(cmd + "\n"), proc };
  let buf = "";
  proc.stdout.setEncoding("utf8");
  proc.stdout.on("data", (d) => {
    buf += d;
    for (let i; (i = buf.indexOf("\n")) >= 0;) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line && w.onmessage) w.onmessage({ data: line });
    }
  });
  return w;
}

test("the shipped Stockfish is the small single-threaded build", () => {
  const wasm = fileURLToPath(STOCKFISH_URL.replace(/\.js$/, ".wasm"));
  assert.ok(existsSync(wasm));
  assert.ok(statSync(wasm).size < 5e6, "the lite build: under 5 MB");
});

test("Stockfish finds a mate in one and a quiet best move", async () => {
  let worker;
  const sf = new Stockfish(STOCKFISH_URL, (u) => (worker = nodeWorker(u)));
  try {
    // 1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? : 4.Qxf7#
    const mate = await sf.analyse(["e2e4", "e7e5", "f1c4", "b8c6", "d1h5", "g8f6"], { depth: 8 });
    assert.equal(mate.best, "h5f7");
    assert.deepEqual(mate.score, { mate: 1 });
    // Queued searches run one after the other.
    const [a, b] = await Promise.all([sf.analyse([], { depth: 8 }), sf.analyse(["e2e4"], { depth: 8 })]);
    assert.ok(a.best && "cp" in a.score && Math.abs(a.score.cp) < 100, JSON.stringify(a));
    assert.ok(b.best && b.depth >= 8, JSON.stringify(b));
    // The best three moves, best first; and back to one.
    const three = await sf.analyse(["e2e4", "e7e5", "f1c4", "b8c6", "d1h5", "g8f6"], { depth: 8, multipv: 3 });
    assert.equal(three.lines.length, 3);
    assert.deepEqual(three.lines[0], { uci: "h5f7", score: { mate: 1 }, depth: three.lines[0].depth });
    assert.equal(new Set(three.lines.map((l) => l.uci)).size, 3);
    const one = await sf.analyse(["e2e4"], { depth: 8 });
    assert.equal(one.lines.length, 1);
  } finally {
    if (worker) worker.proc.kill();
  }
});

test("Stockfish searches any position with whole lines; a newer search ends the one before, and analyses take turns with it", async () => {
  let worker;
  const sf = new Stockfish(STOCKFISH_URL, (u) => (worker = nodeWorker(u)));
  const DRAGON = "r1bqk2r/pp1pppbp/2n2np1/8/3NP3/2N1B3/PPP2PPP/R2QKB1R w KQkq - 5 7";
  try {
    const heard = [];
    const r = await sf.search({ fen: DRAGON, moves: ["f1c4"], depth: 8, multipv: 3, onInfo: (x) => heard.push(x) });
    assert.equal(r.lines.length, 3);
    for (const l of r.lines) assert.ok(l.uci === l.pv[0] && Number.isInteger(l.cp) && l.depth > 0, JSON.stringify(l));
    assert.ok(heard.length > 1 && heard.at(-1).depth >= heard[0].depth, "it's heard as it deepens");
    // A newer search ends the one that's running, and one that's still waiting isn't begun.
    const long = sf.search({ fen: DRAGON, depth: 60, movetime: 60000, onInfo: () => { started(); } });
    let started;
    await new Promise((go) => { started = go; });
    const waiting = sf.search({ fen: DRAGON, depth: 60, movetime: 60000 });
    const mate = sf.search({ fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", depth: 8, multipv: 1 });
    const one = sf.analyse(["e2e4"], { depth: 8 }); // (the app's kind: it isn't ended, and it goes back to one line)
    assert.ok((await long).lines.length >= 1, "what it had");
    assert.equal(await waiting, null);
    assert.deepEqual([(await mate).lines.length, (await mate).lines[0].uci, (await mate).lines[0].mate], [1, "a1a8", 1]);
    assert.equal((await one).lines.length, 1);
    // rest: the search that's running ends, and what was asked for after it goes on.
    const last = sf.search({ fen: DRAGON, depth: 60, movetime: 60000, onInfo: () => sf.rest() });
    assert.ok(await last);
    assert.equal((await sf.analyse([], { depth: 6 })).depth, 6);
  } finally {
    if (worker) worker.proc.kill();
  }
});
