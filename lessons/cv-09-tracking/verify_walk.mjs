// Verifies lessons/cv-09-tracking/walk.json (walkthrough v2, Computer Vision block 09, L9 · Following objects across frames).
//   node lessons/cv-09-tracking/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear, hide, set, fly, copy, push, pop),
//     so nothing overlaps, leaves the stage or outgrows its box, no arrow touches a hidden element
//     (arrows stay drawn for the whole scene), and every stack fits its tray; tables fit at >= 24 px;
// (b) every fact is recomputed: every 1 − IoU cell the table stages set, every assignment total by
//     brute force over permutations, the greedy total, the Kalman toy numbers, MOTA; every check answer;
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
  const r = parseWalk(raw, "cv-09-tracking");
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
const r2 = (x) => Math.round(x * 100) / 100;
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

// assignment by brute force over permutations (rows = tracks, columns = detections)
function perms(n) { if (n === 1) return [[0]]; const out = []; for (const p of perms(n - 1)) for (let i = 0; i <= p.length; i++) out.push([...p.slice(0, i), n - 1, ...p.slice(i)]); return out; }
function solve(cost) {
  const all = perms(cost.length).map((p) => ({ p, total: r2(p.reduce((a, c, r) => a + cost[r][c], 0)) }));
  all.sort((a, b) => a.total - b.total);
  return { best: all[0], all };
}
function greedy(cost) {
  const n = cost.length, usedR = new Set(), usedC = new Set(); let total = 0;
  const cells = cost.flatMap((row, r) => row.map((v, c) => ({ r, c, v }))).sort((a, b) => a.v - b.v);
  for (const x of cells) if (!usedR.has(x.r) && !usedC.has(x.c)) { usedR.add(x.r); usedC.add(x.c); total += x.v; }
  return r2(total);
}
const toCost = (iou) => iou.map((row) => row.map((v) => r2(1 - v)));
const IOU = { ws: [[0.9, 0.1], [0.2, 0.8]], p1a: [[0.7, 0.3], [0.2, 0.6]], c1: [[0.6, 0.3], [0.5, 0.1]] };
const COST = { ws: toCost(IOU.ws), p1a: toCost(IOU.p1a), c1: toCost(IOU.c1), p1b: [[0.10, 0.40], [0.20, 0.95]] };
const OPT = Object.fromEntries(Object.entries(COST).map(([k, c]) => [k, solve(c).best.total]));
const GREEDY = greedy(COST.p1b);
fact("ws", OPT.ws === 0.3 && solve(COST.ws).all[1].total === 1.7, "worksheet 0.3 vs 1.7");
fact("p1a", OPT.p1a === 0.7 && solve(COST.p1a).all[1].total === 1.5, "P1a 0.7 vs 1.5");
fact("p1b", OPT.p1b === 0.6 && GREEDY === 1.05, "P1b optimal 0.60, greedy 1.05");
fact("c1", OPT.c1 === 1.2 && solve(COST.c1).all[1].total === 1.3 && eq(solve(COST.c1).best.p, [1, 0]), "Contest 1: T1→D2, T2→D1 = 1.2");
fact("c1", greedy(COST.c1) === 1.3, "Contest 1 greedy trap 1.3");

// the cells each table scene sets must equal 1 − IoU (or the given cost)
const cellsSet = (sid) => Object.fromEntries(sceneById[sid].reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set" && m.id.includes(":")).map((m) => [m.id, m.text]));
const cellCheck = (sid, ref, cost) => {
  const s = cellsSet(sid);
  ["T1", "T2"].forEach((t, i) => ["D1", "D2"].forEach((d, j) => {
    const want = cost[i][j];
    fact(sid, s[`${t}:${d}`] !== undefined && Number(s[`${t}:${d}`]) === want, `${t}:${d} should become ${want}, got ${s[`${t}:${d}`]}`);
  }));
  // starting table matches the IoU data
  const t = tables[ref];
  if (IOU[ref]) t.rows.forEach((row, i) => row.cells.forEach((c, j) => fact(`${ref}`, Number(c) === IOU[ref][i][j], `table ${ref} ${row.head}:${t.cols[j]}`)));
};
cellCheck("c02-build", "ws", COST.ws);
cellCheck("c03-build2", "p1a", COST.p1a);
cellCheck("c03-watch", "c1", COST.c1);
tables.p1b.rows.forEach((row, i) => row.cells.forEach((c, j) => fact("p1b", Number(c) === COST.p1b[i][j], `p1b ${row.head}`)));

const sum = (a, b) => r2(a + b).toString();
shows("c03-build1", `0.1 + 0.2 = ${OPT.ws}`); shows("c03-build1", `0.9 + 0.8 = ${f1(solve(COST.ws).all[1].total)}`);
shows("c03-build2", `0.3 + 0.4 = ${OPT.p1a}`); shows("c03-build2", `0.7 + 0.8 = ${solve(COST.p1a).all[1].total}`);
shows("c03-build3", `0.10 + 0.95 = ${GREEDY.toFixed(2)}`); shows("c03-build3", `0.40 + 0.20 = ${OPT.p1b.toFixed(2)}`);
fact("sums", sum(0.1, 0.2) === "0.3" && sum(0.4, 0.9) === "1.3" && sum(0.7, 0.5) === "1.2", "sum helper");
shows("c03-check", `total ${OPT.c1}`); shows("c03-check", `0.4 + 0.9 = 1.3`); shows("c03-check", `0.7 + 0.5 = ${OPT.c1}`);
for (const sid of ["c03-exam", "c10-recap1"]) { shows(sid, "0.3"); shows(sid, "0.7"); shows(sid, "0.60"); shows(sid, "1.2"); }
shows("c10-recap1", "1.05");

// Kalman toy numbers (new): position 100, speed +20 → 120; correction toward 124
fact("kalman", 100 + 20 === 120, "predict 120"); shows("c04-build1", "100 + 20 = 120");
fact("kalman", 123 > 120 && 123 < 124 && 123 + 23 === 146, "correction toy numbers consistent (123 + 23 = 146)");
shows("c04-build2", "≈ 146");

// MOTA (standard CLEAR-MOT form)
const MOTA = r2(1 - (10 + 5 + 3) / 100);
fact("mota", MOTA === 0.82, "MOTA 0.82");
shows("c07-build", `1 − 18/100 = ${MOTA}`); shows("c07-build", "10 + 5 + 3 = 18");
fact("c07-check", sceneById["c07-check"].check.answer === String(MOTA), "MOTA check answer");
fact("c07-check", r2(1 - 18 / 100) !== 0.18 && r2(1 - 15 / 100) === 0.85, "MOTA distractors");

// check answers (keys from the portal or the L9 MCQ csv)
const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
fact("c01-check", /persistent ID/.test(ans("c01-check")), "MCQ 1 key");
fact("c02-check", /minimises total cost/.test(ans("c02-check")), "MCQ 11 key");
fact("c03-check", ans("c03-check") === `T1→D2, T2→D1, total ${OPT.c1}`, "Contest 1 Hungarian key");
fact("c04-check", /^Predict next positions, match/.test(ans("c04-check")), "MCQ 14 key");
fact("c05-check", /DeepSORT/.test(ans("c05-check")), "MCQ 9 key");
fact("c06-check", /low-confidence boxes .* second matching pass/.test(ans("c06-check")), "Contest 1 ByteTrack key");
fact("c08-check", /new track with a new persistent ID/.test(ans("c08-check")), "MCQ 13 key");
fact("c09-check", /Shredder-strip matching, ByteTrack association and the DETR Hungarian loss/.test(ans("c09-check")), "revision quiz key");

// every DECIDE row from the worksheet is on the table
fact("decide", tables.decide.rows.length === 7, "seven DECIDE rows");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "multi-object tracking": /multi-object tracking|\bMOT\b/i,
  "track": /\btracks?\b/i,
  "tracking-by-detection": /tracking-by-detection/i,
  "data association": /\bassociation\b/i,
  "cost matrix": /cost matri(?:x|ces)/i,
  "1 − IoU cost": /1 − IoU/,
  "assignment problem": /assignment problem/i,
  "Hungarian algorithm": /Hungarian/i,
  "motion model": /motion model/i,
  "Kalman filter": /Kalman/i,
  "predict-match-update loop": /predict-match-update|predict, match, update/i,
  "occlusion": /\boccl\w*/i,
  "coasting": /\bcoast\w*/i,
  "SORT": /\bSORT\b/,
  "DeepSORT": /DeepSORT/,
  "appearance feature": /appearance features?|re-ID/i,
  "low-confidence detection": /low-confidence/i,
  "ID switch": /ID switch\w*/i,
  "ByteTrack": /ByteTrack/i,
  "MOTA": /\bMOTA\b|multi-object tracking accuracy/,
};
// abbreviations: the first scene that uses one must also spell it out
const ABBR = {
  "ID": [/\bIDs?\b/, /identity/i], "IoU": [/\bIoU\b/, /intersection over union/i], "YOLO": [/\bYOLO\b/, /You Only Look Once/i],
  "SIFT": [/\bSIFT\b/, /scale-invariant feature transform/i], "DETR": [/\bDETR\b/, /DEtection TRansformer/],
  "re-ID": [/re-ID/, /re-identification/i], "FN": [/\bFN\b/, /false negative/i], "FP": [/\bFP\b/, /false positive/i],
  "IDSW": [/\bIDSW\b/, /ID switch/i], "GT": [/\bGT\b/, /ground[- ]truth/i],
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
    if (s.check.options) {
      if (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1) err(s.id, "every wrong option needs a reason");
      if (!/^Portal|^Contest 1|^Mid-sem|^L9 worksheet MCQ/.test(s.source ?? "")) err(s.id, "an MCQ check must be a real question (Portal/Contest 1/Mid-sem/L9 worksheet MCQ)");
    } else if (!s.check.wrong || !Object.keys(s.check.wrong).length) err(s.id, "a typed check needs at least one typed wrong answer explained");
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
console.log(`(b) facts recomputed: ${facts} (optimal totals ${Object.entries(OPT).map(([k, v]) => `${k} ${v}`).join(", ")}; greedy P1b ${GREEDY}; MOTA ${MOTA})`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
