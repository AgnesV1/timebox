// 计划的 Pool 和每天那一行（她 2026-10-25 定的「所有计划一个逻辑」）：纯计算，不碰存储。
// 计划 = 项目下面的一块（Swimming、IELTS）。它的 Pool 是一项项具体的 todo：Items 表一行一项（名字、分区 module、大概分钟 est、顺序），
// 附加的设置在计划的 rule.items[项 id]：做几次 n（1 = Once，0 = Any）、about N a week、备注、Later、月份（month，计划开了 rule.months 才管用）。
// 步骤（steps）2026-11-05 晚并进了备注（她只勾 task，没用过这么细的），新的不再有；已经排到某天的旧任务里的步骤照旧能勾。
// 某天某计划 = 一行：那天这个计划「没挂项」的任务，整块计时，时间都记在它身上；
// 拖进那天的项 = 挂着 itemId 的任务，只是便条（大概多久、不计时），Done = 这一次做了；有步骤的，步骤在它的 Description 里（`- [ ] 听力 · 35min`）。
// 过了那天还没勾的回 Pool（settle）；勾了一半步骤的，勾了的留在那天（标 Delay），剩下的在 Pool 里接着做，算同一次。

import { addDays, startOfWeek, diffDays } from "./dates.js";
import { parseDur, fmtDur } from "./plantext.js";

export const DEFAULT = { n: 1, perWeek: 0, steps: [], note: "", later: false, month: "" };
export const cfgOf = (plan, itemId) => ({ ...DEFAULT, ...(plan?.rule?.items?.[itemId] || {}) });
export const CONTINUED = "Continued";   // 剩下的步骤已经拖到别的天接着做了：这条 Delay 不再算「回了 Pool 的那次」
export const BACK = "Back to the pool";

const num = (v) => Number(v) || 0;
// 今天页左边那一格、项旁边的大概多久：不到一小时只写数字（30），够一小时写 1h30、3h（她 2026-11-06 定的）；没写是空
export const estText = (m) => { const v = Math.round(num(m)); return v <= 0 ? "" : v < 60 ? String(v) : Math.floor(v / 60) + "h" + (v % 60 ? String(v % 60).padStart(2, "0") : ""); };
// 大概多久，写在项旁边的短样子：30m、2h、1h45；没写是空（Pool、计划编辑框里用，那里分钟旁边还有次数，不写 m 分不清）
export const sizeOf = (m) => { const v = Math.round(num(m)); return v <= 0 ? "" : v < 60 ? v + "m" : Math.floor(v / 60) + "h" + (v % 60 ? String(v % 60).padStart(2, "0") : ""); };
// 拖到某天默认多久（她 2026-11-17 要的：拖进去不用再改时间）：拖的计划看编辑框里的 Default minutes（rule.min）；
// 固定星期几的计划没有这一格，用它排的那几天里第一个有分钟数的
export const planMin = (plan) => { const r = plan?.rule || {}; return plan?.place === "auto" ? num((r.days || []).find((v) => num(v) > 0)) : num(r.min); };
// Pool 里一项拖出去算多久：自己写了就用自己的，没写用计划的默认
export const estOf = (item, plan) => num(item?.est) || planMin(plan);
export const isChore = (t) => String(t?.id || "").startsWith("chore-");
export const isLine = (t) => Boolean(t?.projectId && t.itemId);
export const isRow = (t) => Boolean(t?.projectId) && !t.itemId && !isChore(t);
export const isRoutine = (t) => String(t?.id || "").startsWith("rt:");
export const hasTime = (t) => num(t?.actual) > 0 || Boolean(t?.times);

// ---------- 步骤 ----------

const STEP = /^\s*[-*]\s+\[( |x|X)\]\s+(.*)$/;
// Description → { steps: [{ t, min, done }], rest: 别的字 }
export function stepsOf(desc) {
  const steps = [], rest = [];
  for (const line of String(desc || "").split("\n")) {
    const m = STEP.exec(line);
    if (!m) { rest.push(line); continue; }
    const bits = m[2].split(/\s+·\s+/), min = bits.length > 1 ? parseDur(bits[bits.length - 1]) : null;
    steps.push({ t: (min === null ? bits : bits.slice(0, -1)).join(" · ").trim(), min: min || 0, done: m[1] !== " " });
  }
  return { steps, rest: rest.join("\n").trim() };
}
export function withSteps(rest, steps) {
  const lines = steps.map((s) => "- [" + (s.done ? "x" : " ") + "] " + s.t + (num(s.min) > 0 ? " · " + fmtDur(s.min) : ""));
  return [String(rest || "").trim(), lines.join("\n")].filter(Boolean).join("\n\n");
}
const leftSteps = (t) => stepsOf(t.desc).steps.filter((s) => !s.done);

// ---------- 第几次 ----------
// 每一次的名字就是项的名字，不带号（以前 ×N 的项每一次后面带 #k，她 2026-10-27 说没用）。
// 以前带着的号打开时拿掉（js/store/lists.js 的 adoptLists）：挂着项、名字和项不一样、后面是「 #数字」的，去掉最后那个
export const OLD_NUM = /\s#\d+$/;

// 勾了一半、剩下的回了 Pool、还没接着拖出来的那几次
const carried = (lines) => lines.filter((t) => t.status === "delay" && t.reason !== CONTINUED && leftSteps(t).length);

// 一项的次数：done 做完的；open 排在某天还没勾的；carry 勾了一半回了 Pool 的；left 还能从 Pool 拖几次（含 carry，Any = Infinity）
export function countOf(lines, cfg) {
  const done = lines.filter((t) => t.status === "done").length, open = lines.filter((t) => !t.status).length;
  const carry = carried(lines).map((t) => ({ steps: leftSteps(t), from: t.id }));
  return { n: cfg.n, done, open, carry, left: cfg.n > 0 ? Math.max(0, cfg.n - done - open) : Infinity };
}

// 这一周（d 所在的那周）：做了几次、排了几次（做了的 + 还没勾的）
export function weekOf(lines, d, weekStartsOn = "monday") {
  const a = startOfWeek(d, weekStartsOn), b = addDays(a, 6);
  const wk = lines.filter((t) => t.date >= a && t.date <= b);
  return { done: wk.filter((t) => t.status === "done").length, placed: wk.filter((t) => t.status === "done" || !t.status).length };
}

// ---------- 索引（同一份 ctx 只建一次） ----------

const cache = new WeakMap();
function idx(ctx) {
  let m = cache.get(ctx);
  if (m) return m;
  m = { plans: new Map(), items: new Map(), itemsOf: new Map(), lines: new Map(), byDate: new Map() };
  for (const p of ctx.projects || []) m.plans.set(p.id, p);
  for (const i of ctx.items || []) {
    m.items.set(i.id, i);
    if (!m.itemsOf.has(i.projectId)) m.itemsOf.set(i.projectId, []);
    m.itemsOf.get(i.projectId).push(i);
  }
  for (const t of ctx.tasks || []) {
    if (t.itemId) { if (!m.lines.has(t.itemId)) m.lines.set(t.itemId, []); m.lines.get(t.itemId).push(t); }
    if (!m.byDate.has(t.date)) m.byDate.set(t.date, []);
    m.byDate.get(t.date).push(t);
  }
  cache.set(ctx, m);
  return m;
}
export const linesOf = (ctx, itemId) => idx(ctx).lines.get(itemId) || [];
export const itemsOf = (ctx, planId) => idx(ctx).itemsOf.get(planId) || [];
export const planOf = (ctx, id) => idx(ctx).plans.get(id) || null;

// 一项现在的样子：设置、次数、这周
export function stateOf(ctx, item) {
  const plan = planOf(ctx, item.projectId), cfg = cfgOf(plan, item.id), lines = linesOf(ctx, item.id);
  return { item, plan, cfg, count: countOf(lines, cfg), week: weekOf(lines, ctx.today, ctx.weekStartsOn) };
}

const active = (p) => !p.status || p.status === "active";
const byOrder = (a, b) => num(a.order) - num(b.order);

// Pool：每个在用的计划一组——计划自己（拖了 = 那天空的一行），和它还能拖的项（Later 的、做满了的不列），按分区、顺序排
// 小项目带月份（她 2026-11-05 晚要的）：计划开了 Items have a month（rule.months），一项写了月份（YYYY-MM），
// 就从那个月的前一个月 1 号起才进 Pool——「提前一个月显示在 pool，我排的时候能看到」。开关关了，月份照存但不管用
export function waiting(cfg, plan, today) {
  if (!plan?.rule?.months || !/^\d{4}-\d{2}$/.test(cfg?.month || "")) return false;
  const [y, m] = cfg.month.split("-").map(Number);
  return String(today).slice(0, 7) < (m === 1 ? y - 1 + "-12" : y + "-" + String(m - 1).padStart(2, "0"));
}

// 备注后面接上步骤，一行一个（步骤并进备注时用：粘贴时缩进的那几行、以前存的 steps）；粘贴来的照原文那一行
export const noteWith = (note, steps) => [note, ...(steps || []).map((s) => s.raw || (s.t + (num(s.min) > 0 ? " · " + fmtDur(s.min) : "")))]
  .map((x) => String(x || "").trim()).filter(Boolean).join("\n");

export function pool(ctx) {
  return (ctx.projects || []).filter(active).map((plan) => ({
    plan,
    items: itemsOf(ctx, plan.id).slice().sort(byOrder).map((i) => stateOf(ctx, i)).filter((x) => !x.cfg.later && x.count.left > 0 && !waiting(x.cfg, plan, ctx.today))
  }));
}

// 计划的 Pool 一共：几项、还要几次（Any 不算）、多久（大概分钟 × 还要几次）、Later 几项、还没到月份的几项
export function poolTotals(ctx, plan) {
  let items = 0, times = 0, min = 0, later = 0, waits = 0;
  for (const i of itemsOf(ctx, plan.id)) {
    const s = stateOf(ctx, i);
    if (s.cfg.later) { later++; continue; }
    if (waiting(s.cfg, plan, ctx.today)) { waits++; continue; }
    if (s.count.left <= 0) continue;
    items++;
    if (Number.isFinite(s.count.left)) { times += s.count.left; min += estOf(i, plan) * s.count.left; }
  }
  return { items, times, min, later, waiting: waits };
}

// Projects 页一张计划卡片 / 编辑框头上的数（她 2026-11-22 要的）：
//   spent 一共记了多久；monthDays 这个月做过几天（勾了 Done 或记了时间，同一天算一次）；
//   Pool：total 一共几次（不算 Later、Any，等月份的也算）、done 做完几次、left 还要几次（含等月份的）、waiting 几项等月份、pick 几项 Any 还能挑、later 几项 Later、items 几项；
//   due 截止日（计划的 deadline）、start 开始（计划的 start，没写用最早一条任务那天）、pace 按日子今天该到哪（0–1，有开始和截止才有）、dayN / dayM 第几天 / 一共几天
export function planCard(ctx, plan) {
  const today = ctx.today, ts = (ctx.tasks || []).filter((t) => t.projectId === plan.id);
  const spent = ts.reduce((a, t) => a + num(t.actual), 0), m0 = String(today).slice(0, 8) + "01";
  const monthDays = new Set(ts.filter((t) => t.date >= m0 && t.date <= today && (num(t.actual) > 0 || t.status === "done")).map((t) => t.date)).size;
  let total = 0, done = 0, left = 0, waits = 0, pick = 0, later = 0, items = 0;
  for (const i of itemsOf(ctx, plan.id)) {
    items++;
    const s = stateOf(ctx, i);
    if (s.cfg.later) { later++; continue; }
    const w = waiting(s.cfg, plan, today);
    if (w) waits++;
    if (s.cfg.n > 0) { total += s.cfg.n; done += Math.min(s.count.done, s.cfg.n); left += Math.max(0, s.count.left); }
    else if (!w) pick++;
  }
  const due = /^\d{4}-\d{2}-\d{2}$/.test(plan.deadline || "") ? plan.deadline : "";
  const first = ts.map((t) => t.date).filter(Boolean).sort()[0] || "";
  const start = /^\d{4}-\d{2}-\d{2}$/.test(plan.start || "") ? plan.start : first;
  let pace = null, dayN = 0, dayM = 0;
  if (due && start && due > start) {
    dayM = diffDays(start, due) + 1;
    dayN = Math.min(dayM, Math.max(0, diffDays(start, today) + 1));
    pace = Math.min(1, Math.max(0, diffDays(start, today) / diffDays(start, due)));
  }
  return { spent, monthDays, total, done, left, waiting: waits, pick, later, items, due, start, pace, dayN, dayM };
}

// ---------- 每天那一行 ----------

// 计划那一块的头：那一行，那天下面还有它的项。标不标都行，不算「留下来没做的」
export const isContainer = (ctx, t) => isRow(t) && (idx(ctx).byDate.get(t.date) || []).some((x) => x.projectId === t.projectId && x.itemId);

export const rowOn = (ctx, planId, date) => (idx(ctx).byDate.get(date) || []).filter((t) => t.projectId === planId && isRow(t)).sort(byOrder)[0] || null;
// 新的一行的 ID：pd:<计划>:<日期>:<随机>，每次新建都不一样。
// 以前固定是 pd:<计划>:<日期>：那一行是 generated（改动时间 1），这个 ID 删过一次（拖到别的天、拖回 Pool、过了那天空着被清掉），
// 表格里就有一条比 1 晚的删除记录，之后再拖回这天建的同一个 ID 表格一律不写（见 Code.gs 的 upsert_），本机却当推上去了——
// 别的设备看不到，下次整表重拉本机也没了（她 2026-12-09 说的「健身拖上日历以后老是丢」）
export function rowId(planId, date, taken, rand = () => Math.random().toString(36).slice(2, 8)) {
  let id;
  do id = "pd:" + planId + ":" + date + ":" + rand(); while (taken(id));
  return id;
}

// 一天的任务按计划并起来：[{ plan, row, lines, order }] 或 [{ task, order }]，按最靠前的那条排。
// 同一计划那天有两条没挂项的（旧数据），第一条当那一行，别的照普通任务列
export function dayBlocks(ctx, tasks) {
  const out = [], blocks = new Map();
  for (const t of tasks.slice().sort(byOrder)) {
    const plan = t.projectId ? planOf(ctx, t.projectId) : null;
    if (!plan || isChore(t)) { out.push({ task: t, order: num(t.order) }); continue; }
    let b = blocks.get(plan.id);
    if (!b) { b = { plan, row: null, lines: [], order: num(t.order) }; blocks.set(plan.id, b); out.push(b); }
    if (t.itemId) b.lines.push(t);
    else if (!b.row) b.row = t;
    else out.push({ task: t, order: num(t.order) });
  }
  return out.sort((a, b) => a.order - b.order);
}

// 一天排了多少分钟（日历 Pool 开着时日期后面那个小时数）：dayBlocks 的结果。计划那一块算下面几项加起来（没有项就是那一行自己的分钟，
// 和今天页那一行左边那格一样），别的任务算自己的；Delay、Drop 的不算
const counts = (t) => t.status !== "delay" && t.status !== "drop";
export function dayMin(blocks) {
  return blocks.reduce((a, b) => {
    if (b.task) return a + (counts(b.task) ? num(b.task.est) : 0);
    const live = b.lines.filter(counts);
    return a + (live.length ? live.reduce((s, t) => s + num(t.est), 0) : b.row && counts(b.row) ? num(b.row.est) : 0);
  }, 0);
}

// ---------- 过了那天 ----------
// from = 换成这套的那天（Settings 一行）：更早的旧记录不动。返回要做的事，店里一次改完：
//   done：步骤全勾了、自己没勾的 → 勾上
//   delay：勾了一半步骤、或记了时间的 → 标 Delay、原因 Back to the pool（留着当记录，剩下的步骤在 Pool 里接着做）
//   drop：没勾、没记时间、没勾步骤的 → 删掉（次数退回 Pool）
//   rows：那天空着的那一行（没记时间、没写字、没标状态、那天已经没有项）→ 删掉；固定星期几自己出现的那次（rt:）照旧留着
export function settle(ctx, from) {
  const out = { done: [], delay: [], drop: [], rows: [] };
  if (!from) return out;
  const past = (t) => t.date && t.date >= from && t.date < ctx.today;
  const gone = new Set();
  for (const t of ctx.tasks || []) {
    if (!past(t) || !isLine(t) || t.status || !planOf(ctx, t.projectId)) continue;
    const { steps } = stepsOf(t.desc);
    if (steps.length && steps.every((s) => s.done)) out.done.push(t.id);
    else if (hasTime(t) || steps.some((s) => s.done)) out.delay.push(t.id);
    else { out.drop.push(t.id); gone.add(t.id); }
  }
  for (const t of ctx.tasks || []) {
    if (!past(t) || !isRow(t) || t.status || hasTime(t) || String(t.desc || "").trim() || isRoutine(t)) continue;
    const left = (idx(ctx).byDate.get(t.date) || []).some((x) => x.projectId === t.projectId && x.itemId && !gone.has(x.id));
    if (!left) out.rows.push(t.id);
  }
  return out;
}
