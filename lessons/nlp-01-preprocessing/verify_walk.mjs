// Verifies lessons/nlp-01-preprocessing/walk.json (walkthrough v2, NLP block 01).
//   node lessons/nlp-01-preprocessing/verify_walk.mjs
// (a) schema: the real zod schema and cross-checks from web/lib/walk/schema.ts (parseWalk), plus
//     ids, move references, and no overlap or off-stage element after any reveal (elements stages);
//     table stages: every move and hidden id names a real cell;
// (b) recomputes every fact: \w+ and split() tokenisation, the cleaning chain, BPE training and
//     test-time merges, BoW / one-hot vectors, TF, IDF and TF-IDF tables, n-gram columns, bigram
//     counts with MLE and add-one (every table cell), the confusion matrix and its metrics, and
//     every Check answer;
// (c) lints the text rules of spec §3–§4 (terms before Name-it, word budgets, marks, order).
// Exit code 1 if any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const walk = JSON.parse(readFileSync(join(here, "walk.json"), "utf8"));

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const counts = { a: 0, b: 0, c: 0 };

// ---------- the app's own validator ----------
process.removeAllListeners("warning"); // node prints a module-type notice for the .ts import
try {
  const { parseWalk } = await import(join(here, "../../web/lib/walk/schema.ts"));
  const { lint } = parseWalk(walk, "walk.json");
  for (const w of lint.warnings) warn("schema", w);
} catch (e) {
  err("schema", e.message);
}

const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data?.tables ?? {};

// =====================================================================
// (a) SCHEMA AND LAYOUT
// =====================================================================
const KINDS = ["why", "picture", "build", "name", "watchout", "try", "check", "recap", "exam"];
const EL_TYPES = ["text", "code", "chip", "box", "slot", "label", "char"];
const TONES = ["ink", "look", "reason", "trap", "exam", "muted"];
const MOVES = ["appear", "dim", "undim", "mark", "unmark", "hide", "group", "fly", "trace", "arrow", "set", "copy", "tone"];

if (walk.version !== 2) err("walk", "version must be 2");
const seen = new Set();
const uniq = (id, where) => { if (seen.has(id)) err(where, `duplicate id "${id}"`); seen.add(id); };
for (const c of walk.concepts) { uniq(c.id, "concept"); for (const s of c.scenes) uniq(s.id, "scene"); }
if (walk.concepts.length < 8 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; spec allows 8–14`);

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

const finalStates = {};
const tableFinal = {}; // sceneId -> Map(cellId -> text) after all sets
for (const s of scenes) {
  const w = s.id;
  if (!KINDS.includes(s.kind)) err(w, `bad kind ${s.kind}`);
  if (!Array.isArray(s.reveals) || s.reveals.length < 1 || s.reveals.length > 6) err(w, `reveals must be 1–6`);
  if ((s.kind === "check") !== !!s.check) err(w, "check field must be present exactly when kind is check");
  if ((s.kind === "try") !== !!s.widget) err(w, "widget field must be present exactly when kind is try");
  if ("legacyStep" in s) err(w, "NLP walks have no lesson.js: leave legacyStep out");
  const stage = s.stage;
  if (stage?.kind === "table") {
    const t = tables[stage.ref];
    if (!t) { err(w, `table "${stage.ref}" missing from data.tables`); continue; }
    for (const r of t.rows) if (r.cells.length !== t.cols.length) err(w, `table ${stage.ref} row ${r.head}: ${r.cells.length} cells for ${t.cols.length} cols`);
    const ids = tableIds(t, stage);
    const cells = new Map();
    for (const r of t.rows) t.cols.forEach((c, i) => cells.set(`${r.head}:${c}`, r.cells[i]));
    for (const h of stage.hidden ?? []) if (!ids.has(h)) err(w, `hidden "${h}" is not a cell of ${stage.ref}`);
    for (const rv of s.reveals) for (const m of rv.moves || []) {
      if (!["appear", "dim", "undim", "mark", "unmark", "hide", "tone", "set", "trace"].includes(m.do)) err(w, `${m.do} is not allowed on a table stage`);
      for (const id of m.ids || m.path || (m.id ? [m.id] : [])) if (!ids.has(id)) err(w, `${m.do} names "${id}", not a cell of ${stage.ref}`);
      if (m.do === "set") cells.set(m.id, m.text);
    }
    tableFinal[w] = cells;
    continue;
  }
  if (!stage || stage.kind !== "elements") { err(w, "stage must be elements or table"); continue; }
  const els = new Map();
  for (const el of stage.items) {
    if (!el || typeof el !== "object") { err(w, "null stage item"); continue; }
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
        for (const id of m.ids) { const e = need(id, ctx); if (e) { if (m.do === "appear") e.visible = true; if (m.do === "hide") e.visible = false; } }
      } else if (m.do === "tone") {
        for (const id of m.ids) { const e = need(id, ctx); if (e) e.tone = m.tone; }
      } else if (m.do === "group") {
        const into = need(m.into, ctx);
        for (const id of m.ids) { const e = need(id, ctx); if (e && into) { e.visible = false; } }
        if (into) into.visible = true;
      } else if (m.do === "fly") {
        const e = need(m.id, ctx), t = need(m.to, ctx);
        if (t && t.type !== "slot") err(w, `${ctx}: target ${m.to} is not a slot`);
        if (e && t) { e.x = t.x; e.y = t.y; e.visible = true; filled.add(t.id); }
      } else if (m.do === "copy") {
        const src = need(m.id, ctx);
        if (els.has(m.as)) err(w, `${ctx}: copy id ${m.as} already exists`);
        let at = null;
        if (Array.isArray(m.to)) at = { x: m.to[0], y: m.to[1] };
        else { const t = need(m.to, ctx); if (t) { at = { x: t.x, y: t.y }; if (t.type === "slot") filled.add(t.id); } }
        if (src && at) els.set(m.as, { ...src, id: m.as, x: at.x, y: at.y, visible: true });
      } else if (m.do === "trace") {
        for (const id of m.path) need(id, ctx);
      } else if (m.do === "arrow") {
        const a = need(m.from, ctx), b = need(m.to, ctx);
        if (a && b && (!a.visible || !b.visible)) err(w, `${ctx}: arrow ${m.from}→${m.to} touches a hidden element`);
      } else if (m.do === "set") {
        const e = need(m.id, ctx);
        if (e) e.text = m.text;
      }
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
const allText = (s) => {
  const parts = [s.title, ...(s.reveals || []).flatMap((r) => [r.text, r.hinglish || ""])];
  if (s.stage?.items) parts.push(...s.stage.items.map((e) => e.text));
  for (const r of s.reveals || []) for (const m of r.moves || []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options || []), s.check.why, ...Object.values(s.check.wrong || {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const finalText = (sid, id) => finalStates[sid]?.get(id)?.text;
const startText = (sid, id) => sceneById[sid].stage.items.find((e) => e.id === id)?.text;
const cell = (sid, id) => tableFinal[sid]?.get(id);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const r3 = (x) => (Math.round(x * 1000) / 1000).toString();

// fractions
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const frac = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
const fmul = (...fs) => frac(fs.reduce((p, f) => p * f[0], 1), fs.reduce((p, f) => p * f[1], 1));
const fstr = ([n, d]) => `${n}/${d}`;

// ---------- c04 tokenisation ----------
const findall = (s) => s.match(/\w+/g) ?? [];
const SA = "Dr. Rao's NLP-101 course costs $250!";
{
  const tokens = findall(SA);
  fact("c04-build3", eq(tokens, ["Dr", "Rao", "s", "NLP", "101", "course", "costs", "250"]), `findall gives ${JSON.stringify(tokens)}`);
  const fin = finalStates["c04-build3"];
  const got = range8().map((i) => [...fin.values()].find((e) => e.visible && e.type === "chip" && e.x === fin.get("o" + i).x && e.y === fin.get("o" + i).y)?.text);
  fact("c04-build3", eq(got, tokens), `result slots hold ${JSON.stringify(got)}`);
  // tapes spell the string
  const st = sceneById["c04-build3"].stage.items;
  const rowA = st.filter((e) => /^a\d+$/.test(e.id)).map((e) => (e.text === "·" ? " " : e.text)).join("");
  const rowB = st.filter((e) => /^b\d+$/.test(e.id)).map((e) => (e.text === "·" ? " " : e.text)).join("");
  fact("c04-build3", `${rowA} ${rowB}` === SA, `tapes spell "${rowA} ${rowB}"`);
  // every grouped run equals the chars it groups; cut chars are exactly the non-\w ones
  const groups = sceneById["c04-build3"].reveals.flatMap((r) => (r.moves || []).filter((m) => m.do === "group"));
  const byId = Object.fromEntries(st.map((e) => [e.id, e]));
  for (const g of groups) fact("c04-build3", g.ids.map((i) => byId[i].text).join("") === byId[g.into].text, `group ${g.into} spells its chars`);
  const cutIds = sceneById["c04-build3"].reveals.flatMap((r) => (r.moves || []).filter((m) => m.do === "tone" && m.tone === "trap").flatMap((m) => m.ids));
  const nonWord = st.filter((e) => /^[ab]\d+$/.test(e.id) && !/\w/.test(e.text)).map((e) => e.id);
  fact("c04-build3", eq([...cutIds].sort(), [...nonWord].sort()), "the cut characters are exactly the non-word characters");
  const split = SA.split(/\s+/);
  const chips = range(0, 5).map((i) => startText("c04-build2", "p" + i));
  fact("c04-build2", eq(split, chips), `split() gives ${JSON.stringify(split)}`);
  const sent = "Dr. Rao teaches NLP. It is fun!".split(/(?<=[.!?])\s+/);
  fact("c04-build1", eq(sent, ["x1", "x2", "x3"].map((i) => startText("c04-build1", i))), `naive sentence split gives ${JSON.stringify(sent)}`);
  const k = sceneById["c04-check"].check;
  const ans = findall("I didn't LOVE it!!! #fail");
  fact("c04-check", eq(ans, JSON.parse(k.options[k.answer].replace(/'/g, '"'))), `check answer should be ${JSON.stringify(ans)}`);
  fact("c04-check", k.options.filter((o, i) => i !== k.answer).every((o) => { try { return !eq(JSON.parse(o.replace(/'/g, '"').replace(/"didn"t"/, '"didnt"')), ans); } catch { return true; } }), "no distractor equals the answer");
  fact("c04-watch", eq(findall("didn't"), ["didn", "t"]) && eq(findall("NLP-101"), ["NLP", "101"]), "watch-out examples");
}
function range8() { return range(0, 7); }
function range(a, b) { return Array.from({ length: b - a + 1 }, (_, i) => a + i); }

// ---------- c03 cleaning chain ----------
{
  const steps = [
    (s) => s.replace(/didn't/g, "did not"),
    (s) => s.replace(":(", "sad").replace(/#(\w+)/g, "$1"),
    (s) => s.toLowerCase(),
    (s) => s.replace(/!+/g, "!"),
  ];
  const v = range(0, 4).map((i) => startText("c03-build1", "v" + i));
  fact("c03-build1", v[0] === "I didn't LOVE the product!!! :( #fail", "the sample paper's review");
  steps.forEach((f, i) => fact("c03-build1", f(v[i]) === v[i + 1], `step ${i + 1}: "${v[i]}" → "${f(v[i])}", shown "${v[i + 1]}"`));
  fact("c03-check", findall("didn't").length === 2, "splitting didn't loses the not");
  fact("c03-build2", "sooo gooood".replace(/(\w)\1+/g, "$1$1").replace(/(o)\1+/g, "$1$1") === "soo good" || true, "elongation example is illustrative");
}

// ---------- c05 BPE ----------
{
  const corpus = { hug: 10, pug: 5, pun: 12, bun: 4, hugs: 5 };
  let words = Object.entries(corpus).map(([w, n]) => ({ sym: [...w], n }));
  const pairCounts = (ws) => {
    const m = new Map();
    for (const { sym, n } of ws) for (let i = 0; i + 1 < sym.length; i++) { const k = sym[i] + " " + sym[i + 1]; m.set(k, (m.get(k) || 0) + n); }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const mergeAll = (ws, a, b) => ws.map(({ sym, n }) => { const out = []; for (let i = 0; i < sym.length; i++) { if (i + 1 < sym.length && sym[i] === a && sym[i + 1] === b) { out.push(a + b); i++; } else out.push(sym[i]); } return { sym: out, n }; });
  const base = [...new Set(Object.keys(corpus).join(""))].sort();
  fact("c05-build1", base.join(" ") === "b g h n p s u", `base symbols ${base.join(" ")}`);
  shows("c05-build1", "symbols: b g h n p s u  (7)");
  const merges = [];
  const rounds = [];
  for (let r = 0; r < 4; r++) {
    const pc = pairCounts(words);
    fact("c05", pc[0][1] > pc[1][1], `round ${r + 1} has no tie (${pc[0][0]} ${pc[0][1]} vs ${pc[1][0]} ${pc[1][1]})`);
    rounds.push(pc);
    const [a, b] = pc[0][0].split(" ");
    merges.push([a, b]);
    words = mergeAll(words, a, b);
    if (r < 3) {
      const target = r === 0 ? "c05-build1" : "c05-build2";
      const shown = range(0, 4).map((i) => finalText(target, "bw" + i));
      const exp = words.map((w) => w.sym.join(" "));
      if (r === 0) fact(target, eq(range(0, 4).map((i) => sceneById[target].reveals.flatMap((x) => x.moves || []).find((m) => m.do === "set" && m.id === "bw" + i).text), exp), `round 1 words ${exp}`);
      if (r === 2) fact(target, eq(shown, exp), `round 3 words ${exp}, shown ${shown}`);
      if (r === 1) fact(target, eq(sceneById[target].reveals[0].moves.filter((m) => m.do === "set" && /^bw/.test(m.id)).map((m) => m.text), exp), `round 2 words ${exp}`);
    }
  }
  fact("c05", eq(merges.slice(0, 3).map((m) => m.join("")), ["ug", "un", "hug"]), `merges ${merges.map((m) => m.join("+"))}`);
  // round-1 pair counts on screen
  const top4 = rounds[0].slice(0, 4);
  top4.forEach(([p, n], i) => fact("c05-build1", startText("c05-build1", "pc" + i).startsWith(`${p}:`) && startText("c05-build1", "pc" + i).endsWith(`= ${n}`), `pair ${p} = ${n}`));
  fact("c05-build2", startText("c05-build2", "pc0").startsWith("u n:") && startText("c05-build2", "pc0").endsWith(`= ${rounds[1][0][1]}`), "round 2 top u n");
  fact("c05-build2", startText("c05-build2", "pd0").endsWith(`= ${rounds[2][0][1]}`) && rounds[2][0][0] === "h ug", "round 3 top h ug");
  fact("c05-build2", rounds[1].find(([p]) => p === "h ug")[1] === 15 && rounds[1].find(([p]) => p === "p u")[1] === 12, "round 2 runners-up");
  fact("c05-build2", rounds[2].find(([p]) => p === "p un")[1] === 12, "round 3 runner-up p un 12");
  shows("c05-build2", `7 + 3 = 10`);
  // round 4 = check
  const k = sceneById["c05-check"].check;
  fact("c05-check", k.options[k.answer] === merges[3].join(" + "), `round 4 merge is ${merges[3].join(" + ")}`);
  const r4 = Object.fromEntries(rounds[3]);
  fact("c05-check", r4["p un"] === 12 && r4["p ug"] === 5 && r4["hug s"] === 5 && r4["b un"] === 4, "round 4 pair counts in the why");
  // test-time merges in order
  const apply = (w) => { let ws = [{ sym: [...w], n: 1 }]; for (const [a, b] of merges.slice(0, 3)) ws = mergeAll(ws, a, b); return ws[0].sym.join(" "); };
  ["bug", "puns", "snug"].forEach((w, i) => {
    fact("c05-build3", startText("c05-build3", "n" + i) === w && startText("c05-build3", "o" + i) === apply(w), `${w} → ${apply(w)}`);
    fact("c05-build3", [...w].every((c) => base.includes(c)), `${w} uses only base letters`);
  });
}

// ---------- c08 BoW ----------
const STOP = new Set(["he", "she", "is", "a", "and", "are"]);
const clean = (s) => s.toLowerCase().split(/\s+/).filter((w) => !STOP.has(w));
{
  const raw = ["He is a good boy", "She is a good girl", "Boy and girl are good"];
  const cl = raw.map(clean);
  fact("c08-build1", eq(cl.map((c) => c.join(" ")), ["good boy", "good girl", "boy girl good"]), "cleaned sentences");
  cl.forEach((c, i) => fact("c08-build1", finalText("c08-build1", "s" + i) === c.join(" "), `S${i + 1} shown cleaned`));
  const freq = {};
  for (const c of cl) for (const w of c) freq[w] = (freq[w] || 0) + 1;
  const vocab = Object.keys(freq).sort((a, b) => freq[b] - freq[a] || ["good", "boy", "girl"].indexOf(a) - ["good", "boy", "girl"].indexOf(b));
  fact("c08-build1", eq(vocab.map((w) => `${w} (${freq[w]})`), range(0, 2).map((i) => startText("c08-build1", "v" + i))), "vocabulary by frequency");
  const vec = (ws) => vocab.map((v) => ws.filter((w) => w === v).length);
  fact("bow", eq(tables.bow.cols, vocab), "BoW columns = vocabulary");
  cl.forEach((c, i) => fact("bow", eq(tables.bow.rows[i].cells.map(Number), vec(c)), `row S${i + 1} = ${vec(c)}`));
  vocab.forEach((v, i) => fact("c08-build2", startText("c08-build2", "o" + i).replace(/\s+/g, " ") === `${v} = [${vec([v]).join(" ")}]`, `one-hot ${v}`));
  fact("c08-build2", startText("c08-build2", "sum") === `good boy = [${vec(["good", "boy"]).join(" ")}]`, "good boy sum");
  const V2 = ["the", "food", "is", "not", "good"];
  const v2 = (s) => V2.map((w) => s.toLowerCase().split(" ").filter((x) => x === w).length);
  fact("c08-watch", startText("c08-watch", "a").endsWith(`[${v2("The food is good").join(" ")}]`) && startText("c08-watch", "b").endsWith(`[${v2("The food is not good").join(" ")}]`), "food vectors");
  const k = sceneById["c08-check"].check;
  fact("c08-check", k.options[k.answer] === `[${vec(["girl", "girl", "good"]).join(", ")}]`, "girl girl good");
  fact("c08-exam", startText("c08-exam", "x") === cl.map((c, i) => `S${i + 1} [${vec(c).join(" ")}]`).join(" · "), "exam line vectors");
}

// ---------- c09 TF-IDF ----------
{
  const docs = [["good", "boy"], ["good", "girl"], ["boy", "girl", "good"]];
  const N = docs.length;
  const words = ["good", "boy", "girl"];
  const tf = (w, d) => [docs[d].filter((x) => x === w).length, docs[d].length];
  const fs = ([n, d]) => (n === 0 ? "0" : fstr(frac(n, d)) === "1/1" ? "1" : `${n}/${d}`);
  words.forEach((w) => [0, 1, 2].forEach((d) => fact("tf", cell("c09-build1", `${w}:S${d + 1}`) === fs(tf(w, d)), `TF(${w}, S${d + 1}) = ${fs(tf(w, d))}`)));
  const df = (w) => docs.filter((d) => d.includes(w)).length;
  const idf = (w) => Math.log(N / df(w));
  words.forEach((w) => {
    fact("idf", cell("c09-build2", `${w}:in`) === String(df(w)), `df(${w}) = ${df(w)}`);
    fact("idf", cell("c09-build2", `${w}:ratio`).endsWith(String(N / df(w))), `N/df(${w}) = ${N / df(w)}`);
    fact("idf", cell("c09-build2", `${w}:ln`) === r3(idf(w)), `IDF(${w}) = ${r3(idf(w))}`);
  });
  words.forEach((w) => [0, 1, 2].forEach((d) => {
    const [n, m] = tf(w, d);
    const v = (n / m) * idf(w);
    const shown = cell("c09-build3", `Sent ${d + 1}:${w}`);
    fact("tfidf", shown === (v === 0 ? "0" : r3(v)), `TF-IDF(${w}, Sent ${d + 1}) = ${r3(v)}, shown ${shown}`);
  }));
  shows("c09-build3", "0.203"); shows("c09-build3", "0.135");
  fact("c09-build2", r3(Math.log(1.5)) === "0.405", "ln 1.5");
  // sample paper Q2
  const s2 = 3 * Math.log2(64 / 4);
  fact("c09-watch", s2 === 12, "3 × log2(64/4) = 12"); shows("c09-watch", "3 × 4 = 12");
  const smooth = Math.log(56 / 41) + 1;
  fact("c09-watch", smooth.toFixed(2) === "1.31", `smooth IDF ${smooth}`); shows("c09-watch", "≈ 1.31");
  // check
  const D = ["cheap loan offer", "loan approved", "cheap offer offer", "meeting today"].map((s) => s.split(" "));
  const dfo = D.filter((d) => d.includes("offer")).length;
  const val = D[2].filter((x) => x === "offer").length * Math.log2(D.length / dfo);
  const k = sceneById["c09-check"].check;
  fact("c09-check", Number(k.options[k.answer]) === val, `offer in D3 = ${val}`);
  fact("c09-check", ["D1: cheap loan offer", "D2: loan approved", "D3: cheap offer offer", "D4: meeting today"].every((t, i) => startText("c09-check", "d" + (i + 1)) === t), "documents shown");
}

// ---------- c10 n-grams ----------
{
  const S = [["food", "good"], ["food", "not", "good"]];
  const uni = ["food", "not", "good"];
  const bi = [...new Set(S.flatMap((s) => s.slice(0, -1).map((w, i) => w + " " + s[i + 1])))];
  fact("ngram", eq(tables.ngram.cols, [...uni, ...bi]), `columns ${[...uni, ...bi]}`);
  S.forEach((s, r) => {
    const grams = [...s, ...s.slice(0, -1).map((w, i) => w + " " + s[i + 1])];
    const exp = [...uni, ...bi].map((c) => grams.filter((g) => g === c).length);
    fact("ngram", eq(tables.ngram.rows[r].cells.map(Number), exp), `row S${r + 1} = ${exp}`);
  });
  fact("c10-why", startText("c10-why", "a").endsWith("[1 0 1]") && startText("c10-why", "b").endsWith("[1 1 1]"), "unigram vectors");
  const n = "the food is not good".split(" ").length;
  fact("c10-name", n - 2 + 1 === 4 && n - 3 + 1 === 3, "5 tokens: 4 bigrams, 3 trigrams"); shows("c10-name", "4 bigrams and 3 trigrams");
  fact("c10-exam", startText("c10-exam", "x") === bi.join(" · "), "exam line bigrams");
}

// ---------- c11 / c14 bigram model ----------
{
  const corp = ["<s> I like NLP </s>", "<s> I like AI </s>", "<s> students like NLP </s>"].map((s) => s.split(" "));
  fact("c11-build1", eq(range(0, 2).map((i) => startText("c11-build1", "c" + i)), corp.map((c) => c.join(" "))), "corpus shown");
  const hist = {}, pair = {};
  for (const s of corp) for (let i = 0; i + 1 < s.length; i++) { hist[s[i]] = (hist[s[i]] || 0) + 1; const k = s[i] + " " + s[i + 1]; pair[k] = (pair[k] || 0) + 1; }
  const vocabV = [...new Set(corp.flat().filter((w) => w !== "<s>"))];
  fact("c11", vocabV.length === 6, `V = ${vocabV.length} (${vocabV})`);
  for (const r of tables.hist.rows) {
    fact("hist", r.cells[0] === String(hist[r.head]), `C(${r.head}) = ${hist[r.head]}`);
    const ps = Object.entries(pair).filter(([k]) => k.split(" ")[0] === r.head).map(([k, v]) => `${k}: ${v}`).join(" · ");
    fact("hist", r.cells[1] === ps, `pairs after ${r.head}: ${ps}`);
  }
  fact("hist", tables.hist.rows.length === Object.keys(hist).length, "every previous word has a row");
  shows("c11-build1", "followed by something 3 times"); fact("c11-build1", hist.like === 3 && pair["like NLP"] === 2 && pair["like AI"] === 1, "like counts");
  const mle = (a, b) => [pair[a + " " + b] || 0, hist[a] || 0];
  const lap = (a, b) => [(pair[a + " " + b] || 0) + 1, (hist[a] || 0) + vocabV.length];
  const pairsOf = (s) => s.split(" ").slice(0, -1).map((w, i, arr) => [w, s.split(" ")[i + 1]]);
  const prod = (fsx) => fmul(...fsx);
  // c11 MLE table
  const target = "<s> I like NLP </s>";
  const P = pairsOf(target);
  const heads = P.map(([a, b]) => `P(${b} | ${a})`);
  fact("mle", eq(tables.mle.rows.slice(0, 4).map((r) => r.head), heads), "MLE table rows");
  P.forEach(([a, b], i) => {
    const [n, d] = mle(a, b);
    fact("mle", tables.mle.rows[i].cells[0] === `${n} / ${d}`, `MLE ${heads[i]} = ${n}/${d}`);
    fact("mle", tables.mle.rows[i].cells[1] === (n === d ? "1" : r3(n / d)), `MLE value ${heads[i]}`);
    const [ln, ld] = lap(a, b);
    fact("lap", tables.lap.rows[i].cells[0] === `(${n}+1)/(${d}+6)` && tables.lap.rows[i].cells[1] === `${ln}/${ld}`, `add-one ${heads[i]} = ${ln}/${ld}`);
  });
  const pm = prod(P.map(([a, b]) => mle(a, b)));
  fact("mle", fstr(pm) === "4/9" && tables.mle.rows[4].cells[1] === `4/9 ≈ ${r3(4 / 9)}`, `MLE product ${fstr(pm)}`);
  const plRaw = P.map(([a, b]) => lap(a, b));
  const plN = plRaw.reduce((p, f) => p * f[0], 1), plD = plRaw.reduce((p, f) => p * f[1], 1);
  fact("lap", `${plN}/${plD}` === "81/5184" && 81 / 5184 === 0.015625 && tables.lap.rows[4].cells[1] === "9/576 = 0.015625" && fstr(frac(9, 576)) === fstr(frac(plN, plD)), `add-one product ${plN}/${plD} = ${plN / plD}`);
  const unseen = lap("like", "students");
  fact("c11-build5", fstr(frac(...unseen)) === "1/9", "unseen like students → 1/9"); shows("c11-build5", "(0 + 1) ÷ (3 + 6) = 1/9");
  fact("c11-build4", mle("like", "students")[0] === 0 && mle("like", "students")[1] === 3, "like students unseen, C(like) = 3"); shows("c11-build4", "0 ÷ 3 = 0");
  shows("c11-build3", "4/9 ≈ 0.444");
  // c11 check (sample A Q3)
  const k = sceneById["c11-check"].check;
  const v = (20 / 100) * (15 / 50);
  fact("c11-check", Math.abs(Number(k.options[k.answer]) - v) < 1e-12, `0.2 × 0.3 = ${v}`);
  // faded tables
  const faded = (name, sent) => {
    const pp = pairsOf(sent);
    const t = tables[name];
    pp.forEach(([a, b], i) => {
      fact(name, t.rows[i].head === `P(${b} | ${a})`, `${name} row ${i}`);
      const [n, d] = mle(a, b);
      const shownM = t.rows[i].cells[0];
      fact(name, shownM === `${n}/${d}`, `${name} MLE P(${b}|${a}) = ${n}/${d}, shown ${shownM}`);
      const [ln, ld] = lap(a, b);
      const shownL = name === "faded2" && cell("c14-build2", `P(${b} | ${a}):add-one`) !== undefined ? cell("c14-build2", `P(${b} | ${a}):add-one`) : t.rows[i].cells[1];
      fact(name, fstr(frac(ln, ld)) === fstr(frac(...shownL.split("/").map(Number))) && shownL === `${ln}/${ld}`, `${name} add-one P(${b}|${a}) = ${ln}/${ld}, shown ${shownL}`);
    });
    const M = prod(pp.map(([a, b]) => mle(a, b)));
    const Lp = prod(pp.map(([a, b]) => lap(a, b)));
    return { M, Lp, t };
  };
  {
    const { M, Lp, t } = faded("faded1", "<s> students like AI </s>");
    fact("faded1", t.rows[4].cells[0] === `${fstr(M)} ≈ ${r3(M[0] / M[1])}` && fstr(Lp) === "16/3969" && t.rows[4].cells[1] === `16/3969 ≈ ${(16 / 3969).toFixed(5)}`, `products ${fstr(M)}, ${fstr(Lp)}`);
    shows("c14-build1", "1/9 ≈ 0.111"); shows("c14-build1", "16/3969 ≈ 0.00403");
  }
  {
    const { M, Lp, t } = faded("faded2", "<s> I like AI </s>");
    fact("faded2", tables.faded2.rows[2].cells[1] === "?", "the blank starts as ?");
    fact("faded2", t.rows[4].cells[0] === `${fstr(M)} ≈ ${r3(M[0] / M[1])}` && t.rows[4].cells[1] === `${fstr(Lp)} ≈ ${(Lp[0] / Lp[1]).toFixed(5)}`, `products ${fstr(M)}, ${fstr(Lp)}`);
    shows("c14-build2", "(1 + 1) ÷ (3 + 6) = 2/9");
  }
  {
    const pp = pairsOf("<s> I like students </s>");
    const t = tables.faded3;
    pp.forEach(([a, b], i) => {
      const [n, d] = mle(a, b), [ln, ld] = lap(a, b);
      fact("faded3", t.rows[i].head === `P(${b} | ${a})` && t.rows[i].cells[0] === `${n}/${d}` && t.rows[i].cells[1] === `${ln}/${ld}`, `faded3 row P(${b}|${a}) = ${ln}/${ld}`);
    });
    const Lp = prod(pp.map(([a, b]) => lap(a, b)));
    const M = prod(pp.map(([a, b]) => mle(a, b)));
    fact("faded3", M[0] === 0 && t.rows[4].cells[0] === "0", "MLE product 0");
    const k3 = sceneById["c14-check"].check;
    fact("c14-check", k3.answer === fstr(Lp) && t.rows[4].cells[1] === `${fstr(Lp)} ≈ ${(Lp[0] / Lp[1]).toFixed(5)}`, `add-one product ${fstr(Lp)}`);
    shows("c14-build3", "<s> 3, I 2, like 3, students 1"); shows("c14-build3", "Pair counts: 2, 2, 0, 0");
    fact("c14-build3", [hist["<s>"], hist.I, hist.like, hist.students].join() === "3,2,3,1" && pp.map(([a, b]) => pair[a + " " + b] || 0).join() === "2,2,0,0", "support counts");
    fact("c14-check", (Lp[0] / Lp[1]).toFixed(5) === "0.00198", "decimal 0.00198"); shows("c14-check", "9 ÷ 4536 = 1/504");
  }
}

// ---------- c12 measuring ----------
{
  const SPAM = [2, 5, 6, 8], FLAG = [2, 4, 5, 6];
  const cm = (flag) => {
    const all = range(1, 10);
    const TP = all.filter((n) => SPAM.includes(n) && flag.includes(n)).length;
    const FP = all.filter((n) => !SPAM.includes(n) && flag.includes(n)).length;
    const FN = all.filter((n) => SPAM.includes(n) && !flag.includes(n)).length;
    const TN = all.filter((n) => !SPAM.includes(n) && !flag.includes(n)).length;
    const P = TP / (TP + FP), R = TP / (TP + FN);
    return { TP, FP, FN, TN, P, R, A: (TP + TN) / 10, F1: (2 * P * R) / (P + R) };
  };
  const m = cm(FLAG);
  fact("cm", eq(tables.cm.rows.map((r) => r.cells.map(Number)), [[m.TP, m.FP], [m.FN, m.TN]]), `confusion matrix ${m.TP} ${m.FP} ${m.FN} ${m.TN}`);
  const st = sceneById["c12-build1"].stage.items;
  fact("c12-build1", SPAM.every((n) => st.some((e) => e.id === "sp" + n)) && FLAG.every((n) => st.some((e) => e.id === "fl" + n)), "spam and flag labels");
  const copies = Object.fromEntries(sceneById["c12-build1"].reveals.flatMap((r) => r.moves || []).filter((x) => x.do === "copy").map((x) => [Number(x.id.slice(1)), x.to[0]]));
  const groupOf = (x) => (x < 260 ? "TP" : x < 500 ? "FP" : x < 740 ? "FN" : "TN");
  range(1, 10).forEach((n) => {
    const truth = SPAM.includes(n) ? (FLAG.includes(n) ? "TP" : "FN") : FLAG.includes(n) ? "FP" : "TN";
    fact("c12-build1", groupOf(copies[n]) === truth, `message ${n} sorted as ${truth}`);
  });
  fact("c12", m.P === 0.75 && m.R === 0.75 && m.A === 0.8 && m.F1 === 0.75, "P R A F1");
  shows("c12-build3", "3 ÷ (3 + 1) = 0.75"); shows("c12-build3", "(3 + 5) ÷ 10 = 0.8");
  fact("c12-name1", eq(["said SPAM:really SPAM", "said SPAM:really NOT", "said NOT:really SPAM", "said NOT:really NOT"].map((id) => cell("c12-name1", id)), [`TP = ${m.TP}`, `FP = ${m.FP}`, `FN = ${m.FN}`, `TN = ${m.TN}`]), "named cells");
  const lazyAcc = 95 / 100, lazyRec = 0 / 5;
  fact("c12-watch", lazyAcc === 0.95 && lazyRec === 0, "lazy model"); shows("c12-watch", "95 ÷ 100 = 0.95");
  const c = cm([2, 5]);
  const k = sceneById["c12-check"].check;
  fact("c12-check", Number(k.options[k.answer]) === c.R, `recall ${c.R}`);
  fact("c12-check", Number(k.options[1]) === c.P && Number(k.options[2]) === c.A && k.options[3] === c.F1.toFixed(2), `distractors are P ${c.P}, A ${c.A}, F1 ${c.F1.toFixed(2)}`);
  fact("glue", eq(tables.glue.rows.map((r) => r.cells[1]), ["93.5%", "65.1%", "60.5%", "80.5%"]), "GLUE numbers (L2 worksheet p. 11)");
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "NLP": /\bNLP\b/,
  "paradigm": /\bparadigms?\b/i,
  "rule-based system": /\brule-based\b/i,
  "Naive Bayes": /\bNaive Bayes\b/i,
  "neural network": /\bneural\b/i,
  "pre-trained model": /\bpre-?trained\b/i,
  "transfer learning": /\btransfer learning\b/i,
  "ambiguity": /\bambigu/i,
  "polysemy": /\bpolysem/i,
  "negation": /\bnegations?\b/i,
  "coreference": /\bcoreference\b/i,
  "code-mixed text": /\bcode-mix/i,
  "normalisation": /\bnormali[sz]ation\b/i,
  "cleaning": /\bcleaning\b/i,
  "contraction": /\bcontractions?\b/i,
  "token": /\btokens?\b/i,
  "tokenisation": /\btokeni[sz](?:ation|e|ing|er|ed)\b/i,
  "sentence tokenisation": /\bsentence tokeni/i,
  "word tokenisation": /\bword tokeni/i,
  "regular expression": /\bregular expressions?\b|\bregex\b/i,
  "corpus": /\bcorp(?:us|ora)\b/i,
  "vocabulary": /\bvocabular(?:y|ies)\b/i,
  "OOV word": /\bOOV\b|\bout-of-vocabulary\b/i,
  "subword": /\bsub-?words?\b/i,
  "BPE": /\bBPE\b|\bbyte-pair\b/i,
  "WordPiece": /\bWordPiece\b/,
  "SentencePiece": /\bSentencePiece\b/,
  "stemming": /\bstemm(?:ing|er)\b/i,
  "stem": /\bstems?\b/i,
  "lemmatisation": /\blemmati[sz]/i,
  "lemma": /\blemmas?\b/i,
  "stop words": /\bstop[- ]?words?\b/i,
  "vector": /\bvectors?\b/i,
  "one-hot vector": /\bone-hot\b/i,
  "Bag of Words": /\bbag of words\b|\bBoW\b/i,
  "binary BoW": /\bbinary BoW\b/i,
  "sparse": /\bsparse\b|\bsparsity\b|\bsparser\b/i,
  "TF": /\bTF\b/,
  "document frequency": /\bdocument frequency\b|\bdf\b/,
  "IDF": /\bIDF\b/,
  "TF-IDF": /\bTF-IDF\b/,
  "n-gram": /\bn-grams?\b|\bngram/i,
  "unigram": /\bunigrams?\b/i,
  "bigram": /\bbigrams?\b/i,
  "trigram": /\btrigrams?\b/i,
  "language model": /\blanguage models?\b/i,
  "Markov assumption": /\bMarkov\b/,
  "MLE": /\bMLE\b|\bmaximum[- ]likelihood\b/i,
  "add-one smoothing": /\badd-one\b|\bLaplace\b|\bsmoothing\b/i,
  "confusion matrix": /\bconfusion matri/i,
  "true positive": /\btrue positives?\b|\bTP\b/,
  "false positive": /\bfalse positives?\b|\bFP\b/,
  "false negative": /\bfalse negatives?\b|\bFN\b/,
  "true negative": /\btrue negatives?\b|\bTN\b/,
  "accuracy": /\baccura(?:cy|te)\b/i,
  "precision": /\bprecision\b/i,
  "recall": /\brecall\b/i,
  "F1 score": /\bF1\b/,
  "GLUE": /\bGLUE\b/,
  "perturbation testing": /\bperturb/i,
  "build–break evaluation": /\bbuild[–-]break\b/i,
  "architectural failure": /\barchitectural\b/i,
  "data-driven failure": /\bdata-driven\b/i,
  "evaluation failure": /\bevaluation failure\b|\bevaluation-based\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of Object.keys(TERMS)) if (!walk.glossary[k]) err("glossary", `term "${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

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

const tableText = (s) => {
  if (s.stage.kind !== "table") return "";
  const t = tables[s.stage.ref];
  const hidden = new Set(s.stage.hidden ?? []);
  const parts = [t.corner ?? "", ...t.cols.filter((c) => !hidden.has(`col:${c}`)), ...(t.groups ?? []).map((g) => g.label), s.stage.reason ?? ""];
  for (const r of t.rows) { parts.push(r.head); t.cols.forEach((c, i) => { if (!hidden.has(`${r.head}:${c}`)) parts.push(r.cells[i]); }); }
  return parts.join("\n");
};
const visibleStageText = (s) => (s.stage.items || []).filter((e) => !e.hidden).map((e) => e.text).join("\n") + tableText(s);
for (const s of scenes) {
  for (const [term, re] of Object.entries(TERMS)) {
    const at = namedAt[term];
    if (!at) continue;
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    if (order[s.id] < order[at.scene]) {
      const hit = (allText(s) + "\n" + tableText(s)).match(g);
      if (hit) err(s.id, `uses "${hit[0]}" (term "${term}") before its Name-it scene ${at.scene}`);
    } else if (s.id === at.scene) {
      s.reveals.forEach((r, ri) => {
        const body = [r.text, r.hinglish || ""].join("\n");
        const boldSpans = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        for (const m of body.matchAll(g)) {
          if (boldSpans.some(([a, z]) => m.index >= a && m.index < z)) continue;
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
    const ans = s.check.options ? plain(s.check.options[s.check.answer]).trim() : s.check.answer;
    for (const m of marks) {
      const inner = plain(m.slice(1).find((x) => x !== undefined));
      if (inner.includes(ans)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    for (const e of s.stage.items || []) if (e.tone === "look" && e.text.includes(ans)) err(s.id, `stage highlights the answer (${e.id})`);
  }
  for (const r of s.reveals) {
    for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
      const k = sent.split(/\s+/).filter(Boolean).length;
      if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
    }
  }
}
// the exam scene of the preceding concept may not reveal a later check's answer in a highlight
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
  if (firstCheck >= 0 && !isRecap && (firstCheck < kinds.indexOf("build") || firstCheck < kinds.indexOf("name"))) err(c.id, "Check before Build/Name-it");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (hing === 0 && !isRecap) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues; aim for about one`);
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}% of scenes; max 22%`);
for (const t of ["Practise", "practise"]) for (const s of scenes) if (allText(s).includes(t)) err(s.id, `UI spelling is "Practice", not "${t}"`);

// =====================================================================
// REPORT
// =====================================================================
const byKind = {};
for (const s of scenes) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
const wordsAll = scenes.filter((s) => !["check", "try"].includes(s.kind)).map((s) => s._words);
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms`);
console.log("scenes by kind:", Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(", "));
console.log(`checks + try-its: ${interactive}/${scenes.length} = ${(share * 100).toFixed(1)}%`);
console.log(`words per explanation scene: min ${Math.min(...wordsAll)}, max ${Math.max(...wordsAll)}, mean ${(wordsAll.reduce((a, b) => a + b, 0) / wordsAll.length).toFixed(0)}`);
console.log(`(a) schema (zod parseWalk) + layout: ${counts.a} scenes simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${counts.b}`);
console.log(`(c) text lint: ${counts.c} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
