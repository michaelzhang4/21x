// Makes the library of attacking openings (library/attack.json) that the Openings tab teaches, out of what the study in research/ev
// found: for White and for Black, lines to know by heart, from the first move to the end of the book.
//   node tools/build-attack.js [--lines research/ev/results/lines.json] [--positions 100] [--out library/attack.json]
//   then: npm run stamp
//
// The study has a move for some 500 positions of each colour, but the first hundred it would learn bring most of what they all bring.
// So those are kept (its `to learn` says which they are), with the positions on the way to them, and those that nearly everybody's
// answer leads to: so a line doesn't stop just before it wins the queen. Each way he can go from there makes a line. Where two orders
// of moves meet in one position, the rarer one ends there: from then on it's the other line. The first line is the one that brings
// most, the second the one that brings most to somebody who knows the first, and so on (what a move brings: `at once`, times how often
// its position comes up).
//
// A line's key comes from its moves alone. So when the study's figures change and this is run again, the lines that are still the same
// keep the progress you've made on them. His moves that only somebody makes who moves in advance (`blind`), and the study's `tricks`,
// are left to the puzzles. The words come from puzzles/tools/attack-words.js, by the position, whatever way led there, and from
// attack-words.js here; where both have none, they say what can be counted on the board (coach/app/why.js), or there are none.
//
// The file: { name, made, draft?, sets: [{ side, positions, measured?, openings, tree }] }, each set as js/library.js reads it. measured:
// what knowing them all brings, [points in a hundred games, its error], if the study has played it out for that many positions.
// openings: [{ name, moves, often (in a hundred games), brings, error (null: not played out), guess (the part of it that rests on Maia's
// word alone, 0 to 1), idea, real? }].
// real: { all, kept }, what real games against 2150 to 2600s say: [games, points in a hundred of them over what the ratings promise, its
// error] for all who played the opening, and for those of them who then played at least one more of the study's moves, and no other
// (null: nobody).
// In the tree his moves have p (how likely a 2350 is to play them), yours w (why, in words) and f (1: next to no real games with it).
// A line ends with end: { id, no, name, joins? (the id of the line it runs into) }.
import { createHash } from "node:crypto";
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { formatLine, today } from "../js/library.js";
import { Position, WHITE } from "../js/rules.js";
import { buildLine, moveNumber, sanTokens } from "../coach/app/chess.js";
import { whatItDoes } from "../coach/app/why.js";
import { MOVES, OPENINGS } from "../puzzles/tools/attack-words.js";
import { IDEAS, MORE } from "./attack-words.js";

const POSITIONS = 100;
const FORCED = 75; // in a hundred: when so many answer alike, a line goes on after that answer
const START = Position.start();

/** The position after a move. One that can't be played stops the tool. */
function after(pos, uci, path = []) {
  const m = pos.moveFromUci(uci);
  if (!m) throw new Error(`${uci} can't be played after ${formatLine(path) || "the start"}`);
  return pos.play(m);
}
const text = (moves) => moves.join(" ");
const beginsWith = (moves, start) => start.every((m, i) => moves[i] === m);
const round = (x, digits) => Number(x.toFixed(digits));

/**
 * Your positions in a set of the study, each once: Map(position -> { path (the moves that lead there, the way it comes about most
 * often), chance (of that way), uci (your move), node (what the study says of it), replies: [{ uci, odds, key }] }).
 */
function spotsOf(tree) {
  const spots = new Map();
  const visit = (node, pos, path, chance) => {
    if (!node.san) return; // (the set ends there)
    const key = pos.key(), was = spots.get(key), next = after(pos, node.uci, path), replies = [];
    if (was && was.uci !== node.uci) throw new Error(`Two moves for one position: ${formatLine([...path, node.uci])}, but ${formatLine([...was.path, was.uci])}`);
    for (const r of node.replies || []) {
      if (r.blind || !r.then || !r.then.san) continue;
      const way = [...path, node.uci, r.uci], then = after(next, r.uci, way.slice(0, -1));
      replies.push({ uci: r.uci, odds: r.odds, key: then.key() });
      visit(r.then, then, way, chance * r.odds);
    }
    if (!was || was.chance < chance) spots.set(key, { path, chance, uci: node.uci, node, replies });
  };
  if (tree.san) visit(tree, START, [], 1);
  else for (const r of tree.replies) if (r.then) visit(r.then, after(START, r.uci), [r.uci], r.odds);
  return spots;
}

/** What a position brings by its own move, in points in a hundred games with that colour. */
const gainOf = ({ node }) => (node["comes up"] * node["at once"]) / 100;

/** The lines through the first positions to learn: [{ moves, keys (your positions in it), joins (it runs into another line) }], in no order. */
function linesOf(spots, positions) {
  const wanted = new Set([...spots].filter(([, s]) => s.node["to learn"] && s.node["to learn"] <= positions).map(([key]) => key)); // (null: it goes without saying)
  for (const key of wanted) for (const r of spots.get(key).replies) if (r.odds >= FORCED) wanted.add(r.key); // (and so on, from those)
  const kept = new Set(), ways = new Map(); // (ways: the moves to a kept position and yours there -> its key)
  for (const key of wanted) {
    const s = spots.get(key);
    let pos = START;
    s.path.forEach((uci, i) => {
      const key = pos.key(), here = spots.get(key);
      if (here && here.uci === uci) { kept.add(key); ways.set(text(s.path.slice(0, i + 1)), key); }
      pos = after(pos, uci);
    });
    kept.add(pos.key());
    ways.set(text([...s.path, s.uci]), pos.key());
  }
  const all = [...ways.keys()].map((w) => ({ moves: w.split(" "), joins: false }));
  // His other ways into positions that are known by then: with your move there, to show that it's the same one.
  for (const key of kept) {
    const s = spots.get(key);
    for (const r of s.replies) {
      const moves = [...s.path, s.uci, r.uci, kept.has(r.key) && spots.get(r.key).uci];
      if (kept.has(r.key) && !ways.has(text(moves))) all.push({ moves, joins: true });
    }
  }
  const inside = new Set(all.flatMap(({ moves }) => moves.slice(0, -1).map((_, i) => text(moves.slice(0, i + 1)))));
  return all.filter((l) => !inside.has(text(l.moves))).map((l) => {
    const keys = [];
    let pos = START;
    for (const uci of l.moves) { if (kept.has(pos.key())) keys.push(pos.key()); pos = after(pos, uci); }
    return { ...l, keys };
  });
}

/** The lines in the order to learn them: always the one next that adds most to those before it. */
function inOrder(lines, spots) {
  const known = new Set(), rest = [...lines].sort((a, b) => (text(a.moves) < text(b.moves) ? -1 : 1)), out = [];
  while (rest.length) {
    for (const l of rest) l.gain = l.keys.reduce((sum, k) => sum + (known.has(k) ? 0 : gainOf(spots.get(k))), 0);
    const next = rest.reduce((best, l) => (l.gain > best.gain ? l : best));
    rest.splice(rest.indexOf(next), 1);
    for (const k of next.keys) known.add(k);
    out.push(next);
  }
  return out;
}

/** An opening's name, short enough for a line's title: "French: Orthoschnapp Gambit" -> "Orthoschnapp Gambit", "Pirc: 2.e5" -> "Pirc". */
function shortName(name) {
  const [first, second = ""] = name.replace(/(,| with | \().*$/, "").split(": "), short = /^[a-z]/i.test(second) ? second : first;
  return short.charAt(0).toUpperCase() + short.slice(1);
}

/** What can be counted on the board, in words; nothing about pieces that a move "leaves hanging": after a check that isn't sure, as he may have a way to take back. */
function counted(move, side) {
  const words = whatItDoes(move, side) || "";
  return / hanging/.test(words) ? "" : words;
}

/** Something written about moves, by the position and the move: Map("position move" -> it); where there are two, the later one. */
function byPlace(list, movesOf, wordsOf) {
  return new Map(list.map((x) => {
    const sans = sanTokens(movesOf(x)), line = buildLine(START, sans), last = line[line.length - 1];
    if (line.length < sans.length) throw new Error(`${sans[line.length]} can't be played in "${movesOf(x)}"`);
    return [`${last.before.key()} ${last.uci}`, wordsOf(x)];
  }));
}

/** What real games say of an opening: { all, kept } (see the top). */
function realOf({ "all who played it": all, "who then kept to the set for one move or more": kept }, name) {
  if (kept === undefined) throw new Error(`The study doesn't say what those got in real games who went on like it for one move or more: ${name}`);
  return { all, kept };
}

/** One set of the study as a library to learn from, and what there is to say about it: { set, said }. */
function setOf({ side, numbers, openings, tree }, { positions, why, ideas }) {
  const spots = spotsOf(tree), lines = inOrder(linesOf(spots, positions), spots), root = { c: [] }, plain = []; // (plain: moves nobody has written about)
  const known = new Set(lines.flatMap((l) => l.keys)), id = (moves) => `a${createHash("sha256").update(text(moves)).digest("hex").slice(0, 8)}`;
  const first = new Map((tree.replies || []).map((r) => [r.uci, r.odds])); // (as Black: how likely his first moves are)

  const parts = openings.map((o) => {
    const own = [...spots.values()].filter((s) => beginsWith([...s.path, s.uci], o.moves)), sum = (list) => list.reduce((n, s) => n + gainOf(s), 0), all = sum(own);
    let pos = START, idea = "";
    for (const uci of o.moves) { idea = ideas.get(`${pos.key()} ${uci}`) || idea; pos = after(pos, uci); }
    return {
      name: o.name || formatLine(o.moves), moves: o.moves, often: round(o["comes up"], 1), brings: round(o.brings, 1), error: o.error === null || o.error === undefined ? null : round(o.error, 1),
      guess: all > 0 ? round(Math.min(1, Math.max(0, sum(own.filter((s) => s.node["maia only"])) / all)), 2) : 0, idea,
      ...(o["real games"] ? { real: realOf(o["real games"], o.name || formatLine(o.moves)) } : {}),
    };
  }).sort((a, b) => b.often * b.brings - a.often * a.brings);
  const openingOf = (moves) => parts.filter((o) => beginsWith(moves, o.moves)).sort((a, b) => b.moves.length - a.moves.length)[0];

  lines.forEach((l, i) => {
    let node = root, pos = START, from = null; // from: your last position before his move
    for (const uci of l.moves) {
      const key = pos.key(), mine = (pos.turn === WHITE) === (side === "w"), move = buildLine(pos, [{ uci }])[0];
      let next = node.c.find((c) => c.m === uci);
      if (!next) {
        const own = why.get(`${key} ${uci}`), words = own || counted(move, pos.turn);
        next = mine ? { m: uci, ...(words ? { w: words } : {}), ...(spots.get(key).node["maia only"] ? { f: 1 } : {}), c: [] }
          : { m: uci, p: round((from ? from.replies.find((r) => r.uci === uci).odds : first.get(uci)) / 100, 4), c: [] };
        node.c.push(next);
        if (mine && !own) plain.push(`${moveNumber(pos)}${move.san} in #${i + 1}`);
      }
      if (mine) from = spots.get(key);
      node = next;
      pos = move.pos;
    }
    const o = openingOf(l.moves);
    node.end = { id: id(l.moves), no: i + 1, name: `${o ? shortName(o.name) : formatLine(l.moves, 0, 2)} #${i + 1}` };
  });
  for (const l of lines) { // A line that runs into others goes on as the first of them.
    if (!l.joins) continue;
    const last = l.keys[l.keys.length - 1], on = lines.find((x) => x !== l && !x.joins && x.keys.includes(last));
    if (on) l.moves.reduce((node, uci) => node.c.find((c) => c.m === uci), root).end.joins = id(on.moves);
  }
  const tidy = (node) => { node.c.sort((a, b) => (b.p || 0) - (a.p || 0)); node.c.forEach(tidy); if (!node.c.length) delete node.c; };
  tidy(root);
  if (new Set(lines.map((l) => id(l.moves))).size < lines.length) throw new Error("Two lines have the same key");

  const measured = numbers && numbers[positions] && numbers[positions]["gain on average"];
  const total = [...known].reduce((n, k) => n + gainOf(spots.get(k)), 0), five = lines.slice(0, 5).reduce((n, l) => n + l.gain, 0);
  const said = [`${side === "w" ? "White" : "Black"}: ${lines.length} lines, ${known.size} positions, ${round(lines.reduce((n, l) => n + Math.ceil(l.moves.length / 2), 0) / lines.length, 1)} moves each; the first five have ${Math.round((100 * five) / total)}% of what they bring${
    measured ? `, ${measured[0]} +- ${measured[1]} points in a hundred games` : " (not played out yet)"}`,
  ...parts.map((o) => `  ${o.name}: ${lines.filter((l) => openingOf(l.moves) === o).length} lines, comes up in ${o.often}, brings ${o.brings}${o.error === null ? "" : ` +- ${o.error}`}`),
  ...(plain.length ? [`  no words of their own: ${plain.join(", ")}`] : [])];
  return { set: { side, positions: known.size, ...(measured ? { measured } : {}), openings: parts, tree: root }, said };
}

/** The whole file, out of the study's lines: { library, said }. words, ideas: as MOVES and OPENINGS in the puzzles' attack-words.js. */
export function attackLibrary(study, { positions = POSITIONS, words = [...MORE, ...MOVES], ideas = [...OPENINGS, ...IDEAS], made = today() } = {}) {
  const why = byPlace(words, ([moves]) => moves, ([, w]) => w), all = { positions, why, ideas: byPlace(ideas, (o) => o.moves, (o) => o.idea) };
  const sets = study.sets.map((s) => setOf(s, all));
  return {
    library: { name: "Attacking openings", made, ...(study.draft ? { draft: true } : {}), sets: sets.map((s) => s.set) },
    said: [...(study.draft ? ["These lines are a draft: run this again when the study's final ones are there."] : []), ...sets.flatMap((s) => s.said)],
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const { values } = parseArgs({ options: { lines: { type: "string" }, positions: { type: "string" }, out: { type: "string" } } });
  const out = resolve(values.out ?? join(root, "library", "attack.json"));
  const { library, said } = attackLibrary(JSON.parse(readFileSync(values.lines ?? join(root, "research", "ev", "results", "lines.json"), "utf8")), { positions: Number(values.positions ?? POSITIONS) });
  writeFileSync(out, `${JSON.stringify(library)}\n`);
  console.log([...said, `${out} written. Now: npm run stamp`].join("\n"));
}
