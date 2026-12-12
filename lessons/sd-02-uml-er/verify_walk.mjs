// Verifies lessons/sd-02-uml-er/walk.json (walkthrough v2, System Design block 02).
//   node lessons/sd-02-uml-er/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (no overlap, nothing off the stage,
//     text fits its box), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) facts: every check is a real past question (each option found verbatim in the portal
//     file, the answer matching the instructor key or the guide key), the ER → tables mapping
//     is recomputed from a small ER model, the multiplicity labels sit at the right ends,
//     the six-line legend matches the guide, and the links field is the brief's;
// (c) text lint of spec §3–§4: no term before its Name-it scene, word budgets, marks,
//     scene order, the share of checks, full forms of abbreviations.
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
  const r = parseWalk(raw, "sd-02-uml-er");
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
if (scenes.length < 40 || scenes.length > 110) err("walk", `${scenes.length} scenes; 40–110 wanted`);
for (const s of scenes) if (s.legacyStep !== undefined) err(s.id, "SD walks have no lesson.js: leave legacyStep out");

const rect = (el) => {
  const { w, h } = elSize(el.type, el.text, el.w);
  return { x0: el.x - w / 2, x1: el.x + w / 2, y0: el.y - h / 2, y1: el.y + h / 2 };
};
// text width estimate, as in block 01's verifier
const need = (el) => {
  const n = Array.from(el.text).length;
  return { chip: n * 18 + 16, code: n * 18, box: n * 12 + 24, text: n * 12, label: n * 10.5, slot: n * 18 + 16 }[el.type] ?? 0;
};
const GAP = 2;
const overlaps = (a, b) => !(a.x1 + GAP <= b.x0 || b.x1 + GAP <= a.x0 || a.y1 + GAP <= b.y0 || b.y1 + GAP <= a.y0);

let simulated = 0;
const MIN_FONT = 24; // box px; at 1440 wide the stage is ~0.86 scale, so 24 → ~21 px body size
for (const s of scenes) {
  const st = s.stage;
  if (st.kind === "table") {
    const t = tables[st.ref];
    // widest text a cell ever shows: its data text or any `set` text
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
      if (["group", "fly", "copy", "push", "pop"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
    }
    check(`after reveal ${ri + 1}`);
  });
  simulated++;
}

// =====================================================================
// (b) FACTS
// =====================================================================
const portal = join(here, "..", "..", "sources", "system-design", "portal");
const norm = (s) => s.replace(/`/g, "").replace(/\s+/g, " ").trim();
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table" && s.stage.reason) parts.push(s.stage.reason);
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);

// --- every check is a real past question ---
// file, question number, and the key when the portal file has none (guide pr_mcq_lld.html A.10–A.13)
const REAL = {
  "c01-check": ["quiz-data-modeling-uml-class-diagram-revision.md", "Q2", 1],
  "c02-check": ["quiz-data-modeling-uml-class-diagram-revision.md", "Q1", 2],
  "c03-check": ["demo-contest-section1-quiz.md", "Q5"],
  "c04-check": ["mid-sem-quiz.md", "Q3"],
  "c05-check": ["quiz-data-modeling-uml-class-diagram-revision.md", "Q4", 0],
  "c06-check": ["mid-sem-quiz.md", "Q7"],
  "c07-check": ["quiz-uml-sequence-diagram-revision.md", "Q3", 1],
  "c08-check": ["quiz-uml-sequence-diagram-revision.md", "Q4", 1],
  "c09-check": ["mid-sem-quiz.md", "Q2"],
  "c10-check": ["demo-contest-section1-quiz.md", "Q6"],
  "c11-check": ["quiz-sdse-contest-1.md", "Q2"],
};
for (const s of scenes.filter((x) => x.check)) {
  const ref = REAL[s.id];
  if (!ref) { err(s.id, "check is not mapped to a real past question"); continue; }
  const [file, q, guideKey] = ref;
  const src = readFileSync(join(portal, file), "utf8");
  const start = src.indexOf(`\n${q}. `);
  const next = src.slice(start + 3).search(/\nQ\d+\. /);
  const block = start < 0 ? "" : src.slice(start, next < 0 ? undefined : start + 3 + next);
  fact(s.id, start >= 0, `${file} has no ${q}`);
  const lines = block.split("\n");
  let keyIdx = -1;
  s.check.options.forEach((o, i) => {
    const line = lines.find((l) => l.startsWith(`${"ABCD"[i]}. `));
    fact(s.id, line && norm(line.slice(3).replace(/\s*\[.*\]\s*$/, "")) === norm(o), `option ${"ABCD"[i]} "${o}" differs from ${file} ${q}: "${line}"`);
    if (line && /\[correct/.test(line)) keyIdx = i;
  });
  const key = keyIdx >= 0 ? keyIdx : guideKey;
  fact(s.id, key !== undefined, `no key for ${file} ${q}`);
  fact(s.id, s.check.answer === key, `answer ${s.check.answer} but the key is ${key}`);
  // the prompt keeps the question's own words (an image reference may be reworded)
  const words = norm(s.check.prompt).split(" ").filter((w) => w.length > 5);
  const hit = words.filter((w) => norm(block).includes(w)).length;
  fact(s.id, hit / words.length >= 0.9, `prompt is not the real question's wording (${hit}/${words.length} long words found)`);
}
const checkScenes = scenes.filter((s) => s.check).length;
const mcqConcepts = walk.concepts.filter((c) => c.id !== "c12" && c.id !== "c13");
fact("walk", mcqConcepts.every((c) => c.scenes.some((s) => s.kind === "check") && c.scenes.some((s) => s.kind === "watchout")), "every MCQ concept needs a watch-out and a real-question check");

// --- ER → tables, recomputed from the ER model of the guide's event-booking example ---
const ER = {
  entities: {
    Attendee: { key: ["attendeeId"], simple: ["dob"], composite: { name: ["first_name", "last_name"] }, derived: ["age"], multivalued: { phone: "Phone" } },
    Venue: { key: ["venueId"], simple: ["name", "city"] },
    Event: { key: ["eventId"], simple: ["title", "date"] },
    Seat: { weak: "Venue", partial: ["seatNo"], simple: ["row"] },
  },
  rels: [
    { name: "HELD AT", kind: "1:N", one: "Venue", many: "Event" },
    { name: "BOOKS", kind: "M:N", a: "Attendee", b: "Event", table: "Booking", attrs: ["bookingDate", "numTickets"] },
    { name: "HAS", kind: "identifying", owner: "Venue", weak: "Seat" },
  ],
};
const want = {};
for (const [name, e] of Object.entries(ER.entities)) {
  const pk = e.weak ? [...ER.entities[e.weak].key, ...e.partial] : [...e.key];
  const other = [...Object.values(e.composite ?? {}).flat(), ...(e.simple ?? [])];
  want[name] = { pk, other, fk: e.weak ? [...ER.entities[e.weak].key] : [] };
  for (const [attr, tname] of Object.entries(e.multivalued ?? {})) want[tname] = { pk: [...e.key, attr], other: [], fk: [...e.key] };
}
for (const r of ER.rels) {
  if (r.kind === "1:N") want[r.many].fk.push(...ER.entities[r.one].key);
  if (r.kind === "M:N") {
    const keys = [...ER.entities[r.a].key, ...ER.entities[r.b].key];
    want[r.table] = { pk: keys, other: [...r.attrs], fk: [...keys] };
  }
}
const list = (cell) => (cell === "—" ? [] : cell.split(/[,\n]/).map((x) => x.trim()).filter(Boolean));
const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
const sch = tables.schema;
fact("schema", sameSet(sch.rows.map((r) => r.head), Object.keys(want)), `tables ${sch.rows.map((r) => r.head)} vs ${Object.keys(want)}`);
for (const r of sch.rows) {
  const w = want[r.head];
  if (!w) continue;
  const [pk, other, fk] = r.cells.map(list);
  fact("schema", sameSet(pk, w.pk), `${r.head} PK ${pk} ≠ ${w.pk}`);
  fact("schema", sameSet(other.map((c) => c.replace(/,$/, "")), w.other), `${r.head} columns ${other} ≠ ${w.other}`);
  fact("schema", sameSet(fk, w.fk), `${r.head} FK ${fk} ≠ ${w.fk}`);
  // derived attributes are never columns
  fact("schema", ![...pk, ...other, ...fk].includes("age"), `${r.head} stores the derived age`);
}
// the 1:N foreign key lives on the N side (Event), never on Venue
fact("schema", list(sch.rows.find((r) => r.head === "Venue").cells[2]).length === 0, "Venue must carry no FK");

// --- the six-line legend matches the guide ---
const RELS = {
  generalization: ["solid", "△", "extends"], realization: ["dashed", "△", "implements"],
  composition: ["filled ◆", "", "dies"], aggregation: ["hollow ◇", "", "survives"],
  association: ["plain", "", "knows"], dependency: ["dashed arrow", "", "uses"],
};
for (const [head, [a, b, c]] of Object.entries(RELS)) {
  const r = tables.rels.rows.find((x) => x.head === head);
  fact("rels", r && r.cells[0].includes(a) && r.cells[0].includes(b) && r.cells[1].includes(c), `legend row ${head}`);
}

// --- multiplicity: each count sits beside the class it counts (c05-build) ---
{
  const items = Object.fromEntries(sceneById["c05-build"].stage.items.map((e) => [e.id, e]));
  const near = (chipId, boxId) => Math.abs(items[chipId].x - items[boxId].x) < Math.abs(items[chipId].x - items[boxId === "b" ? "g" : "b"].x);
  fact("c05-build", items.nb.text === "0..*" && near("nb", "b"), "0..* must sit beside Booking");
  fact("c05-build", items.ng.text === "1" && near("ng", "g"), "1 must sit beside Guest");
  const w = Object.fromEntries(sceneById["c05-watch"].stage.items.map((e) => [e.id, e]));
  fact("c05-watch", w.r2.text === "*" && w.r2.x > 500 && w.r1.text === "1" && w.r1.x < 500, "fixed labels: * at Order, 1 at Customer");
}
// --- the diamonds and triangles sit at the right ends in every build ---
const conn = (sid, id) => sceneById[sid].stage.items.find((e) => e.id === id).text;
fact("c03-build", conn("c03-build", "hc").startsWith("◆") && conn("c03-build", "tc").startsWith("◇"), "diamonds at the whole (left box)");
fact("c02-build", conn("c02-build", "pc").endsWith("▷") && conn("c02-build", "rc").endsWith("▷") && conn("c02-build", "rc").startsWith("┄"), "triangles at the parent (right box)");
fact("c03-watch", conn("c03-watch", "gc").startsWith("◇"), "hollow diamond at the Order end (the whole)");
fact("c08-build", conn("c08-build", "inc").endsWith(">") && conn("c08-build", "ext").startsWith("<"), "include base → included (left to right), extend Pay Fine → Return Book (right to left)");

// --- the links field is exactly the brief's ---
const LINKS = [
  ["Practice Bank PDF", "/pdf/SESD_Practice_Bank.pdf"], ["Coding Guide PDF", "/pdf/SESD_Coding_Guide.pdf"], ["Syllabus & Exam Guide PDF", "/pdf/SESD_Syllabus_Exam_Guide.pdf"],
];
fact("links", JSON.stringify((walk.links ?? []).map((l) => [l.label, l.href])) === JSON.stringify(LINKS) && walk.links.every((l) => l.note), "links field");
const lastRecap = scenes.filter((s) => s.kind === "recap").at(-1);
fact(lastRecap.id, /PDF/.test(allText(lastRecap)) && /finish screen/.test(allText(lastRecap)) && /A\.10/.test(allText(lastRecap)) && /A\.13/.test(allText(lastRecap)), "final recap must mention the PDFs on the finish screen and A.10–A.13");
fact("walk", scenes.at(-1).kind === "exam" && scenes.at(-2).kind === "recap", "walk ends with a recap and an exam card");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
const PRIOR = {
  "LLD": /\bLLD\b/, "attribute": /\battributes?\b/i, "interface": /\binterfaces?\b/i,
  "abstract class": /\babstract class(?:es)?\b/i, "primary key": /\bprimary keys?\b|\bPK\b/,
};
const TERMS = {
  "UML": /\bUML\b/,
  "class diagram": /\bclass[- ]diagrams?\b/i,
  "compartment": /\bcompartments?\b/i,
  "visibility": /\bvisibility\b/i,
  "generalization": /\bgeneraliz\w*/i,
  "realization": /\brealiz\w*/i,
  "composition": /\bcomposition\b/i,
  "aggregation": /\baggregation\b/i,
  "association": /\bassociations?\b/i,
  "dependency": /\bdependenc(?:y|ies)\b/i,
  "multiplicity": /\bmultiplicit\w*/i,
  "sequence diagram": /\bsequence(?: diagrams?)?\b/i,
  "lifeline": /\blifelines?\b/i,
  "activation bar": /\bactivation bars?\b/i,
  "synchronous message": /\bsync(?:hronous)?\b/i,
  "asynchronous message": /\basync(?:hronous)?\b/i,
  "return message": /\breturn messages?\b/i,
  "self message": /\bself[- ]messages?\b/i,
  "combined fragment": /\bfragments?\b/i,
  "use case diagram": /\buse[- ]cases?\b/i,
  "actor": /\bactors?\b/i,
  "system boundary": /\bsystem boundary\b|\bboundary\b/i,
  "«include»": /«include»/,
  "«extend»": /«extend»/,
  "ER diagram": /\bER\b/,
  "Chen notation": /\bChen\b/,
  "entity": /\bentit(?:y|ies)\b/i,
  "weak entity": /\bweak entit(?:y|ies)\b/i,
  "identifying relationship": /\bidentifying\b/i,
  "partial key": /\bpartial keys?\b/i,
  "multivalued attribute": /\bmulti-?valued\b/i,
  "derived attribute": /\bderived\b/i,
  "composite attribute": /\bcomposite attributes?\b/i,
  "cardinality": /\bcardinalit\w*/i,
  "total participation": /\btotal participation\b/i,
  "foreign key": /\bforeign keys?\b|\bFK\b/,
  "junction table": /\bjunction\b/i,
  "first normal form": /\bfirst normal form\b|\b1NF\b/,
  "structural diagram": /\bstructural\b/i,
  "behavioural diagram": /\bbehaviou?ral\b/i,
};
// every abbreviation is spelled out at its first use
const FULL = { "LLD": "Low-Level Design", "UML": "Unified Modeling Language", "ER": "Entity–Relationship", "PK": "primary key", "FK": "foreign key", "1NF": "first normal form" };
for (const [abbr, full] of Object.entries(FULL)) {
  const first = scenes.find((s) => new RegExp(`\\b${abbr}\\b`).test(allText(s)));
  if (first && !allText(first).toLowerCase().includes(full.toLowerCase())) err(first.id, `first use of ${abbr} without its full form "${full}"`);
}
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(PRIOR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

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
  } else if (s.kind === "recap") {
    if (n < 40 || n > 90) err(s.id, `${n} words; recap allows 40–90`);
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
    // the answer may not be on the stage at all
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(ans)) err(s.id, `stage element ${e.id} highlights the answer`);
  }
  if (s.check) {
    // options, why and wrong reasons render as rich text: no stray markup such as a matrix's [[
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
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms checked for use before naming`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
