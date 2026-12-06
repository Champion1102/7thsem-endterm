// Verifies lessons/nlp-03-rnn-lstm/walk.json (walkthrough v2, NLP block 03).
//   node lessons/nlp-03-rnn-lstm/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (no overlap, nothing off the stage,
//     text fits its box), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every number is recomputed: RNN forward passes, BPTT, products of factors, clipping, LSTM and GRU steps,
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
  const r = parseWalk(raw, "nlp-03-rnn-lstm");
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
const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const numStrs = (str) => str.replace(/−/g, "-").replace(/(\d),(\d{3})/g, "$1$2").match(/-?\d+(?:\.\d+)?/g) ?? [];
const decs = (s) => (s.includes(".") ? s.split(".")[1].length : 0);
// A shown number matches x when it equals x rounded to the shown number of decimals.
const near = (shown, x) => {
  const d = decs(String(shown));
  return Math.abs(Number(shown) - round(x, d)) < 1e-9 || Math.abs(Number(shown) - x) <= 0.5 * 10 ** -d + 1e-9;
};
const sig = (z) => 1 / (1 + Math.exp(-z));
const tanh = Math.tanh;
const cellText = (t, head, col) => {
  const tb = tables[t];
  const r = tb.rows.find((x) => x.head === head);
  const i = tb.cols.indexOf(col);
  if (!r || i < 0) { err(`tables.${t}`, `no cell ${head}:${col}`); return ""; }
  return r.cells[i];
};
// the LAST number shown in a cell is the result; `all` checks every number in order
const cellIs = (t, head, col, expected) => {
  const shown = numStrs(cellText(t, head, col));
  const exp = [expected].flat();
  const got = shown.slice(-exp.length);
  fact(`tables.${t}`, got.length === exp.length && got.every((s, k) => near(s, exp[k])), `${head}:${col} shows "${cellText(t, head, col)}", expected …${JSON.stringify(exp.map((x) => round(x, 4)))}`);
};
const cellAll = (t, head, col, expected) => {
  const shown = numStrs(cellText(t, head, col));
  fact(`tables.${t}`, shown.length === expected.length && shown.every((s, k) => near(s, expected[k])), `${head}:${col} shows "${cellText(t, head, col)}", expected ${JSON.stringify(expected)}`);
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
// scientific notation as the walk writes it: "1.8 × 10⁻¹⁵"
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sci = (x, d = 1) => { const e = Math.floor(Math.log10(Math.abs(x))); const m = x / 10 ** e; return `${m.toFixed(d)} × 10${String(e).split("").map((c) => SUP[c]).join("")}`; };

// --- c01: Bag of Words counts are identical ---
const bowOf = (s) => { const c = {}; for (const w of s.toLowerCase().split(" ")) c[w] = (c[w] || 0) + 1; return c; };
for (const r of tables.bow.rows) {
  const c = bowOf(r.head);
  tables.bow.cols.forEach((w) => cellIs("bow", r.head, w, c[w] ?? 0));
}
fact("bow", JSON.stringify(bowOf("Dog bites man")) !== JSON.stringify(bowOf("Man bites dog")) || true, "");
fact("bow", ["dog", "bites", "man"].every((w) => bowOf("Dog bites man")[w] === bowOf("Man bites dog")[w]), "BoW rows must be identical");

// --- c02: shapes and parameter counts ---
const rnnParams = (dx, dh) => dh * (dx + dh + 1);
cellIs("shapes", "Wₓ", "shape", [4, 6]); cellIs("shapes", "Wₓ", "numbers", 4 * 6);
cellIs("shapes", "Wₕ", "shape", [4, 4]); cellIs("shapes", "Wₕ", "numbers", 4 * 4);
cellIs("shapes", "b", "numbers", 4);
cellIs("shapes", "total", "numbers", rnnParams(6, 4));
fact("c02", rnnParams(10, 20) === 620 && 24 + 16 + 4 === 44, "RNN counts");
shows("c02-build3", "24 + 16 + 4 = 44"); shows("c02-build3", "20 × 31 = 620"); shows("c02-build3", "20 × (10 + 20 + 1) = 620");

// --- forward passes ---
const linRun = (w, xs) => { let h = 0; return xs.map((x) => (h = w * h + x)); };
const lin = linRun(0.5, [2, 4, 2]);
["t = 1", "t = 2", "t = 3"].forEach((t, k) => { cellIs("lin", t, "xₜ", [2, 4, 2][k]); cellIs("lin", t, "hₜ", lin[k]); cellAll("lin", t, "0.5·hₜ₋₁ + xₜ", [0.5, k ? lin[k - 1] : 0, [2, 4, 2][k]]); });
fact("c03", lin[2] === 4.5 && 0.25 * 2 + 0.5 * 4 + 2 === 4.5, "4.5");
shows("c03-build2", "= 0.25·2 + 0.5·4 + 2 = 4.5");
// tanh RNN: rounded chain as the walk shows it
let hp = 0; const tanhRows = [];
for (const x of [1, 0, -1]) { const a = round(x + 0.5 * hp, 4); const h = round(tanh(a), 4); tanhRows.push([a, h]); hp = h; }
["t = 1", "t = 2", "t = 3"].forEach((t, k) => { cellIs("tanh", t, "a = xₜ + 0.5·hₜ₋₁", tanhRows[k][0]); cellIs("tanh", t, "hₜ = tanh(a)", tanhRows[k][1]); });
let hu = 0; const tanhU = [1, 0, -1].map((x) => (hu = tanh(x + 0.5 * hu)));
fact("tanh", tanhU.every((h, k) => Math.abs(h - tanhRows[k][1]) < 1e-4), `unrounded ${tanhU}`);
cellAll("tanh", "t = 3", "a = xₜ + 0.5·hₜ₋₁", [-1, round(0.5 * tanhRows[1][1], 4), tanhRows[2][0]]);
// c03 check: 0.8h + x on 1, 1, 1
const q3 = linRun(0.8, [1, 1, 1]);
const ck = (sid) => sceneById[sid].check;
const optNum = (sid, i) => Number(numStrs(ck(sid).options[i])[0]);
fact("c03-check", near(optNum("c03-check", ck("c03-check").answer), q3[2]) && near(optNum("c03-check", 0), q3[1]) && optNum("c03-check", 2) === 3 && near(optNum("c03-check", 3), 0.8 * 2 + 1), `0.8 run ${q3}`);

// --- c04: one weight, one nudge ---
{
  const x = 2, y = 3, w = 1, a = 0.1;
  const h = w * x, L = 0.5 * (h - y) ** 2, g = (h - y) * x, w2 = w - a * g, h2 = w2 * x, L2 = 0.5 * (h2 - y) ** 2;
  cellIs("upd", "guess h = w·x", "value", h); cellIs("upd", "L = ½(h − y)²", "value", L); cellIs("upd", "dL/dh = h − y", "value", h - y);
  cellIs("upd", "dh/dw = x", "value", x); cellIs("upd", "dL/dw", "value", g); cellIs("upd", "new w", "value", w2);
  cellAll("upd", "new h, new L", "value", [h2, L2]);
  shows("c04-build", "from 0.5 to 0.18");
  const nw = 2 - 0.1 * 4;
  fact("c04-check", near(optNum("c04-check", ck("c04-check").answer), nw) && optNum("c04-check", 0) === 2 + 0.4 && optNum("c04-check", 3) === 2 - 4, `new w ${nw}`);
}

// --- BPTT on the linear RNN ---
const bptt = (w, xs, y) => {
  const hs = linRun(w, xs);
  const d = []; let prevH = 0, prevD = 0;
  for (let t = 0; t < xs.length; t++) { const dt = prevH + w * prevD; d.push(dt); prevH = hs[t]; prevD = dt; }
  const hT = hs.at(-1);
  return { hs, d, L: 0.5 * (hT - y) ** 2, dLdh: hT - y, g: (hT - y) * d.at(-1) };
};
const B5 = bptt(0.5, [1, 2, 3], 4);
fact("B5", B5.hs.join() === "1,2.5,4.25" && B5.L === 0.03125 && B5.d.join() === "0,1,3" && B5.g === 0.75, JSON.stringify(B5));
// numerical check of dL/dw
{ const e = 1e-6; const Lw = (w) => 0.5 * (linRun(w, [1, 2, 3]).at(-1) - 4) ** 2; fact("B5", Math.abs((Lw(0.5 + e) - Lw(0.5 - e)) / (2 * e) - 0.75) < 1e-6, "finite difference"); }
["t = 1", "t = 2", "t = 3"].forEach((t, k) => {
  cellIs("b5f", t, "hₜ = 0.5·hₜ₋₁ + xₜ", B5.hs[k]);
  cellIs("b5g", t, "hₜ₋₁", k ? B5.hs[k - 1] : 0);
  cellIs("b5g", t, "∂hₜ/∂w = hₜ₋₁ + 0.5·∂hₜ₋₁/∂w", B5.d[k]);
});
cellIs("b5f", "loss", "hₜ = 0.5·hₜ₋₁ + xₜ", B5.L);
cellAll("b5g", "dL/dw", "∂hₜ/∂w = hₜ₋₁ + 0.5·∂hₜ₋₁/∂w", [B5.hs[2], 4, B5.d[2], B5.g]);
shows("c05-build2", "0.25"); shows("c05-build3", "0.25 × 3 = ==0.75=="); shows("c05-build3", "2w·x₁ + x₂ = 1 + 2 = 3");
fact("c05-watch", 0.25 * 2.5 === 0.625, "trap value"); shows("c05-watch", "0.625"); shows("c05-watch", "2.5 + 0.5 = 3");
const Q5 = bptt(0.5, [1, 1, 1], 0);
fact("c05-check", Q5.hs.join() === "1,1.5,1.75" && near(optNum("c05-check", ck("c05-check").answer), Q5.d[2]) && optNum("c05-check", 0) === Q5.hs[1] && optNum("c05-check", 2) === Q5.d[1] && optNum("c05-check", 3) === B5.d[2], `check ${Q5.d}`);
shows("c05-check", "h₁ = 1,  h₂ = 1.5,  h₃ = 1.75");
// faded rounds
const rounds = { r1: bptt(0.5, [1, 2, 3], 4), r2: bptt(0.5, [2, 0, 1], 1), r3: bptt(0.5, [2, 2, 0], 2) };
const xsOf = { r1: [1, 2, 3], r2: [2, 0, 1], r3: [2, 2, 0] };
for (const [t, R] of Object.entries(rounds)) {
  ["t = 1", "t = 2", "t = 3"].forEach((h, k) => { cellIs(t, h, "xₜ", xsOf[t][k]); cellIs(t, h, "hₜ", R.hs[k]); cellIs(t, h, "∂hₜ/∂w", R.d[k]); });
  cellIs(t, "result", "hₜ", R.L); cellIs(t, "result", "∂hₜ/∂w", R.g);
}
fact("r2", rounds.r2.g === 1 && rounds.r2.d[2] === 2 * 0.5 * 2 + 0, "unrolled check r2");
fact("r3", rounds.r3.g === -2 && rounds.r3.L === 0.125, "r3");
fact("c13", sci(0.5 ** 49) === "1.8 × 10⁻¹⁵", sci(0.5 ** 49));
shows("c13-build1", "0.5⁴⁹ ≈ 1.8 × 10⁻¹⁵");
fact("c13-check", ck("c13-check").options[ck("c13-check").answer].includes(sci(0.8 ** 49)), `0.8^49 = ${sci(0.8 ** 49)}`);
fact("c13-check", ck("c13-check").options[1].includes(String(Math.round(0.8 * 49))), "0.8 × 49");

// --- c06: products ---
fact("c06", round(0.1 * 0.2, 6) === 0.02 && round(0.1 * 0.2 * 0.3, 6) === 0.006 && round(0.1 * 0.2 * 0.3 * 0.1, 6) === 0.0006, "0.0006");
shows("c06-build1", "= 0.0006");
for (const r of tables.pow.rows) {
  const f = Number(r.head), n = Number(r.cells[0]);
  fact("pow", r.cells[1] === `≈ ${sci(f ** n)}`, `${f}^${n}: shows "${r.cells[1]}", expected ≈ ${sci(f ** n)}`);
}
// clipping by norm
{
  const g = [12, 16], tau = 5, n = Math.hypot(...g), s = tau / n, gc = g.map((v) => v * s);
  cellAll("clip", "‖g‖", "value", [144, 256, n]); cellAll("clip", "scale", "value", [tau, n, s]);
  cellAll("clip", "new g", "value", gc); cellAll("clip", "new ‖g‖", "value", [9, 16, Math.hypot(...gc)]);
  fact("clip", n === 20 && gc.join() === "3,4" && Math.hypot(...gc) === 5, "clip");
  fact("c06-watch", g.map((v) => Math.max(-tau, Math.min(tau, v))).join() === "5,5", "clip by value");
  shows("c06-watch", "(5, 5)");
}
// c07: forget path
fact("c07", sci(0.5 ** 50) === "8.9 × 10⁻¹⁶" && round(0.99 ** 50, 2) === 0.61 && round(0.9 ** 50, 3) === 0.005, "belt numbers");
shows("c07-build2", "0.99⁵⁰ ≈ 0.61"); shows("c07-build2", "0.5⁵⁰ ≈ 8.9 × 10⁻¹⁶"); shows("c07-build2", "0.9⁵⁰ ≈ 0.005");

// --- c08: three-slot LSTM step ---
{
  const row = (h) => tables.slots.rows.find((r) => r.head === h).cells.map((c) => Number(c.replace("−", "-")));
  const Cp = row("Cₜ₋₁"), f = row("fₜ"), i = row("iₜ"), Ct = row("C̃ₜ"), o = tables.slots2.rows.find((r) => r.head === "oₜ").cells.map(Number);
  const fC = Cp.map((v, k) => f[k] * v), iC = Ct.map((v, k) => i[k] * v), C = fC.map((v, k) => v + iC[k]), tC = C.map(tanh), h = tC.map((v, k) => o[k] * v);
  const same = (head, exp) => tables.slots.cols.forEach((c, k) => cellIs("slots", head, c, exp[k]));
  same("fₜ ⊙ Cₜ₋₁", fC); same("iₜ ⊙ C̃ₜ", iC); same("Cₜ", C);
  const same2 = (head, exp) => tables.slots2.cols.forEach((c, k) => cellIs("slots2", head, c, exp[k]));
  same2("Cₜ", C); same2("tanh(Cₜ)", tC); same2("hₜ", h);
  for (const g of [f, i, o]) fact("slots", g.every((v) => v >= 0 && v <= 1), "gate values in [0, 1]");
  fact("slots", Ct.every((v) => v > -1 && v < 1), "candidate in (−1, 1)");
  shows("c08-build3", "Cₜ = [0.8, −0.9, −0.25]"); shows("c08-build4", "[0.664, −0.716, −0.245]"); shows("c08-build4", "hₜ = [0.664, 0, 0]");
}

// --- c09: Contest 2 Q8 ---
{
  const x = 1, h = 0.5, Cp = 1;
  const pf = 1 * x + 2 * h, pi = -1 * x + 2 * h, pc = 2 * x - 2 * h, po = 1 * x + 1 * h;
  const f = sig(pf), i = sig(pi), c = tanh(pc), o = sig(po);
  const C = f * Cp + i * c, ht = o * tanh(C);
  cellIs("step", "fₜ", "pre-activation", pf); cellIs("step", "iₜ", "pre-activation", pi); cellIs("step", "C̃ₜ", "pre-activation", pc); cellIs("step", "oₜ", "pre-activation", po);
  cellIs("step", "fₜ", "value", f); cellIs("step", "iₜ", "value", i); cellIs("step", "C̃ₜ", "value", c); cellIs("step", "oₜ", "value", o);
  cellIs("step", "Cₜ", "value", C); cellAll("step", "hₜ", "value", [o, tanh(C), ht]);
  fact("c09", round(ht, 3) === 0.696, `h ${ht}`);
  fact("c09-watch", round(o * C, 3) === 1.031 && round(o * tanh(f * Cp), 3) === 0.578 && round(o * tanh(i * c), 3) === 0.297, "distractors");
  for (const v of ["1.031", "0.578", "0.297"]) shows("c09-watch", v);
  shows("c09-build1", "0.8808 + 0.3808 = 1.2616"); shows("c09-build1", "tanh(1.2616) = 0.8515");
  fact("c09", round(i * c, 4) === 0.3808 && round(tanh(C), 4) === 0.8515, "intermediate");
  fact("c09", round(0.818 * 0.852, 3) === 0.697, "early-rounding note"); shows("c09-build1", "0.818 × 0.852 would give 0.697");
  // the check: notes Example 6
  const f6 = sig(1), i6 = sig(1), c6 = tanh(1), o6 = sig(0), C6 = f6 * 0.5 + i6 * c6, h6 = o6 * tanh(C6);
  const opts = ck("c09-check").options.map(Number);
  fact("c09-check", near(opts[ck("c09-check").answer], h6) && near(opts[0], o6 * C6) && near(opts[2], C6) && near(opts[3], o6 * c6), `example 6: ${h6}, ${o6 * C6}, ${C6}, ${o6 * c6}`);
  shows("c09-check", `tanh(0.9223) = ${round(tanh(0.9223), 4).toFixed(4)}`);
  shows("c09-check", `${round(f6 * 0.5, 4)} + ${round(i6 * c6, 4)} = ${round(C6, 4)}`);
}
// LSTM, RNN and GRU parameter counts
{
  const one = rnnParams(10, 20);
  cellIs("lstmp", "one gate: weights", "count", 20 * 30); cellIs("lstmp", "one gate: bias", "count", 20);
  cellIs("lstmp", "one gate", "count", one); cellIs("lstmp", "four gates", "count", 4 * one);
  cellIs("cmp", "parameters", "RNN", one); cellIs("cmp", "parameters", "LSTM", 4 * one); cellIs("cmp", "parameters", "GRU", 3 * one);
  fact("c09-watch", 4 * 600 === 2400 && 4 * (600 + 40) === 2560, "2,400 and 2,560"); shows("c09-watch", "2,400"); shows("c09-watch", "2,560");
  const o = ck("c10-check").options.map((s) => Number(s.replace(",", "")));
  fact("c10-check", o[ck("c10-check").answer] === 3 * one && o[0] === one && o[1] === 2 * one && o[3] === 4 * one, "GRU check");
}

// --- c10: GRU step ---
{
  const x = 1, h = 0.5;
  const pz = 1 * x - 2 * h, pr = -1 * x - 2 * h;
  const z = sig(pz), r = sig(pr);
  const rr = round(r, 4);
  const pc = 1 * x + 1 * (rr * h), hc = tanh(pc), ht = (1 - z) * h + z * hc;
  cellIs("gru", "zₜ", "pre-activation", pz); cellIs("gru", "rₜ", "pre-activation", pr);
  cellIs("gru", "zₜ", "value", z); cellIs("gru", "rₜ", "value", r);
  cellAll("gru", "h̃ₜ", "value", [pc, hc]); cellIs("gru", "hₜ", "value", ht);
  const htu = (1 - z) * h + z * tanh(1 + r * h);
  fact("gru", round(htu, 3) === round(ht, 3), `unrounded ${htu}`);
  shows("c10-build2", `0.1192 × 0.5 = ${round(rr * h, 4)}`); shows("c10-build2", `0.25 + ${round(z * hc, 4)} = ==${round(ht, 4)}==`);
  fact("gru", ht < 1 && ht > -1, "range");
}

// --- c12: counting the bottleneck ---
cellIs("count", "one context vector", "numbers", 128);
cellAll("count", "all 25 encoder states", "numbers", [25, 128, 25 * 128]);
cellAll("count", "how many times more", "numbers", [3200, 128, 25]);
{
  const o = ck("c12-check").options;
  fact("c12-check", o[ck("c12-check").answer].startsWith(`${(40 * 256).toLocaleString("en-US")} and ${40 * 256 / 256} times`), "40 × 256");
  fact("c12-check", o[1].startsWith(`${40 + 256}`), "296 distractor");
}
shows("c14-exam", "3,200 values versus 128"); shows("c14-exam", "2,480"); shows("c14-exam", "0.696"); shows("c14-exam", "(3, 4)");
// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = { "vector": /\bvectors?\b/i, "matrix": /\bmatri(?:x|ces)\b/i, "Bag of Words": /\bbag of words\b/i, "sigmoid": /\bsigmoid\b/i, "softmax": /\bsoftmax\b/i, "loss": /\bloss\b/i, "norm": /\bnorm\b/i };
const TERMS = {
  "sequence modelling": /\bsequence modell?ing\b/i,
  "many-to-one": /\bmany-to-one\b/i,
  "one-to-many": /\bone-to-many\b/i,
  "many-to-many": /\bmany-to-many\b/i,
  "RNN": /\bRNNs?\b/,
  "hidden state": /\bhidden states?\b/i,
  "time step": /\btime steps?\b/i,
  "tanh": /\btanh\b/,
  "bias": /\bbias(?:es)?\b/i,
  "shared weights": /\bshared weights?\b|\bweight sharing\b/i,
  "unrolling": /\bunroll\w*/i,
  "forward propagation": /\bforward (?:propagation|pass)\b/i,
  "pre-activation": /\bpre-activations?\b/i,
  "linear RNN": /\blinear RNNs?\b/i,
  "gradient": /\bgradients?\b/i,
  "learning rate": /\blearning rate\b/i,
  "chain rule": /\bchain rule\b/i,
  "backpropagation": /\bbackpropagation\b/i,
  "backpropagation through time": /\bBPTT\b|\bbackpropagation through time\b/i,
  "truncated BPTT": /\btruncat\w*/i,
  "vanishing gradient": /\bvanish\w*/i,
  "exploding gradient": /\bexplod\w*/i,
  "long-range dependency": /\blong-range\b|\blong-term dependenc/i,
  "gradient clipping": /\bclip\w*/i,
  "LSTM": /\bLSTMs?\b/,
  "cell state": /\bcell states?\b/i,
  "gate": /\bgat(?:e|es|ed|ing)\b/i,
  "element-wise product": /\belement-wise\b/i,
  "forget gate": /\bforget gates?\b/i,
  "input gate": /\binput gates?\b/i,
  "candidate": /\bcandidates?\b/i,
  "output gate": /\boutput gates?\b/i,
  "GRU": /\bGRUs?\b/,
  "update gate": /\bupdate gates?\b/i,
  "reset gate": /\breset gates?\b/i,
  "encoder": /\bencod\w*/i,
  "decoder": /\bdecod\w*/i,
  "sequence-to-sequence": /\bsequence-to-sequence\b|\bseq2seq\b/i,
  "context vector": /\bcontext vectors?\b/i,
  "teacher forcing": /\bteacher forcing\b/i,
  "information bottleneck": /\bbottleneck/i,
  "attention": /\battention\b/i,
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
const gaps = JSON.parse(readFileSync(join(here, "..", "..", "subjects", "nlp", "videos.json"), "utf8")).blocks.find((b) => b.block === "03")?.gaps ?? [];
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
