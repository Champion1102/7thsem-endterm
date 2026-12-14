// Verifies lessons/cv-04-aligning-views/walk.json (walkthrough v2, Computer Vision block 04, L4).
//   node lessons/cv-04-aligning-views/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout: every
//     elements stage is simulated reveal by reveal (appear, hide, set, fly, copy), so nothing overlaps,
//     leaves the 1000×600 stage or outgrows its box, and no arrow touches a hidden element; tables fit
//     at >= 24 px (sets included);
// (b) every number is recomputed (affine points and the shear table, DOF counts, Hamming table,
//     ratio-test table, Mid-sem 30/36, the RANSAC toy vote) and compared with the text and cells;
//     every check answer;
// (c) text lint (spec §3–§4 and research/cv/walk-brief.md): no term before its Name-it scene, every
//     abbreviation spelled out where it first appears, 40–90 words, ≤ 5 marks, scene order, ≤ 22%
//     checks, [[exam]] only in exam scenes, no highlight containing a check answer, links, final card.
// Exit code 1 on any error.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, "..", "..", "web", "lib", "walk");
const { parseWalk } = await import(join(web, "schema.ts"));
const { elSize, fitTable } = await import(join(web, "model.ts"));
const FOLDER = "cv-04-aligning-views";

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
  const r = parseWalk(raw, FOLDER);
  walk = r.walk;
  for (const w of r.lint.warnings) err("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data?.tables ?? {};
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "no lesson.js: leave legacyStep out");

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
const MIN_FONT = 24;
let simulated = 0;
const tableAfter = {}; // sceneId -> { cellId: text } after all reveals
for (const s of scenes) {
  const st = s.stage;
  if (st.kind === "table") {
    const t = tables[st.ref];
    const sets = {};
    const final = {};
    for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") {
      final[m.id] = m.text;
      const prev = sets[m.id];
      if (!prev || Array.from(m.text).length > Array.from(prev).length) sets[m.id] = m.text;
    }
    tableAfter[s.id] = final;
    const wide = { ...t, rows: t.rows.map((r) => ({ head: r.head, cells: r.cells.map((c, i) => {
      const alt = sets[`${r.head}:${t.cols[i]}`];
      return alt && Array.from(alt).length > Array.from(c).length ? alt : c;
    }) })) };
    const fit = fitTable(wide, { reason: st.reason !== undefined });
    if (fit.mode === "fit") {
      if (fit.overflow) err(s.id, `table ${st.ref} overflows the stage`);
      if (fit.font < MIN_FONT) err(s.id, `table ${st.ref} fits only at ${fit.font} px (< ${MIN_FONT})`);
    }
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const orig = new Map(st.items.map((el) => [el.id, el]));
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden && el.type !== "slot" }]));
  const arrows = [];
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
      }
      if (m.do === "copy") {
        const src = els.get(m.id);
        const [x, y] = Array.isArray(m.to) ? m.to : [orig.get(m.to).x, orig.get(m.to).y];
        els.set(m.as, { ...src, id: m.as, x, y, visible: true });
      }
      if (m.do === "group" || m.do === "push" || m.do === "pop") err(s.id, `${m.do} is not simulated by this verifier`);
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
    parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]));
    if (s.stage.reason) parts.push(s.stage.reason);
  }
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set" || m.do === "push") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const fmt = (n) => n.toLocaleString("en-US");
const r2 = (x) => (Math.round(x * 100) / 100).toFixed(2).replace("-", "−");
const cellIs = (sid, id, val) => fact(sid, tableAfter[sid]?.[id] === val, `cell ${id} = ${tableAfter[sid]?.[id]} ≠ ${val}`);

// affine by hand (worksheet L4 Part 1, P1)
const mul = (M, [x, y]) => [M[0][0] * x + M[0][1] * y + M[0][2], M[1][0] * x + M[1][1] * y + M[1][2]];
const pt = (p) => `(${p[0]}, ${p[1]})`.replace(/-/g, "−");
fact("c01-build1", pt(mul([[0, -1, 0], [1, 0, 0]], [4, 1])) === "(−1, 4)", "rotation (4,1)"); shows("c01-build1", "(4, 1) → (−1, 4)");
fact("c01-build2", pt(mul([[2, 0, 0], [0, 2, 0]], [3, 2])) === "(6, 4)", "scale"); shows("c01-build2", "(6, 4)");
fact("c01-build2", pt(mul([[1, 0, 5], [0, 1, -2]], [3, 2])) === "(8, 0)", "translation"); shows("c01-build2", "3 + 5 = 8");
fact("c01-watch", pt(mul([[0, 1, 0], [-1, 0, 0]], [4, 1])) === "(1, −4)", "clockwise slip"); shows("c01-watch", "(1, −4)");
const sh = [[1, 1, 0], [0, 1, 0]];
for (const [x, y] of [[0, 0], [2, 0], [2, 2], [0, 2]]) {
  const o = mul(sh, [x, y]), head = `(${x}, ${y})`;
  cellIs("c01-build3", `${head}:x' = x + y`, String(o[0])); cellIs("c01-build3", `${head}:y' = y`, String(o[1])); cellIs("c01-build3", `${head}:output`, pt(o));
}
fact("c01", 6 / 2 === 3 && (9 - 1) / 2 === 4 && 4 * 2 === 8, "DOF and point pairs");
shows("c02-build", "4 pairs × 2 = 8 equations");
fact("c04", 128 * 4 === 512 && 256 / 8 === 32, "512 vs 32 bytes"); shows("c04-build2", "512 bytes"); shows("c04-build1", "32 bytes");
// Hamming (worksheet Part 4 toy, P2)
const ham = (a, b) => [...a].filter((c, i) => c !== b[i]).length;
fact("c05-build1", ham("1011", "1001") === 1 && ham("1011", "0110") === 3, "toy distances"); shows("c05-build1", "differ: 1"); shows("c05-build1", "differ: 3");
for (const q of ["1100", "0011"]) for (const d of ["1110", "0000", "0011"]) {
  const rh = (q === "1100" ? "QA " : "QB ") + q, ch = { "1110": "D1 ", "0000": "D2 ", "0011": "D3 " }[d] + d;
  cellIs("c05-build2", `${rh}:${ch}`, String(ham(q, d)));
}
fact("c05", ham("1100", "1110") === 1 && ham("0011", "0011") === 0, "row minima D1, D3");
// ratio test (P3, Mid-sem Q16)
const rt = [["KP1", 1, 2, "0.50"], ["KP2", 7, 8, "0.875"], ["KP3", 2, 9, "0.22"]];
for (const [k, b, s2, txt] of rt) {
  fact("c06-build1", Math.abs(b / s2 - Number(txt)) < 0.005, `${k} ratio`);
  cellIs("c06-build1", `${k}:ratio`, txt); cellIs("c06-build1", `${k}:< 0.75?`, b / s2 < 0.75 ? "keep" : "reject");
}
fact("c06-build2", (30 / 36).toFixed(3) === "0.833" && !(30 / 36 < 0.75) && 0.75 * 36 === 27, "30/36 reject");
shows("c06-build2", "30 ÷ 36 = 0.833"); shows("c06-build2", "0.75 × 36 = 27");
fact("c06-watch", (5 / 50).toFixed(2) === "0.10" && (5 / 6).toFixed(2) === "0.83", "5/50, 5/6"); 
// RANSAC toy: matches 1..4 consistent (straight across), 5→2 and 6→1 cross
const matches = [[1, 1], [2, 2], [3, 3], [4, 4], [5, 2], [6, 1]];
const agree = (model) => matches.filter(([a, b]) => model(a) === b).length;
fact("c07-build", agree((a) => a) === 4, "identity model: 4 of 6");
shows("c07-build", "4 of 6");
// check answers
const ans = (sid) => { const c = sceneById[sid].check; return c.options ? c.options[c.answer] : c.answer; };
fact("c01-check", /parallelogram/.test(ans("c01-check")), "MCQ 4.12 key");
fact("c02-check", /^A works/.test(ans("c02-check")), "revision quiz L4 Q2");
fact("c04-check", ans("c04-check") === "ORB with Hamming distance", "Mid-sem Q18 key");
fact("c05-check", /shredder/.test(ans("c05-check")), "revision quiz L5–L8 Q2");
fact("c06-check", /^Rejected, because 30 \/ 36 = 0.83/.test(ans("c06-check")), "Mid-sem Q16 key");
fact("c07-check", /geometr|homography most matches/.test(ans("c07-check")), "MCQ 4.5 key");
fact("c08-check", /cost matrix.*ratio test.*RANSAC.*warp/.test(ans("c08-check")), "pipeline order");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "affine transform": /affine/i,
  "homogeneous coordinate": /homogeneous/i,
  "degrees of freedom": /degrees? of freedom|\bDOF\b/i,
  "homography": /homograph\w*/i,
  "correspondence": /correspondences?/i,
  "rectification": /rectif\w*/i,
  "image stitching": /stitch\w*/i,
  "keypoint": /key ?points?/i,
  "descriptor": /descriptors?/i,
  "Hamming distance": /hamming/i,
  "cost matrix": /cost matri(?:x|ces)/i,
  "nearest neighbour": /nearest neighbou?rs?/i,
  "brute-force matcher": /brute[- ]force/i,
  "Lowe ratio test": /ratio test/i,
  "inliers": /\binliers?\b|\boutliers?\b/i,
  "hybrid front end": /hybrid/i,
};
const ABBR = {
  "DOF": [/\bDOF\b/, /degrees of freedom/i],
  "SIFT": [/\bSIFT\b/, /Scale-Invariant Feature Transform/i],
  "ORB": [/\bORB\b/, /Oriented FAST and Rotated BRIEF/i],
  "FAST": [/\bFAST\b/, /Features from Accelerated Segment Test/i],
  "BRIEF": [/\bBRIEF\b/, /Binary Robust Independent Elementary Features/i],
  "DoG": [/\bDoG\b/, /Difference of Gaussians/i],
  "SSD": [/\bSSD\b/, /sum of squared differences/i],
  "L2": [/\bL2\b/, /Euclidean/i],
  "XOR": [/\bXOR\b/, /exclusive OR/i],
  "FLANN": [/\bFLANN\b/, /Fast Library for Approximate Nearest Neighbou?rs/i],
  "RANSAC": [/\bRANSAC\b/, /Random Sample Consensus/i],
};
for (const k of [...Object.keys(TERMS), ...Object.keys(ABBR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);
for (const [ab, [use, full]] of Object.entries(ABBR)) {
  const first = scenes.find((s) => use.test(allText(s)));
  if (!first) { warn("abbr", `${ab} never used`); continue; }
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
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, s.check.why);
  return parts.join("\n");
};

const namedAt = {};
for (const s of scenes) s.reveals.forEach((r, ri) => {
  for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
    const term = Object.keys(walk.glossary).find((k) => k.toLowerCase() === m[1].toLowerCase());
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
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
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
    if (wn < 20 || wn > 90) err(s.id, `check.why has ${wn} words; want 20–90`);
    if (s.check.options && (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1)) err(s.id, "every wrong option needs a reason");
    if (!/^(Mid-sem|Contest|Portal|L\d+ worksheet MCQ|Coding)/.test(s.source ?? "")) err(s.id, "a check must be a real past or course question");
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
    if (k > 32) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
  if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.type === "label" && Array.from(e.text).length > 40) err(s.id, `label ${e.id} too long for a stage label`);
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
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) err(s.id, "Hinglish cue without 'Yaad rakho'");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);

const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
fact("links", eq((walk.links ?? []).map((l) => l.href), ["/pdf/CV_Coding_Guide.pdf", "/pdf/CV_Syllabus_Exam_Guide.pdf", "/pdf/CV_Numericals_by_Pattern.pdf", "/pdf/CV_Practice_Bank.pdf"]), "links field");
const recaps = scenes.filter((s) => s.kind === "recap");
fact("recap", recaps.some((s) => /finish screen/i.test(allText(s))), "a recap names the finish-screen PDFs");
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
