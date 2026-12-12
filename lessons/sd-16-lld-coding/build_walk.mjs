// Generates walk.json for System Design block 16, the LLD coding round (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-16-lld-coding/build_walk.mjs
// and check with:            node lessons/sd-16-lld-coding/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Code listings are left-aligned with codeL(): the element's centre is computed from a left
// edge, and leading spaces become a 10 px indent per space. No lesson.js and no film: no legacyStep.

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
const mark = (...ids) => ({ do: "mark", ids });
const unmark = (...ids) => ({ do: "unmark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const YR = (s) => "Yaad rakho: " + s;

// Left-aligned code line: `left` is the left edge; each leading space indents 10 px.
const codeL = (id, t, left, y, o = {}) => {
  const ind = t.length - t.trimStart().length;
  const s = t.trimStart();
  const w = Array.from(s).length * 18 + 16;
  return { id, type: "code", text: s, x: left + ind * 10 + w / 2, y, ...o };
};
// A listing: ids <p>1, <p>2, ...; dy between lines.
const listing = (p, lines, { left = 20, y0 = 40, dy = 54, hidden = false } = {}) =>
  lines.map((t, i) => codeL(`${p}${i + 1}`, t, left, y0 + i * dy, hidden ? H : {}));
const ids = (p, ...ns) => ns.map((n) => `${p}${n}`);
const range = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${p}${a + i}`);
const note = (t = "", y = 565, o = {}) => label("note", t, 500, y, o);

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;

T("round", ["gives", "rule"], [
  ["(int) Math.round(x)", "905", "half goes up"],
  ["(int) x", "904", "drops decimals"],
  ["round(x)", "904", "half to even"],
  ["int(x + 0.5)", "905", "add half, drop"],
], { corner: "x = 904.5" });
T("hidden", ["1000", "995", "1005"], [
  ["Math.round", "900", "896", "905"],
  ["round()", "900", "896", "904"],
  ["int(x + 0.5)", "900", "896", "905"],
  ["(int) x", "900", "895", "904"],
], { corner: "amount" });
T("div", ["/ 3, %.2f", "/ 3.0, %.2f", "/ 3.0, println"], [
  ["240", "80.00", "80.00", "80.0"],
  ["241", "80.00", "80.33", "80.33"],
  ["242", "80.00", "80.67", "80.67"],
], { corner: "total" });
T("phrases", ["you write"], [
  ["All X must implement", "interface X"],
  ["should maintain a X", "private X field + setter"],
  ["constructor must create A", "this.a = new A();"],
  ["returns the X for a type", "static factory + throw"],
  ["must always be > 0", "check, then assign"],
  ["only coordinate", "calls, no maths, no print"],
], { corner: "statement says" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const DEMO = "Demo contest Section 2 (demo-contest-coding-sections.md)";
const GUIDE = "Coding Guide";

// ===== c01 · How the round is marked =====
C("c01", "How the coding round is marked",
  "Section 2 is three LLD coding problems for 30 marks; each hidden test passes only if your printed text matches the expected text exactly.",
  [
    S("c01-why", "why", "Easy logic, lost marks",
      st(chip("p1", "Valid Rectangle", 190, 110), chip("p2", "Student Result", 500, 110), chip("p3", "Discount", 800, 110),
        label("d1", "easy", 190, 170), label("d2", "easy", 500, 170), label("d3", "medium", 800, 170),
        chip("t1", "names", 170, 330, { tone: "trap", hidden: true }), chip("t2", "messages", 390, 330, { tone: "trap", hidden: true }),
        chip("t3", "rounding", 620, 330, { tone: "trap", hidden: true }), chip("t4", "format", 830, 330, { tone: "trap", hidden: true }),
        text("logic", "where marks are lost: not the logic", 500, 430, { hidden: true })),
      [
        R("Section 2 of the paper is the coding round: three small LLD (low-level design) problems for 30 marks. In the demo they were Valid Rectangle, Student Result and Discount Processing. Each needs only a few lines of logic."),
        R("So why do students lose marks? The guide lists four reasons: a wrong class or method name, a wrong error message, wrong rounding, and a wrong output format. ++None of them is about logic++.", [appear("t1", "t2", "t3", "t4", "logic")]),
      ], { source: `${GUIDE}, intro; ${DEMO}` }),
    S("c01-picture", "picture", "Picture it: the airport gate",
      st(code("tk", "Ticket: RAHUL SHARMA", 500, 160), code("id1", "ID card: RAHUL SHARMA", 500, 260, H),
        code("id2", "ID card: RAHUL SHARMAA", 500, 360, { tone: "trap", hidden: true }),
        label("ok", "boards", 870, 260, { tone: "reason", hidden: true }), label("no", "stopped", 900, 360, { tone: "trap", hidden: true })),
      [
        R("Think of the airport gate. The officer checks that the name on your ticket matches your ID card.", [appear("id1", "ok")]),
        R("One extra letter and you do not board, even though everyone can see it is you. The portal's checker is that officer. It compares each line your program prints with the line it expects, ==character by character==.", [appear("id2", "no")]),
      ]),
    S("c01-build1", "build", "One wrong letter fails a test",
      st(label("hx", "expected", 250, 60), label("hy", "your program printed", 720, 60, H),
        code("x1", "900", 250, 130), code("x2", "400", 250, 210), code("x3", "750", 250, 290), code("x4", "Invalid discount type", 250, 370),
        code("y1", "900", 720, 130, H), code("y2", "400", 720, 210, H), code("y3", "750", 720, 290, H), code("y4", "Invalid Discount Type", 720, 370, H),
        label("verdict", "", 720, 450)),
      [
        R("Here is the expected output of the demo Discount problem for its sample input: three amounts and one error message."),
        R("A student's program prints its own four lines. The checker lines them up and compares. The first three match exactly.", [appear("hy", "y1", "y2", "y3", "y4"), trace("y1", "y2", "y3"), tone("reason", "y1", "y2", "y3")]),
        R("The last line says `Invalid Discount Type`, with two capital letters. That test case fails. ==The logic was right==, but the marks for that case are gone.", [tone("trap", "y4"), mark("y4"), set("verdict", "capital D and T: test fails")]),
      ], { source: DEMO }),
    S("c01-build2", "build", "The 6-step routine",
      st(text("s1", "1. Read the given main first; copy every name.", 500, 70),
        text("s2", "2. One class per bullet; write empty shells.", 500, 150, H),
        text("s3", "3. Mark the interface, the versions, the holder.", 500, 230, H),
        text("s4", "4. Fill the methods; use the given rounding.", 500, 310, H),
        text("s5", "5. No main given? Write one for the input.", 500, 390, H),
        text("s6", "6. Run the sample; compare every character.", 500, 470, H)),
      [
        R("The guide gives a routine for every coding question. Step 1: the portal gives you a `main` method. ==Read it first== and copy its exact names."),
        R("Step 2: each bullet is one class; write empty classes first. Step 3: mark the interface, its versions, and the class that holds the others.", [appear("s2", "s3")]),
        R("Step 4: fill in the methods with the statement's rounding formula. Step 5: no main given? Write one for the stated input. Step 6: run the sample and compare every character.", [appear("s4", "s5", "s6")], YR("pehle main padho, phir likho.")),
      ], { source: `${GUIDE}, "The 6-step routine"` }),
    S("c01-name", "name", "Name it: driver code and exact output",
      st(box("drv", "given main()", 250, 200), box("yours", "your classes", 750, 200),
        code("out", "Percentage: 80.00", 500, 400, H), label("outl", "compared with the expected line", 500, 460, H)),
      [
        R("The given `main` is called the **driver code**. It reads the input, creates your objects, calls your methods and prints what they return. In Python it is the block at the bottom of the file.", [arrow("drv", "yours", "calls")]),
        R("The text the checker expects is the **exact output**: same words, same capitals, same spaces, same number of decimal places. Your job is to make your classes fit the driver code and produce that text.", [appear("out", "outl"), arrow("yours", "out")]),
      ], { source: GUIDE }),
    S("c01-watch", "watchout", "Watch out: 80.0 is not 80.00",
      st(label("hx", "expected", 270, 90), label("hy", "printed", 730, 90),
        code("e1", "Percentage: 80.00", 270, 170), code("w1", "Percentage: 80.0", 730, 170, { tone: "trap" }),
        code("e2", "Total: 240", 270, 290), code("w2", "Total : 240", 730, 290, { tone: "trap", hidden: true }),
        code("e3", "Invalid dimensions", 270, 410), code("w3", "Invalid Dimensions!", 730, 410, { tone: "trap", hidden: true })),
      [
        R("Numbers are text too. `80.0` and `80.00` are the same value, but !!they are different text!!, so the second line fails. The statement says two decimal places, so print exactly two."),
        R("A space before the colon fails. A capital letter or an exclamation mark the statement never wrote fails. Copy the output lines from the statement's sample, do not retype them from memory.", [appear("w2", "w3")]),
      ], { source: DEMO }),
    S("c01-check", "check", "Check: which line passes?",
      st(code("exp", "expected: Percentage: 80.00", 500, 250)),
      [R("Compare each option with the expected line, character by character.")],
      { check: {
        prompt: "The exact output expects the line <code>Percentage: 80.00</code>. Which printed line passes the test?",
        options: ["Percentage: 80.0", "Percentage: 80.00", "percentage: 80.00", "Percentage:80.00"],
        answer: 1,
        why: "The checker compares text, not values. Only Percentage: 80.00 matches every character: capital P, a colon, one space, and exactly two digits after the decimal point. The other three show the same number but different text.",
        wrong: { 0: "80.0 has one decimal place; the expected text has two, so the strings differ.", 2: "A lowercase p is a different character from P.", 3: "The space after the colon is missing." },
      } }),
    S("c01-exam", "exam", "Exam line: the coding round",
      st(code("l1", "3 problems · 30 marks", 500, 200), code("l2", "names · messages · rounding · format", 500, 300)),
      [
        R("[[Three problems, 30 marks. Every hidden test case passes only when your output text is exactly the expected text.]]"),
        R("So the safe order is always the same: read the driver code, copy names, write the classes, then run the sample and compare. The rest of this walk builds each demo problem that way, class by class."),
      ], { source: DEMO }),
  ]);

// ===== c02 · Reading the driver code =====
const DRV_TOP = [
  "Scanner sc = new Scanner(System.in);",
  "int q = Integer.parseInt(sc.nextLine().trim());",
  "DiscountProcessor p = new DiscountProcessor();",
  "for (int i = 0; i < q; i++) {",
  "  String[] t = sc.nextLine().trim().split(\"\\\\s+\");",
  "  int amount = Integer.parseInt(t[1]);",
];
const DRV_BOT = [
  "  try {",
  "    p.setStrategy(DiscountFactory.getStrategy(t[2]));",
  "    System.out.println(p.calculateFinalAmount(amount));",
  "  } catch (IllegalArgumentException e) {",
  "    System.out.println(e.getMessage());",
  "  }",
  "}",
];
C("c02", "Reading the driver code",
  "Before writing a class, list every name the driver code calls: class, method, argument types, return type, and the exception type it catches.",
  [
    S("c02-why", "why", "The names are already decided",
      st(codeL("dl", "p.setStrategy(DiscountFactory.getStrategy(t[2]));", 40, 150),
        code("bad1", "class DiscountFactor", 280, 300, { tone: "trap", hidden: true }), code("bad2", "getstrategy(...)", 740, 300, { tone: "trap", hidden: true }),
        text("ce", "compile error: every test case fails", 500, 420, { tone: "trap", hidden: true })),
      [
        R("The driver code was written before your code. It already calls your classes by name, like this line from the Discount driver. It uses a class called `DiscountFactory` and a method called `getStrategy`."),
        R("If you name your class `DiscountFactor`, or your method `getstrategy` with a small s, Java cannot find them. !!The program does not compile, so every test case fails!!, even the ones your logic would pass.", [appear("bad1", "bad2", "ce")]),
      ], { source: `${GUIDE} C.2 (driver)` }),
    S("c02-build1", "build", "The driver, top half",
      st(listing("a", DRV_TOP, { left: 20, y0: 60, dy: 62 }), note("")),
      [
        R("Here is the top of the Discount driver. The first two lines read the first input line, the number of commands `q`. Nothing here names your code yet.", [mark("a1", "a2")]),
        R("Line 3 creates `new DiscountProcessor()` with no arguments. So you must write a class named exactly `DiscountProcessor`, and it needs a constructor that takes nothing.", [unmark("a1", "a2"), mark("a3"), set("note", "need: class DiscountProcessor, no-argument constructor")]),
        R("The loop splits each line such as `DISCOUNT 1000 PERCENTAGE` into three words. `t[1]` becomes the int amount. `t[2]` stays a String: the type word, like PERCENTAGE.", [unmark("a3"), mark("a5", "a6"), set("note", "t[0] = DISCOUNT · t[1] = 1000 · t[2] = PERCENTAGE")]),
      ], { source: `${GUIDE} C.2` }),
    S("c02-build2", "build", "The driver, bottom half",
      st(listing("b", DRV_BOT, { left: 10, y0: 60, dy: 62 }), note("")),
      [
        R("Line 2 calls `DiscountFactory.getStrategy(t[2])` on the class itself, not on an object. So `getStrategy` is ==static==, takes a String, and returns what `setStrategy` accepts.", [mark("b2"), set("note", "need: static getStrategy(String) in DiscountFactory")]),
        R("Line 3 prints whatever `calculateFinalAmount(amount)` returns. So it takes an int and returns the final amount as an int. It must not print by itself, or each amount would appear twice.", [unmark("b2"), mark("b3"), set("note", "need: int calculateFinalAmount(int)")]),
        R("Lines 4 and 5 catch an `IllegalArgumentException` and print its message. So ++the text inside your exception becomes the output line++, and it must match the statement exactly.", [unmark("b3"), mark("b4", "b5"), set("note", "your message = the printed line")]),
      ], { source: `${GUIDE} C.2` }),
    S("c02-name", "name", "Name it: method signature and exception message",
      st(code("sig", "static DiscountStrategy getStrategy(String type)", 500, 170),
        label("s1", "static", 120, 240, H), label("s2", "return type", 330, 240, H), label("s3", "name", 600, 240, H), label("s4", "parameter type", 840, 240, H),
        codeL("msg", "throw new IllegalArgumentException(", 60, 380, H), codeL("msg2", "    \"Invalid discount type\");", 60, 440, H)),
      [
        R("The name, the parameter types and the return type of a method together are its **method signature**. The driver code fixes every signature it calls. Copy them; do not improve them.", [appear("s1", "s2", "s3", "s4")]),
        R("The text you pass when you create an exception is its **exception message**. Java's driver prints it with `e.getMessage()`, and Python's with `print(e)`. It is part of the exact output.", [appear("msg", "msg2")], YR("message bhi output hai, ek letter bhi galat nahi.")),
      ], { source: GUIDE }),
    S("c02-watch", "watchout", "Watch out: the wrong exception type",
      st(code("c", "catch (IllegalArgumentException e)", 500, 100),
        code("t1", "throw new RuntimeException(\"Invalid discount type\");", 500, 220, { tone: "trap", hidden: true }),
        label("t1l", "not caught: the program crashes", 500, 280, { tone: "trap", hidden: true }),
        code("t2", "except ValueError as e: print(e)", 500, 400, H),
        label("t2l", "Python driver: raise ValueError", 500, 460, { tone: "reason", hidden: true })),
      [
        R("The `catch` catches only `IllegalArgumentException`. If you throw a plain `RuntimeException` with the right message, !!it slips past the catch!!. The program crashes with an error trace, and the remaining commands never run.", [appear("t1", "t1l")]),
        R("Python drivers catch `ValueError`. So in Python you raise `ValueError`, even though the statement uses the Java name `IllegalArgumentException`, which does not exist in Python.", [appear("t2", "t2l")]),
      ], { source: `${GUIDE} C.4 note` }),
    S("c02-check", "check", "Check: read a new driver",
      st(codeL("d1", "Shape s = ShapeFactory.create(parts[0]);", 60, 200), codeL("d2", "System.out.println(s.area());", 60, 280)),
      [R("This driver is from a new problem. Read what it calls and how.")],
      { check: {
        prompt: "A driver contains <code>Shape s = ShapeFactory.create(parts[0]);</code> and then <code>System.out.println(s.area());</code>, where <code>parts[0]</code> is a String. Which declaration must you write?",
        options: ["static Shape create(String type) in class ShapeFactory", "Shape create(int type) in class Shape", "static void create(String type) in class ShapeFactory", "static Shape Create(String type) in class ShapeFactory"],
        answer: 0,
        why: "The call is made on the class name ShapeFactory, so the method is static and lives in ShapeFactory. Its argument parts[0] is a String. Its result is stored in a Shape variable, so it returns Shape. The name create must match exactly, lowercase c.",
        wrong: { 1: "The call is ShapeFactory.create, not Shape.create, and the argument is a String, not an int.", 2: "A void method returns nothing, but the driver stores the result in Shape s.", 3: "Create with a capital C is a different name in Java; the driver calls create." },
      } }),
    S("c02-exam", "exam", "Exam line: read the driver first",
      st(code("l1", "class names · signatures · exception type", 500, 220)),
      [
        R("[[Before coding, list every class, method signature and exception type the driver code uses, then match them exactly.]]"),
        R("If the driver is commented out at the bottom of the editor, uncomment it. It is still the best list of names you will get, and it shows you the input format too."),
      ], { source: GUIDE }),
  ]);

// ===== c03 · Java and Python syntax =====
C("c03", "Java and Python syntax for classes",
  "Know the Java–Python pairs: interface ↔ class with NotImplementedError, implements + public ↔ subclass, this ↔ self, throw ↔ raise, catch ↔ except, equals ↔ ==.",
  [
    S("c03-why", "why", "Two languages, one shape",
      st(box("st", "statement in Java words", 500, 120), box("j", "Java answer", 260, 320, H), box("py", "Python answer", 740, 320, H),
        label("tr", "translate each Java word", 740, 390, { tone: "reason", hidden: true })),
      [
        R("The portal lets you answer in Java or Python (also C++ and TypeScript). The statements are written in Java words: interface, implements, IllegalArgumentException, Math.round. The Java code you see in this walk compiles as it is.", [appear("j"), arrow("st", "j")]),
        R("If you write Python, you must translate every Java word into its Python twin. This concept gives you the pairs, side by side, so you can switch without guessing.", [appear("py", "tr"), arrow("st", "py")]),
      ], { source: `${GUIDE} C.1` }),
    S("c03-build1", "build", "An interface and a class that implements it",
      st(label("jl", "Java", 40, 40), listing("j", [
          "interface Shape { double area(); }",
          "class Square implements Shape {",
          "  public double area() { return s * s; }",
        ], { left: 20, y0: 90, dy: 58 }),
        label("pl", "Python", 46, 300, H), listing("p", [
          "class Shape:",
          "  def area(self): raise NotImplementedError",
          "class Square(Shape):",
          "  def area(self): return self.s * self.s",
        ], { left: 20, y0: 350, dy: 58, hidden: true })),
      [
        R("In Java, an interface lists methods with no body. A class that promises to provide them says `implements Shape` and writes each method in full.", [mark("j1", "j2")]),
        R("Inside an interface, every method is public automatically. So the class must write `public` in front of `area()` too, or Java refuses to compile.", [unmark("j1", "j2"), mark("j3")]),
        R("Python has no interface keyword. You write a parent class whose method raises `NotImplementedError`, and each version is a subclass that overrides it. Notice `self` before every field and as the first parameter.", [unmark("j3"), appear("pl", "p1", "p2", "p3", "p4")]),
      ], { source: `${GUIDE} C.1` }),
    S("c03-build2", "build", "Constructor, throw, catch, compare",
      st(label("l1", "Java", 40, 50), codeL("j1", "this.name = name;", 130, 50), label("m1", "Py", 40, 104), codeL("p1", "self.name = name", 130, 104, H),
        label("l2", "Java", 40, 190, H), codeL("j2", "throw new IllegalArgumentException(\"Bad\");", 130, 190, H), label("m2", "Py", 40, 244, H), codeL("p2", "raise ValueError(\"Bad\")", 130, 244, H),
        label("l3", "Java", 40, 330, H), codeL("j3", "catch (IllegalArgumentException e)", 130, 330, H), label("m3", "Py", 40, 384, H), codeL("p3", "except ValueError as e:", 130, 384, H),
        label("l4", "Java", 40, 470, H), codeL("j4", "if (type.equals(\"FLAT\"))", 130, 470, H), label("m4", "Py", 40, 524, H), codeL("p4", "if type == \"FLAT\":", 130, 524, H)),
      [
        R("Inside a constructor, when the parameter has the same name as the field, Java writes `this.name = name`. Python always writes `self.name = name`, inside `def __init__(self, name)`.", [appear("p1")]),
        R("To signal bad input, Java writes `throw new IllegalArgumentException(...)` and the driver catches it. Python writes `raise ValueError(...)` and catches with `except ValueError as e`.", [appear("l2", "j2", "m2", "p2", "l3", "j3", "m3", "p3")]),
        R("To compare two strings, Java uses `.equals`, because `==` asks whether they are the same object in memory. Python's `==` compares the text, so it is correct there.", [appear("l4", "j4", "m4", "p4"), mark("j4")]),
      ], { source: `${GUIDE} C.1` }),
    S("c03-name", "name", "Name it: abstract base class and static methods",
      st(codeL("a1", "from abc import ABC, abstractmethod", 60, 110), codeL("a2", "class Shape(ABC):", 60, 170), codeL("a3", "  @abstractmethod", 60, 230), codeL("a4", "  def area(self): pass", 60, 290),
        codeL("s1", "@staticmethod", 60, 420, H), codeL("s2", "def getStrategy(type): ...", 60, 480, H)),
      [
        R("Python's formal version of an interface is an **abstract base class**: a class that inherits `ABC` and marks methods with `@abstractmethod`. You cannot create an object of it. Raising `NotImplementedError` works too, and is shorter."),
        R("A factory method called on the class, like Java's `static`, needs `@staticmethod` on the line above `def` in Python. It has no `self`, and you call it as `DiscountFactory.getStrategy(\"FLAT\")`.", [appear("s1", "s2")], YR("Java ka static = Python ka @staticmethod.")),
      ], { source: `${GUIDE} C.1` }),
    S("c03-watch", "watchout", "Watch out: compile errors cost full marks",
      st(codeL("e1", "double area() { return s * s; }", 40, 70, { tone: "trap" }), label("f1", "weaker access privileges: add public", 500, 128),
        codeL("e2", "return Math.round(amount * 0.90);", 40, 210, { tone: "trap", hidden: true }), label("f2", "possible lossy conversion: add (int)", 500, 268, H),
        codeL("e3", "public class Rectangle { ... }", 40, 350, { tone: "trap", hidden: true }), label("f3", "one public class per file: only Main", 500, 408, H),
        codeL("e4", "def area(): return length * width", 40, 490, { tone: "trap", hidden: true }), label("f4", "Python: self is missing twice", 500, 548, H)),
      [
        R("A compile error means zero for the whole problem. First: an interface method written without `public` in the class. Java says \"attempting to assign weaker access privileges\"."),
        R("Second: `Math.round` on a double returns a `long`, not an `int`. Returning it from an int method fails with \"possible lossy conversion\". !!Write `(int) Math.round(...)`!!.", [appear("e2", "f2")]),
        R("Third: only one class per file may be `public`, the one named like the file, usually `Main`. Write your other classes without `public`. In Python, the classic slip is forgetting `self`.", [appear("e3", "f3", "e4", "f4")]),
      ], { source: `${GUIDE} C.1 "Compile errors that cost full marks"` }),
    S("c03-check", "check", "Check: which line does not compile?",
      st(codeL("i", "interface Shape { double area(); }", 60, 180), codeL("c", "class Square implements Shape { ... }", 60, 260)),
      [R("Remember what every interface method is automatically, even without the word.")],
      { check: {
        prompt: "Inside <code>class Square implements Shape</code>, where <code>interface Shape { double area(); }</code>, which line stops the file from compiling?",
        options: ["public double area() { return s * s; }", "double area() { return s * s; }", "private double s;", "Square(double s) { this.s = s; }"],
        answer: 1,
        why: "Interface methods are public automatically. A class that implements one must keep it public; leaving out the word makes the method package-private, which is weaker, so Java stops with \"attempting to assign weaker access privileges\".",
        wrong: { 0: "This is the correct way: public, same return type, same name.", 2: "A private field is normal encapsulation and compiles fine.", 3: "A constructor with this.s = s is valid Java." },
      } }),
    S("c03-exam", "exam", "Exam line: syntax that must be right",
      st(code("l1", "public · (int) · this/self · equals", 500, 220)),
      [
        R("[[No problem in this round tests syntax by itself, but one compile error makes every test case of that problem fail.]]"),
        R("Before you run, scan your file for the four classics: `public` on interface methods, `(int)` around `Math.round`, a single public class, and `self` in every Python method."),
      ], { source: GUIDE }),
  ]);

// ===== c04 · Discount 1: strategies and the context =====
C("c04", "Discount 1: the strategy family and the context class",
  "Discount Processing is the Strategy pattern: one interface DiscountStrategy, one class per rule, and DiscountProcessor holding a strategy and calling it.",
  [
    S("c04-why", "why", "One method that grows forever",
      st(listing("w", [
          "int apply(int amount, String type) {",
          "  if (type.equals(\"PERCENTAGE\")) return ...;",
          "  else if (type.equals(\"FLAT\")) return ...;",
          "  else if (type.equals(\"NONE\")) return ...;",
          "  // next month: FESTIVE, COUPON, ...",
          "}",
        ], { left: 30, y0: 80, dy: 62 }), note("")),
      [
        R("The obvious way to write discounts is one method with an if-else chain on the type word. It works for the sample input."),
        R("But every new discount means editing this same method, and maybe breaking the old ones. That breaks OCP (the Open/Closed Principle): ++add new classes, do not edit working code++. The statement asks for an interface and one class per rule instead.", [tone("trap", "w2", "w3", "w4"), mark("w5"), set("note", "every new type edits this method")]),
      ], { source: `${DEMO}; ${GUIDE} C.2` }),
    S("c04-build1", "build", "The interface and the percentage rule",
      st(listing("a", [
          "interface DiscountStrategy {",
          "  int applyDiscount(int amount);",
          "}",
          "class PercentageDiscount",
          "    implements DiscountStrategy {",
          "  public int applyDiscount(int amount) {",
          "    return (int) Math.round(amount * 0.90);",
          "  }",
          "}",
        ], { left: 20, y0: 40, dy: 56, hidden: true }), note("")),
      [
        R("Start with the interface the statement names: `DiscountStrategy`, with one method `int applyDiscount(int amount)`. Every discount rule will promise this one method.", [appear("a1", "a2", "a3"), set("note", "the shared promise")]),
        R("Now the first rule. `PercentageDiscount` implements the interface. Its method is `public`, because interface methods are public.", [appear("a4", "a5", "a6", "a8", "a9"), set("note", "one class = one rule")]),
        R("Ten percent off means paying 90 percent, so multiply by 0.90. The statement gives the rounding: `Math.round`, cast to int. For 1000 this returns 900.", [appear("a7"), mark("a7"), set("note", "1000 × 0.90 = 900.0 → 900")]),
      ], { source: `${GUIDE} C.2` }),
    S("c04-build2", "build", "The flat rule and the no-discount rule",
      st(listing("b", [
          "class FlatDiscount implements DiscountStrategy {",
          "  public int applyDiscount(int amount) {",
          "    return amount - 100;",
          "  }",
          "}",
          "class NoDiscount implements DiscountStrategy {",
          "  public int applyDiscount(int amount) {",
          "    return amount; } }",
        ], { left: 20, y0: 50, dy: 58, hidden: true }), note("")),
      [
        R("`FlatDiscount` takes exactly 100 off. Same method signature, a different one-line body. For 500 it returns 400.", [appear("b1", "b2", "b3", "b4", "b5"), set("note", "500 - 100 = 400")]),
        R("`NoDiscount` returns the amount unchanged. It looks silly, but it matters: the type word NONE still gets an object, so the rest of the code never needs a special case for \"no discount\". For 750 it returns 750.", [appear("b6", "b7", "b8"), set("note", "750 stays 750")]),
      ], { source: `${GUIDE} C.2` }),
    S("c04-build3", "build", "The holder: DiscountProcessor",
      st(listing("c", [
          "class DiscountProcessor {",
          "  private DiscountStrategy strategy;",
          "  void setStrategy(DiscountStrategy strategy) {",
          "    this.strategy = strategy;",
          "  }",
          "  int calculateFinalAmount(int amount) {",
          "    return strategy.applyDiscount(amount);",
          "  }",
          "}",
        ], { left: 20, y0: 40, dy: 56, hidden: true }), note("")),
      [
        R("The statement says `DiscountProcessor` \"maintains a DiscountStrategy\". In code that means ==a private field whose type is the interface==, not any one class.", [appear("c1", "c2", "c9"), set("note", "has-a strategy")]),
        R("`setStrategy` stores whichever rule it is given. It accepts any class that implements `DiscountStrategy`, so it never changes when a new rule is added.", [appear("c3", "c4", "c5"), set("note", "swap the rule at runtime")]),
        R("`calculateFinalAmount` does no maths itself. It hands the amount to the stored strategy and returns the answer. The processor does not know or care which rule it holds.", [appear("c6", "c7", "c8"), mark("c7"), set("note", "delegates to the strategy")]),
      ], { source: `${GUIDE} C.2` }),
    S("c04-name", "name", "Name it: Strategy pattern and context class",
      st(box("ctx", "DiscountProcessor", 500, 90), box("ifc", "DiscountStrategy", 500, 260),
        box("s1", "PercentageDiscount", 180, 450), box("s2", "FlatDiscount", 500, 450), box("s3", "NoDiscount", 810, 450),
        label("hl", "holds one", 620, 175, H), label("il", "implement", 330, 360, H)),
      [
        R("You have built the **Strategy pattern** from block 04: a family of interchangeable rules behind one interface, chosen at runtime.", [arrow("s1", "ifc"), arrow("s2", "ifc"), arrow("s3", "ifc"), appear("il")]),
        R("The class that holds a strategy in a field of the interface type and calls it is the **context class**. Here it is `DiscountProcessor`. Adding a festive discount means one new class; the context never changes.", [arrow("ctx", "ifc"), appear("hl")], YR("strategy badlo, context wahi rahe.")),
      ], { source: `${GUIDE} C.2, C.6` }),
    S("c04-check", "check", "Check: which class is missing?",
      st(chip("k1", "DiscountStrategy", 250, 160), chip("k2", "PercentageDiscount", 700, 160), chip("k3", "FlatDiscount", 250, 280), chip("k4", "NoDiscount", 700, 280), chip("k5", "DiscountFactory", 470, 400)),
      [R("Compare these five classes with what the driver code creates.")],
      { check: {
        prompt: "A student submits DiscountStrategy, PercentageDiscount, FlatDiscount, NoDiscount and DiscountFactory, and nothing else. The driver contains <code>DiscountProcessor p = new DiscountProcessor();</code>. What happens?",
        options: ["The file does not compile, because the context class DiscountProcessor is missing, so every test fails", "It runs; the factory takes the processor's place", "Only the PERCENTAGE test fails", "It compiles but throws NullPointerException on the first command"],
        answer: 0,
        why: "The driver creates a DiscountProcessor, and calls setStrategy and calculateFinalAmount on it. With no such class, Java cannot compile the driver at all, so no test case runs. The factory only creates strategies; it does not hold one.",
        wrong: { 1: "Java does not substitute one class for another; a missing class name is a compile error.", 2: "Nothing runs at all, so every test fails, not just one.", 3: "A NullPointerException needs the program to run; this one never compiles." },
      } }),
    S("c04-exam", "exam", "Exam line: Strategy in code",
      st(code("l1", "interface + 1 class per rule + context", 500, 220)),
      [
        R("[[Strategy problem: write the interface, one class per rule with a one-line formula, and a context class with a private interface field, a setter and a delegating method.]]"),
        R("The same skeleton fits payment methods, notifications, shipping cost, tax and parking fees. Rename the classes from the statement and change the one-line formula in each rule."),
      ], { source: `${GUIDE} C.2` }),
  ]);

// ===== c05 · Discount 2: the factory and the run =====
C("c05", "Discount 2: the factory and the sample run",
  "DiscountFactory.getStrategy(type) maps PERCENTAGE, FLAT and NONE to objects and throws IllegalArgumentException(\"Invalid discount type\") in the default branch, never returns null.",
  [
    S("c05-why", "why", "Who turns a word into an object?",
      st(code("w", "\"PERCENTAGE\"", 170, 250), box("q", "?", 430, 250), code("o", "new PercentageDiscount()", 740, 250, H)),
      [
        R("The driver reads the type as a plain word, a String like \"PERCENTAGE\". The processor needs an object, not a word. Something has to turn the word into the matching object.", [appear("o"), arrow("w", "q"), arrow("q", "o")]),
        R("If every caller wrote its own if-else for this, the chain would be copied everywhere. So the statement asks for one class whose only job is creating the right strategy: the factory from block 04."),
      ], { source: DEMO }),
    S("c05-build1", "build", "DiscountFactory",
      st(listing("f", [
          "class DiscountFactory {",
          "  static DiscountStrategy getStrategy(String type) {",
          "    switch (type) {",
          "    case \"PERCENTAGE\": return new PercentageDiscount();",
          "    case \"FLAT\": return new FlatDiscount();",
          "    case \"NONE\": return new NoDiscount();",
          "    default: throw new IllegalArgumentException(",
          "        \"Invalid discount type\");",
          "} } }",
        ], { left: 10, y0: 40, dy: 56, hidden: true }), note("")),
      [
        R("The signature comes straight from the driver: `static`, returns `DiscountStrategy`, takes a String. The return type is the interface, so the caller never learns the concrete class.", [appear("f1", "f2", "f9"), set("note", "signature copied from the driver")]),
        R("A `switch` on the String maps each type word to a new object. Java can switch on Strings, and each `case` compares with `equals`, so this is safe.", [appear("f3", "f4", "f5", "f6"), set("note", "PERCENTAGE · FLAT · NONE")]),
        R("Any other word reaches `default`, which ==throws the exception with the statement's exact message==. The driver catches it and prints that message.", [appear("f7", "f8"), mark("f8"), set("note", "unknown word → throw")]),
      ], { source: `${GUIDE} C.2` }),
    S("c05-build2", "build", "Run the sample, line by line",
      st(label("ih", "input", 250, 60), label("oh", "output", 760, 60),
        code("i1", "DISCOUNT 1000 PERCENTAGE", 250, 140), code("i2", "DISCOUNT 500 FLAT", 250, 240), code("i3", "DISCOUNT 750 NONE", 250, 340), code("i4", "DISCOUNT 800 CASH", 250, 440),
        code("o1", "900", 760, 140, H), code("o2", "400", 760, 240, H), code("o3", "750", 760, 340, H), code("o4", "Invalid discount type", 760, 440, H),
        label("why", "", 500, 540)),
      [
        R("Line 1: the factory returns a `PercentageDiscount`; the processor stores it and calls it. 1000 × 0.90 = 900.0, rounded to 900, printed.", [appear("o1"), arrow("i1", "o1"), set("why", "Percentage: 1000 × 0.90 = 900")]),
        R("Line 2: `FlatDiscount`, 500 − 100 = 400. Line 3: `NoDiscount`, 750 stays 750. The same processor object is reused; only its strategy is swapped each time.", [appear("o2", "o3"), arrow("i2", "o2"), arrow("i3", "o3"), set("why", "Flat: 500 - 100 · None: 750")]),
        R("Line 4: CASH matches no case, so the factory throws. `setStrategy` and `calculateFinalAmount` never run. The driver's catch prints the message, and the loop goes on to the next command.", [appear("o4"), arrow("i4", "o4"), set("why", "default throws → catch prints the message")]),
      ], { source: DEMO }),
    S("c05-name", "name", "Name it: static factory method",
      st(code("sig", "DiscountFactory.getStrategy(\"FLAT\")", 500, 180), code("res", "→ a new FlatDiscount object", 500, 290, H),
        code("bad", "DiscountFactory.getStrategy(\"CASH\")", 500, 410, H), code("ex", "→ throws: Invalid discount type", 500, 500, { tone: "trap", hidden: true })),
      [
        R("A **static factory method** is a static method that takes a type word and returns a new object of the matching class. It is the Factory pattern from block 04 in its smallest form.", [appear("res")]),
        R("Its rule for unknown words: throw the exception the driver catches, with the statement's message. The factory is the one place that knows every valid type, so it is the right place to reject a bad one.", [appear("bad", "ex")], YR("factory banata hai, galat type pe throw karta hai.")),
      ], { source: `${GUIDE} C.2, C.6` }),
    S("c05-watch", "watchout", "Watch out: a factory that returns null",
      st(codeL("d", "default: return null;", 60, 80, { tone: "trap" }),
        codeL("r1", "p.setStrategy(null);", 60, 200, H), codeL("r2", "strategy.applyDiscount(800)", 60, 280, H),
        text("npe", "NullPointerException: not caught", 500, 380, { tone: "trap", hidden: true }),
        text("lost", "program stops; the message never prints", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Some students write `return null` in the default branch. It compiles, and the first three sample lines still print correctly, so it looks fine."),
        R("On CASH, the processor stores null. Then `calculateFinalAmount` calls `applyDiscount` on null, and Java throws a ==NullPointerException==.", [appear("r1", "r2"), trace("r1", "r2")]),
        R("The driver catches only `IllegalArgumentException`, so this one escapes. !!The program crashes!!: \"Invalid discount type\" never prints, and any later commands are lost. Throw in the default branch instead.", [appear("npe", "lost")]),
      ], { source: "Walk brief (factory returning null); new example" }),
    S("c05-check", "check", "Check: the same slip in Python",
      st(codeL("d", "return None   # last line of getStrategy", 40, 160, { tone: "trap" }), codeL("c", "except ValueError as e: print(e)", 40, 260)),
      [R("Follow the None through the processor, then look at what the driver catches.")],
      { check: {
        prompt: "In Python, <code>getStrategy</code> ends with <code>return None</code> instead of raising. The driver wraps each command in <code>try ... except ValueError as e: print(e)</code>. What happens on <code>DISCOUNT 800 CASH</code>?",
        options: ["It prints Invalid discount type", "It prints None", "The program stops with an AttributeError, and nothing is printed for that command", "It prints 800"],
        answer: 2,
        why: "The processor stores None, then calls None.applyDiscount(800). Python raises AttributeError: 'NoneType' object has no attribute 'applyDiscount'. The driver catches only ValueError, so the error escapes and the program stops. The expected line never appears.",
        wrong: { 0: "The message prints only if your code raises ValueError with that text; this code raises nothing.", 1: "The driver prints the amount the processor returns, but the processor crashes before returning anything.", 3: "No strategy runs; None has no applyDiscount method to return the amount." },
      } }),
    S("c05-exam", "exam", "Exam line: the factory",
      st(code("l1", "switch on type · default: throw", 500, 220)),
      [
        R("[[Factory: a static method mapping each type word to a new object; the default branch throws the driver's exception type with the statement's exact message.]]"),
        R("In Python the factory is a `@staticmethod` with if statements and a final `raise ValueError(\"Invalid discount type\")`. Never return null or None for a bad type."),
      ], { source: `${GUIDE} C.2` }),
  ]);

// ===== c06 · Rounding =====
C("c06", "Rounding: Math.round, casts and Python round",
  "For 10% off, use the statement's formula: Java (int) Math.round(amount * 0.90), Python int(amount * 0.90 + 0.5); never Python round() and never a bare (int) cast.",
  [
    S("c06-why", "why", "Ten percent off can end in .5",
      st(code("a", "1000 × 0.90 = 900.0", 500, 150), code("b", "1005 × 0.90 = 904.5", 500, 280, H),
        chip("c1", "904?", 380, 410, { hidden: true }), chip("c2", "905?", 620, 410, { hidden: true })),
      [
        R("For 1000, ten percent off is 900.0, a whole number. Any way of turning it into an int gives 900, so the sample input can never catch a rounding mistake."),
        R("Now take 1005. 1005 × 0.90 = 904.5, exactly halfway. Should the answer be 904 or 905? ++Different tools give different answers++, and the hidden test cases will include amounts like this.", [appear("b", "c1", "c2")]),
      ], { source: DEMO }),
    S("c06-build", "build", "Four ways to turn 904.5 into an int",
      tb("round", { hidden: [cell("(int) Math.round(x)", "gives"), cell("(int) Math.round(x)", "rule"), cell("(int) x", "gives"), cell("(int) x", "rule"), cell("round(x)", "gives"), cell("round(x)", "rule"), cell("int(x + 0.5)", "gives"), cell("int(x + 0.5)", "rule")] }),
      [
        R("Java's `Math.round(x)` adds 0.5 and rounds down, so a half always goes up: 904.5 becomes 905. It returns a long, so cast it with `(int)`.", [appear(cell("(int) Math.round(x)", "gives"), cell("(int) Math.round(x)", "rule"))]),
        R("A bare `(int) x` cast just drops everything after the point: 904.5 becomes 904. It never rounds up.", [appear(cell("(int) x", "gives"), cell("(int) x", "rule"))]),
        R("Python's built-in `round(x)` sends an exact half to the nearest even number. 904 is even, so `round(904.5)` gives 904, not 905.", [appear(cell("round(x)", "gives"), cell("round(x)", "rule")), mark(cell("round(x)", "gives"))]),
        R("The statement's Python formula adds 0.5, then `int()` drops the decimals: 905.0 becomes 905. For positive amounts it always matches Java.", [appear(cell("int(x + 0.5)", "gives"), cell("int(x + 0.5)", "rule"))]),
      ], { source: `${DEMO} (rounding line); ${GUIDE} C.1` }),
    S("c06-name", "name", "Name it: truncation and banker's rounding",
      st(code("x", "904.5", 500, 120), chip("lo", "904", 300, 300), chip("hi", "905", 700, 300),
        label("t", "drops decimals", 300, 370, H), label("b", "even neighbour", 300, 410, H), label("m", "Math.round, int(x + 0.5)", 700, 370, H)),
      [
        R("Dropping the decimals, as `(int) x` and Python's `int(x)` do, is called **truncation**. It always moves toward zero.", [arrow("x", "lo"), appear("t")]),
        R("Python's `round()` uses **banker's rounding**: an exact .5 goes to the even neighbour, so `round(2.5)` is 2 and `round(3.5)` is 4. Java's `Math.round` always sends .5 up.", [appear("b", "m"), arrow("x", "hi")], YR("Python round() 2.5 ko 2 banata hai: formula wahi likho jo diya hai.")),
      ], { source: `${GUIDE} C.1` }),
    S("c06-watch", "watchout", "Watch out: the sample hides the bug",
      tb("hidden", { hidden: [cell("Math.round", "1005"), cell("round()", "1005"), cell("int(x + 0.5)", "1005"), cell("(int) x", "1005")] }),
      [
        R("For 1000 every method gives 900. For 995 (895.5), even Python's `round()` gives the right 896, because 896 happens to be even. Only the bare cast fails, with 895.", [mark(cell("(int) x", "995"))]),
        R("For 1005 (904.5), !!`round()` gives 904!! while Java gives 905. A bug that passes some halves and fails others is the hardest to notice. Copy the statement's formula; do not trust the sample alone.", [appear(cell("Math.round", "1005"), cell("round()", "1005"), cell("int(x + 0.5)", "1005"), cell("(int) x", "1005")), tone("trap", cell("round()", "1005"), cell("(int) x", "1005"))]),
      ], { source: "New example (amounts 995 and 1005), rules from the Coding Guide C.1" }),
    S("c06-check", "check", "Check: match Java in Python",
      st(code("j", "(int) Math.round(amount * 0.90)", 500, 220)),
      [R("Think about an amount like 1005, where the product ends in exactly .5.")],
      { check: {
        prompt: "The Java solution uses <code>(int) Math.round(amount * 0.90)</code>. Which Python expression gives the same result for every positive amount?",
        options: ["round(amount * 0.90)", "int(amount * 0.90)", "int(amount * 0.90 + 0.5)", "amount * 9 // 10"],
        answer: 2,
        why: "Math.round adds 0.5 and rounds down. int(x + 0.5) does the same for positive numbers: for 904.5 it gives int(905.0) = 905. Python's round sends halves to even (904), and int(x) or floor division drops the half (904).",
        wrong: { 0: "round() is banker's rounding: round(904.5) is 904, but Java gives 905.", 1: "int() truncates: int(904.5) is 904.", 3: "Floor division also drops the remainder: 1005 * 9 // 10 is 904." },
      } }),
    S("c06-exam", "exam", "Exam line: rounding",
      st(code("l1", "Java: (int) Math.round(x)", 500, 190), code("l2", "Python: int(x + 0.5)", 500, 290)),
      [
        R("[[Use the rounding formula the statement prints, in your language's form: Java (int) Math.round(x), Python int(x + 0.5).]]"),
        R("When a statement gives formulas for several languages, it is telling you the checker's answer. Copy the line for your language exactly, including the cast."),
      ], { source: DEMO }),
  ]);

// ===== c07 · Student Result 1: the split =====
const GOD = [
  "class Student {",
  "  String name; int marks1, marks2, marks3;",
  "  void calculateResult() {",
  "    int total = marks1 + marks2 + marks3;",
  "    double percentage = total / 3.0;",
  "    System.out.println(\"Name: \" + name);",
  "    System.out.println(\"Total: \" + total);",
  "    System.out.printf(\"Percentage: %.2f%n\", percentage);",
  "  }",
  "  void printResult() { ... }",
];
C("c07", "Student Result 1: the four-class split",
  "Student Result tests SRP: Student stores data, ResultCalculator computes, ResultPrinter prints, and StudentResult only calls the other two.",
  [
    S("c07-why", "why", "One class doing three jobs",
      st(listing("g", GOD, { left: 4, y0: 34, dy: 52 }), note("")),
      [
        R("This is the class the problem gives you. Look at what it does. The first lines store a name and three marks.", [tone("look", "g2"), set("note", "job 1: store data")]),
        R("Then `calculateResult` adds the marks and works out the percentage. That is a second job: calculating.", [tone("reason", "g4", "g5"), set("note", "job 2: calculate")]),
        R("Then the same method prints three lines. That is a third job. If the print format changes, or the grading rule changes, ++you edit the same class for two different reasons++.", [tone("trap", "g6", "g7", "g8"), set("note", "job 3: print")]),
      ], { source: DEMO }),
    S("c07-build", "build", "Four classes, one job each",
      st(box("sr", "StudentResult: only calls", 500, 80, H),
        box("st", "Student", 170, 330), label("stl", "name, marks · getters", 170, 400),
        box("rc", "ResultCalculator", 500, 330, H), label("rcl", "total, percentage", 500, 400, H),
        box("rp", "ResultPrinter", 830, 330, H), label("rpl", "prints 3 lines", 830, 400, H)),
      [
        R("Job 1 becomes `Student`: the name and three marks, a constructor, and four getters. ==No calculating, no printing==."),
        R("Job 2 becomes `ResultCalculator`, with `calculateTotal(Student)` and `calculatePercentage(Student)`. It reads the marks through the getters.", [appear("rc", "rcl"), arrow("rc", "st", "reads")]),
        R("Job 3 becomes `ResultPrinter`, with `printResult(student, total, percentage)`. It prints the three lines and nothing else.", [appear("rp", "rpl")]),
        R("The statement adds a fourth class, `StudentResult`. Its constructor creates the calculator and the printer, and `generateResult` asks one, then the other. It does no maths and no printing itself.", [appear("sr"), arrow("sr", "rc", "1. compute"), arrow("sr", "rp", "2. print")]),
      ], { source: DEMO }),
    S("c07-name", "name", "Name it: reason to change and coordinator",
      st(box("rp", "ResultPrinter", 260, 200), label("r1", "changes if the format changes", 260, 270),
        box("rc", "ResultCalculator", 740, 200), label("r2", "changes if the grading changes", 740, 270),
        box("sr", "StudentResult", 500, 440, H)),
      [
        R("SRP (the Single Responsibility Principle, block 03) says a class should have one **reason to change**: one kind of request that would make you edit it. Each class here has exactly one."),
        R("A class whose only job is to call other objects in the right order is a **coordinator**. The statement's words \"should not contain calculation or printing logic\" mean exactly this.", [appear("sr"), arrow("sr", "rp"), arrow("sr", "rc")], YR("coordinator sirf bulata hai, khud kaam nahi karta.")),
      ], { source: `${GUIDE} C.3, C.6` }),
    S("c07-watch", "watchout", "Watch out: maths sneaking into the coordinator",
      st(codeL("w1", "void generateResult(Student s) {", 40, 90), codeL("w2", "  int total = calculator.calculateTotal(s);", 40, 160),
        codeL("w3", "  double pct = total / 3.0;", 40, 230, { tone: "trap" }), codeL("w4", "  printer.printResult(s, total, pct); }", 40, 300),
        text("w5", "Student still has calculateResult()", 500, 420, { tone: "trap", hidden: true }), label("w6", "checker inspects method names", 500, 480, H)),
      [
        R("This coordinator prints the right output, but line 3 does the percentage maths itself. !!That is calculation logic inside the coordinator!!, so it breaks SRP even though the output is correct."),
        R("The checker also looks at your classes' method names automatically. If `Student` still has `calculateResult` or `printResult`, you lose marks. Delete them from `Student` after moving the logic.", [appear("w5", "w6")]),
      ], { source: `${GUIDE} C.3 ("A reflection check fails you…")` }),
    S("c07-check", "check", "Check: which line breaks SRP?",
      st(code("h", "inside StudentResult.generateResult(...)", 500, 250)),
      [R("A coordinator may only call other objects; it never calculates or prints.")],
      { check: {
        prompt: "Which of these lines inside <code>StudentResult</code> breaks SRP?",
        options: ["int total = calculator.calculateTotal(student);", "System.out.println(\"Total: \" + total);", "printer.printResult(student, total, pct);", "calculator = new ResultCalculator(); (in the constructor)"],
        answer: 1,
        why: "Printing belongs to ResultPrinter. A System.out.println inside StudentResult means the coordinator now also prints, so a format change would force you to edit it. Calling the calculator, calling the printer and creating them in the constructor are exactly what the statement asks.",
        wrong: { 0: "This only asks the calculator: pure coordination.", 2: "This only asks the printer: pure coordination.", 3: "The statement says the default constructor must create a ResultCalculator and a ResultPrinter." },
      } }),
    S("c07-exam", "exam", "Exam line: SRP refactor",
      st(code("l1", "data · calculator · printer · coordinator", 500, 220)),
      [
        R("[[SRP refactor: one class per job, exact method names from the statement, and a coordinator with no arithmetic and no print.]]"),
        R("The same shape fits Report Generation (fetch, format, save), invoices and payroll: any \"this class does too much\" problem. Find the verbs in the given class; each verb group becomes one class."),
      ], { source: `${GUIDE} C.3` }),
  ]);

// ===== c08 · Student Result 2: the code and its output =====
C("c08", "Student Result 2: the code, / 3.0 and %.2f",
  "Divide by 3.0, not 3, and print the percentage with String.format(\"%.2f\", p) (Python f\"{p:.2f}\") so 80 prints as 80.00.",
  [
    S("c08-why", "why", "The split is right; now the digits",
      st(label("h", "expected for Rahul, 80 75 85", 500, 100), code("o1", "Name: Rahul", 500, 190), code("o2", "Total: 240", 500, 270), code("o3", "Percentage: 80.00", 500, 350),
        label("t", "two decimals, even for a whole number", 500, 430, { tone: "trap", hidden: true })),
      [
        R("With four clean classes, the problem is almost done. What is left is making the three printed lines exactly right. Here is the sample: Rahul with marks 80, 75 and 85."),
        R("240 ÷ 3 is a whole number, 80, but the expected line is `80.00`. Two small traps hide in the last line: how you divide, and how you print.", [appear("t")]),
      ], { source: DEMO }),
    S("c08-build1", "build", "ResultCalculator",
      st(listing("c", [
          "class ResultCalculator {",
          "  int calculateTotal(Student s) {",
          "    return s.getMarks1() + s.getMarks2()",
          "         + s.getMarks3();",
          "  }",
          "  double calculatePercentage(Student s) {",
          "    return calculateTotal(s) / 3.0;",
          "  }",
          "}",
        ], { left: 30, y0: 40, dy: 56, hidden: true }), note("")),
      [
        R("`calculateTotal` adds the three marks through the getters, because the fields of `Student` are private. For Rahul: 80 + 75 + 85 = 240.", [appear("c1", "c2", "c3", "c4", "c5", "c9"), set("note", "80 + 75 + 85 = 240")]),
        R("`calculatePercentage` reuses `calculateTotal` and divides by `3.0`, not 3. The `.0` makes it a decimal division, so 241 marks give 80.333…, not 80.", [appear("c6", "c7", "c8"), mark("c7"), set("note", "240 / 3.0 = 80.0")]),
      ], { source: `${GUIDE} C.3` }),
    S("c08-build2", "build", "ResultPrinter",
      st(listing("p", [
          "class ResultPrinter {",
          "  void printResult(Student s, int total, double pct) {",
          "    double p = Math.round(pct * 100.0) / 100.0;",
          "    System.out.println(\"Name: \" + s.getName());",
          "    System.out.println(\"Total: \" + total);",
          "    String text = String.format(\"%.2f\", p);",
          "    System.out.println(\"Percentage: \" + text);",
          "} }",
        ], { left: 10, y0: 50, dy: 60, hidden: true }), note("")),
      [
        R("The signature is from the statement: a Student, the int total and the double percentage. Line 3 is the statement's rounding note: round to two decimals.", [appear("p1", "p2", "p3", "p8"), set("note", "80.0 stays 80.0")]),
        R("The first two lines print the name and total with `println`. The labels are copied from the statement: \"Name: \" and \"Total: \", each with one space after the colon.", [appear("p4", "p5"), set("note", "Name: Rahul · Total: 240")]),
        R("`String.format(\"%.2f\", p)` turns 80.0 into the text \"80.00\": ==always exactly two digits after the point==. Then the third line is printed.", [appear("p6", "p7"), mark("p6"), set("note", "\"%.2f\" → 80.00")]),
      ], { source: `${GUIDE} C.3` }),
    S("c08-build3", "build", "StudentResult, the coordinator",
      st(listing("r", [
          "class StudentResult {",
          "  private ResultCalculator calculator;",
          "  private ResultPrinter printer;",
          "  StudentResult() {",
          "    calculator = new ResultCalculator();",
          "    printer = new ResultPrinter(); }",
          "  void generateResult(Student s) {",
          "    int total = calculator.calculateTotal(s);",
          "    double pct = calculator.calculatePercentage(s);",
          "    printer.printResult(s, total, pct); } }",
        ], { left: 10, y0: 34, dy: 52, hidden: true }), note("")),
      [
        R("Two private fields hold the helpers. The default constructor creates both, because the statement says the constructor must create a ResultCalculator and a ResultPrinter.", [appear("r1", "r2", "r3", "r4", "r5", "r6"), set("note", "the constructor builds its helpers")]),
        R("`generateResult` makes three calls: total, percentage, print. ++Every line is a call to another object++. Python's version is the same, with `self.calculator` and `f\"{pct:.2f}\"` for the format.", [appear("r7", "r8", "r9", "r10"), set("note", "3 calls, no maths, no print")]),
      ], { source: `${GUIDE} C.3` }),
    S("c08-name", "name", "Name it: integer division and format specifier",
      st(code("i1", "241 / 3 = 80", 270, 160), code("i2", "241 / 3.0 = 80.333…", 730, 160),
        code("f1", "String.format(\"%.2f\", 80.0)", 500, 330, H), code("f2", "\"80.00\"", 500, 420, H)),
      [
        R("In Java, an int divided by an int gives an int: 241 / 3 is 80, and the remainder is thrown away. That is **integer division**. Write 3.0 to get a decimal answer.", [tone("trap", "i1"), tone("reason", "i2")]),
        R("`%.2f` is a **format specifier**: a code inside a format string that says how to print a value. `%.2f` means a decimal number with exactly two digits after the point.", [appear("f1", "f2"), arrow("f1", "f2")], YR("3 nahi, 3.0 se divide karo; print %.2f se.")),
      ], { source: `${GUIDE} C.1, C.3` }),
    S("c08-watch", "watchout", "Watch out: 241 marks and println",
      tb("div", { hidden: [cell("241", "/ 3, %.2f"), cell("241", "/ 3.0, %.2f"), cell("241", "/ 3.0, println"), cell("242", "/ 3, %.2f"), cell("242", "/ 3.0, %.2f"), cell("242", "/ 3.0, println")] }),
      [
        R("For Rahul's 240, two of the three versions print `80.00`. But a plain `println` of the rounded number prints `80.0`: Java prints a double with as few digits as it needs.", [mark(cell("240", "/ 3.0, println"))]),
        R("For 241 and 242, !!dividing by 3 prints 80.00 both times!!: the remainder is lost before printing. Only `/ 3.0` with `%.2f` gives 80.33 and 80.67, the expected lines.", [appear(cell("241", "/ 3, %.2f"), cell("241", "/ 3.0, %.2f"), cell("241", "/ 3.0, println"), cell("242", "/ 3, %.2f"), cell("242", "/ 3.0, %.2f"), cell("242", "/ 3.0, println")), tone("trap", cell("241", "/ 3, %.2f"), cell("242", "/ 3, %.2f"))]),
      ], { source: `${GUIDE} C.3 ("/ 3.0 not / 3")` }),
    S("c08-check", "check", "Check: what does it print?",
      st(codeL("c1", "int total = 242;", 80, 180), codeL("c2", "double p = total / 3;", 80, 250), codeL("c3", "System.out.printf(\"%.2f%n\", p);", 80, 320)),
      [R("Do the division the way Java does it, then format.")],
      { check: {
        prompt: "What does this Java code print? <code>int total = 242; double p = total / 3; System.out.printf(\"%.2f%n\", p);</code>",
        options: ["80.67", "80.00", "80.66", "80"],
        answer: 1,
        why: "total / 3 is an int divided by an int, so Java does integer division: 242 / 3 = 80, and the remainder 2 is thrown away. Only then is 80 stored in the double p as 80.0, and %.2f prints it as 80.00.",
        wrong: { 0: "80.67 needs decimal division, total / 3.0, which keeps the remainder.", 2: "Neither division gives 80.66; 242 / 3.0 rounds to 80.67.", 3: "%.2f always prints two digits after the point." },
      } }),
    S("c08-exam", "exam", "Exam line: numbers in the output",
      st(code("l1", "/ 3.0  ·  %.2f  ·  f\"{p:.2f}\"", 500, 220)),
      [
        R("[[Decimal results: divide by a double (3.0), round as the statement says, and print with %.2f (Python f\"{p:.2f}\").]]"),
        R("Test with a total that does not divide evenly, such as 241, before you submit. If it prints 80.00, you have integer division somewhere."),
      ], { source: `${GUIDE} C.3` }),
  ]);

// ===== c09 · Valid Rectangle =====
C("c09", "Valid Rectangle: the invariant",
  "Check length > 0 and width > 0 in the constructor before assigning; otherwise throw IllegalArgumentException(\"Invalid dimensions\") (Python ValueError).",
  [
    S("c09-why", "why", "A rectangle with width −1",
      st(code("n", "new Rectangle(4, -1)", 500, 150), code("a", "area() = -4", 500, 270, { tone: "trap", hidden: true }),
        label("l", "a shape that cannot exist", 500, 340, { tone: "trap", hidden: true })),
      [
        R("Suppose the `Rectangle` constructor accepts whatever numbers it gets. Then `new Rectangle(4, -1)` succeeds, and the program now holds a rectangle with a negative width."),
        R("Every method that trusts the fields now gives nonsense: `area()` returns −4. The bad object might be used far away from where it was made, which makes the bug hard to trace. ++The safe place to stop it is the moment it is built++.", [appear("a", "l")]),
      ], { source: DEMO }),
    S("c09-picture", "picture", "Picture it: the bank clerk",
      st(box("form", "open account: balance −500", 500, 160), box("clerk", "clerk checks first", 500, 320, H),
        text("no", "refused: no account is ever created", 500, 460, { tone: "trap", hidden: true })),
      [
        R("A bank clerk receives a form to open an account with an opening balance of minus 500.", [appear("clerk"), arrow("form", "clerk")]),
        R("The clerk does not open the account and fix it later. She refuses the form, so a wrong account never exists in the system. A constructor that checks its inputs is that clerk.", [appear("no")]),
      ]),
    S("c09-build1", "build", "The Rectangle class",
      st(listing("r", [
          "class Rectangle {",
          "  private final int length, width;",
          "  Rectangle(int length, int width) {",
          "    if (length <= 0 || width <= 0)",
          "      throw new IllegalArgumentException(",
          "          \"Invalid dimensions\");",
          "    this.length = length;",
          "    this.width = width; }",
          "  int area() { return length * width; }",
          "}",
        ], { left: 30, y0: 34, dy: 52, hidden: true }), note("")),
      [
        R("Two private int fields, as the statement asks. `final` means they cannot change after the constructor, so a checked rectangle stays valid.", [appear("r1", "r2", "r10"), set("note", "private, final")]),
        R("The constructor takes length and width in that order. Its first job is the check: ==if either is 0 or less, throw== with the exact message. \"Strictly positive\" means 0 is invalid too.", [appear("r3", "r4", "r5", "r6"), mark("r4"), set("note", "check first")]),
        R("Only after the check passes are the fields assigned. Then `area()` simply returns length × width as an int.", [appear("r7", "r8", "r9"), set("note", "assign only valid values")]),
      ], { source: `${GUIDE} C.4` }),
    S("c09-build2", "build", "Run it, and the Python version",
      st(code("i1", "5 10", 140, 80), code("o1", "50", 400, 80, H), code("i2", "4 -1", 140, 160), code("o2", "Invalid dimensions", 400, 160, H),
        code("i3", "0 7", 140, 240), code("o3", "Invalid dimensions", 400, 240, H),
        listing("p", [
          "def __init__(self, length, width):",
          "  if length <= 0 or width <= 0:",
          "    raise ValueError(\"Invalid dimensions\")",
          "  self.length = length",
          "  self.width = width",
        ], { left: 40, y0: 340, dy: 54, hidden: true })),
      [
        R("Input `5 10`: both positive, so the object is built and the driver prints its area, 50. Input `4 -1`: the width fails the check, the constructor throws, and the driver prints the message.", [appear("o1", "o2"), arrow("i1", "o1"), arrow("i2", "o2")]),
        R("Input `0 7` also prints the message, because 0 is not strictly positive.", [appear("o3"), arrow("i3", "o3")]),
        R("In Python the same check goes at the top of `__init__`, and it raises `ValueError`, because that is what the Python driver catches.", [appear("p1", "p2", "p3", "p4", "p5"), mark("p3")]),
      ], { source: `${DEMO}; ${GUIDE} C.4` }),
    S("c09-name", "name", "Name it: invariant",
      st(code("inv", "length > 0 and width > 0", 500, 170), label("always", "true from construction to the end", 500, 240, H),
        code("how", "check → throw, then assign", 500, 380, H)),
      [
        R("A rule about an object's fields that must be true for its whole life is an **invariant**. For `Rectangle` the invariant is: length and width are both greater than 0.", [appear("always")]),
        R("You protect an invariant in the constructor: check first, throw if it fails, assign only when it passes. Private final fields keep anyone from breaking it later.", [appear("how")], YR("pehle check, phir assign.")),
      ], { source: `${GUIDE} C.4, C.6` }),
    S("c09-watch", "watchout", "Watch out: < 0 lets zero in",
      st(codeL("bad", "if (length < 0 || width < 0)", 60, 110, { tone: "trap" }), code("in", "input: 0 7", 300, 230), code("out", "prints: 0", 700, 230, { tone: "trap", hidden: true }),
        codeL("ok", "if (length <= 0 || width <= 0)", 60, 380, { tone: "reason", hidden: true }), code("out2", "prints: Invalid dimensions", 500, 480, H)),
      [
        R("With `< 0`, a zero side passes the check. Input `0 7` builds a rectangle and prints its area: 0. !!The expected line was the error message!!, so that hidden test fails.", [appear("out"), arrow("in", "out")]),
        R("\"Must be greater than 0\" means the check is `<= 0`. Read the statement's words: \"strictly positive\" and \"less than or equal to 0\" both point to `<=`.", [appear("ok", "out2")]),
      ], { source: DEMO }),
    S("c09-check", "check", "Check: the zero side",
      st(codeL("c", "if (length < 0 || width < 0) throw ...;", 60, 220), code("i", "input: 0 7", 500, 330)),
      [R("Run the check by hand for length 0 and width 7.")],
      { check: {
        prompt: "A student's constructor checks <code>if (length &lt; 0 || width &lt; 0)</code> before throwing. For input <code>0 7</code>, what does the program print?",
        options: ["Invalid dimensions", "0", "7", "Nothing: it does not compile"],
        answer: 1,
        why: "0 < 0 is false and 7 < 0 is false, so nothing is thrown. The rectangle is built with length 0, and the driver prints area() = 0 × 7 = 0. The statement wanted Invalid dimensions, because 0 is not strictly positive; the check must be <= 0.",
        wrong: { 0: "That is the expected output, but this check never fires for 0.", 2: "The driver prints the area, length × width, which is 0, not the width.", 3: "The code is valid Java; the mistake is in the logic, not the syntax." },
      } }),
    S("c09-exam", "exam", "Exam line: invariant problems",
      st(code("l1", "check · throw exact message · assign", 500, 220)),
      [
        R("[[Invariant problem: validate in the constructor before assigning, throw the exact message, keep fields private, and add the one behaviour method asked for.]]"),
        R("The same idea appears as Traffic Light: only RED, GREEN or YELLOW, else \"Invalid color\" and the state stays unchanged. It also appears as a bank account with no negative deposit, or Jerry's Cheese Vault."),
      ], { source: `${GUIDE} C.4; coding-list.md` }),
  ]);

// ===== c10 · Payment Gateway =====
C("c10", "Same skeleton, new names: Payment Gateway",
  "Payment Processing is Discount plus a Singleton: PaymentMethod strategies, PaymentFactory throwing \"Invalid payment method\", and PaymentGateway.getInstance() with a private constructor.",
  [
    S("c10-why", "why", "The mid-sem's medium problem",
      st(chip("d", "Discount", 260, 160), chip("p", "Payment", 740, 160),
        label("d1", "strategies + factory", 260, 230), label("p1", "strategies + factory", 740, 230, H),
        chip("s", "+ Singleton", 740, 340, { tone: "look", hidden: true })),
      [
        R("The mid-sem coding paper's medium problem was Payment Processing System and Gateway. It looks new, but read the bullets: an interface with three versions, and a factory keyed by a type word.", [appear("p1")]),
        R("That is the Discount skeleton with new names. It adds ==one extra piece==: the gateway must be the only one of its kind in the program, a Singleton from block 04.", [appear("s")]),
      ], { source: `coding-list.md (Mid-Sem Coding lp8pgp5vn4i5); ${GUIDE} C.7` }),
    S("c10-build1", "build", "The strategies and the factory",
      st(listing("a", [
          "interface PaymentMethod { String pay(int amount); }",
          "class UPIPayment implements PaymentMethod {",
          "  public String pay(int amount) {",
          "    return \"Paid \" + amount + \" using UPI\"; } }",
          "class PaymentFactory {",
          "  static PaymentMethod getPaymentMethod(String type) {",
          "    if (type.equals(\"UPI\")) return new UPIPayment();",
          "    // CARD, WALLET the same way",
          "    throw new IllegalArgumentException(",
          "        \"Invalid payment method\"); } }",
        ], { left: 10, y0: 34, dy: 52, hidden: true }), note("")),
      [
        R("This time `pay` returns a String, not an int: \"Paid 200 using UPI\" (UPI is the Unified Payments Interface). `CreditCardPayment` and `WalletPayment` are the same with \"Credit Card\" and \"Wallet\".", [appear("a1", "a2", "a3", "a4"), set("note", "the text is part of the exact output")]),
        R("The factory maps CARD, UPI and WALLET with `equals`, and throws with the message \"Invalid payment method\" for anything else. Only the names and the message differ from Discount.", [appear("a5", "a6", "a7", "a8", "a9", "a10"), mark("a10"), set("note", "same shape as DiscountFactory")]),
      ], { source: `${GUIDE} C.7` }),
    S("c10-build2", "build", "The gateway: only one, ever",
      st(listing("g", [
          "class PaymentGateway {",
          "  private static PaymentGateway instance;",
          "  private PaymentGateway() {}",
          "  static PaymentGateway getInstance() {",
          "    if (instance == null)",
          "      instance = new PaymentGateway();",
          "    return instance; }",
          "  String processPayment(int amount, String type) {",
          "    return PaymentFactory.getPaymentMethod(type)",
          "        .pay(amount); } }",
        ], { left: 10, y0: 34, dy: 52, hidden: true }), note("")),
      [
        R("A private static field holds the single gateway. The constructor is private, so no other class can write `new PaymentGateway()`.", [appear("g1", "g2", "g3"), set("note", "nobody else can create it")]),
        R("`getInstance()` creates the gateway the first time it is called, and returns the same object every time after that.", [appear("g4", "g5", "g6", "g7"), mark("g5", "g6"), set("note", "first call creates, later calls reuse")]),
        R("`processPayment` asks the factory for the right method and returns its text. The driver prints `PaymentGateway.getInstance().processPayment(amount, type)` and catches the factory's exception.", [appear("g8", "g9", "g10"), set("note", "factory + strategy inside a singleton")]),
      ], { source: `${GUIDE} C.7` }),
    S("c10-name", "name", "Name it: private constructor",
      st(code("bad", "new PaymentGateway()", 270, 180, { tone: "trap" }), label("badl", "outside the class: compile error", 270, 245),
        code("ok", "PaymentGateway.getInstance()", 720, 180, { tone: "reason" }), label("okl", "the only door", 720, 245)),
      [
        R("A **private constructor** can be called only from inside its own class. It is what makes a Singleton safe: the only way to get the object is the static `getInstance()` method."),
        R("In Python, there is no private constructor, so the convention is a class attribute `_instance = None` and a `@staticmethod getInstance()` that creates it once. Always call `getInstance()`, never the class directly.", [], YR("singleton = private constructor + getInstance.")),
      ], { source: `${GUIDE} C.5, C.7` }),
    S("c10-check", "check", "Check: predict the output",
      st(code("i1", "PAY 200 UPI", 300, 200), code("i2", "PAY 10 CASH", 300, 300), code("q", "?", 700, 250)),
      [R("Follow each command through the factory and the strategy it returns.")],
      { check: {
        prompt: "With the Payment solution, the input is two commands: <code>PAY 200 UPI</code> and <code>PAY 10 CASH</code>. What are the two output lines?",
        options: ["Paid 200 using UPI, then Invalid payment method", "Paid 200 via UPI, then Invalid payment method", "200, then Invalid payment method", "Paid 200 using UPI, then Invalid payment type"],
        answer: 0,
        why: "UPI makes the factory return a UPIPayment, whose pay(200) returns \"Paid \" + 200 + \" using UPI\". CASH matches nothing, so the factory throws with the message \"Invalid payment method\", and the driver prints that message.",
        wrong: { 1: "The text is built with \" using UPI\", not \" via UPI\".", 2: "pay returns a sentence, not the bare amount.", 3: "The factory's message is \"Invalid payment method\"; \"type\" is the Discount problem's wording." },
      } }),
    S("c10-exam", "exam", "Exam line: rotated names",
      st(code("l1", "strategy + factory + singleton", 500, 220)),
      [
        R("[[New names, same skeleton: interface + versions + factory with an exact message, and a Singleton with a private constructor and getInstance() if the statement says only one.]]"),
        R("When you meet a new problem, map each bullet to Discount: which is the interface, which are the versions, what is the factory's message, and who holds or coordinates."),
      ], { source: `${GUIDE} C.7` }),
  ]);

// ===== c11 · Statement words → code; LSP refactor =====
C("c11", "Statement words to code, and the Meta refactor",
  "Translate statement phrases directly (\"maintain a X\" → private field + setter, \"only coordinate\" → calls only) and fix LSP problems by moving a capability into a narrower parent.",
  [
    S("c11-why", "why", "Statements speak in phrases",
      st(chip("a", "\"should maintain a X\"", 500, 120), chip("b", "\"must always be > 0\"", 500, 240), chip("c", "\"should only coordinate\"", 500, 360),
        text("q", "each phrase points to one piece of code", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Coding statements repeat the same phrases. You saw three of them already: \"maintains a DiscountStrategy\", \"must always be greater than 0\", and \"should not contain calculation or printing logic\"."),
        R("Each phrase points to one piece of code. If you know the phrase list, you can turn a new statement into classes in a few minutes, without guessing.", [appear("q")]),
      ], { source: `${GUIDE} C.6` }),
    S("c11-build1", "build", "The phrase list",
      tb("phrases", { hidden: ["All X must implement:you write", "should maintain a X:you write", "constructor must create A:you write", "returns the X for a type:you write", "must always be > 0:you write", "only coordinate:you write"] }),
      [
        R("\"All X must implement\" means an `interface X`. \"Should maintain a X\" means a private field of type X, plus a setter or constructor parameter.", [appear("All X must implement:you write", "should maintain a X:you write")]),
        R("\"The constructor must create A\" means `this.a = new A();` inside it. \"Returns the X for a type\" means a static factory method that throws at the end.", [appear("constructor must create A:you write", "returns the X for a type:you write")]),
        R("\"Must always be greater than 0\" means check in the constructor, then assign. \"Only coordinate\" means a method made only of calls: no maths and no printing.", [appear("must always be > 0:you write", "only coordinate:you write")], YR("statement ke shabd hi code ka naksha hain.")),
      ], { source: `${GUIDE} C.6` }),
    S("c11-build2", "build", "The Meta problem: a subclass that throws",
      st(codeL("o1", "class WhatsApp extends MetaPlatform {", 30, 60), codeL("o2", "  void startLiveStream() { throw ...; } }", 30, 116, { tone: "trap" }),
        listing("n", [
          "abstract class MetaPlatform {",
          "  abstract void postContent(String c); }",
          "abstract class LiveStreamPlatform",
          "    extends MetaPlatform {",
          "  abstract void startLiveStream(); }",
          "class WhatsApp extends MetaPlatform { ... }",
        ], { left: 30, y0: 220, dy: 56, hidden: true })),
      [
        R("In Meta Social Media Platform, the parent `MetaPlatform` forces every platform to have `startLiveStream()`. WhatsApp cannot stream, so its version throws. Code that streams on \"any MetaPlatform\" breaks on WhatsApp."),
        R("The fix moves the ability into a narrower parent. `MetaPlatform` keeps only `postContent`. `LiveStreamPlatform` extends it and adds `startLiveStream`.", [appear("n1", "n2", "n3", "n4", "n5"), dim("o1", "o2")]),
        R("Facebook and Instagram extend `LiveStreamPlatform`. WhatsApp extends `MetaPlatform` only, so ++it never has a method it cannot honour++. A service method `startLive(LiveStreamPlatform p)` cannot even receive WhatsApp.", [appear("n6")]),
      ], { source: `${GUIDE} C.8; coding-list.md` }),
    S("c11-name", "name", "Name it: LSP, the rule behind the fix",
      st(code("r", "never override a method just to throw", 500, 200, { tone: "trap" }), code("f", "Bird → FlyingBird · MetaPlatform → LiveStreamPlatform", 500, 330, H)),
      [
        R("The rule is **LSP**, the Liskov Substitution Principle from block 03: a subclass must work anywhere its parent is expected. A method that throws \"not supported\" breaks that promise."),
        R("The fix is always the same shape: move the capability into a narrower parent class or interface, as with Bird and FlyingBird. Only classes that can really do it extend that parent.", [appear("f")]),
      ], { source: `${GUIDE} C.8` }),
    S("c11-check", "check", "Check: turn a phrase into code",
      st(chip("ph", "\"DiscountProcessor should maintain a DiscountStrategy\"", 500, 240)),
      [R("Use the phrase list: what does \"maintain\" become?")],
      { check: {
        prompt: "The statement says: \"DiscountProcessor should maintain a DiscountStrategy.\" What do you write inside DiscountProcessor?",
        options: ["A private DiscountStrategy field, plus setStrategy(DiscountStrategy)", "class DiscountProcessor extends DiscountStrategy", "A static method that returns a new PercentageDiscount", "An if-else on the type word inside calculateFinalAmount"],
        answer: 0,
        why: "\"Maintain a X\" is a has-a relationship: the processor keeps a reference to a strategy in a field of the interface type, set through a setter or the constructor. That is exactly the context class of the Strategy pattern.",
        wrong: { 1: "Extends means is-a; a processor is not a kind of discount rule.", 2: "That is the factory's job, and it would fix one rule forever.", 3: "An if-else on the type is the smell the Strategy pattern removes." },
      } }),
    S("c11-exam", "exam", "Exam line: phrases and LSP",
      st(code("l1", "phrase → code · no throwing overrides", 500, 220)),
      [
        R("[[Map each statement phrase to its code piece; for an LSP refactor, split the parent so no subclass overrides a method only to throw.]]"),
        R("Other portal refactors work the same way. OCP turns an if-else into one class per type (Fix Notification Service). DIP (Dependency Inversion Principle) injects interfaces through the constructor. ISP (Interface Segregation Principle) splits a fat interface."),
      ], { source: `${GUIDE} C.6, C.9` }),
  ]);

// ===== c12 · Recap and exam card =====
C("c12", "Recap and exam card",
  "Read the driver code, copy names, write the classes, use the given formulas, and compare the output with the sample character by character.",
  [
    S("c12-recap1", "recap", "Recap: the routine",
      st(text("r1", "1. Driver code first: names, signatures, exception type", 500, 120),
        text("r2", "2. One class per bullet; interface, versions, holder", 500, 220),
        text("r3", "3. Statement formulas: rounding, / 3.0, %.2f", 500, 320),
        text("r4", "4. Run the sample; compare the exact output", 500, 420)),
      [
        R("Every coding problem in this round is graded on text. Read the driver code first and copy every class name, method signature and exception type it uses."),
        R("Write one class per bullet, then fill in the methods with the formulas the statement prints. Finally run the sample and compare every character, including capitals, spaces and decimals."),
      ], { source: GUIDE }),
    S("c12-recap2", "recap", "Recap: the three demo shapes",
      st(box("d", "Discount", 170, 120), label("dl", "Strategy + Factory", 170, 190),
        box("s", "Student Result", 500, 120), label("sl", "SRP: 4 classes", 500, 190),
        box("v", "Valid Rectangle", 830, 120), label("vl", "invariant", 830, 190),
        text("t1", "interface + rules + context + factory that throws", 500, 320),
        text("t2", "data · calculator · printer · coordinator", 500, 400),
        text("t3", "check in constructor, throw, then assign", 500, 480)),
      [
        R("Discount is the Strategy pattern with a factory. It has an interface, one class per rule, and a context class with a private field and setter. A static factory method throws \"Invalid discount type\"."),
        R("Student Result is SRP: data, calculator, printer and a coordinator that only calls. Valid Rectangle is an invariant: check in the constructor, throw \"Invalid dimensions\", then assign.", [trace("t1", "t2", "t3")]),
      ], { source: DEMO }),
    S("c12-recap3", "recap", "Recap: the traps",
      st(code("a", "(int) Math.round(x)", 270, 110, { tone: "trap" }), code("b", "int(x + 0.5)", 730, 110, { tone: "trap" }),
        code("c", "/ 3.0", 270, 230, { tone: "trap" }), code("d", "%.2f", 730, 230, { tone: "trap" }),
        code("e", "default: throw", 270, 350, { tone: "trap" }), code("f", "<= 0", 730, 350, { tone: "trap" }),
        code("g", "public on interface methods", 500, 470, { tone: "trap" })),
      [
        R("Rounding: Java `(int) Math.round`, Python `int(x + 0.5)`, never `round()`. Division: `/ 3.0`. Printing: `%.2f`, so 80 prints as 80.00."),
        R("The factory's default branch throws, never returns null. Zero is invalid when the statement says strictly positive. Interface methods are `public` in the class. Python raises `ValueError`."),
      ], { source: GUIDE }),
    S("c12-exam", "exam", "Exam card: the coding round",
      st(text("e1", "Practise in this order:", 500, 70),
        text("e2", "1 Discount · 2 Payment Gateway · 3 Meta (LSP)", 500, 160),
        text("e3", "4 Traffic Light · 5 Fix Notification Service", 500, 250),
        text("e4", "PDFs and portal links: on the finish screen", 500, 380, { tone: "exam" })),
      [
        R("[[The paper gives three problems with driver code and sample output: expect a Strategy + Factory problem, an SRP split and an invariant class, with new names.]]"),
        R("The Coding Guide PDF (Portable Document Format) has every solution in Java and Python; it and the Practice Bank are linked on the finish screen. The same screen links each problem on the course portal, in this practice order (login needed). Solve 1 to 5 on the portal before the exam."),
      ], { source: `${GUIDE} C.9; coding-list.md` }),
  ]);

// ---------- glossary ----------
const glossary = {
  // prior blocks (reminded in plain words at first use, exempt from the Name-it rule)
  "interface": "A list of method signatures with no bodies; a class that implements it promises to provide them all (block 01).",
  "constructor": "The special method that runs when an object is created with new; it sets up the fields (block 01).",
  "exception": "An error object thrown to stop normal flow; a matching catch (Python: except) handles it.",
  "Strategy pattern": "A family of interchangeable rules behind one interface, chosen at runtime; a context class holds one and calls it (block 04).",
  "Factory pattern": "A class or method whose only job is creating the right object for a given type (block 04).",
  "Singleton pattern": "A class that allows only one object: a private constructor and a static getInstance() (block 04).",
  "SRP": "Single Responsibility Principle: a class should have one reason to change (block 03).",
  "OCP": "Open/Closed Principle: open for extension, closed for modification; add classes instead of editing if-else chains (block 03).",
  "LSP": "Liskov Substitution Principle: a subclass must work wherever its parent is expected; never override a method just to throw (block 03).",
  "DIP": "Dependency Inversion Principle: depend on interfaces, injected from outside, not on concrete classes created with new (block 03).",
  "ISP": "Interface Segregation Principle: many small interfaces instead of one fat one, so no class is forced to implement methods it cannot support (block 03).",
  "LLD": "Low-level design: classes, methods and their relationships inside one program.",
  // this block
  "driver code": "The given main method (Python: the block at the bottom of the file) that reads input, creates your objects, calls your methods and prints the results.",
  "exact output": "The expected text the checker compares with your output, character by character: words, capitals, spaces and decimal places.",
  "method signature": "A method's name, parameter types and return type. The driver code fixes every signature it calls.",
  "exception message": "The text passed when an exception is created; the driver prints it with e.getMessage() (Python print(e)), so it is part of the output.",
  "abstract base class": "Python's formal interface: a class that inherits ABC and marks methods with @abstractmethod; it cannot be instantiated.",
  "context class": "In the Strategy pattern, the class that holds a strategy in a field of the interface type and delegates to it (DiscountProcessor).",
  "static factory method": "A static method that takes a type word and returns a new object of the matching class, throwing for an unknown word.",
  "truncation": "Dropping everything after the decimal point, as (int) x and Python int(x) do: 904.5 → 904.",
  "banker's rounding": "Python round(): an exact .5 goes to the nearest even number, so round(904.5) = 904 and round(2.5) = 2.",
  "reason to change": "One kind of request that would make you edit a class. SRP says each class should have exactly one.",
  "coordinator": "A class whose methods only call other objects in order, with no calculation or printing of its own (StudentResult).",
  "integer division": "In Java, int ÷ int gives an int and throws the remainder away: 241 / 3 = 80. Use 3.0 for a decimal result.",
  "format specifier": "A code in a format string that says how to print a value; %.2f prints a decimal with exactly two digits after the point.",
  "invariant": "A rule about an object's fields that is true for its whole life, such as length > 0 and width > 0; checked in the constructor.",
  "private constructor": "A constructor only the class itself can call; it forces everyone to use getInstance() in a Singleton.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
  { label: "Discount Processing System: Mid-Sem Re-exam coding, Q3", href: "https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/wuut1fjna8ht", note: "Strategy + Factory, medium. Open the assignment, scroll to Q3, click Attempt Now (login needed)" },
  { label: "Payment Processing System & Gateway: Mid-Sem coding, Q3", href: "https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/lp8pgp5vn4i5", note: "Factory + Singleton + Strategy, medium. Open the assignment, scroll to Q3, click Attempt Now" },
  { label: "Student Result System: Mid-Sem coding, Q2", href: "https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/lp8pgp5vn4i5", note: "SRP split, easy. Open the assignment, scroll to Q2, click Attempt Now" },
  { label: "Valid Rectangle: Mid-Sem coding, Q1", href: "https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/lp8pgp5vn4i5", note: "Invariant, easy. Open the assignment, scroll to Q1, click Attempt Now" },
  { label: "Meta Social Media Platform: Mid-Sem Re-exam coding, Q2", href: "https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/wuut1fjna8ht", note: "LSP refactor, easy. Open the assignment, scroll to Q2, click Attempt Now" },
  { label: "Traffic Light: Mid-Sem Re-exam coding, Q1", href: "https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/wuut1fjna8ht", note: "Invariant (\"Invalid color\"), easy. Open the assignment, scroll to Q1, click Attempt Now" },
  { label: "Fix Notification Service: Practice Questions - LLD, Q4", href: "https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/oe8g5ezb3ui2", note: "OCP refactor, medium. Open the assignment, scroll to Q4, click Attempt Now" },
];

const walk = { version: 2, title: "LLD coding round", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
