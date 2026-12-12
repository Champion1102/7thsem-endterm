// Verifies lessons/sd-06-scaling/walk.json (walkthrough v2, System Design block 06).
//   node lessons/sd-06-scaling/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (appear/hide/set/push/pop; no overlap,
//     nothing off the stage, text fits its box, stacks fit their width, arrows only between
//     visible elements), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every fact is recomputed: Riya's three traces (round robin, sticky + crash, shared store)
//     against the stage's trace/push/pop moves, the autoscaling arithmetic, the 95 ÷ 4 upgrade,
//     and every check answer;
// (c) text lint of spec §3–§4 and the SD walk brief: no term before its Name-it scene, every
//     abbreviation spelled out in the scene where it first appears, word budgets, marks, scene
//     order, the share of checks, the links field and the final recap.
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
  const r = parseWalk(raw, "sd-06-scaling");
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

// stack states after every reveal, for the fact checks: stackLog[sceneId][reveal][stackId] = chip texts
const stackLog = {};
const traceLog = {}; // traceLog[sceneId] = [[reveal, path], ...]
let simulated = 0;
const MIN_FONT = 24;
for (const s of scenes) {
  const st = s.stage;
  traceLog[s.id] = [];
  for (const [ri, r] of s.reveals.entries()) for (const m of r.moves ?? []) if (m.do === "trace") traceLog[s.id].push([ri, m.path]);
  if (st.kind === "table") {
    const t = tables[st.ref];
    const fit = fitTable(t, { reason: st.reason !== undefined });
    if (fit.mode === "fit") {
      if (fit.overflow) err(s.id, `table ${st.ref} overflows the stage`);
      if (fit.font < MIN_FONT) err(s.id, `table ${st.ref} fits only at ${fit.font} px (< ${MIN_FONT})`);
    }
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden }]));
  const stacks = new Map(st.items.filter((e) => e.type === "stack").map((e) => [e.id, e.text.split(/\s+/).filter(Boolean)]));
  const arrows = [];
  stackLog[s.id] = [];
  const check = (lbl) => {
    const vis = [...els.values()].filter((e) => e.visible);
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(s.id, `${lbl}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const w = elSize(e.type, e.text, e.w).w;
      if (e.type !== "stack" && need(e) > w + 0.01) err(s.id, `${lbl}: text of ${e.id} ("${e.text}") is wider than its box ${w}`);
    }
    for (let i = 0; i < vis.length; i++)
      for (let j = i + 1; j < vis.length; j++)
        if (overlaps(rect(vis[i]), rect(vis[j]))) err(s.id, `${lbl}: ${vis[i].id} overlaps ${vis[j].id}`);
    for (const [sid, chips] of stacks) {
      const el = els.get(sid);
      if (stackWidth(chips) > elSize("stack", el.text, el.w).w) err(s.id, `${lbl}: stack ${sid} chips [${chips}] outgrow w=${el.w}`);
    }
    // arrows persist for the whole scene and are drawn even to hidden elements
    for (const [a, b] of arrows) if (!els.get(a).visible || !els.get(b).visible) err(s.id, `${lbl}: arrow ${a}→${b} touches a hidden element`);
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) if (els.has(id)) els.get(id).visible = true;
      if (m.do === "hide") for (const id of m.ids) if (els.has(id)) els.get(id).visible = false;
      if (m.do === "set") els.get(m.id).text = m.text;
      if (m.do === "arrow") arrows.push([m.from, m.to]);
      if (m.do === "push") stacks.get(m.stack).push(m.text);
      if (m.do === "pop") stacks.get(m.stack).splice(-(m.count ?? 1));
      if (["group", "fly", "copy"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
      if (m.do === "trace") for (const id of m.path) if (els.has(id) && !els.get(id).visible) err(s.id, `reveal ${ri + 1}: trace lights hidden ${id}`);
    }
    check(`after reveal ${ri + 1}`);
    stackLog[s.id].push(Object.fromEntries([...stacks].map(([k, v]) => [k, [...v]])));
  });
  simulated++;
}

// =====================================================================
// (b) FACTS
// =====================================================================
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells])); }
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set" || m.do === "push") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// --- Riya's worksheet trace (guide 2.2): 5 requests, servers A B C, LB takes turns ---
const REQS = ["login", "search", "T-shirt", "hoodie", "cart"];
const SERVERS = ["A", "B", "C"];
const rr = REQS.map((_, i) => SERVERS[i % 3]);
fact("riya", eq(rr, ["A", "B", "C", "A", "B"]), `round robin gives ${rr}`);
// the server each request reaches, read from the stage's trace moves: trace(qN, lb, sX, ...)
const routed = (sid) => {
  const out = {};
  for (const [, p] of traceLog[sid]) if (/^q\d$/.test(p[0]) && p[1] === "lb") out[Number(p[0][1])] = p[2].slice(1);
  return REQS.map((_, i) => out[i + 1]);
};
const lastStacks = (sid) => stackLog[sid].at(-1);
const trapped = (sid) => new Set(sceneById[sid].reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "tone" && m.tone === "trap").flatMap((m) => m.ids)));

// (1) stateful, no stickiness: memory per server; a request works only where the login is.
{
  const mem = { A: [], B: [], C: [] };
  const failed = [];
  rr.forEach((srv, i) => {
    const req = REQS[i];
    if (req === "login") mem[srv].push("login");
    else if (!mem[srv].includes("login")) failed.push(i + 1);
    else if (req === "T-shirt" || req === "hoodie") mem[srv].push(req);
  });
  fact("c05-build", eq(routed("c05-build"), rr), `c05-build routes ${routed("c05-build")}, round robin is ${rr}`);
  const st = lastStacks("c05-build");
  fact("c05-build", eq(st.memA, mem.A) && eq(st.memB, mem.B) && eq(st.memC, mem.C), `memories ${JSON.stringify(st)} vs simulated ${JSON.stringify(mem)}`);
  fact("c05-build", eq(failed, [2, 3, 5]), `failed requests ${failed}`);
  const tr = trapped("c05-build");
  fact("c05-build", failed.every((n) => tr.has(`q${n}`)) && !tr.has("q1") && !tr.has("q4"), `requests toned as failed: ${[...tr]}`);
  shows("c05-build", "B, C, B: please log in");
}
// (2) sticky: all to A; A crashes after request 3; 4 and 5 go to B, which has no session.
{
  const sticky = REQS.map((_, i) => (i < 3 ? "A" : "B"));
  fact("c06-build", eq(routed("c06-build"), sticky), `c06-build routes ${routed("c06-build")}, expected ${sticky}`);
  const afterR1 = stackLog["c06-build"][0].memA;
  fact("c06-build", eq(afterR1, ["login", "T-shirt"]), `A's memory before the crash ${afterR1}`);
  fact("c06-build", eq(stackLog["c06-build"][1].memA, []), "A's memory is wiped by the crash");
  fact("c06-build", eq(lastStacks("c06-build").memB, []), "B never gets the session");
  shows("c06-build", "logged out, cart lost");
}
// (3) shared store: every request works, the store holds login + both items.
{
  fact("c07-build", eq(routed("c07-build"), rr), `c07-build routes ${routed("c07-build")}`);
  for (const [, p] of traceLog["c07-build"]) if (/^q\d$/.test(p[0])) fact("c07-build", p[3] === "store", `request ${p[0]} does not reach the store`);
  fact("c07-build", eq(lastStacks("c07-build").sess, ["login", "T-shirt", "hoodie"]), `store holds ${lastStacks("c07-build").sess}`);
  shows("c07-build", "cart: T-shirt + hoodie ✓");
}

// --- the vertical upgrade: 4 → 16 cores at 95% CPU ---
fact("c01-build", Math.round(95 / 4) === 24, "95 ÷ 4 ≈ 24");
shows("c01-build", "95 ÷ 4 ≈ 24%"); shows("c01-build", "CPU 24%");

// --- autoscaling (new example): 100 req/s per server, add > 70%, remove < 35%, min 2, max 6 ---
{
  const CAP = 100, MIN = 2, MAX = 6, UP = 70, DOWN = 35;
  const pct = (t, n) => (100 * t) / (CAP * n);
  const run = (t, n) => {
    const seen = [Math.round(pct(t, n))];
    while (pct(t, n) > UP && n < MAX) { n++; seen.push(Math.round(pct(t, n))); }
    while (pct(t, n) < DOWN && n > MIN) { n--; seen.push(Math.round(pct(t, n))); }
    return { n, seen };
  };
  const cpuSets = (sid) => sceneById[sid].reveals.flatMap((r) => (r.moves ?? []).filter((m) => m.do === "set" && m.id === "cpu").map((m) => Number(m.text.match(/(\d+)%/)[1])));
  const visibleServers = (sid) => {
    const s = sceneById[sid];
    const vis = new Set(s.stage.items.filter((e) => /^v\d$/.test(e.id) && !e.hidden).map((e) => e.id));
    for (const r of s.reveals) for (const m of r.moves ?? []) {
      if (m.do === "appear") m.ids.forEach((id) => /^v\d$/.test(id) && vis.add(id));
      if (m.do === "hide") m.ids.forEach((id) => vis.delete(id));
    }
    return vis.size;
  };
  fact("c08", Math.round(pct(120, 2)) === 60, "120 on 2 servers = 60%");
  shows("c08-build1", "120 ÷ 200 = 60%");
  const up = run(240, 2);
  fact("c08-build1", up.n === 4 && eq(up.seen, [120, 80, 60]), `scale out ${JSON.stringify(up)}`);
  fact("c08-build1", eq(cpuSets("c08-build1"), up.seen), `stage CPU values ${cpuSets("c08-build1")} vs ${up.seen}`);
  fact("c08-build1", visibleServers("c08-build1") === up.n, "servers on stage after scale out");
  for (const t of ["240 ÷ 200 = 120%", "240 ÷ 300 = 80%", "240 ÷ 400 = =="]) shows("c08-build1", t);
  const down = run(100, 4);
  fact("c08-build2", down.n === 2 && eq(down.seen, [25, 33, 50]), `scale in ${JSON.stringify(down)}`);
  fact("c08-build2", eq(cpuSets("c08-build2"), down.seen), `stage CPU values ${cpuSets("c08-build2")} vs ${down.seen}`);
  fact("c08-build2", visibleServers("c08-build2") === down.n, "servers on stage after scale in");
  for (const t of ["100 ÷ 400 = 25%", "100 ÷ 300 ≈ 33%", "100 ÷ 200 = 50%"]) shows("c08-build2", t);
}

// --- the comparison table matches guide 2.1 ---
{
  const vh = tables.vh;
  fact("vh", eq(vh.rows.map((r) => r.head), ["How", "Pros", "Limit", "Pick when"]), "row order");
  const cell = (h, i) => vh.rows.find((r) => r.head === h).cells[i];
  fact("vh", /ceiling/.test(cell("Limit", 0)) && /SPOF/.test(cell("Limit", 0)) && /downtime/.test(cell("Limit", 0)), "vertical limit row");
  fact("vh", /LB/.test(cell("How", 1)) && /complexity/.test(cell("Limit", 1)), "horizontal how / limit rows");
}

// --- check answers ---
const answers = {
  "c01-check": "Upgrade to a bigger machine with more CPU and RAM",
  "c03-check": "The database can become a single point of failure.",
  "c06-check": "Her cart is lost",
  "c07-check": "Store the cart in a shared session store accessible to all servers.",
  "c08-check": "Add servers shortly before 18:00 (pre-scale), because the time is known",
};
for (const [sid, ans] of Object.entries(answers)) {
  const k = sceneById[sid]?.check;
  fact(sid, k && k.options[k.answer] === ans, `answer is "${k?.options[k?.answer]}", expected "${ans}"`);
}
// the real questions are quoted verbatim from the portal files
{
  const portal = join(here, "..", "..", "sources", "system-design", "portal");
  const src = (f) => readFileSync(join(portal, f), "utf8").replace(/`/g, "");
  const verb = (sid, file) => {
    const k = sceneById[sid].check;
    const text = src(file).replace(/\s+/g, " ");
    fact(sid, text.includes(k.prompt.replace(/\s+/g, " ")), `prompt not verbatim in ${file}`);
    for (const o of k.options) fact(sid, text.includes(o), `option "${o}" not verbatim in ${file}`);
  };
  verb("c03-check", "quiz-postclass-hld-intro.md");
  verb("c06-check", "quiz-contest-placement.md");
  verb("c07-check", "quiz-postclass-hld-intro.md");
  fact("c06-check", /Her cart is lost \[correct\]/.test(src("quiz-contest-placement.md")), "instructor key for Placement Q5 is A");
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = {
  "CPU": /\bCPU\b/, "RAM": /\bRAM\b/, "GB": /\bGB\b/, "req/s": /req\/s/, "IP address": /\bIP\b/, "DNS": /\bDNS\b/,
  "MCQ": /\bMCQs?\b/, "AI": /\bAI\b/, "HLD": /\bHLD\b/, "JSON": /\bJSON\b/, "Memcached": /\bMemcached\b/,
};
const TERMS = {
  "vertical scaling": /\bvertical\b/i,
  "scale up": /\bscal(?:e|es|ing) up\b/i,
  "horizontal scaling": /\bhorizontal\b/i,
  "scale out": /\bscal(?:e|es|ing) out\b/i,
  "load balancer": /\bload[- ]balanc\w*|\bLB\b/i,
  "fault tolerance": /\bfault[- ]toleran\w*/i,
  "single point of failure": /\bsingle point of failure\b|\bSPOF\b/i,
  "replica": /\breplica/i,
  "four-step answer": /\bfour-step\b/i,
  "session": /\bsessions?\b/i,
  "stateful server": /\bstateful\b/i,
  "sticky sessions": /\bsticky\b/i,
  "session affinity": /\baffinity\b/i,
  "stateless server": /\bstateless\b/i,
  "session store": /\bsession stores?\b/i,
  "Redis": /\bRedis\b/,
  "JWT": /\bJWT\b/,
  "autoscaling": /\bauto-?scal\w*/i,
  "threshold": /\bthresholds?\b/i,
  "cooldown": /\bcool-?down\b/i,
};
// Abbreviations: spelled out in the scene where each first appears (walk brief, hard rule).
const ABBR = {
  CPU: [/\bCPU\b/, "central processing unit"], RAM: [/\bRAM\b/, "random access memory"], GB: [/\bGB\b/, "gigabyte"],
  "req/s": [/req\/s/, "requests per second"], IP: [/\bIP\b/, "Internet Protocol"], DNS: [/\bDNS\b/, "Domain Name System"],
  MCQ: [/\bMCQs?\b/, "multiple choice question"], AI: [/\bAI\b/, "artificial intelligence"], HLD: [/\bHLD\b/, "high-level design"],
  JSON: [/\bJSON\b/, "JavaScript Object Notation"], JWT: [/\bJWT\b/, "JSON Web Token"], LB: [/\bLB\b/, "load balancer"],
  SPOF: [/\bSPOF\b/, "single point of failure"],
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(PRIOR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
// A real past question is quoted verbatim, so its prompt and options may use a later term.
const verbatim = (s) => /^(Portal|Demo)/.test(s.source ?? "");
const lintText = (s) => {
  if (!s.check || !verbatim(s)) return allText(s);
  const k = s.check;
  return [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""]), ...(s.stage.kind === "elements" ? s.stage.items.map((e) => e.text) : []), k.why, ...Object.values(k.wrong ?? {})].join("\n");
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
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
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
      if (s.stage.kind === "elements") for (const e of s.stage.items) if (!e.hidden && new RegExp(re.source, re.flags).test(e.text)) err(s.id, `initial stage element ${e.id} shows "${term}" before it is named`);
      if (new RegExp(re.source, re.flags).test(s.title) && !/^Name it/.test(s.title)) err(s.id, `title uses "${term}"`);
    }
  }
}
// abbreviations: the first scene that shows one must also spell it out
for (const [ab, [re, full]] of Object.entries(ABBR)) {
  const first = scenes.find((s) => re.test(allText(s)));
  if (!first) { warn("abbr", `${ab} never used`); continue; }
  fact(first.id, allText(first).toLowerCase().includes(full.toLowerCase()), `${ab} first appears here without its full form "${full}"`);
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
  if (!isRecap && hing === 0) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) warn(s.id, "Hinglish cue without 'Yaad rakho'");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);

// links and the closing scenes (walk brief)
const LINKS = ["/pdf/SESD_Practice_Bank.pdf", "/pdf/SESD_Coding_Guide.pdf", "/pdf/SESD_Syllabus_Exam_Guide.pdf"];
fact("links", eq((walk.links ?? []).map((l) => l.href), LINKS), "links field must list the three PDFs");
const last = walk.concepts.at(-1);
fact(last.id, last.scenes.some((s) => s.kind === "recap") && last.scenes.at(-1).kind === "exam", "walk ends with recap + exam card");
const finalText = last.scenes.map(allText).join("\n");
fact(last.id, /finish screen/.test(finalText) && /A\.23/.test(finalText), "final scenes mention the finish-screen PDFs and pattern A.23");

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
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms and ${Object.keys(ABBR).length} abbreviations checked`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
