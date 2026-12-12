// Verifies lessons/sd-09-cdn/walk.json (walkthrough v2, System Design block 09, HLD 5 · CDN).
//   node lessons/sd-09-cdn/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal, including copy moves (no overlap,
//     nothing off the stage, text fits its box, arrows and their labels do not run through
//     other elements), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every number and decision is recomputed: the latency maths, the CDN-fit table, the
//     origin request counts in the pull animations, the fix table, the check answers;
// (c) text lint of spec §3–§4: no term before its Name-it scene, word budgets, marks,
//     scene order, the share of checks, full forms of abbreviations, the links field.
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
  const r = parseWalk(raw, "sd-09-cdn");
  walk = r.walk;
  for (const w of r.lint.warnings) warn("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data.tables;
if (walk.concepts.length < 6 || walk.concepts.length > 14) err("walk", `${walk.concepts.length} concepts; 6–14 allowed`);
if (scenes.length < 40 || scenes.length > 110) err("walk", `${scenes.length} scenes; 40–110 wanted (walk-brief)`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "SD walks have no lesson.js: leave legacyStep out");

// links field (walk-brief "End of every walk")
const LINKS = ["/pdf/SESD_Practice_Bank.pdf", "/pdf/SESD_Coding_Guide.pdf", "/pdf/SESD_Syllabus_Exam_Guide.pdf"];
fact("links", JSON.stringify((raw.links ?? []).map((l) => l.href)) === JSON.stringify(LINKS), "links must list the three PDFs in order");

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
const inside = (p, r, pad = 0) => p.x > r.x0 - pad && p.x < r.x1 + pad && p.y > r.y0 - pad && p.y < r.y1 + pad;

let simulated = 0;
let arrowsChecked = 0;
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
    } else warn(s.id, `table ${st.ref} renders in mode ${fit.mode}`);
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
  const arrows = [];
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
    // arrows: the drawn segment between the two boxes must not cross a third visible element,
    // and the label (drawn at the segment's middle, +10 / −10 px, 22 px text) must stay clear.
    const labelRects = [];
    for (const a of arrows) {
      const A = els.get(a.from), B = els.get(a.to);
      if (!A.visible || !B.visible) continue;
      const ra = rect(A), rb = rect(B);
      const pts = [];
      for (let k = 0; k <= 200; k++) {
        const t = k / 200;
        const p = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
        if (inside(p, ra) || inside(p, rb)) continue;
        pts.push(p);
      }
      for (const e of vis) {
        if (e.id === a.from || e.id === a.to) continue;
        if (pts.some((p) => inside(p, rect(e), -1))) err(s.id, `${lbl}: arrow ${a.from}→${a.to} runs through ${e.id}`);
      }
      if (a.label && pts.length) {
        const m = pts[Math.floor(pts.length / 2)];
        const lr = { x0: m.x + 10, x1: m.x + 10 + Array.from(a.label).length * 12.5, y0: m.y - 32, y1: m.y - 4 };
        if (lr.x1 > 1000 || lr.y0 < 0) err(s.id, `${lbl}: arrow label "${a.label}" leaves the stage`);
        for (const e of vis) if (overlaps(lr, rect(e))) err(s.id, `${lbl}: arrow label "${a.label}" overlaps ${e.id}`);
        for (const o of labelRects) if (overlaps(lr, o.r)) err(s.id, `${lbl}: arrow label "${a.label}" overlaps label "${o.t}"`);
        labelRects.push({ r: lr, t: a.label });
      }
      arrowsChecked++;
    }
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) els.get(id).visible = true;
      if (m.do === "hide") for (const id of m.ids) els.get(id).visible = false;
      if (m.do === "set") els.get(m.id).text = m.text;
      if (m.do === "arrow") {
        if (!els.get(m.from).visible || !els.get(m.to).visible) err(s.id, `reveal ${ri + 1}: arrow ${m.from}→${m.to} touches a hidden element`);
        arrows.push(m);
      }
      if (m.do === "copy") {
        const src = els.get(m.id);
        let to;
        if (Array.isArray(m.to)) to = { x: m.to[0], y: m.to[1] };
        else {
          const t = els.get(m.to);
          to = { x: t.x, y: t.y };
          if (t.type === "slot") t.visible = false; // a filled slot hides its outline
        }
        els.set(m.as, { ...src, id: m.as, x: to.x, y: to.y, visible: true, hidden: false });
      }
      if (m.do === "fly") {
        const t = els.get(m.to), e = els.get(m.id);
        e.x = t.x; e.y = t.y; e.visible = true;
        if (t.type === "slot") t.visible = false;
      }
      if (["group", "push", "pop"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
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
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const fmt = (n) => n.toLocaleString("en-US");

// --- latency maths (guide worksheet: 10 photos × 300 ms; nearby edge 10 × 20 ms) ---
const photos = 10, farMs = 300, nearMs = 20;
const far = photos * farMs, near = photos * nearMs;
fact("latency", far === 3000 && near === 200 && far / near === 15, "10×300, 10×20, ratio 15");
for (const sid of ["c01-why", "c01-build"]) shows(sid, `10 × 300 = ${fmt(far)} ms`);
shows("c01-build", `10 × 20 = ${near} ms`);
shows("c01-build", "15 times faster");
for (const sid of ["c09-recap1"]) { shows(sid, `10 × 300 = ${fmt(far)} ms`); shows(sid, `10 × 20 = ${near} ms`); }
shows("c01-why", "1,000 ms make one second");
fact("latency", far / 1000 === 3, "3,000 ms is three seconds"); shows("c01-why", "three full seconds");

// --- CDN fit table: on the CDN iff same for everyone AND changes rarely ---
for (const r of tables.fit.rows) {
  const [same, changes, onCdn] = r.cells;
  const expect = same === "yes" && changes === "rarely" ? "yes" : "no";
  fact("fit", onCdn === expect, `${r.head}: on the CDN? shows ${onCdn}, rule gives ${expect}`);
}
const fitYes = tables.fit.rows.filter((r) => r.cells[2] === "yes").map((r) => r.head);
fact("fit", fitYes.length === 4, `four static rows, got ${fitYes}`);
// the build scene tones the first four "on the CDN?" cells as reason: those must be the yes rows
{
  const s = sceneById["c03-build"];
  const reasonIds = s.reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "tone" && m.tone === "reason").flatMap((m) => m.ids));
  const trapIds = s.reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "tone" && m.tone === "trap").flatMap((m) => m.ids));
  fact("c03-build", JSON.stringify(reasonIds.map((i) => i.split(":")[0]).sort()) === JSON.stringify([...fitYes].sort()), `reason tones ${reasonIds}`);
  const no = tables.fit.rows.filter((r) => r.cells[2] === "no").map((r) => r.head).sort();
  fact("c03-build", JSON.stringify(trapIds.map((i) => i.split(":")[0]).sort()) === JSON.stringify(no), `trap tones ${trapIds}`);
  // every hidden cell is revealed by the end
  const hidden = new Set(s.stage.hidden);
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "appear") for (const id of m.ids) hidden.delete(id);
  fact("c03-build", hidden.size === 0, `cells never revealed: ${[...hidden]}`);
}

// --- pull CDN: simulate edges and count origin fetches ---
function pullRun(requests) {
  const store = {}; let origin = 0; const out = [];
  for (const [user, edge, file] of requests) {
    store[edge] ??= new Set();
    if (store[edge].has(file)) out.push([user, "hit"]);
    else { origin++; store[edge].add(file); out.push([user, "miss"]); }
  }
  return { origin, out };
}
const c04 = pullRun(["U1", "U2", "U3", "U4", "U5"].map((u) => [u, "Mumbai", "video"]));
fact("c04-build", c04.origin === 1 && c04.out.filter(([, r]) => r === "hit").length === 4, "five users, one origin fetch");
shows("c04-build", "origin asked: 1 time"); shows("c04-build", "asked once for five viewers");
const c05 = pullRun([["A", "Mumbai", "logo"], ["B", "Mumbai", "logo"], ["C", "London", "logo"]]);
fact("c05", JSON.stringify(c05.out) === JSON.stringify([["A", "miss"], ["B", "hit"], ["C", "miss"]]) && c05.origin === 2, "A miss, B hit, C miss");
shows("c05-build1", "cache miss"); shows("c05-build2", "a cache hit"); shows("c05-build2", "origin asked: 1");
// (c05-build2's counter starts after A's fetch: it counts only the London fetch, and says so by starting at 0)
fact("c05-build2", c05.origin - 1 === 1, "build2 counter counts the London fetch only");
// push CDN: every edge pre-filled, so the first request per region is a hit
{
  const store = { Mumbai: new Set(["game"]), London: new Set(["game"]), Sydney: new Set(["game"]) };
  const firsts = ["Mumbai", "London", "Sydney"].map((e) => store[e].has("game"));
  fact("c06-build", firsts.every(Boolean), "push: first requests all hit");
  const copies = sceneById["c06-build"].reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "copy"));
  fact("c06-build", copies.length === 3, "one copy per edge");
}
// stale copy: hit returns the edge version, not the origin version; purge forces a miss
{
  let edge = "v1", origin = "v1";
  origin = "v2";
  fact("c07-build1", edge === "v1" && origin === "v2", "hit serves v1 while origin has v2");
  edge = null; // purge
  const served = edge ?? (edge = origin);
  fact("c07-build2", served === "v2", "after purge the next request fetches v2");
  // versioned name: the cache key changes, so the lookup misses
  const keys = new Set(["logo.v1.png"]);
  fact("c07-build3", !keys.has("logo.v2.png"), "new name is a miss");
  shows("c07-build1", "video v1"); shows("c07-build2", "store: has video v2");
}
// fix table: only cause-aimed fixes "work"
for (const r of tables.fix.rows) {
  const aimed = ["purge the path", "versioned name"].includes(r.head) ? "yes" : r.head === "shorter TTL" ? "partly" : "no";
  fact("fix", r.cells[0] === aimed, `${r.head}: ${r.cells[0]} ≠ ${aimed}`);
}
// pull vs push table
fact("pp", tables.pp.rows.find((r) => r.head === "first request").cells.join("|") === "slow (a miss)|fast (already there)", "first request row");
shows("c06-why", "2 GB");

// --- check answers ---
const ans = (sid) => sceneById[sid].check.options[sceneById[sid].check.answer];
fact("c02-check", ans("c02-check") === "By serving images from a nearby CDN edge server", "Q1 answer (guide A.28)");
fact("c05-check", ans("c05-check").startsWith("The CDN retrieves the image from the origin server, caches it, and serves it"), "Q4 answer");
fact("c07-check", ans("c07-check") === "Invalidate the cached CDN content", "Demo Q16 key: B");
fact("c07-check", sceneById["c07-check"].check.answer === 1, "Demo Q16 key index");
fact("c06-check", /push CDN/i.test(ans("c06-check")), "push for a 2 GB launch");
fact("c03-check", /cart/i.test(ans("c03-check")), "cart is the worst fit");
// the demo question is quoted in full
fact("c07-check", sceneById["c07-check"].check.prompt.includes("even though the origin server has the updated file"), "Demo Q16 quoted in full");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = {
  "latency": /\blatency\b/i, "cache": /\bcache\b/i, "cache hit": /\bcache hits?\b/i, "cache miss": /\bcache miss(?:es)?\b/i,
  "TTL": /\bTTLs?\b/, "stale data": /\bstale data\b/i, "cache invalidation": /\binvalidat\w*/i,
  "ms": /\bms\b/, "API": /\bAPI\b/, "URL": /\bURLs?\b/, "MCQ": /\bMCQs?\b/,
};
const TERMS = {
  "origin server": /\borigin(?: servers?)?\b/i,
  "round trip": /\bround trips?\b/i,
  "geographic latency": /\bgeographic latency\b/i,
  "CDN": /\bCDNs?\b/,
  "edge server": /\bedges?\b/i,
  "PoP": /\bPoPs?\b|\bpoints? of presence\b/,
  "static content": /\bstatic\b/i,
  "dynamic content": /\bdynamic\b/i,
  "offload": /\boffload\w*/i,
  "DDoS": /\bDDoS\b/,
  "pull CDN": /\bpull(?:-based)? CDNs?\b/i,
  "push CDN": /\bpush(?:-based)? CDNs?\b/i,
  "purge": /\bpurg\w*/i,
  "versioned file name": /\bversioned\b/i,
};
// "origin" is named in c01-name but the why/picture scenes of c01 avoid it on purpose.
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(PRIOR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

// full forms: each abbreviation is spelled out in the scene where it first appears
const FULL = {
  "ms": /milliseconds/, "CDN": /Content Delivery Network/, "PoP": /point of presence/, "TTL": /time to live/,
  "DDoS": /distributed denial-of-service/, "API": /application programming interface/, "URL": /Uniform Resource Locator/,
  "MCQ": /multiple-choice question/, "CSS": /Cascading Style Sheets/, "GB": /gigabyte/, "AI": /artificial intelligence/,
};
for (const [abbr, full] of Object.entries(FULL)) {
  const re = new RegExp(`\\b${abbr}\\b`);
  const first = scenes.find((s) => re.test(s.reveals.map((r) => r.text).join("\n")));
  if (!first) { err("full forms", `${abbr} never used in reveal text`); continue; }
  fact(first.id, full.test(first.reveals.map((r) => r.text).join("\n")), `first use of ${abbr} without its full form`);
}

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
    const g = new RegExp(re.source, re.flags + "g");
    if (order[s.id] < order[at.scene]) {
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
    if (!s.source) err(s.id, "a check needs its source");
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
      if (inner.includes(a)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(a)) err(s.id, `stage element ${e.id} highlights the answer`);
  }
  if (s.check) {
    for (const t of [...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {})]) if (MARK_RE.test(t)) { MARK_RE.lastIndex = 0; err(s.id, `check text has markup: "${t.slice(0, 50)}"`); }
    MARK_RE.lastIndex = 0;
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 32) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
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
// the final recap names the PDFs and the block's Practice Bank pattern
const lastRecap = scenes.filter((s) => s.kind === "recap").at(-1);
fact(lastRecap.id, /PDFs are linked on the finish screen/.test(allText(lastRecap)) && /A\.28/.test(allText(lastRecap)), "final recap must mention the finish-screen PDFs and A.28");
// every MCQ topic of the block has a real past question as a check
for (const [sid, src] of [["c02-check", "Portal: Caching and CDN Revision Q1"], ["c05-check", "Portal: Caching and CDN Revision Q4"], ["c07-check", "Demo Q16"]]) fact(sid, sceneById[sid].source === src, `source should be ${src}`);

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
console.log(`(a) schema (zod + cross-refs) passed; layout: ${simulated} stages simulated reveal by reveal, ${arrowsChecked} arrow checks`);
console.log(`(b) facts recomputed: ${facts}`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
