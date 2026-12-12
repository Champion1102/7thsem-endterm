// Generates walk.json for System Design block 04, design patterns (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-04-design-patterns/build_walk.mjs
// and check with:            node lessons/sd-04-design-patterns/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Code elements are centred pills (18 px a character, 48 tall), so code lines carry no
// indentation and stay at 50 characters or fewer. No lesson.js and no film: no legacyStep.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), slot = E("slot");
const stack = E("stack");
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
const fly = (id, to) => ({ do: "fly", id, to });
const push = (stk, t, id) => (id ? { do: "push", stack: stk, text: t, id } : { do: "push", stack: stk, text: t });

const YR = (s) => "Yaad rakho: " + s;

// A code listing: one centred pill per line, ids p0, p1, ...
const lines = (p, arr, y0, dy = 58, o = {}, x = 500) =>
  arr.map((t, i) => code(`${p}${i}`, t, o.xs?.[i] ?? x, y0 + i * dy, { ...(o.hiddenFrom !== undefined && i >= o.hiddenFrom ? H : {}), ...(o.tones?.[i] ? { tone: o.tones[i] } : {}) }));
const ids = (p, from, to) => Array.from({ length: to - from + 1 }, (_, i) => `${p}${from + i}`);

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;

T("verbs", ["pattern"], [
  ["only one instance", "Singleton"],
  ["create by type, hide new", "Factory"],
  ["incompatible / old interface", "Adapter"],
  ["group of groups, a tree", "Composite"],
  ["add behaviour on top", "Decorator"],
  ["notify subscribers", "Observer"],
  ["swap an algorithm", "Strategy"],
  ["fixed steps, some overridden", "Template Method"],
], { corner: "the question says" });
const verbRows = tables.verbs.rows.map((r) => r.head);

T("pairs", ["how to tell them apart"], [
  ["Strategy vs Template", "swap an object vs override a step"],
  ["Adapter vs Decorator", "translate vs add on top"],
  ["Factory vs Singleton", "many by type vs only one"],
  ["Factory vs Strategy", "creates vs uses"],
  ["Decorator vs Composite", "one inner vs many children"],
  ["Observer vs Strategy", "notify many vs pick one"],
], { corner: "pair" });

T("trace", ["strategy", "work", "prints"], [
  ["1000 PERCENTAGE", "Percentage", "1000 × 0.90", "900"],
  ["500 FLAT", "Flat", "500 − 100", "400"],
  ["750 NONE", "None", "750", "750"],
  ["800 CASH", "throws", "—", "Invalid discount type"],
], { corner: "input" });
const traceHidden = tables.trace.rows.flatMap((r) => ["strategy", "work", "prints"].map((c) => cell(r.head, c)));

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide p3";
const SF = "Singleton & Factory student notes";
const CA = "Composite and Adapter lecture";
const OST = "Observer, Strategy & Template Method guide";

// ===== c01 · What a design pattern is =====
C("c01", "What a design pattern is",
  "A design pattern is a named, reusable solution to a recurring design problem; the three families are creational, structural and behavioural.",
  [
    S("c01-why", "why", "The same problems keep coming back",
      st(text("p1", "Only one settings object for the whole app?", 500, 90),
        text("p2", "An old library with the wrong method name?", 500, 170),
        text("p3", "Many screens must refresh when one value changes?", 500, 250),
        box("fix", "a known fix with a short name", 500, 430, H)),
      [
        R("You know classes, objects and interfaces from block 01. Now look at three problems that almost every software team meets, again and again, in different apps.", [trace("p1", "p2", "p3")]),
        R("Good programmers solved each of these long ago. They wrote the solution down and gave it a short name. ==Learn the name, and you learn the fix.== In the exam, ++the question describes the problem and you pick the name++.", [appear("fix"), arrow("p1", "fix"), arrow("p2", "fix"), arrow("p3", "fix")]),
      ], { source: `${SF} p. 1 ("What is a design pattern?")` }),
    S("c01-picture", "picture", "Picture a recipe",
      st(box("recipe", "recipe: dal tadka", 500, 110),
        box("k1", "your kitchen", 250, 300, H), box("k2", "my kitchen", 750, 300, H),
        label("k1l", "your pot, your stove", 250, 365, H), label("k2l", "my pot, my stove", 750, 365, H),
        text("same", "same steps, same name, different ingredients", 500, 490, { tone: "reason", hidden: true })),
      [
        R("A recipe is not the food. It is an idea you follow in your own kitchen, with your own pot and stove.", [appear("k1", "k2", "k1l", "k2l"), arrow("recipe", "k1"), arrow("recipe", "k2")]),
        R("And when you say \"dal tadka\", every cook knows what you mean. ++One short name replaces a long description.++ Software design has recipes like this too. You adapt them to your own classes; you do not copy them line by line.", [appear("same")]),
      ], { source: `${SF} p. 1 ("It is an idea, like a recipe")` }),
    S("c01-build", "build", "Three kinds of problems",
      st(box("f1", "how objects are made", 175, 110), box("f2", "how objects are joined", 500, 110), box("f3", "how objects talk", 825, 110),
        text("a1", "only one copy", 175, 220, H), text("a2", "make by type name", 175, 290, H),
        text("b1", "make it fit", 500, 220, H), text("b2", "box inside box", 500, 290, H), text("b3", "wrap and add", 500, 360, H),
        text("c1", "tell all listeners", 825, 220, H), text("c2", "swap the method", 825, 290, H), text("c3", "fixed steps", 825, 360, H)),
      [
        R("Sort the problems by what they are about. Some are about ==how objects are made==: keep only one copy, or make the right object from a type name.", [mark("f1"), appear("a1", "a2")]),
        R("Some are about how objects are joined into bigger shapes: make an old class fit, put boxes inside boxes, or wrap an object to add something.", [unmark("f1"), mark("f2"), appear("b1", "b2", "b3")]),
        R("The rest are about how objects talk: tell every listener about a change, swap one method of working for another, or keep a fixed order of steps.", [unmark("f2"), mark("f3"), appear("c1", "c2", "c3")]),
      ], { source: `${SF} p. 1 (three families table)` }),
    S("c01-name", "name", "Name it: design pattern and its three families",
      st(box("f1", "how objects are made", 175, 110), box("f2", "how objects are joined", 500, 110), box("f3", "how objects talk", 825, 110),
        chip("n1", "2 patterns", 175, 250, H), chip("n2", "3 patterns", 500, 250, H), chip("n3", "3 patterns", 825, 250, H),
        code("gof", "GoF = Gang of Four (1994 book)", 500, 420, H)),
      [
        R("A named, reusable solution to a problem that keeps coming back is a **design pattern**. It is an idea, not a library. Most names come from a 1994 book by four authors, the **Gang of Four** (GoF).", [appear("gof")]),
        R("Patterns about making objects are **creational**. Patterns about joining objects into bigger structures are **structural**. Patterns about how objects talk and share work are **behavioural**.", [set("f1", "creational"), set("f2", "structural"), set("f3", "behavioural")], YR("banana = creational, jodna = structural, baat karna = behavioural.")),
        R("Your syllabus has eight patterns: two creational, three structural and three behavioural.", [appear("n1", "n2", "n3")]),
      ], { source: `${SF} p. 1; ${G} LLD 3 table` }),
    S("c01-exam", "exam", "Exam line: family and intent",
      st(code("l1", "family: made / joined / talk", 500, 180), code("l2", "intent: one line", 500, 280), code("l3", "cue: the words in the question", 500, 380)),
      [
        R("[[The paper asks for a pattern's family or its intent in one line.]] For each of the eight patterns, learn three things: its family, its one-line intent, and the words in a question that point to it. We will collect those words into one table near the end."),
      ], { source: `${G} LLD 3 ("Learn the keyword cue for each")` }),
  ]);

// ===== c02 · Singleton =====
C("c02", "Singleton",
  "Singleton: exactly one instance and a global access point; private constructor, private static instance, public static getInstance().",
  [
    S("c02-why", "why", "Two copies drift apart",
      st(lines("w", ["Config a = new Config();", "Config b = new Config();", "a.theme = \"dark\";", "System.out.println(b.theme);"], 100, 70, {}, 300),
        box("oa", "a: theme = light", 790, 130, H), box("ob", "b: theme = light", 790, 270, H),
        chip("out", "prints: light", 790, 420, { tone: "trap", hidden: true })),
      [
        R("Some things should exist only once in a program: the app settings, a logger, a pool of database connections. Here two parts of the program each write new Config(). That makes two separate settings objects.", [appear("oa", "ob"), arrow("w0", "oa"), arrow("w1", "ob")]),
        R("One part changes the theme to dark. The other part prints its own copy and sees light. ++The copies have drifted apart++, so the app now disagrees with itself.", [set("oa", "a: theme = dark"), mark("w2"), appear("out")]),
      ], { source: `${SF} p. 2 ("two different configs!")` }),
    S("c02-picture", "picture", "Picture one principal",
      st(box("office", "the principal's office", 500, 300),
        chip("t", "teacher", 170, 130), chip("s", "student", 170, 300), chip("p", "parent", 170, 470),
        label("no", "nobody can hire a second principal", 500, 400, { tone: "reason", hidden: true })),
      [
        R("A school has exactly one principal. A teacher, a student and a parent who need the principal all go to the same office and meet the same person.", [arrow("t", "office"), arrow("s", "office"), arrow("p", "office")]),
        R("Nobody can appoint a second principal on their own. ++There is one, and everyone knows where to find it.++ That is the whole idea we now build in code.", [appear("no")]),
      ], { source: `${G} 3.1 (analogy: the country's one President)` }),
    S("c02-build1", "build", "Three parts lock it to one",
      st(lines("c", ["class Config {", "private static Config instance;", "private Config() { }", "public static Config getInstance() {", "if (instance == null)", "instance = new Config();", "return instance; } }"], 70, 70, { hiddenFrom: 1 })),
      [
        R("First, make the constructor ==private==. Now no code outside the class can write new Config(). The door is locked.", [appear("c2"), mark("c2")]),
        R("Second, a private static field holds the one object. Static means the field belongs to the class itself, not to any object, so there is only one such field in the whole program.", [unmark("c2"), appear("c1"), mark("c1")]),
        R("Third, a public static method hands the object out. The first call finds the field empty and creates the object. ++Every later call returns the same one.++", [unmark("c1"), appear("c3", "c4", "c5", "c6"), trace("c3", "c4", "c5", "c6")]),
      ], { source: `${SF} pp. 2–3 (the recipe); ${G} 3.1` }),
    S("c02-build2", "build", "Two callers, one object",
      st(code("ga", "a = Config.getInstance();", 300, 120), code("gb", "b = Config.getInstance();", 300, 300, H),
        box("obj", "Config (the only one)", 790, 210, H),
        code("printed", "prints \"Config created\" once", 500, 420, H),
        code("eq", "a == b  →  true", 500, 510, H)),
      [
        R("a asks first. The field is empty, so getInstance() creates the object. The constructor prints Config created.", [appear("obj", "printed"), arrow("ga", "obj")]),
        R("b asks next. The field is already full, so b gets the very same object. ==Nothing new is created==, and Config created is not printed again.", [appear("gb"), arrow("gb", "obj"), mark("obj")]),
        R("So a.setTheme(\"dark\") is seen through b as well, and a == b is true. Remember from block 01: == on objects compares references, and both names point at one object.", [appear("eq")]),
      ], { source: `${SF} p. 3 (output: Config created / dark / true)` }),
    S("c02-build3", "build", "Two threads at the same moment",
      st(label("h1", "thread 1", 290, 70), label("h2", "thread 2", 710, 70),
        code("s1", "instance == null? yes", 290, 160, H), code("s2", "instance == null? yes", 710, 240, H),
        code("s3", "instance = new Config()", 290, 320, H), code("s4", "instance = new Config()", 710, 400, { tone: "trap", hidden: true }),
        code("fix", "static synchronized getInstance()", 500, 520, { tone: "reason", hidden: true })),
      [
        R("A program can run two jobs at the same moment. Each job is a thread. Thread 1 checks the field: empty. Before it creates anything, thread 2 checks too: still empty.", [appear("s1", "s2")]),
        R("Now both create an object. !!There are two Config objects!!, and the promise is broken.", [appear("s3", "s4")]),
        R("Fixes: mark getInstance() synchronized so only one thread enters at a time, or create the object the moment the class loads, in a private static final field.", [appear("fix")]),
      ], { source: `${SF} pp. 3–4 (thread problem, options A–D)` }),
    S("c02-name", "name", "Name it: Singleton, lazy and eager",
      st(chip("k1", "private constructor", 500, 100), chip("k2", "private static instance", 500, 190), chip("k3", "public static getInstance()", 500, 280),
        code("lazy", "create on first call", 280, 420, H), code("eager", "create at class load", 720, 420, H),
        label("fam", "creational", 500, 530, { tone: "reason", hidden: true })),
      [
        R("This recipe is the **Singleton** pattern: a class with exactly one instance and one global access point to it. It is creational, because it controls how many objects get made.", [appear("fam")]),
        R("Creating the object on the first call is **lazy initialisation**. Creating it when the class loads, in a private static final field, is **eager initialisation**: simple and safe with threads.", [appear("lazy", "eager")]),
        R("Use it for settings, a logger or a connection pool. Costs: hidden global state, and hard to test.", [], YR("private constructor + static instance + getInstance() = Singleton.")),
      ], { source: `${SF} pp. 2–5; ${G} 3.1` }),
    S("c02-watch", "watchout", "Watch out: only private closes the door",
      st(code("o1", "Config() { }  // default", 500, 110, { tone: "trap" }), code("o2", "protected Config() { }", 500, 200, { tone: "trap" }),
        code("o3", "public Config() { }", 500, 290, { tone: "trap" }), code("o4", "private Config() { }", 500, 400, H)),
      [
        R("A portal quiz asks which access modifier a Singleton's constructor must have: default, public, protected or private. !!Default and protected still let other classes in the same package call new.!! Public lets everyone call it."),
        R("Only ==private== locks the door completely. If any outside class can call new, a second object can appear, and the class is no longer a Singleton.", [appear("o4"), mark("o4")]),
      ], { source: "Portal: Design Patterns, Singleton, Factory revision Q1" }),
    S("c02-check", "check", "Check: the intent of Singleton",
      st(chip("k1", "private constructor", 500, 150), chip("k2", "private static instance", 500, 250), chip("k3", "public static getInstance()", 500, 350)),
      [R("Think about what the three parts of the recipe guarantee together.")],
      { check: {
        prompt: "Demo Q10. What is the primary intent of the Singleton design pattern?",
        options: ["Allow a class to have multiple named instances", "Ensure a class has exactly one instance", "Create families of related objects without specifying their concrete classes", "Separate the construction of an object from its representation"],
        answer: 1,
        why: "Singleton restricts a class to exactly one object and hands it out through a static method such as getInstance(). The private constructor blocks new from outside, the static field holds the one object, and every call returns that same object.",
        wrong: { 0: "Several named instances is the opposite of the idea. The private constructor exists to stop a second object.", 2: "Making families of matching objects, such as a Windows button and a Windows checkbox, is about which objects to make, not how many.", 3: "Separating construction from representation describes building an object step by step (the Builder idea), not limiting the count." },
      }, source: "Demo contest Section 1 Q10" }),
    S("c02-exam", "exam", "Exam line: Singleton",
      st(code("l1", "exactly one instance + global access", 500, 180), code("l2", "private ctor · static instance · getInstance()", 500, 280), code("l3", "a == b  →  true", 500, 380)),
      [R("[[Singleton: exactly one instance plus a global access point.]] Mid-sem Q8 and demo Q10 asked this in one line. In code, spot a private constructor (ctor), a private static instance and a static getInstance(); two references from it are == true.")],
      { source: "Mid-sem Q8; Demo Q10; re-exam Q11" }),
  ]);

// ===== c03 · Simple factory =====
C("c03", "Factory (simple factory)",
  "Factory: one place creates the objects, so the client never writes new and depends only on the interface; unknown type → throw with the exact message.",
  [
    S("c03-why", "why", "new and if-else everywhere",
      st(lines("w", ["Shape s;", "if (type.equals(\"circle\")) s = new Circle();", "else if (type.equals(\"square\")) s = new Square();", "s.draw();"], 100, 70),
        label("copies", "the same block in five screens", 500, 400, { tone: "trap", hidden: true }),
        code("tri", "+ Triangle → edit all five", 500, 490, { tone: "trap", hidden: true })),
      [
        R("A drawing app makes shapes from a type name that the user picks. Without a plan, the code that uses shapes is full of new and if-else, and it must know every shape class by name.", [trace("w1", "w2")]),
        R("This block gets copied into many screens. ++Adding a Triangle means finding and editing every copy.++ Miss one, and that screen breaks.", [appear("copies", "tri")]),
      ], { source: `${SF} p. 6 ("The problem")` }),
    S("c03-picture", "picture", "Picture a pizza counter",
      st(chip("order", "\"margherita\"", 170, 300), box("kitchen", "kitchen (closed door)", 500, 300), chip("pizza", "a pizza", 830, 300, H),
        label("you", "you only say the name", 170, 380, H)),
      [
        R("At a pizza counter you say \"margherita\". You never walk into the kitchen, and you do not need to know the dough recipe.", [appear("you"), arrow("order", "kitchen")]),
        R("The kitchen decides how to make it and hands you a pizza. ++If the kitchen changes its recipe, your order stays the same.++ We want the same deal for objects.", [appear("pizza"), arrow("kitchen", "pizza")]),
      ], { source: `${G} 3.2 (analogy)` }),
    S("c03-build1", "build", "Move every new into one class",
      st(lines("f", ["class ShapeFactory {", "static Shape create(String type) {", "switch (type.toLowerCase()) {", "case \"circle\": return new Circle();", "case \"square\": return new Square();", "default: throw new", "IllegalArgumentException(\"Unknown\"); } } }"], 70, 70, { hiddenFrom: 1 })),
      [
        R("Make one class whose only job is creating shapes. Its static method takes the type name and returns a Shape, the interface that Circle and Square implement.", [appear("f1")]),
        R("Inside, one switch picks the class and calls new. ==This is the only place in the program that says new Circle().==", [appear("f2", "f3", "f4"), mark("f3", "f4")]),
        R("An unknown name throws an exception instead of returning nothing. ++A loud error is easier to find than a silent crash later.++", [unmark("f3", "f4"), appear("f5", "f6")]),
      ], { source: `${SF} p. 6 (ShapeFactory)` }),
    S("c03-build2", "build", "Call flow: the client asks, the class decides",
      st(box("main", "Main", 130, 300), box("fac", "ShapeFactory.create", 470, 300),
        box("circ", "Circle", 840, 170), box("sq", "Square", 840, 300), box("ifc", "«interface» Shape", 840, 450),
        chip("msg", "\"circle\"", 130, 190, H), slot("w1", "", 470, 190, H),
        chip("res", "Shape s", 470, 420, H), slot("w2", "", 130, 420, H),
        code("out", "s.draw() → Drawing a Circle", 470, 540, H)),
      [
        R("Main only says what it wants: ShapeFactory.create(\"circle\"). The type name travels to ShapeFactory.", [appear("msg"), fly("msg", "w1")]),
        R("Inside, the switch matches \"circle\" and runs new Circle(). ==Only this class knows the concrete classes.==", [arrow("fac", "circ", "new"), mark("circ")]),
        R("It hands the object back typed as Shape. Main calls s.draw() and gets Drawing a Circle. ++Main never wrote new Circle()++ and never even names Circle.", [unmark("circ"), arrow("circ", "ifc", "implements"), appear("res"), fly("res", "w2"), appear("out")]),
      ], { source: `${SF} p. 7 (output: Drawing a Circle / Drawing a Square)` }),
    S("c03-name", "name", "Name it: Factory, product, simple factory",
      st(box("fac", "ShapeFactory", 500, 110), box("prod", "Shape (interface)", 500, 260), box("c1", "Circle", 330, 410), box("c2", "Square", 670, 410),
        label("fam", "creational", 500, 530, { tone: "reason" })),
      [
        R("A class whose job is to create objects, so that the client never writes new, is a **Factory**. The object it returns is the **product**. The client depends only on the product's interface, here Shape.", [arrow("fac", "prod", "returns")]),
        R("One class with one method and a switch is a **Simple Factory**. To add Triangle you add one class and one case; every caller stays untouched. Like Singleton, it is creational.", [arrow("c1", "prod"), arrow("c2", "prod")], YR("type string do, object lo; client new nahi likhta = Factory.")),
      ], { source: `${SF} pp. 6–8; ${G} 3.2; portal revision Q4 (client depends on the abstract product)` }),
    S("c03-watch", "watchout", "Watch out: read the whole factory line",
      st(lines("w", ["switch (channel.toUpperCase()) {", "case \"PUSH\": return new PushNotification();", "default: return null;", "f.createNotification(\"Push\").notifyUser();"], 80, 70),
        chip("ok", "\"Push\" → \"PUSH\" → prints Push", 500, 400, { tone: "reason", hidden: true }),
        chip("bad", "\"Fax\" → null → crash", 500, 500, { tone: "trap", hidden: true })),
      [
        R("A portal quiz passes \"Push\" while the cases are in capitals, and many pick NullPointerException. Read the whole line: ==toUpperCase()== turns \"Push\" into \"PUSH\" first, so the case matches and it prints Push.", [mark("w0"), appear("ok")]),
        R("The real danger is the default. !!This factory returns null for an unknown channel!!, so the very next call crashes. In the coding round, throw an exception with the exact message instead.", [unmark("w0"), appear("bad"), tone("trap", "w2")]),
      ], { source: "Portal: Design Patterns, Singleton, Factory revision Q3; Coding Guide C.2" }),
    S("c03-check", "check", "Check: mid-sem Q13",
      st(lines("q", ["interface Payment { void pay(); }", "class Card implements Payment {...}", "class UPI implements Payment {...}", "static Payment create(String type) {", "if (type.equals(\"CARD\")) return new Card();", "return new UPI(); }"], 80, 70)),
      [R("This was a commonly missed mid-sem question. Ask what the method does with objects.")],
      { check: {
        prompt: "Mid-sem Q13. PaymentFactory has the static create(String type) method shown. What is the primary design-pattern purpose of PaymentFactory in this code?",
        options: ["It ensures that only one Payment object exists throughout the application.", "It hides the creation logic of concrete Payment objects from the client code.", "It allows multiple Payment objects to notify each other when their state changes.", "It allows additional behaviour to be dynamically attached to existing Payment objects."],
        answer: 1,
        why: "create() makes a new Card or UPI object from a type string and returns it as Payment. The client asks by name and never writes new Card(), so the creation logic is hidden: that is a Factory. The client depends only on the Payment interface.",
        wrong: { 0: "Every call returns a brand-new object, so many Payments exist. Only one object is the Singleton promise, and there is no private constructor or static instance here.", 2: "Nothing here keeps a list of listeners or tells anyone about a change.", 3: "Nothing wraps an existing Payment to add behaviour; create() builds new objects. The learner picked this one in the mid-sem." },
      }, source: "Mid-sem Q13 (commonly missed)" }),
    S("c03-exam", "exam", "Exam line: Factory",
      st(code("l1", "creates by type, hides new", 500, 180), code("l2", "client knows only the interface", 500, 280), code("l3", "unknown type → throw, exact message", 500, 380)),
      [R("[[Factory: hides the creation logic of concrete classes; the client depends only on the interface.]] A method that builds and returns objects from a type string is a Factory, not a Singleton. In code, throw IllegalArgumentException with the exact message for an unknown type, never return null.")],
      { source: "Mid-sem Q13; portal revision Q3–Q4; Coding Guide C.2" }),
  ]);

// ===== c04 · Factory Method =====
C("c04", "Factory Method",
  "Factory Method: a parent declares an abstract create method and uses the product; each subclass decides which concrete class to instantiate.",
  [
    S("c04-why", "why", "Each family needs its own product",
      st(box("plan", "planDelivery(): get transport, deliver", 500, 110),
        box("road", "road business", 270, 280), box("sea", "sea business", 730, 280),
        chip("truck", "truck", 270, 430, H), chip("ship", "ship", 730, 430, H)),
      [
        R("A delivery company plans every delivery the same way: get a transport, then deliver. A road business needs a truck. A sea business needs a ship.", [arrow("plan", "road"), arrow("plan", "sea")]),
        R("We want to write the planning steps once, in the parent, ++and let each kind of business choose its own transport++. The parent should not contain an if-else over business types.", [appear("truck", "ship"), arrow("road", "truck"), arrow("sea", "ship")]),
      ], { source: `${SF} p. 7 (Logistics example)` }),
    S("c04-build1", "build", "A parent with one blank",
      st(lines("p", ["abstract class Logistics {", "abstract Transport createTransport();", "void planDelivery() {", "Transport t = createTransport();", "t.deliver(); } }", "class RoadLogistics extends Logistics {", "Transport createTransport()", "{ return new Truck(); } }"], 60, 64, { hiddenFrom: 5 })),
      [
        R("The parent is abstract. It declares a method that creates a Transport but has ==no body==. Transport is an interface with deliver().", [mark("p1")]),
        R("planDelivery() is written once. It calls createTransport() and then deliver(). ++The parent never knows whether it got a truck or a ship.++", [unmark("p1"), trace("p2", "p3", "p4")]),
        R("Each subclass fills the blank. RoadLogistics returns new Truck(). SeaLogistics, in the same way, returns new Ship().", [appear("p5", "p6", "p7")]),
      ], { source: `${SF} p. 7` }),
    S("c04-build2", "build", "Call flow: the subclass decides",
      st(box("lg", "Logistics (abstract)", 250, 90), box("rl", "RoadLogistics", 130, 260), box("sl", "SeaLogistics", 380, 260),
        box("tr", "«interface» Transport", 750, 90), box("tk", "Truck", 640, 260), box("sh", "Ship", 860, 260),
        code("call", "new RoadLogistics().planDelivery()", 500, 400, H),
        code("out", "Delivering by road in a truck", 500, 500, H)),
      [
        R("Two small families stand side by side: the businesses on the left, the transports on the right. Each child points up to its parent.", [arrow("rl", "lg"), arrow("sl", "lg"), arrow("tk", "tr"), arrow("sh", "tr")]),
        R("We call planDelivery() on a RoadLogistics. The parent's code runs, reaches createTransport(), and ==the child's version answers==: new Truck().", [appear("call"), trace("lg", "rl", "tk"), arrow("rl", "tk", "creates")]),
        R("deliver() runs on that truck and prints Delivering by road in a truck. To add air delivery, add Plane and AirLogistics; ++no existing class is edited++, which is OCP (the Open/Closed Principle) from block 03.", [appear("out")]),
      ], { source: `${SF} pp. 7–8 (output and diagram)` }),
    S("c04-name", "name", "Name it: Factory Method",
      st(box("simple", "one class + switch", 270, 150), box("fm", "parent + subclasses", 730, 150),
        label("sl", "simple factory", 270, 220), label("fl", "subclass picks the class", 730, 220),
        code("both", "MCQs call both \"Factory\"", 500, 420, { tone: "reason", hidden: true })),
      [
        R("A parent that declares an abstract create method, and lets each subclass decide which class to make, is the **Factory Method** pattern. The Gang of Four wording: define an interface for creating an object, but let subclasses decide which class to instantiate."),
        R("The simple factory is one class with a switch. The Factory Method spreads the choice over subclasses. ++Both hide new from the code that uses the product++, and the MCQ options usually call both just \"Factory\".", [appear("both")], YR("subclass decide karta hai kaunsa object = Factory Method.")),
      ], { source: `${SF} p. 8 (which factory?); ${G} 3.2` }),
    S("c04-watch", "watchout", "Watch out: the option just says Factory",
      st(code("q", "interface for creating, subclasses decide", 500, 110),
        chip("a", "Builder", 200, 260), chip("b", "Factory", 400, 260), chip("c", "Prototype", 620, 260), chip("d", "Singleton", 840, 260),
        label("tb", "not in your syllabus", 410, 340, { tone: "trap", hidden: true })),
      [
        R("The re-exam asks which pattern provides an interface for creating an object but lets subclasses decide the class. The options are Builder, Factory, Prototype and Singleton.", [mark("q")]),
        R("Students look for the words Factory Method, do not find them, and guess. !!Builder and Prototype are not in your syllabus!!; Singleton is about count. The family name ==Factory== is the answer.", [unmark("q"), appear("tb"), mark("b")]),
      ], { source: "Re-exam Q10; portal revision Q2" }),
    S("c04-check", "check", "Check: the Dialog program",
      st(lines("d", ["abstract class Dialog { render(): ", "b = createButton(); b.onClick(); b.render();", "abstract Button createButton(); }", "HtmlDialog: createButton() → new HtmlButton()", "HtmlButton prints \"HTML click\", \"HTML render\"", "Dialog dialog = new HtmlDialog();", "dialog.render();"], 70, 68)),
      [R("Follow the call: which object does createButton() return, and in what order are its methods called?")],
      { check: {
        prompt: "Portal revision Q5. In this classic Factory Method setup (code on the stage), which statement is TRUE?",
        options: ["Dialog.render() violates the Factory Method pattern because it calls createButton() directly instead of creating the product itself.", "Dialog depends only on the Button abstraction, while its subclass chooses the concrete Button; the program prints HTML click followed by HTML render.", "The program will fail to compile because createButton() is protected and is called from render() without being overridden by the calling class.", "Because Dialog is abstract, calling dialog.render() will throw an AbstractMethodError at runtime unless render() is also overridden in HtmlDialog."],
        answer: 1,
        why: "render() is written once in Dialog. It calls createButton(), and the object is an HtmlDialog, so HtmlDialog's version runs and returns an HtmlButton. Then onClick() prints HTML click and render() prints HTML render. Dialog only knows the Button interface: that is the Factory Method.",
        wrong: { 0: "Calling the abstract create method from the parent is exactly how the Factory Method works; the parent must not create the product itself.", 2: "A protected method can be called from inside its own class, and HtmlDialog does override createButton(), so it compiles.", 3: "The object is an HtmlDialog, a concrete class that fills every abstract method. render() is inherited and runs normally." },
      }, source: "Portal: Design Patterns, Singleton, Factory revision Q5 (no instructor key; answer from Guide 3.2)" }),
    S("c04-exam", "exam", "Exam line: Factory Method",
      st(code("l1", "parent: abstract createX()", 500, 180), code("l2", "subclass: return new ConcreteX()", 500, 280), code("l3", "answer option: \"Factory\"", 500, 380)),
      [R("[[Factory Method: define an interface for creating an object, but let subclasses decide which class to instantiate.]] In a code question, find the abstract create method in the parent and the subclass that returns new. The option may simply say Factory.")],
      { source: "Re-exam Q10; portal revision Q2, Q5" }),
  ]);

// ===== c05 · Composite =====
C("c05", "Composite",
  "Composite: a single item and a group implement the same interface, so groups can hold items and other groups and the client treats both alike.",
  [
    S("c05-why", "why", "One file or a whole folder?",
      st(lines("w", ["if (item is a folder) {", "loop over its items ... and their items ...", "} else { use the file's size }"], 120, 70),
        label("bad", "a new if for every level of nesting", 500, 360, { tone: "trap", hidden: true }),
        code("q", "size of this?  → one number", 500, 470, H)),
      [
        R("Your computer asks: how big is this? You may have clicked one file, or a folder with a hundred things inside, including more folders.", [appear("q")]),
        R("If the code must check \"is it a folder?\" and then loop, and check again inside, ++it grows a new if for every level++. We want to ask any item its size, the same way, and just get a number back.", [appear("bad"), tone("trap", "w0")]),
      ], { source: `${CA} (smell: "you keep writing if (isGroup) … else …")` }),
    S("c05-picture", "picture", "Picture folders and files",
      st(box("root", "root", 500, 80), box("pics", "Pictures", 290, 230), box("notes", "notes.txt 5 KB", 730, 230),
        box("cat", "cat.png 120 KB", 160, 400), box("dog", "dog.png 200 KB", 430, 400),
        label("tip", "a folder can hold files and folders", 500, 530, { tone: "reason", hidden: true })),
      [
        R("This is your instructor's tree. root holds the Pictures folder and notes.txt. Pictures holds cat.png and dog.png.", [arrow("root", "pics"), arrow("root", "notes"), arrow("pics", "cat"), arrow("pics", "dog")]),
        R("A folder can hold files and other folders, as deep as you like. ==Files sit at the ends; folders are the branches.== Both should answer the same question: how big are you?", [appear("tip")]),
      ], { source: `${CA} (folder tree)` }),
    S("c05-build1", "build", "One interface for both",
      st(lines("c", ["interface FileSystemItem { int getSize(); }", "class File implements FileSystemItem {", "public int getSize() { return size; } }", "class Folder implements FileSystemItem {", "List<FileSystemItem> children;", "for (FileSystemItem i : children)", "total += i.getSize();  return total;"], 70, 70, { hiddenFrom: 1 })),
      [
        R("Start with one interface that every item follows: getSize().", [mark("c0")]),
        R("A File implements it simply: it returns its own size.", [unmark("c0"), appear("c1", "c2")]),
        R("A Folder implements the same interface, and ==its list holds FileSystemItem==, not File. So the list can hold files and folders. Its getSize() asks each child and adds the answers. ++It never checks what kind of child it has.++", [appear("c3", "c4", "c5", "c6"), mark("c4")]),
      ], { source: `${CA} (FileSystem.java)` }),
    S("c05-build2", "build", "getSize() ripples down the tree",
      st(box("root", "root", 500, 80), box("pics", "Pictures", 290, 230), box("notes", "notes.txt 5 KB", 730, 230),
        box("cat", "cat.png 120 KB", 160, 400), box("dog", "dog.png 200 KB", 430, 400),
        label("ps", "120 + 200 = 320", 290, 300, H), label("rs", "320 + 5 = 325", 680, 80, H),
        code("out", "Total: 325 KB", 750, 520, H)),
      [
        R("Call root.getSize(). root asks Pictures, and Pictures asks cat.png and dog.png.", [arrow("root", "pics"), arrow("root", "notes"), arrow("pics", "cat"), arrow("pics", "dog"), trace("root", "pics", "cat", "dog")]),
        R("The files answer 120 and 200, so Pictures answers ==120 + 200 = 320==.", [appear("ps"), mark("pics")]),
        R("root also asks notes.txt, which says 5. root adds 320 + 5 = 325 and prints Total: 325 KB. The client made one call and never checked a type.", [unmark("pics"), trace("notes"), appear("rs", "out")]),
      ], { source: `${CA} (output: root 325 KB, Pictures 320 KB)` }),
    S("c05-name", "name", "Name it: Composite, component, leaf",
      st(box("comp", "«interface» FileSystemItem", 500, 110), box("leaf", "File", 280, 300), box("cmp", "Folder", 720, 300),
        label("ll", "no children, does the work", 280, 370, H), label("cl", "holds children, delegates", 720, 370, H),
        label("fam", "structural", 500, 500, { tone: "reason" })),
      [
        R("Letting a single object and a group of objects be used in exactly the same way is the **Composite** pattern. It is structural: it is about how objects are put together.", [arrow("leaf", "comp"), arrow("cmp", "comp")]),
        R("The shared interface is the **component**. A single item with no children is a **leaf**. The group that holds children and passes the work down to them is the composite.", [appear("ll", "cl"), arrow("cmp", "leaf", "holds")], YR("file aur folder ka same sawaal, same jawab = Composite.")),
      ], { source: `${CA} (the three roles); ${G} 3.7` }),
    S("c05-watch", "watchout", "Watch out: groups inside groups",
      st(code("q", "move a group → everything inside moves", 500, 90),
        box("inh", "inheritance for every shape type", 270, 250, { w: 420 }), box("ci", "a common component interface", 730, 250, { w: 420 }),
        label("ib", "a group is still a special case", 270, 320, { tone: "trap", hidden: true }),
        label("cb", "ShapeGroup.move() loops over children", 730, 320, { tone: "reason", hidden: true })),
      [
        R("Demo Q12: a graphics editor lets users group shapes, and a group can contain other groups. Moving a group must move everything by the same offset. One tempting option: use inheritance for every shape type.", [mark("q")]),
        R("!!Inheritance gives you Circle and Square, but a group is still a special case!! with its own movement code. ++A common component interface++ lets ShapeGroup implement move() by calling move() on each child, nested or not.", [unmark("q"), appear("ib", "cb")]),
      ], { source: "Demo contest Section 1 Q12; Guide 3.7" }),
    S("c05-check", "check", "Check: a team of teams",
      st(lines("e", ["interface Employee { int getSalary(); }", "class Developer implements Employee {...}", "class Team implements Employee {", "List<Employee> members;", "getSalary(): sum of members' getSalary() }"], 110, 72)),
      [R("Look at what both classes implement and what type the list holds.")],
      { check: {
        prompt: "Portal revision Q4. With the Employee, Developer and Team code on the stage, why can a Team contain both Developer objects and other Team objects?",
        options: ["Team extends Developer", "Both Developer and Team implement Employee", "Developer converts Team into Employee", "Team automatically inherits all Developer objects"],
        answer: 1,
        why: "The members list holds Employee, and both Developer (a leaf) and Team (a composite) implement Employee. So a Team can hold developers and whole teams, and getSalary() simply adds what each member returns. That is the Composite structure: Component → Leaf and Composite.",
        wrong: { 0: "Team does not extend anything; it implements Employee. Extending Developer would make a team a kind of developer, which is wrong.", 2: "Nothing converts one class into another; both already are Employees because they implement the interface.", 3: "Inheritance passes on methods and fields, never objects. The team's members are added one by one with add()." },
      }, source: "Portal: Composite Design Pattern, Adapter revision Q4 (no instructor key; answer from Guide A.19)" }),
    S("c05-exam", "exam", "Exam line: Composite",
      st(code("l1", "Component → Leaf and Composite", 500, 180), code("l2", "group of groups, a tree", 500, 280), code("l3", "composite loops over children", 500, 380)),
      [R("[[Composite: treat a single object and a group the same way; structure Component → Leaf and Composite.]] Cues in the question: folder and file, a group of shapes, a menu inside a menu, a team of teams, a part-whole tree. In code, look for a list of the interface type inside a class that implements that same interface.")],
      { source: "Demo Q12; portal revision Q2, Q4" }),
  ]);

// ===== c06 · Adapter =====
C("c06", "Adapter",
  "Adapter: implements the interface the client expects, holds the old (adaptee) object, and translates each call; it makes incompatible interfaces work together.",
  [
    S("c06-why", "why", "The method names do not match",
      st(box("app", "PhotoApp calls read()", 230, 250), box("old", "old library: loadImage()", 770, 250),
        chip("x", "✗", 500, 250, { tone: "trap", hidden: true }),
        label("lock", "source code cannot be changed", 770, 330, { tone: "trap", hidden: true })),
      [
        R("A photo app expects images through an interface whose method is read(). An old image library does the work, but its method is called loadImage().", [mark("app", "old")]),
        R("The app cannot call loadImage(), and !!we cannot edit the old library!!: it is third-party or too risky to touch. Rewriting the app is also costly. We need something small in between.", [unmark("app", "old"), appear("x", "lock")]),
      ], { source: "Demo Q11; Guide 3.6" }),
    S("c06-picture", "picture", "Picture a travel plug",
      st(box("laptop", "laptop: USB-C port", 200, 260), box("conv", "converter", 500, 260, H), box("cable", "old Micro-USB cable", 810, 260),
        label("same", "neither end is changed", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Your laptop only has a USB-C port. Your old cable only has a Micro-USB plug. They do not fit.", [mark("laptop", "cable")]),
        R("You do not rewire the laptop or rebuild the cable. You drop a small converter in between. ++It speaks USB-C on one side and Micro-USB on the other++, and now they work together.", [unmark("laptop", "cable"), appear("conv", "same"), arrow("laptop", "conv"), arrow("conv", "cable")]),
      ], { source: `${CA} (travel plug analogy)` }),
    S("c06-build1", "build", "A small class in the middle",
      st(lines("a", ["interface UsbC { String plugIntoUsbC(); }", "class MicroUsbCable {", "String plugIntoMicroUsb() {...} }", "class MicroToUsbCAdapter implements UsbC {", "private MicroUsbCable cable;", "public String plugIntoUsbC() {", "return cable.plugIntoMicroUsb(); } }"], 70, 70, { hiddenFrom: 3 })),
      [
        R("UsbC is the interface the laptop code expects. MicroUsbCable is the old class with a different method name.", [mark("a0", "a2")]),
        R("The middle class ==implements UsbC==, so the laptop accepts it. Inside it ==keeps a reference to the old cable==.", [unmark("a0", "a2"), appear("a3", "a4"), mark("a3", "a4")]),
        R("Its plugIntoUsbC() just calls cable.plugIntoMicroUsb(). ++It translates one call into the other and adds nothing new.++", [unmark("a3", "a4"), appear("a5", "a6")]),
      ], { source: `${CA} (Charging.java)` }),
    S("c06-build2", "build", "Call flow: translated on the way through",
      st(box("lap", "Laptop", 130, 250), box("mid", "MicroToUsbCAdapter", 490, 250), box("cab", "MicroUsbCable", 850, 250),
        chip("m1", "plugIntoUsbC()", 310, 130, H), slot("w1", "", 490, 130, H), slot("w2", "", 790, 130, H),
        chip("ret", "charging via Micro-USB", 490, 400, { hidden: true, tone: "reason" }), slot("w3", "", 300, 500, H)),
      [
        R("The laptop calls plugIntoUsbC(). It knows nothing about any old cable.", [arrow("lap", "mid"), appear("m1"), fly("m1", "w1")]),
        R("The middle object ==renames the call== to plugIntoMicroUsb() and passes it to the cable it holds.", [arrow("mid", "cab", "holds"), set("m1", "plugIntoMicroUsb()"), fly("m1", "w2")]),
        R("The cable's answer travels back through the middle object to the laptop. ++Neither the laptop nor the cable was edited.++", [appear("ret"), fly("ret", "w3"), trace("cab", "mid", "lap")]),
      ], { source: `${CA} (output: charging via Micro-USB …)` }),
    S("c06-name", "name", "Name it: Adapter, adaptee, target",
      st(box("tg", "target: UsbC", 500, 90), box("cl", "client: Laptop", 150, 260), box("ad", "MicroToUsbCAdapter", 500, 260), box("ae", "MicroUsbCable", 850, 260),
        label("fam", "structural", 500, 450, { tone: "reason" })),
      [
        R("The interface the client expects is the target, here UsbC. The existing class with the wrong interface is the **adaptee**.", [arrow("cl", "tg", "uses")]),
        R("The middle class is the **Adapter**: it implements the target, holds a reference to the adaptee, and translates every call. The pattern allows incompatible interfaces to work together. It is structural.", [arrow("ad", "tg", "implements"), arrow("ad", "ae", "holds")], YR("purana class, naya interface, beech mein translator = Adapter.")),
      ], { source: `${CA} (the four roles); ${G} 3.6; portal revision Q3` }),
    S("c06-watch", "watchout", "Watch out: the adapter only forwards",
      st(code("c", "Notification n = new SMSAdapter(new LegacySMS());", 500, 90),
        code("u", "n.send(\"Hello\");", 500, 170),
        chip("w1", "create another Notification", 500, 260, { tone: "trap", hidden: true }), chip("w2", "replace the interface", 500, 340, { tone: "trap", hidden: true }),
        code("ok", "legacy.sendSMS(\"Hello\")  →  SMS: Hello", 500, 440, H)),
      [
        R("A portal quiz: Notification expects send(), and an old LegacySMS has sendSMS(). What should SMSAdapter.send() do? !!Making another Notification or replacing the interface!! both miss the point.", [appear("w1", "w2")]),
        R("The adapter simply ==calls sendSMS() on the LegacySMS it wraps==, which prints SMS: Hello. It holds a reference to the adaptee, not a list of children.", [appear("ok"), mark("ok")]),
      ], { source: "Portal: Composite Design Pattern, Adapter revision Q3, Q5" }),
    S("c06-check", "check", "Check: mid-sem Q10",
      st(box("cl", "client", 200, 260), box("ad", "Adapter", 500, 260), box("ae", "adaptee", 800, 260)),
      [R("This was missed in the mid-sem. Recall what the middle class is for.")],
      { check: {
        prompt: "Mid-sem Q10. The Adapter design pattern is primarily used to:",
        options: ["Create objects without specifying their concrete classes", "Allow incompatible interfaces to work together", "Notify dependents when an object changes state", "Compose objects into tree structures"],
        answer: 1,
        why: "An Adapter converts the interface of an existing class into the interface the client expects. It implements the target, holds the adaptee and translates calls, so two pieces of code that were not built for each other can work together without editing either.",
        wrong: { 0: "Creating objects without naming their classes is the Factory's job. The learner picked this one in the mid-sem: Adapter creates nothing, it translates.", 2: "Telling dependents about a change is a different, behavioural pattern that keeps a list of listeners.", 3: "Building tree structures of parts and wholes is the Composite pattern." },
      }, source: "Mid-sem Q10 (commonly missed)" }),
    S("c06-exam", "exam", "Exam line: Adapter",
      st(code("l1", "legacy / third-party / cannot change", 500, 180), code("l2", "different method name", 500, 280), code("l3", "→ Adapter: implements target, holds adaptee", 500, 380)),
      [R("[[Adapter: allows incompatible interfaces to work together by translating calls.]] Cues: an old or third-party class, a different method name (makePayment() vs processPayment(), loadImage() vs read()), and \"cannot modify its source\". Demo Q11 and re-exam Q3 are this exact shape.")],
      { source: "Mid-sem Q10; Demo Q11; re-exam Q3, Q14" }),
  ]);

// ===== c07 · Decorator =====
C("c07", "Decorator",
  "Decorator: a wrapper that IS-A and HAS-A the same interface, adds behaviour, then delegates; wrappers stack at runtime without a subclass explosion.",
  [
    S("c07-why", "why", "Too many subclasses",
      st(box("base", "Coffee", 500, 80),
        chip("s1", "MilkCoffee", 180, 220), chip("s2", "SugarCoffee", 500, 220), chip("s3", "CaramelCoffee", 820, 220),
        chip("s4", "MilkSugarCoffee", 280, 330, H), chip("s5", "MilkCaramelCoffee", 720, 330, H),
        code("n", "3 extras → 2 × 2 × 2 = 8 classes", 500, 470, { tone: "trap", hidden: true })),
      [
        R("A café sells coffee with optional milk, sugar and caramel. One subclass per extra seems fine at first.", [arrow("s1", "base"), arrow("s2", "base"), arrow("s3", "base")]),
        R("But customers mix extras. Each extra is either in or out, so 3 extras make ++2 × 2 × 2 = 8 combinations++, and every new extra doubles the count. !!One subclass per combination explodes!!, and none of it can change while the program runs.", [appear("s4", "s5", "n")]),
      ], { source: `${G} 3.5 ("avoids a subclass explosion")` }),
    S("c07-picture", "picture", "Picture adding milk to a cup",
      st(box("cup", "coffee ₹50", 500, 300, { w: 200 }), box("milk", "+ milk ₹20", 500, 170, H), box("milk2", "+ milk ₹20", 500, 430, H),
        label("still", "still a coffee, just more", 820, 300, { tone: "reason", hidden: true })),
      [
        R("Pour milk into a cup of coffee. You still have a coffee; it just costs a little more.", [appear("milk")]),
        R("Pour more milk, and it is still a coffee. ++Each addition wraps what is already there++, adds its own bit, and you can keep adding in any order while you stand at the counter.", [appear("milk2", "still")]),
      ], { source: `${G} 3.5 (analogy)` }),
    S("c07-build1", "build", "A wrapper that is also a coffee",
      st(lines("d", ["interface Coffee { double cost(); }", "class SimpleCoffee implements Coffee {", "public double cost() { return 50; } }", "abstract class CoffeeDecorator implements Coffee {", "protected Coffee inner; }", "class Milk extends CoffeeDecorator {", "cost() { return inner.cost() + 20; } }"], 70, 70, { hiddenFrom: 3 })),
      [
        R("Start with the interface Coffee and a plain SimpleCoffee that costs 50.", [mark("d0")]),
        R("The wrapper class does two things at once. It ==implements Coffee==, so it is a coffee (is-a). It also ==holds a Coffee inside== (has-a), received in its constructor.", [unmark("d0"), appear("d3", "d4"), mark("d3", "d4")]),
        R("Milk's cost() asks the inner coffee for its cost, then adds 20. ++Add your bit, then pass the call inward.++", [unmark("d3", "d4"), appear("d5", "d6")]),
      ], { source: `${G} 3.5 (Coffee code)` }),
    S("c07-build2", "build", "Call flow: cost() goes in, the total comes out",
      st(code("c", "new Milk(new Milk(new SimpleCoffee()))", 500, 90),
        box("m1", "Milk +20", 180, 260), box("m2", "Milk +20", 480, 260), box("b", "SimpleCoffee 50", 800, 260),
        label("r3", "returns 50", 800, 340, H), label("r2", "50 + 20 = 70", 480, 340, H), label("r1", "70 + 20 = 90", 180, 340, H),
        code("out", "c.cost() → 90.0", 500, 470, H)),
      [
        R("Build it from the inside out: a SimpleCoffee, wrapped in Milk, wrapped in Milk again. Each wrapper holds the next one.", [arrow("m1", "m2", "inner"), arrow("m2", "b", "inner")]),
        R("Call cost() on the outer Milk. Each wrapper first asks the one inside, until the call reaches SimpleCoffee, which returns 50.", [trace("m1", "m2", "b"), appear("r3")]),
        R("On the way back each wrapper adds 20: ==50 + 20 = 70==, then 70 + 20 = 90. cost() returns a double, so Java prints 90.0.", [appear("r2", "r1", "out")]),
      ], { source: `${G} 3.5 ("Coffee c = new Milk(new Milk(new SimpleCoffee())); // 90")` }),
    S("c07-name", "name", "Name it: Decorator",
      st(box("ifc", "«interface» Coffee", 500, 100), box("base", "SimpleCoffee", 250, 280), box("dec", "CoffeeDecorator", 750, 280),
        label("isa", "is-a Coffee", 750, 350), label("hasa", "has-a Coffee (inner)", 750, 390, H),
        label("fam", "structural", 500, 520, { tone: "reason" })),
      [
        R("A wrapper that implements an interface, holds an object of that same interface, and adds behaviour before or after passing the call on is a **Decorator**. It is structural.", [arrow("base", "ifc"), arrow("dec", "ifc"), appear("hasa")]),
        R("Decorators stack in any number and any order, and you choose them while the program runs. New extras are new classes, so old code stays closed: OCP again.", [], YR("wrap karo, apna add karo, andar pass karo = Decorator.")),
      ], { source: `${G} 3.5` }),
    S("c07-watch", "watchout", "Watch out: wrapping is not creating",
      st(code("q", "\"additional behaviour dynamically attached\"", 500, 100),
        box("dec", "wraps an existing object", 270, 270, { w: 380 }), box("fac", "creates new objects by type", 730, 270, { w: 380 }),
        label("dl", "the wrapper's intent", 270, 340, H), label("fl", "PaymentFactory's intent", 730, 340, H)),
      [
        R("In mid-sem Q13 the learner picked \"allows additional behaviour to be dynamically attached to existing Payment objects\" for PaymentFactory. ==That sentence is the Decorator's intent.==", [mark("q"), appear("dl")]),
        R("!!A Decorator needs an existing object to wrap!!, and it keeps the same interface. A factory builds new objects from a type string. Ask: does the class wrap something it was given, or call new and return?", [unmark("q"), appear("fl")]),
      ], { source: "Mid-sem Q13 option D (the learner's wrong answer)" }),
    S("c07-check", "check", "Check: a different topping",
      st(box("m", "Milk +20", 200, 260), box("s", "Sugar +10", 500, 260), box("b", "SimpleCoffee 50", 810, 260),
        code("c", "new Milk(new Sugar(new SimpleCoffee())).cost()", 500, 420)),
      [R("Follow the call inward, then add on the way back out. Watch the return type.")],
      { check: {
        prompt: "SimpleCoffee.cost() returns 50. Milk.cost() returns inner.cost() + 20 and Sugar.cost() returns inner.cost() + 10, all as double. What does System.out.println(new Milk(new Sugar(new SimpleCoffee())).cost()); print?",
        options: ["80.0", "70.0", "30.0", "20.0"],
        answer: 0,
        why: "Milk asks Sugar, Sugar asks SimpleCoffee, which returns 50. Sugar returns 50 + 10 = 60, and Milk returns 60 + 20 = 80. The type is double, so Java prints 80.0. Each wrapper adds its bit and delegates inward.",
        wrong: { 1: "70.0 skips the sugar: 50 + 20. Sugar is a wrapper too and adds its 10.", 2: "30.0 adds the two extras but forgets the base coffee that the call finally reaches.", 3: "20.0 is Milk alone, as if it did not delegate to the coffee inside." },
      }, source: "new example (Decorator has no past question; built on Guide 3.5)" }),
    S("c07-exam", "exam", "Exam line: Decorator",
      st(code("l1", "add toppings / features at runtime", 500, 180), code("l2", "same interface, wraps one object", 500, 280), code("l3", "no subclass explosion", 500, 380)),
      [R("[[Decorator: adds behaviour to an object dynamically by wrapping it, keeping the same interface.]] Cues: toppings, milk and sugar, add features at runtime, avoid one subclass per combination. So far it has appeared only as a wrong option, so know its intent sentence to cross it out.")],
      { source: "Guide 3.5; mid-sem Q13 D; demo Q11 C; re-exam Q14 A" }),
  ]);

// ===== c08 · Observer =====
C("c08", "Observer",
  "Observer: a subject keeps a list of observers and calls update() on each when its state changes; one-to-many, loosely coupled.",
  [
    S("c08-why", "why", "Every new screen edits the station",
      st(lines("w", ["class WeatherStation {", "void measurementsChanged() {", "phoneDisplay.update(temperature);", "tvDisplay.update(temperature); } }"], 100, 70),
        code("web", "+ website display → edit again", 500, 420, { tone: "trap", hidden: true })),
      [
        R("A weather station measures the temperature. A phone app and a TV display must show each new reading the moment it changes. The simple way calls each display by name.", [mark("w2", "w3")]),
        R("Now add a website display. ++You must edit the station's code again++, and the station is tied to every display class. We want the station to tell everyone, without knowing who they are.", [unmark("w2", "w3"), appear("web")]),
      ], { source: `${OST} Part 1 ("The problem it solves")` }),
    S("c08-picture", "picture", "Picture subscribe and the bell",
      st(box("ch", "a channel", 500, 120), chip("u1", "you", 220, 330), chip("u2", "a friend", 500, 330), chip("u3", "a stranger", 780, 330),
        chip("vid", "new video!", 500, 480, { tone: "look", hidden: true })),
      [
        R("On a video site you press subscribe and the bell. Your friend does too, and so does a stranger. The channel keeps the list.", [arrow("u1", "ch"), arrow("u2", "ch"), arrow("u3", "ch")]),
        R("When a new video goes up, ==everyone on the list is told automatically==. The channel does not know or care what each person does next. People can join or leave any time.", [appear("vid"), trace("ch", "u1", "u2", "u3")]),
      ], { source: `${G} 3.4 (analogy: YouTube subscribe + bell icon)` }),
    S("c08-build1", "build", "A list, add and remove, and a loop",
      st(lines("o", ["interface Observer { void update(float t); }", "List<Observer> observers = new ArrayList<>();", "registerObserver(o) { observers.add(o); }", "removeObserver(o) { observers.remove(o); }", "for (Observer o : observers) o.update(t);", "setTemperature(t) { temp = t; notifyObservers(); }"], 80, 76, { hiddenFrom: 1 })),
      [
        R("Every display promises one method, update(), through an interface.", [mark("o0")]),
        R("The station keeps ==a list typed by that interface==, with methods to add and remove a display. It never names PhoneDisplay or TVDisplay.", [unmark("o0"), appear("o1", "o2", "o3"), mark("o1")]),
        R("Notifying is one loop that calls update() on everyone in the list. setTemperature() stores the new reading and then runs that loop. ++A new display is just a new class that registers.++", [unmark("o1"), appear("o4", "o5")]),
      ], { source: `${OST} Part 1, steps 1–3` }),
    S("c08-build2", "build", "Call flow: one change, every display told",
      st(box("ws", "WeatherStation", 180, 160), label("ll", "its list", 640, 95), stack("list", "", 640, 160, { w: 360 }),
        box("ph", "PhoneDisplay", 420, 330), box("tv", "TVDisplay", 760, 330),
        code("o1", "Phone: 24.5C", 420, 430, H), code("o2", "TV: 24.5C", 760, 430, H),
        code("call", "station.setTemperature(24.5f);", 500, 540, H)),
      [
        R("main registers a PhoneDisplay, then a TVDisplay. Each one joins the end of the station's list.", [push("list", "Phone"), push("list", "TV"), arrow("ws", "list")]),
        R("main calls setTemperature(24.5f). The station stores 24.5 and loops over the list, ==in the order they joined==.", [appear("call"), trace("ws", "list", "ph", "tv")]),
        R("Each display's update() runs and prints: Phone: 24.5C, then TV: 24.5C. ++The station called one interface method; it never knew the classes.++", [arrow("list", "ph", "update"), arrow("list", "tv", "update"), appear("o1", "o2")]),
      ], { source: `${OST} Part 1, step 4 (output: Phone: 24.5C / TV: 24.5C)` }),
    S("c08-name", "name", "Name it: Observer and subject",
      st(box("sub", "subject: WeatherStation", 500, 110, H), box("ifc", "«interface» Observer", 500, 280, H),
        box("p", "PhoneDisplay", 280, 440), box("t", "TVDisplay", 720, 440),
        label("fam", "behavioural", 860, 110, { tone: "reason" })),
      [
        R("The object being watched, which keeps the list and notifies it, is the **subject**. Each listener that implements update() is an **Observer**, and the pattern has the same name.", [appear("sub", "ifc"), arrow("sub", "ifc", "notifies"), arrow("p", "ifc"), arrow("t", "ifc")]),
        R("It is a one-to-many link: one subject, any number of observers. The subject knows only the interface, so the coupling is loose. It is behavioural. In high-level design the same idea is publish–subscribe (pub/sub).", [], YR("subscribe karo, change hote hi sabko update() = Observer.")),
      ], { source: `${OST} Part 1; ${G} 3.4` }),
    S("c08-watch", "watchout", "Watch out: no list, no notify, no Observer",
      st(code("q", "\"Order automatically receives updates\"", 500, 90),
        chip("c1", "a list of listeners?  ✗", 500, 210, H), chip("c2", "register / remove?  ✗", 500, 300, H), chip("c3", "loop calling update()?  ✗", 500, 390, H)),
      [
        R("Mid-sem Q12 offered: \"Order uses the Observer pattern because Order automatically receives updates from different discount implementations.\" !!It sounds right, but check the fingerprints.!!", [mark("q")]),
        R("That Order class has no list of listeners, no register or remove method, and no loop calling update(). It holds one object and calls it. ++No list and no notify loop means no Observer.++", [unmark("q"), appear("c1", "c2", "c3")]),
      ], { source: "Mid-sem Q12 option D" }),
    S("c08-check", "check", "Check: who still hears?",
      st(lines("k", ["station.registerObserver(phone);", "station.registerObserver(tv);", "station.removeObserver(phone);", "station.setTemperature(30f);"], 140, 80)),
      [R("Track the list after each line, then run the loop. Watch how a float prints.")],
      { check: {
        prompt: "Using the WeatherStation, PhoneDisplay and TVDisplay classes from this scene (update() prints \"Phone: \" + temperature + \"C\" or \"TV: \" + temperature + \"C\"), what do the four lines on the stage print?",
        options: ["Phone: 30.0C then TV: 30.0C", "TV: 30.0C", "TV: 30C", "Nothing, because phone was removed"],
        answer: 1,
        why: "After the remove, the list holds only tv. setTemperature(30f) loops over that list and calls tv.update(30.0f). Java prints a float with a decimal point, so the output is TV: 30.0C. The removed observer is simply not told.",
        wrong: { 0: "phone was removed before the change, so the loop no longer reaches it.", 2: "30f is a float, and Java prints floats as 30.0, not 30.", 3: "Only phone left the list; tv is still registered and is notified." },
      }, source: "new example (adapted from the Observer guide's WeatherStation)" }),
    S("c08-exam", "exam", "Exam line: Observer",
      st(code("l1", "notify / subscribe / listeners", 500, 180), code("l2", "subject keeps a list of observers", 500, 280), code("l3", "loop: o.update(...)", 500, 380)),
      [R("[[Observer: when one object changes, all its subscribers are notified automatically.]] Cues: notify, subscribe, alerts, event listeners, a channel and its followers. In code, look for a list of an interface type, register and remove methods, plus a loop calling update() on each one.")],
      { source: `${G} 3.4; portal coding Real-time System Alerts` }),
  ]);

// ===== c09 · Strategy =====
C("c09", "Strategy",
  "Strategy: a context holds an interface-typed algorithm object and delegates to it; the algorithm is swapped at runtime, which removes the if-else.",
  [
    S("c09-why", "why", "One method, a growing if-else",
      st(lines("w", ["void checkout(String method, double amount) {", "if (method.equals(\"CREDIT_CARD\")) {...}", "else if (method.equals(\"PAYPAL\")) {...}", "else if (method.equals(\"CRYPTO\")) {...} }"], 110, 76),
        code("more", "every new method → edit checkout()", 500, 450, { tone: "trap", hidden: true })),
      [
        R("A shopping cart can be paid by card, by PayPal or by crypto. The simple way puts every payment method inside one checkout() with an if-else chain.", [trace("w1", "w2", "w3")]),
        R("Every new payment method means editing checkout() and risking the old branches. ++That breaks OCP.++ We want each way of paying in its own class, and the cart able to use any of them.", [appear("more")]),
      ], { source: `${OST} Part 2 ("The problem it solves")` }),
    S("c09-picture", "picture", "Picture a maps app",
      st(box("btn", "Get route", 500, 110), chip("car", "car", 220, 300), chip("bike", "bike", 500, 300), chip("walk", "walk", 780, 300),
        label("same", "same button, a different way of working", 500, 440, { tone: "reason", hidden: true })),
      [
        R("A maps app has one Get route button. You choose car, bike or walk, and the app works out a different route for each.", [arrow("btn", "car"), arrow("btn", "bike"), arrow("btn", "walk")]),
        R("The button does not change. ++Only the way of working out the route is swapped++, and you can switch it any time.", [appear("same")]),
      ], { source: `${G} 3.3 (analogy: Google Maps)` }),
    S("c09-build1", "build", "Each way of paying in its own class",
      st(lines("s", ["interface PaymentStrategy { void pay(double a); }", "class CreditCardPayment implements PaymentStrategy", "class PayPalPayment implements PaymentStrategy", "class ShoppingCart {", "private PaymentStrategy strategy;", "void setStrategy(PaymentStrategy s) {...}", "void checkout(double a) { strategy.pay(a); } }"], 70, 70, { hiddenFrom: 3 })),
      [
        R("One interface names the job: pay(). Each payment method is a separate class that implements it.", [mark("s0")]),
        R("The cart ==holds one PaymentStrategy in a field== (has-a, composition). A setter lets you change which one it holds.", [unmark("s0"), appear("s3", "s4", "s5"), mark("s4")]),
        R("checkout() just calls pay() on whatever it holds. ++No if-else, and no payment details inside the cart.++", [unmark("s4"), appear("s6")]),
      ], { source: `${OST} Part 2, steps 1–3` }),
    S("c09-build2", "build", "Call flow: swap the object, same cart",
      st(box("cart", "ShoppingCart", 300, 150), slot("hold", "", 300, 280, { w: 240 }), label("hl", "holds one", 300, 335),
        chip("cc", "CreditCard", 740, 150), chip("pp", "PayPal", 740, 300),
        slot("home", "", 740, 150, { w: 240, hidden: true }),
        code("o1", "Paid $49.99 with Credit Card", 400, 470, H), code("o2", "Paid $15.0 with PayPal", 400, 540, H)),
      [
        R("setStrategy(new CreditCardPayment()) ==plugs a card object into the cart's field==.", [fly("cc", "hold")]),
        R("checkout(49.99) calls pay() on the held object and prints Paid $49.99 with Credit Card.", [trace("cart", "cc"), appear("o1")]),
        R("setStrategy(new PayPalPayment()) swaps the object while the program runs. checkout(15.00) now prints Paid $15.0 with PayPal; Java drops the trailing zero of a double. ++The cart's code never changed.++", [fly("cc", "home"), fly("pp", "hold"), trace("cart", "pp"), appear("o2")]),
      ], { source: `${OST} Part 2, step 4 (output: Paid $49.99 … / Paid $15.0 …)` }),
    S("c09-name", "name", "Name it: Strategy and context",
      st(box("ctx", "context: ShoppingCart", 250, 150, H), box("ifc", "«interface» PaymentStrategy", 700, 150),
        box("a", "CreditCardPayment", 560, 330), box("b", "PayPalPayment", 850, 330),
        label("fam", "behavioural", 250, 330, { tone: "reason" })),
      [
        R("A family of interchangeable algorithms, each in its own class behind one interface and chosen at runtime, is the **Strategy** pattern. Each class is a strategy. It is behavioural.", [arrow("a", "ifc"), arrow("b", "ifc")]),
        R("The class that holds a strategy and delegates to it is the **context**. It uses composition (has-a), so the algorithm can be swapped on the same object. Java's Comparator passed to a sort is a real strategy.", [appear("ctx"), arrow("ctx", "ifc", "has-a")], YR("algorithm badlo, class mat badlo = Strategy.")),
      ], { source: `${OST} Part 2; ${G} 3.3` }),
    S("c09-watch", "watchout", "Watch out: one field is not a Singleton",
      st(code("f", "private PaymentStrategy strategy;", 500, 90),
        chip("n1", "one object in a field ≠ Singleton", 500, 220, { tone: "trap", hidden: true }),
        chip("n2", "receives the object ≠ Factory", 500, 320, { tone: "trap", hidden: true }),
        chip("y", "holds + delegates = Strategy", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Students see a class keeping one object in a field and shout Singleton. !!Holding one object is not Singleton!!: anyone can still create many PaymentStrategy objects, and there is no private constructor or getInstance().", [mark("f"), appear("n1")]),
        R("Others shout Factory. But the cart never calls new; it receives the object. ++A field of an interface type plus a call that delegates to it is the Strategy shape.++", [unmark("f"), appear("n2", "y")]),
      ], { source: "Mid-sem Q12 options A and B (the learner picked B)" }),
    S("c09-check", "check", "Check: mid-sem Q12",
      st(lines("q", ["interface Discount { double calculate(double p); }", "Regular: p * 0.9   Premium: p * 0.8", "class Order { private Discount discount;", "Order(Discount discount) {...}", "finalPrice(p) { return discount.calculate(p); } }"], 100, 80)),
      [R("This was a commonly missed mid-sem question. Find the fingerprints you just learned.")],
      { check: {
        prompt: "Mid-sem Q12. Which statement best describes the design used in this code?",
        options: ["Order uses the Factory Pattern because it creates different Discount objects based on the customer's type.", "Order uses the Singleton Pattern because a single Discount object is maintained inside the order.", "Order uses the Strategy Pattern because different discount algorithms can be supplied without changing Order.", "Order uses the Observer Pattern because Order automatically receives updates from different discount implementations."],
        answer: 2,
        why: "Discount is the strategy interface, RegularDiscount and PremiumDiscount are interchangeable algorithms, and Order is the context: it holds one Discount and delegates calculate() to it. A new discount is a new class supplied to Order, with no edit to Order.",
        wrong: { 0: "Order never calls new and never looks at a customer type; it receives a ready Discount in its constructor.", 1: "Holding one object in a field is not Singleton. There is no private constructor or static instance, and many Discount objects can exist. The learner picked this in the mid-sem.", 3: "There is no list of listeners and no notify loop; Order calls its one Discount when asked." },
      }, source: "Mid-sem Q12 (commonly missed)" }),
    S("c09-exam", "exam", "Exam line: Strategy",
      st(code("l1", "different discount / payment / sort methods", 500, 180), code("l2", "context holds interface field, delegates", 500, 280), code("l3", "swap at runtime, removes if-else", 500, 380)),
      [R("[[Strategy: a family of interchangeable algorithms behind one interface, chosen at runtime.]] Cues: different discount, payment, sorting or routing methods; switch behaviour at runtime; remove an if-else on type. It is also the main pattern of the demo coding problem.")],
      { source: "Mid-sem Q12; Guide 3.3; demo coding Discount Processing" }),
  ]);

// ===== c10 · Template Method =====
C("c10", "Template Method",
  "Template Method: a final method in an abstract parent fixes the order of steps; subclasses override only the abstract steps; the parent calls the child.",
  [
    S("c10-why", "why", "Two recipes, the same skeleton",
      st(label("th", "Tea", 270, 70), label("ch", "Coffee", 730, 70),
        code("t1", "boilWater()", 270, 140, { tone: "trap" }), code("t2", "steepTeaBag()", 270, 210), code("t3", "pourInCup()", 270, 280, { tone: "trap" }), code("t4", "addLemon()", 270, 350),
        code("c1", "boilWater()", 730, 140, { tone: "trap" }), code("c2", "brewCoffeeGrounds()", 730, 210), code("c3", "pourInCup()", 730, 280, { tone: "trap" }), code("c4", "addSugarAndMilk()", 730, 350),
        label("dup", "the same two steps written twice", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Making tea and making coffee follow almost the same recipe: boil water, brew, pour into a cup, add something extra.", [trace("t1", "t2", "t3", "t4"), trace("c1", "c2", "c3", "c4")]),
        R("Only brewing and the extra really differ. ++Boiling and pouring are copied in both classes++, and nothing stops one class from doing the steps in a different order.", [appear("dup")]),
      ], { source: `${OST} Part 3 ("The problem it solves")` }),
    S("c10-picture", "picture", "Picture a form with blanks",
      st(code("f1", "1. Name: ________", 500, 120), code("f2", "2. Roll no: printed", 500, 210), code("f3", "3. Answer: ________", 500, 300), code("f4", "4. Signature: printed", 500, 390),
        label("fx", "the order is printed; you fill only the blanks", 500, 490, { tone: "reason", hidden: true })),
      [
        R("Think of an exam answer form. The order of the boxes is printed, and some boxes are already filled for everyone.", [trace("f1", "f2", "f3", "f4")]),
        R("You only fill the blanks. ++You cannot move the boxes around++, and every student's form has the same shape.", [appear("fx"), mark("f1", "f3")]),
      ], { source: "new analogy; Guide 3.8 uses tea vs coffee" }),
    S("c10-build1", "build", "A final skeleton with two blanks",
      st(lines("b", ["abstract class CaffeineBeverage {", "public final void makeBeverage() {", "boilWater(); brew(); pourInCup(); addCondiments(); }", "private void boilWater() {...}", "protected abstract void brew();", "protected abstract void addCondiments(); }", "class Tea extends CaffeineBeverage {...}"], 70, 70, { hiddenFrom: 3 })),
      [
        R("The parent holds the recipe in makeBeverage(). It is ==final==, so no subclass can change the order or skip a step.", [mark("b1")]),
        R("Steps that never change, boilWater() and pourInCup(), are written once in the parent. The two steps that vary are abstract.", [unmark("b1"), appear("b3", "b4", "b5"), mark("b4", "b5")]),
        R("Tea and Coffee extend the parent and fill in only brew() and addCondiments(). ++They inherit the skeleton; they do not write it.++", [unmark("b4", "b5"), appear("b6")]),
      ], { source: `${OST} Part 3, steps 1–2` }),
    S("c10-build2", "build", "Call flow: the parent calls the child",
      st(box("par", "CaffeineBeverage", 230, 80), box("tea", "Tea", 770, 80),
        chip("s1", "boilWater", 230, 200), chip("s2", "brew", 770, 270), chip("s3", "pourInCup", 230, 340), chip("s4", "addCondiments", 770, 410),
        code("o1", "Boiling water", 500, 200, H), code("o2", "Steeping the tea bag", 500, 270, H), code("o3", "Pouring into cup", 500, 340, H), code("o4", "Adding lemon", 500, 410, H)),
      [
        R("main calls tea.makeBeverage(). The parent's final method runs. Step 1, boilWater(), is the parent's own code.", [trace("par", "s1"), appear("o1")]),
        R("Step 2, brew(), is abstract in the parent, so ==the call jumps down to Tea's version==: Steeping the tea bag. Step 3 comes back to the parent: Pouring into cup.", [trace("s2", "s3"), arrow("s1", "s2"), arrow("s2", "s3"), appear("o2", "o3")]),
        R("Step 4 jumps to Tea again: Adding lemon. ++Tea never called a single step itself++; the parent drove the whole order.", [trace("s4"), arrow("s3", "s4"), appear("o4")]),
      ], { source: `${OST} Part 3, steps 3–5 (output: Boiling water / Steeping the tea bag / Pouring into cup / Adding lemon)` }),
    S("c10-name", "name", "Name it: Template Method, Hollywood principle",
      st(box("par", "abstract parent: final template", 500, 110), box("t", "Tea", 300, 300), box("c", "Coffee", 700, 300),
        label("inh", "inheritance, chosen at creation", 500, 400, H),
        label("fam", "behavioural", 500, 520, { tone: "reason" })),
      [
        R("A final method in an abstract parent that fixes the steps, and calls abstract steps that subclasses fill in, is the **Template Method** pattern. makeBeverage() is the template method. It is behavioural.", [arrow("t", "par"), arrow("c", "par"), appear("inh")]),
        R("The parent calls the child, never the other way round. That rule is the **Hollywood principle**: \"don't call us, we'll call you\". Java's HttpServlet works this way: service() calls your doGet().", [], YR("steps ka order parent ka, kuch steps child ke = Template Method.")),
      ], { source: `${OST} Part 3; ${G} 3.8` }),
    S("c10-watch", "watchout", "Watch out: the child does not run the recipe",
      st(code("bad", "class Tea { void prepare() { boilWater(); ... } }", 500, 130, { tone: "trap" }),
        code("bad2", "Tea overrides makeBeverage()", 500, 230, { tone: "trap" }),
        code("good", "Tea overrides only brew(), addCondiments()", 500, 380, H)),
      [
        R("Two common slips. Writing a prepare() in Tea that calls every step itself is the old duplicated design, not the pattern. Trying to override makeBeverage() !!does not even compile!!, because it is final.", [mark("bad", "bad2")]),
        R("In the real pattern ==the subclass overrides only the abstract steps==. The order lives in exactly one place, the parent.", [unmark("bad", "bad2"), appear("good")]),
      ], { source: `${OST} Part 3 ("The subclass never calls the steps itself"); new watch-out, no past question` }),
    S("c10-check", "check", "Check: coffee this time",
      st(code("c", "CaffeineBeverage coffee = new Coffee();", 500, 140), code("m", "coffee.makeBeverage();", 500, 230),
        label("b", "Coffee.brew(): \"Dripping coffee through filter\"", 500, 330), label("a", "Coffee.addCondiments(): \"Adding sugar and milk\"", 500, 390)),
      [R("Run the parent's template step by step, jumping to Coffee only for the abstract steps.")],
      { check: {
        prompt: "With the CaffeineBeverage class from this scene (makeBeverage() is final: boilWater(), brew(), pourInCup(), addCondiments()), what is printed by new Coffee().makeBeverage()?",
        options: ["Dripping coffee through filter, Adding sugar and milk", "Boiling water, Dripping coffee through filter, Pouring into cup, Adding sugar and milk", "Boiling water, Pouring into cup, Dripping coffee through filter, Adding sugar and milk", "A compile error, because Coffee does not override makeBeverage()"],
        answer: 1,
        why: "The final template runs in its fixed order. Steps 1 and 3 are the parent's own code (Boiling water, Pouring into cup); steps 2 and 4 jump to Coffee's overrides (Dripping coffee through filter, Adding sugar and milk). So four lines print in that order.",
        wrong: { 0: "The parent's own steps run too: boiling and pouring are written once in the parent and are still part of the template.", 2: "The order is fixed by makeBeverage(): brew() comes before pourInCup().", 3: "Coffee must not override makeBeverage(); it is final. Coffee only fills the two abstract steps, and that compiles." },
      }, source: "new example (from the Observer, Strategy & Template Method guide, Part 3)" }),
    S("c10-exam", "exam", "Exam line: Template Method",
      st(code("l1", "same steps, same order, details differ", 500, 180), code("l2", "final template calls abstract steps", 500, 280), code("l3", "inheritance; parent calls child", 500, 380)),
      [R("[[Template Method: a fixed skeleton of steps in the parent; children fill in some steps.]] Cues: same steps in the same order with different details, a data parser that opens, parses and closes, a final method calling abstract steps. Remember it uses inheritance, while Strategy uses composition.")],
      { source: `${G} 3.8` }),
  ]);

// ===== c11 · Which pattern? =====
C("c11", "Which pattern? The verb rule and the look-alikes",
  "Underline the verb in the question to pick the pattern; separate look-alikes by composition vs inheritance, same vs different interface, create vs use.",
  [
    S("c11-why", "why", "Three of the nine mid-sem misses",
      st(chip("q10", "Q10 Adapter", 200, 200), chip("q12", "Q12 Strategy", 500, 200), chip("q13", "Q13 Factory", 800, 200),
        label("l10", "picked: creates objects", 200, 280, { tone: "trap", hidden: true }), label("l12", "picked: Singleton", 500, 280, { tone: "trap", hidden: true }), label("l13", "picked: adds behaviour", 800, 280, { tone: "trap", hidden: true }),
        text("rule", "the fix: read for the verb, then check the code", 500, 450, { tone: "reason", hidden: true })),
      [
        R("In the mid-sem, three of the nine misses were \"which pattern?\" questions: Adapter, Strategy and Factory. Each time the learner knew the patterns but picked a look-alike.", [appear("l10", "l12", "l13")]),
        R("The fix is a habit, not more facts. ++First underline the verb in the question; then confirm it with the code's shape.++ Let us collect the verbs and the look-alike pairs.", [appear("rule")]),
      ], { source: "Mid-sem Q10, Q12, Q13 (learner's answers)" }),
    S("c11-build1", "build", "Underline the verb",
      tb("verbs", { hidden: verbRows.map((h) => cell(h, "pattern")) }),
      [
        R("Each pattern has its verb. \"Only one instance\" means Singleton. \"Create objects by a type, hide new\" means Factory.", [appear(cell(verbRows[0], "pattern"), cell(verbRows[1], "pattern"))]),
        R("\"Convert an old or incompatible interface\" means Adapter. \"Group of groups, a tree\" means Composite.", [appear(cell(verbRows[2], "pattern"), cell(verbRows[3], "pattern"))]),
        R("\"Add behaviour on top, wrap\" means Decorator. \"Notify subscribers\" means Observer.", [appear(cell(verbRows[4], "pattern"), cell(verbRows[5], "pattern"))]),
        R("\"Swap an algorithm at runtime\" means Strategy. \"Fixed steps, some overridden\" means Template Method. ==Underline the verb first, then read the options.==", [appear(cell(verbRows[6], "pattern"), cell(verbRows[7], "pattern"))]),
      ], { source: "Practice Bank, LLD 3 box \"Underline the verb in the question\"; Guide p9 elimination rules" }),
    S("c11-build2", "build", "Strategy vs Template Method: the same sorter twice",
      st(label("hs", "Strategy", 250, 60), label("ht", "Template Method", 750, 60),
        box("sorter", "Sorter", 250, 150), box("ss", "«interface» SortStrategy", 250, 300), chip("bs", "Bubble", 150, 440), chip("qs", "Quick", 350, 440),
        box("abs", "AbstractSorter (final sort)", 750, 150), box("bss", "BubbleSortSorter", 750, 300), box("qss", "QuickSortSorter", 750, 440),
        label("ls", "has-a object, swap at runtime", 250, 530, { tone: "reason", hidden: true }), label("lt", "is-a subclass, chosen at creation", 750, 530, { tone: "reason", hidden: true })),
      [
        R("Your instructor solved one problem both ways: sort numbers, with timing code around the sort. On the left, Sorter ==holds a SortStrategy object== and calls it.", [arrow("sorter", "ss", "has-a"), arrow("bs", "ss"), arrow("qs", "ss"), appear("ls")]),
        R("On the right, AbstractSorter has a final sort() that calls an abstract doSort(), and ==each subclass overrides that one step==.", [arrow("bss", "abs"), arrow("qss", "abs"), appear("lt")]),
        R("++Strategy uses composition and can swap the algorithm on the same object while running. Template Method uses inheritance++; to sort differently, you create a different subclass.", []),
      ], { source: "strategy_vs_template_method.pdf (Sorter example)" }),
    S("c11-build3", "build", "Adapter vs Decorator: does the interface change?",
      st(label("ha", "Adapter", 250, 60), label("hd", "Decorator", 750, 60),
        code("a1", "read()", 250, 170), code("a2", "loadImage()", 250, 330), code("d1", "cost()", 750, 170), code("d2", "inner.cost() + 20", 750, 330),
        label("la", "different name: translate", 250, 430, { tone: "reason", hidden: true }), label("ld", "same name: add, then pass on", 750, 430, { tone: "reason", hidden: true })),
      [
        R("Both wrap one object, so they look alike. Compare the method going in with the method going out.", [arrow("a1", "a2"), arrow("d1", "d2")]),
        R("Demo Q11: the app calls read() and the wrapper calls loadImage(). ==A different method name means translation==: Adapter. It adds nothing new.", [appear("la"), mark("a1", "a2")]),
        R("The coffee wrapper is called with cost() and calls cost() inside, adding 20. ++Same interface plus extra behaviour means Decorator++, and decorators can stack.", [unmark("a1", "a2"), appear("ld")]),
      ], { source: "Demo Q11; Guide look-alike table" }),
    S("c11-build4", "build", "Factory, Singleton or Strategy: read the code's shape",
      st(code("f", "return new Card();  // by type", 500, 110), code("s", "private Logger() {}  getInstance()", 500, 280), code("g", "private Discount d;  d.calculate(p)", 500, 450),
        label("lf", "creates and returns → Factory", 500, 170, H), label("ls", "only one ever → Singleton", 500, 340, H), label("lg", "holds and delegates → Strategy", 500, 510, H)),
      [
        R("Mid-sem Q13: the method builds and returns a new object chosen by a type string. ==Creates and returns== means Factory.", [appear("lf"), mark("f")]),
        R("Re-exam Q11: a private constructor, a static instance and getInstance(). Only one object can ever exist: Singleton.", [unmark("f"), appear("ls")]),
        R("Mid-sem Q12: a field of an interface type, received from outside, and a call that delegates to it. ++Holds and delegates++ means Strategy. They often work together: a factory makes the strategy that the context uses.", [appear("lg")]),
      ], { source: "Mid-sem Q12, Q13; re-exam Q11; Guide look-alike table" }),
    S("c11-name", "name", "Name it: the look-alike table",
      tb("pairs", { reason: "Composition (has-a) vs inheritance (is-a) splits most pairs." }),
      [
        R("This table is the guide's look-alike list. Each row names a pair and the one question that separates them. ++Ask: does it create, wrap, translate, notify, or swap?++", [mark(cell("Strategy vs Template", "how to tell them apart"), cell("Adapter vs Decorator", "how to tell them apart"))]),
        R("Most pairs split on composition against inheritance, or on whether the interface changes. A Decorator holds one inner object; a Composite holds many children.", [unmark(cell("Strategy vs Template", "how to tell them apart"), cell("Adapter vs Decorator", "how to tell them apart"))], YR("verb dekho, phir code ka shape dekho.")),
      ], { source: `${G} "Look-alike pairs" table` }),
    S("c11-watch", "watchout", "Watch out: moving is not notifying",
      st(code("q", "\"move a group of groups\"", 500, 90),
        box("w", "observers for movement events", 270, 260, { w: 420, tone: "trap" }), box("r", "common component interface", 730, 260, { w: 420 }),
        label("wl", "nobody subscribes to anything", 280, 330, { tone: "trap", hidden: true }), label("rl", "tree of groups → Composite", 730, 330, { tone: "reason", hidden: true })),
      [
        R("Demo Q12 includes the option \"use observers for movement events\". The word events makes it sound right. !!But nobody subscribes, and nothing must be told about a change.!!", [mark("w"), appear("wl")]),
        R("The verb is \"group shapes, groups inside groups, move them together\": a tree. ++A tree of parts and wholes is Composite++, built on a common component interface.", [unmark("w"), appear("rl")]),
      ], { source: "Demo contest Section 1 Q12 option D" }),
    S("c11-check", "check", "Check: re-exam Q14",
      st(lines("q", ["interface MediaPlayer { void play(String file); }", "class Mp3Player { void playMp3(String f) {...} }", "class Mp3Adapter implements MediaPlayer {", "private Mp3Player mp3 = new Mp3Player();", "public void play(String file) { mp3.playMp3(file); } }"], 100, 80)),
      [R("Compare the method name going in with the one going out.")],
      { check: {
        prompt: "Re-exam Q14. Which design pattern best describes this code?",
        options: ["Decorator — it adds new behavior to Mp3Player at runtime", "Strategy — it swaps playback algorithms dynamically", "Adapter — it lets an incompatible Mp3Player work", "None of these"],
        answer: 2,
        why: "MediaPlayer is the target the client expects, Mp3Player is the adaptee with a different method name, and Mp3Adapter implements the target, holds the adaptee and translates play() into playMp3(). Nothing new is added, so it is an Adapter.",
        wrong: { 0: "A Decorator keeps the same interface on both sides and adds behaviour. Here play() becomes playMp3(): the interface changes and nothing is added.", 1: "There is no family of interchangeable algorithms and no setter to swap one; the class only translates one call.", 3: "The code is a textbook Adapter: target interface, adaptee, and a class that implements one and wraps the other." },
      }, source: "Re-exam Q14 (no instructor key; answer from Guide A.19)" }),
    S("c11-exam", "exam", "Exam line: which pattern?",
      st(code("l1", "1. underline the verb", 500, 180), code("l2", "2. check the code's shape", 500, 280), code("l3", "3. cross out the look-alike", 500, 380)),
      [R("[[Underline the verb, confirm with the code's shape, cross out the look-alike.]] Expect four or five pattern MCQs: an intent definition, a scenario (\"legacy API\", \"group of groups\"), or code to name. Mid-sem Q10, Q12 and Q13 were all this shape.")],
      { source: "Guide LLD 3 exam weight; mid-sem Q10, Q12, Q13" }),
  ]);

// ===== c12 · Strategy + Factory in the coding round =====
C("c12", "Strategy + Factory in the coding round",
  "Demo coding: DiscountStrategy + three classes, DiscountFactory with a throwing default, DiscountProcessor as the context; print the amount or the exact error message.",
  [
    S("c12-why", "why", "The demo's medium coding problem",
      st(box("st", "DiscountStrategy", 250, 120), box("fa", "DiscountFactory", 750, 120), box("pr", "DiscountProcessor", 500, 300),
        code("in", "DISCOUNT 1000 PERCENTAGE  →  900", 500, 460, H)),
      [
        R("The demo paper's coding section had three problems for 30 marks. The medium one was the Discount Processing System, and it uses two patterns you now know: Strategy and Factory.", [arrow("fa", "st", "makes"), arrow("pr", "st", "holds")]),
        R("Input lines look like DISCOUNT 1000 PERCENTAGE. For each line you print the final amount, or the error message. ++Marks are lost on names, the exact message and rounding, not on hard logic.++", [appear("in")]),
      ], { source: "Demo contest Section 2 (Discount Processing System); Coding Guide C.2" }),
    S("c12-build1", "build", "Step 1: the strategy interface and three classes",
      st(lines("s", ["interface DiscountStrategy {", "int applyDiscount(int amount); }", "Percentage: (int) Math.round(amount * 0.90)", "Flat: amount - 100", "None: return amount"], 110, 80, { hiddenFrom: 2 })),
      [
        R("The interface name and method signature are given in the statement. Copy them exactly: DiscountStrategy and int applyDiscount(int amount).", [mark("s0", "s1")]),
        R("PercentageDiscount takes 10% off and rounds: ==Math.round(amount * 0.90)==. FlatDiscount subtracts 100. NoDiscount returns the amount unchanged. Each class implements the interface.", [unmark("s0", "s1"), appear("s2", "s3", "s4"), mark("s2")]),
      ], { source: "Coding Guide C.2 (Java solution)" }),
    S("c12-build2", "build", "Step 2: the factory turns the type string into a strategy",
      st(lines("f", ["static DiscountStrategy getStrategy(String type) {", "switch (type) {", "case \"PERCENTAGE\": return new PercentageDiscount();", "case \"FLAT\": return new FlatDiscount();", "case \"NONE\": return new NoDiscount();", "default: throw new IllegalArgumentException(", "\"Invalid discount type\"); } }"], 70, 70, { hiddenFrom: 2 })),
      [
        R("DiscountFactory has one static method, getStrategy(type). It is a simple factory.", [mark("f0")]),
        R("A switch maps each type string to a new strategy object. Strings must match exactly: PERCENTAGE, FLAT, NONE.", [unmark("f0"), appear("f2", "f3", "f4")]),
        R("The default case ==throws IllegalArgumentException with the message Invalid discount type==. The statement asks for this exact text. ++Never return null here.++", [appear("f5", "f6"), mark("f5", "f6")]),
      ], { source: "Demo statement (\"throw IllegalArgumentException with message Invalid discount type\"); Coding Guide C.2" }),
    S("c12-build3", "build", "Step 3: the context and the main loop",
      st(lines("p", ["class DiscountProcessor {", "private DiscountStrategy strategy;", "void setStrategy(DiscountStrategy s) {...}", "int calculateFinalAmount(int a) {", "return strategy.applyDiscount(a); } }", "try { p.setStrategy(DiscountFactory.getStrategy(t));", "print(p.calculateFinalAmount(amount)); }", "catch (IllegalArgumentException e)", "{ print(e.getMessage()); }"], 50, 62, { hiddenFrom: 5 })),
      [
        R("DiscountProcessor is the context. It holds one DiscountStrategy and delegates calculateFinalAmount() to it.", [mark("p1")]),
        R("In main, each line goes through a try block: ask the factory for the strategy, plug it into the processor, and print the result.", [unmark("p1"), appear("p5", "p6")]),
        R("If the factory throws, the catch prints ==e.getMessage()==, which is exactly Invalid discount type. ++One bad line must not stop the remaining lines.++", [appear("p7", "p8"), mark("p8")]),
      ], { source: "Coding Guide C.2 (main)" }),
    S("c12-build4", "build", "Step 4: run the sample input",
      tb("trace", { hidden: traceHidden }),
      [
        R("1000 PERCENTAGE: the factory returns PercentageDiscount; 1000 × 0.90 = 900.0 rounds to 900.", [appear(cell("1000 PERCENTAGE", "strategy"), cell("1000 PERCENTAGE", "work"), cell("1000 PERCENTAGE", "prints"))]),
        R("500 FLAT: FlatDiscount gives 500 − 100 = 400. 750 NONE: NoDiscount gives 750.", [appear(cell("500 FLAT", "strategy"), cell("500 FLAT", "work"), cell("500 FLAT", "prints"), cell("750 NONE", "strategy"), cell("750 NONE", "work"), cell("750 NONE", "prints"))]),
        R("800 CASH: no case matches, so the factory throws and the catch prints ==Invalid discount type==. These four lines match the expected output exactly.", [appear(cell("800 CASH", "strategy"), cell("800 CASH", "work"), cell("800 CASH", "prints")), tone("trap", cell("800 CASH", "prints"))]),
      ], { source: "Demo statement sample (900 / 400 / 750 / Invalid discount type)" }),
    S("c12-name", "name", "Name it: the Strategy + Factory skeleton",
      st(box("fa", "factory: type → object", 220, 150), box("st", "strategy interface", 780, 150), box("cx", "context: holds + delegates", 500, 330),
        code("same", "Payment · Notification · Shipping · Tax", 500, 480, { tone: "reason", hidden: true })),
      [
        R("This is the classic combo. The factory (creational) turns a type string into a strategy object. The context (behavioural) holds it and calls it. They answer different questions: which object, and how to behave.", [arrow("fa", "st", "creates"), arrow("cx", "st", "has-a")]),
        R("The same skeleton fits payment (CARD, UPI, WALLET), notification, shipping cost or tax. ++Rename the classes and change the one-line formula.++", [appear("same")], YR("factory object banata hai, strategy kaam karti hai.")),
      ], { source: "Coding Guide C.2 (\"Same skeleton fits\"); C.7 Payment Gateway" }),
    S("c12-watch", "watchout", "Watch out: four ways to lose easy marks",
      st(chip("t1", "Math.round returns long → (int)", 500, 110), chip("t2", "\"Invalid discount type\" exactly", 500, 220),
        chip("t3", "\"flat\" is not \"FLAT\"", 500, 330), chip("t4", "default: return null → crash", 500, 440, { tone: "trap" })),
      [
        R("!!Math.round(double) returns a long!!, so it needs an (int) cast to fit int applyDiscount(). The message must be Invalid discount type, letter for letter.", [mark("t1", "t2")]),
        R("The switch compares exact strings, so a lowercase type is invalid unless the statement says to normalise it. And a factory that returns null makes the next call crash instead of printing the message.", [unmark("t1", "t2"), mark("t3", "t4")]),
      ], { source: "Coding Guide C.2; Guide C.1 checklist (compare output character by character)" }),
    S("c12-check", "check", "Check: three new input lines",
      st(code("i1", "DISCOUNT 999 PERCENTAGE", 500, 150), code("i2", "DISCOUNT 50 FLAT", 500, 250), code("i3", "DISCOUNT 300 flat", 500, 350)),
      [R("Run each line through the factory, the strategy and the catch, exactly as the code is written.")],
      { check: {
        prompt: "With the Discount Processing solution shown in this concept (switch on exact strings, Math.round(amount * 0.90), amount - 100, catch prints e.getMessage()), what are the three output lines for the input on the stage?",
        options: ["899, -50, Invalid discount type", "899, 0, 200", "900, -50, 200", "899.1, -50, Invalid discount type"],
        answer: 0,
        why: "999 × 0.90 = 899.1, which rounds to 899. FLAT subtracts 100 with no floor, so 50 gives -50. \"flat\" in lowercase matches no case, so the factory throws and the catch prints Invalid discount type.",
        wrong: { 1: "The code has no floor at 0, and \"flat\" in lowercase does not match the FLAT case; it throws instead.", 2: "899.1 rounds down to 899, not up to 900, and the lowercase type is not treated as FLAT.", 3: "The method returns an int after Math.round and the cast, so no decimals are printed." },
      }, source: "new example (adapted from the demo Discount Processing System)" }),
    S("c12-exam", "exam", "Exam line: the coding round",
      st(code("l1", "copy names and signatures exactly", 500, 160), code("l2", "factory default: throw exact message", 500, 260), code("l3", "context holds the strategy, delegates", 500, 360), code("l4", "test the sample, character by character", 500, 460)),
      [R("[[Strategy + Factory coding: interface + one class per type, a factory with a throwing default, a context that delegates.]] Copy every name from the statement, run the sample by hand, and compare the output character by character. Practise the portal problems linked on the finish screen.")],
      { source: "Demo contest Section 2; Coding Guide C.2, C.7" }),
  ]);

// ===== c13 · Recap =====
C("c13", "Recap and the exam card",
  "Eight patterns: Singleton, Factory (creational); Composite, Decorator, Adapter (structural); Observer, Strategy, Template Method (behavioural).",
  [
    S("c13-recap1", "recap", "Recap: creational and structural",
      st(code("r1", "Singleton: private ctor, static getInstance()", 500, 90), code("r2", "Factory: type → new object, client sees interface", 500, 180),
        code("r3", "Composite: Component → Leaf and Composite", 500, 270), code("r4", "Decorator: same interface, wraps, adds", 500, 360), code("r5", "Adapter: implements target, holds adaptee", 500, 450)),
      [R("Singleton keeps exactly one instance behind a private constructor and getInstance(). A Factory creates objects from a type and hides new; the Factory Method lets subclasses choose. Composite treats a file and a folder alike. Decorator wraps an object with the same interface and adds behaviour. Adapter makes an incompatible interface fit by translating calls.")]),
    S("c13-recap2", "recap", "Recap: behavioural, the verb rule, and where to practise",
      st(code("r1", "Observer: list + loop calling update()", 500, 90), code("r2", "Strategy: context holds interface, delegates", 500, 180),
        code("r3", "Template: final skeleton, abstract steps", 500, 270), code("r4", "underline the verb → pattern", 500, 360), code("r5", "Practice Bank A.18 · A.19 · A.20", 500, 450)),
      [R("Observer notifies every subscriber on a change. Strategy swaps an algorithm object at runtime. Template Method fixes the steps in a final parent method. Underline the verb, then check the code's shape. Practice Bank patterns A.18 (creational), A.19 (structural) and A.20 (behavioural) hold the solved questions. The three PDFs and the portal coding problems are linked on the finish screen.")]),
    S("c13-exam", "exam", "Exam card: what the paper asks",
      st(code("a", "4–5 MCQs: intent, scenario, or code to name", 500, 120), code("b", "missed before: Q10 Adapter, Q12 Strategy, Q13 Factory", 500, 230, H),
        code("c", "coding: Strategy + Factory, exact output", 500, 340, H), code("d", "links: PDFs + portal problems on finish screen", 500, 450, H)),
      [
        R("[[Expect four or five pattern MCQs: an intent line, a scenario, or code to name.]] Know each pattern's verb, family and code fingerprint."),
        R("[[The three mid-sem misses were Adapter, Strategy and Factory: practise exactly those shapes.]] Then the coding round: Strategy + Factory with the exact output.", [appear("b", "c")]),
        R("Open the Practice Bank (A.18–A.20) and the portal problems from the finish screen, and do at least Discount Processing and Payment Gateway.", [appear("d")]),
      ], { source: "Guide LLD 3 exam weight; mid-sem Q10, Q12, Q13; demo coding" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // prior blocks (exempt from the Name-it rule; reminded in plain words where used)
  "class": "A blueprint that defines fields and methods (block 01).",
  "object": "One instance of a class, made with new (block 01).",
  "interface": "A contract listing methods that implementing classes must provide (block 01).",
  "abstract class": "A class that cannot be instantiated and may leave some methods for subclasses (block 01).",
  "inheritance": "An is-a link: a subclass extends a parent and reuses its code (block 01).",
  "composition": "A has-a link: an object holds another object in a field and uses it (block 01).",
  "static": "Belongs to the class itself, not to any one object; there is one copy for the whole program.",
  "thread": "One line of work that runs at the same time as other lines of work in the same program.",
  "OCP": "Open/Closed Principle (block 03): open for extension, closed for modification; add classes instead of editing tested code.",
  // this block
  "design pattern": "A named, reusable solution to a design problem that keeps coming back. An idea, like a recipe, not a library.",
  "Gang of Four": "GoF: the four authors of the 1994 book that named most classic design patterns.",
  "creational": "The pattern family about how objects are created: Singleton and Factory.",
  "structural": "The pattern family about how objects are combined: Composite, Decorator and Adapter.",
  "behavioural": "The pattern family about how objects talk and share work: Observer, Strategy and Template Method.",
  "Singleton": "A creational pattern: a class with exactly one instance and a global access point (private constructor, private static instance, static getInstance()).",
  "lazy initialisation": "Creating the single object only on the first call to getInstance().",
  "eager initialisation": "Creating the single object when the class loads, in a private static final field; simple and thread-safe.",
  "Factory": "A creational pattern: one place creates objects, so the client never writes new and depends only on an interface.",
  "product": "The object a factory creates; the client sees it only through its interface.",
  "Simple Factory": "One class with one (often static) method and a switch that returns the right object for a type string.",
  "Factory Method": "GoF pattern: a parent declares an abstract create method and uses the product; subclasses decide which class to instantiate.",
  "Composite": "A structural pattern: a single item and a group share one interface, so groups can hold items and groups and be treated alike.",
  "component": "In Composite, the shared interface that leaves and composites implement (e.g. FileSystemItem, Employee, Shape).",
  "leaf": "In Composite, a single item with no children that does the real work (e.g. File, Developer, Circle).",
  "Adapter": "A structural pattern: a class that implements the interface the client expects, holds the old object, and translates each call.",
  "adaptee": "In Adapter, the existing class with the incompatible interface that is wrapped (e.g. LegacySMS, MicroUsbCable).",
  "Decorator": "A structural pattern: a wrapper that is-a and has-a the same interface, adds behaviour and delegates; wrappers stack at runtime.",
  "Observer": "A behavioural pattern: a subject keeps a list of observers and calls update() on each when it changes. Also each listener in that list.",
  "subject": "In Observer, the object being watched: it keeps the list and notifies everyone.",
  "Strategy": "A behavioural pattern: interchangeable algorithms behind one interface; a context holds one and delegates, swappable at runtime.",
  "context": "In Strategy, the class that holds a strategy object and delegates the work to it (e.g. ShoppingCart, DiscountProcessor).",
  "Template Method": "A behavioural pattern: a final method in an abstract parent fixes the order of steps; subclasses fill in the abstract steps.",
  "Hollywood principle": "\"Don't call us, we'll call you\": in Template Method the parent calls the child's steps, never the other way round.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
  ...[
    ["Discount Processing System: SDSE Mid-Semester Re-examination for Practice | Coding, Q3", "wuut1fjna8ht", 3],
    ["Payment Processing System & Gateway: SDSE Mid-Semester Examination | Coding, Q3", "lp8pgp5vn4i5", 3],
    ["Real-time System Alerts: System Design Milestone Contest - Coding, Q3", "xt1ewqov9srq", 3],
    ["Singleton & Factory Pattern – Theme Manager: Design Patterns, Singleton, Factory - Post Class, Q1", "ueb16zouqze5", 1],
    ["Graphic System with Composite Pattern: Composite Design Pattern, Adapter - In Class, Q1", "77q6lo3btqac", 1],
    ["Temperature Adapter for Weather APIs: Composite Design Pattern, Adapter - In Class, Q2", "77q6lo3btqac", 2],
  ].map(([label, hash, q]) => ({ label, href: `https://my.newtonschool.co/course/te5l6ruv5mv7/assignment/${hash}`, note: `Open the assignment, scroll to Q${q}, click Attempt Now (login needed)` })),
];

const walk = { version: 2, title: "Design patterns", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
