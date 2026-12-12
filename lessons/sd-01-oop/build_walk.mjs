// Generates walk.json for System Design block 01, LLD 1 · OOP (walkthrough v2, research/walkthrough-v2/spec.md §7).
// Edit this file, then run:  node lessons/sd-01-oop/build_walk.mjs
// and check with:            node lessons/sd-01-oop/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Code listings are left-aligned with codeL(): x = left edge + width / 2 (code is 18 px a character + 16).
// No lesson.js and no film: no legacyStep. Content source: sources/system-design/guide/p1_oop.html
// (1.1–1.7) and the Practice Bank patterns A.1–A.9 (pr_mcq_lld.html).

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text");
const H = { hidden: true };
const CW = (t) => Array.from(t).length * 18 + 16;
/** A code element whose LEFT edge is at `left`. */
const codeL = (id, t, left, y, o = {}) => code(id, t, left + CW(t) / 2, y, o);
/** A left-aligned listing: two leading spaces = one 36 px indent. Ids prefix1, prefix2, ... */
const listing = (prefix, lines, left, top, gap = 54, o = {}) => lines.map((t, i) => {
  const ind = t.match(/^ */)[0].length;
  return codeL(`${prefix}${i + 1}`, t.trimStart(), left + ind * 18, top + i * gap, o);
});
const ids = (prefix, n, from = 1) => Array.from({ length: n - from + 1 }, (_, i) => `${prefix}${from + i}`);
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

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cellsOf = (name, ...cols) => tables[name].rows.flatMap((r) => cols.map((c) => `${r.head}:${c}`));
const rowOf = (name, head) => tables[name].cols.map((c) => `${head}:${c}`);

T("defaults", ["default"], [
  ["int, long", "0"],
  ["double", "0.0"],
  ["boolean", "false"],
  ["char", "'\\u0000'"],
  ["String, any object", "null"],
], { corner: "field type" });
T("access", ["class", "package", "subclass", "world"], [
  ["private", "yes", "no", "no", "no"],
  ["no word", "yes", "yes", "no", "no"],
  ["protected", "yes", "yes", "yes", "no"],
  ["public", "yes", "yes", "yes", "yes"],
], { corner: "modifier" });
T("ovr", ["overloading", "overriding"], [
  ["what", "same name, new inputs", "same signature, child"],
  ["decided by", "the compiler", "the actual object"],
  ["when", "compile time", "run time"],
  ["polymorphism", "compile-time (static)", "runtime (dynamic)"],
  ["return type only", "not allowed", "same or a subtype"],
]);
T("absint", ["abstract class", "interface"], [
  ["keyword", "extends (one)", "implements (many)"],
  ["fields", "any fields", "constants only"],
  ["methods", "abstract + concrete", "abstract, default, static"],
  ["constructor", "yes, but no new", "no"],
  ["use when", "related, share code", "can-do capability"],
]);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide p1";

// ===== c01 · Classes, objects and references =====
C("c01", "Classes, objects and references",
  "Count the new calls: each new builds a separate object. Copying a variable copies the reference, so both names reach one object (Demo Q1).",
  [
    S("c01-why", "why", "One design, a hundred cars",
      st(box("design", "design: colour · speed · drive()", 500, 110, H),
        chip("car1", "car 1", 150, 330), chip("car2", "car 2", 330, 330), chip("car3", "car 3", 510, 330), chip("car4", "car 4", 690, 330),
        chip("car100", "… car 100", 880, 330),
        label("pain", "100 copies of the code = 100 bug fixes", 500, 450, { tone: "trap", hidden: true })),
      [
        R("This block is OOP (Object-Oriented Programming), the first part of LLD (Low-Level Design): designing the pieces inside one program. Picture a racing game with 100 cars. Each car has a colour and a speed, and each car can drive.", []),
        R("Writing the same car code 100 times would be silly. One bug would need ==100 fixes==.", [appear("pain")]),
        R("So we write the design ==once== and stamp out as many cars as we need. ++Each car keeps its own colour++, but all of them share one design.", [hide("pain"), appear("design"), arrow("design", "car1"), arrow("design", "car2"), arrow("design", "car3"), arrow("design", "car4")]),
      ], { source: `${G} 1.1` }),
    S("c01-picture", "picture", "Picture it: a cookie cutter",
      st(box("cutter", "cookie cutter (the design)", 500, 120),
        chip("k1", "cookie 1", 330, 320, H), chip("k2", "cookie 2", 670, 320, H),
        label("bite", "bitten", 330, 400, { tone: "trap", hidden: true }), label("whole", "still whole", 670, 400, { tone: "reason", hidden: true })),
      [
        R("Think of a cookie cutter. The cutter is not a cookie: you cannot eat it. It only fixes the shape. Every press of the cutter makes a ==new cookie==.", [appear("k1", "k2"), arrow("cutter", "k1"), arrow("cutter", "k2")]),
        R("Two cookies from one cutter have the same shape, but they are two separate cookies. Bite one and the other stays whole, because ++each cookie has its own dough++.", [appear("bite", "whole"), tone("trap", "k1")]),
      ], { source: `${G} 1.1 (analogy)` }),
    S("c01-build1", "build", "Build: one design, two cars",
      st(listing("L", ["class Car {", "  String color;", "  void drive() { }", "}", "Car a = new Car();", "Car b = new Car();", "a.color = \"red\";"], 40, 90),
        chip("va", "a", 600, 330, H), chip("vb", "b", 600, 440, H),
        box("o1", "car #1 · color: none", 830, 330, { hidden: true, w: 300 }), box("o2", "car #2 · color: none", 830, 440, { hidden: true, w: 300 })),
      [
        R("Here is the design in Java. `class Car { … }` starts it. Inside, `String color` is the data each car will carry, and `drive()` is an action every car can do.", [mark("L1", "L2", "L3")]),
        R("`new Car()` builds one real car in memory. We run it twice, so we get two separate cars, ==#1 and #2==. The names `a` and `b` each point at one car.", [unmark("L1", "L2", "L3"), mark("L5", "L6"), appear("va", "vb", "o1", "o2"), arrow("va", "o1"), arrow("vb", "o2")]),
        R("`a.color = \"red\"` paints only car #1. Car #2 does not change, because ++each car has its own copy of the data++.", [unmark("L5", "L6"), mark("L7"), set("o1", "car #1 · color: red"), tone("look", "o1")]),
      ], { source: `${G} 1.1` }),
    S("c01-build2", "build", "Build: copying a name, not a car",
      st(listing("L", ["Car c = a;", "c.color = \"green\";", "print(a.color);"], 40, 120),
        chip("va", "a", 600, 200), chip("vc", "c", 600, 330, H),
        box("o1", "car #1 · color: red", 830, 260, { w: 300 }),
        code("out", "green", 600, 500, { tone: "look", hidden: true }), label("outl", "output", 450, 500, H)),
      [
        R("Now write `Car c = a;`. There is no `new`, so ==no new car is built==. `c` now points at the very same car #1 that `a` points at.", [mark("L1"), appear("vc"), arrow("va", "o1"), arrow("vc", "o1")]),
        R("`c.color = \"green\"` repaints car #1 through the name `c`.", [unmark("L1"), mark("L2"), set("o1", "car #1 · color: green")]),
        R("Now print `a.color`. It prints `green`. ++Two names, one car++: a change made through one name is seen through the other.", [unmark("L2"), mark("L3"), appear("out", "outl")]),
      ], { source: `${G} 1.5 drill 6` }),
    S("c01-name1", "name", "Name it: class, object, field, method, constructor",
      st(codeL("n1", "class Car", 60, 100), label("n1l", "class = the design", 640, 100, H),
        codeL("n2", "new Car()", 60, 200), label("n2l", "object = one real car", 640, 200, H),
        codeL("n3", "String color;", 60, 300), label("n3l", "field = its data", 640, 300, H),
        codeL("n4", "void drive() { }", 60, 400), label("n4l", "method = its action", 640, 400, H),
        codeL("n5", "Car(String c) { color = c; }", 60, 500, H), label("n5l", "constructor", 840, 500, H)),
      [
        R("The design is a **class**. A real thing built from it with `new` is an **object**. The data each object carries lives in **fields** (`color`), and its actions are **methods** (`drive()`).", [appear("n1l", "n2l", "n3l", "n4l")]),
        R("A **constructor** has the class's name and no return type. It runs exactly once, when `new` builds the object, so it is the place to demand valid values: `new Car(\"red\")`.", [appear("n5", "n5l")]),
        R("If you write no constructor, Java gives a free empty one. Write any constructor and the free one disappears.", [mark("n5")]),
      ], { source: `${G} 1.1` }),
    S("c01-name2", "name", "Name it: reference, state, behaviour, identity",
      st(chip("va", "a", 120, 150), chip("vc", "c", 120, 270), box("o1", "car #1", 400, 210),
        label("refl", "the arrow = a reference", 400, 330, H),
        box("b1", "bottle A · 500 ml", 260, 470, H), box("b2", "bottle B · 500 ml", 600, 470, H),
        label("same", "same state, two identities", 860, 400, { tone: "reason", hidden: true })),
      [
        R("A variable like `a` does not hold the car itself. It holds a **reference**: an arrow to the object. `Car c = a;` copies the arrow, never the object.", [arrow("va", "o1"), arrow("vc", "o1"), appear("refl")]),
        R("Every object has **state** (its field values right now), **behaviour** (its methods) and **identity** (which object it is). Two 500 ml bottles have the same state but ==different identities==. A phone's IMEI (International Mobile Equipment Identity) number survives a factory reset: that is identity.", [appear("b1", "b2", "same")],
          YR("har new = naya object. = sirf arrow copy karta hai, object nahi.")),
      ], { source: `${G} 1.1; portal OOP revision Q2, Q3` }),
    S("c01-watch", "watchout", "Watch out: count new, not names",
      st(listing("A", ["Character cj = new Character();", "Character franklin = new Character();"], 40, 110),
        label("two", "two new → two objects", 500, 230, { tone: "reason", hidden: true }),
        listing("B", ["Character franklin = cj;"], 40, 360, 54, H),
        label("one", "no new → same object, second arrow", 500, 450, { tone: "trap", hidden: true })),
      [
        R("A portal question showed the two lines on the stage. Count the `new` words: two. So there are ==two separate objects== made from one class, each with its own memory.", [appear("two")]),
        R("!!A wrong option said they are the same object!!. That is true only for `Character franklin = cj;`, which builds nothing and copies a reference. Always count `new`, not variable names.", [appear("B1", "one")]),
      ], { source: "Portal: SDSE Contest 1 Q14" }),
    S("c01-check", "check", "Check: the shared coach (Demo Q1)",
      st(listing("L", ["class Coach { String strategy = \"defensive\"; }", "class Team { Coach coach;", "  Team(Coach coach) { this.coach = coach; } }",
        "Coach c = new Coach();", "Team barcelona = new Team(c);", "Team realMadrid = new Team(c);", "barcelona.coach.strategy = \"attacking\";",
        "System.out.println(realMadrid.coach.strategy);"], 40, 90, 56)),
      [R("Count the `new Coach()` calls, then follow each team's arrow.")],
      { source: "Demo Q1", check: {
        prompt: "Given this code (on the stage), what will be the output of the above code?",
        options: ["defensive", "attacking", "null", "Compilation error"],
        answer: 1,
        why: "There is only one new Coach(), so there is one Coach object. Both Team constructors store a copy of the same reference c. barcelona.coach.strategy = \"attacking\" changes that one shared object, so realMadrid.coach.strategy reads attacking.",
        wrong: { 0: "defensive would print only if each team had its own Coach object. There is one new Coach(), so both teams share it.", 2: "null is the value of an unset object field. strategy was set to \"defensive\" and then changed; it is never null.", 3: "Every line is legal Java: fields, a constructor and dot access. Nothing fails to compile." },
      } }),
    S("c01-exam", "exam", "Exam line: objects and references",
      st(code("e1", "two new = two objects", 500, 170), code("e2", "b = a copies the arrow", 500, 290, H), code("e3", "change via a → seen via b", 500, 410, H)),
      [
        R("[[Count `new` to count objects.]] Two `new` calls give two objects with separate memory, even from one class.", []),
        R("[[Assigning or passing an object copies the reference, never the object.]] Two teams given the same coach share that one coach.", [appear("e2")]),
        R("So a change made through one name is visible through every other name that points at the same object. The demo paper opened with exactly this.", [appear("e3")]),
      ], { source: "Demo Q1; Practice Bank A.4, A.8" }),
  ]);

// ===== c02 · Default values and Java basics =====
C("c02", "Default values and Java basics",
  "Fields get 0, 0.0, false, '\\u0000' or null; a local variable read before it is set is a compile error. javac makes bytecode; each OS has its own JVM.",
  [
    S("c02-why", "why", "What is in a box you never filled?",
      st(listing("L", ["class Box {", "  int count;", "}", "print(new Box().count);"], 40, 120),
        code("q1", "?", 760, 300, { tone: "look" }),
        listing("M", ["int x;", "print(x);"], 600, 450, 54, H)),
      [
        R("A car's colour was \"none\" before we painted it. But what exactly does Java store there? Here `count` is never set, and we print it anyway. Java must print something, so it needs a rule.", [mark("L2")]),
        R("Now a second case: `int x;` written inside a function, then printed. Same type, same missing value. ++Java treats this one very differently++, and the paper asks about both cases.", [unmark("L2"), appear("M1", "M2")]),
      ], { source: `${G} 1.1` }),
    S("c02-build1", "build", "Build: the starting values of fields",
      tb("defaults", { hidden: cellsOf("defaults", "default"), reason: "these are given to fields only" }),
      [
        R("When `new` builds an object, Java first fills every field with a starting value, by type. Number fields start at ==0== (`int`) or `0.0` (`double`).", [appear("int, long:default", "double:default")]),
        R("A `boolean` field starts at `false`. A `char` field starts at the empty character `'\\u0000'`.", [appear("boolean:default", "char:default")]),
        R("Any object field, `String` included, starts at `null`, meaning \"points at nothing\". So `new Box().count` prints ++0, never garbage++, and our unpainted car's colour was really `null`.", [appear("String, any object:default"), mark("int, long:default")]),
      ], { source: `${G} 1.1 "Default values (asked in mid-sem)"` }),
    S("c02-build2", "build", "Build: a variable inside a function gets nothing",
      st(listing("L", ["public static void main(String[] a) {", "  int x;", "  System.out.println(x);", "}"], 40, 120),
        box("err", "compile error: x might not be initialized", 500, 420, { tone: "trap", hidden: true }),
        label("fix", "fix: int x = 0;", 500, 510, { tone: "reason", hidden: true })),
      [
        R("Inside `main`, `int x;` makes a variable that lives only while the function runs. Java gives it ==no starting value at all==.", [mark("L2")]),
        R("Reading it on the next line stops the compiler. The program never runs, so the answer is \"compilation error\", not 0 and not null. ++Java refuses to guess++.", [unmark("L2"), mark("L3"), appear("err")]),
        R("The fix is to give it a value first: `int x = 0;`. Written as a field of a class, the same `int x` would quietly print 0.", [appear("fix")]),
      ], { source: "Re-exam Q12; Guide p1 1.5 drill 7" }),
    S("c02-build3", "build", "Build: how Java runs everywhere",
      st(code("src", "Hello.java", 130, 150), code("javac", "javac", 370, 150, H), code("cls", "Hello.class", 640, 150, H),
        box("win", "runner for Windows", 220, 330, H), box("mac", "runner for macOS", 500, 330, H), box("lin", "runner for Linux", 780, 330, H),
        listing("B", ["byte b = 127;", "b++;", "print(b); // -128"], 40, 440, 52, H)),
      [
        R("The tool `javac` turns your `.java` file into a `.class` file. That middle form is ==the same file on every OS (operating system)==.", [appear("javac", "cls"), arrow("src", "javac"), arrow("javac", "cls")]),
        R("Each OS has its own runner program that reads the `.class` file. ++One file, many runners++: that is how Java code runs anywhere.", [appear("win", "mac", "lin"), arrow("cls", "win"), arrow("cls", "mac"), arrow("cls", "lin")]),
        R("One more number fact. A `byte` holds −128 to 127. Add 1 to 127 and it wraps around to −128, like a car's odometer rolling over.", [appear("B1", "B2", "B3")]),
      ], { source: `${G} 1.1; portal lecture-0 quiz Q2, Q3, Q5` }),
    S("c02-name1", "name", "Name it: default value, local variable",
      st(box("f", "field: int count;", 260, 200), code("f0", "0", 260, 300, { tone: "reason" }),
        box("l", "inside main: int x;", 740, 200), box("le", "compile error", 740, 300, { tone: "trap" })),
      [
        R("The starting value a field gets is its **default value**: 0, 0.0, false, '\\u0000' or null. This applies to every field of an object.", [mark("f0")]),
        R("A variable declared inside a method is a **local variable**. It has no default value, and reading it before you assign it is a compile error.", [unmark("f0"), mark("le")],
          YR("field ko default milta hai, local ko kuch nahi. Local pehle bharo, phir padho.")),
      ], { source: `${G} 1.1` }),
    S("c02-name2", "name", "Name it: bytecode, JVM, JRE, JDK, overflow",
      st(box("jdk", "JDK = JRE + tools (javac)", 500, 110, H), box("jre", "JRE = JVM + libraries", 500, 220, H), box("jvm", "JVM: runs bytecode, one per OS", 500, 330, H),
        label("speed", "typical speed: C++ > Java > Python", 500, 440, H)),
      [
        R("The `.class` file holds **bytecode**, which is platform-independent. The runner is the **JVM** (Java Virtual Machine), and there is one JVM per OS, so the JVM is platform-dependent.", [appear("jvm"), mark("jvm")]),
        R("The **JRE** (Java Runtime Environment) is the JVM plus libraries. The **JDK** (Java Development Kit) is the JRE plus tools like `javac`. A byte going 127 → −128 is an **overflow**.", [unmark("jvm"), appear("jre", "jdk", "speed"), mark("jdk")]),
      ], { source: `${G} 1.1; portal lecture-0 quiz` }),
    S("c02-watch", "watchout", "Watch out: Java has no \"undefined\"",
      st(box("wrong", "undefined", 260, 200, { tone: "trap" }), label("wl", "a JavaScript word", 260, 280),
        box("right", "0", 740, 200, { tone: "reason" }), label("rl", "int field in Java", 740, 280),
        box("loc", "local int, unset → compile error", 500, 440, H)),
      [
        R("In the mid-sem, the learner answered ==\"undefined\"== for an unset int field. !!undefined is a JavaScript value, not a Java one!!. A Java field always gets a real default.", []),
        R("Keep the two cases apart. A field prints its default value. A local variable read before it is set does not print anything: the code does not compile.", [appear("loc")]),
      ], { source: "Mid-sem Q9 (missed: picked undefined); re-exam Q12" }),
    S("c02-check", "check", "Check: the default of an int field (Mid-sem Q9)",
      st(listing("L", ["class Counter {", "  int value;  // never set", "}"], 200, 220)),
      [R("Is `value` a field or a local variable? That decides the rule.")],
      { source: "Mid-sem Q9", check: {
        prompt: "What is the default value of an int instance variable in Java?",
        options: ["0", "null", "1", "undefined"],
        answer: 0,
        why: "An instance variable is a field, so Java fills it with its default value when new builds the object. For int, and every number type, that default is 0. Only local variables get no default.",
        wrong: { 1: "null is the default for object fields such as String. int is a primitive number type, not an object.", 2: "Java never starts a field at 1. Number fields start at 0.", 3: "undefined is JavaScript. Java has no such value: fields get defaults, and unset locals are a compile error." },
      } }),
    S("c02-exam", "exam", "Exam line: defaults and Java basics",
      st(code("e1", "fields: 0 · 0.0 · false · null", 500, 150), code("e2", "local unset → compile error", 500, 260, H), code("e3", "byte 127 + 1 → -128", 500, 370, H), code("e4", "Java portable, JVM per OS", 500, 480, H)),
      [
        R("[[Field defaults: 0, 0.0, false, '\\u0000', null.]] The mid-sem asked the int one.", []),
        R("[[A local variable read before assignment is a compilation error.]] The re-exam asked exactly `int x; System.out.println(x);`.", [appear("e2")]),
        R("[[byte 127 then b++ prints −128.]] And \"Java is platform-independent, the JVM is platform-dependent\" is true: bytecode is portable, each OS needs its own JVM.", [appear("e3", "e4")]),
      ], { source: "Practice Bank A.4, A.8" }),
  ]);

// ===== c03 · == vs equals() and the String pool =====
C("c03", "== vs equals() and the String pool",
  "== asks 'same object?', equals() asks 'same content?'. Literals are pooled; new String(...) and variable + literal build new objects (Mid-sem Q1, re-exam Q8).",
  [
    S("c03-why", "why", "Two equal words that are not equal",
      st(listing("L", ["String s1 = \"Hello\";", "String s2 = new String(\"Hello\");", "print(s1 == s2);"], 40, 140),
        code("q", "false ?!", 760, 400, { tone: "trap", hidden: true })),
      [
        R("A login screen compares the typed word with the stored word. Both say `Hello`. You would expect any comparison to say they match.", [mark("L1", "L2")]),
        R("Yet `s1 == s2` prints ==false==. To see why, remember what a variable really holds: an arrow to an object, not the letters themselves. ++`==` compares the arrows++.", [unmark("L1", "L2"), mark("L3"), appear("q")]),
      ], { source: "Mid-sem Q1" }),
    S("c03-picture", "picture", "Picture it: one notice or two photocopies",
      st(box("notice", "notice on the board", 260, 220), chip("p1", "Asha", 140, 400), chip("p2", "Ravi", 380, 400),
        box("c1", "photocopy 1", 650, 220), box("c2", "photocopy 2", 870, 220), chip("p3", "Meena", 650, 400), chip("p4", "Dev", 870, 400)),
      [
        R("Asha and Ravi point at ==the same notice== on the board. Same paper, same words.", [arrow("p1", "notice"), arrow("p2", "notice")]),
        R("Meena and Dev each hold a photocopy. The words are identical, but ++they are two pieces of paper++. \"Same paper?\" is no. \"Same words?\" is yes. Java has one question for each.", [arrow("p3", "c1"), arrow("p4", "c2")]),
      ], { source: "Practice Bank A.3 (analogy)" }),
    S("c03-build1", "build", "Build: s1 == s2 and s1.equals(s2)",
      st(listing("L", ["String s1 = \"Hello\";", "String s2 = new String(\"Hello\");"], 40, 90),
        box("pool", "pool: \"Hello\"", 260, 300), box("heap", "new object: \"Hello\"", 720, 300, H),
        chip("v1", "s1", 260, 460), chip("v2", "s2", 720, 460, H),
        code("r1", "s1 == s2 → false", 260, 550, H), code("r2", "s1.equals(s2) → true", 720, 550, H)),
      [
        R("A text in double quotes, like `\"Hello\"`, is stored once in a shared area. `s1` points there.", [mark("L1"), arrow("v1", "pool")]),
        R("`new String(\"Hello\")` always builds ==a brand-new object==, even with the same letters. `s2` points at that new object.", [unmark("L1"), mark("L2"), appear("heap", "v2"), arrow("v2", "heap")]),
        R("`==` asks \"same object?\": two different arrows, so false. `equals()` compares the letters one by one, so true. The output is ++false, then true++.", [unmark("L2"), appear("r1", "r2")]),
      ], { source: "Mid-sem Q1; Guide p1 1.5 drill 1" }),
    S("c03-build2", "build", "Build: joined by the compiler or at run time",
      st(listing("L", ["String a = \"Hi\";", "String b = \"H\" + \"i\";", "String c = \"H\";", "String d = c + \"i\";"], 40, 100),
        box("pool", "pool: \"Hi\"", 760, 160), box("newd", "new object: \"Hi\"", 760, 400, H),
        code("rb", "a == b → true", 760, 260, H), code("rd", "a == d → false", 760, 500, H)),
      [
        R("`\"H\" + \"i\"` joins two fixed texts. The compiler joins them before the program runs, so `b` gets the ==same pooled \"Hi\"== as `a`.", [mark("L1", "L2"), appear("rb")]),
        R("`c + \"i\"` uses a variable. The join happens while the program runs, and it ++builds a new object++. So `a == d` is false, while `a.equals(d)` is still true.", [unmark("L1", "L2"), mark("L3", "L4"), appear("newd", "rd")]),
      ], { source: "Practice Bank A.3; Guide p1 1.5 drill 6b" }),
    S("c03-name", "name", "Name it: string pool, compile-time constant",
      st(box("pool", "string pool: one shared \"Hi\"", 500, 140, H), code("k", "\"H\" + \"i\"  → known before running", 500, 260),
        code("eq", "==  same object?", 280, 400), code("eqs", "equals()  same text?", 720, 400)),
      [
        R("The shared area for quoted texts is the **string pool**. Equal literals share one pool object, so `x = \"hello\"; y = \"hello\";` gives `x == y` true.", [appear("pool"), mark("pool")]),
        R("An expression made only of literals, like `\"H\" + \"i\"`, is a **compile-time constant**: the compiler works it out, and the result is pooled too.", [unmark("pool"), mark("k")],
          YR("== address dekhta hai, equals() content. new String hamesha naya object.")),
        R("Anything involving a variable or `new` is built at run time as a new object. For strings, compare text with `equals()`.", []),
      ], { source: "Practice Bank A.3; SDSE Contest 1 Q10" }),
    S("c03-watch", "watchout", "Watch out: same letters is not same object",
      st(code("t", "true, true", 260, 220, { tone: "trap" }), label("tl", "the mid-sem pick", 260, 300),
        code("r", "false, true", 740, 220, { tone: "reason" }), label("rl", "the key", 740, 300),
        box("why", "== never calls equals()", 500, 440, H)),
      [
        R("For `\"Hello\" == new String(\"Hello\")` then `equals`, the learner picked !!true, true!! in the mid-sem. The letters match, so it felt right.", []),
        R("But `==` never calls `equals()` for you. It only checks the arrows. ++new String made a second object++, so the first answer is false.", [appear("why")]),
      ], { source: "Mid-sem Q1 (missed); SDSE Contest 1 Q10 option B" }),
    S("c03-check", "check", "Check: Ja + va (re-exam Q8)",
      st(listing("L", ["String a = \"Java\";", "String b = \"Ja\" + \"va\";", "String c = \"Ja\";", "String d = c + \"va\";", "System.out.println(a == b);", "System.out.println(a == d);"], 120, 120)),
      [R("Ask for `b` and for `d`: joined by the compiler, or built at run time?")],
      { source: "Mid-sem re-exam Q8", check: {
        prompt: "What will be printed in the output?",
        options: ["true, true", "true, false", "false, true", "false, false"],
        answer: 1,
        why: "\"Ja\" + \"va\" is made of two literals, so it is a compile-time constant: the compiler joins it and b points at the same pooled \"Java\" as a, giving true. c + \"va\" uses a variable, so it is built at run time as a new object, giving false.",
        wrong: { 0: "a == d is not true: c + \"va\" uses the variable c, so the join happens at run time and makes a new object.", 2: "This swaps the two. The literal-only join (b) is pooled; the variable join (d) is new.", 3: "a == b is true: \"Ja\" + \"va\" is joined at compile time, and equal literals share one pool object." },
      } }),
    S("c03-exam", "exam", "Exam line: string comparison",
      st(code("e1", "\"Hello\" == new String(\"Hello\") → false", 500, 140), code("e2", "\"Ja\" + \"va\" == \"Java\" → true", 500, 260, H), code("e3", "c + \"va\" == \"Java\" → false", 500, 380, H), code("e4", "equals() → true in all three", 500, 500, H)),
      [
        R("[[== compares references; equals() compares content.]] `new String` always gives a new object.", []),
        R("[[Literal + literal is pooled (true); variable + literal is new (false).]] Two equal literals share one pool object.", [appear("e2", "e3")]),
        R("Mid-sem Q1 answer: false, true. Re-exam Q8 answer: true, false. Contest 1 asked why `x == y` is true for two \"hello\" literals.", [appear("e4")]),
      ], { source: "Practice Bank A.3" }),
  ]);

// ===== c04 · Inheritance and constructors =====
C("c04", "Inheritance and constructors",
  "extends = is-a; one parent class; the child may override; the parent constructor runs first; a missing super(...) becomes super(), which fails if the parent has no no-arg constructor (Contest 1 Q5).",
  [
    S("c04-why", "why", "Dog and Cat share a lot",
      st(box("dog", "Dog: name · eat() · bark()", 260, 200), box("cat", "Cat: name · eat() · meow()", 740, 200),
        label("dup", "name and eat() written twice", 500, 330, { tone: "trap", hidden: true }),
        box("animal", "Animal: name · eat()", 500, 460, H)),
      [
        R("A pet app has dogs and cats. Both have a name and both can eat. Only the sound differs. Written as two separate designs, ==name and eat() appear twice==.", [appear("dup")]),
        R("Fix a bug in `eat()` and you must fix it twice. Better: write the shared part once, in a general `Animal`, and let Dog and Cat ++reuse it and add only what is new++.", [appear("animal")]),
      ], { source: `${G} 1.4` }),
    S("c04-build1", "build", "Build: a child gets the parent's members",
      st(listing("L", ["class Animal {", "  String name;", "  void eat() { }", "}", "class Dog extends Animal {", "  void bark() { }", "}"], 40, 90),
        box("dbox", "a Dog object has:", 780, 140, { w: 300 }),
        chip("m1", "name", 700, 250, H), chip("m2", "eat()", 860, 250, H), chip("m3", "bark()", 780, 350, { hidden: true, tone: "look" })),
      [
        R("`class Dog extends Animal` says a Dog is a kind of Animal. Dog gets Animal's members without writing them again.", [mark("L5")]),
        R("So a Dog object carries `name` and `eat()` from Animal ==for free==.", [unmark("L5"), mark("L2", "L3"), appear("m1", "m2")]),
        R("It adds its own `bark()`. ++Java allows only one parent class++ after `extends`, to avoid confusion when two parents have the same method. A class can, however, have many children.", [unmark("L2", "L3"), mark("L6"), appear("m3")]),
      ], { source: `${G} 1.4` }),
    S("c04-build2", "build", "Build: the child may replace a parent method",
      st(listing("L", ["class Animal { void speak() { print(\"...\"); } }", "class Dog extends Animal {", "  void speak() { print(\"barks\"); } }", "class Cat extends Animal { }"], 30, 110),
        code("o1", "new Dog().speak() → barks", 500, 380, H), code("o2", "new Cat().speak() → ...", 500, 480, H)),
      [
        R("Dog writes its own `speak()` with the same name and the same parameter list as Animal's. For a Dog object, ==Dog's version replaces Animal's==.", [mark("L3"), appear("o1")]),
        R("Cat writes nothing. That is fine: ++Cat simply uses the version it got from Animal++. No error, and no random choice. The parent's `speak()` runs for a Cat.", [unmark("L3"), mark("L4"), appear("o2")]),
      ], { source: "Portal encapsulation/polymorphism revision Q4; inheritance revision Q2" }),
    S("c04-build3", "build", "Build: parent constructor first",
      st(listing("L", ["class P { P() { print(\"P\"); } }", "class C extends P {", "  C() { print(\"C\"); } }", "new C();"], 40, 110),
        chip("s1", "P", 680, 380, H), chip("s2", "C", 800, 380, H), label("ol", "output, in order", 740, 450, H)),
      [
        R("`new C()` builds a C object. But a C is also a P, so ==the P part must be built first==. Java runs P's constructor before C's body.", [mark("L4"), trace("L4", "L1"), appear("s1", "ol")]),
        R("Then C's own constructor body runs. Output: `P` then `C`. ++The parent is always ready before the child++, which is why the child can safely use the parent's fields.", [trace("L1", "L3"), appear("s2")]),
      ], { source: `${G} 1.5 drill 4` }),
    S("c04-build4", "build", "Build: super(...) calls the parent constructor",
      st(listing("L", ["class Animal {", "  String name;", "  Animal(String name) { this.name = name; }", "}", "class Dog extends Animal {", "  Dog(String name) {", "    super(name);", "  } }"], 30, 80),
        label("ins", "missing? Java inserts super()", 800, 500, { tone: "trap", hidden: true })),
      [
        R("Animal now has only one constructor, and it needs a name. `this.name` means \"this object's field `name`\", to tell it apart from the parameter `name`.", [mark("L3")]),
        R("Dog's constructor must call it with `super(name);`, and ==this call must be the first line==.", [unmark("L3"), mark("L7")]),
        R("If you leave it out, Java silently inserts `super()`, with no arguments. ++Animal has no constructor without arguments++, so that hidden call has nothing to match.", [appear("ins")]),
      ], { source: `${G} 1.4` }),
    S("c04-name1", "name", "Name it: inheritance, is-a, subclass, overriding",
      st(box("par", "Animal", 500, 120), box("ch", "Dog", 500, 300), label("isa", "Dog is-a Animal", 760, 210, H),
        label("parl", "superclass", 300, 120, H), label("chl", "subclass", 300, 300, H),
        code("ov", "@Override void speak()", 500, 450, H)),
      [
        R("Reusing a parent's members with `extends` is **inheritance**. It models an **is-a** link: a Dog is an Animal.", [arrow("ch", "par"), appear("isa")]),
        R("The child is the **subclass**; the parent is the **superclass**. When a subclass rewrites a parent method with the same name and parameters, that is **overriding**. `@Override` asks the compiler to check it.", [appear("parl", "chl", "ov")]),
      ], { source: `${G} 1.4, 1.5` }),
    S("c04-name2", "name", "Name it: constructor chaining",
      st(code("c1", "new Dog(\"Bruno\")", 500, 120), code("c2", "Dog(name) → super(name)", 500, 240), code("c3", "Animal(name) runs first", 500, 360), code("c4", "then the rest of Dog()", 500, 480)),
      [
        R("Each constructor calling its parent's constructor first is **constructor chaining**. The chain runs up to the top parent, then the bodies run from the top down.", [trace("c1", "c2", "c3", "c4")]),
        R("Rules to remember: `super(...)` must be the first line; constructors are not inherited; and if you write no `super(...)`, Java inserts `super()`.", [],
          YR("pehle parent bante hai, phir child. super() pehli line par.")),
      ], { source: `${G} 1.4; Practice Bank A.5` }),
    S("c04-watch", "watchout", "Watch out: Java is not lenient",
      st(box("t1", "\"Java passes a default name\"", 260, 180, { tone: "trap" }), box("t2", "\"a child never needs super\"", 740, 180, { tone: "trap" }),
        box("ok", "compile error: no Animal() to call", 500, 380, { tone: "reason", hidden: true }), label("fix", "fix: super(name); as line 1", 500, 470, H)),
      [
        R("Portal options for this case sounded kind: ==Java passes a default name==, or a subclass never needs to call its parent. !!Both are false!!. Java never invents arguments for you.", []),
        R("The inserted `super()` must match a real parent constructor. If none takes zero arguments, compilation fails. The fix is one line: `super(name);`.", [appear("ok", "fix")]),
      ], { source: "Portal: SDSE Contest 1 Q5 options B–D; inheritance revision Q1" }),
    S("c04-check", "check", "Check: no explicit super (Contest 1 Q5)",
      st(listing("L", ["class Animal {", "  String name;", "  Animal(String name) { this.name = name; }", "}", "class Dog extends Animal {", "  Dog(String name) {", "    // No explicit super(...) call", "    System.out.println(\"Dog constructor\");", "  } }", "Dog d = new Dog(\"Bruno\");"], 30, 60, 53)),
      [R("Which parent constructor does the hidden call try to reach?")],
      { source: "Portal: SDSE Contest 1 Q5", check: {
        prompt: "You have been given the code on the stage. What happens?",
        options: ["Compilation fails", "It compiles fine, since Java automatically passes a default name value into the parent constructor", "It compiles fine, because a subclass is never actually required to call its parent's constructor", "It runs, but the Animal part stays fully uninitialized until super() is later called by hand"],
        answer: 0,
        why: "Dog's constructor has no super(...), so Java inserts super() with no arguments. Animal has only Animal(String name), so there is nothing to call and compilation fails. The fix is super(name); as the first line of Dog's constructor.",
        wrong: { 1: "Java never invents arguments. It inserts exactly super(), with none.", 2: "Every subclass constructor calls a parent constructor, either written by you or inserted by Java.", 3: "The code never gets to run: the error is found at compile time, and the parent part is always built first." },
      } }),
    S("c04-exam", "exam", "Exam line: inheritance",
      st(code("e1", "extends = is-a, one parent", 500, 140), code("e2", "no override → parent version runs", 500, 260, H), code("e3", "new C() → P then C", 500, 380, H), code("e4", "missing super(...) → super()", 500, 500, H)),
      [
        R("[[Inheritance models is-a, with the keyword extends.]] The mid-sem asked which principle lets a class take another's members: inheritance.", []),
        R("[[A child that does not override uses the parent's version.]] The parent constructor prints before the child's.", [appear("e2", "e3")]),
        R("[[No super(...) and no no-arg parent constructor → compile error.]] That was Contest 1 Q5.", [appear("e4")]),
      ], { source: "Mid-sem Q4; re-exam Q1, Q9; Practice Bank A.5" }),
  ]);

// ===== c05 · Encapsulation and access modifiers =====
C("c05", "Encapsulation and access modifiers",
  "Encapsulation = private data + checked public methods (an invariant stays true). private < no word < protected < public; read-only = getter, no setter; static final = one shared constant.",
  [
    S("c05-why", "why", "Anyone can set the balance",
      st(listing("L", ["class BankAccount {", "  double balance;", "}", "acct.balance = -5000;"], 40, 140),
        box("bad", "balance: -5000", 760, 300, { tone: "trap", hidden: true })),
      [
        R("Here the balance is open to every class in the program. One careless line elsewhere, `acct.balance = -5000;`, and the account is ==minus five thousand==.", [mark("L4"), appear("bad")]),
        R("No rule was checked because no code of ours ran: another class reached in and changed the number directly. ++We need the data closed, with one checked door++.", []),
      ], { source: `${G} 1.2` }),
    S("c05-picture", "picture", "Picture it: the ATM",
      st(box("cash", "cash box (hidden)", 500, 130, { tone: "muted" }), box("btn", "withdraw button", 500, 300), chip("you", "you", 500, 470)),
      [
        R("At an ATM (automated teller machine) you never touch the cash box. You use the PIN (personal identification number) pad and the ==withdraw button==.", [arrow("you", "btn")]),
        R("The button checks the rules first: is the PIN right, is there enough money? Only then does cash come out. ++The only way in is through a door that checks++.", [arrow("btn", "cash")]),
      ], { source: `${G} 1.2 (analogy)` }),
    S("c05-build1", "build", "Build: hide the data, check every change",
      st(listing("L", ["private double balance;", "void withdraw(double amt) {", "  if (amt <= 0 || amt > balance)", "    throw new IllegalArgumentException();", "  balance -= amt; }", "double getBalance() { return balance; }"], 30, 80),
        code("a1", "acct.balance = -5000 → compile error", 500, 420, { hidden: true, tone: "trap" }),
        code("a2", "acct.withdraw(-5) → rejected", 500, 480, { hidden: true, tone: "trap" }),
        code("a3", "acct.withdraw(100) → ok", 500, 540, { hidden: true, tone: "reason" })),
      [
        R("The word `private` closes the field: only code inside BankAccount can touch `balance`. The outside line now ==does not even compile==.", [mark("L1"), appear("a1")]),
        R("Changes go through `withdraw`, which checks first. A negative amount, or more than the balance, is rejected with an exception.", [unmark("L1"), mark("L3"), appear("a2")]),
        R("A valid withdrawal passes the check. `getBalance()` lets others read but not write. ++The rule \"balance ≥ 0\" can never be broken++.", [unmark("L3"), appear("a3"), mark("L6")]),
      ], { source: `${G} 1.2` }),
    S("c05-build2", "build", "Build: who may touch a member",
      tb("access", { hidden: [...rowOf("access", "no word"), ...rowOf("access", "protected"), ...rowOf("access", "public")], reason: "subclass = a child class in another package" }),
      [
        R("Java has four levels of access. The first closes the most: only the class itself. Every other column says no.", [mark("private:class")]),
        R("With no keyword at all, the class's ==own package== can use it too. A package is a folder of related classes.", [unmark("private:class"), appear(...rowOf("access", "no word"))]),
        R("The third level adds subclasses, even in another package: \"++the class and its children, not strangers++\". The fourth lets everyone in.", [appear(...rowOf("access", "protected")), mark("protected:subclass"), appear(...rowOf("access", "public"))]),
      ], { source: `${G} 1.2 access table` }),
    S("c05-build3", "build", "Build: one copy for the whole class",
      st(code("dec", "static final int MAX = 100;", 500, 100),
        box("o1", "account #1", 200, 260), box("o2", "account #2", 500, 260), box("o3", "account #3", 800, 260),
        box("max", "MAX = 100 (one copy)", 500, 440, H), code("no", "MAX = 200; → compile error", 500, 540, { hidden: true, tone: "trap" })),
      [
        R("Some data belongs to the whole class, not to each object: a limit like a maximum of 100. We want ==one copy==, shared by every account.", [appear("max"), arrow("o1", "max"), arrow("o2", "max"), arrow("o3", "max")]),
        R("And it should never change. The second keyword locks it: any later assignment is a compile error. Together they make a single shared constant.", [appear("no")]),
      ], { source: "SDSE Contest 1 Q9" }),
    S("c05-name2", "name", "Name it: the four access modifiers",
      tb("access", { reason: "subclass = a child class in another package" }),
      [
        R("These keywords are **access modifiers**. **private**: the same class only. No keyword means **package-private**: the class and its package.", [mark("private:class", "no word:package")]),
        R("**protected**: package plus subclasses anywhere. **public**: everyone. The exam sentence \"the class and its subclasses can use it, unrelated outside classes cannot\" describes the third row.", [unmark("private:class", "no word:package"), mark("protected:subclass")]),
      ], { source: `${G} 1.2; Practice Bank A.6` }),
    S("c05-name1", "name", "Name it: encapsulation, invariant, getter, setter",
      st(box("enc", "hidden data + checked methods", 500, 120), code("inv", "balance >= 0, always", 500, 240), code("get", "getBalance()", 300, 380), code("set", "setBalance(x)", 720, 380, { tone: "muted" }),
        label("ro", "read-only: getter, no setter", 500, 480, H)),
      [
        R("Bundling data with the methods that use it, and hiding the data behind checked methods, is **encapsulation**. A rule that must always hold, like `balance >= 0`, is a class **invariant**.", [mark("inv")]),
        R("A method that only reads a field is a **getter**. One that changes it is a **setter**, and it must check the invariant. For read-only data, give a getter and ==no public setter==.", [unmark("inv"), appear("ro")],
          YR("data private, darwaza public, har darwaze par check.")),
      ], { source: `${G} 1.2; SDSE Contest 1 Q13` }),
    S("c05-name3", "name", "Name it: static and final",
      st(code("s", "static", 260, 180), label("sl", "one copy, shared by the class", 260, 250), code("f", "final", 740, 180), label("fl", "cannot be reassigned", 740, 250),
        code("sf", "static final int MAX = 100;", 500, 400)),
      [
        R("**static** means one copy that belongs to the class, shared by all its objects. **final** means it cannot be reassigned once set.", [mark("s", "f")]),
        R("`static final int MAX = 100;` is therefore a class-level constant that no object can change. `final` also applies elsewhere: a final class cannot be extended, and a final method cannot be overridden.", [unmark("s", "f"), mark("sf")]),
      ], { source: `${G} 1.2, 1.4` }),
    S("c05-watch", "watchout", "Watch out: getters and setters for everything",
      st(listing("L", ["private int age;", "int getAge() { return age; }", "void setAge(int a) { age = a; }"], 60, 140),
        code("bad", "setAge(-40) → accepted", 500, 400, { tone: "trap", hidden: true })),
      [
        R("A teammate makes every field private, then adds a plain getter and a plain setter for each, ==with no checks==.", [mark("L3")]),
        R("Now `setAge(-40)` is accepted. !!That recreates public fields!!: anyone can still write any value. Encapsulation means the setter checks, or there is no setter.", [appear("bad")]),
      ], { source: "Portal encapsulation/polymorphism revision Q5" }),
    S("c05-check", "check", "Check: the share price (Contest 1 Q11)",
      st(box("stock", "Stock · sharePrice", 300, 160), box("tech", "TechStock extends Stock", 300, 380), box("out", "unrelated class, other package", 760, 270)),
      [R("Read the rule: who must get in, and who must stay out?")],
      { source: "Portal: SDSE Contest 1 Q11", check: {
        prompt: "In Java, a stock-trading app has a Stock class with a field sharePrice for NVIDIA shares. The designers want this rule: the Stock class itself and any subclass such as TechStock should be able to access sharePrice directly. Unrelated classes that are not subclasses and are outside the package should not be able to access it directly. Which access modifier should be used for sharePrice?",
        options: ["protected", "public", "private", "None of the above"],
        answer: 0,
        why: "protected gives access to the class itself, its package and its subclasses, even in another package, such as TechStock. Unrelated classes outside the package are blocked. That is exactly \"class and children, not strangers\".",
        wrong: { 1: "public lets every class in, including the unrelated outside classes the rule wants to block.", 2: "private blocks TechStock too: only Stock itself could use sharePrice.", 3: "One modifier fits exactly: protected." },
      } }),
    S("c05-exam", "exam", "Exam line: encapsulation",
      st(code("e1", "encapsulation = data hiding + checked access", 500, 140), code("e2", "read-only → getter, no setter", 500, 260, H), code("e3", "class + subclasses → protected", 500, 380, H), code("e4", "static final → one shared constant", 500, 500, H)),
      [
        R("[[Encapsulation: hide internal state, interact through methods.]] Validate in the constructor and in every setter so the invariant holds.", []),
        R("[[Read but never change → private field, public getter, no setter.]] [[\"Class and subclasses, not outsiders\" → protected.]]", [appear("e2", "e3")]),
        R("`static final int MAX = 100` is one class-level constant. This invariant idea returns in the coding round's Valid Rectangle problem.", [appear("e4")]),
      ], { source: "Mid-sem Q11; SDSE Contest 1 Q9, Q11, Q13; Practice Bank A.6" }),
  ]);

// ===== c06 · Abstraction =====
C("c06", "Abstraction",
  "Abstraction = show what an object does, hide how. Java builds it with interfaces and abstract classes. Checkout that knows only PaymentProcessor hides the implementation details (Demo Q2).",
  [
    S("c06-why", "why", "The checkout should not care how you pay",
      st(box("co", "Checkout", 500, 100), box("upi", "UPI code", 200, 330, H), box("card", "card code", 500, 330, H), box("nb", "net banking code", 800, 330, H),
        label("mess", "every new payment type → edit Checkout", 500, 450, { tone: "trap", hidden: true })),
      [
        R("A shop's checkout must take UPI (Unified Payments Interface), cards and net banking. If Checkout contains the details of all three, it ==knows far too much==.", [appear("upi", "card", "nb"), arrow("co", "upi"), arrow("co", "card"), arrow("co", "nb")]),
        R("Add a new payment type and you must open and edit Checkout. ++Checkout only needs to say \"pay this amount\"++; how each method pays is someone else's job.", [appear("mess")]),
      ], { source: "Demo Q2" }),
    S("c06-picture", "picture", "Picture it: the car's pedals",
      st(box("ped", "brake · accelerator", 500, 160), box("eng", "fuel injection, hydraulics", 500, 380, { tone: "muted" }), chip("drv", "driver", 160, 160)),
      [
        R("A driver presses the accelerator. They do not know about fuel injection, and they do not need to. ==The pedal shows what to do==.", [arrow("drv", "ped")]),
        R("Facebook's Like button is the same: you tap like, the count goes up. Whether a SQL (Structured Query Language) row, a cache or a counter changed is hidden. ++What is shown, how is hidden++.", [arrow("ped", "eng")]),
      ], { source: `${G} 1.3; SDSE Contest 1 Q15` }),
    S("c06-build", "build", "Build: Checkout talks to one promise",
      st(listing("L", ["interface PaymentProcessor {", "  void pay(double amt); }", "class UPI implements PaymentProcessor {", "  public void pay(double amt) { … } }"], 30, 80),
        box("co", "Checkout: p.pay(500)", 220, 420, H), box("pp", "PaymentProcessor", 560, 420, H), box("impl", "UPI · Card · NetBanking", 820, 530, { hidden: true, tone: "muted" })),
      [
        R("We write a promise: anything that is a PaymentProcessor has a `pay(amount)` method. ==The promise has no body==, only the name and parameters.", [mark("L1", "L2")]),
        R("Each payment type keeps the promise in its own class, with its own code inside `pay`.", [unmark("L1", "L2"), mark("L3", "L4")]),
        R("Checkout holds a PaymentProcessor and calls `p.pay(500)`. ++It never sees which class is behind it++. A new type means a new class, not an edit to Checkout.", [unmark("L3", "L4"), appear("co", "pp", "impl"), arrow("co", "pp"), arrow("pp", "impl")]),
      ], { source: "Demo Q2; Practice Bank A.7" }),
    S("c06-name", "name", "Name it: abstraction, interface, abstract class",
      st(code("i", "interface PaymentProcessor", 500, 110), code("a", "abstract class Shape", 500, 250), code("m", "abstract double area();", 500, 370), label("ml", "no body: a child must write it", 500, 450)),
      [
        R("Showing what an object does while hiding how is **abstraction**. A pure promise of methods, like PaymentProcessor, is an **interface**: a class `implements` it.", [mark("i")]),
        R("Java has a second tool. An **abstract class** is a class that cannot be built with `new` and may leave some methods unwritten. Such a method, with no body, is an **abstract method**.", [unmark("i"), mark("a", "m")],
          YR("abstraction = kya karta hai dikhao, kaise karta hai chhupao.")),
      ], { source: `${G} 1.3, 1.6` }),
    S("c06-watch", "watchout", "Watch out: encapsulation is not abstraction",
      st(box("enc", "encapsulation: private data + checked access", 500, 160), box("abs", "abstraction: show what, hide how", 500, 300),
        code("trap", "picked: \"abstract classes…\" for encapsulation", 500, 450, { tone: "trap", hidden: true })),
      [
        R("MCQs (multiple-choice questions) swap these two. ==Private fields with getters and setters== is encapsulation. An interface that exposes only `pay()` is abstraction.", []),
        R("In the mid-sem, \"What is encapsulation concerned with?\" was answered with the abstract-class definition. !!That describes abstraction, not encapsulation!!. Encapsulation is about hiding state behind methods.", [appear("trap")]),
      ], { source: "Mid-sem Q11 (missed); Guide p1 1.2 trap box" }),
    S("c06-check", "check", "Check: the payment contract (Demo Q2)",
      st(box("co", "checkout service", 200, 300), box("pp", "PaymentProcessor", 500, 300), box("impl", "UPI · credit card · net banking", 770, 450)),
      [R("Ask what Checkout gains by knowing only the contract.")],
      { source: "Demo Q2", check: {
        prompt: "A developer is building a payment system with a PaymentProcessor interface. Different classes implement it for UPI, credit cards, and net banking. The checkout service only interacts with PaymentProcessor and does not know how each payment method works internally. What is the main benefit of this design?",
        options: ["It hides implementation details from the client", "It prevents all runtime errors", "It removes the need for concrete implementations and allows the interface to handle all payment processing internally.", "It guarantees faster payment processing"],
        answer: 0,
        why: "This is abstraction. The checkout service depends on a common contract, PaymentProcessor, and the details of each payment method stay inside its own class. New methods can be added without changing the checkout.",
        wrong: { 1: "No design prevents all runtime errors. Words like \"all\" and \"guarantees\" are a warning sign in options.", 2: "An interface has no working code of its own here; the concrete classes still do the paying.", 3: "Abstraction is about hiding details and easy change, not speed." },
      } }),
    S("c06-exam", "exam", "Exam line: abstraction",
      st(code("e1", "abstraction = what, not how", 500, 160), code("e2", "client knows the interface only", 500, 290, H), code("e3", "Like button → like() hides storage", 500, 420, H)),
      [
        R("[[Abstraction: expose essential operations, hide implementation details.]] In Java it is built with interfaces and abstract classes.", []),
        R("[[A client that talks only to an interface → \"hides implementation details\".]] That was demo Q2. The milestone asked which principle exposes only essential functionality: abstraction.", [appear("e2")]),
        R("Contest 1 used the Like button: a simple `like()` call that hides how a like is stored.", [appear("e3")]),
      ], { source: "Demo Q2; Milestone Q5; SDSE Contest 1 Q15; Practice Bank A.7" }),
  ]);

// ===== c07 · Reference type vs object type =====
const R7 = (extra = []) => [
  box("cA", "Animal: sound()", 200, 60, { w: 330 }), box("cD", "Dog: sound(), wagTail()", 200, 140, { w: 330 }),
  ...extra,
];
C("c07", "Reference type vs object type: the two golden rules",
  "Step 1, compile time: can I call it? Look only at the reference type (left). Step 2, run time: which version runs? The object type's override (right). Mid-sem Q19: a.wagTail() → compile-time error.",
  [
    S("c07-why", "why", "Two types on one line",
      st(code("line", "Animal a = new Dog();", 500, 140),
        label("left", "left: what the variable is declared as", 260, 240, H), label("right", "right: what was really built", 740, 240, H),
        code("q1", "a.sound() → ?", 300, 400, H), code("q2", "a.wagTail() → ?", 700, 400, H)),
      [
        R("A variable declared as Animal can point at a Dog, because a Dog is an Animal. So this one line has ==two types==: Animal on the left, Dog on the right.", [appear("left", "right")]),
        R("Which one does Java listen to? ++It listens to each at a different moment++. The mid-sem's two 6-mark questions and most missed marks came from this single line.", [appear("q1", "q2")]),
      ], { source: `${G} 1.5` }),
    S("c07-picture", "picture", "Picture it: the remote and the TV",
      st(box("remote", "remote label: Animal", 260, 200), box("tv", "the TV: a Dog", 740, 200),
        label("rl", "which buttons exist?", 260, 290, H), label("tl", "what happens on screen?", 740, 290, H)),
      [
        R("The variable is a remote control with a label. The label decides ==which buttons are on the remote==. No button, no press, whatever the TV can do.", [appear("rl")]),
        R("The object is the actual TV. When you do press a button, ++the TV decides what happens on the screen++. A Dog TV shows the Dog's picture.", [appear("tl")]),
      ], { source: "Practice Bank A.1 (analogy)" }),
    S("c07-build1", "build", "Build: a.sound(), step by step",
      st(R7([
        listing("L", ["Animal a = new Dog();", "a.sound();"], 450, 60, 80),
        label("s1", "Step 1 · compile time", 250, 290, H), box("s1r", "Animal has sound()? yes → compiles", 250, 360, { hidden: true, w: 440 }),
        label("s2", "Step 2 · run time", 750, 290, H), box("s2r", "object is a Dog → Dog's sound()", 750, 360, { hidden: true, w: 440 }),
        code("out", "Bark", 500, 500, { hidden: true, tone: "look" }),
      ])),
      [
        R("Step 1 happens at compile time, before running. The compiler looks only at the left type, Animal. ==Does Animal have `sound()`?== Yes, so the line compiles.", [appear("s1"), mark("cA"), appear("s1r")]),
        R("Step 2 happens at run time. The object really built is a Dog, and Dog has its own `sound()`. ++The object's version runs++.", [unmark("cA"), appear("s2"), mark("cD"), appear("s2r")]),
        R("Output: `Bark`. The left type allowed the call; the right type chose the code.", [unmark("cD"), appear("out")]),
      ], { source: "Mid-sem Q19; Practice Bank A.1" }),
    S("c07-build2", "build", "Build: a.wagTail() stops at step 1",
      st(R7([
        listing("L", ["Animal a = new Dog();", "a.wagTail();"], 450, 60, 80),
        label("s1", "Step 1 · compile time", 250, 290), box("s1r", "Animal has wagTail()? no", 250, 360, { hidden: true, w: 440 }),
        label("s2", "Step 2 · run time", 750, 290, { tone: "muted" }), box("s2r", "never reached", 750, 360, { w: 440, tone: "muted", hidden: true }),
        code("err", "compile-time error", 500, 470, { hidden: true, tone: "trap" }), code("fix", "((Dog) a).wagTail();", 500, 550, { hidden: true, tone: "reason" }),
      ])),
      [
        R("Step 1 again: the compiler reads the label Animal. Animal has ==no `wagTail()`==. It does not matter that the object will be a Dog: the compiler stops here.", [mark("cA"), appear("s1r")]),
        R("So it is a compile-time error, not a runtime exception, and nothing is silently ignored. Step 2 is ++never reached++.", [unmark("cA"), appear("s2r", "err")]),
        R("To call it, tell the compiler what the object really is: `((Dog) a).wagTail();`. Now the label is Dog, and Dog has the method.", [appear("fix")]),
      ], { source: "Mid-sem Q19; Guide p1 1.5 drill 8" }),
    S("c07-build3", "build", "Build: calls inside a parent method still go to the object",
      st(listing("L", ["class A {", "  void greet() { print(\"Hello, \" + name()); }", "  String name() { return \"A\"; } }", "class B extends A {", "  String name() { return \"B\"; } }", "new B().greet();"], 30, 70),
        code("out", "Hello, B", 780, 520, { hidden: true, tone: "look" })),
      [
        R("`greet()` is written only in A, and B does not replace it. So `new B().greet()` runs A's `greet()`.", [mark("L6"), trace("L6", "L2")]),
        R("Inside it, `name()` is called. Which one? The same step 2 rule: ==the object is a B==, and B overrides `name()`. So B's version runs, ++even though the call sits inside A's code++.", [trace("L2", "L5"), appear("out")]),
      ], { source: "Portal: SDSE Contest 1 Q1" }),
    S("c07-name", "name", "Name it: reference type, object type, polymorphism",
      st(code("line", "Animal a = new Dog();", 500, 100), label("rt", "reference type", 300, 175, H), label("ot", "object type", 700, 175, H),
        box("r1", "CAN I CALL IT? → reference type", 500, 300, H), box("r2", "WHICH VERSION RUNS? → object type", 500, 420, H),
        code("cast", "((Dog) a)", 500, 530, H)),
      [
        R("The declared type on the left is the **reference type**. The type built with `new` is the **object type**. Rule 1: the compiler checks calls against the reference type only.", [appear("rt", "ot", "r1")]),
        R("Rule 2: an overridden method runs in the object type's version, chosen while running: **dynamic dispatch**. One call taking many forms is **polymorphism**; this kind is runtime polymorphism.", [appear("r2"), mark("r2")]),
        R("Writing `((Dog) a)` to change the type the compiler sees is a **cast**.", [unmark("r2"), appear("cast")],
          YR("compile time left dekhta hai, run time right chalata hai.")),
      ], { source: `${G} 1.5 "The two golden rules"` }),
    S("c07-watch", "watchout", "Watch out: the reference type does not pick the version",
      st(listing("L", ["Payment p = new UPI();", "p.process();  // UPI Payment", "p = new CreditCard();", "p.process();  // Card Payment"], 60, 120),
        box("bad", "\"selected using the reference type\"", 500, 420, { tone: "trap" }), box("good", "selected using the object type at run time", 500, 520, { tone: "reason", hidden: true })),
      [
        R("Demo Q3: the same variable `p`, declared as Payment, first points at a UPI object, then at a CreditCard. The printed text changes. !!So the reference type did not choose!!: it never changed.", [mark("L2", "L4")]),
        R("The object the reference points to ==at the moment of the call== decides. That is the demo's answer: the method is selected using the object type at run time.", [appear("good")]),
      ], { source: "Demo Q3; Guide p1 1.5 drill 5" }),
    S("c07-check", "check", "Check: Line X (Mid-sem Q19, 6 marks)",
      st(listing("L", ["class Animal {", "  void sound() { print(\"Animal sound\"); } }", "class Dog extends Animal {", "  void sound() { print(\"Bark\"); }", "  void wagTail() { print(\"Wagging tail\"); } }",
        "public class Main { main(…) {", "  Animal a = new Dog();", "  a.sound();", "  // a.wagTail(); // Line X", "} }"], 10, 60, 52),
        label("pl", "print = System.out.println", 760, 528)),
      [R("Do step 1 first: look at the left type for Line X.")],
      { source: "Mid-sem Q19 (code condensed: print = System.out.println)", check: {
        prompt: "Assume the call at Line X (a.wagTail()) is uncommented. Which of the following statements is TRUE about this code?",
        options: ["It compiles successfully and invokes the wagTail() method on the actual Dog object at runtime, producing the output \"Wagging tail\"", "It compiles successfully but the method call is ignored because wagTail() is specific to Dog", "It causes a compile-time error because wagTail() is not defined in Animal", "It compiles successfully but throws a NoSuchMethodException at runtime"],
        answer: 2,
        why: "Step 1 checks the call against the reference type, Animal. Animal has no wagTail(), so the compiler stops with an error. Step 2, where the Dog object would matter, never happens. The fix is a cast: ((Dog) a).wagTail().",
        wrong: { 0: "The object is a Dog, but the compiler only reads the reference type. This was the mid-sem's wrong pick.", 1: "Java never silently ignores a call. Either it compiles and runs, or it is an error.", 3: "Java catches this at compile time, so there is no runtime exception to throw." },
      } }),
    S("c07-exam", "exam", "Exam line: what does this print?",
      st(code("e1", "Step 1 compile: reference type", 500, 150), code("e2", "Step 2 run: object type override", 500, 270, H), code("e3", "missing in parent → compile error", 500, 390, H), code("e4", "parent's code → still object's override", 500, 510, H)),
      [
        R("[[Step 1: does the reference type have the method? If not, compile-time error.]] Mid-sem Q19 (6 marks) was this.", []),
        R("[[Step 2: an overridden method runs in the object's class.]] Demo Q3 says it as \"selected using the object type at runtime\".", [appear("e2", "e3")]),
        R("A call made inside a parent method still dispatches on the object (Contest 1 Q1). An Animal array of a Dog and a Cat: each prints its own sound.", [appear("e4")]),
      ], { source: "Practice Bank A.1" }),
  ]);

// ===== c08 · Overloading vs overriding =====
C("c08", "Overloading vs overriding",
  "Overloading = same name, different parameters, chosen at compile time from declared types. Overriding = same signature in a child, chosen at run time by the object. Overriding gives runtime polymorphism (Mid-sem Q6).",
  [
    S("c08-why", "why", "Same name, different inputs",
      st(listing("L", ["class Printer {", "  void print(int x)    { … \"int: \" + x }", "  void print(double x) { … \"double: \" + x }", "  void print(String x) { … \"String: \" + x }", "}"], 40, 110),
        code("call", "p.print(10);", 500, 440, H)),
      [
        R("A printer class has three methods all called `print`: one takes an int, one a double, one a String. Java allows this, ==as long as the parameter lists differ==.", [mark("L2", "L3", "L4")]),
        R("So when you write `p.print(10)`, Java must pick one. ++This choice is a different kind from the Dog-or-Animal choice++ of the last concept. Let us see who makes it, and when.", [unmark("L2", "L3", "L4"), appear("call")]),
      ], { source: "Portal encapsulation/polymorphism revision Q3" }),
    S("c08-build1", "build", "Build: the compiler picks by argument type",
      st(chip("arg", "10 is an int", 160, 120),
        box("o1", "print(int x)", 500, 120), box("o2", "print(double x)", 500, 240), box("o3", "print(String x)", 500, 360),
        code("out", "int: 10", 820, 120, { hidden: true, tone: "look" }), code("sp", "speak(3) → speak(int times)", 500, 500, H)),
      [
        R("The argument `10` is an int. The compiler lines it up against each `print` and finds ==an exact match==: `print(int x)`. That choice is fixed before the program runs.", [trace("o1"), mark("o1"), arrow("arg", "o1"), appear("out")]),
        R("`print(double)` could also take 10, but an exact match wins. Output: `int: 10`. In the same way, with `speak()`, `speak(String)` and `speak(int)`, the call `speak(3)` is ++matched at compile time++.", [appear("sp")]),
      ], { source: "Portal revision Q3; SDSE quiz contest Q2" }),
    S("c08-build2", "build", "Build: both kinds in one question (Mid-sem Q20)",
      st(listing("L", ["class Animal {", "  void sound() { print(\"Animal\"); }", "  void sound(Animal a) { print(\"Animal-Arg\"); } }", "class Dog extends Animal {", "  void sound() { print(\"Dog\"); }", "  void sound(Animal a) { print(\"Dog-Arg\"); } }", "Animal a = new Dog();  Dog d = new Dog();"], 10, 60, 52),
        code("c1", "a.sound() → sound() → Dog", 500, 440, H), code("c2", "a.sound(d) → sound(Animal) → Dog-Arg", 500, 500, H), code("c3", "d.sound(a) → sound(Animal) → Dog-Arg", 500, 556, H)),
      [
        R("Two steps per call. `a.sound()`: step 1 picks the shape with no argument. Step 2: the object is a Dog, so ==Dog's version== prints `Dog`.", [mark("L7"), appear("c1")]),
        R("`a.sound(d)`: step 1 needs a shape taking an Animal; a Dog fits, so `sound(Animal)`. Step 2: object is a Dog, so `Dog-Arg`.", [appear("c2")]),
        R("`d.sound(a)`: shape `sound(Animal)`, object a Dog, so `Dog-Arg`. Output: ++Dog, Dog-Arg, Dog-Arg++.", [appear("c3")]),
      ], { source: "Mid-sem Q20 (6 marks); Guide p1 1.5" }),
    S("c08-name", "name", "Name it: overloading and overriding",
      tb("ovr", { hidden: [...rowOf("ovr", "polymorphism"), ...rowOf("ovr", "return type only")] }),
      [
        R("Same name with different parameter lists is **overloading**. The name plus the parameter list is the method's **signature**. Overloading picks by signature, using declared types, at compile time.", [mark("what:overloading", "decided by:overloading")]),
        R("Overloading is therefore **compile-time polymorphism** (also called static, or early binding). Overriding is runtime polymorphism (dynamic, or late binding).", [unmark("what:overloading", "decided by:overloading"), appear(...rowOf("ovr", "polymorphism"))],
          YR("overloading compiler decide karta hai, overriding object decide karta hai.")),
        R("Two methods that differ only in return type are not allowed. An override must return the same type or a subtype.", [appear(...rowOf("ovr", "return type only"))]),
      ], { source: `${G} 1.5 table; Practice Bank A.2` }),
    S("c08-watch", "watchout", "Watch out: the argument's type is not the object's type",
      st(code("call", "a.sound(d)", 500, 110), label("arg", "d decides the shape (step 1)", 300, 200), label("obj", "a's object decides the version (step 2)", 700, 260),
        code("bad", "Dog / Animal-Arg / Dog-Arg", 500, 400, { tone: "trap" }), code("good", "Dog / Dog-Arg / Dog-Arg", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Mid-sem Q20's wrong options !!mix up the argument's type with the object's type!!. In `a.sound(d)`, the argument `d` only helps pick the shape `sound(Animal)`.", []),
        R("Which class's version runs depends on the object behind `a`, a Dog. So it is never `Animal-Arg` here. ==Shape from the arguments, version from the object==.", [appear("good")]),
      ], { source: "Mid-sem Q20 options B, D" }),
    S("c08-check", "check", "Check: overriding gives which polymorphism? (Mid-sem Q6)",
      tb("ovr", { hidden: [...rowOf("ovr", "polymorphism"), ...rowOf("ovr", "when")] }),
      [R("Who chooses the version for an overridden method, and when?")],
      { source: "Mid-sem Q6", check: {
        prompt: "What type of polymorphism is achieved through method overriding?",
        options: ["Compile-time polymorphism", "Runtime polymorphism", "Static polymorphism", "Ad-hoc polymorphism"],
        answer: 1,
        why: "An overridden method is chosen while the program runs, by the actual object the reference points to: dynamic dispatch. That is runtime polymorphism. Overloading is the compile-time kind.",
        wrong: { 0: "Compile-time polymorphism is overloading: the compiler picks by declared parameter types.", 2: "Static polymorphism is another name for compile-time polymorphism, so it is overloading. This was the mid-sem's wrong pick.", 3: "Ad-hoc polymorphism is a textbook name for overloading-style choice by argument types, not overriding." },
      } }),
    S("c08-exam", "exam", "Exam line: overloading vs overriding",
      st(code("e1", "overloading → compile time", 500, 160), code("e2", "overriding → run time", 500, 280, H), code("e3", "Q20: Dog / Dog-Arg / Dog-Arg", 500, 400, H)),
      [
        R("[[Overloading is resolved by the compile-time reference type; overriding by the runtime object type.]] The re-exam asked exactly this fill-in-the-blank.", []),
        R("[[Overriding = runtime polymorphism.]] A subclass method with the parent's exact signature is overriding (milestone Q7).", [appear("e2")]),
        R("For mixed questions like Mid-sem Q20, do both steps on every call: shape at compile time, version at run time.", [appear("e3")]),
      ], { source: "Mid-sem Q6, Q20; re-exam Q5; Milestone Q7; Practice Bank A.2" }),
  ]);

// ===== c09 · Fields, static and private are not polymorphic =====
C("c09", "Fields and static methods stay with the reference type",
  "Fields and static methods never do step 2: the reference type decides (A x = new B(); x.who() → A). Private methods are not overridden. Object o = \"hello\"; o.length() → compile error; ((String) o).length() → 5.",
  [
    S("c09-why", "why", "Not everything listens to the object",
      st(listing("L", ["class P { String n = \"P\"; }", "class C extends P { String n = \"C\"; }", "P o = new C();", "print(o.n);"], 40, 130),
        code("q", "P or C?", 780, 300, { tone: "look" })),
      [
        R("Step 2 sent overridden methods to the object. Will a field do the same? Here both classes have a field `n`, and `o` is declared P but built as C.", [mark("L3")]),
        R("If fields followed the object, this would print C. ==It prints P==. Some members skip step 2 entirely, and the paper loves them because ++they break the rule you just learned++.", [unmark("L3"), mark("L4")]),
      ], { source: `${G} 1.5 drill 3` }),
    S("c09-build1", "build", "Build: a field uses the reference type",
      st(listing("L", ["P o = new C();", "print(o.n);"], 60, 120),
        box("obj", "C object: P's n = \"P\" · C's n = \"C\"", 500, 300, { w: 520 }),
        box("s1", "Step 1: o is a P → P's n", 300, 440, { hidden: true, w: 340 }), box("s2", "Step 2: none for fields", 720, 440, { hidden: true, w: 340, tone: "muted" }),
        code("out", "P", 500, 540, { hidden: true, tone: "look" })),
      [
        R("A C object actually holds ==both fields==: the `n` from P and its own `n`. The child's field does not replace the parent's; it sits beside it.", [mark("obj")]),
        R("Which one does `o.n` mean? The compiler decides from the declared type, P. ++Fields have no step 2++, so the answer is fixed at compile time: P's `n`. Output: `P`.", [unmark("obj"), appear("s1", "s2", "out")]),
      ], { source: `${G} 1.5 drill 3` }),
    S("c09-build2", "build", "Build: a static method uses the reference type",
      st(listing("L", ["class A { static void hi() { print(\"A\"); } }", "class B extends A { static void hi() { print(\"B\"); } }", "A x = new B();", "x.hi();"], 10, 120),
        box("s1", "static → belongs to the class A", 500, 400, { hidden: true }), code("out", "A", 500, 510, { hidden: true, tone: "look" })),
      [
        R("A `static` method belongs to the class, not to any object. So when you call it through `x`, Java only looks at the declared class of `x`.", [mark("L3")]),
        R("`x` is declared A, so `A.hi()` runs and prints `A`. B's `hi()` does not replace A's; ==it only hides it== when called through a B type. No object is consulted.", [unmark("L3"), mark("L4"), appear("s1", "out")]),
      ], { source: "Re-exam Q17; Guide p1 1.5 drill 2" }),
    S("c09-build3", "build", "Build: a cast changes only what the compiler sees",
      st(listing("L", ["Object o = \"hello\";", "o.length();             // Line 1", "((String) o).length(); // Line 2"], 40, 140),
        code("e1", "Line 1 → compile error", 500, 400, { hidden: true, tone: "trap" }), code("e2", "Line 2 → 5", 500, 500, { hidden: true, tone: "reason" })),
      [
        R("`Object` is the parent of every class, so it can point at a String. But Object has ==no `length()` method==. Step 1 fails: Line 1 is a compile error.", [mark("L2"), appear("e1")]),
        R("Line 2 casts to String first. The compiler now sees a String, which has `length()`. At run time the object really is a String, so ++the cast succeeds++ and it prints 5.", [unmark("L2"), mark("L3"), appear("e2")]),
      ], { source: "Re-exam Q20; Guide p1 1.5 drill 6d" }),
    S("c09-name", "name", "Name it: method hiding",
      st(box("f", "fields → reference type", 500, 130), box("s", "static methods → reference type (hidden)", 500, 250), box("p", "private methods → not overridden", 500, 370), box("o", "instance methods → object type", 500, 490, { tone: "reason" })),
      [
        R("A static method in a child with the same signature as the parent's is **method hiding**, not overriding. The reference type decides, exactly as for fields.", [mark("s")]),
        R("A private method is not visible to the child at all, so it cannot be overridden either. ==Only instance methods a child can override== (not private, static or final) choose their version in step 2.", [unmark("s"), mark("o")],
          YR("field aur static: hamesha left wala type.")),
      ], { source: `${G} 1.4, 1.5 "Extra rules"` }),
    S("c09-watch", "watchout", "Watch out: a legal cast does not throw",
      st(code("d", "\"Line 2 throws a ClassCastException\"", 500, 170, { tone: "trap" }), box("w", "only if the object is NOT a String", 500, 300),
        code("ok", "Object o = \"hello\" → it is a String", 500, 430, { tone: "reason", hidden: true })),
      [
        R("A re-exam option said Line 2 throws a ClassCastException. !!A cast throws only when the object is not really that type!!: for example `(String)` on an Integer object.", []),
        R("Here `o` was built from `\"hello\"`, so it really is a String. ==The cast is safe==, and Line 2 prints 5. Only Line 1, the compile error, is wrong.", [appear("ok")]),
      ], { source: "Re-exam Q20 option D" }),
    S("c09-check", "check", "Check: static who() (re-exam Q17)",
      st(listing("L", ["class A {", "  static String who() { return \"A\"; } }", "class B extends A {", "  static String who() { return \"B\"; } }", "A obj = new B();", "System.out.println(obj.who());"], 60, 120)),
      [R("Is `who()` an instance method or a static one?")],
      { source: "Mid-sem re-exam Q17", check: {
        prompt: "What will be printed in the output?",
        options: ["A", "B", "Compilation Error", "Runtime Exception"],
        answer: 0,
        why: "who() is static in both classes, so B's version only hides A's. A static call is decided by the reference type, here A, with no step 2. So A.who() runs and prints A. Calling a static method through a variable is legal.",
        wrong: { 1: "B would print only if who() were an instance method that B overrides. Static methods are hidden, not overridden.", 2: "Calling a static method through an object variable is legal Java (only a style warning).", 3: "Nothing fails at run time; the call is fixed at compile time to A.who()." },
      } }),
    S("c09-exam", "exam", "Exam line: the exceptions to step 2",
      st(code("e1", "o.n → reference type's field", 500, 150), code("e2", "static who() → reference type", 500, 270, H), code("e3", "Object o = \"hello\"; o.length() ✗", 500, 390, H), code("e4", "((String) o).length() → 5", 500, 510, H)),
      [
        R("[[Fields are not polymorphic: they use the reference type.]] `P o = new C(); o.n` prints P.", []),
        R("[[Static methods are hidden, not overridden: A obj = new B(); obj.who() prints A.]]", [appear("e2")]),
        R("[[Object has no length(): compile error; with a cast, 5.]] Before answering, ask: field, static, private? If yes, stop at step 1.", [appear("e3", "e4")]),
      ], { source: "Re-exam Q17, Q20; Practice Bank A.1" }),
  ]);

// ===== c10 · Object creation order =====
C("c10", "Object creation order",
  "new Derived(): fields zeroed → parent constructor → child field initialisers → rest of the child constructor. An overridden method called from the parent constructor runs the child's version but sees x = 0 (re-exam Q19).",
  [
    S("c10-why", "why", "A child's method running too early",
      st(listing("L", ["class Base {", "  Base() { init(); }", "  void init() { print(\"Base init\"); } }", "class Derived extends Base {", "  int x = 10;", "  void init() { print(\"Derived init x=\" + x); } }", "new Derived();"], 30, 70, 52),
        code("q", "x = ?", 800, 540, { tone: "look" })),
      [
        R("Base's constructor calls `init()`. Derived replaces `init()` and prints its field `x`, which is set to 10. We build a Derived. Two rules we know now ==pull in different directions==.", [mark("L2", "L6")]),
        R("The parent is built first, yet the object is a Derived, so its `init()` should run. Which `init()` runs, and ++has `x = 10` happened yet++? We need the exact order of creation.", [unmark("L2", "L6"), mark("L7")]),
      ], { source: "Re-exam Q19" }),
    S("c10-build1", "build", "Build: four steps of new Derived()",
      st(box("st1", "1. memory made, fields zeroed", 260, 110, { w: 420 }), box("st2", "2. Base() runs", 260, 220, { w: 420 }), box("st3", "3. x = 10 assigned", 260, 330, { w: 420 }), box("st4", "4. rest of Derived()", 260, 440, { w: 420 }),
        box("mem", "x = 0", 760, 220), code("pr", "prints: Derived init x=0", 760, 330, { hidden: true, tone: "look" })),
      [
        R("Step 1: Java makes the memory for the whole object and gives every field its default value. ==x is 0==.", [trace("st1"), mark("mem")]),
        R("Step 2: the parent constructor `Base()` runs. It calls `init()`. The object is a Derived, so Derived's `init()` runs, and it prints the current x: `Derived init x=0`.", [unmark("mem"), trace("st1", "st2"), appear("pr")]),
        R("Step 3: only now is `x = 10` assigned. Step 4: the rest of Derived's constructor runs. ++The print already happened, with 0++.", [trace("st2", "st3", "st4"), set("mem", "x = 10")]),
      ], { source: "Practice Bank A.4; Guide p1 1.5 drill 6c" }),
    S("c10-name", "name", "Name it: field initialiser",
      st(code("fi", "int x = 10;", 500, 140), label("fil", "runs after the parent constructor", 500, 215),
        box("rule", "defaults → parent constructor → initialisers → child body", 500, 360, H)),
      [
        R("A value written next to a field declaration, like `int x = 10;`, is a **field initialiser**. It runs as part of the child's construction, right after the parent constructor finishes.", [mark("fi")]),
        R("So the full order is: defaults, then the parent constructor, then the child's initialisers, then the rest of the child's constructor. ==Dynamic dispatch works even inside a constructor==.", [unmark("fi"), appear("rule")],
          YR("pehle zero, phir parent, phir child ki values.")),
      ], { source: `${G} 1.5 drill 6c` }),
    S("c10-watch", "watchout", "Watch out: x=10 is the tempting answer",
      st(code("a", "Base init", 260, 170, { tone: "trap" }), label("al", "forgets dynamic dispatch", 260, 240),
        code("b", "Derived init x=10", 740, 170, { tone: "trap" }), label("bl", "forgets the order", 740, 240),
        code("c", "Derived init x=0", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Two traps sit side by side. !!\"Base init\" forgets the object is a Derived!!. \"Derived init x=10\" forgets that x is assigned only after Base() returns.", []),
        R("Use both rules at once: the object's `init()` runs, and it sees the value x has at that moment, ==the default 0==.", [appear("c")]),
      ], { source: "Re-exam Q19 options A, B" }),
    S("c10-check", "check", "Check: Derived init (re-exam Q19)",
      st(listing("L", ["class Base {", "  Base() { init(); }", "  void init() { System.out.println(\"Base init\"); } }", "class Derived extends Base {", "  int x = 10;", "  @Override void init() {", "    System.out.println(\"Derived init x=\" + x); } }", "new Derived();"], 10, 70, 54)),
      [R("Walk the four creation steps and note x at step 2.")],
      { source: "Mid-sem re-exam Q19", check: {
        prompt: "What will be printed in the output?",
        options: ["Base init", "Derived init x=10", "Derived init x=0", "Compilation error"],
        answer: 2,
        why: "new Derived() first runs Base(), which calls init(). The object is a Derived, so the overridden init() runs. But the field initialiser x = 10 runs only after Base() finishes, so x still holds its default 0.",
        wrong: { 0: "Dynamic dispatch works inside a constructor too: the object is a Derived, so Derived's init() runs.", 1: "x = 10 is assigned after the parent constructor returns; at the moment of printing, x is still 0.", 3: "Calling an overridable method from a constructor is legal Java, though risky." },
      } }),
    S("c10-exam", "exam", "Exam line: creation order",
      st(code("e1", "defaults → parent() → initialisers → child()", 500, 170), code("e2", "new C() prints P then C", 500, 300, H), code("e3", "Base() calls init() → Derived init x=0", 500, 430, H)),
      [
        R("[[Object creation: defaults, parent constructor, child field initialisers, rest of the child constructor.]]", []),
        R("[[A parent constructor calling an overridden method runs the child's version, but child fields still hold defaults.]] The re-exam answer is `Derived init x=0`.", [appear("e2", "e3")]),
        R("If a question prints from constructors only, the parent's line always comes first.", []),
      ], { source: "Practice Bank A.4" }),
  ]);

// ===== c11 · Abstract class vs interface =====
C("c11", "Abstract class vs interface",
  "Abstract class: fields, constructor, abstract + concrete methods, extend one. Interface: constants only, public methods (abstract, default, static, private), implement many. Protected methods are not allowed in an interface (re-exam Q15).",
  [
    S("c11-why", "why", "Two tools for one idea",
      st(box("ac", "abstract class Shape", 260, 200), box("in", "interface Flyable", 740, 200),
        label("q", "which one, when?", 500, 330, { tone: "look" })),
      [
        R("Both an abstract class and an interface let you write \"every child must have this method\" without writing it. Both ==cannot be built with `new`==.", []),
        R("So why does Java have both, and how does the exam tell them apart? They differ in what they may hold and in how many a class can take. ++Those differences are what the MCQs test++.", [mark("q")]),
      ], { source: `${G} 1.6` }),
    S("c11-picture", "picture", "Picture it: half-built house, job contract",
      st(box("house", "half-built house: some rooms done", 260, 220), box("job", "job contract: must be able to…", 740, 220),
        label("hl", "shared walls, wiring, a door (code + state)", 260, 310), label("jl", "can-do: Flyable, Payable", 740, 310)),
      [
        R("An abstract class is a ==half-built house==: some rooms are finished (working methods, fields, a constructor) and some are left for you to finish.", [mark("house")]),
        R("An interface is a job contract: \"whoever signs must be able to do X and Y\". ++Anyone can sign many contracts++, but a house has one foundation.", [unmark("house"), mark("job")]),
      ], { source: `${G} 1.6 (analogy)` }),
    S("c11-build1", "build", "Build: an abstract class with both kinds of method",
      st(listing("L", ["abstract class Shape {", "  abstract double area();", "  void printDetails() {", "    print(\"Area: \" + area()); } }", "class Circle extends Shape {", "  double area() { return 3.14; } }"], 30, 70),
        code("bad", "new Shape() → compile error", 500, 420, { hidden: true, tone: "trap" }), code("good", "Shape s = new Circle(); → fine", 500, 500, { hidden: true, tone: "reason" })),
      [
        R("Shape mixes an abstract `area()` with a finished `printDetails()`. ==The finished method may call the unfinished one==.", [mark("L2", "L3")]),
        R("That works because the subclass, Circle, supplies `area()`, and at run time the object is a Circle. A concrete class that skips an abstract method must itself be declared abstract.", [unmark("L2", "L3"), mark("L6")]),
        R("`new Shape()` is a compile error. But `Shape s = new Circle();` is fine: ++the reference type can be abstract, the object cannot++.", [unmark("L6"), appear("bad", "good")]),
      ], { source: "Portal abstraction revision Q2, Q3; Guide p1 1.6 traps" }),
    S("c11-build2", "build", "Build: what an interface may hold",
      st(listing("L", ["interface Payable {", "  int LIMIT = 100;      // public static final", "  void pay();           // public abstract", "  default void log() { … }", "  static Payable none() { … }", "}"], 30, 80),
        code("impl", "class UPI implements Payable, Loggable", 500, 440, H), code("pub", "public void pay() { … }", 500, 520, { hidden: true, tone: "look" })),
      [
        R("Every field in an interface is automatically `public static final`: ==a constant==. A plain method with no body is automatically `public abstract`.", [mark("L2", "L3")]),
        R("Since Java 8 an interface may have methods with bodies marked `default` or `static`; since Java 9, private helpers. Never `protected`: a contract is for everyone.", [unmark("L2", "L3"), mark("L4", "L5")]),
        R("A class may implement many interfaces. When implementing, write `public`: ++weaker access is a compile error++.", [unmark("L4", "L5"), appear("impl", "pub")]),
      ], { source: `${G} 1.6; re-exam Q15` }),
    S("c11-build3", "build", "Build: an inherited method can keep the promise (Mid-sem Q14)",
      st(listing("L", ["interface Greeter { String hello(); }", "abstract class Base {", "  public String hello() { return \"abstract\"; } }", "class Child extends Base implements Greeter { }", "print(new Child().hello());"], 10, 90),
        code("out", "abstract", 760, 480, { hidden: true, tone: "look" })),
      [
        R("Child promises `hello()` through Greeter but writes nothing. Is that an error? No: Child ==already has a public `hello()` from Base==, and that one method satisfies the promise.", [mark("L3", "L4")]),
        R("So `new Child().hello()` runs Base's method and prints the word `abstract`. ++There is no ambiguity++: the interface has no body to compete with.", [unmark("L3", "L4"), mark("L5"), appear("out")]),
      ], { source: "Mid-sem Q14" }),
    S("c11-name", "name", "Name it: the comparison table",
      tb("absint"),
      [
        R("A method with a body inside an interface, marked `default`, is a **default method**. Implementing classes get it for free and may override it.", [mark("methods:interface")]),
        R("Read the table row by row: one parent class vs many interfaces; any fields vs constants only; ==a constructor vs none==. Pick an abstract class when related classes share code and state.", [unmark("methods:interface"), mark("constructor:abstract class", "use when:abstract class")]),
        R("Pick an interface for a can-do capability shared by unrelated classes, or to swap implementations.", [unmark("constructor:abstract class", "use when:abstract class"), mark("use when:interface")],
          YR("abstract class = adha bana ghar, interface = contract.")),
      ], { source: `${G} 1.6 table; Milestone Q9` }),
    S("c11-watch", "watchout", "Watch out: skipping a promised method",
      st(code("b", "\"a class can skip interface methods\"", 500, 160, { tone: "trap" }), box("r", "only if the class is declared abstract", 500, 290),
        code("ok", "a class can implement many interfaces", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Mid-sem Q15 offered: a class can skip implementing the abstract methods of an interface without being declared abstract. !!That is false!!: the compiler rejects it.", []),
        R("The true statement in that question was the other one: ==a class can implement multiple interfaces==. It can extend only one class. And `new` on an interface is never allowed.", [appear("ok")]),
      ], { source: "Mid-sem Q15 options A, B, D" }),
    S("c11-check", "check", "Check: not allowed in an interface (re-exam Q15)",
      st(code("i", "interface Contract { … }", 500, 200), label("l", "default · static · private · protected ?", 500, 300)),
      [R("Remember who an interface's contract is written for.")],
      { source: "Mid-sem re-exam Q15", check: {
        prompt: "Which of the following is NOT allowed inside a Java interface?",
        options: ["A default method with a body", "A static method with a body", "A private helper method", "A protected instance method"],
        answer: 3,
        why: "Interface members are public by design, because a contract is for everyone. Default methods and static methods (Java 8) and private helper methods (Java 9) are all allowed. A protected method is not.",
        wrong: { 0: "Default methods with a body have been allowed since Java 8.", 1: "Static methods with a body have been allowed since Java 8.", 2: "Private helper methods have been allowed since Java 9, to share code between default methods." },
      } }),
    S("c11-exam", "exam", "Exam line: abstract class vs interface",
      st(code("e1", "abstract class: state + constructor, extend one", 500, 150), code("e2", "interface: contract, implement many", 500, 270, H), code("e3", "interface fields = public static final", 500, 390, H), code("e4", "no protected in an interface", 500, 510, H)),
      [
        R("[[Abstract class: instance state and shared logic; interface: primarily a contract.]] That is the milestone's key difference.", []),
        R("[[A class can implement multiple interfaces.]] Interface fields are constants; the implementing class cannot change them.", [appear("e2", "e3")]),
        R("[[An inherited public method satisfies an interface: Mid-sem Q14 prints abstract.]]", [appear("e4")]),
      ], { source: "Mid-sem Q14, Q15; re-exam Q15; Milestone Q9; Practice Bank A.7" }),
  ]);

// ===== c12 · Composition vs inheritance =====
C("c12", "Composition vs inheritance",
  "Say it as a sentence: 'X is a Y' → inheritance; 'X has a Y' → composition (a field). Favour composition: loose coupling, swappable at run time. 'Engine is a Car' is a weak use of inheritance (Milestone Q10).",
  [
    S("c12-why", "why", "Not every reuse is a family",
      st(code("bad", "class Car extends Engine", 500, 150, { tone: "trap" }), label("bl", "a Car is an Engine?", 500, 230),
        box("par", "Vehicle changes…", 500, 380, H), label("brk", "…every child may break", 500, 460, { tone: "trap", hidden: true })),
      [
        R("A developer wants Car to reuse Engine's `start()` code, so they write `class Car extends Engine`. It compiles. But read it aloud: ==a car is an engine==? That is nonsense.", []),
        R("There is a second cost. A child is welded to its parent. Change the parent, and every child may break. ++Reuse by family should be rare++.", [appear("par", "brk")]),
      ], { source: `${G} 1.7` }),
    S("c12-build1", "build", "Build: the sentence test",
      st(code("s1", "Car is a Vehicle", 300, 120), code("r1", "✓ extends", 760, 120, { hidden: true, tone: "reason" }),
        code("s2", "Engine is a Car", 300, 240), code("r2", "✗ sounds wrong", 760, 240, { hidden: true, tone: "trap" }),
        code("s3", "Car has an Engine", 300, 360), code("r3", "✓ a field", 760, 360, { hidden: true, tone: "reason" }),
        code("f", "class Car { Engine engine; }", 500, 500, H)),
      [
        R("Say each pair as a sentence. \"A Car is a Vehicle\" sounds right, so `extends` fits.", [appear("r1")]),
        R("\"An Engine is a Car\" sounds wrong. ==An engine is a part of a car==, not a kind of car.", [appear("r2")]),
        R("\"A Car has an Engine\" sounds right. So the Car keeps an Engine as a field. ++A part becomes a field, not a parent++.", [appear("r3", "f")]),
      ], { source: "Practice Bank A.9; Milestone Q10" }),
    S("c12-build2", "build", "Build: swap the part while running",
      st(box("car", "Car", 200, 260), chip("eng", "PetrolEngine", 600, 200), chip("eng2", "ElectricEngine", 600, 360, H),
        code("call", "car.setEngine(new ElectricEngine());", 500, 500, H)),
      [
        R("Because the engine is just a field, the car points at an engine object, ==like any reference==.", [arrow("car", "eng")]),
        R("Call `car.setEngine(new ElectricEngine())` and the field points at a new engine. The car is still the same car. ++With `extends`, the parent is fixed when you write the code++; with a field, you swap at run time.", [appear("call", "eng2"), dim("eng"), arrow("car", "eng2")]),
      ], { source: `${G} 1.7` }),
    S("c12-name", "name", "Name it: composition, has-a, coupling",
      st(box("inh", "inheritance: is-a", 260, 150), box("com", "composition: has-a", 740, 150, H),
        label("il", "tight coupling, fixed at compile time", 260, 230, H), label("cl", "loose coupling, swap at run time", 740, 230, H),
        code("rule", "favour composition over inheritance", 500, 400)),
      [
        R("Holding another object as a field is **composition**, a **has-a** link. Inheritance welds child to parent: that is tight **coupling**. Composition keeps loose coupling.", [appear("com", "il", "cl"), mark("com")]),
        R("When a parent change breaks many children, that is the **fragile base class** problem. Rule: ==favour composition over inheritance==; use `extends` only for a true, permanent is-a.", [unmark("com"), mark("rule")],
          YR("is-a ho to extends, has-a ho to field.")),
        R("Later blocks build on this: the Strategy pattern and dependency injection are composition.", []),
      ], { source: `${G} 1.7` }),
    S("c12-watch", "watchout", "Watch out: a private part read through its owner",
      st(listing("L", ["class Weapon { String name = \"Pistol\"; }", "class Player {", "  private Weapon weapon = new Weapon();", "  String getWeapon() { return weapon.name; } }", "print(new Player().getWeapon());"], 20, 100),
        code("bad", "compile error?", 260, 470, { tone: "trap" }), code("good", "Pistol", 740, 470, { tone: "reason", hidden: true })),
      [
        R("A Player has a Weapon, stored in a private field. A contest option claimed !!a compile error, because weapon is private!!.", [mark("L3")]),
        R("But `getWeapon()` is Player's own method, and private allows the class itself. ==Composition plus a getter is legal==, so it prints `Pistol`.", [unmark("L3"), mark("L4"), appear("good")]),
      ], { source: "Portal: SDSE Contest 1 Q6" }),
    S("c12-check", "check", "Check: weak inheritance (Milestone Q10)",
      st(code("s1", "Car is a Vehicle", 300, 150), code("s2", "Dog is an Animal", 700, 150), code("s3", "Engine is a Car", 300, 300), code("s4", "Bicycle is a Vehicle", 700, 300)),
      [R("Say each one aloud. Which sentence is false?")],
      { source: "Portal: System Design Milestone Q10", check: {
        prompt: "Which example shows a weak use of inheritance?",
        options: ["Car is a Vehicle", "Dog is an Animal", "Engine is a Car", "Bicycle is a Vehicle"],
        answer: 2,
        why: "An engine is not a kind of car; it is a part of a car. That is has-a, so Car should hold an Engine field (composition). The other three are true is-a sentences.",
        wrong: { 0: "A car really is a kind of vehicle, so extends is a fair fit.", 1: "A dog really is a kind of animal: a true is-a.", 3: "A bicycle really is a kind of vehicle: a true is-a." },
      } }),
    S("c12-exam", "exam", "Exam line: composition vs inheritance",
      st(code("e1", "is-a → extends", 500, 160), code("e2", "has-a → field (composition)", 500, 280, H), code("e3", "Engine is a Car → weak", 500, 400, H)),
      [
        R("[[Say it as a sentence: is-a → inheritance, has-a → composition.]]", []),
        R("[[Favour composition: loose coupling, the part can be swapped at run time.]] Inheritance is tight coupling and is fixed when the code is written.", [appear("e2")]),
        R("[[\"Engine is a Car\" is the weak use of inheritance.]] In the UML block next, has-a returns as the diamond lines.", [appear("e3")]),
      ], { source: "Milestone Q10; Practice Bank A.9" }),
  ]);

// ===== c13 · Recap =====
C("c13", "Recap and the exam card",
  "Two-step output method; defaults; == vs equals; constructors; encapsulation vs abstraction; abstract class vs interface; composition over inheritance.",
  [
    S("c13-recap1", "recap", "Recap: the Java output method",
      st(code("r1", "1. compile: reference type has it?", 500, 90), code("r2", "2. run: object type's override", 500, 180),
        code("r3", "fields, static, private → stop at 1", 500, 270), code("r4", "fields 0/false/null · locals: error", 500, 360),
        code("r5", "== same object · equals() same text", 500, 450), code("r6", "parent constructor first; super()", 500, 540)),
      [R("For every output question: step 1, does the reference type have the method (and which overload fits)? If not, compile error. Step 2, for an overridden instance method, the object type's version runs. Fields, static and private methods stop at step 1. Fields get defaults; locals do not. `==` compares references; literals are pooled. The parent constructor runs first, and child initialisers run after it.")]),
    S("c13-recap2", "recap", "Recap: design ideas, and where to practise",
      st(code("r1", "encapsulation: private + checked", 500, 90), code("r2", "abstraction: what, not how", 500, 180),
        code("r3", "protected: class + subclasses", 500, 270), code("r4", "abstract class: one, state", 500, 360),
        code("r5", "interface: many, constants", 500, 450), code("r6", "has-a beats is-a", 500, 540)),
      [R("Encapsulation hides data behind checked methods; abstraction shows what, hides how. Abstract classes share state with one parent; interfaces are contracts you can implement many times. Favour composition. To practise, open the PDFs linked on the finish screen: the Practice Bank patterns A.1 to A.9 cover this block, each with a solved real question.")]),
    S("c13-exam", "exam", "Exam card: what the paper asks from OOP",
      st(code("a", "6–8 of 20 MCQs: OOP and Java output", 500, 100), code("b", "Q19 wagTail → compile error", 500, 210, H),
        code("c", "Q20 → Dog / Dog-Arg / Dog-Arg", 500, 310, H), code("d", "Q1 → false, true · Q9 → 0", 500, 410, H), code("e", "coding: private, constructors, interfaces", 500, 520, H)),
      [
        R("[[About 6 to 8 of the 20 MCQs are OOP or Java output.]] Most marks are lost on output prediction, so do the two steps on paper for every call."),
        R("[[Know the mid-sem answers cold: Q19 compile error, Q20 Dog / Dog-Arg / Dog-Arg, Q1 false, true, Q9 zero.]]", [appear("b", "c", "d")]),
        R("[[The 30-mark coding round needs private fields, validating constructors, interfaces and composition.]] Block 16 builds on all of this.", [appear("e")]),
      ], { source: "Guide p1 header; Practice Bank A.1–A.9" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // abbreviations (spelled out at first use)
  "OOP": "Object-Oriented Programming: building a program from objects that hold data and the methods that act on it.",
  "LLD": "Low-Level Design: designing the classes, methods and relationships inside one program.",
  "OS": "Operating system, such as Windows, macOS or Linux.",
  "IMEI": "International Mobile Equipment Identity: a phone's permanent ID number.",
  "ATM": "Automated teller machine: a cash machine.",
  "PIN": "Personal identification number.",
  "UPI": "Unified Payments Interface: India's instant bank-to-bank payment system.",
  "SQL": "Structured Query Language, used to read and write relational databases.",
  "MCQ": "Multiple-choice question.",
  // c01
  "class": "A design written once (a blueprint): it lists the fields and methods every object made from it will have.",
  "object": "One real thing built from a class with new. Each object has its own memory for its fields.",
  "field": "A variable that belongs to a class or object: its data (for example String color).",
  "method": "A function that belongs to a class: an action its objects can do (for example drive()).",
  "constructor": "A special block with the class's name and no return type. It runs exactly once, when new builds the object.",
  "reference": "What a variable of a class type holds: an arrow to an object, not the object itself. b = a copies the arrow.",
  "state": "An object's current field values (500 ml of water).",
  "behaviour": "What an object can do: its methods.",
  "identity": "Which object it is, even if its state changes (a phone's IMEI survives a factory reset).",
  // c02
  "default value": "The starting value Java gives every field: 0, 0.0, false, '\\u0000' or null. Local variables get none.",
  "local variable": "A variable declared inside a method. It has no default value; reading it before assigning is a compile error.",
  "bytecode": "What javac produces in a .class file: the same on every OS, run by a JVM.",
  "JVM": "Java Virtual Machine: the program that runs bytecode. There is one per OS, so it is platform-dependent.",
  "JRE": "Java Runtime Environment: the JVM plus the standard libraries.",
  "JDK": "Java Development Kit: the JRE plus development tools such as the javac compiler.",
  "overflow": "When a number goes past its type's limit and wraps around: byte 127 + 1 becomes −128.",
  // c03
  "string pool": "A shared area where Java keeps one copy of each string literal, so equal literals are the same object.",
  "compile-time constant": "An expression the compiler can work out before running, such as \"Ja\" + \"va\". A string one is pooled.",
  // c04
  "inheritance": "A class reusing another class's members with extends. It models is-a.",
  "is-a": "The relationship of a kind to its general type: a Dog is an Animal. Test for inheritance.",
  "subclass": "The child class in inheritance (Dog in Dog extends Animal).",
  "superclass": "The parent class in inheritance (Animal in Dog extends Animal).",
  "overriding": "A subclass rewriting a parent method with the same signature. Chosen at run time by the object.",
  "constructor chaining": "Each constructor calling its parent's constructor first, with super(...). If you write none, Java inserts super().",
  // c05
  "encapsulation": "Bundling data with its methods and hiding the data (private), so it changes only through checked methods.",
  "invariant": "A rule about an object that must always hold, such as balance ≥ 0. Checked in the constructor and every setter.",
  "getter": "A method that returns a field's value. A getter with no setter makes the field read-only.",
  "setter": "A method that changes a field. It should check the invariant first.",
  "access modifier": "A keyword that sets who may use a member: private, (none), protected, public.",
  "private": "Access for the same class only.",
  "package-private": "The access you get with no keyword: the class and its own package.",
  "protected": "Access for the class, its package and its subclasses, even in other packages.",
  "public": "Access for every class.",
  "static": "Belongs to the class, one shared copy, not one per object.",
  "final": "Cannot be changed: a final variable cannot be reassigned, a final method cannot be overridden, a final class cannot be extended.",
  // c06
  "abstraction": "Showing what an object does while hiding how it does it.",
  "interface": "A contract: method signatures a class promises to provide (implements). Fields are constants; a class can implement many.",
  "abstract class": "A class that cannot be built with new; it may have fields, a constructor, and abstract as well as concrete methods.",
  "abstract method": "A method with no body; a concrete subclass must provide it.",
  // c07
  "reference type": "The declared type on the left (Animal in Animal a = new Dog()). The compiler checks calls against it.",
  "object type": "The type actually built with new (Dog in Animal a = new Dog()). It chooses the overridden version at run time.",
  "dynamic dispatch": "Choosing an overridden method's version at run time from the actual object.",
  "polymorphism": "One name, many forms. Compile-time (overloading) and runtime (overriding).",
  "cast": "Writing (Type) before an expression to change the type the compiler sees. It fails at run time only if the object is not that type.",
  // c08
  "overloading": "Several methods with the same name and different parameter lists. Chosen at compile time from declared types.",
  "signature": "A method's name plus its parameter list (not the return type).",
  "compile-time polymorphism": "Polymorphism resolved by the compiler: overloading. Also called static polymorphism or early binding.",
  // c09
  "method hiding": "A static method in a subclass with the same signature as the parent's: the reference type decides, not the object.",
  // c10
  "field initialiser": "A value written with a field's declaration (int x = 10). It runs after the parent constructor finishes.",
  // c11
  "default method": "A method with a body inside an interface, marked default (Java 8+). Implementing classes get it and may override it.",
  // c12
  "composition": "Building a class from parts held as fields (has-a). Loose coupling; the part can be swapped at run time.",
  "has-a": "The relationship of a whole to a part it holds: a Car has an Engine. Test for composition.",
  "coupling": "How tightly two classes depend on each other. Inheritance is tight; composition through an interface is loose.",
  "fragile base class": "The problem that changing a parent class can break every subclass.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "LLD 1 · Object-Oriented Programming (OOP)", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
