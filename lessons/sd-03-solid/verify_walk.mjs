// Verifies lessons/sd-03-solid/walk.json (walkthrough v2, System Design block 03, SOLID).
//   node lessons/sd-03-solid/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (no overlap, nothing off the stage,
//     text fits its box; `copy` moves are simulated too), and every table stage is fitted
//     with the engine's fitTable at >= 24 px;
// (b) every number and output is recomputed (Invoice total, discounts, Student Result
//     totals, percentages and 2-dp formatting, the Square area), plus the check answers
//     against the instructor's keys / the guide, and the finish-screen links;
// (c) text lint of spec §3–§4 and walk-brief: no term before its Name-it scene, word
//     budgets, marks, scene order, the share of checks, full forms of abbreviations.
// Exit code 1 on any error. Warnings do not fail. Modelled on lessons/nlp-04-attention.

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
  const r = parseWalk(raw, "sd-03-solid");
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

let simulated = 0;
const MIN_FONT = 24;
for (const s of scenes) {
  const st = s.stage;
  if (st.kind === "table") {
    const t = tables[st.ref];
    const sets = {};
    for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") sets[m.id] = m.text;
    for (const id of Object.keys(sets)) {
      const [head, col] = [id.slice(0, id.lastIndexOf(":")), id.slice(id.lastIndexOf(":") + 1)];
      if (!t.rows.some((r) => r.head === head) || !t.cols.includes(col)) err(s.id, `set on unknown cell ${id}`);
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
      if (m.do === "copy") {
        const src = els.get(m.id);
        const to = Array.isArray(m.to) ? { x: m.to[0], y: m.to[1] } : els.get(m.to);
        els.set(m.as, { ...src, id: m.as, x: to.x, y: to.y, visible: true });
      }
      if (m.do === "arrow" && (!els.get(m.from).visible || !els.get(m.to).visible)) err(s.id, `reveal ${ri + 1}: arrow ${m.from}→${m.to} touches a hidden element`);
      if (["group", "fly", "push", "pop"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
      if (["mark", "trace", "tone", "dim"].includes(m.do)) for (const id of m.ids ?? m.path) if (!els.get(id)?.visible) err(s.id, `reveal ${ri + 1}: ${m.do} on hidden ${id}`);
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
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(...t.cols, ...t.rows.flatMap((r) => [r.head, ...r.cells])); }
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const javaDouble = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x)); // Java prints 800.0
const f2 = (x) => (Math.round(x * 100) / 100).toFixed(2);                   // printf("%.2f"), half-up
const intDiv = (a, b) => Math.trunc(a / b);

// Invoice (notes p. 2): new Invoice(1000, 180) → "Invoice total: 1180.0"
fact("invoice", javaDouble(1000 + 180) === "1180.0", "invoice total");
shows("c02-build", "new Invoice(1000, 180)"); shows("c02-build", `Invoice total: ${javaDouble(1000 + 180)}`);

// Discounts (notes pp. 3–4): Premium 0.80, Festival 0.70, Regular 0.95 on 1000
fact("disc", javaDouble(1000 * 0.80) === "800.0" && javaDouble(1000 * 0.70) === "700.0", "discount outputs");
shows("c04-build2", `→ ${javaDouble(1000 * 0.80)}`); shows("c04-build2", `→ ${javaDouble(1000 * 0.70)}`);
shows("c04-build2", "1000 × 0.80 = 800.0"); shows("c04-build2", "1000 × 0.70 = 700.0");
for (const [sid, s] of [["c04-why", "p * 0.95"], ["c04-why", "p * 0.80"], ["c04-why", "p * 0.70"], ["c04-build1", "price * 0.95"], ["c04-build1", "price * 0.80"], ["c04-build2", "price * 0.70"]]) shows(sid, s);
fact("disc", Math.round((1 - 0.70) * 100) === 30 && Math.round(0.95 * 100) === 95 && Math.round(0.80 * 100) === 80, "percent wording");
shows("c04-why", "95%"); shows("c04-why", "80%"); shows("c04-why", "30% off");

// Student Result (demo Section 2): Rahul 80 75 85 → 240, 80.00
const rahul = [80, 75, 85];
const tR = rahul.reduce((a, b) => a + b, 0);
fact("student", tR === 240 && f2(tR / 3.0) === "80.00" && javaDouble(tR / 3.0) === "80.0", "Rahul");
shows("c03-build2", "80 + 75 + 85 = 240"); shows("c03-build2", "240 / 3.0 = 80.0"); shows("c03-build2", "Total: 240"); shows("c03-build2", "Percentage: 80.00");
// 80 75 86: integer-division trap
const t2 = 80 + 75 + 86;
fact("student", t2 === 241 && intDiv(t2, 3) === 80 && f2(t2 / 3.0) === "80.33", "241 trap");
shows("c03-watch", "241 / 3   = 80"); shows("c03-watch", "→ 80.33"); shows("c03-watch", "→ 80.00");
// Asha 90 85 82 → 257, 85.67; distractors 85.00 (int division) and 85.66 (truncation)
const tA = 90 + 85 + 82;
const ck = sceneById["c03-check"].check;
fact("c03-check", ck.options[ck.answer] === `Name: Asha / Total: ${tA} / Percentage: ${f2(tA / 3.0)}`, `answer ${ck.options[ck.answer]}`);
fact("c03-check", ck.options[1].endsWith(`${intDiv(tA, 3)}.00`), "int-division distractor");
fact("c03-check", ck.options[2].endsWith(String(Math.trunc(tA / 3.0 * 100) / 100)), "truncation distractor");
fact("c03-check", !ck.options[3].includes("Name:"), "missing-name distractor");
fact("c03-check", ck.why.includes(`${tA}`) && ck.why.includes("85.666") && ck.why.includes(f2(tA / 3.0)), "why numbers");

// Square/Rectangle: width 5, height 4 → expected 20, Square gives 16
const rectArea = (w, h) => w * h;
const squareAfter = () => { let w = 0, h = 0; const setW = (x) => { w = x; h = x; }; const setH = (x) => { w = x; h = x; }; setW(5); setH(4); return w * h; };
fact("square", rectArea(5, 4) === 20 && squareAfter() === 16, "square areas");
shows("c06-build2", "5 × 4 = 20"); shows("c06-build2", "4 × 4 = 16");

// fee() literals (re-exam Q2)
shows("c10-check", "amt * 0.02"); shows("c10-check", "amt * 0.005");

// Check answers against the instructor's keys (mid-sem, demo) and the guide (unkeyed portal quizzes)
const KEYS = {
  "c02-check": [0, "Whether each class has a single, cohesive reason to change."],      // Demo Q8 key A
  "c04-check": [1, "Create a common Notification interface"],                            // Mid-sem Q17 key B
  "c05-check": [2, "Yes — Robot is forced to implement"],                                // LSP-ISP-DIP Q5, guide A.16
  "c06-check": [2, "LSP, because Penguin cannot safely substitute"],                     // Mid-sem Q16 key C
  "c07-check": [1, "ISP — separate flying behaviour into a Flyable interface"],          // LSP-ISP-DIP Q2, guide p3
  "c08-check": [1, "Create a Database interface"],                                       // Mid-sem Q18 key B
  "c09-check": [2, "The booking service depends on PaymentGateway"],                     // Demo Q9 key C
  "c10-check": [2, "OCP — the code is not closed against modification"],                // re-exam Q2, guide A.15
};
for (const [sid, [i, start]] of Object.entries(KEYS)) {
  const k = sceneById[sid].check;
  fact(sid, k.answer === i && k.options[i].startsWith(start), `answer ${k.answer} "${k.options[k.answer]}"`);
}
// verbatim options of the real questions (spot-checked against sources/system-design/portal)
const portal = (f) => readFileSync(join(here, "..", "..", "sources", "system-design", "portal", f), "utf8").replace(/`/g, "");
const verbatim = { "c02-check": "demo-contest-section1-quiz.md", "c04-check": "mid-sem-quiz.md", "c05-check": "quiz-lsp-isp-dip-revision.md",
  "c06-check": "mid-sem-quiz.md", "c07-check": "quiz-lsp-isp-dip-revision.md", "c08-check": "mid-sem-quiz.md", "c09-check": "demo-contest-section1-quiz.md", "c10-check": "quiz-mid-sem-reexam.md" };
for (const [sid, file] of Object.entries(verbatim)) {
  const src = portal(file);
  for (const o of sceneById[sid].check.options) fact(sid, src.includes(o), `option not verbatim in ${file}: "${o.slice(0, 60)}"`);
}

// Finish-screen links: the three PDFs exactly, then 4–6 portal problems with assignment + question number
const PDFS = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];
const links = walk.links ?? [];
fact("links", JSON.stringify(links.slice(0, 3)) === JSON.stringify(PDFS), "the three PDF links must come first, exactly as in walk-brief.md");
const portalLinks = links.slice(3);
fact("links", portalLinks.length >= 4 && portalLinks.length <= 6, `${portalLinks.length} portal links; 4–6 wanted`);
const codingList = readFileSync(join(here, "..", "..", "sources", "system-design", "portal", "coding-list.md"), "utf8");
for (const l of portalLinks) {
  const m = l.href.match(/^https:\/\/my\.newtonschool\.co\/course\/te5l6ruv5mv7\/assignment\/([a-z0-9]{12})$/);
  fact("links", Boolean(m), `bad href ${l.href}`);
  fact("links", !l.href.includes("9tveazmnr4r1"), `${l.label}: the live Demo Contest set must not be linked`);
  const q = l.label.match(/, Q(\d+)$/);
  fact("links", Boolean(q) && l.note === `Open the assignment, scroll to Q${q?.[1]}, click Attempt Now (login needed)`, `${l.label}: note/label question number`);
  if (m && q) {
    const title = l.label.split(" (")[0];
    // the question number must be the problem's position in that assignment's list (coding-list.md)
    const lines = codingList.split("\n");
    let list = [];
    const row = lines.find((x) => x.split("|")[1]?.includes(`(${m[1]})`));
    if (row) list = row.split("|")[2].split(/\);\s*/).map((x) => x.trim().replace(/ \(.*$/, ""));
    else {
      const at = lines.findIndex((x) => x.startsWith("###") && x.includes(`— ${m[1]}`));
      for (let i = at + 1; at >= 0 && i < lines.length && !lines[i].startsWith("#"); i++) {
        const cell = lines[i].split("|")[1]?.trim();
        if (cell && cell !== "Problem" && !/^-+$/.test(cell)) list.push(cell.replace(/ \(.*$/, ""));
      }
    }
    fact("links", list[Number(q[1]) - 1]?.startsWith(title), `${l.label}: Q${q[1]} of ${m[1]} is "${list[Number(q[1]) - 1]}"`);
  }
}
shows("c11-exam", "finish screen"); shows("c11-exam", "A.14"); shows("c11-exam", "A.17");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = { "interface": /\binterfaces?\b/i, "inheritance": /\binherit\w*/i, "polymorphism": /\bpolymorphism\b/i, "abstraction": /\babstractions?\b/i, "override": /\boverrid\w*/i };
const TERMS = {
  "code smell": /\bsmell\w*/i,
  "SOLID": /\bSOLID\b/,
  "refactor": /\brefactor\w*/i,
  "SRP": /\bSRP\b|single responsibility/i,
  "reason to change": /\breasons? to change\b/i,
  "cohesion": /\bcohesi(?:on|ve)\b/i,
  "coordinator": /\bcoordinat\w*/i,
  "OCP": /\bOCP\b|open\/closed|open for extension|closed for modification/i,
  "ISP": /\bISP\b|interface segregation/i,
  "fat interface": /\bfat interfaces?\b/i,
  "LSP": /\bLSP\b|liskov/i,
  "role interface": /\brole interfaces?\b|\brole-sized\b/i,
  "DIP": /\bDIP\b|dependency inversion/i,
  "high-level module": /\bhigh-level\b/i,
  "low-level module": /\blow-level\b/i,
  "tight coupling": /\btight(?:ly)?[- ]coupl\w*|\bcoupl\w*/i,
  "dependency injection": /\bdependency injection\b|\binject\w*/i,
  "constructor injection": /\bconstructor injection\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(PRIOR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

// Full forms: each abbreviation must be spelled out at (or before) its first use.
const ABBR = {
  SRP: /Single Responsibility Principle/, OCP: /Open\/Closed Principle/, LSP: /Liskov Substitution Principle/,
  ISP: /Interface Segregation Principle/, DIP: /Dependency Inversion Principle/, SMS: /Short Message Service/,
  PDF: /Portable Document Format/, UPI: /Unified Payments Interface/,
};
for (const [ab, full] of Object.entries(ABBR)) {
  const re = new RegExp(`\\b${ab}\\b`);
  const first = scenes.find((s) => re.test(allText(s)));
  if (!first) continue;
  const fullAt = scenes.findIndex((s) => full.test(allText(s)));
  if (fullAt < 0 || fullAt > scenes.indexOf(first)) err(first.id, `"${ab}" used before its full form`);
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
      if (inner.includes(ans) || (ans.length > 12 && ans.includes(inner) && inner.length > 12)) err(s.id, `highlight "${inner}" contains the check answer`);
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
  if (!isRecap && hing === 0) warn(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) warn(s.id, "Hinglish cue without 'Yaad rakho'");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);

// =====================================================================
// REPORT
// =====================================================================
const byKind = {};
for (const s of scenes) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
const wordsAll = scenes.filter((s) => !["check", "try"].includes(s.kind)).map((s) => s._words);
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms, ${Object.keys(tables).length} tables, ${links.length} links`);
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
