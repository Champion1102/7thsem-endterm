// Verifies lessons/sd-15-design-problems/walk.json (walkthrough v2, System Design block 15).
//   node lessons/sd-15-design-problems/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, copy, fly, push,
//     pop, arrow): no overlap, nothing off the stage, text fits its box, no arrow crosses a
//     visible element, arrow labels stay on the stage and clear of elements; every table
//     stage is fitted with the engine's fitTable;
// (b) facts: every number recomputed (QPS, peak, storage, nines, Little's law, the five
//     systems' maths, the food-delivery example), check answers and distractors, and the
//     six diagrams compared with the guide's SVGs (same boxes, same number of arrows);
// (c) text lint of spec §3–§4 plus the subject rule: every abbreviation spelled out in the
//     scene where it first appears; no term before its Name-it scene; word budgets; marks;
//     scene order; the share of checks; the links field and the final recap's wording.
// Exit code 1 on any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const web = join(root, "web", "lib", "walk");
const { parseWalk } = await import(join(web, "schema.ts"));
const { elSize, fitTable, stackStart } = await import(join(web, "model.ts"));

const raw = JSON.parse(readFileSync(join(here, "walk.json"), "utf8"));
const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
let facts = 0;
const fact = (where, ok, msg) => { facts++; if (!ok) err(where, msg); };

// =====================================================================
// (a) SCHEMA AND LAYOUT
// =====================================================================
let walk;
try {
  const r = parseWalk(raw, "sd-15-design-problems");
  walk = r.walk;
  for (const w of r.lint.warnings) warn("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 6 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; 6–14 allowed`);
if (scenes.length < 40 || scenes.length > 130) err("walk", `${scenes.length} scenes; 40–130 wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "SD walks have no lesson.js: leave legacyStep out");

const rectAt = (type, txt, w, x, y) => {
  const sz = elSize(type, txt, w);
  return { x0: x - sz.w / 2, x1: x + sz.w / 2, y0: y - sz.h / 2, y1: y + sz.h / 2, w: sz.w, h: sz.h };
};
const rect = (el) => rectAt(el.type, el.text, el.w, el.x, el.y);
// text width estimate, as in block 01's verifier
const need = (el) => {
  const n = Array.from(el.text).length;
  return { chip: n * 18 + 16, code: n * 18, box: n * 12 + 24, text: n * 12, label: n * 10.5, slot: n * 18 + 16 }[el.type] ?? 0;
};
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);
// the renderer's arrow anchors (components/walk/stage-elements.tsx, anchor())
const anchor = (A, B) => {
  const a = rect(A), b = rect(B);
  const vertical = Math.abs(B.y - A.y) >= (a.h + b.h) / 2 + 16;
  if (vertical) {
    const down = B.y > A.y;
    return { x1: A.x, y1: down ? a.y1 + 6 : a.y0 - 6, x2: B.x, y2: down ? b.y0 - 10 : b.y1 + 10 };
  }
  const right = B.x > A.x;
  return { x1: right ? a.x1 + 6 : a.x0 - 6, y1: A.y, x2: right ? b.x0 - 10 : b.x1 + 10, y2: B.y };
};
const inside = (p, r, pad = 0) => p.x > r.x0 + pad && p.x < r.x1 - pad && p.y > r.y0 + pad && p.y < r.y1 - pad;
const crosses = (seg, r) => {
  const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
  const n = Math.max(2, Math.ceil(len / 2));
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (inside({ x: seg.x1 + (seg.x2 - seg.x1) * t, y: seg.y1 + (seg.y2 - seg.y1) * t }, r, 1)) return true;
  }
  return false;
};
// a cell is a box id plus its sub-label "<id>-s"; an arrow may touch both parts of its end cells
const cellOf = (id) => id.replace(/-s$/, "");

let simulated = 0;
const MIN_FONT = 20; // box px; the engine never goes below 18
const stageText = new Map(); // scene id -> text actually shown (visible items, set texts, arrow labels, table cells)
for (const s of scenes) {
  const st = s.stage;
  const shown = [];
  if (st.kind === "table") {
    const t = tables[st.ref];
    const sets = {};
    for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") { sets[m.id] = m.text; shown.push(m.text); }
    const wide = { ...t, rows: t.rows.map((r) => ({ head: r.head, cells: r.cells.map((c, i) => {
      const alt = sets[`${r.head}:${t.cols[i]}`];
      return alt && Array.from(alt).length > Array.from(c).length ? alt : c;
    }) })) };
    shown.push(...t.cols, ...(t.corner ? [t.corner] : []), ...t.rows.flatMap((r) => [r.head, ...r.cells]), st.reason ?? "");
    const fit = fitTable(wide, { reason: st.reason !== undefined });
    if (fit.mode === "fit") {
      if (fit.overflow) err(s.id, `table ${st.ref} overflows the stage`);
      if (fit.font < MIN_FONT) err(s.id, `table ${st.ref} fits only at ${fit.font} px (< ${MIN_FONT})`);
    }
    const reasonText = sets.reason ?? st.reason ?? "";
    if (Array.from(reasonText.replace(/==|\+\+|!!|\*\*/g, "")).length * 12 > 940) err(s.id, `reason line too long: "${reasonText}"`);
    stageText.set(s.id, shown.join("\n"));
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
  // stacks: chips live inside the tray; track counts for the width check only
  for (const el of st.items) if (el.type === "stack") els.get(el.id).chips = stackStart(el).map((c) => c.text);
  let arrows = [];
  const check = (lbl) => {
    const vis = [...els.values()].filter((e) => e.visible);
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(s.id, `${lbl}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const w = elSize(e.type, e.text, e.w).w;
      if (e.type !== "stack" && need(e) > w + 0.01) err(s.id, `${lbl}: text of ${e.id} ("${e.text}") is wider than its box ${w}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(s.id, `${lbl}: ${vis[i].id} overlaps ${vis[j].id}`);
    const labels = [];
    for (const a of arrows) {
      const A = els.get(a.from), B = els.get(a.to);
      if (!A.visible || !B.visible) err(s.id, `${lbl}: arrow ${a.from}→${a.to} has a hidden end`);
      const seg = anchor(A, B);
      for (const e of vis) {
        if ([a.from, a.to].map(cellOf).includes(cellOf(e.id))) continue;
        if (crosses(seg, rect(e))) err(s.id, `${lbl}: arrow ${a.from}→${a.to} crosses ${e.id}`);
      }
      if (a.label) {
        const mx = (seg.x1 + seg.x2) / 2, my = (seg.y1 + seg.y2) / 2;
        const L = { x0: mx + 10, x1: mx + 10 + Array.from(a.label).length * 12, y0: my - 10 - 17, y1: my - 10 + 5 };
        if (L.x0 < 0 || L.x1 > 1000 || L.y0 < 0 || L.y1 > 600) err(s.id, `${lbl}: arrow label "${a.label}" leaves the stage`);
        for (const e of vis) if (overlaps(L, rect(e))) err(s.id, `${lbl}: arrow label "${a.label}" (${a.from}→${a.to}) overlaps ${e.id}`);
        for (const o of labels) if (overlaps(L, o.L)) err(s.id, `${lbl}: arrow labels "${a.label}" and "${o.label}" overlap`);
        labels.push({ L, label: a.label });
      }
    }
  };
  const record = () => {
    for (const e of els.values()) if (e.visible) shown.push(e.text);
    for (const a of arrows) if (a.label) shown.push(a.label);
  };
  check("start");
  record();
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) els.get(id).visible = true;
      if (m.do === "hide") {
        for (const id of m.ids) {
          els.get(id).visible = false;
          if (arrows.some((a) => a.from === id || a.to === id)) err(s.id, `reveal ${ri + 1}: hides ${id}, which an arrow still touches`);
        }
      }
      if (m.do === "set") els.get(m.id).text = m.text;
      if (m.do === "arrow") arrows = [...arrows.filter((a) => !(a.from === m.from && a.to === m.to)), { from: m.from, to: m.to, label: m.label }];
      if (m.do === "fly") { const e = els.get(m.id), t = els.get(m.to); e.x = t.x; e.y = t.y; e.visible = true; if (t.type === "slot") t.visible = false; }
      if (m.do === "copy") {
        const src = els.get(m.id);
        const to = Array.isArray(m.to) ? { x: m.to[0], y: m.to[1] } : els.get(m.to);
        els.set(m.as, { ...src, id: m.as, x: to.x, y: to.y, visible: true });
        if (!Array.isArray(m.to) && els.get(m.to).type === "slot") els.get(m.to).visible = false;
      }
      if (m.do === "push") els.get(m.stack).chips.push(m.text);
      if (m.do === "pop") els.get(m.stack).chips.splice(-(m.count ?? 1));
      if (m.do === "group") err(s.id, `reveal ${ri + 1}: group is not simulated by this verifier`);
    }
    check(`after reveal ${ri + 1}`);
    record();
  });
  stageText.set(s.id, shown.join("\n"));
  simulated++;
}

// =====================================================================
// (b) FACTS
// =====================================================================
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""]), stageText.get(s.id) ?? ""];
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const fullText = (s) => {
  // everything on the scene, visible or not (for "term before naming")
  const parts = [allText(s)];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const fmt = (n) => Math.round(n).toLocaleString("en-US");
const cellText = (t, head, col) => tables[t].rows.find((r) => r.head === head)?.cells[tables[t].cols.indexOf(col)];

// --- the method's maths (Guide HLD 1.2, 11.0, 11.1) ---
const DAY = 24 * 60 * 60;
fact("c02", DAY === 86400, "seconds a day");
shows("c02-build1", "24 × 60 × 60 = 86,400");
const feed = 500e6 * 10 / DAY;
fact("c02", fmt(feed) === "57,870" && Math.abs(feed - 60000) / 60000 < 0.05, `feed reads ${feed}`);
shows("c02-build1", "≈ 57,870"); shows("c02-build1", "60,000 feed reads a second"); shows("c02-build1", "5,000M");
const peak = 60000 * 2.5;
fact("c02", peak === 150000 && 2.5 >= 2 && 2.5 <= 3, "peak 150k at a factor in 2–3");
shows("c02-build2", "60,000 × 2.5 ≈ 150,000");
const uploads = 100e6 / DAY;
fact("c02", fmt(uploads) === "1,157" && Math.abs(uploads - 1200) < 50, `uploads ${uploads}`);
shows("c02-build2", "≈ 1,157 ≈ 1,200");
fact("c02", 60000 / 1200 === 50, "read:write 50:1"); shows("c02-build2", "50 : 1");
const media = 100e6 * 2; // MB
fact("c02", media === 200e6 && media / 1e6 === 200, "200 TB/day");
shows("c02-build3", "= 200,000,000 MB"); shows("c02-build3", "200 TB");
const feed20 = 500e6 * 20 / DAY;
fact("c02-watch", Math.round(feed20 / 1000) === 116 && Math.floor(feed20 / 1000) === 115, `20-view variant ${feed20}`);
shows("c02-watch", "≈ 115k"); shows("c02-watch", "≈ 58k ≈ 60k");
fact("c02-watch", Math.ceil(12.5) === 13, "round up");
// nines
const YEAR_MIN = 365 * 24 * 60;
fact("nines", YEAR_MIN === 525600, "minutes a year"); shows("c02-build4", "525,600");
const down = (p) => YEAR_MIN * (1 - p / 100);
const ninesExp = { "99.9%": [down(99.9) / 60, "hours"], "99.95%": [down(99.95) / 60, "hours"], "99.99%": [down(99.99), "minutes"], "99.999%": [down(99.999), "minutes"] };
for (const [h, [v, unit]] of Object.entries(ninesExp)) {
  const c = cellText("nines", h, "down per year");
  const shown = Number(c.split(" ")[0]);
  fact("nines", c.endsWith(unit) && Math.abs(shown - v) < 0.006, `${h} shows "${c}", expected ${v.toFixed(3)} ${unit}`);
}
fact("nines", Math.floor(down(99.99)) === 52, "99.99% ≈ 52 min"); shows("c04-build6", "52 min");
fact("nines", (down(99.999)).toFixed(0) === "5", "99.999% ≈ 5 min");
// eleven nines
fact("c04", "99.999999999".replace(".", "").length === 11 && /^9+$/.test("99999999999"), "11 nines"); shows("c04-build6", "99.999999999%");

// --- Demo Q20 (Little's law) ---
const q20 = sceneById["c02-check"].check;
const rate = 7200 / 3600, per = 1 / 5, workers = rate / per;
fact("c02-check", rate === 2 && per === 0.2 && workers === 10 && rate * 5 === 10, "7,200/h, 5 s → 10");
fact("c02-check", q20.options[q20.answer] === "10 workers", "answer is 10 workers");
fact("c02-check", 5 * 720 === 3600 && 8 * 720 === 5760 && 12 * 720 === 8640 && 10 * 720 === 7200, "distractor arithmetic");
for (const k of ["3,600", "5,760", "8,640"]) fact("c02-check", Object.values(q20.wrong).join(" ").includes(k), `wrong reasons miss ${k}`);

// --- Instagram (Guide 11.1) ---
for (const k of ["60k reads/s", "150k peak", "1,200 w/s", "p99 < 200 ms", "image < 500 ms", "< 2 s", "within ~5 s", "99.99%"]) shows("c04-build6", k);
fact("igdb", cellText("igdb", "Post details", "why").includes("1,200+") && cellText("igdb", "Media", "why").includes("200 TB"), "Instagram store reasons use the maths");
shows("c05-build4", "100,000,000"); shows("c05-build3", "feed writes: 300");
fact("c05", 100e6 === 100_000_000, "100M"); shows("c05-build5", "10,000 followers");
fact("igca", ["Home feed", "Like counts", "Login", "Deleting a post"].map((h) => cellText("igca", h, "choose")).join("") === "AACC", "Instagram C/A row choices (guide: A, A, C, C)");

// --- Bookstore (Guide 11.2.1) ---
const bkPeak = 2000 * 10, bkReads = bkPeak * 0.95, bkMiss = bkReads * (1 - 0.9);
fact("c06", bkPeak === 20000 && bkReads === 19000 && Math.round(bkMiss) === 1900, `bookstore ${bkPeak} ${bkReads} ${bkMiss}`);
shows("c06-build4", "20,000 views/s × 95% = 19,000 reads/s"); shows("c06-build4", "DB ≤ 1,900 reads/s"); shows("c06-build7", "≤ 1,900 reads/s");
shows("c06-build4", "99.95%"); shows("c06-build4", "≤ 60 s stale"); shows("c06-build4", "p99 < 300 ms");
fact("c06-watch", 60 / 10 === 6, "10 s TTL → six times as often"); shows("c06-watch", "six times");
fact("bkca", cellText("bkca", "Checkout stock, price", "choose") === "C" && cellText("bkca", "Browsing, search", "choose") === "A", "bookstore C/A");

// --- Flash sale (Guide 11.2.2) ---
fact("c07", 100000 / 2000 === 50, "50× spike"); shows("c07-why", "50 times"); shows("c07-build3", "50× (100k req/s)");
// the last-phone race: naive read-then-write vs the conditional update
const race = (atomic) => {
  let qty = 1; const sold = [];
  if (atomic) { for (const w of ["A", "B"]) { if (qty > 0) { qty -= 1; sold.push(`${w}:1`); } else sold.push(`${w}:0`); } }
  else { const seenA = qty, seenB = qty; if (seenA > 0) { qty -= 1; sold.push("A"); } if (seenB > 0) { qty -= 1; sold.push("B"); } }
  return { qty, sold };
};
const naive = race(false), atomicRun = race(true);
fact("c07-build7", naive.qty === -1 && naive.sold.length === 2, "naive race oversells to −1");
fact("c07-build7", atomicRun.qty === 0 && atomicRun.sold.join() === "A:1,B:0", "atomic update: 1 row, then 0 rows");
shows("c07-build7", "qty = −1"); shows("c07-build7", "A: 1 row ✓"); shows("c07-build7", "B: 0 rows"); shows("c07-build7", "AND qty > 0");
fact("flca", cellText("flca", "Inventory decrement", "choose") === "C" && cellText("flca", "Payment", "choose") === "C" && cellText("flca", "Order status", "choose") === "eventual", "flash C/A");
// idempotency: a retry with the same key charges once
const charges = new Map(); const pay = (key) => { if (!charges.has(key)) charges.set(key, charges.size + 1); return charges.get(key); };
fact("c07-build8", pay("7f3") === pay("7f3") && charges.size === 1, "same key, one charge");

// --- Live scores (Guide 11.2.3) ---
fact("c08", 10e6 * 1 === 10_000_000 && 10e6 / 100e3 === 100, "10M req/s; 100 push servers at 100k each");
shows("c08-build6", "= 10,000,000 requests/s"); shows("c08-build7", "10M ÷ 100k = 100 push servers"); shows("c08-build3", "< 2 s");
fact("lsca", cellText("lsca", "Official record", "choose") === "C" && cellText("lsca", "Score viewers see", "choose") === "A", "live C/A");

// --- News (Guide 11.2.4) ---
fact("c09", 1 - 0.95 < 0.0500001, "95% hit → under 5% to origin"); shows("c09-build4", "under 5% of reads");
for (const k of ["page < 1 s", "edge p99 < 100 ms", "20× spike", "< 1 min", "> 95%"]) shows("c09-build4", k);
shows("c09-build7", "1–5 min");

// --- Movie tickets (Guide 11.2.5) ---
fact("c10", 600 / 60 === 10, "EX 600 = 10 minutes"); shows("c10-build6", "NX EX 600"); shows("c10-build3", "hold lasts 10 min");
// SET NX semantics: first wins, second gets nil
const redis = new Map(); const setNX = (k, v) => (redis.has(k) ? null : (redis.set(k, v), "OK"));
fact("c10-build6", setNX("seat:14C", "priya") === "OK" && setNX("seat:14C", "rahul") === null && redis.get("seat:14C") === "priya", "SET NX race");
const q10 = sceneById["c10-check"].check;
fact("c10-check", q10.options[q10.answer].startsWith("Priya gets OK"), "check answer matches the simulation");
// unique constraint: a second insert of the same pair fails
const uniq = new Set(); const insert = (p) => (uniq.has(p) ? false : (uniq.add(p), true));
fact("c10-build6", insert("show1|14C") && !insert("show1|14C"), "unique(show, seat)");
fact("mvca", cellText("mvca", "Seat hold, booking, payment", "choose") === "C", "movie C/A");
shows("c10-build3", "5,000 bookings/s"); shows("c10-build3", "99.95%"); shows("c10-build3", "p99 < 2 s");

// --- Food delivery (new example) ---
const fdOrders = 10e6 / DAY;
fact("c11", Math.round(fdOrders) === 116 && Math.round(fdOrders * 3 / 10) * 10 === 350, `orders ${fdOrders}`);
fact("c11", 500000 / 4 === 125000, "location writes");
shows("c11-build2", "≈ 116 orders/s"); shows("c11-build2", "≈ 350 orders/s"); shows("c11-build2", "125,000 writes/s");
shows("c11-build6", "125,000");

// --- the hard-problem map and the recap match the guide's six rows ---
fact("hpmap", tables.hpmap.rows.map((r) => r.head).join("|") === "Instagram|Bookstore|Flash sale|Live scores|News app|Movie tickets", "six systems in order");
fact("hpmap", cellText("hpmap", "Instagram", "what breaks").includes("100M") && cellText("hpmap", "Flash sale", "what breaks").includes("50×"), "map numbers");

// --- diagrams vs the guide's SVGs ---
const html = readFileSync(join(root, "sources", "system-design", "guide", "p8_hld11_written.html"), "utf8");
const svgs = [...html.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0]);
const decode = (t) => t.replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&#8594;|&rarr;/g, "→").trim();
const svgInfo = svgs.map((svg) => {
  const rects = [...svg.matchAll(/<rect([^>]*)>/g)].map((m) => {
    const a = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    return { x: +a.x, y: +a.y, w: +a.width };
  });
  const texts = [...svg.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)].map((m) => {
    const a = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    return { x: +a.x, y: +a.y, t: decode(m[2]) };
  });
  // a box title is the text 18 px below the top of a rect
  const titles = rects.map((r) => texts.find((t) => Math.abs(t.y - (r.y + 18)) < 0.6 && t.x > r.x && t.x < r.x + r.w)?.t).filter(Boolean);
  const arrows = (svg.match(/<line /g) ?? []).length + (svg.match(/<path /g) ?? []).length - 1; // minus the arrowhead marker
  return { titles, arrows };
});
fact("svg", svgInfo.length === 6, `${svgInfo.length} SVGs in the guide`);
const RENAMED = { "SQL read replicas": "Read replicas", "Inventory + orders DB": "Inventory DB", "Redis seat holds": "Seat holds" };
const diagScenes = [["c04-build3", 0], ["c06-build3", 1], ["c07-build2", 2], ["c08-build2", 3], ["c09-build3", 4], ["c10-build2", 5]];
for (const [sid, k] of diagScenes) {
  const s = sceneById[sid];
  const mine = s.stage.items.filter((e) => e.type === "box").map((e) => e.text);
  const want = svgInfo[k].titles.map((t) => RENAMED[t] ?? t);
  fact(sid, mine.length === want.length && want.every((t) => mine.includes(t)), `boxes differ from SVG ${k}: mine [${mine}] vs guide [${want}]`);
  const drawn = s.reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "arrow")).length;
  fact(sid, drawn === svgInfo[k].arrows, `${drawn} arrows drawn, the guide's SVG ${k} has ${svgInfo[k].arrows}`);
}

// --- check answers: the real questions keep their official keys ---
const KEY = { "c02-check": "10 workers", "c06-check": "Let one request rebuild the key while others wait", "c07-check": "Queue C's purchase until connectivity returns.", "c08-check": "WebSocket", "c09-check": "Invalidate the cached CDN content", "c11-check": "Fault isolation" };
for (const [sid, ans] of Object.entries(KEY)) {
  const k = sceneById[sid].check;
  fact(sid, k.options[k.answer] === ans, `answer "${k.options[k.answer]}" ≠ key "${ans}"`);
}
// the demo question text is quoted exactly
const demo = readFileSync(join(root, "sources", "system-design", "portal", "demo-contest-coding-sections.md"), "utf8");
const igStory = sceneById["c04-why"].stage.items.filter((e) => /^q\d$/.test(e.id)).map((e) => e.text).join(" ");
fact("c04-why", demo.includes(igStory), "the Instagram story differs from the demo text");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
// Terms first taught in this block: never used before their Name-it scene.
const TERMS = {
  "functional requirements": /(?<!non-)\bfunctional requirements?\b|\bFRs?\b/,
  "non-functional requirements": /non-functional requirements?|\bNFRs?\b/,
  "version 1": /\bversion 1\b|\bv1\b/i,
  "DAU": /\bDAU\b/,
  "QPS": /\bQPS\b/,
  "peak factor": /\bpeak factor\b/i,
  "read-heavy": /\bread-heavy\b/i,
  "p99": /\bp99\b/,
  "write path": /\bwrite paths?\b/i,
  "read path": /\bread paths?\b/i,
  "fan-out on write": /\bfan-out on write\b/i,
  "fan-out on read": /\bfan-out on read\b/i,
  "hybrid fan-out": /\bhybrid\b/i,
  "single-flight": /\bsingle-flight\b/i,
  "TTL jitter": /\bjitter\b/i,
  "atomic decrement": /\batomic decrement\b/i,
  "virtual waiting room": /\bvirtual waiting room\b/i,
  "long-lived connection": /\blong-lived\b/i,
  "versioned URL": /\bversioned URLs?\b/i,
  "pessimistic lock": /\bpessimistic lock/i,
  "optimistic lock": /\boptimistic lock/i,
  "compensation": /\bcompensation\b/i,
  "batch write": /\bbatch writes?\b/i,
  "ETA": /\bETA\b/,
};
// Abbreviations: the first scene that shows one must also spell it out.
const ABBR = {
  HLD: "high-level design", AI: "artificial intelligence", CAP: "partition tolerance", SQL: "Structured Query Language",
  CDN: "content delivery network", URL: "web address", DB: "database", API: "application programming interface",
  ms: "milliseconds", MB: "megabytes", TB: "terabyte", MCQ: "multiple-choice question", ID: "identifier",
  S3: "Simple Storage Service", TTL: "time to live", ACID: "atomic, consistent, isolated, durable", txn: "transaction",
  CPU: "central processing unit", FIFO: "first in, first out", HTTP: "HyperText Transfer Protocol", SMS: "text message",
  DECR: "decrement", "Pub/sub": "publish/subscribe", SSE: "server-sent events", DNS: "Domain Name System",
  LB: "load balancer", CMS: "content management system", NX: "does not exist", EX: "expire", GPS: "Global Positioning System",
  PDF: "Portable Document Format", FR: "functional requirements", NFR: "non-functional requirements", DAU: "daily active users",
  QPS: "queries per second", p99: "99th percentile", ETA: "estimated time of arrival", v1: "version 1",
};
const abbrRe = (a) => new RegExp(`(?<![\\w/-])${a.replace("/", "\\/")}s?(?![\\w-])`);
const firstAbbr = {};
for (const s of scenes) {
  const shown = allText(s);
  const told = [...s.reveals.map((r) => r.text), s.check?.why ?? "", ...Object.values(s.check?.wrong ?? {}), s.check?.prompt ?? ""].join("\n");
  for (const [a, full] of Object.entries(ABBR)) {
    if (firstAbbr[a] || !abbrRe(a).test(shown)) continue;
    firstAbbr[a] = s.id;
    if (!told.toLowerCase().includes(full.toLowerCase())) err(s.id, `first use of "${a}" without its full form ("${full}")`);
  }
}
for (const a of Object.keys(ABBR)) if (!firstAbbr[a]) warn("abbr", `"${a}" never appears; drop it from the list`);
const gl = Object.fromEntries(Object.keys(walk.glossary).map((k) => [k.toLowerCase(), k]));
for (const a of Object.keys(ABBR)) if (!gl[a.toLowerCase()] && !["AI", "MCQ", "ms", "txn", "CPU", "FIFO", "DECR", "PDF", "FR", "NFR", "v1"].includes(a)) err("glossary", `abbreviation "${a}" has no glossary entry`);
for (const k of Object.keys(TERMS)) if (!gl[k.toLowerCase()]) err("glossary", `"${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));

const namedAt = {};
const boldSeen = {};
for (const s of scenes) s.reveals.forEach((r, ri) => {
  for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
    const key = gl[m[1].toLowerCase()];
    if (!key) { err(s.id, `bold "${m[1]}" is not a glossary term`); continue; }
    if (s.kind !== "name") err(s.id, `term "${key}" bolded outside a Name-it scene`);
    if (boldSeen[key]) err(s.id, `term "${key}" bolded again (first at ${boldSeen[key]})`);
    boldSeen[key] = s.id;
    const term = Object.keys(TERMS).find((k) => k.toLowerCase() === key.toLowerCase());
    if (term && !namedAt[term]) namedAt[term] = { scene: s.id, reveal: ri, index: m.index };
  }
});
for (const t of Object.keys(TERMS)) if (!namedAt[t]) err("glossary", `term "${t}" is never named in a Name-it scene`);

for (const s of scenes) {
  for (const [term, re] of Object.entries(TERMS)) {
    const at = namedAt[term];
    if (!at) continue;
    const g = new RegExp(re.source, re.flags.replace("g", "") + "g");
    if (order[s.id] < order[at.scene]) {
      const hit = fullText(s).match(g);
      if (hit) err(s.id, `uses "${hit[0]}" (term "${term}") before its Name-it scene ${at.scene}`);
    } else if (s.id === at.scene) {
      s.reveals.forEach((r, ri) => {
        const body = [r.text, r.hinglish ?? ""].join("\n");
        const bolds = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        for (const m of body.matchAll(g)) {
          if (bolds.some(([a, z]) => m.index >= a && m.index < z + 6)) continue; // "**term** (FR)" counts as naming
          if (ri < at.reveal || (ri === at.reveal && m.index < at.index)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
        }
      });
    }
  }
}

let interactive = 0;
for (const s of scenes) {
  const txt = s.reveals.map((r) => r.text + " " + (r.hinglish ?? "")).join(" ");
  const n = words(txt);
  s._words = n;
  if (s.kind === "check" || s.kind === "try") {
    if (n < 8 || n > 60) err(s.id, `${n} words; check/try scenes allow 8–60`);
    interactive++;
  } else if (n < 40 || n > 90) err(s.id, `${n} words; 40–90 per scene`);
  if (s.check) {
    const wn = words(s.check.why);
    if (wn < 25 || wn > 90) err(s.id, `check.why has ${wn} words; want 25–90`);
    if (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1) err(s.id, "every wrong option needs a reason");
  }
  const markTexts = [...s.reveals.map((r) => r.text), s.check?.prompt ?? ""].join("\n");
  const marks = [...markTexts.matchAll(MARK_RE)];
  if (marks.length > 5) err(s.id, `${marks.length} marked spans; max 5`);
  const exam = marks.filter((m) => m[5] !== undefined);
  if (exam.length && s.kind !== "exam") err(s.id, "[[exam]] marks are for exam scenes only");
  if (s.kind === "exam" && !exam.length) err(s.id, "exam scene has no [[exam]] line");
  if (s.check?.options) {
    const ans = plain(s.check.options[s.check.answer]).trim();
    for (const m of marks) {
      const inner = plain(m.slice(1).find((x) => x !== undefined));
      if (inner.includes(ans)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(ans)) err(s.id, `stage element ${e.id} highlights the answer`);
    for (const t of [...s.check.options, s.check.why, ...Object.values(s.check.wrong ?? {})]) if (new RegExp(MARK_RE.source).test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`);
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
}

const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, exam: 7, recap: 0 };
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  const isRecap = kinds.includes("recap");
  for (let i = 1; i < kinds.length; i++) if (RANK[kinds[i]] < RANK[kinds[i - 1]]) err(c.id, `scene order ${kinds.join(" → ")}`);
  for (const k of isRecap ? ["recap", "exam"] : ["why", "build", "name", "exam"]) if (!kinds.includes(k)) err(c.id, `missing ${k} scene`);
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (!isRecap && hing === 0) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) warn(s.id, "Hinglish cue without 'Yaad rakho'");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);

// links and the final recap (walk-brief.md "End of every walk")
const L = walk.links ?? [];
fact("links", L.map((l) => l.href).join() === "/pdf/SESD_Practice_Bank.pdf,/pdf/SESD_Coding_Guide.pdf,/pdf/SESD_Syllabus_Exam_Guide.pdf", "links field");
const lastRecap = scenes.filter((s) => s.kind === "recap").at(-1);
fact(lastRecap.id, /finish screen/.test(lastRecap.reveals.map((r) => r.text).join(" ")) && /A\.\d+/.test(lastRecap.reveals.map((r) => r.text).join(" ")), "final recap must mention the finish-screen PDFs and the A.n patterns");
fact("walk", scenes.at(-1).kind === "exam", "the walk ends on the exam card");

// =====================================================================
// REPORT
// =====================================================================
const byKind = {};
for (const s of scenes) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
const wordsAll = scenes.filter((s) => !["check", "try"].includes(s.kind)).map((s) => s._words);
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms, ${Object.keys(tables).length} tables`);
console.log("scenes by kind:", Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(", "));
console.log(`checks + try-its: ${interactive}/${scenes.length} = ${(share * 100).toFixed(1)}%`);
console.log(`words per explanation scene: min ${Math.min(...wordsAll)}, max ${Math.max(...wordsAll)}, mean ${(wordsAll.reduce((a, b) => a + b, 0) / wordsAll.length).toFixed(0)}`);
console.log(`(a) schema (zod + cross-refs) passed; layout: ${simulated} stages simulated reveal by reveal (arrows and labels included)`);
console.log(`(b) facts recomputed: ${facts}`);
console.log(`(c) text lint: ${Object.keys(TERMS).length} terms checked for use before naming, ${Object.keys(ABBR).length} abbreviations checked for a full form at first use`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
