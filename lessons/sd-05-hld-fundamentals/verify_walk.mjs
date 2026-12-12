// Verifies lessons/sd-05-hld-fundamentals/walk.json (walkthrough v2, System Design block 05).
//   node lessons/sd-05-hld-fundamentals/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal, including copy, fly and push moves
//     (no overlap, nothing off the stage, text fits its box); tables fit at >= 24 px;
// (b) every number recomputed: Little's law (demo Q20), worker capacity, rounding up, QPS and
//     storage from DAU, percentiles, availability downtime, and the check answers and distractors;
//     the check questions quoted from the portal match the source files word for word;
// (c) text lint of spec §3–§4: no term before its Name-it scene, word budgets, marks, scene order,
//     the share of checks, and every abbreviation spelled out at its first use. Options of a quoted
//     real question are exempt from the term and abbreviation lint (they are verbatim).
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
  const r = parseWalk(raw, "sd-05-hld-fundamentals");
  walk = r.walk;
  for (const w of r.lint.warnings) warn("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data?.tables ?? {};
if (walk.concepts.length < 6 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; 6–14 allowed`);
if (scenes.length < 40 || scenes.length > 110) err("walk", `${scenes.length} scenes; 40–110 wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "SD walks have no lesson.js: leave legacyStep out");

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

let simulated = 0;
const MIN_FONT = 24;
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
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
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
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) els.get(id).visible = true;
      if (m.do === "hide") for (const id of m.ids) els.get(id).visible = false;
      if (m.do === "set") els.get(m.id).text = m.text;
      if (m.do === "arrow" && (!els.get(m.from).visible || !els.get(m.to).visible)) err(s.id, `reveal ${ri + 1}: arrow ${m.from}→${m.to} touches a hidden element`);
      if (m.do === "copy") {
        const from = els.get(m.id);
        const [x, y] = Array.isArray(m.to) ? m.to : [els.get(m.to).x, els.get(m.to).y];
        if (!Array.isArray(m.to) && els.get(m.to).type === "slot") els.get(m.to).visible = false;
        els.set(m.as, { ...from, id: m.as, x, y, visible: true });
      }
      if (m.do === "fly") {
        const t = els.get(m.to);
        Object.assign(els.get(m.id), { x: t.x, y: t.y, visible: true });
        if (t.type === "slot") t.visible = false;
      }
      if (["group", "pop"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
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
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(t.corner ?? "", ...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells])); }
  for (const r of s.reveals) for (const m of r.moves ?? []) { if (m.do === "set") parts.push(m.text); if (m.do === "arrow" && m.label) parts.push(m.label); }
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const el = (sid, id) => sceneById[sid].stage.items.find((e) => e.id === id);
const elIs = (sid, id, expected) => { const e = el(sid, id); fact(sid, e && e.text === expected, `${id} shows "${e?.text}", expected "${expected}"`); };
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const cellIs = (t, head, col, expected) => {
  const r = tables[t].rows.find((x) => x.head === head);
  const i = tables[t].cols.indexOf(col);
  fact(`tables.${t}`, r && i >= 0 && r.cells[i] === String(expected), `${head}:${col} shows "${r?.cells[i]}", expected "${expected}"`);
};

// --- helpers ---
const approx = (shown, x, tol = 0.05) => Math.abs(shown - x) / x <= tol;
const lastSet = (sid, id) => { let t; for (const r of sceneById[sid].reveals) for (const m of r.moves ?? []) if (m.do === "set" && m.id === id) t = m.text; return t; };

// --- Little's law, demo Q20 ---
const perSec = 7200 / 3600, each = 5;
const workers = perSec * each;
fact("c09", perSec === 2 && workers === 10 && perSec / (1 / each) === 10, "7,200/hr × 5 s");
fact("c09", 3600 / each === 720 && 10 * 720 === 7200, "check line 720 × 10");
fact("c09", perSec * 30 === 60, "30 s variant");
fact("c09", (600 / 60) * 2 === 20 && 600 / (60 / 2) === 20, "volunteers example");
{ const pushes = sceneById["c09-build1"].reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "push"));
  fact("c09-build1", pushes.length === workers, `stack fills to ${pushes.length}`);
  // two arrive per second for 5 seconds
  const perReveal = sceneById["c09-build1"].reveals.map((r) => (r.moves ?? []).filter((m) => m.do === "push").length);
  fact("c09-build1", JSON.stringify(perReveal) === JSON.stringify([0, 2, 4, 4, 0]), `pushes per reveal ${perReveal}`);
  fact("c09-build1", lastSet("c09-build1", "cnt") === "busy: 10, every second", "final count label"); }
shows("c09-build1", "7,200 ÷ 3,600 = 2"); shows("c09-build2", "1 ÷ 5 = 0.2"); shows("c09-build2", "2 ÷ 0.2 = 10"); shows("c09-build2", "10 × 720 per hour = 7,200"); shows("c09-build2", "2 × 30 = 60");
shows("c09-name", "2 per second × 5 s = 10"); shows("c09-watch", "7,200 × 5 = 36,000"); shows("c09-watch", "7,200 ÷ 5 = 1,440");
fact("c09-watch", 7200 * 5 === 36000 && 7200 / 5 === 1440, "wrong-unit products");
{ const k = sceneById["c09-check"].check; fact("c09-check", k.options[k.answer] === `${workers} workers`, "answer");
  fact("c09-check", 5 * 720 === 3600 && 8 * 720 === 5760 && 7200 - 5760 === 1440, "distractor capacities"); shows("c09-check", "5,760"); shows("c09-check", "3,600 requests an hour"); }

// --- capacity of one worker ---
const cap = 1 / 0.05;
fact("c08", Math.abs(cap - 20) < 1e-9 && 8 * 20 === 160, "50 ms → 20/s, 8 workers → 160/s");
fact("c08", 2000 / 160 === 12.5 && Math.ceil(2000 / 160) === 13 && 12 * 160 === 1920 && 13 * 160 === 2080 && 2000 - 1920 === 80, "2,000 ÷ 160");
shows("c08-build1", "1 ÷ 0.05 s = 20 per second"); shows("c08-build1", "8 workers × 20 = 160 per second");
shows("c08-build2", "2,000 ÷ 160 = 12.5"); shows("c08-build2", "13 servers"); shows("c08-build2", "12 × 160 = 1,920"); shows("c08-build2", "13 × 160 = 2,080"); shows("c08-build2", "short by 80");
{ const k = sceneById["c08-check"].check; fact("c08-check", k.options[k.answer] === String(Math.ceil(2000 / 160)), "answer 13"); }

// --- latency vs throughput ---
fact("c06", 1 / 0.1 === 10 && 2 * (1 / 0.1) === 20, "100 ms → 10/s, two workers → 20/s");
shows("c06-build", "1 ÷ 0.1 = 10"); elIs("c06-build", "r1", "10 documents per second"); elIs("c06-build", "r2", "20 documents per second");

// --- percentiles ---
const times = [...Array(98).fill(100), 3000, 3000].sort((a, b) => a - b);
const mean = times.reduce((a, b) => a + b, 0) / times.length;
const rank = (p) => times[Math.ceil((p / 100) * times.length) - 1];       // nearest-rank percentile
fact("c07", mean === 158 && rank(50) === 100 && rank(99) === 3000, `mean ${mean}, p50 ${rank(50)}, p99 ${rank(99)}`);
shows("c07-why", "(98 × 100 + 2 × 3,000) ÷ 100 = 158 ms"); elIs("c07-why", "avg", "average = 158 ms");
elIs("c07-name", "p50", "p50 = 100 ms"); elIs("c07-name", "p99", "p99 = 3,000 ms");

// --- QPS, peak, storage (Instagram) ---
const reads = 500e6 * 10 / 86400, uploads = 100e6 / 86400;
fact("c10", approx(58000, reads, 0.01), `reads/s ${reads}`);
fact("c10", approx(150000, reads * 2.5), `peak ${reads * 2.5}`);
fact("c10", approx(1200, uploads), `uploads/s ${uploads}`);
fact("c10", (100e6 * 2e6) / 1e12 === 200, "100M × 2 MB = 200 TB");
fact("c10", Math.round(reads / uploads) === 50, `read:write ${reads / uploads}`);
shows("c10-build", "500M × 10 feed opens = 5 billion a day"); shows("c10-build", "≈ 58,000 per s"); shows("c10-build", "≈ 150,000 per s");
shows("c10-build", "≈ 1,200 per s"); shows("c10-build", "200 TB a day"); shows("c10-build", "50 : 1");
cellIs("nfr", "scale", "target", "500M DAU, ~150,000 reads/s peak"); shows("c11-exam2", "58,000"); shows("c11-exam2", "150,000");
{ const q = 1e6 * 20 / 86400; const k = sceneById["c10-check"].check;
  fact("c10-check", Math.round(q / 10) * 10 === 230 && k.options[k.answer] === "230", `1M × 20 ÷ 86,400 = ${q}`);
  fact("c10-check", Math.round(q / 100) === 2 && Math.round(2e7 / 1000) === 20000, "distractors");
  fact("c10-check", Math.round(2 * q / 10) * 10 === 460 && Math.round(5 * q / 10) * 10 === 1160, `peak range ${2 * q}–${5 * q}`);
  shows("c10-check", "≈ 231"); shows("c10-check", "460 to 1,160"); }

// --- availability downtime ---
const minYear = 365 * 24 * 60;
fact("c11", minYear === 525600 && Math.floor(0.0001 * minYear) === 52, `99.99% → ${0.0001 * minYear} min`);
shows("c11-watch", "0.01% of 525,600 minutes"); shows("c11-watch", "52 minutes"); cellIs("nfr", "availability", "target", "99.99% (~52 min down a year)");

// --- DNS / request path stage facts ---
shows("c02-build1", "192.0.2.25"); shows("c03-build", "GET /menu");
fact("c03-build", sceneById["c03-build"].reveals.map((r) => r.text.match(/^Step (\d)/)?.[1]).filter(Boolean).join("") === "1234", "steps in order 1–4");

// --- quoted real questions: prompt and options word for word ---
const portal = (f) => readFileSync(join(here, "..", "..", "sources", "system-design", "portal", f), "utf8");
const norm = (t) => t.replace(/`/g, "").replace(/\[correct\]/g, "").replace(/\s+/g, " ").trim();
const quoteOf = (file, q) => {
  const txt = portal(file);
  const i = txt.indexOf(`\nQ${q}. `);
  const block = txt.slice(i + 1, txt.indexOf("\nQ", i + 3) > 0 ? txt.indexOf("\nQ", i + 3) : undefined);
  const lines = block.split("\n");
  const opt = lines.findIndex((l) => /^A\. /.test(l));
  const prompt = norm(lines.slice(0, opt).join(" ").replace(/^Q\d+\.\s*/, ""));
  const options = lines.slice(opt).filter((l) => /^[A-D]\. /.test(l)).map((l) => norm(l.slice(3)));
  const key = lines.slice(opt).findIndex((l) => /\[correct\]/.test(l));
  return { prompt, options, key };
};
for (const [sid, file, q] of [["c01-check", "quiz-postclass-hld-intro.md", 1], ["c02-check", "quiz-postclass-hld-intro.md", 4], ["c03-check", "quiz-classroom-hld-intro.md", 1],
  ["c04-check", "quiz-postclass-hld-intro.md", 6], ["c05-check", "quiz-postclass-hld-intro.md", 7], ["c06-check", "quiz-classroom-hld-intro.md", 7], ["c09-check", "demo-contest-section1-quiz.md", 20]]) {
  const want = quoteOf(file, q), k = sceneById[sid].check;
  fact(sid, norm(k.prompt) === want.prompt, `prompt differs from ${file} Q${q}:\n   want "${want.prompt}"\n   have "${norm(k.prompt)}"`);
  fact(sid, JSON.stringify(k.options.map(norm)) === JSON.stringify(want.options), `options differ from ${file} Q${q}`);
  if (want.key >= 0) fact(sid, k.answer === want.key, `answer ${k.answer} but the key says ${want.key}`);
}
// the keyed twin of classroom Q1 (SDSE Quiz Contest Q6) confirms answer B
{ const w = quoteOf("quiz-sdse-quiz-contest.md", 6); fact("c03-check", w.key === sceneById["c03-check"].check.answer && w.prompt === norm(sceneById["c03-check"].check.prompt), "quiz contest Q6 key"); }

// =====================================================================
// (c) TEXT LINT
// =====================================================================
// the options of a quoted real question are verbatim: exempt from the term and abbreviation lint
const lintText = (s) => allText({ ...s, check: s.check ? { ...s.check, options: [] } : undefined });
const PRIOR = new Set();
const TERMS = {
  "client": /\bclients?\b/i,
  "server": /\bservers?\b/i,
  "API": /\bAPIs?\b/,
  "DNS": /\bDNS\b/,
  "IP address": /\bIP address(es)?\b/,
  "TTL": /\bTTL\b/,
  "TCP": /\bTCP\b/,
  "HTTP": /\bHTTP\b/,
  "HTTPS": /\bHTTPS\b/,
  "resource": /\bresources?\b/i,
  "REST": /\bREST\b/,
  "status code": /\bstatus codes?\b/i,
  "latency": /\blatenc(y|ies)\b/i,
  "throughput": /\bthroughput\b/i,
  "percentile": /\bpercentiles?\b|\bp(50|99)\b/i,
  "capacity": /\bcapacit(y|ies)\b/i,
  "Little's law": /\bLittle'?s law\b/i,
  "DAU": /\bDAU\b/,
  "QPS": /\bQPS\b/,
  "functional requirement": /(?<!non-)\bfunctional requirements?\b/i,
  "non-functional requirement": /\bnon-functional requirements?\b/i,
  "trade-off": /\btrade-?offs?\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR.has(k)) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...PRIOR]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

// abbreviations: the first scene that uses one must also spell it out (a concept title may
// use it if that same concept spells it out)
const ABBR = {
  HLD: /high-level design/i, API: /application programming interface/i, DNS: /Domain Name System/i, IP: /Internet Protocol/i,
  TTL: /time to live/i, TCP: /Transmission Control Protocol/i, TLS: /Transport Layer Security/i, HTTP: /HyperText Transfer Protocol/i,
  HTTPS: /HTTP Secure/i, URL: /Uniform Resource Locator/i, REST: /Representational State Transfer/i, CDN: /content delivery network/i,
  DAU: /daily active users/i, QPS: /queries per second/i, MB: /megabytes/i, TB: /terabytes/i, FR: /functional requirement/i,
  NFR: /non-functional requirement/i, PDF: /Portable Document Format/i, ms: /millisecond|thousandths of a second/i,
};
const firstExpanded = {};
for (const c of walk.concepts) for (const s of c.scenes) {
  const t = lintText(s);
  for (const [a, full] of Object.entries(ABBR)) {
    if (firstExpanded[a] || !new RegExp(`\\b${a}\\b`).test(t)) continue;
    if (!full.test(t)) err(s.id, `first use of ${a} without its full form`);
    firstExpanded[a] = c.id;
  }
}
walk.concepts.forEach((c, ci) => {
  for (const a of Object.keys(ABBR)) if (new RegExp(`\\b${a}\\b`).test(c.title)) {
    const at = walk.concepts.findIndex((x) => x.id === firstExpanded[a]);
    if (at < 0 || at > ci) err(c.id, `concept title uses ${a} before it is spelled out`);
  }
});

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const orderIx = Object.fromEntries(scenes.map((s, i) => [s.id, i]));

const namedAt = {};
for (const s of scenes) s.reveals.forEach((r, ri) => {
  for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
    const term = Object.keys(TERMS).find((k) => k.toLowerCase() === m[1].toLowerCase());
    const prior = [...PRIOR].find((k) => k.toLowerCase() === m[1].toLowerCase());
    if (!term && !prior) { err(s.id, `bold "${m[1]}" is not a glossary term`); continue; }
    if (s.kind !== "name") err(s.id, `term "${m[1]}" bolded outside a Name-it scene`);
    const key = term ?? prior;
    if (namedAt[key]) err(s.id, `term "${key}" bolded again (first at ${namedAt[key].scene})`);
    else namedAt[key] = { scene: s.id, reveal: ri, index: m.index };
  }
});
for (const t of Object.keys(TERMS)) if (!namedAt[t]) err("glossary", `term "${t}" is never named in a Name-it scene`);

for (const s of scenes) {
  for (const [term, re] of Object.entries(TERMS)) {
    const at = namedAt[term];
    if (!at) continue;
    const g = new RegExp(re.source, re.flags + "g");
    if (orderIx[s.id] < orderIx[at.scene]) {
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
      if (s.stage.kind === "elements") for (const e of s.stage.items) if (!e.hidden && new RegExp(re.source, re.flags).test(e.text)) err(s.id, `initial stage element ${e.id} shows "${term}" before it is named`);
    }
  }
  // concept titles are visible in the progress bar from the start
}
for (const c of walk.concepts) for (const [term, re] of Object.entries(TERMS)) {
  const at = namedAt[term];
  if (at && re.test(c.title) && orderIx[c.scenes[0].id] < orderIx[at.scene] && sceneById[at.scene].concept.id !== c.id) err(c.id, `concept title uses "${term}" before it is named`);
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
  if (s.check?.options) {
    const ans = plain(s.check.options[s.check.answer]).trim();
    for (const m of marks) {
      const inner = plain(m.slice(1).find((v) => v !== undefined));
      if (inner.includes(ans)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(ans)) err(s.id, `stage element ${e.id} highlights the answer`);
    for (const t of [...s.check.options, s.check.why, ...Object.values(s.check.wrong ?? {})]) if (new RegExp(MARK_RE.source).test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`);
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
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
  if (!isRecap && hing === 0) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) warn(s.id, "Hinglish cue without 'Yaad rakho'");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);
// the final recap points at the finish-screen links and names the portal
const last = walk.concepts.at(-1).scenes.at(-1);
fact(last.id, /finish screen/.test(allText(last)) && /A\.21/.test(allText(last)) && /A\.22/.test(allText(last)), "the last scene must mention the finish-screen PDFs and patterns A.21–A.22");

// =====================================================================
// REPORT
// =====================================================================
const byKind = {};
for (const s of scenes) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
const wordsAll = scenes.filter((s) => !["check", "try"].includes(s.kind)).map((s) => s._words);
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms, ${Object.keys(tables).length} tables, ${(walk.links ?? []).length} links`);
console.log("scenes by kind:", Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(", "));
console.log(`checks + try-its: ${interactive}/${scenes.length} = ${(share * 100).toFixed(1)}%`);
console.log(`words per explanation scene: min ${Math.min(...wordsAll)}, max ${Math.max(...wordsAll)}, mean ${(wordsAll.reduce((a, b) => a + b, 0) / wordsAll.length).toFixed(0)}`);
console.log(`(a) schema (zod + cross-refs) passed; layout: ${simulated} stages simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${facts}`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations checked`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
