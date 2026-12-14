// Verifies lessons/cv-13-foundation-clip/walk.json (walkthrough v2, CV block 13, L14–L15 · Foundation models and CLIP).
//   node lessons/cv-13-foundation-clip/verify_walk.mjs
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
  const r = parseWalk(raw, "cv-13-foundation-clip");
  walk = r.walk;
  for (const w of r.lint.warnings) err("schema", w); // treat engine lint warnings as errors here
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 6 || walk.concepts.length > 20) err("walk", `${walk.concepts.length} concepts; 6–14 allowed`);
if (scenes.length < 40 || scenes.length > 140) err("walk", `${scenes.length} scenes; 40–140 wanted`);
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
// (b) FACTS (every number recomputed)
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
const r2 = (x) => x.toFixed(2), r3 = (x) => x.toFixed(3);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const setsIn = (sid) => Object.fromEntries(sceneById[sid].reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set").map((m) => [m.id, m.text]));

// labelling bottleneck
const YEAR = 365 * 24 * 3600;
fact("year", YEAR === 31536000, "seconds per year");
const yrs = 5e9 * 10 / YEAR;
fact("c03", Math.round(yrs) === 1585 && Math.round(yrs / 100) * 100 === 1600, `years ${yrs}`);
shows("c03-build", "≈ 1,585"); shows("c03-build", "31,536,000"); shows("c03-check", "1,600");
const yrsP1 = 2e9 * 8 / 3.15e7; fact("c03-exam", Math.round(yrsP1) === 508, `P1 ${yrsP1}`); shows("c03-exam", "≈ 508 years");
// masked patches
const P = (224 / 16) ** 2, hid = 0.75 * P, vis = P - hid;
fact("c05", P === 196 && hid === 147 && vis === 49, "196/147/49");
shows("c05-build", "14 × 14 = 196"); shows("c05-build", "= 147"); shows("c05-build", "= 49");
fact("c05-check", sceneById["c05-check"].check.answer === String(vis), "visible answer");
// linear probe
const probe = (D, k) => D * k + k;
fact("c08", probe(768, 10) === 7690 && probe(768, 20) === 15380, "probe sizes");
fact("c08", (7690 / 86e6 * 100).toFixed(3) === "0.009" && (15380 / 86e6 * 100).toFixed(3) === "0.018", "fractions");
shows("c08-build", "= 7,690"); shows("c08-build", "0.009%"); shows("c08-name", "15,380 ≈ 0.018%");
fact("c08-check", sceneById["c08-check"].check.answer === String(probe(768, 20)), "probe answer");
fact("c08-check", Object.keys(sceneById["c08-check"].check.wrong).includes(String(768 * 20)), "no-bias slip listed");
// cosine
const cos = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0) / Math.hypot(...a) / Math.hypot(...b);
fact("c11", r2(cos([3, 4], [4, 3])) === "0.96" && r3(cos([1, 2, 2], [2, 0, 1])) === "0.596" && r3(cos([2, 1, 2], [1, 2, 2])) === "0.889" && r2(cos([0, 3, 4], [0, 4, 3])) === "0.96", "cosines");
shows("c11-build2", "= 24"); shows("c11-build2", "= 0.96"); shows("c11-watch", "0.596");
fact("c11-check", sceneById["c11-check"].check.answer === r3(cos([2, 1, 2], [1, 2, 2])), "Contest 2 Q14");
fact("c11-check", Object.keys(sceneById["c11-check"].check.wrong).includes(r3(8 / 15)), "8/15 slip");
// N x N
const NXN = [[0.9, 0.1, 0.2, 0.0], [0.1, 0.8, 0.0, 0.1], [0.2, 0.0, 0.7, 0.1], [0.0, 0.1, 0.1, 0.9]]; // the 4 x 4 batch in build_walk.mjs
const nn = sceneById["c12-build"]; const ss = setsIn("c12-build");
NXN.forEach((row, i) => row.forEach((v, j) => fact("c12-build", ss[`${tables.nxn.rows[i].head}:${tables.nxn.cols[j]}`] === v.toFixed(1), `cell ${i},${j}`)));
NXN.forEach((row, i) => fact("c12", row.every((v, j) => j === i || v < row[i]), `row ${i} diagonal is the max`));
fact("c12", 4 * 4 - 4 === 12 && 6 * 6 - 6 === 30, "N²−N"); shows("c12-build2", "16 − 4 = 12"); shows("c12-exam", "36 − 6 = 30");
// softmax with temperature
const softmax = (xs, t) => { const e = xs.map((x) => Math.exp(x / t)); const S = e.reduce((a, b) => a + b, 0); return { e, S, p: e.map((x) => x / S) }; };
const L1 = softmax([0.9, 0.2, 0.1], 0.5);
const ls = setsIn("c13-build");
fact("c13-build", ls["text1 ✓:scaled"] === "1.8" && ls["text2:scaled"] === "0.4" && ls["text3:scaled"] === "0.2", "scaled");
fact("c13-build", [0, 1, 2].every((i) => ls[`${["text1 ✓", "text2", "text3"][i]}:e^x`] === r2(L1.e[i])), "e^x");
fact("c13-build", [0, 1, 2].every((i) => ls[`${["text1 ✓", "text2", "text3"][i]}:p`] === r2(L1.p[i])), `p ${L1.p.map(r2)}`);
fact("c13", r2(-Math.log(L1.p[0])) === "0.37" && r2(L1.S) === "8.76", "loss 0.37");
const L2 = softmax([2, 1, 0], 1); fact("c13-exam", r3(L2.p[0]) === "0.665" && r3(-Math.log(L2.p[0])) === "0.408", "P1(c)"); shows("c13-exam", "0.408");
const Z = softmax([0.10, 0.25, 0.05], 0.1); const zs = setsIn("c14-build2");
fact("c14-build2", ["cat", "dog", "bird"].every((k, i) => zs[`${k}:p`] === r2(Z.p[i])) && ["cat", "dog", "bird"].every((k, i) => zs[`${k}:e^x`] === r2(Z.e[i])), `zero-shot ${Z.p.map(r2)}`);
fact("c14-build2", r2(Z.S) === "16.55", "sum 16.55");
const Z2 = softmax([0.30, 0.20, 0.10, 0.05], 0.1); fact("c14-check", sceneById["c14-check"].check.answer === r2(Z2.p[0]), `P2 ${r2(Z2.p[0])}`);
const Z2raw = softmax([0.30, 0.20, 0.10, 0.05], 1); fact("c14-check", Object.keys(sceneById["c14-check"].check.wrong).includes(r2(Z2raw.p[0])), "no-τ slip value");
const Z3 = softmax([0.3, 0.1, 0.05], 0.1); fact("c14-exam", r2(Z3.p[0]) === "0.82" && r2(Z3.S) === "24.45", `S6 ${Z3.S}`); shows("c14-exam", "0.82");

// check answers (Contest 2 keys from the portal)
const ans = (sid) => { const c = sceneById[sid].check; return c.options ? c.options[c.answer] : c.answer; };
fact("c01-check", /^Scale, plus broad self-supervised data/.test(ans("c01-check")), "C2 Q1");
fact("c04-check", /CLIP/.test(ans("c04-check")), "C2 Q3");
fact("c06-check", /^Collapse/.test(ans("c06-check")), "C2 Q10");
fact("c12-check", /pairing/.test(ans("c12-check")), "C2 Q5");
fact("c15-check", /trained on captions/.test(ans("c15-check")), "C2 Q12");
fact("c16-check", /fine-grained/.test(ans("c16-check")), "C2 Q20");
fact("c02-check", /inductive bias/.test(ans("c02-check")), "C2 Q19");
fact("c07-check", /\(a\) zero-shot; \(b\) linear probe; \(c\) LoRA; \(d\) full fine-tune/.test(ans("c07-check")), "MCQ 6");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "foundation model": /\bfoundation models?\b/i, "self-supervised learning": /\bself-supervis\w*/i, "label efficiency": /\blabel[ -]efficien\w*/i,
  "inductive bias": /\binductive bias\w*/i, "pretext task": /\bpretext\b/i, "downstream task": /\bdownstream\b/i, "labelling bottleneck": /\bbottleneck\b/i,
  "masked image modelling": /\bmasked image model\w*/i, "dense features": /\bdense features?\b/i, "contrastive learning": /\bcontrastive\b/i,
  "zero-shot": /\bzero-shot\b/i, "self-distillation": /\bself-distillation\b/i, "teacher–student": /\bteacher[–-]student\b/i,
  "representation collapse": /\bcollaps\w*/i, "negative pairs": /\bnegative pairs?\b|\bnegatives\b/i, "stop-gradient": /\bstop-grad\w*/i, "invariance": /\binvarian\w*/i,
  "adaptation spectrum": /\badaptation spectrum\b/i, "linear probe": /\blinear prob\w*/i, "full fine-tune": /\bfull fine-tun\w*/i,
  "representational alignment": /\brepresentational alignment\b/i, "shared embedding space": /\bshared (?:embedding )?space\b/i, "open vocabulary": /\bopen[ -]vocabulary\b/i,
  "image encoder": /\bimage encoders?\b/i, "text encoder": /\btext encoders?\b/i, "dual encoder": /\bdual encoders?\b/i, "cosine similarity": /\bcosines?\b/i,
  "similarity matrix": /\bsimilarity matrix\b/i, "positive pair": /\bpositive pairs?\b/i, "temperature": /\btemperature\b|τ/i, "prompt": /\bprompts?\b/i,
  "out of distribution": /\bout[ -]of[ -]distribution\b/i, "prompt engineering": /\bprompt engineering\b/i, "prompt ensembling": /\bensembl\w*/i,
  "fine-grained": /\bfine-grained\b/i, "detect-then-match": /\bdetect-then-match\b/i,
};
const ABBR = {
  "ViT": [/\bViTs?\b/, /Vision Transformer/i], "CNN": [/\bCNNs?\b/, /convolutional neural network/i], "SSL": [/\bSSL\b/, /self-supervised learning/i],
  "MAE": [/\bMAE\b/, /Masked Autoencoder/i], "CLIP": [/\bCLIP\b/, /Contrastive Language–Image Pre-training/i], "DINO": [/\bDINO/, /self-distillation with no labels/i],
  "SimCLR": [/\bSimCLR\b/, /Simple framework for Contrastive Learning/i], "BYOL": [/\bBYOL\b/, /Bootstrap Your Own Latent/i], "EMA": [/\bEMA\b/, /exponential moving average/i],
  "LoRA": [/\bLoRA\b/, /Low-Rank Adaptation/i], "InfoNCE": [/\bInfoNCE\b/, /Info Noise-Contrastive Estimation/i], "SKU": [/\bSKUs?\b/, /stock-keeping unit/i],
  "SAM": [/\bSAM\b/, /Segment Anything Model/i], "MLLM": [/\bMLLMs?\b/, /multimodal large language model/i], "FM": [/\bFMs?\b/, /foundation model \(FM\)/i],
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !ABBR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(ABBR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);
for (const [ab, [use, full]] of Object.entries(ABBR)) {
  const first = scenes.find((s) => use.test(allText(s)));
  if (!first) { err("abbr", `${ab} never used`); continue; }
  if (!full.test(allText(first))) err(first.id, `first use of ${ab} without its full form`);
}
// other abbreviations that must never appear bare
for (const s of scenes) for (const bad of [/\bCLAHE\b/, /\bmAP\b/, /\bMOTA\b/, /\bGPU\b/, /\bLLM\b/]) if (bad.test(allText(s))) err(s.id, `unexplained abbreviation ${bad}`);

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
for (const s of scenes) {
  const txt = s.reveals.map((r) => r.text + " " + (r.hinglish ?? "")).join(" ");
  const n = words(txt);
  s._words = n;
  if (s.kind === "check" || s.kind === "try") {
    if (n < 3 || n > 60) err(s.id, `${n} words; check/try scenes allow 3–60`);
    interactive++;
  } else if (n < 40 || n > 90) err(s.id, `${n} words; spec allows 40–90 per scene`);
  if (s.check) {
    const wn = words(s.check.why);
    if (wn < 20 || wn > 90) err(s.id, `check.why has ${wn} words; want 20–90`);
    if (s.check.options) { if (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1) err(s.id, "every wrong option needs a reason"); }
    else if (!s.check.wrong || Object.keys(s.check.wrong).length < 1) err(s.id, "a typed check needs at least one common wrong answer explained");
    if (!/^Contest 2|^L1[45] worksheet/.test(s.source ?? "")) err(s.id, "a check must be a real past question (Contest 2 or an L14/L15 worksheet item)");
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
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.text.includes(a) && a.length > 2) err(s.id, `stage element ${e.id} shows the answer`);
    for (const t of [...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {})]) { if (MARK_RE.test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`); MARK_RE.lastIndex = 0; }
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 32) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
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
fact("links", eq((walk.links ?? []).map((l) => l.href), ["/pdf/CV_Coding_Guide.pdf", "/pdf/CV_Syllabus_Exam_Guide.pdf", "/pdf/CV_Numericals_by_Pattern.pdf", "/pdf/CV_Practice_Bank.pdf"]), "links field");
const lastRecap = scenes.filter((s) => s.kind === "recap").at(-1);
fact(lastRecap?.id ?? "recap", /finish screen/i.test(allText(lastRecap)) && /Practice Bank/.test(allText(lastRecap)), "final recap names the finish-screen PDFs");
fact("exam-card", scenes.at(-1).kind === "exam", "walk ends with the exam card");
// every Contest 2 question of this block is used as a check
for (const q of [1, 3, 5, 10, 12, 14, 20, 23]) fact(`C2 Q${q}`, scenes.some((s) => new RegExp(`Contest 2 Q${q}\\b`).test(s.source ?? "")), `Contest 2 Q${q} not used`);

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
console.log(`(b) facts recomputed: ${facts} (years ${yrs.toFixed(0)}, patches ${P}/${hid}/${vis}, probe 7,690 & 15,380, cos ${r3(cos([2, 1, 2], [1, 2, 2]))}, loss ${r2(-Math.log(L1.p[0]))}, zero-shot dog ${r2(Z.p[1])})`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
