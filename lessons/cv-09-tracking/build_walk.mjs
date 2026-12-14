// Generates walk.json for Computer Vision block 09, L9 · Following objects across frames (walkthrough v2).
// Edit this file, then run:  node lessons/cv-09-tracking/build_walk.mjs
// and check with:            node lessons/cv-09-tracking/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L9.md,
// sources/cv/portal/CV_portal_questions.md, sources/cv/portal/cv_lecture_9_mcqs.csv.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), slot = E("slot");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tb = (ref, o = {}) => ({ kind: "table", ref, ...o });
const R = (txt, moves, hinglish) => {
  const r = { text: txt };
  if (hinglish) r.hinglish = hinglish;
  if (moves && moves.length) r.moves = moves.flat(Infinity);
  return r;
};
const appear = (...ids) => ({ do: "appear", ids });
const hide = (...ids) => ({ do: "hide", ids });
const dim = (...ids) => ({ do: "dim", ids });
const mark = (...ids) => ({ do: "mark", ids });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const fly = (id, to) => ({ do: "fly", id, to });
const trace = (...path) => ({ do: "trace", path });
const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;
const c2 = (t, d) => cell(t, d);
// IoU matrices (the build turns each cell into 1 − IoU)
T("ws", ["D1", "D2"], [["T1", "0.9", "0.1"], ["T2", "0.2", "0.8"]], { corner: "IoU" });
T("p1a", ["D1", "D2"], [["T1", "0.7", "0.3"], ["T2", "0.2", "0.6"]], { corner: "IoU" });
T("p1b", ["D1", "D2"], [["T1", "0.10", "0.40"], ["T2", "0.20", "0.95"]], { corner: "cost" });
T("c1", ["D1", "D2"], [["T1", "0.6", "0.3"], ["T2", "0.5", "0.1"]], { corner: "IoU" });
T("decide", ["do this"], [
  ["need IDs, not just boxes", "detect + match"],
  ["which detection is which?", "1 − IoU cost + Hungarian"],
  ["fast objects lose IDs", "predict first (Kalman)"],
  ["IDs drop behind occluders", "ByteTrack second pass"],
  ["IDs swap when crossing", "appearance (DeepSORT)"],
  ["detection matches no track", "start a new track"],
  ["report tracker quality", "MOTA + ID switches"],
], { corner: "symptom" });
const decideRows = tables.decide.rows.map((r) => r.head);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "L9";

// two frames side by side: three cars in each
const frames = (aTxt = ["car", "car", "car"], bTxt = ["car", "car", "car"], o = {}) => [
  label("f1", "frame 1", 230, 80), label("f2", "frame 2", 770, 80),
  ...aTxt.map((t, i) => chip(`a${i}`, t, 230, 170 + i * 110, o.a ?? {})),
  ...bTxt.map((t, i) => chip(`b${i}`, t, 770, 190 + i * 110, o.b ?? {})),
];

// ===== c01 · Tracking by detection =====
C("c01", "Tracking by detection and persistent IDs",
  "MCQs ask what a detector cannot answer (which car is which across frames) and what a tracker adds: a persistent ID via tracking-by-detection = detect + match.",
  [
    S("c01-why", "why", "A detector has no memory",
      st(frames(), label("q", "same car?", 500, 300, { tone: "look", hidden: true })),
      [
        R("A detector from block 08 finds three cars in frame 1 and three cars in frame 2. It handles ==each frame on its own== and forgets everything in between.", []),
        R("So it cannot say whether the left car in frame 2 is the same car as the left car in frame 1. ++It has boxes but no memory++. For that we need an ID (identity number) that stays with each object.", [appear("q")]),
      ], { source: `${W} Part 1 (hook)` }),
    S("c01-pic", "picture", "Picture it: the school-trip head count",
      st(box("bus", "Bus stop", 200, 220, { w: 200 }), box("mus", "Museum", 800, 220, { w: 200 }),
        chip("c1", "30 heads", 200, 330), chip("c2", "30 heads", 800, 330),
        chip("riya", "Riya = Riya", 500, 460, { tone: "reason", hidden: true })),
      [
        R("A teacher on a school trip counts heads at every stop: 30 at the bus, 30 at the museum. Counting heads is like detection: ==how many, and where==.", [arrow("c1", "c2")]),
        R("But the teacher also knows that the girl at the museum is the same Riya who got off the bus. ++That knowing who is who, stop after stop++, is what this block adds.", [appear("riya")]),
      ], { source: "new analogy" }),
    S("c01-build", "build", "Linking boxes across two frames",
      st(frames(), slot("s0", "", 500, 470, H)),
      [
        R("Here are the same three cars in two frames. Each car has moved a little to the right and down.", []),
        R("We link each box in frame 1 to the box in frame 2 that ==belongs to the same car==. The arrows are the links.", [arrow("a0", "b0"), arrow("a1", "b1"), arrow("a2", "b2")]),
        R("Now give each linked pair one number. Car #1 stays #1 in frame 2, and so on. ++Those numbers, kept frame after frame, are the IDs++.", [set("a0", "#1"), set("b0", "#1"), set("a1", "#2"), set("b1", "#2"), set("a2", "#3"), set("b2", "#3"), tone("reason", "b0", "b1", "b2")]),
      ], { source: `${W} Part 1 (figure: arrows linking box 1 here to box 1 there)` }),
    S("c01-name", "name", "Name it: MOT, track, tracking-by-detection",
      st(code("n1", "tracker = detector + matching", 500, 110), code("n2", "track = one object's boxes, one ID", 500, 230, H),
        code("n3", "matching = data association", 500, 350, H), label("n4", "every frame", 500, 440, { tone: "reason", hidden: true })),
      [
        R("Following many objects with steady IDs is **multi-object tracking** (MOT). One object's chain of boxes under one ID is a **track**.", [appear("n2")]),
        R("The usual way is **tracking-by-detection**: run a detector on every frame, then match its new boxes to the existing tracks.", [appear("n4")]),
        R("Deciding which new box continues which track is **data association**. ==Almost all the work is this per-frame match==.", [appear("n3")], YR("detector bataata hai 'kya hai', tracker bataata hai 'kaun kaun hai'.")),
      ], { source: `${W} Part 1, key terms` }),
    S("c01-watch", "watchout", "Watch out: why boxes alone are not enough",
      st(code("w1", "speed = same car, two frames", 500, 130), code("w2", "doorway count without IDs ✗", 500, 260, { tone: "trap", hidden: true }),
        code("w3", "one person counted every frame", 500, 370, { tone: "trap", hidden: true }), code("w4", "with IDs: count each ID once ✓", 500, 490, { tone: "reason", hidden: true })),
      [
        R("Why can't a detector tell you how fast a car moves? Speed needs ==the same car in two frames== and the change in its position. Without IDs you do not know which box is that car.", []),
        R("Counting people through a doorway: without IDs, !!the same person is counted in every frame!! they appear in. With tracks, you count each ID once.", [appear("w2", "w3", "w4")]),
      ], { source: `${W} Reflect 1.1, 1.2` }),
    S("c01-check", "check", "Check: what a detector cannot answer",
      st(frames()),
      [R("A worksheet question. Pick what the detector misses and what tracking adds.")],
      { check: {
        prompt: "A per-frame detector finds three cars in frame 1 and three cars in frame 2. What question can the detector NOT answer, and what does a tracker add to solve it?",
        options: ["How many cars there are; a tracker counts them", "Which car in frame 2 is the same physical car as each car in frame 1; a tracker assigns a persistent ID to each object across frames", "What class each object is; a tracker classifies them", "Where the cars are; a tracker draws the boxes"],
        answer: 1,
        why: "A detector works one frame at a time and forgets between frames, so it cannot link frame 2's cars to frame 1's. A tracker matches new detections to existing tracks, so each object keeps one ID over time.",
        wrong: { 0: "The detector already counts three cars in each frame.", 2: "Naming the class is part of detection, not something tracking adds.", 3: "The boxes come from the detector; the tracker only links them over time." },
      }, source: "L9 worksheet MCQ 1" }),
    S("c01-exam", "exam", "Exam line: what tracking adds",
      st(code("e1", "detector: what is in this frame", 500, 160), code("e2", "tracker: which one is which", 500, 280, H), code("e3", "tracking = detection + matching", 500, 400, H)),
      [
        R("A short answer (Self-check S1) needs two parts. First, what a tracker adds: persistent IDs across frames, while a detector forgets between frames.", [appear("e2")]),
        R("[[Second, define tracking-by-detection: run a detector every frame, then match new detections to existing tracks]]. Tracking = detection + matching.", [appear("e3")]),
      ], { source: `${W} S1` }),
  ]);

// ===== c02 · Cost matrix =====
const wsCost = [["T1", "D1", "0.1"], ["T1", "D2", "0.9"], ["T2", "D1", "0.8"], ["T2", "D2", "0.2"]];
C("c02", "The cost matrix and why 1 − IoU",
  "Rows = tracks, columns = detections, cell = 1 − IoU. A good match (high IoU) must be cheap, because the solver minimises the total.",
  [
    S("c02-why", "why", "Which new box goes with which old one?",
      st(chip("t1", "T1", 200, 200), chip("t2", "T2", 200, 400), chip("d1", "D1", 800, 200), chip("d2", "D2", 800, 400),
        label("lt", "last frame", 200, 110), label("ld", "this frame", 800, 110), label("q", "4 possible pairs", 500, 300, { tone: "look", hidden: true })),
      [
        R("Last frame we had two objects, T1 and T2. This frame the detector gives two boxes, D1 and D2. ==Who continues whom?==", []),
        R("Every old object could pair with every new box: four pairs. We need one number per pair saying how good it is. We already have one: IoU (intersection over union), the box overlap from block 07.", [arrow("t1", "d1"), arrow("t1", "d2"), arrow("t2", "d1"), arrow("t2", "d2"), appear("q")]),
      ], { source: `${W} Part 2` }),
    S("c02-pic", "picture", "Picture it: the taxi dispatcher",
      st(code("p1", "taxi A → rider 1: 2 km", 500, 130), code("p2", "taxi A → rider 2: 9 km", 500, 230), code("p3", "taxi B → rider 1: 8 km", 500, 330), code("p4", "taxi B → rider 2: 3 km", 500, 430),
        label("low", "small = good", 500, 520, { tone: "reason", hidden: true })),
      [
        R("A taxi dispatcher writes down how far each taxi is from each rider. Then she sends each taxi to one rider so that ==the total driving is smallest==.", []),
        R("Notice the table holds costs: ++small numbers are good++. Our tracker will do the same, with overlap turned into a cost.", [appear("low")]),
      ], { source: "new analogy" }),
    S("c02-build", "build", "Fill the table cell by cell",
      tb("ws", { reason: "IoU: high = same object" }),
      [
        R("Rows are the old objects, columns the new boxes. Each cell holds their IoU. T1 and D1 overlap a lot: 0.9. T2 and D2: 0.8.", [mark(cell("T1", "D1"), cell("T2", "D2"))]),
        R("The solver we use next looks for the ==smallest total==, so a good pair must be cheap. Turn each overlap into one minus the overlap: 0.9 becomes 0.1.", [set(c2("T1", "D1"), "0.1"), tone("reason", c2("T1", "D1")), set("reason", "cost = 1 minus the overlap")]),
        R("Do the same for every cell: 0.1 becomes 0.9, 0.2 becomes 0.8, and 0.8 becomes 0.2. ++Big overlap, small cost++.", [set(c2("T1", "D2"), "0.9"), set(c2("T2", "D1"), "0.8"), set(c2("T2", "D2"), "0.2"), tone("reason", c2("T2", "D2")), tone("trap", c2("T1", "D2"), c2("T2", "D1"))]),
      ], { source: `${W} Part 2 worked example` }),
    S("c02-name", "name", "Name it: cost matrix, 1 − IoU cost",
      st(code("n1", "rows = tracks", 500, 110), code("n2", "columns = detections", 500, 210), code("n3", "cell = 1 − IoU", 500, 330, H), label("n4", "same place → cheap", 500, 430, { tone: "reason", hidden: true })),
      [
        R("This table is the **cost matrix**: one row per existing track, one column per new detection, and each cell the cost of matching them.", []),
        R("The natural cost is the **1 − IoU cost**. High overlap gives low cost, so ==boxes in the same place are cheap to match==. Appearance distance can also be the cost, as you will see.", [appear("n3", "n4")], YR("solver sasta dhoondhta hai, isliye 1 − IoU: zyada overlap = kam cost.")),
      ], { source: `${W} Part 2, key terms` }),
    S("c02-watch", "watchout", "Watch out: IoU as the cost",
      st(code("w1", "cost = IoU, then minimise ✗", 500, 150, { tone: "trap" }), code("w2", "picks the pairs that overlap least", 500, 260, { tone: "trap", hidden: true }),
        code("w3", "cost = 1 − IoU, minimise ✓", 500, 400, { tone: "reason", hidden: true })),
      [
        R("A tempting slip: put the IoU itself in the cells. The solver minimises, so !!it would choose the pairs that overlap least!!, exactly the wrong matches.", [appear("w2")]),
        R("Either flip it to 1 − IoU and minimise, or keep IoU and maximise. The worksheet and the exam use ++1 − IoU with minimising++ (Reflect 2.1, S3).", [appear("w3")]),
      ], { source: `${W} Reflect 2.1, S3` }),
    S("c02-check", "check", "Check: why 1 − IoU",
      st(code("c", "cost = 1 − IoU", 500, 250)),
      [R("A worksheet question on the reason behind the cost.")],
      { check: {
        prompt: "The cost in the association matrix is set to 1 minus IoU rather than IoU directly. Why?",
        options: ["IoU can be negative, and subtracting from 1 makes it positive", "The Hungarian algorithm minimises total cost; a good match has high IoU and therefore low cost, so the solver picks the best-overlapping pairs", "1 − IoU is faster to compute than IoU", "It makes the matrix symmetric so tracks and detections can swap roles"],
        answer: 1,
        why: "The solver looks for the smallest total cost. A good match overlaps a lot (high IoU), so it must get a small number: 1 − IoU does that. Boxes in the same place become cheap to match.",
        wrong: { 0: "IoU is always between 0 and 1, never negative.", 2: "You must compute IoU first anyway; the subtraction adds work, it does not save it.", 3: "Rows are tracks and columns are detections; 1 − IoU does not change that layout." },
      }, source: "L9 worksheet MCQ 11" }),
    S("c02-exam", "exam", "Exam line: set up the matrix",
      st(code("e1", "rows tracks · columns detections", 500, 170), code("e2", "cell = 1 − IoU", 500, 290, H), code("e3", "0.9 → 0.1 · 0.2 → 0.8", 500, 410, H)),
      [
        R("In a numerical, draw the table first: tracks as rows, detections as columns. Then convert every IoU to a cost.", [appear("e2")]),
        R("[[Write cost = 1 − IoU in the answer and say why: the solver minimises, so high overlap must be cheap]]. One line of reason earns the theory mark.", [appear("e3")]),
      ], { source: `${W} S3` }),
  ]);

// ===== c03 · Hungarian =====
const ab = (o = {}) => [chip("t1", "T1", 220, 200), chip("t2", "T2", 220, 420), chip("d1", "D1", 780, 200), chip("d2", "D2", 780, 420),
  code("tot", o.tot ?? "total = ?", 500, 540, { hidden: !!o.hideTot })];
C("c03", "The Hungarian algorithm: cheapest total, not greedy",
  "Contest 1: IoU 0.6/0.3/0.5/0.1 → costs 0.4/0.7/0.5/0.9 → swap T1→D2, T2→D1 = 1.2 beats 1.3. Compare whole assignments; never grab the cheapest cell.",
  [
    S("c03-why", "why", "One box per object, and the smallest total",
      st(ab({ hideTot: true }), label("r", "each box used once", 500, 310, { tone: "look" })),
      [
        R("Each new box can continue only one object, and each object takes only one new box. So we cannot just give every object its favourite box: ==two might want the same one==.", []),
        R("With two objects and two boxes there are only two ways to pair them: straight across, or crossed. ++We want the way with the smallest total cost++.", [arrow("t1", "d1"), arrow("t2", "d2")]),
      ], { source: `${W} Part 2` }),
    S("c03-build1", "build", "Worked example: 0.3 against 1.7",
      st(ab(), code("c", "costs: T1 [0.1, 0.9] · T2 [0.8, 0.2]", 500, 80)),
      [
        R("Use the costs we just built. Straight across: T1→D1 costs 0.1 and T2→D2 costs 0.2.", [arrow("t1", "d1", "0.1"), arrow("t2", "d2", "0.2")]),
        R("Add them: ==0.1 + 0.2 = 0.3==.", [set("tot", "straight: 0.1 + 0.2 = 0.3"), tone("reason", "tot")]),
        R("Crossed: T1→D2 costs 0.9 and T2→D1 costs 0.8, total 1.7. ++0.3 is far smaller++, so T1 keeps D1, T2 keeps D2, and both IDs are preserved.", [arrow("t1", "d2", "0.9"), arrow("t2", "d1", "0.8"), set("tot", "crossed: 0.9 + 0.8 = 1.7 ✗")]),
      ], { source: `${W} Part 2 worked example; S2` }),
    S("c03-build2", "build", "Practice P1a: fill and compare",
      tb("p1a", { reason: "IoU first" }),
      [
        R("Practice P1a gives IoUs 0.7, 0.3 for T1 and 0.2, 0.6 for T2. First turn each into a cost.", [set(c2("T1", "D1"), "0.3"), set(c2("T1", "D2"), "0.7"), set(c2("T2", "D1"), "0.8"), set(c2("T2", "D2"), "0.4"), set("reason", "costs = 1 − IoU")]),
        R("Straight across: ==0.3 + 0.4 = 0.7==.", [tone("reason", c2("T1", "D1"), c2("T2", "D2")), set("reason", "straight: 0.3 + 0.4 = 0.7")]),
        R("Crossed: 0.7 + 0.8 = 1.5. So D1 continues T1 and D2 continues T2, total 0.7. ++Always write both totals++ before you choose.", [tone("trap", c2("T1", "D2"), c2("T2", "D1")), set("reason", "crossed: 0.7 + 0.8 = 1.5 → pick 0.7")]),
      ], { source: `${W} Practice P1a; MCQ 6` }),
    S("c03-name", "name", "Name it: assignment problem, Hungarian algorithm",
      st(code("n1", "match one-to-one, smallest total", 500, 130), code("n2", "solver: Hungarian algorithm", 500, 250, H),
        code("n3", "linear_sum_assignment(cost)", 500, 370, H), label("n4", "scipy.optimize", 500, 450, { hidden: true })),
      [
        R("Matching two sets one-to-one at the minimum total cost is the **assignment problem**.", []),
        R("The **Hungarian algorithm** solves it exactly. Treat it as a black box: ==rows in, cheapest one-to-one assignment out==. It works for any size, not just 2×2.", [appear("n2")]),
        R("In code it is one call from SciPy, which returns the matched row and column indices.", [appear("n3", "n4")], YR("Hungarian = poora total sabse sasta, ek-ek cell nahi.")),
      ], { source: `${W} Part 2; In code` }),
    S("c03-build3", "watchout", "Watch out: greedy grabs the cheapest cell and loses",
      tb("p1b", { reason: "costs already 1 − IoU" }),
      [
        R("Practice P1b. A greedy rule says: grab the cheapest single cell first. That is T1→D1 at 0.10.", [mark(c2("T1", "D1")), tone("look", c2("T1", "D1"))]),
        R("Now T2 is forced to take D2, which costs 0.95. Greedy total: ==0.10 + 0.95 = 1.05==.", [tone("trap", c2("T2", "D2")), set("reason", "greedy: 0.10 + 0.95 = 1.05")]),
        R("The other assignment: T1→D2 (0.40) + T2→D1 (0.20) = 0.60. Cheaper! ++One cheap cell locked us into an expensive rest++. That is why trackers use the Hungarian algorithm.", [tone("reason", c2("T1", "D2"), c2("T2", "D1")), set("reason", "optimal: 0.40 + 0.20 = 0.60 < 1.05")]),
      ], { source: `${W} Practice P1b; MCQ 7` }),
    S("c03-watch", "watchout", "Watch out: the best pair is not in the answer",
      tb("c1", { reason: "Contest 1 IoUs" }),
      [
        R("The Contest 1 matrix. T1 and D1 overlap most (0.6), so it is tempting to pair them. First convert: costs 0.4, 0.7 for T1 and 0.5, 0.9 for T2.", [set(c2("T1", "D1"), "0.4"), set(c2("T1", "D2"), "0.7"), set(c2("T2", "D1"), "0.5"), set(c2("T2", "D2"), "0.9"), set("reason", "costs = 1 − IoU")]),
        R("Taking T1→D1 forces T2 into its worst cell, 0.9. !!The best single pair drags the total up!!. Work out both totals yourself in the check.", [tone("trap", c2("T2", "D2")), mark(c2("T1", "D1"))]),
      ], { source: "Contest 1 (Hungarian on 1 − IoU)" }),
    S("c03-check", "check", "Check: the Contest 1 matrix",
      tb("c1"),
      [R("A real Contest 1 question. Convert, add both assignments, pick the smaller.")],
      { check: {
        prompt: "IoUs between tracks and detections: T1-D1 0.6, T1-D2 0.3, T2-D1 0.5, T2-D2 0.1. Cost = 1 − IoU. Which assignment does the Hungarian algorithm pick, and what is the total cost?",
        options: ["T1→D1, T2→D2, total 1.3", "T1→D2, T2→D1, total 1.2", "T1→D1, T2→D1, total 0.9", "T1→D2, T2→D1, total 0.8"],
        answer: 1,
        why: "Costs are T1 [0.4, 0.7] and T2 [0.5, 0.9]. Straight across: 0.4 + 0.9 = 1.3. Crossed: 0.7 + 0.5 = 1.2. The Hungarian algorithm minimises the total, so it picks the crossed pairing, even though T1-D1 is the best single pair.",
        wrong: { 0: "1.3 is the greedy answer: grabbing T1-D1 (0.4) forces T2 into its worst cell (0.9).", 2: "D1 cannot go to both tracks: the matching must be one-to-one.", 3: "0.8 adds the IoUs 0.3 + 0.5, not the costs 1 − IoU." },
      }, source: "Contest 1 (portal stem and key; options rebuilt)" }),
    S("c03-exam", "exam", "Exam line: the 2×2 recipe",
      st(code("e1", "1. IoU → cost = 1 − IoU", 500, 110), code("e2", "2. straight total", 500, 210, H), code("e3", "3. crossed total", 500, 310, H), code("e4", "4. pick the smaller, name the IDs", 500, 410, H)),
      [
        R("Every association numerical has the same four steps. Convert, then add the straight pairs, then the crossed pairs.", [appear("e2", "e3")]),
        R("[[Pick the smaller total and say who keeps which ID; mention that greedy can fail, so a solver is used]]. Worksheet 0.3, P1a 0.7, P1b 0.60, Contest 1 1.2.", [appear("e4")]),
      ], { source: `${W} Practice P1; Contest 1` }),
  ]);

// ===== c04 · Kalman: predict, match, update =====
C("c04", "Predict, match, update: the Kalman filter",
  "Each frame: predict every track forward (Kalman), match detections to the predictions (cost matrix + Hungarian), update. Fast objects keep IDs; hidden ones coast.",
  [
    S("c04-why", "why", "The fast cyclist loses its number",
      st(chip("old", "last box", 230, 260), chip("new", "new box", 770, 260), label("gap", "hardly overlap", 500, 260, { tone: "trap", hidden: true }),
        code("cost", "cost ≈ 0.95 → no match", 500, 420, { tone: "trap", hidden: true })),
      [
        R("A cyclist rides fast. Between two frames her box moves a long way. We have been matching the new box against ==last frame's box==.", [arrow("old", "new")]),
        R("The two boxes hardly overlap, so IoU is near 0 and the cost near 1. The match fails, and ++she gets a new ID although nothing hid her++ (Practice P2c).", [appear("gap", "cost")]),
      ], { source: `${W} Part 3 hook; Practice P2c` }),
    S("c04-build1", "build", "Predict where she should be now",
      st(code("info", "at 100 pixels, moving +20 per frame", 500, 90),
        chip("trk", "T1 at 100", 220, 250), slot("s120", "", 560, 250, H), chip("det", "D at 120", 560, 400, H),
        code("calc", "predict: 100 + 20 = 120", 500, 520, H)),
      [
        R("Keep two numbers per track: where it is and how fast it moves. Our cyclist is at 100 pixels and moves +20 pixels each frame.", []),
        R("Before matching, ==slide the track forward==: 100 + 20 = 120. That ghost position is the prediction.", [appear("calc"), fly("trk", "s120"), set("trk", "T1 guess 120"), tone("muted", "trk")]),
        R("The new detection lands at 120, right on the prediction. Overlap is high, cost is low, and ++the match succeeds++.", [appear("det"), mark("trk", "det"), tone("reason", "det")]),
      ], { source: `${W} Part 3; toy numbers new` }),
    S("c04-build2", "build", "Correct the guess with what we saw",
      st(code("g", "guess 120 · seen 124", 500, 120), code("u", "new estimate ≈ 123, speed ≈ +23", 500, 260, H),
        code("nx", "next guess ≈ 146", 500, 400, H), label("l", "guess, check, adjust", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Real detections are never exactly on the guess. Say the box is seen at 124, not 120.", []),
        R("The tracker ==corrects itself==: it moves its estimate toward 124 and nudges the speed up a little (rough numbers, for the idea only).", [appear("u")]),
        R("Then it guesses the next frame from the corrected values, and the cycle repeats. ++Predict, then correct, every frame++.", [appear("nx", "l")]),
      ], { source: `${W} Part 3 ("predict then correct"); illustrative numbers new` }),
    S("c04-build3", "build", "Hidden behind a pole for two frames",
      st(chip("f1", "f1 seen", 110, 220), chip("f2", "f2 seen", 300, 220), box("pole", "pole", 500, 120, { w: 110 }),
        chip("f3", "f3 guess", 500, 220, { tone: "muted", hidden: true }), chip("f4", "f4 guess", 700, 220, { tone: "muted", hidden: true }), chip("f5", "f5 seen", 890, 220, { hidden: true }),
        code("id", "ID #4 all the way", 500, 420, { tone: "reason", hidden: true })),
      [
        R("A walker, ID #4, is seen in frames 1 and 2. In frames 3 and 4 she is behind a pole: ==no detection at all==.", [arrow("f1", "f2")]),
        R("The tracker keeps sliding her track forward on its speed, with nothing to correct against. The track stays alive on guesses.", [appear("f3", "f4"), arrow("f2", "f3"), arrow("f3", "f4")]),
        R("In frame 5 she reappears right where the guess said. She matches the same track, so ++she keeps ID #4++ instead of becoming a new person.", [appear("f5", "id"), arrow("f4", "f5"), tone("reason", "f5")]),
      ], { source: `${W} Reflect 3.2` }),
    S("c04-name1", "name", "Name it: motion model, Kalman filter, the loop",
      st(chip("p", "predict", 200, 300), chip("m", "match", 500, 300), chip("u", "update", 800, 300),
        label("pl", "Kalman", 200, 380, H), label("ml", "cost matrix + Hungarian", 500, 380, H), label("ul", "correct the track", 800, 380, H)),
      [
        R("Predicting where a track goes next from its recent movement is the job of a **motion model**. The usual one is the **Kalman filter**: it keeps position and speed, predicts, then corrects.", [appear("pl")]),
        R("Each frame runs the **predict-match-update loop**: predict every track, match detections to the predictions, update each track with its match.", [arrow("p", "m"), arrow("m", "u"), appear("ml", "ul"), trace("p", "m", "u")], YR("har frame: predict → match → update. Kalman ka maths nahi, bas kaam yaad rakho.")),
        R("You do not need the filter's maths. ++Just know it supplies the prediction the cost matrix matches against++.", []),
      ], { source: `${W} Part 3, key terms` }),
    S("c04-name2", "name", "Name it: occlusion, coasting",
      st(code("n1", "hidden object = occlusion", 500, 150), code("n2", "keep predicting = coasting", 500, 280, H), label("n3", "ID survives the gap", 500, 390, { tone: "reason", hidden: true })),
      [
        R("An object briefly hidden, so it is undetected or only faintly detected, is under **occlusion**. Poles, other people and cars cause it.", []),
        R("Keeping a track alive on predictions alone, with no detection, is **coasting**. ==When the object comes back near the guess, it is matched to the same track==, so the ID survives.", [appear("n2", "n3")]),
      ], { source: `${W} Part 4; Reflect 3.2; Practice P2a fix` }),
    S("c04-watch", "watchout", "Watch out: match against the guess, not the stale box",
      st(code("w1", "match new box to last-frame box ✗", 500, 150, { tone: "trap" }), code("w2", "match new box to predicted box ✓", 500, 270, { tone: "reason", hidden: true }),
        code("w3", "order: predict → match → update", 500, 410, H)),
      [
        R("A common slip in written answers: !!matching against where the object was!!. For slow objects it works; for fast ones the boxes stop overlapping and IDs are lost.", [appear("w2")]),
        R("Also keep the order. You cannot update a track before you know its match, and matching before predicting uses stale boxes. ++Predict, match, update++.", [appear("w3")]),
      ], { source: `${W} Reflect 3.1; S4` }),
    S("c04-check", "check", "Check: the loop order",
      st(chip("a", "predict", 200, 300), chip("b", "match", 500, 300), chip("c", "update", 800, 300)),
      [R("A worksheet question. Choose the order of the three steps in each frame.")],
      { check: {
        prompt: "The predict-then-match loop has three steps per frame. Which is the correct order?",
        options: ["Match detections, then predict next positions, then update tracks", "Update tracks, then match detections, then predict", "Predict next positions, match detections to predictions via the cost matrix, update tracks with matched detections", "Predict, then update tracks, then match detections"],
        answer: 2,
        why: "First predict where each track should be now, so matching compares new detections with up-to-date positions. Then match with the cost matrix and the Hungarian algorithm. Then update each track with the detection it was matched to.",
        wrong: { 0: "Matching before predicting compares new boxes with stale last-frame boxes.", 1: "You cannot update a track before you know which detection belongs to it.", 3: "The update needs the match result, so matching must come before updating." },
      }, source: "L9 worksheet MCQ 14" }),
    S("c04-exam", "exam", "Exam line: predict-match-update",
      st(code("e1", "predict (Kalman: position + speed)", 500, 150), code("e2", "match (1 − IoU, Hungarian)", 500, 270, H), code("e3", "update (correct with detection)", 500, 390, H)),
      [
        R("Self-check S4 asks you to explain the loop and what the Kalman filter contributes. Name the three steps in order.", [appear("e2", "e3")]),
        R("[[Say the Kalman filter keeps position and velocity, supplies the prediction the cost matrix matches against, and corrects itself when the detection arrives]]. Add: fast objects keep IDs and hidden ones coast.", []),
      ], { source: `${W} S4` }),
  ]);

// ===== c05 · SORT and DeepSORT =====
C("c05", "SORT and DeepSORT: appearance fixes crossings",
  "SORT = Kalman + Hungarian on 1 − IoU. When two objects cross and IDs swap, add appearance (re-ID) features to the cost: DeepSORT.",
  [
    S("c05-why", "why", "Two people cross paths",
      st(chip("r1", "#1 red shirt", 180, 180), chip("b1", "#2 blue shirt", 180, 420),
        chip("mid", "boxes overlap", 500, 300, { tone: "look", hidden: true }),
        chip("r2", "#1 blue shirt", 820, 180, { tone: "trap", hidden: true }), chip("b2", "#2 red shirt", 820, 420, { tone: "trap", hidden: true })),
      [
        R("Two people walk toward each other: #1 in a red shirt, #2 in a blue shirt. In the middle frames ==their boxes overlap almost completely==.", [appear("mid"), arrow("r1", "mid"), arrow("b1", "mid")]),
        R("After they pass, overlap alone cannot say who is who; both pairings look equally good. Our tracker guesses wrong: ++the numbers have swapped++ (Practice P2b).", [appear("r2", "b2"), arrow("mid", "r2"), arrow("mid", "b2")]),
      ], { source: `${W} Practice P2b` }),
    S("c05-build", "build", "Add how each person looks to the cost",
      st(code("c0", "cost = 1 − IoU", 500, 90), code("c1", "+ how different they look", 500, 190, H),
        chip("r2", "#1 red shirt", 300, 360, { hidden: true }), chip("b2", "#2 blue shirt", 700, 360, { hidden: true }),
        label("ok", "red stays #1, blue stays #2", 500, 470, { tone: "reason", hidden: true })),
      [
        R("At the crossing both overlaps are about the same, so the overlap cost cannot decide.", []),
        R("Add a second part to each cell: ==how different the two boxes look==, from a small network that describes appearance. Red shirt versus blue shirt is a big difference.", [appear("c1")]),
        R("Now red-to-red is cheap and red-to-blue is expensive, whatever the overlap. ++The IDs survive the crossing++.", [appear("r2", "b2", "ok")]),
      ], { source: `${W} DECIDE table; Practice P2b` }),
    S("c05-name", "name", "Name it: SORT, DeepSORT, appearance feature",
      st(code("n1", "SORT = Kalman + Hungarian on 1 − IoU", 500, 120), code("n2", "DeepSORT = SORT + appearance", 500, 250, H), code("n3", "re-ID: how it looks", 500, 380, H)),
      [
        R("The plain recipe you have learned, Kalman prediction plus Hungarian matching on 1 − IoU, is called **SORT** (Simple Online and Realtime Tracking). Fast, but it only knows overlap.", []),
        R("**DeepSORT** adds an **appearance feature** to the cost: a learned description of how an object looks, also called a re-ID (re-identification) feature. ==Identity, not just overlap, decides==.", [appear("n2", "n3")], YR("crossing pe ID swap? DeepSORT: kapde dekh ke pehchano.")),
      ], { source: `${W} key terms; DECIDE table` }),
    S("c05-watch", "watchout", "Watch out: which fix for which failure",
      st(code("w1", "IDs swap when crossing → DeepSORT", 500, 150, { tone: "reason" }), code("w2", "IDs swap → keep faint boxes ✗", 500, 270, { tone: "trap", hidden: true }),
        code("w3", "bigger Kalman box ✗ (more overlap)", 500, 390, { tone: "trap", hidden: true })),
      [
        R("Students mix up the fixes. !!A swap at a crossing is not fixed by keeping faint boxes!!: both people are clearly visible. Overlap is the problem, so appearance is the fix.", [appear("w2")]),
        R("Making the predicted box bigger only increases overlap and makes the confusion worse. Appearance re-matches an object even after a gap, ++because it remembers the look++.", [appear("w3")]),
      ], { source: `${W} MCQ 9 distractors` }),
    S("c05-check", "check", "Check: the crossing swap",
      st(chip("a", "#1 red", 300, 300), chip("b", "#2 blue", 700, 300)),
      [R("A worksheet question quoting the decision table. Pick the fix and its reason.")],
      { check: {
        prompt: "Two people cross paths and their IDs swap after the crossing. The worksheet's decision table maps this to a specific fix. What is that fix and why does it help?",
        options: ["Use ByteTrack's second pass; low-confidence detections at the crossing resolve which ID belongs to which person", "Add appearance features to the cost (DeepSORT approach); even when boxes overlap, a person's appearance (face, clothing) distinguishes them and prevents the swap", "Increase the IoU threshold in the cost matrix; stricter overlap requirements prevent both IDs from matching the crossing region", "Increase the Kalman filter's uncertainty; a larger predicted box at the crossing covers both people and avoids the swap"],
        answer: 1,
        why: "During a crossing both boxes overlap heavily, so 1 − IoU cannot tell who is who. DeepSORT adds an appearance (re-identification) feature to the cost, so the red shirt matches the red shirt whatever the overlap.",
        wrong: { 0: "ByteTrack rescues faint, half-hidden objects; it does not separate two clearly visible, overlapping people.", 2: "A stricter overlap rule would reject both matches, not decide which is which.", 3: "A bigger predicted box adds overlap and makes the confusion worse." },
      }, source: "L9 worksheet MCQ 9" }),
    S("c05-exam", "exam", "Exam line: SORT vs DeepSORT",
      st(code("e1", "SORT: overlap only, fast", 500, 170), code("e2", "DeepSORT: + appearance, fixes swaps", 500, 300, H)),
      [
        R("If asked to compare: SORT uses Kalman prediction and Hungarian matching on 1 − IoU only.", [appear("e2")]),
        R("[[DeepSORT adds an appearance (re-ID) feature to the cost, so IDs survive crossings; give the crossing-people example]]. It costs a small extra network per box.", []),
      ], { source: `${W} DECIDE table; Practice P2b` }),
  ]);

// ===== c06 · ByteTrack =====
C("c06", "ByteTrack: a second pass with low-confidence boxes",
  "Contest 1: ByteTrack keeps low-confidence boxes for a second matching pass (high first, then leftover tracks vs faint boxes), so half-hidden objects keep their IDs. No new network.",
  [
    S("c06-why", "why", "New IDs behind every lamppost",
      st(chip("t", "#7 walking", 180, 250), box("lamp", "lamppost", 500, 140, { w: 160 }), chip("faint", "faint box 0.3", 500, 250, { tone: "muted" }),
        chip("n", "#12 ?!", 820, 250, { tone: "trap", hidden: true }), label("drop", "thrown away", 500, 330, { tone: "trap", hidden: true })),
      [
        R("A pedestrian, #7, walks behind a lamppost. Half of her is hidden, so the detector still finds her but ==with low confidence, 0.3==.", [arrow("t", "faint")]),
        R("Most trackers throw away boxes below a confidence cut-off. Her track gets nothing to match, dies, and when she steps out she is ++a brand-new #12++ (Practice P2a).", [appear("drop", "n"), tone("trap", "faint")]),
      ], { source: `${W} Part 4 hook; Practice P2a` }),
    S("c06-build", "build", "Two passes over the boxes",
      st(chip("t1", "T1", 170, 150), chip("t2", "T2", 170, 300), chip("t3", "T3", 170, 450),
        chip("d1", "D1 0.9", 830, 150), chip("d2", "D2 0.8", 830, 300), chip("d3", "D3 0.3", 830, 450, { tone: "muted" }),
        label("p1", "pass 1: confident boxes", 500, 60), label("p2", "pass 2: leftover vs faint", 500, 545, { hidden: true })),
      [
        R("Three tracks and three detections. D1 and D2 are confident; D3 (0.3) is the half-hidden pedestrian.", []),
        R("Pass 1: match tracks to the ==confident boxes only==. T1 gets D1 and T2 gets D2. T3 is left over.", [arrow("t1", "d1"), arrow("t2", "d2"), tone("reason", "t1", "t2"), tone("trap", "t3")]),
        R("Pass 2: before giving up on T3, try the faint boxes. T3 matches D3 cheaply, so ++the track stays alive and keeps its ID++.", [appear("p2"), arrow("t3", "d3"), tone("reason", "t3", "d3")]),
      ], { source: `${W} Part 4` }),
    S("c06-name", "name", "Name it: ByteTrack, ID switch, low-confidence detection",
      st(code("n1", "faint box kept, not thrown away", 500, 120), code("n2", "pass 1 high · pass 2 low", 500, 240, H),
        code("n3", "fewer ID changes", 500, 360, H), label("n4", "no new network", 500, 450, { tone: "reason", hidden: true })),
      [
        R("A faint or partly hidden box is a **low-confidence detection**. When a track dies and the same object returns with a new number, that is an **ID switch**, tracking's headline failure.", [appear("n3")]),
        R("**ByteTrack** keeps the low-confidence detections and uses them in a ==second association pass== for leftover tracks.", [appear("n2")]),
        R("It adds ++no new network++, just smarter use of the cost matrix. You feed it all the detector's boxes, faint ones included.", [appear("n4")], YR("ByteTrack: kamzor box mat phenko, doosre round mein use karo.")),
      ], { source: `${W} Part 4, key terms; In code` }),
    S("c06-watch", "watchout", "Watch out: ByteTrack is not DeepSORT",
      st(code("w1", "ByteTrack: keeps faint boxes", 500, 130, { tone: "reason" }), code("w2", "DeepSORT: adds appearance", 500, 230, { tone: "reason" }),
        code("w3", "ByteTrack = new network ✗", 500, 360, { tone: "trap", hidden: true }), code("w4", "ByteTrack = higher threshold ✗", 500, 460, { tone: "trap", hidden: true })),
      [
        R("The Contest 1 options mix the trackers. !!ByteTrack does not add an appearance network!!; that is DeepSORT.", [appear("w3")]),
        R("It also does not raise the confidence threshold; it does the opposite and keeps what others discard. ++Why fewer ID switches?++ The faint box keeps the track fed, so it never dies and never returns as a new number.", [appear("w4")]),
      ], { source: `${W} Reflect 4.1; Contest 1 distractors` }),
    S("c06-check", "check", "Check: ByteTrack's key idea",
      st(chip("a", "pass 1", 300, 300), chip("b", "pass 2", 700, 300)),
      [R("A real Contest 1 question. Pick ByteTrack's one idea.")],
      { check: {
        prompt: "What is ByteTrack's key idea?",
        options: ["It adds an appearance (re-identification) network to the matching cost", "It keeps low-confidence boxes and uses them in a second matching pass", "It raises the detector's confidence threshold so only sure boxes are matched", "It replaces the Kalman filter with a transformer"],
        answer: 1,
        why: "Half-hidden objects give low-confidence boxes. Most trackers drop them, the track dies and the object returns with a new ID. ByteTrack matches confident boxes first, then matches leftover tracks to the faint boxes, so the ID survives. No new network is added.",
        wrong: { 0: "Adding appearance features is DeepSORT, the fix for ID swaps at crossings.", 2: "That is the opposite: ByteTrack keeps the boxes that other trackers throw away.", 3: "ByteTrack keeps the usual motion model; its only change is the second association pass." },
      }, source: "Contest 1 (portal stem and key; options rebuilt)" }),
    S("c06-exam", "exam", "Exam line: ByteTrack in one breath",
      st(code("e1", "keep low-confidence boxes", 500, 150), code("e2", "pass 1: high · pass 2: leftover vs low", 500, 270, H), code("e3", "rescues occluded → fewer ID switches", 500, 390, H)),
      [
        R("Self-check S5: \"What is ByteTrack's one key idea, and which failure does it reduce?\" Give the idea, then the two passes.", [appear("e2")]),
        R("[[End with the failure: it rescues partly hidden objects and so reduces ID switches, with no new network]]. One line on why: the faint box keeps the track fed, so it never dies.", [appear("e3")]),
      ], { source: `${W} S5` }),
  ]);

// ===== c07 · Metrics =====
C("c07", "Tracking metrics: MOTA and ID switches",
  "MOTA combines misses, false positives and ID switches; standard form MOTA = 1 − (FN + FP + IDSW)/GT. Report MOTA and ID switches, not per-frame mAP alone.",
  [
    S("c07-why", "why", "Good boxes, jumping labels",
      st(chip("a", "ID 3", 180, 250), chip("b", "ID 7", 400, 250), chip("c", "ID 3", 620, 250), chip("d", "ID 9", 840, 250),
        label("l", "same person, four frames", 500, 150), label("ok", "every box in the right place", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Watch one person over four frames. Every box sits ==exactly on her==, so a per-frame detection score looks excellent.", [appear("ok")]),
        R("But her label jumps: 3, 7, 3, 9. For counting or following one person, this output is useless. ++A tracker needs a score that sees identity++ (Reflect 4.2).", [tone("trap", "b", "d")]),
      ], { source: `${W} Reflect 4.2; S6` }),
    S("c07-build", "build", "Score a clip by hand",
      st(code("g", "100 ground-truth boxes in the clip", 500, 90), code("e1", "10 missed · 5 false alarms · 3 ID changes", 500, 190, H),
        code("sum", "errors = 10 + 5 + 3 = 18", 500, 300, H), code("res", "score = 1 − 18/100 = 0.82", 500, 410, { tone: "reason", hidden: true }),
        text("note", "standard formula, beyond the worksheet", 500, 510, { w: 480, hidden: true })),
      [
        R("Over a clip, the true objects in all frames add up to 100 boxes. The tracker missed 10, drew 5 false boxes and changed an ID 3 times.", [appear("e1")]),
        R("Each kind of error counts equally. Add them: ==10 + 5 + 3 = 18==.", [appear("sum")]),
        R("Divide by the 100 true boxes and take it from 1: 1 − 18/100 = 0.82. ++Fewer errors of any kind, higher score++.", [appear("res", "note")]),
      ], { source: "new example; standard CLEAR-MOT formula" }),
    S("c07-name", "name", "Name it: MOTA",
      st(code("f", "MOTA = 1 − (FN + FP + IDSW) / GT", 500, 130), code("k1", "FN misses · FP false alarms", 500, 250), code("k2", "IDSW ID switches · GT true boxes", 500, 350),
        text("w", "worksheet: combines misses, false alarms, ID switches", 500, 460, { w: 680 })),
      [
        R("That score is **MOTA** (multi-object tracking accuracy). FN are false negatives (misses), FP false positives (false alarms), IDSW the ID switches, and GT the ground-truth boxes.", []),
        R("The worksheet only says MOTA ==combines misses, false positives and ID switches== into one number. The formula is the standard form; use it if a numerical gives counts.", [], YR("MOTA mein teeno galtiyan: miss, false alarm, ID switch.")),
      ], { source: `${W} Part 4; formula: standard CLEAR-MOT definition` }),
    S("c07-watch", "watchout", "Watch out: read the two numbers together",
      st(code("a", "high MOTA, many ID switches", 500, 120), label("al", "boxes fine, labels jump", 500, 190, { tone: "trap", hidden: true }),
        code("b", "low MOTA, few ID switches", 500, 320), label("bl", "detector misses or false alarms", 500, 390, { tone: "trap", hidden: true }),
        code("c", "report MOTA + ID switches, not mAP alone", 500, 510, { tone: "reason", hidden: true })),
      [
        R("Many ID switches with decent MOTA: the boxes are right but ==identities keep changing==, the failure tracking exists to prevent.", [appear("al")]),
        R("Low MOTA with few ID switches: identities hold, so !!the problem is detection!!: misses or false positives (a worksheet MCQ). Per-frame mAP (mean average precision) alone hides identity errors, so report both.", [appear("bl", "c")]),
      ], { source: `${W} S6; MCQ 5, 15; DECIDE table` }),
    S("c07-check", "check", "Check: compute MOTA",
      st(code("q", "GT 100 · FN 10 · FP 5 · IDSW 3", 500, 250)),
      [R("Use the standard formula you just saw. Type the value to two decimals.")],
      { check: {
        prompt: "Over a clip there are 100 ground-truth object-frames, 10 misses, 5 false positives and 3 ID switches. Using MOTA = 1 − (FN + FP + IDSW)/GT, what is MOTA?",
        answer: "0.82",
        why: "Add the three error counts: 10 + 5 + 3 = 18. Divide by the 100 ground-truth boxes: 0.18. Subtract from 1: MOTA = 0.82. A miss, a false alarm and an ID switch each cost the same.",
        wrong: { "0.18": "0.18 is the error share; MOTA is 1 minus it.", "0.85": "0.85 leaves out the 3 ID switches, which MOTA does count." },
      }, source: "new numerical (standard MOTA formula; L9 Part 4)" }),
    S("c07-exam", "exam", "Exam line: tracking metrics",
      st(code("e1", "MOTA: misses + FP + ID switches", 500, 160), code("e2", "ID switches: identity failures", 500, 280, H), code("e3", "symptom: labels jump or swap", 500, 400, H)),
      [
        R("Self-check S6: boxes accurate but IDs keep changing. Name the metric: the ID-switch count, and MOTA, which includes it.", [appear("e2")]),
        R("[[Describe the user-visible symptom: boxes in the right places but labels jumping or swapping; per-frame mAP alone would hide it]]. Mention counting or following one player as the task that breaks.", [appear("e3")]),
      ], { source: `${W} S6` }),
  ]);

// ===== c08 · DECIDE =====
C("c08", "Diagnose a tracker: the DECIDE table",
  "Revision quizzes quote the DECIDE table: occlusion → ByteTrack; crossing swap → DeepSORT; fast → predict first; no match → new track; report MOTA + ID switches.",
  [
    S("c08-why", "why", "Symptom first, then the fix",
      st(code("s1", "behind a lamppost → new ID", 500, 130), code("s2", "two people cross → IDs swap", 500, 250), code("s3", "fast cyclist → new ID", 500, 370),
        label("l", "three symptoms, three fixes", 500, 470, { tone: "look" })),
      [
        R("Exam questions describe what goes wrong on screen and ask for the cause and the fix. The three Practice P2 cases look alike, ==a wrong or new ID==, but each has a different cause.", []),
        R("The worksheet collects every case in one decision table. ++Learn it row by row++, because the instructor's quizzes quote it.", []),
      ], { source: `${W} Practice P2; DECIDE table` }),
    S("c08-build", "build", "The table, row by row",
      tb("decide", { hidden: decideRows.slice(1).flatMap((r) => [r, cell(r, "do this")]) }),
      [
        R("Row 1: need IDs, not just boxes? Detect every frame and match. Row 2: which detection continues which track? ==1 − IoU cost and the Hungarian algorithm==.", [appear(decideRows[1], cell(decideRows[1], "do this"))]),
        R("Row 3: fast objects lose IDs? Predict first. Row 4: IDs drop during brief occlusion? ByteTrack's second pass.", [appear(decideRows[2], cell(decideRows[2], "do this"), decideRows[3], cell(decideRows[3], "do this"))]),
        R("Row 5: IDs swap at a crossing? Add appearance (DeepSORT). Row 6: a detection matches no track? ++Start a new track++.", [appear(decideRows[4], cell(decideRows[4], "do this"), decideRows[5], cell(decideRows[5], "do this"))]),
        R("Row 7: report MOTA and ID switches, not per-frame scores alone.", [appear(decideRows[6], cell(decideRows[6], "do this"))], YR("symptom padho, table ki row yaad karo, fix likho.")),
      ], { source: `${W} DECIDE table` }),
    S("c08-name", "name", "The three P2 diagnoses",
      st(text("a", "lamppost: faint box dropped, track dies → ByteTrack or coasting", 500, 140, { w: 900 }),
        text("b", "crossing: overlap can't tell them apart → appearance (DeepSORT)", 500, 270, { w: 900, hidden: true }),
        text("c", "cyclist: stale box barely overlaps → predict with the motion model", 500, 400, { w: 900, hidden: true })),
      [
        R("Practice P2 gives three symptoms. (a) New IDs behind a lamppost: the faint box was thrown away and the track died. Fix with ByteTrack's second pass, or let the track coast.", []),
        R("(b) IDs swap at a crossing: overlap cannot separate them; add appearance. (c) A fast cyclist loses its ID: ==the old box no longer overlaps==; predict first.", [appear("b", "c")]),
      ], { source: `${W} Practice P2a–c` }),
    S("c08-watch", "watchout", "Watch out: a new object is not an error",
      st(chip("t1", "T1", 180, 200), chip("t2", "T2", 180, 400), chip("dn", "D new", 820, 300),
        label("c", "cost ≈ 1 to every track", 500, 300, { tone: "look" }), code("ok", "start track T3 ✓", 820, 470, { tone: "reason", hidden: true })),
      [
        R("A child walks into view. Her box overlaps no existing track, so ==its cost to every track is about 1==.", [arrow("t1", "dn"), arrow("t2", "dn")]),
        R("Do not force her onto T1 or T2; !!that would corrupt their IDs!!. And do not discard her box. She is new, so she starts her own track with a new ID (Reflect 2.2).", [appear("ok")]),
      ], { source: `${W} Reflect 2.2; DECIDE table` }),
    S("c08-check", "check", "Check: an unmatched detection",
      st(chip("dn", "D new", 500, 300)),
      [R("A worksheet question that quotes the decision table.")],
      { check: {
        prompt: "A detection enters a frame with very high cost to every existing track (no good IoU match). What does the tracker do with it, according to the worksheet's decision table?",
        options: ["The detection is discarded as a false positive because it does not match any track", "The detection is passed to ByteTrack's second association pass for another chance", "The detection starts a new track with a new persistent ID", "The detection is merged with the nearest existing track even if the cost is high"],
        answer: 2,
        why: "High cost to every track means no existing object is at that place: a new object has entered. The decision table says start a new track with a new ID, rather than forcing a bad match or throwing the box away.",
        wrong: { 0: "Unmatched detections are how new tracks begin; they are not junk.", 1: "The second pass is for leftover tracks and faint boxes, not a confident new object.", 3: "Forcing a high-cost match would corrupt an existing track's ID." },
      }, source: "L9 worksheet MCQ 13" }),
    S("c08-exam", "exam", "Exam line: cause + fix",
      st(code("e1", "symptom → cause → fix", 500, 200), code("e2", "one line each", 500, 330, H)),
      [
        R("Diagnosis questions want two things for each case: the cause in one line and the fix in one line. Quote the table's wording where you can.", [appear("e2")]),
        R("[[For example: \"IDs swap when two people cross: IoU-only matching cannot separate overlapping boxes; add appearance features to the cost (DeepSORT)\"]].", []),
      ], { source: `${W} Practice P2` }),
  ]);

// ===== c09 · Thread + Real Question =====
C("c09", "The cost-matrix thread and the football pipeline",
  "Revision quiz: nearest neighbour in some space appears in the shredder opener, SIFT matching, tracking association and DETR's Hungarian loss. Long answer: detect, predict, match, update.",
  [
    S("c09-why", "why", "The same table, four times in the course",
      st(chip("a", "shredder strips", 260, 180), chip("b", "SIFT points", 740, 180, H), chip("c", "tracking", 260, 360, H), chip("d", "DETR loss", 740, 360, H),
        label("l", "rows, columns, costs, cheapest", 500, 500, { tone: "reason", hidden: true })),
      [
        R("The course opener matched torn paper strips by comparing their edges. In block 04, SIFT (scale-invariant feature transform) points were matched between two photos.", [appear("b"), arrow("a", "b")]),
        R("Now tracks are matched to detections. In block 10, DETR (DEtection TRansformer) matches its predicted objects to the true ones with the Hungarian algorithm inside its loss. ==The same table every time==.", [appear("c", "d"), arrow("b", "c"), arrow("c", "d"), appear("l")]),
      ], { source: `${W} Part 2, Carry forward, S7` }),
    S("c09-build", "build", "What the table holds each time",
      st(code("r1", "strips: edge vs edge, colour mismatch", 500, 100), code("r2", "SIFT: point vs point, descriptor distance", 500, 210, H),
        code("r3", "tracking: track vs box, 1 − IoU", 500, 320, H), code("r4", "DETR: guess vs truth, matching cost", 500, 430, H)),
      [
        R("Each time, the rows and columns change, but the question is the same: ==which item goes with which, at the lowest cost==.", [appear("r2")]),
        R("For tracking the cost is 1 − IoU, plus appearance in DeepSORT. For DETR the matching happens during training. ++Spot the pattern, and a new question becomes an old one++.", [appear("r3", "r4")], YR("har jagah wahi table: rows, columns, cost, sabse sasta jodi.")),
      ], { source: `${W} Carry forward; revision quiz L5–L8` }),
    S("c09-name", "name", "Name it: one pattern, many costs",
      st(code("n1", "two sets + a cost table", 500, 150), code("n2", "pick the cheapest matching", 500, 270, H), label("n3", "nearest neighbour in some space", 500, 380, { tone: "reason", hidden: true })),
      [
        R("The revision quiz calls this idea ==nearest neighbour in some space==: two sets, a cost for every pair, and the cheapest matching wins.", [appear("n2")]),
        R("Only the space changes: edge colours, SIFT descriptors, box overlap or appearance, DETR's matching cost. If a question asks what else uses it, name the shredder strips, tracking association and DETR's Hungarian loss.", [appear("n3")]),
      ], { source: "Portal quiz: L5–L8 pipeline revision; L9 S7" }),
    S("c09-check", "check", "Check: nearest neighbour in some space",
      st(code("q", "nearest neighbour in some space", 500, 300)),
      [R("A real revision-quiz question. Pick the three places that share the matching idea.")],
      { check: {
        prompt: "Besides SIFT feature matching, what else in this course uses \"nearest neighbour in some space\"?",
        options: ["Gaussian blur, median filter and bilateral filter", "Shredder-strip matching, ByteTrack association and the DETR Hungarian loss", "Batch normalization, dropout and weight decay", "Otsu thresholding, CLAHE and histogram equalization"],
        answer: 1,
        why: "All three build a table of costs between two sets and pick the cheapest matches: strip edges, tracks vs detections (1 − IoU), and DETR's predicted objects vs ground truth with the Hungarian algorithm.",
        wrong: { 0: "These are smoothing filters (block 01); they do not match two sets.", 2: "These are training tricks (blocks 05–06), not matching.", 3: "These change pixel values or contrast; nothing is matched between two sets." },
      }, source: "Portal quiz: L5–L8 pipeline revision (stem and key; options rebuilt)" }),
    S("c09-exam", "exam", "Exam: the football long answer",
      st(text("a1", "Detector: pretrained YOLO every frame (fast, long clip)", 500, 70, { w: 920 }),
        text("a2", "Motion: Kalman predicts each player forward", 500, 150, { w: 920, hidden: true }),
        text("a3", "Cost: 1 − IoU + appearance, solved by Hungarian", 500, 230, { w: 920, hidden: true }),
        text("a4", "Occlusion: ByteTrack second pass + coasting", 500, 310, { w: 920, hidden: true }),
        text("a5", "Metric: MOTA and ID switches", 500, 390, { w: 920, hidden: true }),
        text("a6", "Hardest: ID switches at crossings → re-ID features", 500, 480, { w: 920, tone: "trap", hidden: true })),
      [
        R("The worksheet's Real Question: track every player in a 5-minute football clip with crossings, occlusions and fast motion. [[Outline detector, motion model, cost, occlusion, metric and the hardest failure]]. Detector: YOLO (You Only Look Once), for speed.", []),
        R("Players move fast: a Kalman filter predicts each one forward.", [appear("a2")]),
        R("Players cross: cost = 1 − IoU plus appearance, solved by the Hungarian algorithm.", [appear("a3")]),
        R("Players hide each other: ByteTrack's second pass plus coasting. Report MOTA and ID switches.", [appear("a4", "a5")]),
        R("Name the hardest failure: ID switches when players cross, fought with appearance (re-ID) features.", [appear("a6")]),
      ], { source: `${W} The Real Question` }),
  ]);

// ===== c10 · Recap =====
C("c10", "Recap and the exam card",
  "Contest 1: ByteTrack second pass; Hungarian total 1.2. Worksheet: 0.3, 0.7, greedy 1.05 vs 0.60, the DECIDE table, the football pipeline.",
  [
    S("c10-recap1", "recap", "Recap: matching",
      st(code("r1", "tracker = detector + matching", 500, 90), code("r2", "cost matrix: rows tracks, cols boxes", 500, 180),
        code("r3", "cost = 1 − IoU (minimise)", 500, 270), code("r4", "Hungarian: cheapest total, not greedy", 500, 360), code("r5", "0.3 · 0.7 · 0.60 · 1.2", 500, 450)),
      [R("A detector forgets between frames; a tracker keeps IDs by matching new detections to tracks each frame. The match is a cost matrix with rows as tracks, columns as detections and cells 1 − IoU. The Hungarian algorithm picks the cheapest one-to-one total: worksheet 0.3, P1a 0.7, P1b 0.60 (greedy 1.05), Contest 1 1.2. A box that matches nothing starts a new track.")]),
    S("c10-recap2", "recap", "Recap: keeping IDs alive",
      st(code("r1", "predict → match → update (Kalman)", 500, 90), code("r2", "hidden: coast on the guess", 500, 180),
        code("r3", "SORT + appearance = DeepSORT", 500, 270), code("r4", "ByteTrack: 2nd pass, faint boxes", 500, 360), code("r5", "MOTA + ID switches", 500, 450)),
      [R("The Kalman filter predicts each track forward, so fast objects keep IDs and hidden ones coast. SORT is Kalman plus Hungarian on overlap; DeepSORT adds appearance to stop swaps at crossings; ByteTrack keeps faint boxes for a second pass to survive occlusion. Judge trackers by MOTA and ID switches. The finish screen links the Practice Bank, Coding Guide and Syllabus & Exam Guide PDFs.")]),
    S("c10-exam", "exam", "Exam card: what the paper asks from tracking",
      st(code("x1", "MCQ: ByteTrack's key idea", 500, 90), code("x2", "numerical: 2×2 Hungarian on 1 − IoU", 500, 190, H),
        code("x3", "scenario: symptom → DECIDE row", 500, 290, H), code("x4", "short: S1–S7, why 1 − IoU", 500, 390, H), code("x5", "long: football pipeline", 500, 490, H)),
      [
        R("[[Expect a ByteTrack recall question and a 2×2 Hungarian numerical, as in Contest 1]]. For the numerical, write both totals.", [appear("x2")]),
        R("Scenario questions describe a symptom; answer with the DECIDE row's cause and fix. Short answers come from Self-check S1–S7.", [appear("x3", "x4")]),
        R("A long answer may ask for the full football pipeline: detector, Kalman, cost with appearance, ByteTrack, MOTA and ID switches, and the hardest failure.", [appear("x5")]),
      ], { source: "Contest 1; worksheet L9 Practice, Self-check, Real Question" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "ID": "Identity number: a label that should stay attached to one object across all frames.",
  "IoU": "Intersection over union: shared area ÷ combined area of two boxes, 0 to 1 (block 07).",
  "YOLO": "You Only Look Once: a fast one-stage detector family (block 08).",
  "SIFT": "Scale-invariant feature transform: keypoints and descriptors matched between two images (block 04).",
  "DETR": "DEtection TRansformer: a detector that matches its predictions to the ground truth with the Hungarian algorithm inside its loss (block 10).",
  "multi-object tracking": "MOT: following many objects across video frames, each with a steady ID.",
  "track": "One object's sequence of boxes over time, under one ID.",
  "tracking-by-detection": "Run a detector on every frame, then match its new boxes to the existing tracks.",
  "data association": "Deciding which new detection continues which track, every frame.",
  "cost matrix": "Rows = tracks, columns = detections, each cell the cost of matching them.",
  "1 − IoU cost": "The natural matching cost: high overlap gives a low cost, so boxes in the same place are cheap to match.",
  "assignment problem": "Matching two sets one-to-one at the minimum total cost.",
  "Hungarian algorithm": "Solves the assignment problem exactly: the cheapest one-to-one matching of rows to columns (scipy linear_sum_assignment).",
  "motion model": "Predicts where a track will be in the next frame from its recent movement.",
  "Kalman filter": "A predict-then-correct estimator of a track's position and velocity; supplies the prediction to match against.",
  "predict-match-update loop": "Each frame: predict every track forward, match detections to the predictions, update each track with its match.",
  "occlusion": "An object briefly hidden (by a pole, a person), so it is undetected or only faintly detected.",
  "coasting": "Keeping a track alive on predictions alone while no detection arrives, so its ID survives a short gap.",
  "SORT": "Simple Online and Realtime Tracking: Kalman prediction plus Hungarian matching on 1 − IoU.",
  "DeepSORT": "SORT plus an appearance (re-ID) feature in the cost, so identity, not just overlap, decides. Fixes swaps at crossings.",
  "appearance feature": "A learned description of how an object looks (re-ID, re-identification), used to re-match it after crossings or gaps.",
  "re-ID": "Re-identification: recognising the same object again from how it looks.",
  "low-confidence detection": "A faint or partly hidden box with a low score; most trackers discard it, ByteTrack keeps it.",
  "ID switch": "An object's ID changes mid-track though it is the same object; tracking's headline failure.",
  "ByteTrack": "A tracker that keeps low-confidence detections for a second association pass, rescuing occluded objects and reducing ID switches.",
  "MOTA": "Multi-object tracking accuracy: combines misses, false positives and ID switches. Standard form 1 − (FN + FP + IDSW)/GT.",
  "FN": "False negative: a real object the tracker missed.",
  "FP": "False positive: a box drawn where there is no real object.",
  "IDSW": "ID switches: how many times an object's ID changed wrongly.",
  "GT": "Ground truth: the true boxes, counted over all frames.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L9 · Following objects across frames", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
