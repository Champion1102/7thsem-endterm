// Generates walk.json for Computer Vision block 05, L5 · Watching a model learn
// (walkthrough v2, research/walkthrough-v2/spec.md §7; research/cv/walk-brief.md).
// Edit this file, then run:  node lessons/cv-05-training/build_walk.mjs
// and check with:            node lessons/cv-05-training/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content: sources/cv/worksheet-notes/L5.md (worksheet L5),
// sources/cv/portal/CV_portal_questions.md (Mid-sem Q8, Q14, Q19), cv_lecture_5_mcqs.csv, and the
// instructor's coding program 9 (the training loop).

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), slot = E("slot"), char = E("char");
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
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });
const fly = (id, to) => ({ do: "fly", id, to });
const YR = (s) => "Yaad rakho: " + s;

// ---------- tables ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;

const STEPROWS = ["pred = w · x", "error = pred − y", "loss = error²", "gradient = 2 · error · x", "w − lr · gradient", "new pred"];
T("step", ["w2 x3 y10 lr0.01", "w1 x2 y8 lr0.1"], STEPROWS.map((h) => [h, "–", "–"]), { corner: "move" });
T("gap", ["train acc", "val acc", "gap"], [
  ["epoch 5", "70", "68", "–"],
  ["epoch 15", "88", "80", "–"],
  ["epoch 30", "98", "79", "–"],
], { corner: "P3" });
T("sig", ["diagnosis", "action"], [
  ["→ NaN fast", "LR too high", "lower LR, clip"],
  ["flat at ln(K)", "LR low / bad data", "raise LR, check data"],
  ["gap widening", "overfitting", "see next concept"],
  ["both falling", "healthy", "keep going"],
  ["val peaked", "trained too long", "keep peak weights"],
], { corner: "symptom" });
T("reg", ["what it does", "reach for it when"], [
  ["augmentation", "random flip/crop/colour", "small data; most tasks"],
  ["dropout", "zero random neurons", "big dense head"],
  ["weight decay", "penalise big weights", "almost always"],
  ["early stopping", "keep best val epoch", "val rises, train falls"],
], { corner: "regularizer" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "Worksheet L5";

// ===== c01 · The training loop =====
C("c01", "The training loop: four moves",
  "Forward → loss → backward (backpropagation gives the gradient) → update (w − lr · gradient). One pass over all images is an epoch.",
  [
    S("c01-why", "why", "Nobody sets a million kernels by hand",
      st(box("l1", "L1: you chose 9 numbers", 250, 250), box("cnn", "CNN: millions of numbers", 750, 250), label("q", "who sets them?", 750, 340, { tone: "look" })),
      [
        R("In L1 you set the Gaussian kernel yourself: nine fixed numbers. A CNN (convolutional neural network) has millions of such kernel numbers, its weights.", [arrow("l1", "cnn")]),
        R("Nobody can choose millions of numbers by hand. ==The network must discover them itself==, from labelled images. This block shows how, and how to tell from two curves whether it is working."),
      ], { source: `${W} Part 1 hook` }),
    S("c01-pic", "picture", "Picture it: walking downhill in fog",
      st(box("hill", "foggy hillside", 300, 250), box("val", "valley = few mistakes", 720, 250), code("t", "feel the slope · take a step", 500, 420, H)),
      [
        R("You are on a hillside in thick fog and want to reach the valley. You cannot see it. But you can feel which way the ground slopes under your feet.", [arrow("hill", "val")]),
        R("So you take a small step downhill, feel again, and repeat. ==The slope gives the direction; your stride is the step size==. Too long a stride and you leap over the valley.", [appear("t")]),
      ], { source: "new analogy" }),
    S("c01-build", "build", "One turn of the loop",
      st(box("a", "1 · predict", 250, 140), box("b", "2 · how wrong?", 750, 140), box("c", "3 · which way?", 750, 440), box("d", "4 · small step", 250, 440),
        code("ep", "all images once = 1 pass", 500, 290, { tone: "look", hidden: true })),
      [
        R("Move 1: run an image through the current filters and get a prediction, say \"70% cat\".", [mark("a")]),
        R("Move 2: compare with the true label and turn the error into one number: how wrong was it?", [arrow("a", "b")]),
        R("Move 3: work out, for every weight, which direction of change would make that number smaller.", [arrow("b", "c")]),
        R("Move 4: nudge every weight a small step in that direction, then go back to move 1 with the next images. ==One pass over all the images== is followed by many more.", [arrow("c", "d"), arrow("d", "a"), appear("ep")]),
      ], { source: `${W} Part 1` }),
    S("c01-name1", "name", "Name it: forward pass, loss, gradient, backpropagation",
      st(code("n1", "1 forward pass → prediction", 500, 100), code("n2", "2 loss → how wrong", 500, 210), code("n3", "3 backward → gradient", 500, 320), code("n4", "4 update", 500, 430)),
      [
        R("Move 1 is the **forward pass**. The number from move 2 is the **loss**: bigger means more wrong, and training drives it down."),
        R("The direction from move 3 is the **gradient**: for each weight, which way and how strongly to change it. The algorithm that computes it for every weight is **backpropagation**, the backward pass.", [], YR("Forward → Loss → Backward → Update. Yehi order, hamesha.")),
      ], { source: `${W} Key terms` }),
    S("c01-name2", "name", "Name it: learning rate, epoch, batch, optimizer",
      st(code("n1", "w_new = w − lr · gradient", 500, 120), code("n2", "epoch = one pass over all images", 500, 240, H), code("n3", "batch = images processed together", 500, 350, H), code("n4", "optimizer = Adam, …", 500, 460, H)),
      [
        R("Move 4's step size is the **learning rate** (LR): w_new = w − lr · gradient. One full pass over all training images is an **epoch**.", [appear("n2")]),
        R("A small group of images handled in one forward and backward step is a **batch**. The rule that applies the update is the **optimizer**; Adam is the usual choice.", [appear("n3", "n4")]),
      ], { source: `${W} Key terms` }),
    S("c01-watch", "watchout", "Watch out: the order and the reason for many steps",
      st(code("w1", "Forward, Backward, Loss, Update ✗", 500, 110, { tone: "trap" }), code("w2", "Forward, Loss, Backward, Update ✓", 500, 220, { tone: "reason" }),
        code("w3", "9 weights in a 3×3 kernel: same rule each", 500, 370, H)),
      [
        R("A worksheet option swaps two moves. !!Backward cannot come before the loss!!: there is nothing yet to take the gradient of. A real 3×3 kernel has 9 weights; each gets its own gradient and the same update rule.", [appear("w3")]),
        R("Why many small steps instead of one big one? ++The gradient is only right near the current weights++, like the slope under your feet. A huge step overshoots, so we take small steps and re-measure."),
      ], { source: `${W} Reflect 1-1, 1-2; MCQ 5.1` }),
    S("c01-check", "check", "Check: the order",
      st(box("a", "?", 300, 280), box("b", "?", 450, 280), box("c", "?", 600, 280), box("d", "?", 750, 280)),
      [R("A worksheet MCQ on the four moves of one training step.")],
      { check: {
        prompt: "In one CNN training step, what is the correct order of the four moves?",
        options: ["Backward, Forward, Loss, Update", "Forward, Backward, Loss, Update", "Loss, Forward, Update, Backward", "Forward, Loss, Backward, Update"],
        answer: 3,
        why: "You must predict (forward) before you can measure the error (loss); backpropagation (backward) needs that loss to compute the gradient; the update uses the gradient to change the weights.",
        wrong: { 0: "Backward needs a loss, which needs a prediction, so it cannot be first.", 1: "Backward needs the loss value, so the loss must come before it.", 2: "The loss needs a prediction first, and the update needs a gradient from backward." },
      }, source: "L5 worksheet MCQ 1" }),
    S("c01-exam", "exam", "Exam line: four moves, in words and in code",
      st(code("e1", "pred = model(images)", 500, 100), code("e2", "loss = criterion(pred, labels)", 500, 200, H), code("e3", "loss.backward()", 500, 300, H), code("e4", "optimizer.step()", 500, 400, H)),
      [
        R("[[Self-check S1: name the four moves in order, forward, loss, backward, update, with one line of meaning each]].", [appear("e2")]),
        R("The worksheet's code lines map one to one: `model(images)` is the forward pass, `criterion` measures the loss, `loss.backward()` runs backpropagation, `optimizer.step()` updates. The training loop near the end of this walk adds one more line.", [appear("e3", "e4")]),
      ], { source: `${W} S1, In code` }),
  ]);

// ===== c02 · One gradient step by hand =====
const colA = "w2 x3 y10 lr0.01", colB = "w1 x2 y8 lr0.1";
const A = ["6", "−4", "16", "−24", "2 + 0.24 = 2.24", "6.72"];
const B = ["2", "−6", "36", "−24", "1 + 2.4 = 3.4", "6.8"];
C("c02", "One gradient step by hand",
  "Mid-sem Q14: pred = wx, gradient = 2(pred − y)x, w_new = w − lr · gradient. w = 0.5, x = 4, y = 6, lr = 0.01 → gradient −32 → 0.82.",
  [
    S("c02-why", "why", "How big a nudge, and which way?",
      st(code("f1", "pred = w · x", 500, 110), code("f2", "loss = (pred − y)²", 500, 210), code("f3", "gradient = 2 · (pred − y) · x", 500, 310), code("f4", "w_new = w − lr · gradient", 500, 410)),
      [
        R("The paper turns the loop into a 4-mark numerical. Shrink the network to one weight w, a 1×1 filter. Its prediction is w times the input pixel x, and y is the target."),
        R("The loss is the squared error. Calculus gives its gradient, 2 · (pred − y) · x, and the update subtracts lr times that. ==Four lines, always in this order==."),
      ], { source: `${W} Part 1 formulas` }),
    S("c02-build1", "build", "The worksheet's step: w = 2, x = 3, y = 10, lr = 0.01",
      tb("step", { hidden: [...STEPROWS.map((r) => cell(r, colB)), `col:${colB}`] }),
      [
        R("Forward: pred = 2 · 3 = 6. The error is 6 − 10 = −4, and the loss is (−4)² = 16.", [set(cell(STEPROWS[0], colA), A[0]), set(cell(STEPROWS[1], colA), A[1]), set(cell(STEPROWS[2], colA), A[2])]),
        R("Backward: gradient = 2 · (−4) · 3 = −24. Negative means \"increasing w lowers the loss\".", [set(cell(STEPROWS[3], colA), A[3])]),
        R("Update: w_new = 2 − 0.01 · (−24). ==Minus a negative is plus==: 2 + 0.24 = 2.24.", [set(cell(STEPROWS[4], colA), A[4])]),
        R("Check: the new prediction is 2.24 · 3 = 6.72, ++closer to 10 than 6 was++. The filter learned.", [set(cell(STEPROWS[5], colA), A[5]), tone("reason", cell(STEPROWS[5], colA))]),
      ], { source: `${W} Part 1 worked example` }),
    S("c02-build2", "build", "Practice P1: w = 1, x = 2, y = 8, lr = 0.1",
      tb("step"),
      [
        R("Your turn, same four lines. Forward: pred = 1 · 2 = 2. Error 2 − 8 = −6; loss 36.", [...STEPROWS.map((r, i) => set(cell(r, colA), A[i])), set(cell(STEPROWS[0], colB), B[0]), set(cell(STEPROWS[1], colB), B[1]), set(cell(STEPROWS[2], colB), B[2])]),
        R("Gradient = 2 · (−6) · 2 = −24. Update: 1 − 0.1 · (−24) = 1 + 2.4 = ==3.4==.", [set(cell(STEPROWS[3], colB), B[3]), set(cell(STEPROWS[4], colB), B[4])]),
        R("New prediction 3.4 · 2 = 6.8, closer to 8. Notice ++the bigger learning rate made a bigger jump++ from the same gradient.", [set(cell(STEPROWS[5], colB), B[5])]),
      ], { source: `${W} P1` }),
    S("c02-build3", "build", "Too big, too small",
      st(code("a", "lr 0.01: w 2.24, loss 16 → 10.76", 500, 110), code("b", "lr 0.2: w 6.8, loss 16 → 108.16", 500, 230, { tone: "trap", hidden: true }),
        code("c", "lr 0.0001: w 2.0024, loss 16 → 15.94", 500, 350, H), label("d", "the step size decides", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Same start, w = 2, x = 3, y = 10, three step sizes. With 0.01 the loss falls from 16 to 10.76. Good."),
        R("With 0.2 the step is 0.2 · 24 = 4.8, so w jumps to 6.8 and the prediction to 20.4. ==It overshot the target by miles==: the loss explodes to 108.16.", [appear("b")]),
        R("With 0.0001 w barely moves to 2.0024 and the loss hardly changes. Too small means crawling. ++The gradient gives the direction; the learning rate the size++.", [appear("c", "d")]),
      ], { source: `${W} Part 1 KEY INSIGHT (numbers are a new example)` }),
    S("c02-name", "name", "Name it: gradient descent",
      st(code("n1", "gradient → direction", 500, 140), code("n2", "learning rate → step size", 500, 260), code("n3", "too big: overshoot · too small: crawl", 500, 380, H)),
      [
        R("Repeating \"step against the gradient\" is **gradient descent**: training is gradient descent on the loss. It is how a CNN turns L1's hand-set kernels into learned ones."),
        R("Too big a step overshoots and can blow up; too small barely moves. Every weight of a real network follows this same rule, all at once, every step.", [appear("n3")], YR("gradient negative ho to w badhta hai: minus minus plus.")),
      ], { source: `${W} Part 1 KEY INSIGHT` }),
    S("c02-watch", "watchout", "Watch out: three ways to lose the 4 marks",
      st(code("w1", "drop the 2: gradient −16 → 0.66 ✗", 500, 110, { tone: "trap" }), code("w2", "drop the x: gradient −8 → 0.58 ✗", 500, 220, { tone: "trap" }),
        code("w3", "add instead of subtract → 0.18 ✗", 500, 330, { tone: "trap" }), label("w4", "write all four lines", 500, 450, { tone: "reason" })),
      [
        R("Each mid-sem distractor comes from one slip on the same question: !!forgetting the 2!!, forgetting the x, or flipping the sign of the step."),
        R("The cure is to ++write all four lines every time++: pred, error, gradient, update. The step costs ten seconds and keeps the sign right. If the prediction was too low, the new weight must be bigger."),
      ], { source: "Mid-sem Q14 distractors" }),
    S("c02-check", "check", "Check: the mid-sem step",
      st(code("c", "w 0.5 · x 4 · y 6 · lr 0.01", 500, 280)),
      [R("From the mid-sem paper (Q14, 4 marks), reused in Contest 1. Write the four lines.")],
      { check: {
        prompt: "A single weight w = 0.5 sees input x = 4 with target y = 6. Loss = (wx − y)², learning rate 0.01. What is w after one gradient-descent step?",
        options: ["0.18", "0.66", "0.82", "0.50"],
        answer: 2,
        why: "pred = 0.5 · 4 = 2. Gradient = 2 · (2 − 6) · 4 = −32. Update: w = 0.5 − 0.01 · (−32) = 0.5 + 0.32 = 0.82. The prediction was too low, so the weight goes up.",
        wrong: { 0: "0.18 = 0.5 − 0.32: the step went the wrong way. Subtracting a negative gradient raises w.", 1: "0.66 comes from dropping the factor 2 (gradient −16).", 3: "The gradient is not zero (2 is far from 6), so w must change." },
      }, source: "Mid-sem Q14 (also Contest 1)" }),
    S("c02-exam", "exam", "Exam line: the four-line layout",
      st(code("e1", "pred = 0.5 · 4 = 2", 500, 100), code("e2", "gradient = 2 · (2 − 6) · 4 = −32", 500, 210, H), code("e3", "w = 0.5 − 0.01 · (−32) = 0.82", 500, 320, H)),
      [
        R("[[Lay the numerical out as pred, gradient, update, then the check that the new prediction moved toward the target]].", [appear("e2", "e3")]),
        R("Self-check S2: the learning rate controls the step size; far too high and the loss shoots up, often to NaN (not a number), within a few steps. Lower the rate."),
      ], { source: "Mid-sem Q14; S2" }),
  ]);

// ===== c03 · Training vs validation curves =====
C("c03", "Reading training and validation curves",
  "Mid-sem Q8: both models 99% train; 90% val beats 70% val. The train-to-val gap, not the training number, shows generalization.",
  [
    S("c03-why", "why", "Perfect in the lab, useless on the customer's camera",
      st(box("lab", "lab images: 99%", 250, 250), box("cust", "customer camera: ?", 750, 250), label("t", "memorised, or learned?", 500, 400, { tone: "trap" })),
      [
        R("A model can score 99% on the images it learned from simply by memorising them, the way a student can memorise last year's answers.", [arrow("lab", "cust")]),
        R("What matters is how it does on images it has never seen, like those from a customer's camera. ==We need a score on unseen images== while we train, not after we ship."),
      ], { source: `${W} Part 2` }),
    S("c03-build", "build", "Track two scores, epoch by epoch",
      tb("gap"),
      [
        R("Keep some labelled images aside and never train on them. Each epoch, score both sets. Practice P3: at epoch 5, 70 and 68, a gap of 2.", [set(cell("epoch 5", "gap"), "2")]),
        R("At epoch 15: 88 and 80, gap 8. At epoch 30: 98 and 79, gap 19. ==The held-out score peaked at epoch 15 and then slipped==, while the training score kept climbing.", [set(cell("epoch 15", "gap"), "8"), set(cell("epoch 30", "gap"), "19"), tone("look", cell("epoch 15", "val acc"))]),
        R("A widening gap means the model is learning things that are true only of its own training images. ++The held-out score is the honest one++.", [tone("trap", cell("epoch 30", "gap"))]),
      ], { source: `${W} P3` }),
    S("c03-name", "name", "Name it: training set, validation set, the gap",
      st(code("n1", "training set: learned from", 500, 110), code("n2", "validation set: held out, never trained on", 500, 220), code("n3", "gap = train − val", 500, 340, H), code("n4", "small, stable gap = healthy", 500, 450, H)),
      [
        R("Images the model learns from form the **training set**. Held-out images, never trained on, form the **validation set**: they estimate performance on new images, the only thing that matters in deployment."),
        R("Their difference is the **train-to-val gap**, the main health signal. Doing well on unseen data is **generalization**, the real goal.", [appear("n3", "n4")], YR("training curve jhooth bol sakta hai, validation curve sach batata hai. Gap dekho.")),
      ], { source: `${W} Part 2 KEY INSIGHT, Key terms` }),
    S("c03-watch", "watchout", "Watch out: equal training scores",
      st(code("x", "model X: train 99, val 90 → gap 9", 500, 140), code("y", "model Y: train 99, val 70 → gap 29", 500, 260), code("t", "'same train accuracy, so either' ✗", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Two models both reach 99% training accuracy. One trap answer says they are equally good. !!The training number cannot tell them apart!!; both could have memorised.", [appear("t")]),
        R("Compute the gaps: 9 points against 29. ++The smaller gap generalizes better++. Reflect 2-1 gives the reason in one line: validation data were never trained on, so they estimate real performance."),
      ], { source: `${W} Reflect 2-1, 2-2` }),
    S("c03-check", "check", "Check: which one ships?",
      st(code("c", "X: 99 / 90 · Y: 99 / 70", 500, 280)),
      [R("From the mid-sem paper (Q8, 4 marks), reused in Contest 1.")],
      { check: {
        prompt: "Two image classifiers both reach 99% training accuracy. Model X gets 90% on the validation set; model Y gets 70%. Which should you deploy?",
        options: ["Y, because it must have trained harder", "X, because its train-to-validation gap is smaller, so it generalizes better", "Either, because their training accuracy is the same", "Neither, because both are overfitting"],
        answer: 1,
        why: "Validation accuracy estimates performance on unseen images. The gap is 9 points for X and 29 for Y. Y has memorised training-specific cues; X generalizes, so deploy X.",
        wrong: { 0: "Both have the same training accuracy; Y's low validation score shows memorisation, not harder training.", 2: "Training accuracy can be high through memorisation alone; it cannot separate them.", 3: "A 9-point gap is acceptable, and the question asks which is better: clearly X." },
      }, source: "Mid-sem Q8 (also Contest 1)" }),
    S("c03-exam", "exam", "Exam line: always quote the gap",
      st(code("e1", "gap = train − val", 500, 150), code("e2", "smaller gap → deploy", 500, 270, H)),
      [
        R("[[Self-check S5: the validation curve decides, because the training curve can look perfect through memorisation alone]].", [appear("e2")]),
        R("In numericals, compute every gap and say whether it widens. In MCQs where training accuracy is equal, pick the model with the higher validation score, the smaller gap."),
      ], { source: `${W} S5` }),
  ]);

// ===== c04 · Four signatures =====
C("c04", "Four curve signatures: diverge, stagnate, overfit, healthy",
  "Loss → NaN fast: LR too high. Flat at ln(classes) (2.30 for 10): LR too low or broken data. Widening gap: overfitting. Val peaked: early-stop.",
  [
    S("c04-why", "why", "Name the shape, and the fix follows",
      st(code("a", "shape 1: shoots up", 500, 110), code("b", "shape 2: flat from the start", 500, 220), code("c", "shape 3: train down, val up", 500, 330), code("d", "shape 4: both down together", 500, 440)),
      [
        R("When a run goes wrong you rarely need to inspect the network. ==Nearly every run shows one of four shapes== on its curves."),
        R("Learn to name the shape and the fix is almost decided for you. The worksheet's practice P2 gives one real run for each bad shape; we walk through them now."),
      ], { source: `${W} Part 3` }),
    S("c04-build1", "build", "Shape 1: the loss explodes",
      st(chip("s1", "2.3", 150, 300), chip("s2", "45", 350, 300, H), chip("s3", "9,000", 600, 300, H), chip("s4", "NaN", 850, 300, { tone: "trap", hidden: true }),
        label("lb", "first 15 steps", 500, 420)),
      [
        R("P2(a): a 10-class model on CIFAR-10 (a dataset from the Canadian Institute For Advanced Research) starts at loss 2.3.", [mark("s1")]),
        R("Within 15 steps the loss jumps to thousands, then to NaN (not a number): ==the numbers overflowed==.", [appear("s2", "s3", "s4")]),
        R("Each step was too big, overshooting further every time, exactly the 0.2 example from concept 2. ++First fix: lower the learning rate++, and add gradient clipping, a cap on how large a gradient may get."),
      ], { source: `${W} P2(a)` }),
    S("c04-build2", "build", "Shape 2: flat at 2.30",
      st(code("a", "train 2.30 · val 2.30 · 12 epochs", 500, 110), code("b", "ln 10 = 2.30", 500, 230, { tone: "look", hidden: true }),
        code("c", "3 classes: ln 3 = 1.10", 500, 350, H), code("d", "cause: LR too low, or broken data", 500, 470, H)),
      [
        R("P2(b): both losses sit at about 2.30 for 12 epochs and never move.", [mark("a")]),
        R("2.30 is no accident. A model that guesses all 10 classes equally gets loss ==ln 10 ≈ 2.30==. With 3 classes the guessing loss is ln 3 ≈ 1.10.", [appear("b", "c")]),
        R("So the model learned nothing. Either the weights barely move, a learning rate far too low, or ++the data are broken++: wrong labels or bad normalisation.", [appear("d")]),
      ], { source: `${W} Part 3 note, P2(b)` }),
    S("c04-build3", "build", "Shape 3: train improves, val turns back",
      st(code("a", "train acc → 98% (500 chest X-rays)", 500, 110), code("b", "val acc: 80% → 74%", 500, 230, H),
        code("c", "gap widening = memorising", 500, 350, { tone: "trap", hidden: true }), code("d", "shape 4: both fall, small gap = healthy", 500, 480, H)),
      [
        R("P2(c): on 500 chest X-rays the training accuracy reaches 98%.", [mark("a")]),
        R("Validation accuracy rose to 80%, then fell to 74% on new patients' scans. ==The gap is widening==.", [appear("b", "c")]),
        R("The model latched onto cues specific to those 500 scans. Shape 4, the healthy run, is the opposite: both curves fall together with a small gap. ++Keep going, and adjust the learning rate later++ (L6).", [appear("d")]),
      ], { source: `${W} P2(c), Part 2 curve shapes` }),
    S("c04-name1", "name", "Name it: divergence, stagnation, overfitting",
      st(code("n1", "divergence: loss → NaN", 500, 120), code("n2", "stagnation: flat near ln(classes)", 500, 240), code("n3", "overfitting: train ↑, val ↓", 500, 360), code("n4", "plateau: flat late may be healthy", 500, 480, H)),
      [
        R("Shape 1 is **divergence**. Shape 2 is **stagnation**: curves flat from the start. Shape 3 is **overfitting**: fitting training noise instead of the pattern, so train improves while validation worsens."),
        R("A flattening curve is a plateau: fine late in a healthy run, a bad sign if it is flat from the very start.", [appear("n4")], YR("NaN = LR bada. Flat at ln(classes) = LR chhota ya data kharab. Gap badha = overfitting.")),
      ], { source: `${W} Part 3, Key terms` }),
    S("c04-name2", "name", "The worksheet's DECIDE table",
      tb("sig"),
      [
        R("Here is the worksheet's DECIDE playbook. Read the symptom on the curve, then the diagnosis, then the action; K is the number of classes. Each row is a shape you just saw."),
        R("The last row is new: validation peaked and then declined because the run went on too long. The action is to keep the weights from the peak; the next concept names that move."),
      ], { source: `${W} DECIDE` }),
    S("c04-watch", "watchout", "Watch out: two tempting wrong fixes",
      st(code("w1", "NaN → raise the LR ✗", 500, 120, { tone: "trap" }), code("w2", "flat 1.07 vs ln 3 = 1.10 → 'learning' ✗", 500, 240, { tone: "trap" }),
        code("w3", "flat: raise LR; no change → check data", 500, 380, { tone: "reason", hidden: true })),
      [
        R("!!Raising the rate on a NaN run makes it worse!!; NaN means the steps are already too big. And a 3-class model at loss 1.07 after 5 epochs is not learning: that is barely below the guessing value 1.10.", [appear("w3")]),
        R("Reflect 3-2 asks how to tell the two causes of a flat run apart. ++Raise the learning rate first++: if the loss starts falling, it was too low; if nothing changes, inspect the labels and normalisation."),
      ], { source: `${W} Reflect 3-1, 3-2; MCQ 5.14` }),
    S("c04-check", "check", "Check: a flat CIFAR-10 run",
      st(code("c", "train 2.30 · val 2.29 · 20 epochs", 500, 280)),
      [R("A worksheet MCQ. Use the ln(classes) rule from shape 2.")],
      { check: {
        prompt: "A 10-class CIFAR-10 model logs train loss 2.30 and validation loss 2.29 for 20 epochs with no movement (ln 10 = 2.30). What is happening and what is the best first fix?",
        options: ["Overfit: add weight decay", "Stagnate: the model guesses uniformly; raise the learning rate or check that data, labels and normalisation are right", "Diverge: lower the learning rate", "Healthy: train longer"],
        answer: 1,
        why: "A loss of ln(number of classes) is exactly uniform guessing. Flat from the start means the weights are not learning: usually the learning rate is too low, or the data, labels or normalisation are broken.",
        wrong: { 0: "Overfitting needs train to improve while validation worsens; nothing moves here.", 2: "Divergence shows the loss shooting upward, not staying flat.", 3: "Sitting at the random-guess loss for 20 epochs is not progress." },
      }, source: "L5 worksheet MCQ 7" }),
    S("c04-exam", "exam", "Exam line: diagnose, then prescribe",
      st(code("e1", "NaN fast → lower LR, clip", 500, 110), code("e2", "flat at ln K → raise LR, check data", 500, 220, H), code("e3", "gap widening → overfitting", 500, 330, H)),
      [
        R("[[Self-check S7: a run hits NaN immediately; first lower the learning rate, then add gradient clipping, and only then think about the architecture]].", [appear("e2", "e3")]),
        R("Self-check S4: flat at ln(classes) has two causes, a learning rate too low or broken data. Always name the signature first, then the fix from the DECIDE table."),
      ], { source: `${W} S4, S7` }),
  ]);

// ===== c05 · Regularization =====
const neurons = Array.from({ length: 6 }, (_, i) => char(`n${i + 1}`, "●", 200 + i * 120, 330));
C("c05", "Regularization: making memorising hard",
  "Mid-sem Q19: a corner watermark shortcut → image augmentation (random crops/shifts). Dropout, weight decay, early stopping (P3: stop at epoch 15).",
  [
    S("c05-why", "why", "95% on 500 X-rays, 70% on new ones",
      st(box("x", "500 chest X-rays", 250, 220), code("tr", "train 95%", 250, 330), code("va", "new scans 70%", 750, 330, { tone: "trap" }),
        label("cue", "hospital watermark in the corner", 750, 220, { tone: "look", hidden: true })),
      [
        R("A model reaches 95% on its 500 training X-rays but only 70% on new patients. Looking closer, the pneumonia scans in training mostly came from one hospital, ==which stamps a watermark in the corner==.", [appear("cue")]),
        R("The model learned \"watermark means pneumonia\". It also uses the film border, the background, the usual exposure: incidental cues that mean nothing on new images. ++We must make memorising them hard++."),
      ], { source: `${W} Part 4 hook; Mid-sem Q19` }),
    S("c05-pic", "picture", "Picture it: shuffled question papers",
      st(box("a", "same paper every year", 250, 260), box("b", "shuffled, reworded papers", 750, 260), code("t", "answer by position ✗ · understand ✓", 500, 420, H)),
      [
        R("If the same question paper came every year, a student could memorise \"answer C for question 4\" without understanding anything."),
        R("Shuffle the options and reword the questions, and that trick stops working. ==The only strategy left is to understand the subject==. Training images can be shuffled the same way.", [appear("t")]),
      ], { source: "new analogy" }),
    S("c05-build1", "build", "Move the watermark every epoch",
      st(box("img", "X-ray: pneumonia", 500, 300, { w: 300 }), chip("wm", "watermark", 300, 200), slot("p1", "", 700, 200), slot("p2", "", 690, 410), slot("p3", "", 310, 410),
        code("lab", "label stays: pneumonia", 500, 540, { tone: "reason" })),
      [
        R("Each epoch, cut a slightly different crop of the image and shift it. The watermark lands somewhere new.", [fly("wm", "p1")]),
        R("Flip it left to right and it moves again. ==No two epochs see exactly the same image==.", [fly("wm", "p2")]),
        R("A small colour change alters the exposure too. The disease is still visible, so the label stays true, but the watermark no longer sits in one place. ++It stops predicting the label++.", [fly("wm", "p3")]),
      ], { source: `${W} Part 4 table; Reflect 4-1` }),
    S("c05-build2", "build", "Switch off random neurons",
      st(neurons, label("l", "one layer of the network", 500, 230), code("s", "step 1", 500, 450)),
      [
        R("A second trick works inside the network. At every training step, switch off a random few neurons, here about 30%.", [tone("muted", "n2", "n5")]),
        R("Next step, a different random few are off. ==No neuron can be relied on every time==, so the work spreads across many feature detectors.", [tone("ink", "n2", "n5"), tone("muted", "n1", "n4"), set("s", "step 2")]),
        R("At test time all neurons are on. ++Making the network unreliable in training makes it robust++.", [tone("ink", "n1", "n4"), set("s", "test: all on")]),
      ], { source: `${W} Part 4 table` }),
    S("c05-build3", "build", "Penalise big weights; stop at the peak",
      st(code("a", "loss + penalty × (sum of weights²)", 500, 110), label("al", "big weights cost extra", 500, 190),
        code("b", "val: 68 → 80 → 79", 500, 320, H), code("c", "keep epoch 15's weights", 500, 430, { tone: "look", hidden: true })),
      [
        R("Third: add a penalty to the loss that grows with the size of the weights. Weights stay small unless the data really push them up, so the filters stay simpler."),
        R("Fourth: watch the validation score. In P3 it went 68, 80, 79.", [appear("b")]),
        R("So save the weights from epoch 15, the peak, and stop. ==Nothing about the model or the images changed==; only when we stopped. ++That alone raised the deployed accuracy++.", [appear("c")]),
      ], { source: `${W} Part 4 table; P3; Reflect 4-3` }),
    S("c05-name1", "name", "Name it: the four regularizers",
      tb("reg"),
      [
        R("Any technique that fights overfitting by making memorising harder, or by stopping before it happens, is **regularization**. Random flips, crops and colour shifts of training images are **image augmentation**; flips and crops are L4's affine transforms."),
        R("Switching off random neurons with probability p is **dropout**, `nn.Dropout(p=0.3)`."),
        R("The penalty on large weights is **weight decay**, `weight_decay=5e-4`. Keeping the best validation epoch is **early stopping**.", [], YR("augmentation = data pe chot, dropout = network pe chot. Dono milke ratta band.")),
      ], { source: `${W} Part 4, Key terms, In code` }),
    S("c05-name2", "name", "Name it: what all four trade",
      st(code("t1", "a little training accuracy ↓", 500, 140), code("t2", "a lot of validation accuracy ↑", 500, 260), code("t3", "augmentation: most vision-specific", 500, 400, { tone: "look" })),
      [
        R("All four regularizers make the same trade: they give up a little training accuracy to gain a lot of validation accuracy. That trade is exactly what generalization means."),
        R("Augmentation is the most specific to vision. It destroys the incidental cues, fixed orientation, fixed crop, fixed colour cast, while keeping the actual content the label depends on."),
      ], { source: `${W} Part 4 KEY INSIGHT` }),
    S("c05-watch", "watchout", "Watch out: fixes that make it worse",
      st(code("w1", "train 100 more epochs ✗", 500, 100, { tone: "trap" }), code("w2", "dropout p=0.3 = skip 30% of images ✗", 500, 210, { tone: "trap" }),
        code("w3", "horizontal flip on chest X-rays ✗", 500, 320, { tone: "trap", hidden: true }), code("w4", "augment (data) + dropout (network) ✓", 500, 450, { tone: "reason", hidden: true })),
      [
        R("!!More epochs deepen memorising!!, and dropout zeroes neurons, not images. Also, an augmentation must keep the label true: flipping a chest X-ray swaps the heart's side, so it is invalid there (L11).", [appear("w3")]),
        R("Why use augmentation and dropout together? ++They block memorising from two sides++: one on the data, one on the network. MCQ 5.8 rewards exactly that pair.", [appear("w4")]),
      ], { source: `${W} Reflect 4-2; MCQs 5.8, 5.11; Contest 1 (X-ray flip)` }),
    S("c05-check", "check", "Check: the watermark shortcut",
      st(box("x", "X-ray", 500, 260, { w: 240 }), chip("w", "watermark", 380, 190)),
      [R("From the mid-sem paper (Q19, 6 marks), reused in Contest 1.")],
      { check: {
        prompt: "A pneumonia classifier scores very well on its training X-rays, but you find it relies on a hospital watermark in the image corner. Which fix attacks this most directly?",
        options: ["Train for more epochs", "Image augmentation such as random crops and shifts, so the watermark moves or disappears and stops predicting the label", "Raise the learning rate", "Use a deeper network"],
        answer: 1,
        why: "The model learned an incidental cue that happens to go with the label in training. Random crops and shifts change the watermark's position every epoch, so it cannot be memorised, while the disease stays visible and must be learned.",
        wrong: { 0: "More epochs let the model memorise the watermark even harder.", 2: "The learning rate sets the step size; it does nothing to the cue and may cause divergence.", 3: "A deeper network has more capacity to memorise the shortcut." },
      }, source: "Mid-sem Q19 (also Contest 1)" }),
    S("c05-exam", "exam", "Exam line: pick the regularizer for the cause",
      st(code("e1", "spurious image cue → augmentation", 500, 110), code("e2", "big dense head → dropout", 500, 210, H), code("e3", "default → weight decay", 500, 310, H), code("e4", "val peaked → early stopping", 500, 410, H)),
      [
        R("[[Self-check S6: a memorised watermark is attacked most directly by image augmentation, which destroys the incidental cue and keeps the disease content]].", [appear("e2", "e3", "e4")]),
        R("Self-check S3: train 99%, val 72% and widening means overfitting; give two fixes. For early stopping, say it changes when you stop, not the model or the images."),
      ], { source: `${W} S3, S6, Reflect 4-3` }),
  ]);

// ===== c06 · The loop in PyTorch =====
C("c06", "The training loop in PyTorch",
  "Coding: zero_grad → forward → loss → backward → step. Forgetting optimizer.zero_grad() lets gradients pile up across steps.",
  [
    S("c06-why", "why", "Five lines the coding paper expects",
      st(code("t", "def train(model, images, labels, steps, lr):", 500, 220), label("l", "write the loop from memory", 500, 320, { tone: "exam" })),
      [
        R("The coding section's program 9 trains a model's last layer for a few steps and prints the losses. You must be able to write its loop from memory."),
        R("It is the four moves you know, plus ==one line that clears old gradients first==. Let us write it line by line, saying what each line does."),
      ], { source: "Coding program 9" }),
    S("c06-build", "build", "Write the loop line by line",
      st(code("k1", "optimizer.zero_grad()", 500, 80), code("k2", "logits = model(images)", 500, 180, H), code("k3", "loss = criterion(logits, labels)", 500, 280, H),
        code("k4", "loss.backward()", 500, 380, H), code("k5", "optimizer.step()", 500, 480, H), label("lp", "repeat for each batch, each epoch", 500, 560, { tone: "reason", hidden: true })),
      [
        R("Line 1 clears the gradients left over from the previous step. PyTorch adds new gradients to old ones, so we wipe them first.", [mark("k1")]),
        R("Line 2 is the forward pass: raw class scores, called logits. Line 3 measures the loss with `nn.CrossEntropyLoss()`.", [appear("k2", "k3")]),
        R("Line 4 runs backpropagation and stores a gradient in every trainable weight. Line 5 lets the optimizer update the weights.", [appear("k4", "k5")]),
        R("==Loop these five lines== over every batch and every epoch. In program 9 the loss fell 1.56, 1.20, 0.95, 0.78, 0.68.", [appear("lp")]),
      ], { source: "Coding program 9 (verified losses 1.5592 … 0.6756)" }),
    S("c06-name", "name", "Name it: the loss function and evaluation mode",
      st(code("n1", "criterion = nn.CrossEntropyLoss()", 500, 110), code("n2", "optimizer = optim.Adam(params, lr=0.001)", 500, 220),
        code("n3", "model.eval() + torch.no_grad()", 500, 350, H), code("n4", "pred = logits.argmax(dim=1)", 500, 460, H)),
      [
        R("The object that computes the loss is the **criterion**; for classification it is cross-entropy, fed raw logits and integer labels, no softmax first. The optimizer is built from the trainable parameters and a learning rate."),
        R("To predict, switch to evaluation mode with `model.eval()`, wrap the call in `torch.no_grad()`, and take `argmax(dim=1)` of the logits.", [appear("n3", "n4")], YR("zero_grad → forward → loss → backward → step. Paanch line, ratt lo.")),
      ], { source: "Coding programs 5, 9" }),
    S("c06-watch", "watchout", "Watch out: the missing zero_grad",
      st(code("w1", "step 1 gradient: g1", 500, 120), code("w2", "step 2 without zero_grad: g1 + g2", 500, 240, { tone: "trap" }), code("w3", "steps grow → unstable training", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Find-the-bug classic: the loop has no `optimizer.zero_grad()`. !!Gradients then accumulate across steps!!: step 2 uses g1 + g2, step 3 uses g1 + g2 + g3.", [appear("w3")]),
        R("The steps keep growing, much like a learning rate that keeps rising, and training goes unstable. ++Clear the gradients at the top of every step++."),
      ], { source: "Coding practice variation 7" }),
    S("c06-check", "check", "Check: what breaks without zero_grad?",
      st(code("c", "loss.backward(); optimizer.step()  # no zero_grad", 500, 280)),
      [R("The instructor's find-the-bug variation for the training loop.")],
      { check: {
        prompt: "A training loop calls loss.backward() and optimizer.step() each step but never calls optimizer.zero_grad(). What goes wrong?",
        options: ["Nothing; PyTorch clears gradients automatically", "Gradients accumulate across steps, so each update uses the sum of all past gradients and training becomes unstable", "The model stops computing the loss", "The learning rate resets to zero"],
        answer: 1,
        why: "loss.backward() adds the new gradient to whatever is already stored. Without zero_grad the stored gradient becomes g1 + g2 + …, so the steps grow and training becomes unstable. Call zero_grad at the start of every step.",
        wrong: { 0: "PyTorch deliberately accumulates gradients; clearing them is your job.", 2: "The forward pass and loss still run; only the stored gradients are wrong.", 3: "zero_grad has nothing to do with the learning rate." },
      }, source: "Coding practice variation 7" }),
    S("c06-exam", "exam", "Exam line: write the five lines",
      st(code("e1", "zero_grad → forward → loss", 500, 150), code("e2", "→ backward → step", 500, 270, H)),
      [
        R("[[In the coding section, write zero_grad, forward, loss, backward, step, in that order, inside the loop]].", [appear("e2")]),
        R("Add the regularizers where the worksheet puts them: `RandomHorizontalFlip`, `RandomCrop` and `ColorJitter` in the data pipeline, `nn.Dropout` in the model, `weight_decay` in the optimizer, and an early-stopping check on validation."),
      ], { source: `${W} In code; coding program 9` }),
  ]);

// ===== c07 · Recap =====
C("c07", "Recap and the exam card",
  "Mid-sem Q8 (deploy the smaller gap), Q14 (one gradient step → 0.82), Q19 (watermark → augmentation); the four signatures and their fixes.",
  [
    S("c07-recap1", "recap", "Recap: learning",
      st(code("r1", "forward → loss → backward → update", 500, 90), code("r2", "w_new = w − lr · 2(wx − y)x", 500, 190),
        code("r3", "2.24 · 3.4 · mid-sem 0.82", 500, 290), code("r4", "lr too big: overshoot · too small: crawl", 500, 390), code("r5", "zero_grad, model, loss, backward, step", 500, 490)),
      [R("Training repeats four moves: the forward pass, the loss, backpropagation for the gradient, and the update w − lr · gradient. By hand: pred, error, gradient 2(pred − y)x, update; the worked example gives 2.24, P1 gives 3.4, the mid-sem gives 0.82. The learning rate is the step size. In PyTorch, clear the gradients first.")]),
    S("c07-recap2", "recap", "Recap: curves and regularization",
      st(code("r1", "val curve decides; gap = health", 500, 90), code("r2", "NaN → LR down · flat ln K → LR up/data", 500, 190),
        code("r3", "widening gap → overfitting", 500, 290), code("r4", "augment · dropout · decay · early stop", 500, 390), code("r5", "PDFs on the finish screen", 500, 490, { tone: "exam" })),
      [R("Judge a model by validation, and watch the gap. Divergence means the learning rate is too high; flat at ln(classes) means too low or broken data; a widening gap means overfitting. Regularize with augmentation, dropout, weight decay and early stopping. The finish screen links the Practice Bank, the Coding Guide and the Syllabus & Exam Guide PDFs.")]),
    S("c07-exam", "exam", "Exam card: what the paper asks from L5",
      st(code("x1", "numerical: one gradient step (Q14)", 500, 100), code("x2", "MCQ: deploy the smaller gap (Q8)", 500, 210, H),
        code("x3", "MCQ: watermark → augmentation (Q19)", 500, 320, H), code("x4", "MCQ: name the curve, pick the fix", 500, 430, H), code("x5", "coding: the 5-line loop", 500, 540, H)),
      [
        R("[[Three mid-sem questions, all reused in Contest 1: the gradient step to 0.82, deploying the smaller gap, and augmentation for the watermark]].", [appear("x2", "x3")]),
        R("Worksheet MCQs ask you to name a curve signature and pick its fix, and to explain early stopping and dropout. The coding section expects the five-line loop.", [appear("x4", "x5")]),
        R("Written answers come from self-checks S1 to S7: the four moves, the learning rate, two causes of a flat loss, and the regularizers. Practise them in the PDFs."),
      ], { source: "Mid-sem Q8, Q14, Q19" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "CNN": "Convolutional neural network.",
  "LR": "Learning rate.",
  "NaN": "Not a number: what a loss becomes after the numbers overflow (divergence).",
  "CIFAR-10": "A 10-class small-image dataset from the Canadian Institute For Advanced Research.",
  "forward pass": "Running the input through the current weights to get a prediction.",
  "loss": "One number measuring how wrong the prediction is; training drives it down.",
  "gradient": "For each weight, the direction (and rate) of change that reduces the loss.",
  "backpropagation": "The algorithm that computes the gradient of the loss for every weight (the backward pass).",
  "learning rate": "The step size of each update: w_new = w − lr · gradient. Too high diverges, too low stalls.",
  "epoch": "One full pass over all the training images.",
  "batch": "A small group of images processed together in one forward/backward step.",
  "optimizer": "The rule that turns gradients into weight changes (SGD, Adam).",
  "gradient descent": "Repeatedly stepping each weight against its gradient to lower the loss.",
  "training set": "The images the model learns from.",
  "validation set": "Held-out images the model never trains on; they estimate performance on new images.",
  "train-to-val gap": "Training score minus validation score: the main health signal; widening = overfitting.",
  "generalization": "Doing well on data the model did not train on: the real goal.",
  "divergence": "The loss shooting upward, often to NaN, usually because the learning rate is too high.",
  "stagnation": "Curves flat from the start (near ln of the number of classes): LR too low or broken data.",
  "overfitting": "Fitting training noise and incidental cues: train improves while validation worsens.",
  "regularization": "Any technique that fights overfitting by making memorisation harder or stopping before it.",
  "image augmentation": "Randomly flipping, cropping and colour-jittering training images each epoch so exact images cannot be memorised.",
  "dropout": "Randomly zeroing neurons with probability p during training so no single detector is indispensable.",
  "weight decay": "A penalty on large weights that prefers simpler filters (weight_decay=5e-4).",
  "early stopping": "Keeping the weights from the best validation epoch and stopping before validation worsens.",
  "criterion": "The PyTorch loss object, e.g. nn.CrossEntropyLoss() (raw logits + integer labels).",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L5 · Watching a model learn", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
