// Verifies lessons/sd-04-design-patterns/walk.json (walkthrough v2, System Design block 04).
//   node lessons/sd-04-design-patterns/verify_walk.mjs
// Modelled on lessons/nlp-04-attention/verify_walk.mjs.
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal, including fly (the element moves to
//     the target's position) and push (stack chips); no overlap, nothing off the stage, text
//     fits its box; every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every number and every program output is recomputed: the folder sizes, the coffee
//     costs, Java's float/double printing, the discount program on the sample and check input,
//     the family counts, the verb table, the check answers and distractors, and the links;
// (c) text lint of spec §3–§4: no term before its Name-it scene, word budgets, marks,
//     scene order, the share of checks, highlights that never contain a check answer.
//     Code pills on the stage and `backticked` spans are identifiers, not prose: they are
//     exempt from the "term before Name-it" rule (class names such as Observer appear in
//     the instructor's code before the pattern is named).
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
  const r = parseWalk(raw, "sd-04-design-patterns");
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
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "System Design walks have no lesson.js: leave legacyStep out");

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
    const fit = fitTable(t, { reason: st.reason !== undefined });
    if (fit.mode === "fit") {
      if (fit.overflow) err(s.id, `table ${st.ref} overflows the stage`);
      if (fit.font < MIN_FONT) err(s.id, `table ${st.ref} fits only at ${fit.font} px (< ${MIN_FONT})`);
    }
    if (Array.from((st.reason ?? "").replace(/==|\+\+|!!|\*\*/g, "")).length * 12 > 940) err(s.id, "reason line too long");
    simulated++;
    continue;
  }
  if (st.kind !== "elements") continue;
  const home = Object.fromEntries(st.items.map((el) => [el.id, { x: el.x, y: el.y }]));
  const els = new Map(st.items.map((el) => [el.id, { ...el, visible: !el.hidden, chips: el.type === "stack" ? el.text.split(/\s+/).filter(Boolean) : null }]));
  const check = (label) => {
    const vis = [...els.values()].filter((e) => e.visible && e.type !== "slot");
    for (const e of vis) {
      const r = rect(e);
      if (r.x0 < 0 || r.x1 > 1000 || r.y0 < 0 || r.y1 > 600) err(s.id, `${label}: ${e.id} leaves the stage (${r.x0.toFixed(0)},${r.y0.toFixed(0)})–(${r.x1.toFixed(0)},${r.y1.toFixed(0)})`);
      const w = elSize(e.type, e.text, e.w).w;
      if (e.type !== "stack" && need(e) > w + 0.01) err(s.id, `${label}: text of ${e.id} ("${e.text}") is wider than its box ${w}`);
      if (e.type === "stack" && stackWidth(e.chips) > w) err(s.id, `${label}: stack ${e.id} chips outgrow w=${w}`);
    }
    // visible slots that are still empty count too
    const slots = [...els.values()].filter((e) => e.visible && e.type === "slot");
    const all = [...vis, ...slots];
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++)
        if (overlaps(rect(all[i]), rect(all[j]))) err(s.id, `${label}: ${all[i].id} overlaps ${all[j].id}`);
  };
  check("start");
  s.reveals.forEach((rv, ri) => {
    for (const m of rv.moves ?? []) {
      if (m.do === "appear") for (const id of m.ids) els.get(id).visible = true;
      if (m.do === "hide") for (const id of m.ids) els.get(id).visible = false;
      if (m.do === "set") els.get(m.id).text = m.text;
      if (m.do === "fly") {
        const e = els.get(m.id); const to = home[m.to];
        e.x = to.x; e.y = to.y; e.visible = true;
        const target = els.get(m.to);
        if (target.type === "slot") {
          target.visible = false;
          // a slot keeps its size: the element landing in it must fit
          const sw = elSize("slot", "", target.w).w;
          if (elSize(e.type, e.text, e.w).w > sw + 0.01 && target.w) warn(s.id, `${e.id} is wider than slot ${m.to}`);
        }
      }
      if (m.do === "push") els.get(m.stack).chips.push(m.text);
      if (m.do === "pop") els.get(m.stack).chips.splice(-(m.count ?? 1));
      if (m.do === "arrow" && (!els.get(m.from).visible || !els.get(m.to).visible)) err(s.id, `reveal ${ri + 1}: arrow ${m.from}→${m.to} touches a hidden element`);
      if (["group", "copy"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
    }
    // an element that flew off a slot frees that slot: the slot stays hidden (the engine hides it once filled)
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
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(...t.rows.flatMap((r) => [r.head, ...r.cells]), ...t.cols, s.stage.reason ?? ""); }
  for (const r of s.reveals) for (const m of r.moves ?? []) { if (m.do === "set") parts.push(m.text); if (m.do === "push") parts.push(m.text); if (m.do === "arrow" && m.label) parts.push(m.label); }
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);

// Java's printing of float/double values that are whole or short decimals: 90 → "90.0", 15.00 → "15.0".
const javaDouble = (x) => (Number.isInteger(x) ? `${x}.0` : String(x));

// --- Composite: the instructor's folder tree ---
const tree = { name: "root", kids: [{ name: "Pictures", kids: [{ name: "cat.png", size: 120 }, { name: "dog.png", size: 200 }] }, { name: "notes.txt", size: 5 }] };
const size = (n) => (n.kids ? n.kids.reduce((t, k) => t + size(k), 0) : n.size);
fact("composite", size(tree.kids[0]) === 320 && size(tree) === 325, "folder sizes");
shows("c05-build2", "120 + 200 = 320"); shows("c05-build2", "320 + 5 = 325"); shows("c05-build2", "Total: 325 KB");
for (const sid of ["c05-picture", "c05-build2"]) { shows(sid, "cat.png 120 KB"); shows(sid, "dog.png 200 KB"); shows(sid, "notes.txt 5 KB"); }

// --- Decorator: coffee costs ---
const cost = (chain) => chain.reduceRight((inner, add) => inner + add, 0); // [outer, ..., base]
fact("decorator", cost([20, 20, 50]) === 90, "Milk(Milk(Simple)) = 90");
shows("c07-build2", "50 + 20 = 70"); shows("c07-build2", "70 + 20 = 90"); shows("c07-build2", `c.cost() → ${javaDouble(90)}`);
fact("decorator", 2 ** 3 === 8, "3 extras → 8 combinations"); shows("c07-why", "2 × 2 × 2 = 8");
const k7 = sceneById["c07-check"].check;
fact("c07-check", k7.options[k7.answer] === javaDouble(cost([20, 10, 50])), "Milk(Sugar(Simple)) = 80.0");
fact("c07-check", k7.options[1] === javaDouble(50 + 20) && k7.options[2] === javaDouble(20 + 10) && k7.options[3] === javaDouble(20), "distractors 70/30/20");

// --- Observer: registration list and float printing ---
{
  const list = [];
  list.push("Phone"); list.push("TV");
  shows("c08-build2", "Phone: 24.5C"); shows("c08-build2", "TV: 24.5C");
  fact("c08-build2", JSON.stringify(list) === '["Phone","TV"]', "list order");
  list.splice(list.indexOf("Phone"), 1);
  const out = list.map((n) => `${n}: ${javaDouble(30)}C`);
  const k8 = sceneById["c08-check"].check;
  fact("c08-check", k8.options[k8.answer] === out.join(" then "), `observer check expects ${out}`);
}

// --- Strategy: Java prints 49.99 and 15.00 as doubles ---
shows("c09-build2", `Paid $${javaDouble(49.99)} with Credit Card`); shows("c09-build2", `Paid $${javaDouble(15.0)} with PayPal`);

// --- Template Method: the call order ---
{
  const run = (brew, extra) => ["Boiling water", brew, "Pouring into cup", extra];
  const tea = run("Steeping the tea bag", "Adding lemon");
  fact("c10-build2", tea.length === 4, "tea steps");
  for (const t of tea) shows("c10-build2", t);
  const coffee = run("Dripping coffee through filter", "Adding sugar and milk");
  const k10 = sceneById["c10-check"].check;
  fact("c10-check", k10.options[k10.answer] === coffee.join(", "), "coffee order");
}

// --- the discount program (demo coding), recomputed ---
const discount = (amount, type) => {
  switch (type) {
    case "PERCENTAGE": return String(Math.round(amount * 0.90)); // Java Math.round on positives = JS Math.round
    case "FLAT": return String(amount - 100);
    case "NONE": return String(amount);
    default: return "Invalid discount type";
  }
};
for (const r of tables.trace.rows) {
  const [amt, type] = r.head.split(" ");
  const out = discount(Number(amt), type);
  fact("trace", r.cells[2] === out, `${r.head} prints ${r.cells[2]}, expected ${out}`);
}
fact("trace", tables.trace.rows.map((r) => r.cells[2]).join("|") === "900|400|750|Invalid discount type", "demo sample output");
{
  const k = sceneById["c12-check"].check;
  const ins = ["DISCOUNT 999 PERCENTAGE", "DISCOUNT 50 FLAT", "DISCOUNT 300 flat"];
  for (const [i, line] of ins.entries()) shows("c12-check", line);
  const out = ins.map((l) => { const [, a, t] = l.split(" "); return discount(Number(a), t); });
  fact("c12-check", k.options[k.answer] === out.join(", "), `discount check expects ${out}`);
  fact("c12-check", 999 * 0.9 > 899 && 999 * 0.9 < 899.5, "999 × 0.9 rounds down");
  fact("c12-check", new Set(k.options).size === k.options.length, "options distinct");
}
shows("c12-build4", "1000 × 0.90");

// --- families and the verb table ---
const fam = { creational: ["Singleton", "Factory"], structural: ["Composite", "Decorator", "Adapter"], behavioural: ["Observer", "Strategy", "Template Method"] };
const all8 = Object.values(fam).flat();
fact("families", all8.length === 8 && fam.creational.length === 2 && fam.structural.length === 3 && fam.behavioural.length === 3, "2 + 3 + 3 = 8");
fact("c01-name", (allText(sceneById["c01-name"]).match(/2 patterns/g) ?? []).length === 1 && (allText(sceneById["c01-name"]).match(/3 patterns/g) ?? []).length === 2, "family counts on stage");
const verbPatterns = tables.verbs.rows.map((r) => r.cells[0]);
fact("verbs", JSON.stringify([...verbPatterns].sort()) === JSON.stringify([...all8].sort()), `verb table covers ${verbPatterns}`);
for (const c of walk.concepts) {
  const name = c.scenes.find((s) => s.kind === "name");
  if (!name) continue;
  for (const [f, list] of Object.entries(fam)) for (const p of list) {
    if (new RegExp(`\\*\\*${p}\\*\\*`).test(name.reveals.map((r) => r.text).join(" "))) {
      const t = allText(name);
      fact(name.id, t.includes(f) || (p === "Factory" && t.includes("creational")), `${p} named without its family ${f}`);
    }
  }
}

// --- check answers: the real past questions keep the instructor's key ---
const keyed = { "c02-check": 1, "c03-check": 1, "c06-check": 1, "c09-check": 2 }; // Demo Q10 B, Mid-sem Q13 B, Q10 B, Q12 C
for (const [sid, a] of Object.entries(keyed)) fact(sid, sceneById[sid].check.answer === a, "answer differs from the instructor's key");
const guideKey = { "c04-check": 1, "c05-check": 1, "c11-check": 2 }; // unkeyed portal questions, answers per Guide A.18–A.19
for (const [sid, a] of Object.entries(guideKey)) fact(sid, sceneById[sid].check.answer === a, "answer differs from the guide");
for (const s of scenes) if (s.check) fact(s.id, new Set(s.check.options).size === s.check.options.length, "duplicate options");

// --- links on the finish screen ---
{
  const L = walk.links ?? [];
  const pdfs = [
    { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
    { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
    { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
  ];
  fact("links", JSON.stringify(L.slice(0, 3)) === JSON.stringify(pdfs), "the three PDF links must come first, exactly as in walk-brief.md");
  const portal = L.slice(3);
  fact("links", portal.length >= 4 && portal.length <= 6, `${portal.length} portal links; 4–6 wanted`);
  for (const p of portal) {
    fact("links", /^https:\/\/my\.newtonschool\.co\/course\/te5l6ruv5mv7\/assignment\/[a-z0-9]{12}$/.test(p.href), `bad portal href ${p.href}`);
    fact("links", !p.href.includes("9tveazmnr4r1"), `live demo contest linked: ${p.label}`);
    fact("links", /^Open the assignment, scroll to Q\d+, click Attempt Now \(login needed\)$/.test(p.note ?? ""), `bad note for ${p.label}`);
    fact("links", /, Q\d+$/.test(p.label) && p.note.includes(`Q${p.label.match(/Q(\d+)$/)[1]},`), `label and note question numbers differ: ${p.label}`);
  }
  const last = scenes.filter((s) => s.kind === "recap").at(-1);
  const lt = last.reveals.map((r) => r.text).join(" ");
  for (const a of ["A.18", "A.19", "A.20"]) fact(last.id, lt.includes(a), `final recap does not name ${a}`);
  fact(last.id, /PDFs/.test(lt) && /portal/.test(lt) && /finish screen/.test(lt), "final recap must say the PDFs and portal problems are on the finish screen");
}

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = {
  "class": /\bclass(?:es)?\b/i, "object": /\bobjects?\b/i, "interface": /\binterfaces?\b/i, "abstract class": /\babstract class\b/i,
  "inheritance": /\binheritance\b/i, "composition": /\bcomposition\b/i, "static": /\bstatic\b/i, "thread": /\bthreads?\b/i, "OCP": /\bOCP\b/,
};
const TERMS = {
  "design pattern": /\bdesign patterns?\b/i,
  "Gang of Four": /\bGang of Four\b|\bGoF\b/,
  "creational": /\bcreational\b/i,
  "structural": /\bstructural\b/i,
  "behavioural": /\bbehaviou?ral\b/i,
  "Singleton": /\bsingletons?\b/i,
  "lazy initialisation": /\blazy\b/i,
  "eager initialisation": /\beager\b/i,
  "Factory": /\bfactor(?:y|ies)\b/i,
  "product": /\bproducts?\b/i,
  "Simple Factory": /\bsimple factor(?:y|ies)\b/i,
  "Factory Method": /\bfactory methods?\b/i,
  "Composite": /\bcomposites?\b/i,
  "component": /\bcomponents?\b/i,
  "leaf": /\bleaf\b/i,
  "Adapter": /\badapters?\b/i,
  "adaptee": /\badaptees?\b/i,
  "Decorator": /\bdecorators?\b/i,
  "Observer": /\bobservers?\b/i,
  "subject": /\bsubjects?\b/i,
  "Strategy": /\bstrateg(?:y|ies)\b/i,
  "context": /\bcontext\b/i,
  "Template Method": /\btemplate methods?\b/i,
  "Hollywood principle": /\bHollywood\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(PRIOR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
const noTicks = (t) => t.replace(/`[^`]*`/g, " ");
// prose of a scene for the term rule: everything except code pills and backticked spans
const proseText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [noTicks(r.text), r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.filter((e) => e.type !== "code").map((e) => e.text));
  if (s.stage.kind === "table") { const t = tables[s.stage.ref]; parts.push(...t.rows.flatMap((r) => [r.head, ...r.cells]), ...t.cols, s.stage.reason ?? ""); }
  for (const r of s.reveals) for (const m of r.moves ?? []) { if (m.do === "set") parts.push(m.text); if (m.do === "arrow" && m.label) parts.push(m.label); }
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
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
      const hit = proseText(s).match(g);
      if (hit) err(s.id, `uses "${hit[0]}" (term "${term}") before its Name-it scene ${at.scene}`);
    } else if (s.id === at.scene) {
      s.reveals.forEach((r, ri) => {
        const body = [noTicks(r.text), r.hinglish ?? ""].join("\n");
        const bolds = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        for (const m of body.matchAll(g)) {
          if (bolds.some(([a, z]) => m.index >= a && m.index < z)) continue;
          if (ri < at.reveal || (ri === at.reveal && m.index < at.index)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
        }
      });
      if (s.stage.kind === "elements") for (const e of s.stage.items) if (!e.hidden && e.type !== "code" && new RegExp(re.source, re.flags).test(e.text)) err(s.id, `initial stage element ${e.id} shows "${term}" before it is named`);
      if (new RegExp(re.source, re.flags).test(s.title) && !/^Name it/.test(s.title)) err(s.id, `title uses "${term}"`);
    }
  }
}

// every abbreviation spelled out at first use
const ABBR = { "GoF": /Gang of Four/, "OCP": /Open\/Closed Principle/, "ctor": /constructor \(ctor\)/ };
for (const [ab, full] of Object.entries(ABBR)) {
  const first = scenes.find((s) => new RegExp(`\\b${ab}\\b`).test(s.reveals.map((r) => r.text).join(" ") + (s.stage.kind === "elements" ? s.stage.items.map((e) => e.text).join(" ") : "")));
  if (first) fact(first.id, full.test(allText(first)), `"${ab}" first appears here without its full form`);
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
    for (const t of [...(s.check.options ?? []), s.check.prompt, s.check.why, ...Object.values(s.check.wrong ?? {})]) if (MARK_RE.test(t)) { MARK_RE.lastIndex = 0; err(s.id, `check text has markup: "${t.slice(0, 50)}"`); }
    MARK_RE.lastIndex = 0;
  }
  for (const r of s.reveals) for (const sent of plain(r.text).split(/(?<=[.!?])\s+/)) {
    const k = sent.split(/\s+/).filter(Boolean).length;
    if (k > 30) warn(s.id, `long sentence (${k} words): "${sent.slice(0, 60)}…"`);
  }
  if (!s.source) warn(s.id, "no source footnote");
}

const RANK = { why: 0, picture: 1, build: 2, name: 3, watchout: 4, try: 5, check: 6, exam: 7, recap: 0 };
for (const c of walk.concepts) {
  const kinds = c.scenes.map((s) => s.kind);
  const isRecap = kinds.includes("recap");
  for (let i = 1; i < kinds.length; i++) if (RANK[kinds[i]] < RANK[kinds[i - 1]]) err(c.id, `scene order ${kinds.join(" → ")}`);
  for (const k of isRecap ? ["recap", "exam"] : ["why", "build", "name", "exam"]) if (!kinds.includes(k)) err(c.id, `missing ${k} scene`);
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  // MCQ concepts (every pattern) need a watch-out and a check
  if (!isRecap && c.id !== "c01") for (const k of ["watchout", "check"]) if (!kinds.includes(k)) err(c.id, `missing ${k} scene`);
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
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms, ${Object.keys(tables).length} tables, ${walk.links.length} links`);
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
