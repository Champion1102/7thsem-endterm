// Verifies lessons/cv-11-real-data/walk.json (walkthrough v2, CV block 11, L11 · Surviving real data).
//   node lessons/cv-11-real-data/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy), so nothing
//     overlaps, leaves the 1000×600 stage or outgrows its box, and no arrow touches a hidden element;
//     tables fit at >= 24 px;
// (b) every number recomputed: class weights, focal factors, the threshold table and P1(c); every check answer;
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
  const r = parseWalk(raw, "cv-11-real-data");
  walk = r.walk;
  for (const w of r.lint.warnings) err("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 6) err("walk", `${walk.concepts.length} concepts; want 6+`);
if (scenes.length < 35) err("walk", `${scenes.length} scenes; want 35+`);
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
const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
const w = (N, K, n) => N / (K * n);
fact("c02", 900 / 1000 === 0.9, "90%"); shows("c02-build", "900 ÷ 1000 = 90%");
fact("c03", 900 / 100 === 9, "9×");
fact("c04-build", w(1000, 2, 900).toFixed(3) === "0.556" && w(1000, 2, 100).toFixed(3) === "5.000", "900:100 weights");
fact("c04-build", Math.round(w(1000, 2, 100) / w(1000, 2, 900)) === 9 && Math.round(w(1000, 2, 900) * 900) === 500 && w(1000, 2, 100) * 100 === 500, "ratio/check");
shows("c04-build", "1000 ÷ (2 × 900) = 0.556"); shows("c04-build", "1000 ÷ (2 × 100) = 5.000");
fact("c04-b2", w(1800, 2, 1500).toFixed(3) === "0.600" && w(1800, 2, 300).toFixed(3) === "3.000" && w(1800, 2, 300) / w(1800, 2, 1500) === 5, "P1(a)");
shows("c04-b2", "1800 ÷ 3000 = 0.600"); shows("c04-b2", "1800 ÷ 600 = 3.000");
fact("c04-check", ans("c04-check").startsWith(`normal ${w(1000, 2, 800)}, defect ${w(1000, 2, 200)}`), `Q33 ${w(1000, 2, 800)} ${w(1000, 2, 200)}`);
const fac = (p, g = 2) => (1 - p) ** g;
const ft = tables.focal ?? walk.data.tables.focal;
for (const r of ft.rows) { const p = Number(r.head.match(/0\.\d/)[0]); fact("c05-build", r.cells[0] === (1 - p).toFixed(1) && r.cells[1] === fac(p).toFixed(2) && r.cells[2] === `${Math.round(fac(p) * 100)}%`, `focal row ${r.head}`); }
fact("c05-watch", fac(0.95).toFixed(4) === "0.0025" && fac(0.3).toFixed(2) === "0.49" && Math.round(fac(0.3) / fac(0.95)) === 196, "P1(b)");
fact("c05-watch", (0.9 ** 2).toFixed(2) === "0.81" && (0.2 ** 2).toFixed(2) === "0.04", "pt² trap"); shows("c05-watch", "easy 0.81, hard 0.04");
fact("c05-check", ans("c05-check") === `easy ${fac(0.9).toFixed(2)}, hard ${fac(0.2).toFixed(2)}`, "MCQ 3");
// threshold table recomputed
const tt = walk.data.tables.thr, cols = tt.cols, row = (h) => tt.rows.find((r) => r.head === h).cells;
const sc = row("score").map(Number), tr = row("truth");
const pr = (t) => { let tp = 0, fp = 0, fn = 0; sc.forEach((s, i) => { const p = s >= t; if (p && tr[i] === "P") tp++; else if (p) fp++; else if (tr[i] === "P") fn++; }); return { tp, fp, fn, R: tp / (tp + fn), P: tp / (tp + fp) }; };
for (const t of [0.5, 0.44]) { const lab = row(`at ${t.toFixed(2)}`); fact("c06-build", lab.every((v, i) => (v === "P") === (sc[i] >= t)), `row at ${t}`); }
const a = pr(0.5), b = pr(0.44);
fact("c06-build", a.tp === 2 && a.fn === 1 && a.fp === 0 && a.R.toFixed(2) === "0.67" && a.P === 1, "0.50"); fact("c06-build", b.tp === 3 && b.fp === 1 && b.R === 1 && b.P === 0.75, "0.44");
shows("c06-build", "Recall 2/3 = 0.67, precision 2/2 = 1.00"); shows("c06-build", "Recall 3/3 = 1.00, precision 3/4 = 0.75");
const P1c = [[0.88, "P"], [0.52, "P"], [0.49, "N"], [0.46, "P"], [0.31, "N"]];
const tmin = Math.min(...P1c.filter((x) => x[1] === "P").map((x) => x[0]));
const called = P1c.filter((x) => x[0] >= tmin), tp = called.filter((x) => x[1] === "P").length;
fact("c06-check", tmin === 0.46 && called.length === 4 && typedAnswerMatches((tp / called.length).toFixed(2), sceneById["c06-check"].check.answer), "P1(c) precision");
for (const k of Object.keys(sceneById["c06-check"].check.wrong)) fact("c06-check", !typedAnswerMatches(k, sceneById["c06-check"].check.answer), `wrong ${k} accepted`);
fact("c06-check", (3 / 5).toFixed(1) === "0.6", "slip 3/5");
fact("c09-check", ans("c09-check") === "Horizontal flip", "Contest 1 flip");
fact("c08-check", /^It ignores transfer learning/.test(ans("c08-check")), "MCQ 7 key D");
fact("c02-check", /^Class imbalance; move the threshold/.test(ans("c02-check")), "MCQ 6 key B");
fact("c07-check", /^ROC-AUC rewards/.test(ans("c07-check")), "MCQ 9 key A");
fact("c12-check", /^Cheap classical/.test(ans("c12-check")), "MCQ 15 key C");
fact("c11-check", /^Train\/val leak/.test(ans("c11-check")), "L12 MCQ 9 key C");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "class imbalance": /class imbalance|\bimbalance\w*/i, "small data": /small data/i, "occlusion": /occlu\w*/i, "distribution shift": /distribution shift|\bshift\b/i,
  "minority class": /minority/i, "oversampling": /oversampl\w*/i, "undersampling": /undersampl\w*/i, "class-balanced sampling": /class-balanced/i,
  "class weighting": /class weight\w*/i, "focal loss": /\bfocal\b/i, "modulating factor": /modulating/i, "threshold moving": /threshold moving/i,
  "PR-AUC": /PR-AUC/, "foundation-model fallback": /foundation-model|fallback/i, "cross-validation": /cross-validat\w*|k-fold/i,
  "geometric augmentation": /geometric/i, "photometric augmentation": /photometric/i, "random erasing": /random erasing|cutout/i, "mixup": /\bmixup\b|CutMix/i,
  "augment-train-only rule": /augment-train-only/i, "domain-valid augmentation": /domain-valid/i, "Soft-NMS": /Soft-NMS/,
  "classical front-end": /front-end/i, "domain adaptation": /domain adaptation/i, "hybrid pipeline": /\bhybrid\b/i,
};
const ABBR = {
  "CLAHE": [/\bCLAHE\b/, /contrast-limited adaptive histogram equalization/i], "NMS": [/\bNMS\b/, /non-maximum suppression/i], "IoU": [/\bIoU\b/, /intersection over union/i],
  "ROC-AUC": [/ROC-AUC/, /receiver operating characteristic/i], "CLIP": [/\bCLIP\b/, /Contrastive Language/], "SAM": [/\bSAM\b/, /Segment Anything Model/],
  "HSV": [/\bHSV\b/, /hue, saturation, value/i], "YOLO": [/\bYOLO\b/, /You Only Look Once/],
};
const EXEMPT = {};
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
const CHECK_SRC = /^(Contest [12]( Q\d+| \()|Mid-sem Q\d+|Portal|L1[0-3] (worksheet MCQ|Practice|Self-check))/;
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
fact("exam-card", scenes.at(-1).kind === "exam" && /Contest 1/.test(allText(scenes.at(-1))), "walk ends with the exam card");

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
console.log(`(b) facts recomputed: ${facts} (900:100 → ${w(1000,2,900).toFixed(3)}/${w(1000,2,100).toFixed(3)}; Q33 → ${w(1000,2,800)}/${w(1000,2,200)}; focal 0.9/0.5/0.2 → ${fac(0.9).toFixed(2)}/${fac(0.5).toFixed(2)}/${fac(0.2).toFixed(2)}; thr 0.44 → R ${b.R} P ${b.P})`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
