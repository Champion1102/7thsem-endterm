// Verifies lessons/cv-02-colour-contrast/walk.json (walkthrough v2, CV block 02, L2 · Colour spaces and contrast).
//   node lessons/cv-02-colour-contrast/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy), so nothing
//     overlaps, leaves the stage or outgrows its box; no arrow touches a hidden element; tables fit at >= 24 px;
// (b) every fact is recomputed: the RGB rule table, RGB → HSV (OpenCV H = degrees ÷ 2), the RGB
//     brightening ratio, the 4×4 histogram bar by bar, the CDF equalization mapping (equal to
//     cv2.equalizeHist), the clip-and-spread arithmetic, the typed answer and every check key;
// (c) text lint of spec §3–§4 and the CV walk brief: no term before its Name-it scene, every
//     abbreviation spelled out in the scene where it first appears, word budgets, marks, scene
//     order, the share of checks, [[exam]] only in exam scenes, check sources, the links and the final recap.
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
  const r = parseWalk(raw, "cv-02-colour-contrast");
  walk = r.walk;
  for (const w of r.lint.warnings) err("schema", w); // treat engine lint warnings as errors here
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
const fmt = (n) => n.toLocaleString("en-US");

// --- RGB → HSV (OpenCV convention: H = degrees ÷ 2, S and V on 0–255) ---
function hsv(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) { if (mx === r) h = 60 * (((g - b) / d) % 6); else if (mx === g) h = 60 * ((b - r) / d + 2); else h = 60 * ((r - g) / d + 4); }
  if (h < 0) h += 360;
  return { H: Math.round(h / 2), S: mx ? Math.round((255 * d) / mx) : 0, V: mx };
}
const cellSets = (sid) => Object.fromEntries(sceneById[sid].reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set").map((m) => [m.id, m.text]));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// c01-build: the worksheet's RGB rule
const rule = (r, g, b) => r > 200 && g < 50 && b < 50;
{
  const s = cellSets("c01-build");
  for (const [head, px] of [["bright red", [255, 0, 0]], ["shaded red", [120, 0, 0]]]) {
    fact("c01-build", s[`${head}:R`] === String(px[0]) && s[`${head}:G`] === String(px[1]) && s[`${head}:B`] === String(px[2]), `${head} RGB`);
    fact("c01-build", s[`${head}:rule?`] === (rule(...px) ? "YES" : "NO"), `${head} rule result`);
  }
}
// c02-build1: sun / shade as which colour, vivid, bright
{
  const sun = hsv(255, 0, 0), shade = hsv(120, 0, 0);
  fact("c02-build1", sun.H === 0 && sun.S === 255 && sun.V === 255, "sun HSV");
  fact("c02-build1", shade.H === 0 && shade.S === 255 && shade.V === 120, "shade HSV");
  const items = Object.fromEntries(sceneById["c02-build1"].stage.items.map((e) => [e.id, e.text]));
  fact("c02-build1", items.s3 === String(sun.V) && items.d3 === String(shade.V) && items.d2 === String(shade.S), "stage values");
}
// c02-build2: angles and OpenCV halves
{
  const ang = { red: hsv(255, 0, 0).H, yel: hsv(255, 255, 0).H, grn: hsv(0, 255, 0).H, blu: hsv(0, 0, 255).H };
  fact("c02-build2", eq(ang, { red: 0, yel: 30, grn: 60, blu: 120 }), `OpenCV hues ${JSON.stringify(ang)}`);
  const s = cellSets("c02-build2");
  fact("c02-build2", s.red === `red ${ang.red}` && s.yel === `yellow ${ang.yel}` && s.grn === `green ${ang.grn}` && s.blu === `blue ${ang.blu}`, "halved labels");
  shows("c02-build2", "0 to 179");
  for (const sid of ["c03-name", "c15-recap1"]) shows(sid, "0–179");
  shows("c03-name", `red ${ang.red} · yellow ${ang.yel} · green ${ang.grn} · blue ${ang.blu}`);
  fact("c03-watch", 20 / 2 === 10, "20° → H 10"); shows("c03-watch", "H < 10");
}
// c03-build: HSV table
{
  const s = cellSets("c03-build");
  for (const [head, px, hue] of [["red, sun", [255, 0, 0], 0], ["red, shade", [120, 0, 0], 0], ["green, noon", [0, 255, 0], 60], ["green, dawn", [0, 90, 0], 60]]) {
    const v = hsv(...px);
    fact("c03-build", s[`${head}:H`] === String(v.H) && s[`${head}:S`] === String(v.S) && s[`${head}:V`] === String(v.V), `${head}: ${JSON.stringify(v)}`);
    fact("c03-build", Math.abs(v.H - hue) <= 5 && s[`${head}:rule?`] === "YES", `${head} H rule`);
  }
}
// c04-why: brightening in RGB shifts the ratio
{
  const px = [200, 120, 60], up = px.map((c) => Math.min(255, c + 60));
  fact("c04-why", eq(up, [255, 180, 120]), `+60 → ${up}`);
  const r1 = (px[0] / px[1]).toFixed(2), r2 = (up[0] / up[1]).toFixed(2);
  fact("c04-why", r1 === "1.67" && r2 === "1.42", `ratios ${r1} ${r2}`);
  shows("c04-why", `200 ÷ 120 = ${r1}`); shows("c04-why", `255 ÷ 180 = ${r2}`);
  // fundus check wrong reason: 200÷120 vs 250÷170
  fact("c13-check", (200 / 120).toFixed(3) !== (250 / 170).toFixed(3), "ratios differ");
}
// c05: histogram of the 4×4 patch
const PATCH = [[110, 120, 105, 115], [100, 130, 110, 120], [115, 105, 125, 100], [120, 110, 115, 130]];
const VALS = [...new Set(PATCH.flat())].sort((a, b) => a - b);
const hist = (rows) => VALS.map((v) => PATCH.slice(0, rows).flat().filter((x) => x === v).length);
const BAR = (n) => (n ? "■".repeat(n) + " " + n : "0");
{
  fact("c05", eq(VALS, [100, 105, 110, 115, 120, 125, 130]), "values");
  const items = Object.fromEntries(sceneById["c05-build"].stage.items.map((e) => [e.id, e.text]));
  fact("c05-build", eq(PATCH.flat().map(String), ["p00", "p01", "p02", "p03", "p10", "p11", "p12", "p13", "p20", "p21", "p22", "p23", "p30", "p31", "p32", "p33"].map((k) => items[k])), "patch on stage = worksheet patch");
  const rv = sceneById["c05-build"].reveals;
  [1, 2, 4].forEach((rows, ri) => {
    const sets = Object.fromEntries((rv[ri].moves ?? []).filter((m) => m.do === "set").map((m) => [m.id, m.text]));
    VALS.forEach((v, i) => fact("c05-build", sets[`bar${v}`] === BAR(hist(rows)[i]), `bar ${v} after ${rows} rows`));
  });
  const full = hist(4);
  fact("c05-build", eq(full, [2, 2, 3, 3, 3, 1, 2]) && full.reduce((a, b) => a + b) === 16, `counts ${full}`);
  fact("c05-build", Math.min(...PATCH.flat()) === 100 && Math.max(...PATCH.flat()) === 130 && 130 - 100 + 1 === 31, "range and 31 levels");
  shows("c05-build", "31 of the 256 levels");
  fact("c06-why", 180 - 140 + 1 === 41, "41 levels"); shows("c06-why", "41 of 256");
  shows("c05-watch", "0 to 139"); shows("c05-watch", "181 to 255");
}
// c07: CDF mapping (the cv2.equalizeHist formula), checked against OpenCV's output in the scratchpad
const CDF = []; hist(4).reduce((a, c, i) => (CDF[i] = a + c), 0);
const N = 16, CMIN = CDF[0];
const mapv = (i) => Math.round(((CDF[i] - CMIN) / (N - CMIN)) * 255);
const OPENCV = [0, 36, 91, 146, 200, 219, 255]; // cv2.equalizeHist on the patch (scratchpad nums.py)
{
  fact("c07", eq(CDF, [2, 4, 7, 10, 13, 14, 16]), `CDF ${CDF}`);
  fact("c07", eq(VALS.map((_, i) => mapv(i)), OPENCV), `mapping ${VALS.map((_, i) => mapv(i))}`);
  const s = cellSets("c07-build1");
  VALS.forEach((v, i) => {
    fact("c07-build1", s[`${v}:count`] === String(hist(4)[i]), `count ${v}`);
    fact("c07-build1", s[`${v}:running total`] === String(CDF[i]), `CDF ${v}`);
    fact("c07-build1", s[`${v}:new value`] === String(mapv(i)), `new ${v}`);
  });
  shows("c07-build1", `0, 36, 91, 146, 200, 219, 255`);
  const i110 = VALS.indexOf(110), r = (CDF[i110] - CMIN) / (N - CMIN);
  fact("c07-build2", CDF[i110] === 7 && r.toFixed(3) === "0.357" && (r * 255).toFixed(2) === "91.07" && mapv(i110) === 91, "110 → 91");
  shows("c07-build2", "2 + 2 + 3 = 7"); shows("c07-build2", "5 ÷ 14 = 0.357"); shows("c07-build2", "91.07 → 91");
  const i115 = VALS.indexOf(115);
  const ck = sceneById["c07-check"].check;
  fact("c07-check", ck.answer === String(mapv(i115)), `typed answer ${ck.answer} vs ${mapv(i115)}`);
  fact("c07-check", Math.floor(((CDF[i115] - CMIN) / (N - CMIN)) * 255) === 145, "145 = truncation");
  fact("c07-check", Math.round((CDF[i115] / 14) * 255) === 182 && Math.round((CDF[i115] / 16) * 255) === 159, "wrong 182, 159");
  fact("c07-check", Object.keys(ck.wrong).every((k) => k !== ck.answer), "wrong keys differ from the answer");
  shows("c07-check", "2 + 2 + 3 + 3 = 10"); shows("c07-check", "145.7");
  shows("c07-exam", "110→91");
}
// c10: clip and redistribute
{
  const bins = [1, 8, 2, 1], cap = 4;
  const excess = bins.reduce((a, b) => a + Math.max(0, b - cap), 0);
  const out = bins.map((b) => Math.min(b, cap) + excess / bins.length);
  fact("c10-build", excess === 4 && eq(out, [2, 5, 3, 2]), `clip → ${out}`);
  fact("c10-build", out.reduce((a, b) => a + b) === bins.reduce((a, b) => a + b) && out.reduce((a, b) => a + b) === 12, "total kept");
  const s = cellSets("c10-build");
  fact("c10-build", s.cb0 === BAR(out[0]) && s.cb1 === BAR(out[1]) && s.cb2 === BAR(out[2]) && s.cb3 === BAR(out[3]), "bars after spread");
  const items = Object.fromEntries(sceneById["c10-build"].stage.items.map((e) => [e.id, e.text]));
  fact("c10-build", bins.every((b, i) => items[`cb${i}`] === BAR(b)), "starting bars");
  shows("c10-build", "excess 8 − 4 = 4"); shows("c10-build", "total still 12");
}
// check answers (keys from the portal / the worksheet MCQ CSV)
{
  const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
  fact("c02-check", ans("c02-check") === "H (Hue)", "Mid-sem Q4 key H");
  fact("c03-check", /threshold the H channel/.test(ans("c03-check")), "MCQ 9 key");
  fact("c04-check", /^Equal numeric differences/.test(ans("c04-check")), "MCQ 12 key");
  fact("c01-check", /mixes colour and brightness/.test(ans("c01-check")), "MCQ 1 key");
  fact("c06-check", /140\) map near 0/.test(ans("c06-check")), "MCQ 10 key");
  fact("c08-check", /dominant sky pixels/.test(ans("c08-check")), "MCQ 4 key");
  fact("c10-check", /equalizes each tile locally/.test(ans("c10-check")), "MCQ 5 key");
  fact("c11-check", /More contrast, but more noise/.test(ans("c11-check")), "Mid-sem Q17 key");
  fact("c12-check", /L channel after converting BGR → LAB/.test(ans("c12-check")), "Mid-sem Q11 key");
  fact("c13-check", /^Approach B is correct/.test(ans("c13-check")), "MCQ 6 key");
  fact("c14-check", /LAB, apply CLAHE to the L channel/.test(ans("c14-check")), "Contest 1 / MCQ 7 key");
  // typed check: no highlight may contain the answer
  const tc = sceneById["c07-check"];
  fact("c07-check", !tc.reveals.some((r) => /==|\+\+|!!/.test(r.text) && r.text.includes(tc.check.answer)), "no highlight with the typed answer");
}
// the decide table rows match the worksheet's DECIDE choices
{
  const t = tables.decide;
  fact("c13-build", eq(t.rows.map((r) => r.cells[0]), ["HSV, threshold H", "LAB, enhance L", "global equalize", "CLAHE on L"]), "DECIDE choices");
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "colour space": /\bcolou?r spaces?\b/i,
  "HSV": /\bHSV\b/,
  "LAB": /\bLAB\b/,
  "perceptually uniform": /perceptually uniform/i,
  "histogram": /\bhistograms?\b/i,
  "histogram equalization": /\bequaliz\w*/i,
  "CDF": /\bCDF\b/,
  "tile": /\btiles?\b/i,
  "adaptive": /\badaptive\b/i,
  "clipLimit": /\bclipLimit\b/,
  "CLAHE": /\bCLAHE\b/,
  "tileGridSize": /\btileGridSize\b/,
};
// abbreviations: the first scene that uses one (outside check options and wrong-option notes) must spell it out
const ABBR = {
  "RGB": [/\bRGB\b/, /red, green, blue/i], "BGR": [/\bBGR\b/, /blue, green, red/i],
  "OpenCV": [/\bOpenCV\b/, /Open Source Computer Vision/i], "HSV": [/\bHSV\b/, /hue, saturation, value/i],
  "LAB": [/\bLAB\b/, /lightness/i], "CDF": [/\bCDF\b/, /cumulative distribution function/i],
  "CLAHE": [/\bCLAHE\b/, /Contrast Limited Adaptive Histogram Equalization/i], "YOLO": [/\bYOLO\b/, /You Only Look Once/i],
  "CCTV": [/\bCCTV\b/, /closed-circuit television/i], "MCQ": [/\bMCQs?\b/, /multiple-choice question/i],
  "CV": [/\bCV\b/, /computer vision/i],
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !ABBR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(ABBR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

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

for (const [ab, [use, full]] of Object.entries(ABBR)) {
  const first = scenes.find((s) => use.test(lintText(s)));
  if (!first) { err("abbr", `${ab} never used`); continue; }
  if (!full.test(lintText(first))) err(first.id, `first use of ${ab} without its full form`);
}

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
    if (s.check.options) { if (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1) err(s.id, "every wrong option needs a reason"); }
    else if (!s.check.wrong || !Object.keys(s.check.wrong).length) err(s.id, "a typed check needs reasons for likely wrong answers");
    if (!/^(Mid-sem|Contest|Portal|L2 worksheet)/.test(s.source ?? "")) err(s.id, "a check must be a real portal question or worksheet item");
    if (/^(Mid-sem|Contest)/.test(s.source ?? "") && s.check.options && !/options rebuilt|wording from/.test(s.source)) err(s.id, "portal stems have no option text: say \"options rebuilt\"");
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
console.log(`(b) facts recomputed: ${facts} (CDF ${CDF.join(",")} → ${VALS.map((_, i) => mapv(i)).join(",")}; clip [1,8,2,1] → [2,5,3,2])`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
