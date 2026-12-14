// Verifies lessons/cv-07-metrics/walk.json (walkthrough v2, Computer Vision block 07, L7 · Measuring whether it works).
//   node lessons/cv-07-metrics/verify_walk.mjs
// Adapted from lessons/sd-08-caching/verify_walk.mjs.
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy, push, pop),
//     so nothing overlaps, leaves the stage or outgrows its box, no arrow touches a hidden element
//     (arrows stay drawn for the whole scene), and every stack fits its tray; tables fit at >= 24 px;
// (b) every fact is recomputed: hit-ratio DB loads, TTL expiry arithmetic, the counter trace,
//     the headline window, and the LRU / FIFO / LFU traces, compared chip by chip with the stacks
//     after every reveal; every check answer;
// (c) text lint of spec §3–§4 and the SD walk brief: no term before its Name-it scene, every
//     abbreviation spelled out in the scene where it first appears, word budgets, marks, scene
//     order, the share of checks, [[exam]] only in exam scenes, the links and the final recap.
// Exit code 1 on any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, "..", "..", "web", "lib", "walk");
const { parseWalk } = await import(join(web, "schema.ts"));
const { elSize, fitTable, stackWidth } = await import(join(web, "model.ts"));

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
  const r = parseWalk(raw, "cv-07-metrics");
  walk = r.walk;
  for (const w of r.lint.warnings) err("schema", w); // treat engine lint warnings as errors here
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 6 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; 6–14 allowed`);
if (scenes.length < 50 || scenes.length > 110) err("walk", `${scenes.length} scenes; 50–110 wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "CV walks have no lesson.js: leave legacyStep out");

const rect = (el) => {
  const { w, h } = elSize(el.type, el.text, el.w);
  return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 };
};
const need = (el) => {
  const n = Array.from(el.text).length;
  return { chip: n * 18 + 16, code: n * 18, box: n * 12 + 24, text: n * 12, label: n * 10.5, slot: n * 18 + 16 }[el.type] ?? 0;
};
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);

/** stack id -> array (one per reveal, after it) of chip texts; filled by the simulation */
const stackStates = {};
let simulated = 0;
const MIN_FONT = 24;
for (const s of scenes) {
  const st = s.stage;
  if (st.kind === "table") {
    const t = tables[st.ref];
    const sets = {};
    for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") {
      const prev = sets[m.id];
      if (!prev || Array.from(m.text).length > Array.from(prev).length) sets[m.id] = m.text;
    }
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
  const orig = new Map(st.items.map((el) => [el.id, el]));
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
  const stacks = new Map();
  for (const el of st.items) if (el.type === "stack") {
    const chips = el.text.split(/\s+/).filter(Boolean).map((t, i) => ({ id: `${el.id}:${i}`, text: t }));
    stacks.set(el.id, { chips, seq: chips.length });
    stackStates[el.id] = stackStates[el.id] ?? {};
    stackStates[el.id][s.id] = [];
  }
  const chipOwner = (id) => [...stacks.entries()].find(([, v]) => v.chips.some((c) => c.id === id));
  const arrows = [];
  const check = (label) => {
    const vis = [...els.values()].filter((e) => e.visible && e.type !== "slot-hidden");
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(s.id, `${label}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const w = elSize(e.type, e.text, e.w).w;
      if (e.type !== "stack" && need(e) > w + 0.01) err(s.id, `${label}: text of ${e.id} ("${e.text}") is wider than its box ${w}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(s.id, `${label}: ${vis[i].id} overlaps ${vis[j].id}`);
    for (const [a, b] of arrows) for (const id of [a, b]) if (!els.get(id)?.visible) err(s.id, `${label}: arrow ${a}→${b} touches hidden ${id}`);
    for (const [sid, v] of stacks) {
      const w = elSize("stack", "", orig.get(sid).w).w;
      if (stackWidth(v.chips.map((c) => c.text)) > w) err(s.id, `${label}: stack ${sid} outgrows its w=${w}`);
    }
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) { if (els.has(id)) els.get(id).visible = true; }
      if (m.do === "hide") for (const id of m.ids) { if (els.has(id)) els.get(id).visible = false; }
      if (m.do === "set") {
        if (els.has(m.id)) els.get(m.id).text = m.text;
        else { const o = chipOwner(m.id); if (o) o[1].chips.find((c) => c.id === m.id).text = m.text; else err(s.id, `set on unknown ${m.id}`); }
      }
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
        if (!Array.isArray(m.to) && orig.get(m.to).type === "slot") els.get(m.to).visible = false;
      }
      if (m.do === "push") { const v = stacks.get(m.stack); v.chips.push({ id: m.id ?? `${m.stack}:${v.seq}`, text: m.text }); v.seq++; }
      if (m.do === "pop") { const v = stacks.get(m.stack); v.chips.splice(v.chips.length - (m.count ?? 1)); }
      if (m.do === "group") err(s.id, "group is not simulated by this verifier");
    }
    check(`after reveal ${ri + 1}`);
    for (const [sid, v] of stacks) stackStates[sid][s.id].push(v.chips.map((c) => c.text));
  });
  simulated++;
}


// =====================================================================
// (b) FACTS — every number recomputed
// =====================================================================
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") {
    const t = tables[s.stage.ref];
    parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]));
    if (s.stage.reason) parts.push(s.stage.reason);
  }
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set" || m.do === "push") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const r2 = (x) => (Math.round(x * 100 + 1e-9) / 100).toFixed(2);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const prf = (tp, fp, fn, tn) => { const p = tp / (tp + fp), r = tp / (tp + fn); return { p, r, f1: (2 * p * r) / (p + r), spec: tn / (tn + fp), acc: (tp + tn) / (tp + fp + fn + tn) }; };
const iou = (i, a, b) => i / (a + b - i), dice = (i, a, b) => (2 * i) / (a + b), d2 = (j) => (2 * j) / (1 + j);

// c01 lazy model
fact("c01", 990 / 1000 === 0.99, "lazy accuracy"); shows("c01-build", "990 ÷ 1000 = 99%"); shows("c01-build", "0 of 10");
fact("c01-pic", (364 / 365 * 100).toFixed(1) === "99.7", "smoke alarm 99.7%"); shows("c01-pic", "99.7%");
// c02/c03 cancer model TP 8 FP 30 FN 2 TN 960
const cm = prf(8, 30, 2, 960);
const cmSets = Object.fromEntries(sceneById["c02-build2"].reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set").map((m) => [m.id, m.text]));
fact("c02-build2", cmSets["said cancer:really cancer"] === "8" && cmSets["said cancer:really healthy"] === "30" && cmSets["said healthy:really cancer"] === "2" && cmSets["said healthy:really healthy"] === "960", "cm cells");
fact("c02-build2", 8 + 30 + 2 + 960 === 1000, "cm sums to 1000"); fact("c02-build2", (cm.acc * 100).toFixed(1) === "96.8", "accuracy 96.8"); shows("c02-build2", "96.8%");
fact("c03", r2(cm.p) === "0.21" && r2(cm.r) === "0.80", "P 0.21 R 0.80"); shows("c03-build1", "8 ÷ 38 ≈ 0.21"); shows("c03-build2", "8 ÷ 10 = 0.80"); shows("c03-name", "8 ÷ 38 ≈ 0.21");
// c03 check: P1 defect
const d = prf(45, 5, 15, 935); const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
fact("c03-check", ans("c03-check") === `Precision = ${d.p.toFixed(2)}, Recall = ${d.r.toFixed(2)}`, "P1 P/R");
// c04 F1
fact("c04", (2 * 0.21 * 0.8).toFixed(3) === "0.336" && r2(0.336 / 1.01) === "0.33" && r2(cm.f1) === "0.33", "F1 cancer 0.33"); shows("c04-build1", "0.336 ÷ 1.01 ≈ 0.33");
fact("c04", r2((0.21 + 0.8) / 2) === "0.51", "arith 0.51 (0.505)"); shows("c04-build1", "≈ 0.51");
fact("c04", r2(d.f1) === "0.82" && (2 * 0.9 * 0.75).toFixed(2) === "1.35", "F1 defect 0.82"); shows("c04-build2", "1.35 ÷ 1.65 ≈ 0.82");
fact("c04-name", r2(cm.spec) === "0.97", "spec 0.97"); shows("c04-name", "960 ÷ 990 ≈ 0.97");
const fP = (2 * 0.95 * 0.4) / 1.35; fact("c04-check", sceneById["c04-check"].check.answer === r2(fP), `F1 0.95/0.40 = ${r2(fP)}`);
// c06 IoU grids: count the cells
const cells = (sid, pre) => sceneById[sid].stage.items.filter((e) => e.type === "char" && e.id.startsWith(pre));
const finalLetters = (sid, pre) => { const m = Object.fromEntries(cells(sid, pre).map((e) => [e.id, e.text])); for (const r of sceneById[sid].reveals) for (const mv of r.moves ?? []) if (mv.do === "set" && m[mv.id] !== undefined) m[mv.id] = mv.text; return Object.values(m); };
for (const [sid, pre, A, B, I, txt] of [["c06-build1", "a", 16, 16, 8, "8 ÷ 24 ≈ 0.33"], ["c06-build2", "p", 24, 36, 12, "12 ÷ 48 = 0.25"]]) {
  const L = finalLetters(sid, pre); const nB = L.filter((x) => x === "B").length, nG = L.filter((x) => x === "G").length, nP = L.filter((x) => x === "P").length;
  fact(sid, nB === I && nG + nB === A && nP + nB === B, `grid counts G${nG} P${nP} B${nB}`);
  fact(sid, A + B - I === nG + nP + nB, "union = covered cells"); shows(sid, txt);
  fact(sid, iou(I, A, B) < 0.5, "fails at 0.5");
}
fact("c06-check", sceneById["c06-check"].check.answer === r2(iou(8, 20, 20)), "S4 0.25");
// c07 sweep and AP
const lab = ["TP", "TP", "FP", "TP", "FP"]; const G = 4; let tp = 0; const pts = [];
lab.forEach((l, k) => { if (l === "TP") tp++; pts.push([tp, tp / (k + 1), tp / G]); });
const sweepSets = Object.fromEntries(sceneById["c07-build1"].reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set").map((m) => [m.id, m.text]));
pts.forEach(([t, p, r], k) => {
  const h = `box ${k + 1}`;
  fact("c07-build1", tables.sweep.rows[k].cells[1] === lab[k], `${h} verdict`);
  fact("c07-build1", sweepSets[`${h}:TP so far`] === String(t), `${h} TP so far`);
  fact("c07-build1", sweepSets[`${h}:precision`].endsWith(p.toFixed(2)) && sweepSets[`${h}:recall`].endsWith(r.toFixed(2)), `${h} P/R ${p} ${r}`);
});
let ap = 0, prevR = 0; pts.forEach(([, , r], k) => { if (r > prevR) { ap += Math.max(...pts.slice(k).map((x) => x[1])) * (r - prevR); prevR = r; } });
fact("c07", ap === 0.6875, `AP ${ap}`); shows("c07-build2", "0.6875 ≈ 0.69"); shows("c07-name", "AP ≈ 0.69");
// c08 mAP and thresholds
fact("c08-build1", r2((0.69 + 0.51) / 2) === "0.60", "mAP 0.60"); shows("c08-build1", "(0.69 + 0.51) ÷ 2 = 0.60");
const thr = Array.from({ length: 10 }, (_, i) => 0.5 + 0.05 * i); const passes = thr.filter((t) => 0.62 >= t - 1e-9).length;
fact("c08-build2", passes === 3, `IoU 0.62 passes ${passes}`); shows("c08-build2", "TP at 3 levels, FP at 7");
const vl = sceneById["c08-build2"].stage.items.filter((e) => /^v\d$/.test(e.id)).map((e) => e.text);
fact("c08-build2", eq(vl, thr.map((t) => (0.62 >= t - 1e-9 ? "TP" : "FP"))), "verdict labels");
fact("c08-check", /^Lower/.test(ans("c08-check")), "Mid-sem Q10 key: lower");
// c09 Dice
const LD = finalLetters("c09-build1", "d"); const dB = LD.filter((x) => x === "B").length * 10, dPm = (LD.filter((x) => x === "P").length + LD.filter((x) => x === "B").length) * 10, dG = (LD.filter((x) => x === "G").length + LD.filter((x) => x === "B").length) * 10;
fact("c09-build1", dB === 80 && dPm === 100 && dG === 120, `mask grid ${dPm} ${dG} ${dB}`);
fact("c09-build1", r2(dice(80, 100, 120)) === "0.73" && r2(iou(80, 100, 120)) === "0.57", "Dice 0.73 IoU 0.57"); shows("c09-build1", "160 ÷ 220 ≈ 0.73"); shows("c09-build1", "80 ÷ 140 ≈ 0.57");
const conv = Object.fromEntries(sceneById["c09-name2"].reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set").map((m) => [m.id.split(":")[0], m.text]));
fact("c09-name2", conv["IoU 1/3"] === r2(d2(1 / 3)) && conv["IoU 0.50"] === r2(d2(0.5)) && conv["IoU 1"] === r2(d2(1)), "conversion table");
fact("c09-name2", conv["IoU 0.52"] === r2(d2(iou(120, 200, 150))) && r2(dice(120, 200, 150)) === "0.69" && r2(iou(120, 200, 150)) === "0.52", "P3 0.52 → 0.69");
fact("c09-check", ans("c09-check") === r2(d2(0.25)), "Mid-sem Q9 key 0.40");
shows("c09-exam", "0.69"); shows("c09-exam", "0.52");
// c10 ROC-AUC by pair counting
const pos = [0.9, 0.6], neg = [0.7, 0.2]; let win = 0; for (const p of pos) for (const n of neg) if (p > n) win++;
fact("c10-build", win / (pos.length * neg.length) === 0.75, "AUC 0.75"); shows("c10-build", "3 of 4 pairs = 0.75");
// check keys
fact("c01-check", /lazy model catches zero/.test(ans("c01-check")), "MCQ 1 key");
fact("c05-check", /^Precision/.test(ans("c05-check")), "Mid-sem Q2 key: precision");
fact("c10-check", /not yet committed/.test(ans("c10-check")), "MCQ 11 key");
fact("c11-check", /mAP at a stated IoU; segmentation: Dice/.test(ans("c11-check")), "MCQ 15 key");
// DECIDE table rows match the worksheet
const dec = Object.fromEntries(tables.decide.rows.map((r) => [r.head, r.cells[0]]));
fact("decide", dec["miss is costly"] === "recall" && dec["false alarm costly"] === "precision" && dec["detector"] === "mAP @ stated IoU" && dec["segmentation"] === "Dice (or IoU)" && dec["no threshold yet"] === "ROC-AUC", "DECIDE rows");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "accuracy": /\baccura(?:cy|te)\b/i,
  "class imbalance": /\bclass imbalance\b|\bimbalanced?\b/i,
  "confusion matrix": /\bconfusion matri(?:x|ces)\b/i,
  "TP": /\bTPs?\b|\btrue positives?\b/i,
  "FP": /\bFPs?\b|\bfalse positives?\b/i,
  "FN": /\bFNs?\b|\bfalse negatives?\b/i,
  "TN": /\bTNs?\b|\btrue negatives?\b/i,
  "precision": /\bprecision\b/i,
  "recall": /\brecall\b/i,
  "F1 score": /\bF1\b/,
  "harmonic mean": /\bharmonic\b/i,
  "specificity": /\bspecificity\b/i,
  "ground truth": /\bground[- ]truth\b/i,
  "IoU": /\bIoU\b|intersection over union/i,
  "IoU threshold": /\bIoU threshold/i,
  "confidence score": /\bconfidence\b/i,
  "PR curve": /\bPR curve\b|precision-recall curve/i,
  "AP": /\bAP\b|\baverage precision\b/,
  "mAP": /\bmAP\b|\bmean average precision\b/,
  "COCO": /\bCOCO\b/,
  "mask": /\bmasks?\b/i,
  "Dice coefficient": /\bDice\b/i,
  "ROC curve": /\bROC\b/,
  "ROC-AUC": /\bROC-AUC\b|\bAUC\b/,
};
// words a beginner already knows: in the glossary and named, but allowed before their Name-it scene
const PRIOR = new Set(["accuracy"]);
// abbreviations: the first scene that uses one must also spell it out
const ABBR = {
  "TP": [/\bTP\b/, /true positive/i], "FP": [/\bFP\b/, /false positive/i], "FN": [/\bFN\b/, /false negative/i], "TN": [/\bTN\b/, /true negative/i],
  "IoU": [/\bIoU\b/, /intersection over union/i], "PR curve": [/\bPR\b/, /precision-recall/i], "AP": [/\bAP\b/, /average precision/i],
  "mAP": [/\bmAP\b/, /mean average precision/i], "COCO": [/\bCOCO\b/, /Common Objects in Context/i],
  "ROC curve": [/\bROC\b/, /receiver operating characteristic/i], "ROC-AUC": [/\bAUC\b/, /area under the curve/i],
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !ABBR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(ABBR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);
for (const [ab, [use, full]] of Object.entries(ABBR)) {
  const first = scenes.find((s) => use.test(allText(s)));
  if (!first) { err("abbr", `${ab} never used`); continue; }
  if (!full.test(allText(first))) err(first.id, `first use of ${ab} without its full form`);
}

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
// text that may mention later terms: check options and the per-option reasons (they explain distractors)
const lintText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]), s.stage.reason ?? ""); }
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set" || m.do === "push") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, s.check.why);
  return parts.join("\n");
};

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
    if (PRIOR.has(term)) continue;
    if (order[s.id] < order[at.scene]) {
      const hit = lintText(s).match(g);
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
      if (s.stage.kind === "elements") for (const e of s.stage.items) if (!e.hidden && new RegExp(re.source, re.flags).test(e.text) && at.reveal > 0) err(s.id, `initial stage element ${e.id} shows "${term}" before it is named`);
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
  } else if (n < 40 || n > 90) err(s.id, `${n} words; spec allows 40–90 per scene`);
  if (s.check) {
    const wn = words(s.check.why);
    if (wn < 25 || wn > 90) err(s.id, `check.why has ${wn} words; want 25–90`);
    if (!/^Portal|^Mid-sem|^Contest|^L7 worksheet MCQ|^Worksheet L7 Self-check|^Worksheet L7 Practice/.test(s.source ?? "")) err(s.id, "a check must be a real past or worksheet question");
    if (s.check.options && (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1)) err(s.id, "every wrong option needs a reason");
  }
  const markTexts = [...s.reveals.map((r) => r.text), s.check?.prompt ?? ""].join("\n");
  const marks = [...markTexts.matchAll(MARK_RE)];
  if (marks.length > 5) err(s.id, `${marks.length} marked spans; max 5`);
  const exam = marks.filter((m) => m[5] !== undefined);
  if (exam.length && s.kind !== "exam") err(s.id, "[[exam]] marks are for exam scenes only");
  if (s.kind === "exam" && !exam.length) err(s.id, "exam scene has no [[exam]] line");
  if (s.check?.options) {
    const a = plain(s.check.options[s.check.answer]).trim();
    for (const m of marks) {
      const inner = plain(m.slice(1).find((x) => x !== undefined));
      if (inner.toLowerCase().includes(a.toLowerCase())) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(a)) err(s.id, `stage element ${e.id} highlights the answer`);
    for (const t of [...s.check.options, s.check.why, ...Object.values(s.check.wrong ?? {})]) { if (MARK_RE.test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`); MARK_RE.lastIndex = 0; }
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
  if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.type === "label" && Array.from(e.text).length > 32) err(s.id, `label ${e.id} too long for a stage label`);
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
  if (!isRecap && hing === 0) err(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) err(s.id, "Hinglish cue without 'Yaad rakho'");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);

// links and the final recap
const wantLinks = ["/pdf/CV_Coding_Guide.pdf", "/pdf/CV_Syllabus_Exam_Guide.pdf", "/pdf/CV_Numericals_by_Pattern.pdf", "/pdf/CV_Practice_Bank.pdf"];
fact("links", eq((walk.links ?? []).map((l) => l.href), wantLinks), "links field");
const recaps = scenes.filter((s) => s.kind === "recap");
const lastRecap = recaps.at(-1);
fact(lastRecap?.id ?? "recap", /finish screen/i.test(allText(lastRecap)) && /Practice Bank/.test(allText(lastRecap)), "final recap names the finish-screen PDFs");
fact("exam-card", scenes.at(-1).kind === "exam", "walk ends with the exam card");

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
console.log(`(b) facts recomputed: ${facts} (P/R/F1, specificity, IoU grids, PR sweep + AP ${ap}, mAP, IoU-threshold sweep, Dice grid + conversion, AUC pairs, check keys)`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
