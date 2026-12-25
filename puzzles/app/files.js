// The puzzles' progress in files: saving it, loading it again (Chessbird's backups too), forgetting it; and what was done in
// Chessbird itself, if it was used in this browser.
import { today } from "../../js/library.js";
import { plural } from "../../coach/app/text.js";
import { bringOver, findChessbird, readChessbird } from "./chessbird.js";
import { readText } from "./parse.js";
import { Store } from "./store.js";
import { puzzlesWord } from "./words.js";

/** Give the player a file. */
export function saveText(app, name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  app.toast("Saved to your downloads");
}

export const saveProgress = (app) => saveText(app, `puzzles-progress-${today()}.json`, app.puzzles.store.exportText());

/** "340 solved puzzles, 2 programs and a set of your own", leaving out what there's none of. */
function inWords({ tries = 0, programs = 0, sets = 0, checks = 0 }) {
  const parts = [[tries, "solved puzzle"], [programs, "Woodpecker program"], [sets, "set of your own", "sets of your own"], [checks, "level check"]].filter(([n]) => n).map((x) => plural(...x));
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0] || "";
}

/** What's kept, in a sentence for the settings. */
export function progressWords({ store }) {
  const { programs, sets } = store, kept = [store.all.size && `${puzzlesWord(store.all.size)} tried`, inWords({ programs: programs.length, sets: sets.length })].filter(Boolean);
  return kept.length ? `${kept.join(", ")}. It's kept in this browser only.` : "Nothing yet. It will be kept in this browser only.";
}

/** Whether a file is a backup of everything, and not a set. */
export const isBackup = (text) => !!(Store.readExport(text) || readChessbird(text));

/** Add what's in a file of ours (data), or was done in Chessbird (bird), to a store: what was new, and notes about what couldn't come along. */
function take(store, { data, bird, index }) {
  if (bird) return bringOver(bird, { index, store });
  const news = store.merge(data);
  return { ...news, notes: news.left ? [`There's no room for ${plural(news.left, "set")} of it`] : [] };
}

/** The same for good, and say so. alone: in the place of what's here, which goes. */
function bring(app, what, alone = false) {
  const p = app.puzzles, { store } = p;
  if (alone) { store.clear({ sets: true }); p.session = null; }
  const news = take(store, alone ? withoutOwn(what) : what);
  if (store.keeping === false) app.warn();
  p.offer = null;
  app.toast([alone ? "What was in the file is what's here now" : `Added: ${inWords(news) || "nothing new"}`, ...news.notes].join(". "), news.notes.length ? 9000 : 5000);
}

/** Without the sets that the player has made here: they go too. */
const withoutOwn = ({ index, ...what }) => ({ ...what, index: index && { ...index, sets: index.sets.filter((s) => !s.own) } });

/** What's here and not in the file: that would go, if the file took its place. */
function onlyHere({ store }, what) {
  const file = new Store(null, { now: store.now });
  take(file, withoutOwn(what));
  const { left, ...more } = file.merge(Store.readExport(store.exportText()));
  return { ...more, sets: more.sets + left };
}

/** Load a file of progress: ours, or a backup of Chessbird. It's added to what's here, or takes its place. Gives whether something came in. */
export async function loadProgress(app, text) {
  const { sets, store } = app.puzzles, data = Store.readExport(text), bird = data ? null : readChessbird(text);
  if (!data && !bird) {
    app.toast(readText(text, { format: "set" }).puzzles.length ? "That's a set of puzzles. You can add it at the bottom of the puzzles' page." : "That file isn't progress from these puzzles, or from Chessbird.", 6000);
    return false;
  }
  const what = { data, bird, index: bird ? await sets.index() : null }, news = take(store.copy(), what), words = inWords(news), goes = inWords(onlyHere(app.puzzles, what));
  if (!words && !goes) { app.toast(news.notes[0] || "That's all here already", 6000); return false; }
  // Two things can be done with it: add it, or put it in the place of what's here. If nothing new would come, or nothing go, there's only one to ask about.
  const only = "Only the file", add = `${bird ? "Bring over what you did in Chessbird" : "Add what's in this file"}: ${words}? Nothing that's here is lost.`;
  const known = `${news.notes.length ? `${news.notes.join(". ")}. The rest` : "All"} of this file is here already, and there's more here. Do you want only what's in the file, as it was then?`;
  const how = !words ? (await app.confirm(known, only)) && "other" : await app.confirm(goes ? `${add} Or have only what's in the file, in the place of what's here.` : add, bird ? "Bring it over" : "Add it", ...(goes ? [only] : []));
  if (!how) return false;
  if (how === "other" && !(await app.confirm(`This isn't in the file, and would be gone: ${goes}. You could save it all to a file first. Put the file in the place of what's here?`, "Put it in place"))) return false;
  bring(app, what, how === "other");
  return true;
}

/** Forget what was done with the puzzles. */
export async function forgetProgress(app) {
  const p = app.puzzles;
  if (!(await app.confirm("Forget everything about the puzzles: how they went, and the Woodpecker programs? Sets of your own stay. You could save it all to a file first.", "Forget it all"))) return false;
  if (p.store.clear() === false) app.warn();
  p.session = null;
  return true;
}

// ---------- Chessbird, in this browser ----------

/** Look, once, whether Chessbird was used here and has something that isn't here yet. Gives whether there's something to offer. */
export async function lookForChessbird(app) {
  const p = app.puzzles;
  if (p.lookedForBird || p.store.choices.noChessbird) return false;
  p.lookedForBird = true;
  const bird = await findChessbird().catch(() => null);
  if (!bird) return false;
  const what = { bird, index: await p.sets.index() }, words = inWords(take(p.store.copy(), what));
  if (words) p.offer = { ...what, words };
  return !!words;
}

/** The offer to bring it over, for the front page ("" when there's none). */
export const offerHtml = ({ puzzles: { offer } }) => (!offer ? "" : `<div class="notice offer"><p>You've used Chessbird in this browser: ${offer.words}. Bring that over?</p>
  <div class="actions"><button type="button" class="primary" data-act="bring">Bring it over</button><button type="button" class="link" data-act="no-bird">No, thanks</button></div></div>`);

/** Their answer to it. Gives whether it was about that. */
export function answerOffer(app, name) {
  const p = app.puzzles;
  if (!p.offer || (name !== "bring" && name !== "no-bird")) return false;
  if (name === "bring") bring(app, p.offer);
  else {
    p.offer = null;
    p.store.choices.noChessbird = true;
    if (p.store.save() === false) app.warn();
  }
  return true;
}
