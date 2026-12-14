// Verifies lessons/cv-16-deployment/walk.json (walkthrough v2, CV block 16, L19–L20 deployment).
//   node lessons/cv-16-deployment/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout: every elements
//     stage is simulated reveal by reveal, so nothing overlaps, leaves the 1000x600 stage or outgrows its box;
//     tables fit at >= 24 px;
// (b) every number recomputed: batch throughput and latency, sizes from bit-widths, softmax with temperature,
//     distillation points, depthwise-separable counts and reductions, does-it-fit, roofline verdicts, latency
//     budgets, cost per million, edge vs cloud, KV-cache work; check keys and the worksheet-MCQ text verbatim
//     against sources/cv/portal/cv_lecture_19/20_mcqs.csv;
// (c) text lint (spec §3–§4 and the CV walk brief): no term before its Name-it scene (prose only; code
//     elements and `backtick` spans are the code being taught), abbreviations spelled out at first use,
//     word budgets, marks, scene order, the share of checks, [[exam]] only in exam scenes, the links.
// Exit code 1 on any error.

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
  const r = parseWalk(raw, "cv-16-deployment");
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
const shows = (sid, str) => fact(sid, allText(sceneById[sid] ?? { title: "", reveals: [], stage: { kind: "elements", items: [] } }).includes(str), `scene does not show "${str}"`);
const fmt = (n) => n.toLocaleString("en-US");
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);


const near = (a, b, tol = 0.051) => Math.abs(a - b) <= tol;
// batching (L19 Part 2, P1, MCQ 3)
fact("c02-build1", 1 / 0.010 === 100, "100 img/s"); shows("c02-build1", "1 ÷ 0.010 s = 100");
fact("c02-build2", 16 / 0.040 === 400 && 40 > 1000 / 30 && Math.round(1000 / 30) === 33, "400 img/s, 40 > 33"); shows("c02-build2", "16 ÷ 0.040 = 400"); shows("c02-build2", "1000 ÷ 30 ≈ 33");
fact("c02-watch", near(32 / 0.064, 500) && 8 < 1000 / 60 && 64 > 1000 / 60 && Math.round(1000 / 60) === 17, "P1"); shows("c02-watch", "32 ÷ 0.064 = 500");
fact("c02-check", near(24 / 0.048, 500) && sceneById["c02-check"].check.answer === 1, "MCQ 3 key B");
// quantization sizes (MB = 1e6 bytes)
const MB = (p, bytes) => p * bytes / 1e6;
fact("c03", MB(25e6, 4) === 100 && MB(25e6, 2) === 50 && MB(25e6, 1) === 25 && MB(25e6, 0.5) === 12.5, "25 M sizes");
for (const s of ["100 MB", "50 MB", "25 MB", "12.5"]) shows("c03-build1", s);
const prec = Object.fromEntries(tables.prec.rows.map((r) => [r.head, r.cells]));
fact("c03-name", prec.fp32[1] === "100 MB" && prec["fp16 / bf16"][1] === "50 MB" && prec.int8[1] === "25 MB" && prec.int4[1] === "12.5 MB", "prec table");
fact("c03-watch", MB(12e6, 4) === 48 && MB(12e6, 1) === 12 && 48 / 12 === 4, "12 M"); shows("c03-watch", "48 → 12 MB = 4×");
fact("c03-watch", (25e6 * 4 / 1024 ** 2).toFixed(1) === "95.4", "95.4"); shows("c03-watch", "95.4");
fact("c03-exam", MB(8e6, 4) === 32 && MB(8e6, 2) === 16 && MB(8e6, 1) === 8 && MB(20e6, 4) === 80 && MB(20e6, 2) === 40 && MB(20e6, 1) === 20, "8 M, 20 M"); shows("c03-exam", "32 / 16 / 8 MB"); shows("c03-exam", "80 / 40 / 20 MB");
fact("c03-check", sceneById["c03-check"].check.answer === 1, "MCQ 5 key B");
// softmax temperature
const sm = (xs, T) => { const e = xs.map((x) => Math.exp(x / T)); const s = e.reduce((a, b) => a + b); return e.map((v) => (v / s).toFixed(3)); };
fact("c05-build1", eq(sm([2, 1, 0], 1), ["0.665", "0.245", "0.090"]) && eq(sm([2, 1, 0], 4), ["0.419", "0.326", "0.254"]), `softmax ${sm([2, 1, 0], 4)}`);
shows("c05-build1", "0.665, 0.245, 0.090"); shows("c05-build1", "0.419, 0.326, 0.254");
fact("c05", 91 - 83 === 8 && 89 - 83 === 6 && 100 / 10 === 10, "distillation"); shows("c05-build2", "recovered 6 of 8 points · 10× smaller");
fact("c05-check", sceneById["c05-check"].check.answer === 2, "MCQ 9 key C");
// depthwise-separable
const std = (k, ci, co) => k * k * ci * co, sep = (k, ci, co) => k * k * ci + ci * co;
const red = (k, ci, co) => std(k, ci, co) / sep(k, ci, co);
fact("c06", std(3, 64, 128) === 73728 && sep(3, 64, 128) === 8768 && red(3, 64, 128).toFixed(1) === "8.4" && near(red(3, 64, 128), 1 / (1 / 128 + 1 / 9), 1e-9), "64→128");
shows("c06-build", "576 + 8,192 = 8,768"); shows("c06-build", "8.4×"); shows("c06-why", "73,728");
fact("c06-build2", std(3, 32, 64) === 18432 && sep(3, 32, 64) === 2336 && red(3, 32, 64).toFixed(1) === "7.9" && std(3, 16, 32) === 4608 && sep(3, 16, 32) === 656 && red(3, 16, 32).toFixed(1) === "7.0", "practice");
shows("c06-build2", "18,432 vs 2,336 → 7.9×"); shows("c06-build2", "4,608 vs 656 → 7.0×");
fact("c06-check", sceneById["c06-check"].check.answer === 3, "MCQ 8 key D");
// does it fit
fact("c07-build2", MB(25e6, 4) > 50 && 80 > 30 && MB(8e6, 1) === 8 && 8 < 50 && 22 < 30, "fit"); shows("c07-build2", "8 M + int8 = 8 MB");
fact("c07-watch", MB(12e6, 4) === 48 && MB(12e6, 1) === 12 && 12 < 20 && 40 > 15, "P5"); shows("c07-watch", "12 MB");
fact("c07-check", MB(10e6, 1) === 10 && 10 < 15 && 35 > 20 && sceneById["c07-check"].check.answer === 0, "MCQ 10");
// roofline
const verdict = (fl, by, pk, bw) => (fl / by < pk / bw ? "memory-bound" : "compute-bound");
fact("c08-build2", 2 / 0.5 === 4 && 100e12 / 2e12 === 50 && verdict(2e9, 0.5e9, 100e12, 2e12) === "memory-bound", "worked");
shows("c08-build2", "2 ÷ 0.5 = 4"); shows("c08-build2", "100 ÷ 2 = 50");
fact("c08-check", sceneById["c08-check"].check.answer === String(3 / 0.5) && 60 / 1.5 === 40 && verdict(3e9, 0.5e9, 60e12, 1.5e12) === "memory-bound", "S2");
fact("c08-exam", 1 / 0.25 === 4 && 80 / 1.6 === 50, "P1"); shows("c08-exam", "1 ÷ 0.25 = 4 < 80 ÷ 1.6 = 50");
// latency budget and cost
fact("c10-build2", 5 + 20 + 6 === 31 && 31 <= 33 && 5 + 25 + 6 === 36, "33 ms"); shows("c10-build2", "5 + 20 + 6 = 31"); shows("c10-build2", "5 + 25 + 6 = 36");
fact("c10-watch", 8 + 30 + 15 === 53 && 8 + 40 + 15 === 63, "P3b"); shows("c10-watch", "8 + 30 + 15 = 53"); shows("c10-watch", "63");
fact("c10-exam", 6 + 27 + 9 === 42, "MCQ 4"); shows("c10-exam", "6 + 27 + 9 = 42");
const perM = (price, tp) => (price / (tp * 3600) * 1e6).toFixed(2);
fact("c10-build3", 200 * 3600 === 720000 && perM(3, 200) === "4.17" && (3 / 720000).toFixed(7) === "0.0000042", "$4.17"); shows("c10-build3", "720,000"); shows("c10-build3", "$4.17");
fact("c10-name2", 100 * 3600 === 360000 && perM(1.2, 100) === "3.33", "$3.33"); shows("c10-name2", "$3.33");
fact("c10-check", sceneById["c10-check"].check.answer === perM(2, 250), "S4 $2.22");
fact("c10-exam", perM(1.5, 150) === "2.78", "MCQ 8"); shows("c10-exam", "$2.78");
// edge vs cloud, KV cache
fact("c11-build2", 80 + 15 === 95 && 95 > 50 && 40 < 50 && 90 + 10 === 100 && 45 < 60, "edge/cloud"); shows("c11-build2", "95 ms"); shows("c11-build2", "90 + 10 = 100");
const tri = (n) => n * (n + 1) / 2;
fact("c11-build3", tri(1024) === 524800 && tri(1024) / 1024 === 512.5, "KV"); shows("c11-build3", "524,800"); shows("c11-build3", "512.5×");
fact("c11-check", sceneById["c11-check"].check.answer === 2, "MCQ 5 key C");
fact("c12-check", sceneById["c12-check"].check.answer === 1, "MCQ 6 key B");
fact("c09-check", sceneById["c09-check"].check.answer === 2, "MCQ 2 key C");
fact("c04-check", sceneById["c04-check"].check.answer === 1, "MCQ 7 key B");
fact("c01-check", sceneById["c01-check"].check.answer === 0, "MCQ 1 key A");
fact("c13-check", sceneById["c13-check"].check.answer === 0, "MCQ 10 key A");
// MCQ text verbatim from the CSVs
const csvText = ["19", "20"].map((n) => readFileSync(join(here, "..", "..", "sources", "cv", "portal", `cv_lecture_${n}_mcqs.csv`), "utf8")).join("\n");
for (const s of scenes) if (s.check && /worksheet MCQ/.test(s.source)) {
  fact(s.id, csvText.includes(s.check.prompt), "prompt not verbatim from the CSV");
  for (const o of s.check.options) fact(s.id, csvText.includes(o), `option not verbatim: ${o.slice(0, 40)}`);
}
// does each DECIDE row of the worksheets appear?
fact("c07-build", tables.l19decide.rows.length === 9, "L19 DECIDE has 9 rows");
fact("c13-build4", tables.l20a.rows.length + tables.l20b.rows.length === 11, "L20 DECIDE has 11 rows");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "latency": /\blatenc(?:y|ies)\b/i,
  "shippable": /\bshippable\b/i,
  "trade-off": /\btrade-?offs?\b/i,
  "throughput": /\bthroughputs?\b/i,
  "batching": /\bbatch\w*/i,
  "profiling": /\bprofil\w*/i,
  "quantization": /\bquantiz\w*/i,
  "PTQ": /\bPTQ\b|post-training quantization/i,
  "QAT": /\bQAT\b|quantization-aware/i,
  "calibration": /\bcalibrat\w*/i,
  "scale factor": /\bscale factors?\b/i,
  "pruning": /\bprun\w*/i,
  "unstructured pruning": /\bunstructured\b/i,
  "structured pruning": /(?<!un)\bstructured\b/i,
  "sparsity": /\bsparsity\b/i,
  "lottery ticket": /\blottery\b/i,
  "knowledge distillation": /\bdistil\w*/i,
  "teacher": /\bteachers?\b/i,
  "student": /\bstudents?\b/i,
  "soft targets": /\bsoft targets?\b/i,
  "temperature": /\btemperature\b/i,
  "feature distillation": /\bfeature distillation\b/i,
  "depthwise-separable convolution": /\bseparable\b/i,
  "depthwise": /\bdepthwise\b/i,
  "pointwise": /\bpointwise\b/i,
  "MobileNet": /\bMobileNet\w*/,
  "EfficientNet": /\bEfficientNet\w*/,
  "NAS": /\bNAS\b|architecture search/,
  "re-validation": /\bre-?validat\w*/i,
  "TPU": /\bTPUs?\b/, "NPU": /\bNPUs?\b/, "FPGA": /\bFPGAs?\b/,
  "arithmetic intensity": /\barithmetic intensity\b/i,
  "ridge point": /\bridge\b/i,
  "roofline": /\broofline\b/i,
  "memory-bound": /\bmemory-bound\b/i,
  "compute-bound": /\bcompute-bound\b/i,
  "inference runtime": /\bruntimes?\b/i,
  "operator fusion": /\bfus(?:e|ed|es|ing|ion)\b/i,
  "ONNX": /\bONNX\b/,
  "TensorRT": /\bTensorRT\b/,
  "model server": /\bmodel servers?\b/i,
  "dynamic batching": /\bdynamic batching\b/i,
  "autoscaling": /\bautoscal\w*/i,
  "latency budget": /\blatency budgets?\b/i,
  "cost per inference": /\bcost per inference\b/i,
  "edge": /\bedge\b/i,
  "cloud": /\bcloud\b/i,
  "hybrid": /\bhybrid\b/i,
  "KV cache": /\bKV\b/,
  "flash attention": /\bflash attention\b/i,
  "token reduction": /\btoken reduction\b/i,
  "speculative decoding": /\bspeculative\b/i,
  "data drift": /\bdrift\w*/i,
  "concept drift": /\bconcept drift\b/i,
  "MLOps": /\bMLOps\b/,
  "A/B testing": /\bA\/B\b/,
  "canary": /\bcanary\b/i,
  "rollback": /\brollback\b|\broll back\b/i,
  "confidence threshold": /\bconfidence thresholds?\b/i,
  "fallback": /\bfallbacks?\b/i,
  "deployment design": /\bdeployment design\b/i,
};
const ABBR = {
  "ms": [/\bms\b/, /milliseconds?/i], "MB": [/\bMB\b/, /megabytes?/i], "GPU": [/\bGPUs?\b/, /graphics processing unit/i], "CPU": [/\bCPUs?\b/, /central processing unit/i],
  "fps": [/\bfps\b/, /frames per second/i], "FLOPs": [/\bFLOPs?\b/, /floating-point operations?/i], "NMS": [/\bNMS\b/, /non-maximum suppression/i],
  "fp32": [/\bfp32\b/, /32-bit floating point/i], "int8": [/\bint8\b/, /8-bit integer/i], "int4": [/\bint4\b/, /4-bit integer/i],
  "LLM": [/\bLLMs?\b/, /large language model/i], "MLLM": [/\bMLLMs?\b/, /multimodal large language model/i], "SAM": [/\bSAM\b/, /Segment Anything/i],
  "API": [/\bAPI\b/, /application programming interface/i], "OCR": [/\bOCR\b/, /optical character recognition/i],
  "SRAM": [/\bSRAM\b/, /static RAM|static random/i], "DRAM": [/\bDRAM\b/, /dynamic RAM|dynamic random/i], "HBM": [/\bHBM\b/, /high-bandwidth memory/i],
  "ReLU": [/\bReLU\b/, /rectified linear unit/i],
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
const noTicks = (t) => t.replace(/`[^`]*`/g, "");
// prose that may not use a term early: titles, reveal text and cues (backtick code removed), non-code stage
// labels, table text, check prompt and why. Code elements are the code being taught; options explain distractors.
const lintText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [noTicks(r.text), r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.filter((e) => e.type !== "code" && e.type !== "char").map((e) => e.text));
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]), s.stage.reason ?? ""); }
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
        const body = noTicks(r.text) + "\n" + (r.hinglish ?? "");
        const bolds = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        const bi = [...body.matchAll(/\*\*(.+?)\*\*/g)].find((b) => b[1].toLowerCase() === term.toLowerCase())?.index;
        for (const m of body.matchAll(g)) {
          if (bolds.some(([a, z]) => m.index >= a && m.index < z)) continue;
          if (ri < at.reveal || (ri === at.reveal && bi !== undefined && m.index < bi)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
        }
      });
    }
  }
}

let interactive = 0;
const CHECK_SRC = /^Portal|^Mid-sem|^L\d+ worksheet/;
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
    if (!s.check.options && (!s.check.wrong || Object.keys(s.check.wrong).length < 1)) err(s.id, "a typed check needs at least one typed-wrong reason");
    if (!CHECK_SRC.test(s.source ?? "")) err(s.id, "a check must be a real question or an instructor program (source)");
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
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (!s.check.options && new RegExp(`\\b${a}\\b`).test(e.text)) err(s.id, `stage element ${e.id} shows the typed answer`);
    for (const t of [...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {})]) { if (MARK_RE.test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`); MARK_RE.lastIndex = 0; }
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 32) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
  if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.type === "label" && Array.from(e.text).length > 90) err(s.id, `label ${e.id} too long`);
}

const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, exam: 7, recap: 0 };
const RANK_LOOSE = (k) => (k === "build" || k === "name" ? 2 : RANK[k]); // build and name may alternate (spec order per idea)
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  const isRecap = kinds.includes("recap");
  for (let i = 1; i < kinds.length; i++) if (RANK_LOOSE(kinds[i]) < RANK_LOOSE(kinds[i - 1])) err(c.id, `scene order ${kinds.join(" → ")}`);
  for (const k of isRecap ? ["recap", "exam"] : ["why", "build", "name", "exam"]) if (!kinds.includes(k)) err(c.id, `missing ${k} scene`);
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (!isRecap && hing === 0) err(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) err(s.id, "Hinglish cue without 'Yaad rakho'");
  // a check comes after the concept's first build and name
  const ci = kinds.indexOf("check");
  if (ci >= 0 && (kinds.indexOf("build") > ci || kinds.indexOf("name") > ci || kinds.indexOf("build") < 0)) err(c.id, "check before build/name");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);

const wantLinks = ["/pdf/CV_Coding_Guide.pdf", "/pdf/CV_Syllabus_Exam_Guide.pdf", "/pdf/CV_Numericals_by_Pattern.pdf", "/pdf/CV_Practice_Bank.pdf"];
fact("links", eq((walk.links ?? []).map((l) => l.href), wantLinks), "links field");
fact("recap", /finish screen/i.test(allText(scenes.filter((s) => s.kind === "recap").at(-1))), "final recap points to the finish-screen PDFs");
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
console.log(`(b) facts recomputed: ${facts} (depthwise 73,728 → 8,768, roofline 4 < 50, $4.17 per million)`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
