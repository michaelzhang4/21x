// The evidence behind a question, in words and small tables: what people of each rating play, how their games went
// against what the ratings predict, and model games to look at. Every part can be missing; then it isn't mentioned.
import { RATINGS } from "./course.js";
import { moveName } from "./chess.js";
import { esc, isNumber, link, share, thousands } from "./text.js";

const object = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null);

/** Scores come as 0-1 or 0-100: both as 0-100 (null when there's nothing). */
function scores(...values) {
  const known = values.filter(isNumber);
  const scale = known.length && Math.max(...known) <= 1 ? 100 : 1;
  return values.map((v) => (isNumber(v) ? v * scale : null));
}

const ratingsIn = (...rows) => RATINGS.filter((r) => rows.some((row) => row && isNumber(row[r])));

const table = (head, rows, cls = "") => `<table class="facts ${cls}"><thead><tr><th scope="col">${head[0]}</th>${head.slice(1).map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
  <tbody>${rows.join("")}</tbody></table>`;
const row = (name, cells, cls = "") => `<tr${cls ? ` class="${cls}"` : ""}><th scope="row">${name}</th>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`;

/** A share as a small bar behind its number. */
export const bar = (p) => `<span class="bar" style="--p:${Math.max(0, Math.min(1, p))}">${esc(share(p))}</span>`;

/** How many play it, for one move, as text: "Played by 31% of players at 1800 and 44% at 2500." */
export function playedBy(humans, who = "players") {
  const known = ratingsIn(humans);
  if (!known.length) return "";
  const first = known[0], last = known[known.length - 1];
  if (Math.max(...known.map((r) => humans[r])) < 0.01) return `Hardly anyone plays it.`;
  return first === last ? `Played by ${share(humans[first])} of ${who} at ${first}.`
    : `Played by ${share(humans[first])} of ${who} at ${first} and ${share(humans[last])} at ${last}.`;
}

/**
 * What people play in the question's position. judged: what became of the player's move (see judgeMove), or null.
 */
export function peoplePlay(q, judged) {
  const humans = object(q.evidence.humans) || {};
  const rows = new Map(); // san -> { rating: share }
  const add = (san, r, p) => { if (!rows.has(san)) rows.set(san, {}); rows.get(san)[r] = p; };
  for (const r of RATINGS) {
    const top = object(humans[r]) && Array.isArray(humans[r].top) ? humans[r].top : null;
    if (top) for (const t of top) { if (Array.isArray(t) && typeof t[0] === "string" && isNumber(t[1])) add(t[0], r, t[1]); }
  }
  // The favourites have a row, and always the plans' own moves (few may find them) and the player's.
  const mine = judged && judged.san;
  const named = new Set([mine, ...(q.plans || []).map((p) => p.san)]);
  // The table knows every move at every rating: it fills the gaps, or does the whole job.
  for (const x of Object.values(q.table || {})) {
    if (!object(x) || !object(x.maia) || typeof x.san !== "string") continue;
    for (const r of RATINGS) if (isNumber(x.maia[r]) && (rows.has(x.san) ? rows.get(x.san)[r] === undefined : x.maia[r] >= 0.08 || named.has(x.san))) add(x.san, r, x.maia[r]);
  }
  if (judged && !rows.has(judged.san) && judged.humans) rows.set(judged.san, judged.humans);
  const known = ratingsIn(...rows.values());
  if (!known.length) return "";
  const size = (x) => Math.max(...known.map((r) => x[r] || 0));
  const sanOf = (uci) => { const m = q.pos.moveFromUci(uci); return m ? q.pos.san(m) : ""; };
  const what = (san) => {
    const first = (q.plans || []).findIndex((p) => p.san === san);
    const plan = first >= 0 ? first : (q.plans || []).findIndex((p) => p.also.some((u) => sanOf(u) === san));
    if (plan >= 0) return `plan ${plan + 1}`;
    return (q.mistakes || []).some((m) => m.san === san) ? "mistake" : (q.alsoFine || []).some((m) => m.san === san) ? "also fine"
      : (q.answers || []).some((u) => sanOf(u) === san) ? "the answer" : "";
  };
  const shown = [...rows].sort((a, b) => size(b[1]) - size(a[1])).filter(([san], i) => i < 5 || named.has(san));
  const line = shown.map(([san, x]) => row(
    `<b>${esc(moveName(q.pos, san))}</b>${san === mine ? '<span class="you">you</span>' : ""}<small>${what(san)}</small>`,
    known.map((r) => (x[r] === undefined ? "" : bar(x[r]))), what(san) === "mistake" ? "bad" : ""));
  const likely = known.map((r) => {
    const h = object(humans[r]) || {};
    if (![h.win, h.draw, h.loss].every(isNumber)) return "";
    const sum = h.win + h.draw + h.loss;
    return sum > 0 ? `${Math.round((100 * (h.win + h.draw / 2)) / sum)}%` : "";
  });
  if (likely.some(Boolean)) line.push(row(`<span title="A win counts 1 and a draw a half">Your likely score</span>`, likely, "sum"));
  return table(["Move", ...known], line, "people");
}

const BANDS = [["club", "Online, 1800–2500"], ["strong", "Online, 2300+"], ["masters", "Masters"]];

/** Games counted: how many, what the player's side scored in them, and what their ratings predict. */
function scoreRow(name, n, score, expected) {
  if (!isNumber(n) || n < 1) return "";
  if (n < 10) return row(name, [thousands(n), "too few to say", ""]);
  const [s, e] = scores(score, expected);
  return row(name, [thousands(n), ...[s, e].map((v) => (v === null ? "" : `${Math.round(v)}%`))]);
}
const scoreTable = (what, rows, you) => (rows.some(Boolean) ? table([what, "games", `${you} scored`, "ratings predict"], rows, "games") : "");

/** Real games from the position: { club, strong, masters }, each { n, score, expected }. */
export function realGames(games, you) {
  const g = object(games) || {};
  return scoreTable("Real games", BANDS.map(([band, name]) => { const x = object(g[band]) || {}; return scoreRow(name, x.n, x.score, x.expected); }), you);
}

/** How far the average score of n games can be off by chance, in points (19 times out of 20). */
const chance = (n) => 196 * Math.sqrt(0.2 / n);

/** Games with the same structure where the player's side did this, against those where it didn't. */
export function similarGames(similar, you) {
  const s = object(similar);
  if (!s || !isNumber(s.n_with) || s.n_with < 1) return "";
  const [w, we, o, oe] = scores(s.score_with, s.expected_with, s.score_without, s.expected_without);
  const note = typeof s.note === "string" ? s.note : ""; // the build's own word on it, when it gives one
  let verdict = "";
  if (/too few/.test(note)) verdict = "Too few games to mean anything.";
  else if (s.n_with < 30 && !note) verdict = s.n_with < 10 ? "" : "Only a few games, so take this lightly.";
  else if (isNumber(s.n_without) && s.n_without > 0 && [w, we, o, oe].every((v) => v !== null)) {
    const d = w - we - (o - oe), n = Math.abs(Math.round(d));
    const luck = note ? note === "could be chance" : Math.abs(d) < (isNumber(s.margin) ? s.margin : Math.hypot(chance(s.n_with), chance(s.n_without)));
    verdict = n < 2 ? "Allowing for ratings, it made little difference."
      : `Allowing for ratings, those who did this scored ${n} points ${d > 0 ? "more" : "less"} than those who didn't${luck ? ", which could still be chance" : ""}.`;
  }
  const label = typeof s.label === "string" ? s.label.trim() : "";
  return `<div><h4>In similar positions</h4>${label ? `<p class="small">${esc(label.charAt(0).toUpperCase() + label.slice(1))}</p>` : ""}
    ${scoreTable("", [scoreRow(`<span title="Games where it was carried out, which is easier when things are going well anyway">With this plan</span>`, s.n_with, s.score_with, s.expected_with), scoreRow("Without it", s.n_without, s.score_without, s.expected_without)], you)}
    ${verdict ? `<p class="small">${verdict}</p>` : ""}</div>`;
}

export function modelGames(list, title = "Model games") {
  const rows = (Array.isArray(list) ? list : []).map(object).filter((g) => g && g.white && g.black).slice(0, 5).map((g) => {
    const name = (n, elo) => `${esc(n)}${isNumber(elo) ? ` <small>${Math.round(elo)}</small>` : ""}`;
    const about = [g.event, g.year].filter((x) => x !== undefined && x !== null && x !== "").map(esc).join(", ");
    const result = { "1-0": "White won", "0-1": "Black won", "1/2-1/2": "draw" }[g.result] || esc(g.result);
    return `<li>${link(g.url, `${name(g.white, g.whiteElo)} – ${name(g.black, g.blackElo)}`)}<small>${[about, result].filter(Boolean).join(" · ")}</small></li>`;
  });
  return rows.length ? `<div><h4>${title}</h4><ul class="models">${rows.join("")}</ul></div>` : "";
}

/** Everything known about how a plan does with people. */
export function planEvidence(plan, you) {
  const e = plan.evidence;
  const humans = object(e.humans), practical = object(e.practical);
  const known = ratingsIn(humans, practical);
  const rows = [];
  if (humans && known.length) rows.push(row("Choose this move", known.map((r) => esc(share(humans[r])))));
  if (practical && known.length) {
    const values = scores(...known.map((r) => practical[r]));
    rows.push(row(`<span title="What Maia expects you to score after it against players of this rating: a win counts 1, a draw a half">Your likely score after it</span>`, values.map((v) => (v === null ? "" : `${Math.round(v)}%`))));
  }
  return [
    rows.length ? table(["Players rated", ...known], rows) : "",
    similarGames(e.similar, you), realGames(e.games, you), modelGames(e.model, "Games to look at"),
  ].filter(Boolean).join("");
}

