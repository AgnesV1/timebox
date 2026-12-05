// 弹出层：一次只开一个。点背景、按 Esc 或 × 关掉。
// 焦点：开的时候放进弹层（调用的地方自己把光标放到某一格的，就用它的）；后面的页面 inert（Tab 出不去、读屏也读不到）；
// 关掉以后回到点开它的那个按钮。弹层开着的时候页面整页重画过（比如同步拉下来新数据），那个按钮已经换成新的了：
// 开的时候记一句能重新找到它的选择器（它的 data-act，加上最近的 data-id / data-project / data-goal / data-idea），用它找新的那个；
// 都找不到就放到这一页的第一个标题上，用键盘的人不用从页面最上面重新 Tab

import { REDUCE } from "../calm.js";

let onClose = null, opener = null, openerSel = "";
const BEHIND = [".app", "#dock", "#sun"];
const KEYS = ["data-id", "data-project", "data-goal", "data-idea", "data-date", "data-mode", "data-layer", "data-k", "data-v", "data-w", "data-drag"];
const q = (v) => '"' + String(v).replace(/["\\]/g, "\\$&") + '"';

// { act, own: [[属性, 值]…], up: [属性, 值] | null, cls } → 选择器（纯字符串，测试里直接调）
export function selectorOf({ act = "", own = [], up = null, cls = "" } = {}) {
  let me = (act ? "[data-act=" + q(act) + "]" : "") + own.map(([k, v]) => "[" + k + "=" + q(v) + "]").join("");
  if (!me && cls) me = "." + cls.replace(/[^\w-]/g, "");
  if (!me) return "";
  return (up ? "[" + up[0] + "=" + q(up[1]) + "] " : "") + me;
}
// 一个按钮 → 上面那个描述。cls = false：只靠 class 的不算（整页重画时同一个 class 有好多个，找回来多半是别的）
export function describe(el, { cls = true } = {}) {
  if (!el || el === document.body) return "";
  const own = KEYS.filter((k) => el.hasAttribute(k)).map((k) => [k, el.getAttribute(k)]);
  let up = null;
  for (let p = el.parentElement; p && p !== document.body && !up; p = p.parentElement) { const k = KEYS.find((x) => p.hasAttribute(x)); if (k) up = [k, p.getAttribute(k)]; }
  return selectorOf({ act: el.dataset?.act || "", own, up, cls: cls ? el.classList?.[0] || "" : "" });
}
const usable = (el) => el && el.isConnected && !el.closest("[inert]") && el.getClientRects().length;
const found = (sel) => { try { return [...document.querySelectorAll("#main " + sel + ", #side " + sel + ", #pool " + sel + ", #dock " + sel)].find(usable) || null; } catch { return null; } };
// 整页重画以后把焦点放回同一个按钮（js/main.js）；它没了就算了，不乱跳
export function focusAgain(sel) { found(sel)?.focus({ preventScroll: true }); }
// 焦点放回去：原来那个还在就用它；不在了按选择器找新的；都没有就是这一页的第一个标题
function giveBack(back, sel) {
  let el = usable(back) ? back : null;
  if (!el && sel) el = found(sel);
  if (!el) {
    el = document.querySelector("#main h1, #main h2, #main h3");
    if (el && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  }
  el?.focus({ preventScroll: true });
}

export function openModal(html, { wide = false, close } = {}) {
  const box = document.getElementById("modal");
  if (box.hidden) {
    opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    openerSel = describe(opener);
  }
  box.innerHTML = '<div class="sheet' + (wide ? " wide" : "") + '" role="dialog" aria-modal="true" tabindex="-1">' +
    '<i class="sheet-grab" aria-hidden="true"></i>' +   // 手机上顶上那条把手（往下拖关掉）；电脑上不显示
    '<button class="icon-btn sheet-x" type="button" data-modal-close aria-label="Close"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' + html + "</div>";
  box.hidden = false;
  fitKeyboard();
  document.body.classList.add("modal-open");
  BEHIND.forEach((sel) => document.querySelector(sel)?.setAttribute("inert", ""));
  onClose = close || null;
  const sheet = box.querySelector(".sheet");
  queueMicrotask(() => { if (!box.hidden && !box.contains(document.activeElement)) sheet.focus({ preventScroll: true }); });
  return sheet;
}

export function closeModal() {
  const box = document.getElementById("modal");
  if (box.hidden) return;
  sink(box);
  box.hidden = true;
  box.style.removeProperty("--kb");
  box.style.removeProperty("--vvh");
  box.innerHTML = "";
  document.body.classList.remove("modal-open");
  BEHIND.forEach((sel) => document.querySelector(sel)?.removeAttribute("inert"));
  const fn = onClose, back = opener, sel = openerSel;
  onClose = null;
  opener = null;
  openerSel = "";
  fn?.();
  if (!back && !sel) return;
  giveBack(back, sel);
  // 关掉以后页面可能紧接着又重画一次（下一帧）：焦点掉到 body 上了就再放一次
  requestAnimationFrame(() => requestAnimationFrame(() => { if (document.getElementById("modal").hidden && (document.activeElement === document.body || !document.activeElement)) giveBack(back, sel); }));
}

// 焦点正在弹层里的某个日期框上：这时候把它所在的编辑框整块重画，分段输入（月 / 日 / 年）会跳回第一段、没填完的还会被清掉。
// 各个编辑框重画前先问这一句，是就先不画；它失去焦点后 main.js 补画一次
export const fillingDate = () => { const a = document.activeElement; return a?.type === "date" && Boolean(a.closest("#modal")); };

export function modalSheet() {
  const box = document.getElementById("modal");
  return box.hidden ? null : box.querySelector(".sheet");
}

export function initModal() {
  const box = document.getElementById("modal");
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.closest("[data-modal-close]")) closeModal();
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  initDrag(box);
  window.visualViewport?.addEventListener("resize", fitKeyboard);
  window.visualViewport?.addEventListener("scroll", fitKeyboard);
}

// ---------- 手机：弹层从底下升起（她 2026-12-04 要「更像手机 App」；样子在 css 的 body.phone #modal） ----------
const phone = () => document.body.classList.contains("phone");

// 往下拖了 dy（px）、松手时的速度 v（px/ms）：够不够关掉
export function sheetDone(dy, v) {
  return dy > 90 || (v > 0.6 && dy > 20);
}

// 键盘：贴在底下的弹层会被 iPhone 的键盘盖住。键盘出来时（看得见的那块变矮了）把弹层整个抬到键盘上面、最高也跟着变矮
function fitKeyboard() {
  const box = document.getElementById("modal"), vv = window.visualViewport;
  if (!box || box.hidden || !vv || !phone()) return;
  const kb = Math.max(0, Math.round(document.documentElement.clientHeight - vv.height - vv.offsetTop));
  box.style.setProperty("--kb", kb + "px");
  box.style.setProperty("--vvh", Math.round(vv.height) + "px");
}

// 关掉的时候（点外面、×、Esc、存好了、往下拖）：弹层本身马上关（别的地方关完紧接着可能又开一个），
// 另外照它现在的样子复制一张，从当前位置滑下去、背景淡掉，滑完就删
function sink(box) {
  const sheet = box.querySelector(".sheet");
  if (!sheet || !phone() || REDUCE.matches) return;
  const r = sheet.getBoundingClientRect(), from = sheet.style.transform || "none", top = sheet.scrollTop;
  const ghost = document.createElement("div");
  ghost.className = "sheet-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  ghost.style.background = getComputedStyle(box).backgroundColor;
  const copy = sheet.cloneNode(true);
  copy.removeAttribute("role");
  copy.removeAttribute("tabindex");
  Object.assign(copy.style, { position: "fixed", left: r.left + "px", top: (r.top - (from === "none" ? 0 : parseFloat(from.replace(/[^\d.-]/g, "")) || 0)) + "px", width: r.width + "px", height: r.height + "px", margin: "0", animation: "none" });
  ghost.appendChild(copy);
  document.body.appendChild(ghost);
  copy.scrollTop = top;
  const ease = "cubic-bezier(.22, .9, .28, 1)";
  copy.animate([{ transform: from }, { transform: "translateY(" + (innerHeight - r.top + 40) + "px)" }], { duration: 260, easing: ease, fill: "forwards" });
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" }).finished.then(() => ghost.remove(), () => ghost.remove());
}

// 在把手、标题上往下拖：弹层跟着手指走，松手够了就关（从拖到的位置滑下去），不够弹回去。里面滚动、选字、点按钮不受影响
function initDrag(box) {
  let g = null;
  box.addEventListener("pointerdown", (e) => {
    const sheet = e.target.closest?.(".sheet");
    if (!sheet || !phone() || e.button > 0 || !e.target.closest(".sheet-grab, .sheet-title") || e.target.closest("button, input, select, textarea, a")) return;
    g = { sheet, y: e.clientY, dy: 0, v: 0, last: [e.clientY, performance.now()], id: e.pointerId };
    sheet.style.transition = "none";
    try { sheet.setPointerCapture(e.pointerId); } catch { /* 拿不到就算了，照样能拖 */ }
  });
  box.addEventListener("pointermove", (e) => {
    if (!g || e.pointerId !== g.id) return;
    const now = performance.now(), [ly, lt] = g.last;
    if (now > lt) g.v = (e.clientY - ly) / (now - lt);
    g.last = [e.clientY, now];
    const d = e.clientY - g.y;
    g.dy = d > 0 ? d : d / 6;   // 往上拖只动一点点
    g.sheet.style.transform = "translateY(" + g.dy + "px)";
  });
  const end = (e) => {
    if (!g || e.pointerId !== g.id) return;
    const was = g;
    g = null;
    if (e.type === "pointerup" && sheetDone(was.dy, was.v)) { closeModal(); return; }
    was.sheet.style.transition = "transform .28s cubic-bezier(.22, .9, .28, 1)";
    was.sheet.style.transform = "";
  };
  box.addEventListener("pointerup", end);
  box.addEventListener("pointercancel", end);
}
