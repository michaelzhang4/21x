import { test } from "node:test";
import assert from "node:assert/strict";
import { answered, today } from "../schedule.js";
import { PREFIX, Store } from "../store.js";

/** Like localStorage; full: how much it holds. */
function storage(start = {}, { full = Infinity } = {}) {
  const m = new Map(Object.entries(start));
  return {
    m,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (String(v).length > full) throw new Error("QuotaExceededError"); m.set(k, String(v)); },
  };
}
const KEY = `${PREFIX}v1`;
const item = (rating = "got", day = "2026-03-01", extra = {}) => ({ ...answered(null, { rating, day, move: "e7e5", idea: "a plan" }), ch: "maroczy", le: "maroczy-01", kind: "ask", pat: ["knight-c5"], ...extra });

test("what's saved comes back", () => {
  const s = storage(), a = new Store(s);
  a.settings.theme = "green";
  a.items.k = item();
  a.lessons["maroczy-01"] = { step: 3, done: null, last: "2026-03-01" };
  a.game = { fen: null, history: ["e2e4"], moves: [] };
  assert.equal(a.save(), true);
  const b = new Store(s);
  assert.equal(b.settings.theme, "green");
  assert.deepEqual(b.items, a.items);
  assert.deepEqual(b.lessons, a.lessons);
  assert.deepEqual(b.game, a.game);
});

test("it keeps to its own keys and only reads the app's", () => {
  const app = JSON.stringify({ v: 1, settings: { theme: "blue", dots: false, sound: false, style: "top" } });
  const s = storage({ "maia-offline/v1": app });
  const a = new Store(s);
  assert.deepEqual([a.settings.theme, a.settings.dots, a.settings.sound, a.settings.style], ["blue", false, false, "top"], "the app's looks to begin with");
  a.save();
  a.settings.theme = "wood";
  a.save();
  assert.equal(s.m.get("maia-offline/v1"), app);
  assert.ok([...s.m.keys()].every((k) => k === "maia-offline/v1" || k.startsWith("maia-coach/")));
  assert.equal(new Store(s).settings.theme, "wood", "then its own");
});

test("answers in parts or all open, and the plan maps asked for early", () => {
  const s = storage(), a = new Store(s);
  assert.deepEqual([a.settings.full, a.maps], [false, []], "in parts to begin with");
  a.settings.full = true;
  a.maps.push("maroczy");
  a.save();
  assert.deepEqual([new Store(s).settings.full, new Store(s).maps], [true, ["maroczy"]]);
  a.clearProgress();
  assert.deepEqual([new Store(s).settings.full, new Store(s).maps], [true, []]);
  for (const maps of [7, {}, null, "x"]) assert.deepEqual(new Store(storage({ [KEY]: JSON.stringify({ v: 1, maps, settings: { full: "yes" } }) })).maps, []);
  const odd = new Store(storage({ [KEY]: JSON.stringify({ v: 1, maps: ["a", 7, null, "a", "", "b"] }) }));
  assert.deepEqual(odd.maps, ["a", "b"]);
});

test("the sample lessons keep their own progress", () => {
  const s = storage(), a = new Store(s, { sample: true });
  a.items.k = item();
  a.save();
  assert.deepEqual(new Store(s).items, {});
  assert.equal(Object.keys(new Store(s, { sample: true }).items).length, 1);
});

test("damaged data never breaks it", () => {
  for (const text of ["", "{", "null", "[]", "7", '"x"', '{"items":7,"lessons":[],"settings":null,"game":[]}', '{"items":{"k":null,"l":7,"m":{"ch":"a"}}}']) {
    const s = new Store(storage({ [KEY]: text }));
    assert.deepEqual([s.items, s.lessons, s.game], [{}, {}, null], text);
    assert.equal(s.settings.theme, "wood");
    assert.equal(s.save(), true);
  }
});

test("a damaged store is kept aside, and the last good copy is used", () => {
  const good = new Store(storage());
  good.items.k = item();
  good.save();
  const s = storage({ [KEY]: '{"v":1,"items":{"k":{"ch"', [`${KEY}.backup`]: good.storage.m.get(KEY) });
  const a = new Store(s);
  assert.deepEqual(Object.keys(a.items), ["k"]);
  assert.equal(s.m.get(`${KEY}.damaged`), '{"v":1,"items":{"k":{"ch"');
});

test("a copy of the day before is made once a day", () => {
  const s = storage(), a = new Store(s);
  a.items.k = item();
  a.save();
  const old = JSON.parse(s.m.get(KEY));
  s.m.set(KEY, JSON.stringify({ ...old, saved: "2026-01-01" }));
  const b = new Store(s);
  b.items = {};
  b.save();
  assert.deepEqual(Object.keys(JSON.parse(s.m.get(`${KEY}.backup`)).items), ["k"]);
  b.save();
  assert.deepEqual(Object.keys(JSON.parse(s.m.get(`${KEY}.backup`)).items), ["k"], "not written over the same day");
});

test("each field is checked on its own", () => {
  const raw = { items: {
    ok: item(),
    odd: { ...item(), due: "soon", streak: -3, seen: 1.7, pat: [1, "knight-c5", null], log: [{ day: "2026-03-01", rating: "superb" }, { day: "2026-03-01", rating: "got", move: "castle", idea: 7, hints: "x" }] },
    lost: { ch: "a", le: "b" },
  }, lessons: { a: { step: "x", done: "yesterday" }, b: 3 }, settings: { theme: "pink", level: 2100, dots: "yes" } };
  const s = new Store(storage({ [KEY]: JSON.stringify(raw) }));
  assert.deepEqual(Object.keys(s.items), ["ok", "odd"]);
  assert.deepEqual(s.items.ok, raw.items.ok);
  const { odd } = s.items;
  assert.deepEqual([odd.due, odd.streak, odd.seen, odd.pat], ["2026-03-02", 0, 1, ["knight-c5"]]);
  assert.deepEqual(odd.log, [{ day: "2026-03-01", move: null, idea: "", rating: "got", hints: 0 }]);
  assert.deepEqual(s.lessons, { a: { step: 0, done: null, last: today() } });
  assert.deepEqual([s.settings.theme, s.settings.level, s.settings.dots], ["wood", 2100, true]);
});

test("a browser that keeps nothing, or is full", () => {
  const none = new Store(null);
  none.items.k = item();
  assert.equal(none.save(), true);
  const blocked = new Store({ getItem() { throw new Error("denied"); }, setItem() { throw new Error("denied"); } });
  assert.equal(blocked.save(), false);
  const full = new Store(storage({}, { full: 50 }));
  assert.equal(full.save(), false);
});

test("export and import", () => {
  const a = new Store(storage());
  a.items.k = item("missed", "2026-03-01");
  a.items.mine = item("got", "2026-03-01");
  a.lessons.x = { step: 2, done: "2026-03-01", last: "2026-03-01" };
  const text = a.exportText();
  const data = Store.readExport(text);
  assert.deepEqual(data.items, a.items);
  assert.deepEqual(data.lessons, a.lessons);
  for (const bad of ["", "{}", "[]", '{"kind":"opening","version":1}', "x"]) assert.equal(Store.readExport(bad), null);

  const b = new Store(storage());
  b.items.k = item("got", "2026-03-05");
  b.items.mine = item("missed", "2026-02-01");
  b.items.other = item();
  b.lessons.x = { step: 5, done: null, last: "2026-02-01" };
  b.merge(data);
  assert.equal(b.items.k.last, "2026-03-05", "the more recent answer stays");
  assert.equal(b.items.mine.last, "2026-03-01", "or comes in");
  assert.ok(b.items.other);
  assert.deepEqual(b.lessons.x, { step: 5, done: "2026-03-01", last: "2026-03-01" });
  assert.equal(Object.keys(new Store(b.storage).items).length, 3, "and it's saved");
});

test("a file can't bring in anything but progress", () => {
  const data = Store.readExport(JSON.stringify({ kind: "coach-progress", settings: { theme: "blue" }, items: { "__proto__": item(), k: { ...item(), html: "<img>" } }, lessons: null }));
  assert.ok(!("html" in data.items.k));
  assert.equal(Object.getPrototypeOf(data.items), Object.prototype);
  assert.deepEqual(data.lessons, {});
  assert.ok(!("settings" in data));
});

test("forgetting everything keeps the settings", () => {
  const a = new Store(storage());
  a.items.k = item();
  a.settings.theme = "blue";
  a.clearProgress();
  const b = new Store(a.storage);
  assert.deepEqual([b.items, b.lessons, b.game, b.settings.theme], [{}, {}, null, "blue"]);
});
