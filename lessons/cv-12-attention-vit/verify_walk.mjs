// Verifies lessons/cv-12-attention-vit/walk.json (walkthrough v2, CV block 12, L13 · Attention and ViT).
//   node lessons/cv-12-attention-vit/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy), so nothing
//     overlaps, leaves the 1000×600 stage or outgrows its box, and no arrow touches a hidden element;
//     tables fit at >= 24 px;
// (b) every number recomputed: dot products, scaling, softmax, weighted sums (worksheet example,
//     Contest 2 Q22, P1, the saturation table and the slips), dₖ = D/h, ViT token counts and cost,
//     receptive-field reach; every check answer;
// (c) text lint (spec §3–§4 and the CV walk brief): no term before its Name-it scene, abbreviations
//     spelled out at first use, word budgets, marks, scene order, checks are real questions,
//     check share, [[exam]] only in exam scenes, the links and the final recap and exam card.
// Exit code 1 on any error.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, "..", "..", "web", "lib", "walk");
const { parseWalk } = await import(join(web, "schema.ts"));
const { elSize, fitTable } = await import(join(web, "model.ts"));
const { typedAnswerMatches } = await import(join(web, "answer.ts"));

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
  const r = parseWalk(raw, "cv-12-attention-vit");
  walk = r.walk;
  for (const w of r.lint.warnings) err("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 8) err("walk", `${walk.concepts.length} concepts; top-priority blocks want 8+`);
if (scenes.length < 50) err("walk", `${scenes.length} scenes; top-priority blocks want 50+`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "no lesson.js: leave legacyStep out");

const rect = (el) => {
  const { w, h } = elSize(el.type, el.text, el.w);
  return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 };
};
const need = (el) => {
  const n = Array.from(el.text).length;
  return { chip: n * 18 + 16, code: n * 18, box: n * 12 + 24, text: n * 12, label: n * 10.5, slot: n * 18 + 16, char: 0 }[el.type] ?? 0;
};
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);
const MIN_FONT = 24;
let simulated = 0;
for (const s of scenes) {
  const st = s.stage;
  if (st.kind === "table") {
    const t = tables[st.ref];
    const fit = fitTable(t, { reason: st.reason !== undefined });
    if (fit.mode === "fit") {
      if (fit.overflow) err(s.id, `table ${st.ref} overflows the stage`);
      if (fit.font < MIN_FONT) err(s.id, `table ${st.ref} fits only at ${fit.font} px (< ${MIN_FONT})`);
    }
    if (Array.from((st.reason ?? "").replace(/==|\+\+|!!|\*\*/g, "")).length * 12 > 940) err(s.id, `reason line too long: "${st.reason}"`);
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const orig = new Map(st.items.map((el) => [el.id, el]));
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
  const arrows = [];
  const check = (lbl) => {
    const vis = [...els.values()].filter((e) => e.visible);
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(s.id, `${lbl}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const w = elSize(e.type, e.text, e.w).w;
      if (need(e) > w + 0.01) err(s.id, `${lbl}: text of ${e.id} ("${e.text}") is wider than its box ${w}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(s.id, `${lbl}: ${vis[i].id} overlaps ${vis[j].id}`);
    for (const [a, b] of arrows) for (const id of [a, b]) if (!els.get(id)?.visible) err(s.id, `${lbl}: arrow ${a}→${b} touches hidden ${id}`);
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) els.get(id).visible = true;
      if (m.do === "hide") for (const id of m.ids) els.get(id).visible = false;
      if (m.do === "set") els.get(m.id).text = m.text;
      if (m.do === "arrow") arrows.push([m.from, m.to]);
      if (m.do === "fly") {
        const e = els.get(m.id), t = orig.get(m.to);
        e.x = t.x; e.y = t.y; e.visible = true;
        if (t.type === "slot") els.get(m.to).visible = false;
      }
      if (m.do === "copy") {
        const src = els.get(m.id);
        const [x, y] = Array.isArray(m.to) ? m.to : [orig.get(m.to).x, orig.get(m.to).y];
        els.set(m.as, { ...src, id: m.as, x, y, visible: true });
      }
      if (["group", "push", "pop"].includes(m.do)) err(s.id, `${m.do} is not simulated by this verifier`);
    }
    check(`after reveal ${ri + 1}`);
  });
  simulated++;
}

// =====================================================================
// (b) FACTS
// =====================================================================
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") {
    const t = tables[s.stage.ref];
    parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]), s.stage.reason ?? "");
  }
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const f3 = (x) => x.toFixed(3);
const dot = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0);
function attention(q, K, V, dk, decimals = 3) {
  const scores = K.map((k) => dot(q, k));
  const scaled = scores.map((x) => x / Math.sqrt(dk));
  const ex = scaled.map(Math.exp);
  const sum = ex.reduce((a, b) => a + b, 0);
  const w = ex.map((e) => e / sum);
  const wr = w.map((x) => Number(x.toFixed(decimals)));
  const out = V[0].map((_, j) => wr.reduce((n, wi, i) => n + wi * V[i][j], 0));
  return { scores, scaled, ex, sum, w, wr, out };
}
const V3 = [[1, 0], [0, 1], [1, 1]];
const row = (t, h) => tables[t].rows.find((r) => r.head === h).cells;
const col = (t, c) => tables[t].cols.indexOf(c);
const checkAttTable = (t, q, K, exDec) => {
  const A = attention(q, K, V3, 4);
  ["k₁", "k₂", "k₃"].forEach((h, i) => {
    const r = row(t, h);
    fact(t, r[col(t, "k")] === `[${K[i].join(",")}]`, `${t} ${h} key`);
    fact(t, Number(r[col(t, "q · k")]) === A.scores[i], `${t} ${h} score ${A.scores[i]}`);
    fact(t, Math.abs(Number(r[col(t, "÷ 2")]) - A.scaled[i]) < 1e-9, `${t} ${h} scaled`);
    fact(t, r[col(t, "eˣ")] === A.ex[i].toFixed(exDec), `${t} ${h} exp ${A.ex[i].toFixed(exDec)}`);
    fact(t, r[col(t, "share")] === f3(A.w[i]), `${t} ${h} weight ${f3(A.w[i])} vs ${r[col(t, "share")]}`);
    const wv = V3[i].map((v) => (v ? f3(A.wr[i]) : "0"));
    fact(t, r[col(t, "share × v")] === `[${wv.join(", ")}]`, `${t} ${h} weighted value ${wv}`);
  });
  const s = row(t, "sum");
  fact(t, s[col(t, "eˣ")] === A.sum.toFixed(exDec), `${t} sum of exps ${A.sum.toFixed(exDec)}`);
  return A;
};
// worksheet example
const A1 = checkAttTable("w1", [1, 0, 1, 0], [[1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 0, 0]], 3);
const out1 = `[${A1.out.map(f3).join(", ")}]`;
fact("w1", out1 === "[0.813, 0.493]", `worksheet output ${out1}`);
fact("w1", row("w1", "sum")[col("w1", "share × v")] === out1, "w1 output cell");
for (const sid of ["c03-b3", "c03-exam", "c03-watch"]) shows(sid, "[0.813, 0.493]");
shows("c03-b2", "5.367"); shows("c03-b2", "0.506, 0.186, 0.307");
// Contest 2 Q22
const A2 = checkAttTable("q22", [0, 2, 0, 0], [[0, 2, 0, 0], [0, 0, 0, 2], [2, 1, 0, 0]], 3);
const out2 = `[${A2.out.map(f3).join(", ")}]`;
fact("q22", out2 === "[0.910, 0.335]", `Q22 output ${out2} (portal: [0.910, 0.335])`);
fact("q22", row("q22", "sum")[col("q22", "share × v")] === out2, "q22 output cell");
shows("c06-b2", "Output [0.910, 0.335]"); shows("c14-exam", "[0.910, 0.335]");
// slips in c06-watch
const noScale = attention([0, 2, 0, 0], [[0, 2, 0, 0], [0, 0, 0, 2], [2, 1, 0, 0]], V3, 1);
shows("c06-watch", `[${noScale.out.map(f3).join(", ")}]`);
shows("c06-watch", noScale.w.map(f3).join(", "));
fact("c06-watch", f3(A2.wr[0] + A2.wr[1]) === "0.755", "0.245 on v2 slip"); shows("c06-watch", "[0.755, 0.335]");
// P1
const A3 = checkAttTable("p1", [2, 0, 0, 0], [[2, 0, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0]], 2);
const out3 = `[${A3.out.map(f3).join(", ")}]`;
fact("p1", out3 === "[0.755, 0.335]", `P1 output ${out3} (worksheet: [0.755, 0.335])`);
fact("c06-check", sceneById["c06-check"].check.answer === out3, "P1 check answer");
// S3 softmax [2,1,0]
const s3 = attention([1], [[2], [1], [0]], V3, 1).w;
fact("c03-check", typedAnswerMatches(f3(s3[0]), sceneById["c03-check"].check.answer), `S3 first weight ${f3(s3[0])}`);
// saturation table
const sm = (xs) => { const e = xs.map(Math.exp); const t = e.reduce((a, b) => a + b, 0); return e.map((x) => x / t); };
const satRow = (h) => row("sat", h)[1];
fact("sat", satRow("dₖ = 4, ÷ 2") === `[${sm([2, 0, 1]).map(f3).join(", ")}]`, "soft [2,0,1]");
fact("sat", satRow("dₖ = 64, raw") === `[${sm([16, 0, 8]).map((x) => x.toFixed(4)).join(", ")}]`, `saturated ${sm([16, 0, 8]).map((x) => x.toFixed(4))}`);
fact("sat", row("sat", "÷ √64 = 8")[0] === `[${[16, 0, 8].map((x) => x / Math.sqrt(64)).join(", ")}]`, "16,0,8 ÷ 8");
fact("sat", Math.sqrt(64) === 8, "√64");
// receptive field: 3×3 layers add 1 px per side; layers to reach 20 px
const layersFor = (d) => Math.ceil(d / 2);
fact("c01-build", layersFor(20) === 10, "20 px → 10 layers"); shows("c01-build", "20 ÷ 2 ≈ 10 layers");
const cb = sceneById["c01-build"];
const tonesAfter = cb.reveals.map((r) => (r.moves ?? []).filter((m) => m.do === "tone").flatMap((m) => m.ids));
[1, 2, 5, 10].forEach((L, i) => fact("c01-build", tonesAfter[i].length === 2 * L, `layer ${L} lights ${2 * L} pixels right of A (1 per side → 2 per layer in a row of length 20)`));
// heads
fact("c07", 768 / 12 === 64 && 512 / 8 === 64, "dₖ = D/h"); shows("c07-build", "768 ÷ 12 = 64"); shows("c07-name", "512 / 8 = 64");
fact("c07-check", sceneById["c07-check"].check.answer === String(512 / 8), "P2(a) answer");
// positional add
fact("c08-build", [0.2 + 0.1, 0.7 + 0.0, 0.1 + 0.3].map((x) => x.toFixed(1)).join(", ") === "0.3, 0.7, 0.4", "token + position"); shows("c08-build", "[0.3, 0.7, 0.4]");
// ViT tokens
const vit = (img, p) => ({ side: img / p, patches: (img / p) ** 2, flat: p * p * 3, tokens: (img / p) ** 2 + 1 });
for (const [h, img, p] of [["224, 16×16", 224, 16], ["384, 32×32", 384, 32], ["224, 8×8", 224, 8]]) {
  const v = vit(img, p); const r = row("tok", h);
  fact("tok", r[0] === String(v.side) && r[1] === String(v.patches) && r[2] === String(v.flat) && r[3] === String(v.tokens), `${h}: ${JSON.stringify(v)} vs ${r}`);
}
fact("c11", vit(256, 16).tokens === 257, "256/16 → 257");
const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
fact("c11-check", ans("c11-check") === String(vit(256, 16).tokens), "Contest 2 Q11 answer");
fact("c11-b2", vit(224, 8).patches / vit(224, 16).patches === 4 && (vit(224, 8).patches / vit(224, 16).patches) ** 2 === 16, "4× tokens, 16× cost");
fact("c11-b2", vit(384, 16).patches === 576 && vit(384, 8).patches === 2304, "384: 576 → 2304"); shows("c11-b2", "576"); shows("c11-b2", "2304");
fact("c10", vit(64, 16).patches === 16 && 16 * 16 * 3 === 768, "toy 64×64 → 16 patches of 768"); shows("c10-b1", "16×16×3 = 768");
shows("c10-b2", "17 positions");
// check keys (portal answers)
fact("c02-check", /content a token contributes/.test(ans("c02-check")), "Contest 2 Q4 key");
fact("c05-check", /saturate softmax/.test(ans("c05-check")), "Contest 2 Q9 key");
fact("c12-check", /weak inductive bias/.test(ans("c12-check")), "Contest 2 Q19 key");
fact("c08-check", /^No: attention is order-blind/.test(ans("c08-check")), "L13 MCQ 7 key (B)");
// typed checks: the stated answer accepts itself and rejects the listed wrong answers
for (const s of scenes) if (s.check && typeof s.check.answer === "string") {
  fact(s.id, typedAnswerMatches(s.check.answer, s.check.answer), "typed answer matches itself");
  for (const w of Object.keys(s.check.wrong ?? {})) fact(s.id, !typedAnswerMatches(w, s.check.answer), `wrong answer "${w}" would be accepted`);
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "receptive field": /receptive fields?/i,
  "token": /\btokens?\b/i,
  "self-attention": /self-attention/i,
  "query": /\bquer(?:y|ies)\b/i,
  "key": /\bkeys?\b/i,
  "value": /\bvalues?\b/i,
  "dot product": /dot[- ]products?/i,
  "softmax": /softmax/i,
  "attention weights": /attention weights?/i,
  "scaled dot-product attention": /scaled dot-product/i,
  "attention matrix": /attention matri(?:x|ces)/i,
  "saturation": /saturat\w*/i,
  "head": /\bheads?\b/i,
  "multi-head attention": /multi-head/i,
  "permutation equivariance": /permutation[- ]equivarian\w*/i,
  "positional encoding": /positional encodings?|position embeddings?/i,
  "encoder block": /encoder blocks?/i,
  "residual connection": /\bresidual\b/i,
  "LayerNorm": /LayerNorm/,
  "transformer": /\btransformers?\b/i,
  "patch": /\bpatch(?:es)?\b/i,
  "patch embedding": /patch embeddings?/i,
  "CLS token": /\bCLS\b/,
  "MLP head": /\bMLP\b/,
  "Vision Transformer": /\bViT\b|Vision Transformer/,
  "sequence length": /sequence length/i,
  "inductive bias": /inductive bias/i,
  "locality": /\blocality\b/i,
  "translation equivariance": /translation equivarian\w*/i,
  "data-hungry": /data-hungry|data hunger/i,
};
const ABBR = {
  "CNN": [/\bCNNs?\b/, /convolutional neural network/i], "SIFT": [/\bSIFT\b/, /scale-invariant feature transform/i],
  "GELU": [/\bGELU\b/, /Gaussian error linear unit/i], "CLS": [/\bCLS\b/, /classification/i], "MLP": [/\bMLP\b/, /multi-layer perceptron/i],
  "ViT": [/\bViT\b/, /Vision Transformer/], "DINO": [/\bDINO\b/, /self-distillation with no labels/i], "DETR": [/\bDETR\b/, /DEtection TRansformer/],
  "CLIP": [/\bCLIP\b/, /Contrastive Language–Image Pre-training/], "SAM": [/\bSAM\b/, /Segment Anything Model/],
};
// names inside a full form or a cross-reference that are not uses of the term
const EXEMPT = { "transformer": /DEtection TRansformer|Vision Transformer/g };
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !ABBR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(ABBR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);
for (const [ab, [use, full]] of Object.entries(ABBR)) {
  const first = scenes.find((s) => use.test(lintTextOf(s)));
  if (!first) { err("abbr", `${ab} never used`); continue; }
  if (!full.test(lintTextOf(first))) err(first.id, `first use of ${ab} without its full form`);
}
function lintTextOf(s) {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]), s.stage.reason ?? ""); }
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, s.check.why);
  return parts.join("\n");
}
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
const strip = (term, txt) => (EXEMPT[term] ? txt.replace(EXEMPT[term], "") : txt);
for (const s of scenes) {
  for (const [term, re] of Object.entries(TERMS)) {
    const at = namedAt[term];
    if (!at) continue;
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    if (order[s.id] < order[at.scene]) {
      const hit = strip(term, lintTextOf(s)).match(g);
      if (hit) err(s.id, `uses "${hit[0]}" (term "${term}") before its Name-it scene ${at.scene}`);
    } else if (s.id === at.scene) {
      s.reveals.forEach((r, ri) => {
        const body = strip(term, [r.text, r.hinglish ?? ""].join("\n"));
        const bolds = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        for (const m of body.matchAll(g)) {
          if (bolds.some(([a, z]) => m.index >= a && m.index < z)) continue;
          if (ri < at.reveal || (ri === at.reveal && m.index < at.index)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
        }
      });
    }
  }
}
let interactive = 0;
const CHECK_SRC = /^(Contest [12] Q\d+|Mid-sem Q\d+|Portal|L1[0-3] (worksheet MCQ|Practice|Self-check))/;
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
    if (s.check.options && (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1)) err(s.id, "every wrong option needs a reason");
    if (!CHECK_SRC.test(s.source ?? "")) err(s.id, `a check must be a real portal question or worksheet item (source "${s.source}")`);
  }
  const markTexts = [...s.reveals.map((r) => r.text), s.check?.prompt ?? ""].join("\n");
  const marks = [...markTexts.matchAll(MARK_RE)];
  if (marks.length > 5) err(s.id, `${marks.length} marked spans; max 5`);
  const exam = marks.filter((m) => m[5] !== undefined);
  if (exam.length && s.kind !== "exam") err(s.id, "[[exam]] marks are for exam scenes only");
  if (s.kind === "exam" && !exam.length) err(s.id, "exam scene has no [[exam]] line");
  if (s.check) {
    const a = plain(s.check.options ? s.check.options[s.check.answer] : String(s.check.answer)).trim().toLowerCase();
    for (const m of marks) {
      const inner = plain(m.slice(1).find((x) => x !== undefined)).toLowerCase();
      if (inner.includes(a)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.toLowerCase().includes(a)) err(s.id, `stage element ${e.id} highlights the answer`);
    for (const t of [...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {})]) { if (MARK_RE.test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`); MARK_RE.lastIndex = 0; }
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
  if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.type === "label" && Array.from(e.text).length > 56) err(s.id, `label ${e.id} too long for a stage label`);
}
const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, exam: 7, recap: 0 };
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  const isRecap = kinds.includes("recap");
  const isDecide = !kinds.includes("name") && kinds.includes("build") && !isRecap;
  for (let i = 1; i < kinds.length; i++) if (RANK[kinds[i]] < RANK[kinds[i - 1]] && !(kinds[i] === "build" && kinds[i - 1] === "watchout")) err(c.id, `scene order ${kinds.join(" → ")}`);
  for (const k of isRecap ? ["recap", "exam"] : isDecide ? ["why", "build", "exam"] : ["why", "build", "name", "exam"]) if (!kinds.includes(k)) err(c.id, `missing ${k} scene`);
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (!isRecap && !isDecide && hing === 0) err(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) err(s.id, "Hinglish cue without 'Yaad rakho'");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
fact("links", eq((walk.links ?? []).map((l) => l.href), ["/pdf/CV_Coding_Guide.pdf", "/pdf/CV_Syllabus_Exam_Guide.pdf", "/pdf/CV_Numericals_by_Pattern.pdf", "/pdf/CV_Practice_Bank.pdf"]), "links field");
const recaps = scenes.filter((s) => s.kind === "recap");
fact("recap", recaps.some((s) => /finish screen/i.test(allText(s))), "a recap names the finish-screen PDFs");
fact("exam-card", scenes.at(-1).kind === "exam" && /Contest 2/.test(allText(scenes.at(-1))), "walk ends with the exam card");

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
console.log(`(b) facts recomputed: ${facts} (worksheet ${out1}, Contest 2 Q22 ${out2}, P1 ${out3}, 256/16 → ${vit(256, 16).tokens})`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
