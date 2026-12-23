// Text from the lessons as safe HTML, and numbers as words. Everything that comes from the data goes through
// esc() or rich(): nothing in a lesson file can put markup on the page.

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c]);

// Moves and squares in a sentence ("...Nc4", "f4-f5", "a1-h8", "O-O"), so they stand out and can point at the board.
const MOVES = /(^|[^\w&;#.])((?:\d+\.(?:\.\.)?\s?|\.\.\.)?(?:[KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8](?:=[QRBN])?(?:-[a-h][1-8])*|O-O(?:-O)?)[+#]?)(?!\w)/g;

/** Plain text (with **bold**) as HTML; moves and squares carry the squares they name. */
export function rich(text) {
  return esc(text)
    .replace(MOVES, (_, before, move) => {
      const squares = move.match(/[a-h][1-8]/g) || [];
      const at = /-/.test(move) ? squares : squares.slice(-1);
      return `${before}<span class="mv"${at.length ? ` data-sq="${at.join(" ")}"` : ""}>${move}</span>`;
    })
    .replace(/\*\*(.+?)\*\*/gs, "<b>$1</b>")
    .replace(/\n/g, "<br>");
}

/** Text as paragraphs (a blank line starts a new one). */
export const paragraphs = (text) => String(text ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  .map((p) => `<p>${rich(p)}</p>`).join("");

export const bullets = (items, cls = "") => (items && items.length
  ? `<ul${cls ? ` class="${cls}"` : ""}>${items.map((t) => `<li>${rich(t)}</li>`).join("")}</ul>` : "");

/** Only ordinary web links leave the page. */
export function safeUrl(url) {
  try {
    const u = new URL(String(url));
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : "";
  } catch {
    return "";
  }
}
/** The explorer of Lichess gives a master's game as a file to download; this is Lichess's page with it on a board. */
const onBoard = (href) => href.replace(/^https:\/\/explorer\.lichess\.ovh\/masters\/pgn\/(\w{8})$/, "https://lichess.org/import/master/$1/black");

/** A link to another site, or just its text when the address is missing or odd. (`html` is already safe.) */
export function link(url, html) {
  const href = onBoard(safeUrl(url));
  return href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${html}</a>` : `<span>${html}</span>`;
}

/**
 * A guide's text as HTML: **bold**, moves and squares as in rich(), and links, [words](https://...) out to the web or
 * [words](#/lesson/...) to another screen.
 */
export function inline(text) {
  let html = "", at = 0;
  for (const m of String(text ?? "").matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    const label = rich(m[1]);
    html += rich(text.slice(at, m.index)) + (m[2].startsWith("#/") ? `<a href="${esc(m[2])}">${label}</a>` : link(m[2], label));
    at = m.index + m[0].length;
  }
  return html + rich(String(text ?? "").slice(at));
}

export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;

export const isNumber = (x) => typeof x === "number" && Number.isFinite(x);
/** A share (0-1) as a percentage: "31%", "<1%". */
export const share = (p) => (!isNumber(p) ? "" : p <= 0 ? "0%" : p < 0.01 ? "<1%" : `${Math.round(p * 100)}%`);
export const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ",");

/** How often a position comes up, from its share of games: "about 1 game in 6". */
export function howOften(reach) {
  if (!isNumber(reach) || reach <= 0) return "";
  if (reach >= 0.9) return "nearly every game";
  if (reach >= 0.6) return "most games";
  if (reach >= 0.4) return "about every other game";
  const n = Math.round(1 / reach);
  return n > 200 ? "very rarely" : `about 1 game in ${n}`;
}
