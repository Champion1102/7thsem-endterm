// Generates walk.json for System Design block 02: UML, class, sequence and ER diagrams
// (walkthrough v2, research/walkthrough-v2/spec.md §7 and research/system-design/walk-brief.md).
// Edit this file, then run:  node lessons/sd-02-uml-er/build_walk.mjs
// and check with:            node lessons/sd-02-uml-er/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// The engine's `arrow` move draws only a solid line with a filled head, so UML and Chen
// connectors are drawn as text glyph strings that appear on the stage:
//   ━━━▷ solid + hollow triangle (extends)   ┄┄┄▷ dashed + hollow triangle (implements)
//   ◆━━━ filled diamond (composition)         ◇━━━ hollow diamond (aggregation)
//   ━━━━ plain line (association)             ┄┄┄> dashed open arrow (dependency)
//   ━━━▶ sync message   ━━━> async message    <┄┄┄ return message   ↻ self message
//   ┆ lifeline segment  ┃ activation bar segment
//   Chen: [ X ] entity box, ⟦ X ⟧ weak entity, ◇ R ◇ relationship, ◈ R ◈ identifying,
//   ( a ) attribute, (( a )) multivalued, (┄ a ┄) derived, ═══ total participation.
// No lesson.js and no film: no legacyStep.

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
const appear = (...ids) => ({ do: "appear", ids: ids.flat() });
const hide = (...ids) => ({ do: "hide", ids: ids.flat() });
const dim = (...ids) => ({ do: "dim", ids: ids.flat() });
const mark = (...ids) => ({ do: "mark", ids: ids.flat() });
const unmark = (...ids) => ({ do: "unmark", ids: ids.flat() });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });

const YR = (s) => "Yaad rakho: " + s;
const U = (s) => Array.from(s).map((c) => c + "̲").join(""); // underlined (static / primary key)

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cellsOf = (name, ...heads) => tables[name].rows.filter((r) => !heads.length || heads.includes(r.head)).flatMap((r) => tables[name].cols.map((c) => `${r.head}:${c}`));

T("vis", ["meaning"], [
  ["+", "public: everyone"],
  ["-", "private: this class only"],
  ["#", "protected: + subclasses"],
  ["~", "package (default)"],
  ["underlined", "static member"],
  ["«abstract» / italic", "abstract class"],
  ["«interface»", "interface"],
], { corner: "mark" });
T("rels", ["line", "means"], [
  ["generalization", "━━━▷ solid, hollow △", "extends a class"],
  ["realization", "┄┄┄▷ dashed, hollow △", "implements"],
  ["composition", "◆━━━ filled ◆", "part dies too"],
  ["aggregation", "◇━━━ hollow ◇", "part survives"],
  ["association", "━━━━ plain", "knows about"],
  ["dependency", "┄┄┄> dashed arrow", "uses briefly"],
]);
T("mult", ["read it as"], [
  ["1", "exactly one"],
  ["0..1", "zero or one"],
  ["* or 0..*", "zero or more"],
  ["1..*", "one or more"],
], { corner: "label" });
T("msgs", ["drawn as", "caller"], [
  ["synchronous", "━━━▶ filled head", "waits"],
  ["asynchronous", "━━━> open head", "carries on"],
  ["return", "<┄┄┄ dashed", "gets reply"],
  ["self", "↻ loop", "calls itself"],
], { corner: "message" });
T("frag", ["means", "code"], [
  ["alt", "one of two paths", "if / else"],
  ["opt", "runs or is skipped", "if"],
  ["loop", "repeats", "for / while"],
  ["X at the end", "object destroyed", "delete"],
], { corner: "frame" });
T("chen", ["drawn"], [
  ["entity", "rectangle  [ ]"],
  ["weak entity", "double rectangle  ⟦ ⟧"],
  ["relationship", "diamond  ◇"],
  ["identifying rel.", "double diamond  ◈"],
  ["attribute", "ellipse  ( )"],
  ["primary key", "underlined name"],
  ["partial key", "dashed underline"],
  ["multivalued", "double ellipse  (( ))"],
  ["derived", "dashed ellipse  (┄ ┄)"],
], { corner: "shape" });
// ER → tables: the guide's event-booking example (Guide 1.12, Lab 7).
T("schema", ["PK", "other columns", "FK"], [
  ["Attendee", "attendeeId", "first_name,\nlast_name, dob", "—"],
  ["Phone", "attendeeId,\nphone", "—", "attendeeId"],
  ["Venue", "venueId", "name, city", "—"],
  ["Event", "eventId", "title, date", "venueId"],
  ["Booking", "attendeeId,\neventId", "bookingDate,\nnumTickets", "attendeeId,\neventId"],
  ["Seat", "venueId,\nseatNo", "row", "venueId"],
], { corner: "table" });
T("rules", ["becomes"], [
  ["strong entity", "own table, key = PK"],
  ["composite attr.", "split into columns"],
  ["derived attr.", "not stored"],
  ["multivalued attr.", "own table, PK = both"],
  ["1:N", "FK on the N side"],
  ["M:N", "junction table"],
  ["weak entity", "PK = owner key + partial"],
], { corner: "ER part" });
T("which", ["diagram"], [
  ["what data to store?", "ER diagram"],
  ["classes, methods, inheritance?", "class diagram"],
  ["exact order of calls?", "sequence diagram"],
  ["which roles use which features?", "use case diagram"],
], { corner: "the question" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const G = "Guide";

// two class boxes joined by a connector glyph string, all on one row
const pair = (p, left, conn, right, y, o = {}) => [
  box(`${p}L`, left, 170, y, { w: 220, ...(o.l ?? {}) }),
  text(`${p}c`, conn, 500, y, o.c ?? H),
  box(`${p}R`, right, 830, y, { w: 220, ...(o.r ?? {}) }),
];

// a sequence-diagram stage: participant boxes on top, lifelines as columns of ┆ segments
const LIFE_Y = Array.from({ length: 16 }, (_, i) => 120 + 30 * i); // 120 … 570
const lifeIds = (p, from = 120, to = 570) => LIFE_Y.filter((y) => y >= from && y <= to).map((y) => `${p}-${y}`);
const seqParts = (parts, o = {}) => parts.flatMap(([p, name, x]) => [
  box(p, name, x, 60, { w: 190, ...(o.boxes ?? {}) }),
  ...LIFE_Y.filter((y) => y <= (o.to ?? 570)).map((y) => label(`${p}-${y}`, "┆", x, y, o.lines ?? {})),
]);
const activate = (p, from, to) => lifeIds(p, from, to).flatMap((id) => [set(id, "┃")]).concat([tone("look", lifeIds(p, from, to))]);

// ===== c01 · The class box =====
C("c01", "The class box: compartments and visibility",
  "A class box has three compartments, top to bottom: name → attributes → methods. + public, - private, # protected, ~ package; underlined = static; italic or «abstract» = abstract; «interface» = interface.",
  [
    S("c01-why", "why", "A plan before the code",
      st(text("t1", "Shape has an id, a colour, can give its area ...", 500, 110),
        text("t2", "... and only Shape may change the id, but children ...", 500, 160),
        box("bx", "Shape", 500, 330, { w: 300, hidden: true }),
        code("bx1", "- id : int", 500, 396, { w: 300, hidden: true }),
        code("bx2", "+ area() : double", 500, 450, { w: 340, hidden: true })),
      [
        R("Before a team writes a big program, it plans the classes. This planning stage is called LLD (Low-Level Design): the classes, their data, their methods and how they connect. Written as sentences, the plan quickly becomes a mess.", []),
        R("So designers draw it instead. Every class becomes one small box, drawn the same way by everyone. ++A reader in another team, or an examiner, can read your plan in seconds++. Let us build one box.", [dim("t1", "t2"), appear("bx", "bx1", "bx2")]),
      ], { source: `${G} 1.8; p1 intro (LLD = Low-Level Design)` }),
    S("c01-build", "build", "Build the Shape box, part by part",
      st(box("nm", "«abstract» Shape", 330, 110, { w: 420 }),
        code("a1", "- id : int", 330, 180, { w: 420, hidden: true }),
        code("a2", "# color : String", 330, 232, { w: 420, hidden: true }),
        code("m1", "+ area() : double", 330, 304, { w: 420, hidden: true }),
        code("m2", "+ " + U("count()") + " : int", 330, 356, { w: 420, hidden: true }),
        label("lnm", "1. the name", 760, 110), label("la", "2. the data", 760, 206, H), label("lm", "3. the actions", 760, 330, H),
        label("lsym", "- private · # protected · + public", 500, 450, { tone: "look", hidden: true }),
        label("lst", "underlined = one copy for the whole class", 500, 500, { tone: "reason", hidden: true })),
      [
        R("The top part holds only the ==class name==. Shape is abstract, so the name carries «abstract» (or is written in italics).", [mark("nm")]),
        R("The middle part lists the data, one line each, as name : type: `id` is an int, `color` a String.", [unmark("nm"), appear("a1", "a2", "la")]),
        R("The bottom part lists the methods with return types. `count()` is underlined: it is static, so ++one copy is shared by the whole class++.", [appear("m1", "m2", "lm", "lst")]),
        R("Now the first character of each line. Minus: only Shape can touch `id`. Hash: subclasses may use `color` too. Plus: anyone may call `area()`.", [appear("lsym"), mark("a1", "a2", "m1")]),
      ], { source: `${G} 1.8 (the Shape box)` }),
    S("c01-name", "name", "Name it: UML, class diagram, compartment, visibility",
      tb("vis", { hidden: cellsOf("vis") }),
      [
        R("These drawing rules come from **UML** (Unified Modeling Language), the standard picture language of software design. A drawing of classes and their links is a **class diagram**.", []),
        R("Each of the three stacked parts is a **compartment**: name, then attributes, then methods. The symbol before a member is its **visibility**, the UML spelling of Java's access modifiers.", [appear(cellsOf("vis", "+", "-", "#", "~"))]),
        R("Three more marks: underlined means static, «abstract» or italics means an abstract class, «interface» means an interface.", [appear(cellsOf("vis", "underlined", "«abstract» / italic", "«interface»"))], YR("upar naam, beech mein data, neeche methods.")),
      ], { source: `${G} 1.8 visibility table; A.11` }),
    S("c01-watch", "watchout", "Watch out: symbols are not lines or types",
      st(box("v", "Vehicle", 500, 90, { w: 300 }), code("v1", "-name: string", 500, 160, { w: 300 }),
        box("c", "Car", 250, 300, { w: 260 }), code("c1", "+model: string", 250, 370, { w: 300 }),
        box("b", "Bike", 750, 300, { w: 260 }), code("b1", "#cc: number", 750, 370, { w: 300 }),
        text("wrong", "✗ relationships · ✗ data types · ✗ counts", 500, 470, { tone: "trap", hidden: true }),
        text("right", "✓ visibility: who may use the member", 500, 530, { tone: "reason", hidden: true })),
      [
        R("The Milestone quiz showed these three boxes and asked what `+`, `-` and `#` mean. !!Three options tempt you!!: kinds of links between classes, data types, or how many objects.", [mark("v1", "c1", "b1"), appear("wrong")]),
        R("Read the line again. The type is already written after the colon. Links are drawn as lines between boxes, never inside them. The symbol in front is only ++who may use the member++. Also: «interface» marks an interface, but italics or «abstract» mark an abstract class.", [appear("right")]),
      ], { source: "Portal: System Design Milestone Q14; UML class revision Q5" }),
    S("c01-check", "check", "Check: the three compartments",
      st(box("q", "?", 500, 120, { w: 300 }), code("q1", "?", 500, 190, { w: 300 }), code("q2", "?", 500, 250, { w: 300 })),
      [R("This is a real portal revision question. Picture the Shape box from top to bottom.")],
      { check: {
        prompt: "A UML class box is divided into three compartments, top to bottom. What does each compartment hold, in order?",
        options: ["Methods → attributes → class name", "Class name → attributes → methods", "Class name → methods → attributes", "Attributes → class name → methods"],
        answer: 1,
        why: "The name sits on top so you can find the class. The attributes (data, name : type) come next, and the methods (with return types) sit at the bottom. The Shape box had «abstract» Shape, then id and color, then area() and count().",
        wrong: { 0: "This is the box upside down. The class name is always in the top compartment.", 2: "Methods and attributes are swapped. Data comes before behaviour, as in a Java class body.", 3: "The class name is never in the middle; it heads the box." },
      }, source: "Portal: Data Modeling / UML class diagram revision Q2" }),
    S("c01-exam", "exam", "Exam line: reading a class box",
      st(code("e1", "name → attributes → methods", 500, 150), code("e2", "+ public  - private  # protected", 500, 250, H), code("e3", "~ package   underline = static", 500, 350, H)),
      [
        R("[[MCQs show a class box and ask about its parts or symbols.]] Say the order out loud: name, attributes, methods.", []),
        R("Then the four visibility marks. The Milestone quiz asked exactly this; the trap options were relationships, data types and counts.", [appear("e2")]),
        R("Last, the special marks: underline for static, italics or «abstract» for an abstract class, «interface» for an interface.", [appear("e3")]),
      ], { source: "Pattern A.11" }),
  ]);

// ===== c02 · Is-a lines =====
C("c02", "Is-a lines: generalization and realization",
  "A hollow triangle always points at the parent. Solid line + hollow triangle = extends a class (generalization); dashed line + hollow triangle = implements an interface (realization).",
  [
    S("c02-why", "why", "Boxes alone do not show the family",
      st(box("a", "Animal", 500, 120, { w: 220 }), box("d", "Dog", 250, 330, { w: 220 }), box("c", "Cat", 750, 330, { w: 220 }),
        text("q", "Dog is an Animal. How do we draw that?", 500, 480, { tone: "look", hidden: true })),
      [
        R("Three boxes sit on the stage. You know from block 01 that `Dog extends Animal` and `Cat extends Animal`. The boxes alone do not say that.", []),
        R("A diagram needs lines between boxes, and each kind of line must mean exactly one thing. ==The first family of lines says \"is a kind of\"==. It comes in two styles, solid and dashed.", [appear("q")]),
      ], { source: `${G} 1.9` }),
    S("c02-build", "build", "Draw the triangle at the parent",
      st(pair("p", "Dog", "━━━━━━━━━━━━━━━━━━━▷", "Animal", 130),
        pair("q", "Cat", "━━━━━━━━━━━━━━━━━━━▷", "Animal", 230, { r: { hidden: true } }),
        pair("r", "UPI", "┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄▷", "«interface» Payment", 380, { l: { hidden: true }, r: { hidden: true, w: 300 } }),
        label("lp", "triangle touches the parent", 830, 180, { tone: "reason", hidden: true }),
        label("lr", "dashed: a promise, not a parent", 500, 440, { tone: "look", hidden: true })),
      [
        R("Dog extends Animal. Draw a solid line from Dog to Animal, and end it with a hollow triangle. ++The triangle touches the parent++, so the arrow points up the family tree.", [appear("pc", "lp"), mark("pR")]),
        R("Cat also extends Animal. Same solid line, same hollow triangle at Animal. In a real diagram both lines usually join and share one triangle.", [unmark("pR"), appear("qR", "qc")]),
        R("Now UPI `implements Payment`, an interface. The line becomes ==dashed==, still with a hollow triangle at Payment. Dashed means \"promises to do what Payment says\", not \"inherits code\".", [appear("rL", "rR", "rc", "lr")]),
      ], { source: `${G} 1.9 (Dog → Animal, UPI ⇢ Payment)` }),
    S("c02-name", "name", "Name it: generalization and realization",
      st(text("g1", "solid ━━━▷", 230, 160, H), box("g2", "extends a class", 640, 160, { w: 330, hidden: true }),
        text("r1", "dashed ┄┄┄▷", 230, 300, H), box("r2", "implements an interface", 640, 300, { w: 330, hidden: true }),
        text("both", "both: hollow triangle at the parent", 500, 440, { tone: "reason", hidden: true })),
      [
        R("A solid line with a hollow triangle is called **generalization**: the parent is the general class, the child is a special kind of it. It is UML's picture of inheritance (is-a).", [appear("g1", "g2")]),
        R("A dashed line with a hollow triangle is called **realization**: the class realizes, or carries out, an interface's promise. Java says `implements`.", [appear("r1", "r2")]),
        R("Both put the triangle at the parent end.", [appear("both")], YR("triangle hamesha parent ki taraf. Seedhi line = extends, dashed line = implements.")),
      ], { source: `${G} 1.9; A.10` }),
    S("c02-watch", "watchout", "Watch out: a triangle is never has-a",
      st(box("v", "Vehicle", 500, 100, { w: 240 }), text("t", "△", 500, 170), box("c", "Car", 300, 300, { w: 200 }), box("b", "Bike", 700, 300, { w: 200 }),
        text("bad", "✗ Car has-a Vehicle", 300, 430, { tone: "trap", hidden: true }), text("good", "✓ Car is-a Vehicle", 700, 430, { tone: "reason", hidden: true }),
        text("bad2", "✗ dashed △ for extends", 300, 500, { tone: "trap", hidden: true }), text("good2", "✓ solid △ for extends", 700, 500, { tone: "reason", hidden: true })),
      [
        R("The Milestone quiz drew Car and Bike with solid lines meeting at one hollow triangle under Vehicle. !!One option read it as \"Car has-a Vehicle\"!!. A triangle never means has-a. It means is-a.", [appear("bad", "good"), mark("t")]),
        R("The second trap is the line style. The revision quiz offered \"dashed line with a hollow triangle\" for two classes that extend Order. Dashed is for interfaces only. ++Extending a class is always solid++.", [unmark("t"), appear("bad2", "good2")]),
      ], { source: "Portal: System Design Milestone Q2; UML class revision Q1" }),
    S("c02-check", "check", "Check: two kinds of Order",
      st(box("o", "Order", 500, 110, { w: 220 }), box("d", "DeliveryOrder", 260, 330, { w: 260 }), box("p", "PickupOrder", 740, 330, { w: 260 })),
      [R("A real portal revision question. Both classes extend a class, not an interface.")],
      { check: {
        prompt: "DeliveryOrder and PickupOrder both extend Order. Which notation correctly shows this?",
        options: ["Dashed line with a hollow triangle pointing to Order", "Solid line with a filled diamond at Order", "Solid line with a hollow triangle pointing to Order", "Dashed open arrow pointing to Order"],
        answer: 2,
        why: "\"Extends\" a class is generalization: a solid line from each child with a hollow triangle touching the parent, Order. Dashed lines with a triangle are only for implementing an interface.",
        wrong: { 0: "A dashed line with a hollow triangle is realization: implementing an interface. Order is a class being extended.", 1: "A filled diamond means a whole that owns parts which die with it. It is a has-a line, not is-a.", 3: "A dashed open arrow means a short-lived use of another class, not inheritance." },
      }, source: "Portal: Data Modeling / UML class diagram revision Q1" }),
    S("c02-exam", "exam", "Exam line: which triangle",
      st(code("e1", "━━━▷  extends (is-a)", 500, 200), code("e2", "┄┄┄▷  implements", 500, 300, H)),
      [
        R("[[Solid line plus hollow triangle at the parent means extends.]] A diagram with Car and Bike pointing at Vehicle reads \"Car is a Vehicle, Bike is a Vehicle\".", []),
        R("[[Dashed line plus hollow triangle means implements an interface.]] Check the line style first, then which end has the triangle.", [appear("e2")]),
      ], { source: "Pattern A.10" }),
  ]);

// ===== c03 · Has-a lines =====
C("c03", "Has-a lines: aggregation and composition",
  "The diamond sits at the whole (owner), never at the part. Filled diamond = composition: the part dies with the whole (House–Room). Hollow diamond = aggregation: the part survives (Department–Professor, Restaurant–Driver).",
  [
    S("c03-why", "why", "Has-a comes in two strengths",
      st(box("h", "House", 250, 150, { w: 200 }), box("r", "Room", 250, 300, { w: 200 }),
        box("t", "Team", 750, 150, { w: 200 }), box("p", "Player", 750, 300, { w: 200 }),
        text("q", "If the whole goes, does the part go too?", 500, 460, { tone: "look", hidden: true })),
      [
        R("A House has Rooms. A Team has Players. Both are has-a: the whole keeps the parts as fields. But they are not the same kind of having.", []),
        R("Knock the house down and its rooms are gone. Break up the team and the players still exist; they join other teams. ++A diagram must show which kind you mean++, because the code that deletes things depends on it.", [appear("q")]),
      ], { source: `${G} 1.9` }),
    S("c03-picture", "picture", "Picture it: a building and a club",
      st(text("a1", "A flat in a building", 280, 160), text("a2", "building demolished → flat gone", 280, 230, { tone: "trap", hidden: true }),
        text("b1", "A member of a club", 720, 160), text("b2", "club closes → person still alive", 720, 230, { tone: "reason", hidden: true })),
      [
        R("Think of a flat inside a building. The flat has no life of its own. ==Demolish the building and the flat is gone with it==.", [appear("a2")]),
        R("Now think of a member of a cricket club. The club lists its members, but if the club closes, the people go home and join another club. One link is a strong ownership, the other a loose grouping.", [appear("b2")]),
      ]),
    S("c03-build", "build", "Delete the whole, watch the part",
      st(pair("h", "House", "◆━━━━━━━━━━━━━━━━━━━", "Room", 150),
        pair("t", "Team", "◇━━━━━━━━━━━━━━━━━━━", "Player", 330),
        label("hl", "Room dies with House", 830, 210, { tone: "trap", hidden: true }),
        label("tl", "Player lives on", 830, 390, { tone: "reason", hidden: true }),
        label("side", "the diamond sits at the whole", 300, 480, { tone: "look", hidden: true })),
      [
        R("Draw a line from House to Room and put a ==filled diamond== on the House end. The filled diamond says: House owns its Rooms completely.", [appear("hc")]),
        R("Delete the House. The Room goes too. A Room cannot exist outside its House.", [dim("hL"), dim("hR"), appear("hl")]),
        R("Now Team to Player, with a ==hollow diamond== on the Team end. Delete the Team: ++the Player stays++, free to join another team.", [appear("tc"), dim("tL"), appear("tl")]),
        R("In both lines the diamond is drawn at the whole, never at the part.", [appear("side"), mark("hc", "tc")]),
      ], { source: `${G} 1.9 (House ◆— Room, Dept ◇— Professor)` }),
    S("c03-name", "name", "Name it: composition and aggregation",
      st(code("c1", "◆━━━", 180, 160, H), box("c2", "composition: part dies with whole", 600, 160, { w: 460, hidden: true }),
        code("a1", "◇━━━", 180, 300, H), box("a2", "aggregation: part survives", 600, 300, { w: 460, hidden: true }),
        text("ex", "House–Room · Order–OrderLine  |  Dept–Professor · Playlist–Song", 500, 450, { hidden: true })),
      [
        R("The filled diamond is **composition**: strong has-a, and the part's life ends with the whole. In block 01 the word meant any has-a field; in UML it means only this strong kind.", [appear("c1", "c2")]),
        R("The hollow diamond is **aggregation**: weak has-a. The whole groups the parts, but does not control their life.", [appear("a1", "a2")], YR("bhara diamond = saath marta hai, khaali diamond = alag jee sakta hai. Diamond hamesha owner ki taraf.")),
        R("Composition examples: House–Room, Order–OrderLine, Cart–CartItem, Hotel–Room. Aggregation examples: Department–Professor, Team–Player, Playlist–Song, College–Students.", [appear("ex")]),
      ], { source: `${G} 1.9 decision order` }),
    S("c03-watch", "watchout", "Watch out: read the fill and the end",
      st(pair("g", "Order", "◇━━━━━━━━━━━━━━━━━━━", "Product", 130),
        text("w1", "✗ Order cannot exist without Product", 500, 260, { tone: "trap", hidden: true }),
        text("w2", "✗ Product has-a Order", 500, 330, { tone: "trap", hidden: true }),
        text("ok", "✓ Order has-a Product; Product survives", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Contest 1 drew Order and Product with a hollow diamond on the Order end. !!One option said Order cannot exist without Product!!: that is strong ownership, a filled diamond. The fill here is hollow.", [appear("w1")]),
        R("Another trap reads the line backwards. The diamond sits at the whole, so ++Order is the whole++: Order has-a Product, and a Product lives on after the order is deleted.", [appear("w2", "ok")]),
      ], { source: "SDSE Contest 1 Q4; Re-exam Q13 (University ◇── Department)" }),
    S("c03-check", "check", "Check: Department and Professor",
      st(box("d", "Department", 250, 250, { w: 240 }), text("q", "?", 500, 250), box("p", "Professor", 750, 250, { w: 240 })),
      [R("This is the demo end-sem paper's own question. Ask: does the part survive?")],
      { check: {
        prompt: "A university has a Department class and a Professor class. A professor can exist independently of a department and may move from one department to another. A department can have multiple professors. Which UML relationship best represents this scenario?",
        options: ["Composition", "Aggregation", "Inheritance", "Realization"],
        answer: 1,
        why: "A department groups professors but does not control their life: a professor can move or outlive the department. A has-a link where the part survives is aggregation, drawn with a hollow diamond at Department.",
        wrong: { 0: "Composition would mean the professor dies with the department. The question says the professor exists independently.", 2: "Inheritance needs \"is a kind of\". A Professor is not a kind of Department.", 3: "Realization is a class implementing an interface. Neither class here is an interface." },
      }, source: "Demo Q5" }),
    S("c03-exam", "exam", "Exam line: diamonds",
      st(code("e1", "◆ filled = dies with the whole", 500, 200), code("e2", "◇ hollow = survives", 500, 300, H), code("e3", "diamond at the whole", 500, 400, H)),
      [
        R("[[Ask: if the whole is deleted, does the part die too? Yes means a filled diamond; no means a hollow one.]]", []),
        R("[[The diamond always sits at the whole.]] Mid-sem Q3, demo Q5, re-exam Q13 and Contest 1 Q3–Q4 all test this one rule.", [appear("e2", "e3")]),
      ], { source: "Pattern A.10" }),
  ]);

// ===== c04 · Association, dependency and the decision order =====
C("c04", "Association, dependency and the decision order",
  "Plain line = association (knows about, Teacher–Student, Student–Course many-to-many). Dashed open arrow = dependency (uses briefly: a parameter or local variable). Decide in order: is-a → implements → has-a (dies? composition : aggregation) → uses briefly → knows.",
  [
    S("c04-why", "why", "Not every link is ownership",
      st(box("t", "Teacher", 250, 150, { w: 220 }), box("s", "Student", 750, 150, { w: 220 }),
        box("p", "Printer", 250, 350, { w: 220 }), box("d", "Document", 750, 350, { w: 220 }),
        text("q1", "neither owns the other", 500, 230, { tone: "look", hidden: true }), text("q2", "used for one job, then forgotten", 500, 430, { tone: "look", hidden: true })),
      [
        R("A Teacher knows her Students, and a Student knows his Teachers. ==Neither owns the other==. Deleting one does not touch the other at all.", [appear("q1")]),
        R("A Printer prints a Document. It gets the document for one `print()` call and then forgets it. It does not even keep it in a field. ++We need two more lines for these weaker links++.", [appear("q2")]),
      ], { source: `${G} 1.9` }),
    S("c04-build", "build", "A plain line and a dashed arrow",
      st(pair("a", "Teacher", "━━━━━━━━━━━━━━━━━━━━", "Student", 130),
        pair("d", "Printer", "┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄>", "Document", 300),
        code("sig", "void print(Document doc) { ... }", 500, 400, H),
        label("dl", "only a parameter: no field", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Teacher and Student: draw a ==plain solid line==, no diamond and no triangle. It just says the two classes know about each other. An arrowhead may show who knows whom.", [appear("ac")]),
        R("Printer and Document: look at the code. Document appears ++only as a parameter++ of `print()`. It is never stored.", [appear("sig", "dl")]),
        R("So draw a ==dashed line with an open arrowhead== from Printer to Document. Dashed means \"uses for a moment\". If Document changes, Printer might need to change too, but Printer keeps nothing.", [appear("dc")]),
      ], { source: `${G} 1.9 (Teacher — Student, Dog ⇢ Leash)` }),
    S("c04-name", "name", "Name it: association, dependency, the ladder",
      tb("rels", { hidden: cellsOf("rels", "generalization", "realization", "composition", "aggregation", "association", "dependency") }),
      [
        R("The plain line is an **association**: two classes know each other, no ownership. The dashed open arrow is a **dependency**: brief use, as a parameter or local variable.", [appear(cellsOf("rels", "association", "dependency"))]),
        R("That makes six lines. To choose, ask in order and stop at the first yes. Is it a kind of? Does it implement?", [appear(cellsOf("rels", "generalization", "realization"))]),
        R("Does it keep the other as a field? Then: dies with the whole, filled diamond; survives, hollow. Used inside one method only: dependency. Otherwise: association.", [appear(cellsOf("rels", "composition", "aggregation"))], YR("is-a, implements, has-a, uses, warna association.")),
      ], { source: `${G} 1.9 "Choosing the relationship"` }),
    S("c04-watch", "watchout", "Watch out: Student–Course is not aggregation",
      st(pair("w", "Student", "◇━━━━━━━━━━━━━━━━━━━", "Course", 150, { c: { tone: "trap" } }),
        pair("g", "Student", "━━━━━━━━━━━━━━━━━━━━", "Course", 330, { l: { hidden: true }, r: { hidden: true } }),
        label("wl", "✗ neither is the whole", 500, 205, { tone: "trap" }),
        label("gl", "✓ many-to-many, plain line", 500, 385, { tone: "reason", hidden: true }),
        pair("u", "OrderProcessor", "┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄>", "PaymentGateway", 490, { l: { hidden: true, w: 260 }, r: { hidden: true, w: 260 } })),
      [
        R("A student takes many courses; a course has many students. !!It is tempting to draw a diamond!!, but which side is the whole? Neither. Many students, many courses, nobody owns anybody: a plain association.", [appear("gL", "gR", "gc", "gl")]),
        R("The revision quiz asked about an OrderProcessor that uses a PaymentGateway ++only for one transaction, keeping no reference++. No field means no diamond and no plain line: a dashed arrow.", [appear("uL", "uR", "uc")]),
      ], { source: `${G} 1.9 traps; UML class revision Q3` }),
    S("c04-check", "check", "Check: Restaurant and Drivers",
      st(box("r", "Restaurant", 250, 250, { w: 240 }), text("q", "?", 500, 250), box("d", "Driver", 750, 250, { w: 240 })),
      [R("A real mid-sem question. Walk the ladder: kind of? implements? keeps them? do they die?")],
      { check: {
        prompt: "A Restaurant has Drivers. If a restaurant shuts down, the drivers still exist in the platform's overall fleet. Which relationship is this, and where does the diamond sit?",
        options: ["Composition — filled diamond on the Driver side", "Aggregation — hollow diamond on the Restaurant side", "Dependency — dashed arrow from Restaurant to Driver", "Association — plain solid line, no diamond"],
        answer: 1,
        why: "Restaurant has Drivers (has-a), and the drivers survive the restaurant, so it is aggregation. The hollow diamond goes at the whole, Restaurant. The ladder stops at \"keeps them, they survive\".",
        wrong: { 0: "Wrong twice: a filled diamond means the drivers die with the restaurant, and the diamond never sits on the part's side.", 2: "Dependency is a brief use inside one method. A restaurant keeps its drivers over time.", 3: "A plain line ignores the has-a grouping the question describes." },
      }, source: "Mid-sem Q3" }),
    S("c04-exam", "exam", "Exam line: pick the line",
      st(code("e1", "━━━━  association: knows", 500, 200), code("e2", "┄┄┄>  dependency: uses once", 500, 300, H)),
      [
        R("[[Questions describe a story and ask for the line. Walk the ladder in order.]] \"Uses only temporarily, no permanent reference\" is the dependency clue.", []),
        R("[[Many-to-many with no owner is a plain association.]] OrderProcessor and PaymentGateway in the revision quiz is a dependency: dashed arrow.", [appear("e2")]),
      ], { source: "Pattern A.10" }),
  ]);

// ===== c05 · Multiplicity =====
C("c05", "Multiplicity",
  "Multiplicity says how many objects sit at that end: 1, 0..1, * (0..*), 1..*. The number is written next to the class it counts. Customer 1 —— * Order.",
  [
    S("c05-why", "why", "How many on each side?",
      st(box("g", "Guest", 200, 250, { w: 200 }), text("l", "━━━━━━━━━━━━━━━━━━━━━━", 500, 250), box("b", "Booking", 800, 250, { w: 200 }),
        text("q", "one guest, many bookings?", 500, 400, { tone: "look", hidden: true })),
      [
        R("A Guest makes Bookings at a hotel. The line says they are linked, but not how many. Can a guest have no bookings? Can a booking have two guests?", []),
        R("These counts matter: they decide whether the code holds one field or a list. ==So we write a small count at each end of the line==.", [appear("q")]),
      ], { source: `${G} 1.9` }),
    S("c05-build", "build", "Ask one question per end",
      st(box("g", "Guest", 180, 200, { w: 200 }), text("l", "━━━━━━━━━━━━━━━━━━━━━━━━", 500, 200), box("b", "Booking", 820, 200, { w: 200 }),
        chip("nb", "0..*", 680, 130, H), chip("ng", "1", 320, 130, H),
        text("s1", "1 guest makes 0..* bookings", 500, 340, H), text("s2", "each booking belongs to exactly 1 guest", 500, 400, H),
        label("rule", "the count sits beside the class it counts", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Question one: how many bookings can one guest have? None, one, or many. Write `0..*`, and put it ==next to Booking==, because it counts bookings.", [appear("nb", "s1"), mark("nb")]),
        R("Question two: how many guests does one booking have? Exactly one. Write `1` next to Guest, because it counts guests.", [unmark("nb"), appear("ng", "s2"), mark("ng")]),
        R("Read the line both ways, in two sentences. ++Each number sits beside the class it counts++, not beside the class that owns it.", [unmark("ng"), appear("rule")]),
      ], { source: `${G} 1.9 (Guest 0..* Bookings)` }),
    S("c05-name", "name", "Name it: multiplicity",
      tb("mult", { hidden: cellsOf("mult") }),
      [
        R("These counts are called **multiplicity**. There are four common labels. `1` means exactly one. `0..1` means optional: zero or one.", [appear(cellsOf("mult", "1", "0..1"))]),
        R("`*` (also written `0..*`) means zero or more. `1..*` means at least one, maybe many. The Milestone quiz asked what `1..*` means.", [appear(cellsOf("mult", "* or 0..*", "1..*"))], YR("number us class ke paas likho jise woh gin raha hai.")),
      ], { source: `${G} 1.9; A.11; Milestone Q18` }),
    S("c05-watch", "watchout", "Watch out: numbers at the wrong ends",
      st(box("c", "Customer", 180, 160, { w: 220 }), text("l", "━━━━━━━━━━━━━━━━━━━━", 500, 160), box("o", "Order", 820, 160, { w: 220 }),
        chip("w1", "*", 320, 90, { tone: "trap" }), chip("w2", "1", 680, 90, { tone: "trap" }),
        box("c2", "Customer", 180, 380, { w: 220, hidden: true }), text("l2", "━━━━━━━━━━━━━━━━━━━━", 500, 380, H), box("o2", "Order", 820, 380, { w: 220, hidden: true }),
        chip("r1", "1", 320, 310, { tone: "reason", hidden: true }), chip("r2", "*", 680, 310, { tone: "reason", hidden: true })),
      [
        R("A Customer places zero or many Orders; each Order belongs to one Customer. The common mistake puts !!`*` beside Customer because \"the customer has many\"!!.", []),
        R("Ask \"how many orders per customer?\": many, so `*` goes beside Order. \"How many customers per order?\": one, so `1` goes beside Customer. ++Swap the sentence, not the number++.", [appear("c2", "l2", "o2", "r1", "r2")]),
      ], { source: "Portal: UML class revision Q4" }),
    S("c05-check", "check", "Check: Customer and Order",
      st(box("c", "Customer", 200, 250, { w: 220 }), text("l", "━━━━━━━━━━━━━━━━━━", 500, 250), box("o", "Order", 800, 250, { w: 220 })),
      [R("A real portal revision question. Note the order the answer asks for: Order end first.")],
      { check: {
        prompt: "In a UML diagram, a Customer can place zero or many Orders, and each Order belongs to exactly one Customer. Which multiplicity correctly labels the Order end and the Customer end respectively?",
        options: ["* on the Order end, 1 on the Customer end", "1 on the Order end, * on the Customer end", "0..1 on both ends", "1..* on the Order end, 0..1 on the Customer end"],
        answer: 0,
        why: "\"How many orders per customer?\" Zero or many, so * sits beside Order. \"How many customers per order?\" Exactly one, so 1 sits beside Customer. Each number counts the class it is written next to.",
        wrong: { 1: "The numbers are at the wrong ends: this would say one order has many customers.", 2: "0..1 means at most one order per customer, but a customer can place many.", 3: "1..* forces at least one order, and 0..1 lets an order have no customer; the question says zero or many, and exactly one." },
      }, source: "Portal: Data Modeling / UML class diagram revision Q4 (A.11)" }),
    S("c05-exam", "exam", "Exam line: multiplicity",
      st(code("e1", "1 · 0..1 · * · 1..*", 500, 200), code("e2", "number beside the class it counts", 500, 300, H)),
      [
        R("[[Learn the four labels, then place each one with a two-sentence reading.]] 1..* is one or more; * is zero or more; 0..1 is optional.", []),
        R("[[The number sits beside the class it counts.]] One customer, many orders: the star goes at Order, and the 1 at Customer.", [appear("e2")]),
      ], { source: "Pattern A.11" }),
  ]);

// ===== c06 · Sequence diagram =====
const SEQ4 = [["u", ":User", 125], ["a", ":BookingApp", 375], ["s", ":SeatService", 625], ["m", ":Mailer", 875]];
C("c06", "Sequence diagram: lifelines and messages",
  "A sequence diagram shows one scenario over time, top to bottom. Dashed vertical line = lifeline; thin rectangle = activation bar; solid + filled head = synchronous (waits); solid + open head = asynchronous (carries on); dashed back = return; loop to itself = self message.",
  [
    S("c06-why", "why", "Boxes do not show order",
      st(box("a", "BookingApp", 250, 200, { w: 240 }), box("s", "SeatService", 750, 200, { w: 240 }),
        text("q", "who calls whom first? does the caller wait?", 500, 380, { tone: "look", hidden: true })),
      [
        R("A class diagram tells you which classes exist and how they link. It cannot tell you what happens when a user books a seat: ==who calls whom, in what order==, and whether the caller waits for an answer.", [appear("q")]),
        R("Bugs often hide in that order. Telling a user \"booked!\" before the seat is actually locked is an ordering bug. So UML has a second kind of drawing for behaviour over time.", []),
      ], { source: `${G} 1.10` }),
    S("c06-picture", "picture", "Picture it: a comic strip",
      st(text("p1", "panel 1: you ask", 500, 150), text("p2", "panel 2: the shop checks", 500, 250, H), text("p3", "panel 3: the shop answers", 500, 350, H),
        label("time", "↓ time runs down the page", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Think of a comic strip about buying a movie ticket. Each panel shows one moment: you ask, the shop checks, the shop answers. You read it top to bottom, and ++the order is the story++.", [appear("p2", "p3", "time")]),
        R("Now turn each character into a column, and each speech bubble into an arrow from one column to another. That is the drawing we are about to build.", []),
      ]),
    S("c06-build1", "build", "Columns, dashed lines and the first call",
      st(seqParts(SEQ4, { boxes: H, lines: H }),
        text("m1", "bookSeat(id) ━━━━▶", 250, 150, H)),
      [
        R("Put each taking-part object in a box across the top, written `:BookingApp` (\"some object of class BookingApp\"). The User is on the left because they start the story.", [appear("u", "a", "s", "m")]),
        R("Under each box, drop a ==dashed vertical line==. It shows the object existing as time runs down the page.", [appear(lifeIds("u"), lifeIds("a"), lifeIds("s"), lifeIds("m"))]),
        R("The user calls `bookSeat(id)`: a solid line with a filled head, from User to BookingApp. The user ++waits++ for the answer. While BookingApp works, its dashed line turns into a thick bar.", [appear("m1"), ...activate("a", 150, 450)]),
      ], { source: `${G} 1.10 (:User, :BookingApp, :SeatService)` }),
    S("c06-build2", "build", "Replies, self-calls and fire-and-forget",
      st(seqParts(SEQ4),
        text("m1", "bookSeat(id) ━━━━▶", 250, 150),
        text("m2", "lockSeat(id) ━━━━▶", 500, 210, H),
        text("m3", "<┄┄┄┄┄┄┄ locked", 500, 270, H),
        text("m4", "↻ generateId()", 490, 330, H),
        text("m5", "sendMail() ━━━━━━━━━━━━━━━━━>", 625, 390, H),
        text("m6", "<┄┄┄┄┄┄┄ ticket", 250, 450, H)),
      [
        R("BookingApp asks SeatService to lock the seat: another solid, filled-head call. The answer comes back as a ==dashed line pointing back==, labelled `locked`.", [...activate("a", 150, 450), appear("m2", "m3"), ...activate("s", 210, 270)]),
        R("BookingApp calls its own `generateId()`: the arrow loops straight back to its own line.", [appear("m4")]),
        R("The email can go in the background; the app does not wait. So this line has an ==open arrowhead== `>`, not a filled one. It passes over SeatService's line.", [hide("s-360", "s-390", "s-420"), appear("m5")]),
        R("Last, the ticket goes back to the user as a dashed reply. Read top to bottom: ++that order is a promise about the code++.", [appear("m6")]),
      ], { source: `${G} 1.10 (bookSeat, lockSeat, locked, generateId, sendConfirmation, ticket)` }),
    S("c06-name", "name", "Name it: sequence diagram, lifeline, activation bar",
      st(seqParts([["a", ":BookingApp", 250], ["s", ":SeatService", 750]], { to: 450 }),
        label("ll", "dashed vertical line", 500, 540, { tone: "reason", hidden: true })),
      [
        R("This drawing is a **sequence diagram**: one scenario, objects across the top, time running down. UML has it for behaviour, as the class diagram is for structure.", []),
        R("Each dashed vertical line is a **lifeline**: the object exists over time. The demo paper asked exactly what it is.", [appear("ll"), mark("a-300", "s-300")]),
        R("The thick bar drawn on a lifeline is an **activation bar**: the object is busy running a method for that stretch of time.", [unmark("a-300", "s-300"), ...activate("a", 180, 390)], YR("dashed khadi line = lifeline, moti patti = busy.")),
      ], { source: `${G} 1.10 element table; A.12` }),
    S("c06-name2", "name", "Name it: the four kinds of message",
      tb("msgs", { hidden: cellsOf("msgs") }),
      [
        R("A solid line with a filled head is a **synchronous message**: the caller waits. A solid line with an open head is an **asynchronous message**: the caller carries on.", [appear(cellsOf("msgs", "synchronous", "asynchronous"))]),
        R("A dashed line back to the caller is a **return message**. An arrow looping to its own lifeline is a **self message**: the object calls its own method.", [appear(cellsOf("msgs", "return", "self"))], YR("bhara head = wait, khula head = aage badho, dashed = jawab.")),
      ], { source: `${G} 1.10 element table; A.12` }),
    S("c06-watch", "watchout", "Watch out: open head, not dashed, means async",
      st(text("a1", "sendNotification() ━━━━━━━━>", 330, 150), label("a1l", "async: solid, open head", 780, 150, { tone: "reason" }),
        text("b1", "<┄┄┄┄┄┄┄┄┄┄┄┄ result", 330, 260, H), label("b1l", "return: dashed", 780, 260, { tone: "trap", hidden: true }),
        text("c1", "charge(amount) ━━━━━━━▶", 330, 400, H), label("c1l", "payment: must wait", 780, 400, { tone: "look", hidden: true })),
      [
        R("The revision quiz: \"a background notification is sent while the app immediately continues\". That is asynchronous: a ==solid== line with an ==open head==. !!A dashed line is never async!!; dashed is only for replies.", [appear("b1", "b1l")]),
        R("Its twin question: the app waits for payment confirmation before showing success. The app cannot go on without the answer, so ++the payment call is synchronous++, with a filled head.", [appear("c1", "c1l")]),
      ], { source: "Portal: UML sequence diagram revision Q3, Q5" }),
    S("c06-check", "check", "Check: the ATM diagram",
      st(seqParts([["b", ":Bank", 250], ["c", ":Account", 750]], { to: 330 }),
        text("x1", "checkStatus() ━━━━━━━━━━━▶", 500, 180), text("x2", "<┄┄┄┄┄┄┄┄┄┄┄ active", 500, 270),
        label("atm", "and :ATM has an arrow looping to itself: dispenseCash()", 500, 400, { tone: "muted" })),
      [R("A real mid-sem question, also in Contest 1. The stage redraws the part it talks about.")],
      { check: {
        prompt: "Study the ATM sequence diagram. Notice two things: the arrow from Account back to Bank labeled active is drawn as a dashed line with an open arrowhead, and ATM has an arrow that loops back to itself for dispenseCash(). Which statement correctly interprets both notations?",
        options: ["The dashed arrow is an asynchronous message, and the self-loop creates a new ATM object", "The dashed arrow is a return message, and the self-loop shows ATM invoking its own method", "The dashed arrow shows object destruction, and the self-loop shows ATM calling the Bank object", "The dashed arrow shows inheritance, and the self-loop shows ATM inheriting from itself"],
        answer: 1,
        why: "A dashed arrow pointing back to the caller is a reply: Account answers Bank's checkStatus() with \"active\". An arrow that leaves and returns to the same lifeline is the object calling its own method, so ATM runs its own dispenseCash().",
        wrong: { 0: "An async message is a solid line with an open head, and a self-loop never creates an object.", 2: "Destruction is drawn as a big X at the end of a lifeline, and a self-loop never reaches another object.", 3: "Inheritance is a class-diagram triangle; sequence diagrams show calls over time, not families." },
      }, source: "Mid-sem Q7 (also SDSE Contest 1 Q7)" }),
    S("c06-exam", "exam", "Exam line: read the arrows",
      st(code("e1", "dashed vertical = lifeline", 500, 140), code("e2", "━━▶ sync   ━━> async", 500, 240, H), code("e3", "<┄┄ return   ↻ self", 500, 340, H)),
      [
        R("[[The dashed vertical line is the lifeline: demo Q4 and re-exam Q6 asked exactly that.]]", []),
        R("[[Filled head waits, open head carries on, dashed comes back, a loop calls itself.]] A thin rectangle on a lifeline means \"busy processing a message\".", [appear("e2", "e3")]),
      ], { source: "Pattern A.12; Demo Q4" }),
  ]);

// ===== c07 · Fragments and mistakes =====
const SEQ2 = [["c", ":Checkout", 250], ["p", ":Payment", 750]];
C("c07", "Fragments and the classic sequence mistakes",
  "alt = if/else, opt = optional, loop = repeat, X = destroyed. A payment charge must be synchronous, and 'Booking confirmed!' must come after the payment reply.",
  [
    S("c07-why", "why", "Real flows branch",
      st(text("t1", "pay → success → show ticket", 500, 180), text("t2", "pay → failed → show error", 500, 260, H),
        text("t3", "one strip, two endings?", 500, 380, { tone: "look", hidden: true })),
      [
        R("A real checkout does not have one ending. If the payment works, the user gets a ticket. If it fails, the user sees an error. Some steps repeat, once per seat.", [appear("t2")]),
        R("A comic strip with only straight arrows cannot show that. ==We need a way to draw \"if\", \"else\" and \"repeat\"== around a group of arrows, without drawing the whole strip twice.", [appear("t3")]),
      ], { source: `${G} 1.10` }),
    S("c07-build", "build", "Draw a frame around the choices",
      st(seqParts(SEQ2),
        text("m1", "charge(amount) ━━━━━━━━━━━━━━━━━▶", 500, 150, H),
        label("alt", "alt [paid]", 60, 240, { tone: "look", hidden: true }),
        text("m2", "<┄┄┄┄┄┄┄┄┄┄┄┄ success", 500, 240, H),
        text("m3", "↻ issueTicket()", 360, 300, H),
        label("els", "[else]", 60, 390, { tone: "look", hidden: true }),
        text("m4", "<┄┄┄┄┄┄┄┄┄┄┄┄ failed", 500, 390, H),
        text("m5", "↻ showError()", 360, 450, H)),
      [
        R("Checkout calls `charge(amount)` on Payment. It is a synchronous call: Checkout must wait, ++because what happens next depends on the answer++.", [appear("m1"), ...activate("p", 150, 210)]),
        R("On paper, a box now surrounds the next rows, with `alt [paid]` in its corner; here the corner label sits on the left. Top half: Payment replies `success`, Checkout issues the ticket.", [appear("alt", "m2", "m3")]),
        R("A dashed divider splits the box. The bottom half, `[else]`: Payment replies `failed`, and Checkout shows an error. Only one half ever runs.", [appear("els", "m4", "m5")]),
      ], { source: `${G} 1.10 fragments; worksheet mistakes` }),
    S("c07-name", "name", "Name it: combined fragments",
      tb("frag", { hidden: cellsOf("frag") }),
      [
        R("A labelled box around some messages is a **combined fragment**. `alt` is if/else: exactly one part runs. `opt` is a plain if: the part runs or is skipped.", [appear(cellsOf("frag", "alt", "opt"))]),
        R("`loop` repeats its part, for example once per seat in the cart. A big X at the bottom of a lifeline shows the object being destroyed.", [appear(cellsOf("frag", "loop", "X at the end"))], YR("alt = if-else, opt = sirf if, loop = baar baar.")),
        R("One use of the app can need several drawings: the happy path, then each failure path, one drawing each.", []),
      ], { source: `${G} 1.10 element table` }),
    S("c07-watch", "watchout", "Watch out: confirming before the money",
      st(seqParts(SEQ2),
        text("w1", "charge(amount) ━━━━━━━━━━━━━━━━━>", 500, 150, { tone: "trap" }),
        text("w2", "↻ show(\"Confirmed!\")", 390, 230, { tone: "trap" }),
        text("w3", "<┄┄┄┄┄┄┄┄┄┄┄┄ failed", 500, 320, { tone: "trap" }),
        label("fix", "fix: sync charge, confirm only after success", 500, 480, { tone: "reason", hidden: true })),
      [
        R("The worksheets asked you to spot this. Two mistakes: !!`charge()` is drawn async!!, so Checkout does not wait; and \"Booking confirmed!\" appears before Payment has answered. The answer then says `failed`. The user was told a lie.", []),
        R("Fix: `charge()` must be synchronous, and the confirmation must come after the success reply. The opposite mistake also hurts: making a slow email synchronous ++makes the user wait for no reason++.", [appear("fix")]),
      ], { source: `${G} 1.10 "Classic design mistakes"` }),
    S("c07-check", "check", "Check: waiting for payment",
      st(seqParts(SEQ2, { lines: { tone: "muted" } }), text("q", "pay(amount) ━━━━━━━━━━━━━━━━━?", 500, 200)),
      [R("A real portal revision question. Does the app need the answer before going on?")],
      { check: {
        prompt: "A user clicks \"Place Order\" and the app waits for payment confirmation before showing a success screen. What message type best represents the payment call?",
        options: ["Asynchronous message — the app continues without waiting", "Synchronous message — the app waits for the response", "A self message on the app's own lifeline", "A return message from the user"],
        answer: 1,
        why: "The app waits for the payment result before it shows success, so the call is synchronous: a solid line with a filled arrowhead, followed later by a dashed reply. The next step depends on the answer.",
        wrong: { 0: "Asynchronous means the caller does not wait, but here the app waits for confirmation.", 2: "A self message is an object calling its own method. Payment is another object.", 3: "A return message carries an answer back to a caller; the user is not answering anything here." },
      }, source: "Portal: UML sequence diagram revision Q3" }),
    S("c07-exam", "exam", "Exam line: frames and order",
      st(code("e1", "alt if/else · opt if · loop repeat", 500, 200), code("e2", "pay: sync, then confirm", 500, 300, H)),
      [
        R("[[Know the three frame labels and the X for destroy.]] They appear as option text in sequence-diagram questions, next to the four message arrows.", []),
        R("[[Any call whose result decides the next step must be synchronous.]] Payment is sync; a notification or email is async. Confirm only after the reply.", [appear("e2")]),
      ], { source: "Pattern A.12" }),
  ]);

// ===== c08 · Use case diagram =====
C("c08", "Use case diagram: actors, include and extend",
  "A use case diagram shows who can do what (the what, not the how). Actor = stick figure outside the system boundary; use case = oval with a verb phrase; «include» = always part of the base (arrow base → included); «extend» = optional add-on (arrow extension → base).",
  [
    S("c08-why", "why", "Before the how, the what",
      st(text("t1", "Who uses the library app?", 500, 160), text("t2", "What can each of them do?", 500, 240, H),
        text("t3", "no classes, no arrows in time yet", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Before anyone draws classes or call orders, the team must agree on a simpler thing: ==who uses the system, and what can each of them do== with it.", [appear("t2")]),
        R("A library app has members who borrow and return books, and it talks to an outside payment company for fines. A third drawing captures just that, ++in a picture a customer can understand++.", [appear("t3")]),
      ], { source: `${G} 1.11` }),
    S("c08-build", "build", "Draw the library system",
      st(label("sys", "Library System", 500, 40, H),
        text("mem", "웃 Member", 90, 250, H),
        box("bor", "( Borrow Book )", 380, 150, { w: 230, hidden: true }), box("ret", "( Return Book )", 380, 350, { w: 230, hidden: true }),
        box("chk", "( Check Fines )", 760, 150, { w: 230, hidden: true }), box("pay", "( Pay Fine )", 760, 350, { w: 230, hidden: true }),
        text("inc", "┄┄┄ include ┄┄┄>", 570, 95, H), text("ext", "<┄┄┄ extend ┄┄┄", 570, 410, H),
        text("gw", "PaymentGateway 웃", 830, 520, H),
        label("note", "on paper: plain lines, no arrowheads", 330, 560, { tone: "muted" })),
      [
        R("A big rectangle named Library System holds what we build. The Member stands ==outside== it, a stick figure on the left.", [appear("sys", "mem")]),
        R("Inside, each goal is an oval with a verb phrase: Borrow Book, Return Book. Lines join the Member to each.", [appear("bor", "ret"), arrow("mem", "bor"), arrow("mem", "ret")]),
        R("Borrowing always checks fines first: a dashed arrow ++from Borrow Book to Check Fines++, marked include.", [appear("chk", "inc")]),
        R("A fine is paid only sometimes: a dashed arrow ++from Pay Fine to Return Book++, marked extend. The outside PaymentGateway stands on the right.", [appear("pay", "ext", "gw")]),
      ], { source: `${G} 1.11 (Borrow Book includes Check Fines; Pay Fine extends Return Book)` }),
    S("c08-name", "name", "Name it: actor, use case, boundary, include, extend",
      st(text("n1", "웃 = a role outside the system", 500, 110, H), text("n2", "( verb phrase ) = one goal", 500, 190, H),
        text("n3", "rectangle = what we build", 500, 270, H), text("n4", "base ┄┄> always-step", 500, 380, H), text("n5", "add-on ┄┄> base", 500, 460, H)),
      [
        R("This is a **use case diagram**. A stick figure is an **actor**: a role that uses the system. The primary actor (Member) starts goals; a secondary actor (PaymentGateway) is an outside system.", [appear("n1", "n2")]),
        R("The rectangle is the **system boundary**. Actors always stand outside it.", [appear("n3")]),
        R("**«include»**: always part of the base; arrow from base to included. **«extend»**: an optional add-on; arrow from add-on to base.", [appear("n4", "n5")], YR("include = hamesha, extend = kabhi kabhi.")),
      ], { source: `${G} 1.11` }),
    S("c08-watch", "watchout", "Watch out: what vs how",
      st(box("uc", "use case: WHAT", 250, 180, { w: 300 }), box("sq", "sequence: HOW", 750, 180, { w: 300 }),
        text("w1", "✗ \"a use case shows method calls\"", 500, 340, { tone: "trap", hidden: true }),
        text("w2", "one use case → one or more sequence diagrams", 500, 430, { tone: "reason", hidden: true })),
      [
        R("A use case diagram has no time and no calls. It says Borrow Book exists for Members. !!It never shows method calls or class structure!!. That is a trap option in the revision quiz.", [appear("w1")]),
        R("The sequence diagram then shows how one use case happens, step by step. ++Each scenario of a use case (happy path, failed payment) gets its own sequence diagram++.", [appear("w2")]),
      ], { source: `${G} 1.11; UML sequence revision Q4` }),
    S("c08-check", "check", "Check: use case vs sequence",
      st(box("uc", "use case diagram", 250, 250, { w: 300 }), text("q", "?", 500, 250), box("sq", "sequence diagram", 750, 250, { w: 300 })),
      [R("A real portal revision question about how the two drawings relate.")],
      { check: {
        prompt: "How does a use case diagram relate to a sequence diagram?",
        options: ["They both describe the same system behavior", "A use case shows what the system does; a sequence shows how", "A use case shows method calls; a sequence shows class structure", "A sequence replaces use cases when modeling system behavior"],
        answer: 1,
        why: "The use case diagram lists the goals each actor can reach: the what. A sequence diagram takes one of those goals and shows the messages between objects, in order: the how. They work together.",
        wrong: { 0: "They describe different levels: one lists goals, the other shows the step-by-step messages of one goal.", 2: "Method calls are in sequence diagrams and class structure is in class diagrams; this mixes both up.", 3: "A sequence diagram does not replace use cases; it details one of them." },
      }, source: "Portal: UML sequence diagram revision Q4" }),
    S("c08-exam", "exam", "Exam line: use cases",
      st(code("e1", "actor outside the boundary", 500, 200), code("e2", "include always · extend optional", 500, 300, H)),
      [
        R("[[Use case = who can do what; sequence = in what order objects talk; class = the structure behind every message.]] The revision quiz asked exactly this.", []),
        R("[[«include» always happens (base → included); «extend» is optional (extension → base).]] Outside systems are secondary actors, outside the boundary.", [appear("e2")]),
      ], { source: `${G} 1.11` }),
  ]);

// ===== c09 · Chen ER shapes =====
C("c09", "Chen ER shapes",
  "Chen notation: rectangle = entity, double rectangle = weak entity, diamond = relationship, double diamond = identifying relationship, ellipse = attribute, underlined = primary key, dashed underline = partial key, double ellipse = multivalued, dashed ellipse = derived, ellipse with sub-ellipses = composite.",
  [
    S("c09-why", "why", "Plan the data before the tables",
      st(text("t1", "events, venues, seats, attendees, bookings ...", 500, 160), text("t2", "which facts? which links? which keys?", 500, 260, { tone: "look", hidden: true })),
      [
        R("An event-booking app must store events, venues, seats, attendees and bookings. Before anyone writes `CREATE TABLE`, the team must agree ==what data to store and how the pieces link==.", [appear("t2")]),
        R("A class diagram shows code: methods and inheritance. Here we want only the data, so there is a separate drawing with its own shapes, and you must read them on sight.", []),
      ], { source: `${G} 1.12` }),
    S("c09-build1", "build", "Things, links and facts",
      st(box("ev", "EVENT", 200, 250, { w: 180 }), box("rel", "◇ HELD AT ◇", 500, 250, { w: 200, hidden: true }), box("ve", "VENUE", 800, 250, { w: 180, hidden: true }),
        text("a1", "( " + U("eventId") + " )", 120, 110, H), text("a2", "( title )", 290, 110, H),
        text("a3", "( " + U("venueId") + " )", 720, 110, H), text("a4", "( city )", 880, 110, H),
        label("key", "underlined = the key", 200, 400, { tone: "reason", hidden: true }),
        label("note", "on paper the joins are plain lines, no arrowheads", 500, 560, { tone: "muted" })),
      [
        R("A thing we store data about is drawn as a ==rectangle==: EVENT. Another one: VENUE.", [appear("ve")]),
        R("The link between them is a ==diamond== with a verb inside: an event is HELD AT a venue. Lines join the diamond to both rectangles.", [appear("rel"), arrow("ev", "rel"), arrow("ve", "rel")]),
        R("Each fact is an ==ellipse==, drawn here as round brackets, joined to its rectangle: title, city. The fact that picks out exactly one row, eventId, is ++underlined++.", [appear("a1", "a2", "a3", "a4", "key"), arrow("a1", "ev"), arrow("a2", "ev"), arrow("a3", "ve"), arrow("a4", "ve")]),
      ], { source: `${G} 1.12 shape table (Attendee, Venue, Event)` }),
    S("c09-build2", "build", "Owners, many values and computed facts",
      st(box("ve", "VENUE", 160, 130, { w: 170 }), box("has", "◈ HAS ◈", 420, 130, { w: 170, hidden: true }), box("se", "⟦ SEAT ⟧", 700, 130, { w: 180, hidden: true }),
        text("sn", "( seatNo )", 860, 230, H), label("snl", "dashed underline: unique only per venue", 700, 280, { tone: "reason", hidden: true }),
        box("at", "ATTENDEE", 200, 430, { w: 200, hidden: true }),
        text("ph", "(( phone ))", 450, 360, H), text("ag", "(┄ age ┄)", 450, 440, H),
        text("nm", "( name )", 450, 520, H), text("fn", "( first )", 680, 490, H), text("ln", "( last )", 860, 490, H)),
      [
        R("Seat A12 exists in many venues. A seat is only unique ==inside its venue==, so it needs its owner. Draw it as a double rectangle (here ⟦ SEAT ⟧), linked by a double diamond (◈ HAS ◈).", [appear("has", "se"), arrow("ve", "has"), arrow("se", "has")]),
        R("Its seatNo picks a seat only within one venue, so it gets a dashed underline, not a full one.", [appear("sn", "snl"), arrow("sn", "se")]),
        R("An attendee can have several phone numbers: a double ellipse. Age is computed from date of birth, ++never stored++: a dashed ellipse. Name splits into first and last: an ellipse with smaller ellipses.", [appear("at", "ph", "ag", "nm", "fn", "ln"), arrow("ph", "at"), arrow("ag", "at"), arrow("nm", "at"), arrow("fn", "nm"), arrow("ln", "nm")]),
      ], { source: `${G} 1.12 (Seat A12 unique only inside a venue; phoneNumbers; age from DOB; name = first + last)` }),
    S("c09-name", "name", "Name it: ER diagram, Chen notation, entity",
      tb("chen", { hidden: cellsOf("chen") }),
      [
        R("A rectangle is an **entity**: a thing we store rows about. A diamond is a relationship; an ellipse is an attribute, and an underlined attribute is the primary key.", [appear(cellsOf("chen", "entity", "relationship", "attribute", "primary key"))]),
        R("The whole drawing is an **ER diagram** (Entity–Relationship diagram). These particular shapes are **Chen notation**, after Peter Chen, who invented them. The mid-sem named it \"standard ER Chen Notation\".", []),
      ], { source: `${G} 1.12 shape table; A.13` }),
    S("c09-name2", "name", "Name it: the weak entity and its key",
      tb("chen", { hidden: cellsOf("chen", "weak entity", "identifying rel.", "partial key", "multivalued", "derived") }),
      [
        R("A double rectangle is a **weak entity**: it has no full key of its own, like a seat that is unique only inside its venue.", [appear(cellsOf("chen", "weak entity"))]),
        R("The double diamond that ties it to its owner is an **identifying relationship**. Its dashed-underlined attribute, seatNo, is a **partial key**: unique only within one owner.", [appear(cellsOf("chen", "identifying rel.", "partial key"))], YR("double rectangle = weak entity, owner ke bina pehchaan nahi.")),
      ], { source: `${G} 1.12 shape table; A.13` }),
    S("c09-name3", "name", "Name it: three special attributes",
      tb("chen", { hidden: cellsOf("chen", "multivalued", "derived") }),
      [
        R("A double ellipse is a **multivalued attribute**: one attendee, several phone numbers.", [appear(cellsOf("chen", "multivalued"))]),
        R("A dashed ellipse is a **derived attribute**: computed from other data and never stored, like age from date of birth.", [appear(cellsOf("chen", "derived"))]),
        R("An ellipse split into smaller ellipses is a **composite attribute**: name made of first and last. Its parts become separate columns later.", []),
      ], { source: `${G} 1.12 shape table; A.13` }),
    S("c09-watch", "watchout", "Watch out: dashed vs double ellipse",
      st(text("d1", "(( phone ))", 250, 150), label("d1l", "double: many values", 250, 210, { tone: "reason" }),
        text("d2", "(┄ age ┄)", 750, 150), label("d2l", "dashed: computed", 750, 210, { tone: "reason" }),
        text("w", "✗ \"dashed ellipse = multivalued\"", 500, 330, { tone: "trap", hidden: true }),
        text("w2", "double rectangle: ER only, not a UML class symbol", 500, 430, { tone: "look", hidden: true })),
      [
        R("The re-exam asked what a dashed ellipse means. !!The options put multivalued first!!, and the two shapes look alike from far away. Double ellipse means many values. Dashed ellipse means derived: computed, like age.", [appear("w")]),
        R("Also keep the drawings apart. The mid-sem's double-lined rectangle is a weak entity in an ER diagram. ++It is not a symbol from class diagrams++.", [appear("w2")]),
      ], { source: "Re-exam Q7; Mid-sem Q2; Guide 1.9 traps" }),
    S("c09-check", "check", "Check: the double-lined rectangle",
      st(box("q", "⟦ ? ⟧", 500, 250, { w: 200 })),
      [R("A real mid-sem question, word for word. Think of the seat.")],
      { check: {
        prompt: "In standard ER Chen Notation diagram, what does a double-lined rectangle represent?",
        options: ["A weak entity", "A relationship", "A multivalued attribute", "A primary key"],
        answer: 0,
        why: "A single rectangle is an entity; doubling it marks an entity that cannot be identified on its own, only through its owner, like a seat inside a venue. That is a weak entity, joined to its owner by a double diamond.",
        wrong: { 1: "A relationship is a diamond (a double diamond for an identifying one), not a rectangle.", 2: "A multivalued attribute is a double ellipse, not a double rectangle.", 3: "A primary key is an underlined attribute name inside an ellipse." },
      }, source: "Mid-sem Q2" }),
    S("c09-exam", "exam", "Exam line: Chen shapes",
      st(code("e1", "⟦ ⟧ weak · ◈ identifying", 500, 160), code("e2", "(( )) multivalued · (┄ ┄) derived", 500, 260, H), code("e3", "underline = PK", 500, 360, H)),
      [
        R("[[Learn the Chen shapes as pictures: the paper names a shape and asks its meaning.]] Mid-sem Q2 asked the double rectangle; the re-exam asked the dashed ellipse.", []),
        R("[[Underlined = primary key (PK); dashed underline = partial key of a weak entity.]] The revision quiz asked how a primary key is shown.", [appear("e2", "e3")]),
      ], { source: "Pattern A.13" }),
  ]);

// ===== c10 · Cardinality and participation =====
C("c10", "Cardinality and participation",
  "Read cardinality as two sentences: one customer places many orders, each order is placed by one customer → 1:N. Student–Course → M:N. A double line = total participation. An attribute that describes the pair (grade) goes on the relationship.",
  [
    S("c10-why", "why", "Links need counts too",
      st(box("cu", "CUSTOMER", 180, 250, { w: 200 }), box("pl", "◇ PLACES ◇", 500, 250, { w: 200 }), box("or", "ORDER", 820, 250, { w: 200 }),
        text("q", "one each? many each?", 500, 400, { tone: "look", hidden: true })),
      [
        R("A diamond says a customer places orders. But how many? ==One order per customer, or many?== Can one order belong to two customers?", [appear("q")]),
        R("The answer changes the tables you will build later, so the drawing writes small numbers on the lines, the same idea as the counts at the ends of class-diagram lines.", []),
      ], { source: `${G} 1.12` }),
    S("c10-build", "build", "Write 1, N and M on the lines",
      st(box("cu", "CUSTOMER", 160, 110, { w: 200 }), box("pl", "◇ PLACES ◇", 500, 110, { w: 200 }), box("or", "ORDER", 840, 110, { w: 200 }),
        chip("c1", "1", 300, 50, H), chip("cn", "N", 700, 50, H),
        box("st", "STUDENT", 160, 300, { w: 200, hidden: true }), box("en", "◇ ENROLLS ◇", 500, 300, { w: 220, hidden: true }), box("co", "COURSE", 840, 300, { w: 200, hidden: true }),
        chip("sm", "M", 300, 240, H), chip("sn", "N", 700, 240, H),
        box("ev", "EVENT", 160, 490, { w: 200, hidden: true }), text("dbl", "═════", 330, 490, H), box("ha", "◇ HELD AT ◇", 500, 490, { w: 220, hidden: true }), box("vn", "VENUE", 840, 490, { w: 200, hidden: true })),
      [
        R("One customer places many orders: write `N` on the ORDER side. Each order is placed by one customer: write `1` on the CUSTOMER side. Read together, ==1:N==, one-to-many.", [appear("c1", "cn")]),
        R("A student enrolls in many courses, and a course has many students. Both sides are many: write `M` and `N`. That is many-to-many.", [appear("st", "en", "co", "sm", "sn")]),
        R("Every event must be held at some venue; none may float free. Show that \"must\" with a ++double line++ between EVENT and HELD AT.", [appear("ev", "ha", "vn", "dbl")]),
      ], { source: `${G} 1.12; SDSE Contest 1 Q8` }),
    S("c10-name", "name", "Name it: cardinality and total participation",
      st(code("n1", "1:1   1:N   M:N", 500, 140, H), text("n2", "read it as two sentences", 500, 230, { tone: "reason", hidden: true }),
        text("n3", "═══  every one must take part", 500, 360, H), text("n4", "───  taking part is optional", 500, 440, H)),
      [
        R("The 1, N and M labels give the **cardinality**: one-to-one (1:1), one-to-many (1:N) or many-to-many (M:N). Always check it with two sentences, one from each side.", [appear("n1", "n2")]),
        R("A double line is **total participation**: every row of that entity must take part in the relationship. A single line means taking part is optional.", [appear("n3", "n4")], YR("cardinality ke liye do sentence bolo, dono taraf se.")),
      ], { source: `${G} 1.12 shape table` }),
    S("c10-watch", "watchout", "Watch out: whose attribute is grade?",
      st(box("st", "STUDENT", 160, 200, { w: 200 }), box("en", "◇ ENROLLS IN ◇", 500, 200, { w: 240 }), box("co", "COURSE", 840, 200, { w: 200 }),
        text("g", "( grade )", 500, 340, H),
        text("w1", "✗ on STUDENT: which course's grade?", 500, 450, { tone: "trap", hidden: true }),
        text("w2", "✓ on the relationship: one grade per pair", 500, 510, { tone: "reason", hidden: true })),
      [
        R("Each enrollment carries a grade. !!Putting grade on STUDENT fails!!: a student has a different grade in every course. Putting it on COURSE fails the same way.", [appear("w1")]),
        R("The grade describes the pair (this student, this course). So ++it hangs on the ENROLLS IN diamond itself++. Later, that pair becomes its own table, and grade becomes its column.", [appear("g", "w2"), arrow("g", "en")]),
      ], { source: "Portal: ER revision Q5; A.13" }),
    S("c10-check", "check", "Check: Student and Course",
      st(box("st", "STUDENT", 180, 250, { w: 200 }), box("en", "◇ ENROLLS ◇", 500, 250, { w: 220 }), box("co", "COURSE", 820, 250, { w: 200 })),
      [R("The demo end-sem paper's own question. Say the two sentences.")],
      { check: {
        prompt: "In an ER diagram, a student can enroll in multiple courses, and each course can have multiple students. Which type of relationship exists between Student and Course?",
        options: ["One-to-One", "One-to-Many", "Many-to-Many", "Recursive"],
        answer: 2,
        why: "Sentence one: a student enrolls in many courses. Sentence two: a course has many students. Many on both sides is many-to-many (M:N), which later needs its own table.",
        wrong: { 0: "One-to-one would mean each student takes exactly one course and each course has one student.", 1: "One-to-many fits only if one side is limited to one, like each order having one customer. Here both sides are many.", 3: "Recursive means an entity related to itself, like an employee managing employees. Here two different entities are linked." },
      }, source: "Demo Q6" }),
    S("c10-exam", "exam", "Exam line: cardinality",
      st(code("e1", "1:N  customer → orders", 500, 200), code("e2", "M:N  students ↔ courses", 500, 300, H)),
      [
        R("[[Read the labels as two sentences.]] Contest 1 Q8: 1 on CUSTOMER and N on ORDER means one customer, many orders, each order one customer.", []),
        R("[[Both sides many → M:N; an attribute of the pair goes on the relationship.]] Professor 1 → many Courses is 1:N.", [appear("e2")]),
      ], { source: "Pattern A.13" }),
  ]);

// ===== c11 · ER to tables =====
const allSchema = cellsOf("schema");
const rowsUpTo = (...heads) => allSchema.filter((id) => !heads.some((h) => id.startsWith(h + ":")));
C("c11", "Mapping an ER diagram to tables",
  "Strong entity → own table (key = PK). Composite → split columns. Derived → not stored. Multivalued → own table, PK = (owner key, value). 1:N → FK on the N side. M:N → junction table with both keys (+ its attributes), PK = both. Weak entity → PK = owner key + partial key.",
  [
    S("c11-why", "why", "From a drawing to CREATE TABLE",
      st(text("t1", "ATTENDEE  ◇ BOOKS ◇  EVENT  ◇ HELD AT ◇  VENUE", 500, 160), text("t2", "↓", 500, 240, H),
        code("t3", "CREATE TABLE ... ( ... )", 500, 330, H), text("t4", "one fixed rule for each shape", 500, 440, { tone: "reason", hidden: true })),
      [
        R("The ER drawing is a plan. A database stores tables: rows and columns, each table with a primary key. Someone must turn every rectangle, diamond and ellipse into tables and columns.", [appear("t2", "t3")]),
        R("Good news: ==each shape has one fixed rule==. Learn six rules and you can turn any small ER diagram into tables, which Lab 7 and the MCQs ask.", [appear("t4")]),
      ], { source: `${G} 1.12 ER → tables (Lab 7)` }),
    S("c11-build1", "build", "Entities and their attributes",
      tb("schema", { hidden: rowsUpTo() }),
      [
        R("Each ordinary rectangle gets its own table. ATTENDEE becomes table Attendee, and its underlined key attendeeId becomes the primary key, PK for short.", [appear("Attendee:PK")]),
        R("The composite name ==splits into two columns==, first_name and last_name. Date of birth is stored as dob. Age is derived, so ++it gets no column++; it would go stale.", [appear("Attendee:other columns", "Attendee:FK")]),
        R("A list of phones in one cell cannot be searched or joined. ==A multivalued attribute gets its own table==, Phone: one row per number, keyed by both columns.", [appear(cellsOf("schema", "Phone"))]),
      ], { source: `${G} 1.12 (AttendeeContact(attendeeId FK, phone), PK = both)` }),
    S("c11-build2", "build", "Links: one-to-many and many-to-many",
      tb("schema", { hidden: rowsUpTo("Attendee", "Phone") }),
      [
        R("VENUE is a plain entity: table Venue, PK venueId. Now the 1:N link: one venue holds many events. Put venueId as a column ==on the N side==, inside Event. No new table.", [appear(cellsOf("schema", "Venue")), appear(cellsOf("schema", "Event"))]),
        R("ATTENDEE BOOKS EVENT is M:N. No single column can hold \"many\" on both sides. So we make a new table, Booking, holding ++both keys++, attendeeId and eventId, plus the link's own facts: bookingDate, numTickets.", [appear(cellsOf("schema", "Booking"))]),
      ], { source: `${G} 1.12 (Event.venueId → Venue; Booking(attendeeId, eventId, bookingDate, numTickets))` }),
    S("c11-build3", "build", "The weak entity",
      tb("schema", { hidden: cellsOf("schema", "Seat") }),
      [
        R("SEAT is the weak entity. seatNo alone is not unique: seat A12 exists in every venue. So the Seat table borrows its owner's key.", []),
        R("Its PK is ==venueId plus seatNo==, together. venueId also points back at Venue, so it does a second job as a link column. Now every shape of the drawing has become tables.", [appear(cellsOf("schema", "Seat")), tone("look", "Seat:PK")]),
      ], { source: `${G} 1.12 (Seat(venueId, seatNo))` }),
    S("c11-name", "name", "Name it: foreign key, junction table, 1NF",
      tb("rules", { hidden: cellsOf("rules") }),
      [
        R("A column that points at another table's primary key is a **foreign key** (FK), like Event.venueId. Every venueId in Event must match a real venue.", [appear(cellsOf("rules", "strong entity", "1:N"))]),
        R("The extra table for an M:N link is a **junction table**: both FKs, plus the link's own attributes, and its PK is the pair of FKs.", [appear(cellsOf("rules", "M:N", "weak entity"))]),
        R("One value per cell is **first normal form** (1NF). That is why phones get their own table and names split.", [appear(cellsOf("rules", "composite attr.", "derived attr.", "multivalued attr."))], YR("1:N mein FK hamesha N wali side, M:N ke liye nayi junction table.")),
      ], { source: `${G} 1.12 ER → tables` }),
    S("c11-watch", "watchout", "Watch out: the FK on the wrong side",
      st(code("w1", "Venue(venueId, eventIds)", 500, 120, { tone: "trap" }), label("w1l", "✗ one venue, many events: a list in one cell", 500, 180, { tone: "trap" }),
        code("r1", "Event(eventId, title, venueId)", 500, 290, { tone: "reason", hidden: true }), label("r1l", "✓ each event names its one venue", 500, 350, { tone: "reason", hidden: true }),
        text("ext", "outside systems (payment provider): not an entity", 500, 470, { tone: "look", hidden: true })),
      [
        R("For one venue with many events, !!putting the key on the 1 side!! forces a list of event ids into one cell, which breaks first normal form. Each event has exactly one venue, so ++the N side carries the FK++.", [appear("r1", "r1l")]),
        R("One more trap from the labs: an outside payment provider is not an entity. It sits outside our data. Store only a paymentRef column if you need one.", [appear("ext")]),
      ], { source: `${G} 1.12` }),
    S("c11-check", "check", "Check: driver_id in TRIP",
      st(code("t", "TRIP(trip_id, driver_id, ...)", 500, 180), code("d", "DRIVER(driver_id, name, ...)", 500, 300)),
      [R("A real SDSE Contest 1 question, with the instructor's key.")],
      { check: {
        prompt: "In an Uber database, the TRIP table has a column driver_id that refers to the driver_id primary key in the DRIVER table. In ER/relational terms, what is driver_id inside the TRIP table called, and what does it enforce?",
        options: ["A primary key, which enforces that each TRIP row is unique and cannot ever be duplicated", "A foreign key, which enforces that every driver_id in TRIP matches a real driver in DRIVER", "A composite key, which enforces that TRIP depends on two columns and has no key of its own", "A candidate key, which enforces uniqueness and fully replaces the primary key of DRIVER"],
        answer: 1,
        why: "A column in one table that points at another table's primary key is a foreign key. It enforces referential integrity: TRIP cannot name a driver who does not exist. One driver, many trips, so the key sits on the N side, TRIP.",
        wrong: { 0: "TRIP's own primary key is trip_id. Many trips can share one driver_id, so it cannot be unique there.", 2: "A composite key is a key made of two or more columns. driver_id is one column pointing elsewhere.", 3: "A candidate key is a column that could serve as this table's own key; driver_id repeats across trips and replaces nothing in DRIVER." },
      }, source: "SDSE Contest 1 Q2" }),
    S("c11-exam", "exam", "Exam line: mapping rules",
      st(code("e1", "1:N → FK on the N side", 500, 150), code("e2", "M:N → junction table, PK = both", 500, 250, H), code("e3", "weak → owner key + partial key", 500, 350, H)),
      [
        R("[[A foreign key points at another table's PK and enforces referential integrity.]] For 1:N, it lives on the N side.", []),
        R("[[M:N needs a junction table; a weak entity's PK is owner key + partial key.]] Multivalued gets its own table; derived is not stored.", [appear("e2", "e3")]),
      ], { source: `${G} 1.12; A.13` }),
  ]);

// ===== c12 · Which diagram? =====
C("c12", "Which diagram answers which question",
  "ER = what data to store (no methods). Class = classes, methods, inheritance. Sequence = exact order of calls. Use case = which roles use which features.",
  [
    S("c12-why", "why", "Four drawings, four jobs",
      st(box("d1", "class", 140, 250, { w: 180 }), box("d2", "sequence", 380, 250, { w: 180 }), box("d3", "use case", 620, 250, { w: 180 }), box("d4", "ER", 860, 250, { w: 180 }),
        text("q", "the paper describes a task; you pick the drawing", 500, 420, { tone: "look", hidden: true })),
      [
        R("You now know four drawings. They look different, but students still mix them up when a question describes ==a task== and asks which drawing fits it.", [appear("q")]),
        R("The fix is to know the one question each drawing answers. Let us match four task sentences, the guide's own wording, to the four drawings.", []),
      ], { source: `${G} 1.12 ER vs class diagram` }),
    S("c12-build", "build", "Match the task to the drawing",
      tb("which", { hidden: cellsOf("which") }),
      [
        R("\"Decide what data to store before creating tables\": only data, no methods. That is the ER diagram.", [appear("what data to store?:diagram")]),
        R("\"Define classes, methods and inheritance\": the class diagram. It has methods and triangles; ER has neither.", [appear("classes, methods, inheritance?:diagram")]),
        R("\"The exact order of calls at checkout\": order in time means the sequence diagram. \"Which roles can use which features\": the use case diagram.", [appear("exact order of calls?:diagram", "which roles use which features?:diagram")]),
      ], { source: `${G} 1.12` }),
    S("c12-name", "name", "Name it: structure vs behaviour",
      st(box("s", "structure: class, ER", 270, 200, { w: 340, hidden: true }), box("b", "behaviour: sequence, use case", 730, 200, { w: 400, hidden: true }),
        text("t", "what exists  vs  what happens", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Class and ER diagrams are each a **structural diagram**: they show what exists and how it is linked, frozen at one moment.", [appear("s")]),
        R("Sequence and use case diagrams are each a **behavioural diagram**: they show what happens, who does what, and in what order.", [appear("b", "t")], YR("structure = kya hai, behaviour = kya hota hai.")),
      ], { source: `${G} 1.10 (structure vs behaviour)` }),
    S("c12-watch", "watchout", "Watch out: ER is not a class diagram",
      st(code("er", "EVENT: eventId, title, date", 500, 150), label("erl", "ER: data only, no methods", 500, 210, { tone: "reason" }),
        code("cl", "Event: - title  + book() : Ticket", 500, 330, H), label("cll", "class: data + methods + inheritance", 500, 390, { tone: "reason", hidden: true }),
        text("w", "✗ methods or △ in an ER diagram", 500, 490, { tone: "trap", hidden: true })),
      [
        R("Both drawings have boxes with names and data, so they look alike. But ==an ER diagram never shows methods== or inheritance triangles. It is for database design.", [appear("cl", "cll")]),
        R("A class diagram models the code, so it shows methods, visibility and inheritance. !!If you see methods, it is not ER!!.", [appear("w")]),
      ], { source: `${G} 1.12 "ER vs class diagram"` }),
    S("c12-exam", "exam", "Exam line: pick the drawing",
      st(code("e1", "data → ER · code → class", 500, 200), code("e2", "order → sequence · roles → use case", 500, 300, H)),
      [
        R("[[Match the task's key word: data to store → ER; classes and methods → class diagram.]] If you see methods, it is not ER.", []),
        R("[[Order of calls → sequence; who can do what → use case.]] One use case can need several sequence diagrams, one per scenario.", [appear("e2")]),
      ], { source: `${G} 1.12` }),
  ]);

// ===== c13 · Recap =====
C("c13", "Recap and the exam card",
  "Triangle at the parent (dashed = interface); diamond at the whole (filled = dies with it); count beside the class it counts; dashed vertical = lifeline; double rectangle = weak entity; 1:N → FK on the N side; M:N → junction table.",
  [
    S("c13-recap1", "recap", "Recap: class diagrams",
      st(code("r1", "name → attributes → methods", 500, 90), code("r2", "+ public  - private  # protected  ~", 500, 180),
        code("r3", "━━▷ extends   ┄┄▷ implements", 500, 270), code("r4", "◆ dies with   ◇ survives (at whole)", 500, 360),
        code("r5", "━━ knows   ┄┄> uses   1 0..1 * 1..*", 500, 450)),
      [R("A class box has three compartments: name, attributes, methods, with + − # ~ for visibility. A hollow triangle points at the parent: solid for extends, dashed for implements. A diamond sits at the whole: filled when the part dies with it, hollow when it survives. A plain line means knows about; a dashed arrow means uses briefly. Multiplicity sits beside the class it counts.")]),
    S("c13-recap2", "recap", "Recap: sequence, use case, ER and tables",
      st(code("r1", "┆ lifeline  ▶ sync  > async  <┄ return", 500, 90), code("r2", "alt · opt · loop · X destroy", 500, 180),
        code("r3", "include always · extend optional", 500, 270), code("r4", "⟦ ⟧ weak  (( )) many  (┄ ┄) derived", 500, 360),
        code("r5", "1:N → FK on N · M:N → junction", 500, 450)),
      [R("Sequence: dashed vertical lifelines; filled head waits, open head carries on, dashed comes back. Use case: actors outside the boundary; include always, extend optional. ER: double rectangle is a weak entity; double ellipse multivalued; dashed ellipse derived. Tables: FK on the N side; M:N gets a junction table. Practise patterns A.10 to A.13 in the Practice Bank PDF, linked with the other PDFs on the finish screen.")]),
    S("c13-exam", "exam", "Exam card: what the paper asks",
      st(code("a", "symbol → meaning (2–4 MCQs)", 500, 120), code("b", "story → which line, which end", 500, 220, H),
        code("c", "1..* · 1:N · M:N readings", 500, 320, H), code("d", "Mid-sem Q2 Q3 Q7 · Demo Q4–Q6", 500, 440, H)),
      [
        R("[[Expect two to four MCQs from this block, each worth 2 marks.]] Most name a symbol and ask its meaning.", []),
        R("[[Story questions: walk the ladder, then place the diamond at the whole and the triangle at the parent.]] Read every count as two sentences.", [appear("b", "c")]),
        R("[[The real ones to know cold: Mid-sem Q2, Q3, Q7 and Demo Q4, Q5, Q6.]] If you can answer them from the shapes alone, this block is safe.", [appear("d")]),
      ], { source: "Practice Bank A.10–A.13" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // prior knowledge (block 01 and basic SQL), exempt from the Name-it rule
  "LLD": "Low-Level Design: designing the classes, methods and relationships inside one program.",
  "attribute": "A piece of data a class or entity holds, such as id or title (a field in Java).",
  "interface": "A Java contract: a list of methods a class promises to provide (block 01).",
  "abstract class": "A class you cannot create objects from; it may mix finished and unfinished methods (block 01).",
  "primary key": "PK: the column (or columns) whose value picks out exactly one row of a table.",
  // this block
  "UML": "Unified Modeling Language: the standard set of drawings for software design (class, sequence, use case diagrams).",
  "class diagram": "A UML drawing of classes (boxes) and the lines between them: the structure of the code.",
  "compartment": "One of the three stacked parts of a class box: name, attributes, methods.",
  "visibility": "The mark before a class member: + public, - private, # protected, ~ package.",
  "generalization": "Inheritance (is-a, extends): a solid line with a hollow triangle at the parent.",
  "realization": "Implementing an interface: a dashed line with a hollow triangle at the interface.",
  "composition": "Strong has-a: the part dies with the whole. A filled diamond at the whole (House–Room).",
  "aggregation": "Weak has-a: the part can live on its own. A hollow diamond at the whole (Department–Professor).",
  "association": "A plain line: two classes know about each other, with no ownership (Teacher–Student).",
  "dependency": "A dashed open arrow: one class uses another briefly, as a parameter or local variable.",
  "multiplicity": "The count at a line's end: 1, 0..1, * (0..*), 1..*. Written beside the class it counts.",
  "sequence diagram": "A UML drawing of one scenario: objects across the top, messages in time order from top to bottom.",
  "lifeline": "The dashed vertical line under an object in a sequence diagram: the object exists over time.",
  "activation bar": "A thin rectangle on a lifeline: the object is busy processing a message.",
  "synchronous message": "Solid line with a filled arrowhead: the caller waits for the result.",
  "asynchronous message": "Solid line with an open arrowhead: the caller carries on without waiting.",
  "return message": "Dashed line with an open arrowhead back to the caller: the reply.",
  "self message": "An arrow that loops back to the same lifeline: the object calls its own method.",
  "combined fragment": "A labelled frame around messages: alt (if/else), opt (optional), loop (repeat).",
  "use case diagram": "A UML drawing of who can do what with the system: actors, use-case ovals, the system boundary.",
  "actor": "A stick figure outside the system boundary: a role or outside system that uses the system.",
  "system boundary": "The rectangle around the use cases: everything inside is what we build.",
  "«include»": "A step that always happens as part of a base use case; the arrow goes from base to included.",
  "«extend»": "An optional, conditional add-on to a base use case; the arrow goes from the extension to the base.",
  "ER diagram": "Entity–Relationship diagram: a drawing of the data a database will store, with no methods.",
  "Chen notation": "Peter Chen's ER shapes: rectangles, diamonds and ellipses.",
  "entity": "A thing we store rows about, drawn as a rectangle (Event, Venue).",
  "weak entity": "An entity with no full key of its own, identified only through its owner: a double rectangle (Seat in Venue).",
  "identifying relationship": "The double diamond that links a weak entity to its owner.",
  "partial key": "A weak entity's attribute that is unique only within its owner, drawn with a dashed underline (seatNo).",
  "multivalued attribute": "An attribute that can hold several values, drawn as a double ellipse (phone numbers).",
  "derived attribute": "An attribute computed from others and not stored, drawn as a dashed ellipse (age from date of birth).",
  "composite attribute": "An attribute made of smaller ones, drawn as an ellipse with sub-ellipses (name = first + last).",
  "cardinality": "How many on each side of an ER relationship: 1:1, 1:N or M:N.",
  "total participation": "Every row of the entity must take part in the relationship: a double line.",
  "foreign key": "FK: a column that points at another table's primary key and enforces referential integrity.",
  "junction table": "The extra table for an M:N relationship: both foreign keys plus the link's attributes; PK = both keys.",
  "first normal form": "1NF: every cell holds one value, never a list.",
  "structural diagram": "A drawing of what exists and how it is linked: class and ER diagrams.",
  "behavioural diagram": "A drawing of what happens and in what order: sequence and use case diagrams.",
};

const links = [
  { label: "Practice Bank PDF", href: "/pdf/SESD_Practice_Bank.pdf", note: "Every past MCQ sorted into 35 patterns, each with a solved real question, plus model written answers" },
  { label: "Coding Guide PDF", href: "/pdf/SESD_Coding_Guide.pdf", note: "The 30-mark coding round: syntax cheatsheet, demo solutions in Java and Python, practice list" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/SESD_Syllabus_Exam_Guide.pdf", note: "The full theory in one book, with all six design problems and the last-hour sheet" },
];

const walk = { version: 2, title: "UML, class, sequence and ER diagrams", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
