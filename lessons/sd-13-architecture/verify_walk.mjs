// Verifies lessons/sd-13-architecture/walk.json (walkthrough v2, System Design block 13,
// HLD 9 architecture and communication).
//   node lessons/sd-13-architecture/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy, push, pop,
//     group, tone, arrow): no overlap, nothing off the stage, text fits its box, arrows never touch
//     a hidden element and never cut through another element; tables fit at a readable size;
// (b) every number is recomputed (the block's facts() below), and each Check that quotes a real
//     past question is compared word for word with the portal file;
// (c) text lint of spec §3–§4 and the System Design walk brief: no term before its Name-it scene,
//     every abbreviation spelled out at first use, word budgets, marks, scene order, share of
//     checks, the links field, and the final recap naming the PDFs.
// Exit code 1 on any error. Warnings do not fail.
//
// The CONFIG section is block-specific; everything below it is the shared core
// (copied from lessons/sd-12-messaging/verify_walk.mjs).

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const web = join(root, "web", "lib", "walk");
const { parseWalk } = await import(join(web, "schema.ts"));
const { elSize, fitTable, stackChipW, STACK } = await import(join(web, "model.ts"));

// =====================================================================
// CONFIG (block 13)
// =====================================================================
const NAME = "sd-13-architecture";
const LIMITS = { concepts: [6, 14], scenes: [45, 110] };
const PATTERNS = ["A.34", "A.35"];
// Terms taught in earlier blocks or everyday words: in the glossary, exempt from the Name-it rule.
const PRIOR = {
  "service": /\bservices?\b/i,
  "database": /\bdatabases?\b/i,
  "load balancer": /\bload balancers?\b/i,
  "publish/subscribe": /\bpub(?:lish)?\s*\/\s*sub(?:scribe)?\b/i,
  "message queue": /\bmessage queues?\b/i,
};
// Terms this block teaches: each is bolded once, in a Name-it scene, and never used before.
const TERMS = {
  "monolith": /\bmonoliths?\b/i,
  "microservice": /\bmicroservices?\b/i,
  "database per service": /\bdatabase per service\b/i,
  "modular monolith": /\bmodular monoliths?\b/i,
  "distributed transaction": /\bdistributed transactions?\b/i,
  "API gateway": /\b(?:API )?gateways?\b/i,
  "authentication": /\bauthenticat\w*|\bauth\b/i,
  "rate limiting": /\brate[- ]limit\w*/i,
  "routing": /\brouting\b/i,
  "TLS termination": /\bTLS\b/,
  "aggregation": /\baggregat\w*/i,
  "single point of failure": /\bsingle point of failure\b|\bSPOF\b/i,
  "fault isolation": /\bfault isolation\b/i,
  "timeout": /\btime-?outs?\b/i,
  "bulkhead": /\bbulkheads?\b/i,
  "circuit breaker": /\bcircuit breakers?\b/i,
  "exponential backoff": /\b(?:exponential )?backoff\b/i,
  "jitter": /\bjitter\b/i,
  "graceful degradation": /\bgraceful(?:ly)?\b/i,
  "short polling": /\bshort polling\b/i,
  "long polling": /\blong polling\b/i,
  "WebSocket": /\bWebSockets?\b/i,
  "full-duplex": /\bfull-duplex\b/i,
  "SSE": /\bSSE\b|\bServer-Sent Events\b/i,
};
// Abbreviations: the first scene that uses one must also show its full form.
const ABBR = {
  "API": "Application Programming Interface",
  "HTTP": "HyperText Transfer Protocol",
  "TCP": "Transmission Control Protocol",
  "TLS": "Transport Layer Security",
  "SPOF": "single point of failure",
  "SSE": "Server-Sent Events",
};
// Checks that quote a real past question: scene id -> [portal file, question label].
const REAL_CHECKS = {
  "c02-check": ["quiz-contest-placement.md", "Q3"],
  "c04-check": ["quiz-traffic-lb-gateway-revision.md", "Q4"],
  "c05-check": ["demo-contest-section1-quiz.md", "Q15"],
  "c07-check": ["quiz-system-design-milestone.md", "Q12"],
  "c08-check": ["quiz-contest-placement.md", "Q4"],
};

function facts({ fact, shows, sceneById }) {
  // --- short polling timeline: asks every 5 s from 0 to 25 s, news at 12 s ---
  const asks = [0, 5, 10, 15, 20, 25];
  const news = 12;
  const got = asks.find((t) => t >= news);
  fact("poll", asks.length === 6 && got === 15 && got - news === 3, "short polling: 6 asks, news seen at 15 s, 3 s late");
  fact("poll", asks.filter((t) => t !== got).length === 5, "5 empty replies");
  shows("c07-build1", "Six requests in 30 seconds, five of them empty");
  shows("c07-build1", "3 seconds late");
  shows("c07-build1", "6 asks in 30 s, 5 empty");
  // the stage draws the "msg" reply at exactly the ask that receives it
  const b1 = sceneById["c07-build1"].stage.items;
  fact("c07-build1", b1.find((e) => e.id === `r${got}`)?.text === "msg" && b1.filter((e) => /^r\d+$/.test(e.id) && e.text === "msg").length === 1, "msg reply at 15 s only");
  for (const t of asks) fact("c07-build1", b1.some((e) => e.id === `t${t}` && e.text === `${t} s`), `axis label ${t} s`);
  // the news label sits at x(12) on both timelines
  const X = (t) => 220 + t * 24;
  for (const sid of ["c07-build1", "c07-build2"]) fact(sid, sceneById[sid].stage.items.find((e) => e.id === "news")?.x === X(news), "news label at 12 s");
  // --- cricket: 10 million viewers polling once a second ---
  fact("cricket", 10_000_000 * 1 === 1e7, "10 million requests a second");
  shows("c08-watch", "10 million requests every second");
  // --- backoff: waits double, 1 s → 2 s → 4 s ---
  const waits = [1, 2, 4];
  fact("backoff", waits.every((w, i) => i === 0 || w === 2 * waits[i - 1]), "waits double");
  shows("c06-build3", "1 s, then 2 s, then 4 s");
  shows("c06-name2", "1 s, 2 s, 4 s");
  // --- bulkhead pools: 4 of 20 for payments, 16 left ---
  fact("bulkhead", 20 - 4 === 16, "16 left");
  shows("c06-build1", "the other 16"); shows("c06-build1", "4 workers: payment calls"); shows("c06-build1", "16 workers: everything else");
  // --- circuit breaker numbers stay the same across build and check ---
  for (const sid of ["c06-build2", "c06-check"]) { shows(sid, "5 failures in a row"); shows(sid, "30 s"); }
  // --- gateway: 502 for an invalid upstream response (post-class Q7, no portal key: our answer C) ---
  shows("c04-watch2", "502 Bad Gateway");
  // --- the exam card names the patterns ---
  shows("c10-exam", "A.34"); shows("c10-exam", "A.35");
}

// =====================================================================
// SHARED CORE
// =====================================================================
const raw = JSON.parse(readFileSync(join(here, "walk.json"), "utf8"));
const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
let factCount = 0;
const fact = (where, ok, msg) => { factCount++; if (!ok) err(where, msg); };

// ---------- (a) schema ----------
let walk;
try {
  const r = parseWalk(raw, NAME);
  walk = r.walk;
  for (const w of r.lint.warnings) warn("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data?.tables ?? {};
if (walk.concepts.length < LIMITS.concepts[0] || walk.concepts.length > LIMITS.concepts[1]) err("walk", `${walk.concepts.length} concepts; ${LIMITS.concepts.join("–")} allowed`);
if (scenes.length < LIMITS.scenes[0] || scenes.length > LIMITS.scenes[1]) err("walk", `${scenes.length} scenes; ${LIMITS.scenes.join("–")} wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "System Design walks have no lesson.js: leave legacyStep out");

// links field (walk-brief.md)
const LINKS = [
  ["Practice Bank PDF", "/pdf/SESD_Practice_Bank.pdf"],
  ["Coding Guide PDF", "/pdf/SESD_Coding_Guide.pdf"],
  ["Syllabus & Exam Guide PDF", "/pdf/SESD_Syllabus_Exam_Guide.pdf"],
];
if (!Array.isArray(walk.links) || walk.links.length !== 3) err("links", "need the three PDF links");
else LINKS.forEach(([l, h], i) => { if (walk.links[i].label !== l || walk.links[i].href !== h || !walk.links[i].note) err("links", `link ${i} should be ${l} → ${h} with a note`); });

// ---------- (a) layout ----------
const rectOf = (el) => {
  const { w, h } = elSize(el.type, el.text, el.w);
  return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2, w, h };
};
const need = (el) => {
  const n = Array.from(el.text).length;
  return { chip: n * 18 + 16, code: n * 18, box: n * 12 + 24, text: n * 12, label: n * 10.5, slot: n * 18 + 16 }[el.type] ?? 0;
};
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);
// the renderer's arrow anchors (web/components/walk/stage-elements.tsx anchor()), on top-left corners
function anchor(A, B) {
  const s = rectOf(A), t = rectOf(B);
  const a = { x: s.x0, y: s.y0 }, b = { x: t.x0, y: t.y0 };
  const ac = { x: A.x, y: A.y }, bc = { x: B.x, y: B.y };
  const vertical = Math.abs(bc.y - ac.y) >= (s.h + t.h) / 2 + 16;
  if (vertical) {
    const down = bc.y > ac.y;
    return { x1: ac.x, y1: down ? a.y + s.h + 6 : a.y - 6, x2: bc.x, y2: down ? b.y - 10 : b.y + t.h + 10 };
  }
  const right = bc.x > ac.x;
  return { x1: right ? a.x + s.w + 6 : a.x - 6, y1: ac.y, x2: right ? b.x - 10 : b.x + t.w + 10, y2: bc.y };
}
// does segment p cut through rectangle r (shrunk by 3 px)?
function segHitsRect(p, r) {
  const x0 = r.x0 + 3, x1 = r.x1 - 3, y0 = r.y0 + 3, y1 = r.y1 - 3;
  for (let i = 0; i <= 60; i++) {
    const x = p.x1 + ((p.x2 - p.x1) * i) / 60, y = p.y1 + ((p.y2 - p.y1) * i) / 60;
    if (x > x0 && x < x1 && y > y0 && y < y1) return true;
  }
  return false;
}
const MIN_FONT = 22;
let simulated = 0;
for (const s of scenes) {
  const st = s.stage;
  if (st.kind === "table") {
    const t = tables[st.ref];
    const sets = {};
    for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") sets[m.id] = m.text;
    const wide = { ...t, rows: t.rows.map((r) => ({ head: r.head, cells: r.cells.map((c, i) => {
      const alt = sets[`${r.head}:${t.cols[i]}`];
      return alt && Array.from(alt).length > Array.from(c).length ? alt : c;
    }) })) };
    const fit = fitTable(wide, { reason: st.reason !== undefined });
    if (fit.mode === "fit") {
      if (fit.overflow) err(s.id, `table ${st.ref} overflows the stage`);
      if (fit.font < MIN_FONT) err(s.id, `table ${st.ref} fits only at ${fit.font} px (< ${MIN_FONT})`);
    }
    const reasonText = sets.reason ?? st.reason ?? "";
    if (Array.from(reasonText.replace(/==|\+\+|!!|\*\*/g, "")).length * 12 > 940) err(s.id, `reason line too long: "${reasonText}"`);
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
  const stacks = new Map(st.items.filter((e) => e.type === "stack").map((e) => [e.id, e.text.split(/\s+/).filter(Boolean)]));
  const filled = new Set();
  const arrows = [];
  const get = (id, ctx) => { const e = els.get(id); if (!e) err(s.id, `${ctx}: no element "${id}"`); return e; };
  const checkState = (label) => {
    const vis = [...els.values()].filter((e) => e.visible && !(e.type === "slot" && filled.has(e.id)));
    for (const e of vis) {
      const r = rectOf(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(s.id, `${label}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      if (e.type !== "stack" && need(e) > r.w + 0.01) err(s.id, `${label}: text of ${e.id} ("${e.text}") is wider than its box ${r.w}`);
      if (e.type === "stack") {
        const chips = stacks.get(e.id);
        const used = STACK.pad + chips.reduce((a, c) => a + stackChipW(c) + STACK.gap, 0);
        if (used > r.w) err(s.id, `${label}: stack ${e.id} holds ${chips.length} chips, wider than w=${r.w}`);
      }
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rectOf(vis[i]), rectOf(vis[j]))) err(s.id, `${label}: ${vis[i].id} overlaps ${vis[j].id}`);
    for (const a of arrows) {
      const A = els.get(a.from), B = els.get(a.to);
      if (!A.visible || !B.visible) { err(s.id, `${label}: arrow ${a.from}→${a.to} touches a hidden element`); continue; }
      const p = anchor(A, B);
      for (const e of vis) if (e.id !== A.id && e.id !== B.id && segHitsRect(p, rectOf(e))) err(s.id, `${label}: arrow ${a.from}→${a.to} cuts through ${e.id}`);
    }
  };
  checkState("start");
  s.reveals.forEach((rv, ri) => {
    const ctx = `reveal ${ri + 1}`;
    for (const m of rv.moves ?? []) {
      if (["appear", "hide", "dim", "undim", "mark", "unmark"].includes(m.do)) {
        for (const id of m.ids) { const e = get(id, ctx); if (e && m.do === "appear") e.visible = true; if (e && m.do === "hide") e.visible = false; }
      } else if (m.do === "tone") {
        for (const id of m.ids) { const e = els.get(id); if (e) e.tone = m.tone; }
      } else if (m.do === "set") {
        const e = get(m.id, ctx); if (e) e.text = m.text;
      } else if (m.do === "group") {
        for (const id of m.ids) { const e = get(id, ctx); if (e) e.visible = false; }
        const into = get(m.into, ctx); if (into) into.visible = true;
      } else if (m.do === "fly") {
        const e = get(m.id, ctx), t = get(m.to, ctx);
        if (t && t.type !== "slot") err(s.id, `${ctx}: fly target ${m.to} is not a slot`);
        if (e && t) { e.x = t.x; e.y = t.y; e.visible = true; filled.add(t.id); }
      } else if (m.do === "copy") {
        const src = get(m.id, ctx);
        let to;
        if (typeof m.to === "string") { to = get(m.to, ctx); if (to && to.type === "slot") filled.add(to.id); else if (to) err(s.id, `${ctx}: copy target ${m.to} is not a slot`); }
        else to = { x: m.to[0], y: m.to[1] };
        if (els.has(m.as)) err(s.id, `${ctx}: copy id ${m.as} already exists`);
        if (src && to) els.set(m.as, { ...src, id: m.as, x: to.x, y: to.y, visible: true, hidden: false });
      } else if (m.do === "push") {
        stacks.get(m.stack).push(m.text);
      } else if (m.do === "pop") {
        const chips = stacks.get(m.stack); const n = m.count ?? 1;
        if (n > chips.length) err(s.id, `${ctx}: pops ${n} from a stack of ${chips.length}`);
        chips.splice(-n);
      } else if (m.do === "arrow") {
        if (!arrows.some((a) => a.from === m.from && a.to === m.to)) arrows.push({ from: m.from, to: m.to });
        if (m.label && Array.from(m.label).length > 14) warn(s.id, `${ctx}: arrow label "${m.label}" is long`);
      }
    }
    checkState(`after reveal ${ri + 1}`);
  });
  simulated++;
}

// ---------- text helpers ----------
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") {
    const t = tables[s.stage.ref];
    parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]), s.stage.reason ?? "");
  }
  for (const r of s.reveals) for (const m of r.moves ?? []) { if (m.do === "set" || m.do === "push") parts.push(m.text); if (m.do === "arrow" && m.label) parts.push(m.label); }
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => {
  if (!sceneById[sid]) { err(sid, `no such scene (fact "${str}")`); return; }
  fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
};

// ---------- (b) facts ----------
facts({ fact, shows, sceneById, tables, err });
// real past questions, word for word
const norm = (t) => t.replace(/`/g, "").replace(/\s+/g, " ").trim();
for (const [sid, [file, label]] of Object.entries(REAL_CHECKS)) {
  const s = sceneById[sid];
  if (!s?.check) { err(sid, "REAL_CHECKS names a scene without a check"); continue; }
  const md = readFileSync(join(root, "sources", "system-design", "portal", file), "utf8");
  const start = md.indexOf(`${label}. `);
  if (start < 0) { err(sid, `${file} has no ${label}`); continue; }
  const next = md.slice(start + label.length + 2).search(/\n(?:Q\d+\.|##)/);
  const block = norm(md.slice(start + label.length + 2, next < 0 ? undefined : start + label.length + 2 + next).replace(/\[correct\]/g, ""));
  fact(sid, block.includes(norm(s.check.prompt)), `prompt is not the portal's ${label} word for word`);
  for (const o of s.check.options) fact(sid, block.includes(norm(o)), `option "${o}" is not in the portal's ${label}`);
  const key = md.slice(start, next < 0 ? undefined : start + label.length + 2 + next).match(/\n([A-D])\. (.*) \[correct\]/);
  if (key) fact(sid, norm(s.check.options[s.check.answer]) === norm(key[2]), `answer is not the portal key (${key[1]})`);
  fact(sid, /Q\d+|Portal|Demo|Mid-sem/.test(s.source ?? ""), "a real-question check needs a source");
}

// ---------- (c) text lint ----------
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k] && !ABBR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(PRIOR), ...Object.keys(ABBR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);
for (const [a, full] of Object.entries(ABBR)) if (walk.glossary[a] && !walk.glossary[a].toLowerCase().includes(full.toLowerCase())) err("glossary", `"${a}" entry should spell out "${full}"`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));

const namedAt = {};
for (const s of scenes) s.reveals.forEach((r, ri) => {
  for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
    const term = Object.keys(TERMS).find((k) => k.toLowerCase() === m[1].toLowerCase());
    if (!term) { err(s.id, `bold "${m[1]}" is not a glossary term of this block`); continue; }
    if (s.kind !== "name") err(s.id, `term "${term}" bolded outside a Name-it scene`);
    if (namedAt[term]) err(s.id, `term "${term}" bolded again (first at ${namedAt[term].scene})`);
    else namedAt[term] = { scene: s.id, reveal: ri, index: m.index };
  }
});
for (const t of Object.keys(TERMS)) if (!namedAt[t]) err("glossary", `term "${t}" is never named in a Name-it scene`);

for (const s of scenes) {
  for (const [term, re] of Object.entries(TERMS)) {
    const at = namedAt[term];
    if (!at) continue;
    const g = new RegExp(re.source, re.flags + "g");
    if (order[s.id] < order[at.scene]) {
      const hit = allText(s).match(g);
      if (hit) err(s.id, `uses "${hit[0]}" (term "${term}") before its Name-it scene ${at.scene}`);
    } else if (s.id === at.scene) {
      s.reveals.forEach((r, ri) => {
        const body = [r.text, r.hinglish ?? ""].join("\n");
        const bolds = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        for (const m of body.matchAll(g)) {
          if (bolds.some(([a, z]) => m.index >= a && m.index < z)) continue;
          if (ri < at.reveal || (ri === at.reveal && m.index < at.index)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
        }
      });
      if (s.stage.kind === "elements") for (const e of s.stage.items) if (!e.hidden && new RegExp(re.source, re.flags).test(e.text)) err(s.id, `initial stage element ${e.id} shows "${term}" before it is named`);
      if (new RegExp(re.source, re.flags).test(s.title) && !/^Name it/.test(s.title)) err(s.id, `title uses "${term}"`);
    }
  }
}

// abbreviations: full form in the first scene that uses one
for (const [a, full] of Object.entries(ABBR)) {
  const re = new RegExp(`(?<![\\w-])${a.replace(/[/]/g, "\\/")}s?(?![\\w-])`);
  const first = scenes.find((s) => re.test(allText(s)));
  if (!first) { warn("abbr", `${a} is never used; drop it from ABBR`); continue; }
  if (!allText(first).toLowerCase().includes(full.toLowerCase())) err(first.id, `first use of ${a} without its full form "${full}"`);
}

let interactive = 0;
for (const s of scenes) {
  const txt = s.reveals.map((r) => r.text + " " + (r.hinglish ?? "")).join(" ");
  const n = words(txt);
  s._words = n;
  if (s.kind === "check" || s.kind === "try") {
    if (n < 8 || n > 60) err(s.id, `${n} words; check/try scenes allow 8–60`);
    interactive++;
  } else if (n < 40 || n > 90) err(s.id, `${n} words; spec allows 40–90 per scene`);
  if (s.check) {
    const wn = words(s.check.why);
    if (wn < 25 || wn > 90) err(s.id, `check.why has ${wn} words; want 25–90`);
    if (!s.check.options || !s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1) err(s.id, "every wrong option needs a reason");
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
  }
  if (s.check) {
    for (const t of [...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {})]) if (new RegExp(MARK_RE.source).test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`);
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
  if (/[—–]\s/.test(txt) && / — /.test(txt)) warn(s.id, "em dash in text");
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
const last = walk.concepts.at(-1);
if (!last.scenes.some((s) => s.kind === "recap")) err("walk", "the last concept must be the recap");
const recapText = last.scenes.map(allText).join("\n");
if (!/Practice Bank/.test(recapText) || !/finish screen/.test(recapText)) err("recap", "the recap must say the PDFs are linked on the finish screen");
for (const p of PATTERNS) if (!recapText.includes(p)) err("recap", `the recap must name pattern ${p}`);
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);

// ---------- report ----------
const byKind = {};
for (const s of scenes) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
const wordsAll = scenes.filter((s) => !["check", "try"].includes(s.kind)).map((s) => s._words);
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms, ${Object.keys(tables).length} tables`);
console.log("scenes by kind:", Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(", "));
console.log(`checks + try-its: ${interactive}/${scenes.length} = ${(share * 100).toFixed(1)}%`);
console.log(`words per explanation scene: min ${Math.min(...wordsAll)}, max ${Math.max(...wordsAll)}, mean ${(wordsAll.reduce((a, b) => a + b, 0) / wordsAll.length).toFixed(0)}`);
console.log(`(a) schema (zod + cross-refs) passed; layout: ${simulated} stages simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${factCount} (incl. ${Object.keys(REAL_CHECKS).length} real past questions checked word for word)`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
