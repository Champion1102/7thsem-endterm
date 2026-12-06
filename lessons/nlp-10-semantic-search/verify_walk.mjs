// Verifies lessons/nlp-10-semantic-search/walk.json (walkthrough v2, NLP block 10).
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON lessons/nlp-10-semantic-search/verify_walk.mjs
// (a) the real zod schema and cross-reference pass of web/lib/walk/schema.ts (parseWalk), then
//     ids, move references, and no overlap or off-stage element after any reveal (elements
//     stages); table stages: every move and hidden id names a real cell;
// (b) recomputes every fact: cosine, dot products, norms, Euclidean distances, normalised
//     vectors, 2 − 2cos, mean pooling, BM25, storage and ANN arithmetic, IVF nearest-centroid
//     search on the drawn points, HNSW greedy search on the drawn layers, IVF cost tables, RRF
//     and min–max fusion, and every Check answer; table cells must equal the computed values;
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
  const { lint } = parseWalk(walk, "nlp-10-semantic-search/walk.json");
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

// vector maths
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const norm = (a) => Math.sqrt(dot(a, a));
const cos = (a, b) => dot(a, b) / (norm(a) * norm(b));
const euc = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
const unit = (a) => a.map((x) => x / norm(a));
const near = (x, y, tol = 5e-4) => Math.abs(x - y) <= tol;
const fx = (x, d) => x.toFixed(d);
const num = (s) => Number(String(s).replace(/,/g, "").replace(/[^0-9.\-−]/g, "").replace("−", "-"));
const fmt = (n) => n.toLocaleString("en-US");
const argmax = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0][0];
const argmin = (o) => Object.entries(o).sort((a, b) => a[1] - b[1])[0][0];

// ---------- c01 ----------
{
  const words = (t) => new Set(t.toLowerCase().replace(/[?.,]/g, "").split(/\s+/));
  const a = words(finalText("c01-why", "s1")), b = words(finalText("c01-why", "s2"));
  const shared = [...a].filter((x) => b.has(x));
  fact("c01-why", JSON.stringify(shared) === '["model"]', `shared words ${shared}`);
  fact("c01-why", finalText("c01-why", "shared").includes("only “model”"), "shared label");
  // toy map: positions match the vectors, Q1/Q2 close, pizza far
  const TOY = { q1: [0.85, 0.5], q2: [0.7, 0.65], pz: [0.1, 0.99] };
  for (const [id, v] of Object.entries(TOY)) {
    const e = el("c01-build", id);
    fact("c01-build", e.x === 120 + 700 * v[0] && e.y === 520 - 400 * v[1], `${id} drawn at its vector`);
    fact("c01-build", finalText("c01-build", id + "v") === `[${fx(v[0], 2)}, ${fx(v[1], 2)}]`, `${id} label shows its vector`);
  }
  fact("c01-build", cos(TOY.q1, TOY.q2) > 0.95 && cos(TOY.q1, TOY.pz) < 0.7, `toy cosines ${fx(cos(TOY.q1, TOY.q2), 3)} vs ${fx(cos(TOY.q1, TOY.pz), 3)}`);
  fact("c01-check", sceneById["c01-check"].check.answer === 0 && /trained on meaning/.test(ans("c01-check")), "checkpoint answer is 'trained on meaning'");
}

// ---------- c02 mean pooling ----------
{
  const W = { dog: [1, 2], bites: [3, 0], man: [2, 4] };
  const mean = (vs) => vs[0].map((_, i) => vs.reduce((s, v) => s + v[i], 0) / vs.length);
  const m = mean(Object.values(W));
  for (const [h, v] of Object.entries({ ...W, mean: m })) for (const [i, c] of ["x", "y"].entries()) fact("c02-build1", cellOf("pool", h, c) === String(v[i]), `pool ${h}:${c}`);
  fact("c02-build2", JSON.stringify(mean([W.man, W.bites, W.dog])) === JSON.stringify(m), "word order does not change the mean");
  shows("c02-build2", `man bites dog → (${m.join(", ")})`);
  for (const [i, v] of Object.entries(W)) fact("c02-why", finalText("c02-why", { dog: "v1", bites: "v2", man: "v3" }[i]) === `(${v.join(", ")})`, `word list ${i}`);
  const cm = mean([[4, 0], [2, 2], [0, 4]]);
  oneRight("c02-check", (o) => o === `(${cm.join(", ")})`, "mean pooling check");
}

// ---------- c03 cosine ----------
{
  const q = [1, 2], d = [2, 1];
  fact("c03-build1", dot(q, d) === 4 && near(norm(q), Math.sqrt(5)) && near(cos(q, d), 0.8), "q·d = 4, norms √5, cos 0.80");
  shows("c03-build1", "4 / (√5 × √5) = 4/5 = 0.80");
  fact("c03-build2", dot([1, 0], [1, 1]) === 1 && fx(cos([1, 0], [1, 1]), 3) === "0.707", "[1,0]·[1,1] cos 0.707");
  fact("c03-build2", near(Math.acos(cos([1, 0], [1, 1])) * 180 / Math.PI, 45), "45°");
  fact("c03-build2", near(cos([1, 0], [-1, 0]), -1) && near(cos([1, 0], [0, 1]), 0), "−1 and 0 ends of the scale");
  const uq = unit(q), ud = unit(d);
  fact("c03-build3", finalText("c03-build3", "q1") === `q = [1, 2] ÷ √5 = [${fx(uq[0], 3)}, ${fx(uq[1], 3)}]`, "unit q");
  fact("c03-build3", finalText("c03-build3", "d1") === `d = [2, 1] ÷ √5 = [${fx(ud[0], 3)}, ${fx(ud[1], 3)}]`, "unit d");
  fact("c03-build3", near(dot(uq, ud), cos(q, d)) && fx(dot(uq, ud), 2) === "0.80", "unit dot = cosine");
  fact("c03-watch", dot([1, 2], [2, 4]) === 10 && near(norm([1, 2]) * norm([2, 4]), 10) && near(cos([1, 2], [2, 4]), 1), "[1,2] vs [2,4]");
  const c = cos([1, 3], [3, 1]);
  oneRight("c03-check", (o) => near(Number(o), c), `cos([1,3],[3,1]) = ${c}`);
  fact("c03-check", Number(sceneById["c03-check"].check.options[1]) === dot([1, 3], [3, 1]), "option '6' is the dot product");
  fact("c03-exam", dot([2, 1], [1, 2]) === 4 && near(cos([2, 1], [1, 2]), 0.8), "practice Part B Q3: 0.8");
}

// ---------- c04 Euclidean / dot ----------
{
  const q = [1, 2], d = [2, 1], d2 = [4, 2];
  fact("c04-build1", fx(euc(q, d), 3) === "1.414", "distance √2");
  const row = (v) => [String(dot(q, v)), fx(euc(q, v), 3), fx(cos(q, v), 2)];
  fact("c04-build2", JSON.stringify(tables.stretch.rows[0].cells) === JSON.stringify(row(d)), `stretch row d ${row(d)}`);
  fact("c04-build2", JSON.stringify(tables.stretch.rows[1].cells) === JSON.stringify(row(d2)), `stretch row d′ ${row(d2)}`);
  fact("c04-build2", near(cos(d, d2), 1), "d′ is d stretched (same direction)");
  const uq = unit(q), ud = unit(d);
  fact("c04-build3", near(euc(uq, ud) ** 2, 2 - 2 * cos(q, d)) && fx(euc(uq, ud) ** 2, 2) === "0.40", "‖q̂ − d̂‖² = 0.40 = 2 − 2cos");
  fact("c04-build3", near(Math.abs(uq[0] - ud[0]), 0.447) && near(2 * 0.4472135955 ** 2, 0.4), "differences ±0.447");
  for (let t = 0; t < 50; t++) { // random unit vectors: the identity holds
    const a = unit([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), b = unit([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]);
    if (!near(euc(a, b) ** 2, 2 - 2 * dot(a, b), 1e-9)) fact("c04-build3", false, "identity fails");
  }
  fact("c04-build3", true, "‖u − v‖² = 2 − 2cos on 50 random unit pairs");
  fact("c04-watch", near(2 - 2 * 0.8, 0.4) && near(1 - 0.8, 0.2) && near(2 * 0.8, 1.6), "Q33 options 0.4, 0.2, 1.6");
  oneRight("c04-check", (o) => near(Number(o), 2 - 2 * 0.5), "‖a − b‖² for cos 0.5");
  fact("c04-check", near(Math.acos(0.5) * 180 / Math.PI, 60), "cos 0.5 is 60°, as the why says");
}

// ---------- c05 disagreement ----------
{
  const q = [3, 4];
  const D = { "A = [0.6, 0.8]": [0.6, 0.8], "B = [8, 2]": [8, 2], "C = [4, 4]": [4, 4] };
  for (const [h, v] of Object.entries(D)) {
    const want = [String(+dot(q, v).toFixed(6)), Number.isInteger(norm(v)) ? String(norm(v)) : fx(norm(v), 3), fx(cos(q, v), 3), fx(euc(q, v), 3)];
    fact("c05-build1", JSON.stringify(tables.judges.rows.find((r) => r.head === h).cells) === JSON.stringify(want), `judges ${h}: want ${want}`);
  }
  const by = (f) => Object.fromEntries(Object.entries(D).map(([h, v]) => [h[0], f(v)]));
  const wDot = argmax(by((v) => dot(q, v))), wCos = argmax(by((v) => cos(q, v))), wEuc = argmin(by((v) => euc(q, v)));
  fact("c05-build1", wDot === "B" && wCos === "A" && wEuc === "C", `winners dot ${wDot} cos ${wCos} dist ${wEuc}`);
  shows("c05-build1", "dot → B · cos → A · distance (smallest) → C");
  fact("c05-build1", norm(q) === 5, "‖q‖ = 5");
  const uq = unit(q);
  for (const [h, v] of Object.entries(D)) {
    const u = unit(v);
    const want = [`[${fx(u[0], 3)}, ${fx(u[1], 3)}]`, fx(dot(uq, u), 3), fx(euc(uq, u), 3)];
    fact("c05-build2", JSON.stringify(tables.unit.rows.find((r) => r.head === h[0]).cells) === JSON.stringify(want), `unit ${h[0]}: want ${want}`);
  }
  const order = (f, asc) => Object.entries(D).map(([h, v]) => [h[0], f(unit(v))]).sort((a, b) => (asc ? a[1] - b[1] : b[1] - a[1])).map((x) => x[0]).join("");
  fact("c05-build2", order((u) => dot(uq, u)) === "ACB" && order((u) => cos(uq, u)) === "ACB" && order((u) => euc(uq, u), true) === "ACB", "after normalising all agree A > C > B");
  const Q = [1, 1], X = { X: [5, 5], Y: [1, 0.9], Z: [2, 0] };
  const w = argmin(Object.fromEntries(Object.entries(X).map(([k, v]) => [k, euc(Q, v)])));
  oneRight("c05-check", (o) => o === w, `Euclidean winner ${w}`);
  const why = sceneById["c05-check"].check.why;
  for (const v of Object.values(X)) fact("c05-check", why.includes(fx(euc(Q, v), 3)), `why quotes distance ${fx(euc(Q, v), 3)}`);
  fact("c05-check", argmax(Object.fromEntries(Object.entries(X).map(([k, v]) => [k, cos(Q, v)]))) === "X" && argmax(Object.fromEntries(Object.entries(X).map(([k, v]) => [k, dot(Q, v)]))) === "X" && dot(Q, X.X) === 10, "cosine and dot pick X (dot 10)");
}

// ---------- c06 semantic search ----------
{
  const sc = tables.chunks.rows.map((r) => [r.head, Number(r.cells[1])]);
  const top2 = sc.sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]).join(",");
  fact("c06-build2", top2 === "A,B", `top-2 = ${top2}`);
  fact("c06-build2", JSON.stringify(tables.chunks.rows.map((r) => r.cells[1])) === '["0.91","0.72","0.18"]', "instructor's 0.91 / 0.72 / 0.18");
  // pseudocode: normalised matrix–vector product = cosines
  const docs = [[1, 2, 0], [0, 1, 3], [2, 2, 1]], qv = [1, 1, 1];
  const scores = docs.map((d) => dot(unit(d), unit(qv)));
  fact("c06-build3", docs.every((d, i) => near(scores[i], cos(d, qv), 1e-12)), "normalised @ gives cosines");
  fact("c06-check", /normalised/.test(ans("c06-check")), "answer is the normalising");
}

// ---------- c07 BM25 ----------
{
  const N = 1000, df = 10, k1 = 1.2, b = 0.75;
  const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
  const part = (tf, L) => (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * L));
  fact("c07-build2", fx(idf, 3) === "4.557", `IDF ${idf}`);
  const want = { "1 time": [1, 1], "3 times": [3, 1], "6 times": [6, 1], "10 times": [10, 1], "3, long passage": [3, 2] };
  for (const [h, [tf, L]] of Object.entries(want)) {
    fact("c07-build2", cellOf("bm25", h, "count part") === fx(part(tf, L), 3), `${h} count part ${fx(part(tf, L), 3)}`);
    fact("c07-build2", cellOf("bm25", h, "score") === fx(idf * part(tf, L), 2), `${h} score ${fx(idf * part(tf, L), 2)}`);
  }
  fact("c07-build2", Math.round((part(6, 1) / part(3, 1) - 1) * 100) === 17, "doubling 3 → 6 adds 17%");
  shows("c07-build2", "ln(1 + 990.5 / 10.5) = 4.557");
  fact("c07-build1", finalText("c07-build1", "vw2") === "FIN-204" && finalText("c07-build1", "vv2") !== "0", "FIN-204 has a non-zero weight");
}

// ---------- c08 storage and exact-search arithmetic ----------
{
  fact("c08-build1", (1e6 * 768 * 4) / 1e9 === 3.072, "3.072 GB");
  shows("c08-build1", "1,000,000 × 768 × 4 bytes = 3.072 GB");
  fact("c08-build2", 1e7 * 768 === 7.68e9 && finalText("c08-build2", "all") === `10,000,000 × 768 = ${fmt(7.68e9)} multiplications`, "7.68 billion multiplications");
  fact("c08-build2", 768 * 4 === 3072 && 3072 / 96 === 32, "PQ 3,072 B → 96 B = 32×");
  fact("c08-check", /recall/.test(ans("c08-check")), "ANN trades recall");
}

// ---------- c09 IVF ----------
{
  const s = "c09-build1";
  const els = [...finalStates[s].values()];
  const cents = els.filter((e) => /^c\d$/.test(e.id));
  const pts = els.filter((e) => /^p\d+$/.test(e.id));
  const Q = el(s, "Q");
  const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // each point belongs to its nearest centroid, and each centroid is the mean of its members
  const owner = (p) => cents.slice().sort((a, b) => d2(p, a) - d2(p, b))[0].id;
  for (const c of cents) {
    const mem = pts.filter((p) => owner(p) === c.id);
    const mx = mem.reduce((a, p) => a + p.x, 0) / mem.length, my = mem.reduce((a, p) => a + p.y, 0) / mem.length;
    fact(s, mem.length === 3 && Math.hypot(mx - c.x, my - c.y) < 15, `centroid ${c.id} is the centre of its 3 members`);
  }
  const nc = cents.slice().sort((a, b) => d2(Q, a) - d2(Q, b))[0].id;
  fact(s, nc === "c4", `nearest centroid ${nc}`);
  const inGroup = pts.filter((p) => owner(p) === nc).sort((a, b) => d2(Q, a) - d2(Q, b))[0].id;
  const global = pts.slice().sort((a, b) => d2(Q, a) - d2(Q, b))[0].id;
  fact(s, inGroup === "p10" && global === "p10", `nearest in group ${inGroup}, global ${global}`);
  fact(s, cents.length + pts.filter((p) => owner(p) === nc).length === 7 && pts.length === 12, "7 comparisons instead of 12");
  // boundary miss
  const w = "c09-watch";
  const wc = ["cA", "cB"].map((id) => el(w, id)), wp = [...finalStates[w].values()].filter((e) => /^[ab]\d$/.test(e.id)), WQ = el(w, "Q");
  const wOwner = (p) => wc.slice().sort((a, b) => d2(p, a) - d2(p, b))[0].id;
  fact(w, wp.every((p) => wOwner(p) === (p.id[0] === "a" ? "cA" : "cB")), "a-points belong to A, b-points to B");
  fact(w, wc.slice().sort((a, b) => d2(WQ, a) - d2(WQ, b))[0].id === "cA", "query's nearest centroid is A");
  fact(w, wp.slice().sort((a, b) => d2(WQ, a) - d2(WQ, b))[0].id === "b1", "true nearest is b1 in B");
  // cost tables
  const cost = (N, nlist, nprobe, cent = true) => (cent ? nlist : 0) + nprobe * (N / nlist);
  const col = (c) => Object.fromEntries(tables.ivfcost.rows.map((r) => [r.head, r.cells[tables.ivfcost.cols.indexOf(c)]]));
  const q34 = col("Q34"), q15 = col("Q15(c)");
  fact("c09-build2", num(q34["per list"]) === 1e7 / 100 && num(q34["vectors compared"]) === 5 * 1e5 && num(q34.total) === cost(1e7, 100, 5, false), "Q34: 100,000 per list, 500,000");
  fact("c09-build2", num(q34["vs everything"]) === 1e7 / cost(1e7, 100, 5, false), "Q34 20× fewer");
  fact("c09-build2", num(q15["per list"]) === 1000 && num(q15["vectors compared"]) === 10000 && num(q15["+ centres"]) === 1000 && num(q15.total) === cost(1e6, 1000, 10), "Q15(c): 11,000");
  fact("c09-build2", Math.round(1e6 / cost(1e6, 1000, 10)) === num(q15["vs everything"]), "≈ 91× fewer");
  shows("c09-name", `1,000 + 10 × 1,000 = ${fmt(cost(1e6, 1000, 10))}`);
  oneRight("c09-check", (o) => num(o) === cost(2e6, 2000, 5), `IVF check ${cost(2e6, 2000, 5)}`);
  fact("c09-check", num(sceneById["c09-check"].check.options[1]) === cost(2e6, 2000, 5, false) && num(sceneById["c09-check"].check.options[3]) === 5 * 2000, "distractors 5,000 and 10,000");
}

// ---------- c10 HNSW greedy search ----------
{
  const s = "c10-build";
  const els = [...finalStates[s].values()];
  const layer = (l) => els.filter((e) => new RegExp(`^l${l}[A-L]$`).test(e.id)).sort((a, b) => a.x - b.x);
  const Q = el(s, "Q");
  const pos = (e) => e.x;
  let cur = layer(2)[0], evaluated = new Set([cur.text]), path = [cur.text];
  for (const l of [2, 1, 0]) {
    const L = layer(l);
    cur = L.find((e) => e.text === cur.text);
    for (;;) {
      const i = L.indexOf(cur), nb = [L[i - 1], L[i + 1]].filter(Boolean);
      nb.forEach((e) => evaluated.add(e.text));
      const best = nb.sort((a, b) => Math.abs(pos(a) - Q.x) - Math.abs(pos(b) - Q.x))[0];
      if (best && Math.abs(pos(best) - Q.x) < Math.abs(pos(cur) - Q.x)) { cur = best; path.push(cur.text); } else break;
    }
  }
  const truth = layer(0).slice().sort((a, b) => Math.abs(pos(a) - Q.x) - Math.abs(pos(b) - Q.x))[0].text;
  fact(s, path.join("") === "AKHI", `greedy path ${path.join("→")}`);
  fact(s, cur.text === "I" && truth === "I", `greedy result ${cur.text}, true nearest ${truth}`);
  fact(s, evaluated.size === 7 && layer(0).length === 12, `looked at ${evaluated.size} of ${layer(0).length}`);
  fact(s, layer(1).length === 4 && layer(2).length === 2, "layer sizes 12 / 4 / 2");
  fact(s, layer(2).every((e) => layer(1).some((f) => f.text === e.text)) && layer(1).every((e) => layer(0).some((f) => f.text === e.text)), "each upper layer is a subset of the one below");
  // the arrows drawn follow the computed path
  const arrows = sceneById[s].reveals.flatMap((r) => (r.moves || []).filter((m) => m.do === "arrow").map((m) => [m.from.slice(2), m.to.slice(2)]));
  const hops = arrows.filter(([a, b]) => a !== b).map(([a, b]) => a + b).join(" ");
  fact(s, hops === "AK KH HI", `drawn hops ${hops}`);
  oneRight("c10-check", (o) => /Recall goes up and queries get slower/.test(o), "efSearch effect");
  fact("c10-check", cellOf("knobs", "efSearch", "raise it →") === "higher recall, slower queries", "knob table efSearch row");
}

// ---------- c11 RRF and min–max ----------
{
  const BM = ["D3", "D1", "D2", "D5"], DN = ["D1", "D2", "D4", "D3"];
  const part = (L, d) => (L.includes(d) ? 1 / (60 + L.indexOf(d) + 1) : 0);
  const docs = ["D1", "D2", "D3", "D4", "D5"];
  const tot = Object.fromEntries(docs.map((d) => [d, part(BM, d) + part(DN, d)]));
  for (const d of docs) {
    fact("c11-build1", near(Number(cellOf("rrf", d, "total")), tot[d], 6e-6), `RRF total ${d}`);
    fact("c11-build1", near(Number(cellOf("rrf", d, "BM25 part")), part(BM, d), 6e-6) && near(Number(cellOf("rrf", d, "dense part")), part(DN, d), 6e-6), `RRF parts ${d}`);
  }
  const order = docs.slice().sort((a, b) => tot[b] - tot[a]).join(", ");
  fact("c11-build1", order === "D1, D3, D2, D4, D5", `RRF order ${order}`);
  shows("c11-build1", `combined order: ${order}`);
  fact("c11-build1", BM.join(", ") === "D3, D1, D2, D5" && DN.join(", ") === "D1, D2, D4, D3", "lists as stated");
  shows("c11-build1", "BM25 ranks D3, D1, D2, D5. Dense ranks D1, D2, D4, D3.");
  // min–max
  const bm = { D1: 12, D2: 6, D3: 3 }, cs = { D1: 0.62, D2: 0.9, D3: 0.8 };
  const mm = (o) => { const v = Object.values(o), lo = Math.min(...v), hi = Math.max(...v); return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, (x - lo) / (hi - lo)])); };
  const sb = mm(bm), sc = mm(cs);
  for (const d of ["D1", "D2", "D3"]) {
    fact("c11-watch", cellOf("minmax", d, "BM25 0–1") === fx(sb[d], 3) && cellOf("minmax", d, "cos 0–1") === fx(sc[d], 3), `min–max ${d}`);
    fact("c11-watch", cellOf("minmax", d, "mix α = 0.5") === fx(0.5 * sb[d] + 0.5 * sc[d], 3), `mix ${d}`);
    fact("c11-watch", near(bm[d] + cs[d], num(sceneById["c11-watch"].stage.reason.match(new RegExp(`${d} ([0-9.]+)`))[1]), 1e-9), `raw sum ${d}`);
  }
  fact("c11-watch", argmax({ D1: bm.D1 + cs.D1, D2: bm.D2 + cs.D2, D3: bm.D3 + cs.D3 }) === "D1" && argmax(Object.fromEntries(["D1", "D2", "D3"].map((d) => [d, sb[d] + sc[d]]))) === "D2", "raw sum picks D1, mix picks D2");
  const A = ["A", "B", "C"], B = ["C", "A", "D"];
  const t2 = Object.fromEntries(["A", "B", "C", "D"].map((d) => [d, part(A, d) + part(B, d)]));
  oneRight("c11-check", (o) => o === argmax(t2), `RRF check winner ${argmax(t2)}`);
  fact("c11-check", sceneById["c11-check"].check.why.includes(fx(t2.A, 5)) && sceneById["c11-check"].check.why.includes(fx(t2.C, 5)), "why quotes A and C totals");
}

// ---------- c12, c13 ----------
{
  fact("c12-build2", 1e7 / 100 === 1e5, "10,000,000 passes vs 100");
  oneRight("c12-check", (o) => /bi-encoder's passage vectors/.test(o), "bi-encoder passage vectors precompute");
  fact("c12-watch", cellOf("bicross", "precompute passages?", "bi-encoder") === "yes" && cellOf("bicross", "precompute passages?", "cross-encoder") === "no", "precompute row");
  const N = 2e7, nl = 4000, np = 8, per = N / nl, tot = nl + np * per;
  const fin = (id) => finalText("c13-build2", id);
  fact("c13-build2", fin("b1").endsWith(`= ${fmt(per)}`) && fin("b2").endsWith(fmt(nl)) && fin("b3").endsWith(`= ${fmt(np * per)}`) && fin("b4").endsWith(`= ${fmt(tot)}`), "blanks filled correctly");
  fact("c13-build2", fin("b5").endsWith(`≈ ${Math.round(N / tot)}×`) && Math.round(N / tot) === 455, "speed-up 455×");
  for (const id of ["b1", "b2", "b3", "b4", "b5"]) fact("c13-build2", sceneById["c13-build2"].stage.items.find((e) => e.id === id).text.includes("?"), `${id} starts as a blank`);
  fact("c13-build1", 1e6 / 1000 === 1000 && 1000 + 10 * 1000 === 11000 && Math.round(1e6 / 11000) === 91, "worked (c)");
  oneRight("c13-check", (o) => num(o) === 500 + 4 * (5e6 / 500), "fresh (c)");
  fact("c13-check", Math.round(5e6 / 40500) === 123, "≈ 123× in the why");
  fact("c13-build3", finalText("c13-build3", "i1").includes("nprobe") && finalText("c13-build3", "h1").includes("greedy"), "support blanks filled");
}
// every exam/recap number shown elsewhere is consistent
shows("c14-exam", "(0.8)");
shows("c14-exam", "(0.4)");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "embedding": /\bembeddings?\b/i,
  "embedding model": /\bembedding models?\b/i,
  "dimension": /\bdimensions?\b/i,
  "dense": /\bdense\b/i,
  "embedding space": /\bembedding space\b/i,
  "sentence embedding": /\bsentence embeddings?\b/i,
  "document embedding": /\bdocument embeddings?\b/i,
  "mean pooling": /\bmean pooling\b/i,
  "sentence encoder": /\bsentence encoders?\b/i,
  "chunk": /\bchunk(?:s|ed|ing)?\b/i,
  "cosine similarity": /\bcosine\b/i,
  "dot product": /\bdot products?\b/i,
  "norm": /\bnorms?\b/i,
  "unit vector": /\bunit vectors?\b/i,
  "normalise": /\bnormali[sz](?:e|es|ed|ing|ation)\b/i,
  "Euclidean distance": /\bEuclidean\b/i,
  "magnitude": /\bmagnitudes?\b/i,
  "semantic search": /\bsemantic search\b/i,
  "dense retrieval": /\bdense retrieval\b/i,
  "top-k": /\btop-k\b/i,
  "sparse retrieval": /\bsparse\b/i,
  "BM25": /\bBM25\b/,
  "term-frequency saturation": /\bsaturat/i,
  "length normalisation": /\blength normali[sz]ation\b/i,
  "vector database": /\bvector databases?\b/i,
  "payload": /\bpayloads?\b/i,
  "metadata": /\bmetadata\b/i,
  "exact search": /\bexact search\b/i,
  "ANN": /\bANN\b|\bapproximate nearest/i,
  "recall": /\brecall\b/i,
  "product quantization": /\bproduct quanti[sz]ation\b|\bPQ\b/,
  "IVF": /\bIVF\b|\binverted file\b/i,
  "centroid": /\bcentroids?\b/i,
  "k-means": /\bk-means\b/i,
  "nlist": /\bnlist\b/,
  "nprobe": /\bnprobe\b/,
  "HNSW": /\bHNSW\b/,
  "greedy search": /\bgreedy\b/i,
  "M": /(?<![\w′'’-])M(?![\w-])/,
  "efConstruction": /\befConstruction\b/,
  "efSearch": /\befSearch\b/,
  "hybrid search": /\bhybrid\b/i,
  "fusion": /\bfusion\b|\bfuse[sd]?\b/i,
  "RRF": /\bRRF\b|\breciprocal rank\b/i,
  "bi-encoder": /\bbi-encoders?\b/i,
  "cross-encoder": /\bcross-encoders?\b/i,
  "reranking": /\brerank/i,
  "two-stage retrieval": /\btwo-stage\b/i,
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

// gap-map.json: every videos.json gap of block 10 is taught by a real concept with Build scenes
{
  const gm = JSON.parse(readFileSync(join(here, "gap-map.json"), "utf8"));
  const vids = JSON.parse(readFileSync(join(here, "../../subjects/nlp/videos.json"), "utf8"));
  const gaps = (vids.blocks.find((b) => b.block === "10")?.gaps ?? []).map((g) => g.item);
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
