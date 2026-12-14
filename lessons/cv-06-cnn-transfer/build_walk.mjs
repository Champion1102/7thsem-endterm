// Generates walk.json for Computer Vision block 06, L6 · Deeper networks and transfer learning
// (walkthrough v2, research/walkthrough-v2/spec.md §7; research/cv/walk-brief.md).
// Edit this file, then run:  node lessons/cv-06-cnn-transfer/build_walk.mjs
// and check with:            node lessons/cv-06-cnn-transfer/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content: sources/cv/worksheet-notes/L6.md (worksheet L6),
// sources/cv/portal/CV_portal_questions.md (Mid-sem Q13, Q15, Q20), cv_lecture_6_mcqs.csv, and the
// instructor's coding programs 1, 2, 4, 5, 6, 9 (sources/cv/code/CNN_Practice_Codes_Teacher.md).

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
const hide = (...ids) => ({ do: "hide", ids: ids.flat() });
const mark = (...ids) => ({ do: "mark", ids: ids.flat() });
const trace = (...path) => ({ do: "trace", path: path.flat() });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });
const fly = (id, to) => ({ do: "fly", id, to });
const copy = (id, to, as) => ({ do: "copy", id, to, as });
const YR = (s) => "Yaad rakho: " + s;
/** a column of code lines: ids p1..pn at x, starting y0, step dy */
const lines = (p, texts, x, y0, dy, o = {}) => texts.map((t, i) => code(`${p}${i + 1}`, t, x, y0 + i * dy, typeof o === "function" ? o(i) : o));
const ids = (p, n, from = 1) => Array.from({ length: n - from + 1 }, (_, i) => `${p}${i + from}`);

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;
const cellsOf = (name, ...cols) => tables[name].rows.flatMap((r) => cols.map((c) => cell(r.head, c)));

T("lineage", ["lesson it taught", "asked?"], [
  ["LeNet 1998", "conv + pool works; low ceiling", "baseline"],
  ["AlexNet 2012", "ReLU, dropout, augment, GPUs", "yes"],
  ["VGG 2014", "stacked small 3×3 filters", "why 3×3"],
  ["Inception 2014", "filter sizes in parallel", "idea only"],
  ["ResNet 2015", "input carried around layers", "most asked"],
], { corner: "network" });
T("degr", ["train error", "val error"], [
  ["overfitting (L5)", "–", "–"],
  ["56-layer plain net", "–", "–"],
], { corner: "case" });
T("bn", ["− mean 5", "÷ 2.24", "× 2 + 1"], [
  ["2", "–", "–", "–"],
  ["4", "–", "–", "–"],
  ["6", "–", "–", "–"],
  ["8", "–", "–", "–"],
], { corner: "value" });
T("hw", ["1 layer", "3 layers", "10 layers"], [
  ["plain: × 0.5", "–", "–", "–"],
  ["+ x path: × 1.5", "–", "–", "–"],
], { corner: "factor" });
T("tl", ["what to do"], [
  ["small + similar", "?"],
  ["small + different", "?"],
  ["large + similar", "?"],
  ["large + different", "?"],
], { corner: "your data" });
T("sched", ["step: ÷10 at 30, 60", "cosine"], [
  ["epoch 0", "–", "–"],
  ["epoch 25", "–", "–"],
  ["epoch 50", "–", "–"],
  ["epoch 75", "–", "–"],
  ["epoch 100", "–", "–"],
], { corner: "start LR 0.1" });
T("decide", ["do this"], [
  ["few, like ImageNet", "freeze backbone, new head"],
  ["few, unlike ImageNet", "freeze early, tune late + head"],
  ["tens of thousands", "fine-tune all, low LR"],
  ["very deep net", "skip connections + BN"],
  ["healthy plateau", "step or cosine"],
  ["unstable fine-tune", "warmup, low LR"],
  ["pick a model now", "pretrained ResNet"],
], { corner: "situation" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "Worksheet L6";
const P = "Coding program";

// ===== c01 · Building blocks: parameters and output size =====
C("c01", "Conv blocks: parameters and output size",
  "Coding section: predict the printed shape and parameter count. Conv = C_out·C_in·k·k + C_out; side = ⌊(n + 2p − k)/s⌋ + 1.",
  [
    S("c01-why", "why", "Count before you code",
      st(box("img", "image 3×224×224", 180, 300), box("layer", "conv layer, 64 filters", 580, 300),
        label("ch", "colour = 3 channels", 180, 380), code("q", "numbers to learn = ?", 580, 430, { tone: "look", hidden: true })),
      [
        R("In L1 you slid one 3×3 kernel over a grey image and chose its nine numbers by hand. A CNN (convolutional neural network) layer slides many kernels, called filters, over a colour image, and it learns their numbers itself.", [arrow("img", "layer")]),
        R("The coding paper prints the shape that comes out of such a layer and how many numbers it learns. ==So we count them first==, one piece at a time.", [appear("q")]),
      ], { source: `${W} Part 1; ${P} 1` }),
    S("c01-build1", "build", "One filter on a colour image",
      st(chip("r", "R 3×3", 200, 200), chip("g", "G 3×3", 200, 300), chip("b", "B 3×3", 200, 400),
        code("w27", "3 · 3 · 3 = 27 weights", 640, 200, H), chip("bias", "+1 bias", 640, 300, H),
        code("one", "one filter: 27 + 1 = 28", 640, 400, H), code("all", "64 filters: 64 · 28 = 1,792", 640, 500, H)),
      [
        R("A colour image has three channels: red, green and blue. One filter looks at all three at once, so it is not one 3×3 grid but three: 3 · 3 · 3 = 27 weights.", [appear("w27"), tone("look", "r", "g", "b")]),
        R("Each filter also adds one extra number to its sum, its bias. So ==one filter learns 27 + 1 = 28 numbers==.", [appear("bias", "one")]),
        R("This layer has 64 filters, and ++each filter has its own weights and bias++. So the layer learns 64 · 28 = 1,792 numbers.", [appear("all")]),
      ], { source: `${P} 1 (conv 64·3·3·3 + 64 = 1,792)` }),
    S("c01-build2", "build", "Trace the shape through program 1's block",
      st(code("l0", "input", 290, 80), code("s0", "3×224×224", 690, 80),
        code("l1", "Conv2d(3, 64, 3, padding=1)", 290, 180, H), code("s1", "64×224×224", 690, 180, H), code("p1", "1,792", 900, 180, H),
        code("l2", "BatchNorm2d(64)", 290, 280, H), code("s2", "64×224×224", 690, 280, H), code("p2", "128", 900, 280, H),
        code("l3", "ReLU()", 290, 380, H), code("s3", "64×224×224", 690, 380, H), code("p3", "0", 900, 380, H),
        code("l4", "MaxPool2d(2)", 290, 480, H), code("s4", "64×112×112", 690, 480, H), code("p4", "0", 900, 480, H),
        code("tot", "output (1, 64, 112, 112) · 1,920", 500, 560, { tone: "look", hidden: true })),
      [
        R("Program 1 builds this block for a 224×224 colour image. The convolution has 64 filters, kernel 3, padding 1. Padding adds a 1-pixel border, so ==the size stays 224==.", [appear("l1", "s1", "p1")]),
        R("BatchNorm2d, a normalising layer explained later, learns 2 numbers per channel: 2 · 64 = 128.", [appear("l2", "s2", "p2")]),
        R("ReLU (rectified linear unit, which turns negatives into 0) and max pooling learn nothing. Pooling keeps the largest value of each 2×2 window, so ++the side halves to 112++.", [appear("l3", "s3", "p3", "l4", "s4", "p4")]),
        R("Total 1,792 + 128 = 1,920 numbers. The leading 1 in the shape is the batch: one image.", [appear("tot")]),
      ], { source: `${P} 1 (verified output torch.Size([1, 64, 112, 112]), 1,920 params)` }),
    S("c01-name", "name", "Name it: the two formulas",
      st(code("f1", "params = C_out · C_in · k · k + C_out", 500, 100), code("f2", "side = ⌊(n + 2p − k) / s⌋ + 1", 500, 220, H),
        code("f3", "BatchNorm2d: 2·C · ReLU, pool: 0", 500, 340, H), code("f4", "Linear: in · out + out", 500, 460, H)),
      [
        R("The numbers a layer learns are its parameters; the total is its **parameter count**: C_out · C_in · k · k weights plus C_out biases. C_in = channels in, C_out = filters, k = kernel side."),
        R("The **output-size formula** gives the new side: n = input side, p = padding, s = stride (how far the filter jumps). ⌊ ⌋ means round down.", [appear("f2")]),
        R("BatchNorm2d has 2·C parameters; ReLU and pooling have none. A Linear layer has in · out + out.", [appear("f3", "f4")], YR("conv = C_out·C_in·k·k + C_out. Padding k//2 aur stride 1 pe size same rehta hai.")),
      ], { source: "CNN_Practice_Codes formulas" }),
    S("c01-watch", "watchout", "Watch out: padding, stride and the Linear size",
      st(code("w1", "padding 0: (224 − 3)/1 + 1 = 222", 500, 110), code("w2", "stride 2: ⌊(96 + 2 − 3)/2⌋ + 1 = 48", 500, 230),
        code("w3", "96 → 48 → 24 → 12", 500, 360, H), code("w4", "Linear(64·96·96) ✗   64·12·12 = 9,216 ✓", 500, 480, { tone: "trap", hidden: true })),
      [
        R("!!Forget the padding!! and a 3×3 conv shrinks 224 to 222. With stride 2 the side roughly halves: 96 becomes 48."),
        R("Program 4 applies three stride-2 convs to a 96-pixel image: 96 → 48 → 24 → 12. Its find-the-bug variant types the Linear input as 64 · 96 · 96. ++Trace the shape first++: it must be 64 · 12 · 12 = 9,216.", [appear("w3", "w4")]),
      ], { source: `${P} 4 and practice variation 8` }),
    S("c01-check", "check", "Check: count a conv layer",
      st(code("q", "nn.Conv2d(3, 32, kernel_size=5)", 500, 250), label("h", "bias is on by default", 500, 340)),
      [R("A coding-section style question from the instructor's practice variations. Use the formula, then type the number.")],
      { check: {
        prompt: "How many parameters does nn.Conv2d(3, 32, kernel_size=5) learn, bias included?",
        answer: "2432",
        why: "C_out · C_in · k · k + C_out = 32 · 3 · 5 · 5 + 32 = 2,400 + 32 = 2,432. Put BatchNorm2d(32) after it and the block has 2,432 + 64 = 2,496, the instructor's practice answer.",
      }, source: "Coding practice variation 1 (conv_block(3, 32, 5))" }),
    S("c01-exam", "exam", "Exam line: shapes and counts",
      st(code("e1", "conv: C_out·C_in·k·k + C_out", 500, 130), code("e2", "BatchNorm 2C · ReLU/pool 0", 500, 250, H), code("e3", "side ⌊(n + 2p − k)/s⌋ + 1", 500, 370, H)),
      [
        R("[[In the coding section, write the formula, then the number, then the shape after every layer]]. That is how the instructor's print statements are checked.", [appear("e2")]),
        R("Program 1's block on 224×224: 1,920 parameters and output (1, 64, 112, 112). Padding k//2 with stride 1 keeps the size; a stride-2 conv or a 2×2 pool halves it.", [appear("e3")]),
      ], { source: `${P}s 1 and 4` }),
  ]);

// ===== c02 · Receptive field: two 3x3 vs one 5x5 =====
const grid5 = Array.from({ length: 25 }, (_, k) => char(`i${Math.floor(k / 5)}${k % 5}`, "□", 120 + (k % 5) * 48, 180 + Math.floor(k / 5) * 58));
const grid3 = Array.from({ length: 9 }, (_, k) => char(`m${Math.floor(k / 3)}${k % 3}`, "□", 480 + (k % 3) * 48, 238 + Math.floor(k / 3) * 58, H));
const g5 = (r0, c0, n) => Array.from({ length: n * n }, (_, k) => `i${r0 + Math.floor(k / n)}${c0 + (k % n)}`);
C("c02", "Receptive field: two 3×3 layers vs one 5×5",
  "Mid-sem Q20 (6 marks): two stacked 3×3 convs have the same 5×5 receptive field as one 5×5, with 18 instead of 25 weights and an extra ReLU.",
  [
    S("c02-why", "why", "Seeing far without a big kernel",
      st(box("k5", "5×5 kernel", 260, 250), box("k3", "3×3 kernel", 740, 250),
        label("l5", "sees more, 25 weights", 260, 330), label("l3", "sees less, 9 weights", 740, 330),
        code("q", "see 5×5 for less?", 500, 470, { tone: "look", hidden: true })),
      [
        R("A bigger kernel sees a bigger patch of the image at once, which helps it notice bigger shapes. But a 5×5 kernel has 25 weights for each input–output channel pair, and a 3×3 has only 9."),
        R("==Can a network see as far without paying for big kernels?== The VGG network, from Oxford's Visual Geometry Group, said yes. Let us see how.", [appear("q")]),
      ], { source: `${W} Part 2` }),
    S("c02-build1", "build", "Follow one output back to the image",
      st(grid5, grid3, char("o", "●", 800, 296, H), label("li", "image", 216, 470), label("lm", "layer 1 outputs", 528, 420, H), label("lo", "layer 2 output", 800, 360, H)),
      [
        R("Start on the right with ==one output value of layer 2==. Its 3×3 filter used a 3×3 patch of layer 1's outputs.", [appear("o", "lo", "lm", ids("m0", 2, 0), ids("m1", 2, 0), ids("m2", 2, 0)), tone("look", "m00", "m01", "m02", "m10", "m11", "m12", "m20", "m21", "m22")]),
        R("Each of those nine values came from a 3×3 patch of the image. The top-left one saw the top-left 3×3 corner.", [tone("look", g5(0, 0, 3)), mark("m00")]),
        R("The bottom-right one saw the bottom-right corner. In between, the patches overlap, shifted by one pixel.", [tone("reason", g5(2, 2, 3)), mark("m22")]),
        R("Together they cover 3 + 2 = 5 pixels each way. ++Two stacked 3×3 layers see the whole 5×5 patch++, like one 5×5 filter.", [tone("look", g5(0, 0, 5))]),
      ], { source: `${W} Part 2 KEY INSIGHT; new picture` }),
    S("c02-build2", "build", "Now count the weights",
      st(code("c1", "one 5×5: 5 · 5 = 25 weights", 500, 100), code("c2", "two 3×3: 2 · 3 · 3 = 18 weights", 500, 210, H),
        code("c3", "64 → 64 channels: 102,400 vs 73,728", 500, 330, H), code("c4", "+ a ReLU between the two layers", 500, 450, { tone: "reason", hidden: true })),
      [
        R("The cost, per pair of input and output channels: one 5×5 filter has 25 weights. Two 3×3 filters have 2 · 9 = 18. ==Same view, 18 instead of 25==.", [appear("c2")]),
        R("With 64 channels in and out the saving grows: 64 · 64 · 25 = 102,400 weights against 2 · 64 · 64 · 9 = 73,728.", [appear("c3")]),
        R("And a bonus: ++a ReLU sits between the two small layers++, so the stack can bend its response twice. More expressive and cheaper.", [appear("c4")]),
      ], { source: `${W} Part 2, Reflect 2-1; ${P} 2 (18,432 vs 25,600 at 32 channels)` }),
    S("c02-name", "name", "Name it: receptive field",
      st(code("n1", "one 3×3 layer: 3×3", 500, 120), code("n2", "two 3×3: 5×5 · three 3×3: 7×7", 500, 240, H), code("n3", "weights: 18 vs 25 · 27 vs 49", 500, 360, H)),
      [
        R("The patch of the input that one output value depends on is its **receptive field**. One 3×3 layer: 3×3. Each extra 3×3 layer adds 2 more pixels: two give 5×5, three give 7×7.", [appear("n2")]),
        R("That is why VGG stacks small 3×3 filters: three of them see 7×7 with 27 weights instead of 49, and add two extra ReLUs.", [appear("n3")], YR("do 3×3 = ek 5×5 ka view; 18 vs 25 weights, plus ek extra ReLU free.")),
      ], { source: `${W} Key terms; Part 2` }),
    S("c02-watch", "watchout", "Watch out: 6×6 and 3×3 are both wrong",
      st(code("w1", "3 + 3 = 6 → 6×6 ✗", 500, 110, { tone: "trap" }), code("w2", "only 3×3 ✗", 500, 230, { tone: "trap", hidden: true }),
        code("ok", "3 + (3 − 1) = 5 → 5×5 ✓", 500, 370, { tone: "reason", hidden: true })),
      [
        R("!!Adding the kernel sides (3 + 3 = 6) is wrong!!. The patches overlap, so each extra layer adds only k − 1 = 2 pixels, not 3.", [appear("ok")]),
        R("The other near miss says the stack sees only 3×3. That forgets that layer 2 looks at layer 1's outputs, ++and each of those already saw 3×3 of the image++.", [appear("w2")]),
      ], { source: "Mid-sem Q20 distractors" }),
    S("c02-check", "check", "Check: two 3×3 vs one 5×5",
      st(box("a", "3×3 → 3×3", 300, 280), box("b", "5×5", 700, 280)),
      [R("From the mid-sem paper (Q20, 6 marks), reused in Contest 1. Count, then think about the view.")],
      { check: {
        prompt: "A design review compares two stacked 3×3 convolution layers with one 5×5 convolution layer (same channels in and out). Which statement is correct?",
        options: ["18 vs 25 weights per channel pair, and both have a 5×5 receptive field", "18 vs 25 weights, but the 3×3 stack sees only 3×3", "25 vs 18 weights, and both see 5×5", "The same number of weights, and the stack sees 6×6"],
        answer: 0,
        why: "Two layers of 3 · 3 weights give 18; one 5 · 5 gives 25. Each output of the second layer sees 3×3 outputs of the first, each of which saw 3×3 of the image, so the field is 3 + 2 = 5 wide: 5×5. You also gain an extra ReLU.",
        wrong: { 1: "Stacking grows the receptive field: the second layer looks through the first.", 2: "The counts are swapped; the 3×3 stack is the cheaper one.", 3: "The counts differ (18 vs 25), and overlapping patches give 5×5, not 6×6." },
      }, source: "Mid-sem Q20 (also Contest 1)" }),
    S("c02-exam", "exam", "Exam line: the 6-mark answer",
      st(code("e1", "receptive field = input patch one output sees", 500, 100), code("e2", "two 3×3: 3 + 2 = 5 → 5×5", 500, 210, H),
        code("e3", "weights: 2·9 = 18 vs 25", 500, 320, H), code("e4", "+ extra ReLU: cheaper and more expressive", 500, 430, H)),
      [
        R("[[A 6-mark answer: define receptive field, show 3 + 2 = 5, count 18 vs 25, and name the extra ReLU]].", [appear("e2", "e3")]),
        R("Finish with the trade-off in one line: the stack is cheaper and more expressive, at the cost of one more layer to run. That is the whole reason VGG used 3×3 filters.", [appear("e4")]),
      ], { source: "Mid-sem Q20; Reflect 2-1" }),
  ]);

// ===== c03 · The lineage as lessons =====
C("c03", "The lineage: LeNet → AlexNet → VGG → Inception → ResNet",
  "Asked as lessons, never layer counts: AlexNet = ReLU, dropout, augmentation, GPUs; VGG = stacked 3×3; Inception = parallel filter sizes; ResNet = skip connections.",
  [
    S("c03-why", "why", "Five networks, five fixes",
      st(code("line", "LeNet → AlexNet → VGG → Inception → ResNet", 500, 220), label("fix", "each fixed a failure of the last", 500, 320, { tone: "reason" })),
      [
        R("Between 1998 and 2015, five famous networks each beat the one before: LeNet, AlexNet, VGG, Inception and ResNet (residual network). Students often memorise their layer tables."),
        R("!!The paper never asks layer counts!!. It asks what each network taught, because ++those lessons are what you reuse++ every time you train a model of your own."),
      ], { source: `${W} Part 2` }),
    S("c03-build", "build", "Each network and its lesson",
      st(chip("n1", "LeNet 1998", 180, 80), chip("n2", "AlexNet 2012", 180, 180, H), chip("n3", "VGG 2014", 180, 280, H),
        chip("n4", "Inception 2014", 180, 380, H), chip("n5", "ResNet 2015", 180, 480, H),
        code("t1", "conv + pool can classify", 620, 80), code("t2", "ReLU, dropout, augmentation, GPUs", 620, 180, H),
        code("t3", "stacked small 3×3 filters", 620, 280, H), code("t4", "several filter sizes in parallel", 620, 380, H),
        code("t5", "input carried around layers", 620, 480, H)),
      [
        R("LeNet (1998): convolution plus pooling can read digits, but small nets hit a low ceiling. AlexNet (2012) made deep nets trainable on big data with ReLU, dropout, data augmentation and GPUs (graphics processing units).", [appear("n2", "t2")]),
        R("VGG (2014) went deep with stacked small 3×3 filters. Inception (2014) ran several filter sizes side by side in one block, so it ==saw several scales at once==.", [appear("n3", "t3", "n4", "t4")]),
        R("ResNet (2015) added a path carrying each block's input around it, reaching 100+ layers. You build it in concept 6.", [appear("n5", "t5"), tone("exam", "t2", "t5")]),
      ], { source: `${W} Part 2 table` }),
    S("c03-name", "name", "Name it: the three interview lessons",
      tb("lineage", { hidden: cellsOf("lineage", "asked?") }),
      [
        R("Here is the worksheet's table. The column that matters is the lesson. ==Three lessons are interview gold==: AlexNet's regularizers, a normalising layer you meet in concept 5, and ResNet's carried-around input.", [appear(cellsOf("lineage", "asked?")), mark(cell("AlexNet 2012", "asked?"), cell("ResNet 2015", "asked?"))]),
        R("For the superseded nets, know one 'why' each: VGG's two 3×3 filters instead of one 5×5, and Inception's parallel filter sizes for many scales. Default today: a ResNet already trained on a big dataset; justify anything heavier.", [], YR("AlexNet = ReLU + dropout + augmentation + GPU. Layer count mat ratto.")),
      ], { source: `${W} Part 2 KEY INSIGHT, DECIDE` }),
    S("c03-watch", "watchout", "Watch out: do not give AlexNet later ideas",
      st(code("w1", "AlexNet added the around-path ✗", 500, 110, { tone: "trap" }), code("w2", "AlexNet: ReLU, dropout, augmentation ✓", 500, 230, { tone: "reason" }),
        code("w3", "overfits + weight decay on → augment + dropout", 500, 400, H)),
      [
        R("A common trap is !!crediting AlexNet with later ideas!!. The path around layers came with ResNet in 2015, and the normalising layer also came after AlexNet."),
        R("Worksheet P2(c): a model overfits a small image set although weight decay is already on. The AlexNet lesson gives two more ideas: ++data augmentation and dropout++, exactly L5's regularizers.", [appear("w3")]),
      ], { source: `${W} P2(c); L6 worksheet MCQ 11` }),
    S("c03-check", "check", "Check: what AlexNet made practical",
      st(chip("a", "AlexNet 2012", 500, 280)),
      [R("A worksheet MCQ on the lineage. Pick the lesson, not a later invention.")],
      { check: {
        prompt: "The lineage runs LeNet, AlexNet, VGG, Inception, ResNet. What specific problem did AlexNet address that made deep networks practical on GPUs?",
        options: ["Overfitting on large image datasets: it brought dropout and data augmentation (with ReLU) as regularizers", "Degradation: it introduced skip connections", "Slow inference: it introduced depthwise separable filters", "Covariate shift: it introduced batch normalisation"],
        answer: 0,
        why: "AlexNet's lesson is its training recipe: ReLU, dropout, data augmentation and GPU training made deep nets trainable on big data without overfitting. These are the same regularizers as L5 Part 4.",
        wrong: { 1: "Skip connections and the degradation fix are ResNet's lesson, three years later.", 2: "Depthwise separable filters belong to efficient nets such as MobileNet (L19).", 3: "Batch normalisation came after AlexNet; it is a separate lesson." },
      }, source: "L6 worksheet MCQ 11" }),
    S("c03-exam", "exam", "Exam line: lessons, not layers",
      st(code("e1", "AlexNet → ReLU, dropout, augmentation, GPUs", 500, 150), code("e2", "VGG → 3×3 stack: 18 vs 25", 500, 270, H), code("e3", "Inception → several scales at once", 500, 390, H)),
      [
        R("[[Asked what AlexNet made practical, answer: ReLU, dropout, data augmentation and GPU training made deep nets trainable on big data]].", [appear("e2")]),
        R("Asked why VGG uses 3×3, answer: same 5×5 view, 18 vs 25 weights, an extra ReLU. Asked about Inception: parallel filter sizes see several scales. Never list layer counts.", [appear("e3")]),
      ], { source: `${W} S2` }),
  ]);

// ===== c04 · Degradation =====
const Ls = Array.from({ length: 10 }, (_, i) => chip(`L${i + 1}`, `L${i + 1}`, 60 + i * 98, 200));
C("c04", "The degradation problem",
  "Mid-sem Q15: a deeper plain net with HIGHER training error is the degradation problem (an optimization failure, not overfitting); the fix is skip connections.",
  [
    S("c04-why", "why", "More layers, worse on its own training data",
      st(box("a", "20-layer plain net", 260, 220), box("b", "56-layer plain net", 740, 220),
        code("ea", "training error: lower", 260, 360, H), code("eb", "training error: HIGHER", 740, 360, { tone: "trap", hidden: true })),
      [
        R("Deeper networks should be at least as good as shallow ones: the extra layers could simply copy their input forward. So researchers stacked more and more ordinary layers."),
        R("But a 56-layer plain net ==did worse even on its own training images== than a 20-layer one. Adding layers made the network harder to train.", [appear("ea", "eb")]),
      ], { source: `${W} Part 3 hook` }),
    S("c04-build1", "build", "It is not overfitting: look at training error",
      tb("degr"),
      [
        R("Recall overfitting from L5: the model memorises, so its training error is low but its validation error is high.", [set(cell("overfitting (L5)", "train error"), "low"), set(cell("overfitting (L5)", "val error"), "high")]),
        R("The 56-layer net is different: its training error itself is high, and so is its validation error.", [set(cell("56-layer plain net", "train error"), "HIGH"), set(cell("56-layer plain net", "val error"), "high"), tone("trap", cell("56-layer plain net", "train error"))]),
        R("It cannot even fit the images it trains on. ==That is an optimization failure==, not memorising. ++More data or dropout would not help++.", [mark(cell("56-layer plain net", "train error"))]),
      ], { source: `${W} Part 3, Reflect 3-1` }),
    S("c04-build2", "build", "Why: the signal fades on its way back",
      st(Ls, label("dir", "← gradient travels back from the loss", 500, 120), code("g", "signal at L10: 1", 500, 330), label("f", "each layer passes on × 0.5", 500, 420)),
      [
        R("In L5 the backward pass sends a gradient from the loss back to every weight. Suppose each layer passes on only half of what it receives.", [mark("L10")]),
        R("After 1 layer the signal is 0.5; after 3 layers 0.5 · 0.5 · 0.5 = 0.125.", [trace("L10", "L9", "L8"), set("g", "after 3 layers: 0.125")]),
        R("By the first layer: ==0.5¹⁰ ≈ 0.001==. The first layers get almost no signal, so ++they barely learn++.", [trace("L7", "L6", "L5", "L4", "L3", "L2", "L1"), set("g", "at L1: 0.5¹⁰ ≈ 0.001"), tone("trap", "L1", "L2", "L3")]),
      ], { source: `${W} Part 3 worked example` }),
    S("c04-name", "name", "Name it: degradation and vanishing gradient",
      st(code("n1", "deeper plain net, higher TRAIN error", 500, 150), code("n2", "gradient × 0.5 per layer → ≈ 0.001", 500, 300, H)),
      [
        R("A deeper plain network having higher training error than a shallower one is the **degradation problem**. It is an optimization failure, not overfitting."),
        R("Its cause is the **vanishing gradient**: multiplied back through many layers, the gradient shrinks toward 0, so the early layers hardly change.", [appear("n2")], YR("deep plain net ka TRAIN error zyada = degradation. Overfitting mein train error kam hota hai.")),
      ], { source: `${W} Key terms` }),
    S("c04-watch", "watchout", "Watch out: 'overfitting, add dropout'",
      st(code("o", "overfitting: train low, val high (gap)", 500, 110), code("d", "degradation: deeper net's TRAIN high", 500, 230, { tone: "look" }),
        code("x", "dropout ✗ · more data ✗", 500, 370, { tone: "trap", hidden: true }), code("y", "fix the optimization ✓", 500, 480, { tone: "reason", hidden: true })),
      [
        R("The paper's near miss is \"the deeper model is overfitting; add dropout\". !!Overfitting has low training error!! and a gap to validation. Here the deeper net's training curve itself sits higher.", [appear("x")]),
        R("So the fix must make the network easier to optimise, not harder to memorise. ++Two fixes are coming++: a normalising layer (next concept) and a path around each block (concept 6).", [appear("y")]),
      ], { source: `${W} P2(a); L6 worksheet MCQ 8` }),
    S("c04-check", "check", "Check: name the problem and the fix",
      st(box("a", "20 layers", 300, 280), box("b", "56 layers", 700, 280), label("t", "higher training error", 700, 360, { tone: "trap" })),
      [R("From the mid-sem paper (Q15, 4 marks), reused in Contest 1.")],
      { check: {
        prompt: "A 56-layer plain CNN has HIGHER training error than a 20-layer plain CNN on the same data. What is this, and what fixes it?",
        options: ["Overfitting; add dropout and weight decay", "The degradation problem; add skip (residual) connections, as in ResNet", "Too little data; collect more images", "The learning rate is too low; raise it"],
        answer: 1,
        why: "The deeper net fails on the training data itself, so it is an optimization failure: gradients vanish through many layers. ResNet's fix carries the input (and the gradient) around each block, so extra layers can at worst do nothing.",
        wrong: { 0: "Overfitting means low training error with a gap to validation; here the training error is higher.", 2: "More data cannot help a network that fails to fit the data it already has.", 3: "The 20-layer net trains fine with the same setup; depth is the problem." },
      }, source: "Mid-sem Q15 (also Contest 1)" }),
    S("c04-exam", "exam", "Exam line: degradation in three lines",
      st(code("e1", "deeper plain net: higher TRAIN error", 500, 140), code("e2", "cause: vanishing gradient (0.5¹⁰ ≈ 0.001)", 500, 260, H), code("e3", "fix: a path around each block", 500, 380, H)),
      [
        R("[[Write: degradation problem; it is an optimization failure, not overfitting, because training error itself is worse]].", [appear("e2")]),
        R("Then the cause, vanishing gradients through many layers, and the fix: the path around each block that you build in concept 6, helped by the normalising layer of concept 5.", [appear("e3")]),
      ], { source: `${W} S3` }),
  ]);

// ===== c05 · Batch normalization =====
C("c05", "Batch normalization",
  "BN normalises each layer's activations per mini-batch (mean 0, variance 1, then learned γ, β): stable training, higher LR, mild regularization; batch stats in training, running stats after model.eval().",
  [
    S("c05-why", "why", "Every layer chases a moving target",
      st(box("l3", "layer 3", 250, 250), box("l4", "layer 4", 750, 250), chip("m", "avg 0.2, spread 1", 500, 170), label("t", "next step", 500, 330, H)),
      [
        R("While training, every weight changes at every step. So the numbers flowing from layer 3 into layer 4 have a different average and spread each time layer 3 changes.", [arrow("l3", "l4")]),
        R("==Layer 4 is chasing a moving target==. Training becomes slow and touchy: a slightly high learning rate and it blows up. That is worksheet P2(b).", [appear("t"), set("m", "avg 3.1, spread 7"), tone("trap", "m")]),
      ], { source: `${W} Part 3; P2(b)` }),
    S("c05-build1", "build", "Normalise one batch by hand",
      tb("bn", { reason: "one channel of layer 3, a batch of 4 images (new example)" }),
      [
        R("Four images pass through layer 3 together. One channel gives 2, 4, 6 and 8. Their mean is 5, so subtract it.", [set(cell("2", "− mean 5"), "−3"), set(cell("4", "− mean 5"), "−1"), set(cell("6", "− mean 5"), "1"), set(cell("8", "− mean 5"), "3")]),
        R("Their standard deviation, the typical distance from the mean, is √5 ≈ 2.24. Divide by it. Now the four values have ==mean 0 and spread 1==.", [set(cell("2", "÷ 2.24"), "−1.34"), set(cell("4", "÷ 2.24"), "−0.45"), set(cell("6", "÷ 2.24"), "0.45"), set(cell("8", "÷ 2.24"), "1.34")]),
        R("Last, two learned numbers rescale: here scale γ = 2 and shift β = 1. ++If the raw values were better, the layer can learn to undo the step++.", [set(cell("2", "× 2 + 1"), "−1.68"), set(cell("4", "× 2 + 1"), "0.11"), set(cell("6", "× 2 + 1"), "1.89"), set(cell("8", "× 2 + 1"), "3.68")]),
      ], { source: `${W} Part 3 (definition); numbers are a new example` }),
    S("c05-build2", "build", "Training mode vs test mode",
      st(box("tr", "training", 200, 140), code("t1", "uses this batch's mean, spread", 620, 140), code("t2", "updates a stored average", 620, 250, H),
        box("te", "test", 200, 390, H), code("t3", "uses the stored average", 620, 390, H), code("t4", "model.eval()", 620, 500, { tone: "look", hidden: true })),
      [
        R("In training, each batch is normalised with its own mean and spread, as we just did. Meanwhile the layer quietly keeps a moving average of those statistics.", [appear("t2")]),
        R("At test time one image may arrive alone, so there is no batch to average. The layer uses the stored average instead.", [appear("te", "t3")]),
        R("In PyTorch, `model.eval()` switches every such layer to test mode. ==Forget it, and predictions depend on the other images in the batch==.", [appear("t4")]),
      ], { source: `${W} Part 3 (BN train vs test)` }),
    S("c05-name", "name", "Name it: batch normalization",
      st(code("n1", "x̂ = (x − batch mean) ÷ batch spread", 500, 100), code("n2", "out = γ · x̂ + β   (γ, β learned)", 500, 210),
        code("n3", "stable · higher LR · mild regularization", 500, 340, H), code("n4", "train: batch stats · test: running stats", 500, 460, H)),
      [
        R("This layer is **batch normalization** (BN). Per mini-batch it shifts and rescales each channel to mean 0, variance 1, then applies a learned scale γ and shift β."),
        R("Benefits: stable inputs for every layer, so you can use a higher learning rate (LR); and the batch noise gives mild regularization.", [appear("n3")]),
        R("The stored averages are its **running statistics**: used at test time, after `model.eval()`.", [appear("n4")], YR("BN: training mein batch ke stats, eval mein running stats. model.eval() bhoolna mat.")),
      ], { source: `${W} Part 3, Key terms` }),
    S("c05-watch", "watchout", "Watch out: predictions that wobble",
      st(code("a", "image A + batch 1 → cat", 500, 120), code("b", "image A + batch 2 → dog", 500, 230, { tone: "trap" }),
        code("fix", "fix: model.eval() before predicting", 500, 380, { tone: "reason", hidden: true })),
      [
        R("A team gets different answers for the same image depending on which other images share its batch. !!BN is still in training mode!!, normalising with each batch's own statistics."),
        R("The fix is one line: call `model.eval()` before predicting, so BN uses its running statistics. ++BN helps training a lot, but it is not the degradation fix++; that is the path around each block, next.", [appear("fix")]),
      ], { source: `${W} Part 3; L6 worksheet MCQ 4` }),
    S("c05-check", "check", "Check: forgetting model.eval()",
      st(code("c", "model(images)   # no model.eval()", 500, 280)),
      [R("A worksheet MCQ on BN at inference time.")],
      { check: {
        prompt: "Batch normalisation is used during training, but model.eval() is never called at inference. What goes wrong and why?",
        options: ["The model runs faster but slightly less accurately", "Gradients are computed, wasting memory but not changing predictions", "Skip connections are disabled at test time", "BN keeps using the current mini-batch statistics instead of the stored running averages, so predictions vary with batch composition"],
        answer: 3,
        why: "In training mode BN normalises with the live batch mean and variance; eval mode switches to the running averages stored during training. Without model.eval(), an image's prediction depends on which other images are in its batch.",
        wrong: { 0: "Speed is not the issue; the outputs become batch-dependent.", 1: "Gradient tracking is controlled by torch.no_grad(), not by the BN mode; the predictions do change.", 2: "Skip connections do not depend on train or eval mode." },
      }, source: "L6 worksheet MCQ 4" }),
    S("c05-exam", "exam", "Exam line: BN in four parts",
      st(code("e1", "what: normalise per mini-batch, then γ, β", 500, 100), code("e2", "benefit: stable, higher LR, mild reg.", 500, 210, H),
        code("e3", "train: batch stats · test: running stats", 500, 320, H), code("e4", "so: call model.eval()", 500, 430, H)),
      [
        R("[[Self-check S5: say what BN does, one benefit, and the train vs test behaviour]]. Build it as four short lines.", [appear("e2", "e3")]),
        R("Close with the consequence: model.eval() must be called, or predictions wobble with batch composition. Worksheet P2(b), a deep net that trains slowly and is touchy about the learning rate, is answered by BN.", [appear("e4")]),
      ], { source: `${W} S5, P2(b)` }),
  ]);

// ===== c06 · Skip connections and the residual block =====
C("c06", "Skip connections and the residual block",
  "Residual block: output = F(x) + x; two 3×3 conv + BN + ReLU, add x before the last ReLU; 1×1 conv on the skip if channels differ; gradient 0.5¹⁰ ≈ 0.001 vs 1.5¹⁰ ≈ 58.",
  [
    S("c06-why", "why", "What if a block could pass its input through?",
      st(box("in", "input", 150, 300), box("blk", "two conv layers", 500, 300), box("out", "output", 850, 300), label("q", "copy x exactly? hard", 500, 400, { tone: "trap" })),
      [
        R("The extra layers of a deep net could at least do no harm by copying their input unchanged. But a stack of convolutions and ReLUs ==finds an exact copy surprisingly hard to learn==.", [arrow("in", "blk"), arrow("blk", "out")]),
        R("And the gradient fades on its way back through every layer. ResNet's idea fixes both with one move: ++give the input a path around the layers++."),
      ], { source: `${W} Part 3` }),
    S("c06-pic", "picture", "Picture it: track changes",
      st(box("doc", "original essay", 250, 260), box("ed", "teacher's edits", 750, 260), code("res", "final = original + edits", 500, 430, H)),
      [
        R("Think of a teacher correcting your essay with track changes. She does not rewrite the whole essay; she keeps your original and writes only the edits."),
        R("If the essay is already good, she writes nothing and the original passes through. ==Final = original + edits==. Writing only the edits is much easier than rewriting everything.", [appear("res")]),
      ], { source: "new analogy" }),
    S("c06-build1", "build", "Build one block",
      st(chip("x", "x", 90, 330), box("c1", "3×3 conv", 270, 330), box("c2", "3×3 conv", 450, 330), label("fx", "F(x)", 560, 250, H),
        char("plus", "+", 620, 330), box("relu", "ReLU", 740, 330, H), chip("out", "F(x) + x", 900, 330, H),
        label("lx", "x carried around", 400, 170, H)),
      [
        R("The input x goes through two 3×3 conv layers. Their output is not the answer. Call it F(x): ==the change to add to x==.", [arrow("x", "c1"), arrow("c1", "c2"), arrow("c2", "plus"), appear("fx")]),
        R("Now a copy of x travels over the top, around both layers, untouched.", [copy("x", [620, 170], "xc"), appear("lx"), arrow("xc", "plus")]),
        R("At the + they meet: output = F(x) + x, followed by a last ReLU. ++The layers only learn the change++, not how to rebuild x.", [appear("relu", "out"), arrow("plus", "relu"), arrow("relu", "out")]),
        R("If doing nothing is best, the layers push their weights toward 0: F(x) = 0 and the output is just x. Easy.", [set("fx", "F(x) = 0"), tone("reason", "xc")]),
      ], { source: `${W} Part 3, Reflect 3-2` }),
    S("c06-build2", "build", "The gradient highway",
      tb("hw"),
      [
        R("Back to the fading signal. In a plain stack each layer multiplies the gradient by 0.5: 0.5, then 0.125 after 3 layers, then 0.001 after 10.", [set(cell("plain: × 0.5", "1 layer"), "0.5"), set(cell("plain: × 0.5", "3 layers"), "0.125"), set(cell("plain: × 0.5", "10 layers"), "0.001"), tone("trap", cell("plain: × 0.5", "10 layers"))]),
        R("With the path around each block, the gradient also flows straight through the +. So each layer's factor becomes 0.5 + 1 = 1.5.", [set(cell("+ x path: × 1.5", "1 layer"), "1.5"), set(cell("+ x path: × 1.5", "3 layers"), "3.375")]),
        R("After 10 layers: 1.5¹⁰ ≈ 58 instead of 0.001. ==The +1 per layer keeps the gradient alive==, so even the first layers learn.", [set(cell("+ x path: × 1.5", "10 layers"), "58"), tone("reason", cell("+ x path: × 1.5", "10 layers"))]),
      ], { source: `${W} Part 3 worked example (gradient highway)` }),
    S("c06-name1", "name", "Name it: skip connection, residual block",
      st(code("n1", "output = F(x) + x", 500, 140), code("n2", "F(x) = residual = the change", 500, 260, H), code("n3", "F(x) = 0 → output = x (easy)", 500, 380, H)),
      [
        R("The path carrying x around the layers is a **skip connection** (also called a residual connection). A block that outputs F(x) + x is a **residual block**.", [appear("n2")]),
        R("F(x) is the residual: the change from the input. So extra residual blocks can at worst do nothing, and depth stops hurting. ResNet is a stack of these blocks.", [appear("n3")], YR("ResNet block = F(x) + x. Kuch nahi seekhna? F(x) = 0, x seedha nikal jaata hai.")),
      ], { source: `${W} Part 3, Key terms` }),
    S("c06-name2", "name", "Name it: inside the block, and the bottleneck",
      st(code("b1", "3×3 conv → BN → ReLU", 500, 80), code("b2", "3×3 conv → BN", 500, 180), code("b3", "+ x, then ReLU", 500, 280),
        code("b4", "channels differ: 1×1 conv on the skip", 500, 400, H), code("b5", "1×1 shrink → 3×3 → 1×1 expand", 500, 510, H)),
      [
        R("Inside a basic ResNet block: two 3×3 convs, each followed by BN, with ReLU after the first; x is added just before the last ReLU."),
        R("If x and F(x) have different channel counts they cannot be added, so a 1×1 conv on the skip path matches them.", [appear("b4")]),
        R("Deep ResNets (50+ layers) use the **bottleneck block**: a 1×1 conv shrinks the channels, a 3×3 works on the slim version, and a 1×1 expands them back. Much cheaper.", [appear("b5")]),
      ], { source: `${W} Part 3 (inside the block)` }),
    S("c06-watch", "watchout", "Watch out: ResNet adds, U-Net concatenates",
      st(code("r", "ResNet: 64 + 64 → still 64 channels", 500, 130, { tone: "reason" }), code("u", "U-Net: [64 | 64] → 128 channels", 500, 260, H),
        code("t", "skip ≠ 'skip the loss' ✗", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Contest 1 asked how U-Net's skips differ from ResNet's. ResNet ==adds== x to F(x) element by element, so the channel count stays the same.", [appear("u")]),
        R("U-Net (L10) !!concatenates!! encoder maps onto decoder maps, stacking channels. Also, a skip connection skips layers, not the loss or the backward pass: ++it is exactly what keeps the backward pass alive++.", [appear("t")]),
      ], { source: "Contest 1 (U-Net vs ResNet skip); worksheet L10" }),
    S("c06-check", "check", "Check: why identity is easy",
      st(code("c", "output = F(x) + x", 500, 280)),
      [R("A worksheet MCQ on the residual block's key property.")],
      { check: {
        prompt: "Why is learning the identity mapping (output = input) easy with a skip connection but hard for a plain block of the same depth?",
        options: ["A residual block only needs F(x) = 0, because the skip adds x automatically; a plain block must build the identity from scratch", "A plain block receives a stronger gradient, so it converges to the identity faster", "Skip connections multiply x by a learnable scalar initialised to 1", "Plain layers cannot represent the identity because ReLU clips negatives"],
        answer: 0,
        why: "With output = F(x) + x, pushing the block's weights toward zero gives F(x) = 0 and the output is exactly x. A plain stack of convs and ReLUs has to construct an exact copy, which is hard to optimise.",
        wrong: { 1: "It is the plain block whose gradient vanishes, not the residual one.", 2: "ResNet adds x unchanged (or through a 1×1 conv when channels differ); there is no learnable scalar.", 3: "Plain blocks can represent it in principle; the problem is that it is hard to learn." },
      }, source: "L6 worksheet MCQ 14" }),
    S("c06-exam", "exam", "Exam line: the residual block answer",
      st(code("e1", "output = F(x) + x", 500, 90), code("e2", "2 × 3×3 conv + BN (+ ReLU), add before last ReLU", 500, 200, H),
        code("e3", "1×1 conv on skip if channels differ", 500, 310, H), code("e4", "0.5¹⁰ ≈ 0.001 vs 1.5¹⁰ ≈ 58", 500, 420, H), code("e5", "solves degradation → 100+ layers", 500, 530, H)),
      [
        R("[[Self-check S4: write output = F(x) + x, say what is inside, and why the gradient does not vanish]].", [appear("e2", "e3")]),
        R("Interview phrasing: \"two convs, BN and ReLU on each, add the input before the last activation\". Then the numbers: the skip adds 1 to each layer's factor, 0.001 becomes 58. End with: it solves degradation.", [appear("e4", "e5")]),
      ], { source: `${W} S4` }),
  ]);

// ===== c07 · Transfer learning: the idea =====
const layerBox = (id, t, y, o = {}) => box(id, t, 300, y, { w: 330, ...o });
C("c07", "Transfer learning: reuse, don't start from scratch",
  "Transfer learning reuses ImageNet-pretrained weights: early layers = general edges/textures (keep), late layers = task-specific (replace the head). Feature extraction freezes the backbone; fine-tuning trains some layers at a low LR.",
  [
    S("c07-why", "why", "600 images and a Friday deadline",
      st(box("d", "600 defect images", 250, 220), box("f", "deadline: Friday", 750, 220),
        code("s", "train from zero → memorises", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Your job: classify manufacturing defects. You have only 600 labelled images and a deadline on Friday. In L5 a network trained from zero needed many epochs on a big dataset."),
        R("==With 600 images it cannot learn good filters from zero==: it would simply memorise them. ++Someone has already learned good filters for us++, on millions of photos.", [appear("s")]),
      ], { source: `${W} Part 1 hook` }),
    S("c07-pic", "picture", "Picture it: an experienced photographer",
      st(box("ph", "experienced photographer", 300, 260), box("job", "new job: factory parts", 720, 260), code("t", "teach only the new job", 500, 420, H)),
      [
        R("You hire an experienced photographer for a new job: shooting factory parts. You do not teach them what light, edges or focus are. They already know.", [arrow("ph", "job")]),
        R("You only teach what is new: which parts matter and how to label them. If the job is very different, you also retrain a few of their later habits. ==Keep the general skill, retrain the specific part==.", [appear("t")]),
      ], { source: "new analogy" }),
    S("c07-build", "build", "Keep the early layers, swap the last",
      st(layerBox("a", "edges", 80), layerBox("b", "textures", 180), layerBox("c", "shapes", 280), layerBox("d", "object parts", 380),
        layerBox("e", "1,000 ImageNet classes", 480), box("n", "3 defect classes", 760, 480, { w: 230, hidden: true }),
        label("g", "general", 640, 130), label("s", "specific", 640, 330, H)),
      [
        R("Start from a network already trained on ImageNet, over a million labelled photos in 1,000 classes. ==Its early layers learned edges and textures==; middle layers, shapes and parts."),
        R("Edges and textures look the same in a factory photo, so keep them. Only the last layer is tied to ImageNet's classes.", [appear("s"), tone("trap", "e")]),
        R("So swap it for a new layer with 3 outputs, one per defect.", [hide("e"), appear("n")]),
        R("Lock the old layers (grey) and train only the new one. ++600 images can fit one small layer++.", [tone("muted", "a", "b", "c", "d"), tone("reason", "n")]),
        R("Very different images? Also unlock the later layers, gently.", [tone("reason", "c", "d")]),
      ], { source: `${W} Part 1` }),
    S("c07-name1", "name", "Name it: transfer learning, backbone, head",
      st(code("n1", "pretrained on ImageNet", 500, 110), code("n2", "backbone = reused body", 500, 230, H), code("n3", "head = new task-specific end", 500, 350, H)),
      [
        R("Reusing a model trained on a big dataset as the start for a new task is **transfer learning**. The reused numbers are **pretrained weights**; ImageNet is the usual source."),
        R("The reused feature-extracting body is the **backbone**. The new task-specific end you replace and train is the **head**.", [appear("n2", "n3")]),
      ], { source: `${W} Key terms` }),
    S("c07-name2", "name", "Name it: freezing, feature extraction, fine-tuning",
      st(code("f1", "freeze: weights never change", 500, 110), code("f2", "feature extraction: freeze all, train head", 500, 230, H),
        code("f3", "fine-tuning: train some layers, low LR", 500, 350, H)),
      [
        R("Locking a layer so training never changes it is **freezing**. Freezing the whole backbone and training only a new head is **feature extraction**.", [appear("f2")]),
        R("Continuing to train some or all pretrained layers is **fine-tuning**, always at a low learning rate (LR) so the inherited filters are nudged, not wrecked.", [appear("f3")], YR("feature extraction = poora backbone freeze, sirf head train. Fine-tuning = kuch layers bhi train, par chhote LR se.")),
      ], { source: `${W} Part 1, Key terms` }),
    S("c07-watch", "watchout", "Watch out: fine-tuning at the from-scratch LR",
      st(code("w1", "unfreeze all + from-scratch LR", 500, 110, { tone: "trap" }), code("w2", "val worse than frozen baseline", 500, 220, { tone: "trap" }),
        code("w3", "less data → freeze more", 500, 360, H), code("w4", "fine-tune → low LR", 500, 460, H)),
      [
        R("Worksheet MCQ 7: a team unfreezes every layer on a small satellite set and uses the from-scratch learning rate. !!Validation ends up worse than the frozen baseline!!. Two mistakes at once.", [appear("w3", "w4")]),
        R("First, every unfrozen weight must be constrained by data, so ++less data means freeze more++. Second, the pretrained weights already sit near a good solution; big steps blow them away in the first updates."),
      ], { source: `${W} Reflect 1-1, 1-2; L6 worksheet MCQ 7` }),
    S("c07-exam", "exam", "Exam line: the transfer vocabulary",
      st(code("e1", "early layers general · late layers specific", 500, 150), code("e2", "feature extraction vs fine-tuning (low LR)", 500, 280, H)),
      [
        R("[[Say why it works: early layers learn general edges and textures that transfer; late layers are task-specific, so the head is replaced]].", [appear("e2")]),
        R("Then name the two strategies: feature extraction freezes the backbone; fine-tuning trains some layers at a low LR. Almost nobody trains from scratch on a few hundred images."),
      ], { source: `${W} Part 1 TAKEAWAY` }),
  ]);

// ===== c08 · Decide: data size × similarity =====
const tlRows = tables.tl.rows.map((r) => r.head);
C("c08", "Choosing what to freeze: size × similarity",
  "Mid-sem Q13: 600 images unlike ImageNet → freeze early layers, fine-tune later layers + new head at a low LR. Less data → freeze more; more different → fine-tune deeper.",
  [
    S("c08-why", "why", "Two questions decide everything",
      st(code("q1", "1. How much labelled data?", 500, 200), code("q2", "2. How similar to ImageNet?", 500, 330)),
      [
        R("How much of the backbone should you freeze? The worksheet answers with just two questions about your data."),
        R("First: how much labelled data do you have, a few hundred or tens of thousands? Second: ==do your images look like ImageNet photos==, or are they medical scans, satellite views or factory defects? ++Each answer moves the line between frozen and trained layers++."),
      ], { source: `${W} Part 1 table` }),
    S("c08-build1", "build", "Fill the decision table",
      tb("tl"),
      [
        R("Small and similar: ImageNet features already fit. Freeze the backbone and train a new head.", [set(cell(tlRows[0], "what to do"), "freeze backbone, train new head")]),
        R("Small and different: early edges and textures still help, but later layers must adapt. ==Freeze early, fine-tune later layers + head, low LR==.", [set(cell(tlRows[1], "what to do"), "freeze early, fine-tune later + head, low LR")]),
        R("Large and similar: enough data to adjust everything safely. Fine-tune all layers at a low LR.", [set(cell(tlRows[2], "what to do"), "fine-tune all layers, low LR")]),
        R("Large and different: fine-tune all, or ++train from scratch only if the data are truly huge and truly unlike ImageNet++.", [set(cell(tlRows[3], "what to do"), "fine-tune all, or from scratch if huge")]),
      ], { source: `${W} Part 1 table` }),
    S("c08-build2", "build", "Three cases from the worksheet",
      st(code("a", "600 defects, unlike ImageNet", 300, 110), chip("ra", "small + different", 780, 110, H),
        code("b", "50,000 food photos", 300, 250), chip("rb", "large + similar", 780, 250, H),
        code("c", "300 cats vs dogs", 300, 390), chip("rc", "small + similar", 780, 390, H),
        code("ans", "fine-tune later + head · all · head only", 500, 520, { tone: "look", hidden: true })),
      [
        R("Practice P1(a): 600 defect images, nothing like ImageNet. That is small and different.", [appear("ra")]),
        R("P1(b): 50,000 food photos, close to ImageNet's categories: large and similar. P1(c): 300 cat and dog photos, both already ImageNet classes: small and similar.", [appear("rb", "rc")]),
        R("So: (a) freeze early, fine-tune later layers and head; (b) fine-tune all at a low LR; (c) freeze everything, train only the head.", [appear("ans")]),
      ], { source: `${W} P1` }),
    S("c08-name", "name", "Name it: the two rules and one gotcha",
      st(code("r1", "less data → freeze more", 500, 120), code("r2", "more different → fine-tune deeper", 500, 240), code("r3", "small data: keep BN running stats fixed", 500, 380, H)),
      [
        R("The worksheet's KEY INSIGHT in two rules. Less data means freeze more, because each unfrozen weight needs examples to pin it down. More different from ImageNet means the fine-tuning must reach deeper."),
        R("And one gotcha: when fine-tuning on a small set, also keep the BN running statistics fixed, or a few odd batches shift them and hurt accuracy.", [appear("r3")], YR("kam data → zyada freeze. Alag domain → gehra fine-tune. Hamesha low LR.")),
      ], { source: `${W} Part 1 KEY INSIGHT; L6 worksheet MCQ 9` }),
    S("c08-watch", "watchout", "Watch out: 'freeze everything' for a different domain",
      st(code("w1", "600 X-rays: freeze everything ✗", 500, 120, { tone: "trap" }), code("w2", "late ImageNet features ≠ X-ray features", 500, 240),
        code("w3", "600 X-rays: unfreeze all at high LR ✗", 500, 380, { tone: "trap", hidden: true })),
      [
        R("The tempting wrong answer for a small, different domain is !!freeze everything and train only the head!!. That is the small-and-similar recipe. The later ImageNet features (dog ears, car wheels) do not describe X-rays.", [appear("w2")]),
        R("The opposite mistake, unfreezing everything at a high LR, overfits 600 images and wrecks the filters. ++The right answer sits in between++.", [appear("w3")]),
      ], { source: "Mid-sem Q13 distractors" }),
    S("c08-check", "check", "Check: 600 images, unlike ImageNet",
      st(box("a", "600 images", 300, 280), box("b", "unlike ImageNet", 700, 280)),
      [R("From the mid-sem paper (Q13, 4 marks), reused in Contest 1.")],
      { check: {
        prompt: "You have only 600 labelled images from a domain very unlike ImageNet. How should you use an ImageNet-pretrained CNN?",
        options: ["Freeze the whole backbone and train only a new head", "Freeze the early layers; fine-tune the later layers and a new head at a low learning rate", "Fine-tune every layer at the learning rate used for training from scratch", "Discard the pretrained weights and train from scratch"],
        answer: 1,
        why: "Small and different. Early layers hold general edges and textures that still help, so keep them frozen. Later layers are ImageNet-specific and must adapt, gently, at a low learning rate, together with a new head.",
        wrong: { 0: "That is the small-and-similar recipe; the later ImageNet features do not fit a very different domain.", 2: "600 images cannot constrain every weight, and a high learning rate wrecks the pretrained filters.", 3: "600 images are far too few to learn good filters from zero." },
      }, source: "Mid-sem Q13 (also Contest 1)" }),
    S("c08-exam", "exam", "Exam line: the 400 X-ray answer",
      st(code("e1", "400 images: too few to learn filters", 500, 100), code("e2", "small + different → freeze early", 500, 210, H),
        code("e3", "fine-tune later layers + new head", 500, 320, H), code("e4", "low LR · keep BN stats fixed", 500, 430, H)),
      [
        R("[[Self-check S1: 400 X-rays. Say why pretrained beats scratch, classify the case, and name what you freeze]].", [appear("e2", "e3")]),
        R("Model answer: 400 images are far too few to learn good filters, and pretrained early layers already detect edges and textures. Small and different, so freeze early layers, fine-tune later layers and a new head at a low LR, and keep BN statistics fixed.", [appear("e4")]),
      ], { source: `${W} S1` }),
  ]);

// ===== c09 · Transfer learning in code =====
C("c09", "Freezing and swapping the head in PyTorch",
  "Coding: freeze FIRST (requires_grad = False), THEN swap the head; trainable = in·out + out (512·7 + 7 = 3,591). Swap before freezing → 0 trainable. Partial fine-tuning: unfreeze layer4, two learning rates.",
  [
    S("c09-why", "why", "The function the coding paper asks for",
      st(code("sig", "def freeze_and_swap(net, num_classes):", 500, 220), label("t", "most likely 'write the function'", 500, 320, { tone: "exam" })),
      [
        R("The instructor's coding notebook asks you to write exactly this idea as a function: take a pretrained ResNet18, freeze it, and give it a new head for your classes."),
        R("Then it prints how many parameters can still train. ==Two lines of code, in the right order==, decide whether that number is right or zero."),
      ], { source: `${P} 5` }),
    S("c09-build1", "build", "Write freeze-and-swap line by line",
      st(lines("k", ["for p in net.parameters():", "    p.requires_grad = False", "net.fc = nn.Linear(net.fc.in_features, 7)", "trainable = 512 · 7 + 7 = 3,591"], 500, 100, 110, (i) => (i ? H : {}))),
      [
        R("Loop over every parameter tensor of the network. In ResNet18 that is 11.7 million numbers.", [mark("k1")]),
        R("Set requires_grad = False on each. PyTorch will no longer compute gradients for them, so the optimizer cannot change them.", [appear("k2")]),
        R("Now replace the head. In ResNet it is `net.fc`, whose input is 512 features. A new layer is trainable by default, ==because it was created after the loop==.", [appear("k3")]),
        R("Trainable parameters: only the head, 512 · 7 weights + 7 biases = 3,591 of about 11.2 million.", [appear("k4"), tone("look", "k4")]),
      ], { source: `${P} 5 (verified: trainable 3,591 of 11,180,103)` }),
    S("c09-build2", "build", "Swap first, and the head is frozen too",
      st(code("b1", "net.fc = nn.Linear(512, 7)", 500, 90, { tone: "trap" }), code("b2", "for p in net.parameters():", 500, 190), code("b3", "    p.requires_grad = False", 500, 290),
        code("b4", "trainable = 0", 500, 410, { tone: "trap", hidden: true })),
      [
        R("Now the same two steps in the wrong order. The new head is created first, and then the loop runs over every parameter."),
        R("The loop does not know which layers are new. It freezes the head as well. Trainable parameters: 0. ==The optimizer has nothing to train==, yet no error is raised. ++Freeze first, then swap++.", [appear("b4")]),
      ], { source: `${P} 5; practice variation 6 (find the bug)` }),
    S("c09-build3", "build", "Partial fine-tuning: unfreeze layer4, two LRs",
      st(code("u1", "for p in net.layer4.parameters():", 500, 90), code("u2", "    p.requires_grad = True", 500, 190),
        code("u3", "layer4: LR / 10 = 0.0001", 500, 320, H), code("u4", "fc head: LR = 0.001", 500, 420, H), code("u5", "trainable ≈ 75% (layer4 = 8,393,728)", 500, 530, H)),
      [
        R("Program 6 is the small-and-different recipe in code: freeze all, swap the head, then unfreeze the last stage, `layer4`.", [mark("u1")]),
        R("The optimizer gets two groups: the pretrained layer4 learns slowly at LR/10, the fresh head at the full LR. ==Pretrained parts move gently; new parts move fast==.", [appear("u3", "u4")]),
        R("layer4 alone holds 8,393,728 parameters, so about 75% of the network now trains.", [appear("u5")]),
      ], { source: `${P} 6 (verified: 8,396,806 trainable, LRs [0.0001, 0.001])` }),
    S("c09-name", "name", "Name it: requires_grad and discriminative learning rates",
      st(code("n1", "p.requires_grad = False → frozen", 500, 120), code("n2", "sum(p.numel() for p in net.parameters()", 500, 240, H),
        code("n3", "    if p.requires_grad)", 500, 320, H), code("n4", "optim.Adam([{layer4, LR/10}, {fc, LR}])", 500, 450, H)),
      [
        R("In PyTorch, freezing means `requires_grad = False`. Count trainable parameters by summing `p.numel()` over parameters with `requires_grad` on.", [appear("n2", "n3")]),
        R("Giving the pretrained part a smaller learning rate than the new head is called **discriminative learning rates**. Pass only trainable parameters to the optimizer.", [appear("n4")], YR("pehle freeze, phir naya head. Ulta kiya to trainable = 0.")),
      ], { source: `${P}s 5–6` }),
    S("c09-watch", "watchout", "Watch out: requires_grad does not freeze BN statistics",
      st(code("w1", "requires_grad = False → weights fixed ✓", 500, 120), code("w2", "model.train() → BN running stats still move ✗", 500, 240, { tone: "trap" }),
        code("w3", "model.eval() → BN stats fixed ✓", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Program 9 trains only the head of a frozen ResNet18. A surprise: in training mode, !!the BN running statistics still change!!, even with every requires_grad off. They are updated by forward passes, not by the optimizer."),
        R("That is why the program calls `model.eval()` for a frozen backbone. ++It keeps the running statistics fixed++, which is exactly the small-data gotcha from the decision table.", [appear("w3")]),
      ], { source: `${P} 9 (verified: running stats change after a train-mode pass)` }),
    S("c09-check", "check", "Check: find the bug",
      st(lines("q", ["model.fc = nn.Linear(512, 7)", "for p in model.parameters():", "    p.requires_grad = False"], 500, 180, 100)),
      [R("The instructor's find-the-bug variation. Count what can still train.")],
      { check: {
        prompt: "A student writes: model.fc = nn.Linear(512, 7), then a loop setting p.requires_grad = False for every p in model.parameters(). How many parameters are trainable?",
        options: ["3,591, only the new head", "0, because the loop also froze the new head", "11,180,103, everything", "512"],
        answer: 1,
        why: "The head was created before the loop, so the loop froze it along with the backbone. Nothing can train and the optimizer has nothing to update. Freeze first, then create the head: then 512 · 7 + 7 = 3,591 train.",
        wrong: { 0: "3,591 is the count with the correct order: freeze, then swap.", 2: "The loop set requires_grad = False on every parameter, including the head.", 3: "512 is the head's input size, not a parameter count." },
      }, source: "Coding program 5, practice variation 6" }),
    S("c09-exam", "exam", "Exam line: write it in this order",
      st(code("e1", "1. freeze all (requires_grad = False)", 500, 100), code("e2", "2. net.fc = nn.Linear(in_features, n)", 500, 210, H),
        code("e3", "3. optimizer on net.fc.parameters()", 500, 320, H), code("e4", "4. model.eval() keeps BN stats fixed", 500, 430, H)),
      [
        R("[[In the coding answer: freeze all, then swap the head, then give the optimizer only the trainable parameters]].", [appear("e2", "e3")]),
        R("For the count, write in · out + out: ResNet18 to 7 classes gives 3,591; 10 classes, 5,130; ResNet50 (2,048 features) to 4 classes, 8,196. Mention `model.eval()` for a frozen backbone.", [appear("e4")]),
      ], { source: `${P}s 5, 9; practice variation 4` }),
  ]);

// ===== c10 · Learning-rate schedules =====
C("c10", "Learning-rate schedules and warmup",
  "Plateau → step decay or cosine annealing (lower the LR late to settle); fine-tuning or transformers → warmup and a low LR (protect weights in the unstable first steps).",
  [
    S("c10-why", "why", "A healthy run that stops improving",
      st(label("v", "loss valley", 500, 90), slot("sl", "", 250, 330), slot("sr", "", 750, 330), slot("sm", "", 620, 420), slot("sb", "", 500, 500),
        label("bot", "minimum", 500, 560), chip("ball", "w", 250, 330)),
      [
        R("In L5 a healthy run kept improving, then flattened. More epochs at the same learning rate did not help. Why? Near the bottom of the valley, the step is too big.", [fly("ball", "sr")]),
        R("Each step jumps over the minimum to the other side, then back again. ==It bounces around the minimum without settling==.", [fly("ball", "sl")]),
        R("Smaller steps near the end would drop it into the bottom. ++So lower the learning rate late in training++.", [fly("ball", "sm"), fly("ball", "sb")]),
      ], { source: `${W} Part 4 hook, Reflect 4-1` }),
    S("c10-build1", "build", "Two ways to lower the rate",
      tb("sched"),
      [
        R("Start at 0.1. Plan A cuts the rate by 10× at fixed epochs, 30 and 60: it stays 0.1, then drops to 0.01, then 0.001.", [set(cell("epoch 0", "step: ÷10 at 30, 60"), "0.1"), set(cell("epoch 25", "step: ÷10 at 30, 60"), "0.1"), set(cell("epoch 50", "step: ÷10 at 30, 60"), "0.01"), set(cell("epoch 75", "step: ÷10 at 30, 60"), "0.001"), set(cell("epoch 100", "step: ÷10 at 30, 60"), "0.001")]),
        R("Plan B glides smoothly down a half cosine curve over 100 epochs: 0.1, 0.085, 0.05 at the halfway point, 0.015, then 0.", [set(cell("epoch 0", "cosine"), "0.1"), set(cell("epoch 25", "cosine"), "0.085"), set(cell("epoch 50", "cosine"), "0.05"), set(cell("epoch 75", "cosine"), "0.015"), set(cell("epoch 100", "cosine"), "0")]),
        R("Both start high to move fast and ==end low to settle==. ++Neither needs any new data++.", [tone("reason", cell("epoch 100", "cosine"), cell("epoch 100", "step: ÷10 at 30, 60"))]),
      ], { source: `${W} Part 4 table; cosine values computed as 0.1·(1 + cos(π·t/100))/2` }),
    S("c10-build2", "build", "A gentle start: ramp up first",
      st(chip("w1", "0.02", 140, 400), chip("w2", "0.04", 320, 330, H), chip("w3", "0.06", 500, 260, H), chip("w4", "0.08", 680, 190, H), chip("w5", "0.10", 860, 120, H),
        label("e", "epochs 1 → 5", 500, 520)),
      [
        R("The first steps of a run are the most unstable: fresh layers, statistics not settled. A big step now can blow the loss up.", [mark("w1")]),
        R("So ramp the rate up from near zero over the first few epochs: 0.02, 0.04, 0.06, 0.08, then the full 0.1.", [appear("w2", "w3", "w4", "w5")]),
        R("Use this with large batches, with transformers, and ==when fine-tuning pretrained weights==, where a big first step would wreck them.", [tone("reason", "w1", "w2")]),
      ], { source: `${W} Part 4 table (ramp values are a new example)` }),
    S("c10-name", "name", "Name it: schedule, warmup, step decay, cosine",
      st(code("n1", "warmup: ramp up over first epochs", 500, 100), code("n2", "step decay: ÷10 at milestones", 500, 210), code("n3", "cosine annealing: smooth glide to 0", 500, 320),
        code("n4", "CosineAnnealingLR(optimizer, T_max=epochs)", 500, 450, H)),
      [
        R("A rule that changes the LR during training is a **learning-rate schedule**. Ramping up at the start is **warmup**."),
        R("Cutting by 10× at fixed milestones is **step decay**: classic, simple, effective. Gliding along a cosine curve toward zero is **cosine annealing**: the modern default for the last few percent."),
        R("In PyTorch: `lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)`, stepped once per epoch.", [appear("n4")], YR("plateau → LR ghatao (step ya cosine). Shuruaat → warmup, dheere dheere.")),
      ], { source: `${W} Part 4, In code` }),
    S("c10-watch", "watchout", "Watch out: warmup is not a plateau fix",
      st(code("w1", "plateau at epoch 40 → warmup ✗", 500, 110, { tone: "trap" }), code("w2", "plateau → step decay or cosine ✓", 500, 220, { tone: "reason" }),
        code("w3", "warmup: fresh run is unstable", 500, 350, H), code("w4", "low LR: pretrained weights are precious", 500, 450, H)),
      [
        R("!!Warmup raises the rate at the start!!; it cannot fix a late plateau, which needs the rate to fall. And cosine is not strictly better: step decay is simple and works well.", [appear("w3", "w4")]),
        R("Reflect 4-2: warmup and fine-tuning both want a gentle start, for different reasons. Warmup protects a fresh run from early divergence. ++A low fine-tuning LR protects inherited weights++ from big destructive updates."),
      ], { source: `${W} Reflect 4-2; L6 worksheet MCQs 5, 15` }),
    S("c10-check", "check", "Check: the healthy plateau",
      st(code("c", "healthy run, flat after epoch 40", 500, 280)),
      [R("A worksheet MCQ on picking the schedule for a run that has stopped improving.")],
      { check: {
        prompt: "A ResNet trained on 50,000 ImageNet-like images reaches a healthy plateau at epoch 40. More epochs at the same LR do not improve validation accuracy. Which schedule applies and why?",
        options: ["Warmup: ramp the LR from near zero to escape the plateau", "No schedule: raise the LR to give the optimizer energy", "Switch to Adam with a fixed LR of 0.1", "Step decay or cosine annealing: lower the LR so the model settles into the minimum instead of bouncing around it"],
        answer: 3,
        why: "A high constant rate bounces around the minimum. Lowering it late, by 10× at a milestone or along a cosine curve, lets the model take finer steps and drop into the minimum, gaining the last few percent with no new data.",
        wrong: { 0: "Warmup ramps the rate up at the start of training; it does nothing for a late plateau.", 1: "A higher rate bounces even more.", 2: "A large fixed rate on a new optimizer still cannot settle into the minimum." },
      }, source: "L6 worksheet MCQ 5" }),
    S("c10-exam", "exam", "Exam line: which schedule, and why",
      st(code("e1", "plateau → step or cosine (settle)", 500, 150), code("e2", "fine-tune → low LR + warmup (protect)", 500, 270, H)),
      [
        R("[[Self-check S6: a healthy run plateaued, so add step decay or cosine annealing; lowering the LR late lets it settle into the minimum]].", [appear("e2")]),
        R("Self-check S7: fine-tuning uses a low LR so pretrained weights are not destroyed, and warmup because the first updates with a fresh head are unstable. Worksheet P3(b) is the same story on a small medical set."),
      ], { source: `${W} S6, S7, P3` }),
  ]);

// ===== c11 · Recap =====
C("c11", "Recap and the exam card",
  "Mid-sem Q13 (transfer strategy), Q15 (degradation → skip connections), Q20 (two 3×3 vs 5×5) and the coding programs on shapes, counts and freeze-and-swap.",
  [
    S("c11-recap1", "recap", "Recap: deeper networks",
      st(code("r1", "conv = C_out·C_in·k·k + C_out", 500, 80), code("r2", "two 3×3 = 5×5 field, 18 vs 25", 500, 170),
        code("r3", "AlexNet: ReLU, dropout, augment, GPUs", 500, 260), code("r4", "degradation: deeper plain → higher TRAIN error", 500, 350),
        code("r5", "BN: batch stats train, running stats eval", 500, 440), code("r6", "ResNet: F(x) + x, 0.001 vs 58", 500, 530)),
      [R("Count parameters with C_out · C_in · k · k + C_out and trace shapes with ⌊(n + 2p − k)/s⌋ + 1. Two 3×3 layers see 5×5 with 18 weights instead of 25. Learn each network's lesson, not its layers. A deeper plain net with higher training error is degradation; BN stabilises training, and the skip connection, output = F(x) + x, keeps the gradient alive.")]),
    S("c11-recap2", "recap", "Recap: transfer learning and schedules",
      st(code("r1", "small + similar → freeze backbone, new head", 500, 80), code("r2", "small + different → freeze early, tune late", 500, 170),
        code("r3", "large → fine-tune all, low LR", 500, 260), code("r4", "code: freeze, then swap (3,591)", 500, 350),
        code("r5", "plateau → step/cosine · start → warmup", 500, 440), code("r6", "PDFs on the finish screen", 500, 530, { tone: "exam" })),
      [R("Transfer learning reuses pretrained weights: less data, freeze more; more different, fine-tune deeper; always a low LR. In code, freeze first, then swap the head, and call model.eval() for a frozen backbone. Lower the LR late for a plateau; warm up for fragile starts. The finish screen links the Practice Bank, the Coding Guide and the Syllabus & Exam Guide PDFs.")]),
    S("c11-decide", "recap", "The worksheet's DECIDE table",
      tb("decide"),
      [R("This is the worksheet's DECIDE table, the whole block on one screen. Read the situation on the left, say the action before you look right. Every row was taught above: the size × similarity table, skip connections with BN, the schedules, and the default choice of a pretrained ResNet.")],
      { source: `${W} DECIDE` }),
    S("c11-exam", "exam", "Exam card: what the paper asks from L6",
      st(code("x1", "MCQ: transfer strategy (Mid-sem Q13)", 500, 90), code("x2", "MCQ: degradation → skips (Q15)", 500, 190, H),
        code("x3", "MCQ: 3×3 stack vs 5×5 (Q20, 6 marks)", 500, 290, H), code("x4", "coding: shapes, counts, freeze-swap", 500, 390, H), code("x5", "written: S1, S3–S7 answers", 500, 490, H)),
      [
        R("[[Three mid-sem questions come from this block, all reused in Contest 1: the transfer strategy, degradation and its fix, and two 3×3 vs one 5×5]].", [appear("x2", "x3")]),
        R("The 40% coding section builds these same blocks in PyTorch: predict shapes and parameter counts, freeze and swap the head, and find the bug.", [appear("x4")]),
        R("Written answers come from the self-checks: the 400 X-ray strategy, the residual block, BN train vs test, and the two schedules. Practise them in the PDFs on the finish screen.", [appear("x5")]),
      ], { source: "Mid-sem Q13, Q15, Q20; CNN_Practice_Codes" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "CNN": "Convolutional neural network: a network built from convolution layers whose filter numbers are learned.",
  "ReLU": "Rectified linear unit: max(0, x). Turns negatives into 0; no parameters.",
  "GPU": "Graphics processing unit: hardware that made training big networks fast (AlexNet).",
  "VGG": "Visual Geometry Group (Oxford): the network that stacked small 3×3 filters.",
  "ResNet": "Residual network: built from residual blocks with skip connections; 100+ layers.",
  "BN": "Batch normalization.",
  "LR": "Learning rate: the step size of each weight update.",
  "parameter count": "How many numbers a layer learns. Conv: C_out·C_in·k·k + C_out; BatchNorm: 2C; Linear: in·out + out; ReLU and pooling: 0.",
  "output-size formula": "New side = ⌊(n + 2p − k)/s⌋ + 1 (n input side, p padding, k kernel, s stride). Padding k//2 with stride 1 keeps the size.",
  "receptive field": "The patch of the input that one output value depends on. Two stacked 3×3 convs: 5×5; three: 7×7.",
  "degradation problem": "A deeper plain network having HIGHER training error than a shallower one: an optimization failure, not overfitting.",
  "vanishing gradient": "The gradient shrinking toward 0 as it is multiplied back through many layers (0.5¹⁰ ≈ 0.001), so early layers barely learn.",
  "batch normalization": "BN: per mini-batch, rescale each channel to mean 0, variance 1, then a learned scale γ and shift β. Stable training, higher LR, mild regularization.",
  "running statistics": "The stored averages of BN's batch mean and variance, used at test time after model.eval().",
  "skip connection": "Also residual connection: a path that carries a block's input x around its layers and adds it to their output.",
  "residual block": "A block whose output is F(x) + x: two 3×3 convs with BN and ReLU, x added before the last ReLU (1×1 conv on the skip if channels differ).",
  "bottleneck block": "A cheaper residual block for deep ResNets: 1×1 conv shrinks channels, 3×3 conv, 1×1 conv expands.",
  "transfer learning": "Reusing a model pretrained on a large dataset (ImageNet) as the starting point for a new task.",
  "pretrained weights": "Weights already learned on a big dataset such as ImageNet, reused instead of random starting values.",
  "backbone": "The pretrained feature-extracting body of the network, below the task head.",
  "head": "The task-specific final layer(s) you replace and train, e.g. ResNet's fc.",
  "freezing": "Locking layers so training never changes them; in PyTorch, requires_grad = False.",
  "feature extraction": "Freezing the whole backbone and training only a new head.",
  "fine-tuning": "Continuing to train some or all pretrained layers at a low learning rate.",
  "discriminative learning rates": "Different learning rates for different parts: e.g. LR/10 for pretrained layer4, full LR for the new head.",
  "learning-rate schedule": "A rule that changes the learning rate during training: warmup, step decay, cosine annealing.",
  "warmup": "Ramping the learning rate up from near zero over the first epochs, to avoid early divergence.",
  "step decay": "Cutting the learning rate by a factor (often 10×) at fixed epoch milestones.",
  "cosine annealing": "Lowering the learning rate smoothly toward zero along a cosine curve.",
  "ImageNet": "The large labelled photo dataset (1,000 classes) most CV backbones are pretrained on.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L6 · Deeper networks and transfer learning", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
