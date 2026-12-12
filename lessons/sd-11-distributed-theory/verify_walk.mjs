// Verifies lessons/sd-11-distributed-theory/walk.json (walkthrough v2, System Design block 11).
//   node lessons/sd-11-distributed-theory/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (no overlap, nothing off the stage,
//     text fits its box), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every fact recomputed independently of build_walk.mjs: ring positions drawn on the stage,
//     ring ownership before/after removing C and adding E, keys moved, arc shares with and
//     without virtual nodes, the % 4 → % 5 table, majority quorum, the money and likes numbers;
// (c) text lint of spec §3–§4: no term before its Name-it scene, abbreviations spelled out at
//     first use, word budgets, marks, scene order, the share of checks.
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
  const r = parseWalk(raw, "sd-11-distributed-theory");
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
if (scenes.length < 55 || scenes.length > 95) err("walk", `${scenes.length} scenes; 55–95 wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "SD walks have no lesson.js: leave legacyStep out");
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
const finalText = {}; // sceneId -> {elId: text after the last reveal}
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
    const reasonText = sets.reason ?? st.reason ?? "";
    if (Array.from(reasonText.replace(/==|\+\+|!!|\*\*/g, "")).length * 12 > 940) err(s.id, `reason line too long: "${reasonText}"`);
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
  const check = (lbl) => {
    const vis = [...els.values()].filter((e) => e.visible && e.text !== "");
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
      if (m.do === "arrow" && (!els.get(m.from).visible || !els.get(m.to).visible)) err(s.id, `reveal ${ri + 1}: arrow ${m.from}→${m.to} touches a hidden element`);
      if (m.do === "hide") for (const id of m.ids) for (const r2 of s.reveals) for (const m2 of r2.moves ?? []) if (m2.do === "arrow" && (m2.from === id || m2.to === id)) err(s.id, `hides ${id}, which has an arrow (arrows stay drawn)`);
      if (["group", "fly", "copy", "push", "pop"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
    }
    check(`after reveal ${ri + 1}`);
  });
  finalText[s.id] = Object.fromEntries([...els.values()].map((e) => [e.id, e.text]));
  simulated++;
}

// =====================================================================
// (b) FACTS (recomputed here, not imported from build_walk.mjs)
// =====================================================================
const allText = (s, noOptions = false) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table" && s.stage.reason) parts.push(s.stage.reason);
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(noOptions ? [] : s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
// A Check quotes a real paper question verbatim, so its options may name a later term
// (Contest Placement Q7 lists "BASE"); the lint below reads checks without their options.
const lintText = (s) => allText(s, true);
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const el = (sid, id) => sceneById[sid].stage.items.find((e) => e.id === id);
const finalOf = (sid, id) => finalText[sid][id];

// --- ring geometry: the drawn chip sits at the claimed ring position ---
const CX = 330, CY = 300, RS = 225, RK = 135;
const at = (p, r) => { const t = (2 * Math.PI * p) / 100; return [Math.round(CX + r * Math.sin(t)), Math.round(CY - r * Math.cos(t))]; };
const SERVERS = { A: 10, B: 35, C: 60, D: 85 };
const E_POS = 50;
const KEYS = [5, 20, 30, 45, 55, 70, 80, 92];
const owner = (servers, k) => {
  const list = Object.entries(servers).sort((a, b) => a[1] - b[1]);
  return (list.find(([, p]) => p >= k) ?? list[0])[0];
};
const owners = (servers) => {
  const o = Object.fromEntries(Object.keys(servers).map((s) => [s, []]));
  for (const k of KEYS) o[owner(servers, k)].push(k);
  return o;
};
const line = (s, ks) => `${s} owns ${ks.length ? ks.join(", ") : "—"}`;
const placed = (sid, id, p, r) => { const e = el(sid, id); const [x, y] = at(p, r); fact(sid, e && e.x === x && e.y === y, `${id} is not drawn at ring position ${p}`); };
for (const sid of ["c10-build1", "c10-build2", "c10-build3", "c10-check"]) {
  for (const [n, p] of Object.entries(SERVERS)) placed(sid, n, p, RS);
  for (const k of KEYS) { placed(sid, `k${k}`, k, RK); fact(sid, el(sid, `k${k}`).text === String(k), `key chip k${k} label`); }
}
placed("c10-build3", "E", E_POS, RS);

const before = owners(SERVERS);
fact("ring", JSON.stringify(before) === JSON.stringify({ A: [5, 92], B: [20, 30], C: [45, 55], D: [70, 80] }), `ownership ${JSON.stringify(before)}`);
// build1: the panel after the last reveal
for (const s of Object.keys(SERVERS)) fact("c10-build1", finalOf("c10-build1", `p${s}`) === line(s, before[s]), `panel p${s}`);
shows("c10-build1", "20 and 30 walk to B"); shows("c10-build1", "45 and 55 walk to C"); shows("c10-build1", "92 passes 99");
// build2: remove C
const noC = { A: 10, B: 35, D: 85 };
const afterRemove = owners(noC);
const movedRemove = KEYS.filter((k) => owner(SERVERS, k) !== owner(noC, k));
fact("c10-build2", JSON.stringify(movedRemove) === JSON.stringify(before.C), "only C's keys move");
fact("c10-build2", movedRemove.every((k) => owner(noC, k) === "D"), "C's keys go to D (next clockwise)");
fact("c10-build2", ["A", "B"].every((s) => JSON.stringify(afterRemove[s]) === JSON.stringify(before[s])), "A and B keep their keys");
fact("c10-build2", finalOf("c10-build2", "pD") === line("D", afterRemove.D), "panel pD after removal");
fact("c10-build2", finalOf("c10-build2", "moved") === `moved: ${movedRemove.length} of ${KEYS.length}`, `moved label ${finalOf("c10-build2", "moved")}`);
shows("c10-build2", "Keys 45 and 55"); shows("c10-build2", `${movedRemove.length} of 8 keys moved`);
const toned = sceneById["c10-build2"].reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "tone" && m.tone === "look").flatMap((m) => m.ids);
fact("c10-build2", JSON.stringify(toned) === JSON.stringify(movedRemove.map((k) => `k${k}`)), "highlighted keys = moved keys");
// build3: add E
const withE = { ...SERVERS, E: E_POS };
const afterAdd = owners(withE);
const movedAdd = KEYS.filter((k) => owner(SERVERS, k) !== owner(withE, k));
fact("c10-build3", JSON.stringify(movedAdd) === "[45]" && owner(SERVERS, 45) === "C", `added E moves ${movedAdd}`);
fact("c10-build3", finalOf("c10-build3", "pE") === line("E", afterAdd.E) && finalOf("c10-build3", "pC") === line("C", afterAdd.C), "panel after adding E");
fact("c10-build3", el("c10-build3", "pC").text === line("C", before.C) && el("c10-build3", "pE").hidden === true, "panel starts with the four-server owners");
fact("c10-build3", finalOf("c10-build3", "moved") === `moved: ${movedAdd.length} of ${KEYS.length}`, "moved label after adding");
shows("c10-build3", "Key 45 now stops at E"); shows("c10-build3", "One key out of eight moved"); shows("c10-build3", "between B at 35 and C at 60");
// predecessor of E is B
fact("c10-build3", Object.entries(SERVERS).filter(([, p]) => p < E_POS).sort((a, b) => b[1] - a[1])[0][0] === "B", "E's predecessor is B");

// --- arc shares: one point each, then 3 virtual nodes each ---
const share = (points) => {
  const sorted = [...points].sort((a, b) => a[1] - b[1]);
  const out = {};
  sorted.forEach(([n, p], i) => {
    const prev = sorted[(i - 1 + sorted.length) % sorted.length][1];
    out[n] = (out[n] ?? 0) + (((p - prev + 100) % 100) || 100);
  });
  return out;
};
const U = [["A", 10], ["B", 20], ["C", 60]];
const V = [["A", 10], ["B", 20], ["C", 33], ["B", 45], ["A", 55], ["C", 67], ["B", 78], ["A", 90], ["C", 99]];
const su = share(U), sv = share(V), sNoB = share(V.filter(([n]) => n !== "B"));
fact("c11", su.A === 50 && su.B === 10 && su.C === 40, `uneven ${JSON.stringify(su)}`);
fact("c11", sv.A === 33 && sv.B === 33 && sv.C === 34, `vnodes ${JSON.stringify(sv)}`);
fact("c11", sNoB.A === 56 && sNoB.C === 44, `after B leaves ${JSON.stringify(sNoB)}`);
for (const [n, p] of U) placed("c11-why", n, p, RS);
V.forEach(([n, p], i) => { placed("c11-build1", `v${i}`, p, RS); fact("c11-build1", el("c11-build1", `v${i}`).text === n, `v${i} label`); });
for (const s of ["A", "B", "C"]) {
  fact("c11-why", el("c11-why", `q${s}`).text === `${s} owns ${su[s]}%`, `q${s} uneven`);
  fact("c11-build1", el("c11-build1", `q${s}`).text === `${s} owns ${sv[s]}%`, `q${s} vnodes`);
}
fact("c11-why", el("c11-why", "aA").text === `A: ${su.A}%`, "arc label A"); fact("c11-why", su.A / su.B === 5, "five times");
shows("c11-why", "five times"); shows("c11-why", "half the ring"); shows("c11-build1", "A owns 33%, B 33%, C 34%.");
fact("c11-build2", finalOf("c11-build2", "qA") === `A owns ${sNoB.A}%` && finalOf("c11-build2", "qC") === `C owns ${sNoB.C}%`, "panel after removing B");
fact("c11-build2", finalOf("c11-build2", "g") === `A +${sNoB.A - sv.A} · C +${sNoB.C - sv.C}`, "gain label");
// where each of B's arcs goes: the next point clockwise that is not B
const sortedV = [...V].sort((a, b) => a[1] - b[1]);
const heirs = sortedV.map(([n], i) => [n, i]).filter(([n]) => n === "B").map(([, i]) => { let j = (i + 1) % sortedV.length; while (sortedV[j][0] === "B") j = (j + 1) % sortedV.length; return sortedV[j][0]; });
fact("c11-build2", heirs.filter((h) => h === "A").length === 2 && heirs.filter((h) => h === "C").length === 1, `B's arcs go to ${heirs}`);
shows("c11-build2", "one reaches C, two reach A");

// --- % 4 → % 5 ---
const MK = [22, 23, 24, 25, 26, 27, 28, 29];
const modn = tables.modn;
fact("modn", JSON.stringify(modn.rows.map((r) => Number(r.head))) === JSON.stringify(MK), "keys 22–29");
for (const r of modn.rows) {
  const k = Number(r.head);
  fact("modn", r.cells[0] === String(k % 4) && r.cells[1] === String(k % 5) && r.cells[2] === (k % 4 === k % 5 ? "stays" : "moves"), `row ${k}`);
}
const movedMod = MK.filter((k) => k % 4 !== k % 5).length;
fact("modn", movedMod === 6, `moved ${movedMod}`);
fact("c09-build2", sceneById["c09-build2"].reveals.flatMap((r) => r.moves ?? []).some((m) => m.do === "set" && m.id === "reason" && m.text === `${movedMod} of 8 keys move`), "reason line");
shows("c09-build2", "Six of the eight keys move"); shows("c09-build2", "Only 22 and 23 keep their server");
fact("c09-build2", MK.filter((k) => k % 4 === k % 5).join(",") === "22,23", "the stayers");
shows("c09-build1", "22 % 4 = 2"); fact("c09-build1", 22 % 4 === 2 && 23 % 4 === 3 && 24 % 4 === 0, "first rows");
const stay20 = [...Array(20).keys()].filter((k) => k % 4 === k % 5);
fact("c09-name", JSON.stringify(stay20) === "[0,1,2,3]", "stayers mod 20");
let st100k = 0; for (let k = 0; k < 100000; k++) if (k % 4 === k % 5) st100k++;
fact("c09-name", st100k / 100000 === 0.2, "20% stay / 80% move");
shows("c09-name", "about 80% of keys move"); shows("c09-name", "20% stay");
fact("ids1-8", [1, 2, 3, 4, 5, 6, 7, 8].filter((k) => k % 4 !== k % 5).length === 5, "ids 1–8 move only 5 (why we use 22–29)");
shows("c12-recap2", "6 of 8 keys moved"); shows("c12-recap2", "50/10/40 → 33/33/34");

// --- quorum ---
const majority = (n) => Math.floor(n / 2) + 1;
fact("quorum", majority(5) === 3 && majority(3) === 2, "majority");
fact("quorum", 3 >= majority(5) && 2 < majority(5), "3 | 2 split");
shows("c04-name", "N = 5 → 3"); shows("c04-name", "N = 3 → 2"); shows("c04-build2", "3 of 5 agree"); shows("c04-build2", "2 of 5");
fact("c04", el("c04-build2", "r1") && sceneById["c04-build2"].stage.items.filter((e) => /^r\d$/.test(e.id)).length === 5, "five copies drawn");
// the cut sits between copy 3 and copy 4
{ const r3 = el("c04-build2", "r3"), r4 = el("c04-build2", "r4"), cut = el("c04-build2", "cut"); fact("c04-build2", r3.x < cut.x && cut.x < r4.x, "cut between copies 3 and 4"); }

// --- money and likes ---
fact("c06", 500 - 200 === 300 && 300 + 100 === 400 && 500 + 100 === 600, "transfer numbers");
shows("c06-build", "₹400"); shows("c06-build", "₹300"); shows("c06-why", "₹600");
fact("c07", 1203 + 2 === 1205, "likes"); shows("c07-build", "1,205"); shows("c07-build", "Two new likes");
// Q19: stock 1, two buyers
fact("c08", 2 > 1, "two sold of one"); shows("c08-build2", "sold 2, had 1"); shows("c08-build2", "sold 1, had 1");

// --- check answers match the real keys ---
const KEY = { "c02-check": 0, "c03-check": 0, "c04-check": 0, "c05-check": 1, "c06-check": 2, "c07-check": 2, "c08-check": 1, "c09-check": 1, "c10-check": 1, "c11-check": 1 };
for (const [sid, a] of Object.entries(KEY)) fact(sid, sceneById[sid]?.check?.answer === a, `answer should be ${a}`);
fact("checks", scenes.filter((s) => s.kind === "check").length === Object.keys(KEY).length, "every check has a known key");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = ["server", "database", "cache", "replica", "leader", "follower", "transaction", "hash function", "SQL", "NoSQL", "DNS"];
const TERMS = {
  "distributed system": /\bdistributed systems?\b/i,
  "node": /\bnodes?\b/i,
  "network partition": /\bpartition(?:s|ed)?\b/i,
  "CAP theorem": /\bCAP\b/,
  "consistency": /\bconsistency\b/i,
  "availability": /\bavailability\b/i,
  "partition tolerance": /\bpartition tolerance\b/i,
  "CP": /\bCP\b/,
  "AP": /\bAP\b/,
  "majority quorum": /\bquorum\b/i,
  "strong consistency": /\bstrong(?:ly)? consisten\w*/i,
  "eventual consistency": /\beventual(?:ly)? consisten\w*/i,
  "ACID": /\bACID\b/,
  "atomicity": /\batomicity\b/i,
  "isolation": /\bisolation\b/i,
  "durability": /\bdurability\b/i,
  "BASE": /\bBASE\b/,
  "basically available": /\bbasically available\b/i,
  "soft state": /\bsoft state\b/i,
  "overselling": /\boversell\w*/i,
  "double-booking": /\bdouble[- ]book\w*/i,
  "conditional update": /\bconditional update\b/i,
  "modulo hashing": /\bmodulo\b/i,
  "cache miss storm": /\bmiss storm\b/i,
  "consistent hashing": /\bconsistent hashing\b/i,
  "hash ring": /\bhash ring\b/i,
  "virtual node": /\bvirtual nodes?\b|\bvnodes?\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR.includes(k)) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...PRIOR]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

// abbreviations: the first scene that uses one also spells it out
const ABBR = {
  CAP: "Consistency, Availability and Partition tolerance", DB: "database (DB)", CP: "Consistency + Partition tolerance", AP: "Availability + Partition tolerance",
  DNS: "Domain Name System", SQL: "Structured Query Language", NoSQL: "Not only SQL", ACID: "Atomicity", BASE: "Basically", CDN: "Content Delivery Network",
};
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
for (const [ab, full] of Object.entries(ABBR)) {
  const re = new RegExp(`\\b${ab}\\b`);
  const first = scenes.find((s) => re.test(lintText(s)));
  if (!first) { err("abbr", `${ab} never used`); continue; }
  fact(first.id, allText(first).includes(full), `first use of ${ab} does not spell it out ("${full}")`);
}

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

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
    const at0 = namedAt[term];
    if (!at0) continue;
    const g = new RegExp(re.source, re.flags + "g");
    if (order[s.id] < order[at0.scene]) {
      const hit = lintText(s).match(g);
      if (hit) err(s.id, `uses "${hit[0]}" (term "${term}") before its Name-it scene ${at0.scene}`);
    } else if (s.id === at0.scene) {
      s.reveals.forEach((r, ri) => {
        const body = [r.text, r.hinglish ?? ""].join("\n");
        const bolds = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        for (const m of body.matchAll(g)) {
          if (bolds.some(([a, z]) => m.index >= a && m.index < z)) continue;
          if (ri < at0.reveal || (ri === at0.reveal && m.index < at0.index)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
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
    if (!s.source) err(s.id, "a check quotes a real question: give its source");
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
  }
  if (s.check) {
    for (const t of [...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {})]) if (MARK_RE.test(t)) { MARK_RE.lastIndex = 0; err(s.id, `check text has markup: "${t.slice(0, 50)}"`); }
    MARK_RE.lastIndex = 0;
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
const share2 = interactive / scenes.length;
if (share2 > 0.22) err("walk", `checks + try-its are ${(share2 * 100).toFixed(1)}%; max 22%`);
// the last recap names the PDFs and the patterns
const lastRecap = scenes.filter((s) => s.kind === "recap").at(-1);
for (const p of ["finish screen", "A.25", "A.32", "A.33"]) fact(lastRecap.id, allText(lastRecap).includes(p), `final recap should mention "${p}"`);
// the two written questions are built in four steps
for (const sid of ["c03-exam", "c11-exam"]) fact(sid, sceneById[sid].reveals.length === 4 && ["Step 1", "Step 2", "Step 3", "Step 4"].every((t) => allText(sceneById[sid]).includes(t)), "written answer in four steps");

// =====================================================================
// REPORT
// =====================================================================
const byKind = {};
for (const s of scenes) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
const wordsAll = scenes.filter((s) => !["check", "try"].includes(s.kind)).map((s) => s._words);
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms, ${Object.keys(tables).length} tables`);
console.log("scenes by kind:", Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(", "));
console.log(`checks + try-its: ${interactive}/${scenes.length} = ${(share2 * 100).toFixed(1)}%`);
console.log(`words per explanation scene: min ${Math.min(...wordsAll)}, max ${Math.max(...wordsAll)}, mean ${(wordsAll.reduce((a, b) => a + b, 0) / wordsAll.length).toFixed(0)}`);
console.log(`(a) schema (zod + cross-refs) passed; layout: ${simulated} stages simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${facts}`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms checked for use before naming, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
