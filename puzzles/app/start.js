// Starting a session of puzzles from wherever there's a button for it, and what a mixed practice is made of.
import { viewOf } from "./program.js";
import { checkSession, keptSession, missedSession, mixedSession, programSession, setSession } from "./session.js";
import { outOf } from "./words.js";

/** The groups a mixed practice takes its puzzles from to begin with: what the player meets in their games. */
const MIXED = ["openings", "lessons"];

/** Whether a set is in the mix: as chosen, or else by its group. */
export const isMixed = (info, { mixOn = [], mixOff = [] }) => mixOn.includes(info.id) || (!mixOff.includes(info.id) && MIXED.includes(info.group));

/** Put sets in the mix or take them out of it. */
export function mix(choices, infos, on) {
  const ids = infos.map((s) => s.id), without = (list) => (list || []).filter((id) => !ids.includes(id));
  choices.mixOn = on ? [...without(choices.mixOn), ...ids] : without(choices.mixOn);
  choices.mixOff = on ? without(choices.mixOff) : [...without(choices.mixOff), ...ids];
}

/**
 * Do what a button is for when that has to wait for something (the sets, mostly): pressed again meanwhile, it does nothing. begin gives
 * whether it leads to another screen; then it's not to be pressed again until that one is there.
 */
export async function once(app, begin) {
  const p = app.puzzles;
  if (p.busy && p.busy()) return;
  const busy = p.busy = app.wanted();
  let leads = false;
  try { leads = await begin(); } finally { if (!leads && p.busy === busy) p.busy = null; }
}

const NOTHING = {
  mixed: "There's nothing at that level in those sets. Try another level, or more sets.",
  missed: "Nothing to do again: you've got them all right since.",
  set: "You've done all of these.",
  program: "Today's share is done.",
  check: "There's nothing in this set to try.",
};

/** The session they're in the middle of: the one here, or one that's stored (it was left before a reload, or in another tab). Null if there's none. */
export async function going(p) {
  if (p.session && !p.session.over) return p.session;
  return p.store.session ? keptSession(p).catch(() => null) : null;
}

/** Whether to begin another one: not without asking, if they'd lose their place in the one they're in the middle of. "other": they'd rather finish that first. */
async function mayBegin(app) {
  const left = await going(app.puzzles);
  if (!left || !left.losable) return true;
  const { kind, title, score } = left, what = { mixed: "your mixed practice", check: "the level check" }[kind] || `“${title}”`;
  const answer = await app.confirm(`You haven't finished ${what}: ${outOf(score.done + score.skipped, score.total)} done. If you start this now, it ends there.`, "Start this", "Finish that first");
  if (answer === "other") app.puzzles.session = left;
  return answer;
}

/**
 * Start a session and go to it: { kind: "mixed", ids, size, level } (without ids: as chosen on the front page), { kind: "missed",
 * ids }, { kind: "set", id, which, first, shuffled }, { kind: "program", more } or { kind: "check", ids }.
 */
export const startSession = (app, what) => once(app, () => begin(app, what));

async function begin(app, { kind, ...how }) {
  const { sets, store } = app.puzzles, still = app.wanted(), given = { sets, store, ...how }, may = await mayBegin(app);
  if (!may || !still()) return false;
  if (may === "other") { app.go("#/puzzles/solve"); return true; }
  let session = null, said = false;
  const slow = setTimeout(() => { if (still()) { said = true; app.toast("Fetching the puzzles…", 0); } }, 500);
  try {
    if (kind === "mixed") {
      const { choices } = store;
      if (!given.ids) given.ids = (await sets.index()).sets.filter((s) => isMixed(s, choices)).map((s) => s.id);
      session = await mixedSession({ size: choices.size, level: choices.level, ...given });
    } else session = await { missed: missedSession, set: setSession, program: programSession, check: checkSession }[kind](given);
  } catch (err) {
    console.warn(err);
    said = false;
    app.toast("Those puzzles couldn't be loaded. Are you online?", 5000);
    return false;
  } finally {
    clearTimeout(slow);
    if (said) app.toast("");
  }
  if (!still()) return false; // (they've gone somewhere else meanwhile)
  if (!session) {
    const gone = kind === "program" && store.program && viewOf(store.program, store.today).phase === "gone";
    app.toast(gone ? "Its puzzles aren't here any more." : NOTHING[kind], 5000);
    if (kind === "program") app.go(location.hash); // (what's gone has been taken out of it, so it may stand differently)
    return false;
  }
  app.puzzles.session = session;
  app.go("#/puzzles/solve");
  return true;
}
