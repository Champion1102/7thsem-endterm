// Verifies lessons/nlp-06-bert/walk.json (walkthrough v2, NLP block 06, BERT).
//   node lessons/nlp-06-bert/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal, including group moves (no overlap,
//     nothing off the stage, text fits its box), and every table stage is fitted with the
//     engine's fitTable at >= 24 px;
// (b) every number is recomputed: WordPiece splits (greedy longest-match), merge scores,
//     parameter counts, softmax, losses, MLM counts and conditional probabilities, head sizes,
//     NER metrics, span grids, cosine; the check answers and their distractors;
// (c) text lint of spec §3–§4: no term before its Name-it scene, word budgets, marks,
//     scene order, the share of checks, exam-mark bracket safety.
// Exit code 1 on any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, "..", "..", "web", "lib", "walk");
const { parseWalk } = await import(join(web, "schema.ts"));
const { elSize, fitTable } = await import(join(web, "model.ts"));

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
  const r = parseWalk(raw, "nlp-06-bert");
  walk = r.walk;
  for (const w of r.lint.warnings) warn("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 8 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; 8–14 allowed`);
if (scenes.length < 60 || scenes.length > 110) err("walk", `${scenes.length} scenes; 60–110 wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "NLP walks have no lesson.js: leave legacyStep out");

const rect = (el) => {
  const { w, h } = elSize(el.type, el.text, el.w);
  return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 };
};
// text width estimate, as in block 01's verifier
const need = (el) => {
  const n = Array.from(el.text).length;
  return { chip: n * 18 + 16, code: n * 18, box: n * 12 + 24, text: n * 12, label: n * 10.5, slot: n * 18 + 16, char: 30 }[el.type] ?? 0;
};
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);

let simulated = 0;
const MIN_FONT = 24; // box px; at 1440 wide the stage is ~0.86 scale, so 24 → ~21 px body size
for (const s of scenes) {
  const st = s.stage;
  if (st.kind === "table") {
    const t = tables[st.ref];
    const sets = {};
    for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") sets[m.id] = m.text;
    const wide = { ...t, rows: t.rows.map((r) => ({ head: r.head, cells: r.cells.map((c, i) => {
      const alt = sets[`${r.head}:${t.cols[i]}`];
      return alt && Array.from(alt).length > Array.from(c).length ? alt : c;
    }) })) };
    const fit = fitTable(wide, { reason: st.reason !== undefined });
    if (fit.mode === "fit") {
      if (fit.overflow) err(s.id, `table ${st.ref} overflows the stage`);
      if (fit.font < MIN_FONT) err(s.id, `table ${st.ref} fits only at ${fit.font} px (< ${MIN_FONT})`);
    }
    // every reason text the scene shows must fit one line
    for (const rt of [st.reason ?? "", ...s.reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "set" && m.id === "reason").map((m) => m.text))]) {
      if (Array.from(rt.replace(/==|\+\+|!!|\*\*/g, "")).length * 12 > 940) err(s.id, `reason line too long: "${rt}"`);
    }
    for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set" && m.id === "reason" && st.reason === undefined) err(s.id, "sets reason but the stage has no reason line");
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
  const check = (lbl) => {
    const vis = [...els.values()].filter((e) => e.visible);
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(s.id, `${lbl}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const w = elSize(e.type, e.text, e.w).w;
      if (need(e) > w + 0.01) err(s.id, `${lbl}: text of ${e.id} ("${e.text}") is wider than its box ${w}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(s.id, `${lbl}: ${vis[i].id} overlaps ${vis[j].id}`);
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) els.get(id).visible = true;
      if (m.do === "hide") for (const id of m.ids) els.get(id).visible = false;
      if (m.do === "set") els.get(m.id).text = m.text;
      if (m.do === "group") {
        for (const id of m.ids) {
          if (!els.get(id).visible) err(s.id, `reveal ${ri + 1}: group takes hidden ${id}`);
          els.get(id).visible = false;
        }
        els.get(m.into).visible = true;
      }
      if (m.do === "arrow" && (!els.get(m.from).visible || !els.get(m.to).visible)) err(s.id, `reveal ${ri + 1}: arrow ${m.from}→${m.to} touches a hidden element`);
      if (["fly", "copy", "push", "pop"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
    }
    check(`after reveal ${ri + 1}`);
  });
  simulated++;
}

// =====================================================================
// (b) FACTS
// =====================================================================
const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
const numStrs = (str) => str.replace(/−/g, "-").replace(/(\d),(\d{3})/g, "$1$2").replace(/(\d),(\d{3})/g, "$1$2").match(/-?\d+(?:\.\d+)?/g) ?? [];
const nums = (str) => numStrs(str).map(Number);
const decs = (s) => (s.includes(".") ? s.split(".")[1].length : 0);
const near = (shown, x) => {
  const d = decs(String(shown));
  return Math.abs(Number(shown) - round(x, d)) < 1e-9 || Math.abs(Number(shown) - x) <= 0.5 * 10 ** -d + 1e-9;
};
const softmax = (e) => { const x = e.map(Math.exp); const S = x.reduce((a, b) => a + b, 0); return { x, S, a: x.map((v) => v / S) }; };
const cellText = (t, head, col) => {
  const tb = tables[t];
  const r = tb.rows.find((x) => x.head === head);
  const i = tb.cols.indexOf(col);
  if (!r || i < 0) { err(`tables.${t}`, `no cell ${head}:${col}`); return ""; }
  return r.cells[i];
};
const cellIs = (t, head, col, expected) => {
  const txt = cellText(t, head, col);
  const shown = numStrs(txt);
  const exp = [expected].flat();
  fact(`tables.${t}`, shown.length === exp.length && shown.every((s, k) => near(s, exp[k])), `${head}:${col} shows "${txt}", expected ${JSON.stringify(exp.map((x) => round(x, 4)))}`);
};
const lastIs = (t, head, col, expected) => { // the final number in the cell
  const txt = cellText(t, head, col);
  const shown = numStrs(txt);
  fact(`tables.${t}`, shown.length > 0 && near(shown.at(-1), expected), `${head}:${col} shows "${txt}", expected …${round(expected, 4)}`);
};
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table" && s.stage.reason) parts.push(s.stage.reason);
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const fmtInt = (n) => n.toLocaleString("en-US");

// --- c01: illustrative bank vectors ---
const cos = (u, v) => u.reduce((t, x, i) => t + x * v[i], 0) / (Math.hypot(...u) * Math.hypot(...v));
fact("c01-build1", round(cos([0.9, 0.1], [0.1, 0.8]), 2) === 0.23, "bank cosine 0.23");
shows("c01-build1", "0.23");

// --- c02: sizes and the 110 M tally ---
const V = 30522, Hh = 768, FF = 3072, L = 12;
cellIs("sizes", "small", "per head H/A", [768, 12, 64]); cellIs("sizes", "big", "per head H/A", [1024, 16, 64]);
fact("sizes", 768 / 12 === 64 && 1024 / 16 === 64 && FF === 4 * Hh, "head sizes, d_ff = 4H");
const emb = (V + 512 + 2) * Hh + 2 * Hh; // + embedding LayerNorm (γ, β)
const att = 4 * (Hh * Hh + Hh);
const ffn = Hh * FF + FF + FF * Hh + Hh;
const norms = 2 * (2 * Hh);
const layer = att + ffn + norms;
const pooler = Hh * Hh + Hh;
const total = emb + L * layer + pooler;
cellIs("tally", "input tables", "worked out", [V + 512 + 2, Hh, 2 * Hh]); cellIs("tally", "input tables", "parameters", emb);
cellIs("tally", "attention", "worked out", [4, Hh, Hh, Hh]); cellIs("tally", "attention", "parameters", att);
cellIs("tally", "FFN", "worked out", [2, Hh, FF, FF + Hh]); cellIs("tally", "FFN", "parameters", ffn);
cellIs("tally", "two norms", "parameters", norms);
cellIs("tally", "12 layers", "worked out", [12, layer]); cellIs("tally", "12 layers", "parameters", L * layer);
cellIs("tally", "last layer", "parameters", pooler);
cellIs("tally", "total", "parameters", total);
fact("tally", total === 109482240 && Math.round(total / 1e6) === 109, `total ${total}`);
shows("c02-build3", fmtInt(layer)); shows("c02-build3", fmtInt(emb)); shows("c02-build3", fmtInt(L * layer)); shows("c02-build3", "109,482,240");
shows("c02-build3", `${fmtInt(att)} + ${fmtInt(ffn)} + ${fmtInt(norms)} = ${fmtInt(layer)}`);
fact("c02-check", 1024 / 16 === 64 && 1024 / 8 === 128, "large head size and the 128 distractor");

// --- c03: WordPiece greedy longest-match ---
const wordpiece = (word, vocab) => {
  const out = [];
  let i = 0;
  while (i < word.length) {
    let piece = null;
    for (let j = word.length; j > i; j--) {
      const cand = (i === 0 ? "" : "##") + word.slice(i, j);
      if (vocab.includes(cand)) { piece = cand; i = j; break; }
    }
    if (!piece) return ["[UNK]"];
    out.push(piece);
  }
  return out;
};
const v1 = ["u", "un", "##h", "##happi", "##ne", "##ness"];
const b1 = sceneById["c03-build1"];
fact("c03-build1", JSON.stringify(b1.stage.items.filter((e) => e.type === "code" && e.id.startsWith("v")).map((e) => e.text)) === JSON.stringify(v1), "piece list on stage");
const split1 = wordpiece("unhappiness", v1);
fact("c03-build1", split1.join(" ") === "un ##happi ##ness", `unhappiness → ${split1}`);
// the group moves must assemble exactly those pieces from the letters
const els1 = Object.fromEntries(b1.stage.items.map((e) => [e.id, e]));
const grouped = b1.reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "group").map((m) => ({ into: els1[m.into].text, letters: m.ids.map((id) => els1[id].text).join("") })));
fact("c03-build1", JSON.stringify(grouped.map((g) => g.into)) === JSON.stringify(split1) && grouped.every((g) => g.into.replace(/^##/, "") === g.letters), `groups ${JSON.stringify(grouped)}`);
fact("c03-build1", wordpiece("unhappiness", ["u", "un", "##h", "##happi", "##ne", "##ness"].filter((p) => p !== "##ness")).join(" ") !== "un ##happi ##ness", "##ness is needed (longest wins over ##ne)");
fact("c03-build2", wordpiece("playing", ["play", "##ing"]).join(" ") === "play ##ing", "playing");
fact("c03-build2", wordpiece("gooood", ["go", "##oo", "##od"]).join(" ") === "go ##oo ##od", "gooood");
fact("c03-build2", wordpiece("x∰y", ["x", "##y", "##x"]).join(" ") === "[UNK]", "∰ → [UNK]");
const vCheck = ["un", "play", "##play", "##able", "##a", "##ble"];
const ck3 = sceneById["c03-check"].check;
fact("c03-check", wordpiece("unplayable", vCheck).join(" ") === ck3.options[ck3.answer], `unplayable → ${wordpiece("unplayable", vCheck)}`);
shows("c03-check", "list: un · play · ##play · ##able · ##a · ##ble");
cellIs("merge", "t + h", "a b ÷ (a × b)", [30, 6000, 30 / (100 * 60)]);
cellIs("merge", "q + u", "a b ÷ (a × b)", [10, 500, 10 / (10 * 50)]);
fact("merge", 30 > 10 && 10 / (10 * 50) > 30 / (100 * 60), "BPE picks t+h, WordPiece picks q+u");

// --- c04: padding mask ---
const p1 = softmax([2, 1, 3]).a, p2 = softmax([2, 1]).a;
["The", "cat", "[PAD]"].forEach((c, i) => cellIs("pad", "no mask: weight", c, p1[i]));
cellIs("pad", "masked: weight", "The", p2[0]); cellIs("pad", "masked: weight", "cat", p2[1]); cellIs("pad", "masked: weight", "[PAD]", 0);
shows("c04-watch", "0.665"); shows("c04-watch", "0.731, 0.269 and 0");
// batch lengths: row 1 has 5 tokens + 1 pad, row 2 has 6
const b42 = sceneById["c04-build2"].stage.items;
fact("c04-build2", b42.filter((e) => /^r\d$/.test(e.id)).length === 6 && b42.filter((e) => /^q\d$/.test(e.id)).length === 6, "both rows 6 positions");

// --- c05: the summed input and the table sizes ---
const rowsSum = [[0.2, 0.5, 0.1, 0.7], [0.1, 0, 0.1, 0], [0, 0.3, 0.2, 0.1]];
const sumv = rowsSum[0].map((_, j) => rowsSum.reduce((t, r) => t + r[j], 0));
["d1", "d2", "d3", "d4"].forEach((d, j) => {
  cellIs("sum4", "piece: cat", d, rowsSum[0][j]); cellIs("sum4", "sentence: A", d, rowsSum[1][j]); cellIs("sum4", "slot: 2", d, rowsSum[2][j]); cellIs("sum4", "sum", d, sumv[j]);
});
shows("c05-build1", "[0.3, 0.8, 0.4, 0.8]");
cellIs("esize", "piece table", "parameters", 30000 * 768); cellIs("esize", "sentence table", "parameters", 2 * 768); cellIs("esize", "slot table", "parameters", 512 * 768);
fact("c05", 30000 * 768 === 23040000, "Sample A20");
fact("c05-watch", 3 * 768 === 2304, "joined size");
const ck5 = sceneById["c05-check"].check;
fact("c05-check", nums(ck5.options[ck5.answer])[0] === 32000 * 512 && nums(ck5.options[1])[0] === 32000 + 512 && nums(ck5.options[2])[0] === 512 * 512 && nums(ck5.options[3])[0] === 32 * 512, "token table check");

// --- c06: who-sees-whom grids ---
const allowedAll = tables.seeAll.rows.flatMap((r) => r.cells).filter((c) => c === "✓").length;
const allowedLeft = tables.seeLeft.rows.flatMap((r) => r.cells).filter((c) => c === "✓").length;
fact("seeAll", allowedAll === 16, `${allowedAll} allowed`);
fact("seeLeft", allowedLeft === 4 * 5 / 2 && tables.seeLeft.rows.every((r, i) => r.cells.every((c, j) => (j <= i ? c === "✓" : c === "−∞"))), `${allowedLeft} allowed, causal shape`);
shows("c06-build2", "1 + 2 + 3 + 4 = 10 of 16");

// --- c07: MLM softmax, loss, perplexity ---
const z = [3, 2, 0, -1];
const sm = softmax(z);
tables.mlm4.rows.slice(0, 4).forEach((r, i) => { cellIs("mlm4", r.head, "score", z[i]); cellIs("mlm4", r.head, "exp(score)", sm.x[i]); cellIs("mlm4", r.head, "probability", sm.a[i]); });
cellIs("mlm4", "total", "exp(score)", sm.x.reduce((t, x) => t + round(x, 3), 0)); // the sum of the shown exponentials, as in the notes cellIs("mlm4", "total", "probability", 1);
const Lm = -Math.log(sm.a[1]);
fact("c07", round(sm.a[1], 3) === 0.256 && round(Lm, 3) === 1.362 && round(Math.exp(Lm), 2) === 3.9, `p ${sm.a[1]} L ${Lm}`);
shows("c07-build3", "7.389 ÷ 28.843 = 0.256"); shows("c07-build3", "−ln 0.256 = 1.362"); shows("c07-name", "e^1.362 = 3.90");
fact("c07-watch", round(-Math.log(0.4), 3) === 0.916 && round(Math.exp(-Math.log(0.4)), 6) === 2.5, "p = 0.4");
shows("c07-watch", "−ln 0.4 = +0.916");
const ck7 = sceneById["c07-check"].check;
fact("c07-check", near(ck7.options[ck7.answer], -Math.log(0.5)) && ck7.options[3] === String(1 / 0.5), "−ln 0.5");

// --- c08: MLM counts ---
const counts = (N) => { const t = 0.15 * N; return { t, m: 0.8 * t, r: 0.1 * t, u: 0.1 * t, differs: 0.9 * t }; };
const k200 = counts(200);
cellIs("c200", "targets", "count", k200.t); cellIs("c200", "[MASK]", "count", k200.m); cellIs("c200", "random", "count", k200.r);
cellIs("c200", "unchanged", "count", k200.u); cellIs("c200", "input differs", "count", k200.differs); cellIs("c200", "in the loss", "count", k200.t);
fact("c200", Math.round(k200.differs) === 27 && k200.t === 30, "27 and 30");
const N2 = 2000, k2 = counts(N2);
cellIs("g2000", "not chosen", "N = 2,000", 0.85 * N2); cellIs("g2000", "[MASK]", "N = 2,000", k2.m); cellIs("g2000", "random", "N = 2,000", k2.r); cellIs("g2000", "unchanged", "N = 2,000", k2.u);
cellIs("g2000", "[MASK]", "share of all tokens", [0.15, 0.8, 0.12]);
const pNotMask = (k2.r + k2.u) / (N2 - k2.m);
const pUnch = 0.015 / (0.85 + 0.015);
fact("c08-build3", round(pNotMask, 4) === 0.0341 && round(pUnch, 4) === 0.0173, `${pNotMask} ${pUnch}`);
shows("c08-build3", "60 ÷ 1,760 = 0.0341"); shows("c08-build3", "0.015 ÷ 0.865 = 0.0173");
const k12 = counts(1200);
const ck8 = sceneById["c08-check"].check;
fact("c08-check", JSON.stringify(nums(ck8.options[ck8.answer])) === JSON.stringify([k12.differs, k12.t]) && nums(ck8.options[1])[0] === k12.m, "1,200 → 162 and 180");
fact("c08-watch", 24 === k200.m && 27 === Math.round(k200.differs), "trap numbers");

// --- c09: NSP head ---
const sn = softmax([2.0, 0.5]);
cellIs("nsp", "yes, next", "exp", sn.x[0]); cellIs("nsp", "no, random", "exp", sn.x[1]); cellIs("nsp", "total", "exp", sn.S);
cellIs("nsp", "yes, next", "probability", sn.a[0]); cellIs("nsp", "no, random", "probability", sn.a[1]);
fact("c09-build2", round(-Math.log(round(sn.a[0], 3)), 3) === 0.201, "NSP loss");
shows("c09-build2", "7.389 ÷ 9.038 = 0.818"); shows("c09-build2", "−ln 0.818 = 0.201");

// --- c10: heads ---
const head = (k) => 768 * k + k;
for (const r of tables.heads.rows) {
  const k = Number(r.cells[0]);
  cellIs("heads", r.head, "768 × k + k", [768, k, k]); cellIs("heads", r.head, "new parameters", head(k));
}
fact("c10", head(3) === 2307 && head(9) === 6921 && pooler === 590592, "Mid-term Q13");
fact("c10-watch", 768 * 3 === 2304 && 768 * 9 === 6912 && pooler + head(3) === 592899 && pooler + head(9) === 597513, "Q13 traps");
shows("c10-watch", "592,899"); shows("c10-watch", "597,513"); shows("c10-name", "590,592");
const ck10 = sceneById["c10-check"].check;
fact("c10-check", JSON.stringify(nums(ck10.options[ck10.answer])) === JSON.stringify([head(5), head(7)])
  && JSON.stringify(nums(ck10.options[1])) === JSON.stringify([768 * 5, 768 * 7])
  && nums(ck10.options[2])[0] === pooler + head(5) && nums(ck10.options[3])[1] === pooler + head(7), "5 classes / 7 tags");

// --- c11: NER metrics, QA, cosine ---
const cm = { PER: [48, 7, 5], ORG: [9, 55, 6], LOC: [4, 10, 26] };
const cls = Object.keys(cm);
const f1s = {};
cls.forEach((c, i) => {
  const tp = cm[c][i], pred = cls.reduce((t, r) => t + cm[r][i], 0), act = cm[c].reduce((a, b) => a + b, 0);
  const P = tp / pred, R = tp / act, F = 2 * P * R / (P + R);
  f1s[c] = round(F, 3);
  cellIs("ner", c, "TP", tp); cellIs("ner", c, "predicted", pred); cellIs("ner", c, "actual", act);
  cellIs("ner", c, "P", P); cellIs("ner", c, "R", R); cellIs("ner", c, "F1", F);
});
const macro = (f1s.PER + f1s.ORG + f1s.LOC) / 3;
cellIs("ner", "macro", "F1", macro);
const micro = (48 + 55 + 26) / 170;
fact("c11-build2", round(micro, 3) === 0.759 && round(macro, 3) === 0.748, `micro ${micro} macro ${macro}`);
shows("c11-build2", "48 ÷ 61 = 0.787"); shows("c11-build2", "129 correct out of 170 = 0.759");
const qS = [3.0, 0.2, -1.0], qE = [2.5, 0.1, 0.3];
tables.qa3.rows.forEach((r, i) => r.cells.forEach((c, j) => fact("qa3", j < i ? c === "—" : near(numStrs(c)[0], qS[i] + qE[j]), `qa3 ${r.head}:${tables.qa3.cols[j]} = ${c}`)));
tables.qa3.rows.forEach((r, i) => fact("qa3", near(numStrs(r.head)[0], qS[i]), `row head ${r.head}`));
tables.qa3.cols.forEach((c, j) => fact("qa3", near(numStrs(c)[0], qE[j]), `col head ${c}`));
fact("c11-build4", round(cos([1, 2, 2], [2, 1, 2]), 3) === 0.889, "cosine 0.889");
shows("c11-build4", "(2 + 2 + 4) ÷ (3 × 3) = 0.889");

// --- c12: limitations numbers and ALBERT ---
fact("c12-build1", 512 * 512 === 262144, "512²"); shows("c12-build1", "262,144");
cellIs("eff", "15% targets", "predictions per epoch", 0.15 * 2000);
cellIs("eff", "15% targets", "epochs for 4,000", [4000, 300, 4000 / 300]);
cellIs("albert", "one big table", "parameters", 30000 * 768);
cellIs("albert", "two thin tables", "parameters", 30000 * 128 + 128 * 768);
cellIs("albert", "12 own layers", "parameters", 12 * layer); cellIs("albert", "1 shared layer", "parameters", layer);
fact("c12-build4", Math.round(23040000 / 3938304) === 6, "about six times fewer");
shows("c12-build4", "3,938,304");

// --- c14: span grids ---
const best = (S, Ecol) => { let b = { s: -Infinity }; S.forEach((si, i) => Ecol.forEach((ej, j) => { if (j >= i && si + ej > b.s + 1e-12) b = { s: si + ej, i: i + 1, j: j + 1 }; })); return b; };
const gridOk = (name, S, Ecol) => tables[name].rows.forEach((r, i) => {
  fact(name, near(numStrs(r.head).at(-1), S[i]), `row head ${r.head}`);
  r.cells.forEach((c, j) => fact(name, j < i ? c === "—" : near(numStrs(c)[0], S[i] + Ecol[j]), `${r.head}:${tables[name].cols[j]} = ${c}`));
});
const S4 = [1.0, 0.2, 3.0, 0.5], E4 = [2.0, 0.1, 0.4, 1.5];
const S5 = [0.1, 2.0, 0.5, -1.0, 0.0], E5 = [-0.5, 0.2, 2.5, 0.1, 1.0];
gridOk("span4", S4, E4); gridOk("span5", S5, E5);
const b4 = best(S4, E4), b5 = best(S5, E5);
fact("span4", b4.i === 3 && b4.j === 4 && round(b4.s, 6) === 4.5 && round(Math.max(...S4) + Math.max(...E4), 6) === 5, `span4 ${JSON.stringify(b4)}`);
fact("span5", b5.i === 2 && b5.j === 3 && round(b5.s, 6) === 4.5, `span5 ${JSON.stringify(b5)}`);
shows("c14-build1", "tokens 3 to 4, score 3.0 + 1.5 = 4.5"); shows("c14-build2", "tokens 2 to 3, score 2.0 + 2.5 = 4.5");
shows("c14-build2", "−0.4, 0.3, 2.6, 0.2, 1.1"); shows("c14-build2", "2.2, 4.5, 2.1, 3.0"); shows("c14-build2", "3.0, 0.6, 1.5; −0.9, 0.0; 1.0");
const S3 = [0.5, 1.5, -0.2, 0.8], E3 = [1.2, -0.3, 2.2, 0.4];
tables.rowbest.rows.forEach((r, i) => {
  const ends = E3.map((e, j) => ({ e, j })).filter((x) => x.j >= i);
  const bj = ends.reduce((a, b) => (b.e > a.e ? b : a));
  cellIs("rowbest", r.head, "start", S3[i]);
  cellIs("rowbest", r.head, "best end at or after", [bj.j + 1, bj.e]);
  cellIs("rowbest", r.head, "sum", S3[i] + bj.e);
});
const b3 = best(S3, E3);
fact("rowbest", b3.i === 2 && b3.j === 3 && round(b3.s, 6) === 3.7, `round 3 ${JSON.stringify(b3)}`);
shows("c14-build3", "end scores (1.2, −0.3, 2.2, 0.4)"); shows("c14-build3", "0.5, 1.5, −0.2, 0.8");
const Sc = [0.0, 1.0, 2.0], Ec = [3.0, 0.5, 1.2];
const bc = best(Sc, Ec);
const ck14 = sceneById["c14-check"].check;
fact("c14-check", bc.i === 3 && bc.j === 3 && round(bc.s, 6) === 3.2 && ck14.options[ck14.answer] === `tokens ${bc.i} to ${bc.j}, score ${round(bc.s, 1)}`, `check ${JSON.stringify(bc)}`);
fact("c14-check", round(Math.max(...Sc) + Math.max(...Ec), 6) === 5 && near("2.2", Sc[1] + Ec[2]) && near("3.0", Sc[0] + Ec[0]), "check distractors");
shows("c14-exam", "tokens 2 to 3, score 4.5"); shows("c14-exam", "30 in the loss and 27 that differ"); shows("c14-exam", "MNLI 2,307 and NER 6,921");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = ["Word2Vec", "ELMo", "Transformer", "self-attention", "softmax", "FFN", "BPE", "cosine similarity", "precision", "recall", "F1"];
const TERMS = {
  "BERT": /\bBERT\b/,
  "bidirectional": /\bbidirectional\b/i,
  "contextual embedding": /\bcontextual (?:embeddings?|representations?|vectors?)\b/i,
  "pre-training": /\bpre-?train\w*/i,
  "fine-tuning": /\bfine-?tun\w*/i,
  "encoder-only": /\bencoder-only\b/i,
  "BERT-base": /\bBERT-base\b/i,
  "BERT-large": /\bBERT-large\b/i,
  "hidden size": /\bhidden size\b/i,
  "WordPiece": /\bWordPiece\b/i,
  "subword": /\bsub-?words?\b/i,
  "continuation piece": /\bcontinuation pieces?\b/i,
  "[UNK]": /\[UNK\]/,
  "greedy longest-match": /\bgreedy\b/i,
  "[CLS]": /\[CLS\]/,
  "[SEP]": /\[SEP\]/,
  "[PAD]": /\[PAD\]/,
  "[MASK]": /\[MASK\]/,
  "attention mask": /\b(?:attention|padding) masks?\b/i,
  "token embedding": /\btoken embeddings?\b/i,
  "segment embedding": /\bsegment embeddings?\b/i,
  "position embedding": /\bposition(?:al)? embeddings?\b/i,
  "input representation": /\binput representations?\b/i,
  "bidirectional self-attention": /\bbidirectional self-attention\b/i,
  "causal mask": /\bcausal\b/i,
  "GPT": /\bGPT\b/,
  "MLM": /\bMLM\b|\bmasked language model\w*/i,
  "prediction target": /\bprediction targets?\b/i,
  "logit": /\blogits?\b/i,
  "perplexity": /\bperplexity\b/i,
  "80/10/10 rule": /80\s*\/\s*10\s*\/\s*10/,
  "[MASK] mismatch": /\bmismatch\b/i,
  "NSP": /\bNSP\b|\bnext sentence prediction\b/i,
  "IsNext": /\bIsNext\b|\bNotNext\b/,
  "self-supervised": /\bself-supervised\b/i,
  "transfer learning": /\btransfer learning\b/i,
  "task head": /\btask heads?\b/i,
  "pooler": /\bpooler\b/i,
  "NER": /\bNER\b|\bnamed entity recognition\b/i,
  "extractive QA": /\bextractive\b|\bQA\b/,
  "answer span": /\banswer spans?\b/i,
  "cross-encoder": /\bcross-encoders?\b/i,
  "bi-encoder": /\bbi-encoders?\b/i,
  "RoBERTa": /\bRoBERTa\b/i,
  "dynamic masking": /\bdynamic mask\w*/i,
  "DistilBERT": /\bDistilBERT\b/i,
  "knowledge distillation": /\bdistillation\b/i,
  "ALBERT": /\bALBERT\b/,
  "decoder-only": /\bdecoder-only\b/i,
  "next-token prediction": /\bnext-token\b/i,
  "autoregressive": /\bautoregressive\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR.includes(k)) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...PRIOR]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));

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
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    if (order[s.id] < order[at.scene]) {
      const hit = allText(s).match(g);
      if (hit) err(s.id, `uses "${hit[0]}" (term "${term}") before its Name-it scene ${at.scene}`);
    } else if (s.id === at.scene) {
      s.reveals.forEach((r, ri) => {
        const body = [r.text, r.hinglish ?? ""].join("\n");
        const bolds = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        for (const m of body.matchAll(g)) {
          if (bolds.some(([a, zz]) => m.index >= a && m.index < zz)) continue;
          if (ri < at.reveal || (ri === at.reveal && m.index < at.index)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
        }
      });
      if (s.stage.kind === "elements") for (const e of s.stage.items) if (!e.hidden && new RegExp(re.source, re.flags.replace("g", "")).test(e.text)) err(s.id, `initial stage element ${e.id} shows "${term}" before it is named`);
      if (new RegExp(re.source, re.flags.replace("g", "")).test(s.title) && !/^Name it/.test(s.title)) err(s.id, `title uses "${term}"`);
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
    if (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1) err(s.id, "every wrong option needs a reason");
  }
  const markTexts = [...s.reveals.map((r) => r.text), s.check?.prompt ?? ""].join("\n");
  const marks = [...markTexts.matchAll(MARK_RE)];
  if (marks.length > 5) err(s.id, `${marks.length} marked spans; max 5`);
  const exam = marks.filter((m) => m[5] !== undefined);
  if (exam.length && s.kind !== "exam") err(s.id, "[[exam]] marks are for exam scenes only");
  if (s.kind === "exam" && !exam.length) err(s.id, "exam scene has no [[exam]] line");
  for (const r of s.reveals) {
    if (/\[\[\[|\]\]\]/.test(r.text)) err(s.id, `bracket next to an exam mark: "${r.text.slice(0, 50)}"`);
    for (const m of r.text.matchAll(/\[\[(.+?)\]\]/g)) if (/\[|\]/.test(m[1].replace(/\[(CLS|SEP|MASK|PAD|UNK)\]/g, ""))) err(s.id, `stray bracket inside an exam mark: "${m[1].slice(0, 50)}"`);
  }
  if (s.check?.options) {
    const ans = plain(s.check.options[s.check.answer]).trim();
    for (const m of marks) {
      const inner = plain(m.slice(1).find((x) => x !== undefined));
      if (inner.includes(ans)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(ans)) err(s.id, `stage element ${e.id} highlights the answer`);
  }
  if (s.check) {
    for (const t of [s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {})]) if (/\*\*|==|\+\+|!!|\[\[|\]\]/.test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`);
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
}

const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, recap: 6.5, exam: 7 };
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  for (let i = 1; i < kinds.length; i++) if (RANK[kinds[i]] < RANK[kinds[i - 1]]) err(c.id, `scene order ${kinds.join(" → ")}`);
  for (const k of ["why", "build", "name", "exam"]) if (!kinds.includes(k)) err(c.id, `missing ${k} scene`);
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (hing === 0) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) warn(s.id, "Hinglish cue without 'Yaad rakho'");
}
const lastC = walk.concepts.at(-1);
if (!lastC.scenes.some((s) => s.kind === "recap")) err(lastC.id, "the block must end with a recap");
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);

// every syllabus line of Unit 6 is taught by some concept
const SYLLABUS = {
  "Introduction to BERT": "c01", "Encoder-only Transformer architecture": "c02", "BERT input representation": "c05",
  "Special tokens: [CLS], [SEP], [MASK] and [PAD]": "c04", "WordPiece Tokenization": "c03", "Bidirectional Self-Attention": "c06",
  "Masked Language Modelling (MLM)": "c07", "Next Sentence Prediction (NSP)": "c09", "BERT pretraining": "c09",
  "BERT fine-tuning": "c10", "Applications of BERT": "c11", "BERT limitations": "c12", "BERT vs Transformer vs GPT": "c13",
};
for (const [item, cid] of Object.entries(SYLLABUS)) if (!walk.concepts.some((c) => c.id === cid)) err("syllabus", `${item}: concept ${cid} missing`);

// gap map
const gaps = JSON.parse(readFileSync(join(here, "..", "..", "subjects", "nlp", "videos.json"), "utf8")).blocks.find((b) => b.block === "06")?.gaps ?? [];
const gapMap = JSON.parse(readFileSync(join(here, "gap-map.json"), "utf8"));
for (const gp of gaps) {
  const item = typeof gp === "string" ? gp : gp.item ?? gp.topic ?? JSON.stringify(gp);
  if (!gapMap[item]) err("gap-map", `gap "${item}" has no concept`);
}
for (const [gp, cid] of Object.entries(gapMap)) if (!walk.concepts.some((c) => c.id === cid)) err("gap-map", `"${gp}" → unknown concept ${cid}`);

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
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
