// How often does the app's Maia (js/maia3.js with model/maia3-5m.bin) predict the move a human
// actually played? Reads Lichess PGN (e.g. from https://database.lichess.org, CC0) and reports
// top-1 move-matching accuracy over rated blitz and rapid games.
//
//   node tools/eval-accuracy.js games.pgn [max games, default 30]
//
// Each move is predicted from the position, the 7 before it and both players' ratings, as in play.
import { readFileSync } from "node:fs";
import { BLACK, Position, START_FEN, moveToUci } from "../js/rules.js";
import { loadModel } from "../js/maia3.js";

const [pgnPath, maxArg] = process.argv.slice(2);
if (!pgnPath) { console.error("usage: node tools/eval-accuracy.js games.pgn [max games]"); process.exit(1); }
const maxGames = Number(maxArg) || 30;

const file = readFileSync(new URL("../model/maia3-5m.bin", import.meta.url));
const model = loadModel(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));

function* games(text) {
  for (const block of text.split(/\r?\n\r?\n(?=\[Event )/)) {
    const headers = Object.fromEntries([...block.matchAll(/^\[(\w+) "([^"]*)"\]/gm)].map((m) => [m[1], m[2]]));
    const body = block.replace(/^\[.*\]\s*$/gm, "").replace(/\{[^}]*\}/g, " ").replace(/\([^)]*\)/g, " ")
      .replace(/\$\d+/g, " ").replace(/\d+\.(\.\.)?/g, " ");
    const sans = body.split(/\s+/).filter((t) => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t));
    yield { headers, sans };
  }
}

let n = 0, hits = 0, used = 0, nll = 0;
const t0 = Date.now();
for (const { headers: h, sans } of games(readFileSync(pgnPath, "utf8"))) {
  if (used >= maxGames) break;
  if (!/Rated (Blitz|Rapid) game/.test(h.Event || "") || h.FEN || sans.length < 20) continue;
  const we = Number(h.WhiteElo), be = Number(h.BlackElo);
  if (!we || !be) continue;
  used++;
  let pos = Position.fromFEN(START_FEN);
  const positions = [pos];
  for (const san of sans) {
    const clean = san.replace(/[!?+#]+$/, "");
    const legal = pos.legalMoves();
    const move = legal.find((m) => pos.san(m).replace(/[+#]$/, "") === clean);
    if (!move) { console.error(`can't read ${san} in ${h.Site}`); break; }
    const frames = positions.slice(-8).map((p) => ({ board: p.board, blackToMove: p.turn === BLACK }));
    const ucis = legal.map(moveToUci);
    const self = pos.turn === BLACK ? be : we, oppo = pos.turn === BLACK ? we : be;
    const { moves } = model.predict(frames, ucis, self, oppo);
    const played = ucis[legal.indexOf(move)];
    hits += moves[0].uci === played ? 1 : 0;
    nll -= Math.log(moves.find((m) => m.uci === played).p);
    n++;
    pos = pos.play(move);
    positions.push(pos);
  }
  process.stderr.write(`\r${used} games, ${n} moves, ${(100 * hits / n).toFixed(2)}% so far`);
}
process.stderr.write("\n");
console.log(`${used} games, ${n} moves: top-1 accuracy ${(100 * hits / n).toFixed(2)}%, mean log-loss ${(nll / n).toFixed(4)} ` +
  `(${((Date.now() - t0) / n).toFixed(0)} ms per move)`);
