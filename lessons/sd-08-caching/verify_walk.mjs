// Verifies lessons/sd-08-caching/walk.json (walkthrough v2, System Design block 08, HLD 4 · Caching).
//   node lessons/sd-08-caching/verify_walk.mjs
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
  const r = parseWalk(raw, "sd-08-caching");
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
const fmt = (n) => n.toLocaleString("en-US");

// hit ratio → DB load (guide HLD 4 intro)
const dbLoad = (total, ratio) => Math.round(total * (1 - ratio));
fact("hit-ratio", dbLoad(10000, 0.9) === 1000 && dbLoad(10000, 0.99) === 100, "DB loads");
shows("c01-name2", `10,000 × 0.10 = ${fmt(dbLoad(10000, 0.9))} to DB`);
shows("c01-name2", `10,000 × 0.01 = ${fmt(dbLoad(10000, 0.99))} to DB`);
fact("c01-name2", dbLoad(10000, 0.9) / dbLoad(10000, 0.99) === 10, "ten times less");
shows("c01-exam", "1,000"); shows("c01-build2", "9 ÷ 10 = 90%");
fact("c01-build2", 9 / 10 === 0.9, "9/10");

// TTL arithmetic: stored at t with TTL 60 expires at t + 60; expired when now >= expiry
const expiry = (t, ttl) => t + ttl;
const isHit = (stored, ttl, now) => now < expiry(stored, ttl);
fact("c02-build1", isHit(0, 60, 20) && isHit(0, 60, 59) && !isHit(0, 60, 60), "hits at 20, 59; miss at 60");
shows("c02-build1", `expires at 0 + 60 = ${expiry(0, 60)}`); shows("c02-build1", `expires at ${expiry(60, 60)}`);
fact("c02-build2", [10, 30, 50].every((t) => isHit(0, 60, t)), "hits at 10, 30, 50");
// 10:00:00 + 60 s = 10:01:00, a miss at exactly that time
fact("c02-watch", !isHit(10 * 3600, 60, 10 * 3600 + 60), "10:01:00 is a miss");
shows("c02-watch", "request at 10:01:00 → miss");
// headline: cached 9:00 with 1-hour TTL → expires 10:00
fact("c03-build", expiry(9 * 60, 60) === 10 * 60, "9:00 + 1 h = 10:00"); shows("c03-build", "10:00");
// jitter example: spread around 60
fact("c07-name2", [57, 61, 64].every((x) => Math.abs(x - 60) <= 5) && new Set([57, 61, 64]).size === 3, "jitter values");

// counter trace: cached 500, then 20 views
const counter = { aside: { cache: null, db: 520, lost: 0 }, through: { cache: 520, db: 520, lost: 0 }, back: { cache: 520, db: 500, lost: 520 - 500 } };
const sc = sceneById["c06-build3"];
const setTo = Object.fromEntries(sc.reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set").map((m) => [m.id, m.text]));
const rows = { aside: "DB + delete key", through: "both at once", back: "cache now, DB later" };
for (const [k, head] of Object.entries(rows)) {
  const exp = counter[k];
  fact("c06-build3", setTo[`${head}:cache`] === (exp.cache === null ? "(deleted)" : String(exp.cache)), `${head} cache`);
  fact("c06-build3", setTo[`${head}:DB`] === String(exp.db), `${head} DB`);
  fact("c06-build3", setTo[`${head}:lost if crash`] === String(exp.lost), `${head} lost`);
}
for (const sid of ["c06-build2", "c06-build4", "c06-exam"]) { shows(sid, "520"); }
shows("c06-build4", "20 views lost"); shows("c06-exam", "20 lost");

// eviction simulators (capacity 3). Lists are floor-first.
function lru(seq, cap = 3) { let l = [], hits = 0; const states = []; for (const x of seq) { if (l.includes(x)) { hits++; l = [...l.filter((y) => y !== x), x]; } else { if (l.length === cap) l = l.slice(1); l = [...l, x]; } states.push(l); } return { hits, states }; }
function fifo(seq, cap = 3) { let l = [], hits = 0; const states = []; for (const x of seq) { if (l.includes(x)) hits++; else { if (l.length === cap) l = l.slice(1); l = [...l, x]; } states.push(l); } return { hits, states }; }
// LFU: evict fewest uses; tie → the one inserted first (smallest insertion time). Evicted counts reset.
function lfu(seq, cap = 3) {
  let l = [], hits = 0, clock = 0; const states = [];
  for (const x of seq) {
    clock++;
    const e = l.find((y) => y.k === x);
    if (e) { hits++; e.n++; }
    else {
      if (l.length === cap) { const min = Math.min(...l.map((y) => y.n)); const victim = l.filter((y) => y.n === min).sort((a, b) => a.t - b.t)[0]; l = l.filter((y) => y !== victim); }
      l = [...l, { k: x, n: 1, t: clock }];
    }
    states.push(l.map((y) => `${y.k}×${y.n}`));
  }
  return { hits, states };
}
const NEWS = ["Sports", "Tech", "Sports", "World", "Business", "Sports", "Tech", "World"];
const CHAI = ["Chai", "Samosa", "Maggi", "Chai", "Poha"];
const DOSA = ["Dosa", "Idli", "Vada", "Dosa", "Upma"];
const L = lru(NEWS), F = fifo(NEWS), U = lfu(NEWS), LC = lru(CHAI), LD = lru(DOSA);
fact("lru", L.hits === 2, `LRU hits ${L.hits} (guide: 2)`);
fact("fifo", F.hits === 1, `FIFO hits ${F.hits} (guide: 1)`);
fact("lfu", U.hits === 2, `LFU hits ${U.hits}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const after = (sid, stk, idx, expected) => fact(`${sid}/${stk}`, eq(stackStates[stk]?.[sid]?.[idx], expected), `after reveal ${idx + 1}: ${JSON.stringify(stackStates[stk]?.[sid]?.[idx])} ≠ ${JSON.stringify(expected)}`);
// Chai: reveals after requests 3, 4, 5
after("c08-build1", "lru", 0, LD.states[2]); after("c08-build1", "lru", 1, LD.states[3]); after("c08-build1", "lru", 2, LD.states[4]);
fact("c08-build1", sceneById["c08-build1"].reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "set" && m.id === "out").map((m) => m.text)).at(-1) === "removed: " + LD.states[3].find((x) => !LD.states[4].includes(x)), "Dosa trace removal");
fact("c08-check", sceneById["c08-check"].check.options[sceneById["c08-check"].check.answer] === LC.states[3].find((x) => !LC.states[4].includes(x)), "Chai answer");
fact("c08-check", lru(CHAI).states[2][0] === "Chai", "FIFO near-miss is Chai");
// news LRU: part 1 after requests 2, 3, 4, 5; part 2 starts at state 5 and after 6, 7, 8
[1, 2, 3, 4].forEach((k, i) => after("c08-build2", "nw", i, L.states[k]));
fact("c08-build3", eq("Sports World Business".split(" "), L.states[4]), "part 2 starts where part 1 ended");
[5, 6, 7].forEach((k, i) => after("c08-build3", "nw2", i, L.states[k]));
// FIFO: after requests 3, 4, 5, 6, 8
[2, 3, 4, 5, 7].forEach((k, i) => after("c09-build1", "ff", i, F.states[k]));
fact("c09-build1", !F.states[4].includes("Sports"), "FIFO evicts Sports at Business");
// LFU: after requests 3, 4, 5, 7, 8
[2, 3, 4, 6, 7].forEach((k, i) => after("c09-build2", "lf", i, U.states[k]));
// stated hit counters and removed items
const setsOf = (sid, id) => sceneById[sid].reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "set" && m.id === id).map((m) => m.text));
fact("c08-build3", setsOf("c08-build3", "hits").at(-1) === `hits: ${L.hits}`, "LRU hit counter");
fact("c09-build1", setsOf("c09-build1", "hits").at(-1) === `hits: ${F.hits}`, "FIFO hit counter");
fact("c09-build2", setsOf("c09-build2", "hits").at(-1) === `hits: ${U.hits}`, "LFU hit counter");
const removed = (res, seq) => res.states.map((s, i) => (i ? res.states[i - 1].map((x) => x.replace(/×\d+$/, "")).filter((x) => !s.map((y) => y.replace(/×\d+$/, "")).includes(x)) : [])).flat();
fact("c08", eq([...setsOf("c08-build2", "out"), ...setsOf("c08-build3", "out")].map((t) => t.replace("removed: ", "")), removed(L)), `LRU removals ${removed(L)}`);
fact("c09-build1", eq(setsOf("c09-build1", "out").map((t) => t.replace("removed: ", "")), removed(F).filter((x, i) => i !== removed(F).length - 2)), `FIFO removals ${removed(F)}`);
fact("c09-build2", eq(setsOf("c09-build2", "out").map((t) => t.replace("removed: ", "")), removed(U)), `LFU removals ${removed(U)}`);
for (const sid of ["c09-watch", "c11-recap2"]) { shows(sid, `LRU ${L.hits}`); shows(sid, `FIFO ${F.hits}`); shows(sid, `LFU ${U.hits}`); }
shows("c09-exam", `FIFO gives ${F.hits}`); shows("c08-exam", `gives ${L.hits}`);

// check answers (real questions; key from portal where available, else Practice Bank)
const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
fact("c01-check", ans("c01-check") === "Cache miss", "Q2 cache miss");
fact("c02-check", /until it expires/.test(ans("c02-check")), "DNS TTL");
fact("c03-check", ans("c03-check") === "Stale Data", "Milestone Q20 key");
fact("c07-check", /one request rebuild/.test(ans("c07-check")), "Placement Q9 key");
fact("c08-check", ans("c08-check") === "Samosa", "Placement Q8 key");
fact("c09-check", /fewest times/.test(ans("c09-check")), "LFU");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const TERMS = {
  "cache": /\bcach(?:e|es|ed|ing)\b/i,
  "key": /\bkeys?\b/i,
  "Redis": /\bRedis\b|\bMemcached\b/i,
  "cache hit": /\bhits?\b/i,
  "cache miss": /\bmiss(?:es|ed)?\b/i,
  "hit ratio": /\bhit ratio\b/i,
  "TTL": /\bTTLs?\b|time to live/i,
  "stale data": /\bstale\b/i,
  "cache invalidation": /\binvalidat\w*/i,
  "event-driven invalidation": /\bevent-driven\b/i,
  "cache-aside": /\bcache-aside\b|\blazy loading\b/i,
  "read-through": /\bread-through\b/i,
  "write-through": /\bwrite-through\b/i,
  "write-back": /\bwrite-back\b|\bwrite-behind\b/i,
  "flush": /\bflush\w*/i,
  "write-around": /\bwrite-around\b/i,
  "hot key": /\bhot keys?\b/i,
  "cache stampede": /\bstampedes?\b|\bthundering herd\b/i,
  "single-flight lock": /\bsingle-flight\b|\block(?:s|ed|ing)?\b/i,
  "request coalescing": /\bcoalesc\w*/i,
  "TTL jitter": /\bjitter\b/i,
  "eviction": /\bevict\w*/i,
  "LRU": /\bLRU\b|least recently used/i,
  "FIFO": /\bFIFO\b|first in, first out/i,
  "LFU": /\bLFU\b|least frequently used/i,
  "browser cache": /\bbrowser cache\b/i,
  "CDN": /\bCDNs?\b|content delivery network/i,
};
// abbreviations: the first scene that uses one must also spell it out
const ABBR = {
  "DB": [/\bDB\b/, /database/i], "req/s": [/req\/s/, /requests per second/i], "RAM": [/\bRAM\b/, /random access memory/i],
  "CPU": [/\bCPU\b/, /central processing unit/i], "DNS": [/\bDNS\b/, /Domain Name System/i], "IP": [/\bIP\b/, /Internet Protocol/i],
  "HTTP": [/\bHTTP\b/, /HyperText Transfer Protocol/i], "CSS": [/\bCSS\b/, /Cascading Style Sheets/i],
  "TTL": [/\bTTL\b/, /time to live/i], "LRU": [/\bLRU\b/, /least recently used/i], "LFU": [/\bLFU\b/, /least frequently used/i],
  "FIFO": [/\bFIFO\b/, /first in, first out/i], "CDN": [/\bCDN\b/, /content delivery network/i],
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
    if (!s.check.wrong || Object.keys(s.check.wrong).length !== s.check.options.length - 1) err(s.id, "every wrong option needs a reason");
    if (!/^Portal|^Demo|^Mid-sem/.test(s.source ?? "")) err(s.id, "a check must be a real past question (source Portal/Demo/Mid-sem)");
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
const wantLinks = ["/pdf/SESD_Practice_Bank.pdf", "/pdf/SESD_Coding_Guide.pdf", "/pdf/SESD_Syllabus_Exam_Guide.pdf"];
fact("links", eq((walk.links ?? []).map((l) => l.href), wantLinks), "links field");
const recaps = scenes.filter((s) => s.kind === "recap");
const lastRecap = recaps.at(-1);
fact(lastRecap?.id ?? "recap", /finish screen/i.test(allText(lastRecap)) && /A\.26/.test(allText(lastRecap)) && /A\.27/.test(allText(lastRecap)), "final recap names the finish-screen PDFs and A.26, A.27");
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
console.log(`(b) facts recomputed: ${facts} (LRU ${L.hits} hits, FIFO ${F.hits}, LFU ${U.hits}; Chai evicts ${LC.states[3].find((x) => !LC.states[4].includes(x))})`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
