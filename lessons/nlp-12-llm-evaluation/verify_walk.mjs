// Verifies lessons/nlp-12-llm-evaluation/walk.json (walkthrough v2, NLP block 12).
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON lessons/nlp-12-llm-evaluation/verify_walk.mjs
// (a) the real zod schema and cross-reference pass of web/lib/walk/schema.ts (parseWalk), then
//     ids, move references, and no overlap or off-stage element after any reveal (elements
//     stages); table stages: every move and hidden id names a real cell;
// (b) recomputes every fact: confusion-matrix P/R/F1/accuracy, the worksheet 3×3 per-class and
//     macro/weighted/micro/F2 values, perplexity, BLEU clipping/n-gram precision/BP, ROUGE-1/2/L
//     (with an LCS routine), BERTScore row/column maxima, κ, quadrant ticks, claim rates, and
//     every Check answer; table cells must equal the computed values;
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
  const { lint } = parseWalk(walk, "nlp-12-llm-evaluation/walk.json");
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
const tcell = (sid, id) => tableFinal[sid]?.txt.get(id);
const eqCell = (ref, head, col, want) => fact(`table ${ref}`, cellOf(ref, head, col) === want, `${head}:${col} is "${cellOf(ref, head, col)}", computed "${want}"`);
const f1 = (p, r) => (2 * p * r) / (p + r);
const fb = (p, r, b) => ((1 + b * b) * p * r) / (b * b * p + r);
const toks = (s) => s.toLowerCase().replace(/[.,'’]/g, "").split(/\s+/).filter(Boolean);
const grams = (t, n) => t.slice(0, t.length - n + 1).map((_, i) => t.slice(i, i + n).join(" "));
const countMap = (a) => a.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
const clipped = (cand, ref, n) => { const c = countMap(grams(cand, n)), r = countMap(grams(ref, n)); let k = 0; for (const [g, v] of c) k += Math.min(v, r.get(g) || 0); return k; };
const lcs = (a, b) => { const d = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]); return d[a.length][b.length]; };
const optIdx = (sid, str) => sceneById[sid].check.options.indexOf(str);
const answerIs = (sid, str) => fact(sid, ans(sid) === str, `check answer is "${ans(sid)}", computed "${str}"`);
const optHas = (sid, str) => fact(sid, optIdx(sid, str) >= 0, `option "${str}" present`);

// ---------- c01 dimensions ----------
{
  const notice = finalText("c01-build1", "nn"), answer = finalText("c01-build1", "na");
  const items = ["ID card", "calculator"];
  const missing = items.filter((x) => notice.includes(x) && !answer.includes(x));
  fact("c01-build1", JSON.stringify(missing) === '["calculator"]', `answer misses ${missing}`);
  fact("c01-build1", notice.includes("10 Dec") && notice.includes("10:00") && answer.includes("10 Dec") && answer.includes("10:00"), "date and time match the notice");
  const verdicts = tables.dims.rows.map((r) => r.cells[0][0]);
  fact("table dims", verdicts.join("") === "✓✓✗✓✓✓", `only the 'every part' row fails: ${verdicts.join("")}`);
  fact("table dims", tables.dims.rows[2].cells[0].includes("calculator"), "completeness row names the calculator");
  answerIs("c01-check", "Relevance");
}
// ---------- c02 binary confusion matrix ----------
{
  const TP = 30, FN = 20, FP = 15, TN = 135, N = TP + FN + FP + TN;
  fact("c02", N === 200 && TP + FN === 50 && TP + FP === 45, "counts: 200 answers, 50 made up, 45 flagged");
  const want = { "made up": [TP, FN, TP + FN], fine: [FP, TN, FP + TN], "column total": [TP + FP, FN + TN, N] };
  for (const [h, v] of Object.entries(want)) tables.cm.cols.forEach((c, i) => eqCell("cm", h, c, String(v[i])));
  const P = TP / (TP + FP), Rr = TP / (TP + FN), F = f1(P, Rr), A = (TP + TN) / N;
  shows("c02-build2", `30/45 = ${fx(P, 3)}`); shows("c02-build2", `30/50 = ${fx(Rr, 3)}`);
  shows("c02-build2", `= ${fx(F, 3)}`); shows("c02-build2", `(30 + 135)/200 = ${fx(A, 3)}`);
  shows("c02-build2", `1.267`); fact("c02", fx(P + Rr, 3) === "1.267", "P + R = 1.267");
  // accuracy trap
  const tr = { abusive: [0, 10, 10], normal: [0, 990, 990] };
  for (const [h, v] of Object.entries(tr)) tables.trap.cols.forEach((c, i) => eqCell("trap", h, c, String(v[i])));
  fact("c02-build3", (0 + 990) / 1000 === 0.99 && 0 / 10 === 0, "accuracy 99%, recall 0");
  shows("c02-build3", "990/1,000 = 99%"); shows("c02-build3", "caught 0 of 10");
  // check
  const cp = 40 / 50, cr = 40 / 80, cf = f1(cp, cr);
  answerIs("c02-check", fx(cf, 3));
  optHas("c02-check", fx((cp + cr) / 2, 3)); optHas("c02-check", fx(cp, 3)); optHas("c02-check", fx(cr, 3));
}
// ---------- c03 worksheet 3x3 ----------
{
  const L = ["PER", "ORG", "LOC"], M = [[86, 6, 8], [10, 64, 16], [7, 13, 40]];
  const row = M.map((r) => r.reduce((a, b) => a + b)), col = L.map((_, j) => M.reduce((s, r) => s + r[j], 0)), N = row.reduce((a, b) => a + b);
  L.forEach((h, i) => { L.forEach((c, j) => eqCell("ner", h, c, String(M[i][j]))); eqCell("ner", h, "row total", String(row[i])); });
  L.forEach((c, j) => eqCell("ner", "col total", c, String(col[j]))); eqCell("ner", "col total", "row total", String(N));
  const P = L.map((_, i) => M[i][i] / col[i]), Rr = L.map((_, i) => M[i][i] / row[i]), F = L.map((_, i) => f1(P[i], Rr[i]));
  L.forEach((h, i) => {
    eqCell("prf", h, "P = TP/col", `${M[i][i]}/${col[i]} = ${fx(P[i], 3)}`);
    eqCell("prf", h, "R = TP/row", `${M[i][i]}/${row[i]} = ${fx(Rr[i], 3)}`);
    eqCell("prf", h, "F1", fx(F[i], 3));
  });
  const macro = F.reduce((a, b) => a + b) / 3, weighted = F.reduce((s, x, i) => s + x * row[i], 0) / N, micro = (M[0][0] + M[1][1] + M[2][2]) / N;
  const mP = P.reduce((a, b) => a + b) / 3, mR = Rr.reduce((a, b) => a + b) / 3, fOfMacro = f1(mP, mR);
  shows("c03-build3", `= ${fx(macro, 3)}`); shows("c03-build3", `= ${fx(weighted, 3)}`); shows("c03-build3", `190/250 = ${fx(micro, 3)}`);
  fact("c03", micro === 190 / 250, "micro = 190/250");
  shows("c03-build3", `mean precision ${fx(mP, 3)}`); shows("c03-build3", `mean recall ${fx(mR, 3)}`); shows("c03-build3", `is ${fx(fOfMacro, 3)}, not ${fx(macro, 3)}`);
  fact("c03", fx(fOfMacro, 3) !== fx(macro, 3), "F1 of macro P/R differs from macro-F1");
  shows("c03-build4", `= ${fx(fb(P[2], Rr[2], 2), 3)}`); shows("c03-build4", `F1 was ${fx(F[2], 3)}`);
  fact("c03-build4", Rr[2] > P[2] && fb(P[2], Rr[2], 2) > F[2], "F2 rises because LOC recall > precision");
  shows("c03-name", `= ${fx(macro, 3)}`); shows("c03-name", `= ${fx(weighted, 3)}`);
}
// ---------- c04 perplexity ----------
{
  const ps = [0.5, 0.25, 0.5, 0.125], heads = ["the", "cat", "sat", "down"];
  const nl = ps.map((p) => -Math.log(p)), sum = nl.reduce((a, b) => a + b), avg = sum / 4;
  heads.forEach((h, i) => { eqCell("ppl", h, "P (model's chance)", String(ps[i])); eqCell("ppl", h, "−ln P (surprise)", fx(nl[i], 3)); });
  eqCell("ppl", "average", "−ln P (surprise)", `${fx(sum, 3)} / 4 = ${fx(avg, 3)}`);
  shows("c04-build2", `e^${fx(avg, 3)} = ${fx(Math.exp(avg), 2)}`);
  fact("c04", near(Math.exp(avg), Math.pow(ps.reduce((a, b) => a * b), -1 / 4), 1e-9), "e^avg = geometric-mean inverse");
  shows("c04-build2", `e^1.2 = ${fx(Math.exp(1.2), 2)}`); shows("c04-build2", `e^0.693 = ${fx(Math.exp(0.693), 0)}`);
  fact("c04", near(Math.log(2), 0.693, 5e-4), "ln 2 = 0.693");
  shows("c04-check", `−ln 0.25 = ${fx(-Math.log(0.25), 3)}`);
  answerIs("c04-check", fx(Math.exp(-Math.log(0.25)), 0));
}
// ---------- c05 BLEU ----------
{
  const cand = toks("the the the cat"), ref = toks("the cat sat");
  const naive = cand.filter((w) => ref.includes(w)).length, clip = clipped(cand, ref, 1);
  fact("c05-build1", naive === 4 && clip === 2, `naive ${naive}, clipped ${clip}`);
  const cc = countMap(cand), rc = countMap(ref);
  for (const w of ["the", "cat"]) { eqCell("clip", w, "in candidate", String(cc.get(w))); eqCell("clip", w, "in reference", String(rc.get(w))); eqCell("clip", w, "counted", String(Math.min(cc.get(w), rc.get(w)))); }
  eqCell("clip", "total", "in candidate", String(cand.length)); eqCell("clip", "total", "counted", String(clip));
  fact("c05-build1", tcell("c05-build1", "reason") === `${clip} counted / ${cand.length} candidate words = ${clip / cand.length}`, "reason line");
  const r6 = toks("the cat sat on the mat"), c6 = toks("the cat is on the mat");
  const m1 = clipped(c6, r6, 1), m2 = clipped(c6, r6, 2), p1 = m1 / c6.length, p2 = m2 / (c6.length - 1);
  eqCell("bleu2", "single words", "share", `${m1}/${c6.length} = ${fx(p1, 3)}`);
  eqCell("bleu2", "word pairs", "share", `${m2}/${c6.length - 1} = ${fx(p2, 3)}`);
  eqCell("bleu2", "word pairs", "candidate has", `${grams(c6, 2).length}: ${grams(c6, 2).join(", ")}`);
  fact("c05-build2", tcell("c05-build2", "reason") === `√(${fx(p1, 3)} × ${fx(p2, 3)}) = √0.5 = ${fx(Math.sqrt(p1 * p2), 3)}`, "BLEU-2 0.707");
  fact("c05-build2", near(p1 * p2, 0.5, 1e-9), "p1·p2 = 0.5");
  const bp = (c, r) => (c > r ? 1 : Math.exp(1 - r / c));
  const s3 = toks("the cat sat");
  fact("c05-build3", clipped(s3, r6, 1) === 3 && clipped(s3, r6, 2) === 2, "short candidate: 3/3 and 2/2");
  shows("c05-build3", `= ${fx(bp(3, 6), 3)}`); shows("c05-build3", `score = ${fx(bp(3, 6), 3)} × √(1 × 1) = ${fx(bp(3, 6), 3)}`);
  answerIs("c05-check", fx(bp(5, 6), 3)); optHas("c05-check", fx(Math.exp(1 - 5 / 6), 3)); optHas("c05-check", fx(5 / 6, 3));
  shows("c05-check", `e^(−0.2) = ${fx(Math.exp(-0.2), 3)}`);
  // paraphrase shares only 'on the'
  const para = toks(finalText("c05-watch", "p2").replace("candidate: ", "")), refp = toks(finalText("c05-watch", "p1").replace("reference: ", ""));
  fact("c05-watch", clipped(para, refp, 2) === 1 && grams(para, 2).includes("on the"), "paraphrase shares just the bigram 'on the'");
}
// ---------- c06 ROUGE ----------
{
  const ref = toks("the cat sat on the mat"), cand = toks("the cat is on the mat today");
  const o1 = clipped(cand, ref, 1), P1 = o1 / cand.length, R1 = o1 / ref.length;
  eqCell("r1", "shared words", "value", String(o1)); eqCell("r1", "recall", "value", fx(R1, 3)); eqCell("r1", "precision", "value", fx(P1, 3)); eqCell("r1", "F1", "value", fx(f1(P1, R1), 3));
  eqCell("r1", "recall", "working", `${o1} ÷ ${ref.length} reference words`); eqCell("r1", "precision", "working", `${o1} ÷ ${cand.length} candidate words`);
  eqCell("r1", "F1", "working", `2 × ${fx(P1, 3)} × ${fx(R1, 3)} ÷ ${fx(P1 + R1, 3)}`);
  const o2 = clipped(cand, ref, 2), n2c = cand.length - 1, n2r = ref.length - 1, P2 = o2 / n2c, R2 = o2 / n2r;
  eqCell("r2", "shared pairs", "value", String(o2)); eqCell("r2", "recall", "value", fx(R2, 3)); eqCell("r2", "precision", "value", fx(P2, 3)); eqCell("r2", "F1", "value", fx(f1(P2, R2), 3));
  eqCell("r2", "recall", "working", `${o2} ÷ ${n2r} reference pairs`); eqCell("r2", "precision", "working", `${o2} ÷ ${n2c} candidate pairs`);
  const L = lcs(cand, ref);
  fact("c06-build3", L === 5 && fx(f1(L / cand.length, L / ref.length), 3) === "0.769", `LCS ${L}`);
  const pr = toks("police killed the gunman"), A = toks("police kill the gunman"), B = toks("the gunman kill police");
  fact("c06-build3", lcs(A, pr) === 3 && lcs(B, pr) === 2 && clipped(A, pr, 1) === 3 && clipped(B, pr, 1) === 3, "police: LCS 3 vs 2, unigrams 3 and 3");
  shows("c06-build3", "→ 3 → 0.75"); shows("c06-build3", "→ 2 → 0.50");
  const sr = toks("the students passed the exam"), sc = toks("the students failed the exam");
  const so = clipped(sc, sr, 1);
  fact("c06-watch", so === 4 && near(f1(so / 5, so / 5), 0.8, 1e-9), "students: ROUGE-1 0.8");
  const cr = toks("the cat on the mat"), co = clipped(cr, ref, 1);
  answerIs("c06-check", `${co}/${ref.length} = ${fx(co / ref.length, 3)}`);
  shows("c13-build1", `P = ${o1}/${cand.length} = ${fx(P1, 3)} · R = ${o1}/${ref.length} = ${fx(R1, 3)} · F1 = ${fx(f1(P1, R1), 3)}`);
  shows("c06-exam", `P = 5/7 = ${fx(P1, 3)}, R = 5/6 = ${fx(R1, 3)}, F1 = ${fx(f1(P1, R1), 3)}`);
}
// ---------- c07 BERTScore ----------
{
  const rows = ["automobile", "stopped", "suddenly"], cols = ["car", "halted"];
  const S = rows.map((h) => cols.map((c) => Number(cellOf("bs", h, c))));
  const rmax = S.map((r) => Math.max(...r)), cmax = cols.map((_, j) => Math.max(...S.map((r) => r[j])));
  rows.forEach((h, i) => eqCell("bs", h, "row best", String(rmax[i])));
  cols.forEach((c, j) => eqCell("bs", "column best", c, String(cmax[j])));
  const P = rmax.reduce((a, b) => a + b) / rows.length, Rr = cmax.reduce((a, b) => a + b) / cols.length, F = f1(P, Rr);
  shows("c07-build2", `P = (0.9 + 0.8 + 0.4) / 3 = ${fx(P, 2)}`); shows("c07-build2", `R = (0.9 + 0.8) / 2 = ${fx(Rr, 2)}`);
  fact("c07-build2", tcell("c07-build2", "reason") === `F = 2 × ${fx(P, 2)} × ${fx(Rr, 2)} / ${fx(P + Rr, 2)} = ${fx(F, 3)}`, "final reason line F = 0.768");
  fact("c07-build2", P < Rr, "precision is the lower one");
  const r = toks("car halted"), c = toks("automobile stopped suddenly");
  fact("c07-why", clipped(c, r, 1) === 0, "no shared words");
  fact("c07-check", ans("c07-check").startsWith("BERTScore"), "BERTScore credits the paraphrase");
  const pr = toks("the car is fast"), pc = toks("the automobile is quick");
  fact("c07-check", clipped(pc, pr, 1) === 2, "exact overlap only 'the', 'is'");
}
// ---------- c08 judges ----------
{
  const po = 8 / 10, pe = 0.5 * 0.5 + 0.5 * 0.5, k = (po - pe) / (1 - pe);
  fact("c08-build2", near(k, 0.6, 1e-9), `kappa ${k}`);
  shows("c08-build2", "(0.8 − 0.5)/(1 − 0.5) = 0.6");
  fact("c08-build4", 100 - 85 === 15, "15 disagreements"); shows("c08-build4", "Study the 15 disagreements");
  answerIs("c08-check", "It can show biases, such as favouring longer answers, so it should be validated against human judgements");
}
// ---------- c09 hallucination ----------
{
  fact("c09-build1", finalText("c09-build1", "src").includes("120") && finalText("c09-build1", "a").includes("200"), "A contradicts 120");
  fact("c09-build1", !finalText("c09-build1", "src").toLowerCase().includes("fund"), "source never mentions funding");
  fact("table types", tables.types.rows.length === 5, "five types");
  fact("c09-check", ans("c09-check").startsWith("Extrinsic"), "book count is extrinsic");
  const s = finalText("c09-check", "s"), a = finalText("c09-check", "a");
  fact("c09-check", s.includes("9 am") && a.includes("9 am") && !s.includes("lakh"), "opening time matches; book count absent");
}
// ---------- c10 quadrants ----------
{
  const TRUE = "Paris";
  for (const r of tables.quad.rows) {
    const [src, ansr] = r.cells;
    eqCell("quad", r.head, "matches source?", src === ansr ? "✓" : "✗");
    eqCell("quad", r.head, "true in world?", ansr === TRUE ? "✓" : "✗");
  }
  const combos = new Set(tables.quad.rows.map((r) => r.cells[2] + r.cells[3]));
  fact("table quad", combos.size === 4, "all four combinations appear");
  fact("c10", cellOf("quad", "2", "source says") === "Rome", "case 2 is Sample Paper Q42");
  answerIs("c10-check", "Factual but not faithful");
}
// ---------- c11 detection ----------
{
  shows("c11-build1", "1 of 2 = 0.5"); shows("c11-build2", "7/10 = 0.7"); shows("c11-build2", "3/10 = 0.3");
  const P = 30 / 45, Rr = 30 / 50;
  fact("c11-build4", tcell("c11-build4", "reason") === `F2 = 5 × ${fx(P, 3)} × ${Rr} / (4 × ${fx(P, 3)} + ${Rr}) = ${fx(fb(P, Rr, 2), 3)}`, "F2 reason line");
  shows("c11-build4", `F2 = ${fx(fb(P, Rr, 2), 3)} instead of F1 = ${fx(f1(P, Rr), 3)}`);
  answerIs("c11-check", String((8 - 6) / 8)); optHas("c11-check", String(6 / 8)); optHas("c11-check", fx(2 / 6, 2));
}
// ---------- c12, c13 ----------
{
  shows("c12-build4", `15/20 = ${15 / 20}`);
  fact("c12-check", ans("c12-check").startsWith("Abstain"), "evidence absent → abstain");
  const r = toks("the model answered the question correctly"), c = toks("the model answered correctly");
  const o = clipped(c, r, 1), P = o / c.length, Rr = o / r.length;
  fact("c13-build2", finalText("c13-build2", "b1") === `shared words = ${o}`, "blank 1");
  fact("c13-build2", finalText("c13-build2", "b2") === `precision = ${o} / ${c.length} = ${fx(P, 3)}`, "blank 2");
  fact("c13-build2", finalText("c13-build2", "b3") === `recall = ${o} / ${r.length} = ${fx(Rr, 3)}`, "blank 3");
  fact("c13-build2", finalText("c13-build2", "b4") === `F1 = 2 × 1 × ${fx(Rr, 3)} / ${fx(P + Rr, 3)} = ${fx(f1(P, Rr), 3)}`, "blank 4");
  fact("c13-build4", finalText("c13-build4", "b1").endsWith(`= ${fx(372 / 400, 2)}`), "support 0.93");
  fact("c13-build4", finalText("c13-build4", "b2") === `unsupported-claim rate = ${400 - 372} / 400 = ${fx(28 / 400, 2)}`, "unsupported 0.07");
  fact("c13-build4", finalText("c13-build4", "b3").endsWith(`= ${fx(18 / 20, 2)}`) && finalText("c13-build4", "b4").endsWith(`= ${fx(36 / 40, 2)}`), "abstention and recall 0.90");
  const cr = toks("the patient needs rest"), cc = toks("the patient needs more rest"), co = clipped(cc, cr, 1);
  const cp = co / cc.length, crr = co / cr.length;
  answerIs("c13-check", fx(f1(cp, crr), 3)); optHas("c13-check", fx(cp, 3)); optHas("c13-check", fx((cp + crr) / 2, 3));
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "dimension": /\bdimensions?\b/i,
  "correctness": /\bcorrectness\b/i,
  "relevance": /\brelevance\b/i,
  "completeness": /\bcompleteness\b/i,
  "faithfulness": /\b(un)?faithful(ness)?\b/i,
  "coherence": /\bcoheren(ce|t)\b/i,
  "safety": /\bsafety\b/i,
  "robustness": /\brobust(ness)?\b/i,
  "efficiency": /\befficiency\b/i,
  "perturbation test": /\bperturbation/i,
  "confusion matrix": /\bconfusion matri(x|ces)\b/i,
  "precision": /\bprecision\b/i,
  "recall": /\brecall\b/i,
  "F1": /\bF1\b/,
  "accuracy": /\baccuracy\b/i,
  "macro-F1": /\bmacro\b/i,
  "weighted-F1": /\bweighted[- ]F1\b/i,
  "micro-F1": /\bmicro\b/i,
  "Fβ": /Fβ|\bF2\b|\bF0\.5\b/,
  "perplexity": /\bperplexit(y|ies)\b|\bPPL\b/i,
  "cross-entropy": /\bcross-entropy\b/i,
  "n-gram": /\bn-grams?\b/i,
  "BLEU": /\bBLEU\b/,
  "clipping": /\bclip(s|ped|ping)?\b/i,
  "brevity penalty": /\bbrevity penalty\b|\bBP\b/,
  "ROUGE": /\bROUGE\b/,
  "ROUGE-N": /\bROUGE-N\b/,
  "ROUGE-L": /\bROUGE-L\b/,
  "LCS": /\bLCS\b|\blongest common subsequence\b/i,
  "BERTScore": /\bBERTScore\b/,
  "human evaluation": /\bhuman evaluation\b/i,
  "rubric": /\brubrics?\b/i,
  "Likert scale": /\bLikert\b/,
  "pairwise preference": /\bpairwise\b/i,
  "blind evaluation": /\bblind\b/i,
  "expert review": /\bexpert review\b/i,
  "adjudication": /\badjudicat/i,
  "inter-annotator agreement": /\binter-annotator\b|\bkappa\b|κ/i,
  "LLM-as-a-judge": /\bLLM[- ]as[- ]a[- ]judge\b|\bLLM judges?\b/i,
  "position bias": /\bposition bias\b/i,
  "verbosity bias": /\bverbosity\b/i,
  "style bias": /\bstyle bias\b/i,
  "self-preference bias": /\bself-preference\b/i,
  "hallucination": /\bhallucinat/i,
  "intrinsic hallucination": /\bintrinsic\b/i,
  "extrinsic hallucination": /\bextrinsic\b/i,
  "grounded": /\b(un)?grounded\b/i,
  "factual fabrication": /\bfactual fabrications?\b/i,
  "unsupported claim": /\bunsupported claims?\b/i,
  "citation hallucination": /\bcitation hallucinations?\b/i,
  "reasoning error": /\breasoning errors?\b/i,
  "overconfident uncertainty": /\boverconfident uncertainty\b/i,
  "factuality": /\bfactuality\b/i,
  "atomic claim": /\batomic\b/i,
  "claim support rate": /\bclaim support rate\b/i,
  "unsupported-claim rate": /\bunsupported-claim rate\b/i,
  "NLI": /\bNLI\b|\bentail/i,
  "self-consistency": /\bself-consisten/i,
  "abstention": /\babstain|\babstention\b(?! rate)/i,
  "abstention rate": /\babstention rate\b/i,
  "prompt injection": /\bprompt injection\b/i,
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

// gap-map.json: every videos.json gap of block 12 is taught by a real concept with Build scenes
{
  const gm = JSON.parse(readFileSync(join(here, "gap-map.json"), "utf8"));
  const vids = JSON.parse(readFileSync(join(here, "../../subjects/nlp/videos.json"), "utf8"));
  const gaps = (vids.blocks.find((b) => b.block === "12")?.gaps ?? []).map((g) => g.item);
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
