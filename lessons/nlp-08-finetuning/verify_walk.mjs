// Verifies lessons/nlp-08-finetuning/walk.json (walkthrough v2, NLP block 08).
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON lessons/nlp-08-finetuning/verify_walk.mjs
// (a) the real zod schema and cross-reference pass of web/lib/walk/schema.ts (parseWalk), then
//     ids, move references, and no overlap or off-stage element after any reveal (elements
//     stages); table stages: every move and hidden id names a real cell;
// (b) recomputes every fact: the SFT token losses, training memory per weight, the rank-1 grid,
//     LoRA shapes, α/r scaling, the hand update and both forward paths, LoRA parameter counts
//     and percentages, bytes per format and model memory, 2^b values, uniform 4-bit levels and
//     nearest-level rounding (drawn dot positions too), absmax int8 with and without an outlier,
//     the NF4 levels rebuilt from normal quantiles, QLoRA memory and double quantization, the
//     method decisions, the Sample Paper B Q13 numbers, and every Check answer; table cells
//     must equal the computed values;
// (c) lints the text rules of spec §3–§4.
// Exit code 1 if any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const walk = JSON.parse(readFileSync(join(here, "walk.json"), "utf8"));
const { parseWalk } = await import(join(here, "../../web/lib/walk/schema.ts"));

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const counts = { a: 0, b: 0, c: 0 };

// ---------- the engine's own schema ----------
try {
  const { lint } = parseWalk(walk, "nlp-08-finetuning/walk.json");
  for (const w of lint.warnings) warn("schema.ts", w);
} catch (e) {
  for (const p of e.problems ?? [String(e)]) err("schema.ts", p);
}

const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data?.tables ?? {};

// =====================================================================
// (a) SCHEMA AND LAYOUT
// =====================================================================
const EL_TYPES = ["text", "code", "chip", "box", "slot", "label", "char"];
const TONES = ["ink", "look", "reason", "trap", "exam", "muted"];
const MOVES = ["appear", "dim", "undim", "mark", "unmark", "hide", "group", "fly", "trace", "arrow", "set", "copy", "tone"];

const seen = new Set();
const uniq = (id, where) => { if (seen.has(id)) err(where, `duplicate id "${id}"`); seen.add(id); };
for (const c of walk.concepts) { uniq(c.id, "concept"); for (const s of c.scenes) uniq(s.id, "scene"); }
if (walk.concepts.length < 8 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; spec allows 8–14`);

// = web/lib/walk/model.ts elSize; third value = width the text itself needs
function sizeOf(el) {
  const n = Array.from(el.text ?? "").length;
  switch (el.type) {
    case "char": return [el.w ?? 40, 52, 0];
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

function tableIds(t, stage) {
  const ids = new Set();
  for (const c of t.cols) ids.add(`col:${c}`);
  for (const g of t.groups ?? []) ids.add(`group:${g.label}`);
  for (const r of t.rows) { ids.add(r.head); for (const c of t.cols) ids.add(`${r.head}:${c}`); }
  if (stage.reason !== undefined) ids.add("reason");
  return ids;
}
const cellOf = (ref, head, col) => {
  const t = tables[ref], r = t?.rows.find((x) => x.head === head);
  return r ? r.cells[t.cols.indexOf(col)] : undefined;
};

const finalStates = {};
const tableFinal = {}; // sceneId -> {visible:Set, text:Map}
for (const s of scenes) {
  const w = s.id;
  if (s.legacyStep !== undefined) err(w, "NLP walks have no lesson.js: leave legacyStep out");
  const stage = s.stage;
  if (stage?.kind === "table") {
    const t = tables[stage.ref];
    if (!t) { err(w, `table "${stage.ref}" missing from data.tables`); continue; }
    const ids = tableIds(t, stage);
    for (const h of stage.hidden ?? []) if (!ids.has(h)) err(w, `hidden "${h}" is not a cell of ${stage.ref}`);
    const vis = new Set([...ids].filter((i) => !(stage.hidden ?? []).includes(i)));
    const txt = new Map();
    for (const r of t.rows) for (const c of t.cols) txt.set(`${r.head}:${c}`, r.cells[t.cols.indexOf(c)]);
    if (stage.reason !== undefined) txt.set("reason", stage.reason);
    for (const rv of s.reveals) for (const m of rv.moves || []) {
      if (!["appear", "dim", "undim", "mark", "unmark", "hide", "tone", "set", "trace"].includes(m.do)) err(w, `${m.do} is not allowed on a table stage`);
      for (const id of m.ids || m.path || (m.id ? [m.id] : [])) if (!ids.has(id)) err(w, `${m.do} names "${id}", not a cell of ${stage.ref}`);
      if (m.do === "appear") m.ids.forEach((i) => vis.add(i));
      if (m.do === "hide") m.ids.forEach((i) => vis.delete(i));
      if (m.do === "set") txt.set(m.id, m.text);
      if (m.do === "mark") for (const i of m.ids) if (!vis.has(i)) err(w, `marks hidden cell "${i}"`);
    }
    tableFinal[w] = { vis, txt };
    continue;
  }
  if (!stage || stage.kind !== "elements") { err(w, "stage must be elements or table"); continue; }
  const els = new Map();
  for (const el of stage.items) {
    if (els.has(el.id)) err(w, `duplicate element id ${el.id}`);
    if (!EL_TYPES.includes(el.type)) err(w, `${el.id}: bad type ${el.type}`);
    if (el.tone && !TONES.includes(el.tone)) err(w, `${el.id}: bad tone ${el.tone}`);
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
      if (nd > wd) err(w, `${lbl}: text of ${e.id} ("${e.text}") is wider than its w=${wd}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(w, `${lbl}: ${vis[i].id} overlaps ${vis[j].id}`);
  };
  checkState("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves || []) {
      const ctx = `reveal ${ri + 1} ${m.do}`;
      if (!MOVES.includes(m.do)) { err(w, `${ctx}: unknown move`); continue; }
      if (["appear", "dim", "undim", "mark", "unmark", "hide"].includes(m.do)) {
        for (const id of m.ids) { const e = need(id, ctx); if (e) { if (m.do === "appear") e.visible = true; if (m.do === "hide") e.visible = false; if (m.do === "mark" && !e.visible) err(w, `${ctx}: marks hidden ${id}`); } }
      } else if (m.do === "tone") {
        for (const id of m.ids) { const e = need(id, ctx); if (e) e.tone = m.tone; }
      } else if (m.do === "trace") {
        for (const id of m.path) { const e = need(id, ctx); if (e && !e.visible) err(w, `${ctx}: traces hidden ${id}`); }
      } else if (m.do === "arrow") {
        const a = need(m.from, ctx), b = need(m.to, ctx);
        if (a && b && (!a.visible || !b.visible)) err(w, `${ctx}: arrow ${m.from}→${m.to} touches a hidden element`);
      } else if (m.do === "set") {
        const e = need(m.id, ctx);
        if (e) e.text = m.text;
      } else err(w, `${ctx}: move not used by this block`);
    }
    checkState(`after reveal ${ri + 1}`);
  });
  finalStates[w] = els;
}
counts.a = scenes.length;

// =====================================================================
// (b) FACTS
// =====================================================================
const fact = (where, ok, msg) => { counts.b++; if (!ok) err(where, `FACT: ${msg}`); };
const tableText = (s) => {
  if (s.stage.kind !== "table") return [];
  const t = tables[s.stage.ref];
  return [t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]), s.stage.reason ?? ""];
};
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish || ""])];
  if (s.stage?.items) parts.push(...s.stage.items.map((e) => e.text));
  parts.push(...tableText(s));
  for (const r of s.reveals) for (const m of r.moves || []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options || []), s.check.why, ...Object.values(s.check.wrong || {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const el = (sid, id) => finalStates[sid]?.get(id);
const finalText = (sid, id) => el(sid, id)?.text;
const ans = (sid) => { const k = sceneById[sid].check; return k.options[k.answer]; };
const optsWhere = (sid, pred) => sceneById[sid].check.options.map((o, i) => (pred(o) ? i : -1)).filter((i) => i >= 0);
const oneRight = (sid, pred, msg) => { const ok = optsWhere(sid, pred); fact(sid, ok.length === 1 && ok[0] === sceneById[sid].check.answer, `${msg}: matching options ${ok}, answer ${sceneById[sid].check.answer}`); };

const near = (x, y, tol = 5e-4) => Math.abs(x - y) <= tol;
const fx = (x, d) => x.toFixed(d);
const fmt = (n) => n.toLocaleString("en-US");
const num = (s) => Number(String(s).replace(/,/g, "").replace(/−/g, "-").replace(/[^0-9.\-]/g, ""));
const cellsOf = (ref, head) => tables[ref].rows.find((r) => r.head === head)?.cells;
const cellIs = (sid, ref, head, col, want) => fact(sid, cellOf(ref, head, col) === want, `${ref} ${head}:${col} = "${cellOf(ref, head, col)}", want "${want}"`);
const roundAway = (x) => Math.sign(x) * Math.round(Math.abs(x)); // halves away from zero
const minus = (s) => s.replace(/-/g, "−");
const GB = (params, bytes) => (params * bytes) / 1e9;
const lora = (r, din, dout) => r * din + dout * r;
const B = 1e9;

// ---------- c01 ----------
{
  fact("c01-build", tables.stages.rows.length === 5 && tables.stages.cols.join() === "stage 1,stage 2", "two-stage table shape");
  fact("c01-build", cellOf("stages", "starts from", "stage 2") === "stage 1's weights", "stage 2 starts from stage 1's weights");
  fact("c01-check", sceneById["c01-check"].check.answer === 0 && /already encode language/.test(ans("c01-check")), "checkpoint 1 answer");
}

// ---------- c02 SFT loss ----------
{
  const P = { 1: 0.2, 2: 0.8, 3: 0.5 };
  const L = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, -Math.log(p)]));
  for (const k of ["1", "2", "3"]) {
    cellIs("c02-build3", "sftloss", k, "p", fx(P[k], 2));
    cellIs("c02-build3", "sftloss", k, "−ln p", fx(L[k], 3));
  }
  const mean = (L[1] + L[2] + L[3]) / 3;
  cellIs("c02-build3", "sftloss", "mean", "−ln p", fx(mean, 3));
  // prefixes grow by the previous "next" token
  const t = tables.sftloss.rows;
  fact("c02-build3", t[1].cells[0] === `${t[0].cells[0]} ${t[0].cells[1]}` && t[2].cells[0] === `${t[1].cells[0]} ${t[1].cells[1]}`, "each prefix = previous prefix + previous next token");
  shows("c02-build3", `(${fx(L[1], 3)} + ${fx(L[2], 3)} + ${fx(L[3], 3)}) ÷ 3 = ${fx(mean, 3)}`);
  shows("c02-exam", "0.842");
  fact("c02-check", /Only the answer tokens/.test(ans("c02-check")), "answer-only SFT check");
}

// ---------- c04 memory per trained weight ----------
{
  const parts = ["the weight (16-bit)", "its gradient (16-bit)", "a 32-bit master copy", "Adam's two averages"].map((h) => num(cellOf("mem", h, "bytes")));
  fact("c04-build1", JSON.stringify(parts) === "[2,2,4,8]", `bytes per part ${parts}`);
  fact("c04-build1", num(cellOf("mem", "total", "bytes")) === parts.reduce((a, b) => a + b, 0), "total = 16");
  fact("c04-build1", 16 / 8 === 2 && 32 / 8 === 4, "16 bits = 2 bytes, 32 bits = 4 bytes");
  fact("c04-build2", GB(7 * B, 16) === 112 && GB(7 * B, 2) === 14, "7 B × 16 = 112 GB; × 2 = 14 GB");
  shows("c04-build2", "7,000,000,000 × 16 bytes = 112 GB");
  fact("c04-build3", near(GB(4e6, 16), 0.064, 1e-9), "4 M × 16 bytes = 0.064 GB");
  shows("c04-build3", "4 M × 16 bytes = 0.064 GB");
  fact("c04-check", /no gradients and no optimizer states/.test(ans("c04-check")), "freezing check");
}

// ---------- c05 rank-1 grid ----------
{
  const col = [1, 2, 3], rw = [2, 0, 1];
  fact("c05-build1", tables.grid.cols.join() === rw.join() && tables.grid.rows.map((r) => r.head).join() === col.join(), "grid headers = row and column");
  col.forEach((c) => rw.forEach((v, j) => cellIs("c05-build1", "grid", String(c), String(rw[j]), String(c * v))));
  fact("c05-build1", col.length * rw.length === 9 && col.length + rw.length === 6, "9 cells from 6 numbers");
  fact("c05-why", 4096 * 4096 === 16777216, "4,096² = 16,777,216");
  shows("c05-why", "16,777,216");
  fact("c05-build2", lora(8, 4096, 4096) === 65536, "r = 8 LoRA count 65,536");
  shows("c05-build2", "8 × 4,096 + 4,096 × 8 = 65,536");
}

// ---------- c06 LoRA maths ----------
{
  fact("c06-build2", 16 / 4 === 4 && near(4 * 0.03, 0.12, 1e-12), "Q27: α/r = 4; 4 × 0.03 = 0.12");
  shows("c06-build2", "BA entry 0.03 → 4 × 0.03 = 0.12");
  fact("c06-watch", near(16 * 0.03, 0.48, 1e-12) && near(0.03 / 4, 0.0075, 1e-12), "Q27 distractors 0.48 and 0.0075");
  // the hand example: W0 = I, B = [1; 2], A = [0.5, −1], α = 2, r = 1
  const W0 = [[1, 0], [0, 1]], Bv = [1, 2], Av = [0.5, -1], s = 2 / 1;
  const BA = Bv.map((b) => Av.map((a) => b * a));
  const sBA = BA.map((r) => r.map((v) => s * v));
  const Wp = W0.map((r, i) => r.map((v, j) => v + sBA[i][j]));
  const m = (M) => `[${M.map((r) => r.join(" ")).join("; ")}]`;
  const f = (s) => minus(s);
  fact("c06-build4", finalText("c06-build4", "b1") === f(`BA row 1: 1 × (0.5, −1) = (${BA[0].join(", ")})`), "BA row 1");
  fact("c06-build4", finalText("c06-build4", "b2") === f(`BA row 2: 2 × (0.5, −1) = (${BA[1].join(", ")})`), "BA row 2");
  fact("c06-build4", finalText("c06-build4", "sc") === f(`α / r = 2 → 2·BA = ${m(sBA)}`), "2·BA");
  fact("c06-build4", finalText("c06-build4", "w") === f(`W′ = W₀ + 2·BA = ${m(Wp)}`), `W′ = ${m(Wp)}`);
  shows("c06-build4", f(`= ${m(Wp)}`));
  // two forward paths for x = (1, 1)
  const x = [1, 1];
  const mv = (M, v) => M.map((r) => r.reduce((a, c, j) => a + c * v[j], 0));
  const Ax = Av[0] * x[0] + Av[1] * x[1];
  const path1 = mv(W0, x).map((v, i) => v + s * Bv[i] * Ax);
  const path2 = mv(Wp, x);
  fact("c06-build5", Ax === -0.5 && JSON.stringify(path1) === JSON.stringify(path2) && path1.join() === "0,-1", `paths ${path1} / ${path2}`);
  fact("c06-build5", finalText("c06-build5", "p3") === f(`2·B(Ax) = (${Bv.map((b) => s * b * Ax).join(", ")})`), "2·B(Ax)");
  fact("c06-build5", finalText("c06-build5", "p4") === f(`sum = (${path1.join(", ")})`) && finalText("c06-build5", "m2") === f(`= (${path2.join(", ")})`), "both sums shown");
  // B = 0 start: BA = 0
  fact("c06-build3", Av.map((a) => 0 * a).every((v) => v === 0), "B = 0 gives BA = 0");
  // check: α = 32, r = 8, BA −0.05, W0 0.40
  const want = 0.4 + (32 / 8) * -0.05;
  oneRight("c06-check", (o) => near(num(o), want, 1e-9), `W′ entry ${want}`);
  fact("c06-check", near(num(sceneById["c06-check"].check.options[1]), 0.4 + 32 * -0.05, 1e-9) && near(num(sceneById["c06-check"].check.options[2]), 0.4 + -0.05 / 4, 1e-9) && near(num(sceneById["c06-check"].check.options[3]), 0.4 - 0.05, 1e-9), "c06-check distractors");
}

// ---------- c07 LoRA counts ----------
{
  const pct = (a, b, d) => `${fx((100 * a) / b, d)}%`;
  { // 4,096², r = 8
    const a = 8 * 4096, b = 4096 * 8, l = a + b, full = 4096 * 4096;
    cellIs("c07-build1", "count1", "A (r × d_in)", "value", fmt(a));
    cellIs("c07-build1", "count1", "B (d_out × r)", "value", fmt(b));
    cellIs("c07-build1", "count1", "LoRA total", "value", fmt(l));
    cellIs("c07-build1", "count1", "full", "value", fmt(full));
    cellIs("c07-build1", "count1", "times fewer", "value", `${full / l}×`);
    cellIs("c07-build1", "count1", "% trained", "value", pct(l, full, 2));
  }
  { // 3,072², r = 4
    const l = lora(4, 3072, 3072), full = 3072 * 3072;
    cellIs("c07-build2", "count2", "LoRA", "value", fmt(l));
    cellIs("c07-build2", "count2", "full", "value", fmt(full));
    cellIs("c07-build2", "count2", "times fewer", "value", `${full / l}×`);
    cellIs("c07-build2", "count2", "% trained", "value", pct(l, full, 2));
  }
  { // 7 B, 32 layers, q and v, r = 8
    const pm = lora(8, 4096, 4096), pl = 2 * pm, tot = 32 * pl;
    cellIs("c07-build3", "count3", "per matrix", "value", fmt(pm));
    cellIs("c07-build3", "count3", "per layer (q, v)", "value", fmt(pl));
    cellIs("c07-build3", "count3", "32 layers", "value", fmt(tot));
    cellIs("c07-build3", "count3", "% of model", "value", pct(tot, 7 * B, 2));
  }
  const l = lora(8, 11008, 4096);
  oneRight("c07-check", (o) => num(o) === l, `4,096 × 11,008, r = 8 → ${l}`);
  const o = sceneById["c07-check"].check.options.map(num);
  fact("c07-check", o[1] === lora(8, 4096, 4096) && o[2] === 8 * 11008 && o[3] === 4096 * 11008, "c07-check distractors");
  shows("c07-check", `about ${Math.round((4096 * 11008) / l)} times fewer, about ${fx((100 * l) / (4096 * 11008), 2)}%`);
}

// ---------- c08 formats ----------
{
  const F = { "32-bit float": 32, "16-bit float": 16, "8-bit integer": 8, "4-bit": 4 };
  for (const [h, bits] of Object.entries(F)) {
    const by = bits / 8;
    cellIs("c08-build1", "formats", h, "bits", String(bits));
    cellIs("c08-build1", "formats", h, "bytes", String(by));
    cellIs("c08-build1", "formats", h, "7 B model", `${GB(7 * B, by)} GB`);
    cellIs("c08-build1", "formats", h, "13 B model", `${GB(13 * B, by)} GB`);
  }
  fact("c08-why", GB(13 * B, 2) === 26 && 26 > 24, "13 B × 2 = 26 GB > 24");
  fact("c08-build2", 2 ** 1 === 2 && 2 ** 2 === 4 && 2 ** 4 === 16 && 2 ** 8 === 256, "2^b values");
  oneRight("c08-check", (o) => num(o) === GB(70 * B, 0.5), "70 B in 4-bit = 35 GB");
  const o = sceneById["c08-check"].check.options.map(num);
  fact("c08-check", o[1] === GB(70 * B, 2) && o[2] === GB(70 * B, 4) && o[3] === GB(70 * B, 1), "c08-check distractors 140 / 280 / 70");
}

// ---------- c09 levels, absmax, NF4 ----------
{
  const LX = (v) => Math.round((500 + 420 * v) * 10) / 10;
  const step = 2 / 15;
  const UNI = Array.from({ length: 16 }, (_, k) => -1 + k * step);
  for (let k = 0; k < 16; k++) fact("c09-build1", el("c09-build1", `u${k}`)?.x === LX(UNI[k]), `uniform dot ${k} at its level`);
  fact("c09-build1", fx(step, 3) === "0.133", "step 2/15 = 0.133");
  for (const k of [10, 11, 12]) {
    fact("c09-build1", finalText("c09-build1", `l${k}`) === fx(UNI[k], 3) && el("c09-build1", `l${k}`).x === LX(UNI[k]), `label of level ${k}`);
  }
  const idx = (0.5 + 1) / step, kN = Math.round(idx);
  fact("c09-build1", near(idx, 11.25) && kN === 11 && fx(UNI[kN], 3) === "0.467", "0.5 → k = 11.25 → 11 → 0.467");
  fact("c09-build1", fx(0.5 - UNI[11], 3) === "0.033" && fx(UNI[12] - 0.5, 3) === "0.100", "distances 0.033 and 0.100");
  fact("c09-build1", el("c09-build1", "w").x === LX(0.5), "w chip drawn at 0.5");
  fact("c09-build3", UNI.every((v, k) => el("c09-build3", `e${k}`)?.x === LX(v)), "even strip at the uniform levels");
  // absmax tables
  const absmaxRows = (ref, xs) => {
    const sc = 127 / Math.max(...xs.map(Math.abs));
    for (const x of xs) {
      const h = minus(String(x)), q = roundAway(x * sc), back = q / sc;
      cellIs(ref === "absmax" ? "c09-build2" : "c09-watch", ref, h, "× scale", minus(fx(x * sc, 2)));
      cellIs(ref === "absmax" ? "c09-build2" : "c09-watch", ref, h, "stored q", minus(String(q)));
      cellIs(ref === "absmax" ? "c09-build2" : "c09-watch", ref, h, "q ÷ scale", minus(fx(back, 3)));
      cellIs(ref === "absmax" ? "c09-build2" : "c09-watch", ref, h, "error", fx(Math.abs(back - x), 3));
    }
    return sc;
  };
  const s1 = absmaxRows("absmax", [0.5, -1.2, 0.3, 2.4]);
  const s2 = absmaxRows("absmax24", [0.5, -1.2, 0.3, 24]);
  fact("c09-build2", fx(s1, 2) === "52.92" && sceneById["c09-build2"].stage.reason.endsWith("= 52.92"), "scale 52.92");
  fact("c09-watch", fx(s2, 2) === "5.29" && sceneById["c09-watch"].stage.reason.endsWith("= 5.29"), "scale 5.29");
  fact("c09-build2", near(Math.abs(-1.2 * s1), 63.5, 1e-9), "−1.2 × scale is exactly −63.5 (the half-way case named in the text)");
  const e1 = Math.max(...[0.5, -1.2, 0.3].map((x) => Math.abs(roundAway(x * s1) / s1 - x)));
  const e2 = [0.5, 0.3].map((x) => Math.abs(roundAway(x * s2) / s2 - x));
  fact("c09-watch", e2.every((e) => e / e1 > 6 && e / e1 < 9), `outlier errors ${e2.map((e) => fx(e, 3))} ≈ 7× the old ${fx(e1, 3)} ('roughly seven times')`);
  // NF4: rebuild the 16 levels from normal quantiles (QLoRA create_normal_map, offset 0.9677083)
  const ppf = (p) => { // Acklam's inverse normal CDF
    const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
    const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
    const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    const q = p - 0.5, r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  };
  const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + (i * (b - a)) / (n - 1));
  const off = 0.9677083;
  const pos = lin(off, 0.5, 9).slice(0, -1).map(ppf), neg = lin(off, 0.5, 8).slice(0, -1).map((p) => -ppf(p));
  const raw = [...pos, 0, ...neg].sort((x, y) => x - y), mx = Math.max(...raw);
  const nf4 = raw.map((v) => v / mx);
  fact("c09-build3", nf4.length === 16 && near(nf4[0], -1, 1e-6) && nf4[7] === 0 && near(nf4[15], 1, 1e-9), "NF4: 16 levels, −1, 0 and 1 included");
  for (let k = 0; k < 16; k++) fact("c09-build3", Math.abs(el("c09-build3", `n${k}`).x - (500 + 420 * nf4[k])) <= 0.2, `NF4 dot ${k} at ${fx(nf4[k], 4)}`);
  const gaps = (vs) => vs.slice(1).map((v, i) => v - vs[i]);
  fact("c09-build3", Math.max(...gaps(nf4).slice(6, 9)) < step && Math.min(...[gaps(nf4)[0], gaps(nf4)[14]]) > step, "NF4 crowds near 0 and spreads at the ends");
  // check: 0.25
  const k25 = Math.round((0.25 + 1) / step);
  oneRight("c09-check", (o) => o === fx(UNI[k25], 3), `0.25 → level ${k25} = ${fx(UNI[k25], 3)}`);
  fact("c09-check", near((0.25 + 1) / step, 9.375) && fx(UNI[10] - 0.25, 3) === "0.083" && fx(0.25 - UNI[9], 3) === "0.050", "0.25: 9.375 steps, 0.05 vs 0.083 away");
  fact("c09-check", Number.isInteger(0.25 / (2 / 16)), "0.250 would be a level with step 2/16 (the distractor's slip)");
}

// ---------- c10 QLoRA ----------
{
  const lq = 4 * 40 * lora(16, 5120, 5120);
  const ad = GB(lq, 16);
  cellIs("c10-build2", "qmem", "frozen base", "16-bit base + LoRA", `${GB(13 * B, 2)} GB`);
  cellIs("c10-build2", "qmem", "frozen base", "4-bit base + LoRA", `${GB(13 * B, 0.5)} GB`);
  cellIs("c10-build2", "qmem", "adapters + extras", "16-bit base + LoRA", `${fx(ad, 2)} GB`);
  cellIs("c10-build2", "qmem", "total", "16-bit base + LoRA", `${fx(26 + ad, 2)} GB`);
  cellIs("c10-build2", "qmem", "total", "4-bit base + LoRA", `${fx(6.5 + ad, 2)} GB`);
  cellIs("c10-build2", "qmem", "fits 24 GB?", "16-bit base + LoRA", 26 + ad <= 24 ? "yes" : "no");
  cellIs("c10-build2", "qmem", "fits 24 GB?", "4-bit base + LoRA", 6.5 + ad <= 24 ? "yes" : "no");
  fact("c10-build2", sceneById["c10-build2"].stage.reason.includes(fmt(lq)), "reason quotes 26,214,400");
  const dq1 = 32 / 64, dq2 = 8 / 64 + 32 / (64 * 256);
  fact("c10-build3", dq1 === 0.5 && fx(dq2, 3) === "0.127", `double quantization 0.5 → ${fx(dq2, 3)} bits per weight`);
  shows("c10-build3", "32 ÷ 64 = 0.5");
  fact("c10-check", /Quantization of the frozen base/.test(ans("c10-check")), "checkpoint 5 answer");
}

// ---------- c11 comparison and decisions ----------
{
  const BY = { full: 16, LoRA: 2, QLoRA: 0.5 };
  cellIs("c11-build1", "cmp", "full fine-tuning", "bytes per base weight", "≈16");
  cellIs("c11-build1", "cmp", "LoRA", "bytes per base weight", "2");
  cellIs("c11-build1", "cmp", "QLoRA", "bytes per base weight", "0.5");
  const choose = (p, gpu) => {
    const m = Object.fromEntries(Object.entries(BY).map(([k, b]) => [k, GB(p, b)]));
    // least compromise that fits: LoRA when its base fits (no rounding loss), else QLoRA; full is never chosen on one GPU here
    return { m, pick: m.full <= gpu ? "full" : m.LoRA <= gpu ? "LoRA" : m.QLoRA <= gpu ? "QLoRA" : "none" };
  };
  for (const [h, p, gpu] of [["7 B on 24 GB", 7 * B, 24], ["70 B on 48 GB", 70 * B, 48]]) {
    const { m, pick } = choose(p, gpu);
    for (const k of ["full", "LoRA", "QLoRA"]) cellIs("c11-build2", "decide", h, k, `${fmt(m[k])} GB ${m[k] <= gpu ? "✓" : "✗"}`);
    cellIs("c11-build2", "decide", h, "choose", pick);
  }
  fact("c11-build2", 24 - GB(7 * B, 2) === 10, "10 GB left after LoRA's 14 GB base");
  const { m, pick } = choose(30 * B, 24);
  oneRight("c11-check", (o) => o === pick, `30 B on 24 GB → ${pick}`);
  shows("c11-check", `30 B × 16 bytes = ${m.full} GB`);
  shows("c11-check", `30 B × 2 = ${m.LoRA} GB`);
  shows("c11-check", `30 B × 0.5 = ${m.QLoRA} GB`);
  fact("c11-exam", GB(13 * B, 16) === 208, "13 B × 16 = 208 GB");
}

// ---------- c12 workflow ----------
{
  fact("c12-build3", finalText("c12-build3", "a3") === `α / r = 16 / 8 = ${16 / 8}`, "lora_alpha 16, r 8 → 2");
  fact("c12-build3", finalText("c12-build3", "a4") === `drop ${0.05 * 100}% of inputs`, "dropout 0.05 = 5%");
  const steps = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].map((id) => finalText("c12-build2", id));
  fact("c12-build2", steps.every((t, i) => t.startsWith(`${i + 1} · `)), "eight numbered steps in order");
  fact("c12-check", /held-out prompts/.test(ans("c12-check")), "evaluate on held-out prompts");
}

// ---------- c13 Sample Paper B Q13 ----------
{
  const pm = lora(16, 5120, 5120), pl = 4 * pm, tot = 40 * pl;
  shows("c13-build1", `16 × (5,120 + 5,120) = ${fmt(pm)}`);
  shows("c13-build1", `4 × ${fmt(pm)} = ${fmt(pl)}`);
  shows("c13-build1", `40 × ${fmt(pl)} = ${fmt(tot)}`);
  shows("c13-build1", `≈ ${fx((100 * tot) / (13 * B), 2)}%`);
  shows("c13-build1", `= ${GB(13 * B, 2)} GB`);
  shows("c13-build1", `= ${GB(13 * B, 0.5)} GB`);
  fact("c13-build1", tot === 5120 * 5120, "the whole LoRA budget equals one full 5,120² matrix");
  shows("c13-build2", `≈ ${GB(13 * B, 16)} GB`);
  shows("c13-build2", `6.5 + ${fx(GB(tot, 16), 2)} GB`);
  // blanks: 7 B, 12 GB, r = 8, 4 × 4,096², 32 layers
  const bm = lora(8, 4096, 4096), bl = 4 * bm, bt = 32 * bl;
  fact("c13-build3", finalText("c13-build3", "b1").endsWith(`${GB(7 * B, 2)} GB ${GB(7 * B, 2) <= 12 ? "✓" : "✗"}`), "blank 16-bit");
  fact("c13-build3", finalText("c13-build3", "b2").endsWith(`${GB(7 * B, 0.5)} GB ${GB(7 * B, 0.5) <= 12 ? "✓" : "✗"}`), "blank 4-bit");
  fact("c13-build3", finalText("c13-build3", "b3").endsWith(`= ${fmt(bm)}`) && finalText("c13-build3", "b4").endsWith(`= ${fmt(bl)}`) && finalText("c13-build3", "b5").endsWith(`= ${fmt(bt)}`), "blank counts");
  fact("c13-build3", finalText("c13-build3", "b6").endsWith(`≈ ${fx((100 * bt) / (7 * B), 2)}%`), `blank % ${fx((100 * bt) / (7 * B), 3)}`);
  fact("c13-build3", 8 * (4096 + 4096) === 8 * 8192, "8 × 8,192");
  fact("c13-build4", finalText("c13-build4", "c1").includes(`${GB(7 * B, 16)} GB ✗`) && finalText("c13-build4", "c2").includes(`${GB(7 * B, 2)} GB > 12`) && finalText("c13-build4", "c3").includes(`${GB(7 * B, 0.5)} GB ✓`), "support (c) numbers");
  const ch = 24 * 2 * lora(4, 2048, 2048), full = 24 * 2 * 2048 * 2048;
  oneRight("c13-check", (o) => num(o) === ch, `1.3 B check ${ch}`);
  const o = sceneById["c13-check"].check.options.map(num);
  fact("c13-check", o[1] === 24 * lora(4, 2048, 2048) && o[2] === lora(4, 2048, 2048) && o[3] === full && full / ch === 256, "c13-check distractors and 256×");
  shows("c13-exam", `${fmt(tot)} trainable, about ${fx((100 * tot) / (13 * B), 2)}%`);
}

// ---------- c14 exam card ----------
{
  shows("c14-exam", "16/4 × 0.03 = 0.12");
  shows("c14-exam", `0.5 → ${fx(-1 + 11 * 2 / 15, 3)}`);
  shows("c14-exam", `r = 8 → ${fmt(lora(8, 4096, 4096))} (${(4096 * 4096) / lora(8, 4096, 4096)}×)`);
  shows("c14-exam", `${GB(13 * B, 2)} GB / ${GB(13 * B, 0.5)} GB`);
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "pre-training": /\bpre-?train(?:ing|ed)?\b/i,
  "base model": /\bbase models?\b/i,
  "fine-tuning": /\bfine-?tun(?:e|es|ed|ing)\b/i,
  "curated dataset": /\bcurated\b/i,
  "SFT": /\bSFT\b|\bsupervised fine-tuning\b/i,
  "teacher forcing": /\bteacher forcing\b/i,
  "loss masking": /\bmask(?:s|ed|ing)?\b/i,
  "instruction tuning": /\binstruction[- ]tun(?:ed|ing)\b/i,
  "full fine-tuning": /\bfull fine-tuning\b/i,
  "optimizer state": /\boptimi[sz]er states?\b/i,
  "catastrophic forgetting": /\bcatastrophic\b/i,
  "freeze": /\bfr(?:eez(?:e|es|ing)|ozen)\b/i,
  "PEFT": /\bPEFT\b|\bparameter-efficient\b/i,
  "adapter": /\badapters?\b/i,
  "rank": /\branks?\b/i,
  "LoRA": /\bLoRA\b/,
  "scaling factor": /\bscaling factor\b/i,
  "merging": /\bmerg(?:e|es|ed|ing)\b/i,
  "saving factor": /\bsaving factor\b/i,
  "quantization": /\bquanti[sz](?:e|es|ed|ing|ation)\b/i,
  "quantization level": /\blevels?\b/i,
  "fp32": /\bfp32\b/i,
  "fp16": /\b(?:fp16|bf16)\b/i,
  "int8": /\bint8\b/i,
  "absmax": /\babsmax\b/i,
  "dequantize": /\bdequanti[sz]/i,
  "outlier": /\boutliers?\b/i,
  "NF4": /\bNF4\b|\bNormalFloat\b/i,
  "QLoRA": /\bQLoRA\b/,
  "double quantization": /\bdouble quanti[sz]ation\b/i,
  "paged optimizer": /\bpaged optimi[sz]ers?\b/i,
  "RAG": /\bRAG\b/,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of Object.keys(TERMS)) if (!walk.glossary[k]) err("glossary", `term "${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}ε∅Σ]/u.test(w)).length;

const namedAt = {};
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
scenes.forEach((s) => {
  s.reveals.forEach((r, ri) => {
    for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
      const bt = m[1].toLowerCase();
      const term = Object.keys(TERMS).find((k) => [k, k + "s", k + "es"].map((x) => x.toLowerCase()).includes(bt));
      if (!term) { err(s.id, `bold "${m[1]}" is not a glossary term (bold is for new terms only)`); continue; }
      if (s.kind !== "name") err(s.id, `term "${term}" is bolded outside a Name-it scene`);
      if (namedAt[term]) err(s.id, `term "${term}" bolded again (first at ${namedAt[term].scene})`);
      else namedAt[term] = { scene: s.id, reveal: ri, index: m.index };
    }
  });
});
for (const term of Object.keys(TERMS)) if (!namedAt[term]) err("glossary", `term "${term}" is never named (bolded) in a Name-it scene`);

const visibleStageText = (s) => {
  if (s.stage.kind === "table") {
    const t = tables[s.stage.ref], hid = new Set(s.stage.hidden ?? []);
    const out = [t.corner ?? "", ...t.cols, s.stage.reason ?? ""];
    for (const r of t.rows) { if (!hid.has(r.head)) out.push(r.head); for (const c of t.cols) if (!hid.has(`${r.head}:${c}`) && !hid.has(r.head)) out.push(r.cells[t.cols.indexOf(c)]); }
    return out.join("\n");
  }
  return (s.stage.items || []).filter((e) => !e.hidden).map((e) => e.text).join("\n");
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
      if (g.test(visibleStageText(s))) err(s.id, `initial stage shows "${term}" before it is named`);
    }
  }
}

let interactive = 0;
for (const s of scenes) {
  const txt = s.reveals.map((r) => r.text + " " + (r.hinglish || "")).join(" ");
  const n = words(txt);
  s._words = n;
  if (s.kind === "check" || s.kind === "try") {
    if (n < 8 || n > 60) err(s.id, `${n} words in reveals; check/try scenes allow 8–60`);
    interactive++;
  } else if (n < 40 || n > 90) err(s.id, `${n} words; spec allows 40–90 per scene`);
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
  if (s.check) {
    const a = s.check.options ? plain(s.check.options[s.check.answer]).trim() : s.check.answer;
    for (const m of marks) {
      const inner = plain(m.slice(1).find((x) => x !== undefined));
      if (inner.includes(a)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    for (const e of s.stage.items || []) if (e.tone === "look" && e.text.includes(a)) err(s.id, `stage highlights the answer (${e.id})`);
    // the answer is not given away on the stage: no visible stage text equals the right option
    if (visibleStageText(s).split("\n").includes(a)) err(s.id, "the stage shows the answer");
  }
  for (const r of s.reveals) {
    for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
      const k = sent.split(/\s+/).filter(Boolean).length;
      if (k > 25) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
    }
  }
}
counts.c = scenes.length;

const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, exam: 7, recap: 0 };
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  const isRecap = kinds.includes("recap");
  for (let i = 1; i < kinds.length; i++) if (RANK[kinds[i]] < RANK[kinds[i - 1]]) err(c.id, `scene order ${kinds.join(" → ")} breaks why → picture → build → name → watchout → try → check → exam`);
  const req = isRecap ? ["recap", "exam"] : ["why", "build", "name", "exam"];
  for (const k of req) if (!kinds.includes(k)) err(c.id, `missing compulsory ${k} scene`);
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one Check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  const firstCheck = kinds.indexOf("check");
  if (firstCheck >= 0 && (firstCheck < kinds.indexOf("build") || firstCheck < kinds.indexOf("name"))) err(c.id, "Check before Build/Name-it");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (!isRecap && hing === 0) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues; aim for about one`);
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}% of scenes; max 22%`);

// gap-map.json: every videos.json gap of block 08 is taught by a real concept with Build scenes
{
  const gm = JSON.parse(readFileSync(join(here, "gap-map.json"), "utf8"));
  const vids = JSON.parse(readFileSync(join(here, "../../subjects/nlp/videos.json"), "utf8"));
  const gaps = (vids.blocks.find((b) => b.block === "08")?.gaps ?? []).map((g) => g.item);
  for (const g of gaps) {
    const cid = gm[g];
    const c = walk.concepts.find((x) => x.id === cid);
    fact("gap-map", !!c, `gap "${g}" maps to a concept (${cid})`);
    if (c) fact("gap-map", c.scenes.filter((s) => s.kind === "build").length >= 2, `gap "${g}" concept ${cid} has full Build scenes`);
  }
  for (const k of Object.keys(gm)) fact("gap-map", gaps.includes(k), `gap-map key "${k}" is a videos.json gap`);
}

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
console.log(`(a) schema.ts parseWalk + layout: ${counts.a} scenes simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${counts.b}`);
console.log(`(c) text lint: ${counts.c} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
