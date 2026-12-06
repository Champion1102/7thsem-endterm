// Verifies lessons/nlp-07-gpt/walk.json (walkthrough v2, NLP block 07).
//   node lessons/nlp-07-gpt/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (no overlap, nothing off the stage,
//     text fits its box), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every number is recomputed: softmax over logits, temperature, top-k/top-p, the causal
//     mask rows, cross-entropy, perplexity, beam scores, KV-cache bytes, parameter counts,
//     the check answers and their distractors;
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
  const r = parseWalk(raw, "nlp-07-gpt");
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
const softmax = (z, T = 1) => { const x = z.map((v) => Math.exp(v / T)); const S = x.reduce((a, b) => a + b, 0); return { x, S, p: x.map((v) => v / S) }; };
const printed = (ex) => { const S = ex.reduce((a, b) => a + b, 0); return { S, p: ex.map((v) => v / S) }; };
const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const numStrs = (str) => str.replace(/−/g, "-").replace(/(\d),(\d{3})/g, "$1$2").replace(/(\d),(\d{3})/g, "$1$2").match(/-?\d+(?:\.\d+)?/g) ?? [];
const nums = (str) => numStrs(str).map(Number);
const decs = (s) => (s.includes(".") ? s.split(".")[1].length : 0);
// A shown number matches x when it equals x rounded to the shown number of decimals.
const near = (shown, x) => {
  const d = decs(String(shown));
  return Math.abs(Number(shown) - round(x, d)) < 1e-9 || Math.abs(Number(shown) - x) <= 0.5 * 10 ** -d + 1e-9;
};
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
const shows = (sid, str) => fact(sid, !!sceneById[sid] && allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const fmt = (x, d) => x.toFixed(d);
const optIs = (sid, i, expected) => {
  const o = sceneById[sid].check.options[i];
  const shown = numStrs(o);
  const exp = [expected].flat();
  fact(sid, shown.length === exp.length && shown.every((s, k) => near(s, exp[k])), `option ${i} "${o}" ≠ ${JSON.stringify(exp)}`);
};
const toks = ["injure", "harm", "be", "fly"];

// --- c01: softmax of the running logits (2, 1, 0.5, −1) ---
const Z = [2, 1, 0.5, -1];
const s1 = softmax(Z);
toks.forEach((t, i) => {
  cellIs("next", t, "score z", Z[i]);
  cellIs("next", t, "e^z", s1.x[i]);
  cellIs("next", t, "e^z ÷ total", [s1.x[i], s1.S]);
  cellIs("next", t, "p", s1.p[i]);
});
cellIs("next", "total", "e^z", s1.S);
fact("next", round(s1.p.map((p) => round(p, 3)).reduce((a, b) => a + b), 3) === 0.999, "rounded p sum 0.999 (as the text says)");
shows("c01-build2", "0.999"); shows("c01-build2", "12.124");
shows("c01-build2", `e² = ${fmt(Math.exp(2), 3)}`); shows("c01-build2", `e^0.5 = ${fmt(Math.exp(0.5), 3)}`); shows("c01-build2", `e^−1 = ${fmt(Math.exp(-1), 3)}`);
// c01-check: logits (1, 1, −3)
const sc = softmax([1, 1, -3]);
shows("c01-check", `cat = dog = ${fmt(sc.p[0], 3)}`); shows("c01-check", `car = ${fmt(sc.p[2], 3)}`); shows("c01-check", `total ${fmt(sc.S, 3)}`);
shows("c01-check", `e^−3 = ${fmt(Math.exp(-3), 3)}`);

// --- c02: chain rule ---
fact("c02-build2", round(round(s1.p[0], 3) * 0.7 * 0.8, 3) === 0.341, "0.609 × 0.7 × 0.8 = 0.341");
shows("c02-build2", "0.609 × 0.7 × 0.8 = 0.341");

// --- c03: GPT-2 sizes and feed-forward width ---
const sizes = { "GPT-2 Small": [12, 768], "GPT-2 Medium": [24, 1024], "GPT-2 Large": [36, 1280], "GPT-2 XL": [48, 1600] };
for (const [h, [L, d]] of Object.entries(sizes)) { cellIs("sizes", h, "decoder blocks", L); cellIs("sizes", h, "model dimension d", d); }
fact("c03", 768 * 4 === 3072, "FFN 4 × 768");

// --- c04: toy embedding sum and parameter counts ---
const tokRow = [0.2, -0.1, 0.5, 0.3], posRow = [0.0, 0.1, -0.2, 0.1];
["d1", "d2", "d3", "d4"].forEach((c, i) => {
  cellIs("emb", "token row: robot", c, tokRow[i]); cellIs("emb", "position row: 2", c, posRow[i]);
  cellIs("emb", "sum → block 1", c, tokRow[i] + posRow[i]);
});
fact("embp", 50257 * 768 === 38597376 && 1024 * 768 === 786432, "embedding counts");
cellIs("embp", "token table", "rows × columns", [50257, 768]); cellIs("embp", "token table", "parameters", 50257 * 768);
cellIs("embp", "position table", "rows × columns", [1024, 768]); cellIs("embp", "position table", "parameters", 1024 * 768);
optIs("c04-check", sceneById["c04-check"].check.answer, 1024 * 768); optIs("c04-check", 2, 50257 * 768);

// --- c05: the lecture's mask table, masked row softmax, Contest 2 Q6 ---
const SCN = tables.mask.rows.map((r) => r.cells.map(Number));
const W = SCN.map((row, i) => softmax(row.slice(0, i + 1)).p);
tables.maskw.rows.forEach((r, i) => r.cells.forEach((c, j) => {
  if (j > i) fact("maskw", c === "0", `${r.head}:${tables.maskw.cols[j]} must be 0`);
  else cellIs("maskw", r.head, tables.maskw.cols[j], W[i][j]);
}));
const upperIds = [];
tables.mask.rows.forEach((r, i) => tables.mask.cols.forEach((c, j) => { if (j > i) upperIds.push(`${r.head}:${c}`); }));
const setTo = new Set(sceneById["c05-build2"].reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "set" && m.text === "−∞").map((m) => m.id)));
fact("c05-build2", upperIds.length === 6 && upperIds.every((id) => setTo.has(id)) && setTo.size === 6, "exactly the six cells above the diagonal become −∞");
shows("c05-build3", `e^0.19 = ${fmt(Math.exp(0.19), 3)}`); shows("c05-build3", `e^0.50 = ${fmt(Math.exp(0.5), 3)}`);
shows("c05-build3", `total ${fmt(Math.exp(0.19) + Math.exp(0.5), 3)}`);
shows("c05-watch", `${fmt(W[1][0] * 100, 1)}% and ${fmt(W[1][1] * 100, 1)}%`);
const un = softmax([1, 3, 1]).p;
shows("c05-watch", `${fmt(un[0], 3)}, ${fmt(un[1], 3)}, ${fmt(un[2], 3)}`);
shows("c05-watch", `${fmt(round(un[0], 3) + round(un[1], 3), 3)}`);
// Contest 2 Q6
const q = [4, 2, 6, 8], V = [[1, 0], [0, 2], [2, 2], [4, 1]];
const blend = (w, ids) => [0, 1].map((j) => ids.reduce((t, k, n) => t + w[n] * V[k][j], 0));
const wq = softmax([q[1] / 2, q[2] / 2]).p;
const outQ6 = blend(wq, [1, 2]);
cellIs("c2q6", "token 2", "÷ √4", q[1] / 2); cellIs("c2q6", "token 3", "÷ √4", q[2] / 2);
cellIs("c2q6", "token 2", "weight", wq[0]); cellIs("c2q6", "token 3", "weight", wq[1]);
["token 1", "token 2", "token 3", "token 4"].forEach((h, k) => cellIs("c2q6", h, "value v", V[k]));
shows("c05-build4", `[${fmt(outQ6[0], 3)}, ${fmt(outQ6[1], 3)}]`);
const noPad = softmax([2, 1, 3]); const outNoPad = blend(noPad.p, [0, 1, 2]);
shows("c05-build4", `[${fmt(outNoPad[0], 3)}, ${fmt(outNoPad[1], 3)}]`);
const noMask = softmax([2, 1, 3, 4]); const outNoMask = blend(noMask.p, [0, 1, 2, 3]);
shows("c05-build4", `[${fmt(outNoMask[0], 3)}, ${fmt(outNoMask[1], 3)}]`);
shows("c05-build4", `e³ = ${fmt(Math.exp(3), 3)}`);
// c05-check: (1, 1, 5, 2) for word 2
const ck5 = softmax([1, 1]).p; optIs("c05-check", sceneById["c05-check"].check.answer, [...ck5, 0, 0]);
optIs("c05-check", 1, softmax([1, 1, 5, 2]).p);

// --- c06: cross-entropy (LLM notes p. 2) ---
const P = [0.2, 0.8, 0.5], Lc = P.map((p) => -Math.log(p)), mean = Lc.reduce((a, b) => a + b) / 3;
tables.loss.rows.slice(0, 3).forEach((r, i) => { cellIs("loss", r.head, "P(correct)", P[i]); cellIs("loss", r.head, "loss = −ln P", Lc[i]); });
cellIs("loss", "mean", "loss = −ln P", mean);
shows("c06-build1", `= ${fmt(round(Lc[0], 3) + round(Lc[1], 3) + round(Lc[2], 3), 3)} ÷ 3`);
optIs("c06-check", sceneById["c06-check"].check.answer, -Math.log(0.5)); optIs("c06-check", 1, -Math.log10(0.5));

// --- c07: perplexity ---
const ppl = Math.exp(mean);
shows("c07-build1", `e^0.842 = ${fmt(ppl, 2)}`);
fact("c07-build1", round(Math.cbrt(0.2 * 0.8 * 0.5), 3) === 0.431 && round(1 / Math.cbrt(0.08), 2) === round(ppl, 2), "geometric-mean check");
const L4 = [0.5, 0.25, 0.125].map((p) => -Math.log(p));
fact("c07-build2", round(L4.reduce((a, b) => a + b) / 3, 3) === 1.386 && round(Math.exp(L4.reduce((a, b) => a + b) / 3), 6) === 4, "PPL 4");
shows("c07-build2", L4.map((x) => fmt(x, 3)).join(", ").replace(/, (?=[^,]*$)/, " and "));
optIs("c07-check", sceneById["c07-check"].check.answer, Math.exp(0.693));
shows("c07-watch", `e^0.693 = ${fmt(Math.exp(0.693), 0)}`);

// --- c08: greedy vs beam ---
const tree = { will: [0.5, { obey: 0.4, help: 0.35, stop: 0.25 }], can: [0.4, { obey: 0.9, help: 0.1 }] };
const paths = Object.entries(tree).flatMap(([a, [pa, nx]]) => Object.entries(nx).map(([b, pb]) => ({ s: `${a} ${b}`, pa, pb, p: pa * pb })));
for (const x of paths) { cellIs("beam", x.s, "first word", x.pa); cellIs("beam", x.s, "× second word", x.pb); cellIs("beam", x.s, "= sentence score", x.p); }
for (const nx of Object.values(tree)) fact("beam", Math.abs(Object.values(nx[1]).reduce((a, b) => a + b) - 1) < 1e-9, "next-word chances add to 1");
const greedyFirst = Object.entries(tree).sort((a, b) => b[1][0] - a[1][0])[0];
const greedyPath = `${greedyFirst[0]} ${Object.entries(greedyFirst[1][1]).sort((a, b) => b[1] - a[1])[0][0]}`;
const best = paths.sort((a, b) => b.p - a.p)[0];
fact("c08", greedyPath === "will obey" && best.s === "can obey" && round(best.p, 2) === 0.36, `greedy ${greedyPath}, beam ${best.s}`);
fact("c08", 0.5 + 0.4 + 0.1 === 1, "first-word chances add to 1");

// --- c09: temperature ---
const t05 = softmax(Z, 0.5), t2 = softmax(Z, 2);
toks.forEach((t, i) => {
  cellIs("temp", t, "z", Z[i]); cellIs("temp", t, "z ÷ 0.5", Z[i] / 0.5);
  cellIs("temp", t, "T = 1", s1.p[i]); cellIs("temp", t, "T = 0.5", t05.p[i]); cellIs("temp", t, "T = 2", t2.p[i]);
});
shows("c09-build1", `total ${fmt(t05.S, 3)}`); shows("c09-build1", `e⁴ = ${fmt(Math.exp(4), 3)}`);
shows("c09-build2", `total ${fmt(t2.S, 3)}`); shows("c09-build2", `e^0.25 = ${fmt(Math.exp(0.25), 3)}`); shows("c09-build2", `e^−0.5 = ${fmt(Math.exp(-0.5), 3)}`);
fact("c09", t05.p[0] > s1.p[0] && t2.p[0] < s1.p[0] && t2.p[3] > s1.p[3], "low T sharper, high T flatter");
// A25: the limits
const tiny = softmax(Z, 0.01).p, huge = softmax(Z, 1e6).p;
fact("c09-check", tiny[0] > 0.999 && huge.every((p) => Math.abs(p - 0.25) < 1e-3) && sceneById["c09-check"].check.answer === 0, "T → 0 greedy, T → ∞ uniform");

// --- c10: top-k and top-p ---
const topk = (p, k) => { const kept = p.slice(0, k); const s = kept.reduce((a, b) => a + b); return p.map((x, i) => (i < k ? x / s : 0)); };
const topp = (p, th) => { let c = 0, k = 0; for (const x of p) { c += x; k++; if (c >= th - 1e-12) break; } return { k, q: topk(p, k) }; };
const A24 = [0.4, 0.3, 0.2, 0.1];
const k2 = topk(A24, 2), p75 = topp(A24, 0.75), p50 = topp(A24, 0.5);
["w1", "w2", "w3", "w4"].forEach((h, i) => {
  cellIs("topk", h, "p", A24[i]);
  cellIs("topk", h, "running total", A24.slice(0, i + 1).reduce((a, b) => a + b));
  const kc = tables.topk.rows[i].cells[2]; const nk = nums(kc);
  fact("topk", near(numStrs(kc).at(-1), k2[i]), `keep 2 ${h}: ${kc} vs ${k2[i]}`);
  const pc = tables.topk.rows[i].cells[3];
  fact("topk", near(numStrs(pc).at(-1), p75.q[i]), `reach 0.75 ${h}: ${pc} vs ${p75.q[i]}`);
  if (nk.length === 3) fact("topk", near(numStrs(kc)[2], nk[0] / nk[1]), `${kc} arithmetic`);
});
fact("c10", p75.k === 3 && p50.k === 2, "top-p keeps 3 at 0.75, 2 at 0.5");
optIs("c10-check", sceneById["c10-check"].check.answer, p50.q); optIs("c10-check", 3, p75.q);
// adapt: the c09 lists with p = 0.8
const a1 = topp(s1.p, 0.8), a05 = topp(t05.p, 0.8);
fact("adapt", a1.k === 2 && a05.k === 1, `top-p 0.8 keeps ${a1.k} at T=1 and ${a05.k} at T=0.5`);
toks.forEach((t, i) => { cellIs("adapt", t, "T = 1: p", s1.p[i]); cellIs("adapt", t, "T = 0.5: p", t05.p[i]); });
cellIs("adapt", "injure", "T = 1: total", s1.p[0]); cellIs("adapt", "harm", "T = 1: total", s1.p[0] + s1.p[1]);
cellIs("adapt", "injure", "T = 0.5: total", t05.p[0]);
shows("c10-build3", `${fmt(s1.p[0], 3)}, then ${fmt(s1.p[0] + s1.p[1], 3)}`);
fact("c10", tables.adapt.rows[1].cells[1].includes("✓") && tables.adapt.rows[0].cells[3].includes("✓"), "crossing ticks in the right cells");

// --- c11: KV cache ---
["step 1", "step 2", "step 3", "step 4"].forEach((h, i) => { cellIs("kvwork", h, "no cache", i + 1); cellIs("kvwork", h, "with cache", 1); });
cellIs("kvwork", "total, 4 words", "no cache", 10); cellIs("kvwork", "total, 4 words", "with cache", 4);
cellIs("kvwork", "total, 1,000 words", "no cache", (1000 * 1001) / 2); cellIs("kvwork", "total, 1,000 words", "with cache", 1000);
const kv = (L, d, n, b) => 2 * L * d * n * b;
const a19 = 2 * 32 * 32 * 128 * 2048 * 2;
fact("c11-build4", a19 === 1073741824 && a19 / 2048 === 524288 && a19 / 2 ** 30 === 1, "A19 = 1 GiB, 0.5 MiB per token");
shows("c11-build4", "1,073,741,824"); shows("c11-build4", "524,288");
fact("c11-watch", a19 / 2 / 2 ** 30 === 0.5 && (a19 * 2) / 2 ** 30 === 2, "A19 traps 0.5 GB and 2 GB");
const gpt2 = kv(12, 768, 1024, 2);
fact("c11-check", gpt2 === 37748736, "GPT-2 Small cache bytes"); shows("c11-check", "37,748,736");
optIs("c11-check", sceneById["c11-check"].check.answer, gpt2 / 2 ** 20);
optIs("c11-check", 0, gpt2 / 2 / 2 ** 20); optIs("c11-check", 2, (gpt2 * 2) / 2 ** 20); optIs("c11-check", 3, (gpt2 * 12) / 2 ** 20);

// --- c12: the GPT line ---
const evo = { "GPT-1": ["2018", 117], "GPT-2": ["2019", 1.5], "GPT-3": ["2020", 175], "ChatGPT": ["2022", null], "GPT-4": ["2023", null] };
for (const [h, [y, size]] of Object.entries(evo)) { cellIs("evo", h, "year", Number(y)); if (size !== null) cellIs("evo", h, "size", size); }
fact("c12", round(1.5e9 / 117e6, 0) === 13 && round(175e9 / 1.5e9, 0) === 117, "size jumps 13× and 117×");
shows("c12-build2", "about 13 times, then about 117 times");

// --- c13: comparison table shape ---
fact("vs", tables.vs.rows.length === 6 && tables.vs.cols.join() === "BERT,GPT", "comparison rows");

// --- c14: Sample Paper B Q12 with the printed exponentials ---
const E1 = [20.09, 2.72, 1, 0.37], E05 = [403.4, 7.39, 1, 0.135];
const b1 = printed(E1), b05 = printed(E05);
const L = ["A", "B", "C", "D"], Q12 = [3, 1, 0, -1];
L.forEach((h, i) => {
  cellIs("q12a", h, "z", Q12[i]); cellIs("q12a", h, "e^z (given)", E1[i]); cellIs("q12a", h, "p = e^z ÷ 24.18", b1.p[i]);
  cellIs("q12b", h, "z ÷ 0.5", Q12[i] / 0.5); cellIs("q12b", h, "e^(z/T) (given)", E05[i]); cellIs("q12b", h, "p = e ÷ 411.92", b05.p[i]);
  // the printed values are e^z rounded
  fact("q12", Math.abs(E1[i] - Math.exp(Q12[i])) < 0.006 && Math.abs(E05[i] - Math.exp(Q12[i] / 0.5)) < 0.06, `printed exponential ${h}`);
});
fact("q12", round(b1.S, 2) === 24.18 && round(b05.S, 2) === 411.92, "sums");
cellIs("q12a", "sum", "e^z (given)", b1.S); cellIs("q12b", "sum", "e^(z/T) (given)", b05.S);
const pa = topp(b1.p, 0.9), pb = topp(b05.p, 0.9);
fact("q12", pa.k === 2 && pb.k === 1, "top-p 0.9 keeps 2 then 1");
cellIs("q12a", "A", "running total", b1.p[0]); cellIs("q12a", "B", "running total", b1.p[0] + b1.p[1]);
cellIs("q12b", "A", "running total", b05.p[0]);
shows("c14-build1", `${fmt(pa.q[0], 3)} and B = ${fmt(pa.q[1], 3)}`); shows("c14-exam", `${fmt(pa.q[0], 3)}, ${fmt(pa.q[1], 3)}`);
// matches the exact softmax too
fact("q12", softmax(Q12).p.every((p, i) => Math.abs(p - b1.p[i]) < 6e-4), "printed T=1 ≈ exact");
// fresh support question: logits (1, 0, −1, −2), T = 1 and 2, p = 0.8
const F = [1, 0, -1, -2], f1 = softmax(F), f2 = softmax(F, 2);
const fh = tables.fresh.rows.slice(0, 4).map((r) => r.head);
fh.forEach((h, i) => {
  fact("fresh", Number(nums(h)[1]) === F[i], `row head ${h}`);
  cellIs("fresh", h, "T = 1: e^z", f1.x[i]); cellIs("fresh", h, "T = 1: p", f1.p[i]);
  cellIs("fresh", h, "T = 2: e^(z/2)", f2.x[i]); cellIs("fresh", h, "T = 2: p", f2.p[i]);
});
cellIs("fresh", "sum", "T = 1: e^z", f1.S); cellIs("fresh", "sum", "T = 2: e^(z/2)", f2.S);
const fp1 = topp(f1.p, 0.8), fp2 = topp(f2.p, 0.8);
fact("fresh", fp1.k === 2 && fp2.k === 3, `fresh top-p keeps ${fp1.k} and ${fp2.k}`);
shows("c14-build3", `${fmt(f1.p[0], 3)}, then ${fmt(f1.p[0] + f1.p[1], 3)}`);
shows("c14-build3", `${fmt(f2.p[0], 3)}, ${fmt(f2.p[0] + f2.p[1], 3)}, ${fmt(f2.p[0] + f2.p[1] + f2.p[2], 3)}`);
// c14-check: (2, 0) at T = 0.5, 1, 2
optIs("c14-check", sceneById["c14-check"].check.answer, softmax([2, 0], 0.5).p[0]);
optIs("c14-check", 1, softmax([2, 0]).p[0]); optIs("c14-check", 2, softmax([2, 0], 2).p[0]);
shows("c14-check", fmt(Math.exp(4) + 1, 3));
// exam card numbers
shows("c14-exam", [0, 1, 2, 3].map((i) => fmt(b1.p[i], 3)).join(", ").replace(/, (?=[^,]*$)/, ", "));
shows("c14-exam", `${fmt(b05.p[0], 3)}`); shows("c14-exam", "1.762 and 2.000");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = {
  "token": /\btokens?\b/i, "BPE": /\bBPE\b/, "embedding": /\bembeddings?\b/i, "vector": /\bvectors?\b/i,
  "attention": /\battention\b/i, "self-attention": /\bself-attention\b/i, "query": /\bquer(?:y|ies)\b/i,
  "key": /\bkeys?\b/i, "value": /\bvalues?\b/i, "Transformer": /\bTransformers?\b/, "encoder": /\bencoders?\b/i,
  "decoder": /\bdecoders?\b/i, "cross-attention": /\bcross-attention\b/i, "feed-forward network": /\bfeed-forward\b/i,
  "layer normalisation": /\blayer norm/i, "BERT": /\bBERT\b/, "fine-tuning": /\bfine-tun\w*/i, "GPT": /\bGPT\b/,
};
const TERMS = {
  "language model": /\blanguage models?\b/i,
  "vocabulary": /\bvocabular(?:y|ies)\b/i,
  "logit": /\blogits?\b/i,
  "softmax": /\bsoftmax\b/i,
  "prompt": /\bprompts?\b/i,
  "autoregressive": /\bauto-?regress\w*/i,
  "chain rule": /\bchain rule\b/i,
  "context window": /\bcontext windows?\b/i,
  "decoder-only": /\bdecoder-only\b/i,
  "masked self-attention": /\bmasked self-attention\b/i,
  "model dimension": /\bmodel dimension\b/i,
  "token embedding": /\btoken embeddings?\b/i,
  "position embedding": /\bposition(?:al)? embeddings?\b/i,
  "weight tying": /\bweight tying\b/i,
  "causal mask": /\bcausal\b/i,
  "cross-entropy loss": /\bcross-entropy\b/i,
  "language-modelling objective": /\blanguage-modelling objective\b/i,
  "teacher forcing": /\bteacher forcing\b/i,
  "self-supervised learning": /\bself-supervised\b/i,
  "perplexity": /\bperplexit(?:y|ies)\b/i,
  "decoding strategy": /\bdecoding strateg(?:y|ies)\b/i,
  "greedy decoding": /\bgreedy\b/i,
  "beam search": /\bbeam search\b/i,
  "beam width": /\bbeam width\b/i,
  "sampling": /\bsampling\b/i,
  "temperature": /\btemperatures?\b/i,
  "top-k sampling": /\btop-k\b/i,
  "top-p sampling": /\btop-p\b|\bnucleus\b/i,
  "renormalise": /\brenormali[sz]\w*/i,
  "inference": /\binference\b/i,
  "KV cache": /\bKV\b/,
  "RLHF": /\bRLHF\b/,
  "multimodal": /\bmultimodal\b/i,
  "zero-shot": /\bzero-shot\b/i,
  "one-shot": /\bone-shot\b/i,
  "few-shot": /\bfew-shot\b/i,
  "in-context learning": /\bin-context\b/i,
  "encoder-only": /\bencoder-only\b/i,
  "bidirectional": /\bbidirectional\b/i,
  "train–inference mismatch": /\bmismatch\b/i,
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

const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, recap: 6.5, exam: 7 };
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  const isRecap = false; // the recap screens sit inside the last concept, after its check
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
const gaps = JSON.parse(readFileSync(join(here, "..", "..", "subjects", "nlp", "videos.json"), "utf8")).blocks.find((b) => b.block === "07")?.gaps ?? [];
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
