// Verifies lessons/nlp-09-alignment/walk.json (walkthrough v2, NLP block 09).
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON lessons/nlp-09-alignment/verify_walk.mjs
// (a) the real zod schema and cross-reference pass of web/lib/walk/schema.ts (parseWalk), then
//     ids, move references, and no overlap or off-stage element after any reveal (elements
//     stages); table stages: every move and hidden id names a real cell;
// (b) recomputes every fact: the SFT mean loss, ranking → pairs, sigmoid and Bradley–Terry,
//     reward-model losses, PPO ratio / clip / min rows, KL sums and the β objective table,
//     DPO log-ratios, margins and losses, the reward-hacking log, the faded B Q14 blanks and
//     every Check answer and distractor; table cells must equal the computed values;
// (c) lints the text rules of spec §3–§4.
// Exit code 1 if any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const walk = JSON.parse(readFileSync(join(here, "walk.json"), "utf8"));
const { parseWalk } = await import(join(here, "../../web/lib/walk/schema.ts"));

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const counts = { a: 0, b: 0, c: 0 };

// ---------- the engine's own schema ----------
try {
  const { lint } = parseWalk(walk, "nlp-09-alignment/walk.json");
  for (const w of lint.warnings) warn("schema.ts", w);
} catch (e) {
  for (const p of e.problems ?? [String(e)]) err("schema.ts", p);
}

const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data?.tables ?? {};

// =====================================================================
// (a) SCHEMA AND LAYOUT
// =====================================================================
const EL_TYPES = ["text", "code", "chip", "box", "slot", "label", "char"];
const TONES = ["ink", "look", "reason", "trap", "exam", "muted"];
const MOVES = ["appear", "dim", "undim", "mark", "unmark", "hide", "group", "fly", "trace", "arrow", "set", "copy", "tone"];

const seen = new Set();
const uniq = (id, where) => { if (seen.has(id)) err(where, `duplicate id "${id}"`); seen.add(id); };
for (const c of walk.concepts) { uniq(c.id, "concept"); for (const s of c.scenes) uniq(s.id, "scene"); }
if (walk.concepts.length < 8 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; spec allows 8–14`);

// = web/lib/walk/model.ts elSize; third value = width the text itself needs
function sizeOf(el) {
  const n = Array.from(el.text ?? "").length;
  switch (el.type) {
    case "char": return [el.w ?? 40, 52, 0];
    case "chip": return [el.w ?? Math.max(56, n * 18 + 28), 52, n * 18 + 16];
    case "code": return [el.w ?? n * 18 + 16, 48, n * 18];
    case "box": return [el.w ?? n * 12 + 40, 64, n * 12 + 24];
    case "slot": return [el.w ?? 120, 52, n * 18 + 16];
    case "text": return [el.w ?? n * 12, 34, n * 12];
    case "label": return [el.w ?? n * 10.5, 28, n * 10.5];
    default: return [0, 0, 0];
  }
}
const rect = (el) => { const [w, h] = sizeOf(el); return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 }; };
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);

function tableIds(t, stage) {
  const ids = new Set();
  for (const c of t.cols) ids.add(`col:${c}`);
  for (const g of t.groups ?? []) ids.add(`group:${g.label}`);
  for (const r of t.rows) { ids.add(r.head); for (const c of t.cols) ids.add(`${r.head}:${c}`); }
  if (stage.reason !== undefined) ids.add("reason");
  return ids;
}
const cellOf = (ref, head, col) => {
  const t = tables[ref], r = t?.rows.find((x) => x.head === head);
  return r ? r.cells[t.cols.indexOf(col)] : undefined;
};

const finalStates = {};
const tableFinal = {}; // sceneId -> {visible:Set, text:Map}
for (const s of scenes) {
  const w = s.id;
  if (s.legacyStep !== undefined) err(w, "NLP walks have no lesson.js: leave legacyStep out");
  const stage = s.stage;
  if (stage?.kind === "table") {
    const t = tables[stage.ref];
    if (!t) { err(w, `table "${stage.ref}" missing from data.tables`); continue; }
    const ids = tableIds(t, stage);
    for (const h of stage.hidden ?? []) if (!ids.has(h)) err(w, `hidden "${h}" is not a cell of ${stage.ref}`);
    const vis = new Set([...ids].filter((i) => !(stage.hidden ?? []).includes(i)));
    const txt = new Map();
    for (const r of t.rows) for (const c of t.cols) txt.set(`${r.head}:${c}`, r.cells[t.cols.indexOf(c)]);
    if (stage.reason !== undefined) txt.set("reason", stage.reason);
    for (const rv of s.reveals) for (const m of rv.moves || []) {
      if (!["appear", "dim", "undim", "mark", "unmark", "hide", "tone", "set", "trace"].includes(m.do)) err(w, `${m.do} is not allowed on a table stage`);
      for (const id of m.ids || m.path || (m.id ? [m.id] : [])) if (!ids.has(id)) err(w, `${m.do} names "${id}", not a cell of ${stage.ref}`);
      if (m.do === "appear") m.ids.forEach((i) => vis.add(i));
      if (m.do === "hide") m.ids.forEach((i) => vis.delete(i));
      if (m.do === "set") txt.set(m.id, m.text);
      if (m.do === "mark") for (const i of m.ids) if (!vis.has(i)) err(w, `marks hidden cell "${i}"`);
    }
    tableFinal[w] = { vis, txt };
    continue;
  }
  if (!stage || stage.kind !== "elements") { err(w, "stage must be elements or table"); continue; }
  const els = new Map();
  for (const el of stage.items) {
    if (els.has(el.id)) err(w, `duplicate element id ${el.id}`);
    if (!EL_TYPES.includes(el.type)) err(w, `${el.id}: bad type ${el.type}`);
    if (el.tone && !TONES.includes(el.tone)) err(w, `${el.id}: bad tone ${el.tone}`);
    els.set(el.id, { ...el, visible: !el.hidden });
  }
  const filled = new Set();
  const need = (id, ctx) => { if (!els.has(id)) err(w, `${ctx} references missing element "${id}"`); return els.get(id); };
  const checkState = (lbl) => {
    const vis = [...els.values()].filter((e) => e.visible && !(e.type === "slot" && filled.has(e.id)));
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(w, `${lbl}: ${e.id} leaves the 1000x600 stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const [wd, , nd] = sizeOf(e);
      if (nd > wd) err(w, `${lbl}: text of ${e.id} ("${e.text}") is wider than its w=${wd}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(w, `${lbl}: ${vis[i].id} overlaps ${vis[j].id}`);
  };
  checkState("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves || []) {
      const ctx = `reveal ${ri + 1} ${m.do}`;
      if (!MOVES.includes(m.do)) { err(w, `${ctx}: unknown move`); continue; }
      if (["appear", "dim", "undim", "mark", "unmark", "hide"].includes(m.do)) {
        for (const id of m.ids) { const e = need(id, ctx); if (e) { if (m.do === "appear") e.visible = true; if (m.do === "hide") e.visible = false; if (m.do === "mark" && !e.visible) err(w, `${ctx}: marks hidden ${id}`); } }
      } else if (m.do === "tone") {
        for (const id of m.ids) { const e = need(id, ctx); if (e) e.tone = m.tone; }
      } else if (m.do === "trace") {
        for (const id of m.path) { const e = need(id, ctx); if (e && !e.visible) err(w, `${ctx}: traces hidden ${id}`); }
      } else if (m.do === "arrow") {
        const a = need(m.from, ctx), b = need(m.to, ctx);
        if (a && b && (!a.visible || !b.visible)) err(w, `${ctx}: arrow ${m.from}→${m.to} touches a hidden element`);
      } else if (m.do === "set") {
        const e = need(m.id, ctx);
        if (e) e.text = m.text;
      } else err(w, `${ctx}: move not used by this block`);
    }
    checkState(`after reveal ${ri + 1}`);
  });
  finalStates[w] = els;
}
counts.a = scenes.length;

// =====================================================================
// (b) FACTS
// =====================================================================
const fact = (where, ok, msg) => { counts.b++; if (!ok) err(where, `FACT: ${msg}`); };
const tableText = (s) => {
  if (s.stage.kind !== "table") return [];
  const t = tables[s.stage.ref];
  return [t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells]), s.stage.reason ?? ""];
};
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish || ""])];
  if (s.stage?.items) parts.push(...s.stage.items.map((e) => e.text));
  parts.push(...tableText(s));
  for (const r of s.reveals) for (const m of r.moves || []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options || []), s.check.why, ...Object.values(s.check.wrong || {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const el = (sid, id) => finalStates[sid]?.get(id);
const finalText = (sid, id) => el(sid, id)?.text;
const ans = (sid) => { const k = sceneById[sid].check; return k.options[k.answer]; };
const optsWhere = (sid, pred) => sceneById[sid].check.options.map((o, i) => (pred(o) ? i : -1)).filter((i) => i >= 0);
const oneRight = (sid, pred, msg) => { const ok = optsWhere(sid, pred); fact(sid, ok.length === 1 && ok[0] === sceneById[sid].check.answer, `${msg}: matching options ${ok}, answer ${sceneById[sid].check.answer}`); };


// ---------- shared maths ----------
const sig = (z) => 1 / (1 + Math.exp(-z));
const nll = (z) => -Math.log(sig(z));
const sgn = (x, d) => (x < 0 ? "−" : "") + Math.abs(x).toFixed(d);
const pm = (x, d) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x).toFixed(d);
const near = (x, y, tol = 5e-4) => Math.abs(x - y) <= tol;
const num = (s) => Number(String(s).replace(/,/g, "").replace(/−/g, "-").replace(/[^0-9.\-+]/g, ""));
const row = (ref, head) => tables[ref].rows.find((r) => r.head === head)?.cells;
const klf = (P, Q) => P.reduce((a, p, i) => a + p * Math.log(p / Q[i]), 0);

// ---------- c01 ----------
oneRight("c01-check", (o) => o === "Honest", "invented citation breaks honesty");
// ---------- c02 SFT mini loss ----------
{
  const P = [0.2, 0.8, 0.5];
  P.forEach((p, i) => {
    fact("c02-build1", cellOf("sft", `token ${i + 1}`, "P(right token)") === p.toFixed(2), `P token ${i + 1}`);
    fact("c02-build1", cellOf("sft", `token ${i + 1}`, "−ln P") === (-Math.log(p)).toFixed(3), `−ln ${p}`);
  });
  const m = P.reduce((a, p) => a - Math.log(p), 0) / 3;
  fact("c02-build1", cellOf("sft", "mean loss", "−ln P") === m.toFixed(3) && m.toFixed(3) === "0.842", `mean ${m}`);
  shows("c02-build1", "(1.609 + 0.223 + 0.693) ÷ 3 = 0.842");
}
// ---------- c03 ranking → pairs ----------
{
  const rank = ["B", "A", "D", "C"];
  const pairs = [];
  for (let i = 0; i < rank.length; i++) for (let j = i + 1; j < rank.length; j++) pairs.push(`${rank[i]} > ${rank[j]}`);
  const shown = [...finalStates["c03-build2"].values()].filter((e) => /^p\d$/.test(e.id)).map((e) => e.text).sort();
  fact("c03-build2", JSON.stringify(shown) === JSON.stringify(pairs.slice().sort()), `pairs ${shown} vs ${pairs}`);
  fact("c03-build2", pairs.length === (4 * 3) / 2 && pairs.length === 6, "4 × 3 ÷ 2 = 6");
  fact("c03-name", finalText("c03-name", "b2").includes("chosen") && finalText("c03-name", "b3").includes("rejected"), "record keys renamed");
  fact("c03-check", /quicker/.test(ans("c03-check")), "comparisons answer");
}
// ---------- c04 sigmoid and Bradley–Terry ----------
{
  for (const r of tables.sig.rows) {
    const d = num(r.head);
    fact("c04-build2", r.cells[0] === Math.exp(-d).toFixed(3) && r.cells[1] === sig(d).toFixed(3), `σ row d=${d}: ${Math.exp(-d).toFixed(3)} ${sig(d).toFixed(3)}`);
  }
  const bt = Math.exp(2) / (Math.exp(2) + Math.exp(0.5));
  fact("c04-name", near(bt, sig(1.5), 1e-12) && bt.toFixed(3) === "0.818", "Bradley–Terry = σ(gap)");
  shows("c04-name", `${Math.exp(2).toFixed(3)} / ${(Math.exp(2) + Math.exp(0.5)).toFixed(3)} = 0.818`);
  for (let t = 0; t < 20; t++) { const a = Math.random() * 6 - 3, b = Math.random() * 6 - 3; if (!near(Math.exp(a) / (Math.exp(a) + Math.exp(b)), sig(a - b), 1e-12)) fact("c04-name", false, "BT identity"); }
  shows("c04-build2", "1 / 1.223 = 0.818");
  fact("c04-build2", (1 + Math.exp(-1.5)).toFixed(3) === "1.223", "1 + e^−1.5");
  const o = sceneById["c04-check"].check.options;
  oneRight("c04-check", (x) => x === sig(2).toFixed(3), "σ(2)");
  fact("c04-check", o[1] === sig(0).toFixed(3) && o[2] === sig(4).toFixed(3) && o[3] === sig(-2).toFixed(3), "distractors σ(0), σ(4), σ(−2)");
  shows("c04-check", `1 / ${(1 + Math.exp(-2)).toFixed(3)} = 0.881`);
  fact("c04-exam", sig(1.5).toFixed(2) === "0.82", "Q30 ≈ 0.82");
}
// ---------- c05 reward-model loss ----------
{
  for (const r of tables.rmloss.rows) {
    const [w, l] = [num(r.cells[0]), num(r.cells[1])], d = w - l;
    const want = [r.cells[0], r.cells[1], d === 0 ? "0" : sgn(d, 1), sig(d).toFixed(3), nll(d).toFixed(3)];
    fact("c05-build1", JSON.stringify(r.cells) === JSON.stringify(want), `rmloss ${r.head}: want ${want}`);
  }
  fact("c05-build1", (-Math.log(0.818)).toFixed(3) === "0.201", "−ln 0.818 (rounded σ) also 0.201");
  oneRight("c05-check", (x) => x === nll(2).toFixed(3), "loss for gap 2");
  const o = sceneById["c05-check"].check.options;
  fact("c05-check", o[1] === sig(2).toFixed(3) && o[2] === nll(-2).toFixed(3) && o[3] === nll(0).toFixed(3), "distractors");
  fact("c05-exam", sig(0.8).toFixed(3) === "0.690" && (-Math.log(0.69)).toFixed(3) === "0.371" && nll(0.8).toFixed(3) === "0.371", "B Q14(a) 0.371");
  fact("c05-exam", near(1.8 - 0.3, 1.5, 1e-12), "practice 1.8 − 0.3 = 1.5");
  shows("c05-exam", "σ(0.8) = 0.690"); shows("c05-exam", "L = −ln 0.690 = 0.371");
}
// ---------- c07 PPO ----------
{
  const eps = 0.2, clip = (r) => Math.min(Math.max(r, 1 - eps), 1 + eps);
  const f = (x) => { const s = sgn(x, 2).replace(/0+$/, "").replace(/\.$/, ""); return s.includes(".") ? s : s + ".0"; };
  for (const r of tables.ppo.rows) {
    const [o, nw, , A] = [num(r.cells[0]), num(r.cells[1]), 0, num(r.cells[3])];
    const rt = nw / o, a = rt * A, c = clip(rt) * A, m = Math.min(a, c);
    fact("c07-watch", near(num(r.cells[2]), rt, 1e-9) && near(num(r.cells[4]), a, 1e-9) && near(num(r.cells[5]), c, 1e-9) && near(num(r.cells[6]), m, 1e-9), `ppo row ${r.head}: r ${rt} rA ${a} clip ${c} min ${m}`);
  }
  fact("c07-build1", near(0.9 / 0.6, 1.5, 1e-12) && near(1.5 * 2, 3, 1e-12), "ratio 1.5, credit 3.0");
  fact("c07-build2", near(clip(1.5) * 2, 2.4, 1e-12) && Math.min(3, 2.4) === 2.4, "capped 2.4");
  const rq = 0.3 / 0.5;
  oneRight("c07-check", (x) => near(num(x), Math.min(rq * 1, clip(rq) * 1), 1e-9), "PPO check 0.6");
  fact("c07-check", near(Math.min(-rq, -clip(rq)), -0.8, 1e-9), "A = −1 variant −0.8 (notes Q5)");
}
// ---------- c08 KL and β ----------
{
  const Q = [0.5, 0.3, 0.2], A = [0.7, 0.2, 0.1], B = [0.95, 0.04, 0.01];
  A.forEach((p, i) => {
    const h = `token ${i + 1}`;
    fact("c08-build1", cellOf("kl", h, "P (now)") === String(p) && cellOf("kl", h, "Q (step 1)") === String(Q[i]), `kl P/Q ${h}`);
    fact("c08-build1", cellOf("kl", h, "P · ln(P/Q)") === sgn(p * Math.log(p / Q[i]), 4), `kl term ${h} ${sgn(p * Math.log(p / Q[i]), 4)}`);
  });
  const kA = klf(A, Q), kB = klf(B, Q);
  fact("c08-build1", cellOf("kl", "sum", "P · ln(P/Q)") === kA.toFixed(4), `KL(A) ${kA}`);
  fact("c08-build1", near(0.2355 - 0.0811 - 0.0693, kA, 1e-4), "rounded terms add to the sum");
  fact("c08-build2", kB.toFixed(3) === "0.499" && Math.round(kB / kA) === 6, `KL(B) ${kB}, ≈ ${kB / kA}× A`);
  fact("c08-build2", klf(Q, Q) === 0, "identical → 0");
  fact("c08-name", !near(klf(A, Q), klf(Q, A), 1e-3), "KL not symmetric");
  for (const r of tables.beta.rows) {
    const b = num(r.head), oa = 2.0 - b * kA, ob = 2.3 - b * kB;
    const want = [oa.toFixed(3), ob.toFixed(3), oa > ob ? "A" : "B"];
    fact("c08-watch", JSON.stringify(r.cells) === JSON.stringify(want), `β ${b}: want ${want}`);
  }
  fact("c08-watch", tables.beta.cols[0].includes(kA.toFixed(4)) && tables.beta.cols[1].includes(kB.toFixed(3)), "β column heads use the KL values");
  oneRight("c08-check", (x) => /closer to the reference/.test(x), "Q31 answer");
}
// ---------- c09 DPO ----------
{
  const [cw, rw, dw] = row("dpo", "chosen y_w").map(num), [cl, rl, dl] = row("dpo", "rejected y_l").map(num);
  fact("c09-build1", near(cw - rw, dw, 1e-9) && near(cl - rl, dl, 1e-9), "log-ratios = now − ref");
  fact("c09-build1", row("dpo", "chosen y_w")[2] === pm(cw - rw, 1) && row("dpo", "rejected y_l")[2] === pm(cl - rl, 1), "signed cells");
  const m = dw - dl;
  fact("c09-build2", near(m, 0.9, 1e-9) && sig(0.9).toFixed(3) === "0.711" && nll(0.9).toFixed(3) === "0.341", "table pair: 0.9 → 0.711 → 0.341");
  fact("c09-build2", near(0.4 - -0.2, 0.6, 1e-12) && sig(0.6).toFixed(3) === "0.646" && nll(0.6).toFixed(3) === "0.437" && (-Math.log(0.646)).toFixed(3) === "0.437", "lecture 0.6 → 0.646 → 0.437");
  fact("c09-build3", nll(0).toFixed(3) === "0.693" && near(nll(0), Math.LN2, 1e-12), "start: ln 2");
  fact("c09-build3", near(0.1 * dw, 0.05, 1e-12) && near(0.1 * dl, -0.04, 1e-12), "implicit rewards 0.05 / −0.04");
  shows("c09-build3", "0.1×0.5 = 0.05");
  fact("c09-watch", near(0.1 * m, 0.09, 1e-12) && sig(0.09).toFixed(4) === "0.5225" && nll(0.09).toFixed(3) === "0.649", "β = 0.1 → 0.09 → 0.5225 → 0.649");
  const mq = (-8.0 - -8.6) - (-9.0 - -8.8);
  oneRight("c09-check", (x) => x === nll(0.5 * mq).toFixed(3), `DPO check ${nll(0.5 * mq)}`);
  fact("c09-check", sig(0.4).toFixed(3) === "0.599", "σ(0.4) given");
  const o = sceneById["c09-check"].check.options;
  fact("c09-check", o[1] === nll(0.6).toFixed(3) && o[2] === nll(mq).toFixed(3) && o[3] === nll(0).toFixed(3), "distractors 0.437 / no β / start");
  oneRight("c10-check", (x) => /frozen reference model and chosen\/rejected/.test(x), "Q32 answer");
}
// ---------- c10 table rows ----------
fact("c10-build1", cellOf("vs", "reward model", "DPO") === "not needed" && cellOf("vs", "data", "DPO") === "the same pairs", "vs table core rows");
// ---------- c11 reward hacking log ----------
{
  const rows = tables.hack.rows.map((r) => ({ step: num(r.head), len: num(r.cells[0]), rew: num(r.cells[1]), hum: num(r.cells[2]) }));
  fact("c11-build1", rows.every((r, i) => i === 0 || (r.rew > rows[i - 1].rew && r.len > rows[i - 1].len)), "critic score and length keep rising");
  const best = rows.slice().sort((a, b) => b.hum - a.hum)[0];
  fact("c11-build1", best.step === 1000 && rows.at(-1).hum < rows[0].hum, "human rating peaks at 1,000 then falls below the start");
  shows("c11-build2", "around step 1,000");
  fact("c11-build2", tables.fixes.rows.length === 6, "six fixes");
  oneRight("c11-check", (x) => /^Reward hacking/.test(x), "reward hacking scenario");
  oneRight("c12-check", (x) => /AI judge/.test(x), "RLAIF changes the labeller");
}
// ---------- c13 faded ----------
{
  fact("c13-build1", nll(1.2 - 0.4).toFixed(3) === "0.371", "worked (a)");
  const d = 0.9 - 1.6;
  fact("c13-build2", sgn(d, 1) === "−0.7" && sig(d).toFixed(3) === "0.332" && nll(d).toFixed(3) === "1.103" && nll(d) > Math.LN2, "blank (a): −0.7, 0.332, 1.103");
  const fin = (id) => finalText("c13-build2", id);
  fact("c13-build2", fin("b1").endsWith("−0.7") && fin("b2").endsWith("0.332") && fin("b3").endsWith("1.103"), "blanks filled with computed values");
  for (const id of ["b1", "b2", "b3", "b4"]) fact("c13-build2", sceneById["c13-build2"].stage.items.find((e) => e.id === id).text.includes("?"), `${id} starts as a blank`);
  fact("c13-build2", sceneById["c13-build2"].stage.items.find((e) => e.id === "g").text.includes(`σ(−0.7) = ${sig(-0.7).toFixed(3)}`), "given σ");
  for (const id of ["c1", "c2", "c3", "d1", "d2"]) fact("c13-build3", !finalText("c13-build3", id).includes("___"), `${id} filled`);
  oneRight("c13-check", (x) => x === nll(1).toFixed(3), "fresh (a) 0.313");
  const o = sceneById["c13-check"].check.options;
  fact("c13-check", o[1] === sig(1).toFixed(3) && o[2] === nll(-1).toFixed(3) && o[3] === nll(0).toFixed(3), "distractors");
}
// exam card numbers
shows("c14-exam", "(0.201, 0.371)"); shows("c14-exam", "(0.437)"); shows("c14-exam", "(0.0851)");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "base model": /\bbase models?\b/i,
  "alignment": /\balign(?:ment|ed|ing)?\b/i,
  "HHH": /\bHHH\b|\bhelpful\b|\bhonest\b|\bharmless\b/i,
  "demonstration": /\bdemonstrations?\b/i,
  "SFT": /\bSFT\b|\bsupervised fine-tuning\b/i,
  "preference data": /\bpreference data\b/i,
  "preference pair": /\bpreference pairs?\b/i,
  "chosen response": /\bchosen\b/i,
  "rejected response": /\brejected\b/i,
  "reward model": /\breward models?\b/i,
  "sigmoid": /\bsigmoid\b|σ/,
  "Bradley–Terry": /\bBradley\b/,
  "reward-model loss": /\breward-model loss\b|\bpairwise loss\b/i,
  "reinforcement learning": /\breinforcement learning\b|\bRL\b/,
  "policy": /\bpolic(?:y|ies)\b/i,
  "RLHF": /\bRLHF\b/,
  "PPO": /\bPPO\b/,
  "probability ratio": /\bprobability ratio\b/i,
  "advantage": /\badvantages?\b/i,
  "clipping": /\bclip(?:s|ped|ping)?\b/i,
  "value network": /\bvalue networks?\b/i,
  "KL divergence": /\bKL\b/,
  "reference policy": /\breference (?:policy|model)\b|π_ref/,
  "KL penalty": /\bKL penalty\b/i,
  "β": /β/,
  "reward hacking": /\breward hacking\b/i,
  "DPO": /\bDPO\b/,
  "log-probability": /\blog-probabilit(?:y|ies)\b/i,
  "log-ratio": /\blog-ratios?\b/i,
  "margin": /\bmargins?\b/i,
  "implicit reward": /\bimplicit rewards?\b/i,
  "online": /\bonline\b/i,
  "offline": /\boffline\b/i,
  "length penalty": /\blength penalt(?:y|ies)\b/i,
  "sycophancy": /\bsycophan/i,
  "distribution shift": /\bdistribution shift\b/i,
  "over-refusal": /\bover-refus/i,
  "hallucination": /\bhallucinat/i,
  "constitution": /\bconstitution\b/i,
  "critique and revision": /\bcritique and revision\b/i,
  "RLAIF": /\bRLAIF\b/,
  "Constitutional AI": /\bConstitutional AI\b/,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of Object.keys(TERMS)) if (!walk.glossary[k]) err("glossary", `term "${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}ε∅Σ]/u.test(w)).length;

const namedAt = {};
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
scenes.forEach((s) => {
  s.reveals.forEach((r, ri) => {
    for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
      const bt = m[1].toLowerCase();
      const term = Object.keys(TERMS).find((k) => [k, k + "s", k + "es"].map((x) => x.toLowerCase()).includes(bt));
      if (!term) { err(s.id, `bold "${m[1]}" is not a glossary term (bold is for new terms only)`); continue; }
      if (s.kind !== "name") err(s.id, `term "${term}" is bolded outside a Name-it scene`);
      if (namedAt[term]) err(s.id, `term "${term}" bolded again (first at ${namedAt[term].scene})`);
      else namedAt[term] = { scene: s.id, reveal: ri, index: m.index };
    }
  });
});
for (const term of Object.keys(TERMS)) if (!namedAt[term]) err("glossary", `term "${term}" is never named (bolded) in a Name-it scene`);

const visibleStageText = (s) => {
  if (s.stage.kind === "table") {
    const t = tables[s.stage.ref], hid = new Set(s.stage.hidden ?? []);
    const out = [t.corner ?? "", ...t.cols, s.stage.reason ?? ""];
    for (const r of t.rows) { if (!hid.has(r.head)) out.push(r.head); for (const c of t.cols) if (!hid.has(`${r.head}:${c}`) && !hid.has(r.head)) out.push(r.cells[t.cols.indexOf(c)]); }
    return out.join("\n");
  }
  return (s.stage.items || []).filter((e) => !e.hidden).map((e) => e.text).join("\n");
};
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
        const body = [r.text, r.hinglish || ""].join("\n");
        const boldSpans = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        for (const m of body.matchAll(g)) {
          if (boldSpans.some(([a, z]) => m.index >= a && m.index < z && !(ri === at.reveal && a === at.index))) continue;
          if (ri < at.reveal || (ri === at.reveal && m.index < at.index)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
        }
      });
      if (g.test(visibleStageText(s))) err(s.id, `initial stage shows "${term}" before it is named`);
    }
  }
}

let interactive = 0;
for (const s of scenes) {
  const txt = s.reveals.map((r) => r.text + " " + (r.hinglish || "")).join(" ");
  const n = words(txt);
  s._words = n;
  if (s.kind === "check" || s.kind === "try") {
    if (n < 8 || n > 60) err(s.id, `${n} words in reveals; check/try scenes allow 8–60`);
    interactive++;
  } else if (n < 40 || n > 90) err(s.id, `${n} words; spec allows 40–90 per scene`);
  if (s.check) {
    const wn = words(s.check.why);
    if (wn < 25 || wn > 90) err(s.id, `check.why has ${wn} words; want 25–90`);
  }
  const markTexts = [...s.reveals.map((r) => r.text), s.check?.prompt || ""].join("\n");
  const marks = [...markTexts.matchAll(MARK_RE)];
  if (marks.length > 5) err(s.id, `${marks.length} marked spans; max 5`);
  const exam = marks.filter((m) => m[5] !== undefined);
  if (exam.length && s.kind !== "exam") err(s.id, "[[exam]] marks are for exam scenes only");
  if (s.kind === "exam" && !exam.length) err(s.id, "exam scene has no [[exam]] line");
  if (s.check) {
    const a = s.check.options ? plain(s.check.options[s.check.answer]).trim() : s.check.answer;
    for (const m of marks) {
      const inner = plain(m.slice(1).find((x) => x !== undefined));
      if (inner.includes(a)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    for (const e of s.stage.items || []) if (e.tone === "look" && e.text.includes(a)) err(s.id, `stage highlights the answer (${e.id})`);
    // the answer is not given away on the stage: no visible stage text equals the right option
    if (visibleStageText(s).split("\n").includes(a)) err(s.id, "the stage shows the answer");
  }
  for (const r of s.reveals) {
    for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
      const k = sent.split(/\s+/).filter(Boolean).length;
      if (k > 25) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
    }
  }
}
counts.c = scenes.length;

const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, exam: 7, recap: 0 };
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  const isRecap = kinds.includes("recap");
  for (let i = 1; i < kinds.length; i++) if (RANK[kinds[i]] < RANK[kinds[i - 1]]) err(c.id, `scene order ${kinds.join(" → ")} breaks why → picture → build → name → watchout → try → check → exam`);
  const req = isRecap ? ["recap", "exam"] : ["why", "build", "name", "exam"];
  for (const k of req) if (!kinds.includes(k)) err(c.id, `missing compulsory ${k} scene`);
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one Check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  const firstCheck = kinds.indexOf("check");
  if (firstCheck >= 0 && (firstCheck < kinds.indexOf("build") || firstCheck < kinds.indexOf("name"))) err(c.id, "Check before Build/Name-it");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (!isRecap && hing === 0) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues; aim for about one`);
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}% of scenes; max 22%`);

// gap-map.json: every videos.json gap of block 09 is taught by a real concept with Build scenes
{
  const gm = JSON.parse(readFileSync(join(here, "gap-map.json"), "utf8"));
  const vids = JSON.parse(readFileSync(join(here, "../../subjects/nlp/videos.json"), "utf8"));
  const gaps = (vids.blocks.find((b) => b.block === "09")?.gaps ?? []).map((g) => g.item);
  for (const g of gaps) {
    const cid = gm[g];
    const c = walk.concepts.find((x) => x.id === cid);
    fact("gap-map", !!c, `gap "${g}" maps to a concept (${cid})`);
    if (c) fact("gap-map", c.scenes.filter((s) => s.kind === "build").length >= 2, `gap "${g}" concept ${cid} has full Build scenes`);
  }
  for (const k of Object.keys(gm)) fact("gap-map", gaps.includes(k), `gap-map key "${k}" is a videos.json gap`);
}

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
console.log(`(a) schema.ts parseWalk + layout: ${counts.a} scenes simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${counts.b}`);
console.log(`(c) text lint: ${counts.c} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
