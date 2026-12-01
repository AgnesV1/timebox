// 今天页的四象限便签（js/quads.js 算、js/ui/quads.js 画）。2026-11-30 起存在表格的 Settings 里，一张一行 qnote:<id> = { text, q, order, done }，
// 跟着同步走（她要换浏览器、换电脑看到的是同一份）。不用改 Code.gs。
// 打开就一直在那里：过了一天也不变，打过勾的也留着（划掉的样子），自己删才没。
// 页面那边先把样子挪好再来存，这里只管记下来，不叫整页重画（quiet）；删掉的撤销也由页面那边弹。
//
// 以前（2026-10-18 ～ 11-30）只存在这台电脑上（localStorage 的 kuzhouduan-quads），几个浏览器各一份。换过来的办法（她 11-30 说「以我这边的为准」）：
//   · 表格里还没有 qnotes 这一行（定下来用哪份的记号）时，本机有便签的浏览器照旧用本机那份（还能改），四象限顶上一行提示 + 按钮（keepLocalQuads）；
//   · 她在想留的那台点一下 = 这份写进表格、表格里别的 qnote 行删掉、写上 qnotes；
//   · 别的浏览器拉到 qnotes 以后（adoptQuads）把本机那份扔掉，照表格的。
//   前缀不用以前的 quad:：还没更新的旧页面看到 quad: 行会把它搬回本机、从表格里删掉。

import * as Q from "../quads.js";
import { readLocal, writeLocal } from "../dom.js";

const KEY = "kuzhouduan-quads", ROW = "qnote:", MARK = "qnotes";

export default function (core) {
  const { entries, put, drop, change, memo, newId, setting } = core;

  const BLANK = { text: "", q: "do", order: 0, done: false };
  const shortId = () => newId().replace(/-/g, "").slice(0, 10);
  let local = (readLocal(KEY, []) || []).filter((n) => n && n.id);
  const forget = () => { local = []; writeLocal(KEY, []); };

  const decided = () => Boolean(setting(MARK, null));
  const onlyHere = () => !decided() && local.length > 0;   // 还在用本机那份
  const sheet = () => memo("quads", () => {
    const out = [];
    for (const [key, r] of entries("settings")) {
      if (key.startsWith(ROW) && r.value && typeof r.value === "object") out.push({ ...BLANK, ...r.value, id: key.slice(ROW.length), done: Boolean(r.value.done) });
    }
    return out;
  });
  const putRow = (n) => { const { id, ...value } = n; put("settings", { id: ROW + id, key: ROW + id, value }); };

  const quads = () => (onlyHere() ? local : sheet());
  const quadOf = (id) => quads().find((n) => n.id === id) || null;
  const quadBoard = () => Q.board(quads());
  const quadsOnlyHere = () => (onlyHere() ? local.length : 0);

  // 记下来：rows = 改过的几张（整张），gone = 删掉的 id
  function write(rows, gone = []) {
    if (onlyHere()) {
      for (const n of rows) local = local.some((x) => x.id === n.id) ? local.map((x) => (x.id === n.id ? n : x)) : [...local, n];
      local = local.filter((x) => !gone.includes(x.id));
      writeLocal(KEY, local);
      return;
    }
    change(() => { rows.forEach(putRow); gone.forEach((id) => drop("settings", ROW + id)); }, "", { quiet: true });
  }

  // 排进 q 这一格、在 before 前面；row = 这一张现在的样子（新写的那张还不在里面）
  function placeRow(row, q, before) {
    const rows = [];
    for (const u of Q.place(quadBoard()[q], row.id, before)) {
      if (u.id === row.id) rows.push({ ...row, q, order: u.order });
      else { const n = quadOf(u.id); if (n) rows.push({ ...n, order: u.order }); }
    }
    write(rows);
  }

  // 新写一张，放在这一格最后 → id（没字就不写，返回空）
  function addQuad(q, text) {
    const t = Q.clean(text);
    if (!t) return "";
    const id = shortId();
    placeRow({ ...BLANK, id, text: t }, Q.qOf(q), "");
    return id;
  }

  // 拖到 q 这一格、排在 before 前面（空 = 最后）
  function moveQuad(id, q, before = "") {
    const n = quadOf(id);
    if (n) placeRow(n, Q.qOf(q), before);
  }

  function editQuad(id, text) {
    const n = quadOf(id), t = Q.clean(text);
    if (n && t && t !== n.text) write([{ ...n, text: t }]);
  }

  function doneQuad(id, on) {
    const n = quadOf(id);
    if (n) write([{ ...n, done: Boolean(on) }]);
  }

  // 删 → 删掉的那张（撤销时原样放回去）
  function deleteQuad(id) {
    const n = quadOf(id);
    if (!n) return null;
    write([], [id]);
    return n;
  }
  function restoreQuad(n) {
    if (!n?.id || quadOf(n.id)) return;
    write([n]);
  }

  // 这个浏览器里的那份就是要的：写进表格，表格里别的便签删掉，记下「定了」；别的浏览器拉到以后照这份（adoptQuads）
  function keepLocalQuads() {
    if (!onlyHere()) return false;
    const keep = local;
    change(() => {
      for (const n of sheet()) if (!keep.some((x) => x.id === n.id)) drop("settings", ROW + n.id);
      keep.forEach(putRow);
      put("settings", { id: MARK, key: MARK, value: { at: new Date().toISOString(), n: keep.length } });
    });
    forget();
    return true;
  }

  // 打开页面、从表格拉回来以后各看一次：表格里已经定了用哪份，本机那份就不要了
  function adoptQuads() {
    if (!local.length || !decided()) return false;
    forget();
    return true;
  }

  return { quads, quadOf, quadBoard, quadsOnlyHere, addQuad, moveQuad, editQuad, doneQuad, deleteQuad, restoreQuad, keepLocalQuads, adoptQuads };
}
