// Verifies lessons/cv-10-segmentation/walk.json (walkthrough v2, CV block 10, L10 · Labelling every pixel).
//   node lessons/cv-10-segmentation/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy), so nothing
//     overlaps, leaves the 1000×600 stage or outgrows its box, and no arrow touches a hidden element;
//     tables fit at >= 24 px;
// (b) every number recomputed: output shape, Dice and IoU from the drawn grids, the threshold, bilinear weights, closing on the 7×7 grid; every check answer;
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
  const r = parseWalk(raw, "cv-10-segmentation");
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
// output shape
fact("c01", 256 * 256 === 65536, "65,536"); shows("c01-build", "65,536"); shows("c01-build", "256 × 256 × 4");
fact("c01-check", ans("c01-check").startsWith("256 × 256 × 3"), "3 classes → ×3");
// grids: rebuild from the stage and recompute
const gridOf = (sid, pre) => { const it = sceneById[sid].stage.items; return [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => Number(it.find((e) => e.id === `${pre}${i}${j}`).text))); };
const metr = (G, P) => { let g = 0, p = 0, o = 0; G.forEach((r, i) => r.forEach((v, j) => { g += v; p += P[i][j]; o += v & P[i][j]; })); const u = g + p - o; return { g, p, o, u, iou: o / u, dice: (2 * o) / (g + p) }; };
const m1 = metr(gridOf("c09-build", "g"), gridOf("c09-build", "p"));
fact("c09", m1.g === 8 && m1.p === 8 && m1.o === 6 && m1.u === 10, `worked counts ${JSON.stringify(m1)}`);
fact("c09", m1.iou.toFixed(2) === "0.60" && m1.dice.toFixed(2) === "0.75", "IoU 0.60, Dice 0.75");
shows("c09-build", "|G| = 8 · |P| = 8"); shows("c09-build", "overlap = 2 + 4 = 6"); shows("c09-build", "union = 8 + 8 − 6 = 10");
shows("c09-build2", "6 ÷ 10 = 0.60"); shows("c09-build2", "12 ÷ 16 = 0.75");
fact("c09-name", (2 * 0.6 / 1.6).toFixed(2) === "0.75", "relation check"); shows("c09-name", "1.20 / 1.60 = 0.75");
// overlap grid set moves equal the true overlap
const ovSets = sceneById["c09-build"].reveals[1].moves.filter((m) => m.do === "set").map((m) => m.text).join("");
const G = gridOf("c09-build", "g"), P = gridOf("c09-build", "p");
fact("c09-build", ovSets === G.flatMap((r, i) => r.map((v, j) => String(v & P[i][j]))).join(""), "overlap grid");
fact("c09-watch", (6 / 16).toFixed(3) === "0.375", "wrong union 16 → 0.375"); shows("c09-watch", "0.375");
const m2 = metr(gridOf("c09-b3", "g"), gridOf("c09-b3", "p"));
fact("c09-b3", m2.g === 5 && m2.p === 5 && m2.o === 4 && m2.u === 6, `P2 counts ${JSON.stringify(m2)}`);
fact("c09-b3", m2.iou.toFixed(3) === "0.667", "P2 IoU"); shows("c09-b3", "IoU = 0.667");
fact("c09-check", typedAnswerMatches(m2.dice.toFixed(2), sceneById["c09-check"].check.answer), `P2 Dice ${m2.dice}`);
for (const w of Object.keys(sceneById["c09-check"].check.wrong)) fact("c09-check", !typedAnswerMatches(w, sceneById["c09-check"].check.answer), `wrong ${w} accepted`);
fact("c09-check", (4 / 6).toFixed(2) === "0.67" && (4 / 10).toFixed(1) === "0.4", "P2 slips");
const D = (x) => (2 * x) / (1 + x);
fact("c10-check", ans("c10-check") === D(0.25).toFixed(2), `Mid-sem Q9 ${D(0.25)}`);
fact("c10-exam", D(0.8).toFixed(3) === "0.889", "0.8 → 0.889"); shows("c10-exam", "0.80 → 0.889");
fact("c09-exam", (12 / 18).toFixed(3) === "0.667" && 10 + 8 - 6 === 12 && 6 / 12 === 0.5, "S6"); shows("c09-exam", "12/18 = 0.667");
// threshold
const bs = sceneById["c08-build"].stage.items.filter((e) => /^b\d$/.test(e.id)).map((e) => e.text).join(", ");
fact("c08-build", bs === ["0.20", "0.70", "0.55", "0.40", "0.90"].map((p) => (Number(p) >= 0.5 ? "1" : "0")).join(", "), `threshold ${bs}`);
shows("c08-build", "Mask: 0, 1, 1, 0, 1");
// bilinear
const dx = 0.4, dy = 0.7, wts = [(1 - dx) * (1 - dy), dx * (1 - dy), (1 - dx) * dy, dx * dy];
fact("c07-build", wts.map((w) => w.toFixed(2)).join(" ") === "0.18 0.12 0.42 0.28", `weights ${wts}`);
const blend = wts[0] * 10 + wts[1] * 20 + wts[2] * 30 + wts[3] * 40;
fact("c07-build", blend.toFixed(1) === "28.0", `blend ${blend}`); shows("c07-build", "blend = 28.0"); shows("c07-build", "1.8 + 2.4 + 12.6 + 11.2 = 28.0");
fact("c07-build", (0.4 * 16).toFixed(1) === "6.4", "shift 6.4 px"); shows("c07-build", "6.4 pixels");
// closing on the 7×7 grid
const M0 = sceneById["c11-build"].stage.items.filter((e) => /^m\d\d$/.test(e.id));
const grid0 = Array.from({ length: 7 }, (_, i) => Array.from({ length: 7 }, (_, j) => Number(M0.find((e) => e.id === `m${i}${j}`).text)));
const morph = (g, f) => g.map((r, i) => r.map((_, j) => { const nb = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const v = g[i + a]?.[j + b]; nb.push(v === undefined ? (f === "min" ? 1 : 0) : v); } return f === "max" ? Math.max(...nb) : Math.min(...nb); }));
const dil = morph(grid0, "max"), ero = morph(dil, "min");
const setsIn = (ri) => sceneById["c11-build"].reveals[ri].moves.filter((m) => m.do === "set" && /^m\d\d$/.test(m.id)).map((m) => m.text).join("");
fact("c11-build", setsIn(0) === dil.flat().join(""), "dilate grid");
fact("c11-build", setsIn(1) === ero.flat().join(""), "erode grid");
fact("c11-build", grid0[3][3] === 0 && ero[3][3] === 1, "hole filled");
// check keys
fact("c02-check", /^Instance/.test(ans("c02-check")), "Contest 1 instance");
fact("c05-check", /concatenates/.test(ans("c05-check")), "Contest 1 concat");
fact("c07-check", /rounds/.test(ans("c07-check")), "Contest 1 RoIAlign");
fact("c04-check", /bottleneck alone/.test(ans("c04-check")), "MCQ 6 key B");
fact("c06-check", /mask head/.test(ans("c06-check")), "MCQ 4 key D");
fact("c08-check", /all pixels as background/.test(ans("c08-check")), "MCQ 5 key A");
fact("c12-check", /^Shredder/.test(ans("c12-check")), "MCQ 14 key D");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "segmentation": /segment\w*/i,
  "semantic segmentation": /\bsemantic\b/i,
  "instance segmentation": /\binstance\b/i,
  "panoptic segmentation": /\bpanoptic\b/i,
  "stuff": /\bstuff\b/i,
  "encoder": /\bencoders?\b/i,
  "decoder": /\bdecoders?\b/i,
  "bottleneck": /bottleneck/i,
  "transposed convolution": /transposed conv\w*/i,
  "skip connection": /\bskips?\b|skip connections?/i,
  "U-Net": /U-Net/,
  "Mask R-CNN": /Mask R-CNN/,
  "mask head": /mask heads?/i,
  "RoI": /\bRoIs?\b|region of interest/i,
  "RoIPool": /RoIPool/,
  "RoIAlign": /RoIAlign/,
  "bilinear interpolation": /bilinear interpolation/i,
  "mask thresholding": /mask thresholding/i,
  "IoU": /\bIoU\b|intersection over union/i,
  "Dice": /\bDice\b/,
  "mIoU": /\bmIoU\b/,
  "PQ": /\bPQ\b|Panoptic Quality/,
  "morphological closing": /\bclosing\b/i,
  "DETR": /\bDETR\b/,
  "set prediction": /set prediction/i,
  "Hungarian matching": /Hungarian/i,
};
const ABBR = {
  "CNN": [/\bCNNs?\b/, /convolutional neural network/i], "R-CNN": [/R-CNN/, /region-based convolutional neural network/i],
  "RPN": [/\bRPN\b/, /region proposal network/i], "FPN": [/\bFPN\b/, /feature pyramid network/i], "NMS": [/\bNMS\b/, /non-maximum suppression/i],
  "SIFT": [/\bSIFT\b/, /scale-invariant feature transform/i], "AP": [/\bAP\b/, /average precision/i],
  "RoI": [/\bRoI\b/, /region of interest/i], "IoU": [/\bIoU\b/, /intersection over union/i], "mIoU": [/\bmIoU\b/, /mean intersection over union/i],
  "PQ": [/\bPQ\b/, /Panoptic Quality/], "DETR": [/\bDETR\b/, /DEtection TRansformer/],
};
const EXEMPT = { "panoptic segmentation": /Panoptic Quality/g, "segmentation": /Segment Anything/g };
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
console.log(`(b) facts recomputed: ${facts} (worked IoU ${m1.iou.toFixed(2)} Dice ${m1.dice.toFixed(2)}; P2 IoU ${m2.iou.toFixed(3)} Dice ${m2.dice.toFixed(2)}; Mid-sem Q9 ${D(0.25).toFixed(2)}; bilinear ${blend.toFixed(1)})`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
