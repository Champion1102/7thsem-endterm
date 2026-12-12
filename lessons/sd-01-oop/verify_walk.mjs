// Verifies lessons/sd-01-oop/walk.json (walkthrough v2, System Design block 01, LLD 1 · OOP).
//   node lessons/sd-01-oop/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (no overlap, nothing off the stage,
//     text fits its box), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every Java output is recomputed with a tiny model of Java's rules (overload choice at
//     compile time from the reference type, dynamic dispatch on the object, fields/static on the
//     reference type, creation order, string pool, byte overflow, defaults, access levels), and
//     the walk's scenes and check answers are compared with it;
// (c) text lint of spec §3–§4: no term before its Name-it scene (prose and non-code stage
//     labels; Java code elements and table cells are code, so exempt), abbreviations spelled out
//     at first use, word budgets, marks, scene order, the share of checks, the links field.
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
  const r = parseWalk(raw, "sd-01-oop");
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

// links field (walk-brief.md)
const LINKS = [
  ["Practice Bank PDF", "/pdf/SESD_Practice_Bank.pdf"],
  ["Coding Guide PDF", "/pdf/SESD_Coding_Guide.pdf"],
  ["Syllabus & Exam Guide PDF", "/pdf/SESD_Syllabus_Exam_Guide.pdf"],
];
fact("links", JSON.stringify((walk.links ?? []).map((l) => [l.label, l.href])) === JSON.stringify(LINKS) && walk.links.every((l) => l.note), "links field differs from walk-brief.md");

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
    const known = new Set([...t.rows.flatMap((r) => [r.head, ...t.cols.map((c) => `${r.head}:${c}`)]), ...t.cols.map((c) => `col:${c}`), "reason"]);
    for (const r of s.reveals) for (const m of r.moves ?? []) for (const id of m.ids ?? [m.id].filter(Boolean)) if (!known.has(id)) err(s.id, `move names "${id}", not a cell of table ${st.ref}`);
    const fit = fitTable(t, { reason: st.reason !== undefined });
    if (fit.mode === "fit") {
      if (fit.overflow) err(s.id, `table ${st.ref} overflows the stage`);
      if (fit.font < MIN_FONT) err(s.id, `table ${st.ref} fits only at ${fit.font} px (< ${MIN_FONT})`);
    }
    if (Array.from(st.reason ?? "").length * 12 > 940) err(s.id, `reason line too long`);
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
      if (["mark", "trace", "tone", "dim"].includes(m.do)) for (const id of m.ids ?? m.path) if (!els.get(id).visible) err(s.id, `reveal ${ri + 1}: ${m.do} on hidden ${id}`);
      if (["group", "fly", "copy", "push", "pop"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
    }
    check(`after reveal ${ri + 1}`);
  });
  simulated++;
}

// =====================================================================
// (b) FACTS: a tiny model of Java
// =====================================================================
// Class table: parent, fields {name: init}, methods {"name(ParamType)": {body, static, private}}, ctors.
// compileCall(prog, refType, name, argTypes) → the chosen signature or null (compile error):
//   search the reference type and its parents; prefer an exact parameter match, then a widening
//   / subtype match (Java's overload resolution, simplified to one parameter).
// runCall(prog, objType, sig, refType) → the body that runs: static/private → from the reference
//   type's chain; otherwise the first class from the OBJECT type upward that defines sig.
const chain = (prog, c) => { const out = []; while (c) { out.push(c); c = prog[c]?.parent ?? (c === "Object" ? null : "Object"); } return out; };
const isSub = (prog, a, b) => a === b || chain(prog, a).includes(b);
const WIDEN = { int: ["long", "float", "double"], long: ["float", "double"], float: ["double"] };
const fits = (prog, arg, param) => arg === param || (WIDEN[arg] ?? []).includes(param) || (prog[arg] && isSub(prog, arg, param));
function compileCall(prog, refType, name, args) {
  const cands = [];
  for (const c of chain(prog, refType)) for (const sig of Object.keys(prog[c]?.methods ?? {})) {
    const m = sig.match(/^(\w+)\((\w*)\)$/);
    if (m[1] !== name) continue;
    const params = m[2] ? [m[2]] : [];
    if (params.length !== args.length) continue;
    if (params.every((p, i) => fits(prog, args[i], p))) cands.push({ sig, exact: params.every((p, i) => p === args[i]), cls: c });
  }
  if (!cands.length) return null;
  return (cands.find((x) => x.exact) ?? cands[0]).sig;
}
function runCall(prog, objType, sig, refType) {
  const def = chain(prog, refType).map((c) => prog[c]?.methods?.[sig]).find(Boolean);
  if (def.static || def.private) return def.body;
  return chain(prog, objType).map((c) => prog[c]?.methods?.[sig]).find(Boolean).body;
}
const call = (prog, refType, objType, name, args = []) => {
  const sig = compileCall(prog, refType, name, args);
  return sig ? runCall(prog, objType, sig, refType) : "compile error";
};
const fieldOf = (prog, refType, f) => chain(prog, refType).map((c) => prog[c]?.fields?.[f]).find((v) => v !== undefined);

// Mid-sem Q19 / A.1
const zoo = {
  Animal: { methods: { "sound()": { body: "Animal sound" } } },
  Dog: { parent: "Animal", methods: { "sound()": { body: "Bark" }, "wagTail()": { body: "Wagging tail" } } },
};
fact("Q19", call(zoo, "Animal", "Dog", "sound") === "Bark", "a.sound() should print Bark");
fact("Q19", call(zoo, "Animal", "Dog", "wagTail") === "compile error", "a.wagTail() should not compile");
fact("Q19", call(zoo, "Dog", "Dog", "wagTail") === "Wagging tail", "((Dog) a).wagTail() should run");
// Mid-sem Q20
const q20 = {
  Animal: { methods: { "sound()": { body: "Animal" }, "sound(Animal)": { body: "Animal-Arg" } } },
  Dog: { parent: "Animal", methods: { "sound()": { body: "Dog" }, "sound(Animal)": { body: "Dog-Arg" } } },
};
const q20out = [call(q20, "Animal", "Dog", "sound"), call(q20, "Animal", "Dog", "sound", ["Dog"]), call(q20, "Dog", "Dog", "sound", ["Animal"])];
fact("Q20", q20out.join(" / ") === "Dog / Dog-Arg / Dog-Arg", `Q20 model gives ${q20out.join(" / ")}`);
fact("Q20", compileCall(q20, "Animal", "sound", ["Dog"]) === "sound(Animal)", "a.sound(d) picks sound(Animal)");
// Overloading: print(10)
const printer = { Printer: { methods: { "print(int)": { body: "int: 10" }, "print(double)": { body: "double: 10.0" }, "print(String)": { body: "String: 10" } } } };
fact("print10", call(printer, "Printer", "Printer", "print", ["int"]) === "int: 10", "print(10) → int: 10");
const speak = { A: { methods: { "speak()": { body: "none" }, "speak(String)": { body: "mood" }, "speak(int)": { body: "times" } } } };
fact("speak3", compileCall(speak, "A", "speak", ["int"]) === "speak(int)", "speak(3) → speak(int)");
// Contest 1 Q1: greet() in A calls name(); B overrides name()
const greet = { A: { methods: { "greet()": { body: "Hello, ${name}" }, "name()": { body: "A" } } }, B: { parent: "A", methods: { "name()": { body: "B" } } } };
const greetOut = call(greet, "B", "B", "greet").replace("${name}", call(greet, "A", "B", "name"));
fact("C1Q1", greetOut === "Hello, B", `greet → ${greetOut}`);
// Demo Q3 and the Payment drill
const pay = { Payment: { methods: { "process()": { body: "Generic Payment" } } }, UPI: { parent: "Payment", methods: { "process()": { body: "UPI Payment" }, "verify()": { body: "UPI Verified" } } }, CreditCard: { parent: "Payment", methods: { "process()": { body: "Card Payment" } } } };
fact("DemoQ3", call(pay, "Payment", "UPI", "process") === "UPI Payment" && call(pay, "Payment", "CreditCard", "process") === "Card Payment", "object type decides");
// Inherited, not overridden
const cat = { Animal: { methods: { "speak()": { body: "..." } } }, Dog: { parent: "Animal", methods: { "speak()": { body: "barks" } } }, Cat: { parent: "Animal", methods: {} } };
fact("speak", call(cat, "Cat", "Cat", "speak") === "..." && call(cat, "Dog", "Dog", "speak") === "barks", "Cat uses Animal's speak");
// Fields and static methods use the reference type
const pc = { P: { fields: { n: "P" } }, C: { parent: "P", fields: { n: "C" } } };
fact("field", fieldOf(pc, "P", "n") === "P", "o.n → P");
const st = { A: { methods: { "who()": { body: "A", static: true }, "hi()": { body: "A", static: true } } }, B: { parent: "A", methods: { "who()": { body: "B", static: true }, "hi()": { body: "B", static: true } } } };
fact("static", call(st, "A", "B", "who") === "A" && call(st, "A", "B", "hi") === "A", "static → reference type");
// Object o = "hello"
const obj = { Object: { parent: null, methods: {} }, String: { parent: "Object", methods: { "length()": { body: "5" } } } };
fact("cast", call(obj, "Object", "String", "length") === "compile error" && call(obj, "String", "String", "length") === String("hello".length), "o.length() vs cast");
// Mid-sem Q14: Child extends Base implements Greeter; Base.hello() satisfies it
const q14 = { Greeter: { methods: { "hello()": { body: null, abstract: true } } }, Base: { methods: { "hello()": { body: "abstract" } } }, Child: { parent: "Base", methods: {} } };
fact("Q14", call(q14, "Child", "Child", "hello") === "abstract", "Q14 prints abstract");

// Creation order (re-exam Q19): defaults → parent constructor (dispatch on object) → initialisers → child body.
function newDerived() {
  const out = [];
  const o = { x: 0 }; // step 1: defaults
  const initVersions = { Base: () => out.push("Base init"), Derived: () => out.push("Derived init x=" + o.x) };
  initVersions.Derived(); // step 2: Base() calls init(); object type Derived wins
  o.x = 10; // step 3: field initialiser
  return { out, x: o.x };
}
fact("Q19re", newDerived().out.join() === "Derived init x=0", "Derived init x=0");
// Constructor order P then C, and the implicit super() rule
const ctorOrder = (cls, prog) => chain(prog, cls).filter((c) => c !== "Object").reverse();
fact("ctor", ctorOrder("C", { P: {}, C: { parent: "P" } }).join("") === "PC", "P then C");
const implicitSuperOk = (parentCtors) => parentCtors.includes("()");
fact("C1Q5", implicitSuperOk(["(String)"]) === false, "Animal(String) only → compile error");

// String pool: literals and compile-time constants are interned; new String and variable joins are new.
function strings() {
  const pool = new Map();
  let nextId = 1;
  const lit = (t) => { if (!pool.has(t)) pool.set(t, { id: nextId++, t }); return pool.get(t); };
  const fresh = (t) => ({ id: nextId++, t });
  const s1 = lit("Hello"), s2 = fresh("Hello");
  const a = lit("Java"), b = lit("Ja" + "va"), c = lit("Ja"), d = fresh(c.t + "va");
  const h = lit("Hi"), hb = lit("H" + "i"), hc = lit("H"), hd = fresh(hc.t + "i");
  const x = lit("hello"), y = lit("hello");
  return {
    q1: [s1 === s2, s1.t === s2.t], q8: [a === b, a === d], hi: [h === hb, h === hd, h.t === hd.t], xy: x === y,
  };
}
const S = strings();
fact("Q1", S.q1.join(", ") === "false, true", "Mid-sem Q1 → false, true");
fact("Q8", S.q8.join(", ") === "true, false", "re-exam Q8 → true, false");
fact("Hi", S.hi.join(", ") === "true, false, true", "Hi example");
fact("xy", S.xy === true, "two hello literals share one object");
// Shared reference (Demo Q1, c01-build2)
{
  const coach = { strategy: "defensive" };
  const barcelona = { coach }, realMadrid = { coach };
  barcelona.coach.strategy = "attacking";
  fact("DemoQ1", realMadrid.coach.strategy === "attacking", "shared coach");
  const car1 = { color: "red" }; const a = car1; const c = a; c.color = "green";
  fact("cars", a.color === "green", "c = a then c.color = green");
}
// byte overflow
{ const b = new Int8Array([127]); b[0]++; fact("byte", b[0] === -128, `byte 127 + 1 = ${b[0]}`); }
// Field defaults (table "defaults")
const DEF = { "int, long": "0", double: "0.0", boolean: "false", char: "'\\u0000'", "String, any object": "null" };
for (const r of tables.defaults.rows) fact("defaults", DEF[r.head] === r.cells[0], `default of ${r.head} shows ${r.cells[0]}`);
// Access levels (table "access"): level k opens the first k columns
const LEVEL = { private: 1, "no word": 2, protected: 3, public: 4 };
for (const r of tables.access.rows) r.cells.forEach((c, i) => fact("access", c === (i < LEVEL[r.head] ? "yes" : "no"), `${r.head}:${tables.access.cols[i]} shows ${c}`));

// The walk shows what the model computed
const allText = (s) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (s.stage.kind === "elements") parts.push(...s.stage.items.map((e) => e.text));
  if (s.stage.kind === "table" && s.stage.reason) parts.push(s.stage.reason);
  for (const r of s.reveals) for (const m of r.moves ?? []) if (m.do === "set") parts.push(m.text);
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return parts.join("\n");
};
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const answerIs = (sid, expected) => { const k = sceneById[sid].check; fact(sid, k.options[k.answer] === expected, `answer is "${k.options[k.answer]}", model says "${expected}"`); };

shows("c01-build2", "green"); answerIs("c01-check", "attacking");
shows("c02-build1", "0"); shows("c02-build3", "−128"); shows("c02-build3", "print(b); // -128"); answerIs("c02-check", DEF["int, long"]);
shows("c02-build2", "compile error");
shows("c03-build1", "s1 == s2 → false"); shows("c03-build1", "s1.equals(s2) → true");
shows("c03-build2", "a == b → true"); shows("c03-build2", "a == d → false");
answerIs("c03-check", S.q8.join(", "));
shows("c03-watch", "false, true");
shows("c04-build2", "new Dog().speak() → barks"); shows("c04-build2", "new Cat().speak() → ...");
answerIs("c04-check", "Compilation fails");
shows("c07-build1", "Bark"); shows("c07-build2", "compile-time error"); shows("c07-build3", greetOut);
shows("c07-watch", "// UPI Payment"); shows("c07-watch", "// Card Payment");
answerIs("c07-check", "It causes a compile-time error because wagTail() is not defined in Animal");
shows("c08-build1", "int: 10"); shows("c08-build1", "speak(3) → speak(int times)");
shows("c08-build2", "a.sound() → sound() → Dog"); shows("c08-build2", "a.sound(d) → sound(Animal) → Dog-Arg"); shows("c08-build2", "d.sound(a) → sound(Animal) → Dog-Arg");
shows("c08-build2", q20out.join(", "));
shows("c09-build1", "P"); shows("c09-build2", "prints `A`"); answerIs("c09-check", call(st, "A", "B", "who"));
shows("c09-build3", "Line 2 → 5");
shows("c10-build1", "prints: Derived init x=0"); answerIs("c10-check", newDerived().out[0]);
shows("c11-build3", "abstract");
answerIs("c11-check", "A protected instance method");
answerIs("c12-check", "Engine is a Car");
shows("c13-exam", "Dog / Dog-Arg / Dog-Arg"); shows("c13-exam", "false, true");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
// Abbreviations: the first use in prose must carry the full form nearby.
const ABBR = {
  OOP: "Object-Oriented Programming", LLD: "Low-Level Design", OS: "operating system", IMEI: "International Mobile Equipment Identity",
  ATM: "automated teller machine", PIN: "personal identification number", UPI: "Unified Payments Interface", SQL: "Structured Query Language",
  MCQ: "multiple-choice question", JVM: "Java Virtual Machine", JRE: "Java Runtime Environment", JDK: "Java Development Kit",
};
const FULL = Object.values(ABBR);
const stripFull = (t) => FULL.reduce((a, f) => a.split(f).join(" "), t);
// Prior terms the learners know; exempt from the Name-it rule but kept in the glossary.
const PRIOR = {};
const TERMS = {
  "class": /\bclass(?:es)?\b/i, "object": /\bobjects?\b/i, "field": /\bfields?\b/i, "method": /\bmethods?\b/i, "constructor": /\bconstructors?\b/i,
  "reference": /\breferences?\b/i, "state": /\bstates?\b/i, "behaviour": /\bbehaviou?rs?\b/i, "identity": /\bidentit(?:y|ies)\b/i,
  "default value": /\bdefault values?\b/i, "local variable": /\blocal variables?\b/i,
  "bytecode": /\bbytecode\b/i, "JVM": /\bJVMs?\b/, "JRE": /\bJRE\b/, "JDK": /\bJDK\b/, "overflow": /\boverflows?\b/i,
  "string pool": /\bstring pool\b/i, "compile-time constant": /\bcompile-time constants?\b/i,
  "inheritance": /\binherit\w*/i, "is-a": /\bis-a\b/i, "subclass": /\bsub-?class(?:es)?\b/i, "superclass": /\bsuper-?class(?:es)?\b/i,
  "overriding": /\boverrid\w*/i, "constructor chaining": /\bconstructor chaining\b/i,
  "encapsulation": /\bencapsulat\w*/i, "invariant": /\binvariants?\b/i, "getter": /\bgetters?\b/i, "setter": /\bsetters?\b/i,
  "access modifier": /\baccess modifiers?\b/i, "private": /\bprivate\b/i, "package-private": /\bpackage-private\b/i,
  "protected": /\bprotected\b/i, "public": /\bpublic\b/i, "static": /\bstatic\b/i, "final": /\bfinal\b/i,
  "abstraction": /\babstraction\b/i, "interface": /\binterfaces?\b/i, "abstract class": /\babstract class(?:es)?\b/i, "abstract method": /\babstract methods?\b/i,
  "reference type": /\breference types?\b/i, "object type": /\bobject types?\b/i, "dynamic dispatch": /\bdynamic (?:method )?dispatch\b/i,
  "polymorphism": /\bpolymorph\w*/i, "cast": /\bcast(?:s|ing)?\b/i,
  "overloading": /\boverload\w*/i, "signature": /\bsignatures?\b/i, "compile-time polymorphism": /\b(?:compile-time|static) polymorphism\b/i,
  "method hiding": /\bmethod hiding\b/i, "field initialiser": /\binitiali[sz]ers?\b/i, "default method": /\bdefault methods?\b/i,
  "composition": /\bcomposition\b/i, "has-a": /\bhas-a\b/i, "coupling": /\bcoupl\w*/i, "fragile base class": /\bfragile base class\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR[k] && !ABBR[k]) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...Object.keys(ABBR)]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const noCode = (t) => t.replace(/`[^`]*`/g, " ");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const order = Object.fromEntries(scenes.map((s, i) => [s.id, i]));
// Prose of a scene, as the lint reads it: code spans and abbreviation full forms removed.
const prose = (s, { stage = true } = {}) => {
  const parts = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""])];
  if (stage && s.stage.kind === "elements") parts.push(...s.stage.items.filter((e) => e.type !== "code").map((e) => e.text));
  if (s.check) parts.push(s.check.prompt, ...(s.check.options ?? []), s.check.why, ...Object.values(s.check.wrong ?? {}));
  return stripFull(noCode(parts.join("\n")));
};
const termOf = (b) => {
  const l = b.toLowerCase();
  return Object.keys(TERMS).find((k) => k.toLowerCase() === l || k.toLowerCase() === l.replace(/(es|s)$/, "") || k.toLowerCase() === l.replace(/s$/, ""));
};

const namedAt = Object.create(null);
for (const s of scenes) s.reveals.forEach((r, ri) => {
  for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
    const term = termOf(m[1]);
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
      const hit = prose(s).match(g);
      if (hit) err(s.id, `uses "${hit[0]}" (term "${term}") before its Name-it scene ${at.scene}`);
    } else if (s.id === at.scene) {
      s.reveals.forEach((r, ri) => {
        const body = stripFull(noCode([r.text, r.hinglish ?? ""].join("\n")));
        const bolds = [...body.matchAll(/\*\*(.+?)\*\*/g)].map((b) => [b.index, b.index + b[0].length]);
        const atIdx = ri === at.reveal ? [...body.matchAll(/\*\*(.+?)\*\*/g)].find((b) => termOf(b[1]) === term)?.index ?? 0 : 0;
        for (const m of body.matchAll(g)) {
          if (bolds.some(([a, z]) => m.index >= a && m.index < z)) continue;
          if (ri < at.reveal || (ri === at.reveal && m.index < atIdx)) err(s.id, `reveal ${ri + 1} uses "${m[0]}" before bolding "${term}"`);
        }
      });
      if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.type !== "code" && !e.hidden && new RegExp(re.source, re.flags.replace("g", "")).test(stripFull(e.text))) err(s.id, `initial stage element ${e.id} shows "${term}" before it is named`);
      if (new RegExp(re.source, re.flags.replace("g", "")).test(s.title) && !/^Name it/.test(s.title)) err(s.id, `title uses "${term}"`);
    }
  }
}

// abbreviations: first prose use must have the full form within 80 characters
{
  const seen = new Set();
  for (const s of scenes) {
    const t = [s.title, ...s.reveals.flatMap((r) => [r.text, r.hinglish ?? ""]), ...(s.check ? [s.check.prompt, ...(s.check.options ?? []), s.check.why] : [])].join("\n");
    for (const [ab, full] of Object.entries(ABBR)) {
      if (seen.has(ab)) continue;
      const m = new RegExp(`\\b${ab}s?\\b`).exec(t);
      if (!m) continue;
      seen.add(ab);
      if (!t.toLowerCase().includes(full.toLowerCase())) err(s.id, `first scene using ${ab} does not spell out "${full}"`);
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
    if (!/Q\d+/.test(s.source ?? "")) err(s.id, "a check must be a real past question (source with Q number)");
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
  if (!isRecap && !kinds.includes("watchout")) warn(c.id, "no watch-out scene");
  if (!isRecap && !kinds.includes("check")) warn(c.id, "no check scene");
  if (kinds.filter((k) => k === "check").length > 1) err(c.id, "more than one check");
  if (kinds.at(-1) !== "exam") err(c.id, "a concept ends with its exam line");
  const hing = c.scenes.flatMap((s) => s.reveals.filter((r) => r.hinglish)).length;
  if (!isRecap && hing === 0) err(c.id, "no Hinglish cue");
  if (hing > 2) warn(c.id, `${hing} Hinglish cues`);
  for (const s of c.scenes) for (const r of s.reveals) if (r.hinglish && !r.hinglish.startsWith("Yaad rakho")) warn(s.id, "Hinglish cue without 'Yaad rakho'");
}
const share = interactive / scenes.length;
if (share > 0.22) err("walk", `checks + try-its are ${(share * 100).toFixed(1)}%; max 22%`);
// The final recap mentions the PDFs on the finish screen and this block's patterns A.1–A.9.
{
  const recaps = scenes.filter((s) => s.kind === "recap");
  const last = recaps.at(-1);
  const t = last.reveals.map((r) => r.text).join(" ");
  fact(last.id, /PDF/.test(t) && /finish screen/.test(t) && /A\.1\b/.test(t) && /A\.9\b/.test(t), "final recap must mention the PDFs on the finish screen and A.1 to A.9");
}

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
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms checked for use before naming, ${Object.keys(ABBR).length} abbreviations`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
