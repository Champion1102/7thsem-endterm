// Generates walk.json for System Design block 03, SOLID principles (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-03-solid/build_walk.mjs
// and check with:            node lessons/sd-03-solid/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Sizes follow web/lib/walk/model.ts elSize: code 18 px per character (+16), 48 tall;
// box 12 px per character (+40), 64 tall; chip 18/char + 28, 52 tall; label 10.5/char, 28 tall.
// Table stages use data.tables (cells "<head>:<col>"). No lesson.js and no film: no legacyStep.
//
// Sources: guide p3 "LLD 2 · SOLID principles" (smell/fix table and the red trap boxes),
// Practice Bank A.14–A.17, the instructor's "SOLID Principles" student notes (Invoice,
// DiscountCalculator, Bird/Penguin, Worker/Robot, OrderService/EmailService), and the
// portal questions quoted verbatim (mid-sem, demo contest, re-exam, revision quizzes).

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tb = (ref, o = {}) => ({ kind: "table", ref, ...o });
const R = (txt, moves, hinglish) => {
  const r = { text: txt };
  if (hinglish) r.hinglish = hinglish;
  if (moves && moves.length) r.moves = moves;
  return r;
};
const appear = (...ids) => ({ do: "appear", ids });
const hide = (...ids) => ({ do: "hide", ids });
const dim = (...ids) => ({ do: "dim", ids });
const undim = (...ids) => ({ do: "undim", ids });
const mark = (...ids) => ({ do: "mark", ids });
const unmark = (...ids) => ({ do: "unmark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const copy = (id, to, as) => ({ do: "copy", id, to, as });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };

// LSP vs ISP decision table (guide p3 "Traps between the five"; Practice Bank A.16).
T("lspisp", ["LSP", "ISP"], [
  ["question says", "?", "?"],
  ["smell", "?", "?"],
  ["fix", "?", "?"],
], { corner: "tell apart" });
const LSPISP = {
  "question says:LSP": "caller breaks",
  "question says:ISP": "forced unused methods",
  "smell:LSP": "child throws",
  "smell:ISP": "empty bodies",
  "fix:LSP": "redesign family",
  "fix:ISP": "split interface",
};
// Smell → principle (guide p3 table, column "Smell in code" and "Fix").
T("smell", ["smell in the code", "fix"], [
  ["S · SRP", "", ""],
  ["O · OCP", "", ""],
  ["L · LSP", "", ""],
  ["I · ISP", "", ""],
  ["D · DIP", "", ""],
], { corner: "principle" });
const SMELL = {
  "S · SRP": ["several jobs", "split by job"],
  "O · OCP": ["if-else on type", "class per type"],
  "L · LSP": ["child throws", "Flyable for fliers"],
  "I · ISP": ["forced empty methods", "role interfaces"],
  "D · DIP": ["new Concrete()", "inject an interface"],
};
// The instructor's "Spot the violated principle" table (SOLID notes p. 8).
T("spot", ["principle"], [
  ["Report: makes data, formats PDF, emails it", "?"],
  ["new payment method = edit a long if-else", "?"],
  ["ElectricCar.refuel() throws", "?"],
  ["BasicPrinter leaves scan(), fax() empty", "?"],
  ["UserService: new MySQLDatabase()", "?"],
], { corner: "situation" });
const SPOT = ["S", "O", "L", "I", "D"];

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const NOTES = "Instructor's SOLID Principles student notes";
const GUIDE = "Syllabus & Exam Guide, LLD 2 · SOLID";

// ===== c01 · Code that hurts to change =====
C("c01", "Code that hurts to change",
  "SOLID questions give a code snippet or a short story and ask which principle is broken, or which change fixes it.",
  [
    S("c01-why", "why", "One class, three change requests",
      st(box("order", "Invoice: bills, prints, saves", 500, 330, { w: 380 }),
        box("q1", "tax team", 180, 110, H), box("q2", "design team", 500, 110, H), box("q3", "database team", 820, 110, H),
        label("pain", "every request edits the same class", 500, 440, { tone: "trap", hidden: true })),
      [
        R("Picture one Java class that does everything for a bill. It works out the total, prints the bill and saves it in the database. Today it works. Then the change requests arrive."),
        R("The tax team changes a rule. The design team wants a new print layout. The database moves to a new server. ==All three requests land on the same class.==", [appear("q1", "q2", "q3"), arrow("q1", "order"), arrow("q2", "order"), arrow("q3", "order")]),
        R("Each edit risks breaking a part nobody asked about. ++A fix to printing can break the billing maths.++ The code hurts to change.", [appear("pain"), tone("trap", "order")]),
      ], { source: `${NOTES} p. 1–2 (Invoice)` }),
    S("c01-picture", "picture", "Picture a one-person restaurant",
      st(box("one", "one person", 500, 120),
        chip("j1", "cook", 260, 240), chip("j2", "bill", 500, 240), chip("j3", "clean", 740, 240),
        box("p1", "chef", 260, 420, H), box("p2", "cashier", 500, 420, H), box("p3", "cleaner", 740, 420, H)),
      [
        R("Imagine a restaurant where one person cooks, takes the money and cleans. When the billing rules change, that same busy person must stop cooking to learn them. One mistake anywhere stops everything.", [arrow("one", "j1"), arrow("one", "j2"), arrow("one", "j3")]),
        R("A real restaurant gives each job to its own person: a chef cooks and a cashier bills. ++A change to billing now touches only the cashier.++ Good class design follows the same idea.", [appear("p1", "p2", "p3"), arrow("j1", "p1"), arrow("j2", "p2"), arrow("j3", "p3")]),
      ], { source: `${GUIDE} (analogy: a chef cooks; a cashier bills)` }),
    S("c01-build", "build", "Five warning signs programmers keep seeing",
      st(code("s1", "class Invoice { total(); print(); save(); }", 500, 60),
        label("t1", "one class, several jobs", 500, 102, { tone: "trap", hidden: true }),
        code("s2", "if (type.equals(\"regular\")) ... else if ...", 500, 160, H),
        label("t2", "edited again for every new type", 500, 202, { tone: "trap", hidden: true }),
        code("s3", "void fly() { throw new Unsupported...(); }", 500, 260, H),
        label("t3", "the child breaks the parent's promise", 500, 302, { tone: "trap", hidden: true }),
        code("s4", "public void eat() { }   // a robot", 500, 360, H),
        label("t4", "forced to write a method it never uses", 500, 402, { tone: "trap", hidden: true }),
        code("s5", "private EmailService s = new EmailService();", 500, 460, H),
        label("t5", "glued to one concrete class", 500, 502, { tone: "trap", hidden: true })),
      [
        R("Programmers kept seeing five warning signs in code that hurts to change. First: one class doing several unrelated jobs, like our bill class.", [appear("t1")]),
        R("Second: a long if-else on a type, which you must edit for every new type. Third: a child class that throws an error for a method its parent promised.", [appear("s2", "t2", "s3", "t3")]),
        R("Fourth: a class forced to write a method it never uses, left empty. Fifth: a class that builds its own helper with `new`, so it is ==glued to one concrete class==. Each sign has its own fix.", [appear("s4", "t4", "s5", "t5")]),
      ], { source: `${NOTES} p. 1 (table "Smell to look for")` }),
    S("c01-name", "name", "Name it: SOLID, code smell, refactor",
      st(chip("L1", "S", 200, 150, H), chip("L2", "O", 350, 150, H), chip("L3", "L", 500, 150, H), chip("L4", "I", 650, 150, H), chip("L5", "D", 800, 150, H),
        label("who", "Robert C. Martin (\"Uncle Bob\")", 500, 230, H),
        code("before", "same output, better structure", 500, 400, H)),
      [
        R("A warning sign like these is called a **code smell**. The code still runs, but it smells of future pain."),
        R("**SOLID** is a set of five design rules for classes, one rule per letter, made popular by Robert C. Martin. Each letter fixes one of the five smells you just saw, in the same order.", [appear("L1", "L2", "L3", "L4", "L5", "who")]),
        R("Changing the structure of code without changing what it prints is called a **refactor**. Every SOLID question is really: which smell, and which refactor?", [appear("before")], YR("smell dekho, letter pehchano, refactor batao.")),
      ], { source: `${NOTES} p. 1; ${GUIDE}` }),
    S("c01-exam", "exam", "Exam line: how SOLID is asked",
      st(code("e1", "Which principle is violated?", 500, 150), code("e2", "Which change best fixes it?", 500, 250, H),
        code("e3", "Coding: split a class (Student Result)", 500, 350, H)),
      [
        R("[[The paper gives a short snippet or story and asks which SOLID principle is broken.]] The demo had 3 such questions and the mid-sem had 4."),
        R("The second form asks which refactor fixes it. The coding round also grades structure: the demo's Student Result problem is a pure split-the-class question.", [appear("e2", "e3")]),
      ], { source: "Demo Q7–Q9; Mid-sem Q5, Q16–Q18; Demo Section 2" }),
  ]);

// ===== c02 · SRP =====
C("c02", "S · Single Responsibility (SRP)",
  "SRP = one reason to change. Spot a class that calculates and prints and saves; split it by job. SRP is not 'one method per class'.",
  [
    S("c02-why", "why", "The Invoice class does three jobs",
      st(code("c0", "class Invoice", 300, 90, { w: 440 }),
        code("m1", "calculateTotal()", 300, 170, { w: 440 }), code("m2", "print()", 300, 250, { w: 440 }), code("m3", "saveToDatabase()", 300, 330, { w: 440 }),
        label("j1", "business rules", 620, 170, H), label("j2", "presentation", 620, 250, H), label("j3", "storage", 620, 330, H),
        box("r1", "tax team", 850, 170, H), box("r2", "design team", 850, 250, H), box("r3", "database team", 850, 330, H),
        label("three", "three kinds of request, one class", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Here is your teacher's Invoice class. It holds an amount and a tax, and it has three methods. Each method does a different kind of work.", [mark("c0")]),
        R("calculateTotal() applies business rules. print() decides how the bill looks. saveToDatabase() handles storage. Rules, looks and storage are three separate jobs.", [unmark("c0"), appear("j1", "j2", "j3")]),
        R("Now ask your teacher's question: who could ask me to change this class? The tax team, the design team and the database team. ==Three different people, one class.==", [appear("r1", "r2", "r3", "three"), arrow("r1", "m1"), arrow("r2", "m2"), arrow("r3", "m3")]),
      ], { source: `${NOTES} p. 2 ("Three reasons to change")` }),
    S("c02-build", "build", "Split it: one class per job",
      st(code("c0", "class Invoice", 500, 300, { tone: "trap" }),
        code("m1", "calculateTotal()", 500, 356), code("m2", "print()", 500, 412), code("m3", "saveToDatabase()", 500, 468),
        box("n1", "Invoice", 170, 90, H), box("n2", "InvoicePrinter", 500, 90, H), box("n3", "InvoiceRepository", 830, 90, H),
        label("l1", "only data + rules", 170, 240, H), label("l2", "only printing", 500, 240, H), label("l3", "only storage", 830, 240, H),
        code("u1", "Invoice inv = new Invoice(1000, 180);", 500, 360, H),
        code("u2", "new InvoicePrinter().print(inv);", 500, 420, H),
        text("out", "prints:  Invoice total: 1180.0", 500, 500, { tone: "reason", hidden: true })),
      [
        R("The fix is to split the class. We make three classes, one per job, and move each method to its new home.", [appear("n1", "n2", "n3"), copy("m1", [170, 170], "k1"), copy("m2", [500, 170], "k2"), copy("m3", [830, 170], "k3"), hide("c0", "m1", "m2", "m3")]),
        R("Invoice keeps only the data and getTotal(). InvoicePrinter only prints. InvoiceRepository only stores. ++A new print layout now edits InvoicePrinter and nothing else.++", [appear("l1", "l2", "l3"), set("k1", "getTotal()")]),
        R("Using it is still easy. Make an Invoice of 1000 with 180 tax, hand it to the printer, and it prints Invoice total: 1180.0, exactly as before. Only the structure changed.", [appear("u1", "u2", "out"), arrow("u1", "u2")]),
      ], { source: `${NOTES} p. 2 (Invoice, InvoicePrinter, InvoiceRepository; output 1180.0)` }),
    S("c02-name", "name", "Name it: SRP, reason to change, cohesion",
      st(code("def", "one class = one reason to change", 500, 110, H),
        box("a1", "Invoice → tax team", 500, 230, H), box("a2", "InvoicePrinter → design team", 500, 310, H), box("a3", "InvoiceRepository → database team", 500, 390, H),
        label("many", "a class may still have many methods", 500, 490, { tone: "reason", hidden: true })),
      [
        R("This rule is the **SRP**, the Single Responsibility Principle, the S of SOLID: a class should have only one **reason to change**.", [appear("def")]),
        R("A reason to change means one kind of change request, coming from one group of people. After the split, each class answers to exactly one group.", [appear("a1", "a2", "a3")]),
        R("When all the methods of a class serve that one job, the class has high **cohesion**. ++SRP counts reasons to change, not methods.++", [appear("many")], YR("ek class, ek kaam, badalne ki ek hi wajah.")),
      ], { source: `${GUIDE}; Practice Bank A.14` }),
    S("c02-watch", "watchout", "Watch out: SRP is not 'one method per class'",
      st(box("os", "OrderService", 500, 70),
        code("o1", "placeOrder()", 270, 160), code("o2", "calculateDiscount()", 730, 160, { tone: "look" }), code("o3", "generateInvoice()", 270, 230, { tone: "look" }), code("o4", "sendNotification()", 730, 230),
        box("x1", "DiscountClass", 300, 360, H), box("x2", "InvoiceClass", 700, 360, H),
        label("both", "both still need the order data and rules", 500, 440, { tone: "trap", hidden: true }),
        code("test", "Judge: one cohesive reason to change?", 500, 520, { tone: "reason", hidden: true })),
      [
        R("The demo paper showed this OrderService. The team wants to pull calculateDiscount() and generateInvoice() out into their own classes."),
        R("But both new classes would still need the order data and the business rules. !!Splitting just to get fewer methods can tangle the classes together.!!", [appear("x1", "x2", "both"), arrow("o2", "x1"), arrow("o3", "x2")]),
        R("The only test that matters: does each class end up with one cohesive reason to change? Equal method counts, shared interfaces or fewer imports do not decide SRP.", [appear("test")]),
      ], { source: "Demo Q8; guide p3 trap box 'SRP is not one method per class'" }),
    S("c02-check", "check", "Check: Demo Q8",
      st(box("os", "OrderService", 500, 90),
        code("o1", "placeOrder()", 270, 200), code("o2", "calculateDiscount()", 730, 200),
        code("o3", "generateInvoice()", 270, 290), code("o4", "sendNotification()", 730, 290)),
      [R("This is the demo paper's question, word for word. Use the test from the last screen.")],
      { source: "Demo contest Section 1 Q8",
        check: {
          prompt: "A developer designs an OrderService class with placeOrder() (validates and places an order), calculateDiscount() (applies discount rules), generateInvoice() (creates an invoice) and sendNotification() (sends order updates). The team proposes extracting calculateDiscount() and generateInvoice() into separate classes. However, both extracted classes still need to access order data and business rules. Which consideration is most important when deciding whether this refactoring genuinely improves SRP?",
          options: ["Whether each class has a single, cohesive reason to change.", "Whether every class contains an equal number of methods.", "Whether all extracted classes implement a common interface.", "Whether the original service has fewer dependencies."],
          answer: 0,
          why: "SRP is about grouping work around one reason to change. Extracting methods that still share the same order data and rules can just add links between classes instead of improving the design. So you judge each resulting class by whether it has one cohesive reason to change, not by counting methods, interfaces or dependencies.",
          wrong: {
            1: "Method count never decides SRP. A class can have many methods and still have one reason to change, like the split Invoice.",
            2: "A common interface is a tool for other principles (you will meet it in O and D). It says nothing about how many jobs a class does.",
            3: "Fewer dependencies can be a side effect, but a class can have few dependencies and still do three unrelated jobs.",
          },
        } }),
    S("c02-exam", "exam", "Exam line: SRP",
      st(code("e1", "one class, several jobs → SRP", 500, 160), code("e2", "fix: split into focused classes", 500, 260, H), code("e3", "SRP ≠ one method per class", 500, 360, { tone: "trap", hidden: true })),
      [
        R("[[SRP questions show a class that calculates, prints and saves, or ask what SRP means: answer 'one reason to change'.]]"),
        R("The fix to name is 'split into multiple focused classes'. The portal also asks the benefit: each class can be tested alone, and a change stays in one class. Never pick 'exactly one method' or 'one class per file'.", [appear("e2", "e3")]),
      ], { source: "Portal: SOLID SRP/OCP revision Q3, Q4; SDSE quiz contest Q4, Q5" }),
  ]);

// ===== c03 · SRP in the coding round: Student Result =====
C("c03", "SRP in the coding round: Student Result",
  "Write Student, ResultCalculator, ResultPrinter and the coordinator StudentResult; print Name, Total and Percentage to 2 decimals.",
  [
    S("c03-why", "why", "The demo's do-everything class",
      st(code("g0", "class Student", 500, 70, { tone: "trap" }),
        code("g1", "name, marks1, marks2, marks3", 500, 150),
        code("g2", "calculateResult()  // adds AND prints", 500, 230),
        code("g3", "printResult()", 500, 310),
        label("g4", "stores + calculates + prints", 500, 400, { tone: "trap", hidden: true }),
        code("io", "Rahul, 80 75 85", 500, 490, H)),
      [
        R("The demo coding round gave this Student class. It stores a name and three marks. Its calculateResult() method adds the marks, works out the percentage and also prints them."),
        R("That is three jobs in one class: storing data, calculating and printing. The task says: split it so that each class has one job. The driver code is given; you write the classes.", [appear("g4")]),
        R("The input is a name and three marks, for example Rahul with 80, 75 and 85. Your output must match the expected text exactly, line by line.", [appear("io")]),
      ], { source: "Demo contest Section 2, Student Result System" }),
    S("c03-build1", "build", "Four classes, four jobs",
      st(box("sr", "StudentResult", 500, 70, H),
        box("s", "Student", 170, 230), box("rc", "ResultCalculator", 500, 230, H), box("rp", "ResultPrinter", 830, 230, H),
        code("s1", "getName()", 170, 310), code("s2", "getMarks1()", 170, 370),
        code("c1", "calculateTotal(s)", 500, 310, H), code("c2", "calculatePercentage(s)", 500, 430, H),
        code("p1", "printResult(...)", 830, 310, H),
        code("sr1", "generateResult(s)", 500, 150, H)),
      [
        R("First, Student keeps only the data: the name, three marks, a constructor and getters such as getName() and getMarks1(). No maths, no printing."),
        R("ResultCalculator does only the maths: calculateTotal() and calculatePercentage(). ResultPrinter does only the printing: printResult(student, total, percentage).", [appear("rc", "rp", "c1", "c2", "p1")]),
        R("Last, StudentResult. Its default constructor creates a calculator and a printer. Its generateResult() ==only calls the others==, in order. ++It holds no maths and no print statements of its own.++", [appear("sr", "sr1"), arrow("sr", "rc"), arrow("sr", "rp")]),
      ], { source: "Demo contest Section 2 (the four class specs)" }),
    S("c03-build2", "build", "Follow one call: Rahul 80 75 85",
      st(box("sr", "StudentResult.generateResult", 500, 60),
        box("rc", "ResultCalculator", 230, 190), box("rp", "ResultPrinter", 770, 190),
        chip("t", "80 + 75 + 85 = 240", 230, 290, H), chip("p", "240 / 3.0 = 80.0", 230, 370, H),
        code("o1", "Name: Rahul", 770, 290, H), code("o2", "Total: 240", 770, 350, H), code("o3", "Percentage: 80.00", 770, 410, H),
        label("fmt", "printf(\"%.2f\") gives two decimals", 500, 510, { tone: "reason", hidden: true })),
      [
        R("Let's run the demo input. generateResult(rahul) first asks the calculator for the total: 80 + 75 + 85 = 240.", [arrow("sr", "rc"), appear("t")]),
        R("Then it asks for the percentage. The formula divides by 3.0, not 3, so the answer is a decimal: 240 / 3.0 = 80.0.", [appear("p")]),
        R("Finally it hands the name, 240 and 80.0 to the printer, which prints three lines. ==Percentage must show two decimals==, so 80.0 prints as 80.00.", [arrow("sr", "rp"), appear("o1", "o2", "o3", "fmt"), trace("o1", "o2", "o3")]),
      ], { source: "Demo contest Section 2 (example: Rahul, 80 75 85 → 240, 80.00)" }),
    S("c03-name", "name", "Name it: the coordinator class",
      st(box("sr", "StudentResult", 500, 100), label("sl", "calls, in order:", 500, 170),
        code("k1", "1. calculateTotal", 500, 240), code("k2", "2. calculatePercentage", 500, 300), code("k3", "3. printResult", 500, 360),
        label("no", "no maths, no printing inside", 500, 450, { tone: "reason", hidden: true })),
      [
        R("A class whose only job is to call other classes in the right order is a **coordinator**. StudentResult is the coordinator here.", [trace("k1", "k2", "k3")]),
        R("Its one reason to change is the order of the steps. If the print format changes, ResultPrinter changes; if the formula changes, ResultCalculator changes. ++The coordinator stays the same.++ The marker checks exactly this.", [appear("no")], YR("coordinator sirf bulata hai, khud kuch calculate nahi karta.")),
      ], { source: "Demo contest Section 2 ('StudentResult only coordinates calls')" }),
    S("c03-watch", "watchout", "Watch out: 3 versus 3.0",
      st(code("in", "input: 80 75 86", 500, 80),
        code("bad", "241 / 3   = 80      → 80.00", 500, 200, { tone: "trap", hidden: true }),
        code("good", "241 / 3.0 = 80.333… → 80.33", 500, 290, { tone: "reason", hidden: true }),
        label("why", "int / int drops the decimals", 500, 370, H),
        code("lazy", "generateResult() { total = m1 + m2 + m3; ... }", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Change one mark: 80, 75 and 86 make 241. !!In Java, 241 / 3 divides two whole numbers, so the result is 80 and the decimals are lost.!! Your output would say 80.00.", [appear("bad", "why")]),
        R("Dividing by 3.0 keeps the decimals: 80.333…, printed as 80.33. That is why the spec says / 3.0.", [appear("good")]),
        R("The second trap: doing the adding inside StudentResult to save time. The output is right, but the structure is graded, and the coordinator must only call the other classes.", [appear("lazy")]),
      ], { source: "Demo contest Section 2 ('/ 3.0'; 'StudentResult should not contain calculation or printing logic')" }),
    S("c03-check", "check", "Check: predict the output",
      st(code("in1", "Asha", 500, 150), code("in2", "90 85 82", 500, 230),
        label("rule", "same classes as the demo", 500, 320)),
      [R("Same four classes, new input. Work out the total, then the percentage with / 3.0, then the format.")],
      { source: "New input, same problem as Demo contest Section 2 Student Result",
        check: {
          prompt: "The Student Result program gets the input Asha, then 90 85 82. Which output is exactly right?",
          options: ["Name: Asha / Total: 257 / Percentage: 85.67", "Name: Asha / Total: 257 / Percentage: 85.00", "Name: Asha / Total: 257 / Percentage: 85.66", "Total: 257 / Percentage: 85.67"],
          answer: 0,
          why: "The total is 90 + 85 + 82 = 257. The percentage is 257 / 3.0 = 85.666…, and printing to 2 decimal places rounds it to 85.67. ResultPrinter prints three lines: Name, Total, Percentage. (The slashes here stand for line breaks.)",
          wrong: {
            1: "85.00 comes from 257 / 3 with whole numbers, which drops the decimals. The spec divides by 3.0.",
            2: "85.66 cuts off the third decimal instead of rounding it. %.2f rounds 85.666… up to 85.67.",
            3: "The Name line is missing. printResult prints Name, Total and Percentage, in that order.",
          },
        } }),
    S("c03-exam", "exam", "Exam line: the SRP coding problem",
      st(code("e1", "Student · ResultCalculator", 500, 150), code("e2", "ResultPrinter · StudentResult", 500, 230),
        code("e3", "/ 3.0 and %.2f", 500, 330, H)),
      [
        R("[[Use the exact class and method names from the spec, keep StudentResult a pure coordinator, and print to 2 decimal places.]]"),
        R("The portal's Report Generation problem is the same idea: DataFetcher, HtmlFormatter, a file writer and a coordinator. The full Java and Python solutions are in the Coding Guide.", [appear("e3")]),
      ], { source: "Demo contest Section 2; portal coding list #2 and #10" }),
  ]);

// ===== c04 · OCP =====
C("c04", "O · Open/Closed (OCP)",
  "OCP = open for extension, closed for modification. Spot an if-else on a type that grows with every new type; fix with an interface and one class per type.",
  [
    S("c04-why", "why", "Every new customer type edits this method",
      st(code("a0", "double apply(String type, double p) {", 500, 80),
        code("a1", "if (type.equals(\"regular\")) return p * 0.95;", 500, 160),
        code("a2", "else if (type.equals(\"premium\")) return p * 0.80;", 500, 220),
        code("a3", "return p;   // a new type? edit again...", 500, 280),
        code("a4", "else if (type.equals(\"festival\")) return p * 0.70;", 500, 380, { tone: "trap", hidden: true }),
        label("risk", "editing code that was already tested", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Here is your teacher's DiscountCalculator. Regular customers pay 95% of the price. Premium customers pay 80%. Anything else pays full price."),
        R("Now the business wants a festival discount of 30% off. The only way in is to ==open this method and add another else-if==.", [appear("a4")]),
        R("Every new type means editing a method that already works and was already tested. ++One wrong edit can break the regular and premium discounts too.++ The chain only grows.", [appear("risk"), mark("a1", "a2")]),
      ], { source: `${NOTES} p. 3 (DiscountCalculator)` }),
    S("c04-picture", "picture", "Picture a power strip",
      st(box("wall", "house wiring", 200, 300), box("strip", "power strip", 500, 300),
        chip("d1", "lamp", 800, 160), chip("d2", "fan", 800, 300), chip("d3", "laptop", 800, 440, H)),
      [
        R("Think of a power strip. To use a new device, you plug it in. Nobody opens the wall and rewires the house.", [arrow("wall", "strip"), arrow("d1", "strip"), arrow("d2", "strip")]),
        R("The strip is fixed and tested. ==New devices just fit its socket shape.== We want the discount code to work the same way: a fixed socket, and each discount plugs in.", [appear("d3"), arrow("d3", "strip")]),
      ], { source: `${GUIDE} (analogy: a power strip)` }),
    S("c04-build1", "build", "One class per discount behind an interface",
      st(box("if", "interface Discount", 500, 70, H), code("ifm", "double apply(double price);", 500, 150, H),
        box("c1", "RegularDiscount", 230, 290, H), box("c2", "PremiumDiscount", 770, 290, H),
        code("b1", "price * 0.95", 230, 370, H), code("b2", "price * 0.80", 770, 370, H),
        code("old", "if-else chain", 500, 480, { tone: "trap" })),
      [
        R("Step 1: describe what every discount can do, with no details. That is an interface, Discount, with one method: apply(price).", [appear("if", "ifm")]),
        R("Step 2: give each discount its own class. RegularDiscount returns price * 0.95. PremiumDiscount returns price * 0.80. Each one implements Discount.", [appear("c1", "c2", "b1", "b2"), arrow("c1", "if"), arrow("c2", "if")]),
        R("The if-else chain is no longer needed. ++Choosing the behaviour is now done by choosing the object++, not by testing a string.", [hide("old")]),
      ], { source: `${NOTES} p. 3 (interface Discount, RegularDiscount, PremiumDiscount)` }),
    S("c04-build2", "build", "Add a discount, edit nothing",
      st(box("if", "interface Discount", 500, 60),
        box("c1", "Regular", 170, 190), box("c2", "Premium", 500, 190), box("c3", "FestivalDiscount", 830, 190, { tone: "reason", hidden: true }),
        code("b3", "price * 0.70", 830, 270, H),
        box("co", "Checkout.finalPrice(price, d)", 500, 370),
        code("o1", "finalPrice(1000, Premium)  → 800.0", 500, 460, H),
        code("o2", "finalPrice(1000, Festival) → 700.0", 500, 520, H),
        label("zero", "edited: 0", 830, 330, { tone: "reason", hidden: true })),
      [
        R("Checkout only knows the interface. finalPrice(price, d) just returns d.apply(price). Give it 1000 and a PremiumDiscount: 1000 × 0.80 = 800.0.", [arrow("c1", "if"), arrow("c2", "if"), arrow("co", "if"), appear("o1")]),
        R("Now the festival discount arrives. We ==add one new class==, FestivalDiscount, returning price * 0.70. Checkout gets 1000 × 0.70 = 700.0.", [appear("c3", "b3", "o2"), arrow("c3", "if")]),
        R("Count the existing classes we edited: zero. ++Checkout, Regular and Premium are untouched, so they cannot break.++", [appear("zero"), mark("co")]),
      ], { source: `${NOTES} pp. 3–4 (FestivalDiscount; output 800.0, 700.0)` }),
    S("c04-name", "name", "Name it: OCP",
      st(code("n1", "open for extension", 500, 160, H), code("n2", "closed for modification", 500, 250, H),
        label("n3", "new behaviour = a new class", 500, 340, { tone: "reason", hidden: true }),
        label("n4", "tools: interface + polymorphism", 500, 410, H)),
      [
        R("This is the **OCP**, the Open/Closed Principle, the O of SOLID: software should be open for extension but closed for modification.", [appear("n1", "n2")]),
        R("Open for extension: you can add new behaviour, such as FestivalDiscount. Closed for modification: you add it by writing new code, not by editing code that already works.", [appear("n3")]),
        R("The tools are an interface plus polymorphism: one call, d.apply(price), runs whichever class you pass in. Block 04's Strategy pattern is exactly this shape.", [appear("n4")], YR("naya feature, nayi class; purani class ko haath mat lagao.")),
      ], { source: `${NOTES} p. 4 (Remember box); Practice Bank A.15` }),
    S("c04-watch", "watchout", "Watch out: 'closed' does not mean 'never touch'",
      st(code("w1", "B. Once written, a class can never be edited", 500, 140, { tone: "trap", hidden: true }),
        code("w2", "C. Open for extension, closed for modification", 500, 240, { tone: "reason", hidden: true }),
        code("w3", "sendEmail(), sendSMS(), sendPush() …", 500, 380, { tone: "trap", hidden: true }),
        label("w4", "still edits the service for each new type", 500, 440, H)),
      [
        R("The mid-sem asked for the definition. !!One option said a class can never be edited for any reason.!! That goes too far: you still fix bugs. OCP is only about adding new behaviour.", [appear("w1", "w2")]),
        R("A second near miss: replacing the if-else with one method per type, like sendEmail() and sendSMS(). It looks tidy, but a new type still means editing the same class. ==Ask: does a new type need an edit?==", [appear("w3", "w4")]),
      ], { source: "Mid-sem Q5 (option B); Mid-sem Q17 (option C)" }),
    S("c04-check", "check", "Check: Mid-sem Q17",
      st(code("q0", "class NotificationService {", 500, 70),
        code("q1", "void send(String type, String message) {", 500, 135),
        code("q2", "if (type.equals(\"EMAIL\")) ... Email", 500, 200),
        code("q3", "else if (type.equals(\"SMS\")) ... SMS", 500, 265),
        code("q4", "else if (type.equals(\"PUSH\")) ... Push", 500, 330),
        label("q5", "each branch prints \"Sending <type>: \" + message", 500, 400)),
      [R("This is the mid-sem's question; the code on the stage is its code. SMS means Short Message Service, a phone text message.")],
      { source: "Mid-sem Q17 (instructor's key: B)",
        check: {
          prompt: "Consider the NotificationService on the stage: send(type, message) uses if / else-if on \"EMAIL\", \"SMS\" and \"PUSH\". The application needs to support more notification types such as WHATSAPP and SLACK in the future. Which design would make the system easier to extend without modifying the existing notification-sending logic?",
          options: ["Add a new else-if condition inside send() whenever a new notification type is introduced.", "Create a common Notification interface with separate implementations for each notification type, and let the service work with the interface.", "Add separate methods such as sendEmail(), sendSMS(), and sendPush() inside NotificationService for each supported notification type.", "Create a separate NotificationService class for every notification type and let each service contain its own notification-sending implementation."],
          answer: 1,
          why: "This is the Discount fix again. One Notification interface, one class per type (EmailNotification, SmsNotification, and later WhatsAppNotification), and a service that only talks to the interface. A new type is a new class and the service never changes: open for extension, closed for modification.",
          wrong: {
            0: "Another else-if is exactly the edit OCP forbids: the tested send() method changes for every new type.",
            2: "Separate methods still live inside NotificationService, so every new type still edits that class.",
            3: "A whole service per type copies the service logic many times and gives the callers no common type to work with.",
          },
        } }),
    S("c04-exam", "exam", "Exam line: OCP",
      st(code("e1", "if-else on a type → OCP", 500, 150), code("e2", "fix: interface + one class per type", 500, 250, H),
        code("e3", "\"requires editing existing code\"", 500, 350, { tone: "look", hidden: true })),
      [
        R("[[An if-else on a type that you must edit for every new type is the OCP signal; the fix is an interface with one class per type.]]"),
        R("Watch for the words 'requires editing existing, already-tested code'. The portal's shape area and payment processor questions, and the Fix Notification Service coding problem, all use this signal.", [appear("e2", "e3")]),
      ], { source: "Mid-sem Q5, Q17; re-exam Q2; SOLID SRP/OCP revision Q1, Q2, Q5" }),
  ]);

// ===== c05 · ISP =====
C("c05", "I · Interface Segregation (ISP)",
  "ISP = no class should be forced to implement methods it does not use. Spot empty or throwing methods from a big interface; split it into small ones.",
  [
    S("c05-why", "why", "A robot forced to eat",
      st(box("w", "interface Worker", 500, 70),
        code("w1", "work()", 300, 150), code("w2", "eat()", 500, 150), code("w3", "sleep()", 700, 150),
        box("h", "Human", 250, 300), box("r", "Robot", 750, 300),
        code("r1", "work() { … }", 750, 380, H), code("r2", "eat() { }", 650, 450, { tone: "trap", hidden: true }), code("r3", "sleep() { }", 850, 450, { tone: "trap", hidden: true })),
      [
        R("A Worker interface lists three methods: work(), eat() and sleep(). A Human implements all three, and each one does something real.", [arrow("h", "w")]),
        R("Now a Robot must also be a Worker. Java says: implement every method of the interface, or the class will not compile. Robot really works.", [arrow("r", "w"), appear("r1")]),
        R("But a robot does not eat or sleep. ==So the programmer writes eat() and sleep() with empty bodies==, just to make it compile. ++The Robot is forced to carry methods it never uses.++", [appear("r2", "r3")]),
      ], { source: "Portal: LSP, ISP, DIP revision Q5; " + `${NOTES} p. 5 (Worker/Robot)` }),
    S("c05-picture", "picture", "Picture a remote with 80 buttons",
      st(box("rem", "remote: 80 buttons", 300, 280), box("small", "remote: 5 buttons", 700, 280),
        label("l1", "you use 5", 300, 360, { tone: "trap", hidden: true }), label("l2", "exactly what you need", 700, 360, { tone: "reason", hidden: true })),
      [
        R("Imagine a TV remote with 80 buttons when you only ever press 5. You must hold, carry and learn all 80. Any of the 75 extra buttons can be pressed by mistake.", [appear("l1")]),
        R("A small remote with just your 5 buttons is easier to use and harder to misuse. ==Smaller is better when each user needs a different part.==", [appear("l2")]),
      ], { source: `${GUIDE} (analogy: a TV remote with 80 buttons)` }),
    S("c05-build", "build", "Split the big interface",
      st(box("w", "interface Worker", 500, 70, { tone: "trap" }),
        box("i1", "Workable", 200, 200, H), box("i2", "Eatable", 500, 200, H), box("i3", "Sleepable", 800, 200, H),
        code("m1", "work()", 200, 280, H), code("m2", "eat()", 500, 280, H), code("m3", "sleep()", 800, 280, H),
        box("h", "Human", 350, 450, H), box("r", "Robot", 750, 450, H),
        label("note", "Java lets one class implement many interfaces", 500, 545, H)),
      [
        R("Break Worker into three small interfaces, one per ability: Workable with work(), Eatable with eat(), Sleepable with sleep().", [hide("w"), appear("i1", "i2", "i3", "m1", "m2", "m3")]),
        R("Human implements all three, because a human really does all three. In Java, one class can implement many interfaces, so this costs nothing.", [appear("h", "note"), arrow("h", "i1"), arrow("h", "i2"), arrow("h", "i3")]),
        R("Robot implements only Workable. ++No empty methods, nothing faked.++ Each class picks exactly the abilities it has.", [appear("r"), arrow("r", "i1"), mark("r")]),
      ], { source: `${NOTES} p. 6 (Workable, Eatable)` }),
    S("c05-name", "name", "Name it: ISP, fat interface",
      st(code("n1", "no class forced to use what it doesn't need", 500, 150, H),
        box("fat", "Worker: work, eat, sleep", 500, 280, { tone: "trap", hidden: true }),
        label("fix", "→ Workable · Eatable · Sleepable", 500, 360, { tone: "reason", hidden: true })),
      [
        R("This is the **ISP**, the Interface Segregation Principle, the I of SOLID: clients should not be forced to depend on methods they do not use. 'Segregation' means separating.", [appear("n1")]),
        R("An interface with more methods than most of its implementers need is a **fat interface**. Worker was one. The fix is always the same: split it into small, focused interfaces.", [appear("fat", "fix")], YR("jo method use nahi hota, use zabardasti mat thopo.")),
      ], { source: `${GUIDE}; Practice Bank A.16` }),
    S("c05-watch", "watchout", "Watch out: empty is still a violation",
      st(code("e1", "public void eat() { }", 300, 180), code("e2", "public void sleep() { }", 300, 260),
        label("claim", "\"no exception, no problem\"", 300, 340, { tone: "trap" }),
        box("truth", "still forced to exist", 750, 220, H),
        label("t2", "a caller may still call them", 750, 300, { tone: "reason", hidden: true })),
      [
        R("The portal tested this exact excuse. A developer says: I left eat() and sleep() empty, nothing throws, so there is no problem."),
        R("!!It is still a violation.!! The Robot is still forced to have methods it does not need. Empty or throwing makes no difference: ISP is about being forced to implement them at all.", [appear("truth", "t2"), arrow("e1", "truth")]),
      ], { source: "Portal: LSP, ISP, DIP revision Q5; guide p3 'Empty bodies are still an ISP violation'" }),
    S("c05-check", "check", "Check: the Robot excuse (portal quiz)",
      st(box("w", "interface Worker", 500, 70), code("w1", "work(); eat(); sleep();", 500, 150),
        box("r", "Robot implements Worker", 500, 270), code("r1", "work() prints \"Working\"", 500, 350), code("r2", "eat() { }   sleep() { }", 500, 420)),
      [R("This portal question has the code on the stage. Think about what the Robot is forced to do.")],
      { source: "Portal: LSP, ISP, DIP revision Q5 (no key on the portal; answer from Practice Bank A.16)",
        check: {
          prompt: "A developer writes interface Worker { work(); eat(); sleep(); } and class Robot implements Worker, with work() printing \"Working\" and eat() and sleep() left empty. They say: \"I left eat() and sleep() empty — no exception, no problem.\" Is this still an ISP violation?",
          options: ["No — empty methods mean there's no violation", "No — as long as nothing throws, ISP is satisfied", "Yes — Robot is forced to implement methods it does not actually need", "Yes — but only because Robot should extend Worker, not implement it"],
          answer: 2,
          why: "ISP is broken the moment a class is forced to implement methods it does not need. Empty bodies only hide the problem: the fat Worker interface still drags eat() and sleep() into Robot. The fix is to split Worker into Workable, Eatable and Sleepable and let Robot implement only Workable.",
          wrong: {
            0: "An empty body is still a forced method. Callers can still call robot.eat() and silently get nothing.",
            1: "Throwing or not throwing does not matter for ISP. Being forced to write the method is the violation.",
            3: "extends and implements is not the issue. A class implements an interface; the problem is the size of the interface.",
          },
        } }),
    S("c05-exam", "exam", "Exam line: ISP",
      st(code("e1", "empty / throwing forced methods → ISP", 500, 150), code("e2", "fix: small one-ability interfaces", 500, 250, H),
        code("e3", "Printer: print, scan, fax", 500, 350, H)),
      [
        R("[[A class forced to write methods it does not use, even empty ones, is the ISP signal; split the fat interface.]]"),
        R("Other forms: a Printer interface with print(), scan() and fax() where BasicPrinter leaves two empty. The portal's Vehicle System and Ride Sharing coding problems are ISP splits.", [appear("e2", "e3")]),
      ], { source: `${NOTES} p. 8 (practice table #4); portal coding list #12` }),
  ]);

// ===== c06 · LSP =====
C("c06", "L · Liskov Substitution (LSP)",
  "LSP = a child must work anywhere its parent is expected. A method that receives the parent and breaks when given the child (Penguin.fly() throws) is an LSP violation.",
  [
    S("c06-why", "why", "A method that trusts every Bird",
      st(code("b0", "class Bird { void fly() { print(\"Flying\"); } }", 500, 70),
        code("b1", "class Penguin extends Bird {", 500, 150),
        code("b2", "void fly() { throw new Unsupported...(); }", 500, 210, { tone: "trap" }),
        code("rel", "static void release(Bird b) { b.fly(); }", 500, 330, H),
        label("q", "written for Bird; what happens with a Penguin?", 500, 420, { tone: "look", hidden: true })),
      [
        R("Your teacher's Bird class has fly(), which prints Flying. Penguin extends Bird. Penguins cannot fly, so Penguin overrides fly() to throw an UnsupportedOperationException."),
        R("Elsewhere, someone writes release(Bird b), which simply calls b.fly(). It was written and tested with ordinary birds. ==It accepts any Bird, and a Penguin is a Bird.==", [appear("rel", "q")]),
      ], { source: `${NOTES} p. 4 (Bird, Penguin, release)` }),
    S("c06-picture", "picture", "Picture a toy duck",
      st(box("d1", "real duck", 260, 230), box("d2", "toy duck", 740, 230),
        label("l1", "quacks when you call it", 260, 310), label("l2", "needs batteries first", 740, 310, { tone: "trap", hidden: true })),
      [
        R("A pond-keeper's code says: take any duck and make it quack. A real duck quacks. Now someone hands over a toy duck that looks the same.", [arrow("d1", "d2")]),
        R("The toy only quacks if you put batteries in first. ==It looks like a duck but cannot be used like one.== Code that trusted 'any duck' now fails.", [appear("l2")]),
      ], { source: `${GUIDE} (analogy: a toy duck that needs batteries)` }),
    S("c06-build1", "build", "Hand release() three birds",
      st(box("rel", "release(Bird b)", 500, 270),
        chip("k1", "new Bird()", 170, 90), chip("k2", "new Sparrow()", 500, 90, H), chip("k3", "new Penguin()", 830, 90, H),
        code("o1", "Flying", 170, 450, H), code("o2", "Flying", 500, 450, H), code("o3", "Exception!", 830, 450, { tone: "trap", hidden: true })),
      [
        R("Call release() with a plain Bird. It calls fly(), which prints Flying. Fine.", [appear("o1"), arrow("k1", "rel"), arrow("rel", "o1")]),
        R("Call it with a Sparrow, a child of Bird that keeps the parent's fly(). It prints Flying too. The child works wherever the parent works.", [appear("k2", "o2"), arrow("k2", "rel"), arrow("rel", "o2")]),
        R("Now call it with a Penguin. The same line, b.fly(), throws an exception and the program crashes. ++release() did nothing wrong; the child broke the parent's promise.++", [appear("k3", "o3"), arrow("k3", "rel"), arrow("rel", "o3"), mark("o3")]),
      ], { source: `${NOTES} p. 4 ("fine for a Bird, crashes for a Penguin")` }),
    S("c06-build2", "build", "The classic second example: Square",
      st(code("s0", "Rectangle r = new Square();", 500, 70),
        code("s1", "r.setWidth(5);", 500, 150, H), code("s2", "r.setHeight(4);", 500, 220, H),
        code("s3", "r.area()", 500, 310, H),
        chip("exp", "expected 5 × 4 = 20", 270, 420, { tone: "reason", hidden: true }), chip("got", "Square gives 4 × 4 = 16", 730, 420, { tone: "trap", hidden: true })),
      [
        R("A textbook version: Square extends Rectangle. A square must keep equal sides, so Square changes setWidth() and setHeight() to set both sides.", []),
        R("Code written for a Rectangle sets the width to 5, then the height to 4, and expects an area of 20.", [appear("s1", "s2", "s3", "exp")]),
        R("With a Square inside, setHeight(4) also sets the width to 4. ==The area is 16, not 20.== Nothing threw an error, but the caller was surprised. ++Surprising behaviour breaks substitution too.++", [appear("got"), mark("got")]),
      ], { source: `${NOTES} p. 5 ('Square extends Rectangle'); ${GUIDE} (Square.setWidth changes height)` }),
    S("c06-name", "name", "Name it: LSP",
      st(code("n1", "child usable wherever the parent is", 500, 120, H),
        label("f1", "red flag: throws \"not supported\"", 500, 240, { tone: "trap", hidden: true }),
        label("f2", "red flag: does nothing where the parent acts", 500, 300, { tone: "trap", hidden: true }),
        label("f3", "red flag: caller needs an instanceof check", 500, 360, { tone: "trap", hidden: true })),
      [
        R("This is the **LSP**, the Liskov Substitution Principle, the L of SOLID, named after Barbara Liskov: objects of a child class must be usable wherever the parent is expected, without breaking the program.", [appear("n1")]),
        R("Your teacher's red flags: a child that throws 'not supported', a child that does nothing where the parent does something, or a caller that must check the exact type before using it.", [appear("f1", "f2", "f3")], YR("child ko parent ki jagah rakho; program na toote, tabhi LSP theek.")),
      ], { source: `${NOTES} p. 5 (Spot it box); SDSE quiz contest Q3` }),
    S("c06-watch", "watchout", "Watch out: the Penguin question everyone misses",
      st(code("w0", "A method receives a Bird and calls fly()", 500, 80, { tone: "look" }),
        code("wd", "D. ISP: Penguin forced to depend on…", 500, 200, { tone: "trap", hidden: true }),
        label("wd2", "no interface anywhere in this code", 500, 260, { tone: "trap", hidden: true }),
        code("wc", "C. LSP: Penguin can't safely substitute a Bird", 500, 370, { tone: "reason", hidden: true }),
        label("wc2", "a caller breaks on substitution", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Mid-sem Q16 is the most missed SOLID question. Read the question's own story first: a method receives a Bird and calls fly() on it."),
        R("!!Option D, ISP, sounds right!!: a penguin is forced to have fly(). But there is no interface in this code at all, just a class and its child.", [appear("wd", "wd2")]),
        R("The story is about a caller that breaks when handed the child. That is substitution, so the answer is LSP. Underline 'a method receives a Bird'.", [appear("wc", "wc2")]),
      ], { source: "Mid-sem Q16 (learner chose D; key C); Practice Bank A.16" }),
    S("c06-check", "check", "Check: Mid-sem Q16",
      st(code("q0", "class Bird {", 500, 80), code("q1", "void fly() { System.out.println(\"Flying\"); }", 500, 140),
        code("q2", "class Penguin extends Bird {", 500, 230), code("q3", "@Override void fly() {", 500, 290),
        code("q4", "throw new UnsupportedOperationException(); }", 500, 350)),
      [R("This is the mid-sem question with its code on the stage. Use the story test from the last screen.")],
      { source: "Mid-sem Q16 (instructor's key: C)",
        check: {
          prompt: "Consider the Bird and Penguin code on the stage. A method receives a Bird object and calls fly() on it. Which SOLID principle is violated?",
          options: ["SRP, because Bird contains behavior that should be separated", "OCP, because Bird cannot support additional types of birds", "LSP, because Penguin cannot safely substitute a Bird that is expected to fly", "ISP, because Penguin is forced to depend on behavior that belongs to another interface"],
          answer: 2,
          why: "The method was written for a Bird and calls fly(). When it is handed a Penguin, the same call throws. A child that cannot safely replace its parent breaks the Liskov Substitution Principle. The instructor's note: Penguin changes the expected behaviour of its parent by throwing an exception.",
          wrong: {
            0: "Bird has one small job, flying. Nothing here mixes jobs that change for different reasons.",
            1: "New birds can be added as new child classes; the problem is that one of them breaks callers, not that the code must be edited.",
            3: "There is no interface in this code, just a class hierarchy. ISP is about fat interfaces forcing unused methods; the story here is a caller breaking on substitution.",
          },
        } }),
    S("c06-exam", "exam", "Exam line: LSP",
      st(code("e1", "child throws / surprises a caller → LSP", 500, 160), code("e2", "ReadOnlyList.add() throws → LSP", 500, 260, H)),
      [
        R("[[When a method receives the parent and breaks with a child (a throwing override, an ignored call, a surprising result), answer LSP.]]"),
        R("The re-exam repeated the pattern: ReadOnlyList extends MyList and its add() throws. The portal's Meta coding problem has WhatsApp throwing on startLiveStream(). Same answer each time.", [appear("e2")]),
      ], { source: "Mid-sem Q16; re-exam Q16; portal coding list #5 (Meta Social Media)" }),
  ]);

// ===== c07 · The Penguin fix: LSP problem, ISP-style cure =====
C("c07", "The Penguin fix: LSP problem, ISP-style cure",
  "The Penguin is an LSP violation; its cleanest fix moves fly() into a separate Flyable interface (an ISP-style split). Tell LSP from ISP by the story the question tells.",
  [
    S("c07-why", "why", "Diagnosis and cure are different words",
      st(box("diag", "what is broken? → LSP", 300, 200), box("cure", "cleanest fix? → split out fly()", 700, 200, H),
        label("dl", "a caller breaks on a Penguin", 300, 280), label("cl", "only fliers promise to fly", 700, 280, H)),
      [
        R("Questions about the Penguin come in two kinds. One asks what is broken: a caller breaks when handed a Penguin, so the diagnosis is LSP."),
        R("The other asks for the cleanest fix. ==The fix stops Penguin from ever promising to fly==, and that is done by splitting an interface. A doctor names the illness, then picks the medicine.", [appear("cure", "cl")]),
      ], { source: "Portal: LSP, ISP, DIP revision Q2; guide p3 'Penguin fix'" }),
    S("c07-build1", "build", "Move fly() out of Bird",
      st(box("bird", "class Bird", 250, 80), code("eat", "eat()", 170, 160), code("fly", "fly()", 330, 160, { tone: "trap" }),
        box("fl", "interface Flyable", 750, 80, H),
        box("sp", "Sparrow", 250, 330, H), box("pg", "Penguin", 750, 330, H), code("sw", "swim()", 750, 410, H),
        code("rel", "static void release(Flyable f)", 500, 520, H),
        label("nc", "release(new Penguin()) won't compile", 250, 430, { tone: "reason", hidden: true })),
      [
        R("Your teacher's fix. Take fly() out of Bird. Bird keeps what every bird really does, like eat(). fly() moves into a new interface, Flyable.", [appear("fl"), copy("fly", [750, 160], "fly2"), hide("fly"), tone("ink", "fly2")]),
        R("Sparrow extends Bird and implements Flyable. Penguin only extends Bird and adds swim(). ++Penguin never promises to fly, so it never has to break a promise.++", [appear("sp", "pg", "sw"), arrow("sp", "bird"), arrow("sp", "fl"), arrow("pg", "bird")]),
        R("Now release() asks for a Flyable. A Sparrow fits. Passing a Penguin will not even compile: ==the mistake is caught before the program runs.==", [appear("rel", "nc")]),
      ], { source: `${NOTES} pp. 4–5 (Flyable, Sparrow, Penguin.swim, release(Flyable))` }),
    S("c07-build2", "build", "Telling LSP and ISP apart",
      tb("lspisp"),
      [
        R("Here is the exam test. Read the question's story. If a method receives the parent, calls it, and breaks with a child, it is LSP. If a class must write methods it never uses, it is ISP.", [set("question says:LSP", LSPISP["question says:LSP"]), set("question says:ISP", LSPISP["question says:ISP"])]),
        R("The smells differ too. LSP: a child that throws or silently does nothing. ISP: empty bodies, caused by a fat interface.", [set("smell:LSP", LSPISP["smell:LSP"]), set("smell:ISP", LSPISP["smell:ISP"])]),
        R("The fixes: LSP needs the class family redesigned; ISP needs the interface split. ==For the Penguin, the redesign is a split==, so both words appear in its questions.", [set("fix:LSP", LSPISP["fix:LSP"]), set("fix:ISP", LSPISP["fix:ISP"]), mark("fix:ISP")]),
      ], { source: "Guide p3 'LSP vs ISP'; Practice Bank A.16" }),
    S("c07-name", "name", "Name it: role interface",
      st(box("f", "Flyable", 230, 200), box("s", "Swimmable", 500, 200), box("w", "Workable", 770, 200),
        code("say", "ISP is SRP applied to interfaces", 500, 380, H)),
      [
        R("A small interface that stands for one ability, like Flyable, Swimmable or Workable, is a **role interface**. A class takes on only the roles it can really play."),
        R("Your teacher's phrase: ISP is SRP applied to interfaces. Like a class, an interface should have one focused purpose.", [appear("say")], YR("Penguin: bimari LSP, dawai ISP-style split.")),
      ], { source: "Portal: LSP, ISP, DIP revision Q3; guide p3" }),
    S("c07-watch", "watchout", "Watch out: the same trap in new clothes",
      st(code("a0", "class ReadOnlyList extends MyList {", 500, 80),
        code("a1", "void add(int x) { throw …; } }", 500, 140),
        label("a2", "a method receives a MyList and calls add()", 500, 210, { tone: "look" }),
        code("b0", "WhatsApp.startLiveStream() throws", 500, 350, H),
        label("b1", "fix: LiveStreamPlatform only for FB, Insta", 500, 420, { tone: "reason", hidden: true })),
      [
        R("The re-exam used a list instead of a bird. ReadOnlyList extends MyList, and its add() throws. !!An ISP option said it 'depends on an unused method'.!! But the story is again a caller handed the parent type, so it is LSP."),
        R("The portal's Meta coding problem is the same shape: WhatsApp cannot live-stream. The fix adds a LiveStreamPlatform level that only Facebook and Instagram extend.", [appear("b0", "b1")]),
      ], { source: "Re-exam Q16 (no key; guide answer C, LSP); portal coding list #5" }),
    S("c07-check", "check", "Check: the cleanest Penguin fix (portal quiz)",
      st(box("b", "Bird", 500, 120), box("p", "Penguin", 500, 300), code("pf", "fly() → throws", 500, 380, { tone: "trap" })),
      [R("This portal question asks for the fix, not the diagnosis. Remember the two different words.")],
      { source: "Portal: LSP, ISP, DIP revision Q2 (no key on the portal; answer from guide p3 and Practice Bank A.16)",
        check: {
          prompt: "A Penguin extends Bird overrides fly() to throw an exception because penguins can't fly. What's the cleanest SOLID-aligned fix?",
          options: ["LSP — keep fly() and allow exceptions for non-flying birds", "ISP — separate flying behaviour into a Flyable interface", "SRP — remove fly() and give each bird fewer responsibilities", "OCP — make Bird concrete and extend it for flying behaviour"],
          answer: 1,
          why: "The violation is LSP, but this question asks for the cleanest fix. Moving fly() into a separate Flyable interface means only birds that really fly promise to fly. Penguin never inherits fly(), so it never has to throw. That split is an ISP-style fix.",
          wrong: {
            0: "Keeping fly() and allowing exceptions is the violation itself: callers that trust Bird still crash.",
            2: "Removing fly() everywhere breaks the birds that do fly, and the problem is not one class doing several jobs.",
            3: "Extending a concrete Bird for flying keeps the inheritance that caused the trouble and does not stop a Penguin from being passed in.",
          },
        } }),
    S("c07-exam", "exam", "Exam line: the Penguin family",
      st(code("e1", "\"which is violated?\" → LSP", 500, 160), code("e2", "\"cleanest fix?\" → Flyable (ISP-style)", 500, 260, H)),
      [
        R("[[Penguin questions: 'which principle is violated' is LSP; 'cleanest fix' is a separate Flyable interface, an ISP-style split.]]"),
        R("For a class forced to write unused methods, with no caller that breaks, answer ISP. Read the story, not the bird: the same Penguin can sit behind either word, and the question's wording decides.", [appear("e2")]),
      ], { source: "Mid-sem Q16; LSP-ISP-DIP revision Q2; Practice Bank A.16" }),
  ]);

// ===== c08 · DIP =====
C("c08", "D · Dependency Inversion (DIP)",
  "DIP = high-level and low-level modules both depend on abstractions. Spot `new ConcreteClass()` inside a service; fix with an interface injected through the constructor.",
  [
    S("c08-why", "why", "OrderService builds its own email sender",
      st(code("o0", "class OrderService {", 500, 70),
        code("o1", "private EmailService service = new EmailService();", 500, 140, { tone: "trap" }),
        code("o2", "void placeOrder() { ... service.send(...); }", 500, 210),
        label("p1", "switch to SMS? edit OrderService", 500, 330, { tone: "trap", hidden: true }),
        label("p2", "unit test? a real email gets sent", 500, 390, { tone: "trap", hidden: true })),
      [
        R("Your teacher's OrderService places an order and then sends a confirmation. It creates its own EmailService with `new`, right inside the class."),
        R("The business now wants SMS (Short Message Service) text messages instead of email. ==You must open OrderService and edit it==, even though ordering has not changed.", [appear("p1")]),
        R("Testing is hard too. To test placeOrder(), you cannot avoid sending a real email, because OrderService builds the real sender itself.", [appear("p2")]),
      ], { source: `${NOTES} p. 6 (OrderService creates EmailService)` }),
    S("c08-picture", "picture", "Picture a lamp and a socket",
      st(box("lamp", "lamp", 200, 300), box("sock", "wall socket", 500, 300), box("pp", "power plant", 820, 180), box("sol", "solar panel", 820, 420, H)),
      [
        R("A lamp is not soldered to the power plant. It has a plug that fits a standard socket. The socket is the agreement in the middle.", [arrow("lamp", "sock"), arrow("pp", "sock")]),
        R("Switch the house to solar power and the lamp does not change at all. ==Both sides depend on the socket shape, not on each other.==", [appear("sol"), arrow("sol", "sock")]),
      ], { source: `${GUIDE} (analogy: a lamp plugs into a socket)` }),
    S("c08-build1", "build", "Which way does the arrow point?",
      st(box("os", "OrderService", 500, 90), label("osl", "business logic", 500, 160),
        box("es", "EmailService", 500, 330), label("esl", "a detail: how to send", 500, 400),
        box("sms", "SmsService", 830, 330, H), label("x", "can't get in without an edit", 830, 400, { tone: "trap", hidden: true })),
      [
        R("Draw the classes. OrderService holds the important business logic. EmailService is a detail: just one way of sending a message.", [arrow("os", "es", "new")]),
        R("The arrow points from the important class straight down to the detail. ++The business logic depends on the detail.++ Change the detail and the business class must change too.", [mark("os")]),
        R("SmsService wants to join, but there is nowhere for it to plug in. The only way is to edit OrderService.", [unmark("os"), appear("sms", "x")]),
      ], { source: `${NOTES} p. 6 ("BAD: OrderService → EmailService")` }),
    S("c08-build2", "build", "Put a socket in the middle",
      st(box("os", "OrderService", 500, 70),
        box("ms", "interface MessageService", 500, 240, H), code("msm", "void send(String msg);", 500, 310, H),
        box("es", "EmailService", 250, 460), box("sms", "SmsService", 750, 460, H),
        label("up", "both arrows now point up", 500, 550, { tone: "reason", hidden: true })),
      [
        R("Add an interface in the middle, MessageService, with one method: send(msg). OrderService will talk only to it.", [appear("ms", "msm"), arrow("os", "ms")]),
        R("EmailService and SmsService both implement MessageService. ==Look at the arrows: the details now point up at the interface.== The dependency has been turned upside down.", [appear("sms", "up"), arrow("es", "ms"), arrow("sms", "ms")]),
      ], { source: `${NOTES} p. 6 ("GOOD: OrderService → MessageService ← EmailService, SmsService")` }),
    S("c08-build3", "build", "Hand it in from outside",
      st(code("c0", "private final MessageService service;", 500, 70),
        code("c1", "OrderService(MessageService service) {", 500, 135),
        code("c2", "this.service = service; }", 500, 200),
        code("u1", "new OrderService(new SmsService()).placeOrder();", 500, 300, H),
        code("r1", "Order placed", 500, 380, H), code("r2", "SMS: Your order is confirmed", 500, 440, H),
        label("t", "a test can pass a fake sender", 500, 520, { tone: "reason", hidden: true })),
      [
        R("OrderService no longer says `new`. It keeps a MessageService field and receives the real sender as a constructor argument."),
        R("Whoever creates the OrderService chooses the sender. Pass an SmsService and placeOrder() prints Order placed, then SMS: Your order is confirmed.", [appear("u1", "r1", "r2"), trace("u1", "r1", "r2")]),
        R("Pass an EmailService and you get the email line instead. ++OrderService never changed.++ In a test you can pass a fake sender that sends nothing.", [appear("t")]),
      ], { source: `${NOTES} p. 7 (constructor; output "Order placed / SMS: Your order is confirmed")` }),
    S("c08-name", "name", "Name it: DIP, high-level and low-level modules",
      st(box("hi", "OrderService", 500, 80), label("hil", "high-level", 500, 150, H),
        box("ab", "MessageService", 500, 290), label("abl", "abstraction", 500, 360, H),
        box("lo", "EmailService · SmsService", 500, 480), label("lol", "low-level", 680, 540, H)),
      [
        R("First, name the two sides. A **high-level module** holds the business rules, like OrderService. A **low-level module** is a detail, like EmailService.", [appear("hil", "lol")]),
        R("The rule is the **DIP**, the Dependency Inversion Principle, the D of SOLID: high-level modules should not depend on low-level modules; both should depend on abstractions, here the MessageService interface.", [appear("abl"), arrow("hi", "ab"), arrow("lo", "ab")]),
        R("The old design, where a class builds its own concrete helper and cannot work without it, is called **tight coupling**. DIP removes it.", [], YR("upar wali class interface par tike, concrete class par nahi.")),
      ], { source: "Demo Q7; re-exam Q4; Practice Bank A.17" }),
    S("c08-name2", "name", "Name it: dependency injection",
      st(code("i1", "new OrderService(new SmsService())", 500, 150),
        label("i2", "the dependency comes in from outside", 500, 230, { tone: "reason", hidden: true }),
        box("p", "DIP = the principle", 300, 400, H), box("t", "injection = the technique", 700, 400, H)),
      [
        R("Passing a class the objects it needs from outside, instead of letting it build them, is **dependency injection**. Passing them through the constructor is **constructor injection**, the form your exam expects.", [appear("i2")]),
        R("Keep the two words apart. ==DIP is the principle==: depend on abstractions. Injection is the technique you use to follow it.", [appear("p", "t")]),
      ], { source: `${NOTES} p. 7 (Remember box); guide p3 'DIP is not the same as dependency injection'` }),
    S("c08-watch", "watchout", "Watch out: the reversed definition",
      st(code("w1", "A. high-level depends directly on low-level", 500, 150, { tone: "trap", hidden: true }),
        code("w2", "B. both depend on abstractions", 500, 250, { tone: "reason", hidden: true }),
        code("w3", "make MySQLDatabase a singleton", 500, 390, { tone: "trap", hidden: true }),
        label("w4", "still one concrete class, now global too", 500, 450, H)),
      [
        R("The demo's definition question put the bad design as option A. !!'High-level modules should depend directly on low-level modules' describes the smell, not the rule.!!", [appear("w1", "w2")]),
        R("Another near miss from the mid-sem: making the database class a singleton, meaning only one object of it may exist (block 04). The service still names one concrete class, so nothing is inverted.", [appear("w3", "w4")]),
      ], { source: "Demo Q7 (option A); Mid-sem Q18 (option D)" }),
    S("c08-check", "check", "Check: Mid-sem Q18",
      st(code("q0", "class MySQLDatabase {", 500, 70), code("q1", "void save(String data) { … \"Saved to MySQL\" }", 500, 130),
        code("q2", "class OrderService {", 500, 230), code("q3", "private MySQLDatabase db = new MySQLDatabase();", 500, 290),
        code("q4", "void placeOrder(String order) { db.save(order); }", 500, 350)),
      [R("This 6-mark mid-sem question has its code on the stage. Find the `new`, then pick the fix.")],
      { source: "Mid-sem Q18 (instructor's key: B)",
        check: {
          prompt: "The application now needs to support MySQL, MongoDB, and PostgreSQL without modifying OrderService whenever a new database is introduced. Which change most appropriately addresses the SOLID violation?",
          options: ["Create MongoDB and PostgreSQL classes that extend MySQLDatabase and select one using conditional logic", "Create a Database interface, make each database implementation implement it, and inject Database into OrderService", "Add saveMySQL(), saveMongoDB(), and savePostgreSQL() methods inside OrderService and call the required method", "Make MySQLDatabase a singleton and add configuration inside it to dynamically switch between different database implementations"],
          answer: 1,
          why: "OrderService builds a concrete MySQLDatabase itself: tight coupling. Give it a Database interface, let MySQL, MongoDB and PostgreSQL classes implement it, and inject the one you want through the constructor. OrderService then depends only on the abstraction, and a new database never edits it.",
          wrong: {
            0: "Extending MySQLDatabase and picking one with if-else brings back the edit-for-every-type chain, and a MongoDB is not a kind of MySQL.",
            2: "Three save methods inside OrderService mean editing it for every new database: the opposite of the goal.",
            3: "A singleton keeps the dependency on one concrete class and adds global state; nothing is inverted.",
          },
        } }),
    S("c08-exam", "exam", "Exam line: DIP",
      st(code("e1", "new Concrete() inside a service → DIP", 500, 150), code("e2", "fix: interface + constructor injection", 500, 250, H),
        code("e3", "\"switch MySQL to MongoDB without editing\"", 500, 350, { tone: "look", hidden: true })),
      [
        R("[[`new ConcreteClass()` inside a high-level class is the DIP signal; the fix is an interface injected through the constructor.]]"),
        R("Cue words: 'switch MySQL to MongoDB without modifying the service', or 'add a payment provider without changing the booking service'. The definition answer is always 'both depend on abstractions'.", [appear("e2", "e3")]),
      ], { source: "Mid-sem Q18; Demo Q7; LSP-ISP-DIP revision Q1; portal coding list #11" }),
  ]);

// ===== c09 · DIP and OCP together =====
C("c09", "DIP and OCP working together",
  "DIP makes OCP possible: a service that depends on an injected interface accepts new implementations without edits. if-else on type → OCP; `new Concrete()` → DIP.",
  [
    S("c09-why", "why", "The airline that keeps adding payment providers",
      st(box("fb", "FlightBookingService", 500, 90),
        box("st", "StripePayment", 500, 300), label("stl", "created inside with new", 500, 370, { tone: "trap" }),
        box("rz", "RazorpayPayment", 830, 300, H), label("rzl", "next month", 830, 370, H)),
      [
        R("The demo described an airline. At first, FlightBookingService creates a StripePayment object itself, so it can only ever pay through Stripe.", [arrow("fb", "st", "new")]),
        R("Next month the business adds Razorpay, then more providers. The team wants to add each one ==without touching the booking service==. Which design does that?", [appear("rz", "rzl")]),
      ], { source: "Demo Q9" }),
    S("c09-build", "build", "Interface plus injection: new providers just plug in",
      st(box("fb", "FlightBookingService", 500, 70),
        box("pg", "interface PaymentGateway", 500, 230, H),
        box("p1", "Stripe", 200, 410, H), box("p2", "Razorpay", 500, 410, H), box("p3", "PayPal", 800, 410, { tone: "reason", hidden: true }),
        label("z", "booking service edited: 0 lines", 500, 520, { tone: "reason", hidden: true })),
      [
        R("Apply DIP. Make a PaymentGateway interface. The booking service depends only on it and receives a provider through its constructor.", [appear("pg"), arrow("fb", "pg")]),
        R("Stripe and Razorpay implement PaymentGateway. Each is passed in from outside.", [appear("p1", "p2"), arrow("p1", "pg"), arrow("p2", "pg")]),
        R("A third provider arrives. We write one new class that implements PaymentGateway. ++The booking service is not edited at all.++ That is OCP, made possible by DIP.", [appear("p3", "z"), arrow("p3", "pg")]),
      ], { source: "Demo Q9; LSP-ISP-DIP revision Q4" }),
    S("c09-name", "name", "Name it: how OCP and DIP fit together",
      st(box("o", "OCP: add without editing", 270, 150), label("ol", "smell: if-else on a type", 270, 220, { tone: "trap" }),
        box("d", "DIP: depend on an abstraction", 730, 150), label("dl", "smell: new Concrete() inside", 730, 220, { tone: "trap" }),
        code("link", "DIP is how you reach OCP", 500, 400, H)),
      [
        R("The two are easy to mix up. OCP is about adding new behaviour without editing; its smell is an if-else on a type. DIP is about who you depend on; its smell is `new ConcreteClass()` inside a high-level class."),
        R("They work as a team: ==depending on an injected interface is what lets new classes plug in without edits==. An option that says 'depend on an interface injected through the constructor' names DIP.", [appear("link")], YR("if-else dikhe to OCP, new dikhe to DIP.")),
      ], { source: "Guide p3 'OCP vs DIP'; LSP-ISP-DIP revision Q4" }),
    S("c09-watch", "watchout", "Watch out: a refactor that looks like SRP",
      st(code("a0", "interface MessageSender { void send(String m); }", 500, 70),
        code("a1", "class AlertService {", 500, 140),
        code("a2", "private final MessageSender sender;", 500, 200),
        code("a3", "AlertService(MessageSender sender) {…}", 500, 260),
        code("b", "B. now has a single responsibility (SRP)", 500, 380, { tone: "trap", hidden: true }),
        code("a", "A. now depends on abstraction (DIP)", 500, 460, { tone: "reason", hidden: true })),
      [
        R("The re-exam showed this refactor of an earlier tightly coupled design and asked which SOLID improvement it shows."),
        R("!!SRP is tempting because the class is small and clean.!! But what changed is where the sender comes from: an interface, handed in through the constructor. ==That is DIP.==", [appear("b", "a")]),
      ], { source: "Re-exam Q18 (no key; guide answer A, DIP)" }),
    S("c09-check", "check", "Check: Demo Q9",
      st(box("fb", "FlightBookingService", 500, 120), box("pg", "PaymentGateway (interface)", 500, 300), label("q", "add providers without editing the service", 500, 400)),
      [R("This is the demo's question. Find the option where the service depends on the interface.")],
      { source: "Demo contest Section 1 Q9 (key: C)",
        check: {
          prompt: "An airline booking system supports multiple payment providers. Initially, FlightBookingService directly creates a StripePayment object. Later, the team introduces PaymentGateway as an interface and injects its implementation. However, the team also wants to add a new payment provider without modifying the existing booking service. Which design best achieves this while following DIP?",
          options: ["The booking service selects providers using conditional statements.", "Each payment provider extends the booking service.", "The booking service depends on PaymentGateway, with providers implementing it.", "The booking service creates payment provider objects dynamically at runtime whenever a new payment option is required."],
          answer: 2,
          why: "The high-level booking logic depends on the PaymentGateway abstraction, not on any concrete provider. Each new provider implements the same interface and is injected, so the booking service never changes. That is DIP, and it gives you OCP as a bonus.",
          wrong: {
            0: "Conditional statements in the service mean editing it for every new provider: the OCP smell is back.",
            1: "A payment provider is not a kind of booking service. Inheritance here makes no sense and still ties the two together.",
            3: "If the service creates provider objects itself, it must name the concrete classes, which is the `new` smell DIP removes.",
          },
        } }),
    S("c09-exam", "exam", "Exam line: OCP or DIP?",
      st(code("e1", "if-else on type → OCP", 300, 180), code("e2", "new Concrete() → DIP", 700, 180),
        code("e3", "\"injected interface\" → DIP", 500, 320, H)),
      [
        R("[[If-else on a type that grows → OCP; a service building its own concrete helper → DIP; an option that injects an interface names DIP.]]"),
        R("'How does DIP support OCP?' has one answer: by depending on abstractions, new implementations are added without changing high-level code.", [appear("e3")]),
      ], { source: "Demo Q9; re-exam Q18; LSP-ISP-DIP revision Q4" }),
  ]);

// ===== c10 · Smell → principle =====
C("c10", "Smell → principle: spotting it in ten seconds",
  "Match the smell to the letter: several jobs → S, if-else on type → O, child throws → L, forced empty methods → I, `new Concrete()` in a service → D.",
  [
    S("c10-why", "why", "One look, one letter",
      st(code("q", "Which principle is violated?", 500, 150), label("t", "about 90 seconds per MCQ in a 3-hour paper", 500, 240),
        box("ans", "find the smell → read off the letter", 500, 380, { tone: "reason", hidden: true })),
      [
        R("In the exam you will meet SOLID questions as short snippets or stories, mixed with Java, patterns and system design. You need a fast, reliable way to answer them."),
        R("The trick: ==every principle has one tell-tale smell==. Find the smell in the snippet and the letter follows. Let's build the whole table once.", [appear("ans")]),
      ], { source: "Guide p9 'In a SOLID question, look at the code smell'" }),
    S("c10-build1", "build", "Build the smell → fix table",
      tb("smell"),
      [
        R("S: one class does several jobs, so split it by job and add a coordinator. O: an if-else on a type that you edit for every new type, so add an interface and one class per type.", [set("S · SRP:smell in the code", SMELL["S · SRP"][0]), set("S · SRP:fix", SMELL["S · SRP"][1]), set("O · OCP:smell in the code", SMELL["O · OCP"][0]), set("O · OCP:fix", SMELL["O · OCP"][1])]),
        R("L: a child throws or does nothing for an inherited method, so redesign the family. I: a class forced to write empty methods, so split into small role interfaces.", [set("L · LSP:smell in the code", SMELL["L · LSP"][0]), set("L · LSP:fix", SMELL["L · LSP"][1]), set("I · ISP:smell in the code", SMELL["I · ISP"][0]), set("I · ISP:fix", SMELL["I · ISP"][1])]),
        R("D: `new ConcreteClass()` inside a service, so depend on an interface injected through the constructor. ==Learn the smell column by heart.==", [set("D · DIP:smell in the code", SMELL["D · DIP"][0]), set("D · DIP:fix", SMELL["D · DIP"][1]), mark("D · DIP:smell in the code")]),
      ], { source: "Guide p3 SOLID table (columns 'Smell in code' and 'Fix')" }),
    S("c10-build2", "build", "Your teacher's five situations",
      tb("spot"),
      [
        R("Your teacher's practice table. A Report class makes the data, formats a PDF (Portable Document Format) file and emails it: three jobs, S. A new payment method means editing a long if-else: O.", [set("Report: makes data, formats PDF, emails it:principle", SPOT[0]), set("new payment method = edit a long if-else:principle", SPOT[1])]),
        R("ElectricCar extends Car, but its refuel() throws: the child breaks the parent's promise, L. BasicPrinter leaves scan() and fax() empty: forced methods, I.", [set("ElectricCar.refuel() throws:principle", SPOT[2]), set("BasicPrinter leaves scan(), fax() empty:principle", SPOT[3])]),
        R("UserService contains new MySQLDatabase(): glued to a concrete class, D. ==S, O, L, I, D, in order==, each found from its smell alone.", [set("UserService: new MySQLDatabase():principle", SPOT[4])]),
      ], { source: `${NOTES} p. 8 ("Spot the violated principle")` }),
    S("c10-name", "name", "Name it: the spotting method",
      st(code("m1", "1. underline the story's key phrase", 500, 130), code("m2", "2. find the smell in the code", 500, 220, H),
        code("m3", "3. read off the letter, check the fix", 500, 310, H),
        label("m4", "caller breaks → L · forced methods → I", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Use three steps for every SOLID question. First underline the story's key phrase, such as 'requires editing existing code' or 'a method receives a Bird'.", []),
        R("Second, find the smell in the code. Third, read off the letter, then check that the chosen fix removes that smell.", [appear("m2", "m3")]),
        R("When two letters both seem to fit, the story decides: a caller breaking is L, a class forced to write methods is I.", [appear("m4")], YR("pehle kahani padho, phir smell, phir letter.")),
      ], { source: "Guide p9 elimination rules" }),
    S("c10-watch", "watchout", "Watch out: 'too many tasks' is not always SRP",
      st(code("f0", "double fee(String type, double amt) {", 500, 80),
        code("f1", "if (type.equals(\"CARD\")) return amt * 0.02;", 500, 140),
        code("f2", "else if (type.equals(\"UPI\")) return amt * 0.005;", 500, 200),
        code("f3", "return 0; }", 500, 260),
        label("s", "B. SRP: 'performs more than one task'?", 500, 360, { tone: "trap", hidden: true }),
        label("o", "it computes one thing: a fee", 500, 420, { tone: "reason", hidden: true })),
      [
        R("The re-exam showed this fee() method for card and UPI (Unified Payments Interface) payments. Adding a new payment type means editing it."),
        R("!!One option called it SRP, saying the method performs more than one task.!! But it computes one thing, a fee. ==Different branches of one calculation are not different jobs.== The story says 'requires editing', so look for the other letter.", [appear("s", "o")]),
      ], { source: "Re-exam Q2 (option B)" }),
    S("c10-check", "check", "Check: re-exam Q2",
      st(code("f0", "double fee(String type, double amt) {", 500, 120),
        code("f1", "if (type.equals(\"CARD\")) return amt * 0.02;", 500, 190),
        code("f2", "else if (type.equals(\"UPI\")) return amt * 0.005;", 500, 260),
        code("f3", "return 0; }", 500, 330)),
      [R("This is the re-exam's question with its code on the stage. Use the three steps.")],
      { source: "Mid-sem re-exam Q2 (no key on the portal; answer from Practice Bank A.15)",
        check: {
          prompt: "Adding a new payment type to the fee() method on the stage requires editing existing, already-tested code. This is a violation of which principle, and why?",
          options: ["LSP — subtypes cannot substitute the base type", "SRP — the method performs more than one responsibility and performs more than one task", "OCP — the code is not closed against modification when new behavior is added", "DIP — the method depends on a concrete class"],
          answer: 2,
          why: "The question itself says 'requires editing existing code': that is the OCP signal. The if-else on type must be edited for every new payment type. The fix is a payment interface with one class per type, so a new type is a new class.",
          wrong: {
            0: "There are no subclasses here at all, so nothing can fail to substitute.",
            1: "Computing a fee is one job. Several branches of one calculation are not several reasons to change.",
            3: "No concrete class is created or used inside fee(); there is no `new` to remove.",
          },
        } }),
    S("c10-exam", "exam", "Exam line: smell → principle",
      st(code("e1", "jobs → S · if-else → O · throws → L", 500, 160), code("e2", "empty forced → I · new Concrete() → D", 500, 250)),
      [
        R("[[Every SOLID MCQ is answered by matching its smell: several jobs S, if-else on type O, throwing child L, forced empty methods I, new inside a service D.]] Check the fix removes that exact smell. When two letters seem to fit, let the story decide: a caller breaking is L, a class forced to write methods is I."),
      ], { source: "Guide p9; Practice Bank A.14–A.17" }),
  ]);

// ===== c11 · Recap =====
C("c11", "Recap and the exam card",
  "S one reason to change · O add classes not if-else · L no throwing overrides · I small interfaces · D inject interfaces.",
  [
    S("c11-recap1", "recap", "Recap: the five principles",
      st(code("r1", "S: one class, one reason to change", 500, 70), code("r2", "O: add a class, don't edit the if-else", 500, 150),
        code("r3", "L: a child works wherever the parent does", 500, 230), code("r4", "I: no forced methods; split fat interfaces", 500, 310),
        code("r5", "D: depend on interfaces, inject them", 500, 390)),
      [R("SRP: one reason to change; split Invoice into Invoice, InvoicePrinter, InvoiceRepository. OCP: open for extension, closed for modification; add FestivalDiscount, edit nothing. LSP: a child must replace its parent safely; Penguin breaks it. ISP: no class forced to implement methods it does not use; split Worker. DIP: both levels depend on abstractions; inject MessageService through the constructor.")]),
    S("c11-recap2", "recap", "Recap: the traps",
      st(code("t1", "SRP ≠ one method per class", 500, 70, { tone: "trap" }), code("t2", "Penguin: violated → LSP, fix → Flyable", 500, 150, { tone: "trap" }),
        code("t3", "empty bodies are still ISP", 500, 230, { tone: "trap" }), code("t4", "DIP (principle) ≠ injection (technique)", 500, 310, { tone: "trap" }),
        code("t5", "if-else → OCP · new Concrete() → DIP", 500, 390, { tone: "trap" })),
      [R("Judge SRP by reasons to change, never by method count. 'A method receives a Bird' means LSP; the cleanest fix is a Flyable interface. Empty methods still break ISP. DIP is the principle and injection is the technique. In the coding round, keep the coordinator free of maths and printing, and divide by 3.0.")]),
    S("c11-exam", "exam", "Exam card: SOLID",
      st(code("a", "3–4 MCQs: which letter? which fix?", 500, 90), code("b", "Coding: Student Result (SRP split)", 500, 180, H),
        code("c", "Practice Bank A.14 · A.15 · A.16 · A.17", 500, 290, H), code("d", "finish screen: 3 PDFs + portal problems", 500, 390, H)),
      [
        R("[[Expect 3–4 SOLID MCQs (which principle, which fix) and SRP structure in the coding round.]] Match the smell, read the story, and check the fix removes that smell."),
        R("Practise patterns A.14 (SRP), A.15 (OCP), A.16 (LSP vs ISP) and A.17 (DIP) in the Practice Bank. The three guide PDFs are linked on the finish screen.", [appear("b", "c")]),
        R("The finish screen also lists six portal coding problems, each with its assignment and question number. Solve Student Result tonight.", [appear("d")]),
      ], { source: "Practice Bank A.14–A.17; portal coding list" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // block 01 terms (reminded in plain words, exempt from the Name-it rule)
  "interface": "A Java type that lists method names with no bodies (block 01). A class that implements it must write every one of those methods.",
  "inheritance": "A child class reuses and extends a parent class with `extends` (block 01): an is-a relationship.",
  "polymorphism": "One call, many behaviours: d.apply(price) runs the version of whichever object d really is (block 01).",
  "abstraction": "Showing what something does while hiding how. In SOLID it usually means an interface or abstract class (block 01).",
  "override": "A child class writes its own version of a parent's method, with the same name and parameters (block 01).",
  // this block
  "code smell": "A warning sign in code that still works but will hurt to change, such as a long if-else on a type.",
  "SOLID": "Five class-design principles, one per letter, popularised by Robert C. Martin: SRP, OCP, LSP, ISP, DIP.",
  "refactor": "Changing the structure of code without changing what it does or prints.",
  "SRP": "Single Responsibility Principle: a class should have only one reason to change.",
  "reason to change": "One kind of change request, coming from one group of people (for example the tax team). SRP allows one per class.",
  "cohesion": "How closely the methods of a class serve one job. High cohesion means everything in the class belongs to the same responsibility.",
  "coordinator": "A class whose only job is to call other classes in the right order, like StudentResult. It holds no calculation or printing of its own.",
  "OCP": "Open/Closed Principle: software should be open for extension but closed for modification. Add new behaviour with new classes, not by editing tested code.",
  "ISP": "Interface Segregation Principle: clients should not be forced to depend on methods they do not use. Split fat interfaces.",
  "fat interface": "An interface with more methods than most implementers need, which forces empty or throwing methods (Worker with work, eat, sleep).",
  "LSP": "Liskov Substitution Principle: objects of a child class must be usable wherever the parent is expected, without breaking the program.",
  "role interface": "A small interface for one ability, such as Flyable or Workable. A class implements only the roles it can really play.",
  "DIP": "Dependency Inversion Principle: high-level modules should not depend on low-level modules; both should depend on abstractions.",
  "high-level module": "A class holding the business rules, such as OrderService or FlightBookingService.",
  "low-level module": "A class handling a detail, such as EmailService or MySQLDatabase.",
  "tight coupling": "When a class builds and names its own concrete helper, so it cannot change, be reused or be tested without it.",
  "dependency injection": "Giving a class the objects it needs from outside instead of letting it create them with new.",
  "constructor injection": "Dependency injection through the constructor: OrderService(MessageService service). The form the exam expects.",
};

export const PORTAL = [
  ["Student Result System", "SDSE Mid-Semester Examination | Coding", 2, "lp8pgp5vn4i5"],
  ["Fix Notification Service", "Practice Questions - LLD", 4, "oe8g5ezb3ui2"],
  ["Report Generation System", "Practice Questions - LLD", 10, "oe8g5ezb3ui2"],
  ["Meta Social Media Platform", "SDSE Mid-Semester Re-examination for Practice | Coding", 2, "wuut1fjna8ht"],
  ["Design Vehicle System", "SOLID Principles, SRP, OCP - In Class", 1, "td2rq6bh4q7d"],
  ["Flight Booking System", "LSP, ISP, DIP - Post Class", 2, "olzzokvoqest"],
];
const PRINCIPLE = {
  "Student Result System": "SRP", "Fix Notification Service": "OCP", "Report Generation System": "SRP",
  "Meta Social Media Platform": "LSP", "Design Vehicle System": "ISP", "Flight Booking System": "DIP",
};
const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
  // Portal coding problems (sources/system-design/portal/coding-list.md; question order = list order).
  // No per-question link exists, so the label names the assignment and the question number.
  // The Demo Contest set (9tveazmnr4r1) is still live: use the mid-sem and practice copies.
  ...PORTAL.map(([title, assignment, q, hash]) => ({
    label: `${title} (${PRINCIPLE[title]}): ${assignment}, Q${q}`,
    href: `https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/${hash}`,
    note: `Open the assignment, scroll to Q${q}, click Attempt Now (login needed)`,
  })),
];

const walk = { version: 2, title: "SOLID principles", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
