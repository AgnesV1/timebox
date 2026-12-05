// 手机上从屏幕左边缘往右拖 = 回 Today（她 2026-12-04 要「更像手机 App」：从主屏幕图标打开的苦昼短没有浏览器的返回手势）。
// 只在 Today 以外的页上：手指从左边 20px 以内按下、往右拖，整页（#main）跟着手指走；
// 松手时拖过 80px（窄屏是宽度的四分之一）或者往右甩得快 = 回去：先滑出屏幕，再换到 Today（回来的那下是 js/motion.js 的 pop）；不够就弹回原位。
// 从 Mindmap 画布、输入框、备餐的 Big buys 上开始的不算；弹层、记账开着时不算。整页重画时 js/main.js 的 draw 把 #main 的位移清掉

import { REDUCE } from "../calm.js";

export const EDGE = 20;
const SKIP = ".mm-view, .restock-gear, input, textarea, select, [contenteditable]";

// 拖了 dx（px）、松手时的速度 v（px/ms）、屏幕宽 w：够不够回去
export function backDone(dx, v, w) {
  return dx > Math.min(80, w / 4) || (v > 0.5 && dx > 24);
}

export function initSwipeBack({ isPhone, onSub, blocked, back }) {
  let g = null;
  const main = document.getElementById("main");
  const reset = () => { main.style.transform = ""; main.style.transition = ""; document.body.classList.remove("swiping"); };

  addEventListener("touchstart", (e) => {
    g = null;
    if (e.touches.length !== 1 || !isPhone() || !onSub() || blocked()) return;
    const t = e.touches[0];
    if (t.clientX > EDGE || e.target.closest?.(SKIP)) return;
    g = { x: t.clientX, y: t.clientY, on: false, last: [t.clientX, performance.now()], v: 0 };
  }, { passive: true });

  addEventListener("touchmove", (e) => {
    if (!g) return;
    const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { g = null; return; }   // 先往上下走的：是在滚页面
      if (dx < 8) return;
      g.on = true;
      main.style.transition = "none";
      document.body.classList.add("swiping");
    }
    const now = performance.now(), [lx, lt] = g.last;
    if (now > lt) g.v = (t.clientX - lx) / (now - lt);
    g.last = [t.clientX, now];
    main.style.transform = "translateX(" + Math.max(0, dx) + "px)";
    if (e.cancelable) e.preventDefault();   // 横着拖的时候页面别跟着上下滚
  }, { passive: false });

  const end = (e) => {
    if (!g) return;
    const was = g;
    g = null;
    if (!was.on) return;
    const x = e.changedTouches?.[0]?.clientX ?? was.last[0], dx = Math.max(0, x - was.x), w = innerWidth;
    if (e.type === "touchend" && backDone(dx, was.v, w)) {
      if (REDUCE.matches) { reset(); back(); return; }
      main.style.transition = "transform .18s cubic-bezier(.22, .9, .28, 1)";
      main.style.transform = "translateX(" + w + "px)";
      setTimeout(() => { document.body.classList.remove("swiping"); back(); }, 170);
      return;
    }
    main.style.transition = "transform .28s cubic-bezier(.22, .9, .28, 1)";
    main.style.transform = "";
    setTimeout(reset, 300);
  };
  addEventListener("touchend", end);
  addEventListener("touchcancel", end);
}
