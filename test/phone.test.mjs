// 手机像 App 的几样手势（2026-12-04）：换页推进推出、左边缘拖回、往下拖关弹层、左右划换天——这里只测「算不算」
import { test } from "node:test";
import assert from "node:assert/strict";
import { pageMove } from "../js/motion.js";
import { backDone } from "../js/ui/swipeback.js";
import { sheetDone } from "../js/ui/modal.js";
import { swipeDir } from "../js/dom.js";

test("pageMove: on the phone, leaving Today pushes and coming back pops; the computer keeps its fade", () => {
  assert.equal(pageMove("today", "settings", true), "push");
  assert.equal(pageMove("settings", "today", true), "pop");
  assert.equal(pageMove("ideas", "mindmap", true), "push", "one sub page to another goes on top");
  assert.equal(pageMove("today", "today", true), "page");
  assert.equal(pageMove("today", "settings", false), "page");
  assert.equal(pageMove("", "today", true), "pop", "first draw has no page before it: harmless");
});

test("backDone: far enough, or a quick flick, goes back to Today", () => {
  assert.equal(backDone(81, 0, 390), true);
  assert.equal(backDone(79, 0.2, 390), false);
  assert.equal(backDone(70, 0, 260), true, "a narrow screen needs a quarter of its width");
  assert.equal(backDone(30, 0.8, 390), true, "flicked");
  assert.equal(backDone(20, 2, 390), false, "too short even when quick");
});

test("sheetDone: dragged down 90px, or flicked down, closes the sheet", () => {
  assert.equal(sheetDone(91, 0), true);
  assert.equal(sheetDone(60, 0.3), false);
  assert.equal(sheetDone(25, 0.9), true);
  assert.equal(sheetDone(-30, 2), false, "dragging up never closes");
});

test("swipeDir: over 50px and at least twice as sideways as up or down", () => {
  assert.equal(swipeDir(-80, 10), "left");
  assert.equal(swipeDir(80, -20), "right");
  assert.equal(swipeDir(45, 0), "");
  assert.equal(swipeDir(-80, 50), "", "too diagonal: probably scrolling");
});
