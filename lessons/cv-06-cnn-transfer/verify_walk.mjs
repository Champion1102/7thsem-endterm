// Verifies lessons/cv-06-cnn-transfer/walk.json (walkthrough v2, Computer Vision block 06, L6).
//   node lessons/cv-06-cnn-transfer/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout: every
//     elements stage is simulated reveal by reveal (appear, hide, set, fly, copy), so nothing overlaps,
//     leaves the 1000×600 stage or outgrows its box, and no arrow touches a hidden element; tables fit
//     at >= 24 px (sets included);
// (b) every number is recomputed (parameter counts, output sizes, receptive fields, BN by hand,
//     gradient highway, ResNet18 head counts, LR schedules) and compared with the text and cells;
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
const FOLDER = "cv-06-cnn-transfer";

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

// parameter counts and output sizes (CNN_Practice_Codes formulas)
const conv = (cin, cout, k, bias = true) => cout * cin * k * k + (bias ? cout : 0);
const side = (n, k, s, p) => Math.floor((n + 2 * p - k) / s) + 1;
fact("formula", conv(3, 64, 3) === 1792 && conv(3, 64, 3) + 2 * 64 === 1920, "program 1 counts");
fact("formula", 3 * 3 * 3 === 27 && 64 * 28 === 1792, "27 weights, 28 per filter, 1,792");
shows("c01-build1", "64 · 28 = 1,792"); shows("c01-build2", fmt(conv(3, 64, 3))); shows("c01-build2", "1,920");
fact("c01-build2", side(224, 3, 1, 1) === 224 && Math.floor(224 / 2) === 112, "224 → 224 → 112");
shows("c01-build2", "64×112×112");
fact("c01-watch", side(224, 3, 1, 0) === 222, "padding 0 → 222"); shows("c01-watch", "= 222");
const s96 = [side(96, 3, 2, 1)]; s96.push(side(s96[0], 3, 2, 1)); s96.push(side(s96[1], 3, 2, 1));
fact("c01-watch", s96.join(",") === "48,24,12" && 64 * 12 * 12 === 9216, `stride-2 sides ${s96}`);
shows("c01-watch", "96 → 48 → 24 → 12"); shows("c01-watch", "9,216");
fact("c01-check", String(conv(3, 32, 5)) === sceneById["c01-check"].check.answer && conv(3, 32, 5) + 64 === 2496, "conv(3,32,5) = 2432, +BN 2496");
shows("c01-check", "2,496");
// receptive field and two 3x3 vs 5x5
const rf = (layers, k = 3) => 1 + layers * (k - 1);
fact("c02", rf(1) === 3 && rf(2) === 5 && rf(3) === 7, "receptive fields 3, 5, 7");
fact("c02", 2 * 9 === 18 && 25 === 5 * 5 && 3 * 9 === 27 && 7 * 7 === 49, "18/25, 27/49");
fact("c02", 64 * 64 * 25 === 102400 && 2 * 64 * 64 * 9 === 73728, "64-channel counts");
fact("c02", 2 * 32 * 32 * 9 === 18432 && 32 * 32 * 25 === 25600, "program 2 counts");
shows("c02-build2", "102,400 vs 73,728"); shows("c02-name", "18 vs 25 · 27 vs 49");
// gradient highway
fact("c04", Math.abs(0.5 ** 3 - 0.125) < 1e-12 && 0.5 ** 10 < 0.0015 && 0.5 ** 10 > 0.0005, "0.5^10 ≈ 0.001");
fact("c06", Math.round(1.5 ** 10) === 58 && 1.5 ** 3 === 3.375, "1.5^10 ≈ 58, 1.5^3 = 3.375");
cellIs("c06-build2", "plain: × 0.5:3 layers", "0.125"); cellIs("c06-build2", "+ x path: × 1.5:3 layers", "3.375");
cellIs("c06-build2", "+ x path: × 1.5:10 layers", String(Math.round(1.5 ** 10))); cellIs("c06-build2", "plain: × 0.5:10 layers", (0.5 ** 10).toFixed(3));
// batch norm by hand: [2,4,6,8], population variance
const xs = [2, 4, 6, 8];
const mean = xs.reduce((a, b) => a + b) / 4;
const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / 4);
fact("c05-build1", mean === 5 && Math.abs(sd - Math.sqrt(5)) < 1e-12 && r2(sd) === "2.24", "mean 5, sd √5");
for (const x of xs) {
  cellIs("c05-build1", `${x}:− mean 5`, String(x - mean).replace("-", "−"));
  cellIs("c05-build1", `${x}:÷ 2.24`, r2((x - mean) / sd));
  cellIs("c05-build1", `${x}:× 2 + 1`, r2(2 * (x - mean) / sd + 1));
}
// ResNet18 heads (verified with torchvision in the scratchpad: 11,689,512 total, layer4 8,393,728)
const head = (inF, n) => inF * n + n;
fact("c09", head(512, 7) === 3591 && head(512, 10) === 5130 && head(2048, 4) === 8196, "head counts");
fact("c09", 11689512 - head(512, 1000) + head(512, 7) === 11180103, "11,180,103 total after swap");
fact("c09", 8393728 + head(512, 6) === 8396806, "layer4 + 6-class head");
fact("c09", Math.round((100 * 8396806) / (11689512 - head(512, 1000) + head(512, 6))) === 75, "≈75% trainable");
shows("c09-build1", "3,591"); shows("c09-build3", "8,393,728"); shows("c09-exam", "8,196"); shows("c09-exam", "5,130");
fact("c09-build3", 0.001 / 10 === 0.0001, "LR/10"); shows("c09-build3", "0.0001");
// LR schedules
const step = (e) => 0.1 * (e >= 60 ? 0.01 : e >= 30 ? 0.1 : 1);
const cos = (e) => 0.1 * (1 + Math.cos((Math.PI * e) / 100)) / 2;
const fmtLR = (x) => (x < 1e-9 ? "0" : String(+x.toFixed(3)));
for (const e of [0, 25, 50, 75, 100]) {
  cellIs("c10-build1", `epoch ${e}:step: ÷10 at 30, 60`, fmtLR(step(e)));
  cellIs("c10-build1", `epoch ${e}:cosine`, fmtLR(cos(e)));
}
fact("c10-build2", [1, 2, 3, 4, 5].map((e) => (0.1 * e / 5).toFixed(2)).join(" ") === "0.02 0.04 0.06 0.08 0.10", "warmup ramp");

// check answers (keys from the portal / worksheet CSV)
const ans = (sid) => { const c = sceneById[sid].check; return c.options ? c.options[c.answer] : c.answer; };
fact("c02-check", /^18 vs 25.*5×5/.test(ans("c02-check")), "Mid-sem Q20 key");
fact("c03-check", /dropout and data augmentation/.test(ans("c03-check")), "MCQ 6.11 key");
fact("c04-check", /degradation/.test(ans("c04-check")), "Mid-sem Q15 key");
fact("c05-check", /running averages/.test(ans("c05-check")), "MCQ 6.4 key");
fact("c06-check", /F\(x\) = 0/.test(ans("c06-check")), "MCQ 6.14 key");
fact("c08-check", /Freeze the early layers/.test(ans("c08-check")), "Mid-sem Q13 key");
fact("c09-check", /^0,/.test(ans("c09-check")), "bug → 0");
fact("c10-check", /Step decay or cosine/.test(ans("c10-check")), "MCQ 6.5 key");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "parameter count": /parameter counts?/i,
  "output-size formula": /output-size formula/i,
  "receptive field": /receptive fields?/i,
  "degradation problem": /degradation/i,
  "vanishing gradient": /vanish\w*/i,
  "batch normalization": /batch normali[sz]ation|\bBN\b/,
  "running statistics": /running (?:statistics|stats|average)/i,
  "skip connection": /skip connections?|residual connections?|\bskip path\b/i,
  "residual block": /residual blocks?/i,
  "bottleneck block": /bottleneck/i,
  "transfer learning": /transfer learning/i,
  "pretrained weights": /pretrained|pre-trained/i,
  "backbone": /backbones?/i,
  "head": /\bheads?\b/i,
  "freezing": /\bfreez\w*|\bfrozen\b/i,
  "feature extraction": /feature extraction/i,
  "fine-tuning": /fine-tun\w*/i,
  "discriminative learning rates": /discriminative/i,
  "learning-rate schedule": /schedul\w*/i,
  "warmup": /warm-?up/i,
  "step decay": /step decay/i,
  "cosine annealing": /cosine annealing/i,
};
const ABBR = {
  "CNN": [/\bCNNs?\b/, /convolutional neural network/i],
  "ReLU": [/\bReLUs?\b/, /rectified linear unit/i],
  "GPU": [/\bGPUs?\b/, /graphics processing unit/i],
  "VGG": [/\bVGG\b/, /Visual Geometry Group/i],
  "ResNet": [/\bResNet\b/, /residual network/i],
  "BN": [/\bBN\b/, /batch normali[sz]ation/i],
  "LR": [/\bLRs?\b/, /learning rate/i],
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
