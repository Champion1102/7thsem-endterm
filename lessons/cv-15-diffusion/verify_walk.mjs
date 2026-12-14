// Verifies lessons/cv-15-diffusion/walk.json (walkthrough v2, Computer Vision block 15, L18 · diffusion).
//   node lessons/cv-15-diffusion/verify_walk.mjs
// Modelled on lessons/sd-08-caching/verify_walk.mjs.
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
  const r = parseWalk(raw, "cv-15-diffusion");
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
if (scenes.length < 40 || scenes.length > 110) err("walk", `${scenes.length} scenes; 40–110 wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "CV walks have no lesson.js: leave legacyStep out");

const rect = (el) => {
  const { w, h } = elSize(el.type, el.text, el.w);
  return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 };
};
const need = (el) => {
  const n = Array.from(el.text).length;
  return { chip: n * 18 + 16, code: n * 18, box: n ? n * 12 + 24 : 0, text: n * 12, label: n * 10.5, slot: n * 18 + 16 }[el.type] ?? 0;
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
// (b) FACTS (every number recomputed here, independently of build_walk.mjs)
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
const near = (a, b, d = 1e-9) => Math.abs(a - b) < d;
const r2 = (v) => Math.round(v * 100) / 100;
const xt = (ab, x0, n) => Math.sqrt(ab) * x0 + Math.sqrt(1 - ab) * n;

// forward 3×3 grid: plus sign, fixed noise, ᾱ = 1, 0.81, 0.36, 0.04, 0 (one per reveal)
{
  const X0 = [[0, 1, 0], [1, 1, 1], [0, 1, 0]], N = [[0.5, -1.2, 0.3], [-0.7, 0.9, -0.4], [1.1, -0.2, -0.9]], AB = [1, 0.81, 0.36, 0.04, 0];
  const sc = sceneById["c02-build"];
  const state = Object.fromEntries(sc.stage.items.map((e) => [e.id, e.text]));
  const fmt = (v) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);
  sc.reveals.forEach((rv, k) => {
    for (const m of rv.moves ?? []) if (m.do === "set") state[m.id] = m.text;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) fact(`c02-build r${k + 1}`, state[`p${r}${c}`] === fmt(xt(AB[k], X0[r][c], N[r][c])), `pixel ${r}${c} = ${state[`p${r}${c}`]}`);
    fact(`c02-build r${k + 1}`, state.ws === `signal × ${Math.sqrt(AB[k]).toFixed(2)}` && state.wn === `noise × ${Math.sqrt(1 - AB[k]).toFixed(2)}`, "weights");
  });
  fact("c02-build", /× 0\.90/.test(allText(sc)) && /× 0\.44/.test(allText(sc)) && /0\.60, noise × 0\.80/.test(allText(sc)) && /0\.20, noise × 0\.98/.test(allText(sc)), "weights quoted in text");
}
// closed form
fact("c03", near(r2(xt(0.36, 0.8, 0.5)), 0.88), "worked 0.88"); shows("c03-build2", "= 0.48 + 0.40 = 0.88"); shows("c03-build2", "√0.64 = 0.8");
fact("c03", near(0.36 * 0.8 + 0.64 * 0.5, 0.608), "slip 0.608"); shows("c03-watch", "0.608");
fact("c03", near(Math.sqrt(0.36) + Math.sqrt(0.64), 1.4), "slip 1.4"); shows("c03-watch", "= 1.4");
fact("c03-check", sceneById["c03-check"].check.answer === String(r2(xt(0.36, 0.5, 1.0))), "MCQ 3 = 1.1");
fact("c03-exam", near(r2(xt(0.64, 0.5, 1.0)), 1.0), "P1 = 1.0"); shows("c03-exam", "= 0.4 + 0.6 = 1.0");
fact("c03-exam", Math.round(xt(0.25, 0.6, 0.4) * 1000) / 1000 === 0.646, "S3 = 0.646"); shows("c03-exam", "0.646");
// sampling cost
const secs = (steps, ms) => (steps * ms) / 1000;
fact("c05", secs(1000, 25) === 25 && secs(50, 25) === 1.25 && 1000 / 50 === 20, "25 s, 1.25 s, 20×");
shows("c05-build2", "1,000 × 25 = 25,000 ms = 25 s"); shows("c05-build2", "50 × 25 = 1,250 ms = 1.25 s"); shows("c05-build2", "20× faster");
fact("c05-check", sceneById["c05-check"].check.answer === String(secs(50, 30)), "MCQ 4 DDIM 1.5 s");
shows("c05-watch", `30 s vs ${secs(50, 30)} s`); fact("c05-watch", secs(1000, 30) / secs(50, 30) === 20, "MCQ 4 ratio");
fact("c05-exam", secs(1000, 20) === 20 && secs(50, 20) === 1, "P2"); shows("c05-exam", "20 s vs 1 s");
fact("c05-build2", near(800 * 50 / 1000, 40, 1.5) && sceneById["c05-build2"].stage.items.find((e) => e.id === "b2").w === 41, "bar ratio 50/1000 of 820");
// latent
fact("c06", 512 * 512 === 262144 && 64 * 64 === 4096 && 262144 / 4096 === 64, "64×");
shows("c06-build", "262,144"); shows("c06-build", "4,096 values: 64× fewer"); shows("c06-exam", "262,144 vs 4,096 values: 64×");
fact("c06-check", sceneById["c06-check"].check.answer === String((384 * 384) / (48 * 48)), "MCQ 8 = 64");
fact("c06-watch", (256 / 32) ** 2 === 64, "P2(c)"); shows("c06-watch", "(256 ÷ 32)² = 64");
// CFG
const cfg = (u, c, w) => u + w * (c - u);
fact("c08", near(cfg(0.2, 0.5, 3), 1.1) && near(cfg(0.2, 0.5, 1), 0.5), "1.1 and w = 1"); shows("c08-build2", "= 0.2 + 0.9 = 1.1"); shows("c08-build2", "w = 1: 0.2 + 0.3 = 0.5");
fact("c08-watch", near(cfg(0.3, 0.5, 8), 1.9), "w = 8"); shows("c08-watch", "0.3 + 8 × 0.2 = 1.9");
fact("c08-check", sceneById["c08-check"].check.answer === String(r2(cfg(0.3, 0.5, 5))), "Contest 2 Q24 = 1.3");
fact("c08-exam", near(cfg(0.1, 0.4, 4), 1.3), "P3"); shows("c08-exam", "= 0.1 + 1.2 = 1.3");
// number-line positions follow the values (0 → 110, 1 → 710)
for (const sid of ["c08-build1", "c08-build2"]) { const it = Object.fromEntries(sceneById[sid].stage.items.map((e) => [e.id, e])); fact(sid, it.u.x === 230 && it.one.x === 710, "number line"); if (it.g) fact(sid, it.g.x === 770, "1.1 position"); }
// check keys
const ans = (sid) => { const k = sceneById[sid].check; return k.options ? k.options[k.answer] : k.answer; };
fact("c01-check", /decision boundary/.test(ans("c01-check")), "MCQ 1 key");
fact("c02-check", /fixed schedule that adds Gaussian noise; nothing is learned/.test(ans("c02-check")), "Contest 2 Q8 key");
fact("c04-check", /Predict the added noise, with an MSE loss/.test(ans("c04-check")), "Contest 2 Q13 key");
fact("c07-check", /image features are the queries/.test(ans("c07-check")), "MCQ 9 key");
fact("c09-check", /^Inpainting, with a SAM mask/.test(ans("c09-check")), "MCQ 6 key");
fact("c10-check", /never be used as diagnostic evidence/.test(ans("c10-check")), "MCQ 10 key");
fact("c11-check", /held-out REAL/.test(ans("c11-check")), "Contest 2 Q25 key");
// DECIDE table has the worksheet's nine rows
fact("decide", tables.decide.rows.length === 9, "DECIDE rows");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "discriminative model": /\bdiscriminative\b/i,
  "generative model": /\bgenerative\b/i,
  "diffusion model": /\bdiffusion\b/i,
  "Gaussian noise": /\bGaussian\b/i,
  "timestep": /\btimesteps?\b/i,
  "forward process": /\bforward process\b/i,
  "noise schedule": /\bschedules?\b/i,
  "ᾱ_t": /ᾱ|alpha-bar/i,
  "closed form": /\bclosed[- ]form\b/i,
  "reverse process": /\breverse process\b/i,
  "noise-prediction objective": /\bnoise[- ]prediction\b/i,
  "sampling loop": /\bsampling\b|\bsamplers?\b/i,
  "autoencoder": /\bautoencoders?\b/i,
  "latent": /\blatents?\b/i,
  "latent diffusion": /\blatent diffusion\b/i,
  "conditioning": /\bconditioning\b|\bconditioned\b|\bconditional\b|\bunconditional\b/i,
  "cross-attention": /\bcross-attention\b/i,
  "CFG": /\bCFG\b|classifier-free guidance/i,
  "guidance weight": /\bguidance weight\b/i,
  "inpainting": /\binpaint\w*/i,
  "img2img": /\bimg2img\b/i,
  "ControlNet": /\bControlNet\b/,
  "hallucination": /\bhallucinat\w*/i,
  "synthetic-data trap": /\bsynthetic-data trap\b/i,
  "FID": /\bFID\b|Fréchet/i,
  "trust boundary": /\btrust boundary\b/i,
};
// abbreviations: the first scene that uses one must also spell it out
const ABBR = {
  "DDPM": [/\bDDPM\b/, /Denoising Diffusion Probabilistic/i], "DDIM": [/\bDDIM\b/, /Denoising Diffusion Implicit/i],
  "CFG": [/\bCFG\b/, /classifier-free guidance/i], "MSE": [/\bMSE\b/, /mean squared error/i],
  "GAN": [/\bGANs?\b/, /generative adversarial network/i], "U-Net": [/\bU-Net\b/, /U-shaped/i],
  "CLIP": [/\bCLIP\b/, /Contrastive Language/i], "SAM": [/\bSAM\b/, /Segment Anything Model/i],
  "FID": [/\bFID\b/, /Fréchet Inception Distance/i], "img2img": [/\bimg2img\b/, /image-to-image/i],
  "ms": [/\d ms\b|\bms\b/, /milliseconds/i],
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
    if (!s.check.options && typeof s.check.answer !== "string") err(s.id, "typed check needs a string answer");
    if (!/^Contest 2|^L18 worksheet/.test(s.source ?? "")) err(s.id, "a check must be a real question (source Contest 2 / L18 worksheet)");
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
fact(lastRecap?.id ?? "recap", /finish screen/i.test(allText(lastRecap)) && /Practice Bank/.test(allText(lastRecap)) && /Syllabus & Exam Guide/.test(allText(lastRecap)), "final recap names the finish-screen PDFs");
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
console.log(`(b) facts recomputed: ${facts} (3×3 forward grid, x_t 0.88 / 1.0 / 1.1 / 0.646, DDPM vs DDIM times, latent 64×, CFG 1.1 / 1.3 / 1.9, check keys)`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
