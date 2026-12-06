// Verifies lessons/nlp-05-transformer/walk.json (walkthrough v2, NLP block 05).
//   node lessons/nlp-05-transformer/verify_walk.mjs
// (a) schema: the app's own zod schema and cross-checks (web/lib/walk/schema.ts, parseWalk), then a
//     reveal-by-reveal simulation of every elements stage (ids, move targets, no overlap, nothing off
//     the 1000 x 600 stage, stacks within their width) and every table stage (moves name real cells,
//     the table fits the stage via web/lib/walk/model.ts fitTable);
// (b) recomputes every fact with small JS functions: matrix products, softmax, masks, scaling, the
//     √dₖ variance argument, sinusoidal PE and its dot products, LayerNorm, FFN, parameter counts,
//     score memory, local windows, KV cache, ALiBi, RoPE, and every Check answer and trap option.
//     Table cells are compared with the computed values; text claims are matched in the scene;
// (c) lints the text rules of spec §3–§4: no term before its Name-it scene, word budgets, marks,
//     scene order, checks + try-its at most 22%, no highlight containing a check answer.
// Exit code 1 if any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const walk = JSON.parse(readFileSync(join(here, "walk.json"), "utf8"));

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const counts = { a: 0, b: 0, c: 0 };

// ---------- the app's own validator ----------
process.removeAllListeners("warning");
let fitTable = null;
try {
  const { parseWalk } = await import(join(here, "../../web/lib/walk/schema.ts"));
  ({ fitTable } = await import(join(here, "../../web/lib/walk/model.ts")));
  const { lint } = parseWalk(walk, "walk.json");
  for (const w of lint.warnings) warn("schema", w);
} catch (e) {
  err("schema", e.message);
}

const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data?.tables ?? {};

// =====================================================================
// (a) LAYOUT
// =====================================================================
const KINDS = ["why", "picture", "build", "name", "watchout", "try", "check", "recap", "exam"];
const EL_TYPES = ["text", "code", "chip", "box", "slot", "label", "char", "stack"];
const MOVES = ["appear", "dim", "undim", "mark", "unmark", "hide", "group", "fly", "trace", "arrow", "set", "copy", "tone", "push", "pop"];

if (walk.concepts.length < 8 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; brief allows 8–14`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "NLP walks have no lesson.js: leave legacyStep out");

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
    case "stack": return [el.w ?? 360, 64, 0];
    default: return [0, 0, 0];
  }
}
const rect = (el) => { const [w, h] = sizeOf(el); return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 }; };
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);
const stackChipW = (t) => Math.max(44, Array.from(t).length * 15.6 + 22);
const stackWidth = (chips) => 14 + chips.reduce((n, t, i) => n + stackChipW(t) + (i ? 6 : 0), 0) + 14;

function tableIds(t, stage) {
  const ids = new Set();
  for (const c of t.cols) ids.add(`col:${c}`);
  for (const g of t.groups ?? []) ids.add(`group:${g.label}`);
  for (const r of t.rows) { ids.add(r.head); for (const c of t.cols) ids.add(`${r.head}:${c}`); }
  if (stage.reason !== undefined) ids.add("reason");
  return ids;
}

const finalStates = {};
const tableFinal = {}; // scene id -> Map(cell id -> text) after all `set` moves
for (const s of scenes) {
  const w = s.id;
  if (!KINDS.includes(s.kind)) err(w, `bad kind ${s.kind}`);
  const stage = s.stage;
  if (stage.kind === "table") {
    const t = tables[stage.ref];
    if (!t) { err(w, `table "${stage.ref}" missing`); continue; }
    const ids = tableIds(t, stage);
    for (const h of stage.hidden ?? []) if (!ids.has(h)) err(w, `hidden "${h}" is not a cell of ${stage.ref}`);
    const txt = new Map(t.rows.flatMap((r) => t.cols.map((c, i) => [`${r.head}:${c}`, r.cells[i]])));
    if (stage.reason !== undefined) txt.set("reason", stage.reason);
    for (const rv of s.reveals) for (const m of rv.moves || []) {
      if (!["appear", "dim", "undim", "mark", "unmark", "hide", "tone", "set", "trace"].includes(m.do)) err(w, `${m.do} is not allowed on a table stage`);
      for (const id of m.ids || m.path || (m.id ? [m.id] : [])) if (!ids.has(id)) err(w, `${m.do} names "${id}", not a cell of ${stage.ref}`);
      if (m.do === "set") txt.set(m.id, m.text);
    }
    tableFinal[w] = txt;
    if (fitTable) {
      const fit = fitTable(t, { reason: stage.reason !== undefined });
      if (fit.mode === "fit" && fit.overflow) err(w, `table ${stage.ref} overflows the stage`);
      if (fit.mode === "fit" && fit.font < 21) warn(w, `table ${stage.ref} renders at ${fit.font}px (below body size)`);
    }
    continue;
  }
  if (stage.kind !== "elements") { err(w, "stage must be elements or table"); continue; }
  const els = new Map();
  const stacks = new Map();
  for (const el of stage.items) {
    if (els.has(el.id)) err(w, `duplicate element id ${el.id}`);
    if (!EL_TYPES.includes(el.type)) err(w, `${el.id}: bad type ${el.type}`);
    els.set(el.id, { ...el, visible: !el.hidden });
    if (el.type === "stack") {
      const chips = el.text.split(/\s+/).filter(Boolean);
      stacks.set(el.id, chips);
      chips.forEach((c, i) => els.set(`${el.id}:${i}`, { id: `${el.id}:${i}`, type: "chipInStack", text: c, visible: true }));
    }
  }
  const filled = new Set();
  const need = (id, ctx) => { if (!els.has(id)) err(w, `${ctx} references missing element "${id}"`); return els.get(id); };
  const checkState = (lbl) => {
    const vis = [...els.values()].filter((e) => e.visible && e.type !== "chipInStack" && !(e.type === "slot" && filled.has(e.id)));
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(w, `${lbl}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const [wd, , nd] = sizeOf(e);
      if (nd > wd) err(w, `${lbl}: text of ${e.id} ("${e.text}") is wider than its w=${wd}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(w, `${lbl}: ${vis[i].id} overlaps ${vis[j].id}`);
    for (const [sid, chips] of stacks) if (stackWidth(chips) > sizeOf(els.get(sid))[0]) err(w, `${lbl}: stack ${sid} outgrows its width`);
  };
  checkState("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves || []) {
      const ctx = `reveal ${ri + 1} ${m.do}`;
      if (!MOVES.includes(m.do)) { err(w, `${ctx}: unknown move`); continue; }
      if (["appear", "dim", "undim", "mark", "unmark", "hide"].includes(m.do)) {
        for (const id of m.ids) { const e = need(id, ctx); if (e) { if (m.do === "appear") e.visible = true; if (m.do === "hide") e.visible = false; } }
      } else if (m.do === "tone") {
        for (const id of m.ids) { const e = need(id, ctx); if (e) e.tone = m.tone; }
      } else if (m.do === "group") {
        const into = need(m.into, ctx);
        for (const id of m.ids) { const e = need(id, ctx); if (e && into) e.visible = false; }
        if (into) into.visible = true;
      } else if (m.do === "copy") {
        const src = need(m.id, ctx);
        if (els.has(m.as)) err(w, `${ctx}: copy id ${m.as} already exists`);
        const at = Array.isArray(m.to) ? { x: m.to[0], y: m.to[1] } : els.get(m.to);
        if (!at) err(w, `${ctx}: copy target missing`);
        if (src && at) els.set(m.as, { ...src, id: m.as, x: at.x, y: at.y, visible: true });
      } else if (m.do === "trace") {
        for (const id of m.path) need(id, ctx);
      } else if (m.do === "arrow") {
        const a = need(m.from, ctx), b = need(m.to, ctx);
        if (a && b && (!a.visible || !b.visible)) err(w, `${ctx}: arrow ${m.from}→${m.to} touches a hidden element`);
      } else if (m.do === "set") {
        const e = need(m.id, ctx); if (e) e.text = m.text;
      } else if (m.do === "push") {
        const chips = stacks.get(m.stack);
        if (!chips) { err(w, `${ctx}: ${m.stack} is not a stack`); continue; }
        const id = m.id ?? `${m.stack}:${chips.length}`;
        chips.push(m.text);
        els.set(id, { id, type: "chipInStack", text: m.text, visible: true });
      } else if (m.do === "pop") {
        const chips = stacks.get(m.stack); if (chips) chips.splice(-(m.count ?? 1));
      } else err(w, `${ctx}: move not used by this verifier`);
    }
    checkState(`after reveal ${ri + 1}`);
  });
  finalStates[w] = { els, stacks };
}
counts.a = scenes.length;

// =====================================================================
// (b) FACTS
// =====================================================================
const fact = (where, ok, msg) => { counts.b++; if (!ok) err(where, `FACT: ${msg}`); };
const allText = (s) => {
  const parts = [s.title, ...(s.reveals || []).flatMap((r) => [r.text, r.hinglish || ""])];
  if (s.stage?.items) parts.push(...s.stage.items.map((e) => e.text));
  for (const r of s.reveals || []) for (const m of r.moves || []) { if (m.do === "set") parts.push(m.text); if (m.do === "push") parts.push(m.text); }
  if (s.check) parts.push(s.check.prompt, ...(s.check.options || []), s.check.why, ...Object.values(s.check.wrong || {}));
  return parts.join("\n");
};
const shows = (sid, ...strs) => { for (const str of strs) fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`); };
const cell = (ref, head, col) => { const t = tables[ref]; const r = t.rows.find((x) => x.head === head); return r?.cells[t.cols.indexOf(col)]; };
const cellIs = (where, ref, head, col, want) => fact(where, cell(ref, head, col) === want, `${ref}[${head}, ${col}] is "${cell(ref, head, col)}", computed "${want}"`);

// ---------- maths ----------
const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const T = (A) => A[0].map((_, j) => A.map((r) => r[j]));
const dotp = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const softmax = (a) => { const live = a.filter((x) => x !== -Infinity); const m = Math.max(...live); const e = a.map((x) => (x === -Infinity ? 0 : Math.exp(x - m))); const s = e.reduce((p, q) => p + q, 0); return e.map((x) => x / s); };
const mix = (w, V) => V[0].map((_, j) => w.reduce((s, wi, i) => s + wi * V[i][j], 0));
const f = (x, d = 3) => { const r = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); return r === "-0" || /^-0\.0+$/.test(r) ? r.slice(1) : r; };
const fv = (a, d = 3) => `[${a.map((x) => f(x, d)).join(", ")}]`;
const minus = (s) => s.replace(/^-/, "−");
const fvm = (a, d = 3) => `[${a.map((x) => minus(f(x, d))).join(", ")}]`;
const comma = (n) => n.toLocaleString("en-US");
const MiB = 2 ** 20, GiB = 2 ** 30;

// c02/c03: "I love cats", identity weights (Phase 1 pp. 4–9)
const X = [[1, 0], [0, 1], [1, 1]];
const W3 = ["I", "love", "cats"];
const S = mm(X, T(X));
W3.forEach((r, i) => W3.forEach((c, j) => cellIs("c03-build1", "qkt", r, c, String(S[i][j]))));
const cats = X[2];
fact("c02-build2", X.map((k) => dotp(cats, k)).join(",") === "1,1,2", "cats scores");
shows("c02-build2", "1·1 + 1·0 = 1", "1·0 + 1·1 = 1", "1·1 + 1·1 = 2");
const A = S.map(softmax);
shows("c03-build2", f(Math.E), "6.436", fv(A[0]), fv(A[1]), fv(A[2]));
fact("c03-build2", f(1 + 2 * +f(Math.E)) === "6.436" && Math.abs(1 + 2 * Math.E - 6.436) < 0.001, "row I total (from the rounded e-powers, as on the stage)");
// the lecture adds the rounded weights: 0.422 + 0.422 = 0.844, 0.155 + 0.422 = 0.577
const Ar = A.map((r) => r.map((x) => +f(x)));
const Zr = Ar.map((w) => mix(w, X));
shows("c03-build3", fv(Zr[0]), fv(Zr[1]).replace(/^/, ""), fv(Zr[2]));
fact("c03-build3", Math.abs(mix(A[0], X)[0] - Zr[0][0]) < 0.002, "rounded o_I close to exact");
shows("c03-check", "0.155", "6.436");
fact("c03-check", sceneById["c03-check"].check.options[sceneById["c03-check"].check.answer] === f(softmax([0, 1, 1])[0]), "c03 check answer");
fact("c03-watch", T(X).length === 2 && X.length === 3, "shapes 3 × 2 / 2 × 3");

// c04: √dₖ
shows("c04-why", fv(softmax([1, 2, 3])), fv(softmax([10, 20, 30])));
const Ss = S.map((r) => r.map((v) => v / Math.SQRT2));
const As = Ss.map(softmax);
shows("c04-build3", fv(Ss[0]).replace("0.000", "0"), f(Math.exp(Ss[0][0])), f(Ss[0].map(Math.exp).reduce((a, b) => a + b)), fv(As[0]), fv(mix(As[0], X)));
["s1", "s2", "s3"].forEach((id, j) => fact("c04-build3", finalStates["c04-build3"].els.get(id).text === (j === 1 ? "0" : f(Ss[0][j])), `scaled score ${id}`));
["a1", "a2", "a3"].forEach((id, j) => fact("c04-build3", finalStates["c04-build3"].els.get(id).text === f(As[0][j]), `scaled weight ${id}`));
fact("c04-build1", Math.sqrt(64) === 8, "√64 = 8");
// Var(q·k) = dₖ for unit-variance parts (Monte Carlo sanity check), and Mid-term Q15
{
  let seed = 12345; const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const N = 20000, d = 64; let s2 = 0;
  for (let n = 0; n < N; n++) { let s = 0; for (let i = 0; i < d; i++) s += gauss() * gauss(); s2 += s * s; }
  fact("c04-build1", Math.abs(s2 / N - d) < 3, `Var(q·k) ≈ dₖ (got ${(s2 / N).toFixed(1)})`);
  const dk = 16, sig2 = 4; const raw = dk * sig2 * sig2, scaled = raw / dk;
  fact("c04-watch", raw === 256 && scaled === 16, "Mid-term Q15 256 and 16");
  shows("c04-watch", "4 × 4 = 16", "16 × 16 = 256", "256 / 16 = 16");
}
// Sample Paper A15
{
  const Sa = [[1, 0], [0, 1]].map((r) => r.map((v) => v / Math.SQRT2)).map(softmax);
  const out = `[[${Sa[0].map((x) => f(x, 2)).join(" ")}] [${Sa[1].map((x) => f(x, 2)).join(" ")}]]`;
  const c = sceneById["c04-check"].check;
  fact("c04-check", c.options[c.answer] === out, `A15 prints ${out}`);
  const un = softmax([1, 0]).map((x) => f(x, 2));
  fact("c04-check", c.options[2] === `[[${un.join(" ")}] [${[...un].reverse().join(" ")}]]`, "A15 unscaled trap");
  fact("c04-check", f(Math.exp(1 / Math.SQRT2)) === "2.028" && f(1 + Math.exp(1 / Math.SQRT2)) === "3.028", "A15 e^0.707");
}

// c05: positional encoding
const PE = (p, d = 4) => Array.from({ length: d }, (_, k) => { const i = Math.floor(k / 2); const ang = p / 10000 ** ((2 * i) / d); return k % 2 ? Math.cos(ang) : Math.sin(ang); });
for (const p of [0, 1, 2, 3]) {
  const want = PE(p).map((x) => minus(p === 0 ? String(Math.round(x)) : f(x, 4)));
  ["sin p", "cos p", "sin(p/100)", "cos(p/100)"].forEach((c, k) => cellIs("c05-build3", "pe", `p = ${p}`, c, want[k]));
}
fact("c05-build1", fv([0.2, 0.7, 0.1, 0.4].map((v, i) => v + [0.9, 0.1, 0.5, 0.2][i]), 1) === "[1.1, 0.8, 0.6, 0.6]", "E + PE");
shows("c05-build1", "[1.1, 0.8, 0.6, 0.6]");
fact("c05-build2", 10000 ** (2 / 4) === 100, "10000^(2/4) = 100");
{
  const p2 = PE(2), p5 = PE(5);
  shows("c05-build4", fvm(p2, 4), fvm(p5, 4));
  const terms = p2.map((v, i) => v * p5[i]);
  shows("c05-build4", `${minus(f(terms[0], 5))} − ${f(-terms[1], 5)} + ${f(terms[2], 5)} + ${f(terms[3], 5)}`, `≈ ${f(dotp(p2, p5), 4)}`);
  fact("c05-build4", f(terms.map((x) => +f(x, 5)).reduce((a, b) => a + b), 4) === f(dotp(p2, p5), 4), "5-decimal terms add to 0.0096");
  fact("c05-build4", f(dotp(p2, p5), 4) === f(Math.cos(3) + Math.cos(0.03), 4), "PE(2)·PE(5) = cos 3 + cos 0.03");
  shows("c05-build4", `cos 3 + cos 0.03 = ${minus(f(Math.cos(3), 5))} + ${f(Math.cos(0.03), 5)} ≈ ${f(Math.cos(3) + Math.cos(0.03), 4)}`);
  for (const p of [0, 4, 9]) fact("c05-check", Math.abs(dotp(PE(p), PE(p + 3)) - dotp(p2, p5)) < 1e-12, `PE(p)·PE(p+3) independent of p (p=${p})`);
  fact("c05-check", Math.abs(dotp(PE(4), PE(4)) - 2) < 1e-12, "k = 0 gives d_model/2");
  fact("c05-watch", f(Math.sin(Math.PI / 180), 4) === "0.0175" && f(Math.sin(1), 4) === "0.8415", "sin 1° vs sin 1");
  shows("c05-exam", fv(PE(1), 4));
}

// c06: multi-head
{
  const d = 512, h = 8;
  fact("c06-build3", d / h === 64 && d * d === 262144 && 4 * d * d === 1048576 && 4 * d * d + 4 * d === 1050624, "MHA counts");
  shows("c06-build3", "262,144", "1,048,576", "2,048", "1,050,624");
  const c = sceneById["c06-check"].check; fact("c06-check", c.options[c.answer] === String(768 / 12) && c.options[3] === comma(768 * 12), "768/12");
  shows("c06-name", "768 / 12 = 64");
  const shapes = { X: "4 × 8", "W_Q, W_K, W_V": "8 × 4", "Q, K, V": "(4 × 8)(8 × 4) = 4 × 4", "scores QKᵀ": "(4 × 4)(4 × 4) = 4 × 4", "run output": "4 × 4" };
  for (const [r, v] of Object.entries(shapes)) cellIs("c06-build1", "mhaShapes", r, "shape", v);
  fact("c06-build1", 8 / 2 === 4, "8 / 2 heads");
}

// c07: residual + LayerNorm
{
  const x = [2, 3, 1, 4], a = [0.5, -1, 2, 0.5];
  const y = x.map((v, i) => v + a[i]);
  fact("c07-build1", y.join(",") === "2.5,2,3,4.5", "residual sum");
  ["s0", "s1", "s2", "s3"].forEach((id, i) => fact("c07-build1", finalStates["c07-build1"].els.get(id).text === String(y[i]), `residual ${id}`));
  const v = [2, 4, 6, 8]; const mu = v.reduce((p, q) => p + q) / 4; const c = v.map((t) => t - mu);
  const var_ = c.reduce((p, q) => p + q * q, 0) / 4; const sd = Math.sqrt(var_); const nrm = c.map((t) => t / sd);
  fact("c07-build2", mu === 5 && var_ === 5 && f(sd) === "2.236", "LN mean/var/sd");
  ["n0", "n1", "n2", "n3"].forEach((id, i) => fact("c07-build2", finalStates["c07-build2"].els.get(id).text === minus(f(nrm[i])), `LN ${id}`));
  fact("c07-watch", f(c.reduce((p, q) => p + q * q, 0) / 3) === "6.667", "n − 1 trap 6.667");
  const ln = (u) => { const m = u.reduce((p, q) => p + q) / u.length; const cc = u.map((t) => t - m); const s = Math.sqrt(cc.reduce((p, q) => p + q * q, 0) / u.length); return cc.map((t) => t / s); };
  const k = sceneById["c07-check"].check;
  fact("c07-check", k.options[k.answer] === fvm(ln([1, 3]), 0).replace(/\.0+/g, ""), "LN([1,3])");
  const nm1 = [-1, 1].map((t) => t / Math.SQRT2);
  fact("c07-check", k.options[2] === fvm(nm1), "n − 1 trap option");
  fact("c07-name", 2 * 512 === 1024, "LayerNorm params 2·d_model");
}

// c08: FFN, encoder block
{
  const x = [2, 1], W1 = [[1, 2], [2, 1], [1, -1]], W2 = [[1, 0, 1], [0, 1, 1]];
  const hdn = W1.map((r) => dotp(r, x)); const rl = hdn.map((v) => Math.max(0, v)); const y = W2.map((r) => dotp(r, rl));
  fact("c08-build1", hdn.join(",") === "4,5,1" && y.join(",") === "5,6", "FFN [5, 6]");
  shows("c08-build1", "[4, 5, 1]", "[5, 6]");
  const d = 512, ff = 2048;
  const ffn = d * ff + ff + ff * d + d, nob = 2 * d * ff, mha = 4 * d * d + 4 * d, lnp = 2 * 2 * d;
  fact("c08-build2", ffn === 2099712 && d * ff + ff === 1050624 && ff * d + d === 1049088, "FFN counts");
  shows("c08-build2", comma(ffn), "1,050,624", "1,049,088");
  fact("c08-watch", nob === 2097152, "no-bias trap");
  shows("c08-watch", comma(nob));
  fact("c08-build4", mha + ffn + lnp === 3152384 && f((6 * (mha + ffn + lnp)) / 1e6, 1) === "18.9", "encoder block params");
  shows("c08-build4", "3,152,384", "18.9 million");
}

// c09: masks, cross-attention
{
  const mask = Ss.map((r, i) => r.map((v, j) => (j > i ? -Infinity : v)));
  W3.forEach((r, i) => W3.forEach((c, j) => cellIs("c09-build1", "maskS", r, c, j === 1 && i === 0 || j === 0 && i === 1 ? "0" : f(Ss[i][j]))));
  const after = tableFinal["c09-build1"];
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) fact("c09-build1", after.get(`${W3[i]}:${W3[j]}`) === "−∞", `masked cell ${W3[i]}:${W3[j]}`);
  const Am = mask.map(softmax);
  W3.forEach((r, i) => W3.forEach((c, j) => cellIs("c09-build2", "maskA", r, c, Am[i][j] === 1 ? "1" : Am[i][j] === 0 ? "0" : f(Am[i][j]))));
  shows("c09-build2", fv(Am[1]).replace(", 0.000]", ", 0]"), "3.028");
  const un = softmax(Ss[1]);
  shows("c09-watch", fv(un), `[${f(un[0])}, ${f(un[1])}, 0]`, f(un[0] + un[1]));
  // cross-attention
  const q = [2, 0], K = [[1, 0], [0, 1]];
  const sc = K.map((k) => dotp(q, k) / Math.SQRT2); const w = softmax(sc);
  shows("c09-build3", `[${f(sc[0])}, 0]`, fv(w), fv(mix(w, K)));
  // Contest 2 Q6 allowed keys
  const allowed = [1, 2, 3, 4].filter((t) => t <= 3 && t !== 1);
  const k = sceneById["c09-check"].check; fact("c09-check", k.options[k.answer] === `Tokens ${allowed.join(" and ")}`, "allowed keys");
}

// c10: output layer, generation, teacher forcing
{
  fact("c10-build1", 512 * 10000 === 5120000, "512 × 10,000");
  shows("c10-build1", "5,120,000", fv(softmax([2, 1, 0.1])));
  const tgt = ["J'", "aime", "les", "chats", "<EOS>"]; const inp = ["<BOS>", ...tgt.slice(0, 4)];
  ["1", "2", "3", "4", "5"].forEach((c, i) => { cellIs("c10-build3", "shift", "decoder input", c, inp[i]); cellIs("c10-build3", "shift", "must predict", c, tgt[i]); });
  const k = sceneById["c10-check"].check; fact("c10-check", k.options[k.answer] === inp[2], "position 3 input");
  fact("c10-build2", finalStates["c10-build2"].stacks.get("gen").join(" ") === "<BOS> J' aime les chats <EOS>", "generation stack");
}

// c11: n² cost, memory, local window
{
  for (const [n, s] of [["10", 100], ["1,000", 1e6], ["100,000", 1e10]]) cellIs("c11-why", "grow", n, "scores", comma(s));
  fact("c11-why", (256 / 16) ** 2 === 256, "16 → 256 is ×256 entries");
  const n = 100, d = 512; fact("c11-build1", n * n * d === 5120000 && n * d * d === 26214400 && f((n * d * d) / (n * n * d), 2) === "5.12", "A17");
  shows("c11-build1", "5,120,000", "26,214,400");
  const one = 4096 ** 2, bytes = one * 2;
  fact("c11-build2", one === 16777216 && bytes === 33554432 && bytes / MiB === 32 && (16 * bytes) / MiB === 512 && (16 * 8192 ** 2 * 2) / GiB === 2, "B9(a) memory");
  shows("c11-build2", "16,777,216", "33,554,432", "32 MiB", "512 MiB", "2 GiB", "1,048,576");
  fact("c11-build3", 4096 * 256 === 1048576 && one / (4096 * 256) === 16 && (4096 * 256 * 2) / MiB === 2, "B9(b) window");
  shows("c11-build3", "1,048,576", "16 times fewer", "2 MiB");
  const k = sceneById["c11-check"].check;
  fact("c11-check", k.options[k.answer] === `${(16 * 2048 ** 2 * 2) / MiB} MiB` && k.options[2] === `${(2048 ** 2 * 2) / MiB} MiB`, "n = 2,048 → 128 MiB, one head 8 MiB");
  shows("c11-check", comma(2048 ** 2), comma(2048 ** 2 * 2));
  fact("c11-watch", (16 * one) / MiB === 256 && (16 * one * 4) / GiB === 1, "Q17 traps 256 MiB / 1 GiB");
}

// c12: KV cache
{
  const kv = (L, h = 32, dh = 128, n = 2048, b = 2) => 2 * L * h * dh * n * b;
  fact("c12-build3", kv(32) === 1073741824 && kv(32) / GiB === 1 && kv(32, 32, 128, 1) / MiB === 0.5 && kv(32, 32, 128, 1) === 524288, "A19 1 GiB, 0.5 MiB/token");
  shows("c12-build3", "1,073,741,824", "524,288");
  fact("c12-watch", kv(32) / 2 / GiB === 0.5, "no factor 2 → 0.5 GiB");
  const k = sceneById["c12-check"].check; fact("c12-check", k.options[k.answer] === `${kv(16) / GiB} GiB` && kv(16) === 536870912, "16 layers → 0.5 GiB");
  shows("c12-check", "536,870,912");
  fact("c12-build1", 1 + 2 + 3 + 4 === 10, "10 pairs");
  fact("c12-build2", finalStates["c12-build2"].stacks.get("K").join(" ") === "k₁ k₂ k₃ k₄", "K list grows");
}

// c13: symmetry, ALiBi, RoPE
{
  const p = 2;
  [0, 1, 2, 3, 4].forEach((j) => {
    const kk = j - p;
    cellIs("c13-build1", "sym", `j = ${j}`, "gap k", kk > 0 ? `+${kk}` : minus(String(kk)));
  });
  const l = [0, 1, 2, 3, 4].map((j) => dotp(PE(p), PE(j)) / 2), a = softmax(l);
  const l2 = [0, 1, 2, 3, 4].map((j) => (Math.sin(j - p) + Math.cos(0.01 * (j - p))) / 2), a2 = softmax(l2);
  [0, 1, 2, 3, 4].forEach((j) => {
    cellIs("c13-build1", "sym", `j = ${j}`, "score", f(l[j])); cellIs("c13-build1", "sym", `j = ${j}`, "weight", f(a[j]));
    cellIs("c13-build4", "sym", `j = ${j}`, "score, turned", f(l2[j])); cellIs("c13-build4", "sym", `j = ${j}`, "weight, turned", f(a2[j]));
  });
  fact("c13-build1", f(l[0]) === f(l[4]) && f(a[1]) === f(a[3]), "mirror");
  shows("c13-build1", a.map((x) => f(x)).join(", "));
  shows("c13-build4", a2.map((x) => f(x)).join(", "));
  const al = softmax([2 - 0.5 * 2, 2 - 0.5 * 1, 2]);
  shows("c13-build2", fv(al), "[1, 1.5, 2]");
  const R = (t, v) => [Math.cos(t) * v[0] - Math.sin(t) * v[1], Math.sin(t) * v[0] + Math.cos(t) * v[1]];
  const q = [1, 2], kk = [3, 1], th = 0.5;
  const score = (m, n) => dotp(R(m * th, q), R(n * th, kk));
  fact("c13-build3", f(score(1, 3)) === "6.909" && f(score(5, 7)) === "6.909" && f(score(2, 2)) === "5.000" && f(score(10, 12)) === "6.909", "RoPE scores");
  shows("c13-build3", fv(R(1, kk)).replace("[", "(").replace("]", ")"), "6.909");
  fact("c13-build3", f(Math.hypot(...R(1, kk))) === f(Math.hypot(...kk)), "rotation keeps length");
  const k = sceneById["c13-check"].check; fact("c13-check", k.options[k.answer] === f(score(10, 12)), "check: 6.909");
}

// c14: Contest 2 Q7 and Q6
{
  const WQ = [[1, 2], [0, 1]], WK = [[1, 0], [1, 1]], WV = [[2, 0], [0, 1]];
  const Q = mm(X, WQ), K = mm(X, WK), V = mm(X, WV);
  const m2 = (M) => `[${M.map((r) => `[${r.join(", ")}]`).join(", ")}]`;
  shows("c14-build", m2(Q), m2(K), m2(V));
  const row = (i, scale = true) => { const s = K.map((k) => dotp(Q[i], k) / (scale ? Math.SQRT2 : 1)); const w = softmax(s); return { raw: K.map((k) => dotp(Q[i], k)), s, w, o: mix(w, V) }; };
  const c = row(2), i0 = row(0);
  shows("c14-build", fv(c.raw).replace(/\.000/g, ""), fv(c.s), fv(c.w), fv(c.o), fv(row(2, false).o));
  shows("c14-check", fv(i0.raw).replace(/\.000/g, ""), fv(i0.s), fv(i0.w));
  const k = sceneById["c14-check"].check;
  fact("c14-check", k.options[k.answer] === fv(i0.o), `row I output ${fv(i0.o)}`);
  fact("c14-check", k.options[1] === fv(c.o) && k.options[2] === fv(row(0, false).o) && k.options[3] === `[${V[2].join(", ")}]`, "trap options");
  fact("c14-check", f(i0.w[1] + i0.w[2]) === "0.926", "second number 0.926");
  // Q6: token 3 of 4, raw [4, 2, 6, 8], dₖ = 4, token 1 padding
  const raw = [4, 2, 6, 8], v = [[1, 0], [0, 2], [2, 2], [4, 1]];
  const run = (allowed, scale) => { const s = raw.map((x, t) => (allowed.includes(t) ? x / scale : -Infinity)); const w = softmax(s); return { w, o: mix(w, v) }; };
  const ok = run([1, 2], 2), noPad = run([0, 1, 2], 2), noScale = run([1, 2], 1), noMask = run([0, 1, 2, 3], 2);
  shows("c14-exam1", fv([ok.w[1], ok.w[2]]), fv(ok.o), fv(noPad.o), fv(noScale.o), "22.804", "20.086");
  fact("c14-exam1", fv(noMask.o) === "[3.137, 1.182]", "no-mask trap (notes)");
}

// ---------- check answers never highlighted on the stage ----------
for (const s of scenes) {
  if (!s.check || !s.check.options) continue;
  const ans = s.check.options[s.check.answer];
  for (const e of s.stage.items || []) if (e.tone === "look" && e.text.includes(ans)) err(s.id, `stage highlights the answer (${e.id})`);
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "long-range dependency": /\blong-range\b/i,
  "parallelism": /\bparallel(ism)?\b/i,
  "Transformer": /\bTransformers?\b/,
  "self-attention": /\bself-attention\b/i,
  "query": /\bquer(y|ies)\b/i,
  "key": /\bkeys?\b/i,
  "value": /\bvalues?\b/i,
  "attention score": /\battention scores?\b/i,
  "softmax": /\bsoftmax\b/i,
  "attention weight": /\battention weights?\b/i,
  "contextual embedding": /\bcontextual\b/i,
  "dₖ": /dₖ|d_k\b/,
  "scaled dot-product attention": /\bscaled dot-product\b/i,
  "softmax saturation": /\bsaturat(e|es|ed|ion)\b/i,
  "positional encoding": /\bpositional encodings?\b|\bPE\b/,
  "sinusoidal": /\bsinusoid(al|s)?\b/i,
  "d_model": /\bd_model\b/,
  "permutation equivariance": /\bpermutation\b|\bequivarian(t|ce)\b/i,
  "attention head": /\bheads?\b/i,
  "multi-head attention": /\bmulti-head\b|\bMHA\b/i,
  "W_O": /\bW_O\b/,
  "residual connection": /\bresidual\b/i,
  "layer normalization": /\blayer ?norm(ali[sz]ation)?\b|\bLN\b/i,
  "Add & Norm": /Add & Norm/,
  "BatchNorm": /\bbatch ?norm/i,
  "feed-forward network": /\bfeed-forward\b|\bFFN\b/i,
  "ReLU": /\bReLU\b/,
  "encoder": /\bencoders?\b/i,
  "encoder block": /\bencoder blocks?\b/i,
  "decoder": /\bdecoders?\b/i,
  "masked self-attention": /\bmask(s|ed|ing)?\b/i,
  "causal mask": /\bcausal\b/i,
  "padding mask": /\bpadding\b/i,
  "cross-attention": /\bcross-attention\b/i,
  "decoder block": /\bdecoder blocks?\b/i,
  "linear layer": /\blinear layer\b/i,
  "logit": /\blogits?\b/i,
  "autoregressive generation": /\bautoregressive\b/i,
  "teacher forcing": /\bteacher forcing\b/i,
  "exposure bias": /\bexposure bias\b/i,
  "quadratic cost": /\bquadratic\b/i,
  "context window": /\bcontext windows?\b/i,
  "efficient attention": /\befficient attention\b/i,
  "local attention": /\blocal attention\b|\bsliding[- ]window\b/i,
  "sparse attention": /\bsparse\b/i,
  "linear attention": /\blinear attention\b/i,
  "FlashAttention": /FlashAttention/,
  "KV cache": /\bKV cache\b|\bcache[ds]?\b/i,
  "absolute positional encoding": /\babsolute\b/i,
  "relative positional encoding": /\brelative position(al)? (encoding|embedding)s?\b|\brelative PE\b/i,
  "ALiBi": /ALiBi/,
  "RoPE": /\bRoPE\b|\brotary\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of Object.keys(TERMS)) if (!walk.glossary[k]) err("glossary", `term "${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}ε∅Σ√]/u.test(w)).length;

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

// Table text shown on a table stage counts as scene text for the lint, unless the cell starts hidden.
const stageTableText = (s) => {
  if (s.stage.kind !== "table") return "";
  const t = tables[s.stage.ref]; const hid = new Set(s.stage.hidden ?? []);
  const parts = [t.corner ?? "", ...t.cols.filter((c) => !hid.has(`col:${c}`)), ...t.rows.flatMap((r) => [hid.has(r.head) ? "" : r.head, ...t.cols.map((c, i) => (hid.has(`${r.head}:${c}`) ? "" : r.cells[i]))]), s.stage.reason ?? ""];
  return parts.join("\n");
};
const tableAll = (s) => (s.stage.kind === "table" ? [tables[s.stage.ref].corner ?? "", ...tables[s.stage.ref].cols, ...tables[s.stage.ref].rows.flatMap((r) => [r.head, ...r.cells]), s.stage.reason ?? ""].join("\n") : "");
const visibleStageText = (s) => [(s.stage.items || []).filter((e) => !e.hidden).map((e) => e.text).join("\n"), stageTableText(s)].join("\n");
for (const s of scenes) {
  for (const [term, re] of Object.entries(TERMS)) {
    const at = namedAt[term];
    if (!at) continue;
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    if (order[s.id] < order[at.scene]) {
      const hit = (allText(s) + "\n" + tableAll(s)).match(g);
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
      if (g.test(s.title.replace(/^Name it:.*/, ""))) err(s.id, `title uses "${term}" before it is named`);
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
    const ans = s.check.options ? plain(s.check.options[s.check.answer]).trim() : s.check.answer;
    for (const m of marks) {
      const inner = plain(m.slice(1).find((x) => x !== undefined));
      if (inner.includes(ans)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
  }
  for (const r of s.reveals) {
    for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
      const k = sent.split(/\s+/).filter(Boolean).length;
      if (k > 28) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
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
  if (firstCheck >= 0 && !isRecap && (firstCheck < kinds.indexOf("build") || firstCheck < kinds.indexOf("name"))) err(c.id, "Check before Build/Name-it");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (hing === 0 && !isRecap) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues; aim for about one`);
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}% of scenes; max 22%`);

// gap map: every gap item of block 05 maps to a real concept
try {
  const gaps = JSON.parse(readFileSync(join(here, "gap-map.json"), "utf8"));
  const vids = JSON.parse(readFileSync(join(here, "../../subjects/nlp/videos.json"), "utf8"));
  const items = (vids.blocks.find((b) => b.block === "05")?.gaps ?? []).map((g) => g.item);
  for (const it of items) if (!gaps[it]) err("gap-map", `gap "${it}" has no concept`);
  for (const [it, cid] of Object.entries(gaps)) {
    if (!walk.concepts.some((c) => c.id === cid)) err("gap-map", `"${it}" → ${cid} is not a concept`);
    if (!items.includes(it)) warn("gap-map", `"${it}" is not a gap of block 05 in videos.json (rerun build_walk.mjs)`);
  }
} catch (e) { err("gap-map", e.message); }

// =====================================================================
// REPORT
// =====================================================================
const byKind = {};
for (const s of scenes) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
const wordsAll = scenes.filter((s) => !["check", "try"].includes(s.kind)).map((s) => s._words);
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms`);
console.log("scenes by kind:", Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(", "));
console.log(`checks + try-its: ${interactive}/${scenes.length} = ${(share * 100).toFixed(1)}%`);
console.log(`words per explanation scene: min ${Math.min(...wordsAll)}, max ${Math.max(...wordsAll)}, mean ${(wordsAll.reduce((a, b) => a + b, 0) / wordsAll.length).toFixed(0)}`);
console.log(`(a) schema (zod parseWalk) + layout: ${counts.a} scenes simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${counts.b}`);
console.log(`(c) text lint: ${counts.c} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
