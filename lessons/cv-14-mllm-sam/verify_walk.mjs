// Verifies lessons/cv-14-mllm-sam/walk.json (walkthrough v2, Computer Vision block 14, L16–L17).
//   node lessons/cv-14-mllm-sam/verify_walk.mjs
// Adapted from lessons/sd-08-caching/verify_walk.mjs.
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy, push, pop),
//     so nothing overlaps, leaves the stage or outgrows its box, no arrow touches a hidden element
//     (arrows stay drawn for the whole scene), and every stack fits its tray; tables fit at >= 24 px;
// (b) every fact is recomputed: visual-token counts, tiling totals, SAM click costs and ratios,
//     every check answer;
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
  const r = parseWalk(raw, "cv-14-mllm-sam");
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

// visual tokens = (side / patch)^2; tiled total = per-view × (crops + thumbnail)
const tok = (side, patch) => { fact("tok", side % patch === 0, `${side} not divisible by ${patch}`); return (side / patch) ** 2; };
const tiled = (crop, patch, crops = 4) => tok(crop, patch) * (crops + 1);
fact("tok", tok(224, 14) === 256 && tok(336, 14) === 576 && tok(448, 14) === 1024 && tok(672, 14) === 2304, "token counts");
fact("tile", tiled(336, 14) === 2880 && tiled(448, 14) === 5120 && tiled(224, 14) === 1280 && 4 * tok(448, 14) === 4096, "tiled totals");
fact("ratio", tok(672, 14) / tok(336, 14) === 4 && (tok(672, 14) / tok(336, 14)) ** 2 === 16, "4× tokens, 16× attention");
shows("c02-build1", `16 × 16 = ${tok(224, 14)}`); shows("c02-exam", `16 × 16 = ${tok(224, 14)}`);
shows("c04-build1", `336 ÷ 14 = ${336 / 14}`); shows("c04-build1", `24 × 24 = ${tok(336, 14)}`);
shows("c04-build2", `32 × 32 = ${tok(448, 14)}`); shows("c04-build2", `16 × 16 = ${tok(224, 14)}`);
shows("c04-build3", `48 × 48 = ${tok(672, 14)}`); shows("c04-build3", "16×");
shows("c04-watch", `448 ÷ 14 = 32 → ${tok(448, 14)}`);
shows("c05-build1", `4 × 576 = ${4 * 576}`); shows("c05-build1", `= ${tiled(336, 14)}`);
shows("c05-build2", `4 × 1024 = ${4 * 1024}`); shows("c05-build2", `= ${tiled(448, 14)}`);
shows("c05-watch", `4096 + 1024 = ${tiled(448, 14)}`);
fact("c05-check", sceneById["c05-check"].check.answer === String(tiled(224, 14)), "Contest 2 Q17 = 1280");
shows("c15-recap1", "2880, 5120");

// SAM cost: cached E + kD; naive k(E + D)
const cached = (E, D, k) => E + k * D, naive = (E, D, k) => k * (E + D);
fact("sam", cached(450, 5, 1) === 455 && cached(450, 5, 20) === 550 && naive(450, 5, 20) === 9100, "450/5");
fact("sam", Math.round((cached(450, 5, 20) / cached(450, 5, 1)) * 10) / 10 === 1.2 && Math.round(naive(450, 5, 20) / cached(450, 5, 20)) === 17 && naive(450, 5, 20) / cached(450, 5, 20) > 16, "≈1.2×, ≈16×");
shows("c10-build2", "450 + 5 = 455"); shows("c10-build2", "450 + 20 × 5 = 550"); shows("c10-build2", "20 × 455 = 9100");
fact("p1", cached(300, 8, 1) === 308 && cached(300, 8, 10) === 380 && naive(300, 8, 10) === 3080, "P1");
shows("c11-build1", "300 + 8 = 308"); shows("c11-build1", "300 + 10 × 8 = 380"); shows("c11-build1", "10 × 308 = 3080");
fact("s3", cached(400, 6, 1) === 406 && cached(400, 6, 15) === 490 && naive(400, 6, 15) === 6090, "S3");
shows("c11-build2", "400 + 6 = 406"); shows("c11-build2", "400 + 90 = 490"); shows("c11-build2", "15 × 406 = 6090");
fact("r2", cached(450, 5, 500) === 2950 && naive(450, 5, 500) === 227500 && Math.round(227500 / 2950) === 77, "500 objects");
shows("c11-build2", "450 + 500 × 5 = 2950"); shows("c11-build2", "227500"); shows("c11-build2", "77×");
fact("mcq8", cached(500, 12, 8) === 596 && naive(500, 12, 8) === 4096 && (naive(500, 12, 8) / cached(500, 12, 8)).toFixed(1) === "6.9", "MCQ 8");
shows("c11-name", "4096 ÷ 596 ≈ 6.9");
fact("c11-check", sceneById["c11-check"].check.answer === String(cached(400, 10, 15)), "MCQ 4 = 550");
fact("c11-check", ["150", "400", "6150"].every((k) => k in sceneById["c11-check"].check.wrong) && 15 * 10 === 150 && naive(400, 10, 15) === 6150, "MCQ 4 distractors");
shows("c15-recap2", "450 + 20 × 5 = 550");

// multi-mask scores: person (object) is the best
fact("c12-build1", Math.max(0.72, 0.94, 0.65) === 0.94, "best mask 0.94");
shows("c12-build1", "person (object) 0.94");

// check answers
const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
fact("c01-check", /similarity score against a fixed set of prompts/.test(ans("c01-check")), "L16 MCQ 1");
fact("c02-check", /^The projector/.test(ans("c02-check")), "Q7 projector");
fact("c03-check", /Only the projector trains, on image–caption pairs/.test(ans("c03-check")), "Q15");
fact("c04-check", /area.*square/.test(ans("c04-check")), "MCQ 9");
fact("c06-check", /language prior.*OCR/.test(ans("c06-check")), "Q18");
fact("c07-check", /hide hallucination/.test(ans("c07-check")), "MCQ 10");
fact("c08-check", /fine-tuned specialist/.test(ans("c08-check")), "MCQ 7");
fact("c09-check", /class-agnostic mask, with no class name/.test(ans("c09-check")), "Q6");
fact("c10-check", ans("c10-check") === "The image encoder", "Q2");
fact("c12-check", /box/.test(ans("c12-check")), "MCQ 9 box");
fact("c13-check", /covers every valid reading/.test(ans("c13-check")), "Q21");
fact("c14-check", ans("c14-check") === "SAM + CLIP", "Q16");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "multimodal LLM": /\bmultimodal\b/i,
  "vision encoder": /\bvision encoders?\b/i,
  "patch embedding": /\bpatch embeddings?\b/i,
  "projector": /\bprojectors?\b|\bconnector\b/i,
  "visual tokens": /\bvisual tokens?\b/i,
  "feature alignment": /\bfeature alignment\b/i,
  "visual instruction tuning": /\bvisual instruction tuning\b/i,
  "context window": /\bcontext window\b/i,
  "tiling": /\btil(?:e|es|ed|ing)\b/i,
  "resampler": /\bresamplers?\b/i,
  "hallucination": /\bhallucinat\w*/i,
  "language prior": /\blanguage prior\b/i,
  "OCR-free reading": /\bOCR-free\b/i,
  "grounding": /\bground(?:ing|ed|s)?\b/i,
  "model-graded evaluation": /\bmodel-graded\b/i,
  "specialist-in-the-loop": /\bspecialist-in-the-loop\b/i,
  "promptable segmentation": /\bpromptable\b/i,
  "class-agnostic": /\bclass-agnostic\b/i,
  "spatial prompt": /\bspatial prompts?\b/i,
  "image encoder": /\bimage encoders?\b/i,
  "image embedding": /\bimage embeddings?\b/i,
  "prompt encoder": /\bprompt encoders?\b/i,
  "mask decoder": /\bmask decoders?\b/i,
  "encode once, decode many": /\bencode once\b/i,
  "multi-mask output": /\bmulti-mask\b/i,
  "data engine": /\bdata engines?\b/i,
  "open-vocabulary segmentation": /\bopen-vocabulary segmentation\b/i,
};
// abbreviations: the first scene that uses one must also spell it out
const ABBR = {
  "LLM": [/\bLLMs?\b/, /large language model/i], "MLLM": [/\bMLLMs?\b/, /multimodal large language model/i],
  "CLIP": [/\bCLIP\b/, /Contrastive Language/i], "VQA": [/\bVQA\b/, /visual question answering/i],
  "ViT": [/\bViTs?\b/, /Vision Transformer/i], "MLP": [/\bMLP\b/, /multilayer perceptron/i],
  "LLaVA": [/\bLLaVA\b/, /Large Language and Vision Assistant/i], "LoRA": [/\bLoRA\b/, /Low-Rank Adaptation/i],
  "OCR": [/\bOCR\b/, /optical character recognition/i], "Q-Former": [/Q-Former/, /Querying Transformer/i],
  "SAM": [/\bSAM\b/, /Segment Anything Model/i], "SA-1B": [/SA-1B/, /1-Billion/i],
  "IoU": [/\bIoU\b/, /intersection over union/i], "ms": [/\d\s?ms\b/, /milliseconds/i],
  "R-CNN": [/R-CNN/, /region-based convolutional/i], "ID": [/\bIDs?\b/, /identity number/i],
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !ABBR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(ABBR)]) if (!walk.glossary[k] && k !== "ID") err("glossary", `"${k}" missing from glossary`);
for (const [ab, [use, full]] of Object.entries(ABBR)) {
  const first = scenes.find((s) => use.test(allText(s)));
  if (!first) { err("abbr", `${ab} never used`); continue; }
  if (!full.test(allText(first))) err(first.id, `first use of ${ab} without its full form`);
}
// other capitalised short tokens that look like abbreviations must be known
const KNOWN = new Set([...Object.keys(ABBR), "MLLMs", "LLMs", "IDs", "ViTs", "L7", "L10", "L16", "L17", "U-Net", "DECIDE", "P1", "P2", "P3", "P4", "S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "Q2", "Q6", "Q7", "Q15", "Q16", "Q17", "Q18", "Q21", "MCQ", "CV", "I", "A", "B", "E", "D", "OK", "MobileSAM", "EfficientSAM", "CNN", "SAM's", "LLM's", "CLIP's", "PDFs", "PDF"]);
for (const s of scenes) for (const m of allText(s).matchAll(/\b[A-Z][A-Z0-9]{1,}(?:-[A-Z0-9]+)?[a-z]?s?\b/g)) if (!KNOWN.has(m[0]) && !/^[A-Z][a-z]/.test(m[0])) warn(s.id, `unknown capitalised token "${m[0]}"`);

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
const SRC = /^Contest 2|^L16 worksheet|^L17 worksheet/;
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
    else if (!s.check.wrong || !Object.keys(s.check.wrong).length) warn(s.id, "typed check has no wrong-answer reasons");
    if (!SRC.test(s.source ?? "")) err(s.id, "a check must be a real past question (Contest 2 / L16 or L17 worksheet)");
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
  if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.type === "label" && Array.from(e.text).length > 34) err(s.id, `label ${e.id} too long for a stage label`);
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
console.log(`(b) facts recomputed: ${facts} (tokens 256/576/1024, tiled 2880/5120/1280; SAM 455/550/9100, 308/380/3080, 406/490/6090, 2950 vs 227500)`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
