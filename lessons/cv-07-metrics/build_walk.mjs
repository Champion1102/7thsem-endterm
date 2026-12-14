// Generates walk.json for Computer Vision block 07, L7 · Measuring whether it works (walkthrough v2).
// Edit this file, then run:  node lessons/cv-07-metrics/build_walk.mjs
// and check with:            node lessons/cv-07-metrics/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L7.md (worksheet 07),
// sources/cv/portal/CV_portal_questions.md (Mid-sem Q2, Q9, Q10) and cv_lecture_7_mcqs.csv.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers (copied from lessons/sd-08-caching) ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), slot = E("slot"), ch = E("char");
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
const fly = (id, to) => ({ do: "fly", id, to });
const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;

// Retrained cancer model [L7 Part 2]: TP 8, FN 2, FP 30, TN 960.
const RC = "really cancer", RH = "really healthy", SC = "said cancer", SH = "said healthy";
T("cm", [RC, RH], [[SC, "?", "?"], [SH, "?", "?"]], { corner: "1000 scans" });
// PR sweep (new example): 4 real objects, boxes sorted by score, labelled by IoU >= 0.5.
T("sweep", ["score", "verdict", "TP so far", "precision", "recall"], [
  ["box 1", "0.95", "TP", "", "", ""],
  ["box 2", "0.90", "TP", "", "", ""],
  ["box 3", "0.80", "FP", "", "", ""],
  ["box 4", "0.70", "TP", "", "", ""],
  ["box 5", "0.60", "FP", "", "", ""],
], { corner: "cut after" });
T("classes", ["AP"], [["person", "0.69"], ["car", "0.51"], ["mean", "?"]], { corner: "class" });
T("convert", ["Dice = 2·IoU/(1+IoU)"], [["IoU 1/3", "?"], ["IoU 0.50", "?"], ["IoU 0.52", "?"], ["IoU 1", "?"]], { corner: "IoU" });
T("decide", ["report", "because"], [
  ["balanced classes", "accuracy (+ F1)", "classes are even"],
  ["imbalanced classes", "P, R, F1", "accuracy hides rare errors"],
  ["miss is costly", "recall", "catch every positive"],
  ["false alarm costly", "precision", "FP is the costly error"],
  ["detector", "mAP @ stated IoU", "overlap + ranking"],
  ["segmentation", "Dice (or IoU)", "mask overlap"],
  ["no threshold yet", "ROC-AUC", "threshold-free ranking"],
], { corner: "situation" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "Worksheet L7";

// pixel grid helper: cols x rows of char cells, each with its final letter (hidden until shown)
function grid(prefix, cols, rows, x0, y0, dx, dy, letterOf) {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const l = letterOf(c, r);
    if (l) out.push(ch(`${prefix}${c}-${r}`, l, x0 + c * dx, y0 + r * dy, H));
  }
  return out;
}
const ids = (els, pred) => els.filter(pred).map((e) => e.id);

// ===== c01 · Accuracy and the imbalance trap =====
C("c01", "Accuracy and the imbalance trap",
  "MCQs give a high accuracy on rare-class data and ask what it hides: compute the lazy baseline (always the common class) and ask for recall on the rare class.",
  [
    S("c01-why", "why", "99% accurate, and useless",
      st(code("ad", "cancer screen: 99% accurate", 500, 180, { tone: "look" }), label("q", "is this a good model?", 500, 270),
        code("truth", "cancers caught: 0 of 10", 500, 420, { tone: "trap", hidden: true })),
      [
        R("A hospital is offered a cancer-screening model. The sales sheet says it is ==99% accurate==. That sounds wonderful: it is right 99 times out of 100."),
        R("Then a doctor tests it on 1000 old scans whose answers are known. It does not find a single one of the 10 cancers. ++A model can score 99% and still be useless++. This block is about catching that lie.", [appear("truth")]),
      ], { source: `${W} Part 1 (hook)` }),
    S("c01-pic", "picture", "Picture it: a smoke alarm with no battery",
      st(box("alarm", "Smoke alarm, no battery", 500, 160, { w: 320 }), code("days", "364 quiet days: right", 500, 290),
        code("fire", "1 fire day: silent", 500, 390, { tone: "trap", hidden: true }), code("score", "364 ÷ 365 ≈ 99.7% right", 500, 500, { tone: "look", hidden: true })),
      [
        R("Take the battery out of a smoke alarm. It never rings. On the 364 days with no fire, staying silent is the right answer."),
        R("On the one day there is a fire, it stays silent too. Count its days and it is right about 99.7% of the time. ++It is right only on the days that never needed it++.", [appear("fire", "score")], YR("jo kabhi bajta hi nahi, woh bhi 99% sahi lagta hai.")),
      ], { source: `${W} Part 1 (new analogy)` }),
    S("c01-build", "build", "Build it: the lazy model on 1000 scans",
      st(chip("h", "990 healthy", 230, 150), chip("c", "10 cancer", 230, 260), box("lazy", "Lazy model: always 'healthy'", 680, 205, { w: 380 }),
        code("right", "right: 990 healthy scans", 500, 370, H), code("acc", "990 ÷ 1000 = 99%", 500, 450, { tone: "look", hidden: true }),
        code("miss", "cancers found: 0 of 10", 500, 530, { tone: "trap", hidden: true })),
      [
        R("We have 1000 scans: ==990 healthy and 10 cancer==. One class is 99 times bigger than the other."),
        R("A lazy model ignores the image and always answers \"healthy\". It is right on every healthy scan: 990 right answers.", [arrow("h", "lazy"), arrow("c", "lazy"), appear("right")]),
        R("So it is right 990 times out of 1000, which is 99%. Yet it finds 0 of the 10 cancers. ++The one number hides the only errors that matter++.", [appear("acc", "miss"), tone("trap", "c")]),
      ], { source: `${W} Part 1 worked example` }),
    S("c01-name", "name", "Name it: accuracy and class imbalance",
      st(code("f", "accuracy = correct ÷ all", 500, 130), code("imb", "990 : 10 → one class dominates", 500, 250, H),
        code("first", "first question: what is the balance?", 500, 380, { tone: "reason", hidden: true })),
      [
        R("**Accuracy** is the fraction of predictions that are correct: correct ÷ all. Here 990 ÷ 1000 = 99%."),
        R("When one class vastly outnumbers another, we have **class imbalance**. Most real vision problems are like this: defects, tumours and fraud are rare, and the object is often a small part of the image.", [appear("imb")]),
        R("So before trusting accuracy, ==always ask the class balance==. The rarer the class you care about, the more accuracy lies.", [appear("first")]),
      ], { source: `${W} Part 1 (key insight, takeaway)` }),
    S("c01-watch", "watchout", "Watch out: compare with the lazy baseline",
      st(code("a", "97% accurate, data 96% one class", 500, 130), code("base", "lazy baseline = 96%", 500, 240, { tone: "trap", hidden: true }),
        code("gain", "only 1 point better than useless", 500, 340, H), code("fraud", "fraud: 99.9% on 99.9% legit → ?", 500, 470, H)),
      [
        R("A model is 97% accurate on data that is 96% one class. Impressive? !!Always saying the common class already scores 96%!!. So the model is only one point better than a useless guesser.", [appear("base", "gain")]),
        R("Same story for a fraud detector that is 99.9% accurate when 99.9% of payments are honest. It might catch no fraud at all. Before shipping, ++look at the rare class itself++.", [appear("fraud")]),
      ], { source: `${W} Self-check S1; Part 1 Reflect 1` }),
    S("c01-check", "check", "Check: what does the 99% reveal?",
      st(chip("h", "990 healthy", 300, 260), chip("c", "10 cancer", 700, 260), label("l", "lazy model also scores 99%", 500, 380)),
      [R("A worksheet question on the lazy model. Pick the lesson it teaches.")],
      { check: {
        prompt: "A cancer-screening model scores 99% accuracy on a dataset with 990 healthy and 10 cancer scans. A model that predicts 'healthy' for every scan also scores 99%. What does this reveal about accuracy on imbalanced data?",
        options: ["Accuracy is reliable here because 99% is very high regardless of class balance", "Accuracy hides the errors that matter: the lazy model catches zero cancers yet scores identically to a useful model", "The dataset needs more cancer scans before any metric is trustworthy", "Accuracy misleads only when classes are exactly 50/50; extreme imbalance actually makes it more reliable"],
        answer: 1,
        why: "The lazy model gets all 990 healthy scans right and misses all 10 cancers, so it also scores 99%. Accuracy counts every right answer the same, so on imbalanced data it cannot tell a useful model from a lazy majority guesser.",
        wrong: { 0: "A high number means nothing until you know whether the rare class is ever caught; here the lazy model catches none.", 2: "More cancer scans would help training, but the metric would still be blind to rare-class errors.", 3: "It is the other way round: the more imbalanced the data, the higher the lazy baseline and the worse accuracy misleads." },
      }, source: "L7 worksheet MCQ 1" }),
    S("c01-exam", "exam", "Exam line: accuracy on rare-class data",
      st(code("e1", "lazy baseline = share of common class", 500, 170), code("e2", "high accuracy ≠ rare class caught", 500, 300, { tone: "trap", hidden: true })),
      [
        R("Scenario MCQs give a high accuracy and a lopsided class balance. Work out the lazy baseline first: the share of the common class.", [appear("e2")]),
        R("[[Then say accuracy hides the rare-class errors, and ask how many rare cases the model actually caught]]. The next concepts give you the table and the exact words for that. The model answer to S1 is exactly this."),
      ], { source: `${W} Self-check S1; L7 MCQ 6` }),
  ]);

// ===== c02 · The confusion matrix =====
const quad = [
  slot("q-tp", "", 520, 230, { w: 200 }), slot("q-fp", "", 780, 230, { w: 200 }),
  slot("q-fn", "", 520, 370, { w: 200 }), slot("q-tn", "", 780, 370, { w: 200 }),
  label("hc", "really cancer", 520, 160), label("hh", "really healthy", 780, 160),
  label("rc", "said cancer", 340, 230), label("rh", "said healthy", 340, 370),
];
C("c02", "The confusion matrix: TP, FP, FN, TN",
  "Draw the 2×2 table first (rows = what the model said, columns = the truth); every metric in this block is read off it.",
  [
    S("c02-why", "why", "Two kinds of wrong",
      st(code("w1", "said cancer, was healthy", 500, 170, { tone: "trap" }), code("w2", "said healthy, was cancer", 500, 290, { tone: "trap" }),
        label("c1", "an extra check-up", 500, 230, H), label("c2", "a cancer left untreated", 500, 350, H)),
      [
        R("Accuracy throws all wrong answers into one pile. But a model can be wrong in ==two very different ways==."),
        R("It can raise an alarm for a healthy person: annoying, one extra check-up. Or it can clear a person who has cancer: possibly deadly. ++Different errors have different costs++, so we must count them separately.", [appear("c1", "c2")]),
      ], { source: `${W} Part 2` }),
    S("c02-build1", "build", "Build it: four scans, four boxes",
      st(quad, chip("s1", "C, said C", 130, 150), chip("s2", "H, said C", 130, 250), chip("s3", "C, said H", 130, 350), chip("s4", "H, said H", 130, 450),
        label("key", "C = cancer, H = healthy", 130, 540)),
      [
        R("Four scans. Each chip shows the truth, then what the model said. We sort them into a 2×2 grid: ==rows are what the model said==, columns are the truth."),
        R("A cancer scan called cancer: caught. A healthy scan called cancer: a false alarm.", [fly("s1", "q-tp"), fly("s2", "q-fp")]),
        R("A cancer scan called healthy: a miss. A healthy scan called healthy: correctly cleared. ++Every prediction lands in exactly one box++.", [fly("s3", "q-fn"), fly("s4", "q-tn")]),
      ], { source: `${W} Part 2 (four outcomes)` }),
    S("c02-build2", "build", "Build it: the retrained cancer model",
      tb("cm", { reason: "accuracy = ?" }),
      [
        R("The cancer model is retrained and tested on the same 1000 scans. It ==catches 8 of the 10 cancers== and misses 2.", [set(cell(SC, RC), "8"), set(cell(SH, RC), "2"), tone("look", cell(SC, RC), cell(SH, RC))]),
        R("Of the 990 healthy scans, it wrongly flags 30 and correctly clears 960.", [set(cell(SC, RH), "30"), set(cell(SH, RH), "960"), tone("muted", cell(SC, RC), cell(SH, RC))]),
        R("Accuracy = (8 + 960) ÷ 1000 = 96.8%. Still high. ++But the table shows what one number hid++: 30 false alarms for only 8 catches.", [set("reason", "accuracy = (8 + 960) ÷ 1000 = 96.8%"), tone("trap", cell(SC, RH))]),
      ], { source: `${W} Part 2 worked example` }),
    S("c02-name", "name", "Name it: the confusion matrix",
      st(quad.map((e) => (e.type === "slot" ? { ...e, hidden: true } : e)), code("tp", "TP 8", 520, 230, H), code("fp", "FP 30", 780, 230, H), code("fn", "FN 2", 520, 370, H), code("tn", "TN 960", 780, 370, H),
        text("rule", "Positive/negative = what it said. True/false = was it right?", 500, 500, { w: 760 })),
      [
        R("This 2×2 table is the **confusion matrix**. Caught is a **TP**, a true positive. A false alarm is an **FP**, a false positive.", [appear("tp", "fp")]),
        R("A miss is an **FN**, a false negative. Correctly cleared is a **TN**, a true negative. The second word says what the model said; the first says whether it was right.", [appear("fn", "tn")], YR("pehla shabd: sahi ya galat; doosra: model ne kya bola.")),
      ], { source: `${W} Part 2; key terms` }),
    S("c02-watch", "watchout", "Watch out: a miss is a false NEGATIVE",
      st(code("t", "missed cancer = false positive ✗", 500, 180, { tone: "trap" }), code("r", "missed cancer = FN (said healthy) ✓", 500, 300, { tone: "reason", hidden: true }),
        code("r2", "false alarm = FP (said cancer) ✓", 500, 410, { tone: "reason", hidden: true })),
      [
        R("Many students call a missed cancer a \"false positive\", because cancer is the \"positive\" disease. !!That mixes up truth and prediction!!.", [appear("r")]),
        R("Read the label from what the model said. It said healthy, which is negative, and it was wrong: a false negative. A false alarm said cancer when the truth was healthy: a false positive.", [appear("r2")]),
      ], { source: `${W} Part 2 (key terms)` }),
    S("c02-exam", "exam", "Exam line: draw the matrix first",
      st(code("e1", "rows: said +/−   columns: really +/−", 500, 170), code("e2", "TP 8 · FP 30 · FN 2 · TN 960", 500, 300, H)),
      [
        R("Every numerical in this block starts the same way. Before any formula, draw the 2×2 table and put each count in its box.", [appear("e2")]),
        R("[[Label the rows by what the model said and the columns by the truth, then write TP, FP, FN, TN]]. Half the lost marks come from a count in the wrong box."),
      ], { source: `${W} Part 2; Practice P1` }),
  ]);

// ===== c03 · Precision and recall =====
C("c03", "Precision and recall",
  "Precision = TP/(TP+FP) punishes false alarms; recall = TP/(TP+FN) punishes misses. Numericals ask both, then which one the task needs.",
  [
    S("c03-why", "why", "Two different questions",
      st(code("q1", "Of my alarms, how many were real?", 500, 180), code("q2", "Of the real cancers, how many did I catch?", 500, 300),
        label("n", "two questions, two numbers", 500, 420, { tone: "reason", hidden: true })),
      [
        R("A doctor using the model asks: \"when it raises an alarm, ==can I trust it==?\" A health officer asks something else. \"Of all the people who have cancer, how many did it find?\""),
        R("Both are fair questions, and they have different answers. ++Each question reads a different part of the table++. Let us read both off our cancer model.", [appear("n")]),
      ], { source: `${W} Part 2` }),
    S("c03-pic", "picture", "Picture it: a fishing net",
      st(box("net", "Your net's catch", 280, 220, { w: 260 }), box("lake", "All fish in the lake", 720, 220, { w: 300 }),
        label("n1", "fish or old boots?", 280, 300), label("n2", "how many did you get?", 720, 300)),
      [
        R("You drag a net through a lake. First question: of everything in the net, how much is fish and how much is old boots? That judges ==what you pulled out==."),
        R("Second question: of all the fish in the lake, how many did you get? That judges ++what you left behind++. A huge net catches every fish, plus many boots.", [], YR("net mein kitna maal asli? aur jheel ki kitni machhli pakdi?")),
      ], { source: `${W} Part 2 (new analogy)` }),
    S("c03-build1", "build", "Build it: read the 'said cancer' row",
      tb("cm", { reason: "row 'said cancer': 8 ÷ (8 + 30) = ?" }),
      [
        R("Start with the doctor's question: of the alarms, how many were real? All the alarms sit in the ==\"said cancer\" row==.", [set(cell(SC, RC), "8"), set(cell(SC, RH), "30"), set(cell(SH, RC), "2"), set(cell(SH, RH), "960"), tone("look", cell(SC, RC), cell(SC, RH))]),
        R("Real ones: 8. False alarms: 30. So 8 ÷ (8 + 30) = 8 ÷ 38 ≈ 0.21. Only about one alarm in five is a real cancer. ++The 960 and the 2 play no part++.", [set("reason", "row 'said cancer': 8 ÷ 38 ≈ 0.21"), tone("reason", cell(SC, RC)), tone("trap", cell(SC, RH))]),
      ], { source: `${W} Part 2 worked example` }),
    S("c03-build2", "build", "Build it: read the 'really cancer' column",
      tb("cm", { reason: "column 'really cancer': 8 ÷ (8 + 2) = ?" }),
      [
        R("Now the officer's question: of the real cancers, how many were caught? All real cancers sit in the ==\"really cancer\" column==.", [set(cell(SC, RC), "8"), set(cell(SC, RH), "30"), set(cell(SH, RC), "2"), set(cell(SH, RH), "960"), tone("look", cell(SC, RC), cell(SH, RC))]),
        R("Caught: 8. Missed: 2. So 8 ÷ (8 + 2) = 0.80. It finds 80% of cancers, which is good, but most of its alarms are false. ++Same table, two very different stories++.", [set("reason", "column 'really cancer': 8 ÷ 10 = 0.80"), tone("reason", cell(SC, RC)), tone("trap", cell(SH, RC))]),
      ], { source: `${W} Part 2 worked example` }),
    S("c03-name", "name", "Name it: precision and recall",
      st(code("p", "precision = TP ÷ (TP + FP)", 500, 130), code("pv", "8 ÷ 38 ≈ 0.21", 500, 220, H),
        code("r", "recall = TP ÷ (TP + FN)", 500, 340, H), code("rv", "8 ÷ 10 = 0.80", 500, 430, H)),
      [
        R("The row answer is **precision**: TP ÷ (TP + FP). Of what you flagged, how much was right. It punishes ==false alarms==.", [appear("pv")]),
        R("The column answer is **recall**, also called sensitivity: TP ÷ (TP + FN). Of the real positives, how many you caught. It punishes ++misses++.", [appear("r", "rv")], YR("precision mein FP, recall mein FN.")),
      ], { source: `${W} Part 2 (metric table)` }),
    S("c03-watch", "watchout", "Watch out: say it in plain words",
      st(code("pr", "precision 0.95 · recall 0.40", 500, 130), code("ok", "alarms almost always right ✓", 500, 250, { tone: "reason", hidden: true }),
        code("bad", "misses 60% of real cases ✓", 500, 350, { tone: "trap", hidden: true }), code("no", "\"flags most cases\" ✗", 500, 470, { tone: "trap", hidden: true })),
      [
        R("A pneumonia model has precision 0.95 and recall 0.40. When it raises an alarm it is almost always right. But it catches only 40% of real cases, so it ==misses 60%==.", [appear("ok", "bad")]),
        R("It is a cautious model. !!\"It flags most cases\" describes high recall!!, which this model does not have. And never swap the formulas: precision has FP underneath, recall has FN.", [appear("no")]),
      ], { source: `${W} Part 2 Reflect 1; L7 MCQ 7` }),
    S("c03-check", "check", "Check: the defect detector",
      st(code("cm", "TP 45 · FP 5 · FN 15 · TN 935", 500, 280)),
      [R("A worksheet numerical. Draw the table in your head, then read the row and the column.")],
      { check: {
        prompt: "A defect detector gives TP=45, FP=5, FN=15, TN=935. What are precision and recall?",
        options: ["Precision = 0.90, Recall = 0.75", "Precision = 0.75, Recall = 0.90", "Precision = 0.75, Recall = 0.75", "Precision = 0.90, Recall = 0.90"],
        answer: 0,
        why: "Precision = TP/(TP+FP) = 45/(45+5) = 45/50 = 0.90. Recall = TP/(TP+FN) = 45/(45+15) = 45/60 = 0.75. The detector's alarms are reliable, but it still misses a quarter of the real defects, the costlier error on a production line.",
        wrong: { 1: "This swaps the formulas: it puts FN under precision and FP under recall.", 2: "Both equal to 0.75 would need FP = FN, but FP is 5 and FN is 15.", 3: "Both equal to 0.90 would also need FP = FN." },
      }, source: "L7 worksheet MCQ 2 (Practice P1)" }),
    S("c03-exam", "exam", "Exam line: precision and recall",
      st(code("e1", "P = TP/(TP+FP)   R = TP/(TP+FN)", 500, 170), code("e2", "8/38 ≈ 0.21 · 8/10 = 0.80", 500, 300, H)),
      [
        R("Write both formulas, put the counts in, and give two decimals. The worksheet's cancer model: precision 0.21, recall 0.80.", [appear("e2")]),
        R("[[Then add one plain sentence: what fraction of alarms were real, and what fraction of real cases were caught]]. That sentence is what earns the explanation mark."),
      ], { source: `${W} Self-check S2` }),
  ]);

// ===== c04 · F1 and specificity =====
C("c04", "F1 (harmonic mean) and specificity",
  "F1 = 2·P·R/(P+R): P 0.21, R 0.80 → 0.33 (not 0.5); P 0.90, R 0.75 → 0.82. Specificity = TN/(TN+FP).",
  [
    S("c04-why", "why", "Two numbers, one ranking",
      st(code("a", "model A: 0.21 and 0.80", 500, 180), code("b", "model B: 0.50 and 0.50", 500, 290), label("q", "which is better overall?", 500, 400, { tone: "look" })),
      [
        R("Two models, each with a precision and a recall. To rank many models you want ==one number== that summarises both."),
        R("The obvious idea is the plain average. Model A averages (0.21 + 0.80) ÷ 2 ≈ 0.5, exactly like model B. ++But model A's alarms are mostly false++. Should it really tie?"),
      ], { source: `${W} Part 2; Self-check S3` }),
    S("c04-build1", "build", "Build it: a mean that punishes the weak side",
      st(code("f", "2 × P × R ÷ (P + R)", 500, 100), code("s1", "2 × 0.21 × 0.80 = 0.336", 500, 210, H), code("s2", "0.21 + 0.80 = 1.01", 500, 300, H),
        code("s3", "0.336 ÷ 1.01 ≈ 0.33", 500, 390, { tone: "look", hidden: true }), code("avg", "plain average ≈ 0.51", 500, 490, { tone: "trap", hidden: true })),
      [
        R("Use a different mean: two times precision times recall, divided by their sum. For model A, the top is 2 × 0.21 × 0.80 = 0.336.", [appear("s1")]),
        R("The bottom is 0.21 + 0.80 = 1.01. So the answer is 0.336 ÷ 1.01 ≈ 0.33.", [appear("s2", "s3")]),
        R("The plain average said about 0.5. This mean says 0.33: ++it is pulled down toward the weaker value++, so a terrible side cannot hide behind a good one.", [appear("avg")]),
      ], { source: `${W} Part 2 worked example; S3` }),
    S("c04-build2", "build", "Build it: the defect detector",
      st(code("pr", "P = 45/50 = 0.90 · R = 45/60 = 0.75", 500, 120), code("top", "2 × 0.90 × 0.75 = 1.35", 500, 230, H),
        code("bot", "0.90 + 0.75 = 1.65", 500, 320, H), code("f1", "1.35 ÷ 1.65 ≈ 0.82", 500, 410, { tone: "look", hidden: true }),
        label("near", "close values → close to both", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Practice P1: the defect detector with precision 0.90 and recall 0.75. Same steps. Top: 2 × 0.90 × 0.75 = 1.35.", [appear("top")]),
        R("Bottom: 0.90 + 0.75 = 1.65. Result 1.35 ÷ 1.65 ≈ ==0.82==.", [appear("bot", "f1")]),
        R("When the two values are close, this mean sits near both. ++It only drops sharply when one side is weak++, which is exactly when we want a warning.", [appear("near")]),
      ], { source: `${W} Practice P1` }),
    S("c04-name", "name", "Name it: F1, harmonic mean, specificity",
      st(code("f1", "F1 = 2·P·R ÷ (P + R)", 500, 120), code("sp", "specificity = TN ÷ (TN + FP)", 500, 260, H),
        code("spv", "960 ÷ 990 ≈ 0.97", 500, 350, H)),
      [
        R("This number is the **F1 score**. It is the **harmonic mean** of precision and recall: a mean that punishes the smaller value. Use it when both errors matter."),
        R("One more from the table: **specificity** = TN ÷ (TN + FP). Of the real negatives, how many were correctly cleared. For our cancer model, 960 ÷ 990 ≈ 0.97.", [appear("sp", "spv")], YR("F1 = dono ka harmonic mean; ek bhi kam to F1 kam.")),
      ], { source: `${W} Part 2 (metric table); key terms` }),
    S("c04-watch", "watchout", "Watch out: the arithmetic mean",
      st(code("t", "F1 = (P + R) ÷ 2 ✗", 500, 160, { tone: "trap" }), code("r", "F1 = 2PR ÷ (P + R) ✓", 500, 270, { tone: "reason", hidden: true }),
        code("ex", "0.21, 0.80 → 0.51 ✗ vs 0.33 ✓", 500, 390, H)),
      [
        R("The slip that costs marks: !!adding P and R and halving!!. That is the arithmetic mean, and it hides a weak side.", [appear("r")]),
        R("With precision 0.21 and recall 0.80, the arithmetic mean says about 0.51. The F1 score says 0.33. Remember why the F1 score is built this way: ++a model must be decent at both++ to score well.", [appear("ex")]),
      ], { source: `${W} Self-check S3` }),
    S("c04-check", "check", "Check: F1 of the cautious model",
      st(code("pr", "precision 0.95 · recall 0.40", 500, 280)),
      [R("The pneumonia model from before. Compute its F1 score to two decimals.")],
      { check: {
        prompt: "A pneumonia classifier has precision 0.95 and recall 0.40. What is its F1 score, to 2 decimals?",
        answer: "0.56",
        why: "F1 = 2 × 0.95 × 0.40 ÷ (0.95 + 0.40) = 0.76 ÷ 1.35 ≈ 0.56. The arithmetic mean would be 0.675; the harmonic mean is pulled down toward the weak recall of 0.40.",
        wrong: { "0.68": "That is the arithmetic mean (0.95 + 0.40) ÷ 2 = 0.675. F1 uses 2PR ÷ (P + R).", "0.675": "That is the arithmetic mean. F1 uses 2PR ÷ (P + R)." },
      }, source: "L7 worksheet MCQ 7 numbers (new numerical)" }),
    S("c04-exam", "exam", "Exam: write the F1 short answer",
      st(text("a1", "F1 = 2·P·R / (P + R), the harmonic mean of P and R.", 500, 110, { w: 900 }),
        text("a2", "It is pulled toward the smaller value.", 500, 210, { w: 900, hidden: true }),
        text("a3", "P 0.21, R 0.80 → F1 ≈ 0.33 (arithmetic mean ≈ 0.5).", 500, 310, { w: 900, hidden: true }),
        text("a4", "So a high precision cannot hide a terrible recall.", 500, 410, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S3: \"Write the F1 formula and say why it is a harmonic mean.\" [[Formula, the reason, a number example, the consequence]]."),
        R("The reason in one line: the harmonic mean is pulled toward the smaller value.", [appear("a2")]),
        R("Then the worksheet's numbers, and the consequence. Four short lines earn the full marks.", [appear("a3", "a4")]),
      ], { source: `${W} Self-check S3` }),
  ]);

// ===== c05 · Which error costs more =====
const bins = [
  box("binR", "optimise recall", 300, 140, { w: 260, tone: "reason" }), box("binP", "optimise precision", 720, 140, { w: 280, tone: "look" }),
  slot("r1", "", 300, 260, { w: 280 }), slot("r2", "", 300, 340, { w: 280 }), slot("p1", "", 720, 260, { w: 280 }), slot("p2", "", 720, 340, { w: 280 }),
];
C("c05", "Which error costs more?",
  "Mid-sem Q2: false alarms costly → precision. Miss dangerous (cancer, fraud, defect) → recall. Both matter → F1.",
  [
    S("c05-why", "why", "You cannot max both",
      st(code("loose", "flag more → recall ↑, precision ↓", 500, 180), code("strict", "flag less → precision ↑, recall ↓", 500, 300, H),
        label("pick", "so pick the one that matters", 500, 420, { tone: "look", hidden: true })),
      [
        R("If the model flags more cases, it catches more real ones, so recall rises. But it also raises more false alarms, so ==precision falls==."),
        R("If it flags fewer, its alarms become more reliable, but it misses more. ++Precision and recall pull against each other++. So the real question is: which mistake hurts more in this task?", [appear("strict", "pick")]),
      ], { source: `${W} Part 2 (key insight)` }),
    S("c05-pic", "picture", "Picture it: the airport scanner",
      st(box("scan", "Airport scanner", 500, 150, { w: 280 }), code("touchy", "beeps at belts: many checks", 500, 280), code("lazy", "rarely beeps: a knife slips by", 500, 390, { tone: "trap" })),
      [
        R("An airport scanner can be set touchy or relaxed. Touchy, it beeps at belt buckles and coins. Passengers wait for extra checks, but ==no knife gets through==."),
        R("Relaxed, it rarely bothers anyone, but one day a knife slips past. Airports choose touchy, because a missed knife costs far more than a slow queue.", [], YR("jis galti ka nuksaan zyada, usi ko roko.")),
      ], { source: `${W} Part 2 (new analogy)` }),
    S("c05-build", "build", "Build it: sort the tasks",
      st(bins, chip("t1", "tumour screening", 200, 450), chip("t2", "spam filter", 600, 450), chip("t3", "defect line", 200, 530), chip("t4", "rejects good parts", 600, 530)),
      [
        R("Tumour screening: a miss can kill, a false alarm costs a follow-up scan. The miss is worse, so ==catch every positive==: recall.", [fly("t1", "r1")]),
        R("A spam filter: a missed spam is a small annoyance, but deleting a real email is costly. The false alarm is worse: precision.", [fly("t2", "p1")]),
        R("A defect line where a missed defect ships a broken product: recall. A machine that throws away good parts as defective: precision. ++Ask which error costs more, every time++.", [fly("t3", "r2"), fly("t4", "p2")]),
      ], { source: `${W} Part 2 (key insight); L7 MCQ 3` }),
    S("c05-name", "name", "Name it: the rule from the table",
      st(code("r", "miss is costly → recall", 500, 130), code("p", "false alarm is costly → precision", 500, 240), code("f", "both matter → F1", 500, 350),
        code("tip", "most common interview question", 500, 460, { tone: "exam", hidden: true })),
      [
        R("The worksheet's rule in three lines. When a miss is dangerous, such as cancer, fraud or a defect, optimise recall. When a false alarm is expensive, optimise precision. When both matter, use the F1 score."),
        R("\"Which error is worse here?\" is ==the most common evaluation question== in interviews and in this paper. Say the error first, then the metric.", [appear("tip")]),
      ], { source: `${W} Part 2 (key insight, takeaway)` }),
    S("c05-watch", "watchout", "Watch out: 'false alarm' means precision",
      st(code("q", "false alarms costly (good part rejected)", 500, 130), code("t", "recall ✗ (that punishes misses)", 500, 250, { tone: "trap", hidden: true }),
        code("r", "precision ✓ (FP in the denominator)", 500, 360, { tone: "reason", hidden: true })),
      [
        R("In the mid-sem, many students saw \"defect detection\" and picked recall by habit. But read what the question says is costly: !!false alarms, not misses!!.", [appear("t")]),
        R("A false alarm is an FP. The metric with FP underneath is precision. ++Match the costly error to the formula that contains it++.", [appear("r")]),
      ], { source: "Mid-sem Q2; L7 Part 2" }),
    S("c05-check", "check", "Check: the mid-sem question",
      st(box("part", "good part rejected", 500, 280, { w: 280 })),
      [R("A real mid-sem question (2 marks). The portal kept its stem and key; the options are rebuilt.")],
      { check: {
        prompt: "A factory inspection model rejects parts it thinks are defective. False alarms are costly: every false alarm throws away a good part. Which metric should you focus on?",
        options: ["Recall = TP/(TP+FN)", "Precision = TP/(TP+FP)", "Accuracy = (TP+TN)/total", "Specificity = TN/(TN+FP)"],
        answer: 1,
        why: "A rejected good part is a false positive. Precision = TP/(TP+FP) asks how many of the rejected parts were really defective, so it is the metric that punishes false alarms.",
        wrong: { 0: "Recall punishes misses (FN), the other error. The question says the false alarm is the costly one.", 2: "Accuracy mixes all errors and is inflated by the many good parts.", 3: "Specificity counts how many good parts were cleared overall; the worksheet's rule for costly false alarms is precision, which measures how trustworthy each rejection is." },
      }, source: "Mid-sem Q2 (portal stem and key; options rebuilt)" }),
    S("c05-exam", "exam", "Exam: write the S2 answer",
      st(text("a1", "Precision = TP/(TP+FP): of what I flagged, how much was right.", 500, 100, { w: 920 }),
        text("a2", "Recall = TP/(TP+FN): of the real positives, how many I caught.", 500, 200, { w: 920, hidden: true }),
        text("a3", "Recall for cancer or defects: a miss is dangerous.", 500, 300, { w: 920, hidden: true }),
        text("a4", "Precision for spam: deleting real mail is costly.", 500, 400, { w: 920, hidden: true })),
      [
        R("Self-check S2: \"Define precision and recall in one line each, and give a task for each.\" [[One line per definition, then one task each with its reason]]."),
        R("The recall line mirrors the precision line, with FN instead of FP.", [appear("a2")]),
        R("Then the tasks: recall where a miss is dangerous, precision where a false alarm is the expensive error.", [appear("a3", "a4")]),
      ], { source: `${W} Self-check S2` }),
  ]);

// ===== c06 · IoU =====
const gA = grid("a", 6, 4, 140, 140, 52, 62, (c) => (c <= 3 ? "G" : "P"));
const gaG = ids(gA, (e) => e.text === "G"), gaP = ids(gA, (e) => e.text === "P"), gaB = ids(gA, (e) => /^a[23]-/.test(e.id));
// P2: real box 6x4 (cols 0-5, rows 0-3), predicted 6x6 (cols 3-8, rows 0-5): overlap 3x4 = 12
const gP = grid("p", 9, 6, 90, 110, 46, 56, (c, r) => {
  const inG = c <= 5 && r <= 3, inP = c >= 3 && r <= 5;
  return inG ? "G" : inP ? "P" : null;
});
const gPB = gP.filter((e) => { const [c, r] = e.id.slice(1).split("-").map(Number); return c >= 3 && c <= 5 && r <= 3; }).map((e) => e.id);
C("c06", "IoU: scoring a box",
  "IoU = intersection ÷ (A + B − intersection); TP only at IoU ≥ 0.5. Worksheet: 8/24 ≈ 0.33 and 12/48 = 0.25, both fail.",
  [
    S("c06-why", "why", "A box can be a little bit right",
      st(box("img", "photo of a dog", 500, 150, { w: 260 }), code("real", "real box: where the dog is", 500, 280), code("pred", "model's box: shifted a bit", 500, 380),
        label("q", "right or wrong?", 500, 480, { tone: "look", hidden: true })),
      [
        R("Later blocks teach models that draw a box around each object. A person draws the real box by hand; the model draws its own."),
        R("The model's box is rarely perfect. It may be shifted or too big. So a box is not simply right or wrong: ==it is right by degree==. We need a number for how well two boxes overlap.", [appear("q")]),
      ], { source: `${W} Part 3; L8 Reflect 1.2` }),
    S("c06-pic", "picture", "Picture it: two sheets of tracing paper",
      st(box("s1", "sheet 1", 330, 230, { w: 220 }), box("s2", "sheet 2", 670, 230, { w: 220 }), code("both", "shared part ÷ total covered", 500, 400, { tone: "look" })),
      [
        R("Lay two sheets of tracing paper on a table so they partly cover each other. Look at the patch where both sheets lie. Now look at the whole area that any sheet covers."),
        R("If the shared patch is almost the whole covered area, the sheets sit on top of each other. If it is tiny, they mostly miss. ++Shared ÷ covered++ is the score.", [], YR("jitna common, utna achha; total covered se bhaag do.")),
      ], { source: `${W} Part 3 (new analogy)` }),
    S("c06-build1", "build", "Build it: count the cells",
      st(gA, label("lg", "G real · P model · B both", 270, 420), code("i", "shared: 8", 760, 150, H), code("u", "covered: 16 + 16 − 8 = 24", 760, 260, H),
        code("v", "8 ÷ 24 ≈ 0.33", 760, 370, { tone: "look", hidden: true }), code("pass", "below 0.5 → not correct", 760, 480, { tone: "trap", hidden: true })),
      [
        R("The real box is 4 × 4 cells, so its area is 16. Each cell is a unit of area.", [appear(gaG)]),
        R("The model's box is also 4 × 4 = 16, shifted two cells right. The cells under both, marked B, form a ==2 × 4 patch: 8 cells==.", [appear(gaP), gaB.map((id) => set(id, "B")), tone("reason", gaB), appear("i")]),
        R("Covered by either box: 16 + 16 − 8 = 24. We subtract 8 because the B cells were counted in both boxes. Score: 8 ÷ 24 ≈ 0.33. ++The boxes mostly miss each other++.", [appear("u", "v", "pass")]),
      ], { source: `${W} Part 3 worked example` }),
    S("c06-build2", "build", "Build it: a bigger, lopsided box",
      st(gP, code("i", "shared: 3 × 4 = 12", 760, 150, H), code("u", "24 + 36 − 12 = 48", 760, 260, H),
        code("v", "12 ÷ 48 = 0.25", 760, 370, { tone: "look", hidden: true }), code("pass", "below 0.5 → wrong box", 760, 480, { tone: "trap", hidden: true })),
      [
        R("Practice P2. The real box is 6 wide and 4 tall: area 24. The model's box is 6 × 6: area 36.", [appear(gP.map((e) => e.id))]),
        R("They share a ==3 × 4 patch: 12 cells==.", [gPB.map((id) => set(id, "B")), tone("reason", gPB), appear("i")]),
        R("Covered: 24 + 36 − 12 = 48. Score: 12 ÷ 48 = 0.25. The big box covers the object but also a lot of empty space, and ++extra space is punished too++.", [appear("u", "v", "pass")]),
      ], { source: `${W} Practice P2` }),
    S("c06-name", "name", "Name it: ground truth, IoU, IoU threshold",
      st(code("f", "IoU = |A ∩ B| ÷ |A ∪ B|", 500, 110), code("u", "|A ∪ B| = A + B − intersection", 500, 210, H),
        code("r", "1 = perfect · 0 = no overlap", 500, 310, H), code("t", "TP only if IoU ≥ 0.5", 500, 420, { tone: "look", hidden: true }),
        code("c", "torchvision.ops.box_iou(a, b)", 500, 520, H)),
      [
        R("The hand-drawn real box is the **ground truth**. Shared area ÷ covered area is **IoU**, intersection over union.", [appear("u", "r")]),
        R("A predicted box counts as a TP only if its IoU with a ground-truth box clears the **IoU threshold**, by convention ==0.5==. Below it, the box is an FP and the object counts as missed.", [appear("t")], YR("IoU 0.5 se kam = galat box.")),
        R("In PyTorch code, `torchvision.ops.box_iou` computes it for every pair of boxes at once.", [appear("c")]),
      ], { source: `${W} Part 3; in code` }),
    S("c06-watch", "watchout", "Watch out: subtract the overlap once",
      st(code("t", "union = 16 + 16 = 32 → 8/32 ✗", 500, 170, { tone: "trap" }), code("r", "union = 16 + 16 − 8 = 24 → 8/24 ✓", 500, 290, { tone: "reason", hidden: true }),
        label("why", "shared cells sit in both boxes", 500, 400, H)),
      [
        R("The classic slip: adding the two areas and calling it the union. !!That counts the shared cells twice!!, and gives 8 ÷ 32 = 0.25 instead of 0.33.", [appear("r")]),
        R("The union is everything covered at least once. The shared patch belongs to both boxes, so subtract it once. Draw the picture if you are unsure.", [appear("why")]),
      ], { source: `${W} Part 3` }),
    S("c06-check", "check", "Check: IoU of the shifted box",
      st(code("g", "ground truth 5 × 4 = 20", 500, 200), code("p", "prediction area 20 · overlap 2 × 4", 500, 320)),
      [R("Self-check S4. Type the IoU to two decimals, then decide pass or fail at 0.5.")],
      { check: {
        prompt: "A prediction overlaps a 5×4 ground-truth box in a 2×4 region. The prediction's own area is 20. What is the IoU (2 decimals)?",
        answer: "0.25",
        why: "Ground-truth area = 5 × 4 = 20. Intersection = 2 × 4 = 8. Union = 20 + 20 − 8 = 32. IoU = 8 ÷ 32 = 0.25, below 0.5, so the prediction is a false positive.",
        wrong: { "0.2": "8 ÷ 40 adds the areas without subtracting the overlap; the union is 32.", "0.4": "8 ÷ 20 divides by one box's area instead of the union." },
      }, source: `${W} Self-check S4` }),
    S("c06-exam", "exam", "Exam line: IoU numericals",
      st(code("e1", "I = overlap w × h", 500, 140), code("e2", "U = A + B − I", 500, 240, H), code("e3", "IoU = I ÷ U, compare with 0.5", 500, 340, H)),
      [
        R("Write three lines: the intersection, the union with the overlap subtracted, then the division.", [appear("e2", "e3")]),
        R("[[Finish with the verdict: at or above 0.5 the box is a TP, below it an FP]]. The worksheet's two examples, 0.33 and 0.25, both fail."),
      ], { source: `${W} Practice P2; S4` }),
  ]);

// ===== c07 · PR curve and AP =====
const SW = ["box 1", "box 2", "box 3", "box 4", "box 5"];
const sweepVals = [["1", "1/1 = 1.00", "1/4 = 0.25"], ["2", "2/2 = 1.00", "2/4 = 0.50"], ["2", "2/3 = 0.67", "2/4 = 0.50"], ["3", "3/4 = 0.75", "3/4 = 0.75"], ["3", "3/5 = 0.60", "3/4 = 0.75"]];
const fillRow = (i) => [set(cell(SW[i], "TP so far"), sweepVals[i][0]), set(cell(SW[i], "precision"), sweepVals[i][1]), set(cell(SW[i], "recall"), sweepVals[i][2])];
C("c07", "Score sweep, PR curve and AP",
  "Sweep the score cut from high to low, one (precision, recall) point per cut; the area under that curve is AP for one class.",
  [
    S("c07-why", "why", "Where do you cut?",
      st(chip("b1", "0.95", 140, 200), chip("b2", "0.90", 300, 200), chip("b3", "0.80", 460, 200), chip("b4", "0.70", 620, 200), chip("b5", "0.60", 780, 200),
        label("cut", "keep boxes above which score?", 460, 320, { tone: "look" }), label("each", "every cut → new P and R", 460, 420, { tone: "reason", hidden: true })),
      [
        R("A box-drawing model gives every box a score: how sure it is. You decide which boxes to keep by choosing a cut, say \"keep everything above 0.8\"."),
        R("Move the cut and the kept boxes change, so precision and recall change too. ++Every cut gives a different pair of numbers++. Which cut do we report?", [appear("each")]),
      ], { source: `${W} Part 3` }),
    S("c07-build1", "build", "Build it: sweep the cut, box by box",
      tb("sweep", { reason: "4 real objects; IoU ≥ 0.5 decides TP or FP" }),
      [
        R("One class, 4 real objects. The model drew 5 boxes, sorted from the highest score. IoU against the ground truth already labelled each one TP or FP.", [tone("look", cell("box 1", "verdict"), cell("box 2", "verdict"), cell("box 4", "verdict"))]),
        R("Cut after box 1: 1 TP, so precision 1/1 and recall 1/4. Cut after box 2: precision 2/2, recall 2/4.", [fillRow(0), fillRow(1)]),
        R("Box 3 is an FP: precision drops to 2/3 and recall stays at 2/4. Box 4 is a TP: 3/4 and 3/4.", [fillRow(2), fillRow(3), tone("trap", cell("box 3", "precision"))]),
        R("Box 5 is an FP: 3/5 and still 3/4. ++Recall never reaches 1++, because one object was never found.", [fillRow(4), set("reason", "5 cuts → 5 points (recall, precision)")]),
      ], { source: `${W} Part 3 (new example)` }),
    S("c07-build2", "build", "Build it: the area under the points",
      st(code("pts", "recall 0.25 · 0.50 · 0.75", 500, 100), code("a1", "0.25 × 1.00 = 0.25", 500, 200, H), code("a2", "0.25 × 1.00 = 0.25", 500, 290, H),
        code("a3", "0.25 × 0.75 = 0.1875", 500, 380, H), code("sum", "total = 0.6875 ≈ 0.69", 500, 490, { tone: "look", hidden: true })),
      [
        R("Plot the points with recall across and precision up. Recall climbs in three steps of 0.25. Under each step, take the ==best precision reached from there on==.", [appear("a1")]),
        R("Second step: best precision is still 1.00. Third step: the best from there on is 0.75.", [appear("a2", "a3")]),
        R("Add the strips: 0.25 + 0.25 + 0.1875 = 0.6875. ++One number for the whole sweep++, no single cut chosen.", [appear("sum")]),
      ], { source: `${W} Part 3 (new example)` }),
    S("c07-name", "name", "Name it: confidence score, PR curve, AP",
      st(code("c", "confidence score: how sure, per box", 500, 120), code("pr", "PR curve: precision vs recall over all cuts", 500, 240, H),
        code("ap", "AP = area under the PR curve (1 class)", 500, 360, H), code("v", "our example: AP ≈ 0.69", 500, 470, { tone: "look", hidden: true })),
      [
        R("The per-box score is the **confidence score**. Sweeping the cut from high to low traces the **PR curve**, the precision-recall curve.", [appear("pr")]),
        R("The area under it is **AP**, average precision, for one class. Our sweep gave AP ≈ 0.69. ==A higher area means the model ranks real objects above false ones==.", [appear("ap", "v")], YR("cut ghumao, curve banao, area = AP.")),
      ], { source: `${W} Part 3; key terms` }),
    S("c07-watch", "watchout", "Watch out: why not one cut?",
      st(code("one", "report P and R at score 0.8 only?", 500, 160, { tone: "trap" }), code("arb", "you must defend that 0.8", 500, 270, H),
        code("fair", "whole curve → one fair number", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Why not just pick one cut and report its precision and recall? Because !!the result depends on an arbitrary choice!!. Pick 0.8 and model A wins; pick 0.6 and model B wins.", [appear("arb")]),
        R("Sweeping every cut and taking the area summarises ranking quality at every setting. That gives ++one fair number to compare models++, which is the worksheet's Reflect answer.", [appear("fair")]),
      ], { source: `${W} Part 3 Reflect 2` }),
    S("c07-exam", "exam", "Exam line: the sweep",
      st(code("e1", "sort by confidence", 500, 140), code("e2", "each cut → (precision, recall)", 500, 240, H), code("e3", "area under PR curve = AP", 500, 340, H)),
      [
        R("If a question gives sorted boxes with TP or FP labels, build the sweep table row by row: TP so far, precision, recall.", [appear("e2", "e3")]),
        R("[[State that AP is the area under the precision-recall curve for one class]], and that the sweep avoids choosing one arbitrary cut."),
      ], { source: `${W} Part 3` }),
  ]);

// ===== c08 · mAP and the IoU threshold =====
const THR = ["0.50", "0.55", "0.60", "0.65", "0.70", "0.75", "0.80", "0.85", "0.90", "0.95"];
const thrChips = THR.map((t, i) => chip(`t${i}`, t, 62 + i * 97, 300, { w: 88 }));
const verdicts = THR.map((t, i) => label(`v${i}`, 0.62 >= Number(t) ? "TP" : "FP", 62 + i * 97, 370, { tone: 0.62 >= Number(t) ? "reason" : "trap", hidden: true }));
C("c08", "mAP and the IoU threshold",
  "Mid-sem Q10: mAP@0.5:0.95 is lower than mAP@0.5, because the stricter IoU thresholds turn loosely placed boxes from TP into FP.",
  [
    S("c08-why", "why", "Many classes, one number",
      st(box("p", "person", 200, 220, { w: 160 }), box("c", "car", 500, 220, { w: 160 }), box("d", "dog", 800, 220, { w: 160 }),
        label("ap", "one AP each", 500, 330, { tone: "look", hidden: true }), label("q", "how do we compare two models?", 500, 430, { hidden: true })),
      [
        R("A street-scene model looks for people, cars and dogs. The sweep gives ==one AP for each class==.", [appear("ap")]),
        R("Comparing two models class by class is clumsy. ++We want one headline number++ for the whole model. And we must also decide how strict the overlap test is.", [appear("q")]),
      ], { source: `${W} Part 3` }),
    S("c08-build1", "build", "Build it: average over classes",
      tb("classes", { reason: "mean of the APs = ?" }),
      [
        R("Our person class had AP 0.69 from the sweep. Suppose the car class gives 0.51.", [tone("look", cell("person", "AP"), cell("car", "AP"))]),
        R("Average them: (0.69 + 0.51) ÷ 2 = 0.60. With more classes you add every AP and divide by the number of classes. ++Each class counts equally++, rare or common.", [set(cell("mean", "AP"), "0.60"), set("reason", "(0.69 + 0.51) ÷ 2 = 0.60"), tone("reason", cell("mean", "AP"))]),
      ], { source: `${W} Part 3 (new example)` }),
    S("c08-build2", "build", "Build it: one box at ten strictness levels",
      st(code("box", "a box with IoU 0.62", 500, 120), thrChips, verdicts, code("n", "TP at 3 levels, FP at 7", 500, 480, { tone: "look", hidden: true })),
      [
        R("Take one box whose IoU with its ground truth is 0.62. At an IoU threshold of 0.5 it passes: a TP.", [appear("v0")]),
        R("At 0.55 and 0.60 it still passes. From 0.65 upward it fails, and becomes an FP.", [appear("v1", "v2", "v3", "v4", "v5", "v6", "v7", "v8", "v9")]),
        R("Average the scores over all ten thresholds and this box helps at only 3 of them. ++Loose boxes are punished; only tight boxes score at every level++.", [appear("n")]),
      ], { source: `${W} Part 3; Reflect 3.1` }),
    S("c08-name", "name", "Name it: mAP, mAP@0.5 and COCO",
      st(code("m", "mAP = mean of AP over classes", 500, 120), code("m5", "mAP@0.5: TP decided at IoU 0.5", 500, 230, H),
        code("m95", "mAP@0.5:0.95: averaged over 0.50 … 0.95", 500, 340, H), code("lo", "mAP@0.5:0.95 ≤ mAP@0.5", 500, 450, { tone: "look", hidden: true })),
      [
        R("The average over classes is **mAP**, mean average precision: the standard number for box-drawing models. Always say which IoU threshold it used.", [appear("m5")]),
        R("mAP@0.5:0.95 averages over ten thresholds from 0.50 to 0.95. It is the stricter standard of **COCO**, Common Objects in Context, a famous benchmark dataset. It is ==never higher than mAP@0.5==.", [appear("m95", "lo")], YR("threshold sakht, mAP neeche.")),
      ], { source: `${W} Part 3; key terms` }),
    S("c08-watch", "watchout", "Watch out: more thresholds is not 'higher'",
      st(code("t", "averages more → higher ✗", 500, 120, { tone: "trap" }), code("r", "stricter → TP become FP → lower ✓", 500, 220, { tone: "reason", hidden: true }),
        code("gap", "0.72 @0.5 vs 0.41 @0.5:0.95", 500, 350, H), code("read", "finds objects, boxes not tight", 500, 450, { tone: "look", hidden: true })),
      [
        R("A tempting mid-sem answer: \"mAP@0.5:0.95 averages more thresholds, so it is higher\". !!The extra thresholds are all stricter!!, so they can only turn TPs into FPs.", [appear("r")]),
        R("Read the gap as a diagnosis. A detector with 0.72 at 0.5 but 0.41 at 0.5:0.95 finds the objects, but its boxes are loose. ++Improve the box fit, not the finding++.", [appear("gap", "read")]),
      ], { source: "Mid-sem Q10; L7 MCQ 8, MCQ 12" }),
    S("c08-check", "check", "Check: the mid-sem question",
      st(code("a", "mAP@0.5", 300, 280), code("b", "mAP@0.5:0.95", 700, 280)),
      [R("A real mid-sem question (4 marks). The portal kept its stem and key; the options are rebuilt.")],
      { check: {
        prompt: "How does a detector's mAP@0.5:0.95 compare with its mAP@0.5?",
        options: ["Higher, because it averages over more thresholds", "Equal, because the same boxes are scored", "Lower, because the stricter IoU thresholds also demand tightly aligned boxes", "It cannot be compared, because they use different classes"],
        answer: 2,
        why: "mAP@0.5:0.95 averages mAP over IoU thresholds 0.50 to 0.95. A box with IoU 0.62 is a true positive at 0.5 but a false positive from 0.65 up, so the average can only be lower or equal.",
        wrong: { 0: "The extra thresholds are stricter, so they remove true positives instead of adding them.", 1: "The boxes are the same, but what counts as a true positive changes with the threshold.", 3: "Both versions average over the same classes; only the IoU thresholds differ." },
      }, source: "Mid-sem Q10 (portal stem and key; options rebuilt)" }),
    S("c08-exam", "exam", "Exam: walk through mAP (S5)",
      st(text("a1", "1. Label each box TP or FP: IoU with ground truth ≥ 0.5?", 500, 90, { w: 920 }),
        text("a2", "2. Sweep confidence high → low: precision, recall at each cut.", 500, 180, { w: 920, hidden: true }),
        text("a3", "3. The points form the PR curve; its area = AP (one class).", 500, 270, { w: 920, hidden: true }),
        text("a4", "4. Average AP over classes = mAP.", 500, 360, { w: 920, hidden: true }),
        text("a5", "5. COCO: also average over IoU 0.50 … 0.95.", 500, 450, { w: 920, tone: "reason", hidden: true })),
      [
        R("Self-check S5: \"Walk through how mAP is computed.\" [[Number the chain: IoU, sweep, curve and area, average, COCO]]. Start with the labels."),
        R("Then the sweep and the area.", [appear("a2", "a3")]),
        R("Then the averages. Saying the chain aloud in this order is exactly what the worksheet asks you to memorise.", [appear("a4", "a5")]),
      ], { source: `${W} Self-check S5; L7 MCQ 14` }),
  ]);

// ===== c09 · Dice vs IoU =====
// 1 cell = 10 px. Prediction cols 0-4 (10 cells), ground truth cols 1-6 (12 cells), overlap cols 1-4 (8 cells).
const gD = grid("d", 7, 2, 120, 200, 56, 70, (c) => (c === 0 ? "P" : c <= 4 ? "B" : "G"));
C("c09", "Dice vs IoU for masks",
  "Mid-sem Q9: Dice = 2·IoU/(1 + IoU), so IoU 0.25 → Dice 0.40. Dice ≥ IoU, equal only at 0 and 1.",
  [
    S("c09-why", "why", "Pixels, not boxes",
      st(box("img", "skin photo", 300, 200, { w: 200 }), box("out", "every lesion pixel marked", 700, 200, { w: 330 }),
        label("q", "how good is the marking?", 500, 330, { tone: "look", hidden: true })),
      [
        R("Some tasks mark the exact shape of an object, pixel by pixel. A skin-lesion model colours every pixel it thinks belongs to the lesion."),
        R("A doctor has also coloured the true lesion. ==How well do the two colourings agree?== The overlap idea still works, but medical teams usually report a slightly different score.", [appear("q")]),
      ], { source: `${W} Part 4` }),
    S("c09-build1", "build", "Build it: count shared pixels twice",
      st(gD, label("sc", "1 cell = 10 pixels", 300, 120), code("d", "2 × 80 ÷ (100 + 120)", 760, 330, H), code("dv", "160 ÷ 220 ≈ 0.73", 760, 410, { tone: "look", hidden: true }),
        code("i", "IoU: 80 ÷ 140 ≈ 0.57", 760, 510, { tone: "reason", hidden: true })),
      [
        R("Each cell is 10 pixels. The model marked 100 pixels (P and B cells); the doctor marked 120 (G and B). They share ==80 pixels==, the B cells.", [appear(gD.map((e) => e.id)), tone("reason", ids(gD, (e) => e.text === "B"))]),
        R("New score: count the shared pixels twice, then divide by both totals added: 2 × 80 ÷ (100 + 120) = 160 ÷ 220 ≈ 0.73.", [appear("d", "dv")]),
        R("IoU on the same marks: 80 ÷ (100 + 120 − 80) = 80 ÷ 140 ≈ 0.57. ++Same overlap, but the new score reads higher++.", [appear("i")]),
      ], { source: `${W} Part 4 worked example` }),
    S("c09-name", "name", "Name it: mask and the Dice coefficient",
      st(code("m", "mask = the set of marked pixels", 500, 110), code("d", "Dice = 2·|A ∩ B| ÷ (|A| + |B|)", 500, 220, H),
        code("r", "Dice ≥ IoU, equal only at 0 and 1", 500, 330, { tone: "look", hidden: true }), code("c", "dice = 2*(pred & gt).sum() / (pred.sum() + gt.sum())", 500, 450, { w: 940, hidden: true })),
      [
        R("A set of marked pixels is a **mask**. The score that counts the overlap twice is the **Dice coefficient**, the standard score for masks, especially in medical imaging.", [appear("d")]),
        R("Dice doubles the intersection and never subtracts it below, so ==for the same overlap Dice is never below IoU==. They agree only at 0 and 1.", [appear("r")], YR("Dice hamesha IoU se zyada ya barabar.")),
        R("In code, on boolean masks it is one line, shown on the stage.", [appear("c")]),
      ], { source: `${W} Part 4; in code` }),
    S("c09-name2", "name", "Name it: the IoU-to-Dice formula",
      tb("convert", { reason: "Dice = 2I ÷ (U + I); divide top and bottom by U" }),
      [
        R("Why is there a formula linking them? The two mask sizes added equal the union plus the overlap, because the overlap is counted in both. So Dice = 2I ÷ (U + I). ==Divide top and bottom by U==: Dice = 2·IoU ÷ (1 + IoU)."),
        R("IoU 1/3 gives (2/3) ÷ (4/3) = 0.50. IoU 0.50 gives 1 ÷ 1.5 ≈ 0.67.", [set(cell("IoU 1/3", "Dice = 2·IoU/(1+IoU)"), "0.50"), set(cell("IoU 0.50", "Dice = 2·IoU/(1+IoU)"), "0.67")]),
        R("Practice P3's IoU of 0.52 gives about 0.69. IoU 1 gives 1: ++perfect masks agree on both scores++.", [set(cell("IoU 0.52", "Dice = 2·IoU/(1+IoU)"), "0.69"), set(cell("IoU 1", "Dice = 2·IoU/(1+IoU)"), "1.00")]),
      ], { source: `${W} Part 4; Practice P3` }),
    S("c09-watch", "watchout", "Watch out: Dice is not 2 × IoU",
      st(code("t", "Dice = 2 × IoU ✗", 500, 150, { tone: "trap" }), code("x", "IoU 0.6 → 1.2 > 1 ?!", 500, 260, { tone: "trap", hidden: true }),
        code("r", "Dice = 2·IoU ÷ (1 + IoU) ✓", 500, 380, { tone: "reason", hidden: true })),
      [
        R("The fast but wrong move: !!just doubling the IoU!!. Test it on IoU 0.6: doubling gives 1.2, but no overlap score can be above 1.", [appear("x")]),
        R("Keep the denominator: 2·IoU ÷ (1 + IoU). Sanity check: the answer must lie between the IoU and 1, never outside.", [appear("r")]),
      ], { source: "Mid-sem Q9; L7 Part 4" }),
    S("c09-check", "check", "Check: the mid-sem question",
      st(code("g", "IoU = 0.25", 500, 280, { tone: "look" })),
      [R("A real mid-sem question (4 marks). The portal kept its stem and key; the options are rebuilt.")],
      { check: {
        prompt: "A segmentation mask has IoU = 0.25 with the ground truth. What is its Dice score?",
        options: ["0.25", "0.50", "0.40", "0.125"],
        answer: 2,
        why: "Dice = 2·IoU ÷ (1 + IoU) = 0.50 ÷ 1.25 = 0.40. It lies between the IoU (0.25) and 1, as every Dice value must, because Dice counts the shared pixels twice and never subtracts them.",
        wrong: { 0: "Dice equals IoU only at 0 and 1; in between it is higher.", 1: "Doubling the IoU forgets the (1 + IoU) underneath.", 3: "Halving goes the wrong way: Dice is larger than IoU." },
      }, source: "Mid-sem Q9 (portal stem and key; options rebuilt)" }),
    S("c09-exam", "exam", "Exam: Dice vs IoU (S6)",
      st(text("a1", "Dice = 2·|A ∩ B| / (|A| + |B|).", 500, 110, { w: 900 }),
        text("a2", "Same overlap: Dice ≥ IoU, equal only at 0 and 1.", 500, 210, { w: 900, hidden: true }),
        text("a3", "200 & 150 pixels, overlap 120: Dice ≈ 0.69, IoU ≈ 0.52.", 500, 310, { w: 900, hidden: true }),
        text("a4", "Medical teams prefer Dice: kinder to small lesions.", 500, 410, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S6 and Reflect 4.1. [[Formula, relation to IoU, a numbers example, why medicine prefers Dice]]."),
        R("The relation and the worksheet's P3 numbers: 240 ÷ 350 ≈ 0.69 and 120 ÷ 230 ≈ 0.52.", [appear("a2", "a3")]),
        R("Last, the reason: Dice reads higher, is more forgiving on small masks, and is the medical convention.", [appear("a4")]),
      ], { source: `${W} Self-check S6; Practice P3; Reflect 4.1` }),
  ]);

// ===== c10 · ROC-AUC =====
C("c10", "ROC-AUC: the threshold-free number",
  "ROC-AUC = chance a random positive outranks a random negative; use it before a threshold is fixed, then report P, R, F1 at the chosen threshold.",
  [
    S("c10-why", "why", "No cut chosen yet",
      st(code("s", "scores: 0.9 · 0.7 · 0.6 · 0.2", 500, 180), label("q", "the alarm cut is not decided yet", 500, 290, { tone: "look" }),
        label("need", "is the ordering any good?", 500, 390, { tone: "reason", hidden: true })),
      [
        R("A classifier gives every scan a score. The hospital has ==not yet decided the cut== above which it raises an alarm. Precision, recall and F1 all need that cut."),
        R("Still, we can ask a fair question right now: does the model give real cancers higher scores than healthy scans? ++Good ordering is what every later cut relies on++.", [appear("need")]),
      ], { source: `${W} Part 4 (key insight)` }),
    S("c10-build", "build", "Build it: count the pairs",
      st(chip("p1", "+ 0.9", 160, 140), chip("p2", "+ 0.6", 160, 240), chip("n1", "− 0.7", 160, 380), chip("n2", "− 0.2", 160, 480),
        code("a", "0.9 > 0.7 ✓", 560, 130, H), code("b", "0.9 > 0.2 ✓", 560, 220, H), code("c", "0.6 > 0.7 ✗", 560, 310, { tone: "trap", hidden: true }),
        code("d", "0.6 > 0.2 ✓", 560, 400, H), code("tot", "3 of 4 pairs = 0.75", 560, 510, { tone: "look", hidden: true })),
      [
        R("Two real cancers (+) scored 0.9 and 0.6. Two healthy scans (−) scored 0.7 and 0.2. Pair every cancer with every healthy scan: 2 × 2 = 4 pairs."),
        R("Is the cancer scored higher? 0.9 beats 0.7 and 0.2. Then 0.6 loses to 0.7, but beats 0.2.", [appear("a", "b", "c", "d")]),
        R("The cancer wins in 3 of 4 pairs: 0.75. ++A perfect ranker scores 1; a coin flip scores about 0.5++. No cut was needed.", [appear("tot")]),
      ], { source: `${W} Part 4 (new example)` }),
    S("c10-name", "name", "Name it: ROC curve and ROC-AUC",
      st(code("roc", "ROC curve: TP rate vs FP rate, all cuts", 500, 140), code("rates", "TP rate = recall · FP rate = FP ÷ (FP + TN)", 500, 250, { w: 860, hidden: true }),
        code("auc", "ROC-AUC = P(+ scored above −)", 500, 370, H), code("ex", "our pairs: 0.75", 500, 470, { tone: "look", hidden: true })),
      [
        R("Sweep the cut and plot the true-positive rate (recall) against the false-positive rate, FP ÷ (FP + TN). That is the **ROC curve**, the receiver operating characteristic curve.", [appear("rates")]),
        R("The area under it is **ROC-AUC**, AUC meaning area under the curve. It equals ==the chance that a random positive is scored above a random negative==: our pair count, 0.75.", [appear("auc", "ex")], YR("AUC = positive ko negative se upar rakhne ka chance.")),
      ], { source: `${W} Part 4; key terms` }),
    S("c10-watch", "watchout", "Watch out: ROC-AUC ignores your cut",
      st(code("pro", "before a cut: ROC-AUC ✓", 500, 160, { tone: "reason" }), code("con", "after a cut: P, R, F1 at that cut ✓", 500, 280, { tone: "reason", hidden: true }),
        code("t", "ROC-AUC as the final operating score ✗", 500, 400, { tone: "trap", hidden: true })),
      [
        R("ROC-AUC is the odd one out in the worksheet's table: it is threshold-free. That is its strength ==before you have chosen a cut==.", [appear("con")]),
        R("It is also its weakness. !!It says nothing about the cut you finally use!!. Once the hospital fixes the cut, report precision, recall and F1 at that point.", [appear("t")]),
      ], { source: `${W} Self-check S7; Part 4 Reflect 2` }),
    S("c10-check", "check", "Check: when is ROC-AUC the better number?",
      st(code("a", "ROC-AUC", 300, 280), code("b", "F1", 700, 280)),
      [R("A worksheet question. Think about what each number needs before it can be computed.")],
      { check: {
        prompt: "ROC-AUC is described as 'threshold-free.' In what situation is ROC-AUC more informative than F1?",
        options: ["When the classes are perfectly balanced", "When you have not yet committed to an operating threshold and want to evaluate ranking quality across all thresholds", "When you need to know the exact number of false alarms at deployment", "When the task is segmentation"],
        answer: 1,
        why: "F1 is computed at one chosen threshold. ROC-AUC summarises the whole sweep: the chance a random positive is scored above a random negative. So it is the better number before a threshold is fixed.",
        wrong: { 0: "Balance is not the point: both numbers can be computed on balanced data. The difference is whether a threshold exists yet.", 2: "Exact false alarms at deployment depend on the chosen threshold, which ROC-AUC deliberately ignores.", 3: "Segmentation masks are scored with Dice or IoU." },
      }, source: "L7 worksheet MCQ 11" }),
    S("c10-exam", "exam", "Exam line: ROC-AUC vs F1 (S7)",
      st(code("e1", "ROC-AUC: threshold-free ranking", 500, 170), code("e2", "F1: at the chosen threshold", 500, 290, H)),
      [
        R("Self-check S7 asks when to report ROC-AUC instead of the F1 score. Say: before an operating threshold is fixed.", [appear("e2")]),
        R("[[Define it as the chance a random positive outranks a random negative, then add its weakness: it ignores the operating point]]. Two sentences are enough."),
      ], { source: `${W} Self-check S7` }),
  ]);

// ===== c11 · Choosing the metric =====
const D = ["balanced classes", "imbalanced classes", "miss is costly", "false alarm costly", "detector", "segmentation", "no threshold yet"];
const dCells = (h) => [h, cell(h, "report"), cell(h, "because")];
const mbins = [
  box("mA", "mAP @ stated IoU", 200, 140, { w: 260 }), box("mD", "Dice", 500, 140, { w: 160 }), box("mR", "recall, then F1", 800, 140, { w: 240 }),
  slot("sA", "", 200, 260, { w: 280 }), slot("sD", "", 500, 260, { w: 280 }), slot("sR", "", 800, 260, { w: 280 }),
];
C("c11", "Choosing the metric for the task",
  "Scenario MCQs: detection → mAP at a stated IoU; segmentation → Dice; imbalanced → precision, recall, F1; costly miss → recall; costly false alarm → precision; no threshold → ROC-AUC.",
  [
    S("c11-why", "why", "No metric fits every task",
      st(code("a", "shelf products in photos", 500, 140), code("b", "skin-lesion outlines", 500, 240), code("c", "rare defects on a line", 500, 340),
        label("q", "one metric for all three?", 500, 450, { tone: "look", hidden: true })),
      [
        R("Three teams, three tasks: finding products on a shelf, outlining skin lesions, and spotting rare defects. Each one asks you: ==how do we know our model is good?=="),
        R("There is no universal answer. ++The task and the costlier error choose the metric++, and in an interview the marks are for the reason you give, not just the name.", [appear("q")]),
      ], { source: `${W} Part 4 (key insight)` }),
    S("c11-build1", "build", "Build it: the DECIDE table, row by row",
      tb("decide", { hidden: D.slice(1).flatMap(dCells) }),
      [
        R("Balanced classes: accuracy is honest, add F1. Imbalanced classes: precision, recall and F1, because accuracy hides the rare errors.", [appear(dCells(D[1]))]),
        R("A costly miss: recall. A costly false alarm: precision. These two rows are ==the mid-sem's favourite==.", [appear(dCells(D[2]), dCells(D[3]))]),
        R("A box-drawing model: mAP at a stated IoU. Masks: Dice or IoU. No cut chosen yet: ROC-AUC. ++Every row pairs the task with its reason++.", [appear(dCells(D[4]), dCells(D[5]), dCells(D[6]))]),
      ], { source: `${W} DECIDE table; Part 4 table` }),
    S("c11-build2", "build", "Build it: Practice P4, three tasks",
      st(mbins, chip("k1", "shelf detector", 160, 470), chip("k2", "lesion masks", 500, 470), chip("k3", "rare defects", 840, 470)),
      [
        R("The shelf detector draws boxes and ranks them by confidence: mAP at a stated IoU.", [fly("k1", "sA")]),
        R("The lesion model marks pixels, and doctors prefer the kinder score on small lesions: Dice.", [fly("k2", "sD")]),
        R("The defect classifier is imbalanced, and ==a shipped defect forces the company to call back products==: recall first, then precision and F1. ++Say the reason with every choice++.", [fly("k3", "sR")]),
      ], { source: `${W} Practice P4` }),
    S("c11-name", "name", "Name it: the metrics in code",
      st(code("c1", "precision_recall_fscore_support(y_true, y_pred)", 500, 110, { w: 940 }), code("c2", "confusion_matrix(y_true, y_pred)", 500, 210, H),
        code("c3", "torchvision.ops.box_iou(a, b)", 500, 310, H), code("c4", "torchmetrics MeanAveragePrecision", 500, 410, H), code("c5", "torchmetrics Dice · JaccardIndex", 500, 510, H)),
      [
        R("In code you rarely hand-roll these. scikit-learn gives precision, recall and F1 in one call, or the confusion matrix itself.", [appear("c2")]),
        R("Box overlap comes from torchvision's `box_iou`. mAP comes from torchmetrics or pycocotools: ==nobody hand-rolls mAP==. Masks use torchmetrics `Dice`, and `JaccardIndex`, which is IoU under another name.", [appear("c3", "c4", "c5")], YR("formula haath se, code library se.")),
      ], { source: `${W} In code` }),
    S("c11-watch", "watchout", "Watch out: always name the settings",
      st(code("t1", "\"mAP is 0.6\" ✗", 300, 170, { tone: "trap" }), code("r1", "\"mAP@0.5 is 0.6\" ✓", 700, 170, { tone: "reason", hidden: true }),
        code("t2", "\"overlap 0.7\" ✗", 300, 330, { tone: "trap", hidden: true }), code("r2", "\"Dice 0.7\" ✓", 700, 330, { tone: "reason", hidden: true })),
      [
        R("A bare \"mAP is 0.6\" is half an answer. !!Always state the IoU threshold!!, because the same model can score 0.72 at 0.5 and 0.41 at 0.5:0.95.", [appear("r1")]),
        R("For masks, say which score you report: Dice and IoU differ on the same overlap. And never accept accuracy until you know the class balance.", [appear("t2", "r2")]),
      ], { source: `${W} DECIDE table (watch-out column)` }),
    S("c11-check", "check", "Check: two teams, two metrics",
      st(chip("a", "shelf detector", 300, 280), chip("b", "lesion masks", 700, 280)),
      [R("A worksheet question on the DECIDE table. Match each task to its metric.")],
      { check: {
        prompt: "A retail shelf-product detector and a skin-lesion segmentation model are both being evaluated. Which pair of metrics should each team report?",
        options: ["Detector: accuracy; segmentation: F1", "Detector: mAP at a stated IoU; segmentation: Dice", "Detector: Dice; segmentation: mAP", "Both: ROC-AUC, because it is threshold-free"],
        answer: 1,
        why: "A detector needs a score that combines box overlap with confidence ranking: mAP at a stated IoU threshold. A segmentation model needs pixel-mask overlap: Dice, which medical teams favour.",
        wrong: { 0: "Accuracy has no clear meaning for boxes that are right by degree, and F1 ignores mask overlap.", 2: "This swaps the two: Dice scores masks and mAP scores ranked boxes.", 3: "ROC-AUC ranks a classifier's scores; it measures neither box overlap nor mask overlap." },
      }, source: "L7 worksheet MCQ 15" }),
    S("c11-exam", "exam", "Exam line: justify the metric",
      st(code("e1", "task → costly error → metric → reason", 500, 180), code("e2", "\"imbalanced, miss ships a bad part → recall, F1\"", 500, 310, { w: 920, hidden: true })),
      [
        R("Answer every \"which metric\" question in one chain: name the task, name the costlier error, name the metric, give the reason.", [appear("e2")]),
        R("[[Model line: imbalanced defect data, and a miss ships a bad part, so I report recall and F1, not accuracy]]. That one sentence is the interview move the worksheet teaches."),
      ], { source: `${W} Part 4 (key insight)` }),
  ]);

// ===== c12 · Recap and exam card =====
C("c12", "Recap and the exam card",
  "Mid-sem Q2 (precision), Q9 (Dice 0.40), Q10 (mAP@0.5:0.95 lower); numericals on P/R/F1, IoU, Dice; written S1–S7.",
  [
    S("c12-recap1", "recap", "Recap: classification metrics",
      st(code("r1", "accuracy lies on imbalance (99%, 0 caught)", 500, 90, { w: 900 }), code("r2", "P = TP/(TP+FP) · R = TP/(TP+FN)", 500, 190),
        code("r3", "F1 = 2PR/(P+R): 0.33 · 0.82", 500, 290), code("r4", "specificity = TN/(TN+FP)", 500, 390), code("r5", "costly miss → R · costly alarm → P", 500, 490)),
      [R("Accuracy is honest only on balanced classes: the lazy model scored 99% and caught no cancer. The confusion matrix splits errors into false alarms and misses. Precision punishes false alarms, recall punishes misses, and F1, their harmonic mean, is low if either is low. Specificity reads the negatives. Pick the metric whose error costs more.")]),
    S("c12-recap2", "recap", "Recap: boxes, masks, rankings, and your PDFs",
      st(code("r1", "IoU = I/(A+B−I), TP at ≥ 0.5", 500, 90), code("r2", "sweep → PR curve → AP → mAP", 500, 190),
        code("r3", "mAP@0.5:0.95 ≤ mAP@0.5", 500, 290), code("r4", "Dice = 2·IoU/(1+IoU) ≥ IoU", 500, 390), code("r5", "ROC-AUC: threshold-free", 500, 490)),
      [R("IoU scores box overlap; at 0.5 a box becomes a TP. Sweeping the confidence gives the PR curve, its area is AP, and the class average is mAP, which drops at stricter IoU. Dice scores masks and is never below IoU. ROC-AUC ranks before any cut. Later blocks reuse all of this: detectors by mAP, trackers by their own scores, masks by Dice. The finish screen links the Practice Bank, the Coding Guide and the Syllabus & Exam Guide PDFs.")]),
    S("c12-exam", "exam", "Exam card: what the paper asks from L7",
      st(code("x1", "MCQ: false alarms costly → precision", 500, 90), code("x2", "MCQ: IoU 0.25 → Dice 0.40", 500, 190, H),
        code("x3", "MCQ: mAP@0.5:0.95 is lower", 500, 290, H), code("x4", "numericals: P/R/F1, IoU, Dice", 500, 390, H), code("x5", "written: S1–S7 short answers", 500, 490, H)),
      [
        R("[[Three mid-sem questions came from this block, and Contest 1 reused all three word for word]]: precision for costly false alarms, Dice from IoU, and the stricter mAP.", [appear("x2", "x3")]),
        R("Expect numericals with the worksheet's numbers: 8/38, 45/60, 8/24, 160/220. Draw the table or the grid, write the formula, then the verdict.", [appear("x4")]),
        R("For written answers, use the Self-check model answers: definition, how it works, an example, then the trade-off. The Practice Bank PDF has every pattern.", [appear("x5")]),
      ], { source: "Mid-sem Q2, Q9, Q10; Contest 1; Worksheet L7 Self-check" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "accuracy": "Fraction of predictions that are correct: (TP + TN) ÷ total. Misleading on imbalanced data.",
  "class imbalance": "One class vastly outnumbers another (990 healthy vs 10 cancer), so accuracy rewards a lazy majority guesser.",
  "confusion matrix": "The 2×2 table of TP, FP, FN, TN counts: rows = what the model said, columns = the truth.",
  "TP": "True positive: predicted positive and really positive (a catch).",
  "FP": "False positive: predicted positive but really negative (a false alarm).",
  "FN": "False negative: predicted negative but really positive (a miss).",
  "TN": "True negative: predicted negative and really negative (correctly cleared).",
  "precision": "TP ÷ (TP + FP): of what you flagged positive, how much was right. Punishes false alarms.",
  "recall": "Sensitivity, TP ÷ (TP + FN): of the real positives, how many you caught. Punishes misses.",
  "F1 score": "2·P·R ÷ (P + R), the harmonic mean of precision and recall; low if either is low.",
  "harmonic mean": "A mean pulled toward the smaller value; why F1 is low if precision or recall is low.",
  "specificity": "TN ÷ (TN + FP): of the real negatives, how many were correctly cleared.",
  "ground truth": "The correct answer drawn by a person: the real box or the real mask.",
  "IoU": "Intersection over union: shared area ÷ area covered by either box. 1 = perfect, 0 = no overlap.",
  "IoU threshold": "The IoU cutoff (by convention 0.5) at or above which a predicted box counts as a TP.",
  "confidence score": "A model's certainty for one box; swept from high to low to build the PR curve.",
  "PR curve": "Precision-recall curve: precision against recall as the confidence cut sweeps from high to low.",
  "AP": "Average precision: the area under the PR curve, for one class.",
  "mAP": "Mean average precision: AP averaged over all classes; always stated with its IoU threshold.",
  "COCO": "Common Objects in Context, a benchmark dataset; its mAP@0.5:0.95 averages over IoU 0.50 to 0.95.",
  "mask": "The set of pixels a model (or a person) marks as belonging to an object.",
  "Dice coefficient": "2·|A ∩ B| ÷ (|A| + |B|) for masks; = 2·IoU ÷ (1 + IoU), never below IoU. Favoured in medical imaging.",
  "ROC curve": "Receiver operating characteristic curve: true-positive rate against false-positive rate as the threshold sweeps.",
  "ROC-AUC": "Area under the ROC curve: the chance a random positive is scored above a random negative. Threshold-free.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L7 · Measuring whether it works", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
