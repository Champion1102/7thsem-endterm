// Generates walk.json for CV block 11, L11 · Surviving real data (walkthrough v2).
// Edit this file, then run:  node lessons/cv-11-real-data/build_walk.mjs
// and check with:            node lessons/cv-11-real-data/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L11.md, L12.md
// (checkpoint Q31–Q42), sources/cv/portal/CV_portal_questions.md (Contest 1), cv_lecture_11/12_mcqs.csv.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), slot = E("slot");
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
const mark = (...ids) => ({ do: "mark", ids: ids.flat() });
const unmark = (...ids) => ({ do: "unmark", ids: ids.flat() });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });
const YR = (s) => "Yaad rakho: " + s;

const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;
const colCells = (name, col, rows) => (rows ?? tables[name].rows.map((r) => r.head)).map((h) => `${h}:${col}`);

T("focal", ["1 − pₜ", "(1 − pₜ)²", "loss kept"], [
  ["easy, pₜ = 0.9", "0.1", "0.01", "1%"],
  ["borderline, 0.5", "0.5", "0.25", "25%"],
  ["hard, pₜ = 0.2", "0.8", "0.64", "64%"],
], { corner: "example" });
T("thr", ["A", "B", "C", "D", "E", "F"], [
  ["score", "0.92", "0.61", "0.48", "0.45", "0.30", "0.10"],
  ["truth", "P", "P", "N", "P", "N", "N"],
  ["at 0.50", "P", "P", "–", "–", "–", "–"],
  ["at 0.44", "P", "P", "P", "P", "–", "–"],
], { corner: "sample" });
T("levels", ["fix", "trade-off"], [
  ["1 threshold", "move the cutoff", "recall ↑, precision ↓"],
  ["2 loss", "weights / focal", "unstable if over-tuned"],
  ["3 data", "over / undersample", "memorise / waste data"],
  ["4 metric", "F1, recall, PR curve", "changes what you judge"],
], { corner: "level" });
T("aug", ["safe?", "why"], [
  ["flip a car", "yes", "a mirrored car is a car"],
  ["flip a chest X-ray", "no", "left and right swap"],
  ["flip a 6 or text", "no", "label changes"],
  ["colour shift, skin", "no", "colour is diagnostic"],
  ["small rotation, X-ray", "yes", "real scans vary"],
], { corner: "transform" });
T("decide", ["villain", "first fix"], [
  ["misses rare class", "imbalance", "threshold, weights"],
  ["easy majority wins", "imbalance", "focal loss"],
  ["few hundred images", "small data", "pretrain, augment"],
  ["no labels at all", "small data", "CLIP / SAM"],
  ["half-hidden", "occlusion", "cutout, tracking"],
  ["crowd boxes lost", "occlusion", "Soft-NMS"],
  ["fails at night", "shift", "CLAHE first"],
  ["val ✓, deploy ✗", "leak / shift", "re-split, target data"],
  ["mask holes", "post-process", "closing"],
], { corner: "symptom" });

const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "L11";

// ===== c01 · The four villains =====
C("c01", "Why the benchmark lied: the four villains",
  "Real data has four villains: class imbalance, small data, occlusion, distribution shift. Fix the data and the pipeline before the model.",
  [
    S("c01-why", "why", "94% in the lab, useless on the factory line",
      st(box("lab", "public dataset: 94%", 280, 200, { w: 260 }), box("fac", "factory line: collapses", 720, 200, { w: 300 }),
        label("same", "the model did not change; the data did", 500, 330, { tone: "reason", hidden: true })),
      [
        R("A model scores 94% on a clean public dataset. On the real factory line it collapses. ==Nothing about the model changed.==", [arrow("lab", "fac")]),
        R("Public datasets are curated: balanced classes, clean lighting, centred objects, and a test set from the same source as training. ++Real data is none of those++, and that difference is what broke it.", [appear("same")]),
      ], { source: `${W} Part 1 (hook)` }),
    S("c01-pic", "picture", "Picture it: the neat textbook and the real paper",
      st(box("tb", "practised from one neat textbook", 500, 150, { w: 420 }), box("ex", "exam: smudged, odd topics, new layout", 500, 300, { w: 470, hidden: true }),
        label("fix", "fix: better practice + a checklist, not a bigger brain", 500, 430, { tone: "reason", hidden: true })),
      [
        R("A student practised only from one neat textbook. Then the real paper arrives: handwritten, smudged, with the rare topic they skipped and a layout they never saw.", [appear("ex")]),
        R("Their brain did not get worse; the paper got harder. ==The fix is better practice material and a checklist around the brain==, not a bigger brain.", [appear("fix")]),
      ], { source: "New analogy for L11 Part 1" }),
    S("c01-build", "build", "Four ways real data differs",
      st(chip("v1", "rare thing you care about", 500, 100), chip("v2", "only hundreds of labels", 500, 220, H), chip("v3", "objects half-hidden", 500, 340, H), chip("v4", "new camera, night, fog", 500, 460, H)),
      [
        R("One: the thing you care about is rare (defects, tumours, fraud). The model scores high by ignoring it.", []),
        R("Two: you have hundreds of labelled images, not millions, so training from scratch overfits.", [appear("v2")]),
        R("Three: objects are half-hidden, overlapping, crowded. Detectors and trackers break.", [appear("v3")]),
        R("Four: the test data comes from a new camera, new site, low light or blur. ==It is not the training distribution.==", [appear("v4")]),
      ], { source: `${W} Part 1 (four villains)` }),
    S("c01-name", "name", "Name it: the four villains",
      st(code("n1", "1 class imbalance", 500, 110), code("n2", "2 small data", 500, 210), code("n3", "3 occlusion", 500, 310), code("n4", "4 distribution shift", 500, 410)),
      [
        R("The four villains are **class imbalance**, **small data**, **occlusion** (objects partly hidden), and **distribution shift** (test data differs from training)."),
        R("The course thesis: you rarely fix these with a bigger network. ++Fix the data and the pipeline around the model first.++ Interviewers check whether you reach for those fixes before architecture.", [], YR("pehle data aur pipeline theek karo, model baad mein.")),
      ], { source: `${W} Part 1 Key insight` }),
    S("c01-exam", "exam", "Exam line: name the villain",
      st(code("e1", "calls everything healthy → imbalance", 500, 150), code("e2", "California → snowy Boston → shift", 500, 260), code("e3", "touching parcels merge → occlusion", 500, 370)),
      [
        R("[[Reflect R1: a pneumonia model that calls almost everything healthy is imbalance; a sign detector trained in California failing in snowy Boston is shift; touching parcels merging is occlusion.]]"),
        R("Self-check S1 adds one fix per villain. You will have all four by the end of this walk."),
      ], { source: `${W} R1, S1` }),
  ]);

// ===== c02 · Accuracy lies on imbalance =====
const dots = Array.from({ length: 10 }, (_, i) => `d${i}`);
C("c02", "Why accuracy lies on imbalanced data",
  "900 normal : 100 defect → \"always normal\" is 90% accurate and catches zero defects. High accuracy + near-zero rare-class recall = the imbalance signature.",
  [
    S("c02-why", "why", "A model that never says \"defect\"",
      st(dots.map((d, i) => chip(d, i === 9 ? "D" : "N", 140 + i * 80, 180, { w: 60, tone: i === 9 ? "trap" : "muted" })), label("l", "9 normal for every 1 defect", 500, 260),
        code("m", "model: \"normal\", always", 500, 380, H)),
      [
        R("A factory has 900 normal parts and 100 defects: nine normal for every defect. Imagine a lazy model that ==always answers \"normal\"==.", [appear("m")]),
        R("It never even looks at a part. How good does such a model look on paper? ++Count what it gets right.++", []),
      ], { source: `${W} Part 2 (figure)` }),
    S("c02-build", "build", "90% accurate, zero defects caught",
      st(dots.map((d, i) => chip(d, i === 9 ? "D" : "N", 140 + i * 80, 180, { w: 60, tone: i === 9 ? "trap" : "muted" })),
        code("a", "right on 900 of 1000 = 90%", 500, 330, H), code("r", "defects caught: 0 of 100", 500, 430, { tone: "trap", hidden: true })),
      [
        R("Every normal part is \"right\": 900 of 1000. Accuracy = 900 ÷ 1000 = 90%.", [tone("reason", dots.slice(0, 9)), appear("a")]),
        R("Every defect is missed: ==0 of 100 caught==. The one thing the factory cares about, it never finds.", [appear("r")]),
        R("So accuracy rewards the lazy answer. ++When one class is rare, a high accuracy can hide a useless model.++ The same trap appeared in L7 and with pixel accuracy in L10.", []),
      ], { source: `${W} Part 2` }),
    S("c02-name", "name", "Name it: majority and minority class",
      st(code("maj", "majority class: normal (900)", 500, 170), code("min", "minority class: defect (100)", 500, 290, { tone: "look" }),
        code("sig", "high accuracy + low minority recall", 500, 410, { tone: "trap" })),
      [
        R("The common class is the majority class; the rare class you usually care about is the **minority class**. Imbalance means the minority is far rarer."),
        R("The signature to spot in a question: ==very high accuracy together with very low recall on the rare class==. That combination means imbalance, whatever else the stem says.", [], YR("accuracy 98% aur rare class recall 0.12? imbalance hai.")),
      ], { source: `${W} Key terms` }),
    S("c02-check", "check", "Check: the retinal classifier",
      st(code("q", "98.5% accurate · 98% healthy · recall 0.12", 500, 300)),
      [R("A worksheet MCQ. Find the villain and the first fix.")],
      { check: {
        prompt: "A retinal classifier is 98.5% accurate on a test set that is 98% healthy. Recall on the disease class is 0.12. A colleague suggests a lower learning rate. What is the real villain and the first fix?",
        options: ["Small data; collect more diseased images first", "Class imbalance; move the threshold down and report per-class recall or F1", "Class imbalance; raise the learning rate", "Distribution shift; get a test set from another hospital"],
        answer: 1,
        why: "High accuracy with near-zero recall on the rare class is the imbalance signature: always answering healthy already scores 98%. The cheapest fix is free: lower the decision threshold, and report per-class recall or F1 instead of accuracy.",
        wrong: { 0: "More data may help later, but the symptom points to imbalance, and the threshold costs nothing.", 2: "The learning rate is a training knob; it does not change how rare the disease is.", 3: "Nothing in the stem shows a deployment mismatch; the test set itself is imbalanced." },
      }, source: "L11 worksheet MCQ 6" }),
    S("c02-exam", "exam", "Exam line: the lazy baseline",
      st(code("e1", "900 : 100 → always normal = 90%", 500, 180), code("e2", "97% on 96% data ≈ the lazy baseline", 500, 300)),
      [
        R("[[Compare any accuracy with the lazy baseline: always predicting the majority. 97% on data that is 96% one class is barely better than doing nothing (L12 Q15).]]"),
        R("Then say what you report instead: precision, recall, F1, per-class recall and the area under the precision-recall curve."),
      ], { source: `${W} Part 2; L12 Q15` }),
  ]);

// ===== c03 · Resampling =====
C("c03", "Level: resampling the data",
  "Oversample the minority (about 9× for 900:100, with augmentation), undersample the majority (down to 100, wastes data), or draw classes equally per batch.",
  [
    S("c03-why", "why", "Change what the model sees",
      st(box("b", "a batch of 10: 9 normal, 1 defect", 500, 200, { w: 420 }), code("q", "make the batches balanced?", 500, 340, { tone: "look", hidden: true })),
      [
        R("The first lever acts on the data itself. In a typical batch of 10 images, about 9 are normal and 1 is a defect, so ==the model hears about defects rarely==.", [appear("q")]),
        R("What if the batches it trains on were balanced? ++There are two directions: add rare examples, or remove common ones.++"),
      ], { source: `${W} Part 2 Level 1` }),
    S("c03-build", "build", "Add rare ones, or drop common ones",
      st(code("o", "repeat defects ≈ 9×: 900 : 900", 500, 140), code("u", "drop normals to 100: 100 : 100", 500, 260, H), code("c", "each batch: half and half", 500, 380, H),
        label("r", "repeats the SAME 100 images", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Option one: repeat (or augment) the 100 defects about ==9 times==, until there are about 900. Now the batches are balanced.", []),
        R("Option two: keep only 100 of the 900 normals. Cheap, but it throws 800 real images away.", [appear("u")]),
        R("Option three: leave the data alone and draw each class equally when building each batch. Note the catch in option one: ++it shows the same 100 defect images over and over++.", [appear("c", "r")]),
      ], { source: `${W} Part 2 Level 1 (by hand)` }),
    S("c03-name", "name", "Name it: oversampling, undersampling, class-balanced sampling",
      st(code("o", "oversampling: repeat the minority", 500, 150), code("u", "undersampling: drop the majority", 500, 270), code("c", "class-balanced sampling: equal per batch", 500, 390)),
      [
        R("Repeating or augmenting the minority is **oversampling**. Dropping majority examples is **undersampling**. Drawing each class equally per batch is **class-balanced sampling**."),
        R("All three change the data the model sees. ==None of them changes the loss or the model.==", [], YR("over = rare ko badhao, under = common ko ghatao.")),
      ], { source: `${W} Key terms` }),
    S("c03-watch", "watchout", "Watch out: oversampling can memorise",
      st(code("o", "oversample alone: memorises 100 images ✗", 500, 170, { tone: "trap" }), code("ok", "oversample + augment the copies ✓", 500, 300, { tone: "reason", hidden: true })),
      [
        R("Reflect R2: oversampling literally repeats the same rare images about 9 times, so the network can ==memorise those exact pixels== instead of learning what a defect is.", []),
        R("Reweighting the loss (next concept) sees each image once per epoch, so nothing is duplicated. If you oversample, ++pair it with augmentation++ so the copies at least differ.", [appear("ok")]),
      ], { source: `${W} Reflect R2` }),
    S("c03-exam", "exam", "Exam line: resampling",
      st(code("e1", "900 : 100 → oversample ≈ 9× or undersample to 100", 500, 180), code("e2", "trade-off: memorise vs waste data", 500, 300)),
      [
        R("[[Oversample the minority (risk: memorising repeats, so augment) or undersample the majority (risk: throwing data away).]] Give the numbers: about 9×, or down to 100."),
        R("In the four-level answer this is the data level; the L12 key ranks it third, after the threshold and the loss."),
      ], { source: `${W} Part 2; L12 Q32` }),
  ]);

// ===== c04 · Class weights =====
C("c04", "Level: reweighting the loss with class weights",
  "w = N / (K × n): 900:100 → 0.556 and 5.000 (9 : 1); 800:200 → 0.625 and 2.5 (4 : 1); 1500:300 → 0.600 and 3.000 (5 : 1). The ratio is the inverse of the counts.",
  [
    S("c04-why", "why", "Make a missed defect cost more",
      st(code("n", "900 normal mistakes count ×1", 500, 170), code("d", "100 defect mistakes count ×1", 500, 270), code("q", "what if defects counted more?", 500, 400, { tone: "look", hidden: true })),
      [
        R("Instead of changing the data, change the scoring. Right now every mistake costs the same, and normal images outnumber defects nine to one, so ==the loss is mostly about normals==.", [appear("q")]),
        R("Give each class a multiplier, larger for the rare class, so ++both classes pull equally on training++. The worksheet's formula picks the multiplier."),
      ], { source: `${W} Part 2 Level 2` }),
    S("c04-build", "build", "The formula on 900 : 100",
      st(code("f", "w = N ÷ (K × n)", 500, 80), label("fl", "N = total images · K = classes · n = this class's count", 500, 140),
        code("wn", "normal: 1000 ÷ (2 × 900) = 0.556", 500, 240, H), code("wd", "defect: 1000 ÷ (2 × 100) = 5.000", 500, 340, H),
        code("ra", "ratio 5.000 : 0.556 = 9 : 1", 500, 440, { tone: "look", hidden: true }), label("chk", "check: 0.556 × 900 = 5 × 100 = 500", 500, 520, { tone: "reason", hidden: true })),
      [
        R("Here N = 1000 images and K = 2 classes. Normal: n = 900, so w = 1000 ÷ 1800 = 0.556.", [appear("wn")]),
        R("Defect: n = 100, so w = 1000 ÷ 200 = 5.000.", [appear("wd")]),
        R("The ratio is 9 : 1, ==exactly the inverse of 900 : 100==. Check: each class's weight × its count is 500, so ++both classes contribute equally++.", [appear("ra", "chk")]),
      ], { source: `${W} Part 2 Level 2 worked` }),
    S("c04-b2", "build", "Practice P1(a): 1,500 : 300",
      st(code("f", "N = 1800 · K = 2", 500, 120), code("wb", "background: 1800 ÷ 3000 = 0.600", 500, 240, H), code("wd", "defect: 1800 ÷ 600 = 3.000", 500, 350, H),
        code("ra", "ratio 5 : 1 (inverse of 1500 : 300)", 500, 460, H)),
      [
        R("Practice P1(a), the same formula on new counts: 1,500 background images and 300 defect images. So N = 1800 images in total and K = 2 classes.", [appear("wb")]),
        R("Background: 1800 ÷ (2 × 1500) = 0.600. Defect: 1800 ÷ (2 × 300) = 3.000.", [appear("wd")]),
        R("The ratio is 5 : 1, the inverse of 1500 : 300. ==Always end with the ratio check==: it catches a swapped or mistyped weight.", [appear("ra")]),
      ], { source: `${W} Practice P1(a)` }),
    S("c04-name", "name", "Name it: class weighting",
      st(code("cw", "class weighting: w = N / (K · n)", 500, 170), code("cd", "CrossEntropyLoss(weight=w)", 500, 300)),
      [
        R("Multiplying each class's loss by w = N / (K · n) is **class weighting** (the \"balanced\" rule). Minority mistakes now cost more."),
        R("In code it is one argument to the loss. ==Each image is still seen once per epoch==, which is why it does not memorise like oversampling.", [], YR("weight = N ÷ (K × n); rare class ka weight bada.")),
      ], { source: `${W} Part 2; In code` }),
    S("c04-check", "check", "Check: 800 normal, 200 defect",
      st(code("f", "w = N ÷ (K × n)", 500, 300)),
      [R("The L12 checkpoint's own numerical. Compute both weights.")],
      { check: {
        prompt: "A defect classifier has 800 normal and 200 defect images. Using balanced class weights w = N / (K × n), what are the weights?",
        options: ["normal 0.625, defect 2.5 (ratio 4 : 1)", "normal 0.8, defect 0.2", "normal 2.5, defect 0.625", "normal 1.0, defect 4.0"],
        answer: 0,
        why: "N = 1000, K = 2. Normal: 1000 / (2 × 800) = 0.625. Defect: 1000 / (2 × 200) = 2.5. The ratio 4 : 1 is the inverse of 800 : 200, so each class contributes equally to the loss.",
        wrong: { 1: "These are the class frequencies, not weights; they would favour the majority even more.", 2: "Swapped: the rare class must get the bigger weight.", 3: "The ratio is right, but the formula gives 0.625 and 2.5." },
      }, source: "L12 Practice (checkpoint Q33)" }),
    S("c04-exam", "exam", "Exam line: class weights",
      st(code("e1", "800 : 200 → 0.625, 2.5 (4 : 1)", 500, 180), code("e2", "900 : 100 → 0.556, 5.000 (9 : 1)", 500, 300)),
      [
        R("[[Write w = N/(K·n), substitute for each class, then state the ratio and check it is the inverse of the counts.]] Self-check S3 and L12 Q33 are exactly this."),
        R("L12 Q33 then asks how a different loss would change training further. That is the next concept."),
      ], { source: `${W} S3; L12 Q33` }),
  ]);

// ===== c05 · Focal loss =====
C("c05", "Focal loss",
  "Focal loss multiplies each example's loss by (1 − pₜ)^γ: at γ = 2, pₜ 0.9 → 0.01, 0.5 → 0.25, 0.2 → 0.64; 0.95 → 0.0025 vs 0.30 → 0.49 (196×).",
  [
    S("c05-why", "why", "A wall of easy examples",
      st(code("e", "800 easy normals, already right", 500, 170), code("h", "a few hard defects, still wrong", 500, 290), code("q", "quiet the easy ones?", 500, 420, { tone: "look", hidden: true })),
      [
        R("Even with weights, hundreds of easy normal images that the model already gets right ==keep adding small losses==. Together they drown out the few hard defects.", [appear("q")]),
        R("What if each example's loss shrank once the model was confident and correct on it? ++Easy examples would fade; hard ones would drive training.++"),
      ], { source: `${W} Part 2 Level 2 (focal)` }),
    S("c05-build", "build", "Shrink by (1 − confidence)²",
      tb("focal", { hidden: [...colCells("focal", "1 − pₜ"), ...colCells("focal", "(1 − pₜ)²"), ...colCells("focal", "loss kept")], reason: "pₜ = the model's confidence on the TRUE class · γ = 2" }),
      [
        R("Let pₜ be the model's confidence on the true class. Multiply the loss by (1 − pₜ) squared. Easy example, pₜ = 0.9: 0.1² = 0.01. ==It keeps 1% of its loss.==", [appear(colCells("focal", "1 − pₜ", ["easy, pₜ = 0.9"]), colCells("focal", "(1 − pₜ)²", ["easy, pₜ = 0.9"]), colCells("focal", "loss kept", ["easy, pₜ = 0.9"]))]),
        R("Borderline, pₜ = 0.5: 0.5² = 0.25, a quarter.", [appear(colCells("focal", "1 − pₜ", ["borderline, 0.5"]), colCells("focal", "(1 − pₜ)²", ["borderline, 0.5"]), colCells("focal", "loss kept", ["borderline, 0.5"]))]),
        R("Hard, pₜ = 0.2: 0.8² = 0.64. It keeps 64%. ++The rare hard cases now dominate the gradient.++", [appear(colCells("focal", "1 − pₜ", ["hard, pₜ = 0.2"]), colCells("focal", "(1 − pₜ)²", ["hard, pₜ = 0.2"]), colCells("focal", "loss kept", ["hard, pₜ = 0.2"]))]),
      ], { source: `${W} Part 2 worked (γ = 2)` }),
    S("c05-name", "name", "Name it: focal loss, modulating factor",
      st(code("f", "loss × (1 − pₜ)^γ", 500, 160), code("g0", "γ = 0: plain cross-entropy", 500, 280), code("g2", "γ = 2: easy examples fade", 500, 400)),
      [
        R("This is **focal loss**. The multiplier (1 − pₜ)^γ is the **modulating factor**: near 0 for confident-correct examples, near 1 for wrong ones."),
        R("γ (gamma) sets how hard it bites. At γ = 0 every example has full weight, which is plain cross-entropy. At γ = 2 the weight ==collapses as pₜ rises==.", [], YR("focal = aasaan examples ko chup karao, mushkil pe dhyan do.")),
      ], { source: `${W} Part 2; Key terms` }),
    S("c05-watch", "watchout", "Watch out: square (1 − pₜ), not pₜ",
      st(code("w", "pₜ²: easy 0.81, hard 0.04 ✗", 500, 160, { tone: "trap" }), code("ok", "(1 − pₜ)²: easy 0.01, hard 0.64 ✓", 500, 280, { tone: "reason" }),
        code("p1", "P1(b): 0.95 → 0.0025 · 0.30 → 0.49", 500, 420, H), label("x", "hard ≈ 196× the easy one", 500, 500, { tone: "look", hidden: true })),
      [
        R("The trap option squares pₜ itself. That ==silences the hard example and keeps the easy one==: the exact opposite of focal loss.", []),
        R("Practice P1(b): easy pₜ = 0.95 gives 0.05² = 0.0025; hard pₜ = 0.30 gives 0.70² = 0.49. The hard one weighs about 0.49 ÷ 0.0025 = 196 times more.", [appear("p1", "x")]),
      ], { source: `${W} P1(b); L11 worksheet MCQ 3` }),
    S("c05-check", "check", "Check: easy and hard at γ = 2",
      st(code("q", "pₜ = 0.9 and pₜ = 0.2 · γ = 2", 500, 300)),
      [R("A worksheet MCQ. Compute both modulating factors before you look at the options.")],
      { check: {
        prompt: "Focal loss with γ = 2 is applied to an easy example (pₜ = 0.9) and a hard one (pₜ = 0.2). What fraction of its cross-entropy loss does each keep?",
        options: ["easy 0.81, hard 0.04", "easy 0.45, hard 0.10", "easy 0.01, hard 0.64", "easy 0.01, hard 0.04"],
        answer: 2,
        why: "The factor is (1 − pₜ) to the power γ. Easy: (1 − 0.9)² = 0.01, so 1% is kept. Hard: (1 − 0.2)² = 0.64, so 64% is kept. Easy examples nearly vanish and hard ones dominate.",
        wrong: { 0: "That squares pₜ, which silences the hard example: the opposite of focal loss.", 1: "Dividing by γ is not the focal formula.", 3: "For the hard example 1 − 0.2 = 0.8, so the factor is 0.64." },
      }, source: "L11 worksheet MCQ 3" }),
    S("c05-exam", "exam", "Exam line: focal loss",
      st(code("e1", "factor (1 − pₜ)^γ", 500, 180), code("e2", "0.9 → 0.01 · 0.2 → 0.64", 500, 300)),
      [
        R("[[Focal loss multiplies each example's loss by (1 − pₜ)^γ, so the many easy, confident examples nearly stop counting and training concentrates on the rare, hard ones.]]"),
        R("Show one easy and one hard factor with numbers. The DECIDE table's row \"easy majority swamps training\" points here."),
      ], { source: `${W} Part 2; L12 Q33` }),
  ]);

// ===== c06 · Threshold moving =====
C("c06", "Level: moving the decision threshold",
  "Lowering the threshold raises recall and lowers precision: at 0.50 recall 0.67, precision 1.00; at 0.44 recall 1.00, precision 0.75. Free, so try it first.",
  [
    S("c06-why", "why", "0.5 is a choice, not a law",
      st(code("p", "model output: 0.45 for a sick patient", 500, 170), code("c", "cutoff 0.5 → \"healthy\"", 500, 290, { tone: "trap" }), code("q", "who chose 0.5?", 500, 410, { tone: "look", hidden: true })),
      [
        R("The model outputs a probability, say 0.45 for a patient who is actually sick. With the usual cutoff of 0.5, that patient is sent home as healthy.", [appear("q")]),
        R("But ==nobody proved 0.5 is right==. It is a choice, like the confidence cutoff in L8 and the mask cutoff in L10. ++Moving it costs nothing: no retraining, no new data.++"),
      ], { source: `${W} Part 2 Level 3` }),
    S("c06-build", "build", "Six samples at two cutoffs",
      tb("thr", { hidden: ["at 0.50", "at 0.44", ...["A", "B", "C", "D", "E", "F"].flatMap((c) => [cell("at 0.50", c), cell("at 0.44", c)])], reason: "positives are A, B and D" }),
      [
        R("Six samples, ranked by score. The true positives are A, B and D.", []),
        R("Cutoff 0.50: only A and B are called positive. D (0.45) is missed. TP = 2, FN = 1, FP = 0. ==Recall 2/3 = 0.67, precision 2/2 = 1.00.==", [appear("at 0.50", ...["A", "B", "C", "D", "E", "F"].map((c) => cell("at 0.50", c)))]),
        R("Cutoff 0.44: A, B, C, D are called positive. D is caught, but negative C (0.48) sneaks in. TP = 3, FP = 1. ++Recall 3/3 = 1.00, precision 3/4 = 0.75.++", [appear("at 0.44", ...["A", "B", "C", "D", "E", "F"].map((c) => cell("at 0.44", c))), mark(cell("at 0.44", "C"))]),
      ], { source: `${W} Part 2 Level 3 worked` }),
    S("c06-b2", "build", "Your turn: practice P1(c)",
      st(code("s", "G .88 P · H .52 P · I .49 N · J .46 P · K .31 N", 500, 120),
        code("t", "lowest positive: J = 0.46 → t = 0.46", 500, 250, H), code("in", "called positive: G, H, I, J", 500, 360, H), label("y", "TP = ? · FP = ?", 500, 450, { tone: "look", hidden: true })),
      [
        R("Practice P1(c): five samples. We need recall 1.0, so every positive must be caught.", []),
        R("The lowest-scoring positive is J at 0.46, so the threshold is 0.46. Everything at or above it is called positive: G, H, I and J.", [appear("t", "in")]),
        R("I (0.49) is a negative that ==sneaks in==. Count the true and false positives yourself, then type the precision.", [appear("y")]),
      ], { source: `${W} Practice P1(c)` }),
    S("c06-name", "name", "Name it: threshold moving",
      st(code("t", "lower cutoff → recall ↑, precision ↓", 500, 170), code("cd", "preds = probs > t, t chosen on the PR curve", 500, 300)),
      [
        R("Choosing a cutoff other than 0.5 on purpose is **threshold moving**. Lowering it raises recall and lowers precision; raising it does the opposite."),
        R("For a rare but critical class (disease, defect), move it down deliberately. In code you compare the probabilities with t, ==choosing t on the precision-recall curve==.", [], YR("threshold neeche = zyada pakdo, par galat alarm bhi zyada.")),
      ], { source: `${W} Part 2; In code` }),
    S("c06-check", "check", "Check: precision at recall 1.0",
      st(code("q", "called positive: G, H, I, J", 500, 300)),
      [R("Three of the four are real positives. Type the precision.")],
      { check: {
        prompt: "Scores: G = 0.88 (positive), H = 0.52 (positive), I = 0.49 (negative), J = 0.46 (positive), K = 0.31 (negative). At the threshold that just reaches recall = 1.0, what is the precision?",
        answer: "0.75",
        why: "The threshold is 0.46, the lowest positive. Called positive: G, H, I and J. True positives are G, H and J (3); I is a false positive (1). Precision = 3 ÷ 4 = 0.75, at recall 1.0.",
        wrong: { "1": "That ignores I, the negative at 0.49 that is also above the threshold.", "0.6": "That divides by all five samples; precision divides by the predicted positives only." },
      }, source: `${W} Practice P1(c)` }),
    S("c06-exam", "exam", "Exam line: threshold moving",
      st(code("e1", "0.50: R 0.67, P 1.00", 500, 180), code("e2", "0.44: R 1.00, P 0.75", 500, 290)),
      [
        R("[[Lowering the threshold raises recall and lowers precision; it is free, so it is the first fix for a rare, critical class.]] Show TP, FP and FN at each cutoff."),
        R("Raising the threshold to \"catch more\" is the classic wrong option: a higher cutoff calls fewer positives and misses more."),
      ], { source: `${W} Part 2; L11 worksheet MCQ 4` }),
  ]);

// ===== c07 · Metric level and the four levels =====
C("c07", "Level: the metric, and the four levels in order",
  "Report F1, per-class recall or PR-AUC, not accuracy; PR-AUC beats ROC-AUC on imbalance. Cheapest first (L12 A32): threshold → loss → resampling → metric.",
  [
    S("c07-why", "why", "A metric can hide the failure",
      st(code("roc", "fraud model: ROC-AUC 0.96", 500, 170), code("f", "fraud = 0.5% of data", 500, 290), code("q", "is 0.96 good news?", 500, 410, { tone: "look", hidden: true })),
      [
        R("A fraud model reports ROC-AUC (area under the receiver operating characteristic curve) of 0.96. Fraud is only 0.5% of transactions.", [appear("q")]),
        R("ROC uses the false-positive rate, whose denominator is the ==huge count of true negatives==. Many false alarms barely move it, so the curve stays flatteringly high.", []),
      ], { source: `${W} Part 2 Level 4; L12 Q20` }),
    S("c07-build", "build", "Four levels, cheapest first",
      tb("levels", { hidden: [...colCells("levels", "fix"), ...colCells("levels", "trade-off")] }),
      [
        R("Level 1, the threshold: free, so do it first. Trade-off: recall up, precision down.", [appear(cell("1 threshold", "fix"), cell("1 threshold", "trade-off"))]),
        R("Level 2, the loss: class weights or focal loss. Over-tuned, training can become unstable. Level 3, the data: oversample (memorising risk) or undersample (wastes data).", [appear(cell("2 loss", "fix"), cell("2 loss", "trade-off"), cell("3 data", "fix"), cell("3 data", "trade-off"))]),
        R("Level 4, the metric: stop reporting accuracy. ==This changes what you judge, not the model.== Architecture comes rarely, and last.", [appear(cell("4 metric", "fix"), cell("4 metric", "trade-off"))]),
      ], { source: `${W} S2; L12 A32` }),
    S("c07-name", "name", "Name it: PR-AUC",
      st(code("pr", "PR-AUC: precision vs recall, rare class", 500, 170), code("f1", "F1 · per-class recall", 500, 290)),
      [
        R("The area under the precision-recall curve is **PR-AUC**. Precision counts false alarms against predicted positives, so ==a weak rare-class model cannot hide==. It is the imbalance-honest summary."),
        R("Alongside it, report F1 and per-class recall. The worksheet lists the levels as data, loss, threshold, metric; the L12 key orders them cheapest first.", [], YR("imbalance pe accuracy nahi, PR-AUC aur recall.")),
      ], { source: `${W} Part 2; Key terms; S2 note` }),
    S("c07-check", "check", "Check: ROC-AUC 0.96 on fraud",
      st(code("q", "0.5% fraud · ROC-AUC 0.96", 500, 300)),
      [R("A worksheet MCQ. Why does the reviewer want PR-AUC?")],
      { check: {
        prompt: "A fraud model on data with 0.5% fraud reports ROC-AUC = 0.96. A reviewer demands PR-AUC instead. Why is the reviewer right?",
        options: ["ROC-AUC rewards ranking the huge number of easy negatives; PR-AUC uses precision and recall, which track the rare positive class", "ROC-AUC is harder to compute, so there may be an arithmetic error", "PR-AUC is always higher under imbalance", "ROC-AUC is defined only for multi-class problems"],
        answer: 0,
        why: "The false-positive rate divides by the huge number of true negatives, so many false alarms barely move it. Precision divides by predicted positives, so false alarms show up at once. PR-AUC therefore reflects the rare class honestly.",
        wrong: { 1: "Both are easy to compute; correctness is not the problem.", 2: "PR-AUC is usually lower, more honest, under imbalance.", 3: "ROC-AUC is the standard binary metric; fraud or not is binary." },
      }, source: "L11 worksheet MCQ 9" }),
    S("c07-exam", "exam", "Exam line: the four levels",
      st(code("e1", "threshold → loss → data → metric", 500, 180), code("e2", "each with its trade-off", 500, 300)),
      [
        R("[[List the four levels cheapest first (threshold, loss reweighting or focal, resampling, metric) and give the trade-off of each.]] That is self-check S2 and L12 Q32."),
        R("The interview point: name the level and its trade-off, never just \"use focal loss\"."),
      ], { source: `${W} S2, Key insight; L12 Q32` }),
  ]);

// ===== c08 · Small data =====
C("c08", "Small data: pretrain first",
  "Four levers: transfer learning (freeze more on less data; freeze BN statistics), augmentation, regularization, foundation-model fallbacks; cross-validate small sets.",
  [
    S("c08-why", "why", "3,000 X-rays and a deadline",
      st(code("q", "\"3,000 chest X-rays, build a pneumonia classifier\"", 500, 170), code("s", "train from scratch → overfits", 500, 300, { tone: "trap" })),
      [
        R("A classic interview brief: we have 3,000 chest X-rays and need a pneumonia classifier. From scratch, a network ==memorises 3,000 images== instead of learning what pneumonia looks like.", []),
        R("Collecting more is often impossible. ++So small data is fought with four levers++, roughly in order of impact."),
      ], { source: `${W} Part 3 (hook)` }),
    S("c08-build", "build", "Four levers",
      st(chip("l1", "1 start pretrained (L6)", 500, 100), chip("l2", "2 augment the data", 500, 210, H), chip("l3", "3 regularize (L5)", 500, 320, H), chip("l4", "4 zero-shot big models", 500, 430, H),
        label("fr", "less data → freeze more", 500, 520, { tone: "reason" })),
      [
        R("Lever 1: start from an ImageNet-pretrained backbone (L6). ==Less data, freeze more==: on tiny data freeze the whole backbone and train only the head. Freeze the batch-norm running statistics too.", []),
        R("Lever 2: multiply the data with augmentation. Lever 3: regularize harder: dropout, weight decay, early stopping (L5).", [appear("l2", "l3")]),
        R("Lever 4: with almost no labels, use big pretrained models that work with no task training: CLIP (Contrastive Language–Image Pre-training) zero-shot and SAM (Segment Anything Model). Diffusion can also synthesise rare cases.", [appear("l4")]),
      ], { source: `${W} Part 3 four levers` }),
    S("c08-name", "name", "Name it: foundation-model fallback, cross-validation",
      st(code("fm", "fallback: CLIP / SAM, no training", 500, 170), code("cv", "cross-validation: rotate the val split", 500, 300), label("w", "200 images: one split is too noisy", 500, 400, { tone: "reason" })),
      [
        R("Lever 4 is the **foundation-model fallback**: CLIP or SAM used zero-shot when labels are scarce. You give up some accuracy and control (L12 Q36)."),
        R("With small data, a single validation split is noisy. **Cross-validation** rotates which part is held out and averages the scores, so ==every image is validated once==.", [], YR("kam data: pretrained lo, zyada freeze karo, cross-validate karo.")),
      ], { source: `${W} Part 3; L12 Q36` }),
    S("c08-check", "check", "Check: 400 dermoscopy images",
      st(code("q", "400 images · ResNet-50 from scratch", 500, 300)),
      [R("A worksheet MCQ. What is wrong with the plan?")],
      { check: {
        prompt: "A hospital has 400 labelled dermoscopy images. A team member proposes training ResNet-50 from random initialisation with heavy dropout. What is wrong, and what should they do?",
        options: ["Nothing: dropout is the main small-data defence", "They should use k-fold validation before choosing an architecture", "They should add flips and colour jitter before dropout", "It ignores transfer learning: start from a pretrained backbone and fine-tune with a low learning rate and heavy regularization"],
        answer: 3,
        why: "400 images cannot teach good features from scratch; the model will overfit. Transfer learning is the first lever: start from pretrained weights, freeze more on smaller data, and fine-tune at a low learning rate with regularization.",
        wrong: { 0: "Dropout helps, but on random weights with 400 images it cannot replace pretrained features.", 1: "Cross-validation is good practice but does not fix training from scratch.", 2: "Heavy colour jitter is risky for skin lesions, and it still leaves the from-scratch mistake." },
      }, source: "L11 worksheet MCQ 7" }),
    S("c08-exam", "exam", "Exam line: small data",
      st(code("e1", "pretrain → freeze more → augment", 500, 180), code("e2", "regularize → fallback → cross-validate", 500, 300)),
      [
        R("[[Beat small data with transfer learning (freeze more on less data), label-safe augmentation on train only, heavier regularization, and foundation-model fallbacks; cross-validate.]]"),
        R("Practice P2(b) needs label-safe augmentation. P2(a): 200 images is tiny, so freeze the backbone and train only the head, freezing batch-norm statistics. P2(c): k-fold cross-validation, report malignant recall."),
      ], { source: `${W} Part 3 Key insight; P2` }),
  ]);

// ===== c09 · Augmentation =====
C("c09", "Augmentation: the toolbox and its two rules",
  "Families: geometric, photometric, occlusion-style, mixing. Rules: augment train only; the label must survive (no horizontal flip for chest X-rays, Contest 1).",
  [
    S("c09-why", "why", "Make 3,000 images look like more",
      st(code("one", "one X-ray", 200, 250), code("many", "rotated · brighter · cropped", 640, 250), label("q", "variety without new labels", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Take one image and make variants: rotate it a little, brighten it, crop it, hide a patch. ==The label stays the same==, so you get variety for free.", [arrow("one", "many")]),
        R("Each epoch the model sees slightly different versions, so it cannot memorise exact pixels. ++But only some transforms are safe.++", [appear("q")]),
      ], { source: `${W} Part 3 lever 2` }),
    S("c09-build", "build", "Four families",
      st(chip("g", "flip, rotate, crop, scale", 500, 100), chip("p", "brightness, contrast, colour", 500, 210, H), chip("o", "hide a random patch", 500, 320, H), chip("m", "blend two images + labels", 500, 430, H)),
      [
        R("Family one changes geometry: flip, rotate, crop, scale. These are the affine transforms of L4.", []),
        R("Family two changes the pixels' colour and light: brightness, contrast, colour jitter, the HSV (hue, saturation, value) and LAB shifts of L2.", [appear("p")]),
        R("Family three hides a random patch so the model learns partial objects. Family four ==blends two images and their labels==, a strong regularizer.", [appear("o", "m")]),
      ], { source: `${W} Part 3 families` }),
    S("c09-b2", "build", "Does the label survive?",
      tb("aug", { hidden: [...colCells("aug", "safe?"), ...colCells("aug", "why")] }),
      [
        R("Flip a car: a mirrored car is still a car. Safe.", [appear(cell("flip a car", "safe?"), cell("flip a car", "why"))]),
        R("Flip a chest X-ray: left and right anatomy swap, so the heart sits on the wrong side. ==Not safe.== Flip a 6 or text: the label changes.", [appear(cell("flip a chest X-ray", "safe?"), cell("flip a chest X-ray", "why"), cell("flip a 6 or text", "safe?"), cell("flip a 6 or text", "why"))]),
        R("Heavy colour shift on skin lesions: colour is how doctors judge them, so no (flips are fine for skin photos, P2(b)). Small rotation on X-rays: real scans vary like that, so yes. ++Encode only invariances that are true for your images.++", [appear(cell("colour shift, skin", "safe?"), cell("colour shift, skin", "why"), cell("small rotation, X-ray", "safe?"), cell("small rotation, X-ray", "why"))]),
      ], { source: `${W} Part 3 rule 2; Reflect R3; P2(b)` }),
    S("c09-name", "name", "Name it: the four augmentation families",
      st(code("a", "geometric · photometric", 500, 200), code("b", "random erasing · mixup", 500, 330)),
      [
        R("The four families are **geometric augmentation** (flip, rotate, crop, scale), **photometric augmentation** (brightness, contrast, colour), **random erasing** (also called cutout), and **mixup** (or its cousin CutMix)."),
        R("Geometric and photometric are the everyday ones. Random erasing returns in the occlusion concept; mixup is the strongest regularizer of the four, because ==labels get blended too==."),
      ], { source: `${W} Key terms` }),
    S("c09-name2", "name", "Name it: the two rules",
      st(code("r1", "rule 1: augment train only", 500, 200), code("r2", "rule 2: domain-valid augmentation", 500, 330)),
      [
        R("Rule 1 is the **augment-train-only rule**: never augment validation or test data, because they must look like real deployment data."),
        R("Rule 2 is **domain-valid augmentation**: use only transforms under which the label stays true. Flip a car, yes; flip a chest X-ray, ==never==.", [], YR("augmentation sirf train pe, aur woh jo label na badle.")),
      ], { source: `${W} Key terms; Part 3 rules` }),
    S("c09-watch", "watchout", "Watch out: augmented validation, and fake variety",
      st(code("v", "augment val \"for robustness\" ✗", 500, 150, { tone: "trap" }), code("v2", "leaks, inflates the score", 500, 250, { tone: "reason", hidden: true }),
        code("k", "3,000 × k ≠ 3,000k new cases", 500, 380, { tone: "trap", hidden: true }), label("k2", "copies are correlated", 500, 460, { tone: "reason", hidden: true })),
      [
        R("A new team member augments the validation set to \"make evaluation more robust\". Wrong: validation must look like real deployment data, or ==the score leaks and inflates== (S4).", [appear("v2")]),
        R("And 3,000 images × k variants is not 3,000 × k independent cases. ++The variants are correlated.++ Augmentation curbs overfitting; it does not manufacture genuinely new examples.", [appear("k", "k2")]),
      ], { source: `${W} Part 3; S4; L11 worksheet MCQ 12` }),
    S("c09-check", "check", "Check: the invalid augmentation",
      st(code("q", "chest X-ray classifier", 500, 300)),
      [R("A real Contest 1 question. Which transform breaks the label?")],
      { check: {
        prompt: "Which augmentation is NOT valid for a chest X-ray classifier?",
        options: ["Small random rotation (about ±10°)", "Brightness and contrast jitter", "Horizontal flip", "Small random crop"],
        answer: 2,
        why: "An augmentation is valid only if the label survives it. A horizontal flip swaps left and right anatomy, so the heart appears on the wrong side and the image no longer shows a real patient. The other three imitate normal variation between scans.",
        wrong: { 0: "Patients are positioned slightly differently, so small rotations are a true invariance.", 1: "Exposure varies between machines; brightness and contrast jitter imitate that.", 3: "Small crops change framing, not anatomy." },
      }, source: "Contest 1 (augmentation not valid for chest X-ray)" }),
    S("c09-exam", "exam", "Exam line: augmentation",
      st(code("e1", "train only · label must survive", 500, 180), code("e2", "X-ray / text / 6–9: no horizontal flip", 500, 300)),
      [
        R("[[Augment the training set only, and use only transforms under which the label stays true: no horizontal flip for chest X-rays (laterality) or for text and 6/9.]]"),
        R("Self-check S4 wants both halves: why train only (leak, inflated score) and one domain where flipping is unsafe, with the reason."),
      ], { source: "Contest 1; L11 S4; L12 Q34" }),
  ]);

// ===== c10 · Occlusion =====
C("c10", "Occlusion: three fixes",
  "Cutout / random erasing in training, temporal tracking (ByteTrack keeps low-confidence boxes, L9), and raising the NMS IoU threshold or Soft-NMS for crowds (L8).",
  [
    S("c10-why", "why", "A person behind a pole",
      st(box("lab", "lab: fully visible", 260, 200, { w: 300 }), box("st", "street: poles, crowds", 720, 200, { w: 340 }),
        label("q", "the model is fine; the world hides things", 500, 330, { tone: "reason", hidden: true })),
      [
        R("A pedestrian detector is perfect in the lab and loses people behind a pole or inside a crowd. ==It never saw half-hidden people in training.==", [arrow("lab", "st")]),
        R("There are three fixes, each from an earlier lecture. ++Notice that none of them is \"buy a bigger model\".++", [appear("q")]),
      ], { source: `${W} Part 4 (hook)` }),
    S("c10-build", "build", "Hide, track, and stop deleting neighbours",
      st(chip("f1", "train with patches hidden", 500, 120), chip("f2", "carry IDs through time (L9)", 500, 250, H), chip("f3", "keep overlapping boxes (L8)", 500, 380, H),
        label("l3", "raise the IoU cutoff, or lower scores instead", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Fix one: during training, hide random patches of each image, so the model ==learns to recognise partial objects==.", []),
        R("Fix two: in video, a tracker carries an object's identity through a brief disappearance. ByteTrack keeps faint, low-confidence detections for a second matching pass (L9).", [appear("f2")]),
        R("Fix three: in a crowd, real boxes overlap heavily and NMS (non-maximum suppression) deletes true neighbours. Raise the NMS IoU (intersection over union) threshold, or lower a neighbour's score instead of deleting it.", [appear("f3", "l3")]),
      ], { source: `${W} Part 4; S5; L12 Q35` }),
    S("c10-name", "name", "Name it: Soft-NMS",
      st(code("s", "Soft-NMS: decay, don't delete", 500, 170), code("c", "cutout = random erasing", 500, 290)),
      [
        R("Lowering an overlapping box's score instead of deleting it is **Soft-NMS**. Use it when distinct real objects overlap, such as crowds or touching parcels."),
        R("Hiding patches in training is the random-erasing family from the toolbox. ==Occlusion is fought with cutout, tracking and NMS tuning.==", [], YR("chhupi cheez: cutout se seekho, tracking se pakdo, Soft-NMS se mat mitao.")),
      ], { source: `${W} Part 4; Key terms` }),
    S("c10-watch", "watchout", "Watch out: lowering the threshold is not an occlusion fix",
      st(code("t", "\"just lower the confidence threshold\" ✗", 500, 170, { tone: "trap" }), code("ok", "teach partial objects: cutout + NMS tuning ✓", 500, 300, { tone: "reason", hidden: true })),
      [
        R("A shelf detector misses products half-hidden behind dividers. A colleague says: lower the confidence threshold. ==That mostly adds false positives on background==; the model never learned what half a product looks like.", []),
        R("The real fix teaches partial objects: occlusion augmentation (random erasing), plus NMS tuning where products overlap. ++Threshold moving is an imbalance fix, not an occlusion fix.++", [appear("ok")]),
      ], { source: "L11 worksheet MCQ 13" }),
    S("c10-exam", "exam", "Exam line: occlusion",
      st(code("e1", "cutout (augmentation)", 500, 150), code("e2", "ByteTrack second pass (L9)", 500, 260), code("e3", "Soft-NMS / raise NMS IoU (L8)", 500, 370)),
      [
        R("[[Give two or three occlusion fixes and the worksheet behind each: cutout augmentation, temporal tracking with ByteTrack (L9), and Soft-NMS or a higher NMS IoU threshold (L8).]]"),
        R("That is self-check S5 and L12 Q35. Naming the callback lecture is what earns the mark."),
      ], { source: `${W} S5; L12 Q35` }),
  ]);

// ===== c11 · Distribution shift =====
C("c11", "Distribution shift: fix the input first",
  "Classical front-end (CLAHE on L, bilateral denoise) before an unchanged model; augment for the shift; collect target-site data when the gap is large. Val great, deploy bad: leak, shift, wrong metric, overfit val.",
  [
    S("c11-why", "why", "Night falls, the camera changes",
      st(box("d", "trained on daytime images", 280, 200, { w: 330 }), box("n", "deployed at night", 730, 200, { w: 260 }),
        code("q", "fix it without retraining?", 500, 360, { tone: "look", hidden: true })),
      [
        R("A detector trained on daytime images now runs at night, or on a new camera, or in fog. ==The test distribution is no longer the training one==, and recall drops.", [arrow("d", "n")]),
        R("Retraining needs labelled night images, which you may not have. ++Can we change the images instead of the model?++", [appear("q")]),
      ], { source: `${W} Part 4 (quality shift)` }),
    S("c11-build", "build", "Three fixes, cheapest first",
      st(box("raw", "night frame", 130, 160, { w: 170 }), box("lab", "BGR → LAB", 340, 160, { w: 170 }), box("cl", "CLAHE on L", 550, 160, { w: 170 }), box("yo", "same detector", 790, 160, { w: 200 }),
        code("a2", "2 train with darkened, blurred copies", 500, 320, H), code("a3", "3 large gap: collect target-site data", 500, 430, H)),
      [
        R("Fix one, a classical pre-processing step: convert to LAB, apply CLAHE (contrast-limited adaptive histogram equalization, L2) to the lightness channel L, add a bilateral denoise, then feed the ==unchanged detector==. No labels, no retraining.", [arrow("raw", "lab"), arrow("lab", "cl"), arrow("cl", "yo")]),
        R("Fix two: simulate the deployment conditions during training: darken, blur, add noise.", [appear("a2")]),
        R("Fix three: when the shift is large, ++you eventually need labelled data from the target site++.", [appear("a3")]),
      ], { source: `${W} Part 4; L12 Q1` }),
    S("c11-name", "name", "Name it: classical front-end, domain adaptation",
      st(code("fe", "classical front-end: CLAHE, denoise, colour space", 500, 170, { w: 900 }), code("da", "domain adaptation: handle a shifted target", 500, 300)),
      [
        R("Classical operations placed before the model are a **classical front-end**. They fix bad inputs without retraining, which makes this the answer to \"improve low-light detection without retraining\"."),
        R("Techniques for a shifted target domain, up to re-collecting its data, are **domain adaptation**. ==Front-end first, data last.==", [], YR("raat ka data? pehle CLAHE, phir retrain.")),
      ], { source: `${W} Part 4; Key terms` }),
    S("c11-b2", "watchout", "Watch out: the front-end is not always enough",
      st(box("a", "CLAHE front-end", 280, 120, { w: 240 }), box("b", "fine-tune on night data", 720, 120, { w: 300 }),
        label("a1", "no labels · fast · no retraining", 280, 210, H), label("b1", "needs labels + time", 720, 210, H),
        label("a2", "wins: no night data", 280, 280, { tone: "reason", hidden: true }), label("b2", "wins: gap too large", 720, 280, { tone: "reason", hidden: true }),
        code("v", "val ✓ deploy ✗: leak · shift · metric · small val", 500, 440, { hidden: true })),
      [
        R("Reflect R4 compares the two fixes. The front-end is classical and data-free. ==It wins when you have no labelled night data or need a fix today.==", [appear("a1", "a2")]),
        R("Fine-tuning wins when you have labelled night images and the gap is too big for pre-processing. Cheapest first: try CLAHE plus darkening augmentation, then fine-tune if the gap remains.", [appear("b1", "b2")]),
        R("Related: great on validation but bad in production? Four suspects: a train/val leak, shift, a wrong metric, or ++a small validation set it overfitted++ (L12 Q39).", [appear("v")]),
      ], { source: `${W} Reflect R4; L12 Q39` }),
    S("c11-check", "check", "Check: great on validation, bad in production",
      st(code("q", "val ✓ · production ✗", 500, 300)),
      [R("A checkpoint MCQ. Pick the four causes with their tests.")],
      { check: {
        prompt: "A model scores well on validation but fails in production. Which list gives the four most likely causes with a test for each?",
        options: ["Underfitting, wrong architecture, bad augmentation, hardware mismatch", "Overfitting, distribution shift, class imbalance, low learning rate", "Train/val leak (re-split by source); distribution shift (compare train vs production input statistics); wrong metric hiding the failure (recompute per-class recall / PR-AUC); overfitting a small val set (cross-validate, inspect with Grad-CAM)", "Leak, shift, imbalance (reweight), low capacity (add layers)"],
        answer: 2,
        why: "This is the L12 answer key A39: a leak, a shift, a metric that hides the failure, and an over-fitted small validation set. Each comes with a test: re-split cleanly, compare input statistics, recompute an honest metric, cross-validate and inspect failures.",
        wrong: { 0: "Underfitting would show on validation too.", 1: "A low learning rate shows up during training, not only in production.", 3: "The last two are fixes, not tests, and \"add layers\" is not one of the causes." },
      }, source: "L12 worksheet MCQ 9 (checkpoint Q39)" }),
    S("c11-exam", "exam", "Exam line: low light, no retraining",
      st(code("e1", "LAB → CLAHE(L) → BGR → detector", 500, 160), code("e2", "+ bilateral denoise", 500, 270), code("e3", "+ lower confidence cutoff · tracking", 500, 380)),
      [
        R("[[\"YOLO (You Only Look Once) misses detections at night, improve it without retraining\": add a classical front-end, BGR → LAB, CLAHE on L, back to BGR, bilateral denoise, then the unchanged detector.]]"),
        R("Self-check S7 adds two more sentences: lower the confidence threshold on the precision-recall curve, and let a tracker such as ByteTrack recover faint detections across frames."),
      ], { source: "Contest 1 (night front-end); L11 S7; L12 Q1" }),
  ]);

// ===== c12 · Hybrid pipeline =====
const stages = [["p1", "pre", 110], ["p2", "deep core", 320], ["p3", "post", 530], ["p4", "track", 720], ["p5", "decision", 890]];
C("c12", "Hybrid pipelines, and how to defend one",
  "raw → classical pre (colour space, CLAHE, denoise) → deep core (detect/segment) → classical post (morphology, NMS) → track (IDs) → decision. Defend: failure fixed, cheapest fix, metric, unfixable failure.",
  [
    S("c12-why", "why", "A real system is a chain",
      st(box("m", "one big model", 500, 180, { w: 220 }), code("q", "clean input · model · clean output · over time", 500, 330, { w: 860, hidden: true })),
      [
        R("Beginners picture a single model doing everything. Real CV systems are chains: ==clean the input, run the deep model, clean its output, reason over time==.", [appear("q")]),
        R("Each link does what it is best at. ++This lecture is the course's hinge++: the classical tools of L1–L4 and the deep models of L5–L10 meet as one pipeline."),
      ], { source: `${W} Part 5` }),
    S("c12-build", "build", "Build the canonical pipeline",
      st(stages.map(([id, t, x], i) => box(id, t, x, 200, { w: i === 4 ? 140 : 170, hidden: i > 0, tone: i === 1 ? "look" : undefined })),
        label("l1", "classical: CLAHE", 110, 290), label("l2", "detect / segment", 320, 290, H), label("l3", "classical: NMS", 530, 290, H), label("l4", "IDs (L9)", 720, 290, H),
        code("why", "classical: cheap, no data, interpretable, edge", 500, 440, { tone: "reason", hidden: true, w: 880 })),
      [
        R("Stage one, classical pre-processing: colour space, CLAHE, denoise (L1, L2).", []),
        R("Stage two, the learned deep core: a detector or segmenter (L8, L10). Stage three, classical post-processing: morphology and NMS (L3, L8, L10).", [appear("p2", "l2", "p3", "l3"), arrow("p1", "p2"), arrow("p2", "p3")]),
        R("Stage four, tracking assigns IDs over time (L9), then a decision. ==Classical stages are cheap, need no data, are interpretable and run on the edge==; the core handles what is too complex to hand-code.", [appear("p4", "l4", "p5", "why"), arrow("p3", "p4"), arrow("p4", "p5")]),
      ], { source: `${W} Part 5; S6` }),
    S("c12-name", "name", "Name it: hybrid pipeline",
      st(code("h", "hybrid pipeline = classical + deep", 500, 120), code("d1", "1 the failure each stage fixes", 500, 240), code("d2", "2 the cheapest fix that works", 500, 320), code("d3", "3 the honest metric", 500, 400), code("d4", "4 the failure nothing fixes", 500, 480, { tone: "trap" })),
      [
        R("Classical pre- and post-processing wrapped around a deep core is a **hybrid pipeline**."),
        R("To defend one, say four things: the failure each stage fixes, the cheapest fix that works (threshold and classical ops before retraining), the imbalance-honest metric, and ==the failure no configuration fixes==, said honestly.", [], YR("har stage ka kaam batao, aur jo theek nahi ho sakta woh bhi.")),
      ], { source: `${W} Part 5 design discipline` }),
    S("c12-check", "check", "Check: what hybrid adds",
      st(code("q", "classical + deep: why both?", 500, 300)),
      [R("A worksheet MCQ on the hinge idea of this lecture.")],
      { check: {
        prompt: "What does the hybrid-pipeline principle add that neither classical CV nor deep learning gives alone?",
        options: ["Formal accuracy guarantees that make the pipeline certifiable", "Higher leaderboard scores than any pure deep model", "Cheap classical pre-processing handles shift and normalisation before the deep core, and classical post-processing enforces structure (holes, duplicates) the network's loss does not; together they work within a real data and compute budget", "Mainly lower latency, by moving work from the GPU to the CPU"],
        answer: 2,
        why: "Classical stages are cheap, need no data, are interpretable and run on the edge; the learned core does the perception too complex to hand-code. Each stage does what it is best at, within the real budget of data and compute.",
        wrong: { 0: "Classical steps give no formal correctness guarantees.", 1: "The aim is robustness on real data, not leaderboard scores.", 3: "Speed is a side benefit; deployment speed is the L19–L20 topic." },
      }, source: "L11 worksheet MCQ 15" }),
    S("c12-exam", "exam", "Exam line: draw the pipeline",
      st(code("e1", "pre (classical) → core (learned)", 500, 180), code("e2", "→ post (classical) → track → decision", 500, 300)),
      [
        R("[[Draw raw image → classical pre → deep core → classical post → track → decision, and label which stages are classical and which are learned.]] That is self-check S6."),
        R("In a design question, attach a failure to every stage and end with the one failure no configuration fixes."),
      ], { source: `${W} S6` }),
  ]);

// ===== c13 · Decide and the long answer =====
C("c13", "Decide: symptom, villain, first fix",
  "The DECIDE table, the factory brief (P3) and the 3,000 X-ray plan are the long answers of this block.",
  [
    S("c13-why", "why", "Symptom in, fix out",
      st(code("s", "symptom → villain → first fix", 500, 220), code("a", "the worksheet's DECIDE table", 500, 340, { tone: "look" })),
      [
        R("Scenario questions give a symptom and ask for the fix. The worksheet's decision table answers them in three columns: ==symptom, villain, first fix==."),
        R("Every row is something this walk has already built. ++Read the symptom, name the villain, then give the cheapest fix that targets it.++"),
      ], { source: `${W} DECIDE` }),
    S("c13-build", "build", "The DECIDE table",
      tb("decide", { hidden: [...colCells("decide", "villain"), ...colCells("decide", "first fix")] }),
      [
        R("High accuracy but the rare class is missed, or an easy majority wins training: imbalance. Threshold and reweighting, or focal loss.", [appear(colCells("decide", "villain").slice(0, 2), colCells("decide", "first fix").slice(0, 2))]),
        R("Hundreds of images, or no labels at all: small data. Pretrain and augment, or fall back to CLIP or SAM zero-shot.", [appear(colCells("decide", "villain").slice(2, 4), colCells("decide", "first fix").slice(2, 4))]),
        R("Half-hidden objects or deleted crowd boxes: occlusion. Fails at night: shift, CLAHE front-end.", [appear(colCells("decide", "villain").slice(4, 7), colCells("decide", "first fix").slice(4, 7))]),
        R("Great validation, bad deployment: a leak or shift. Holes in masks: post-processing with closing (L3, L10).", [appear(colCells("decide", "villain").slice(7), colCells("decide", "first fix").slice(7))]),
      ], { source: `${W} DECIDE` }),
    S("c13-b2", "build", "Practice P3: the factory brief",
      st(code("b", "2,000 imgs · 3% bad · light · rim · touching", 500, 60),
        code("a", "pre: CLAHE · core: fine-tune pretrained", 500, 160, H), code("p", "post: Soft-NMS · closing · low threshold", 500, 250, H),
        code("i", "imbalance: weights/focal · PR-AUC", 500, 340, H), code("o", "occlusion: cutout · light: brightness aug", 500, 430, H),
        code("u", "unfixable: a defect type never seen", 500, 520, { tone: "trap", hidden: true })),
      [
        R("Practice P3 gives every villain at once. Pipeline: a CLAHE front-end for the lighting, a fine-tuned pretrained detector or segmenter, then Soft-NMS for touching parts, closing on masks, and a threshold tuned for defect recall.", [appear("a", "p")]),
        R("Imbalance at 3%: reweight or focal loss, move the threshold, report per-class recall and PR-AUC. Occlusion by the rim: cutout. Lighting: brightness augmentation.", [appear("i", "o")]),
        R("And the honest line: ==a defect type absent from the 2,000 images will be missed by any configuration==; only collecting examples fixes it.", [appear("u")]),
      ], { source: `${W} Practice P3; L12 Q38` }),
    S("c13-exam", "exam", "Model answer: 3,000 chest X-rays",
      st(code("d", "1 pretrained, freeze most, freeze BN stats", 500, 90), code("h", "2 train-only aug, no horizontal flip", 500, 200, H),
        code("x", "3 weights/focal, PR-curve threshold, recall", 500, 310, H), code("t", "4 CLAHE; hardest: scanner shift", 500, 420, H)),
      [
        R("\"The real question\" from the worksheet. [[Start from an ImageNet-pretrained backbone, freeze most of it and its batch-norm statistics, and fine-tune the head.]]", []),
        R("Augment the training split only: small rotations, crops, brightness and contrast, no horizontal flip. Regularize and cross-validate.", [appear("h")]),
        R("Handle imbalance with class weights or focal loss and a threshold chosen on the precision-recall curve; report recall, F1 and PR-AUC.", [appear("x")]),
        R("Add CLAHE or intensity normalisation for scanner differences, and name the hardest failure: distribution shift across scanners.", [appear("t")]),
      ], { source: `${W} The real question; L12 Q31` }),
  ]);

// ===== c14 · Recap =====
C("c14", "Recap and the exam card",
  "Contest 1 asked the invalid X-ray augmentation and the no-retraining front-end; the L12 checkpoint supplies the numericals and long answers.",
  [
    S("c14-recap", "recap", "Recap: surviving real data",
      st(code("r1", "villains: imbalance · small · occlusion · shift", 500, 70, { w: 900 }), code("r2", "w = N/(K·n) · focal (1 − pₜ)^γ", 500, 160),
        code("r3", "lower threshold: recall ↑ precision ↓", 500, 250), code("r4", "PR-AUC, not accuracy", 500, 340),
        code("r5", "augment train only, label must survive", 500, 430), code("r6", "classical pre → deep → post → track", 500, 520)),
      [
        R("Four villains. Imbalance has four levels: threshold, loss (weights, focal), data (resampling), metric (PR-AUC, recall). Small data: pretrain, augment on train only with label-safe transforms, regularize, cross-validate."),
        R("Occlusion: cutout, tracking, Soft-NMS. Shift: a classical front-end first. Wrap it all in a hybrid pipeline and name what nothing fixes. The finish screen links the Practice Bank, Coding Guide and Syllabus PDFs."),
      ], { source: `${W} takeaways` }),
    S("c14-exam", "exam", "Exam card: what the paper asks from L11",
      st(code("x1", "C1: X-ray → no horizontal flip", 500, 90), code("x2", "C1: night, no retraining → CLAHE on L", 500, 200),
        code("x3", "Q33: 800/200 → 0.625, 2.5, 4 : 1", 500, 310), code("x4", "Q32: four levels with trade-offs", 500, 420), code("x5", "Q37–Q38: design and defend", 500, 520)),
      [
        R("[[Contest 1 asked the invalid chest X-ray augmentation and the no-retraining night front-end; the L12 checkpoint is the instructor's own bank of long answers.]]"),
        R("Expect a class-weight or focal numerical, a threshold trade-off, and one \"design and defend a pipeline\" answer that ends with the failure no configuration fixes."),
      ], { source: "Contest 1; L12 Q31–Q39; L11 S1–S7" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "CLAHE": "Contrast-limited adaptive histogram equalization: local contrast boost with a clip limit (L2).",
  "NMS": "Non-maximum suppression: deletes boxes that overlap a higher-scoring box (L8).",
  "IoU": "Intersection over union: overlap ÷ union of two boxes or masks.",
  "ROC-AUC": "Area under the receiver operating characteristic curve; flattering on imbalanced data.",
  "CLIP": "Contrastive Language–Image Pre-training: zero-shot classification from text prompts (L15).",
  "SAM": "Segment Anything Model: segmentation from a click, no task training (L17).",
  "HSV": "Hue, saturation, value: a colour space that separates colour from brightness (L2).",
  "YOLO": "You Only Look Once: a one-stage real-time detector (L8).",
  "class imbalance": "One class far rarer than the others; accuracy becomes misleading.",
  "small data": "Too few labels to train from scratch without overfitting.",
  "occlusion": "Objects partly hidden, overlapping or crowded; breaks detectors and trackers.",
  "distribution shift": "Inference data differs from training data (night, new camera, new site).",
  "minority class": "The rare class you usually care about; the common one is the majority class.",
  "oversampling": "Repeat or augment minority examples until batches balance; risks memorising the copies.",
  "undersampling": "Drop majority examples to balance; cheap but discards data.",
  "class-balanced sampling": "Draw each class equally per batch.",
  "class weighting": "Scale each class's loss by w = N/(K·n) so minority mistakes cost more.",
  "focal loss": "Multiplies each example's loss by (1 − pₜ)^γ to down-weight easy examples.",
  "modulating factor": "The (1 − pₜ)^γ term of focal loss: near 0 when confident and correct, near 1 when wrong.",
  "threshold moving": "Choosing a cutoff other than 0.5 to trade precision for recall.",
  "PR-AUC": "Area under the precision-recall curve: the imbalance-honest summary metric.",
  "foundation-model fallback": "Using CLIP or SAM zero-shot when labels are scarce.",
  "cross-validation": "Rotate the validation split and average; needed when data is small.",
  "geometric augmentation": "Flip, rotate, crop, scale: the affine transforms of L4.",
  "photometric augmentation": "Brightness, contrast, colour jitter: the HSV and LAB shifts of L2.",
  "random erasing": "Cutout: hide a random patch in training so the model handles partial objects.",
  "mixup": "Mixup / CutMix: blend two images and their labels to regularize.",
  "augment-train-only rule": "Never augment validation or test data; it leaks and inflates the score.",
  "domain-valid augmentation": "Only transforms under which the label stays true (no X-ray flip).",
  "Soft-NMS": "Decay overlapping boxes' scores instead of deleting them; helps crowds.",
  "classical front-end": "CLAHE, denoise or a colour-space change before the model; fixes inputs without retraining.",
  "domain adaptation": "Techniques, up to re-collecting data, for a shifted target domain.",
  "hybrid pipeline": "Classical pre- and post-processing wrapped around a deep core, plus tracking.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L11 · Surviving real data", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
