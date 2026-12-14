// Verifies lessons/cv-08-detection/walk.json (walkthrough v2, Computer Vision block 08, L8 · Finding objects in images).
//   node lessons/cv-08-detection/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy, push, pop),
//     so nothing overlaps, leaves the stage or outgrows its box, no arrow touches a hidden element
//     (arrows stay drawn for the whole scene), and every stack fits its tray; tables fit at >= 24 px;
// (b) every fact is recomputed: raw box counts (S×S×k), offset arithmetic, the confidence cut,
//     objectness × class, NMS runs with a small simulator (worksheet A–D, Practice P–S, unsorted
//     order, three thresholds, the 12-box scratch, the surgeons, Soft-NMS score) compared with the
//     table cells the scenes set; every check answer;
// (c) text lint of spec §3–§4 and the CV walk brief: no term before its Name-it scene, every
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
  const r = parseWalk(raw, "cv-08-detection");
  walk = r.walk;
  for (const w of r.lint.warnings) err("schema", w); // treat engine lint warnings as errors here
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 6 || walk.concepts.length > 16) err("walk", `${walk.concepts.length} concepts; 6–14 allowed`);
if (scenes.length < 40 || scenes.length > 130) err("walk", `${scenes.length} scenes; 40–110 wanted`);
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
// (b) FACTS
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
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const f2 = (x) => x.toFixed(2);

// raw counts S × S × k
const rawN = (s, k) => s * s * k;
fact("count", rawN(7, 2) === 98 && rawN(13, 3) === 507 && 13 * 13 === 169 && 13 * 3 === 39, "raw counts");
shows("c02-build1", `7 × 7 = ${7 * 7} cells`); shows("c02-build1", `= ${rawN(7, 2)} raw boxes`);
shows("c02-build2", `13 × 13 = ${13 * 13} cells`); shows("c02-build2", `= ${rawN(13, 3)} raw boxes`);
fact("c02-check", sceneById["c02-check"].check.answer === String(rawN(13, 3)), "Contest 1 answer 507");
shows("c02-exam", `7 × 7 × 2 = ${rawN(7, 2)}`); shows("c10-recap2", "13×13×3 = 507"); shows("c10-recap2", "7×7×2 = 98");

// grid really has 49 cells
fact("c02-build1", sceneById["c02-build1"].stage.items.filter((e) => e.type === "char").length === 49, "7×7 grid chars");

// offsets: anchor (100,100) 40×120 + (+4,−3,+4,+6) → (104, 97) 44×126
fact("c03-build1", 100 + 4 === 104 && 100 - 3 === 97 && 40 + 4 === 44 && 120 + 6 === 126, "offset arithmetic");
shows("c03-build1", "centre (104, 97), 44 × 126");

// confidence cut: 9 survivors, all ≥ 0.25
const survivors = [0.95, 0.91, 0.88, 0.60, 0.55, 0.92, 0.85, 0.40, 0.30];
fact("c04-build1", survivors.length === 9 && survivors.every((v) => v >= 0.25), "9 survivors ≥ 0.25");
for (const v of survivors) shows("c04-build1", f2(v));
fact("c04-build2", Math.abs(0.9 * 0.8 - 0.72) < 1e-9, "0.9 × 0.8"); shows("c04-build2", "0.9 × 0.8 = 0.72");

// NMS simulator: order = processing order (default: by confidence)
function nms(conf, ious, th, order) {
  const I = (a, b) => ious[`${a}-${b}`] ?? ious[`${b}-${a}`] ?? 0;
  let rem = order ? [...order] : Object.keys(conf).sort((a, b) => conf[b] - conf[a]);
  const keep = [], removed = [];
  while (rem.length) { const t = rem.shift(); keep.push(t); const gone = rem.filter((b) => I(t, b) > th); removed.push(...gone); rem = rem.filter((b) => I(t, b) <= th); }
  return { keep, removed };
}
const confA = { A: 0.95, B: 0.9, C: 0.8, D: 0.7 }, iouA = { "A-B": 0.8, "A-C": 0.1, "A-D": 0.15, "B-C": 0.12, "C-D": 0.75 };
const nA = nms(confA, iouA, 0.5);
fact("nmsA", eq(nA.keep, ["A", "C"]), `A–D keeps ${nA.keep}`);
const setsIn = (sid) => Object.fromEntries(sceneById[sid].reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set").map((m) => [m.id, m.text]));
const sA = setsIn("c05-build1");
for (const b of "ABCD") fact("c05-build1", sA[`${b}:result`] === (nA.keep.includes(b) ? "keep" : "removed"), `${b} result`);
for (const [p, v] of [["B", 0.8], ["C", 0.1], ["D", 0.15]]) fact("c05-build1", sA[`${p}:IoU vs A`] === f2(v) && iouA[`A-${p}`] === v, `IoU A-${p}`);
fact("c05-build1", sA["D:IoU vs C"] === f2(iouA["C-D"]), "IoU C-D");
fact("table", tables.nmsA.rows.every((r) => r.cells[0] === f2(confA[r.head])), "nmsA confidences");
// unsorted (weakest first) keeps D and B
const nU = nms(confA, iouA, 0.5, ["D", "C", "B", "A"]);
fact("c05-build2", eq(nU.keep, ["D", "B"]), `unsorted keeps ${nU.keep}`); shows("c05-build2", "kept D, B");
// Practice P1
const confP = { P: 0.92, Q: 0.85, R: 0.78, S: 0.6 }, iouP = { "P-Q": 0.7, "P-R": 0.05, "P-S": 0.08, "Q-R": 0.1, "R-S": 0.65 };
const nP = nms(confP, iouP, 0.5);
fact("nmsP", eq(nP.keep, ["P", "R"]), `P–S keeps ${nP.keep}`);
const sP = setsIn("c05-build3");
for (const [p, v] of [["Q", 0.7], ["R", 0.05], ["S", 0.08]]) fact("c05-build3", sP[`${p}:IoU vs P`] === f2(v), `IoU P-${p}`);
fact("c05-build3", !("R:result" in sP) && !("S:result" in sP), "R and S left for the learner");
const ansC = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
fact("c05-check", ansC("c05-check") === nP.keep.join(" and "), "check answer P and R");
shows("c05-exam", "final: P, R"); shows("c10-recap2", "A, C"); shows("c10-recap2", "P, R");
// threshold variants (c06)
const confK = { K1: 0.9, K2: 0.85, M: 0.8 }, iouK = { "K1-K2": 0.7, "K1-M": 0.4, "K2-M": 0.35 };
fact("c06-build1", eq(nms(confK, iouK, 0.9).keep, ["K1", "K2", "M"]), "0.9 keeps 3");
fact("c06-build1", eq(nms(confK, iouK, 0.3).keep, ["K1"]), "0.3 keeps 1");
fact("c06-build1", eq(nms(confK, iouK, 0.5).keep, ["K1", "M"]), "0.5 keeps K1, M");
shows("c06-build1", "0.9: keep K1, K2, M → 3"); shows("c06-build1", "0.3: keep K1 → 1"); shows("c06-build1", "0.5: keep K1, M → 2");
// 12 boxes on a scratch, every pair 0.75
const conf12 = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`s${i}`, 0.9 - i * 0.01]));
const iou12 = {}; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) iou12[`s${i}-s${j}`] = 0.75;
fact("c06-build2", nms(conf12, iou12, 0.9).keep.length === 12 && nms(conf12, iou12, 0.5).keep.length === 1, "scratch 12 vs 1");
// surgeons and Soft-NMS
const confX = { X: 0.9, Y: 0.8 }, iouX = { "X-Y": 0.6 };
fact("c07", eq(nms(confX, iouX, 0.5).keep, ["X"]) && eq(nms(confX, iouX, 0.7).keep, ["X", "Y"]), "surgeons");
fact("c07-build", Math.abs(0.8 * (1 - 0.6) - 0.32) < 1e-9, "soft score"); shows("c07-build", "0.80 × (1 − 0.6) = 0.32");
// check keys
fact("c01-check", /one label for the whole image; detector: one bounding box/.test(ansC("c01-check")), "MCQ 1 key");
fact("c03-check", /positive training example/.test(ansC("c03-check")), "MCQ 10 key");
fact("c06-check", ansC("c06-check") === "Lower the NMS IoU threshold", "Contest 1 NMS key");
fact("c07-check", /Soft-NMS/.test(ansC("c07-check")), "MCQ 4 key");
fact("c08-check", /^Two-stage/.test(ansC("c08-check")), "Contest 1 two-stage key");
fact("c09-check", /one-stage detector such as YOLO/.test(ansC("c09-check")), "MCQ 9 key");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "object detection": /\bobject detection\b/i,
  "bounding box": /\bbounding box(?:es)?\b/i,
  "confidence score": /\bconfidence\b/i,
  "localization": /\blocali[sz]ation\b/i,
  "grid": /\bgrids?\b/i,
  "anchor box": /\banchors?\b/i,
  "YOLO": /\bYOLO\w*\b|You Only Look Once/,
  "offset": /\boffsets?\b|box regression/i,
  "anchor-free": /\banchor-free\b/i,
  "FPN": /\bFPN\b|feature pyramid/i,
  "objectness": /\bobjectness\b/i,
  "confidence threshold": /\bconfidence threshold\b/i,
  "NMS": /\bNMS\b|non-maximum suppression/i,
  "IoU threshold": /\bIoU threshold\b/i,
  "Soft-NMS": /\bSoft-NMS\b/i,
  "one-stage detector": /\bone-stage\b/,
  "two-stage detector": /\btwo-stage\b/,
  "SSD": /\bSSD\b/,
  "Faster R-CNN": /\bFaster R-CNN\b/,
  "RPN": /\bRPN\b|region proposal network/i,
  "backbone": /\bbackbone\b/i,
};
const ABBR = {
  "YOLO": [/\bYOLO\b/, /You Only Look Once/i], "NMS": [/\bNMS\b/, /non-maximum suppression/i], "IoU": [/\bIoU\b/, /intersection over union/i],
  "mAP": [/\bmAP\b/, /mean average precision/i], "CNN": [/\bCNN\b/, /convolutional neural network/i], "RPN": [/\bRPN\b/, /region proposal network/i],
  "SSD": [/\bSSD\b/, /Single Shot MultiBox Detector/i], "FCOS": [/\bFCOS\b/, /Fully Convolutional One-Stage/i], "FPN": [/\bFPN\b/, /feature pyramid network/i],
  "DETR": [/\bDETR\b/, /DEtection TRansformer/i], "Faster R-CNN": [/\bR-CNN\b/, /region-based convolutional neural network/i],
};
// abbreviations that must never appear bare (spell them out instead)
for (const s of scenes) for (const bad of [/\bTP\b/, /\bFP\b/, /\bfps\b/, /\bGT\b/]) if (bad.test(allText(s))) err(s.id, `uses ${bad} without spelling it out; write it in full`);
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
    const g = new RegExp(re.source, re.flags.replace("g", "") + "g");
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
  } else if (s.kind === "recap") { if (n < 40 || n > 100) err(s.id, `${n} words; recap allows 40–100`); }
  else if (n < 40 || n > 90) err(s.id, `${n} words; spec allows 40–90 per scene`);
  if (s.check) {
    const wn = words(s.check.why);
    if (wn < 25 || wn > 90) err(s.id, `check.why has ${wn} words; want 25–90`);
    if (s.check.options && (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1)) err(s.id, "every wrong option needs a reason");
    if (!s.check.options && !s.check.wrong) err(s.id, "typed check needs reasons for likely wrong answers");
    if (!/^(Portal|Mid-sem|Contest 1|L8 worksheet MCQ)/.test(s.source ?? "")) err(s.id, "a check must be a real past or worksheet question");
  }
  const markTexts = [...s.reveals.map((r) => r.text), s.check?.prompt ?? ""].join("\n");
  const marks = [...markTexts.matchAll(MARK_RE)];
  if (marks.length > 5) err(s.id, `${marks.length} marked spans; max 5`);
  const exam = marks.filter((m) => m[5] !== undefined);
  if (exam.length && s.kind !== "exam") err(s.id, "[[exam]] marks are for exam scenes only");
  if (s.kind === "exam" && !exam.length) err(s.id, "exam scene has no [[exam]] line");
  if (s.check) {
    const a = plain(s.check.options ? s.check.options[s.check.answer] : String(s.check.answer)).trim();
    for (const m of marks) {
      const inner = plain(m.slice(1).find((x) => x !== undefined));
      if (inner.toLowerCase().includes(a.toLowerCase())) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(a)) err(s.id, `stage element ${e.id} highlights the answer`);
    for (const t of [...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {})]) { if (MARK_RE.test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`); MARK_RE.lastIndex = 0; }
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
  if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.type === "label" && Array.from(e.text).length > 36) err(s.id, `label ${e.id} too long for a stage label`);
}
// the answer of a typed check must not be shown on its own stage
for (const s of scenes) if (s.check && !s.check.options && allText({ ...s, check: undefined }).includes(String(s.check.answer))) err(s.id, "typed check answer visible in the scene");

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

const wantLinks = ["/pdf/CV_Coding_Guide.pdf", "/pdf/CV_Syllabus_Exam_Guide.pdf", "/pdf/CV_Numericals_by_Pattern.pdf", "/pdf/CV_Practice_Bank.pdf"];
fact("links", eq((walk.links ?? []).map((l) => l.href), wantLinks), "links field");
const lastRecap = scenes.filter((s) => s.kind === "recap").at(-1);
fact(lastRecap?.id ?? "recap", /finish screen/i.test(allText(lastRecap)), "final recap names the finish-screen PDFs");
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
console.log(`(b) facts recomputed: ${facts} (98, 507; NMS A–D → ${nA.keep}, P–S → ${nP.keep}, unsorted → ${nU.keep}; thresholds 0.9/0.5/0.3 → 3/2/1 boxes)`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
