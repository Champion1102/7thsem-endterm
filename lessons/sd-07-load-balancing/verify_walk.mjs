// Verifies lessons/sd-07-load-balancing/walk.json (walkthrough v2, System Design block 07).
//   node lessons/sd-07-load-balancing/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal, including fly, copy, push and pop
//     (no overlap, nothing off the stage, text fits its box, stacks fit their width), and
//     every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every number is recomputed with small simulators: round robin, weighted round robin,
//     least connections, the capacity split, IP hash, hash % N vs consistent hashing, and
//     every check answer; the stacks' final contents are replayed against the simulators;
// (c) text lint of spec §3–§4 and the SD walk brief: no term before its Name-it scene,
//     abbreviations spelled out at first use, word budgets, marks, scene order, check share,
//     [[exam]] only in exam scenes, the recap names the links and A.24/A.25.
// Exit code 1 on any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, "..", "..", "web", "lib", "walk");
const { parseWalk } = await import(join(web, "schema.ts"));
const { elSize, fitTable, stackStart, stackWidth } = await import(join(web, "model.ts"));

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
  const r = parseWalk(raw, "sd-07-load-balancing");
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
if (scenes.length < 40 || scenes.length > 110) err("walk", `${scenes.length} scenes; 40–110 wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "SD walks have no lesson.js: leave legacyStep out");
const LINKS = ["/pdf/SESD_Practice_Bank.pdf", "/pdf/SESD_Coding_Guide.pdf", "/pdf/SESD_Syllabus_Exam_Guide.pdf"];
fact("links", JSON.stringify((walk.links ?? []).map((l) => l.href)) === JSON.stringify(LINKS), "links must be the three PDFs from walk-brief.md");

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
const finalStacks = {}; // sceneId -> { stackId: [chip texts] } after the last reveal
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
  const orig = new Map(st.items.map((el) => [el.id, el]));
  const els = new Map(st.items.filter((el) => el.type !== "stack" || true).map((el) => [el.id, { ...el, visible: !el.hidden }]));
  const stacks = new Map(st.items.filter((el) => el.type === "stack").map((el) => [el.id, stackStart(el).map((c) => c.text)]));
  const arrowsDrawn = [];
  const check = (label) => {
    const vis = [...els.values()].filter((e) => e.visible);
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(s.id, `${label}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const w = elSize(e.type, e.text, e.w).w;
      if (e.type !== "stack" && need(e) > w + 0.01) err(s.id, `${label}: text of ${e.id} ("${e.text}") is wider than its box ${w}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(s.id, `${label}: ${vis[i].id} overlaps ${vis[j].id}`);
    for (const [sid, chips] of stacks) {
      const w = elSize("stack", "", orig.get(sid).w).w;
      if (stackWidth(chips) > w) err(s.id, `${label}: stack ${sid} holds ${chips.length} chips (${stackWidth(chips).toFixed(0)} px) in w=${w}`);
    }
    // arrows stay drawn for the whole scene, even to hidden elements: both ends must stay visible
    for (const [a, b] of arrowsDrawn) for (const id of [a, b]) if (els.has(id) && !els.get(id).visible) err(s.id, `${label}: arrow ${a}→${b} points at hidden ${id}`);
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) { if (els.has(id)) els.get(id).visible = true; }
      if (m.do === "hide") for (const id of m.ids) { if (els.has(id)) els.get(id).visible = false; }
      if (m.do === "set") els.get(m.id).text = m.text;
      if (m.do === "arrow") arrowsDrawn.push([m.from, m.to]);
      if (m.do === "fly") {
        const e = els.get(m.id), to = orig.get(m.to);
        e.x = to.x; e.y = to.y; e.visible = true;
        if (to.type === "slot") els.get(m.to).visible = false;
      }
      if (m.do === "copy") {
        const src = els.get(m.id);
        const [x, y] = Array.isArray(m.to) ? m.to : [orig.get(m.to).x, orig.get(m.to).y];
        els.set(m.as, { ...src, id: m.as, x, y, visible: true });
        if (!Array.isArray(m.to) && orig.get(m.to).type === "slot") els.get(m.to).visible = false;
      }
      if (m.do === "push") stacks.get(m.stack).push(m.text);
      if (m.do === "pop") {
        const chips = stacks.get(m.stack);
        if (chips.length < (m.count ?? 1)) err(s.id, `reveal ${ri + 1}: pop from ${m.stack} with ${chips.length} chips`);
        chips.splice(-(m.count ?? 1));
      }
      if (m.do === "group") err(s.id, `reveal ${ri + 1}: group is not simulated by this verifier`);
    }
    check(`after reveal ${ri + 1}`);
  });
  finalStacks[s.id] = Object.fromEntries(stacks);
  simulated++;
}

// =====================================================================
// (b) FACTS
// =====================================================================
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table" && s.stage.reason) parts.push(s.stage.reason);
  for (const r of s.reveals) for (const m of r.moves ?? []) { if (m.do === "set") parts.push(m.text); if (m.do === "arrow" && m.label) parts.push(m.label); if (m.do === "push") parts.push(m.text); }
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const fmt = (n) => n.toLocaleString("en-US");

// simulators
const roundRobin = (servers, n) => Array.from({ length: n }, (_, i) => servers[i % servers.length]);
const weightedRR = (weights, n) => { const cycle = Object.entries(weights).flatMap(([s, w]) => Array(w).fill(s)); return roundRobin(cycle, n); };
const leastConn = (start, n) => {
  const c = { ...start }; const out = [];
  for (let i = 0; i < n; i++) {
    const pick = Object.keys(c).sort((a, b) => c[a] - c[b] || a.localeCompare(b))[0];
    c[pick]++; out.push(pick);
  }
  return { order: out, counts: c };
};
const tally = (seq) => seq.reduce((t, s) => ((t[s] = (t[s] ?? 0) + 1), t), {});
const chipsOf = (sid, stk) => finalStacks[sid]?.[stk] ?? [];

// round robin: 8 requests over A, B, C → A B C A B C A B, 3/3/2
const rr8 = roundRobin(["A", "B", "C"], 8);
fact("rr", rr8.join(" ") === "A B C A B C A B", `round robin order ${rr8}`);
const t8 = tally(rr8);
fact("rr", t8.A === 3 && t8.B === 3 && t8.C === 2, "3/3/2");
shows("c02-build", "A B C A B C A B"); shows("c02-build", "A = 3, B = 3, C = 2");
for (const srv of ["A", "B", "C"]) {
  const got = chipsOf("c02-build", `q${srv}`);
  const want = rr8.map((s, i) => [s, `R${i + 1}`]).filter(([s]) => s === srv).map(([, r]) => r);
  fact("c02-build", JSON.stringify(got) === JSON.stringify(want), `tray ${srv} ends ${got}, expected ${want}`);
}
// the check: 10 requests → A gets 4
const rr10 = tally(roundRobin(["A", "B", "C"], 10));
const c02 = sceneById["c02-check"].check;
fact("c02-check", c02.options[c02.answer] === String(rr10.A), `A gets ${rr10.A}`);
fact("c02-check", rr10.B === 3 && rr10.C === 3, "B, C get 3");

// weighted: A=2, B=1, C=1 → A A B C A A B C; trays 4/2/2
const w8 = weightedRR({ A: 2, B: 1, C: 1 }, 8);
fact("wrr", w8.join(" ") === "A A B C A A B C", `weighted order ${w8}`);
shows("c03-build1", "A A B C A A B C");
for (const srv of ["A", "B", "C"]) {
  const got = chipsOf("c03-build1", `q${srv}`);
  const want = w8.map((s, i) => [s, `R${i + 1}`]).filter(([s]) => s === srv).map(([, r]) => r);
  fact("c03-build1", JSON.stringify(got) === JSON.stringify(want), `tray ${srv} ends ${got}, expected ${want}`);
  shows("c03-build1", `${srv}: ${want.length}`);
}
// capacity split: 1,000 : 500 with 900 → 600 / 300
const capA = 1000, capB = 500, load = 900;
const shareA = load * capA / (capA + capB), shareB = load * capB / (capA + capB);
fact("split", shareA === 600 && shareB === 300, `split ${shareA}/${shareB}`);
fact("split", capA / capB === 2 && load / 3 === 300, "ratio 2:1, part 300");
shows("c03-build2", "900 ÷ 3 = 300"); shows("c03-build2", "A = 2 × 300 = 600"); shows("c03-build2", "B = 1 × 300 = 300");
shows("c03-exam", `900 × ${fmt(capA)} ÷ ${fmt(capA + capB)} = ${shareA}`);
const c03 = sceneById["c03-check"].check;
fact("c03-check", c03.options[c03.answer] === `A receives ${shareA} and B receives ${shareB}.`, "check answer is the proportional split");
fact("c03-check", shareA / capA === 0.6 && shareB / capB === 0.6, "both at 60%"); shows("c03-check", "60%");
fact("c03-check", 900 / 2 === 450, "equal split 450"); fact("c03-check", 900 / capA === 0.9, "A alone at 90%"); shows("c03-check", "90%");

// least connections: A=6, B=2, C=3 → B, B, C; final 6/4/4
const lc = leastConn({ A: 6, B: 2, C: 3 }, 3);
fact("lc", lc.order.join("") === "BBC" && lc.counts.A === 6 && lc.counts.B === 4 && lc.counts.C === 4, `least connections ${lc.order} ${JSON.stringify(lc.counts)}`);
for (const srv of ["A", "B", "C"]) fact("c04-build2", chipsOf("c04-build2", `q${srv}`).length === lc.counts[srv], `tray ${srv} has ${chipsOf("c04-build2", `q${srv}`).length}`);
shows("c04-build2", "A 6, B 4, C 4");
const lcq = leastConn({ A: 5, B: 3, C: 3 }, 4);
const c04 = sceneById["c04-check"].check;
fact("c04-check", c04.options[c04.answer] === lcq.order.join(", "), `check expects ${lcq.order}`);
// the round-robin pile-up: slow jobs every third request all land on A
const pileIn = sceneById["c04-build1"].stage.items.find((e) => e.id === "in").text.split(" ").reverse();
const pileSeq = roundRobin(["A", "B", "C"], pileIn.length);
fact("c04-build1", pileIn.every((j, i) => (j === "5s") === (pileSeq[i] === "A")), "every slow job lands on A under round robin");
fact("c04-build1", JSON.stringify(chipsOf("c04-build1", "qA")) === JSON.stringify(["5s", "5s", "5s"]) && chipsOf("c04-build1", "qB").length === 0 && chipsOf("c04-build1", "qC").length === 0, "A ends with 3 slow jobs, B and C empty");
fact("c04-why", 5 * 1000 / 5 === 1000, "5 s / 5 ms = 1,000"); shows("c04-why", "5 seconds = 5,000 milliseconds");

// IP hash
for (const [ip, h] of [["49.36.12.7", 1042], ["103.21.8.4", 2717], ["152.58.3.9", 960]]) {
  shows("c05-build", `${h} % 3 = ${h % 3}`);
}
fact("c05-build", ["A", "B", "C"][1042 % 3] === "B", "49.36.12.7 → B"); shows("c05-build", "49.36.12.7 always lands on B");

// hash % N vs consistent hashing
const mod = tables.mod;
let moved = 0;
for (const r of mod.rows) {
  const h = Number(r.head.replace("hash ", ""));
  const [a, b, mv] = r.cells;
  fact("mod", a === String(h % 4) && b === String(h % 5) && mv === (h % 4 === h % 5 ? "stays" : "moves"), `row ${r.head}`);
  if (h % 4 !== h % 5) moved++;
}
fact("mod", moved === 7, `${moved} of 8 move`); shows("c08-build1", "7 of 8"); shows("c08-build1", "seven of the eight");
const RING = { A: 20, B: 45, C: 70, D: 92 };
const owner = (h, ring) => { const s = Object.entries(ring).sort((x, y) => x[1] - y[1]); return (s.find(([, p]) => p >= h) ?? s[0])[0]; };
const players = mod.rows.map((r) => Number(r.head.replace("hash ", "")));
const ring2 = { ...RING, E: 38 };
const movers = players.filter((h) => owner(h, RING) !== owner(h, ring2));
fact("ring", JSON.stringify(movers) === "[24,33]" && movers.every((h) => owner(h, RING) === "B" && owner(h, ring2) === "E"), `ring movers ${movers}`);
fact("ring", owner(96, RING) === "A", "96 wraps to A");
const b2 = sceneById["c08-build2"];
for (const h of players) {
  const lab = b2.stage.items.find((e) => e.id === `o${h}`);
  fact("c08-build2", lab.text === owner(h, RING), `owner label of ${h}`);
  const later = b2.reveals.flatMap((r) => r.moves ?? []).filter((m) => m.do === "set" && m.id === `o${h}`).map((m) => m.text);
  fact("c08-build2", (later.at(-1) ?? lab.text) === owner(h, ring2), `owner of ${h} after E joins`);
}
shows("c08-build2", "players 24 and 33"); shows("c08-build2", "Two players out of eight");
// at scale: 10,000 random keys, 4 → 5 servers
let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const keys = Array.from({ length: 10000 }, () => Math.floor(rnd() * 1e9));
const modMoved = keys.filter((k) => k % 4 !== k % 5).length / keys.length;
fact("scale", modMoved > 0.75 && modMoved < 0.85, `hash % N moved ${modMoved}`);
// ring with 100 virtual points per server, so arcs are even; adding a 5th moves ≈ 1/5
const vring = (names) => names.flatMap((n) => Array.from({ length: 100 }, () => [rnd() * 1e9, n])).sort((a, b) => a[0] - b[0]);
const vown = (ring, k) => (ring.find(([p]) => p >= k) ?? ring[0])[1];
const r4 = vring(["A", "B", "C", "D"]);
const r5 = [...r4, ...vring(["E"])].sort((a, b) => a[0] - b[0]);
const ringMoved = keys.filter((k) => vown(r4, k) !== vown(r5, k)).length / keys.length;
fact("scale", ringMoved > 0.12 && ringMoved < 0.28, `ring moved ${ringMoved}`);
fact("scale", keys.every((k) => vown(r4, k) === vown(r5, k) || vown(r5, k) === "E"), "keys move only to the new server");

// every check: answer present, other checks are conceptual (key from the portal / demo)
const KEYS = { "c07-check": "Health Checks", "c08-check": "Use consistent hashing for session routing.", "c09-check": "IP addresses and ports", "c10-check": "Configure centralized authentication at the API Gateway." };
for (const [sid, ans] of Object.entries(KEYS)) { const k = sceneById[sid].check; fact(sid, k.options[k.answer] === ans, `answer should be "${ans}"`); }

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = { "SPOF": /\bSPOF\b/, "stateless server": /\bstateless servers?\b/i, "session store": /\bsession store\b/i, "IP address": /\bIP address(?:es)?\b/,
  "HTTP": /\bHTTP\b/, "TCP": /\bTCP\b/, "UDP": /\bUDP\b/, "TLS": /\bTLS\b/, "URL": /\bURLs?\b/, "req/s": /req\/s/, "ms": /\bms\b/ };
const TERMS = {
  "load balancer": /\bload balanc(?:er|ers|ing)\b/i,
  "active-standby pair": /\bactive[- ]standby\b/i,
  "round robin": /\bround[- ]robin\b/i,
  "weighted round robin": /\bweighted\b/i,
  "weight": /\bweights?\b/i,
  "active connection": /\bactive connections?\b/i,
  "least connections": /\bleast[- ]connections?\b/i,
  "IP hash": /\bIP hash\b/i,
  "sticky sessions": /\bsticky\b/i,
  "session affinity": /\bsession affinity\b/i,
  "health check": /\bhealth[- ]checks?\b/i,
  "rotation": /\brotation\b/i,
  "consistent hashing": /\bconsistent hashing\b/i,
  "hash ring": /\bring\b/i,
  "L4": /\bL4\b|\blayer 4\b/i,
  "L7": /\bL7\b|\blayer 7\b/i,
  "API gateway": /\bgateways?\b/i,
  "reverse proxy": /\breverse prox/i,
  "forward proxy": /\bforward prox/i,
};
// abbreviation → its full form, which must appear in the first scene that uses it
const ABBR = { SPOF: "single point of failure", LB: "load balancer", IP: "Internet Protocol", HTTP: "HyperText Transfer Protocol", TCP: "Transmission Control Protocol",
  UDP: "User Datagram Protocol", TLS: "Transport Layer Security", API: "Application Programming Interface", URL: "Uniform Resource Locator",
  "req/s": "requests per second", ms: "milliseconds", L4: "layer 4", L7: "layer 7", PDF: "Portable Document Format" };
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(PRIOR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));

for (const [ab, full] of Object.entries(ABBR)) {
  const re = new RegExp(`(?<![\\w/])${ab.replace("/", "\\/")}(?![\\w])`);
  const first = scenes.find((s) => re.test(allText(s)));
  if (first && !allText(first).toLowerCase().includes(full.toLowerCase())) err(first.id, `first use of ${ab} without its full form "${full}"`);
}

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
    if (!s.source) err(s.id, "a check needs its source");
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
    for (const t of [...s.check.options, s.check.why, ...Object.values(s.check.wrong ?? {})]) { MARK_RE.lastIndex = 0; if (MARK_RE.test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`); }
    MARK_RE.lastIndex = 0;
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
  if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.type === "label" && Array.from(e.text).length > 34) warn(s.id, `long stage label ${e.id}`);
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
// the final recap names the PDFs on the finish screen and the block's Practice Bank patterns
const lastRecap = [...scenes].reverse().find((s) => s.kind === "recap");
const lr = allText(lastRecap);
fact(lastRecap.id, /finish screen/.test(lr) && /PDF/.test(lr) && /A\.24/.test(lr) && /A\.25/.test(lr), "final recap must mention the PDFs on the finish screen and A.24, A.25");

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
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms checked for use before naming, ${Object.keys(ABBR).length} abbreviations checked for a full form`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
