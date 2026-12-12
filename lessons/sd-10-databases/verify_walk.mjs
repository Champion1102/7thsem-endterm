// Verifies lessons/sd-10-databases/walk.json (walkthrough v2, System Design block 10).
//   node lessons/sd-10-databases/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (no overlap, nothing off the stage,
//     text fits its box), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every number is recomputed: log₂ N, B-tree depth, index write counts, the composite-index
//     rows a query reads, range and hash shard placement, mod 4 → mod 5 remapping, the lag timeline;
// (c) text lint of spec §3–§4: no term before its Name-it scene, every abbreviation spelled out at
//     its first use, word budgets, marks, scene order, the share of checks, the links field.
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
  const r = parseWalk(raw, "sd-10-databases");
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
if (scenes.length < 55 || scenes.length > 90) err("walk", `${scenes.length} scenes; 55–90 wanted for this block`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "SD walks have no lesson.js: leave legacyStep out");

// links (walk-brief: the three PDFs on the finish screen)
const wantLinks = ["/pdf/SESD_Practice_Bank.pdf", "/pdf/SESD_Coding_Guide.pdf", "/pdf/SESD_Syllabus_Exam_Guide.pdf"];
fact("links", JSON.stringify((walk.links ?? []).map((l) => l.href)) === JSON.stringify(wantLinks), "links field must list the three PDFs");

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
      if ((m.do === "mark" || m.do === "trace" || m.do === "tone") && (m.ids ?? m.path).some((id) => !els.get(id).visible)) err(s.id, `reveal ${ri + 1}: ${m.do} on a hidden element`);
      if (m.do === "copy") { const src = els.get(m.id); const to = typeof m.to === "string" ? els.get(m.to) : { x: m.to[0], y: m.to[1] }; if (typeof m.to === "string" && to.type === "slot") to.visible = false; els.set(m.as, { ...src, id: m.as, x: to.x, y: to.y, visible: true }); }
      if (m.do === "fly") { const el = els.get(m.id); const to = els.get(m.to); el.x = to.x; el.y = to.y; if (to.type === "slot") to.visible = false; }
      if (m.do === "group" || m.do === "push" || m.do === "pop") warn(s.id, `reveal ${ri + 1}: ${m.do} is not simulated`);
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
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const fmt = (n) => n.toLocaleString("en-US");
const el = (sid, id) => sceneById[sid].stage.items.find((e) => e.id === id);
const movesOf = (sid, ri) => sceneById[sid].reveals[ri].moves ?? [];

// --- 6.2 index: log₂ N and B-tree depth ---
const lg1 = Math.log2(1e6), lg50 = Math.log2(5e7);
fact("c03", Math.round(lg1) === 20 && Math.round(lg50) === 26, `log2: ${lg1}, ${lg50}`);
shows("c03-name", `N = ${fmt(1e6)} → log₂ N ≈ ${Math.round(lg1)}`);
shows("c03-name", `N = ${fmt(5e7)} → log₂ N ≈ ${Math.round(lg50)}`);
shows("c03-name", "about 20 comparisons"); shows("c03-name", "50 million about 26");
const FAN = 500; // keys per B-tree box, "hundreds"
let levels = 1; while (FAN ** levels < 5e7) levels++;
fact("c03", levels === 3 && 200 ** 4 >= 5e7, `levels for 50 M at fan-out 200–500: ${levels}`);
for (const sid of ["c03-name", "c03-check"]) shows(sid, "3–4 levels");
shows("c03-build2", "three or four levels");
// the toy tree: the full scan counter and three hops
fact("c03-build1", el("c03-build1", "r5").text.includes(fmt(1e6)), "last row is #1,000,000");
shows("c03-build1", `rows checked: ${fmt(1e6)}`);
const hops = movesOf("c03-build2", 1).find((m) => m.do === "trace").path.length;
fact("c03-build2", hops === 3, `trace has ${hops} hops`); shows("c03-build2", `hops: ${hops}`); shows("c03-build2", "Three hops");
fact("c03-build2", "asha" >= "a" && "asha" < "g", "asha belongs under a–f");

// --- index write tax ---
const idxBoxes = sceneById["c04-build"].stage.items.filter((e) => e.id.startsWith("i") && e.text.startsWith("index:"));
fact("c04-build", idxBoxes.length === 4, `${idxBoxes.length} index boxes`);
shows("c04-build", `writes: ${1 + idxBoxes.length}`); shows("c04-build", "four indexes"); shows("c04-build", "five writes");
fact("c04-build", movesOf("c04-build", 1).filter((m) => m.do === "arrow").length === idxBoxes.length, "one arrow per index");

// --- composite index (status, created_at) ---
const comp = tables.comp;
const day = (d) => Number(d.split("-")[0]);
const rows = comp.rows.map((r) => ({ pos: r.head, status: r.cells[0], d: day(r.cells[1]) }));
fact("comp", rows.every((r, i) => i === 0 || rows[i - 1].status < r.status || (rows[i - 1].status === r.status && rows[i - 1].d <= r.d)), "rows not sorted by (status, created_at)");
const q1 = rows.filter((r) => r.status === "paid" && r.d >= 4 && r.d <= 12).map((r) => r.pos);
const q2 = rows.filter((r) => r.d >= 8 && r.d <= 10).map((r) => r.pos);
const contiguous = (ps) => ps.every((p, i) => i === 0 || Number(p) === Number(ps[i - 1]) + 1);
fact("comp", JSON.stringify(q1) === '["4","5","6"]' && contiguous(q1), `status+date rows ${q1}`);
fact("comp", JSON.stringify(q2) === '["2","5","8"]' && !contiguous(q2), `date-alone rows ${q2}`);
const marked = movesOf("c05-build", 1).find((m) => m.do === "mark").ids.map((c) => c.split(":")[0]);
const toned = movesOf("c05-build", 2).find((m) => m.do === "tone").ids.map((c) => c.split(":")[0]);
fact("c05-build", JSON.stringify(marked) === JSON.stringify(q1), "marked cells ≠ status+date result");
fact("c05-build", JSON.stringify(toned) === JSON.stringify(q2), "toned cells ≠ date-alone result");
shows("c05-build", "rows 4, 5 and 6"); shows("c05-build", "rows 2, 5 and 8");

// --- replication lag timeline ---
const tWrite = 0, tRead = 0.5, tArrive = 2;
fact("c07-build1", tWrite < tRead && tRead < tArrive, "the read must fall inside the lag window");
shows("c07-build1", "t = 0.5 s"); shows("c07-build1", "t = 2 s"); shows("c07-why", "2 s");
shows("c07-build2", "10 seconds"); shows("c07-build2", "< 10 s");

// --- sharding: 40 M into 4 parts ---
fact("c09-build", 40e6 / 4 === 10e6, "40 M / 4");
shows("c09-build", "40 M rows"); shows("c09-build", "part 4 · 10 M"); shows("c09-build", "four parts of 10 million");

// --- range sharding ---
const rangeShard = (id) => Math.ceil(id / 1e6);
const newIds = [3000001, 3000002, 3000003];
fact("c10-build1", newIds.every((id) => rangeShard(id) === 4), "new ids → S4");
fact("c10-build1", rangeShard(1500) === 1 && rangeShard(1600) === 1, "1,500–1,600 → S1");
for (const id of newIds) shows("c10-build1", fmt(id));
shows("c10-build1", "S4: 3M–4M"); shows("c10-build1", "→ S1 only");
// --- hash sharding: id mod 4 ---
const hb = sceneById["c10-build2"].stage.items;
for (const id of [3000001, 3000002, 3000003, 3000004]) {
  const lab = hb.find((e) => e.type === "label" && e.text === fmt(id));
  const box = hb.find((e) => e.type === "box" && e.text === `S${id % 4}`);
  fact("c10-build2", lab && box && lab.x === box.x, `${id} should sit under S${id % 4}`);
}
shows("c10-build2", `3,000,001 mod 4 = ${3000001 % 4}`);
const spread = new Set(Array.from({ length: 101 }, (_, i) => (1500 + i) % 4));
fact("c10-build2", spread.size === 4, "ids 1,500–1,600 cover every shard");
shows("c10-build2", "S0, S1, S2, S3");

// --- rebalancing: mod 4 → mod 5 ---
const remap = tables.remap;
let moved = 0; const stay = [];
for (const r of remap.rows) {
  const id = Number(r.head);
  const m4 = id % 4, m5 = id % 5;
  fact("remap", r.cells[0] === String(m4) && r.cells[1] === String(m5), `${id}: cells ${r.cells}`);
  fact("remap", r.cells[2] === (m4 === m5 ? "stays" : "moves"), `${id}: moves? ${r.cells[2]}`);
  if (m4 !== m5) moved++; else stay.push(String(id));
}
fact("remap", moved === 6 && remap.rows.length === 8, `moved ${moved} of ${remap.rows.length}`);
const stayMarked = movesOf("c11-build2", 2).find((m) => m.do === "mark").ids.map((c) => c.split(":")[0]);
fact("c11-build2", JSON.stringify(stayMarked) === JSON.stringify(stay), `marked stayers ${stayMarked} vs ${stay}`);
const N = 100000;
let mv = 0; for (let i = 0; i < N; i++) if (i % 4 !== i % 5) mv++;
fact("remap", mv / N === 0.8, `fraction moved ${mv / N}`);
shows("c11-build2", "6 of the 8"); shows("c11-build2", "80%"); shows("c11-build2", "1 time in 5");
shows("c11-build2", "102 gives 2 both times, 103 gives 3 both times");
shows("c11-name", "about 80%");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = {
  "DB": /\bDB\b/, "TTL": /\bTTL\b/, "SPOF": /\bSPOF\b/, "cache": /\bcache/i, "load balancer": /\bload balancers?\b/i,
  "CDN": /\bCDN\b/, "LRU": /\bLRU\b/, "OTP": /\bOTP\b/, "ACID": /\bACID\b/, "consistent hashing": /\bconsistent hashing\b/i,
};
const TERMS = {
  "relational database": /\brelational\b/i,
  "SQL": /\bSQL\b/,
  "schema": /\bschemas?\b/i,
  "join": /\bjoins?\b/i,
  "transaction": /\btransactions?\b/i,
  "NoSQL": /\bNoSQL\b/,
  "document store": /\bdocument (?:store|database)s?\b/i,
  "key-value store": /\bkey-value\b/i,
  "wide-column store": /\bwide-column\b/i,
  "graph database": /\bgraphs?\b/i,
  "full table scan": /\bfull (?:table )?scan\b/i,
  "index": /\bindex(?:es)?\b/i,
  "B-tree": /\bB-tree/i,
  "write-heavy": /\bwrite-heavy\b/i,
  "query optimiser": /\boptimi[sz]er\b/i,
  "composite index": /\bcomposite\b/i,
  "leftmost column": /\bleftmost\b/i,
  "replication": /\breplication\b/i,
  "leader": /\bleaders?\b/i,
  "follower": /\bfollowers?\b/i,
  "replica": /\breplicas?\b/i,
  "failover": /\bfailover\b/i,
  "replication lag": /\breplication lag\b|\blag\b/i,
  "read-your-writes": /\bread-your-writes\b|\bread-after-write\b/i,
  "monotonic reads": /\bmonotonic\b/i,
  "asynchronous replication": /\basynchronous\b|\basync\b/i,
  "synchronous replication": /\bsynchronous\b|\bsync\b/i,
  "partitioning": /\bpartition(?:ing|ed|s)?\b/i,
  "sharding": /\bsharding\b/i,
  "shard": /\bshards?\b/i,
  "shard key": /\bshard keys?\b/i,
  "scatter-gather": /\bscatter-gather\b/i,
  "range-based sharding": /\brange-based\b/i,
  "hash-based sharding": /\bhash-based\b/i,
  "directory-based sharding": /\bdirectory\b/i,
  "hot partition": /\bhot (?:partition|shard|spot)s?\b|\bhotspots?\b/i,
  "rebalancing": /\brebalanc/i,
};
// Real past questions are quoted verbatim; these options name a later term as a wrong distractor,
// and their `wrong` reason explains it in plain words.
const QUOTED = { "c03-check": ["shard"], "c07-check": ["shard"] };
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(PRIOR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

// abbreviations: every all-caps token is known, and its first use spells it out
const ABBR = {
  DB: "database", SQL: "Structured Query Language", TTL: "time to live", OTP: "one-time password", SPOF: "single point of failure",
  CDN: "content delivery network", LRU: "least recently used", ACID: "Atomicity, Consistency, Isolation, Durability",
  MCQ: "multiple-choice question", PDF: "Portable Document Format", ID: "", // ID only in quoted portal options
};
const OK_CAPS = new Set(["SELECT", "FROM", "WHERE", "INSERT", "INDEX", "AND", "JOIN", "ORDER", "BY", "S0", "S1", "S2", "S3", "S4"]);
const firstAbbr = {};
scenes.forEach((s, i) => {
  const txt = allText(s);
  for (const m of txt.matchAll(/\b[A-Z][A-Z0-9]+\b/g)) {
    const t = m[0];
    if (OK_CAPS.has(t) || /^Q\d+$/.test(t)) continue;
    if (!(t in ABBR)) { err(s.id, `abbreviation "${t}" not in the known list`); continue; }
    if (firstAbbr[t] === undefined) firstAbbr[t] = i;
  }
});
for (const [t, i] of Object.entries(firstAbbr)) {
  const full = ABBR[t];
  if (full && !allText(scenes[i]).toLowerCase().includes(full.toLowerCase())) err(scenes[i].id, `first use of ${t} does not spell out "${full}"`);
}

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));

const namedAt = {};
for (const s of scenes) s.reveals.forEach((r, ri) => {
  for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
    const term = Object.keys(TERMS).find((k) => k.toLowerCase() === m[1].toLowerCase()) ?? Object.keys(TERMS).find((k) => k.toLowerCase() === m[1].toLowerCase().replace(/s$/, ""));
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
      if ((QUOTED[s.id] ?? []).includes(term)) continue;
      const hit = allText(s).match(g);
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
      if (new RegExp(re.source, re.flags).test(s.title) && !/^Name it/.test(s.title)) err(s.id, `title uses "${term}"`);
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
    if (!s.source || !/^(Demo|Portal)/.test(s.source)) err(s.id, "a Check must be a real past question with its source");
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
      const inner = plain(m.slice(1).find((x) => x !== undefined));
      if (inner.includes(ans)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(ans)) err(s.id, `stage element ${e.id} highlights the answer`);
    for (const t of [...s.check.options, s.check.why, ...Object.values(s.check.wrong ?? {})]) { if (MARK_RE.test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`); MARK_RE.lastIndex = 0; }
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
  if (!isRecap && hing === 0) err(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) warn(s.id, "Hinglish cue without 'Yaad rakho'");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);
// the final recap names the PDFs and the Practice Bank patterns of this block
const lastRecap = scenes.filter((s) => s.kind === "recap").at(-1);
for (const p of ["A.29", "A.30", "A.31", "PDF", "finish screen"]) fact(lastRecap.id, allText(lastRecap).includes(p), `final recap does not mention "${p}"`);
// the written question this block owns is built in exam scenes
fact("c07", ["c07-exam1", "c07-exam2"].every((id) => sceneById[id]?.kind === "exam"), "written Q7 exam scenes");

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
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms checked for use before naming, ${Object.keys(firstAbbr).length} abbreviations checked`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
