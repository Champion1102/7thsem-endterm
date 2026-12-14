// Verifies lessons/cv-03-pixels-shapes/walk.json (walkthrough v2, Computer Vision block 03, L3 · From pixels to shapes).
//   node lessons/cv-03-pixels-shapes/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy), so nothing
//     overlaps, leaves the stage or outgrows its box, and no arrow touches a hidden element; tables fit at >= 24 px;
// (b) every fact is recomputed with small simulators written here (independent of build_walk.mjs):
//     thresholding, erosion / dilation / opening / closing with zero padding (grids read back from the
//     simulated stage after each reveal), the contour area filters, Sobel-x, the gradient row and NMS,
//     hysteresis, and every check answer;
// (c) text lint of spec §3–§4 and the CV walk brief: no term before its Name-it scene, every abbreviation
//     spelled out in the scene where it first appears, word budgets, marks, scene order, the share of checks,
//     [[exam]] only in exam scenes, real-question checks, the links and the final recap.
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
  const r = parseWalk(raw, "cv-03-pixels-shapes");
  walk = r.walk;
  for (const w of r.lint.warnings) err("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 6 || walk.concepts.length > 16) err("walk", `${walk.concepts.length} concepts; 6–16 allowed`);
if (scenes.length < 40 || scenes.length > 110) err("walk", `${scenes.length} scenes; 40–110 wanted`);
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

/** scene id -> array (one per reveal, after it) of Map(id -> text) of every element */
const textStates = {};
let simulated = 0;
const MIN_FONT = 24;
for (const s of scenes) {
  const st = s.stage;
  if (st.kind === "table") {
    const fit = fitTable(tables[st.ref], { reason: st.reason !== undefined });
    if (fit.mode === "fit") {
      if (fit.overflow) err(s.id, `table ${st.ref} overflows the stage`);
      if (fit.font < MIN_FONT) err(s.id, `table ${st.ref} fits only at ${fit.font} px (< ${MIN_FONT})`);
    }
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const orig = new Map(st.items.map((el) => [el.id, el]));
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
  const arrows = [];
  textStates[s.id] = [];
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
    for (const [a, b] of arrows) for (const id of [a, b]) if (!els.get(id)?.visible) err(s.id, `${label}: arrow ${a}→${b} touches hidden ${id}`);
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) { if (els.has(id)) els.get(id).visible = true; }
      if (m.do === "hide") for (const id of m.ids) { if (els.has(id)) els.get(id).visible = false; }
      if (m.do === "set") { if (els.has(m.id)) els.get(m.id).text = m.text; else err(s.id, `set on unknown ${m.id}`); }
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
      if (["push", "pop", "group"].includes(m.do)) err(s.id, `${m.do} is not simulated by this verifier`);
    }
    check(`after reveal ${ri + 1}`);
    textStates[s.id].push(new Map([...els.values()].map((e) => [e.id, { text: e.text, visible: e.visible }])));
  });
  simulated++;
}

// =====================================================================
// (b) FACTS (independent simulators)
// =====================================================================
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells])); }
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const after = (sid, ri) => textStates[sid][ri];
const readGrid = (sid, ri, p, n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(after(sid, ri).get(`${p}-${i}-${j}`).text)));
const startGrid = (sid, p, n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(sceneById[sid].stage.items.find((e) => e.id === `${p}-${i}-${j}`).text)));

// thresholding (worksheet rule: >= T → 255)
const thresh = (row, T) => row.map((v) => (v >= T ? 255 : 0));
const ROW = [60, 130, 200, 90, 140, 255, 40];
fact("thr", eq(thresh(ROW, 128), [0, 255, 255, 0, 255, 255, 0]), "T=128 row (worksheet table)");
fact("c01-build1", eq(ROW.map((_, i) => after("c01-build1", 2).get(`o${i}`).text), thresh(ROW, 128).map(String)), "stage output row at T = 128");
fact("c01-build2", eq(ROW.map((_, i) => after("c01-build2", 1).get(`o${i}`).text), thresh(ROW, 30).map(String)), "stage output row at T = 30");
fact("c01-build2", thresh(ROW, 30).every((v) => v === 255), "T = 30 is all white");
const P1 = [70, 200, 110, 255, 40, 150];
const c01 = sceneById["c01-check"].check;
fact("c01-check", c01.options[c01.answer] === `[${thresh(P1, 120).join(", ")}]`, "P1 answer");

// Otsu on two humps (50, 200): T in the valley. Recompute with Otsu's between-class variance on a
// deterministic histogram of two triangular humps (spread 30), and check it lands in 110–140.
{
  const h = Array(256).fill(0);
  for (const c of [50, 200]) for (let d = -30; d <= 30; d++) h[c + d] += 31 - Math.abs(d);
  const N = h.reduce((a, b) => a + b, 0);
  let best = 0, bestT = 0;
  for (let T = 1; T < 256; T++) {
    let w0 = 0, s0 = 0, s1 = 0;
    for (let i = 0; i < 256; i++) { if (i < T) { w0 += h[i]; s0 += i * h[i]; } else s1 += i * h[i]; }
    const w1 = N - w0; if (!w0 || !w1) continue;
    const v = (w0 / N) * (w1 / N) * (s0 / w0 - s1 / w1) ** 2;
    if (v > best + 1e-9) { best = v; bestT = T; }
  }
  // the variance is flat across the empty valley; every T there is optimal, and the valley centre is 125
  fact("otsu", bestT > 80 && bestT <= 170, `Otsu T ${bestT} not in the valley`);
  shows("c02-build", "T ≈ 125"); shows("c02-check", "about 125");
}
// adaptive example: one T = 115 fails both halves, local 55 and 175 separate ink from paper
{
  const L = { paper: 80, ink: 30 }, Rr = { paper: 200, ink: 150 };
  fact("c03-build", thresh([L.paper, L.ink], 115).every((v) => v === 0) && thresh([Rr.paper, Rr.ink], 115).every((v) => v === 255), "T=115 all black / all white");
  fact("c03-build", eq(thresh([L.paper, L.ink], 55), [255, 0]) && eq(thresh([Rr.paper, Rr.ink], 175), [255, 0]), "local T separates");
}

// morphology with a 3×3 structuring element and zeros outside the grid
const erode = (M) => M.map((r, i) => r.map((_, j) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((M[i + a]?.[j + b] ?? 0) !== 1) return 0; return 1; }));
const dilate = (M) => M.map((r, i) => r.map((_, j) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((M[i + a]?.[j + b] ?? 0) === 1) return 1; return 0; }));
const ones = (M) => M.flat().filter((v) => v === 1).length;
// OpenCV results (scratchpad l3.py / ord.py), written out by hand
const OCV = {
  OPEN7_E: [[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,1,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],
  OPEN7_O: [[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,1,1,1,0],[0,0,0,1,1,1,0],[0,0,0,1,1,1,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],
  CLOSE7_D: [[0,0,0,0,0,0,0],[0,1,1,1,1,1,0],[0,1,1,1,1,1,0],[0,1,1,1,1,1,0],[0,1,1,1,1,1,0],[0,1,1,1,1,1,0],[0,0,0,0,0,0,0]],
  CLOSE7_C: [[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,1,1,1,0,0],[0,0,1,1,1,0,0],[0,0,1,1,1,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],
  MERGE7_C: [[0,0,0,0,0,0,0],[0,0,1,0,0,0,0],[0,0,1,1,1,0,0],[0,0,1,1,1,0,0],[0,0,1,1,1,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],
};
// lone speck
{
  const S3 = startGrid("c04-build1", "a", 3);
  fact("c04-build1", ones(S3) === 1 && S3[1][1] === 1, "lone speck start");
  fact("c04-build1", eq(readGrid("c04-build1", 2, "a", 3), erode(S3)) && ones(erode(S3)) === 0, "erosion of a lone speck → all 0");
  fact("c04-build2", eq(readGrid("c04-build2", 2, "b", 3), dilate(startGrid("c04-build2", "b", 3))) && ones(dilate(S3)) === 9, "dilation of a lone pixel → all 9");
  fact("c04-check", sceneById["c04-check"].check.answer === String(ones(dilate(S3))), "typed answer 9");
}
// opening
{
  const O = startGrid("c04-build3", "g", 7);
  fact("c04-build3", eq(readGrid("c04-build3", 1, "g", 7), erode(O)) && eq(erode(O), OCV.OPEN7_E), "erosion of block + speck");
  const O2 = startGrid("c05-build", "g", 7);
  fact("c05-build", eq(O, O2), "c05 starts from the same 7×7");
  fact("c05-build", eq(readGrid("c05-build", 1, "g", 7), erode(O2)), "after erode");
  fact("c05-build", eq(readGrid("c05-build", 2, "g", 7), dilate(erode(O2))) && eq(dilate(erode(O2)), OCV.OPEN7_O), "after dilate = opening");
  fact("c05-build", ones(dilate(erode(O2))) === 9 && O2[0][0] === 1 && dilate(erode(O2))[0][0] === 0, "speck gone, 3×3 kept");
  fact("c05-why", eq(startGrid("c05-why", "g", 7), erode(O)), "c05-why shows the eroded grid");
}
// closing
{
  const Cm = startGrid("c06-build", "g", 7);
  fact("c06-build", Cm[3][3] === 0 && ones(Cm) === 8, "block with a hole");
  fact("c06-build", eq(readGrid("c06-build", 0, "g", 7), dilate(Cm)) && eq(dilate(Cm), OCV.CLOSE7_D) && ones(dilate(Cm)) === 25, "dilate → 5×5");
  fact("c06-build", eq(readGrid("c06-build", 1, "g", 7), erode(dilate(Cm))) && eq(erode(dilate(Cm)), OCV.CLOSE7_C) && ones(erode(dilate(Cm))) === 9, "erode → solid 3×3");
}
// closing first merges a speck
{
  const M = startGrid("c07-build2", "g", 7);
  fact("c07-build2", eq(readGrid("c07-build2", 1, "g", 7), erode(dilate(M))) && eq(erode(dilate(M)), OCV.MERGE7_C), "closing glues the speck on");
  fact("c07-build2", erode(dilate(M))[1][2] === 1 && erode(dilate(M))[2][2] === 1, "bump is connected to the object");
}
// P2 official grids (conceptual): opening removes the speck only, closing fills the hole only
{
  const P2 = startGrid("c07-build", "p", 5), Po = readGrid("c07-build", 1, "o", 5), Pc = readGrid("c07-build", 2, "c", 5);
  fact("c07-build", eq(P2, [[1,0,0,0,0],[0,0,1,1,1],[0,0,1,0,1],[0,0,1,1,1],[0,0,0,0,0]]), "P2 original (worksheet)");
  fact("c07-build", Po[0][0] === 0 && Po[2][3] === 0 && ones(Po) === ones(P2) - 1, "official opening: speck gone, hole kept");
  fact("c07-build", Pc[0][0] === 1 && Pc[2][3] === 1 && ones(Pc) === ones(P2) + 1, "official closing: hole filled, speck kept");
  // the study note: strict computation erases the thin block
  fact("c07-watch", ones(dilate(erode(P2))) === 0, "strict opening of P2 is empty (study note)");
}
// contours
{
  const A = [950, 1020, 30], P3 = [920, 1050, 25, 980, 12, 1100];
  fact("c08-build1", after("c08-build1", 2).get("cnt").text === `count = ${A.filter((a) => a > 100).length}`, "count = 2");
  fact("c08-build2", after("c08-build2", 2).get("cnt").text === `count = ${P3.filter((a) => a > 100).length}`, "P3 count = 4");
  const vis = [...after("c08-build2", 2).entries()].filter(([id, v]) => /^p\d$/.test(id) && v.visible).map(([, v]) => Number(v.text));
  fact("c08-build2", eq(vis, P3.filter((a) => a > 100)), "kept chips = areas > 100");
  const c = sceneById["c08-check"].check;
  fact("c08-check", c.options[c.answer].startsWith(`${P3.filter((a) => a > 100).length} kept`), "P3 MCQ key");
  fact("c08-watch", !(100 > 100), "exactly 100 fails > 100");
}
// Sobel-x
{
  const P = [[10, 10, 200], [10, 10, 200], [10, 10, 200]], K = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
  const prods = P.map((r, i) => r.map((v, j) => v * K[i][j]));
  const gx = prods.flat().reduce((a, b) => a + b, 0);
  const fmt = (v) => (v < 0 ? `−${-v}` : String(v));
  fact("c09-build", eq([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => after("c09-build", 3).get(`r${i}${j}`).text)), prods.flat().map(fmt)), "products cell by cell");
  fact("c09-build", gx === 760 && after("c09-build", 3).get("sum").text === `800 − 40 = ${gx}`, "gx = 760");
  fact("c09-check", sceneById["c09-check"].check.answer === String(gx), "typed gx");
  const flat = [[10, 10, 10], [10, 10, 10], [10, 10, 10]].flat().reduce((a, v, i) => a + v * K.flat()[i], 0);
  fact("c09-build", flat === 0, "flat patch gives 0");
}
// gradient row and NMS
{
  const row = [20, 20, 30, 80, 160, 200, 210, 210];
  const g = row.slice(1, -1).map((_, i) => row[i + 2] - row[i]);
  fact("nms", eq(g, [10, 60, 130, 120, 50, 10]), `gradients ${g}`);
  const nms = g.map((v, i) => (v > (g[i - 1] ?? -Infinity) && v > (g[i + 1] ?? -Infinity) ? v : 0));
  fact("c10-build2", eq(g.map((_, i) => after("c10-build2", 1).get(`g${i + 1}`).text), g.map(String)), "gradient chips");
  fact("c10-build2", eq(g.map((_, i) => after("c10-build2", 2).get(`n${i + 1}`).text), nms.map(String)), "NMS chips");
  fact("c10-build2", nms.filter(Boolean).length === 1 && nms.includes(130), "only 130 survives");
}
// hysteresis: chain connected left-right; lone and low are isolated
{
  const t1 = 50, t2 = 100, chain = [140, 80, 70, 120], lone = 75, low = 30;
  const strong = (v) => v > t2, weak = (v) => v >= t1 && v <= t2;
  // flood from strong pixels along the chain
  const keep = chain.map(strong);
  let changed = true;
  while (changed) { changed = false; chain.forEach((v, i) => { if (!keep[i] && weak(v) && (keep[i - 1] || keep[i + 1])) { keep[i] = true; changed = true; } }); }
  fact("c11-build", keep.every(Boolean), "whole chain kept");
  fact("c11-build", weak(lone) && !strong(lone) && low < t1, "lone is weak but isolated; 30 below t1");
  const st4 = after("c11-build", 3);
  fact("c11-build", !st4.get("lone").visible && !st4.get("low").visible && chain.every((_, i) => st4.get(`h${i}`).visible), "stage: lone and low dropped, chain kept");
  shows("c11-build", "kept: 140 80 70 120");
}

// check answers (keys from the portal or the worksheet MCQ bank)
const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
fact("c02-check", ans("c02-check").startsWith("Otsu"), "L3 MCQ 2 key");
fact("c03-check", /lighting changes strongly/.test(ans("c03-check")), "Mid-sem Q6 key");
fact("c05-check", ans("c05-check").startsWith("Opening"), "Mid-sem Q12 key");
fact("c06-check", ans("c06-check").startsWith("Closing"), "L3 MCQ 13 key");
fact("c07-check", ans("c07-check").startsWith("Closing first would expand"), "L3 MCQ 6 key");
fact("c10-check", /thins each band/.test(ans("c10-check")), "L3 MCQ 7 key");
fact("c11-check", /connected to a strong edge/.test(ans("c11-check")), "L3 MCQ 10 key");
fact("c12-check", ans("c12-check") === "Non-maximum suppression", "Mid-sem Q3 key");
fact("c13-check", ans("c13-check").startsWith("CLAHE"), "L3 MCQ 8 key");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "threshold": /\bthreshold\w*/i,
  "binary mask": /\bmasks?\b/i,
  "Otsu's method": /\bOtsu/i,
  "bimodal": /\bbimodal\b/i,
  "adaptive thresholding": /\badaptive\b/i,
  "morphology": /\bmorpholog\w*/i,
  "structuring element": /\bstructuring element/i,
  "erosion": /\berosion\b|\berod\w*/i,
  "dilation": /\bdilat\w*/i,
  "opening": /\bopening\b/i,
  "closing": /\bclosing\b/i,
  "contour": /\bcontours?\b/i,
  "edge": /\bedges?\b/i,
  "gradient": /\bgradients?\b/i,
  "Sobel": /\bSobel\b/i,
  "Canny": /\bCanny\b/i,
  "non-maximum suppression": /\bnon-max\w*|\bNMS\b/i,
  "hysteresis thresholding": /\bhysteresis\b/i,
};
// terms taught in earlier blocks: glossary entries without a lint pattern
const PRIOR = ["pixel", "histogram", "Gaussian blur", "kernel"];
const ABBR = {
  "OpenCV": [/\bOpenCV\b/, /Open Source Computer Vision/i],
  "CLAHE": [/\bCLAHE\b/, /contrast-limited adaptive histogram equalization/i],
  "NMS": [/\bNMS\b/, /non-maximum suppression/i],
  "MCQ": [/\bMCQs?\b/, /multiple-choice/i],
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !ABBR[k] && !PRIOR.includes(k)) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(ABBR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);
for (const [ab, [use, full]] of Object.entries(ABBR)) {
  const first = scenes.find((s) => use.test(allText(s)));
  if (!first) { err("abbr", `${ab} never used`); continue; }
  if (!full.test(allText(first))) err(first.id, `first use of ${ab} without its full form`);
}
// other abbreviations that must not appear without a full form
for (const s of scenes) for (const bad of [/\bHE\b/, /\bDL\b/, /\bpx\b/, /\bCNN\b/, /\bHSV\b/, /\bLAB\b/, /\bYOLO\b/])
  if (bad.test(allText(s))) err(s.id, `unexplained abbreviation ${bad}`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
const lintText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells])); }
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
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
const SRC_MCQ = /^(Mid-sem|Contest|Portal|L3 worksheet MCQ)/;
const SRC_TYPED = /^(Mid-sem|Contest|Portal|L3 worksheet MCQ|L3 Practice|L3 Part|new example)/;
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
    if (s.check.options) {
      if (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1) err(s.id, "every wrong option needs a reason");
      if (!SRC_MCQ.test(s.source ?? "")) err(s.id, "an MCQ check must be a real question (Mid-sem / Contest / Portal / L3 worksheet MCQ)");
    } else if (!SRC_TYPED.test(s.source ?? "")) err(s.id, "typed check needs a worksheet or new-example source");
    if (/Mid-sem|Contest/.test(s.source ?? "") && !/options rebuilt/.test(s.source)) err(s.id, "portal question without full options: source must say 'options rebuilt'");
  }
  const markTexts = [...s.reveals.map((r) => r.text), s.check?.prompt ?? ""].join("\n");
  const marks = [...markTexts.matchAll(MARK_RE)];
  if (marks.length > 5) err(s.id, `${marks.length} marked spans; max 5`);
  const exam = marks.filter((m) => m[5] !== undefined);
  if (exam.length && s.kind !== "exam") err(s.id, "[[exam]] marks are for exam scenes only");
  if (s.kind === "exam" && !exam.length) err(s.id, "exam scene has no [[exam]] line");
  if (s.check) {
    const a = s.check.options ? plain(s.check.options[s.check.answer]).trim() : String(s.check.answer);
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

// worksheet coverage: every self-check / reflect / practice item is cited by some scene source
const sources = scenes.map((s) => s.source ?? "").join("\n");
for (const id of ["Reflect R1", "Reflect R2", "Reflect R3", "Reflect R4", "Reflect R5", "Reflect R6", "Reflect R7",
  "Self-check S1", "Self-check S2", "Self-check S3", "Self-check S4", "Self-check S5", "Self-check S6", "Self-check S7",
  "Practice P1", "Practice P2", "Practice P3", "DECIDE", "Mid-sem Q3", "Mid-sem Q6", "Mid-sem Q12"]) {
  const short = id.replace(/^(Reflect|Self-check) /, "");
  if (!sources.includes(id) && !new RegExp(`\\b${short}\\b`).test(sources)) err("coverage", `${id} not cited by any scene`);
}

// links and the final recap
const wantLinks = ["/pdf/CV_Coding_Guide.pdf", "/pdf/CV_Syllabus_Exam_Guide.pdf", "/pdf/CV_Numericals_by_Pattern.pdf", "/pdf/CV_Practice_Bank.pdf"];
fact("links", eq((walk.links ?? []).map((l) => l.href), wantLinks), "links field");
const lastRecap = scenes.filter((s) => s.kind === "recap").at(-1);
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
console.log(`(b) facts recomputed: ${facts} (threshold rows, Otsu valley, 7 morphology grids, contours 2 and 4, Sobel 760, NMS → 130, hysteresis)`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations, worksheet coverage`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
