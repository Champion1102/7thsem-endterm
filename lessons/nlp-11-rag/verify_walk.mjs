// Verifies lessons/nlp-11-rag/walk.json (walkthrough v2, NLP block 11: RAG).
//   node lessons/nlp-11-rag/verify_walk.mjs
// (0) the real zod schema and cross-reference check of web/lib/walk/schema.ts (parseWalk);
// (a) ids, move references, table fit, element overlap and stage bounds after every reveal;
// (b) recomputes every number: chunk counts and positions, context budgets, Precision@k / Recall@k,
//     reciprocal rank and MRR, DCG / IDCG / nDCG, reciprocal rank fusion, rerank order,
//     faithfulness and context relevance, and every check answer;
// (c) lints the text rules of spec §3–§4 (terms before naming, word budgets, marks, order).
// Exit code 1 if any error. Warnings do not fail.
//
// Layout convention: stage box 1000 x 600, (x, y) is the element's CENTRE (as block 01).

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const raw = JSON.parse(readFileSync(join(here, "walk.json"), "utf8"));

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const counts = { a: 0, b: 0, c: 0 };
const fact = (where, ok, msg) => { counts.b++; if (!ok) err(where, `FACT: ${msg}`); };

// =====================================================================
// (0) THE APP'S OWN SCHEMA
// =====================================================================
const { parseWalk } = await import(join(root, "web/lib/walk/schema.ts"));
const { fitTable } = await import(join(root, "web/lib/walk/model.ts"));
let schemaOk = false;
try {
  const { lint } = parseWalk(raw, "lessons/nlp-11-rag/walk.json");
  schemaOk = true;
  for (const w of lint.warnings) warn("schema", w);
} catch (e) {
  for (const p of e.problems ?? [String(e)]) err("schema", p);
}

const walk = raw;
const data = walk.data || {};
const TB = data.tables || {};
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));

// =====================================================================
// (a) IDS, MOVES, LAYOUT
// =====================================================================
const KINDS = ["why", "picture", "build", "name", "watchout", "try", "check", "recap", "exam"];
const EL_TYPES = ["text", "code", "chip", "box", "slot", "label"];
const MOVES = ["appear", "dim", "undim", "mark", "unmark", "hide", "fly", "trace", "arrow", "set", "tone"];
const ID_RE = /^[A-Za-z0-9_.:-]+$/;

const seen = new Set();
for (const c of walk.concepts) {
  if (seen.has(c.id)) err("concept", `duplicate id ${c.id}`);
  seen.add(c.id);
  for (const s of c.scenes) { if (seen.has(s.id)) err("scene", `duplicate id ${s.id}`); seen.add(s.id); }
}
if (walk.concepts.length < 8 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; brief allows 8–14`);
if (scenes.length < 60 || scenes.length > 110) err("walk", `${scenes.length} scenes; brief asks for about 60–110`);

function sizeOf(el) {
  const n = Array.from(el.text ?? "").length;
  switch (el.type) {
    case "chip": return [el.w ?? Math.max(56, n * 18 + 28), 52, n * 18 + 16];
    case "code": return [el.w ?? n * 18 + 16, 48, n * 18];
    case "box": return [el.w ?? n * 12 + 40, 64, n * 12 + 24];
    case "slot": return [el.w ?? 120, 52, n * 18 + 16];
    case "text": return [el.w ?? n * 12, 34, n * 12];
    case "label": return [el.w ?? n * 10.5, 28, n * 10.5];
    default: return [0, 0, 0];
  }
}
const rect = (el) => { const [w, h] = sizeOf(el); return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 }; };
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);

const finalStates = {}; // elements: Map id -> el ; tables: { texts: Map, vis: Set, reason }
const tableIdsOf = (t, stage) => {
  const ids = new Set(t.cols.map((c) => `col:${c}`));
  for (const r of t.rows) { ids.add(r.head); for (const c of t.cols) ids.add(`${r.head}:${c}`); }
  if (stage.reason !== undefined) ids.add("reason");
  return ids;
};
for (const s of scenes) {
  const w = s.id;
  if (!ID_RE.test(w)) err(w, "scene id has characters the schema rejects");
  if (!KINDS.includes(s.kind)) err(w, `bad kind ${s.kind}`);
  if (s.reveals.length < 1 || s.reveals.length > 6) err(w, `reveals must be 1–6 (has ${s.reveals.length})`);
  if ((s.kind === "check") !== !!s.check) err(w, "check field must be present exactly when kind is check");
  if (s.widget) err(w, "this block uses no widgets");
  if (s.legacyStep !== undefined) err(w, "NLP walks have no lesson.js: leave legacyStep out");
  if (!s.source) warn(w, "no source footnote");
  if (s.check) {
    const k = s.check;
    if (!k.options) err(w, "this block uses option checks only");
    else {
      if (!(Number.isInteger(k.answer) && k.answer >= 0 && k.answer < k.options.length)) err(w, "check answer index out of range");
      if (Object.keys(k.wrong || {}).length !== k.options.length - 1) err(w, "every wrong option needs its own reason");
      const lens = k.options.map((o) => o.length);
      if (k.options.length > 2 && lens[k.answer] === Math.max(...lens) && lens[k.answer] > 1.4 * [...lens].sort((a, b) => b - a)[1]) warn(w, "the right option is much the longest; it can be guessed");
    }
  }
  const stage = s.stage;
  if (stage.kind === "table") {
    const t = TB[stage.ref];
    if (!t) { err(w, `table ${stage.ref} missing`); continue; }
    const fit = fitTable(t, { reason: stage.reason !== undefined });
    if (fit.mode === "fit" && (fit.overflow || fit.font < 20)) err(w, `table ${stage.ref} only fits at ${fit.font}px${fit.overflow ? " and overflows" : ""}`);
    else if (fit.mode === "fit" && fit.font < 22) warn(w, `table ${stage.ref} renders at ${fit.font}px`);
    const ids = tableIdsOf(t, stage);
    for (const h of stage.hidden || []) if (!ids.has(h)) err(w, `hidden id ${h} is not in table ${stage.ref}`);
    const texts = new Map();
    for (const c of t.cols) texts.set(`col:${c}`, c);
    for (const r of t.rows) { texts.set(r.head, r.head); t.cols.forEach((c, i) => texts.set(`${r.head}:${c}`, r.cells[i])); }
    if (stage.reason !== undefined) texts.set("reason", stage.reason);
    const vis = new Set([...ids].filter((i) => !(stage.hidden || []).includes(i)));
    s.reveals.forEach((rv, ri) => {
      for (const mv of rv.moves || []) {
        const ctx = `reveal ${ri + 1} ${mv.do}`;
        if (!MOVES.includes(mv.do) || ["fly", "arrow", "trace"].includes(mv.do)) { err(w, `${ctx}: not used on table stages`); continue; }
        for (const id of mv.ids || [mv.id]) if (!ids.has(id)) err(w, `${ctx}: ${id} is not in table ${stage.ref}`);
        if (mv.do === "appear") for (const id of mv.ids) { if (vis.has(id)) warn(w, `${ctx}: ${id} is already visible`); vis.add(id); }
        if (mv.do === "hide") for (const id of mv.ids) vis.delete(id);
        if (mv.do === "mark") for (const id of mv.ids) if (!vis.has(id)) err(w, `${ctx}: marks hidden ${id}`);
        if (mv.do === "set") texts.set(mv.id, mv.text);
      }
    });
    const next = scenes[scenes.indexOf(s) + 1];
    const continues = next && next.stage.kind === "table" && next.stage.ref === stage.ref;
    if (!continues) for (const r of t.rows) for (const c of t.cols) if (!vis.has(`${r.head}:${c}`) && r.cells[t.cols.indexOf(c)] !== "") warn(w, `cell ${r.head}:${c} is still hidden at the end`);
    finalStates[w] = { table: t, texts, vis };
    continue;
  }
  if (stage.kind !== "elements") { err(w, `stage kind ${stage.kind} not used by this block`); continue; }
  const els = new Map();
  for (const el of stage.items) {
    if (els.has(el.id)) err(w, `duplicate element id ${el.id}`);
    if (!ID_RE.test(el.id)) err(w, `element id ${el.id} has characters the schema rejects`);
    if (!EL_TYPES.includes(el.type)) err(w, `${el.id}: type ${el.type} not used by this block`);
    els.set(el.id, { ...el, visible: !el.hidden });
  }
  const filled = new Set();
  const need = (id, ctx) => { if (!els.has(id)) err(w, `${ctx} references missing element "${id}"`); return els.get(id); };
  const checkState = (lbl) => {
    const vis = [...els.values()].filter((e) => e.visible && !(e.type === "slot" && filled.has(e.id)));
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(w, `${lbl}: ${e.id} leaves the 1000x600 stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const [wd, , nd] = sizeOf(e);
      if (nd > wd + 0.01) err(w, `${lbl}: text of ${e.id} ("${e.text}") needs ${nd.toFixed(0)} but w=${wd.toFixed(0)}`);
    }
    const solid = vis.filter((e) => e.type === "slot" || e.text !== "");
    for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) if (overlaps(rect(solid[i]), rect(solid[j]))) err(w, `${lbl}: ${solid[i].id} overlaps ${solid[j].id}`);
  };
  checkState("start");
  s.reveals.forEach((rv, ri) => {
    for (const mv of rv.moves || []) {
      const ctx = `reveal ${ri + 1} ${mv.do}`;
      if (!MOVES.includes(mv.do)) { err(w, `${ctx}: move not used by this block`); continue; }
      if (["appear", "dim", "undim", "mark", "unmark", "hide", "tone"].includes(mv.do)) {
        for (const id of mv.ids) {
          const e = need(id, ctx);
          if (!e) continue;
          if (mv.do === "appear") { if (e.visible) warn(w, `${ctx}: ${id} is already visible`); e.visible = true; }
          if (mv.do === "hide") e.visible = false;
          if ((mv.do === "mark" || mv.do === "tone") && !e.visible) err(w, `${ctx}: ${id} is hidden`);
          if (mv.do === "tone") e.tone = mv.tone;
        }
      } else if (mv.do === "fly") {
        const e = need(mv.id, ctx), t = need(mv.to, ctx);
        if (t && t.type !== "slot") err(w, `${ctx}: target ${mv.to} is not a slot`);
        if (e && t) { e.x = t.x; e.y = t.y; e.visible = true; filled.add(t.id); }
      } else if (mv.do === "trace") {
        for (const id of mv.path) { const e = need(id, ctx); if (e && !e.visible) err(w, `${ctx}: traces hidden ${id}`); }
      } else if (mv.do === "arrow") {
        const a = need(mv.from, ctx), b = need(mv.to, ctx);
        if (a && b && (!a.visible || !b.visible)) err(w, `${ctx}: arrow ${mv.from}→${mv.to} touches a hidden element`);
      } else if (mv.do === "set") {
        const e = need(mv.id, ctx);
        if (e) e.text = mv.text;
      }
    }
    checkState(`after reveal ${ri + 1}`);
  });
  finalStates[w] = els;
}
counts.a = scenes.length;

// =====================================================================
// (b) FACTS
// =====================================================================
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish || ""])];
  if (s.stage.items) parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") { const t = TB[s.stage.ref]; parts.push(t.corner || "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]), s.stage.reason || ""); }
  for (const r of s.reveals) for (const m of r.moves || []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options || []), s.check.why, ...Object.values(s.check.wrong || {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const el = (sid, id) => finalStates[sid]?.get?.(id);
const cell = (sid, id) => finalStates[sid]?.texts?.get(id);
const r3 = (v) => v.toFixed(3);
const r2 = (v) => v.toFixed(2);
const num = (s) => Number(String(s).replace(/,/g, ""));
const optNums = (o) => [...o.matchAll(/=\s*([0-9.]+)/g)].map((m) => Number(m[1]));

// --- chunk counting by listing starts, and the formula ---
const listChunks = (N, size, ov) => { const out = []; for (let s = 0; ; s += size - ov) { const e = Math.min(s + size, N); out.push([s, e]); if (e >= N) break; } return out; };
const formula = (N, size, ov) => Math.ceil((N - ov) / (size - ov));
for (const [N, size, ov, want, last] of [[2000, 300, 50, 8, 250], [10000, 500, 50, 23, 100], [1000, 200, 50, 7, 100], [3000, 400, 100, 10, 300], [1000, 200, 0, 5, 200]]) {
  const L = listChunks(N, size, ov);
  fact("chunk-count", L.length === want && formula(N, size, ov) === want, `${N}/${size}/${ov}: listing ${L.length}, formula ${formula(N, size, ov)}, want ${want}`);
  const [s, e] = L.at(-1);
  fact("chunk-count", e - s === last, `${N}/${size}/${ov}: last chunk ${e - s}, want ${last}`);
}
{
  const sid = "c05-build3", L = listChunks(2000, 300, 50);
  const boxes = [...finalStates[sid].values()].filter((e) => /^c\d+$/.test(e.id));
  fact(sid, boxes.length === L.length, `${boxes.length} chunk boxes for ${L.length} chunks`);
  L.forEach(([s, e], i) => {
    const b = el(sid, "c" + (i + 1));
    fact(sid, b && Math.abs(b.x - (100 + 0.4 * (s + e) / 2)) < 0.01 && Math.abs(b.w - 0.4 * (e - s)) < 0.01, `box c${i + 1} is not drawn at tokens ${s}–${e}`);
    fact(sid, b && b.visible, `box c${i + 1} not shown by the end`);
    fact(sid, num(el(sid, "sl" + i)?.text) === s, `start label ${i} should be ${s}`);
  });
  for (let i = 0; i + 1 < L.length; i++) fact(sid, L[i][1] - L[i + 1][0] === 50, `chunks ${i + 1} and ${i + 2} should share 50 tokens`);
  shows(sid, "300 − 50 = 250"); shows(sid, "1,750"); shows(sid, "Total: 8 chunks");
  fact(sid, el(sid, "f2").text.startsWith(`${L.length} chunks`) && el(sid, "f2").text.includes("1,750–2,000"), "f2 line");
  shows("c05-name", "⌈1,950 ÷ 250⌉ = ⌈7.8⌉ = 8"); fact("c05-name", (2000 - 50) / 250 === 7.8, "1950/250 = 7.8");
  shows("c05-watch", "⌈9,950 ÷ 450⌉ = 23"); fact("c05-watch", r2(2000 / 300) === "6.67", "2000/300 = 6.67");
  const pb = el("c05-build2", "pb"), pa = el("c05-build2", "pa");
  fact("c05-build2", pa.x - pa.w / 2 === 150 && pa.x + pa.w / 2 === 450 && pb.x - pb.w / 2 === 400 && pb.x + pb.w / 2 === 700, "chunks 0–300 and 250–550 at 1 px per token from x = 150");
  const k = sceneById["c05-check"].check;
  fact("c05-check", num(k.options[k.answer]) === formula(1000, 200, 50) && num(k.options[0]) === 1000 / 200 && num(k.options[2]) === Math.floor(950 / 150), "1,000/200/50 → 7 (wrong: 5 = N/size, 6 = floor)");
  fact("c05-check", listChunks(1000, 200, 50).map(([s]) => s).join(", ") === "0, 150, 300, 450, 600, 750, 900" && k.why.includes("0, 150, 300, 450, 600, 750, 900"), "listed starts");
  fact("c05-check", r2(950 / 150) === "6.33", "950/150 = 6.33");
  shows("c14-build3", "⌈1,950 ÷ 250⌉ = ⌈7.8⌉ = 8");
  fact("c14-build4", r2(2900 / 300) === "9.67" && formula(3000, 400, 100) === 10, "3000/400/100 → ⌈9.67⌉ = 10");
  shows("c14-build4", "= ⌈9.67⌉ = 10"); shows("c14-build4", "2,700 to 3,000: a full 300 tokens");
}

// --- context budget ---
{
  const budget = 4096 - 300 - 500, fit = Math.floor(budget / 350);
  fact("c08", budget === 3296 && fit === 9 && 9 * 350 === 3150 && 10 * 350 === 3500 && r2(budget / 350) === "9.42", "4,096 − 300 − 500 = 3,296; ⌊9.42⌋ = 9");
  for (const sid of ["c08-build2", "c08-name1", "c08-exam"]) shows(sid, sid === "c08-build2" ? "3,296" : "9");
  shows("c08-build2", "9 × 350 = 3,150"); shows("c08-build2", "3,500");
  shows("c08-name1", "4096 − 300 − 500 = 3296"); shows("c08-name1", "⌊3296 ÷ 350⌋ = 9");
  // the bar is drawn to scale
  const sid = "c08-build2", s = 880 / 4096, X = (t) => 60 + s * t;
  const tpl = el(sid, "tpl"), res = el(sid, "res");
  fact(sid, Math.abs(tpl.x - X(150)) < 0.01 && Math.abs(tpl.w - (300 * s - 4)) < 0.01, "template block 0–300");
  fact(sid, Math.abs(res.x - X(4096 - 250)) < 0.01 && Math.abs(res.w - (500 * s - 4)) < 0.01, "answer reserve 3,596–4,096");
  for (let i = 1; i <= 9; i++) { const b = el(sid, "ck" + i); fact(sid, b && b.text === "350" && Math.abs(b.x - X(300 + 350 * (i - 1) + 175)) < 0.01 && b.visible, `chunk ${i} block`); }
  const last = el(sid, "ck9"), r = el(sid, "res");
  fact(sid, last.x + last.w / 2 < r.x - r.w / 2, "nine chunks end before the answer reserve");
  const ten = el(sid, "ck10");
  fact(sid, ten.x + ten.w / 2 > r.x - r.w / 2, "a tenth chunk would run into the reserve");
  const k = sceneById["c08-check"].check, b2 = 8192 - 500 - 1000;
  fact("c08-check", num(k.options[k.answer]) === Math.floor(b2 / 400) && num(k.options[1]) === Math.ceil(b2 / 400) && num(k.options[2]) === Math.floor(8192 / 400), "8,192 → 16 (17 rounded up, 20 ignores fixed parts)");
  fact("c08-check", b2 === 6692 && r2(b2 / 400) === "16.73" && r2(8192 / 400) === "20.48" && 16 * 400 === 6400 && 17 * 400 === 6800, "8,192 working numbers");
}

// --- Precision@k and Recall@k ---
const LIST = ["R", "N", "R", "N", "R"];
const hits = (l, k) => l.slice(0, k).filter((x) => x === "R").length;
for (const [sid, cols] of [["c09-build2", ["hits ÷ k", "hits ÷ 4"]], ["c09-name", ["P@k", "R@k"]]]) {
  for (let k = 1; k <= 5; k++) {
    const h = hits(LIST, k);
    fact(sid, cell(sid, `${k}:result`) === LIST[k - 1], `row ${k} result`);
    fact(sid, cell(sid, `${k}:${cols[0]}`) === `${h}/${k} = ${r2(h / k)}`, `row ${k} precision cell`);
    fact(sid, cell(sid, `${k}:${cols[1]}`) === `${h}/4 = ${r2(h / 4)}`, `row ${k} recall cell`);
    fact(sid, finalStates[sid].vis.has(`${k}:${cols[0]}`) && finalStates[sid].vis.has(`${k}:${cols[1]}`), `row ${k} shown by the end`);
  }
}
for (let k = 1; k <= 5; k++) fact("c09-build1", cell("c09-build1", `${k}:hits so far`) === String(hits(LIST, k)), `hits at ${k}`);
{
  for (let k = 2; k <= 5; k++) fact("c09", hits(LIST, k) / 4 >= hits(LIST, k - 1) / 4, "recall never falls");
  shows("c09-build1", "1, 1, 2, 2, 3"); shows("c09-build2", "0.67, 0.50 and 0.60"); shows("c09-build2", "0.25, 0.25, 0.50, 0.50, 0.75");
  fact("c09-name", r2(3 / 5) === "0.60" && r2(3 / 4) === "0.75", "lecture Part B Q4"); shows("c09-name", "3/5 = 0.60"); shows("c09-name", "3/4 = 0.75");
  fact("c09-watch", r2(2 / 5) === "0.40", "2/5"); shows("c09-watch", "2/2 = 1.00");
  const k = sceneById["c09-check"].check;
  const ok = k.options.map((o) => { const [p, r] = optNums(o); return p === 2 / 5 && r === 2 / 4; });
  fact("c09-check", ok.filter(Boolean).length === 1 && ok[k.answer], "Q39: exactly the chosen option is P = 0.4, R = 0.5");
  fact("c09-picture", hits(["fish", "boot", "fish", "boot", "fish"].map((x) => (x === "fish" ? "R" : "N")), 5) === 3, "3 fish in the net");
  const net = [0, 1, 2, 3, 4].map((i) => el("c09-picture", "n" + i).text);
  fact("c09-picture", net.filter((t) => t === "fish").length === 3 && net.length === 5, "net holds 3 fish of 5");
}

// --- MRR ---
const firstR = (l) => { const i = l.indexOf("R"); return i < 0 ? null : i + 1; };
const rr = (l) => (firstR(l) === null ? 0 : 1 / firstR(l));
const fmt3 = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(3).replace(/0+$/, "").replace(/\.$/, ""));
{
  const Q = { Q1: "R N N N N", Q2: "N N R N R", Q3: "N R N N N", Q4: "N N N N N" };
  for (const [q, s] of Object.entries(Q)) {
    const l = s.split(" "), f = firstR(l);
    fact("c10-build2", cell("c10-build2", `${q}:top 5`) === s, `${q} list`);
    fact("c10-build2", cell("c10-build2", `${q}:first R at`) === (f === null ? "none" : String(f)), `${q} first R`);
    const want = f === null ? "0" : f === 1 ? "1/1 = 1" : `1/${f} = ${fmt3(1 / f)}`;
    fact("c10-build2", cell("c10-build2", `${q}:1 ÷ rank`) === want, `${q} RR cell ${cell("c10-build2", `${q}:1 ÷ rank`)} ≠ ${want}`);
  }
  const rrs = Object.values(Q).map((s) => rr(s.split(" ")));
  const m3 = (rrs[0] + rrs[1] + rrs[2]) / 3, m4 = rrs.reduce((a, b) => a + b, 0) / 4;
  fact("c10", r3(m3) === "0.611" && r3(m4) === "0.458" && r3(rrs[0] + rrs[1] + rrs[2]) === "1.833", `MRR 3 = ${m3}, 4 = ${m4}`);
  fact("c10-build2", cell("c10-build2", "reason") === `(1 + 0.333 + 0.5 + 0) ÷ 4 = 0.458`, "final reason line");
  shows("c10-build2", "(1 + 0.333 + 0.5) ÷ 3 = 1.833 ÷ 3 = 0.611");
  fact("c10-exam", cell("c10-exam", "reason") === `(1 + 0.333 + 0.5 + 0) ÷ 4 = 0.458`, "exam reason line");
  const before = (1 / 3 + 1 / 4) / 2, after = (1 + 1 / 2) / 2;
  fact("c10-name", r3(before) === "0.292" && after === 0.75, "rerank MRR 0.292 → 0.75"); shows("c10-name", "0.292 to 0.75");
  fact("c10-why", hits("R N N N N".split(" "), 5) / 5 === 0.2 && hits("N N N N R".split(" "), 5) / 5 === 0.2, "both lists P@5 = 0.20");
  const k = sceneById["c10-check"].check, ranks = [2, 4, 1];
  const mrr = ranks.reduce((a, r) => a + 1 / r, 0) / 3;
  fact("c10-check", k.options[k.answer] === r3(mrr), `answer should be ${r3(mrr)}`);
  fact("c10-check", k.options[1] === r3(1 / (ranks.reduce((a, b) => a + b, 0) / 3)) && k.options[2] === ranks.reduce((a, r) => a + 1 / r, 0).toFixed(3), "wrong options are 1 ÷ mean rank and the sum");
}

// --- nDCG ---
const D = (i) => Math.log2(i + 1); // rank i (1-based)
const dcg = (g) => g.reduce((s, r, i) => s + r / D(i + 1), 0);
{
  const G = [3, 2, 3, 0, 1], I = [...G].sort((a, b) => b - a);
  const d3 = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(3));
  for (const [sid, grades, col] of [["c11-build1", G, "grade"], ["c11-build2", I, "best grade"]]) {
    const third = sid === "c11-build1" ? "grade ÷ log₂(i+1)" : "best ÷ log₂(i+1)";
    grades.forEach((g, i) => {
      fact(sid, cell(sid, `${i + 1}:${col}`) === String(g), `rank ${i + 1} grade`);
      fact(sid, cell(sid, `${i + 1}:log₂(i+1)`) === d3(D(i + 1)), `rank ${i + 1} discount`);
      fact(sid, cell(sid, `${i + 1}:${third}`) === d3(g / D(i + 1)), `rank ${i + 1} term ${cell(sid, `${i + 1}:${third}`)} ≠ ${d3(g / D(i + 1))}`);
    });
    fact(sid, cell(sid, `Σ:${third}`) === dcg(grades).toFixed(3), `Σ = ${dcg(grades).toFixed(3)}`);
  }
  fact("c11", dcg(G).toFixed(3) === "6.149" && dcg(I).toFixed(3) === "6.323" && (dcg(G) / dcg(I)).toFixed(3) === "0.972", "6.149 / 6.323 = 0.972");
  fact("c11-build2", cell("c11-build2", "reason") === "ours ÷ best = 6.149 ÷ 6.323 = 0.972", "reason line");
  shows("c11-build1", "3, 1.262, 1.5, 0 and 0.387"); shows("c11-build1", "1, 1.585, 2, 2.322 and 2.585"); shows("c11-build1", "= 6.149");
  shows("c11-build2", "3, 1.893, 1, 0.431, 0"); shows("c11-build2", "6.323"); shows("c11-build2", "3, 3, 2, 1, 0");
  shows("c11-name", "6.149 ÷ 6.323 = 0.972");
  const B = [1, 0, 1, 0, 1];
  const bad = dcg([1, 1, 1, 0, 0]), good = dcg([1, 1, 1, 1, 0]);
  fact("c11-watch", dcg(B).toFixed(3) === "1.887" && bad.toFixed(3) === "2.131" && good.toFixed(3) === "2.562" && (dcg(B) / bad).toFixed(3) === "0.885" && (dcg(B) / good).toFixed(3) === "0.737", "binary watchout numbers");
  for (const t of ["1 + 0.5 + 0.387 = 1.887", "→ 2.131", "1.887 ÷ 2.131 = 0.885", "→ 2.562", "1.887 ÷ 2.562 = 0.737"]) shows("c11-watch", t);
  const k = sceneById["c11-check"].check, g = [0, 1, 1], ideal = [1, 1, 0];
  fact("c11-check", k.options[k.answer] === (dcg(g) / dcg(ideal)).toFixed(3) && k.options[1] === dcg(g).toFixed(3), "nDCG@3 = 0.693 (wrong: DCG 1.131)");
  fact("c11-check", k.why.includes(dcg(ideal).toFixed(3)), "IDCG 1.631 in the why");
  fact("c11-why", [0, 1, 2, 3, 4].map((i) => el("c11-why", "g" + i).text).join(",") === G.join(","), "grade chips");
}

// --- reciprocal rank fusion and the rerank order ---
{
  const dense = ["§3.1 attendance", "FAQ: exams", "§3.4 reschedule"], sparse = ["AC-204", "§3.1 attendance", "hostel notice"];
  const score = {};
  for (const l of [dense, sparse]) l.forEach((d, i) => { score[d] = (score[d] || 0) + 1 / (60 + i + 1); });
  const fused = Object.keys(score).sort((a, b) => score[b] - score[a]).slice(0, 3);
  const shown = [0, 1, 2].map((i) => el("c07-build2", "f" + i).text);
  fact("c07-build2", JSON.stringify(shown) === JSON.stringify(fused), `RRF (k = 60) top 3 is ${fused}, stage shows ${shown}`);
  fact("c07-build2", [0, 1, 2].map((i) => el("c07-build2", "m" + i).text).join("|") === dense.join("|") && [0, 1, 2].map((i) => el("c07-build2", "w" + i).text).join("|") === sparse.join("|"), "the two input lists");
  // after the flies, slot order top to bottom is the reranked order; the policy was third before
  const sid = "c07-build4", els = finalStates[sid];
  const order = [...els.values()].filter((e) => /^a\d$/.test(e.id)).sort((a, b) => a.y - b.y).map((e) => e.text);
  fact(sid, order.join("|") === "policy §3.1 attendance|policy §3.4 rescheduling|FAQ: exams|blog: internship tips|hostel fee notice", `rerank order ${order}`);
  fact(sid, sceneById[sid].stage.items.find((e) => e.id === "a2").text === "policy §3.1 attendance" && sceneById[sid].stage.items.find((e) => e.id === "a0").text === "hostel fee notice", "before: hostel first, policy third");
  fact(sid, [...els.values()].filter((e) => /^a\d$/.test(e.id)).every((e) => e.x === 750), "every candidate landed in a slot");
}

// --- generation metrics ---
{
  const sid = "c12-build1", v = [0, 1, 2, 3].map((i) => el(sid, "v" + i).text);
  fact(sid, v.filter((x) => x === "✓").length / v.length === 0.75, "faithfulness = 3/4");
  fact(sid, el(sid, "f").text === "supported ÷ claims = 3/4 = 0.75", "faithfulness label");
  const onTopic = [0, 1, 2, 3].filter((i) => !/hostel/.test(el("c12-build2", "k" + i).text)).length;
  fact("c12-build2", onTopic / 4 === 0.5 && el("c12-build2", "f2").text.endsWith("2/4 = 0.50"), "context relevance = 2/4");
  fact("c12-build2", ["k2", "k3"].every((id) => el("c12-build2", id).tone === "trap"), "the two hostel chunks are marked as noise");
  shows("c12-name1", "Ours scored 0.75"); shows("c12-name1", "ours was 0.50");
  const k = sceneById["c12-check"].check;
  fact("c12-check", k.options[k.answer].startsWith("Generation"), "recall 1.0 + faithfulness 0.5 → generation");
}

// --- other checks (answers recomputed from the rules taught) ---
{
  const k2 = sceneById["c02-check"].check;
  const ONLINE = ["Retrieve", "Rerank", "context", "answer", "Citations"], stepOf = { "Chunking each policy file": "offline", "Reranking the fetched chunks": "online", "Embedding every chunk of the handbook": "offline" };
  fact("c02-check", k2.options.filter((o) => stepOf[o] === "online").length === 1 && stepOf[k2.options[k2.answer]] === "online", "exactly one online step");
  void ONLINE;
  fact("c02-name2", ["n2", "n3", "n4", "n5"].map((id) => el("c02-name2", id).text).join("|") === "Top-k search|Rerank + pack|LLM answer|Citations", "online row labels (instructor p. 11)");
  fact("c02-name1", ["o1", "o2", "o3", "o4", "o5"].map((id) => el("c02-name1", id).text).join("|") === "Source files|Parse/clean|Chunk|Embed|Search index", "offline row labels (instructor p. 11)");
  fact("c06-check", /^Rewrite the query/.test(sceneById["c06-check"].check.options[sceneById["c06-check"].check.answer]), "Q38 answer D");
  fact("c06-check", sceneById["c06-check"].check.options.length === 4 && sceneById["c06-check"].check.answer === 3, "Q38 printed order, answer D");
  fact("c04-check", sceneById["c04-check"].check.options[sceneById["c04-check"].check.answer] === "Structure-aware chunking", "manuals → structure-aware (her table)");
  fact("c04-name", TB.strat.rows.find((r) => r.head === "Structure-aware").cells[1] === "manuals and reports", "her table row");
  fact("c07-check", /^Hybrid/.test(sceneById["c07-check"].check.options[sceneById["c07-check"].check.answer]), "code + paraphrase → hybrid");
  fact("c13-check", /^Hybrid/.test(sceneById["c13-check"].check.options[sceneById["c13-check"].check.answer]), "retrieval miss → hybrid + rewriting");
  fact("c03-check", /text never came out/.test(sceneById["c03-check"].check.options[sceneById["c03-check"].check.answer]), "bad parsing");
  fact("c01-check", /no training run/.test(sceneById["c01-check"].check.options[sceneById["c01-check"].check.answer]), "RAG: replace the file");
  const k14 = sceneById["c14-check"].check, L = "N R R N N R".split(" ");
  fact("c14-check", k14.options[k14.answer] === `P@3 = ${r3(hits(L, 3) / 3)} and RR = ${rr(L)}`, "P@3 = 0.667, RR = 0.5");
  fact("c14-check", hits(L, 3) / 3 === 2 / 3 && firstR(L) === 2, "list facts");
  shows("c14-recap2", "→ 0.611"); shows("c14-recap2", "→ 0.972"); shows("c14-recap2", "→ 9"); shows("c14-recap2", "→ 8");
  const diag = TB.diag.rows.map((r) => r.cells[1].replace(/\n/g, " "));
  fact("c13-build2", diag.join("|") === "indexing: old version kept|retrieval|generation|context construction", "B16(b) stages");
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "Retrieval-Augmented Generation": /\bRAG\b|[Rr]etrieval-[Aa]ugmented [Gg]eneration/,
  "retrieval": /\bretriev(?:al|als|e|es|ed|er|ers|ing)\b/i,
  "parametric knowledge": /(?<!non-)\bparametric\b/i,
  "non-parametric knowledge": /\bnon-parametric\b/i,
  "hallucination": /\bhallucinat\w*/i,
  "offline pipeline": /\boffline\b/i,
  "parsing": /\bpars(?:e|es|ed|ing|er|ers)\b/i,
  "chunk": /\bchunk(?:s|ed|ing)?\b/i,
  "embedding": /\bembed(?:s|ded|ding|dings)?\b/i,
  "search index": /\bindex(?:es|ed|ing)?\b/i,
  "online pipeline": /\bonline\b/i,
  "top-k": /\btop-k\b/i,
  "reranker": /\brerank\w*|\bre-rank\w*/i,
  "citation": /\bcit(?:e|es|ed|ing|ation|ations)\b/i,
  "ingestion": /\bingest\w*/i,
  "metadata": /\bmetadata\b/i,
  "fixed-size chunking": /\bfixed-size\b/i,
  "recursive chunking": /\brecursive\b/i,
  "structure-aware chunking": /\bstructure-aware\b/i,
  "semantic chunking": /\bsemantic chunking\b/i,
  "chunk size": /\bchunk sizes?\b/i,
  "overlap": /\boverlap\w*/i,
  "stride": /\bstrides?\b/i,
  "query": /\bquer(?:y|ies)\b/i,
  "query rewriting": /\brewrit\w*/i,
  "multi-query": /\bmulti-query\b/i,
  "dense retrieval": /\bdense\b/i,
  "sparse retrieval": /\bsparse\b/i,
  "hybrid retrieval": /\bhybrid\b/i,
  "metadata filter": /\bfilter\w*/i,
  "context window": /\bcontext windows?\b/i,
  "context budget": /\bcontext budgets?\b/i,
  "context construction": /\bcontext construction\b/i,
  "prompt augmentation": /\bprompt augmentation\b/i,
  "grounded generation": /\bground(?:ed|ing)\b/i,
  "abstain": /\babstain\w*|\babstention\b/i,
  "Precision@k": /\bprecision\b|\bP@/i,
  "Recall@k": /\brecall\b|\bR@/i,
  "reciprocal rank": /\breciprocal rank\b|\bRR\b/,
  "MRR": /\bMRR\b/,
  "graded relevance": /\bgraded\b/i,
  "DCG": /\bDCG\b/,
  "IDCG": /\bIDCG\b/,
  "nDCG": /\bnDCG\b/,
  "faithfulness": /\bfaithful\w*/i,
  "answer relevance": /\banswer relevance\b/i,
  "context relevance": /\bcontext relevance\b/i,
  "retrieval miss": /\bretrieval miss(?:es)?\b/i,
  "context overload": /\bcontext overload\b/i,
  "stale index": /\bstale\b/i,
  "permission leak": /\bpermission leaks?\b/i,
  "unsupported synthesis": /\bunsupported synthesis\b/i,
  "retrieval failure": /\bretrieval failures?\b/i,
  "generation failure": /\bgeneration failures?\b/i,
  "HyDE": /\bHyDE\b/,
  "small-to-big retrieval": /\bsmall-to-big\b/i,
  "multi-hop retrieval": /\bmulti-hop\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of Object.keys(TERMS)) if (!walk.glossary[k]) err("glossary", `term "${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

const namedAt = {};
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
for (const s of scenes) {
  s.reveals.forEach((r, ri) => {
    for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
      const bt = m[1];
      const term = Object.keys(TERMS).find((k) => k.toLowerCase() === bt.toLowerCase())
        ?? Object.keys(TERMS).find((k) => new RegExp("^(?:" + TERMS[k].source + ")$", TERMS[k].flags).test(bt));
      if (!term) { err(s.id, `bold "${bt}" is not a glossary term (bold is for new terms only)`); continue; }
      if (s.kind !== "name") err(s.id, `term "${term}" is bolded outside a Name-it scene`);
      if (namedAt[term]) err(s.id, `term "${term}" bolded again (first at ${namedAt[term].scene})`);
      else namedAt[term] = { scene: s.id, reveal: ri, index: m.index };
    }
  });
}
for (const term of Object.keys(TERMS)) if (!namedAt[term]) err("glossary", `term "${term}" is never named (bolded) in a Name-it scene`);

// Visible-at-start stage text (elements: not hidden; tables: not in stage.hidden).
const initialText = (s) => {
  if (s.stage.items) return s.stage.items.filter((e) => !e.hidden).map((e) => [e.id, e.text]);
  if (s.stage.kind === "table") {
    const t = TB[s.stage.ref], hid = new Set(s.stage.hidden || []), out = [];
    t.cols.forEach((c) => { if (!hid.has(`col:${c}`)) out.push([`col:${c}`, c]); });
    for (const r of t.rows) { if (!hid.has(r.head)) out.push([r.head, r.head]); t.cols.forEach((c, i) => { if (!hid.has(`${r.head}:${c}`)) out.push([`${r.head}:${c}`, r.cells[i]]); }); }
    return out;
  }
  return [];
};
for (const s of scenes) {
  for (const [term, re] of Object.entries(TERMS)) {
    const at = namedAt[term];
    if (!at) continue;
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    if (order[s.id] < order[at.scene]) {
      const hit = allText(s).match(g);
      if (hit) err(s.id, `uses "${hit[0]}" (term "${term}") before its Name-it scene ${at.scene}`);
    } else if (s.id === at.scene) {
      s.reveals.forEach((r, ri) => {
        const body = [r.text, r.hinglish || ""].join("\n");
        const boldSpans = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        for (const m of body.matchAll(g)) {
          if (boldSpans.some(([a, z]) => m.index >= a && m.index < z && !(ri === at.reveal && a === at.index))) continue;
          if (ri < at.reveal || (ri === at.reveal && m.index < at.index)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
        }
      });
      for (const [id, t] of initialText(s)) { g.lastIndex = 0; if (g.test(t)) err(s.id, `initial stage element ${id} shows "${term}" before it is named`); }
      // texts set by moves in reveals before the naming reveal
      s.reveals.slice(0, at.reveal).forEach((r) => (r.moves || []).forEach((m) => { if (m.do === "set") { g.lastIndex = 0; if (g.test(m.text)) err(s.id, `a set before the naming reveal shows "${term}"`); } }));
    }
  }
}

let interactive = 0;
for (const s of scenes) {
  const n = words(s.reveals.map((r) => r.text + " " + (r.hinglish || "")).join(" "));
  s._words = n;
  if (s.kind === "check" || s.kind === "try") { if (n < 8 || n > 60) err(s.id, `${n} words in reveals; check/try scenes allow 8–60`); interactive++; }
  else if (n < 40 || n > 90) err(s.id, `${n} words; spec allows 40–90 per scene`);
  if (s.check) {
    const wn = words(s.check.why);
    if (wn < 25 || wn > 90) err(s.id, `check.why has ${wn} words; want 25–90`);
  }
  const markTexts = [...s.reveals.map((r) => r.text), s.check?.prompt || ""].join("\n");
  const marks = [...markTexts.matchAll(MARK_RE)];
  if (marks.length > 5) err(s.id, `${marks.length} marked spans; max 5`);
  const exam = marks.filter((m) => m[5] !== undefined);
  if (exam.length && s.kind !== "exam") err(s.id, "[[exam]] marks are for exam scenes only");
  if (s.kind === "exam" && !exam.length) err(s.id, "exam scene has no [[exam]] line");
  if (s.check?.options) {
    const ans = plain(s.check.options[s.check.answer]).trim();
    for (const m of marks) { const inner = plain(m.slice(1).find((x) => x !== undefined)); if (inner.includes(ans)) err(s.id, `highlight "${inner}" contains the check answer`); }
    for (const e of s.stage.items || []) if (e.tone === "look" && e.text && ans.includes(e.text)) err(s.id, `stage highlights the answer (${e.id})`);
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 25) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
  if (/\bread\b/i.test(s.reveals.map((r) => r.text).join(" ")) && /\bread (?:it|the code|the program)\b/i.test(s.reveals.map((r) => r.text).join(" "))) warn(s.id, "check the verb “read” (learner found it ambiguous)");
}
counts.c = scenes.length;

const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, exam: 7 };
const RANK_RECAP = { recap: 0, build: 1, check: 2, exam: 3 };
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  const isRecap = kinds.includes("recap");
  const rank = isRecap ? RANK_RECAP : RANK;
  for (const k of kinds) if (rank[k] === undefined) err(c.id, `scene kind ${k} not allowed in ${isRecap ? "a recap" : "a teaching"} concept`);
  for (let i = 1; i < kinds.length; i++) if (rank[kinds[i]] < rank[kinds[i - 1]]) err(c.id, `scene order ${kinds.join(" → ")} breaks the spec order`);
  const req = isRecap ? ["recap", "exam"] : ["why", "build", "name", "exam"];
  for (const k of req) if (!kinds.includes(k)) err(c.id, `missing compulsory ${k} scene`);
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one Check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (!isRecap && hing === 0) err(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues; aim for about one`);
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}% of scenes; max 22%`);

// gap-map: every gap item of block 11 is taught by a real concept with a Build scene
{
  const videos = JSON.parse(readFileSync(join(root, "subjects/nlp/videos.json"), "utf8"));
  const gaps = (videos.blocks.find((b) => b.block === "11")?.gaps || []).map((g) => g.item);
  let map = {};
  try { map = JSON.parse(readFileSync(join(here, "gap-map.json"), "utf8")); } catch { err("gap-map", "gap-map.json missing"); }
  for (const g of gaps) {
    const cid = map[g];
    const c = walk.concepts.find((x) => x.id === cid);
    fact("gap-map", !!c && c.scenes.some((s) => s.kind === "build"), `gap "${g}" → ${cid}: no concept with a Build scene`);
  }
  for (const k of Object.keys(map)) fact("gap-map", gaps.includes(k), `gap-map key "${k}" is not a gap of block 11`);
}

// =====================================================================
// REPORT
// =====================================================================
const byKind = {};
for (const s of scenes) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
const wordsAll = scenes.filter((s) => !["check", "try"].includes(s.kind)).map((s) => s._words);
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms, ${Object.keys(TB).length} tables`);
console.log(`(0) web/lib/walk/schema.ts parseWalk: ${schemaOk ? "OK" : "FAILED"}`);
console.log("scenes by kind:", Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(", "));
console.log(`checks + try-its: ${interactive}/${scenes.length} = ${(share * 100).toFixed(1)}%`);
console.log(`words per explanation scene: min ${Math.min(...wordsAll)}, max ${Math.max(...wordsAll)}, mean ${(wordsAll.reduce((a, b) => a + b, 0) / wordsAll.length).toFixed(0)}`);
console.log(`(a) ids + moves + layout: ${counts.a} scenes simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${counts.b}`);
console.log(`(c) text lint: ${counts.c} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
