// Verifies lessons/cv-01-images-filters/walk.json (walkthrough v2, Computer Vision block 01, L1 · Images as numbers and filters).
//   node lessons/cv-01-images-filters/verify_walk.mjs
// Modelled on lessons/sd-08-caching/verify_walk.mjs.
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy, push, pop),
//     so nothing overlaps, leaves the stage or outgrows its box, no arrow touches a hidden element
//     (arrows stay drawn for the whole scene), and every stack fits its tray; tables fit at >= 24 px;
// (b) every fact is recomputed: image shapes and value counts, box / Gaussian / median / bilateral
//     results on every worksheet patch (and the sliding and padding examples), the sorted median
//     stack chip by chip, every check answer;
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
  const r = parseWalk(raw, "cv-01-images-filters");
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
if (scenes.length < 50 || scenes.length > 110) err("walk", `${scenes.length} scenes; 40–110 wanted`);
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
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const r1 = (x) => Math.round(x * 10) / 10;

// the worksheet patches, read back from the stage so the picture and the maths cannot drift apart
const gridOf = (sid, p, rows = 3, cols = 3) => {
  const items = Object.fromEntries(sceneById[sid].stage.items.map((e) => [e.id, e.text]));
  return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => Number(items[`${p}${r}${c}`])));
};
const flat = (g) => g.flat();
const sum = (a) => a.reduce((x, y) => x + y, 0);
const GK = [[1, 2, 1], [2, 4, 2], [1, 2, 1]];
const conv = (g, k) => sum(g.flatMap((row, r) => row.map((v, c) => v * k[r][c])));
const gauss = (g) => conv(g, GK) / 16;
const box = (g) => sum(flat(g)) / 9;
const sorted = (g) => [...flat(g)].sort((a, b) => a - b);
const median = (g) => sorted(g)[4];
// bilateral (worksheet idea): spatial Gaussian weights × a brightness weight exp(-(Δ²)/(2σc²)); σc small enough that 200 vs 30 ≈ 0
const bilateral = (g, sc = 30) => { let n = 0, d = 0; g.forEach((row, r) => row.forEach((v, c) => { const w = GK[r][c] * Math.exp(-((v - g[1][1]) ** 2) / (2 * sc * sc)); n += w * v; d += w; })); return n / d; };

// shapes and counts (Worksheet Part 1, R2; Mid-sem Q5)
fact("shape", 1080 * 1920 === 2073600 && 1080 * 1920 * 3 === 6220800, "1920×1080 counts");
fact("shape", 720 * 1280 * 3 === 2764800, "1280×720 count");
shows("c02-build2", `1080 × 1920 = ${fmt(1080 * 1920)} pixels`); shows("c02-build2", `× 3 = ${fmt(6220800)} numbers`);
shows("c02-watch", `720 × 1280 × 3 = ${fmt(2764800)}`); shows("c02-exam", fmt(6220800)); shows("c02-exam", fmt(2764800));
fact("bits", 2 ** 8 === 256, "2^8"); shows("c01-build2", "= 256");

// box kernel (Part 2) 450 / 9 = 50, rows 60 / 150 / 240
const B = gridOf("c04-build1", "p");
fact("c04-build1", sum(flat(B)) === 450 && box(B) === 50, "box 450 / 9 = 50");
B.forEach((row, i) => shows("c04-build1", `= ${sum(row)}`));
shows("c04-build1", `= ${sum(flat(B))}`); shows("c04-build1", `450 ÷ 9 = ${box(B)}`);
// sliding over the ramp: each 3×3 window average
const RAMP = gridOf("c04-build2", "im", 5, 5);
const slideSets = sceneById["c04-build2"].reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set");
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
  const win = [0, 1, 2].map((dr) => [0, 1, 2].map((dc) => RAMP[r + dr][c + dc]));
  fact("c04-build2", slideSets.find((m) => m.id === `o${r}${c}`)?.text === String(box(win)), `window ${r},${c} = ${box(win)}`);
}
// padding: corner window of the zero-padded box patch
const PAD = gridOf("c04-build3", "b", 5, 5);
const corner = [0, 1, 2].map((dr) => [0, 1, 2].map((dc) => PAD[dr][dc]));
fact("c04-build3", sum(flat(corner)) === 120 && r1(box(corner)) === 13.3, "corner 120 / 9 = 13.3");
fact("c04-build3", eq(PAD.slice(1, 4).map((r) => r.slice(1, 4)), B), "padded grid holds the box patch");
shows("c04-build3", "= 120"); shows("c04-build3", "120 ÷ 9 ≈ 13.3");
// P1
const P1 = gridOf("c04-check", "p");
fact("c04-check", sum(flat(P1)) === 324 && String(box(P1)) === sceneById["c04-check"].check.answer, "P1 324 / 9 = 36");

// Gaussian (Part 2): 480 / 16 = 30, flat 18.9; P2 640 / 16 = 40
const G = gridOf("c05-build2", "p");
fact("c05-build2", gauss(G) === 30 && conv(G, GK) === 480, "Gaussian 480 / 16 = 30");
fact("c05-build2", sum([G[0][0], G[0][2], G[2][0], G[2][2]]) === 40 && 2 * sum([G[0][1], G[1][0], G[1][2], G[2][1]]) === 80 && 4 * G[1][1] === 360, "groups 40 / 80 / 360");
shows("c05-build2", "1 × 10 × 4 = 40"); shows("c05-build2", "2 × 10 × 4 = 80"); shows("c05-build2", "4 × 90 = 360"); shows("c05-build2", "480 ÷ 16 = 30");
fact("c05-why", sum(flat(gridOf("c05-why", "p"))) === 170 && r1(170 / 9) === 18.9, "flat 170 / 9 = 18.9");
shows("c05-why", "170 ÷ 9 ≈ 18.9"); shows("c05-build3", "flat: 18.9"); shows("c05-build3", "centre-heavy: 30");
fact("c05-build1", sum(GK.flat()) === 16, "Gaussian weights sum to 16"); shows("c05-build1", "= 16");
const EDGE = gridOf("c05-watch", "e");
fact("c05-watch", gauss(EDGE) === 57.5 && conv(EDGE, GK) === 920, "edge Gaussian 920 / 16 = 57.5");
shows("c05-watch", "420 + 460 + 40 = 920"); shows("c05-watch", "Corners give 420, edge-neighbours 2 × 230 = 460"); fact("c05-watch", EDGE[0][1] + EDGE[1][0] + EDGE[1][2] + EDGE[2][1] === 230 && EDGE[0][0] + EDGE[0][2] + EDGE[2][0] + EDGE[2][2] === 420, "edge groups 420 / 230"); shows("c05-watch", "920 ÷ 16 = 57.5");
const P2 = gridOf("c05-check", "p");
fact("c05-check", conv(P2, GK) === 640 && String(gauss(P2)) === sceneById["c05-check"].check.answer, "P2 640 / 16 = 40");
fact("c05-check", r1(box(P2)) === 28.9, "P2 flat 28.9 (wrong-answer text)");

// median (Part 2): salt patch → 50, mean 72.8; spike → 51; P3 → 60
const SALT = gridOf("c06-build1", "p");
fact("c06-build1", median(SALT) === 50 && sum(flat(SALT)) === 655 && r1(655 / 9) === 72.8, "salt median 50, mean 72.8");
fact("c06-build1/s", eq(stackStates.s?.["c06-build1"]?.at(-1), sorted(SALT).map(String)), `stack ${JSON.stringify(stackStates.s?.["c06-build1"]?.at(-1))} = sorted patch`);
fact("c06-build1", eq(stackStates.s?.["c06-build1"]?.[0], sorted(SALT).slice(0, 4).map(String)), "first four pushed");
shows("c06-build1", `5th value = ${median(SALT)}`); shows("c06-why", "655 ÷ 9 ≈ 72.8"); shows("c06-exam", "47 48 49 50 [50] 51 52 53 255");
const SPIKE = gridOf("c06-build2", "sp");
fact("c06-build2", median(SPIKE) === 51, "spike median 51"); shows("c06-build2", sorted(SPIKE).map((v, i) => (i === 4 ? `[${v}]` : v)).join(" ")); shows("c06-build2", sorted(SPIKE).join(", ")); shows("c06-build2", "51 ≈ 50");
const P3 = gridOf("c06-check", "p");
fact("c06-check", String(median(P3)) === sceneById["c06-check"].check.answer && sorted(P3)[2] === 59 && r1(sum(flat(P3)) / 9) === 54.1, "P3 median 60, 3rd 59, mean 54.1");
shows("c06-check", sorted(P3).join(", "));
const CLEAN = gridOf("c03-build", "c");
fact("c03-build", Math.min(...flat(CLEAN)) === 49 && Math.max(...flat(CLEAN)) === 52, "clean patch 49–52");
// Gaussian on the salt patch smears it (≈ 101)
const SALT7 = gridOf("c07-build", "p");
fact("c07-build", conv(SALT7, GK) === 1619 && Math.round(gauss(SALT7)) === 101 && median(SALT7) === 50, "salt Gaussian 1619 / 16 ≈ 101");
fact("c07-build", sum([SALT7[0][0], SALT7[0][2], SALT7[2][0], SALT7[2][2]]) === 201 && sum([SALT7[0][1], SALT7[1][0], SALT7[1][2], SALT7[2][1]]) === 199, "groups 201 / 199");
shows("c07-build", "1619 ÷ 16 ≈ 101"); shows("c07-build", "corners 201, edges 2 × 199 = 398, centre 1020");

// bilateral: Gaussian 72.5; brightness check leaves ≈ 30
const BIL = gridOf("c08-build1", "p");
fact("c08-build1", conv(BIL, GK) === 1160 && gauss(BIL) === 72.5, "bilateral patch Gaussian 72.5");
shows("c08-build1", "460 + 580 + 120 = 1160"); fact("c08-build1", BIL[0][1] + BIL[1][0] + BIL[1][2] + BIL[2][1] === 290 && BIL[0][0] + BIL[0][2] + BIL[2][0] + BIL[2][2] === 460, "bilateral groups 460 / 290"); shows("c08-build1", "Corners 460, edge-neighbours 2 × 290 = 580, centre 4 × 30 = 120"); shows("c08-build1", "1160 ÷ 16 = 72.5");
fact("c08-build2", Math.round(bilateral(gridOf("c08-build2", "p"))) === 30, `bilateral ≈ ${bilateral(BIL)}`);
const checks2 = gridOf("c08-build2", "c").length; // grid exists
const passMarks = sceneById["c08-build2"].stage.items.filter((e) => /^c\d\d$/.test(e.id)).map((e) => e.text);
fact("c08-build2", eq(passMarks, flat(BIL).map((v) => (Math.abs(v - 30) < 50 ? "✓" : "✗"))), "✓/✗ marks match brightness");
shows("c08-exam", "Gaussian 72.5, bilateral ≈ 30");

// check answers
const ans = (sid) => { const k = sceneById[sid].check; return k.options ? k.options[k.answer] : k.answer; };
fact("c02-check", ans("c02-check") === "(720, 1280, 3), 2,764,800 values", "Mid-sem Q5 key");
fact("c07-check", ans("c07-check") === "Median filter 3×3", "Mid-sem Q1 key");
fact("c08-check", /AND similar in brightness/.test(ans("c08-check")), "Mid-sem Q7 key");
fact("c09-check", /^Median filter first/.test(ans("c09-check")), "worksheet MCQ 5 key");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "pixel": /\bpixels?\b/i,
  "intensity": /\bintensit(?:y|ies)\b/i,
  "channel": /\bchannels?\b/i,
  "image shape": /\bshape\b/i,
  "RGB": /\bRGB\b/,
  "BGR": /\bBGR\b/,
  "noise": /\bnois(?:e|y)\b/i,
  "filter": /\bfilter(?:s|ing|ed)?\b/i,
  "kernel": /\bkernels?\b/i,
  "convolution": /\bconvolution\w*/i,
  "padding": /\bpad(?:ding|ded)?\b/i,
  "Gaussian blur": /\bGaussian\b/i,
  "median filter": /\bmedian\b/i,
  "salt-and-pepper noise": /\bsalt\b|\bpepper\b|\bimpulse\b/i,
  "bilateral filter": /\bbilateral\b/i,
  "sigmaColor": /\bsigmaColor\b/,
};
// abbreviations: the first scene that uses one must also spell it out
const ABBR = {
  "RGB": [/\bRGB\b/, /red, green(?:,)? (?:and )?blue/i], "BGR": [/\bBGR\b/, /blue, green(?:,)? (?:and )?red/i],
  "OpenCV": [/\bOpenCV\b|\bcv2\b/, /Open Source Computer Vision/i], "MCQ": [/\bMCQs?\b/, /multiple-choice question/i],
  "CV": [/\bCV\b/, /computer vision/i], "CNN": [/\bCNNs?\b/, /convolutional neural network/i], "CCTV": [/\bCCTV\b/, /closed-circuit television/i],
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
    if (s.check.options && (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1)) err(s.id, "every wrong option needs a reason");
    if (!s.check.options && (!s.check.wrong || !Object.keys(s.check.wrong).length)) err(s.id, "a typed check needs at least one common wrong answer");
    if (!/^(Portal|Mid-sem|Contest|L1 Practice|L1 worksheet MCQ)/.test(s.source ?? "")) err(s.id, "a check must be a real past or worksheet question (source Portal/Mid-sem/Contest/L1 Practice/L1 worksheet MCQ)");
    if (/^Mid-sem|^Contest/.test(s.source) && s.check.options && !/options rebuilt/.test(s.source)) err(s.id, "portal options were not available: say 'options rebuilt'");
  }
  const markTexts = [...s.reveals.map((r) => r.text), s.check?.prompt ?? ""].join("\n");
  const marks = [...markTexts.matchAll(MARK_RE)];
  if (marks.length > 5) err(s.id, `${marks.length} marked spans; max 5`);
  const exam = marks.filter((m) => m[5] !== undefined);
  if (exam.length && s.kind !== "exam") err(s.id, "[[exam]] marks are for exam scenes only");
  if (s.kind === "exam" && !exam.length) err(s.id, "exam scene has no [[exam]] line");
  if (s.check) {
    const a = plain(String(s.check.options ? s.check.options[s.check.answer] : s.check.answer)).trim();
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
console.log(`(b) facts recomputed: ${facts}`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
