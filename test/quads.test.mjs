import { test } from "node:test";
import assert from "node:assert/strict";
import * as Q from "../js/quads.js";

console.warn = () => {};   // store 在 node 里存不下来：「Can't save on this device」
const T = "2026-10-18";
const note = (x) => ({ text: x.id, q: "do", order: 0, done: "", ...x });

test("board: four boxes in their own order; ticked ones stay", () => {
  const b = Q.board([
    note({ id: "a", order: 3 }), note({ id: "b", order: 1 }), note({ id: "c", q: "plan" }),
    note({ id: "d", q: "drop", done: true }), note({ id: "f", q: "nope", order: 9 })
  ]);
  assert.deepEqual(Object.keys(b), ["do", "plan", "quick", "drop"]);
  assert.deepEqual(b.do.map((n) => n.id), ["b", "a", "f"], "an unknown box counts as the first one");
  assert.deepEqual(b.plan.map((n) => n.id), ["c"]);
  assert.deepEqual(b.quick, []);
  assert.deepEqual(b.drop.map((n) => n.id), ["d"], "ticked: still there, crossed out");
});

test("place: only the moved note changes, halfway between its neighbours", () => {
  const cells = [note({ id: "a", order: 1024 }), note({ id: "b", order: 2048 }), note({ id: "c", order: 3072 })];
  assert.deepEqual(Q.place(cells, "x", "b"), [{ id: "x", order: 1536 }]);
  assert.deepEqual(Q.place(cells, "x", "a"), [{ id: "x", order: 0 }], "to the front");
  assert.deepEqual(Q.place(cells, "x", ""), [{ id: "x", order: 4096 }], "to the end");
  assert.deepEqual(Q.place(cells, "a", "c"), [{ id: "a", order: 2560 }], "moving inside the same box skips itself");
  assert.deepEqual(Q.place(cells, "x", "gone"), [{ id: "x", order: 4096 }], "a neighbour that's gone: to the end");
  assert.deepEqual(Q.place([], "x", "", 99), [{ id: "x", order: 99 }], "an empty box");
});

test("place: no room left between two notes → the whole box is numbered again", () => {
  const cells = [note({ id: "a", order: 5 }), note({ id: "b", order: 5 }), note({ id: "c", order: 9 })];
  assert.deepEqual(Q.place(cells, "x", "b"), [{ id: "a", order: 1024 }, { id: "x", order: 2048 }, { id: "b", order: 3072 }, { id: "c", order: 4096 }]);
  const tight = [note({ id: "a", order: 1 }), note({ id: "b", order: 1 + Number.EPSILON })];
  assert.equal(Q.place(tight, "x", "b").length, 3);
});

test("clean: one line, trimmed, capped", () => {
  assert.equal(Q.clean("  Pay \n the   rent "), "Pay the rent");
  assert.equal(Q.clean("x".repeat(200)).length, Q.MAX);
  assert.equal(Q.clean(null), "");
});

// ---- 存储：表格的 Settings 里一张一行 qnote:<id>，跟着同步（2026-11-30 起）----

test("store: add, move, edit, tick, remove, put back — one Settings row a note, synced, nothing redraws", async () => {
  const store = await import("../js/store.js?quads");
  let redraws = 0;
  store.subscribe((m) => { if (!m.quiet) redraws++; });
  const ids = (q) => store.quadBoard()[q].map((n) => n.text);

  const a = store.addQuad("do", "Pay the card"), b = store.addQuad("do", "Reply to the landlord"), c = store.addQuad("plan", " Book the dentist ");
  assert.equal(store.addQuad("do", "   "), "", "nothing written: nothing added");
  assert.deepEqual(ids("do"), ["Pay the card", "Reply to the landlord"]);
  assert.deepEqual(ids("plan"), ["Book the dentist"]);
  assert.deepEqual(store.get("settings", "qnote:" + c).value, { text: "Book the dentist", q: "plan", order: store.quadOf(c).order, done: false }, "a row in Settings");
  assert.ok(store.pendingCount() > 0, "and it goes to the sheet");

  store.moveQuad(b, "do", a);
  assert.deepEqual(ids("do"), ["Reply to the landlord", "Pay the card"], "reordered inside the box");
  store.moveQuad(a, "plan", c);
  assert.deepEqual(ids("plan"), ["Pay the card", "Book the dentist"], "into another box, in front of the dentist");
  store.moveQuad(c, "nope");
  assert.deepEqual(ids("do"), ["Reply to the landlord", "Book the dentist"], "an unknown box is the first one");

  store.editQuad(b, "  Text the landlord ");
  assert.equal(store.quadOf(b).text, "Text the landlord");
  store.editQuad(b, "  ");
  assert.equal(store.quadOf(b).text, "Text the landlord", "emptied out: the old words stay");

  store.doneQuad(b, true);
  assert.equal(store.quadOf(b).done, true);
  assert.deepEqual(ids("do"), ["Text the landlord", "Book the dentist"], "ticked: stays in place");

  const gone = store.deleteQuad(c);
  assert.equal(store.quadOf(c), null);
  assert.equal(store.get("settings", "qnote:" + c), null, "gone from Settings");
  store.restoreQuad(gone);
  assert.deepEqual(ids("do"), ["Text the landlord", "Book the dentist"], "put back where it was");

  assert.equal(redraws, 0, "the page moves the notes itself: nothing redraws");
  assert.equal(store.quadsOnlyHere(), 0);
});

test("store: notes that were only in this browser stay until she keeps them; then every other browser follows the sheet", async () => {
  const old = [{ id: "h1", text: "Mine", q: "plan", order: 1, done: false }, { id: "h2", text: "Also mine", q: "do", order: 1, done: true }];
  globalThis.localStorage = { v: { "kuzhouduan-quads": JSON.stringify(old) }, getItem(k) { return this.v[k] ?? null; }, setItem(k, x) { this.v[k] = String(x); }, removeItem(k) { delete this.v[k]; } };
  try {
    const here = await import("../js/store.js?quads-here");
    assert.equal(here.quadsOnlyHere(), 2, "still only in this browser");
    assert.deepEqual(here.quadBoard().plan.map((n) => n.text), ["Mine"]);
    here.editQuad("h1", "Mine, edited");
    assert.equal(JSON.parse(localStorage.getItem("kuzhouduan-quads"))[0].text, "Mine, edited", "edits stay in this browser until she decides");
    here.setSetting("qnote:x9", { text: "Written somewhere else", q: "do", order: 1, done: false });
    assert.equal(here.adoptQuads(), false, "nothing decided yet: keeps its own");
    assert.equal(here.keepLocalQuads(), true);
    assert.equal(here.quadsOnlyHere(), 0);
    assert.deepEqual(here.quads().map((n) => n.text).sort(), ["Also mine", "Mine, edited"], "these win; the other row is dropped");
    assert.equal(here.get("settings", "qnote:x9"), null);
    assert.ok(here.setting("qnotes", null), "decided");
    assert.equal(JSON.parse(localStorage.getItem("kuzhouduan-quads")).length, 0, "this browser's own copy is cleared");

    // 另一个浏览器：本机有一份今天改过的，表格里已经定了 → 扔掉本机那份，照表格的
    localStorage.v = { "kuzhouduan-quads": JSON.stringify([{ id: "o1", text: "Other browser", q: "do", order: 1, done: false }]) };   // 另一台：自己的一份数据
    const other = await import("../js/store.js?quads-other");
    assert.equal(other.quadsOnlyHere(), 1);
    other.setSetting("qnotes", { at: "2026-11-30T10:00:00Z", n: 2 });
    other.setSetting("qnote:h1", { text: "Mine, edited", q: "plan", order: 1, done: false });
    assert.equal(other.adoptQuads(), true);
    assert.deepEqual(other.quads().map((n) => n.text), ["Mine, edited"]);
    assert.equal(JSON.parse(localStorage.getItem("kuzhouduan-quads")).length, 0);
  } finally { delete globalThis.localStorage; }
});
