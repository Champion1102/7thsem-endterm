// Verifies lessons/sd-16-lld-coding/walk.json (walkthrough v2, System Design block 16).
//   node lessons/sd-16-lld-coding/verify_walk.mjs
// (a) the real zod schema and cross-reference checks (web/lib/walk/schema.ts), then layout:
//     every elements stage is simulated reveal by reveal (no overlap, nothing off the stage,
//     text fits its box), and every table stage is fitted with the engine's fitTable at >= 24 px;
// (b) every fact recomputed: the three demo problems and Payment are re-run in JavaScript with
//     Java's semantics (Math.round, int division, %.2f) AND the Python solutions are run with
//     python3 on the sample inputs; the rounding tables, the check answers and their distractors;
//     Java listings have balanced braces; the walk's links point at the right assignments;
// (c) text lint of spec §3–§4: no term before its Name-it scene, word budgets, marks, scene
//     order, the share of checks, and every abbreviation spelled out at its first use.
// Exit code 1 on any error. Warnings do not fail.

import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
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
  const r = parseWalk(raw, "sd-16-lld-coding");
  walk = r.walk;
  for (const w of r.lint.warnings) warn("schema", w);
} catch (e) {
  console.log(String(e.message ?? e));
  process.exit(1);
}
const scenes = walk.concepts.flatMap((c) => c.scenes.map((s) => ({ ...s, concept: c })));
const sceneById = Object.fromEntries(scenes.map((s) => [s.id, s]));
const tables = walk.data?.tables ?? {};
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
      if (["group", "fly", "copy", "push", "pop"].includes(m.do)) err(s.id, `reveal ${ri + 1}: ${m.do} is not simulated by this verifier`);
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
const el = (sid, id) => sceneById[sid].stage.items.find((e) => e.id === id);
const elIs = (sid, id, expected) => { const e = el(sid, id); fact(sid, e && e.text === expected, `${id} shows "${e?.text}", expected "${expected}"`); };
const shows = (sid, str) => fact(sid, allText(sceneById[sid]).includes(str), `scene does not show "${str}"`);
const cellIs = (t, head, col, expected) => {
  const r = tables[t].rows.find((x) => x.head === head);
  const i = tables[t].cols.indexOf(col);
  fact(`tables.${t}`, r && i >= 0 && r.cells[i] === String(expected), `${head}:${col} shows "${r?.cells[i]}", expected "${expected}"`);
};

// --- Java semantics in JS ---
const javaRound = (x) => Math.floor(x + 0.5);                 // Math.round(double)
const trunc = (x) => Math.trunc(x);                            // (int) x, Python int(x)
const pyRound = (x) => {                                      // Python round(): half to even
  const f = Math.floor(x), d = x - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
};
const f2 = (x) => {                                           // Java %.2f (HALF_UP on the decimal value)
  const v = Math.round((x + Number.EPSILON * Math.abs(x)) * 100) / 100;
  return v.toFixed(2);
};
const javaDoubleStr = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x));
const discount = (amount, type) => {
  if (type === "PERCENTAGE") return String(javaRound(amount * 0.90));
  if (type === "FLAT") return String(amount - 100);
  if (type === "NONE") return String(amount);
  return "Invalid discount type";
};
const rectangle = (l, w, strict = true) => ((strict ? l <= 0 || w <= 0 : l < 0 || w < 0) ? "Invalid dimensions" : String(l * w));
const payment = (amount, type) => ({ CARD: "Credit Card", UPI: "UPI", WALLET: "Wallet" }[type] ? `Paid ${amount} using ${{ CARD: "Credit Card", UPI: "UPI", WALLET: "Wallet" }[type]}` : "Invalid payment method");
const student = (name, a, b, c) => {
  const total = a + b + c;
  const p = Math.round((total / 3.0) * 100.0) / 100.0;
  return [`Name: ${name}`, `Total: ${total}`, `Percentage: ${f2(p)}`];
};

// --- Discount sample (demo) ---
const sample = [[1000, "PERCENTAGE"], [500, "FLAT"], [750, "NONE"], [800, "CASH"]];
const outs = sample.map(([a, t]) => discount(a, t));
fact("discount", JSON.stringify(outs) === JSON.stringify(["900", "400", "750", "Invalid discount type"]), `sample → ${outs}`);
outs.forEach((o, i) => { elIs("c05-build2", `o${i + 1}`, o); elIs("c01-build1", `x${i + 1}`, o); elIs("c05-build2", `i${i + 1}`, `DISCOUNT ${sample[i][0]} ${sample[i][1]}`); });
elIs("c01-build1", "y4", "Invalid Discount Type");
shows("c04-build1", "1000 × 0.90 = 900.0 → 900"); shows("c04-build2", "500 - 100 = 400"); shows("c04-build2", "750 stays 750");
fact("c06-why", 1005 * 0.9 === 904.5 && 1000 * 0.9 === 900, "1005 × 0.90 is not exactly 904.5 in floating point");
shows("c06-why", "1005 × 0.90 = 904.5");

// --- the rounding tables ---
const x = 904.5;
cellIs("round", "(int) Math.round(x)", "gives", javaRound(x));
cellIs("round", "(int) x", "gives", trunc(x));
cellIs("round", "round(x)", "gives", pyRound(x));
cellIs("round", "int(x + 0.5)", "gives", trunc(x + 0.5));
for (const a of [1000, 995, 1005]) {
  const v = a * 0.9;
  cellIs("hidden", "Math.round", String(a), javaRound(v));
  cellIs("hidden", "round()", String(a), pyRound(v));
  cellIs("hidden", "int(x + 0.5)", String(a), trunc(v + 0.5));
  cellIs("hidden", "(int) x", String(a), trunc(v));
}
// Python's own answers for the same table and the check
const py = (src, input = "") => {
  const r = spawnSync("python3", ["-I", "-c", src], { input, encoding: "utf8" });
  if (r.error || r.status !== 0) { err("python3", `failed: ${r.error ?? r.stderr}`); return null; }
  return r.stdout;
};
const pyTable = py("for a in (1000, 995, 1005):\n  v = a * 0.90\n  print(round(v), int(v + 0.5), int(v))");
if (pyTable !== null) {
  const rows = pyTable.trim().split("\n").map((l) => l.split(" "));
  [1000, 995, 1005].forEach((a, i) => {
    cellIs("hidden", "round()", String(a), rows[i][0]);
    cellIs("hidden", "int(x + 0.5)", String(a), rows[i][1]);
    cellIs("hidden", "(int) x", String(a), rows[i][2]);
  });
}
// check c06: int(x + 0.5) == Math.round for every positive amount up to 100,000; the distractors differ
let same = true;
for (let a = 1; a <= 100000; a++) if (trunc(a * 0.9 + 0.5) !== javaRound(a * 0.9)) { same = false; break; }
fact("c06-check", same, "int(x + 0.5) differs from Math.round for some amount");
fact("c06-check", pyRound(1005 * 0.9) !== javaRound(1005 * 0.9) && trunc(1005 * 0.9) !== javaRound(1005 * 0.9) && Math.floor(1005 * 9 / 10) !== javaRound(1005 * 0.9), "a distractor matches Java for 1005");
fact("c06-check", sceneById["c06-check"].check.options[sceneById["c06-check"].check.answer] === "int(amount * 0.90 + 0.5)", "answer option text");

// --- Student Result ---
const rahul = student("Rahul", 80, 75, 85);
rahul.forEach((l, i) => elIs("c08-why", `o${i + 1}`, l));
fact("c08", JSON.stringify(rahul) === JSON.stringify(["Name: Rahul", "Total: 240", "Percentage: 80.00"]), `Rahul → ${rahul}`);
for (const t of [240, 241, 242]) {
  cellIs("div", String(t), "/ 3, %.2f", f2(Math.trunc(t / 3)));
  cellIs("div", String(t), "/ 3.0, %.2f", f2(Math.round((t / 3.0) * 100) / 100));
  cellIs("div", String(t), "/ 3.0, println", javaDoubleStr(Math.round((t / 3.0) * 100) / 100));
}
{ const k = sceneById["c08-check"].check; fact("c08-check", k.options[k.answer] === f2(Math.trunc(242 / 3)), "242 / 3 with %.2f"); fact("c08-check", k.options[0] === f2(242 / 3), "distractor 80.67"); }
shows("c08-build1", "80 + 75 + 85 = 240"); shows("c08-name", "241 / 3 = 80");

// --- Valid Rectangle ---
for (const [l, w, out, id] of [[5, 10, "50", "o1"], [4, -1, "Invalid dimensions", "o2"], [0, 7, "Invalid dimensions", "o3"]]) {
  fact("c09", rectangle(l, w) === out, `${l} ${w}`); elIs("c09-build2", id, out);
}
fact("c09-watch", rectangle(0, 7, false) === "0", "< 0 check on 0 7"); elIs("c09-watch", "out", "prints: 0");
{ const k = sceneById["c09-check"].check; fact("c09-check", k.options[k.answer] === rectangle(0, 7, false), "check answer"); }
shows("c09-why", "area() = -4"); fact("c09-why", 4 * -1 === -4, "4 × −1");

// --- Payment ---
{ const k = sceneById["c10-check"].check; fact("c10-check", k.options[k.answer] === `${payment(200, "UPI")}, then ${payment(10, "CASH")}`, "payment check"); }

// --- the Python solutions, run on the samples ---
const PY_DISCOUNT = `class DiscountStrategy:
    def applyDiscount(self, amount): raise NotImplementedError
class PercentageDiscount(DiscountStrategy):
    def applyDiscount(self, amount): return int(amount * 0.90 + 0.5)
class FlatDiscount(DiscountStrategy):
    def applyDiscount(self, amount): return amount - 100
class NoDiscount(DiscountStrategy):
    def applyDiscount(self, amount): return amount
class DiscountFactory:
    @staticmethod
    def getStrategy(type):
        if type == "PERCENTAGE": return PercentageDiscount()
        if type == "FLAT": return FlatDiscount()
        if type == "NONE": return NoDiscount()
        raise ValueError("Invalid discount type")
class DiscountProcessor:
    def __init__(self): self.strategy = None
    def setStrategy(self, s): self.strategy = s
    def calculateFinalAmount(self, amount): return self.strategy.applyDiscount(amount)
q = int(input()); p = DiscountProcessor()
for _ in range(q):
    _, amt, typ = input().split()
    try:
        p.setStrategy(DiscountFactory.getStrategy(typ)); print(p.calculateFinalAmount(int(amt)))
    except ValueError as e: print(e)
`;
const pd = py(PY_DISCOUNT, "4\nDISCOUNT 1000 PERCENTAGE\nDISCOUNT 500 FLAT\nDISCOUNT 750 NONE\nDISCOUNT 800 CASH\n");
if (pd !== null) fact("python discount", pd.trim().split("\n").join("|") === outs.join("|"), `python prints ${pd}`);
const pd2 = py(PY_DISCOUNT, "1\nDISCOUNT 1005 PERCENTAGE\n");
if (pd2 !== null) fact("python discount 1005", pd2.trim() === String(javaRound(1005 * 0.9)), `python prints ${pd2}`);
// the null-returning factory in Python: AttributeError escapes `except ValueError`
const pnull = spawnSync("python3", ["-I", "-c", PY_DISCOUNT.replace('raise ValueError("Invalid discount type")', "return None")], { input: "2\nDISCOUNT 800 CASH\nDISCOUNT 500 FLAT\n", encoding: "utf8" });
fact("c05-check", pnull.status !== 0 && /AttributeError/.test(pnull.stderr) && pnull.stdout.trim() === "", `null factory: status ${pnull.status}, out "${pnull.stdout}"`);

const PY_STUDENT = `class Student:
    def __init__(self, name, m1, m2, m3):
        self.name = name; self.marks1 = m1; self.marks2 = m2; self.marks3 = m3
    def getName(self): return self.name
    def getMarks1(self): return self.marks1
    def getMarks2(self): return self.marks2
    def getMarks3(self): return self.marks3
class ResultCalculator:
    def calculateTotal(self, s): return s.getMarks1() + s.getMarks2() + s.getMarks3()
    def calculatePercentage(self, s): return self.calculateTotal(s) / 3.0
class ResultPrinter:
    def printResult(self, s, total, pct):
        print(f"Name: {s.getName()}"); print(f"Total: {total}"); print(f"Percentage: {pct:.2f}")
class StudentResult:
    def __init__(self):
        self.calculator = ResultCalculator(); self.printer = ResultPrinter()
    def generateResult(self, student):
        total = self.calculator.calculateTotal(student)
        pct = self.calculator.calculatePercentage(student)
        self.printer.printResult(student, total, pct)
name = input().strip(); a, b, c = map(int, input().split())
StudentResult().generateResult(Student(name, a, b, c))
`;
const ps = py(PY_STUDENT, "Rahul\n80 75 85\n");
if (ps !== null) fact("python student", ps.trim().split("\n").join("|") === rahul.join("|"), `python prints ${ps}`);
for (const t of [[80, 80, 81], [80, 81, 81]]) {
  const o = py(PY_STUDENT, `A\n${t.join(" ")}\n`);
  if (o !== null) fact("python student", o.trim().split("\n")[2] === student("A", ...t)[2], `python ${t}: ${o}`);
}
// The Python Rectangle constructor exactly as drawn on c09-build2, plus area()
const pyInit = sceneById["c09-build2"].stage.items.filter((e) => /^p\d$/.test(e.id)).map((e) => {
  const lead = Math.round((e.x - (Array.from(e.text).length * 18 + 16) / 2 - 40) / 10);
  return " ".repeat(4 + lead * 2) + e.text;
});
const PY_RECT = `class Rectangle:\n${pyInit.join("\n")}\n    def area(self): return self.length * self.width\nl, w = map(int, input().split())\ntry: print(Rectangle(l, w).area())\nexcept ValueError as e: print(e)\n`;
for (const [i, o] of [["5 10", "50"], ["4 -1", "Invalid dimensions"], ["0 7", "Invalid dimensions"]]) {
  const r = py(PY_RECT, i + "\n");
  if (r !== null) fact("python rectangle", r.trim() === o, `${i} → ${r}`);
}
const PY_PAY = `class PaymentFactory:
    @staticmethod
    def getPaymentMethod(t):
        names = {"CARD": "Credit Card", "UPI": "UPI", "WALLET": "Wallet"}
        if t not in names: raise ValueError("Invalid payment method")
        return lambda amount: f"Paid {amount} using {names[t]}"
class PaymentGateway:
    _instance = None
    @staticmethod
    def getInstance():
        if PaymentGateway._instance is None: PaymentGateway._instance = PaymentGateway()
        return PaymentGateway._instance
    def processPayment(self, amount, t): return PaymentFactory.getPaymentMethod(t)(amount)
for line in ["PAY 200 UPI", "PAY 10 CASH"]:
    _, a, t = line.split()
    try: print(PaymentGateway.getInstance().processPayment(int(a), t))
    except ValueError as e: print(e)
print(PaymentGateway.getInstance() is PaymentGateway.getInstance())
`;
const pp = py(PY_PAY);
if (pp !== null) fact("python payment", pp.trim() === `${payment(200, "UPI")}\n${payment(10, "CASH")}\nTrue`, `python prints ${pp}`);

// --- Java listings: braces balance in every complete listing ---
for (const [sid, p] of [["c04-build1", "a"], ["c04-build2", "b"], ["c04-build3", "c"], ["c05-build1", "f"], ["c08-build1", "c"], ["c08-build2", "p"], ["c08-build3", "r"], ["c09-build1", "r"], ["c10-build2", "g"]]) {
  const src = sceneById[sid].stage.items.filter((e) => new RegExp(`^${p}\\d+$`).test(e.id)).map((e) => e.text).join("\n");
  const open = (src.match(/\{/g) ?? []).length, close = (src.match(/\}/g) ?? []).length;
  fact(sid, open === close && open > 0, `listing ${p}: ${open} '{' vs ${close} '}'`);
  const parens = (src.match(/\(/g) ?? []).length - (src.match(/\)/g) ?? []).length;
  fact(sid, parens === 0, `listing ${p}: unbalanced parentheses`);
}
// exact messages and names from the statements
shows("c05-build1", "\"Invalid discount type\""); shows("c09-build1", "\"Invalid dimensions\""); shows("c10-build1", "Invalid payment method");
for (const n of ["DiscountStrategy", "applyDiscount", "PercentageDiscount", "FlatDiscount", "NoDiscount", "DiscountProcessor", "setStrategy", "calculateFinalAmount", "DiscountFactory", "getStrategy"]) fact("names", JSON.stringify(raw).includes(n), `missing ${n}`);
for (const n of ["ResultCalculator", "calculateTotal", "calculatePercentage", "ResultPrinter", "printResult", "StudentResult", "generateResult", "getMarks1"]) fact("names", JSON.stringify(raw).includes(n), `missing ${n}`);

// --- links: the PDFs and the portal problems (assignment hash + question number from coding-list.md) ---
const L = walk.links ?? [];
for (const p of ["/pdf/SESD_Practice_Bank.pdf", "/pdf/SESD_Coding_Guide.pdf", "/pdf/SESD_Syllabus_Exam_Guide.pdf"]) fact("links", L.some((l) => l.href === p), `missing ${p}`);
const PORTAL = { "Discount Processing System": ["wuut1fjna8ht", "Q3"], "Payment Processing System & Gateway": ["lp8pgp5vn4i5", "Q3"], "Student Result System": ["lp8pgp5vn4i5", "Q2"], "Valid Rectangle": ["lp8pgp5vn4i5", "Q1"], "Meta Social Media Platform": ["wuut1fjna8ht", "Q2"], "Traffic Light": ["wuut1fjna8ht", "Q1"], "Fix Notification Service": ["oe8g5ezb3ui2", "Q4"] };
const list = readFileSync(join(here, "..", "..", "sources", "system-design", "portal", "coding-list.md"), "utf8");
for (const [name, [hash, q]] of Object.entries(PORTAL)) {
  const l = L.find((x) => x.label.startsWith(name + ":"));
  fact("links", l && l.href.endsWith("/assignment/" + hash) && l.label.endsWith(", " + q) && l.note.includes(`scroll to ${q}`), `${name}: link, hash or question number wrong`);
  fact("links", list.includes(hash) && list.includes(name), `${name} / ${hash} not in coding-list.md`);
}
// question numbers = order of problems in the assignment's table in coding-list.md
const order = (hash) => { const i = list.indexOf(`— ${hash}`); const sect = list.slice(i, list.indexOf("\n### ", i + 5) > 0 ? list.indexOf("\n### ", i + 5) : undefined); return [...sect.matchAll(/^\| ([^|]+?) \|/gm)].map((m) => m[1].trim()).filter((t) => !/^(Problem|---)/.test(t)); };
fact("links", order("lp8pgp5vn4i5").join("|") === "Valid Rectangle|Student Result System|Payment Processing System & Gateway", `mid-sem order ${order("lp8pgp5vn4i5")}`);
fact("links", /Practice Questions - LLD \(oe8g5ezb3ui2\), 28 Oct \| Battery in a Cycle \(.*?\); Jerry's .*?\); Bank Transfers .*?\); Fix Notification Service/.test(list), "Practice LLD Q4 is not Fix Notification Service");
fact("links", /wuut1fjna8ht[\s\S]*?\| Traffic Light[\s\S]*?\| Meta Social Media Platform[\s\S]*?\| Discount Processing System/.test(list), "re-exam order is not Traffic Light, Meta, Discount");
fact("links", L.filter((l) => /login needed/.test(l.note ?? "")).length === 1, "say \"login needed\" exactly once");

// =====================================================================
// (c) TEXT LINT
// =====================================================================
// prior-block terms: reminded in plain words at first use, exempt from the Name-it rule
const PRIOR = new Set(["interface", "constructor", "exception", "Strategy pattern", "Factory pattern", "Singleton pattern", "SRP", "OCP", "LSP", "DIP", "ISP", "LLD"]);
const TERMS = {
  "driver code": /\bdriver code\b/i,
  "exact output": /\bexact output\b/i,
  "method signature": /\bmethod signatures?\b/i,
  "exception message": /\bexception messages?\b/i,
  "abstract base class": /\babstract base class\b/i,
  "context class": /\bcontext class\b/i,
  "static factory method": /\bstatic factory method\b/i,
  "truncation": /\btruncat\w*/i,
  "banker's rounding": /\bbanker'?s\b/i,
  "reason to change": /\breasons? to change\b/i,
  "coordinator": /\bcoordinators?\b/i,
  "integer division": /\binteger division\b/i,
  "format specifier": /\bformat specifiers?\b/i,
  "invariant": /\binvariants?\b/i,
  "private constructor": /\bprivate constructors?\b/i,
};
for (const k of Object.keys(walk.glossary)) if (!TERMS[k] && !PRIOR.has(k)) err("glossary", `no lint pattern for "${k}"`);
for (const k of [...Object.keys(TERMS), ...PRIOR]) if (!walk.glossary[k]) err("glossary", `"${k}" missing from glossary`);

// abbreviations: the first scene that uses one must also spell it out
const ABBR = {
  LLD: /low-level design/i, SRP: /Single Responsibility Principle/i, OCP: /Open\/Closed Principle/i, LSP: /Liskov Substitution Principle/i,
  DIP: /Dependency Inversion Principle/i, ISP: /Interface Segregation Principle/i, UPI: /Unified Payments Interface/i,
  PDF: /Portable Document Format/i, ABC: /abstract base class/i, OOP: /object-oriented/i, HLD: /high-level design/i, API: /application programming interface/i,
};
const seenAbbr = new Set();
for (const c of walk.concepts) {
  for (const [a] of Object.entries(ABBR)) if (new RegExp(`\\b${a}\\b`).test(c.title) && !seenAbbr.has(a)) err(c.id, `concept title uses ${a} before it is spelled out`);
  for (const s of c.scenes) {
    const t = allText(s);
    for (const [a, full] of Object.entries(ABBR)) {
      if (seenAbbr.has(a) || !new RegExp(`\\b${a}\\b`).test(t)) continue;
      if (!full.test(t)) err(s.id, `first use of ${a} without its full form`);
      seenAbbr.add(a);
    }
  }
}

const MARK_RE = /\*\*(.+?)\*\*|==(.+?)==|\+\+(.+?)\+\+|!!(.+?)!!|\[\[(.+?)\]\]/g;
const plain = (t) => t.replace(/\*\*|==|\+\+|!!|\[\[|\]\]|`/g, "");
const words = (t) => plain(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const orderIx = Object.fromEntries(scenes.map((s, i) => [s.id, i]));

const namedAt = {};
for (const s of scenes) s.reveals.forEach((r, ri) => {
  for (const m of r.text.matchAll(/\*\*(.+?)\*\*/g)) {
    const term = Object.keys(TERMS).find((k) => k.toLowerCase() === m[1].toLowerCase());
    const prior = [...PRIOR].find((k) => k.toLowerCase() === m[1].toLowerCase());
    if (!term && !prior) { err(s.id, `bold "${m[1]}" is not a glossary term`); continue; }
    if (s.kind !== "name") err(s.id, `term "${m[1]}" bolded outside a Name-it scene`);
    const key = term ?? prior;
    if (namedAt[key]) err(s.id, `term "${key}" bolded again (first at ${namedAt[key].scene})`);
    else namedAt[key] = { scene: s.id, reveal: ri, index: m.index };
  }
});
for (const t of Object.keys(TERMS)) if (!namedAt[t]) err("glossary", `term "${t}" is never named in a Name-it scene`);

for (const s of scenes) {
  for (const [term, re] of Object.entries(TERMS)) {
    const at = namedAt[term];
    if (!at) continue;
    const g = new RegExp(re.source, re.flags + "g");
    if (orderIx[s.id] < orderIx[at.scene]) {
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
    }
  }
  // concept titles are visible in the progress bar from the start
}
for (const c of walk.concepts) for (const [term, re] of Object.entries(TERMS)) {
  const at = namedAt[term];
  if (at && re.test(c.title) && orderIx[c.scenes[0].id] < orderIx[at.scene] && sceneById[at.scene].concept.id !== c.id) err(c.id, `concept title uses "${term}" before it is named`);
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
      const inner = plain(m.slice(1).find((v) => v !== undefined));
      if (inner.includes(ans)) err(s.id, `highlight "${inner}" contains the check answer`);
    }
    if (s.stage.kind === "elements") for (const e of s.stage.items) if (e.tone === "look" && e.text.includes(ans)) err(s.id, `stage element ${e.id} highlights the answer`);
    for (const t of [...s.check.options, s.check.why, ...Object.values(s.check.wrong ?? {})]) if (new RegExp(MARK_RE.source).test(t)) err(s.id, `check text has markup: "${t.slice(0, 50)}"`);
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
// the final recap points at the finish-screen links and names the portal
const last = walk.concepts.at(-1).scenes.at(-1);
fact(last.id, /finish screen/.test(allText(last)) && /portal/.test(allText(last)), "the last scene must mention the finish-screen PDFs and portal links");

// =====================================================================
// REPORT
// =====================================================================
const byKind = {};
for (const s of scenes) byKind[s.kind] = (byKind[s.kind] || 0) + 1;
const wordsAll = scenes.filter((s) => !["check", "try"].includes(s.kind)).map((s) => s._words);
console.log(`walk.json: ${walk.concepts.length} concepts, ${scenes.length} scenes, ${Object.keys(walk.glossary).length} glossary terms, ${Object.keys(tables).length} tables, ${L.length} links`);
console.log("scenes by kind:", Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(", "));
console.log(`checks + try-its: ${interactive}/${scenes.length} = ${(share * 100).toFixed(1)}%`);
console.log(`words per explanation scene: min ${Math.min(...wordsAll)}, max ${Math.max(...wordsAll)}, mean ${(wordsAll.reduce((a, b) => a + b, 0) / wordsAll.length).toFixed(0)}`);
console.log(`(a) schema (zod + cross-refs) passed; layout: ${simulated} stages simulated reveal by reveal`);
console.log(`(b) facts recomputed: ${facts} (JS with Java semantics + python3 runs)`);
console.log(`(c) text lint: ${scenes.length} scenes, ${Object.keys(TERMS).length} terms, ${Object.keys(ABBR).length} abbreviations checked`);
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
console.log(errors.length ? `FAILED with ${errors.length} error(s)` : "OK: all checks pass");
process.exit(errors.length ? 1 : 0);
