// Verifies lessons/cv-17-cnn-coding/walk.json (walkthrough v2, CV block 17, the instructor's CNN practice codes).
//   node lessons/cv-17-cnn-coding/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout: every elements
//     stage is simulated reveal by reveal, so nothing overlaps, leaves the 1000x600 stage or outgrows its box;
//     tables fit at >= 24 px;
// (b) every number recomputed: the output-size formula, conv / BatchNorm / Linear counts, ResNet18 and its
//     stages from the block structure, trainable counts and percentages, model sizes, a 2-D convolution of the
//     Sobel test image, the receptive field; torchvision-only totals (from running the code with torch on
//     2026-12-14) are listed as constants and cross-checked arithmetically;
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
  const r = parseWalk(raw, "cv-17-cnn-coding");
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

// --- formulas ---
const out = (n, k, s, p) => Math.floor((n + 2 * p - k) / s) + 1;
const conv = (ci, co, k, bias = true) => co * ci * k * k + (bias ? co : 0);
const bn = (c) => 2 * c;
const lin = (i, o) => i * o + o;

// c02: the 5x5 demo, padding, stride, shortcuts, checks
fact("c02-build1", out(5, 3, 1, 0) === 3, "5x5 with 3x3 → 3"); shows("c02-build1", "5 − 3 + 1 = 3");
fact("c02-build2", out(5, 3, 1, 1) === 5 && out(5, 3, 2, 1) === 3, "padding keeps 5; stride 2 gives 3");
shows("c02-build2", "5 + 2·1 − 3 + 1 = 5"); shows("c02-build2", "⌊(7 − 3)/2⌋ + 1 = 3");
fact("c02-build3", out(224, 3, 1, 1) === 224 && out(224, 2, 2, 0) === 112 && out(25, 2, 2, 0) === 12 && out(25, 3, 2, 1) === 13 && out(32, 3, 1, 0) === 30, "shortcuts");
for (const s of ["224 → 224", "224 → 112", "25 → 13", "32 → 30"]) shows("c02-build3", s);
fact("c02-watch", out(96, 3, 2, 1) === 48, "96 → 48"); shows("c02-watch", "⌊95/2⌋ + 1 = 48");
fact("c02-check", sceneById["c02-check"].check.answer === String(out(25, 3, 2, 1)), "c02 check");

// c03: counts
fact("c03-build", conv(3, 64, 3) === 1792 && 64 * 27 === 1728, "1,792"); shows("c03-build", "64 kernels × 28 = 1,792");
fact("c03-watch", conv(64, 128, 3) === 73856 && 128 * 9 + 128 === 1280, "73,856"); shows("c03-watch", "= 73,856");
fact("c03-check", sceneById["c03-check"].check.answer === String(conv(16, 32, 3)), "4,640");

// c04: program 1
const p1 = conv(3, 64, 3) + bn(64);
fact("c04", p1 === 1920 && out(out(224, 3, 1, 1), 2, 2, 0) === 112, "program 1");
shows("c04-build2", "total 1,920"); shows("c04-build2", "pool → (1, 64, 112, 112)"); shows("c04-exam", "torch.Size([1, 64, 112, 112])");
fact("c04-check", sceneById["c04-check"].check.answer === String(conv(3, 32, 5) + bn(32)), "2,496");
fact("c04-check", out(out(64, 5, 1, 2), 2, 2, 0) === 32, "variation side 32");

// c05: program 2 and 3x3 vs 5x5
const p2 = [conv(1, 32, 3), bn(32), conv(32, 32, 3), bn(32)];
fact("c05", eq(p2, [320, 64, 9248, 64]) && p2.reduce((a, b) => a + b) === 9696, "program 2 counts");
const p2t = tables.p2count.rows.map((r) => r.cells[1].replace(/,/g, ""));
fact("c05-build2", eq(p2t, ["320", "64", "9248", "64", "0", "9696"]), `p2count table ${p2t}`);
fact("c05", 2 * 32 * 32 * 9 === 18432 && 32 * 32 * 25 === 25600, "18,432 vs 25,600"); shows("c05-name", "18,432"); shows("c05-name", "25,600");
fact("c05", Math.round(100 * (1 - 18432 / 25600)) === 28, "28% fewer");
// receptive field of k3 stacked twice: 1 + 2 + 2 = 5; three: 7
const rf = (layers) => 1 + layers * 2;
fact("c05-build3", rf(2) === 5 && rf(3) === 7, "receptive field"); shows("c05-watch", "three of them see 7×7");
fact("c05", conv(3, 16, 3) + bn(16) + conv(16, 16, 3) + bn(16) === 2832, "variation 2,832"); shows("c05-exam", "2,832");

// c06: program 3 trace
const p3 = []; let side = 224, ch = 3; const p3c = [];
for (const co of [64, 128, 256, 512]) { p3.push(`[1, ${co}, ${side}, ${side}]`); p3c.push(conv(ch, co, 3)); ch = co; side = out(side, 2, 2, 0); p3.push(`[1, ${co}, ${side}, ${side}]`); }
fact("c06-build2", eq(tables.p3trace.rows.map((r) => r.cells[0]), p3), "p3 shapes");
fact("c06-build2", eq(tables.p3trace.rows.filter((_, i) => i % 2 === 0).map((r) => Number(r.cells[1].replace(/,/g, ""))), p3c), "p3 counts");
fact("c06", p3c.reduce((a, b) => a + b) === 1550976, "1,550,976"); shows("c06-build2", "1,550,976"); shows("c06-exam", "1,550,976");
let s128 = 128; for (let i = 0; i < 4; i++) s128 = out(s128, 2, 2, 0);
fact("c06-check", sceneById["c06-check"].check.answer === String(s128), "128 → 8");

// c07: program 4
const sides = (n) => { const r = []; for (let i = 0; i < 3; i++) { n = out(n, 3, 2, 1); r.push(n); } return r; };
fact("c07", eq(sides(96), [48, 24, 12]) && 64 * 144 === 9216, "96 sides"); shows("c07-build2", "64 · 12 · 12 = 9,216");
fact("c07-name1", lin(9216, 2) === 18434, "Linear 18,434"); shows("c07-name1", "18,434");
fact("c07-build3", 64 * sides(64)[2] ** 2 === 4096 && eq(sides(100), [50, 25, 13]) && 64 * 13 * 13 === 10816 && 64 * sides(224)[2] ** 2 === 50176, "variations");
shows("c07-build3", "10,816"); shows("c07-build3", "50,176");
fact("c07-watch", 64 * 96 * 96 === 589824 && 2 * 9216 === 18432, "bug sizes"); shows("c07-watch", "589,824"); shows("c07-watch", "18,432");
fact("c07-check", sceneById["c07-check"].check.answer === String(64 * sides(64)[2] ** 2), "fc 4096");
fact("c07", [conv(3, 16, 3), conv(16, 32, 3), conv(32, 64, 3), lin(9216, 2)].reduce((a, b) => a + b) === 42018, "StridedNet total (torch: 42,018)");

// ResNet18 / ResNet50 from structure
function resnet18Parts(classes = 1000) {
  const basic = (ci, co, down) => conv(ci, co, 3, false) + bn(co) + conv(co, co, 3, false) + bn(co) + (down ? conv(ci, co, 1, false) + bn(co) : 0);
  const stage = (ci, co, down) => basic(ci, co, down) + basic(co, co, false);
  return { stem: conv(3, 64, 7, false) + bn(64), layer1: stage(64, 64, false), layer2: stage(64, 128, true), layer3: stage(128, 256, true), layer4: stage(256, 512, true), fc: lin(512, classes) };
}
const r = resnet18Parts();
const total18 = Object.values(r).reduce((a, b) => a + b);
fact("resnet18", total18 === 11689512, `ResNet18 total ${total18}`);
fact("resnet18", r.layer4 === 8393728 && r.layer1 === 147968 && r.layer2 === 525568 && r.layer3 === 2099712 && r.stem === 9536 && r.fc === 513000, "ResNet18 parts");
const r18rows = Object.fromEntries(tables.r18.rows.map((x) => [x.head, Number(x.cells[0].replace(/,/g, ""))]));
fact("c09-build2", r18rows["conv1 + bn1"] === r.stem && r18rows.layer1 === r.layer1 && r18rows.layer2 === r.layer2 && r18rows.layer3 === r.layer3 && r18rows.layer4 === r.layer4 && r18rows["fc (6 classes)"] === lin(512, 6), "r18 table");
const tot7 = total18 - r.fc + lin(512, 7);
fact("c08", lin(512, 7) === 3591 && tot7 === 11180103 && (100 * 3591 / tot7).toFixed(3) === "0.032", "program 5 numbers");
shows("c08-build2", "512·7 + 7 = 3,591"); shows("c08-build2", "11,180,103"); shows("c08-build2", "513,000"); shows("c08-build2", "0.032%");
fact("c08", lin(2048, 4) === 8196, "ResNet50 8,196"); shows("c08-build2", "8,196");
fact("c08-check", sceneById["c08-check"].check.answer === String(lin(512, 10)), "5,130");
const tot6 = total18 - r.fc + lin(512, 6), tr6 = r.layer4 + lin(512, 6);
fact("c09", tr6 === 8396806 && tot6 === 11179590 && (100 * tr6 / tot6).toFixed(2) === "75.11", "program 6");
shows("c09-build2", "8,396,806"); shows("c09-build2", "75.11%"); shows("c09-build2", "11,179,590");
fact("c09", r.layer4 + lin(512, 10) === 8398858, "10 classes"); shows("c09-exam", "8,398,858");
fact("c09", 0.001 / 10 === 0.0001, "LR/10"); shows("c09-build3", "[0.0001, 0.001]");

// programs 7, 8: torchvision constants (from running the code), arithmetic cross-checks
const TV = { mobilenet_v2: 3504872, densenet121: 7978856, resnet34: 21797672, vgg11_bn: 132868840 }; // 1000-class totals
const IN = { mobilenet_v2: 1280, densenet121: 1024, resnet34: 512, vgg11_bn: 4096 };
const NC = { mobilenet_v2: 4, densenet121: 5, resnet34: 3, vgg11_bn: 2 };
const MB = (p) => (p * 4 / 1024 ** 2).toFixed(1);
for (const a of Object.keys(TV)) {
  const p = TV[a] - lin(IN[a], 1000) + lin(IN[a], NC[a]);
  const row = tables.sizes.rows.find((x) => x.head === a);
  fact("c10-build4", Number(row.cells[0].replace(/,/g, "")) === p, `${a} params ${p}`);
  fact("c10-build4", row.cells[1] === MB(p), `${a} MB ${MB(p)} vs ${row.cells[1]}`);
}
fact("c10", MB(25e6) === "95.4" && (25e6 / 1024 ** 2).toFixed(1) === "23.8", "25 M → 95.4 / 23.8"); shows("c10-name2", "95.4 MB"); shows("c10-name2", "23.8 MB");
const heads = Object.fromEntries(tables.heads.rows.map((x) => [x.head, x.cells]));
fact("c10-name", heads["resnet18 / 34"][0] === "model.fc" && heads["alexnet, vgg16"][0] === "classifier[6]" && heads.efficientnet_b0[0] === "classifier[1]" && heads.mobilenet_v2[0] === "classifier[1]" && heads.densenet121[0] === "classifier" && heads.resnet50[1] === "2048", "head table");
fact("c10-check", lin(1024, 5) === 5125, "DenseNet 5 classes"); shows("c10-check", "5,125");

// program 9
shows("c11-name", "1.5592 → 1.2042 → 0.9536 → 0.7847 → 0.6756");
const losses = [1.5592, 1.2042, 0.9536, 0.7847, 0.6756];
fact("c11", losses.every((x, i) => i === 0 || x < losses[i - 1]), "losses fall");

// program 10: real convolution of the test image
const img = Array.from({ length: 32 }, () => Array.from({ length: 32 }, (_, c) => (c >= 16 ? 1 : 0)));
const GX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], GY = GX[0].map((_, i) => GX.map((row) => row[i]));
const conv2d = (im, k) => Array.from({ length: im.length - 2 }, (_, i) => Array.from({ length: im[0].length - 2 }, (_, j) => {
  let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += im[i + a][j + b] * k[a][b]; return s; }));
const gx = conv2d(img, GX), gy = conv2d(img, GY);
const maxAbs = (m) => Math.max(...m.flat().map(Math.abs));
const edgeCols = gx[0].map((v, j) => (Math.hypot(v, gy[0][j]) > 0 ? j : -1)).filter((j) => j >= 0);
fact("c12", gx.length === 30 && maxAbs(gx) === 4 && maxAbs(gy) === 0 && eq(edgeCols, [14, 15]), `Sobel: ${gx.length}, ${maxAbs(gx)}, ${maxAbs(gy)}, ${edgeCols}`);
fact("c12", eq(GY, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]), "Gy = Gx transpose"); shows("c12-name", "Gy = Gxᵀ = [[−1, −2, −1], [0, 0, 0], [1, 2, 1]]");
fact("c12-build2", gx[0][13] === 0 && gx[0][14] === 4 && gx[0][15] === 4 && gx[0][16] === 0, "column values");
shows("c12-build2", "col 14: 1 + 2 + 1 = 4"); shows("c12-build3", "max |Gx|: 4.0"); shows("c12-build3", "edge columns: [14, 15]"); shows("c12-build3", "(1, 2, 30, 30)");
fact("c12", conv(1, 2, 3, false) === 18, "18 weights"); shows("c12-name", "18 weights");
fact("c12-check", sceneById["c12-check"].check.answer === String(out(64, 3, 1, 0)), "62");

// recap lines
shows("c13-recap2", "1,920"); shows("c13-recap2", "9,696"); shows("c13-recap2", "3,591"); shows("c13-recap2", "8,396,806"); shows("c13-recap2", "8.5 MB");

// check answers for MCQs
const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
fact("c05-check", /channel-mismatch/.test(ans("c05-check")), "c05 answer");
fact("c09-check", /^Freeze early layers/.test(ans("c09-check")), "L6 MCQ 1 key (C)");
fact("c10-check", /^model\.classifier = /.test(ans("c10-check")), "densenet answer");
fact("c11-check", /^BN keeps using/.test(ans("c11-check")), "L6 MCQ 4 key (D)");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "tensor": /\btensors?\b/i,
  "channel": /\bchannels?\b/i,
  "batch": /\bbatch(?:es)?\b/i,
  "Conv2d": /\bConv2d\b|\bconv(?:olution)? layers?\b/i,
  "kernel": /\bkernels?\b/i,
  "padding": /\bpadding\b|\bpadded\b/i,
  "stride": /\bstrides?\b|\bstrided\b|\bstride-2\b/i,
  "output-size formula": /\boutput-size formula\b/i,
  "parameter": /\bparam(?:eter)?s?\b/i,
  "bias": /\bbias(?:es)?\b/i,
  "BatchNorm2d": /\bBatchNorm(?:2d)?\b|\bbatch normali[sz]ation\b/i,
  "ReLU": /\bReLU\b/,
  "MaxPool2d": /\bMaxPool2d\b|\bmax[- ]?pool\w*|\bpool(?:s|ed|ing)?\b/i,
  "nn.Sequential": /\bSequential\b/,
  "running statistics": /\brunning (?:stat\w*|mean|variance|averages?)\b/i,
  "buffer": /\bbuffers?\b/i,
  "receptive field": /\breceptive fields?\b/i,
  "nn.Module": /\bnn\.Module\b/,
  "forward": /\bforward\b/i,
  "flatten": /\bflatten\w*/i,
  "nn.Linear": /\bLinear\b|\bfully connected\b/,
  "logits": /\blogits?\b/i,
  "pretrained": /\bpre-?trained\b/i,
  "backbone": /\bbackbones?\b/i,
  "head": /\bheads?\b/i,
  "gradient": /\bgradients?\b/i,
  "freeze": /\bfreez\w*|\bfrozen\b/i,
  "trainable": /\btrainable\b/i,
  "optimizer": /\boptimi[sz]ers?\b/i,
  "learning rate": /\blearning rates?\b/i,
  "parameter group": /\bparam(?:eter)?[ _]groups?\b/i,
  "classifier": /\bclassifier\b/i,
  "AdaptiveAvgPool2d": /\bAdaptiveAvgPool2d\b/,
  "model size": /\bmodel size\b/i,
  "loss": /\bloss(?:es)?\b/i,
  "CrossEntropyLoss": /\bCrossEntropyLoss\b/,
  "training loop": /\btraining loop\b/i,
  "eval mode": /\beval mode\b/i,
  "torch.no_grad()": /\bno_grad\b/,
  "Sobel": /\bSobel\b/,
};
const ABBR = {
  "CNN": [/\bCNN\b/, /convolutional neural network/i], "RGB": [/\bRGB\b/, /red, green(?:,)? (?:and )?blue/i],
  "ReLU": [/\bReLU\b/, /rectified linear unit/i], "VGG": [/\bVGG\b/, /Visual Geometry Group/i],
  "ResNet": [/\bResNet\w*/, /residual network/i], "FP32": [/\bFP32\b/, /32-bit floating point/i],
  "INT8": [/\bINT8\b/, /8-bit integer/i], "MB": [/\bMB\b/, /megabytes?/i], "LR": [/\bLR\b/, /learning rate/i],
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !ABBR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(ABBR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);
const abbrCheck = () => { for (const [ab, [use, full]] of Object.entries(ABBR)) {
  const first = scenes.find((s) => use.test(lintText(s)));
  if (!first) { err("abbr", `${ab} never used`); continue; }
  if (!full.test(lintText(first))) err(first.id, `first use of ${ab} without its full form`);
} };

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

abbrCheck();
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
const CHECK_SRC = /^Portal|^Mid-sem|^L\d+ worksheet MCQ|^Instructor's Colab/;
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
console.log(`(b) facts recomputed: ${facts} (ResNet18 ${fmt(total18)}, layer4 ${fmt(r.layer4)}, Sobel max Gx ${maxAbs(gx)})`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
