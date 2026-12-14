// Generates walk.json for Computer Vision block 08, L8 · Finding objects in images (walkthrough v2).
// Edit this file, then run:  node lessons/cv-08-detection/build_walk.mjs
// and check with:            node lessons/cv-08-detection/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L8.md,
// sources/cv/portal/CV_portal_questions.md (Contest 1), sources/cv/portal/cv_lecture_8_mcqs.csv.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers (as in lessons/sd-08-caching) ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), char = E("char");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tb = (ref, o = {}) => ({ kind: "table", ref, ...o });
const R = (txt, moves, hinglish) => {
  const r = { text: txt };
  if (hinglish) r.hinglish = hinglish;
  if (moves && moves.length) r.moves = moves.flat(Infinity);
  return r;
};
const appear = (...ids) => ({ do: "appear", ids: ids.flat() });
const hide = (...ids) => ({ do: "hide", ids: ids.flat() });
const dim = (...ids) => ({ do: "dim", ids: ids.flat() });
const mark = (...ids) => ({ do: "mark", ids: ids.flat() });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });
const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;

// Worksheet Part 3 worked example. Blank cells "·" are filled reveal by reveal.
T("nmsA", ["conf", "IoU vs A", "IoU vs C", "result"], [
  ["A", "0.95", "·", "·", "·"],
  ["B", "0.90", "·", "·", "·"],
  ["C", "0.80", "·", "·", "·"],
  ["D", "0.70", "·", "·", "·"],
], { corner: "box" });
// Worksheet Practice P1 (finished by the learner in the check).
T("nmsP", ["conf", "IoU vs P", "result"], [
  ["P", "0.92", "·", "·"],
  ["Q", "0.85", "·", "·"],
  ["R", "0.78", "·", "·"],
  ["S", "0.60", "·", "·"],
], { corner: "box" });
T("stages", ["one-stage", "two-stage"], [
  ["how", "one pass over a grid", "propose, then re-look"],
  ["speed", "fast, real-time", "slower"],
  ["small, dense", "historically weaker", "better"],
  ["built on", "pretrained CNN", "CNN + RPN head"],
  ["reach for", "video, edge", "offline, accuracy"],
], { corner: "" });
T("decide", ["do this"], [
  ["raw boxes out", "confidence cut, then NMS"],
  ["real-time, edge", "one-stage (YOLO)"],
  ["small, dense, offline", "two-stage (Faster R-CNN)"],
  ["duplicates survive", "lower the NMS IoU threshold"],
  ["neighbours merged", "raise it, or Soft-NMS"],
  ["report quality", "mAP at a stated IoU"],
  ["new detector", "fine-tune a pretrained one"],
], { corner: "situation" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "Worksheet L8";

// ===== c01 · What a detector outputs =====
C("c01", "What a detector outputs",
  "S1 asks for the three outputs per object and the contrast with a classifier: box (where), class (what), confidence (how sure), as a variable-length list.",
  [
    S("c01-why", "why", "\"There is a dog\" is not enough",
      st(box("photo", "street photo", 250, 260, { w: 300 }), chip("cls", "dog", 250, 400),
        label("need", "where? how many? what else?", 700, 260, { tone: "trap", hidden: true }),
        code("list", "dog · 2 people · cyclist", 700, 400, H)),
      [
        R("Last time a network looked at a whole photo and gave ==one label==, such as \"dog\". That is image classification.", [arrow("photo", "cls")]),
        R("A self-driving car needs much more. It must know where the dog is, and also find the two people and the cyclist in the same photo. ++One label for the whole image cannot say where things are++, or how many there are.", [appear("need", "list")]),
      ], { source: `${W} Part 1 (hook)` }),
    S("c01-pic", "picture", "Picture it: circling faces in a class photo",
      st(box("cp", "class photo", 500, 130, { w: 260 }), chip("f1", "○ Riya", 260, 300), chip("f2", "○ Aman", 500, 300), chip("f3", "○ Sara", 740, 300),
        code("sure", "Riya, very sure · Sara, not sure", 500, 450, H)),
      [
        R("A teacher gets a class photo. Saying \"this is class 7B\" is like the classifier: one answer for the picture."),
        R("Taking attendance is different. She ==draws a circle round every face==, writes a name next to it, and notes how sure she is. A blurry face gets a \"not sure\". ++The number of circles depends on who came today++.", [appear("sure")]),
      ], { source: "new analogy" }),
    S("c01-build1", "build", "One row per object",
      st(box("p1", "person", 150, 210, { w: 140 }), box("p2", "person", 330, 210, { w: 140 }), box("car", "car", 240, 400, { w: 200 }),
        code("r1", "[box] person 0.94", 700, 160, H), code("r2", "[box] person 0.89", 700, 270, H), code("r3", "[box] car 0.91", 700, 380, H),
        label("cols", "where · what · how sure", 700, 470, { tone: "reason", hidden: true })),
      [
        R("A street photo holds two people and a car. The new model draws a rectangle round the first person and writes \"person\" with a number, 0.94. That number says how sure it is.", [appear("r1"), arrow("p1", "r1")]),
        R("Second person: another rectangle, \"person\", 0.89. The car: a rectangle, \"car\", 0.91.", [appear("r2", "r3"), arrow("p2", "r2"), arrow("car", "r3")]),
        R("So the answer is a list with ==one row per object==, and each row has three parts: ++where it is, what it is, and how sure++.", [appear("cols")]),
      ], { source: `${W} Part 1 (figure: person .94, person .89, car .91)` }),
    S("c01-build2", "build", "How many rows? Nobody knows in advance",
      st(chip("i0", "empty road: 0 rows", 260, 130), chip("i1", "street: 3 rows", 260, 250, H), chip("i2", "crowd: 12 rows", 260, 370, H),
        code("fix", "fixed outputs? ✗", 740, 250, { tone: "trap", hidden: true }), code("plan", "propose many → prune", 740, 370, { tone: "reason", hidden: true }),
        code("loss", "loss = box part + class part", 500, 510, H)),
      [
        R("An empty road gives zero rows. The street gives three. A crowd gives twelve.", [appear("i1", "i2")]),
        R("A classifier ends in a fixed number of outputs. You cannot just add more of them, because ==the number of objects changes== from image to image.", [appear("fix")]),
        R("So the model proposes many candidate rectangles and then prunes them. And because each row does two jobs, training adds ++two loss terms++: one for the rectangle's numbers, one for the class.", [appear("plan", "loss")]),
      ], { source: `${W} Part 1 key insight; Reflect 1.1; L8 MCQ 12` }),
    S("c01-name", "name", "Name it: object detection",
      st(code("n1", "object detection = list of rows", 500, 100), code("n2", "bounding box: where", 500, 210, H), code("n3", "class: what", 500, 300, H),
        code("n4", "confidence score: how sure", 500, 390, H), code("n5", "model(image) → boxes, labels, scores", 500, 500, H)),
      [
        R("Finding every object and giving each a row is **object detection**. The rectangle is the **bounding box**, then comes the class, and the number is the **confidence score**.", [appear("n2", "n3", "n4")]),
        R("Drawing the box is **localization**, the \"where\" job. Naming it is classification, the \"what\" job. Detection does both, for an unknown number of objects. ++In code, a detector returns a list of dicts with boxes, labels and scores++.", [appear("n5")], YR("detector = kahan (box) + kya (class) + kitna sure (score), har object ke liye.")),
      ], { source: `${W} Part 1; "In code"` }),
    S("c01-watch", "watchout", "Watch out: detection is not scored with accuracy",
      st(code("acc", "accuracy of a box? ✗", 500, 120, { tone: "trap" }), code("deg", "a box is right by degree", 500, 240, H),
        code("iou", "IoU ≥ 0.5 → counts as found", 500, 350, H), code("map", "score = mAP, at a stated IoU", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Students often say \"report the detector's accuracy\". !!For one box, accuracy has no clear meaning!!. A box can be a little off, half off, or perfect: it is right by degree.", [appear("deg")]),
        R("From block 07: intersection over union (IoU) measures how well a box overlaps the real object; with a cut-off such as 0.5 a box counts as found. Mean average precision (mAP) then sums up precision and recall over every confidence level and class. ++So detectors are scored with mAP++.", [appear("iou", "map")]),
      ], { source: `${W} Reflect 1.2` }),
    S("c01-check", "check", "Check: classifier vs detector",
      st(box("img", "2 people + 1 car", 500, 300, { w: 300 })),
      [R("A worksheet question on exactly this difference. Pick the pair of outputs.")],
      { check: {
        prompt: "A classifier and an object detector are both run on the same image containing two people and one car. What does each model output?",
        options: ["Classifier: one label for the whole image; detector: one bounding box, one class, one confidence score per detected object", "Classifier: a bounding box per object; detector: a ranked list of class labels", "Classifier: confidence scores for every class; detector: a single label for the most prominent object", "Both output a bounding box and a class label; the detector additionally outputs a segmentation mask"],
        answer: 0,
        why: "A classifier answers \"what is this image?\" with one label. A detector answers where and what for every object: here three rows, each a bounding box, a class and a confidence score, such as person 0.94, person 0.89, car 0.91.",
        wrong: { 1: "Boxes come from the detector, not the classifier; this swaps the two models.", 2: "A single label for one object is classification; a detector lists every object with its own box.", 3: "Masks belong to segmentation (block 10); a classifier gives no box at all." },
      }, source: "L8 worksheet MCQ 1" }),
    S("c01-exam", "exam", "Exam: write the S1 answer",
      st(text("a1", "Per object: box (where), class (what), confidence (how sure).", 500, 140, { w: 900 }),
        text("a2", "Classifier: one label for the whole image.", 500, 250, { w: 900, hidden: true }),
        text("a3", "Detector: a variable-length list, one row per object.", 500, 360, { w: 900, hidden: true }),
        text("a4", "Example: person 0.94, person 0.89, car 0.91.", 500, 470, { w: 900, hidden: true })),
      [
        R("Self-check S1 asks what a detector outputs per object and how that differs from a classifier. [[Write the three parts first, each with its plain meaning]].", [appear("a2")]),
        R("Then the contrast: the classifier gives one label for the whole image, the detector gives a list whose length changes with the image. Finish with the three-row example.", [appear("a3", "a4")]),
      ], { source: `${W} Self-check S1` }),
  ]);

// ===== c02 · Grid cells and anchors =====
const N7 = 7, GX = 160, GY = 120, DX = 46, DY = 56;
const gridCells = [];
for (let r = 0; r < N7; r++) for (let c = 0; c < N7; c++) gridCells.push(char(`g${r}${c}`, "▢", GX + c * DX, GY + r * DY));
const gridIds = gridCells.map((g) => g.id);
C("c02", "Grid cells and anchors: flooding the image",
  "Raw boxes = S × S × boxes per cell: 7 × 7 × 2 = 98 (S2); 13 × 13 × 3 = 507 (Contest 1).",
  [
    S("c02-why", "why", "Millions of possible rectangles",
      st(box("photo", "416 × 416 photo", 300, 300, { w: 300 }), code("many", "rectangles: millions", 720, 220, { tone: "trap" }),
        code("q", "which ones to test?", 720, 340, H)),
      [
        R("A rectangle can start at any pixel and have any width and height. In one photo that gives ==millions of possible rectangles==."),
        R("Testing every one with a network would take far too long, especially for video. ++We need a fixed, smallish set of guesses that still covers every place and size++, and we need it from one look at the image.", [appear("q")]),
      ], { source: `${W} Part 2 (hook)` }),
    S("c02-build1", "build", "Split the image into squares",
      st(gridCells, code("c1", "7 × 7 = 49 cells", 760, 200, H), code("c2", "× 2 guesses each", 760, 310, H),
        code("c3", "= 98 raw boxes", 760, 420, { tone: "look", hidden: true })),
      [
        R("Cut the photo into a 7 by 7 board of equal squares, called cells. That makes 7 × 7 = 49 cells.", [tone("look", gridIds), appear("c1")]),
        R("Each cell is responsible for objects whose centre falls inside it. In the original design every cell makes ==2 box guesses==, each with a class and a how-sure number.", [appear("c2")]),
        R("So one pass gives 7 × 7 × 2 = 98 raw boxes. ++Far more boxes than objects++, on purpose: no place in the photo is left without a guess.", [appear("c3"), mark("c3")]),
      ], { source: `${W} Part 2 worked example (7×7 grid, 2 boxes per cell)` }),
    S("c02-build2", "build", "Three preset shapes in every cell",
      st(box("tall", "tall", 160, 220, { w: 90 }), box("wide", "wide", 330, 220, { w: 150 }), box("sq", "square", 520, 220, { w: 120 }),
        label("ped", "pedestrian", 160, 300), label("bus", "bus", 330, 300), label("ball", "ball", 520, 300),
        code("f1", "13 × 13 = 169 cells", 780, 160, H), code("f2", "× 3 shapes", 780, 260, H), code("f3", "= 507 raw boxes", 780, 360, { tone: "look", hidden: true }),
        code("gen", "S × S × k", 500, 490, { tone: "reason", hidden: true })),
      [
        R("Objects come in different shapes: a pedestrian is tall, a bus is wide, a ball is square. So each cell starts from ==a few preset shapes==, here three.", []),
        R("A newer design uses a finer 13 by 13 board: 13 × 13 = 169 cells, each with 3 preset shapes.", [appear("f1", "f2")]),
        R("Raw boxes = 169 × 3 = 507. The general rule: ++cells across × cells down × shapes per cell++.", [appear("f3", "gen")]),
      ], { source: "Contest 1 (13×13 grid, 3 anchors); worksheet Part 2" }),
    S("c02-name", "name", "Name it: grid, anchor box, YOLO",
      st(code("n1", "grid: S × S cells", 500, 120), code("n2", "anchor box: preset shape", 500, 240, H),
        code("n3", "raw = S × S × anchors", 500, 360, H), code("n4", "YOLO: one pass", 500, 470, H)),
      [
        R("The board of cells is the **grid**, written S×S (S cells per side). Each preset shape is an **anchor box**: a few shapes (tall, wide, square) at a few sizes per cell.", [appear("n2", "n3")]),
        R("The detector that does all of this in a single forward pass is **YOLO**, You Only Look Once. ++The grid is what makes one pass possible, and one pass is what makes YOLO fast++.", [appear("n4")], YR("raw boxes = S × S × anchors. Teeno factor likho.")),
      ], { source: `${W} Part 2` }),
    S("c02-watch", "watchout", "Watch out: drop a factor, lose the marks",
      st(code("w1", "13 × 13 = 169 ✗ (no anchors)", 500, 120, { tone: "trap" }), code("w2", "13 × 3 = 39 ✗ (one side)", 500, 230, { tone: "trap", hidden: true }),
        code("w3", "13 × 13 × 3 = 507 ✓", 500, 350, { tone: "reason", hidden: true }), code("w4", "classes are not a factor", 500, 470, H)),
      [
        R("The common slips in the count: !!169 forgets the anchors!!, and 39 uses only one side of the grid.", [appear("w2")]),
        R("Write all three factors: cells across, cells down, anchors per cell. The number of classes does not multiply the box count; each box simply carries a class guess. ++Every cell guesses, whether or not an object is there++.", [appear("w3", "w4")]),
      ], { source: "Contest 1; worksheet Self-check S2" }),
    S("c02-check", "check", "Check: count the raw boxes",
      st(code("g", "13 × 13 grid · 3 anchors", 500, 300)),
      [R("A real Contest 1 question. Type the number of raw boxes.")],
      { check: {
        prompt: "A YOLO detector uses a 13×13 grid with 3 anchor boxes per cell. How many raw boxes does it predict before any filtering?",
        answer: "507",
        why: "Raw boxes = cells across × cells down × anchors per cell = 13 × 13 × 3 = 169 × 3 = 507. Most are empty guesses; a confidence cut and then a duplicate clean-up shrink them to a handful.",
        wrong: { "169": "169 is 13 × 13, the number of cells. Each cell has 3 anchors, so multiply by 3.", "39": "39 is 13 × 3, one side only. The grid is 13 by 13." },
      }, source: "Contest 1 (portal stem and key)" }),
    S("c02-exam", "exam", "Exam: write the S2 answer",
      st(text("a1", "Detector does not know how many objects, or where.", 500, 150, { w: 900 }),
        text("a2", "So every cell proposes a few boxes, all scored in one pass.", 500, 260, { w: 900, hidden: true }),
        code("a3", "7 × 7 × 2 = 98 raw boxes", 500, 370, H), text("a4", "Then pruned: confidence cut, then duplicate clean-up.", 500, 480, { w: 900, hidden: true })),
      [
        R("Self-check S2: why far more boxes than objects, and the count for 7×7 with 2 per cell. [[Give the reason, then the multiplication with every factor shown]].", [appear("a2")]),
        R("Write 7 × 7 × 2 = 98. Then add one line on what happens next: the boxes are pruned in two cheap steps, which you meet in the next concepts.", [appear("a3", "a4")]),
      ], { source: `${W} Self-check S2` }),
  ]);

// ===== c03 · Offsets, anchor assignment, anchor-free, FPN =====
C("c03", "Offsets, anchor assignment, anchor-free and FPN",
  "S3: anchors are preset shapes the network predicts offsets from; anchor-free (YOLOv8, FCOS) predicts boxes from points. FPN mixes deep and sharp feature maps for small and large objects.",
  [
    S("c03-why", "why", "Guessing a box from nothing is hard",
      st(code("raw", "predict x, y, w, h from scratch?", 500, 160, { tone: "trap" }), code("vs", "or: start near, then nudge", 500, 300, { tone: "reason", hidden: true })),
      [
        R("A box is four numbers: centre x, centre y, width and height. Asking the network to produce ==all four from nothing==, for any shape, is a hard thing to learn and makes training jumpy."),
        R("But each cell already holds preset shapes that are roughly right. ++What if the network only learned how far to move and stretch one of them?++", [appear("vs")]),
      ], { source: `${W} Part 2; Reflect 2.1` }),
    S("c03-pic", "picture", "Picture it: altering a ready-made shirt",
      st(box("rm", "ready-made shirt M", 260, 250, { w: 260 }), box("fit", "fitted shirt", 740, 250, { w: 220 }),
        label("adj", "+2 cm sleeve, −1 cm waist", 500, 360, { tone: "reason", hidden: true })),
      [
        R("A tailor can sew a shirt from a bare cloth roll, which takes skill and time. Or she can take a ready-made size M that is nearly right.", [arrow("rm", "fit")]),
        R("Then she makes ==small changes==: two centimetres on the sleeve, one off the waist. ++Small corrections are quicker and safer than starting from nothing++. The preset shapes are the ready-made sizes.", [appear("adj")]),
      ], { source: "new analogy" }),
    S("c03-build1", "build", "Nudge a tall shape onto a pedestrian",
      st(code("a", "preset: centre (100, 100), 40 × 120", 500, 100), code("d", "nudge: +4, −3, +4, +6", 500, 210, H),
        code("g", "fitted: centre (104, 97), 44 × 126", 500, 320, { tone: "look", hidden: true }), label("note", "new example numbers", 500, 420, { tone: "muted" })),
      [
        R("A cell's tall preset shape sits at centre (100, 100), 40 pixels wide and 120 tall. A pedestrian stands slightly off it."),
        R("The network outputs four ==small corrections==: move right 4, up 3, widen by 4, lengthen by 6.", [appear("d")]),
        R("Add them: the fitted box is centred at (104, 97), 44 × 126. ++Four small numbers were enough++, because the tall preset was already the right kind of shape.", [appear("g")]),
      ], { source: `${W} Part 2 (offset idea); new numbers` }),
    S("c03-build2", "build", "Which preset learns this pedestrian?",
      st(box("t", "tall 1:3", 200, 200, { w: 140 }), box("w", "wide", 420, 200, { w: 120 }), box("s", "square", 620, 200, { w: 130 }),
        label("tI", "IoU 0.72", 200, 280, H), label("wI", "low IoU", 420, 280, H), label("sI", "low IoU", 620, 280, H),
        code("pos", "tall preset = responsible", 500, 400, { tone: "reason", hidden: true }), code("none", "no tall preset → missed", 500, 500, { tone: "trap", hidden: true })),
      [
        R("During training, each real pedestrian is compared with the presets in its cell by IoU. The tall 1:3 shape overlaps it with ==IoU 0.72==; the wide and square shapes overlap poorly.", [appear("tI", "wI", "sI")]),
        R("So the tall shape becomes the positive example: it is responsible for learning this pedestrian.", [appear("pos"), tone("reason", "t")]),
        R("If no tall preset existed, ++no predictor would be responsible++, and tall objects would be missed: recall drops.", [appear("none")]),
      ], { source: "L8 worksheet MCQ 10" }),
    S("c03-name1", "name", "Name it: offset, anchor-free",
      st(code("n1", "offset = small correction", 500, 110), code("n2", "anchor + offset = fitted box", 500, 220, H),
        code("n3", "anchor-free: box from a point", 500, 340, H), label("n4", "YOLOv8, FCOS", 500, 430, H)),
      [
        R("The four small corrections are the **offset**, and learning them is called box regression. An anchor plus its offset gives the fitted box.", [appear("n2")]),
        R("Many modern detectors are **anchor-free**: YOLOv8 and FCOS (Fully Convolutional One-Stage detector) predict a box directly from a point, with no preset shapes. ++Anchors are still asked in exams and still used++, but they are no longer the only way.", [appear("n3", "n4")], YR("anchor = ready-made size, offset = alteration.")),
      ], { source: `${W} Part 2; Self-check S3` }),
    S("c03-name2", "name", "Name it: FPN, for small and large objects",
      st(box("deep", "deep map: smart, blurry", 280, 150, { w: 320 }), box("shal", "early map: sharp, simple", 280, 320, { w: 320 }),
        box("fpn", "mixed maps at 3 sizes", 760, 235, { w: 290 }), label("use", "small + large objects", 760, 330, { tone: "reason", hidden: true })),
      [
        R("Inside the network, deep layers understand a lot but see the image ==coarsely==; early layers see fine detail but understand little. A tiny object can vanish in the coarse map."),
        R("A **FPN**, feature pyramid network, combines them: deep meaning is passed down and mixed with the sharp early maps, giving maps at several sizes. ++Small objects are found on the sharp maps, large ones on the coarse maps++.", [arrow("deep", "fpn"), arrow("shal", "fpn"), appear("use")]),
      ], { source: "L8 worksheet MCQ 14" }),
    S("c03-watch", "watchout", "Watch out: anchors are a training idea, not a clean-up step",
      st(code("t", "anchors are used inside the clean-up ✗", 500, 140, { tone: "trap" }),
        code("r", "anchors decide who learns what ✓", 500, 260, { tone: "reason", hidden: true }), code("r2", "offsets make training stable ✓", 500, 370, { tone: "reason", hidden: true })),
      [
        R("A tempting wrong answer: !!\"anchors are only used when removing duplicate boxes\"!!. No. Anchors shape what the network predicts and which preset is responsible for each object in training.", [appear("r")]),
        R("And the reason for offsets is learning, not speed: ++a small correction from a nearly right shape is easier and more stable to learn++, and different presets cover different shapes.", [appear("r2")]),
      ], { source: `${W} Reflect 2.1; L8 MCQ 10` }),
    S("c03-check", "check", "Check: the tall anchor",
      st(box("t", "tall 1:3 anchor", 300, 300, { w: 220 }), box("p", "pedestrian", 700, 300, { w: 180 })),
      [R("A worksheet question about the scene you just built. Pick the role of the tall anchor.")],
      { check: {
        prompt: "An anchor box at a grid cell has aspect ratio 1:3 (tall and thin). The ground-truth box for a pedestrian is also tall and thin, with IoU 0.72 with this anchor. What role does this anchor play during training, and what would happen if no tall-thin anchor existed?",
        options: ["It is assigned as a positive training example; without a tall-thin anchor no predictor would be responsible for the pedestrian and recall would drop", "It is discarded because IoU 0.72 exceeds the negative threshold; without it precision would improve", "It is used only in the duplicate clean-up after prediction, not in training; its shape has no effect on learning", "It is a positive example; without it the duplicate clean-up would keep the next-best anchor automatically"],
        answer: 0,
        why: "A well-overlapping anchor (IoU 0.72) is made responsible for that object, so it learns the pedestrian's offsets. With no tall shape, every preset would overlap poorly, nobody would be responsible, and tall objects would be missed.",
        wrong: { 1: "A high IoU makes the anchor a positive example, not a discarded one.", 2: "Anchors work in training and prediction; the duplicate clean-up compares predicted boxes, not anchor shapes.", 3: "The clean-up cannot invent a well-shaped box that training never learned." },
      }, source: "L8 worksheet MCQ 10" }),
    S("c03-exam", "exam", "Exam: write the S3 answer",
      st(text("a1", "Anchors: preset shapes (tall, wide, square) per cell.", 500, 130, { w: 900 }),
        text("a2", "Network predicts an offset from each, not a box from scratch.", 500, 240, { w: 900, hidden: true }),
        text("a3", "Used by classic detectors and early YOLO.", 500, 350, { w: 900, hidden: true }),
        text("a4", "Anchor-free (YOLOv8, FCOS): boxes from points.", 500, 460, { w: 900, hidden: true })),
      [
        R("Self-check S3: what are anchors, and what does anchor-free mean? [[Definition, the offset idea, where anchors are used, then anchor-free with two names]].", [appear("a2")]),
        R("Say where anchors are used: the classic detectors and early YOLO, which you meet properly later in this block. For Reflect 2.1 add why offsets help: a small correction is easier and more stable to learn.", [appear("a3", "a4")]),
      ], { source: `${W} Self-check S3; Reflect 2.1` }),
  ]);

// ===== c04 · Confidence threshold =====
const surv = [["d1", "0.95"], ["d2", "0.91"], ["d3", "0.88"], ["d4", "0.60"], ["d5", "0.55"], ["e1", "0.92"], ["e2", "0.85"], ["e3", "0.40"], ["e4", "0.30"]];
C("c04", "Clean-up step 1: the confidence threshold",
  "Post-processing order: confidence threshold first (e.g. 0.25), then duplicate removal. Confidence = objectness × class score. Both steps are cheap, so 507 raw boxes still run in real time.",
  [
    S("c04-why", "why", "98 guesses, most of them empty sky",
      st(code("raw", "98 raw boxes", 300, 200), code("emp", "most cover nothing", 300, 320, { tone: "trap", hidden: true }),
        box("obj", "2 objects", 740, 260, { w: 180 })),
      [
        R("The 7×7 grid gave 98 raw boxes, but the photo has just two objects: a dog and a person. Most boxes sit on ==sky, road or wall==.", [appear("emp")]),
        R("Each box came with its how-sure number. ++A box the model itself is unsure about is almost always an empty guess++, so the first clean-up step is simple: throw out the unsure ones.", []),
      ], { source: `${W} Part 2 worked example` }),
    S("c04-build1", "build", "Cut at 0.25: 98 become 9",
      st(code("raw", "98 boxes", 140, 120), code("cut", "keep if score ≥ 0.25", 560, 120, { tone: "look", hidden: true }),
        surv.slice(0, 5).map(([id, v], i) => chip(id, v, 120 + i * 120, 300, H)), surv.slice(5).map(([id, v], i) => chip(id, v, 120 + i * 120, 440, H)),
        label("dog", "around the dog", 820, 300, H), label("per", "around the person", 820, 440, H)),
      [
        R("Rule: keep a box only if its score is at least ==0.25==. Checking 98 numbers against 0.25 takes almost no time.", [appear("cut")]),
        R("Suppose 9 survive (new example scores). Five sit around the dog: 0.95, 0.91, 0.88, 0.60 and 0.55.", [appear(surv.slice(0, 5).map((s) => s[0]), "dog")]),
        R("Four sit around the person: 0.92, 0.85, 0.40 and 0.30. ++Nine boxes for two objects: the copies are still there++. Removing them is step two.", [appear(surv.slice(5).map((s) => s[0]), "per"), tone("trap", "d2", "d3", "d4", "d5", "e2", "e3", "e4")]),
      ], { source: `${W} Part 2 ("98 → suppose 9 survive"); Part 3 hook (0.95, 0.91, 0.88, 0.60, 0.55)` }),
    S("c04-build2", "build", "Where the score comes from",
      st(code("o", "anything here? 0.9", 500, 120), code("c", "if so, a dog? 0.8", 500, 230, H),
        code("p", "score = 0.9 × 0.8 = 0.72", 500, 350, { tone: "look", hidden: true }), label("nb", "new example numbers", 500, 450, { tone: "muted" })),
      [
        R("A box's how-sure number is built from two guesses. First: is there any object in this box at all? Say 0.9."),
        R("Second: if there is an object, how likely is it a dog? Say 0.8.", [appear("c")]),
        R("Multiply: 0.9 × 0.8 = 0.72. ++The same number is used for the 0.25 cut and, later, for sorting boxes++.", [appear("p")]),
      ], { source: `${W} Part 3 (confidence = objectness × class score); new numbers` }),
    S("c04-build3", "build", "507 boxes, still real time",
      st(box("net", "network: one pass", 220, 260, { w: 250 }), box("cut", "cut: 507 compares", 520, 260, { w: 230 }), box("dup", "clean-up: few boxes", 810, 260, { w: 260 }),
        label("heavy", "heavy", 220, 340, { tone: "trap" }), label("c1", "cheap", 520, 340, { tone: "reason", hidden: true }), label("c2", "cheap", 810, 340, { tone: "reason", hidden: true })),
      [
        R("Reflect 2.2: a 13×13 grid with 3 anchors makes 507 raw boxes, yet runs in real time. Why? The ==heavy work is the single network pass==.", [arrow("net", "cut")]),
        R("The confidence cut is 507 comparisons: almost free. The duplicate clean-up then works on a handful of survivors. ++Both steps are tiny next to the forward pass++.", [appear("c1", "c2"), arrow("cut", "dup")]),
      ], { source: `${W} Reflect 2.2` }),
    S("c04-name", "name", "Name it: objectness, confidence threshold",
      st(code("n1", "objectness: P(any object)", 500, 110), code("n2", "confidence = objectness × class", 500, 220, H),
        code("n3", "confidence threshold: drop below", 500, 330, H), code("n4", "step 1 of the clean-up", 500, 440, { tone: "reason", hidden: true })),
      [
        R("The first guess is **objectness**: the predicted probability that the box holds any object. The confidence score = objectness × class score.", [appear("n2")]),
        R("The cut-off that drops low-confidence boxes is the **confidence threshold**, often 0.25. ++It is always step one of the clean-up++; duplicate removal comes second.", [appear("n3", "n4")], YR("pehle confidence se chhaano, phir duplicates hatao.")),
      ], { source: `${W} Key terms` }),
    S("c04-watch", "watchout", "Watch out: two different thresholds, fixed order",
      st(code("o1", "1. confidence threshold", 500, 120, { tone: "reason" }), code("o2", "2. duplicate clean-up", 500, 230, { tone: "reason" }),
        code("t1", "confidence cut ≠ overlap cut", 500, 370, { tone: "trap", hidden: true })),
      [
        R("Interviewers ask for both steps in ==this order==: first the confidence threshold, then the duplicate clean-up. Doing it the other way wastes work on boxes you would throw away anyway."),
        R("Do not mix the two cut-offs. !!The confidence threshold is about one box's score!!. The duplicate clean-up uses a second cut-off about how much two boxes overlap. You will meet it next.", [appear("t1")]),
      ], { source: `${W} Part 2 key insight` }),
    S("c04-exam", "exam", "Exam line: step one",
      st(code("e1", "predict many → confidence cut", 500, 180), code("e2", "confidence = objectness × class", 500, 300, H), code("e3", "cheap: 507 still real time", 500, 420, H)),
      [
        R("In the paper, step one is named first. [[Say: drop every box below the confidence threshold (say 0.25), then remove duplicates]].", [appear("e2")]),
        R("If asked why a 507-box detector is still fast, say both clean-up steps are cheap comparisons on few boxes next to one forward pass.", [appear("e3")]),
      ], { source: `${W} Part 2; Reflect 2.2` }),
  ]);

// ===== c05 · NMS by hand =====
const A = (r, c) => cell(r, c);
C("c05", "NMS: keep the best, delete the copies",
  "Run NMS by hand: sort by confidence, keep the top box, remove every box with IoU above the threshold against it, repeat. Worksheet: A, B, C, D → A and C; Practice P1: P, Q, R, S → P and R.",
  [
    S("c05-why", "why", "Five boxes on one dog",
      st(chip("b1", "0.95", 160, 300), chip("b2", "0.91", 310, 300), chip("b3", "0.88", 460, 300), chip("b4", "0.60", 610, 300), chip("b5", "0.55", 760, 300),
        label("one", "one dog", 460, 200, { tone: "look" }), code("want", "want: 1 box", 460, 450, { tone: "reason", hidden: true })),
      [
        R("After the confidence cut, five boxes still sit tightly round the same dog, with scores 0.95, 0.91, 0.88, 0.60 and 0.55. ==All five passed== the 0.25 cut."),
        R("But there is one dog, so we want one box. Which to keep, and how do we know two boxes are copies of the same object? ++Copies overlap a lot, and IoU measures overlap++.", [appear("want")]),
      ], { source: `${W} Part 3 (hook)` }),
    S("c05-pic", "picture", "Picture it: five photos of one monument",
      st(chip("p1", "sharp", 200, 260), chip("p2", "ok", 350, 260), chip("p3", "blurry", 500, 260), box("gate", "other monument", 780, 260, { w: 240 }),
        label("k", "keep the sharpest", 275, 360, { tone: "reason", hidden: true })),
      [
        R("On a trip, five friends photograph the same India Gate and one photographs a different monument. You want one picture of each in the album."),
        R("For India Gate you ==keep the sharpest== and delete the others, because they show the same thing. ++The photo of the other monument stays++: it is a different object, even if it is not the sharpest.", [appear("k")]),
      ], { source: "new analogy" }),
    S("c05-build1", "build", "The worksheet run: A, B, C, D",
      tb("nmsA", { reason: "sorted: A, B, C, D · cut-off 0.5" }),
      [
        R("Four boxes, already sorted by score. The top box A (0.95) is the best guess for its object: ==keep A==.", [set(A("A", "result"), "keep"), tone("reason", A("A", "result"))]),
        R("Compare the others with A: B 0.80, C 0.10, D 0.15. Only B is above 0.5, so B is a copy: remove B.", [set(A("B", "IoU vs A"), "0.80"), set(A("C", "IoU vs A"), "0.10"), set(A("D", "IoU vs A"), "0.15"), set(A("B", "result"), "removed"), tone("trap", A("B", "IoU vs A"), A("B", "result"))]),
        R("Highest box left: C (0.80), a different object (0.10 with A). ==Keep C==.", [set(A("C", "result"), "keep"), tone("reason", A("C", "result")), set(A("A", "IoU vs C"), "–"), set(A("B", "IoU vs C"), "–")]),
        R("D overlaps C by 0.75, above 0.5: remove D. Nothing remains. ++Final: A and C, two objects++. B-C = 0.12 was never needed: B was already gone.", [set(A("D", "IoU vs C"), "0.75"), set(A("D", "result"), "removed"), tone("trap", A("D", "IoU vs C"), A("D", "result")), set("reason", "kept: A, C · removed: B, D")]),
      ], { source: `${W} Part 3 worked example; L8 MCQ 3` }),
    S("c05-build2", "build", "Why sort first?",
      st(code("ord", "same boxes, worst first: D, C, B, A", 500, 90),
        chip("D", "D 0.70", 170, 230), chip("C", "C 0.80", 390, 230), chip("B", "B 0.90", 610, 230), chip("A", "A 0.95", 830, 230),
        code("s1", "keep D → C removed (0.75)", 500, 360, H), code("s2", "keep B → A removed (0.80)", 500, 450, H),
        code("res", "kept D, B: the two weakest ✗", 500, 540, { tone: "trap", hidden: true })),
      [
        R("Try the same four boxes without sorting, ==weakest first==. Keep D, then remove anything overlapping D above 0.5: C goes (0.75).", [tone("reason", "D"), tone("trap", "C"), appear("s1")]),
        R("Next left is B: keep B, and A goes (0.80).", [tone("reason", "B"), tone("trap", "A"), appear("s2")]),
        R("We kept D and B and deleted A and C, the two best boxes. ++Sorting makes sure the box kept in each clash is the most confident one++.", [appear("res")]),
      ], { source: `${W} Reflect 3.2; new run on the Part 3 numbers` }),
    S("c05-build3", "build", "Half done for you: P, Q, R, S",
      tb("nmsP", { reason: "pairs: P-Q 0.70, P-R 0.05, P-S 0.08, Q-R 0.10, R-S 0.65" }),
      [
        R("Practice P1, cut-off 0.5. Sorted: P 0.92, Q 0.85, R 0.78, S 0.60. ==Keep P==, the top box.", [set(cell("P", "result"), "keep"), tone("reason", cell("P", "result"))]),
        R("Against P: Q 0.70 (above 0.5, remove), R 0.05 and S 0.08 (stay).", [set(cell("Q", "IoU vs P"), "0.70"), set(cell("R", "IoU vs P"), "0.05"), set(cell("S", "IoU vs P"), "0.08"), set(cell("Q", "result"), "removed"), tone("trap", cell("Q", "result"))]),
        R("Now it is your turn. Which box is highest among those left, and which pair score decides the last box? ++Finish the run in your head; the check at the end of this concept asks for the final list++.", [mark(cell("R", "conf"), cell("S", "conf"))]),
      ], { source: `${W} Practice P1` }),
    S("c05-name", "name", "Name it: non-maximum suppression",
      st(code("n1", "1. sort by confidence", 500, 80), code("n2", "2. keep the top box", 500, 170, H), code("n3", "3. remove IoU > threshold", 500, 260, H),
        code("n4", "4. repeat with next highest", 500, 350, H), code("n5", "5. stop: keep list = answer", 500, 440, H), code("n6", "torchvision.ops.nms(b, s, 0.5)", 500, 530, H)),
      [
        R("This clean-up is **NMS**, non-maximum suppression: only the maximum box of each clash survives, the non-maximum ones are suppressed.", [appear("n2", "n3")]),
        R("The overlap cut-off is the **IoU threshold**, often 0.5. A box is removed when its IoU with the kept box is above it.", [appear("n4", "n5")]),
        R("In code, `torchvision.ops.nms(boxes, scores, iou_threshold=0.5)` returns the indices to keep. ++The full order: predict many → confidence threshold → NMS → final detections++.", [appear("n6")], YR("sort, top rakho, overlap wale hatao, repeat.")),
      ], { source: `${W} Part 3 algorithm; "In code"` }),
    S("c05-watch", "watchout", "Watch out: two uses of IoU, one comparison per step",
      st(code("m", "mAP: predicted box vs ground truth", 500, 110, { tone: "reason" }), code("n", "NMS: predicted box vs predicted box", 500, 220, { tone: "reason" }),
        code("t", "compare every pair ✗", 500, 360, { tone: "trap", hidden: true }), code("r", "compare with the box just kept ✓", 500, 460, { tone: "reason", hidden: true })),
      [
        R("IoU appears twice in detection. In mAP it compares a prediction with the real object to call it found or not. In NMS it compares ==two predictions== to call them copies. No ground truth is used in NMS.", []),
        R("Second slip: !!comparing every pair of boxes!!. Each round compares only with the box just kept, and removed boxes take no further part. That is why B-C = 0.12 never mattered.", [appear("t", "r")]),
      ], { source: "L8 worksheet MCQ 15; worksheet Part 3" }),
    S("c05-check", "check", "Check: finish P, Q, R, S",
      tb("nmsP", { reason: "P kept, Q removed. Your move." }),
      [R("Practice P1 from the worksheet, which you started above. Choose the final detections.")],
      { check: {
        prompt: "Run NMS at threshold 0.5 on boxes P (0.92), Q (0.85), R (0.78), S (0.60). IoUs: P-Q = 0.70, P-R = 0.05, P-S = 0.08, Q-R = 0.10, R-S = 0.65. What are the final detections?",
        options: ["P and Q", "P, Q and R", "P, R and S", "P and R"],
        answer: 3,
        why: "Keep P; Q overlaps P by 0.70, above 0.5, so Q is removed. The highest box left is R (0.78): keep it. S overlaps R by 0.65, above 0.5, so S is removed. Nothing remains, so the answer is P and R.",
        wrong: { 0: "Q overlaps P by 0.70, more than 0.5, so Q is a copy of P and is removed in the first round.", 1: "Q was removed in round one; a removed box is never kept later.", 2: "S overlaps R by 0.65, so once R is kept, S is removed." },
      }, source: "L8 worksheet MCQ 6 (Practice P1)" }),
    S("c05-exam", "exam", "Exam: lay out an NMS answer",
      st(code("e1", "sorted: P, Q, R, S", 500, 120), code("e2", "keep P · remove Q (0.70)", 500, 230, H), code("e3", "keep R · remove S (0.65)", 500, 340, H),
        code("e4", "final: P, R", 500, 450, { tone: "reason", hidden: true })),
      [
        R("[[Write the sorted list, then one line per round: the box kept and each box removed with its IoU]]. Markers look for the IoU that justifies each removal.", [appear("e2", "e3")]),
        R("End with the final list and how many objects it means. For Reflect 3.2, one line: sorting first makes the most confident box win every clash.", [appear("e4")]),
      ], { source: `${W} Practice P1; Reflect 3.2` }),
  ]);

// ===== c06 · The NMS IoU threshold =====
C("c06", "The NMS IoU threshold: too high vs too low",
  "Too high keeps duplicates (lower it); too low merges distinct nearby objects (raise it). Contest 1: two boxes on every car → lower the NMS IoU threshold.",
  [
    S("c06-why", "why", "One knob, two ways to go wrong",
      st(code("k", "IoU threshold = ?", 500, 150, { tone: "look" }), code("hi", "too high → ?", 300, 330, H), code("lo", "too low → ?", 700, 330, H)),
      [
        R("NMS has one setting you choose: the IoU threshold. It decides ==how much overlap makes two boxes copies==.", [appear("hi", "lo")]),
        R("Set it badly and the output goes wrong in one of two opposite ways. ++Which way depends on whether the knob is too high or too low++. Let us try three values on one photo.", []),
      ], { source: `${W} Part 3 key insight` }),
    S("c06-build1", "build", "Two cars, three boxes, three settings",
      st(chip("K1", "K1 0.90 car 1", 200, 110), chip("K2", "K2 0.85 car 1", 520, 110), chip("M", "M 0.80 car 2", 820, 110),
        label("iou", "K1-K2 0.70 · K1-M 0.40 · K2-M 0.35", 500, 190),
        code("t9", "0.9: keep K1, K2, M → 3", 500, 290, H), code("t3", "0.3: keep K1 → 1", 500, 390, H), code("t5", "0.5: keep K1, M → 2 ✓", 500, 490, { tone: "reason", hidden: true })),
      [
        R("K1 and K2 are copies on car 1 (IoU 0.70). M is car 2, parked close (new example numbers). At threshold 0.9 nothing overlaps above 0.9, so ==all three survive==: car 1 is counted twice.", [appear("t9"), tone("trap", "t9")]),
        R("At 0.3: keep K1; K2 (0.70) and M (0.40) are both above 0.3, so both go. !!Car 2 is lost!!.", [appear("t3"), tone("trap", "t3")]),
        R("At 0.5: keep K1, remove K2 (0.70); M (0.40) stays. ++Two boxes, two cars++.", [appear("t5")]),
      ], { source: `${W} Part 3 key insight; new numbers` }),
    S("c06-build2", "build", "Twelve boxes on one scratch",
      st(box("scr", "one long scratch", 500, 120, { w: 320 }), code("p", "12 boxes, each pair IoU 0.75", 500, 230),
        code("a", "at 0.9: 0.75 < 0.9 → 12 kept", 500, 350, { tone: "trap", hidden: true }), code("b", "at 0.5: 0.75 > 0.5 → 1 kept", 500, 460, { tone: "reason", hidden: true })),
      [
        R("A factory detector fires 12 overlapping boxes on one long scratch. Say every pair overlaps with IoU 0.75 (new numbers). The threshold is set very high, at 0.9."),
        R("No pair passes 0.9, so ==all 12 survive==. One scratch is reported as twelve defects.", [appear("a")]),
        R("Lower the threshold to 0.5: after keeping the best box, all others overlap it by 0.75, so they go. ++One scratch, one detection++.", [appear("b")]),
      ], { source: "L8 worksheet MCQ 7" }),
    S("c06-name", "name", "Name it: the two failure sides",
      st(code("n1", "too high → duplicates survive", 500, 140, { tone: "trap" }), code("f1", "fix: lower it", 500, 240, { tone: "reason", hidden: true }),
        code("n2", "too low → nearby objects merged", 500, 360, { tone: "trap", hidden: true }), code("f2", "fix: raise it", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Name the two sides. A threshold that is too high means boxes rarely count as copies: ==duplicates survive==. Fix: lower the IoU threshold.", [appear("f1")]),
        R("A threshold that is too low means even different nearby objects count as copies: distinct objects get merged. Fix: raise it. ++0.5 is the usual middle++.", [appear("n2", "f2")], YR("duplicates bache → threshold neeche. objects mile → threshold upar.")),
      ], { source: `${W} Part 3; DECIDE table` }),
    S("c06-watch", "watchout", "Watch out: the reflex to raise",
      st(code("t", "duplicates → raise threshold ✗", 500, 140, { tone: "trap" }), code("r", "duplicates → lower threshold ✓", 500, 250, { tone: "reason", hidden: true }),
        code("c", "don't touch the confidence cut", 500, 380, H)),
      [
        R("Students see \"too many boxes\" and say !!\"raise the threshold, be stricter\"!!. But a higher IoU threshold makes NMS less strict: a box must overlap even more before it is removed.", [appear("r")]),
        R("Also, duplicates are not a confidence problem. Both copies are confident; ++raising the confidence threshold would drop real but faint objects first++ and leave the copies.", [appear("c")]),
      ], { source: `${W} Self-check S4` }),
    S("c06-check", "check", "Check: two boxes on every car",
      st(chip("c1", "car + 2 boxes", 300, 300), chip("c2", "car + 2 boxes", 700, 300)),
      [R("A real Contest 1 question. Pick the change.")],
      { check: {
        prompt: "Every car in the output gets 2 boxes. The model and the confidence threshold are fine. What should you change?",
        options: ["Raise the NMS IoU threshold", "Lower the NMS IoU threshold", "Raise the confidence threshold", "Retrain the detector with more car images"],
        answer: 1,
        why: "NMS removes a box only when its IoU with the kept box is above the threshold. The two boxes on each car overlap less than the current threshold, so both survive. Lowering the threshold makes them count as copies, and one is removed.",
        wrong: { 0: "Raising it makes removal harder, so even more duplicates survive.", 2: "Both copies are confident; a higher confidence cut would drop faint real cars first, and the question says it is fine.", 3: "The cars are found correctly; the fault is in post-processing, so retraining is not needed." },
      }, source: "Contest 1 (portal stem and key; options rebuilt)" }),
    S("c06-exam", "exam", "Exam: write the S4 answer",
      st(text("a1", "Misconfigured: NMS IoU threshold too high.", 500, 160, { w: 900 }),
        text("a2", "Copies overlap less than it, so both survive.", 500, 270, { w: 900, hidden: true }),
        text("a3", "Fix: lower it (too low would merge nearby cars).", 500, 380, { w: 900, hidden: true })),
      [
        R("Self-check S4 is the Contest 1 question in written form. [[Name the setting, say which way it is wrong, and why the copies survive]].", [appear("a2")]),
        R("Then give the fix with its limit: lower the IoU threshold, but not so far that two cars parked side by side are merged into one.", [appear("a3")]),
      ], { source: `${W} Self-check S4` }),
  ]);

// ===== c07 · Soft-NMS =====
C("c07", "When NMS deletes a real object: Soft-NMS",
  "S6: genuinely overlapping objects (hugging people, touching cells) are deleted as duplicates; fix with Soft-NMS (lower the score, don't delete) or a higher IoU threshold.",
  [
    S("c07-why", "why", "Two surgeons, one box",
      st(chip("X", "X 0.90 surgeon", 300, 250), chip("Y", "Y 0.80 surgeon", 700, 250), label("ov", "IoU 0.6, shoulder to shoulder", 500, 340),
        code("out", "NMS at 0.5 → 1 surgeon", 500, 460, { tone: "trap", hidden: true })),
      [
        R("Two surgeons stand shoulder to shoulder. The detector boxes both, X at 0.90 and Y at 0.80. Their boxes overlap with IoU 0.6.", []),
        R("Standard NMS at 0.5 keeps X and sees Y overlapping it by 0.6, above 0.5. So ==Y is deleted as a copy==. The output shows one surgeon. ++NMS cannot tell a copy from a real neighbour++; it only sees overlap.", [appear("out"), tone("trap", "Y")]),
      ], { source: `${W} Reflect 3.1` }),
    S("c07-build", "build", "Three ways to handle Y",
      st(chip("X", "X 0.90", 120, 120), chip("Y", "Y 0.80", 280, 120), label("i", "IoU 0.6", 200, 190),
        code("a", "threshold 0.5: Y deleted", 640, 140, { tone: "trap" }), code("b", "threshold 0.7: X, Y kept", 640, 260, H),
        code("c", "soft: Y kept at 0.32", 640, 380, { tone: "reason", hidden: true }), code("f", "0.80 × (1 − 0.6) = 0.32", 640, 490, H)),
      [
        R("Standard NMS at 0.5 deletes Y. That is NMS ==working as designed== but giving the wrong outcome, because the two objects are real.", []),
        R("Raise the threshold to 0.7: Y overlaps X by only 0.6, below 0.7, so both are kept.", [appear("b")]),
        R("Or do not delete at all: lower Y's score by how much it overlaps. One common form multiplies by (1 − IoU): 0.80 × 0.4 = 0.32. ++Y survives with a lower score++.", [appear("c", "f")]),
      ], { source: `${W} Reflect 3.1; score formula is one common form (new example)` }),
    S("c07-name", "name", "Name it: Soft-NMS",
      st(code("n1", "Soft-NMS: lower, don't delete", 500, 150), code("n2", "hugging people, touching cells", 500, 270, H),
        code("n3", "or: raise the IoU threshold", 500, 390, H)),
      [
        R("The variant that lowers an overlapping box's confidence instead of deleting it is **Soft-NMS**. It helps exactly where real objects overlap: two people hugging, touching cells.", [appear("n2")]),
        R("It is the standard follow-up question to \"how does NMS fail?\". ++The other fix is to raise the IoU threshold++, at the risk of letting a few copies through.", [appear("n3")], YR("asli objects overlap karein to Soft-NMS: score ghatao, delete mat karo.")),
      ], { source: `${W} Part 3 key insight; Self-check S6` }),
    S("c07-watch", "watchout", "Watch out: touching cells under a microscope",
      st(box("cells", "many touching cells", 300, 250, { w: 300 }), code("bad", "standard NMS: cells vanish", 700, 200, { tone: "trap" }),
        code("fix", "raise threshold or Soft-NMS", 700, 320, { tone: "reason", hidden: true })),
      [
        R("Practice P2b counts cells in microscope images where many cells touch. Neighbouring cells overlap a lot, so !!standard NMS deletes real cells!! as copies and the count comes out too low."),
        R("The worksheet's post-processing change: raise the NMS IoU threshold, or switch to Soft-NMS, so touching cells are not deleted. ++Do not lower the threshold here: that deletes even more cells++.", [appear("fix")]),
      ], { source: `${W} Practice P2b` }),
    S("c07-check", "check", "Check: two people hugging",
      st(chip("h1", "person 0.92", 330, 300), chip("h2", "person 0.81", 670, 300)),
      [R("A worksheet question on this failure. Pick what goes wrong and the fix.")],
      { check: {
        prompt: "Two real objects genuinely overlap in an image (two people hugging). Standard NMS with threshold 0.5 is applied. What goes wrong, and what is the fix?",
        options: ["NMS keeps both because it only removes boxes below the confidence threshold", "NMS deletes the lower-confidence box as a duplicate even though it is a real second object; Soft-NMS fixes this by lowering that box's confidence instead of deleting it", "NMS cannot compute IoU when ground-truth boxes overlap; use Dice instead", "NMS keeps the lower-confidence box; reverse the sort order"],
        answer: 1,
        why: "Hugging people overlap heavily, so the second box's IoU with the kept box is above 0.5 and NMS deletes it as a copy. Soft-NMS lowers that box's score instead, so the second person can survive; raising the threshold also helps.",
        wrong: { 0: "NMS removes boxes by overlap; the confidence cut is a separate step before it.", 2: "NMS compares two predicted boxes, not ground truth, and Dice is a mask score.", 3: "NMS always keeps the most confident box first; the order is not the problem." },
      }, source: "L8 worksheet MCQ 4" }),
    S("c07-exam", "exam", "Exam: write the S6 answer",
      st(text("a1", "Why: IoU above threshold → treated as a duplicate.", 500, 130, { w: 900 }),
        text("a2", "So a real overlapping object is deleted.", 500, 240, { w: 900, hidden: true }),
        text("a3", "Example: surgeons at IoU 0.6, threshold 0.5.", 500, 350, { w: 900, hidden: true }),
        text("a4", "Fix: Soft-NMS (lower score) or raise threshold.", 500, 460, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S6: why NMS deletes a real object, and which variant fixes it. [[Give the mechanism, the example with numbers, then Soft-NMS]].", [appear("a2")]),
        R("Use the surgeons: IoU 0.6 is above 0.5, so Y is deleted. Name Soft-NMS and add that raising the threshold also helps.", [appear("a3", "a4")]),
      ], { source: `${W} Self-check S6; Reflect 3.1` }),
  ]);

// ===== c08 · One-stage vs two-stage =====
C("c08", "One-stage vs two-stage: YOLO and Faster R-CNN",
  "One-stage (YOLO, SSD): one fast pass, real-time. Two-stage (Faster R-CNN): RPN proposes regions, a second stage re-examines them at higher effective resolution, better on small and crowded objects. Contest 1: small crowded cells offline → two-stage.",
  [
    S("c08-why", "why", "60 frames a second, or 5 and sharper?",
      st(box("f", "fast: 60 per second", 280, 230, { w: 280 }), box("s", "careful: 5 per second", 720, 230, { w: 280 }),
        label("fm", "misses some small things", 280, 310, { tone: "trap" }), label("sm", "finds small things", 720, 310, { tone: "reason" })),
      [
        R("Two detectors are offered. One processes 60 frames per second but misses some small objects. The other is more accurate on small things but manages only 5 frames per second.", []),
        R("Which is better? ==It depends on the job==. A drone needs speed; a lab counting tiny cells overnight needs accuracy. ++To choose well you must know how each one works inside++.", []),
      ], { source: `${W} Part 4 (hook)` }),
    S("c08-pic", "picture", "Picture it: skimming vs a magnifying glass",
      st(box("sk", "skim the whole page once", 280, 240, { w: 320 }), box("mg", "mark lines, then magnify", 720, 240, { w: 320 }),
        label("sk2", "fast, misses fine print", 280, 330, H), label("mg2", "slow, reads fine print", 720, 330, H)),
      [
        R("Reading a newspaper, you can skim the whole page in one look. Fast, and you get the headlines, but ==the fine print blurs==.", [appear("sk2")]),
        R("Or you first mark the lines that look interesting, then read each marked line with a magnifying glass. ++Slower, but tiny text becomes readable++.", [appear("mg2")]),
      ], { source: "new analogy" }),
    S("c08-build1", "build", "The single pass",
      st(box("img", "image", 120, 260, { w: 120 }), box("cnn", "pretrained CNN", 340, 260, { w: 200 }), box("head", "grid head", 580, 260, { w: 160 }), box("out", "boxes + classes", 840, 260, { w: 210 }),
        label("full", "convolutional neural network", 340, 340), label("once", "one look", 580, 340, { tone: "reason", hidden: true })),
      [
        R("Design one. The image goes through a pretrained convolutional neural network (CNN), the feature extractor you met in block 06.", [arrow("img", "cnn")]),
        R("A small head on top makes the grid predictions you know: anchors, offsets, classes and scores for every cell, all ==at once==.", [arrow("cnn", "head"), appear("once")]),
        R("Then the confidence cut and NMS give the final list. ++Every object is judged from that one coarse look++, which is fast, but a tiny object may cover only part of one cell.", [arrow("head", "out")]),
      ], { source: `${W} Part 4` }),
    S("c08-build2", "build", "Propose first, then look again",
      st(box("img", "image", 100, 150, { w: 120 }), box("cnn", "CNN", 280, 150, { w: 110 }), box("rpn", "proposer", 470, 150, { w: 150 }),
        chip("r1", "region 1", 380, 300, H), chip("r2", "region 2", 580, 300, H),
        box("z", "zoom + second look", 480, 430, { w: 260 }), box("out", "refined boxes", 830, 430, { w: 200 })),
      [
        R("Design two. After the CNN, a first stage ==proposes promising regions==: places where something might be.", [arrow("img", "cnn"), arrow("cnn", "rpn"), appear("r1", "r2")]),
        R("The second stage takes each proposed region, crops its features and examines it again closely, as if zoomed in. It decides the class and refines the box.", [arrow("r1", "z"), arrow("r2", "z")]),
        R("Two passes cost time. ++But a tiny object that one grid cell would blur gets a dedicated second look at higher effective resolution++. That is why this design wins on small and crowded objects.", [arrow("z", "out")]),
      ], { source: `${W} Part 4 key insight; Reflect 4.1` }),
    S("c08-name1", "name", "Name it: one-stage and two-stage",
      st(code("n1", "one-stage: YOLO, SSD", 500, 160), code("n2", "two-stage: Faster R-CNN", 500, 300, H)),
      [
        R("Design one is a **one-stage detector**: YOLO and **SSD**, the Single Shot MultiBox Detector. Design two is a **two-stage detector**; the classic one is **Faster R-CNN**, a faster region-based convolutional neural network.", [appear("n2")]),
        R("One-stage trades a little accuracy for a lot of speed. Two-stage spends an extra proposal step to do better on hard objects. ++Both families are scored with mAP++.", [], YR("one-stage = ek nazar, tez. two-stage = pehle chuno, phir zoom karke dekho.")),
      ], { source: `${W} Part 4; Key terms` }),
    S("c08-name1b", "name", "Name it: RPN and backbone",
      st(code("n3", "RPN = region proposal network", 500, 150), code("n4", "backbone = pretrained CNN", 500, 270, H), code("n5", "fine-tune, don't train from scratch", 500, 390, { tone: "reason", hidden: true })),
      [
        R("The first stage of a two-stage detector, the proposer, is the **RPN**, region proposal network. It suggests the promising regions the second stage re-examines."),
        R("The pretrained CNN that both families sit on is the **backbone**, the feature extractor from block 06. ++Start a new detector by fine-tuning a pretrained one++, never from scratch.", [appear("n4", "n5")]),
      ], { source: `${W} Part 4; DECIDE table` }),
    S("c08-name2", "name", "Name it: the comparison table",
      tb("stages", { hidden: ["speed", cell("speed", "one-stage"), cell("speed", "two-stage"), "small, dense", cell("small, dense", "one-stage"), cell("small, dense", "two-stage"), "built on", cell("built on", "one-stage"), cell("built on", "two-stage"), "reach for", cell("reach for", "one-stage"), cell("reach for", "two-stage")] }),
      [
        R("The worksheet's table, row by row. How it works: one pass over a grid, against propose then re-look."),
        R("Speed: one-stage is fast, real-time; two-stage is slower. Small and dense objects: one-stage is historically weaker, two-stage better.", [appear("speed", cell("speed", "one-stage"), cell("speed", "two-stage"), "small, dense", cell("small, dense", "one-stage"), cell("small, dense", "two-stage"))]),
        R("Both are built on a pretrained CNN; two-stage adds the RPN head. Reach for one-stage in video and on edge devices, two-stage offline when accuracy is critical. ++The accuracy gap has narrowed; one-stage is the production default++.", [appear("built on", cell("built on", "one-stage"), cell("built on", "two-stage"), "reach for", cell("reach for", "one-stage"), cell("reach for", "two-stage"))]),
      ], { source: `${W} Part 4 table` }),
    S("c08-watch", "watchout", "Watch out: why two-stage wins on small objects",
      st(code("t", "because it is bigger ✗", 500, 140, { tone: "trap" }), code("t2", "because it uses more anchors ✗", 500, 250, { tone: "trap", hidden: true }),
        code("r", "second look, higher effective resolution ✓", 500, 380, { tone: "reason", hidden: true })),
      [
        R("A weak answer says !!\"two-stage is better because it is a bigger network\"!! or \"because it has more anchors\". Neither is the reason the worksheet gives.", [appear("t2")]),
        R("The reason: the RPN picks promising regions and the second stage re-examines each one, ++zoomed in, at higher effective resolution++. A tiny object gets its own look instead of being blurred inside one grid cell.", [appear("r")]),
      ], { source: `${W} Reflect 4.1` }),
    S("c08-check", "check", "Check: small crowded cells, offline",
      st(box("m", "microscope image: tiny, crowded cells", 500, 300, { w: 520 })),
      [R("A real Contest 1 question. Choose the detector family.")],
      { check: {
        prompt: "You must detect small, crowded cells in microscope images. The job runs offline and accuracy matters most. Which detector family?",
        options: ["One-stage (YOLO), because it is the fastest", "Two-stage (Faster R-CNN), because the region proposal step gives small, crowded objects a second, closer look", "No detector: use image classification on each image", "One-stage with a higher NMS threshold, because speed is the bottleneck"],
        answer: 1,
        why: "Offline means speed hardly matters, and accuracy on small, dense objects is the goal. A two-stage detector's RPN proposes regions and the second stage re-examines them at higher effective resolution, so tiny cells are not blurred away.",
        wrong: { 0: "Speed is the one-stage strength, but this job is offline and accuracy-critical.", 2: "Classification gives one label per image; counting cells needs a box for every cell.", 3: "The question says accuracy, not speed, is what matters." },
      }, source: "Contest 1 (portal stem and key; options rebuilt)" }),
    S("c08-exam", "exam", "Exam: write the S5 answer",
      st(text("a1", "One-stage (YOLO, SSD): one pass over a grid; fast.", 500, 110, { w: 900 }),
        text("a2", "Historically weaker on small, dense objects.", 500, 200, { w: 900, hidden: true }),
        text("a3", "Two-stage (Faster R-CNN): RPN proposes, then refine.", 500, 290, { w: 900, hidden: true }),
        text("a4", "Slower; better on small, crowded objects.", 500, 380, { w: 900, hidden: true }),
        text("a5", "Drone → one-stage · touching cells → two-stage", 500, 480, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S5: explain the trade-off and give a scenario for each. [[Definition and speed of each family, the reason for the accuracy difference, then one scenario each]].", [appear("a2")]),
        R("Two-stage: the RPN proposes regions, the second stage classifies and refines each one, slower but sharper on small objects.", [appear("a3", "a4")]),
        R("Scenarios: real-time person detection on a drone, one-stage; offline counting of touching cells, two-stage.", [appear("a5")]),
      ], { source: `${W} Self-check S5` }),
  ]);

// ===== c09 · Choosing and justifying =====
C("c09", "Choosing and justifying: the DECIDE table",
  "The answer is never just \"YOLO\": tie the family to real-time vs offline and small-object accuracy, give the reason, and report mAP at a stated IoU.",
  [
    S("c09-why", "why", "\"Just use the most accurate one\"",
      st(box("mgr", "manager", 200, 250, { w: 160 }), code("say", "\"use the most accurate\"", 600, 180, { tone: "trap" }),
        code("fact", "task: real-time video", 600, 320, H)),
      [
        R("A manager says: ==just use the most accurate detector==. It sounds safe. Who would choose a less accurate one?"),
        R("But the task is live video. Practice P2c asks what you reply. ++\"Most accurate\" is not free: the accurate model is far slower++, and if it cannot keep up with the frames, its accuracy is useless.", [appear("fact")]),
      ], { source: `${W} Practice P2c` }),
    S("c09-build1", "build", "Three jobs, three answers",
      st(code("j1", "drone, small chip, live", 280, 140), code("a1", "one-stage", 760, 140, { tone: "reason", hidden: true }),
        code("j2", "touching cells, offline", 280, 270), code("a2", "two-stage + Soft-NMS", 760, 270, { tone: "reason", hidden: true }),
        code("j3", "phone camera, 30 per s", 280, 400), code("a3", "one-stage", 760, 400, { tone: "reason", hidden: true })),
      [
        R("Job 1: person detection on a drone with a small onboard chip, live. ==Real time on weak hardware== needs a single fast pass: one-stage.", [appear("a1")]),
        R("Job 2: counting touching cells under a microscope, offline. Accuracy on small, dense objects: two-stage, plus a higher NMS threshold or Soft-NMS so touching cells survive.", [appear("a2")]),
        R("Job 3: a phone camera that must run at 30 frames per second. Edge device plus real time: one-stage, ++and the small accuracy cost is acceptable++.", [appear("a3")]),
      ], { source: `${W} Practice P2a, P2b; L8 MCQ 9` }),
    S("c09-build2", "build", "Same mAP, eight times slower",
      st(code("m", "mAP: equal", 500, 110), code("sp", "two-stage: 8× slower", 500, 210),
        code("d1", "default → one-stage", 500, 330, { tone: "reason", hidden: true }), code("d2", "unless: small-object recall, offline", 500, 440, H)),
      [
        R("Reflect 4.2: a one-stage and a two-stage detector reach the ==same overall mAP==, but the two-stage one is 8 times slower. Any reason left to pick it?"),
        R("Usually no: with equal mAP, the faster model wins.", [appear("d1")]),
        R("But one overall number can hide something. ++If the job is offline and depends on small objects, and two-stage has better recall on them, it can still be justified++.", [appear("d2")]),
      ], { source: `${W} Reflect 4.2` }),
    S("c09-name", "name", "Name it: the DECIDE table",
      tb("decide", { hidden: ["neighbours merged", cell("neighbours merged", "do this"), "report quality", cell("report quality", "do this"), "new detector", cell("new detector", "do this")] }),
      [
        R("The worksheet's DECIDE table puts it all together. Raw boxes: confidence cut, then NMS. Real-time or edge: one-stage. Small, dense, offline: two-stage. Duplicates: lower the NMS IoU threshold."),
        R("Distinct neighbours merged: raise it, or use Soft-NMS. To report quality: mAP at a stated IoU, from block 07. ==Starting a new detector: fine-tune a pretrained one==, never train from scratch.", [appear("neighbours merged", cell("neighbours merged", "do this"), "report quality", cell("report quality", "do this"), "new detector", cell("new detector", "do this"))], YR("har jawab ke saath 'kyunki' likho.")),
      ], { source: `${W} DECIDE table` }),
    S("c09-watch", "watchout", "Watch out: an answer without a reason",
      st(code("t", "\"use YOLO\" ✗", 500, 140, { tone: "trap" }), code("r", "\"real-time on edge, so one-stage\" ✓", 500, 260, { tone: "reason", hidden: true }),
        code("r2", "\"small objects offline, so two-stage\" ✓", 500, 370, { tone: "reason", hidden: true })),
      [
        R("The worksheet says the interview answer is !!never just \"YOLO\"!!. A bare name earns little, even when it is the right family.", [appear("r")]),
        R("Always pair the choice with its reason: the deployment target (edge or server, live or offline) and what matters most (speed, or accuracy on small objects). ++The \"so\" in the sentence carries the marks++.", [appear("r2")]),
      ], { source: `${W} Part 4 key insight` }),
    S("c09-check", "check", "Check: phone camera at 30 frames per second",
      st(box("ph", "phone camera · 30 frames per second", 500, 300, { w: 480 })),
      [R("A worksheet question with the manager again. Pick the complete answer.")],
      { check: {
        prompt: "A manager says 'just use the most accurate detector.' You are deploying to a mobile phone camera that must run at 30 frames per second. What is the complete answer the worksheet trains you to give?",
        options: ["Agree: accuracy is paramount; optimise the two-stage model until it meets the frame-rate target", "The choice depends only on dataset size; two-stage for large datasets, one-stage for small", "Use the two-stage detector but quantise it to INT8 to hit the frame rate", "Use a one-stage detector such as YOLO: real-time on edge hardware needs one-stage speed, and the accuracy trade-off is acceptable"],
        answer: 3,
        why: "The deployment target decides: a phone at 30 frames per second is real-time on edge hardware, which needs a single fast pass. A one-stage detector gives that, and its small accuracy cost is acceptable. The answer names the family and the reason.",
        wrong: { 0: "A two-stage model is far slower; chasing accuracy that cannot keep up with the frames helps nobody.", 1: "Dataset size is not what the worksheet uses to pick a family; speed vs accuracy and the target are.", 2: "Shrinking numbers (block 16) helps, but the worksheet's answer is to choose the family that fits real time." },
      }, source: "L8 worksheet MCQ 9" }),
    S("c09-exam", "exam", "Exam line: choose and justify",
      st(code("e1", "live / edge → one-stage, because fast", 500, 160), code("e2", "small, dense, offline → two-stage", 500, 280, H),
        code("e3", "\"most accurate\" is not free", 500, 400, { tone: "trap", hidden: true })),
      [
        R("[[Scenario questions want the family plus its reason in one sentence]]. Live video or a small chip: one-stage, because a single pass is fast.", [appear("e2")]),
        R("Small, crowded objects offline: two-stage, because of the second look. If a manager says \"most accurate\", answer that accuracy costs speed and the task decides.", [appear("e3")]),
      ], { source: `${W} Practice P2; DECIDE table` }),
  ]);

// ===== c10 · Recap and exam card =====
C("c10", "Recap and the exam card",
  "Contest 1: 507 raw boxes, lower the NMS threshold, two-stage for small crowded cells; worksheet: NMS by hand, S1–S7 written answers.",
  [
    S("c10-recap1", "recap", "Recap: the whole pipeline",
      st(code("r1", "1. backbone + grid: S × S × anchors", 500, 80), code("r2", "2. confidence threshold (0.25)", 500, 170),
        code("r3", "3. NMS (IoU threshold 0.5)", 500, 260), code("r4", "4. final: box, class, score", 500, 350), code("r5", "5. score with mAP at a stated IoU", 500, 440, { tone: "exam" }),
        code("r6", "next: L9 tracks · L10 DETR", 500, 530, { tone: "muted" })),
      [R("Self-check S7 in one screen. A detector floods the image with S × S × anchors boxes, each an anchor plus an offset with a confidence = objectness × class score. Step one drops boxes below the confidence threshold; step two, NMS, sorts, keeps the top box and removes copies with IoU above the threshold. The final list is scored with mAP at a stated IoU. Block 09 tracks these boxes over frames; block 10's DETR (DEtection TRansformer) drops anchors and NMS altogether.")]),
    S("c10-recap2", "recap", "Recap: numbers, knobs and families",
      st(code("r1", "7×7×2 = 98 · 13×13×3 = 507", 500, 80), code("r2", "A,B,C,D → A, C · P,Q,R,S → P, R", 500, 170),
        code("r3", "duplicates → lower · merged → raise", 500, 260), code("r4", "overlapping real objects → Soft-NMS", 500, 350),
        code("r5", "YOLO(\"yolov8n.pt\") · fasterrcnn_resnet50_fpn", 500, 440), code("r6", "finish screen: 3 PDFs", 500, 530, { tone: "exam" })),
      [R("The numbers to trust: 98 and 507 raw boxes; NMS keeps A and C, then P and R. The knob: duplicates mean lower the IoU threshold, merged neighbours mean raise it, and real overlapping objects need Soft-NMS. In code, YOLO(\"yolov8n.pt\") is one-stage and fasterrcnn_resnet50_fpn is two-stage, both pretrained. The finish screen links the Practice Bank, the Coding Guide and the Syllabus & Exam Guide PDFs.")]),
    S("c10-exam", "exam", "Exam card: what the paper asks from detection",
      st(code("x1", "MCQ: S × S × anchors (507)", 500, 90), code("x2", "MCQ: duplicates → lower threshold", 500, 190, H),
        code("x3", "MCQ: small crowded offline → two-stage", 500, 290, H), code("x4", "numerical: run NMS by hand", 500, 390, H), code("x5", "written: S1, S5, S6, S7", 500, 490, H)),
      [
        R("[[Contest 1 asked three things from this block: the raw count, the NMS threshold direction, and the detector family]]. Expect them again, possibly with new numbers.", [appear("x2", "x3")]),
        R("From the worksheet: an NMS run laid out round by round, with the IoU that justifies each removal.", [appear("x4")]),
        R("For written answers use definition, how it works, example, trade-off: detector outputs, one- vs two-stage, the NMS failure and Soft-NMS, and the post-processing order.", [appear("x5")]),
      ], { source: "Contest 1; worksheet L8 Self-check" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "object detection": "Finding every object of interest in an image and giving each a bounding box, a class and a confidence score.",
  "bounding box": "The rectangle that locates one detected object (the \"where\").",
  "confidence score": "The detector's certainty for a box: objectness × class score. Used for the confidence cut and for sorting in NMS.",
  "localization": "The \"where\" half of detection: drawing the box (classification is the \"what\").",
  "grid": "The S×S cells an image is divided into; each cell predicts a few boxes.",
  "anchor box": "A preset box shape (tall, wide, square) at a few sizes per cell; the network predicts an offset from it.",
  "YOLO": "You Only Look Once: the classic one-stage, real-time detector family. Raw boxes = S × S × anchors.",
  "offset": "The small correction (box regression) that turns an anchor into a fitted box.",
  "anchor-free": "Predicting boxes directly from points, with no preset shapes (YOLOv8, FCOS).",
  "FPN": "Feature pyramid network: mixes deep, semantic feature maps with sharp early ones, giving maps at several sizes for small and large objects.",
  "FCOS": "Fully Convolutional One-Stage detector: an anchor-free detector.",
  "objectness": "A box's predicted probability that it contains any object at all.",
  "confidence threshold": "The cut-off (often 0.25) that drops low-confidence boxes; always the first clean-up step.",
  "NMS": "Non-maximum suppression: sort by confidence, keep the top box, remove boxes whose IoU with it is above the threshold, repeat.",
  "IoU threshold": "In NMS, the overlap above which two boxes count as the same object (often 0.5). Too high keeps duplicates; too low merges neighbours.",
  "Soft-NMS": "An NMS variant that lowers an overlapping box's confidence instead of deleting it; helps with genuinely overlapping objects.",
  "one-stage detector": "Predicts boxes and classes in a single pass over a grid (YOLO, SSD): fast, real-time.",
  "two-stage detector": "First proposes regions (RPN), then classifies and refines each (Faster R-CNN): slower, better on small and crowded objects.",
  "SSD": "Single Shot MultiBox Detector: a one-stage, anchor-based detector.",
  "Faster R-CNN": "Faster region-based convolutional neural network: the classic two-stage detector (RPN + classification/refinement head).",
  "RPN": "Region proposal network: the first stage of a two-stage detector; proposes promising regions.",
  "backbone": "The pretrained CNN feature extractor every detector is built on (block 06).",
  "CNN": "Convolutional neural network: the image network from blocks 05–06.",
  "IoU": "Intersection over union: shared area ÷ combined area of two boxes (block 07).",
  "mAP": "Mean average precision: area under the precision-recall curve, averaged over classes; the detection metric, always at a stated IoU (block 07).",
  "DETR": "DEtection TRansformer (block 10): detection as set prediction, with no anchors and no NMS.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L8 · Finding objects in images", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
