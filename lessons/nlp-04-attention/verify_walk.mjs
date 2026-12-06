// Verifies lessons/nlp-04-attention/walk.json (walkthrough v2, NLP block 04).
//   node lessons/nlp-04-attention/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (no overlap, nothing off the stage,
//     text fits its box), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every number is recomputed: dot products, softmax, weighted sums, tanh scores,
//     parameter counts, the check answers and their distractors;
// (c) text lint of spec §3–§4: no term before its Name-it scene, word budgets, marks,
//     scene order, the share of checks.
// Exit code 1 on any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, "..", "..", "web", "lib", "walk");
const { parseWalk } = await import(join(web, "schema.ts"));
const { elSize, fitTable } = await import(join(web, "model.ts"));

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
  const r = parseWalk(raw, "nlp-04-attention");
  walk = r.walk;
  for (const w of r.lint.warnings) warn("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 8 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; 8–14 allowed`);
if (scenes.length < 60 || scenes.length > 110) err("walk", `${scenes.length} scenes; 60–110 wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "NLP walks have no lesson.js: leave legacyStep out");

const rect = (el) => {
  const { w, h } = elSize(el.type, el.text, el.w);
  return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 };
};
// text width estimate, as in block 01's verifier
const need = (el) => {
  const n = Array.from(el.text).length;
  return { chip: n * 18 + 16, code: n * 18, box: n * 12 + 24, text: n * 12, label: n * 10.5, slot: n * 18 + 16 }[el.type] ?? 0;
};
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);

let simulated = 0;
const MIN_FONT = 24; // box px; at 1440 wide the stage is ~0.86 scale, so 24 → ~21 px body size
for (const s of scenes) {
  const st = s.stage;
  if (st.kind === "table") {
    const t = tables[st.ref];
    // widest text a cell ever shows: its data text or any `set` text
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
  const check = (label) => {
    const vis = [...els.values()].filter((e) => e.visible);
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(s.id, `${label}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const w = elSize(e.type, e.text, e.w).w;
      if (need(e) > w + 0.01) err(s.id, `${label}: text of ${e.id} ("${e.text}") is wider than its box ${w}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(s.id, `${label}: ${vis[i].id} overlaps ${vis[j].id}`);
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) els.get(id).visible = true;
      if (m.do === "hide") for (const id of m.ids) els.get(id).visible = false;
      if (m.do === "set") els.get(m.id).text = m.text;
      if (m.do === "arrow" && (!els.get(m.from).visible || !els.get(m.to).visible)) err(s.id, `reveal ${ri + 1}: arrow ${m.from}→${m.to} touches a hidden element`);
      if (["group", "fly", "copy", "push", "pop"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
    }
    check(`after reveal ${ri + 1}`);
  });
  simulated++;
}

// =====================================================================
// (b) FACTS
// =====================================================================
const dot = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0);
const softmax = (e) => { const x = e.map(Math.exp); const S = x.reduce((a, b) => a + b, 0); return { x, S, a: x.map((v) => v / S) }; };
const softmaxPrinted = (exps) => { const S = exps.reduce((a, b) => a + b, 0); return { S, a: exps.map((v) => v / S) }; };
const mix = (a, H) => H[0].map((_, j) => a.reduce((t, ai, i) => t + ai * H[i][j], 0));
const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const nums = (str) => (str.replace(/−/g, "-").replace(/(\d),(\d{3})/g, "$1$2").match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
const decs = (s) => (s.includes(".") ? s.split(".")[1].length : 0);
// A shown number matches x when it equals x rounded to the shown number of decimals.
const near = (shown, x) => {
  const d = decs(String(shown));
  return Math.abs(Number(shown) - round(x, d)) < 1e-9 || Math.abs(Number(shown) - x) <= 0.5 * 10 ** -d + 1e-9;
};
const numStrs = (str) => str.replace(/−/g, "-").replace(/(\d),(\d{3})/g, "$1$2").match(/-?\d+(?:\.\d+)?/g) ?? [];
const cellIs = (t, head, col, expected, where = `tables.${t}`) => {
  const tb = tables[t];
  const r = tb.rows.find((x) => x.head === head);
  const i = tb.cols.indexOf(col);
  if (!r || i < 0) { err(where, `no cell ${head}:${col}`); return; }
  const shown = numStrs(r.cells[i]);
  const exp = [expected].flat();
  fact(where, shown.length === exp.length && shown.every((s, k) => near(s, exp[k])), `${head}:${col} shows "${r.cells[i]}", expected ${JSON.stringify(exp.map((x) => round(x, 4)))}`);
};
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table" && s.stage.reason) parts.push(s.stage.reason);
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);

// --- the instructor's example: s = [0.8, 0.6] ---
const H1 = [[1, 0], [0.5, 1], [1, 1.5]];
const s1 = [0.8, 0.6];
const e1 = H1.map((h) => dot(s1, h));
const heads = ["h₁", "h₂", "h₃"];
heads.forEach((h, i) => {
  cellIs("score", h, "hᵢ", H1[i]);
  cellIs("score", h, "s · hᵢ", [s1[0], H1[i][0], s1[1], H1[i][1]]);
  cellIs("score", h, "eᵢ", e1[i]);
});
const sm1 = softmax(e1);
const exp4 = sm1.x.map((x) => round(x, 4));
const total4 = round(exp4.reduce((a, b) => a + b, 0), 4); // sum of the shown 4-dp exponentials
fact("soft", total4 === 10.4177 && Math.abs(total4 - sm1.S) < 1e-3, `total ${total4}`);
const a3 = sm1.a.map((x) => round(x, 3));
fact("soft", JSON.stringify(a3) === JSON.stringify([0.214, 0.261, 0.525]), `weights ${a3}`);
fact("soft", round(a3.reduce((a, b) => a + b, 0), 3) === 1, "weights do not sum to 1.000");
heads.forEach((h, i) => {
  cellIs("soft", h, "eᵢ", e1[i]);
  cellIs("soft", h, "exp(eᵢ)", sm1.x[i]);
  cellIs("soft", h, "exp ÷ total", [exp4[i], total4]);
  cellIs("soft", h, "αᵢ", sm1.a[i]);
  cellIs("full", h, "hᵢ", H1[i]); cellIs("full", h, "eᵢ", e1[i]); cellIs("full", h, "exp(eᵢ)", sm1.x[i]); cellIs("full", h, "αᵢ", sm1.a[i]);
  // the lecture multiplies the 3-decimal weights
  cellIs("ctx", h, "αᵢ", sm1.a[i]); cellIs("ctx", h, "hᵢ", H1[i]);
  cellIs("ctx", h, "αᵢ × hᵢ", H1[i].map((v) => a3[i] * v));
  cellIs("full", h, "αᵢ × hᵢ", H1[i].map((v) => a3[i] * v));
});
cellIs("soft", "total", "exp(eᵢ)", total4); cellIs("soft", "total", "αᵢ", 1);
cellIs("full", "total", "exp(eᵢ)", total4); cellIs("full", "total", "αᵢ", 1);
const c1r = mix(a3, H1);           // [0.8695, 1.0485] from rounded weights (lecture)
const c1u = mix(sm1.a, H1);        // [0.8695, 1.0491] unrounded
cellIs("ctx", "c = sum", "αᵢ × hᵢ", c1r); cellIs("full", "total", "αᵢ × hᵢ", c1r);
fact("ctx", round(c1r[1], 4) === 1.0485 && round(c1u[1], 4) === 1.0491, `rounding note: ${c1r} vs ${c1u}`);
for (const sid of ["c06-build1", "c06-build2", "c06-watch", "c13-exam", "c10-build1", "c12-build1"]) shows(sid, "1.0485");
shows("c06-watch", "1.0491");
shows("c06-build2", "0.8695"); shows("c06-build1", "0.214 + 0.1305 + 0.525 = 0.8695"); shows("c06-build1", "0 + 0.261 + 0.7875 = 1.0485");
fact("c06-build2", round(a3[0] * 1 + a3[1] * 0.5 + a3[2] * 1, 4) === 0.8695 && round(a3[1] * 1 + a3[2] * 1.5, 4) === 1.0485, "matrix-product lines");
for (const sid of ["c02-build1", "c05-build1", "c13-exam"]) { shows(sid, "0.214"); shows(sid, "0.261"); shows(sid, "0.525"); }
shows("c04-build1", "0.8 + 0 = 0.8"); shows("c04-build2", "0.4 + 0.6 = 1.0"); shows("c04-build2", "0.8 + 0.9 = 1.7"); shows("c04-build2", "3.5");
fact("c04", round(e1.reduce((a, b) => a + b, 0), 6) === 3.5, "scores sum to 3.5");

// --- step 2: s₂ = [0.2, 0.9] ---
const s2 = [0.2, 0.9];
const e2 = H1.map((h) => dot(s2, h));
const sm2 = softmax(e2);
heads.forEach((h, i) => {
  cellIs("step2", h, "s₂ · hᵢ", [s2[0], H1[i][0], s2[1], H1[i][1]]);
  cellIs("step2", h, "eᵢ", e2[i]);
  cellIs("step2", h, "αᵢ", sm2.a[i]);
});
const c2 = mix(sm2.a, H1);
const c2txt = `c₂ = [${round(c2[0], 3)}, ${round(c2[1], 3)}]`;
shows("c07-build2", c2txt); shows("c07-check", c2txt.replace("c₂ = ", "c₂ = "));
for (const sid of ["c02-build2", "c02-name"]) for (const a of sm2.a) shows(sid, round(a, 3).toFixed(3));
fact("step2", round(sm2.a.map((a) => round(a, 3)).reduce((x, y) => x + y, 0), 3) === 1, "step-2 weights sum to 1.000");

// --- softmax properties ---
for (const r of tables.props.rows) {
  const e = nums(r.head);
  const a = softmax(e).a;
  r.cells.forEach((c, i) => fact("props", near(c, a[i]), `${r.head}: α${i + 1} shows ${c}, expected ${round(a[i], 3)}`));
}
fact("props", JSON.stringify(softmax([0, 1, 2]).a.map((x) => round(x, 9))) === JSON.stringify(softmax([1, 2, 3]).a.map((x) => round(x, 9))), "shift invariance");
shows("c05-build2", "0.950");

// --- alignment matrix (illustrative) ---
for (const r of tables.align.rows) {
  const v = r.cells.map(Number);
  fact("align", Math.abs(v.reduce((a, b) => a + b, 0) - 1) < 1e-9, `row ${r.head} does not sum to 1`);
}
const argmax = (head) => { const r = tables.align.rows.find((x) => x.head === head); const v = r.cells.map(Number); return tables.align.cols[v.indexOf(Math.max(...v))]; };
fact("align", argmax("I") === "main" && argmax("eat") === "khaata" && argmax("apples") === "seb", "alignment peaks");
fact("c08-build2", 20 * 20 === 400 && 1000 * 1000 === 1e6, "cost");
shows("c08-build2", "20 × 20 = 400"); shows("c08-build2", "1,000 × 1,000 = 1,000,000");

// --- additive tiny example: s = [1, 0], identity W's, v = [1, 1] ---
const sb = [1, 0];
const Hb = [[0, 1], [1, 1], [-1, 0]];
const bah = Hb.map((h) => { const z = [sb[0] + h[0], sb[1] + h[1]]; const t = z.map(Math.tanh); return { z, t, e: t[0] + t[1] }; });
tables.bah.rows.forEach((r, i) => {
  fact("bah", JSON.stringify(nums(r.head)) === JSON.stringify(Hb[i]), `row head ${r.head}`);
  cellIs("bah", r.head, "Wₛs + Wₕhᵢ", bah[i].z);
  cellIs("bah", r.head, "tanh of each", bah[i].t);
  cellIs("bah", r.head, "v · tanh", bah[i].e);
});
const smb = softmax(bah.map((b) => b.e));
const cb = mix(smb.a, Hb);
shows("c09-build2", `α = [${smb.a.map((x) => round(x, 3).toFixed(3)).join(", ")}] → c = [${cb.map((x) => round(x, 3)).join(", ")}]`);

// --- parameter counts ---
const bahParams = (ds, dh, a) => a * ds + a * dh + a;
fact("c09-build3", bahParams(256, 512, 128) === 98432 && 128 * 256 === 32768 && 128 * 512 === 65536, "A14");
shows("c09-build3", "32,768 + 65,536 + 128 = 98,432");
fact("c09-watch", 32768 + 65536 === 98304, "trap 98,304"); shows("c09-watch", "98,304");
fact("pc", 256 * 256 === 65536 && bahParams(256, 256, 256) === 131328, "size-256 counts");
cellIs("pc", "Luong general", "parameters", [256, 256, 65536]);
cellIs("pc", "Bahdanau", "parameters", [65536, 65536, 256, 131328]);

// --- Luong general and concat ---
const matVec = (W, h) => W.map((row) => dot(row, h));
const wh = matVec([[1, 0], [0, 2]], [3, 1]);
fact("c10-build2", JSON.stringify(wh) === "[3,2]" && dot([1, 2], wh) === 7 && dot([1, 2], [3, 1]) === 5, "general score 7 (trap 5)");
shows("c10-build2", "s · (W h) = 1·3 + 2·2 = 7"); shows("c10-watch", "1·3 + 2·1 = 5");
const sh = [1, 0, 1, 1];
const zc = matVec([[1, 0, 1, 0], [0, 1, 0, -1]], sh);
const ec = Math.tanh(zc[0]) + Math.tanh(zc[1]);
fact("c10-build3", JSON.stringify(zc) === "[2,-1]" && round(ec, 3) === 0.202, `concat ${zc} ${ec}`);
shows("c10-build3", "[2, −1]"); shows("c10-build3", `${round(Math.tanh(2), 3)}, −${round(Math.tanh(1), 3)}`); shows("c10-build3", "= 0.202");

// --- Sample Paper B7(a): printed e⁰ = 1, e² = 7.39 ---
const Hb7 = [[4, 0], [2, 2], [0, 6]];
const smb7 = softmaxPrinted([1, 7.39, 7.39]);
const ab7 = smb7.a;
const ab7r = ab7.map((x) => round(x, 3));
fact("b7", round(smb7.S, 2) === 15.78, "B7 total");
heads.forEach((h, i) => {
  cellIs("b7", h, "hᵢ", Hb7[i]);
  cellIs("b7", h, "eᵢ", [0, 2, 2][i]);
  cellIs("b7", h, "exp(eᵢ)", [1, 7.39, 7.39][i]);
  cellIs("b7", h, "αᵢ", ab7[i]);
  cellIs("b7", h, "αᵢ × hᵢ", Hb7[i].map((v) => ab7[i] * v)); // unrounded weights, as in the notes' final answer
});
cellIs("b7", "total", "exp(eᵢ)", 15.78);
const cb7 = mix(ab7, Hb7);
const cb7r = mix(ab7r, Hb7);
cellIs("b7", "total", "αᵢ × hᵢ", cb7);
shows("c12-build2", `(${round(cb7r[0], 3)}, ${round(cb7r[1], 3)})`);
fact("b7", round(cb7[0], 3) === 1.19 && round(cb7[1], 3) === 3.747, "B7 context");
shows("c13-exam", "(1.190, 3.747)"); shows("c13-exam", "(0.063, 0.468, 0.468)");

// --- Worksheet Q4: s = [2, 1] ---
const Hw = [[1, 0], [0, 1], [1, 1]];
const ew = Hw.map((h) => dot([2, 1], h));
const smw = softmax(ew);
heads.forEach((h, i) => {
  cellIs("ws4", h, "hᵢ", Hw[i]); cellIs("ws4", h, "eᵢ", ew[i]); cellIs("ws4", h, "exp(eᵢ)", smw.x[i]); cellIs("ws4", h, "αᵢ", smw.a[i]);
  cellIs("ws4", h, "αᵢ × hᵢ", Hw[i].map((v) => round(smw.a[i], 3) * v));
});
cellIs("ws4", "total", "exp(eᵢ)", smw.S);
cellIs("ws4", "total", "αᵢ × hᵢ", mix(smw.a, Hw));

// --- check answers and distractors ---
const opt = (sid) => sceneById[sid].check;
const optIs = (sid, i, expected) => fact(sid, nums(opt(sid).options[i]).every((v, k) => near(numStrs(opt(sid).options[i])[k], [expected].flat()[k])), `option ${i} "${opt(sid).options[i]}" ≠ ${expected}`);
optIs("c04-check", opt("c04-check").answer, dot(s1, [1, 1]));
optIs("c04-check", 0, 0.8 * 0.6); optIs("c04-check", 3, 0.7);
const sm567 = softmax([5, 6, 7]).a;
optIs("c05-check", opt("c05-check").answer, sm567); optIs("c05-check", 1, [5 / 18, 6 / 18, 7 / 18]);
fact("c05-check", sm567.every((x, i) => near(round(x, 3).toFixed(3), softmax([1, 2, 3]).a[i])), "shift check");
const q12 = mix([0.5, 0.3, 0.2], [[2, 0], [0, 5], [10, 10]]);
optIs("c06-check", opt("c06-check").answer, q12); optIs("c06-check", 0, [12, 15]); optIs("c06-check", 1, [4, 5]);
optIs("c09-check", opt("c09-check").answer, bahParams(512, 1024, 256));
optIs("c09-check", 0, 256 * 512 + 256 * 1024); optIs("c09-check", 2, bahParams(256, 256, 256)); optIs("c09-check", 3, 256 * 1024 + 256);
const wh2 = matVec([[2, 0], [0, 1]], [3, 1]);
optIs("c10-check", opt("c10-check").answer, dot([1, 2], wh2)); optIs("c10-check", 0, dot([1, 2], [3, 1]));
const smq = softmax([dot([1, 2], [1, 0]), dot([1, 2], [0, 1])]).a;
optIs("c12-check", opt("c12-check").answer, smq); optIs("c12-check", 1, [1 / 3, 2 / 3]);
shows("c12-check", "10.107");
fact("c12-check", round(Math.exp(1) + Math.exp(2), 3) === 10.107, "e + e² total");
// the cat-ate-the-mouse weights sum to 1
fact("c02-watch", Math.abs([0.02, 0.03, 0.05, 0.10, 0.80].reduce((a, b) => a + b) - 1) < 1e-9, "mouse weights sum to 1");
// the "c03-check" etc. are conceptual; their answers are checked by the text lint below

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = { "RNN": /\bRNNs?\b/, "hidden state": /\bhidden states?\b/i, "matrix": /\bmatri(?:x|ces)\b/i, "tanh": /\btanh\b/ };
const TERMS = {
  "encoder": /\bencoders?\b/i,
  "decoder": /\bdecoders?\b/i,
  "context vector": /\bcontext vectors?\b/i,
  "information bottleneck": /\bbottleneck/i,
  "attention": /\battention\b/i,
  "decoder state": /\bdecoder states?\b/i,
  "soft attention": /\bsoft attention\b/i,
  "query": /\bquer(?:y|ies)\b/i,
  "key": /\bkeys?\b/i,
  "value": /\bvalues?\b/i,
  "cross-attention": /\bcross-attention\b/i,
  "self-attention": /\bself-attention\b/i,
  "alignment score": /\balignment scores?\b/i,
  "dot product": /\bdot products?\b/i,
  "scoring function": /\bscoring functions?\b/i,
  "softmax": /\bsoftmax\b/i,
  "attention weights": /\battention weights?\b/i,
  "shift-invariant": /\bshift[- ]invarian\w*/i,
  "weighted sum": /\bweighted sums?\b/i,
  "attention-based encoder–decoder": /\battention-based\b/i,
  "alignment matrix": /\balignment matri(?:x|ces)\b/i,
  "additive attention": /\badditive\b/i,
  "attention size": /\battention size\b/i,
  "multiplicative attention": /\bmultiplicative\b/i,
  "general score": /\bgeneral (?:score|version|attention)\b/i,
  "concat score": /\bconcat\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(PRIOR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));

const namedAt = {};
for (const s of scenes) s.reveals.forEach((r, ri) => {
  for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
    const term = Object.keys(TERMS).find((k) => k.toLowerCase() === m[1].toLowerCase());
    if (!term) { err(s.id, `bold "${m[1]}" is not a glossary term`); continue; }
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

let interactive = 0;
for (const s of scenes) {
  const txt = s.reveals.map((r) => r.text + " " + (r.hinglish ?? "")).join(" ");
  const n = words(txt);
  s._words = n;
  if (s.kind === "check" || s.kind === "try") {
    if (n < 8 || n > 60) err(s.id, `${n} words; check/try scenes allow 8–60`);
    interactive++;
  } else if (s.kind === "recap") {
    if (n < 40 || n > 90) err(s.id, `${n} words; recap allows 40–90`);
  } else if (n < 40 || n > 90) err(s.id, `${n} words; spec allows 40–90 per scene`);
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
    // the answer may not be on the stage at all
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(ans)) err(s.id, `stage element ${e.id} highlights the answer`);
  }
  if (s.check) {
    // options, why and wrong reasons render as rich text: no stray markup such as a matrix's [[
    for (const t of [...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {})]) if (MARK_RE.test(t)) { MARK_RE.lastIndex = 0; err(s.id, `check text has markup: "${t.slice(0, 50)}"`); }
    MARK_RE.lastIndex = 0;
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

// gap map
const gaps = JSON.parse(readFileSync(join(here, "..", "..", "subjects", "nlp", "videos.json"), "utf8")).blocks.find((b) => b.block === "04")?.gaps ?? [];
const gapMap = JSON.parse(readFileSync(join(here, "gap-map.json"), "utf8"));
for (const g of gaps) {
  const item = typeof g === "string" ? g : g.item ?? g.topic ?? JSON.stringify(g);
  if (!gapMap[item]) err("gap-map", `gap "${item}" has no concept`);
}
for (const [g, cid] of Object.entries(gapMap)) if (!walk.concepts.some((c) => c.id === cid)) err("gap-map", `"${g}" → unknown concept ${cid}`);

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
console.log(`(a) schema (zod + cross-refs) passed; layout: ${simulated} stages simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${facts}`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
