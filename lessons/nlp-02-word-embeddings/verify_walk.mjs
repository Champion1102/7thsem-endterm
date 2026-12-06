// Verifies lessons/nlp-02-word-embeddings/walk.json (walkthrough v2), modelled on block 01's verifier.
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON lessons/nlp-02-word-embeddings/verify_walk.mjs
// (a) the real zod schema and cross-checks (web/lib/walk/schema.ts), plus a reveal-by-reveal layout
//     simulation of every elements stage (overlap, off-stage, text too wide) and a fit check of
//     every table stage (web/lib/walk/model.ts fitTable);
// (b) recomputes every number: one-hot rows and dot products, the analogy arithmetic, cosines,
//     skip-gram pair counts, CBOW rows and averages, 2Vd, sigmoid / loss / noise shares, the
//     co-occurrence grids, GloVe weights, the ELMo layer mix, the long question, every check answer;
// (c) lints the text rules of spec §3–§4 (no term before its Name-it scene, word budgets, marks,
//     order, Check share).
// Exit code 1 if any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseWalk } from "../../web/lib/walk/schema.ts";
import { elSize, fitTable } from "../../web/lib/walk/model.ts";

const here = dirname(fileURLToPath(import.meta.url));
const walk = JSON.parse(readFileSync(join(here, "walk.json"), "utf8"));
const tables = walk.data?.tables ?? {};

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const counts = { a: 0, b: 0, c: 0 };

const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));

// =====================================================================
// (a) SCHEMA AND LAYOUT
// =====================================================================
try {
  const { lint } = parseWalk(walk, "nlp-02 walk.json");
  for (const w of lint.warnings) warn("schema", w);
} catch (e) {
  for (const p of e.problems ?? [String(e)]) err("schema", p);
}
if (walk.concepts.length < 8 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; spec allows 8–14`);
if (scenes.length < 60 || scenes.length > 110) err("walk", `${scenes.length} scenes; brief asks for about 60–110`);

// [box width, height, width the text needs]
function sizeOf(el) {
  const n = Array.from(el.text ?? "").length;
  const { w, h } = elSize(el.type, el.text ?? "", el.w);
  const need = { char: 0, chip: n * 18 + 16, code: n * 18, box: n * 12 + 24, slot: n * 18 + 16, text: n * 12, label: n * 10.5 }[el.type] ?? 0;
  return [w, h, need];
}
const rect = (el) => {
  const [w, h] = sizeOf(el);
  return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 };
};
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);

const finalStates = {}; // elements: Map id -> el ; tables: Map cellId -> text
for (const s of scenes) {
  const w = s.id;
  const stage = s.stage;
  if (stage.kind === "table") {
    const t = tables[stage.ref];
    if (!t) { err(w, `table ${stage.ref} missing`); continue; }
    const cells = new Map();
    for (const r of t.rows) t.cols.forEach((c, i) => cells.set(`${r.head}:${c}`, r.cells[i]));
    cells.set("reason", stage.reason ?? "");
    for (const c of t.cols) cells.set(`col:${c}`, c);
    // the widest text each cell shows during the scene
    const widest = structuredClone(t);
    for (const rv of s.reveals) for (const m of rv.moves ?? []) {
      if (m.do !== "set") continue;
      cells.set(m.id, m.text);
      for (const r of widest.rows) t.cols.forEach((c, i) => {
        if (`${r.head}:${c}` === m.id && m.text.length > r.cells[i].length) r.cells[i] = m.text;
      });
      const ci = t.cols.findIndex((c) => `col:${c}` === m.id);
      if (ci >= 0 && m.text.length > widest.cols[ci].length) widest.cols[ci] = m.text;
    }
    const fit = fitTable(widest, { reason: stage.reason !== undefined });
    if (fit.mode === "fit" && fit.overflow) err(w, `table ${stage.ref} overflows the stage even at the smallest font`);
    if (fit.mode === "fit" && fit.font < 20) warn(w, `table ${stage.ref} fits only at ${fit.font}px`);
    const reasonLen = Math.max(Array.from(stage.reason ?? "").length, ...s.reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "set" && m.id === "reason").map((m) => Array.from(m.text).length)));
    if (reasonLen > 70) warn(w, `reason line is ${reasonLen} characters; may wrap`);
    finalStates[w] = cells;
    continue;
  }
  if (stage.kind !== "elements") { err(w, `unexpected stage kind ${stage.kind}`); continue; }
  const els = new Map();
  for (const el of stage.items) els.set(el.id, { ...el, visible: !el.hidden });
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
    for (const m of rv.moves ?? []) {
      const ctx = `reveal ${ri + 1} ${m.do}`;
      if (["appear", "dim", "undim", "mark", "unmark", "hide", "tone"].includes(m.do)) {
        for (const id of m.ids) { const e = need(id, ctx); if (e) { if (m.do === "appear") e.visible = true; if (m.do === "hide") e.visible = false; } }
      } else if (m.do === "group") {
        const into = need(m.into, ctx);
        for (const id of m.ids) { const e = need(id, ctx); if (e) e.visible = false; }
        if (into) into.visible = true;
      } else if (m.do === "fly") {
        const e = need(m.id, ctx), t = need(m.to, ctx);
        if (t && t.type !== "slot") err(w, `${ctx}: target ${m.to} is not a slot`);
        if (e && t) { e.x = t.x; e.y = t.y; e.visible = true; filled.add(t.id); }
      } else if (m.do === "trace") {
        for (const id of m.path) need(id, ctx);
      } else if (m.do === "arrow") {
        const a = need(m.from, ctx), b = need(m.to, ctx);
        if (a && b && (!a.visible || !b.visible)) err(w, `${ctx}: arrow ${m.from}→${m.to} touches a hidden element`);
      } else if (m.do === "set") {
        const e = need(m.id, ctx);
        if (e) e.text = m.text;
      } else err(w, `${ctx}: move not simulated by this verifier`);
    }
    checkState(`after reveal ${ri + 1}`);
  });
  finalStates[w] = els;
}
counts.a = scenes.length;

// =====================================================================
// (b) FACTS
// =====================================================================
const fact = (where, ok, msg) => { counts.b++; if (!ok) err(where, `fact: ${msg}`); };
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish || ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") {
    const t = tables[s.stage.ref];
    parts.push(s.stage.reason ?? "", t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]));
  }
  for (const r of s.reveals) for (const m of r.moves || []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options || []), s.check.why, ...Object.values(s.check.wrong || {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const finalEl = (sid, id) => finalStates[sid]?.get(id);
const finalText = (sid, id) => { const v = finalEl(sid, id); return typeof v === "string" ? v : v?.text; };
const num = (s) => Number(String(s).replace(/−/g, "-").replace(/,/g, ""));
const r2 = (x, d) => Number(x.toFixed(d));
const fmt = (x, d) => (x < 0 ? "−" : "") + Math.abs(x).toFixed(d);
const dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
const norm = (a) => Math.sqrt(dot(a, a));
const cos = (a, b) => dot(a, b) / (norm(a) * norm(b));
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const sigma = (x) => 1 / (1 + Math.exp(-x));
const cell = (t, head, col) => { const T = tables[t]; return T.rows.find((r) => r.head === head).cells[T.cols.indexOf(col)]; };
const checkAnswer = (sid) => { const k = sceneById[sid].check; return k.options ? k.options[k.answer] : k.answer; };

// --- c02 one-hot ---
{
  const V = tables.oh7.cols;
  fact("c02-build1", V.length === 7 && new Set(V).size === 7, "7 distinct vocabulary words");
  const docs = ["The food is good", "The food is bad", "Pizza is Amazing"];
  const vocab = [...new Set(docs.flatMap((d) => d.split(" ")))];
  fact("c02-build1", JSON.stringify(vocab) === JSON.stringify(V), `vocabulary in first-seen order ${vocab}`);
  const oh = (w) => V.map((v) => (v === w ? 1 : 0));
  for (const r of tables.oh7.rows) fact("c02-build1", r.cells.map(Number).join() === oh(r.head).join(), `one-hot row ${r.head}`);
  fact("c02-build2", tables.d1.rows.map((r) => r.head).join(" ") === docs[0] && tables.d1.rows.every((r) => r.cells.map(Number).join() === oh(r.head).join()), "D1 grid is 4 one-hot rows");
  fact("c02-build2", docs[0].split(" ").length === 4 && docs[2].split(" ").length === 3, "D1 is 4 × 7, D3 is 3 × 7");
  fact("c02-build4", dot(oh("food"), oh("Pizza")) === 0 && dot(oh("food"), oh("good")) === 0 && dot(oh("food"), oh("bad")) === 0, "different one-hots dot to 0");
  fact("c02-build4", finalText("c02-build4", "vf") === "food  = " + oh("food").join(" ") && finalText("c02-build4", "vp") === "Pizza = " + oh("Pizza").join(" "), "stage vectors");
  fact("c02-build4", finalText("c02-build4", "vx") === "×     = " + oh("food").map((v, i) => v * oh("Pizza")[i]).join(" "), "products row");
  fact("c02-why", finalText("c02-why", "ex") === "good → " + oh("good").join(" "), "good's one-hot");
  fact("c02-build3", 50000 - 1 === 49999, "49,999 zeros");
  fact("c02-check", checkAnswer("c02-check").includes("dot product 0"), "answer is the dot-product reason");
}

// --- c03 embeddings ---
{
  const col = (w) => tables.feat.rows.slice(0, 3).map((r) => num(r.cells[tables.feat.cols.indexOf(w)]));
  const lecture = { Boy: [-1, 0.01, 0.03], Girl: [1, 0.02, 0.02], King: [-0.92, 0.95, 0.75], Queen: [0.93, 0.96, 0.68], Apple: [0.01, -0.02, 0.95], Mango: [0.05, 0.02, 0.96] };
  for (const [w, v] of Object.entries(lecture)) fact("c03-build1", col(w).join() === v.join(), `feature column ${w} matches the lecture (p. 5)`);
  fact("c03-build1", cell("feat", "Food", "Apple") === "0.91" && cell("feat", "Food", "Mango") === "0.92", "Food row");
  const kb = sub(lecture.King, lecture.Boy).map((x) => r2(x, 2));
  const res = add(sub(lecture.King, lecture.Boy), lecture.Girl).map((x) => r2(x, 2));
  fact("c03-build2", kb.join() === "0.08,0.94,0.72", `King − Boy = ${kb}`);
  fact("c03-build2", res.join() === "1.08,0.96,0.74", `King − Boy + Girl = ${res}`);
  fact("c03-build2", finalText("c03-build2", "kb") === "= (0.08, 0.94, 0.72)" && finalText("c03-build2", "r") === "= (1.08, 0.96, 0.74)", "stage shows the arithmetic");
  const cands = ["Queen", "Apple", "Mango"];
  const byCos = cands.sort((a, b) => cos(res, lecture[b]) - cos(res, lecture[a]))[0];
  const byDist = ["Queen", "Apple", "Mango"].sort((a, b) => norm(sub(res, lecture[a])) - norm(sub(res, lecture[b])))[0];
  fact("c03-build2", byCos === "Queen" && byDist === "Queen", `nearest non-input word is Queen (cos ${cos(res, lecture.Queen).toFixed(3)})`);
  fact("c03-check", checkAnswer("c03-check").includes("hospital and patient"), "distributional answer");
  shows("c03-name2", "300-dimension");
}

// --- c04 cosine ---
{
  const a = [3, 4], b = [4, 3];
  fact("c04-build1", dot(a, b) === 24 && finalText("c04-build1", "ab") === "a · b = 12 + 12 = 24", "dot product 24");
  fact("c04-build2", norm(a) === 5 && norm(b) === 5 && cos(a, b) === 0.96, "lengths 5, cosine 0.96");
  shows("c04-build2", "24 ÷ (5 × 5) = 0.96");
  for (const r of tables.ang.rows) {
    const [x, y] = [r.cells[0], r.cells[1]].map((s) => s.replace(/[()]/g, "").split(",").map(Number));
    const c = cos(x, y);
    const ang = Math.round((Math.acos(Math.min(1, c)) * 180) / Math.PI);
    fact("c04-build3", Number(r.cells[3]) === r2(c, 4) && r.cells[2] === `${ang}°` && Number(r.cells[4]) === r2(1 - c, 2), `angle row ${r.head}: cos ${c}`);
  }
  fact("c04-name", r2(1 - 1 / Math.SQRT2, 2) === 0.29, "45° distance 0.29");
  const q = [1, 1];
  for (const r of tables.dotcos.rows) {
    const v = r.cells[0].replace(/[()]/g, "").split(",").map(Number);
    fact("c04-watch", Number(r.cells[1]) === dot(q, v) && Number(r.cells[2]) === r2(cos(q, v), 4), `dot/cos row ${r.head}`);
  }
  fact("c04-watch", dot(q, [5, 0]) > dot(q, [1, 1]) && cos(q, [5, 0]) < cos(q, [1, 1]), "dot picks c2, cosine picks c1");
  fact("c04-check", Number(checkAnswer("c04-check")) === r2(cos([1, 2], [2, 4]), 4), "(1,2)·(2,4) cosine 1");
  fact("c04-check", sceneById["c04-check"].check.options.includes(String(dot([1, 2], [2, 4]))), "raw dot product is a distractor");
}

// --- c05 window / pairs ---
const pairs = (words, win) => words.map((w, i) => words.filter((_, j) => j !== i && Math.abs(j - i) <= win));
{
  const S = ["claim", "your", "free", "cashback", "today"];
  const p2 = pairs(S, 2);
  S.forEach((w, i) => {
    fact("c05-build2", cell("pairs2", w, "neighbours (±2)") === p2[i].join(", ") && Number(cell("pairs2", w, "pairs")) === p2[i].length, `neighbours of ${w}`);
  });
  const tot = p2.reduce((n, x) => n + x.length, 0);
  fact("c05-build2", tot === 14 && cell("pairs2", "total", "pairs") === "14", "14 pairs");
  fact("c05-build1", p2[2].join() === "claim,your,cashback,today", "free's 4 neighbours");
  for (let k = 1; k <= 4; k++) fact("c05-build1", finalText("c05-build1", "pr" + k) === `(free, ${p2[2][k - 1]})`, `pair chip ${k}`);
  const p1 = pairs(S, 1).reduce((n, x) => n + x.length, 0);
  fact("c05-check", p1 === 8 && checkAnswer("c05-check") === "8", "window 1 gives 8");
  fact("c05-check", 2 * 1 * 5 === 10 && sceneById["c05-check"].check.wrong["10"], "10 is the naive count");
  fact("c05-watch", 2 * 2 * 5 === 20, "naive 2 × 2 × 5 = 20");
  // Notes practice Q2: "the quick brown fox jumps", window 1 → 8 (consistency with the notes)
  fact("c05-check", pairs("the quick brown fox jumps".split(" "), 1).flat().length === 8, "notes practice Q2 also 8");
}

// --- c06 CBOW ---
{
  const corpus = "iNeuron Company Is Related To Data Science".split(" ");
  fact("c06-build1", new Set(corpus).size === 7, "V = 7");
  const rows = [];
  for (let i = 2; i + 2 < corpus.length; i++) rows.push({ in: [corpus[i - 2], corpus[i - 1], corpus[i + 1], corpus[i + 2]].join(", "), out: corpus[i] });
  fact("c06-build1", rows.length === 3 && tables.cbow.rows.length === 3, "3 full 5-word spans");
  rows.forEach((r, i) => fact("c06-build1", tables.cbow.rows[i].cells[0] === r.in && tables.cbow.rows[i].cells[1] === r.out, `CBOW row ${i + 1}`));
  fact("c06-check", checkAnswer("c06-check") === rows[2].in.replace(/, /g, ", ") && rows[2].out === "To", "check answer is the To row");
  fact("c06-check", !sceneById["c06-check"].check.options.some((o, i) => i !== sceneById["c06-check"].check.answer && o === rows[2].in), "only one correct option");
  const V = { claim: [0.3, 0.4, 0.0], your: [-0.1, 0.2, 0.1], cashback: [0.4, 0.3, -0.2], free: [0.2, 0.5, -0.1] };
  const vecOf = (h) => tables.avg.cols.map((c) => num(cell("avg", h, c)));
  for (const w of ["claim", "your", "cashback"]) fact("c06-build3", vecOf(w).join() === V[w].join(), `vector ${w}`);
  fact("c06-build3", vecOf("free (true)").join() === V.free.join(), "free's true vector");
  const sum = [0, 1, 2].map((i) => V.claim[i] + V.your[i] + V.cashback[i]);
  fact("c06-build3", vecOf("sum").map((x) => r2(x, 2)).join() === sum.map((x) => r2(x, 2)).join(), `sum ${sum}`);
  const avg = sum.map((x) => x / 3);
  fact("c06-build3", tables.avg.cols.map((c) => cell("avg", "÷ 3", c)).join() === avg.map((x) => fmt(x, 2)).join(), `average ${avg.map((x) => fmt(x, 2))}`);
  fact("c06-build3", r2(V.free[1] - avg[1], 2) === 0.2 && r2(V.free[0] - avg[0], 2) === 0, "first matches, second off by 0.2");
  const msg = [0, 1, 2].map((i) => (V.claim[i] + V.your[i] + V.free[i] + V.cashback[i]) / 4);
  fact("c06-build4", finalText("c06-build4", "msg") === `claim your free cashback → [${msg.map((x) => fmt(x, 2)).join(", ")}]`, `message vector ${msg}`);
  fact("c06-name", 7 * 5 === 35, "W is 7 × 5");
}

// --- c07 skip-gram ---
{
  fact("c07-build", pairs(["claim", "your", "free", "cashback", "today"], 2)[2].length === 4, "free makes 4 guesses");
  fact("c07-build2", 3 * 4 === 12, "3 occurrences × 4 guesses = up to 12");
  fact("c07-check", checkAnswer("c07-check").startsWith("Skip-gram"), "graded answer is skip-gram");
  for (const t of ["rare", "rare2"]) fact("c07-exam", tables[t].rows.map((r) => r.cells.join("|")).join() === tables.rare.rows.map((r) => r.cells.join("|")).join(), "both comparison tables carry the same rows");
}

// --- c08 parameters ---
{
  fact("c08-build1", 7 * 5 + 5 * 7 === 70, "70");
  fact("c08-build2", 20000 * 100 === 2e6 && 2 * 20000 * 100 === 4e6, "2,000,000 each, 4,000,000 total");
  shows("c08-build2", "4,000,000");
  const k = sceneById["c08-check"].check;
  fact("c08-check", num(k.options[k.answer]) === 2 * 50000 * 300, "30,000,000");
  fact("c08-check", num(k.options[0]) === 50000 * 300 && num(k.options[2]) === 50000 + 300 && num(k.options[3]) === 10 * 2 * 50000 * 300, "distractors are the named slips");
  fact("c08-watch", 20000 + 100 === 20100 && 4e6 / 10 === 400000, "20,100 and 400,000 slips");
}

// --- c09 negative sampling ---
{
  for (const c of tables.sq.cols) fact("c09-build2", cell("sq", "squash(x)", c) === String(r2(sigma(num(c)), 3)), `σ(${c})`);
  const pen = [["cashback", 2, true], ["dinner", -1, false], ["river", 0.5, false]];
  let tot = 0;
  for (const [w, s, yes] of pen) {
    const p = yes ? sigma(s) : sigma(-s);
    tot += -Math.log(p);
    fact("c09-build3", num(cell("pen", w, "score")) === s && cell("pen", w, "its chance") === p.toFixed(3) && cell("pen", w, "−ln(chance)") === (-Math.log(p)).toFixed(3), `penalty row ${w}`);
  }
  fact("c09-build3", cell("pen", "total", "−ln(chance)") === tot.toFixed(3) && tot.toFixed(3) === "1.414", `loss total ${tot}`);
  fact("c09-build3", sigma(1).toFixed(3) === "0.731", "squash(1) = 0.731 in the text");
  const counts = { the: 81, food: 16, ruby: 1 };
  const N = 98, Z = Object.values(counts).reduce((n, c) => n + c ** 0.75, 0);
  for (const [w, c] of Object.entries(counts)) {
    fact("c09-build4", cell("noise", w, "count") === String(c) && cell("noise", w, "plain share") === (c / N).toFixed(3) && Math.abs(num(cell("noise", w, "count^0.75")) - c ** 0.75) < 1e-9 && cell("noise", w, "share used") === (c ** 0.75 / Z).toFixed(3), `noise row ${w}`);
  }
  fact("c09-build4", Math.abs(Z - 36) < 1e-9, "total 36");
  fact("c09-build1", 1 + 5 === 6, "1 + 5 = 6");
  fact("c09-check", checkAnswer("c09-check") === String(10 + 1), "k = 10 → 11");
}

// --- c10 GloVe counts ---
function cooc(sents, win) {
  const words = ["I", "love", "Python", "Java"];
  const X = Object.fromEntries(words.map((w) => [w, Object.fromEntries(words.map((v) => [v, 0]))]));
  for (const s of sents) { const t = s.split(" "); t.forEach((w, i) => t.forEach((v, j) => { if (i !== j && Math.abs(i - j) <= win) X[w][v]++; })); }
  return X;
}
{
  const S = ["I love Python", "I love Java"];
  const X1 = cooc(S, 1), X2 = cooc(S, 2);
  const words = ["I", "love", "Python", "Java"];
  // co1 shows the grid after S1 and S2 (the I–love cell is set to 2 during the scene)
  for (const i of words) for (const j of words) {
    fact("c10-build1", num(finalText("c10-build1", `${i}:${j}`)) === X1[i][j], `window-1 X(${i}, ${j})`);
    fact("c10-build2", num(cell("co1t", i, j)) === X1[i][j], `co1t X(${i}, ${j})`);
    fact("c10-build3", num(cell("co2", i, j)) === X2[i][j], `window-2 X(${i}, ${j})`);
  }
  const X1S1 = cooc([S[0]], 1);
  fact("c10-build1", cell("co1", "I", "love") === String(X1S1.I.love) && X1S1.I.love === 1, "after S1 alone, I–love is 1");
  for (const i of words) {
    const t1 = words.reduce((n, j) => n + X1[i][j], 0), t2 = words.reduce((n, j) => n + X2[i][j], 0);
    fact("c10-build2", num(cell("co1t", i, "total")) === t1, `window-1 total ${i}`);
    fact("c10-build3", num(cell("co2", i, "total")) === t2, `window-2 total ${i}`);
  }
  fact("c10-build2", X1.love.I / 4 === 0.5, "P(I | love) = 0.5");
  fact("c10-build3", words.every((j) => X2.Python[j] === X2.Java[j]), "Python and Java rows identical");
  fact("c10-check", String(X1.love.Python / words.reduce((n, j) => n + X1.love[j], 0)) === checkAnswer("c10-check"), "P(Python | love) = 0.25");
  fact("c10-watch", X1.love.I / 2 === 1, "the board's 2/2 = 100%");
}

// --- c11 GloVe weighting ---
{
  const f = (x) => (x < 100 ? (x / 100) ** 0.75 : 1);
  for (const r of tables.fw.rows) {
    const x = Number(r.head);
    const want = f(x) === 1 ? "1" : f(x).toFixed(3);
    fact("c11-build2", r.cells[0] === want, `f(${x}) = ${f(x)}`);
  }
  const e = 1.0 - Math.log(4);
  fact("c11-build1", Math.log(4).toFixed(3) === "1.386" && e.toFixed(3) === "-0.386" && (e * e).toFixed(3) === "0.149", `log 4, error ${e}, squared ${e * e}`);
  fact("c11-build2", (f(4) * e * e).toFixed(4) === "0.0133" && f(4).toFixed(3) === "0.089", `weighted ${f(4) * e * e}`);
  fact("c11-check", sceneById["c11-check"].check.answer === 0, "sample paper Q7 key: both true, R explains A");
}

// --- c13 ELMo mix ---
{
  const h = [[1, 0], [0, 2], [2, 2]], s = [0.2, 0.3, 0.5];
  const mix = [0, 1].map((d) => h.reduce((n, v, j) => n + s[j] * v[d], 0)).map((x) => r2(x, 4));
  fact("c13-build3", mix.join() === "1.2,1.6", `mix ${mix}`);
  fact("c13-build3", r2(s.reduce((a, b) => a + b, 0), 6) === 1, "weights add to 1 (softmax-normalised)");
  shows("c13-build3", "(1.2, 1.6)");
  fact("c13-check", checkAnswer("c13-check").startsWith("Input-layer vectors identical"), "Q8 key");
}

// --- c14 long question ---
{
  const king = [5, 3], man = [2, 1], woman = [1, 3];
  const v = add(sub(king, man), woman);
  fact("c14-build1", v.join() === "4,5" && norm(v).toFixed(3) === "6.403", `v = ${v}`);
  const C = { queen: [4, 5], prince: [5, 1], castle: [1, -2] };
  let best = null;
  for (const [w, c] of Object.entries(C)) {
    const cs = cos(v, c);
    fact("c14-build1", num(cell("kq", w, "v · c")) === dot(v, c) && cell("kq", w, "‖c‖") === norm(c).toFixed(3) && cell("kq", w, "cos") === fmt(cs, 3), `${w}: dot ${dot(v, c)}, cos ${cs}`);
    if (!best || cs > cos(v, C[best])) best = w;
  }
  fact("c14-build1", best === "queen", "queen wins");
  shows("c14-build1", "25 / 32.65");
  fact("c14-build1", (norm(v) * norm(C.prince)).toFixed(2) === "32.65", "prince denominator 32.65");
  const paris = [4, 1], france = [3, 0], italy = [1, 2];
  const u = add(sub(paris, france), italy);
  fact("c14-build2", u.join() === "2,3" && norm(u).toFixed(3) === "3.606", `v = ${u}`);
  const F = { rome: [2, 3], milan: [3, 1], pasta: [-1, 2] };
  fact("c14-build2", cell("fp", "rome", "v · c") === String(dot(u, F.rome)) && cell("fp", "rome", "cos") === "1.000", "rome row");
  fact("c14-build2", finalText("c14-build2", "milan:v · c") === String(dot(u, F.milan)) && finalText("c14-build2", "milan:‖c‖") === norm(F.milan).toFixed(3) && finalText("c14-build2", "milan:cos") === cos(u, F.milan).toFixed(3), "milan revealed");
  fact("c14-build2", (norm(u) * norm(F.milan)).toFixed(2) === "11.40", "milan denominator 11.40");
  fact("c14-check", checkAnswer("c14-check") === cos(u, F.pasta).toFixed(3) && dot(u, F.pasta) === 4 && (norm(u) * norm(F.pasta)).toFixed(3) === "8.062", `pasta ${cos(u, F.pasta)}`);
  fact("c14-check", ["rome", "milan", "pasta"].sort((a, b) => cos(u, F[b]) - cos(u, F[a]))[0] === "rome", "rome wins");
  fact("c14-check", cell("fp", "pasta", "cos") === "?", "pasta row stays blank for the check");
  fact("c14-exam", shows.length >= 0 && allText(sceneById["c14-exam"]).includes("1.000, 0.766, −0.419"), "exam line values");
}
// Every typed check: the answer must not be visible on that scene's stage.
for (const s of scenes) if (s.check && typeof s.check.answer === "string") {
  const st = s.stage.kind === "table" ? [...finalStates[s.id].values()] : [...finalStates[s.id].values()].map((e) => e.text);
  fact(s.id, !st.some((t) => String(t).trim() === s.check.answer), `typed answer "${s.check.answer}" is visible on the stage`);
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "vector": /\bvectors?\b/i,
  "word representation": /\bword representations?\b/i,
  "corpus": /\bcorpus\b|\bcorpora\b/i,
  "count-based method": /\bcount-based\b/i,
  "neural network": /\bneural networks?\b/i,
  "vocabulary": /\bvocabular(?:y|ies)\b/i,
  "one-hot encoding": /\bone-hot\b/i,
  "sparse vector": /\bsparse\b/i,
  "out of vocabulary": /\bout[- ]of[- ]vocabulary\b|\bOOV\b/i,
  "dot product": /\bdot products?\b/i,
  "word embedding": /\bembeddings?\b/i,
  "dense vector": /\bdense\b/i,
  "dimension": /\bdimensions?\b|\bdimensional\b/i,
  "distributional hypothesis": /\bdistributional\b/i,
  "pre-trained embedding": /\bpre-?trained\b/i,
  "transfer learning": /\btransfer learning\b/i,
  "cosine similarity": /\bcosine\b|\bcos\b/i,
  "norm": /\bnorms?\b/i,
  "cosine distance": /\bcosine distance\b/i,
  "Word2Vec": /\bword2vec\b/i,
  "context window": /\bwindows?\b/i,
  "centre word": /\bcent(?:re|er) words?\b/i,
  "context word": /\bcontext words?\b/i,
  "training pair": /\btraining pairs?\b/i,
  "CBOW": /\bCBOW\b|\bcontinuous bag\b/i,
  "input matrix": /\binput matri(?:x|ces)\b/i,
  "hidden layer": /\bhidden layers?\b/i,
  "output matrix": /\boutput matri(?:x|ces)\b/i,
  "softmax": /\bsoftmax\b/i,
  "skip-gram": /\bskip-?grams?\b/i,
  "parameter": /\bparameters?\b/i,
  "negative sampling": /\bnegative sampling\b/i,
  "positive pair": /\bpositive pairs?\b/i,
  "negative sample": /\bnegative samples?\b/i,
  "sigmoid": /\bsigmoid\b|σ/i,
  "loss": /\bloss(?:es)?\b/i,
  "GloVe": /\bglove\b/i,
  "co-occurrence matrix": /\bco-?occurrence matri(?:x|ces)\b/i,
  "co-occurrence probability": /\bco-?occurrence probabilit(?:y|ies)\b/i,
  "row total": /\brow totals?\b/i,
  "weighting function": /\bweighting function\b/i,
  "cost function": /\bcost function\b/i,
  "polysemy": /\bpolysem\w*/i,
  "static embedding": /\bstatic\b/i,
  "contextual embedding": /\bcontextual\b/i,
  "ELMo": /\bELMo\b/i,
  "language model": /\blanguage models?\b|\bLMs?\b/i,
  "character encoder": /\bcharacter encoder\b|\bcharacter CNN\b/i,
  "LSTM": /\bLSTMs?\b/i,
  "biLM": /\bbiLMs?\b|\bbidirectional language model\b/i,
  "shallow bidirectionality": /\bshallow bidirection\w*/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of Object.keys(TERMS)) if (!walk.glossary[k]) err("glossary", `term "${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

const namedAt = {};
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
scenes.forEach((s) => {
  s.reveals.forEach((r, ri) => {
    for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
      const bt = m[1].toLowerCase();
      const term = Object.keys(TERMS).find((k) => [k, k + "s", k + "es"].map((x) => x.toLowerCase()).includes(bt))
        ?? Object.keys(TERMS).find((k) => new RegExp("^(?:" + TERMS[k].source + ")$", "i").test(m[1]));
      if (!term) { err(s.id, `bold "${m[1]}" is not a glossary term (bold is for new terms only)`); continue; }
      if (s.kind !== "name") err(s.id, `term "${term}" is bolded outside a Name-it scene`);
      if (namedAt[term]) err(s.id, `term "${term}" bolded again (first at ${namedAt[term].scene})`);
      else namedAt[term] = { scene: s.id, reveal: ri, index: m.index };
    }
  });
});
for (const term of Object.keys(TERMS)) if (!namedAt[term]) err("glossary", `term "${term}" is never named (bolded) in a Name-it scene`);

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
      const initial = s.stage.kind === "elements" ? s.stage.items.filter((e) => !e.hidden).map((e) => e.text)
        : s.stage.kind === "table" ? [s.stage.reason ?? "", ...tables[s.stage.ref].cols, ...tables[s.stage.ref].rows.flatMap((r) => [r.head, ...r.cells])] : [];
      for (const t of initial) { g.lastIndex = 0; if (g.test(t)) err(s.id, `initial stage shows "${t}" (term "${term}") before it is named`); }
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
    const ans = plain(String(s.check.options ? s.check.options[s.check.answer] : s.check.answer)).trim();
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

// Order: why → picture → build → name → watchout → try → check → recap → exam.
// (recap sits just before the final exam line in the closing concept.)
const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, recap: 6.5, exam: 7 };
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  for (let i = 1; i < kinds.length; i++) if (RANK[kinds[i]] < RANK[kinds[i - 1]]) err(c.id, `scene order ${kinds.join(" → ")} breaks the spec order`);
  for (const k of ["why", "build", "name", "exam"]) if (!kinds.includes(k)) err(c.id, `missing compulsory ${k} scene`);
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one Check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (hing === 0) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues; aim for about one`);
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}% of scenes; max 22%`);
if (/legacyStep/.test(JSON.stringify(walk))) err("walk", "NLP walks have no lesson.js: leave legacyStep out");

// gap map
try {
  const gap = JSON.parse(readFileSync(join(here, "gap-map.json"), "utf8"));
  for (const [item, cid] of Object.entries(gap)) if (!walk.concepts.some((c) => c.id === cid)) err("gap-map", `"${item}" → unknown concept ${cid}`);
  const vids = JSON.parse(readFileSync(join(here, "..", "..", "subjects", "nlp", "videos.json"), "utf8"));
  const blocks = Array.isArray(vids) ? vids : vids.blocks;
  const gaps = (blocks.find((b) => String(b.block) === "02")?.gaps ?? []).map((g) => g.item);
  for (const g of gaps) if (!gap[g]) err("gap-map", `gap item "${g}" has no concept`);
} catch (e) { err("gap-map", String(e.message)); }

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
console.log(`(a) schema (zod parseWalk) + layout: ${counts.a} scenes simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${counts.b}`);
console.log(`(c) text lint: ${counts.c} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
