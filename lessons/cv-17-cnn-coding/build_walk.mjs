// Generates walk.json for CV block 17, Coding · the instructor's CNN practice codes (walkthrough v2).
// Edit this file, then run:  node lessons/cv-17-cnn-coding/build_walk.mjs
// and check with:            node lessons/cv-17-cnn-coding/verify_walk.mjs
//
// Stage: a 1000 x 600 box, (x, y) is the CENTRE of each element. No lesson.js and no film: no legacyStep.
// Content source: sources/cv/code/CNN_Practice_Codes_Teacher.md (10 programs, outputs re-run 2026-12-14),
// worksheets L5 (training loop), L6 (transfer learning, BatchNorm, 3x3 vs 5x5), L3 (Sobel).

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), char = E("char");
const H = { hidden: true };
// a code line whose LEFT edge sits at `left` (code boxes are n*18+16 wide)
const cl = (id, t, left, y, o = {}) => code(id, t, left + (Array.from(t).length * 18 + 16) / 2, y, o);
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
const undim = (...ids) => ({ do: "undim", ids });
const mark = (...ids) => ({ do: "mark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const YR = (s) => "Yaad rakho: " + s;

// ---------- tables ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
T("p2count", ["formula", "count"], [
  ["Conv2d(1, 32, 3)", "32·1·9 + 32", "320"],
  ["BatchNorm2d(32)", "2·32", "64"],
  ["Conv2d(32, 32, 3)", "32·32·9 + 32", "9,248"],
  ["BatchNorm2d(32)", "2·32", "64"],
  ["ReLU, MaxPool2d", "none", "0"],
  ["total", "", "9,696"],
], { corner: "layer" });
T("p3trace", ["shape", "count"], [
  ["conv1 3→64", "[1, 64, 224, 224]", "1,792"],
  ["pool1", "[1, 64, 112, 112]", "0"],
  ["conv2 64→128", "[1, 128, 112, 112]", "73,856"],
  ["pool2", "[1, 128, 56, 56]", "0"],
  ["conv3 128→256", "[1, 256, 56, 56]", "295,168"],
  ["pool3", "[1, 256, 28, 28]", "0"],
  ["conv4 256→512", "[1, 512, 28, 28]", "1,180,160"],
  ["pool4", "[1, 512, 14, 14]", "0"],
], { corner: "after" });
T("heads", ["head is", "in"], [
  ["resnet18 / 34", "model.fc", "512"],
  ["resnet50", "model.fc", "2048"],
  ["alexnet, vgg16", "classifier[6]", "4096"],
  ["efficientnet_b0", "classifier[1]", "1280"],
  ["mobilenet_v2", "classifier[1]", "1280"],
  ["densenet121", "classifier", "1024"],
], { corner: "model" });
T("sizes", ["params", "MB"], [
  ["mobilenet_v2", "2,228,996", "8.5"],
  ["densenet121", "6,958,981", "26.5"],
  ["resnet34", "21,286,211", "81.2"],
  ["vgg11_bn", "128,780,034", "491.3"],
], { corner: "model" });
T("r18", ["count", "after"], [
  ["conv1 + bn1", "9,536", "frozen"],
  ["layer1", "147,968", "frozen"],
  ["layer2", "525,568", "frozen"],
  ["layer3", "2,099,712", "frozen"],
  ["layer4", "8,393,728", "frozen"],
  ["fc (6 classes)", "3,078", "new"],
], { corner: "ResNet18 part" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const COLAB = "Instructor's Colab";

// ===================================================================
// c01 · Images as tensors and the conv layer
// ===================================================================
C("c01", "Images as tensors and the conv layer",
  "Every printed shape in the coding section is (N, C, H, W); a Conv2d(in, out, k) changes C to out.",
  [
    S("c01-why", "why", "Ten programs, one kind of question",
      st(box("p1", "write a function", 200, 150, { w: 260 }), box("p2", "print shapes", 500, 150, { w: 220 }), box("p3", "print counts", 800, 150, { w: 220 }),
        code("q", "print(output.shape)  →  ?", 500, 330, H), code("q2", "parameters  →  ?", 500, 430, H)),
      [
        R("The instructor said 40% of the paper is coding, and that \"all the important codes\" sit in one notebook: ten small PyTorch programs that build image networks."),
        R("Every program does the same three things. It ==writes one function==, then prints the shape of what comes out, and prints how many numbers the network learns.", [appear("q", "q2")]),
        R("So if you can predict those printed lines by hand, you can answer almost any question on them. ++Two formulas and one rule do most of the work++. We build them now, from zero."),
      ], { source: `${COLAB} (all 10 programs); instructor's note on the 40% coding weightage` }),
    S("c01-pic", "picture", "Picture it: a stack of trays",
      st(box("t1", "red tray", 300, 140, { w: 200 }), box("t2", "green tray", 330, 230, { w: 200 }), box("t3", "blue tray", 360, 320, { w: 200 }),
        label("hw", "each tray: 224 rows × 224 columns", 360, 410), chip("n", "1 photo", 760, 230, H)),
      [
        R("Think of a colour photo as three egg trays stacked on top of each other. Each tray has 224 rows and 224 columns of cups, and each cup holds one brightness number.", [mark("t1")]),
        R("The red tray says how red each spot is, the green tray how green, the blue tray how blue. A pile of photos is just ==several stacks== side by side. Here we have one photo.", [appear("n")]),
      ], { source: "L1 (an image is an array of numbers)" }),
    S("c01-build1", "build", "Write the size of the stack",
      st(cl("make", "x = torch.randn(1, 3, 224, 224)", 120, 120),
        chip("dN", "1", 200, 280, H), chip("dC", "3", 400, 280, H), chip("dH", "224", 600, 280, H), chip("dW", "224", 800, 280, H),
        label("lN", "how many photos", 200, 350, H), label("lC", "how many trays", 400, 350, H), label("lH", "rows", 600, 350, H), label("lW", "columns", 800, 350, H)),
      [
        R("This line makes a fake photo of random numbers, the way every program tests itself. Read its four sizes from the left.", [mark("make")]),
        R("First: how many photos travel together, here 1. Second: how many trays per photo, here 3 for red, green and blue.", [appear("dN", "lN", "dC", "lC")]),
        R("Last two: the rows and columns of each tray, 224 and 224. ++The order is always photos, trays, rows, columns++. Every printed shape in the ten programs follows it.", [appear("dH", "lH", "dW", "lW")]),
      ], { source: `${COLAB}, program 1 (dummy_input)` }),
    S("c01-name1", "name", "Name it: tensor, channel, batch",
      st(code("shape", "(N, C, H, W)", 500, 130), code("ex", "(1, 3, 224, 224)", 500, 240, H),
        label("abbr", "N batch · C channels · H height · W width", 500, 340, H), label("rgb", "C = 3 for an RGB image", 500, 420, H)),
      [
        R("A block of numbers with several sizes is a **tensor**. PyTorch stores every image, and every layer output, as a tensor.", [appear("ex")]),
        R("Each tray is a **channel**. A colour image has 3: RGB, meaning red, green, blue. The photos that travel together form a **batch**, of size N.", [appear("abbr", "rgb")]),
        R("So the shape is written (N, C, H, W): batch, channels, height, width.", [], YR("shape = (photos, trays, rows, columns) = (N, C, H, W).")),
      ], { source: `${COLAB}; PyTorch convention` }),
    S("c01-build2", "build", "One small window, many trays deep",
      st(box("img", "input: 3 trays", 180, 200, { w: 220 }), box("win", "3×3 window, 3 deep", 500, 200, { w: 250 }), box("out", "1 output tray", 820, 200, { w: 200 }),
        box("many", "64 windows → 64 trays", 780, 360, { w: 300, hidden: true }), label("sum", "multiply, add → one number per spot", 500, 300, H)),
      [
        R("To find patterns, a network slides a small window of learnable weights over the input, here 3 rows by 3 columns. The window is ==as deep as the input==: 3 trays deep.", [arrow("img", "win")]),
        R("At each spot it multiplies the 3×3×3 numbers under it by its weights and adds them up into one number. Sliding everywhere fills one new tray.", [appear("sum"), arrow("win", "out")]),
        R("Use 64 different windows and you get 64 output trays. ++The number of windows decides the output's C++.", [appear("many")]),
      ], { source: "L1 (convolution); L5 (learned filters)" }),
    S("c01-name2", "name", "Name it: Conv2d and kernel",
      st(cl("c", "nn.Conv2d(3, 64, kernel_size=3)", 140, 130), label("a1", "in_channels = 3", 230, 230, H), label("a2", "out_channels = 64", 500, 230, H), label("a3", "kernel_size = 3", 780, 230, H),
        code("res", "(1, 3, 224, 224) → (1, 64, ?, ?)", 500, 380, H)),
      [
        R("The layer that slides windows is **Conv2d**, a two-dimensional convolution layer. Each window of weights is a **kernel** (also called a filter).", [appear("a3")]),
        R("Its first two numbers are in_channels, the input's trays, and out_channels, the number of kernels. ==C goes from 3 to 64==.", [appear("a1", "a2"), appear("res")]),
        R("Stacking such layers makes a CNN, a convolutional neural network. What happens to H and W is the next concept.", [], YR("Conv2d(in, out, k): in = aane wale trays, out = kitne kernels.")),
      ], { source: `${COLAB}, program 1` }),
    S("c01-watch", "watchout", "Watch out: the order of the four numbers",
      st(code("right", "(N, C, H, W) = (1, 3, 224, 224)", 500, 140, { tone: "reason" }), code("wrong", "(1, 224, 224, 3)", 500, 260, { tone: "trap", hidden: true }),
        label("cv", "OpenCV / NumPy image: H × W × C", 500, 340, H), code("in", "Conv2d(3, …) needs C = 3 second", 500, 450, H)),
      [
        R("A common slip: writing the channels last. OpenCV, the image library from L1, reads a photo as height × width × channels, so !!(1, 224, 224, 3)!! looks familiar.", [appear("wrong", "cv")]),
        R("PyTorch wants channels second. Conv2d(3, …) checks that dimension 1 is 3; with the wrong order the program stops with a channel error. ++In every answer, write C right after N++.", [appear("in")]),
      ], { source: "L1 (img.shape); PyTorch convention" }),
    S("c01-exam", "exam", "Exam line: read the shape",
      st(code("e1", "(N, C, H, W)", 500, 180), code("e2", "Conv2d(in, out, k): C → out", 500, 300, H)),
      [
        R("Every shape question starts here. Write the input shape as (N, C, H, W), then go layer by layer.", [appear("e2")]),
        R("[[For each Conv2d, the new C is its out_channels; N never changes]]. Height and width need the formula from the next concept, which is where most marks are won or lost."),
      ], { source: `${COLAB}` }),
  ]);

// ===================================================================
// c02 · The output-size formula
// ===================================================================
const grid = (pre, n, x0, y0, vals, o = {}) => {
  const out = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out.push(char(`${pre}${r}${c}`, vals ? String(vals[r][c]) : "", x0 + c * 50, y0 + r * 58, o));
  return out;
};
const win = (pre, r0, c0) => { const ids = []; for (let r = r0; r < r0 + 3; r++) for (let c = c0; c < c0 + 3; c++) ids.push(`${pre}${r}${c}`); return ids; };
const allIds = (pre, n) => { const ids = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) ids.push(`${pre}${r}${c}`); return ids; };
const five = Array.from({ length: 5 }, () => Array(5).fill("·"));
C("c02", "The output-size formula",
  "side = ⌊(n + 2p − k)/s⌋ + 1: k3 p1 s1 keeps the size, k3 p1 s2 halves it (odd sides round up), k3 p0 takes 2 off.",
  [
    S("c02-why", "why", "How big is the new tray?",
      st(code("q", "(1, 3, 224, 224) → (1, 64, ?, ?)", 500, 160), box("guess", "224? 222? 112?", 500, 300, { w: 260, tone: "trap", hidden: true })),
      [
        R("We know the window count fixes C. But how many rows and columns does the output tray have? The window can only stop where it fits, so the answer depends on ==the window size and how far it jumps==.", [appear("guess")]),
        R("Guessing loses marks: 224, 222 and 112 are all real answers for different settings. ++One small formula settles it every time++. Let us discover it on a 5×5 tray."),
      ], { source: `${COLAB}, programs 1–4` }),
    S("c02-build1", "build", "Slide a 3×3 window over a 5×5 tray",
      st(grid("g", 5, 100, 130, five), label("gl", "input 5×5", 200, 440), grid("o", 3, 650, 188, null, { hidden: true }), label("ol", "output", 700, 440, H),
        code("cnt", "positions per row: ?", 450, 530, H)),
      [
        R("Here is a 5×5 tray. Put the 3×3 window in the top-left corner. That is the first spot, and it gives the first output number.", [tone("look", ...win("g", 0, 0)), appear("o00", "ol")]),
        R("Move one column right. Then once more. ==A third move would hang off the edge==, so the row stops after 3 spots.", [tone("ink", ...win("g", 0, 0)), tone("look", ...win("g", 0, 2)), appear("o01", "o02")]),
        R("Rows work the same way. So the output is 3×3. ++Fitting count = 5 − 3 + 1 = 3++.", [tone("ink", ...win("g", 0, 2)), tone("look", ...win("g", 2, 2)), appear("o10", "o11", "o12", "o20", "o21", "o22"), appear("cnt"), set("cnt", "positions per row: 5 − 3 + 1 = 3")]),
      ], { source: "L1 (convolution); new example" }),
    S("c02-build2", "build", "Add a border of zeros; jump by two",
      st(grid("g", 7, 80, 130, [
        ["0", "0", "0", "0", "0", "0", "0"], ["0", "·", "·", "·", "·", "·", "0"], ["0", "·", "·", "·", "·", "·", "0"], ["0", "·", "·", "·", "·", "·", "0"],
        ["0", "·", "·", "·", "·", "·", "0"], ["0", "·", "·", "·", "·", "·", "0"], ["0", "0", "0", "0", "0", "0", "0"]]),
        code("f1", "5 + 2·1 − 3 + 1 = 5", 720, 200, H), code("f2", "jump 2: ⌊(7 − 3)/2⌋ + 1 = 3", 720, 330, H), label("same", "size kept", 720, 260, { tone: "reason", hidden: true })),
      [
        R("Now add a ring of zeros around the 5×5 tray. It becomes 7×7, so the window fits 7 − 3 + 1 = 5 times. ==The output stays 5×5==, the same as the input.", [appear("f1", "same")]),
        R("Next, let the window jump 2 columns at a time instead of 1. The 7 − 3 = 4 free columns give 4 ÷ 2 = 2 jumps, plus the starting spot: 3 spots. The tray roughly ++halves++.", [appear("f2")]),
      ], { source: "new example" }),
    S("c02-name", "name", "Name it: padding, stride, the formula",
      st(code("f", "side = ⌊(n + 2p − k) / s⌋ + 1", 500, 110), label("n", "n input side · k kernel size", 500, 190, H), label("ps", "p zeros added per edge · s jump", 500, 240, H),
        label("fl", "⌊ ⌋ = round down (Python //)", 500, 290, H),
        cl("py", "def out_size(n, k, s, p):", 180, 390, H), cl("py2", "return (n + 2 * p - k) // s + 1", 230, 460, H)),
      [
        R("The ring of zeros is **padding**, p per edge. The jump is the **stride**, s. Together with the kernel size k they give the **output-size formula**.", [appear("n", "ps")]),
        R("The brackets ⌊ ⌋ mean round down, which Python writes as //. ==Use it for height and width separately==; for square trays they are equal.", [appear("fl")]),
        R("Program 4 types it as a function, word for word. Memorise these two lines.", [appear("py", "py2")], YR("n plus do p, minus k, stride se bhaag, floor, plus ek.")),
      ], { source: `${COLAB}, program 4 (out_size)` }),
    S("c02-build3", "build", "Four shortcuts from one formula",
      st(code("a", "k3 p1 s1: 224 → 224 (kept)", 500, 110), code("b", "pool 2: 224 → 112 (halved, floor)", 500, 210, H),
        code("c", "k3 p1 s2: 25 → 13 (odd rounds up)", 500, 310, H), code("d", "k3 p0 s1: 32 → 30 (minus 2)", 500, 410, H)),
      [
        R("With k = 3, p = 1, s = 1: (224 + 2 − 3)/1 + 1 = 224. ==The size is kept==. Programs 1, 2 and 3 use this on purpose.", [mark("a")]),
        R("Halving the tray by taking the biggest of each 2×2 square behaves like k = 2, s = 2: 224 → 112, and 25 → 12 after rounding down.", [appear("b")]),
        R("With s = 2: ⌊(25 + 2 − 3)/2⌋ + 1 = 12 + 1 = 13, so ++odd sides round up++ here. With p = 0: 32 − 3 + 1 = 30.", [appear("c", "d")]),
      ], { source: `${COLAB}, programs 1, 4, 10` }),
    S("c02-watch", "watchout", "Watch out: forgetting the + 1 or the floor",
      st(code("q", "n = 96, k = 3, s = 2, p = 1", 500, 110), code("w1", "(96 + 2 − 3)/2 = 47.5 ✗", 500, 230, { tone: "trap", hidden: true }),
        code("w2", "⌊95/2⌋ = 47 ✗ (no + 1)", 500, 330, { tone: "trap", hidden: true }), code("ok", "⌊95/2⌋ + 1 = 48 ✓", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Program 4 starts with 96. Two slips are common. First, !!leaving the half in place!!: a side cannot be 47.5.", [appear("w1")]),
        R("Second, rounding down but dropping the + 1, giving 47. The + 1 counts the starting spot of the window.", [appear("w2")]),
        R("Correct: ⌊95/2⌋ + 1 = 47 + 1 = 48. ++Write the formula, then each number++, so a marker sees the method.", [appear("ok")]),
      ], { source: `${COLAB}, program 4` }),
    S("c02-check", "check", "Check: one stride-2 layer",
      st(code("q", "n = 25, k = 3, s = 2, p = 1", 500, 200), code("f", "⌊(n + 2p − k)/s⌋ + 1", 500, 320)),
      [R("Program 4's layer on an odd-sized tray. Type the output side.")],
      { check: {
        prompt: "A Conv2d with kernel_size=3, stride=2, padding=1 receives a tray of side 25. What is the output side? Type a number.",
        answer: "13",
        why: "Use the formula: ⌊(25 + 2·1 − 3)/2⌋ + 1 = ⌊24/2⌋ + 1 = 12 + 1 = 13. A stride-2 conv with padding 1 rounds an odd side up, unlike a 2×2 maximum step, which rounds 25 down to 12. This is why IMG_SIZE 100 gives sides 50, 25, 13 in program 4.",
        wrong: { "12": "12 is ⌊24/2⌋ without the + 1, or what pooling would give. A stride-2 conv with padding 1 gives 13.", "12.5": "Sides are whole numbers: round down first, then add 1." },
      }, source: `${COLAB}, practice variation 3` }),
    S("c02-exam", "exam", "Exam line: the formula, every time",
      st(code("e1", "side = ⌊(n + 2p − k)/s⌋ + 1", 500, 180), code("e2", "keep · halve · minus 2", 500, 300, H)),
      [
        R("Shape questions change one setting at a time: padding 0, stride 2, a new image size. The shortcuts help you check, but ==the formula is what earns the marks==.", [appear("e2")]),
        R("[[Write side = ⌊(n + 2p − k)/s⌋ + 1 with the numbers put in, for every layer that is not size-keeping]]. Then carry the result into the next layer."),
      ], { source: `${COLAB}, program 4` }),
  ]);

// ===================================================================
// c03 · Counting parameters
// ===================================================================
C("c03", "Counting what the layer learns",
  "Conv2d parameters = C_out · C_in · k · k + C_out; with bias=False drop the + C_out.",
  [
    S("c03-why", "why", "How many numbers does the network learn?",
      st(cl("c", "nn.Conv2d(3, 64, 3)", 300, 140), code("q", "learned numbers = ?", 500, 280, H), label("why", "more numbers → more memory, more data needed", 500, 380, H)),
      [
        R("The second kind of printed line is a count: how many numbers inside the network are learned during training. ==Each kernel weight is one such number==.", [appear("q")]),
        R("The count tells you how big the model is, how much memory it needs, and how much data it needs. ++Interviewers and this exam ask for it by hand++, so let us count one conv layer.", [appear("why")]),
      ], { source: `${COLAB}, program 1 (summary)` }),
    S("c03-build", "build", "Count one kernel, then all 64",
      st(box("k", "one kernel: 3 × 3 × 3", 250, 130, { w: 280 }), code("k1", "3·3·3 = 27 weights", 700, 130, H), code("b", "+ 1 extra number = 28", 700, 230, H),
        code("all", "64 kernels × 28 = 1,792", 500, 360, H), code("split", "64·3·3·3 + 64 = 1,728 + 64", 500, 470, H)),
      [
        R("One kernel of Conv2d(3, 64, 3) is 3 rows × 3 columns, and ==3 deep because the input has 3 channels==. That is 27 weights.", [appear("k1")]),
        R("Each kernel also adds one extra number to its sum, a shift that lets the output move up or down. So one kernel learns 28 numbers.", [appear("b")]),
        R("There are 64 kernels, so 64 × 28 = 1,792. Written the other way: 64·3·3·3 weights + 64 shifts = 1,728 + 64 = 1,792.", [appear("all", "split")]),
      ], { source: `${COLAB}, program 1` }),
    S("c03-name", "name", "Name it: parameter and bias",
      st(code("f", "C_out · C_in · k · k + C_out", 500, 130), label("w", "weights", 400, 210, H), label("bb", "biases", 760, 210, H),
        code("nb", "bias=False → C_out · C_in · k · k", 500, 330, H), code("zero", "pooling, activation, reshaping: 0", 500, 440, H)),
      [
        R("Each learned number is a **parameter**. The extra shift per kernel is its **bias**. So a conv layer has C_out · C_in · k · k weights plus C_out biases.", [appear("w", "bb")]),
        R("Program 10 builds a conv with bias=False, so ==drop the + C_out== there.", [appear("nb")]),
        R("Layers that only take a maximum, zero out negatives or reshape learn nothing: 0 parameters. You meet them next.", [appear("zero")], YR("conv count = out × in × k × k + out.")),
      ], { source: `${COLAB}, programs 1, 10` }),
    S("c03-watch", "watchout", "Watch out: in and out swapped, or the depth forgotten",
      st(code("q", "nn.Conv2d(64, 128, 3)", 500, 110), code("w1", "128·3·3 + 128 = 1,280 ✗", 500, 230, { tone: "trap", hidden: true }),
        code("ok", "128·64·9 + 128 = 73,856 ✓", 500, 350, { tone: "reason", hidden: true })),
      [
        R("Students often !!forget that each kernel is C_in deep!!. For Conv2d(64, 128, 3) they write 128·3·3 + 128 = 1,280.", [appear("w1")]),
        R("Each of the 128 kernels is 64 deep: 128·64·3·3 = 73,728 weights, plus 128 biases = 73,856. ++Multiplying in and out gives the same product either way++; the bias is added once per output channel.", [appear("ok")]),
      ], { source: `${COLAB}, program 3 (conv2)` }),
    S("c03-check", "check", "Check: count a conv layer",
      st(cl("q", "nn.Conv2d(16, 32, kernel_size=3)", 160, 220), code("f", "C_out · C_in · k · k + C_out", 500, 340)),
      [R("This is the second conv of program 4. Count its parameters.")],
      { check: {
        prompt: "How many parameters does nn.Conv2d(16, 32, kernel_size=3) have (bias included)? Type a number.",
        answer: "4640",
        why: "Each of the 32 kernels is 16 deep and 3×3: 32·16·3·3 = 4,608 weights. Add one bias per kernel: + 32. Total 4,640. Program 4's three convs have 448, 4,640 and 18,496.",
        wrong: { "4608": "That is the weights only; add 32 biases.", "320": "32·9 + 32 forgets that each kernel is 16 channels deep." },
      }, source: `${COLAB}, program 4` }),
    S("c03-exam", "exam", "Exam line: one line per layer",
      st(code("e1", "conv: C_out·C_in·k·k + C_out", 500, 180), code("e2", "1,792 = 64·3·3·3 + 64", 500, 300, H)),
      [
        R("Count questions are the easiest marks in the section if you write one line per layer and add at the end.", [appear("e2")]),
        R("[[Show the formula with numbers, for example 64·3·3·3 + 64 = 1,792, so a slip in the final sum still earns method marks]]. Next we add the normalising layer, which has its own small count."),
      ], { source: `${COLAB}, program 1` }),
  ]);

// ===================================================================
// c04 · Program 1: conv_block
// ===================================================================
C("c04", "Program 1: the Conv → BatchNorm → ReLU → MaxPool block",
  "conv_block(3, 64, 3) on 224×224 prints torch.Size([1, 64, 112, 112]) and has 1,792 + 128 = 1,920 parameters.",
  [
    S("c04-why", "why", "Four jobs in one small block",
      st(box("j1", "find patterns", 125, 200, { w: 200 }), box("j2", "steady the range", 370, 200, { w: 240 }), box("j3", "drop negatives", 620, 200, { w: 210 }), box("j4", "shrink by half", 865, 200, { w: 210 })),
      [
        R("Program 1 asks for one reusable block. A good block does four jobs in order. First it ==finds patterns== with kernels.", [mark("j1")]),
        R("Then it rescales each channel so the numbers stay in a steady range, which makes training stable. Then it sets negative values to zero, so the network can learn curved, not just straight-line, rules.", [arrow("j1", "j2"), arrow("j2", "j3")]),
        R("Finally it keeps the biggest value in each 2×2 square, halving height and width. ++Smaller trays mean less work for later layers++.", [arrow("j3", "j4")]),
      ], { source: `${COLAB}, program 1` }),
    S("c04-build1", "build", "Write conv_block line by line",
      st(cl("l1", "def conv_block(in_ch, out_ch, k, s=1, p=1):", 30, 70),
        cl("l2", "return nn.Sequential(", 90, 150, H),
        cl("l3", "nn.Conv2d(in_ch, out_ch, k, s, p),", 150, 230, H),
        cl("l4", "nn.BatchNorm2d(out_ch),", 150, 310, H),
        cl("l5", "nn.ReLU(),", 150, 390, H),
        cl("l6", "nn.MaxPool2d(2))", 150, 470, H)),
      [
        R("The header takes the channels, the kernel size, and the stride and padding with defaults 1 and 1. ==Padding 1 with a 3×3 kernel keeps the size==. The notebook spells the names out in full."),
        R("A container runs the layers one after another, in the order listed. First the conv: note PyTorch's order, in, out, kernel, stride, padding.", [appear("l2", "l3")]),
        R("Then the range-steadier, sized by out_ch, because it sees the conv's output. Then the zero-the-negatives step.", [appear("l4", "l5")]),
        R("Last, the 2×2 maximum, which halves the tray. ++The order is conv, steady, negatives, shrink++.", [appear("l6")]),
      ], { source: `${COLAB}, program 1` }),
    S("c04-name1", "name", "Name it: Sequential, BatchNorm2d, ReLU, MaxPool2d",
      st(chip("a", "Conv2d", 120, 160), chip("b", "BatchNorm2d", 360, 160), chip("c", "ReLU", 590, 160), chip("d", "MaxPool2d", 810, 160),
        label("la", "patterns", 120, 230), label("lb", "γ, β per channel", 360, 230, H), label("lc", "max(0, x)", 590, 230, H), label("ld", "2×2 max, halves", 810, 230, H),
        cl("seq", "nn.Sequential(a, b, c, d)", 270, 380, H)),
      [
        R("The range-steadier is **BatchNorm2d**, batch normalization for images. It rescales each channel using the batch's mean and spread, then applies a learned scale γ (gamma) and shift β (beta).", [appear("lb")]),
        R("Zeroing negatives is **ReLU**, the rectified linear unit: max(0, x). The 2×2 maximum is **MaxPool2d**(2).", [appear("lc", "ld")]),
        R("The container that runs layers in order is **nn.Sequential**.", [appear("seq")], YR("Conv → BN → ReLU → Pool: dhoondo, sambhalo, negative hatao, aadha karo.")),
      ], { source: `${COLAB}, program 1; L6 (batch normalization)` }),
    S("c04-build2", "build", "Trace the shape and the count",
      st(code("s0", "(1, 3, 224, 224)", 250, 80), code("s1", "conv → (1, 64, 224, 224)", 300, 170, H), code("s2", "BN, ReLU → same", 220, 260, H), code("s3", "pool → (1, 64, 112, 112)", 300, 350, H),
        code("c1", "conv 1,792", 800, 170, H), code("c2", "BN 2·64 = 128", 800, 260, H), code("c3", "pool 0", 800, 350, H), code("tot", "total 1,920", 800, 470, { hidden: true, tone: "look" })),
      [
        R("Feed program 1's test input, 1×3×224×224. The conv makes 64 channels and, with k 3, p 1, s 1, keeps 224. Its count is 1,792, as we found.", [appear("s1", "c1")]),
        R("BatchNorm2d and ReLU keep the shape. BatchNorm2d learns ==one γ and one β per channel==: 2·64 = 128.", [appear("s2", "c2")]),
        R("MaxPool2d halves 224 to 112 and learns nothing. Printed: torch.Size([1, 64, 112, 112]). ++Total parameters 1,792 + 128 = 1,920++.", [appear("s3", "c3", "tot")]),
      ], { source: `${COLAB}, program 1 (verified output)` }),
    S("c04-name2", "name", "Name it: buffers and running statistics",
      st(code("p", "parameters: γ, β  →  2·C", 500, 130), code("b", "also stored: mean, variance  →  not counted", 500, 250, H),
        label("why", "updated by BatchNorm itself, not by training steps", 500, 350, H)),
      [
        R("BatchNorm2d also keeps, for each channel, an average and a spread of all the values it has seen, to use at test time. These are its **running statistics**: the running mean and running variance.", [appear("b")]),
        R("They are stored as a **buffer**: saved with the model but ==not a parameter==. parameters() does not list them, so counts ignore them.", [appear("why")]),
        R("So BatchNorm2d(C) has 2·C parameters, never 4·C. Program 9 returns to these statistics.", [], YR("BN params = 2C; mean, var buffer hain, count nahi.")),
      ], { source: `${COLAB}, programs 1, 9` }),
    S("c04-watch", "watchout", "Watch out: BatchNorm sized by the input",
      st(cl("bad", "nn.BatchNorm2d(in_ch)  ✗", 220, 140, { tone: "trap" }), cl("good", "nn.BatchNorm2d(out_ch) ✓", 220, 250, { tone: "reason", hidden: true }),
        label("err", "conv gives 64 channels; BatchNorm2d(3) expects 3", 500, 360, H)),
      [
        R("A find-the-bug favourite: !!BatchNorm2d(in_ch)!!. The conv has already turned 3 channels into 64, so a BatchNorm2d built for 3 channels stops the program with a size error.", [appear("err")]),
        R("The rule: every layer after the conv is sized by ++what reaches it++, which is out_ch. The same rule fixes the second conv in program 2, coming next.", [appear("good")]),
      ], { source: `${COLAB}, program 1` }),
    S("c04-check", "check", "Check: a 5×5 variation",
      st(cl("q", "conv_block(3, 32, 5, p=2)", 230, 200), code("in", "input (1, 3, 64, 64)", 500, 320)),
      [R("The notebook's practice variation 1. Count the parameters of the whole block.")],
      { check: {
        prompt: "conv_block(3, 32, 5, padding=2) is Conv2d(3, 32, 5, 1, 2) → BatchNorm2d(32) → ReLU → MaxPool2d(2). How many parameters does the block have? Type a number.",
        answer: "2496",
        why: "Conv: 32·3·5·5 = 2,400 weights + 32 biases = 2,432. BatchNorm2d(32): 2·32 = 64. ReLU and MaxPool2d: 0. Total 2,496. The shape: 64 is kept by k 5, p 2, then pooled to (1, 32, 32, 32).",
        wrong: { "2432": "That is the conv only; add BatchNorm2d's 64.", "2560": "BatchNorm2d has 2·C = 64 parameters, not 4·C = 128: its running mean and variance are buffers." },
      }, source: `${COLAB}, practice variation 1` }),
    S("c04-exam", "exam", "Exam line: program 1",
      st(code("e1", "→ torch.Size([1, 64, 112, 112])", 500, 160), code("e2", "1,792 + 128 = 1,920", 500, 280, H)),
      [
        R("Be ready to write conv_block from memory: nn.Sequential of Conv2d, BatchNorm2d(out_ch), ReLU, MaxPool2d(2).", [appear("e2")]),
        R("[[Then predict: conv_block(3, 64, 3) on 1×3×224×224 prints torch.Size([1, 64, 112, 112]) with 1,920 parameters]]. Twists change the padding, kernel or channels; trace them with the formula."),
      ], { source: `${COLAB}, program 1` }),
  ]);

// ===================================================================
// c05 · Program 2: double conv, two 3x3 vs one 5x5
// ===================================================================
C("c05", "Program 2: the double conv block, and two 3×3 vs one 5×5",
  "double_conv_block(1, 32) on 128×128 → (1, 32, 64, 64), 9,696 parameters; two 3×3 = 18 weights vs 25 for one 5×5 (Mid-sem Q20).",
  [
    S("c05-why", "why", "Deeper blocks, same size",
      st(box("one", "one conv per block", 250, 180, { w: 240 }), box("two", "two convs per block", 720, 180, { w: 280 }),
        label("vgg", "the VGG recipe", 720, 260, H)),
      [
        R("Program 1 shrinks the tray after every conv. VGG, the Visual Geometry Group network from Oxford, found it better to ==stack two convs before each shrink==.", [appear("vgg")]),
        R("Two convs see more of the image and add an extra ReLU before pooling. Program 2 writes this double block for a 1-channel X-ray, using a padding that keeps the size ++for any odd kernel++."),
      ], { source: `${COLAB}, program 2; L6 (VGG)` }),
    S("c05-build1", "build", "Write double_conv_block",
      st(cl("l1", "def double_conv_block(in_ch, out_ch, k=3):", 30, 60),
        cl("l2", "p = k // 2   # 3 → 1, 5 → 2", 90, 130, H),
        cl("l3", "return nn.Sequential(", 90, 200, H),
        cl("l4", "nn.Conv2d(in_ch, out_ch, k, padding=p),", 150, 270, H),
        cl("l5", "nn.BatchNorm2d(out_ch), nn.ReLU(),", 150, 340, H),
        cl("l6", "nn.Conv2d(out_ch, out_ch, k, padding=p),", 150, 410, H),
        cl("l7", "nn.BatchNorm2d(out_ch), nn.ReLU(),", 150, 480, H),
        cl("l8", "nn.MaxPool2d(2))", 150, 550, H)),
      [
        R("First, the padding: p = k // 2. With k = 3 that is 1, with k = 5 it is 2, and in the formula ==n + 2p − k + 1 = n== for every odd k.", [appear("l2")]),
        R("The first conv takes in_ch to out_ch, followed by its BatchNorm2d and ReLU.", [appear("l3", "l4", "l5")]),
        R("The second conv receives out_ch channels, so ++its in_channels is out_ch++, not in_ch. Then BatchNorm2d, ReLU and one pool at the end.", [appear("l6", "l7", "l8"), mark("l6")]),
      ], { source: `${COLAB}, program 2` }),
    S("c05-build2", "build", "Count it in a table",
      tb("p2count", { hidden: ["Conv2d(32, 32, 3):count", "BatchNorm2d(32):count", "total:count", "Conv2d(1, 32, 3):count", "ReLU, MaxPool2d:count"] }),
      [
        R("Program 2 calls double_conv_block(1, 32, 3) on a 1×1×128×128 X-ray. First conv: 32·1·9 + 32 = 320.", [appear("Conv2d(1, 32, 3):count")]),
        R("Each BatchNorm2d(32) has 2·32 = 64. The second conv is 32 deep: 32·32·9 + 32 = 9,248. ReLU and pooling: 0.", [appear("Conv2d(32, 32, 3):count", "BatchNorm2d(32):count", "ReLU, MaxPool2d:count")]),
        R("Total 320 + 64 + 9,248 + 64 = 9,696. The shape: both convs keep 128, the pool halves it, so ==(1, 32, 64, 64)==.", [appear("total:count"), tone("look", "total:count")]),
      ], { source: `${COLAB}, program 2 (verified: output (1, 32, 64, 64) | parameters: 9696)` }),
    S("c05-build3", "build", "Two 3×3 layers see a 5×5 patch",
      st(grid("g", 5, 110, 150, five), label("gl", "input", 210, 460), grid("m", 3, 470, 208, null, { hidden: true }), label("ml", "after 1st 3×3", 520, 400, H),
        char("o", "", 820, 266, H), label("ol", "after 2nd 3×3", 820, 340, H)),
      [
        R("Follow one output number backwards. After the second 3×3 layer, it came from a 3×3 patch of the first layer's output.", [appear("o", "ol", ...allIds("m", 3), "ml"), arrow("m11", "o")]),
        R("Each of those 9 numbers came from its own 3×3 window of the input. Together they cover ==a 5×5 patch of the input==, exactly what one 5×5 kernel sees.", [tone("look", ...allIds("g", 5))]),
        R("Weights per channel pair: two 3×3 layers use 9 + 9 = 18, one 5×5 uses 25. ++Fewer weights, same view, plus an extra ReLU++.", [tone("reason", "o")]),
      ], { source: "L6 Part 2 (2×9 = 18 vs 25); Mid-sem Q20" }),
    S("c05-name", "name", "Name it: receptive field",
      st(code("rf", "two 3×3 = one 5×5 view", 500, 120), code("w", "per pair: 18 vs 25", 500, 230, H),
        code("p", "32→32: 2·(32·32·9) = 18,432", 500, 340, H), code("p2", "32→32: 32·32·25 = 25,600", 500, 440, H)),
      [
        R("The input patch that one output number depends on is its **receptive field**. Two stacked 3×3 layers have a 5×5 receptive field.", [appear("w")]),
        R("Program 2 prints the comparison for 32→32 channels without biases: two 3×3 layers need ==18,432 weights==, one 5×5 needs 25,600. Same view, about 28% fewer weights.", [appear("p", "p2")], YR("do 3×3 = ek 5×5 ka view, 18 vs 25 weights.")),
      ], { source: `${COLAB}, program 2 (two 3x3: 18432 | one 5x5: 25600)` }),
    S("c05-watch", "watchout", "Watch out: Mid-sem Q20's near misses",
      st(code("ok", "18 vs 25; same 5×5 field ✓", 500, 120, { tone: "reason" }), code("t1", "9 vs 25 ✗ (only one layer)", 500, 240, { tone: "trap", hidden: true }),
        code("t2", "two 3×3 see only 3×3 ✗", 500, 350, { tone: "trap", hidden: true }), code("t3", "same weights, more depth ✗", 500, 460, { tone: "trap", hidden: true })),
      [
        R("Mid-sem Q20 (6 marks) asked exactly this: two 3×3 conv layers versus one 5×5. The portal's answer: 18 vs 25 weights, with the same 5×5 receptive field.", [mark("ok")]),
        R("The traps: !!counting only one layer!! (9), thinking stacking keeps a 3×3 view, or saying the counts are equal. ++Each extra 3×3 layer widens the view by 2++: three of them see 7×7.", [appear("t1", "t2", "t3")]),
      ], { source: "Mid-sem Q20; L6 Reflect 1" }),
    S("c05-check", "check", "Check: find the bug in the second conv",
      st(cl("b", "nn.Conv2d(in_ch, out_ch, k, padding=p)", 110, 200, { tone: "trap" }), label("w", "second conv of the block", 500, 280)),
      [R("A student copies the first conv line for the second conv. Spot what happens.")],
      { check: {
        prompt: "In double_conv_block(1, 32), the student writes the SECOND conv as nn.Conv2d(in_ch, out_ch, k, padding=p), the same as the first. What happens when the block runs on a 1×1×128×128 input?",
        options: ["A channel-mismatch error: the second conv expects 1 input channel but receives 32", "It runs and prints (1, 32, 64, 64) with 9,696 parameters", "It runs but the output has 1 channel", "It runs but the output side becomes 32"],
        answer: 0,
        why: "After the first conv, BatchNorm2d and ReLU the tensor has 32 channels. A conv built with in_channels = in_ch = 1 has kernels only 1 deep, so PyTorch stops with an error like 'expected input to have 1 channels, but got 32'. The second conv must be Conv2d(out_ch, out_ch, …).",
        wrong: { 1: "That is the output of the correct block; this one never finishes running.", 2: "out_channels is still 32; the problem is the input side of the layer.", 3: "Padding k // 2 keeps the side; the side is not the issue." },
      }, source: `${COLAB}, program 2` }),
    S("c05-exam", "exam", "Exam line: program 2",
      st(code("e1", "(1, 32, 64, 64) · 9,696", 500, 160), code("e2", "18,432 vs 25,600", 500, 280, H)),
      [
        R("Write the double block with padding = k // 2 and the second conv's in_channels = out_ch.", [appear("e2")]),
        R("[[Predict (1, 32, 64, 64) and 9,696 = 320 + 64 + 9,248 + 64; in theory, two 3×3 layers give the same 5×5 receptive field with 18 instead of 25 weights]]. The variation double_conv_block(3, 16) gives 2,832."),
      ], { source: `${COLAB}, program 2; Mid-sem Q20` }),
  ]);

// ===================================================================
// c06 · Program 3: an nn.Module class and shape tracing
// ===================================================================
C("c06", "Program 3: a model class and shape tracing",
  "SimpleVGG: super().__init__() first, layers as self attributes, forward applies them; 224 → [1, 512, 14, 14], and the test passes only if each conv's in_channels matches the previous out_channels.",
  [
    S("c06-why", "why", "When a list is not enough",
      st(box("seq", "a fixed list of layers", 250, 180, { w: 320 }), box("cls", "your own model class", 740, 180, { w: 300 }),
        label("need", "print after every layer · branch · reuse", 740, 260, H)),
      [
        R("nn.Sequential runs layers in a fixed list. Real models need more: ==printing the shape after each layer==, branching, or using a layer twice.", [appear("need")]),
        R("So program 3 writes a small VGG-style network as a Python class with two parts: one that creates the layers, and one that says how data flows through them. It also prints every shape, ++which is exactly what we must predict++."),
      ], { source: `${COLAB}, program 3` }),
    S("c06-build1", "build", "The class, piece by piece",
      st(cl("l1", "class SimpleVGG(nn.Module):", 30, 60),
        cl("l2", "def __init__(self):", 90, 130, H),
        cl("l3", "super().__init__()", 150, 200, H),
        cl("l4", "self.conv1 = nn.Conv2d(3, 64, 3, padding=1)", 150, 270, H),
        cl("l5", "self.pool1 = nn.MaxPool2d(2, 2)", 150, 340, H),
        cl("l6", "def forward(self, x):", 90, 420, H),
        cl("l7", "x = self.conv1(x)   # print shape", 150, 490, H),
        cl("l8", "x = self.pool1(x); ... return x", 150, 555, H)),
      [
        R("The class inherits from PyTorch's base model class. Its set-up method first calls the parent's set-up with `super().__init__()`, ==always the first line==.", [appear("l2", "l3")]),
        R("Then it creates each layer as an attribute of self: conv1 (3→64), pool1, and so on up to conv4 and pool4. Storing them on self lets PyTorch find their weights.", [appear("l4", "l5")]),
        R("A second method receives the input x, sends it through each layer in turn, prints its shape, and returns the result.", [appear("l6", "l7", "l8")]),
      ], { source: `${COLAB}, program 3` }),
    S("c06-name", "name", "Name it: nn.Module and forward",
      st(code("m", "nn.Module: __init__ builds, forward runs", 500, 120), code("call", "output = model(x)", 500, 240, H),
        label("calls", "model(x) runs forward(x) for you", 500, 320, H), code("sup", "no super().__init__() → AttributeError", 500, 430, { tone: "trap", hidden: true })),
      [
        R("The base class is **nn.Module**. Every PyTorch model inherits from it. The method that sends data through the layers is **forward**.", [appear("call", "calls")]),
        R("You never call forward by hand: ==model(x) calls it== and does some bookkeeping too.", []),
        R("Skip `super().__init__()` and the very first `self.conv1 = …` fails with an AttributeError, because the Module's internals were never set up.", [appear("sup")], YR("init mein banao, forward mein chalao; super pehle.")),
      ], { source: `${COLAB}, program 3` }),
    S("c06-build2", "build", "Trace 224 down to 14",
      tb("p3trace", { hidden: ["conv2 64→128:shape", "pool2:shape", "conv3 128→256:shape", "pool3:shape", "conv4 256→512:shape", "pool4:shape",
        "conv2 64→128:count", "conv3 128→256:count", "conv4 256→512:count"] }),
      [
        R("Each conv has k 3, p 1, s 1, so it keeps the side and only changes channels. Each pool halves the side. Start: conv1 gives [1, 64, 224, 224], pool1 [1, 64, 112, 112]."),
        R("conv2 makes 128 channels at 112, pool2 halves to 56. conv3 makes 256 at 56, pool3 gives 28.", [appear("conv2 64→128:shape", "pool2:shape", "conv3 128→256:shape", "pool3:shape")]),
        R("conv4 makes 512 at 28, and pool4 prints ==[1, 512, 14, 14]==: 224 halved four times.", [appear("conv4 256→512:shape", "pool4:shape"), tone("look", "pool4:shape")]),
        R("Counts: 64·3·9 + 64 = 1,792; 128·64·9 + 128 = 73,856; 295,168; 1,180,160. Total 1,550,976.", [appear("conv2 64→128:count", "conv3 128→256:count", "conv4 256→512:count")]),
      ], { source: `${COLAB}, program 3 (verified trace; total params 1,550,976)` }),
    S("c06-build3", "build", "The test case and how it fails",
      st(cl("t1", "try: model(torch.randn(1, 3, 224, 224))", 60, 110), cl("t2", "→ \"Test Case 1 Passed\"", 120, 200, { tone: "reason", hidden: true }),
        cl("bug", "self.conv2 = nn.Conv2d(32, 128, 3, padding=1)", 60, 320, { tone: "trap", hidden: true }),
        cl("t3", "→ \"Test Case 1 Failed: … 32 channels …\"", 120, 410, { tone: "trap", hidden: true })),
      [
        R("The notebook ends with a checker. It builds the model and pushes a 1×3×224×224 image through it inside try / except. ==If nothing crashes, it prints \"Test Case 1 Passed\"==.", [appear("t2")]),
        R("When does it fail? Only when the chain of channels breaks. If conv2 is declared with 32 input channels while conv1 gives 64, the run stops.", [appear("bug")]),
        R("The except branch catches the error and prints \"Test Case 1 Failed\" with PyTorch's message. ++Each conv's in_channels must equal the previous conv's out_channels++.", [appear("t3")]),
      ], { source: `${COLAB}, program 3 (test_model_instantiation)` }),
    S("c06-check", "check", "Check: a smaller input",
      st(code("q", "SimpleVGG on (1, 3, 128, 128)", 500, 200), label("h", "4 × (conv keeps, pool halves)", 500, 300)),
      [R("Same SimpleVGG, smaller photo. Type the side printed after pool4.")],
      { check: {
        prompt: "SimpleVGG (four conv k=3 p=1 + MaxPool2d(2, 2) pairs) receives a 1×3×128×128 image. What height (= width) is printed after pool4? Type a number.",
        answer: "8",
        why: "The convs keep the side; each of the four pools halves it: 128 → 64 → 32 → 16 → 8. So pool4 prints [1, 512, 8, 8]. The channels still end at 512 because they depend only on the conv definitions, not on the image size.",
        wrong: { "16": "16 is after pool3; pool4 halves once more.", "14": "14 is the answer for a 224 input; here the input is 128." },
      }, source: `${COLAB}, program 3` }),
    S("c06-exam", "exam", "Exam line: program 3",
      st(code("e1", "[1, 512, 14, 14] · 1,550,976", 500, 160), code("e2", "in_channels = previous out", 500, 280, H)),
      [
        R("Be able to write the class skeleton: nn.Module, `super().__init__()`, layers on self, forward that returns x.", [appear("e2")]),
        R("[[Predict the eight printed shapes, ending at [1, 512, 14, 14], and say the test fails only if a conv's in_channels does not match the previous out_channels]]."),
      ], { source: `${COLAB}, program 3` }),
  ]);

// ===================================================================
// c07 · Program 4: stride, flatten, Linear
// ===================================================================
C("c07", "Program 4: stride-2 convs, flatten and the final layer",
  "StridedNet on 2×3×96×96: (2, 16, 48, 48), (2, 32, 24, 24), (2, 64, 12, 12), flatten → (2, 9216), Linear → (2, 2); compute the 9,216, never type it.",
  [
    S("c07-why", "why", "From a stack of trays to class scores",
      st(code("t", "(2, 64, 12, 12)", 250, 200), code("s", "(2, 2) scores", 760, 200, H), label("q", "how?", 500, 200, { tone: "look" })),
      [
        R("Convs give trays of numbers, but a class-predicting network must end with ==one score per class== for each image: here 2 classes, so a (2, 2) result for 2 images.", [appear("s")]),
        R("Program 4 shows the full road. It shrinks with stride-2 convs instead of pooling, then lays every number of each image out in one long row, then mixes that row into class scores. ++The length of that row must be computed exactly++."),
      ], { source: `${COLAB}, program 4` }),
    S("c07-build1", "build", "Three stride-2 convs",
      st(code("s0", "(2, 3, 96, 96)", 500, 70),
        code("s1", "conv1 3→16, s2: (2, 16, 48, 48)", 500, 170, H), code("s2", "conv2 16→32, s2: (2, 32, 24, 24)", 500, 270, H), code("s3", "conv3 32→64, s2: (2, 64, 12, 12)", 500, 370, H),
        code("f", "⌊(96 + 2 − 3)/2⌋ + 1 = 48", 500, 490, { tone: "reason", hidden: true })),
      [
        R("Two images of 96×96 arrive. Each conv has k 3, s 2, p 1, so ==each one halves the side==: ⌊(96 + 2 − 3)/2⌋ + 1 = 48.", [appear("s1", "f")]),
        R("conv2 takes 16 channels to 32 and 48 to 24. conv3 takes 32 to 64 and 24 to 12.", [appear("s2", "s3")]),
        R("So the last tray stack is (2, 64, 12, 12). A stride-2 conv ++learns how to shrink++, where pooling just takes a maximum. The batch size 2 never changes."),
      ], { source: `${COLAB}, program 4 (verified shapes)` }),
    S("c07-build2", "build", "Lay each image out in one row",
      st(code("in", "(2, 64, 12, 12)", 220, 130), code("out", "(2, 9216)", 760, 130, H), code("m", "64 · 12 · 12 = 9,216", 500, 260, H),
        cl("l1", "x = torch.flatten(x, 1)", 280, 380, H), label("keep", "keep dim 0 (the batch), join the rest", 500, 460, H)),
      [
        R("For each image, unroll all 64 trays of 12×12 into a single row of numbers. Its length is ==64 · 12 · 12 = 9,216==.", [appear("m")]),
        R("The batch must stay separate: 2 images give 2 rows. So the result is (2, 9216).", [arrow("in", "out"), appear("out")]),
        R("The code joins every dimension from 1 onwards and ++keeps dimension 0, the batch++.", [appear("l1", "keep")]),
      ], { source: `${COLAB}, program 4` }),
    S("c07-name1", "name", "Name it: flatten, Linear, logits",
      st(cl("a", "torch.flatten(x, 1)", 300, 110), cl("b", "nn.Linear(9216, 2)", 300, 210, H), code("f", "Linear count = in · out + out", 500, 320, H),
        code("e", "9216·2 + 2 = 18,434", 500, 420, H)),
      [
        R("Unrolling into a row is **flatten**. The layer that mixes a row of 9,216 numbers into 2 scores is **nn.Linear**(9216, 2), a fully connected layer: every input links to every output.", [appear("b")]),
        R("It has in · out weights plus out biases: ==9,216·2 + 2 = 18,434==.", [appear("f", "e")]),
        R("Its raw scores, before any softmax, are **logits**: one per class per image, shape (2, 2).", [], YR("flatten(x, 1): batch alag rakho, baaki ek line.")),
      ], { source: `${COLAB}, program 4` }),
    S("c07-build3", "build", "Compute the row length in __init__",
      st(cl("l1", "side = img_size", 120, 90),
        cl("l2", "for _ in range(3):", 120, 170, H), cl("l3", "side = out_size(side, 3, 2, 1)", 180, 250, H),
        cl("l4", "self.fc = nn.Linear(64 * side * side, n)", 120, 340, H),
        code("v", "64 → 4,096 · 100 → 10,816 · 224 → 50,176", 500, 470, H)),
      [
        R("The notebook never types 9216. In the set-up method it starts from the image size.", []),
        R("It runs the formula three times, once per stride-2 conv: 96 → 48 → 24 → 12.", [appear("l2", "l3")]),
        R("Then it builds the final layer from the result: Linear(64 · 12 · 12, n). ==Change IMG_SIZE and it still fits==: 64 gives 4,096; 100 gives sides 50, 25, 13 and 10,816; 224 gives 50,176.", [appear("l4", "v")]),
      ], { source: `${COLAB}, program 4; practice variation 3` }),
    S("c07-watch", "watchout", "Watch out: typed sizes and a lost batch",
      st(cl("b1", "nn.Linear(64 * 96 * 96, n)  ✗", 120, 110, { tone: "trap" }), label("e1", "flatten gives 9,216; layer wants 589,824", 500, 190, H),
        cl("b2", "torch.flatten(x)  ✗", 120, 300, { tone: "trap", hidden: true }), label("e2", "(2, 64, 12, 12) → (18432,): batch lost", 500, 380, H)),
      [
        R("Bug 1: !!using the input side in the Linear size!!, 64·96·96. The convs shrank 96 to 12, so the row has 9,216 numbers and the matrix multiply fails with a shape mismatch.", [appear("e1")]),
        R("Bug 2: torch.flatten(x) without the 1 flattens the batch too, giving one row of 18,432. ++Always flatten from dimension 1++.", [appear("b2", "e2")]),
      ], { source: `${COLAB}, practice variation 8` }),
    S("c07-check", "check", "Check: a 64×64 input",
      st(code("q", "StridedNet(img_size=64)", 500, 200), label("h", "three k3 s2 p1 convs, last has 64 channels", 500, 300)),
      [R("Practice variation 3. Find the Linear layer's input size.")],
      { check: {
        prompt: "StridedNet is built with IMG_SIZE = 64 (three convs, each kernel 3, stride 2, padding 1; the last has 64 channels). What is the in_features of self.fc? Type a number.",
        answer: "4096",
        why: "out_size(64) = ⌊63/2⌋ + 1 = 32, then 16, then 8. The last tensor is (N, 64, 8, 8), so one image flattens to 64·8·8 = 4,096 numbers, and the layer is Linear(4096, num_classes).",
        wrong: { "262144": "That is 64·64·64: it uses the input side instead of the shrunken side 8.", "512": "8·8·8 forgets the 64 channels." },
      }, source: `${COLAB}, practice variation 3` }),
    S("c07-exam", "exam", "Exam line: program 4",
      st(code("e1", "(2, 9216) → (2, 2)", 500, 160), code("e2", "Linear: in · out + out", 500, 280, H)),
      [
        R("Expect to predict all five printed shapes and to write out_size and the loop that sizes the final layer.", [appear("e2")]),
        R("[[Write 96 → 48 → 24 → 12, flatten(x, 1) → (2, 64·12·12) = (2, 9216), Linear → (2, 2)]]. For a bug question, the usual culprit is a typed size or a missing 1 in flatten."),
      ], { source: `${COLAB}, program 4` }),
  ]);

// ===================================================================
// c08 · Program 5: freeze and swap the head
// ===================================================================
C("c08", "Program 5: freeze the backbone, swap the head",
  "Freeze FIRST, then swap: ResNet18 with a 7-class head has 3,591 trainable of 11,180,103 (0.032%); ResNet50 with 4 classes, 8,196. Swap first and trainable = 0.",
  [
    S("c08-why", "why", "Do not start from zero",
      st(box("big", "trained on 1.2 M photos", 280, 170, { w: 330 }), box("you", "your 600 photos", 760, 170, { w: 220 }),
        label("knows", "already knows edges, textures, shapes", 280, 260, H), label("last", "only the last layer must change", 760, 260, H)),
      [
        R("Training a deep network from scratch needs huge data. You might have 600 photos. But networks trained on ImageNet, a 1.2 million photo collection, are free to download, and ==their early layers already detect edges, textures and shapes==.", [appear("knows")]),
        R("So we reuse such a network and change only its last layer, which decides between ImageNet's 1000 classes. ++Our task has 7 classes, so that layer must be replaced++.", [appear("last")]),
      ], { source: "L6 Part 1 (transfer learning)" }),
    S("c08-pic", "picture", "Picture it: a trained kitchen, a new menu",
      st(box("k", "kitchen staff: keep", 300, 200, { w: 260, tone: "muted" }), box("m", "menu card: replace", 720, 200, { w: 260, tone: "look" })),
      [
        R("You buy a restaurant with a skilled kitchen. The cooks already chop, fry and plate well. You ==lock the kitchen routine== so nobody changes it.", [dim("k")]),
        R("Only the menu card is new, because your customers order different dishes. You print a fresh card sized for your 7 dishes. Training then only teaches the new card. ++Cheap, fast, and the skills stay intact++."),
      ], { source: "new analogy" }),
    S("c08-build1", "build", "Lock every weight, then add the new layer",
      st(cl("l1", "model = models.resnet18(weights=None)", 40, 70),
        cl("l2", "for param in model.parameters():", 40, 150, H), cl("l3", "param.requires_grad = False", 110, 220, H),
        cl("l4", "model.fc = nn.Linear(model.fc.in_features, 7)", 40, 310, H),
        label("in", "in_features = 512 for ResNet18", 500, 390, H), code("cnt", "trainable: 11,689,512 → ?", 500, 480, H)),
      [
        R("Load ResNet18, an 18-layer residual network (the notebook uses weights=None for speed; a real project loads trained weights). Every one of its 11,689,512 numbers can change.", [appear("cnt")]),
        R("Step 1: loop over every parameter and set requires_grad to False. ==Now nothing can change==.", [appear("l2", "l3")]),
        R("Step 2: replace the last layer, model.fc, with a new Linear that keeps its input size, 512, and outputs 7. ++A newly made layer starts changeable++, so only it will learn.", [appear("l4", "in")]),
      ], { source: `${COLAB}, program 5` }),
    S("c08-name1", "name", "Name it: backbone, head, freeze, gradient",
      st(box("bb", "backbone (locked)", 300, 150, { w: 260, tone: "muted" }), box("hd", "head (new)", 720, 150, { w: 200, tone: "look" }),
        code("rg", "requires_grad = False → no gradient → no change", 500, 300, H), label("pt", "pretrained = trained before on ImageNet", 500, 400, H)),
      [
        R("A network trained earlier on a big dataset is **pretrained**. Its reused body is the **backbone**; the replaced last layer is the **head**.", [appear("pt")]),
        R("Training changes each weight using its **gradient**: how much the error would change if that weight moved a little. requires_grad = False means no gradient is computed, so the weight never moves. That is what we call **freeze**.", [appear("rg")]),
      ], { source: `${COLAB}, program 5; L6 key terms` }),
    S("c08-build2", "build", "Count what is left to learn",
      st(cl("f", "sum(p.numel() for p in net.parameters()", 40, 80), cl("f2", "if p.requires_grad)", 220, 150),
        code("h", "head: 512·7 + 7 = 3,591", 500, 260, H), code("t", "total: 11,180,103", 500, 350, H), code("pc", "3,591 / 11,180,103 = 0.032%", 500, 440, { hidden: true, tone: "look" })),
      [
        R("This one-liner adds up the sizes of parameters that still require a gradient. numel() is the number of elements in a tensor.", []),
        R("Only the new head counts: 512·7 weights + 7 biases = 3,591. The total also shrank, from 11,689,512 to 11,180,103, because ==the old 1000-class head, 513,000 numbers, was thrown away==.", [appear("h", "t")]),
        R("So 3,591 of 11,180,103 learn: 0.032%. ResNet50's head takes 2,048 inputs, so with 4 classes: 2,048·4 + 4 = 8,196.", [appear("pc")]),
      ], { source: `${COLAB}, program 5 (verified: 3,591 of 11,180,103 (0.032%); ResNet50 8196)` }),
    S("c08-name2", "name", "Name it: trainable, optimizer, learning rate",
      st(cl("o", "optim.Adam(model.fc.parameters(), lr=0.0005)", 30, 120), code("tr", "trainable = requires_grad is True", 500, 240, H),
        cl("inf", "model.eval(); with torch.no_grad():", 80, 360, H), cl("inf2", "logits.argmax(dim=1)  # (3, 7) → 3 labels", 80, 440, H)),
      [
        R("A parameter that can still change is **trainable**. The tool that moves the trainable numbers is the **optimizer**; Adam is a popular one. ==We hand it only the head's parameters==.", [appear("tr")]),
        R("lr is the **learning rate**: how big each step is. Program 5 uses 0.0005.", []),
        R("To predict, it switches to test behaviour and turns off gradient tracking, runs 3 images to get a (3, 7) result, and picks the biggest score per row with argmax(dim=1).", [appear("inf", "inf2")], YR("pehle freeze, phir naya head; optimizer ko sirf head do.")),
      ], { source: `${COLAB}, program 5` }),
    S("c08-watch", "watchout", "Watch out: swap first, freeze second",
      st(cl("a", "model.fc = nn.Linear(512, 7)", 120, 110, { tone: "trap" }), cl("b", "for p in model.parameters():", 120, 190, { tone: "trap" }), cl("c", "p.requires_grad = False", 190, 260, { tone: "trap" }),
        code("r", "trainable: 0", 500, 380, { tone: "trap", hidden: true }), label("why", "the loop also locks the new head", 500, 460, H)),
      [
        R("The classic find-the-bug: the same two steps in the wrong order. !!The head is created first, then the loop runs!!.", []),
        R("The loop visits every parameter that exists at that moment, including the new head. So everything is locked, the trainable count prints 0, and the optimizer has nothing to move. ++Order matters: freeze, then swap++.", [appear("r", "why")]),
      ], { source: `${COLAB}, practice variation 6` }),
    S("c08-check", "check", "Check: trainable count with 10 classes",
      st(cl("q", "freeze all; model.fc = nn.Linear(512, 10)", 80, 200), code("f", "count where requires_grad", 500, 320)),
      [R("ResNet18, frozen first, then a new 10-class head. Type the trainable count.")],
      { check: {
        prompt: "ResNet18: every parameter is frozen, then model.fc = nn.Linear(model.fc.in_features, 10). What does count_trainable(model) print? Type a number.",
        answer: "5130",
        why: "Only the new head is trainable, because it was created after the freeze. ResNet18's fc takes 512 inputs: 512·10 weights + 10 biases = 5,130. With 7 classes (program 5) it is 3,591.",
        wrong: { "5120": "Weights only; add the 10 biases.", "0": "0 would be right only if the head were made before the freeze loop." },
      }, source: `${COLAB}, practice variation 4` }),
    S("c08-exam", "exam", "Exam line: program 5",
      st(code("e1", "freeze → swap → optimizer(fc)", 500, 160), code("e2", "trainable = in · n + n", 500, 280, H)),
      [
        R("Write freeze_and_swap in two steps and return the net. Count with the one-liner.", [appear("e2")]),
        R("[[ResNet18 + 7 classes: 3,591 of 11,180,103 (0.032%); ResNet50 + 4 classes: 8,196; head made before the freeze: 0]]. Theory pairs with this: small data, similar to ImageNet → freeze the backbone, train the head."),
      ], { source: `${COLAB}, program 5; L6 transfer table` }),
  ]);

// ===================================================================
// c09 · Program 6: unfreeze layer4, two learning rates
// ===================================================================
C("c09", "Program 6: unfreeze the last stage, two learning rates",
  "Freeze all, new head, unfreeze layer4: 8,393,728 + 3,078 = 8,396,806 trainable (75.11%); param groups give layer4 LR/10 and the head LR → [0.0001, 0.001].",
  [
    S("c09-why", "why", "When your photos look nothing like ImageNet",
      st(box("im", "ImageNet: dogs, cars", 250, 170, { w: 300 }), box("x", "yours: X-rays, defects", 750, 170, { w: 320 }),
        label("e", "early layers: edges still useful", 500, 290, H), label("l", "late layers: dog-ear detectors, not useful", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Program 5 locked the whole backbone. That works when your photos resemble ImageNet. But X-rays or factory defects ==look nothing like dogs and cars==.", [appear("e")]),
        R("Early layers find edges and textures, which still help. The last layers find ImageNet-specific parts, like dog ears, which do not. ++So the last part of the backbone should learn too++, gently.", [appear("l")]),
      ], { source: "L6 Part 1 (transfer table); Mid-sem Q13" }),
    S("c09-build1", "build", "Three steps: freeze, swap, unlock the last stage",
      st(cl("l1", "for param in net.parameters():", 60, 80), cl("l1b", "param.requires_grad = False", 130, 150),
        cl("l2", "net.fc = nn.Linear(net.fc.in_features, 6)", 60, 240, H),
        cl("l3", "for param in net.layer4.parameters():", 60, 330, H), cl("l3b", "param.requires_grad = True", 130, 400, H),
        code("parts", "trainable parts: ['fc', 'layer4']", 500, 510, { hidden: true, tone: "look" })),
      [
        R("Step 1 is the same freeze loop as before: everything locked.", []),
        R("Step 2 is the same head swap, here for 6 classes.", [appear("l2")]),
        R("Step 3 is new: loop over the parameters of net.layer4, ResNet's last stage, and set requires_grad back to True. The notebook then prints the names of the parts that can learn: ==fc and layer4==.", [appear("l3", "l3b", "parts")]),
      ], { source: `${COLAB}, program 6` }),
    S("c09-build2", "build", "Count with ResNet18's parts",
      tb("r18", { hidden: ["layer4:after", "fc (6 classes):after"] }),
      [
        R("ResNet18's parts and their counts: a first conv and BatchNorm2d, then four stages, layer1 to layer4, then the head. ==layer4 alone holds 8,393,728==, about three quarters of the model."),
        R("After step 3, layer4 and the new head are trainable: 8,393,728 + (512·6 + 6) = 8,393,728 + 3,078 = 8,396,806, which is 75.11% of 11,179,590.", [appear("layer4:after", "fc (6 classes):after"), set("layer4:after", "trainable"), set("fc (6 classes):after", "trainable"), tone("look", "layer4:after", "fc (6 classes):after")]),
      ], { source: `${COLAB}, program 6 (verified: 8,396,806 of 11,179,590 (75.11%))` }),
    S("c09-build3", "build", "Give each part its own step size",
      st(cl("o1", "optimizer = optim.Adam([", 60, 90),
        cl("o2", "{\"params\": model.layer4.parameters(), \"lr\": LR / 10},", 20, 170, H),
        cl("o3", "{\"params\": model.fc.parameters(), \"lr\": LR},", 20, 250, H), cl("o4", "])", 60, 320, H),
        code("p", "[0.0001, 0.001]", 500, 440, { hidden: true, tone: "look" })),
      [
        R("layer4 already knows useful things, so it should move ==slowly==. The new head starts from random numbers, so it should move fast.", []),
        R("The optimizer accepts a list of dictionaries. Each has its own params and its own lr. With LR, the base learning rate, layer4 gets LR / 10.", [appear("o2")]),
        R("The head gets the full LR = 0.001. Printing each group's lr gives [0.0001, 0.001], in the order the groups were listed.", [appear("o3", "o4", "p")]),
      ], { source: `${COLAB}, program 6 (learning rates: [0.0001, 0.001])` }),
    S("c09-name", "name", "Name it: parameter groups",
      st(code("pg", "param_groups: one lr per group", 500, 140), code("dl", "pretrained part: LR/10 · new head: LR", 500, 260, H),
        label("lr", "LR = learning rate", 500, 350, H)),
      [
        R("Each dictionary passed to the optimizer is a **parameter group**, stored in optimizer.param_groups. Different learning rates for different depths are called discriminative learning rates.", [appear("dl", "lr")]),
        R("This is worksheet L6's rule in code: small data, different domain → ==freeze early layers, fine-tune later layers plus the new head at a low learning rate==.", [], YR("purana hissa dheere (LR/10), naya head tez (LR).")),
      ], { source: `${COLAB}, program 6; L6 Part 1` }),
    S("c09-watch", "watchout", "Watch out: unlock order and the full rate",
      st(code("t1", "unfreeze layer4, THEN freeze all ✗", 500, 120, { tone: "trap" }), label("r1", "the second loop re-locks layer4", 500, 200, H),
        code("t2", "fine-tune at the from-scratch LR ✗", 500, 320, { tone: "trap", hidden: true }), label("r2", "big steps wreck pretrained features", 500, 400, H)),
      [
        R("Order matters again. If the layer4 loop runs before the freeze-everything loop, !!the second loop locks layer4 again!! and only the head trains.", [appear("r1")]),
        R("Second trap, from Mid-sem Q13: fine-tuning everything at a from-scratch learning rate. On 600 images, big steps overwrite what the backbone knew. ++Keep the pretrained part's learning rate low++.", [appear("t2", "r2")]),
      ], { source: `${COLAB}, program 6; Mid-sem Q13` }),
    S("c09-check", "check", "Check: the worksheet's strategy table",
      st(box("d", "600 defect images", 300, 220, { w: 240 }), box("n", "unlike ImageNet", 700, 220, { w: 220 })),
      [R("A real worksheet MCQ, the same idea as Mid-sem Q13.")],
      { check: {
        prompt: "You have 600 labelled images of manufacturing defects. The defect textures look nothing like ImageNet photos. According to the worksheet's transfer-learning table, which strategy is correct?",
        options: ["Freeze the entire backbone and train only a new classifier head", "Fine-tune all layers at the same learning rate used for training from scratch", "Freeze early layers, fine-tune later layers plus the new head at a low learning rate", "Discard the pretrained weights and train from scratch on the 600 images"],
        answer: 2,
        why: "Small data plus a different domain: early layers (edges, textures) still transfer, but the later layers must adapt. That is program 6: freeze everything, new head, unlock layer4, and give layer4 a low learning rate (LR/10).",
        wrong: { 0: "Locking the whole backbone (program 5) suits a small dataset that resembles ImageNet.", 1: "A from-scratch learning rate on 600 images overwrites the pretrained features.", 3: "600 images are far too few to learn a deep network from zero." },
      }, source: "L6 worksheet MCQ 1 (same as Mid-sem Q13)" }),
    S("c09-exam", "exam", "Exam line: program 6",
      st(code("e1", "8,396,806 (75.11%)", 500, 160), code("e2", "[{layer4, LR/10}, {fc, LR}]", 500, 280, H)),
      [
        R("Write the three-step function, then the optimizer with two groups.", [appear("e2")]),
        R("[[Trainable = layer4 (8,393,728) + head: with 6 classes 8,396,806, with 10 classes 8,398,858; printed rates [0.0001, 0.001]]]. In theory answers, link it to the worksheet table: small data, unlike ImageNet, so fine-tune the later layers gently while the early layers stay locked."),
      ], { source: `${COLAB}, program 6; practice variation 5` }),
  ]);

// ===================================================================
// c10 · Programs 7-8: where the head lives, model size
// ===================================================================
C("c10", "Programs 7 and 8: where each model keeps its head, and model size",
  "ResNet .fc; AlexNet/VGG .classifier[6]; EfficientNet/MobileNetV2 .classifier[1]; DenseNet .classifier; size MB = params × 4 / 1024².",
  [
    S("c10-why", "why", "Not every model names its head fc",
      st(code("r", "resnet18.fc ✓", 250, 160), code("a", "alexnet.fc ✗", 750, 160, { tone: "trap", hidden: true }), label("q", "AttributeError: no attribute 'fc'", 750, 240, H)),
      [
        R("For ResNet the head is model.fc. Programs 7 and 8 repeat the swap for eight torchvision models (torchvision is PyTorch's library of ready-made models). ==Most of them have no fc==.", [appear("a", "q")]),
        R("Each family stores its last layer somewhere else, sometimes inside a list of layers. So the job is a function, get_head, that ++returns the right layer for each architecture++, and replace_head that swaps it."),
      ], { source: `${COLAB}, programs 7, 8` }),
    S("c10-build1", "build", "Look inside AlexNet's last block",
      st(code("c0", "[0] Dropout", 200, 90), code("c1", "[1] Linear(9216, 4096)", 640, 90), code("c2", "[2] ReLU", 200, 170), code("c3", "[3] Dropout", 640, 170),
        code("c4", "[4] Linear(4096, 4096)", 250, 250), code("c5", "[5] ReLU", 690, 250), code("c6", "[6] Linear(4096, 1000)", 500, 350, { tone: "look", hidden: true }),
        code("eff", "EfficientNet-B0: [0] Dropout, [1] Linear(1280, 1000)", 500, 470, H)),
      [
        R("Print AlexNet and its final part is a Sequential with seven numbered layers, 0 to 6: Linear, ReLU and Dropout layers (Dropout randomly switches off numbers during training).", []),
        R("The last one, ==index 6, is Linear(4096, 1000)==: that is the head. VGG has the same seven-layer block, so its head is also index 6.", [appear("c6")]),
        R("EfficientNet-B0 and MobileNetV2 end with just [Dropout, Linear], so their head is index 1, with 1,280 inputs.", [appear("eff")]),
      ], { source: `${COLAB}, program 7 (verified printouts)` }),
    S("c10-name", "name", "Name it: classifier, and the head table",
      tb("heads", { hidden: ["alexnet, vgg16:head is", "efficientnet_b0:head is", "mobilenet_v2:head is", "densenet121:head is"] }),
      [
        R("Models that do not use fc name their final block **classifier**. ResNets keep model.fc: 512 inputs for ResNet18 and 34, 2,048 for ResNet50."),
        R("AlexNet and VGG: ==classifier[6]==, 4,096 inputs. EfficientNet-B0 and MobileNetV2: classifier[1], 1,280 inputs.", [appear("alexnet, vgg16:head is", "efficientnet_b0:head is", "mobilenet_v2:head is")]),
        R("DenseNet121: its classifier is a single Linear(1024, 1000), not a list, so there is no index.", [appear("densenet121:head is")], YR("ResNet fc; Alex, VGG 6; Efficient, Mobile 1; DenseNet bina index.")),
      ], { source: `${COLAB}, programs 7, 8` }),
    S("c10-build2", "build", "Write get_head and replace_head",
      st(cl("g1", "def get_head(model, arch):", 30, 60),
        cl("g2", "if arch in (\"alexnet\", \"vgg16\"):", 90, 120, H), cl("g2b", "return model.classifier[6]", 150, 180, H),
        cl("g3", "elif arch == \"resnet18\": return model.fc", 90, 240, H),
        cl("r1", "new = nn.Linear(get_head(...).in_features, n)", 30, 310, H),
        cl("r2", "model.classifier[6] = new   # assign to the slot", 30, 380, H),
        cl("bad", "get_head(model, arch) = new  ✗ SyntaxError", 30, 470, { tone: "trap", hidden: true })),
      [
        R("get_head is a chain of if / elif branches, one per family, each returning the layer.", [appear("g2", "g2b", "g3")]),
        R("replace_head freezes all, then builds the new layer from the old head's in_features, so ==the input size is never typed==.", [appear("r1")]),
        R("Then it assigns into the real slot: model.classifier[6], model.fc or model.classifier[1]. ++Python cannot assign to a function call++, so writing get_head(...) = new is a SyntaxError.", [appear("r2", "bad")]),
      ], { source: `${COLAB}, program 7` }),
    S("c10-build3", "build", "Why 80×80 photos still work",
      st(code("o", "outputs: (3, 8) (3, 3) (3, 10) (3, 6)", 500, 110), box("ap", "fixed-size squeezer before the head", 500, 250, { w: 480, hidden: true }),
        code("sz", "AlexNet 6×6 · VGG 7×7 · ResNet 1×1", 500, 380, H)),
      [
        R("Program 7 sends three 80×80 images through AlexNet, VGG16, ResNet18 and EfficientNet-B0 with 8, 3, 10 and 6 classes. The outputs are (3, 8), (3, 3), (3, 10) and (3, 6): ==one row per image, one column per class==."),
        R("But AlexNet was designed for 224×224. Why no error? Each model has an averaging layer before the head that ++always outputs the same grid size++, whatever the input.", [appear("ap", "sz")]),
      ], { source: `${COLAB}, program 7 (verified outputs)` }),
    S("c10-name2", "name", "Name it: AdaptiveAvgPool2d, model size",
      st(code("ap", "AdaptiveAvgPool2d((6, 6)): any H×W → 6×6", 500, 100),
        cl("m1", "def model_size_mb(net):", 120, 210, H), cl("m2", "return n_params * 4 / 1024 ** 2", 180, 280, H),
        label("u", "FP32 = 4 bytes · 1 MB = 1024² bytes", 500, 360, H), code("ex", "25 M params → 95.4 MB · INT8 → 23.8 MB", 500, 460, H)),
      [
        R("That averaging layer is **AdaptiveAvgPool2d**: you give the output size, it picks the window itself.", []),
        R("Program 8 adds **model size**: each parameter is stored in FP32, 32-bit floating point, which takes 4 bytes. Divide by 1024² to get MB, megabytes.", [appear("m1", "m2", "u")]),
        R("So 25 million parameters take ==95.4 MB==. INT8, 8-bit integer storage, uses 1 byte each: 23.8 MB, four times smaller.", [appear("ex")]),
      ], { source: `${COLAB}, program 8; practice variation 10; L19 (quantization)` }),
    S("c10-build4", "build", "Which model fits a 20 MB budget?",
      tb("sizes", { hidden: ["densenet121:MB", "resnet34:MB", "vgg11_bn:MB"], reason: "budget: 20 MB" }),
      [
        R("Program 8 swaps the heads of four models (4, 5, 3 and 2 classes), then measures each. MobileNetV2: 2,228,996 parameters × 4 / 1024² = ==8.5 MB==."),
        R("DenseNet121 is 26.5 MB, ResNet34 81.2 MB and VGG11-BN 491.3 MB. Only MobileNetV2 fits 20 MB, so both `fits` and `smallest` print mobilenet_v2. It is small because it uses cheaper depthwise-separable convs (block 16).", [appear("densenet121:MB", "resnet34:MB", "vgg11_bn:MB"), tone("reason", "mobilenet_v2:MB")]),
      ], { source: `${COLAB}, program 8 (verified sizes)` }),
    S("c10-watch", "watchout", "Watch out: index on the wrong family",
      st(code("t1", "densenet.classifier[1] ✗", 500, 120, { tone: "trap" }), label("r1", "a single Linear cannot be indexed", 500, 200, H),
        code("t2", "vgg16.classifier[1] ✗", 500, 310, { tone: "trap", hidden: true }), label("r2", "index 1 of VGG is a ReLU", 500, 390, H)),
      [
        R("Mixing the families is the usual slip. !!DenseNet121's classifier is one Linear!!, so classifier[1] fails.", [appear("r1")]),
        R("In VGG, classifier[1] is a ReLU, and its index 0 is Linear(25088, 4096), not Dropout as in AlexNet. Only ++index 6 is the head++ for both.", [appear("t2", "r2")]),
      ], { source: `${COLAB}, programs 7, 8 (torchvision printouts)` }),
    S("c10-check", "check", "Check: swap DenseNet's head",
      st(code("q", "densenet121: classifier = Linear(1024, 1000)", 500, 220)),
      [R("Program 8's DenseNet case. Pick the line replace_head needs.")],
      { check: {
        prompt: "In replace_head(model, arch, num_classes), which line correctly replaces the head of densenet121?",
        options: ["model.classifier = nn.Linear(model.classifier.in_features, num_classes)", "model.classifier[1] = nn.Linear(model.classifier[1].in_features, num_classes)", "model.fc = nn.Linear(model.fc.in_features, num_classes)", "get_head(model, arch) = nn.Linear(1024, num_classes)"],
        answer: 0,
        why: "DenseNet121's classifier is one Linear(1024, 1000) with no Sequential around it, so you replace the attribute itself, keeping its 1,024 inputs. With 5 classes the new head has 1024·5 + 5 = 5,125 parameters.",
        wrong: { 1: "Index 1 is the EfficientNet-B0 and MobileNetV2 pattern; DenseNet's classifier cannot be indexed.", 2: "Only ResNets call their head fc.", 3: "Python cannot assign to a function call; assign to the attribute or index." },
      }, source: `${COLAB}, program 8` }),
    S("c10-exam", "exam", "Exam line: programs 7 and 8",
      st(code("e1", "fc · classifier[6] · [1] · classifier", 500, 160), code("e2", "MB = params × 4 / 1024²", 500, 280, H)),
      [
        R("\"Write get_head / replace_head\" is the notebook's most likely write-the-function question.", [appear("e2")]),
        R("[[Learn the head table with in_features (512, 2048, 4096, 1280, 1024), and compute size as params × 4 / 1024² MB]]. Outputs are always (images, classes), and the new head's count is in · classes + classes, for example 1024·5 + 5 for DenseNet."),
      ], { source: `${COLAB}, programs 7, 8; practice variation 9` }),
  ]);

// ===================================================================
// c11 · Program 9: the training loop and eval mode
// ===================================================================
C("c11", "Program 9: the training loop and BatchNorm in eval mode",
  "zero_grad → forward → loss → backward → step; CrossEntropyLoss on logits and integer labels; model.eval() keeps BatchNorm's running statistics fixed, requires_grad = False does not.",
  [
    S("c11-why", "why", "Now actually teach the new head",
      st(box("h", "new head: random numbers", 500, 140, { w: 320 }), label("g", "goal: right class for 8 images", 500, 230, H), label("r", "repeat a small step 5 times", 500, 300, H)),
      [
        R("After the swap, the head holds random numbers, so its predictions are guesses. Program 9 teaches it on 8 images of 64×64 with 4 classes.", [appear("g")]),
        R("Teaching is a loop: guess, measure how wrong, find which way each number should move, move it a little, repeat. ==The same five lines appear in every PyTorch project==, so they are worth learning by heart.", [appear("r")]),
      ], { source: `${COLAB}, program 9; L5 (four-move loop)` }),
    S("c11-build1", "build", "The five lines",
      st(cl("l1", "optimizer.zero_grad()", 120, 80), cl("l2", "logits = model(images)", 120, 160, H), cl("l3", "loss = criterion(logits, labels)", 120, 240, H),
        cl("l4", "loss.backward()", 120, 320, H), cl("l5", "optimizer.step()", 120, 400, H),
        label("a1", "1 clear old gradients", 830, 80), label("a2", "2 predict", 830, 160, H), label("a3", "3 how wrong", 830, 240, H), label("a4", "4 gradients", 830, 320, H), label("a5", "5 move the head", 830, 400, H)),
      [
        R("Line 1 clears the gradients left from the previous step. ==PyTorch adds new gradients to old ones==, so without this they pile up.", []),
        R("Line 2 runs the images through the model to get scores. Line 3 measures how wrong those scores are against the true labels.", [appear("l2", "a2", "l3", "a3")]),
        R("Line 4 computes a gradient for every trainable number. Line 5 lets the optimizer move them. ++Only the head has gradients++, so only it moves.", [appear("l4", "a4", "l5", "a5")]),
      ], { source: `${COLAB}, program 9` }),
    S("c11-name", "name", "Name it: loss, CrossEntropyLoss, training loop",
      st(code("ce", "nn.CrossEntropyLoss()(logits, labels)", 500, 110), label("in", "logits (8, 4) · labels (8,) as 0–3", 500, 190, H),
        code("ls", "1.5592 → 1.2042 → 0.9536 → 0.7847 → 0.6756", 500, 320, H), label("drop", "loss dropped: True", 500, 400, { tone: "reason", hidden: true })),
      [
        R("The number that measures how wrong the scores are is the **loss**. For classes it is **CrossEntropyLoss**: it takes raw logits, ==not softmax outputs==, and integer labels, one class number per image.", [appear("in")]),
        R("The five lines repeated are the **training loop**. L5's four moves: forward, loss, backward, update.", []),
        R("In program 9 the loss falls each step: 1.5592 to 0.6756 after five steps.", [appear("ls", "drop")], YR("zero_grad, forward, loss, backward, step: paanch line ratt lo.")),
      ], { source: `${COLAB}, program 9 (verified losses); L5` }),
    S("c11-build2", "build", "What changed after training?",
      st(code("c1", "backbone weights unchanged: True", 500, 100), code("c2", "running stats unchanged: True", 500, 200, H), code("c3", "head unchanged: False", 500, 300, H),
        code("c4", "after one train-mode pass: False", 500, 430, { tone: "trap", hidden: true })),
      [
        R("The notebook saved copies before training and compares. The backbone's weights did not change: they had no gradient.", []),
        R("BatchNorm's running statistics did not change either, and the head did change. So far, exactly as planned.", [appear("c2", "c3")]),
        R("Then it switches the model to training behaviour and runs the images once more, with gradient tracking switched off. Now ==the running statistics changed==, even though nothing was trained.", [appear("c4")]),
      ], { source: `${COLAB}, program 9 (verified checks)` }),
    S("c11-name2", "name", "Name it: eval mode and torch.no_grad()",
      st(code("tr", "model.train(): BN uses the batch, updates stats", 500, 110), code("ev", "model.eval(): BN uses stored stats", 500, 220, H),
        code("ng", "torch.no_grad(): no gradient tracking only", 500, 330, H), label("both", "inference: eval() + no_grad()", 500, 430, { tone: "reason", hidden: true })),
      [
        R("In training behaviour, BatchNorm2d normalises with the current batch and updates its running statistics on every pass. In **eval mode**, set by model.eval(), it uses the stored ones and Dropout switches off.", [appear("ev")]),
        R("**torch.no_grad()** only stops gradient bookkeeping to save memory. ==It does not change BatchNorm's behaviour==. That is why program 9 calls model.eval() before training a frozen backbone.", [appear("ng", "both")]),
      ], { source: `${COLAB}, program 9; L6 (BatchNorm train vs test)` }),
    S("c11-watch", "watchout", "Watch out: three loop bugs",
      st(code("b1", "no zero_grad → gradients pile up", 500, 110, { tone: "trap" }), code("b2", "softmax before CrossEntropyLoss ✗", 500, 220, { tone: "trap", hidden: true }),
        code("b3", "step() before backward() ✗", 500, 330, { tone: "trap", hidden: true }), code("b4", "frozen backbone in train() → stats drift", 500, 440, { tone: "trap", hidden: true })),
      [
        R("Find-the-bug questions on the loop use a short list. !!Dropping zero_grad!! makes each step use the sum of all earlier gradients.", []),
        R("Applying softmax before CrossEntropyLoss applies it twice, since the loss does it inside. Calling step() before backward() moves with no fresh gradients.", [appear("b2", "b3")]),
        R("And leaving a frozen backbone in training behaviour quietly ++shifts BatchNorm's statistics++.", [appear("b4")]),
      ], { source: `${COLAB}, practice variation 7; program 9` }),
    S("c11-check", "check", "Check: forgetting eval()",
      st(code("q", "BatchNorm + no model.eval() at test time", 500, 220)),
      [R("A real worksheet MCQ on the same idea.")],
      { check: {
        prompt: "Batch normalisation is used during training but model.eval() is never called at inference. What goes wrong and why?",
        options: ["The model runs faster but produces slightly lower accuracy because normalisation adds useful noise during training", "Gradients are computed during inference, wasting memory but not affecting predictions", "Skip connections are disabled because BN gates the residual path at test time", "BN keeps using the current mini-batch statistics instead of stored running averages, so predictions vary with batch composition"],
        answer: 3,
        why: "Without eval(), BatchNorm stays in training behaviour: it normalises each batch with that batch's own mean and variance, so the same image can get a different prediction depending on its batch-mates. eval() switches it to the stored running statistics.",
        wrong: { 0: "Forgetting eval() does not speed anything up; the effect is unstable predictions.", 1: "That describes forgetting torch.no_grad(), which costs memory but leaves BatchNorm's behaviour unchanged.", 2: "BatchNorm and skip connections are independent; nothing gates the residual path." },
      }, source: "L6 worksheet MCQ 4" }),
    S("c11-exam", "exam", "Exam line: program 9",
      st(code("e1", "zero_grad · forward · loss · backward · step", 500, 160), code("e2", "eval() fixes BN stats; no_grad saves memory", 500, 280, H)),
      [
        R("Write train_head: optimizer on model.fc, CrossEntropyLoss, model.eval(), then the five-line loop that records loss.item().", [appear("e2")]),
        R("[[State the order zero_grad, forward, loss, backward, step, and that requires_grad = False does not freeze BatchNorm's running statistics: model.eval() does]]. For a bug question, name the missing or misplaced line and what it breaks."),
      ], { source: `${COLAB}, program 9` }),
  ]);

// ===================================================================
// c12 · Program 10: Sobel as a frozen conv layer
// ===================================================================
const sob = [["0", "0", "0", "1", "1", "1"], ["0", "0", "0", "1", "1", "1"], ["0", "0", "0", "1", "1", "1"]];
const sgrid = () => { const out = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) out.push(char(`s${r}${c}`, sob[r][c], 90 + c * 52, 150 + r * 62)); return out; };
const scol = (c0) => { const ids = []; for (let r = 0; r < 3; r++) for (let c = c0; c < c0 + 3; c++) ids.push(`s${r}${c}`); return ids; };
C("c12", "Program 10: Sobel edge detection as a frozen conv layer",
  "Conv2d(1, 2, 3, padding=0, bias=False) with Gx and Gxᵀ: weight (2, 1, 3, 3), output (1, 2, 30, 30), max |Gx| 4, max |Gy| 0, edge columns [14, 15].",
  [
    S("c12-why", "why", "A conv layer is just a filter",
      st(box("l3", "L3: hand-made edge kernel", 270, 180, { w: 340 }), box("cnn", "CNN: learned kernels", 730, 180, { w: 300 }), label("same", "same sliding sum", 500, 280, H)),
      [
        R("In L3, Canny's second stage found edges with a hand-made 3×3 kernel. In this block, conv layers learn their kernels. ==They are the same operation==: slide, multiply, add.", [appear("same")]),
        R("Program 10 proves it. It writes the hand-made edge kernel into a conv layer's weights and locks them. ++The layer then behaves exactly like the classical filter++."),
      ], { source: `${COLAB}, program 10; L3 (Canny)` }),
    S("c12-build1", "build", "Build the layer and write the kernels in",
      st(cl("l1", "conv = nn.Conv2d(1, 2, 3, padding=0, bias=False)", 20, 70),
        cl("l2", "gx = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]", 20, 150, H),
        cl("l3", "with torch.no_grad():", 20, 230, H), cl("l4", "conv.weight[0, 0] = gx", 90, 300, H), cl("l5", "conv.weight[1, 0] = gx.t()", 90, 370, H),
        cl("l6", "conv.weight.requires_grad = False", 20, 450, H), code("ws", "weight shape (2, 1, 3, 3)", 500, 540, { hidden: true, tone: "look" })),
      [
        R("One input channel (grey image), two output channels, a 3×3 kernel, no padding and no bias. The weight tensor's shape is (out, in, k, k) = ==(2, 1, 3, 3)==.", [appear("ws")]),
        R("gx measures left-to-right change: negative on the left, positive on the right, with weight 2 in the middle row.", [appear("l2")]),
        R("Inside torch.no_grad(), channel 0 gets gx and channel 1 gets its transpose, which measures top-to-bottom change. Then the weight is locked. Without no_grad, PyTorch refuses an in-place write to a weight that needs a gradient.", [appear("l3", "l4", "l5", "l6")]),
      ], { source: `${COLAB}, program 10 (weight: (2, 1, 3, 3) | trainable: False)` }),
    S("c12-name", "name", "Name it: Sobel kernels Gx and Gy",
      st(code("gx", "Gx = [[−1, 0, 1], [−2, 0, 2], [−1, 0, 1]]", 500, 110), code("gy", "Gy = Gxᵀ = [[−1, −2, −1], [0, 0, 0], [1, 2, 1]]", 500, 220, H),
        code("m", "magnitude = √(Gx² + Gy²)", 500, 340, H), label("cnt", "18 weights, 0 trainable", 500, 430, H)),
      [
        R("These are the **Sobel** kernels. Gx responds to left-right change, so it finds vertical edges. Gy, its transpose (rows and columns swapped), finds horizontal edges.", [appear("gy")]),
        R("The edge strength at each spot is ==√(Gx² + Gy²)==, as in L3. The layer has 2·1·3·3 = 18 weights and no bias, all locked: 0 trainable.", [appear("m", "cnt")], YR("Sobel = conv layer jiske weights hum khud likhte hain aur lock kar dete hain.")),
      ], { source: `${COLAB}, program 10; L3` }),
    S("c12-build2", "build", "Slide Gx across the edge",
      st(sgrid(), label("cl", "input columns 13 14 15 16 17 18", 220, 70), code("out", "Gx: ?", 780, 150), code("o13", "col 13: 0", 780, 240, H), code("o14", "col 14: 1 + 2 + 1 = 4", 780, 320, H), code("o15", "col 15: 4", 780, 400, H), code("o16", "col 16: 0", 780, 480, H)),
      [
        R("The 32×32 test image is dark on the left and bright from column 16 on. Here are three rows near the edge, columns 13 to 18.", []),
        R("Window over columns 13–15: all zeros, so Gx = 0. Window over 14–16: only the right column is bright, and the right column of Gx is 1, 2, 1. ==1 + 2 + 1 = 4==.", [tone("look", ...scol(1)), appear("o13", "o14"), set("out", "Gx per column")]),
        R("Window over 15–17: the middle column of Gx is 0, so again 4. Window over 16–18: all bright, so −1 and +1 cancel: 0. ++Edges at output columns 14 and 15++.", [tone("ink", ...scol(1)), tone("look", ...scol(3)), appear("o15", "o16")]),
      ], { source: `${COLAB}, program 10 (max |Gx| 4.0, edge columns [14, 15])` }),
    S("c12-build3", "build", "Read the printed numbers",
      st(code("p1", "output: (1, 2, 30, 30)", 500, 100), code("p2", "max |Gx|: 4.0", 500, 200, H), code("p3", "max |Gy|: 0.0", 500, 300, H), code("p4", "edge columns: [14, 15]", 500, 400, H)),
      [
        R("Shape first: no padding, so ⌊(32 − 3)/1⌋ + 1 = 30, and two output channels: (1, 2, 30, 30).", []),
        R("The largest Gx is 4, as we computed. Gy is 0 everywhere, because going down a column nothing changes: ==a vertical edge has no top-to-bottom change==.", [appear("p2", "p3")]),
        R("Output column j covers input columns j, j+1, j+2, so the step between columns 15 and 16 lights output columns 14 and 15.", [appear("p4")]),
      ], { source: `${COLAB}, program 10 (verified output)` }),
    S("c12-watch", "watchout", "Watch out: shape, bias and the off-by-one",
      st(code("t1", "output 32×32 ✗ (padding is 0)", 500, 110, { tone: "trap" }), code("t2", "weight (1, 2, 3, 3) ✗", 500, 220, { tone: "trap", hidden: true }),
        code("t3", "edge at columns [15, 16] ✗", 500, 330, { tone: "trap", hidden: true }), code("ok", "30×30 · (2, 1, 3, 3) · [14, 15] ✓", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Three slips. !!Keeping 32 when padding is 0!!: the side drops by 2 to 30.", []),
        R("Writing the weight as (in, out, k, k): PyTorch stores (out, in, k, k). Naming input columns 15 and 16 as the edge columns: output columns are shifted by one, so 14 and 15.", [appear("t2", "t3")]),
        R("And counting 20 parameters: bias=False, so 18, and ++none trainable++.", [appear("ok")]),
      ], { source: `${COLAB}, program 10` }),
    S("c12-check", "check", "Check: a bigger image",
      st(code("q", "Sobel conv, padding=0, on (1, 1, 64, 64)", 500, 220)),
      [R("Same Sobel layer, bigger picture. Type the output side.")],
      { check: {
        prompt: "The Sobel conv of program 10 (kernel 3, stride 1, padding 0) is applied to a 1×1×64×64 image. What is the output height (= width)? Type a number.",
        answer: "62",
        why: "⌊(64 + 2·0 − 3)/1⌋ + 1 = 61 + 1 = 62. So the output is (1, 2, 62, 62): two channels, Gx and Gy. With padding 1 it would stay 64.",
        wrong: { "64": "That needs padding 1; with padding 0 a 3×3 kernel removes one pixel at each edge.", "61": "You forgot the + 1 in the formula." },
      }, source: `${COLAB}, program 10` }),
    S("c12-exam", "exam", "Exam line: program 10",
      st(code("e1", "(2, 1, 3, 3) → (1, 2, 30, 30)", 500, 160), code("e2", "max Gx 4 · Gy 0 · [14, 15]", 500, 280, H)),
      [
        R("Write sobel_conv: the Conv2d, the two weight assignments inside torch.no_grad(), then requires_grad = False.", [appear("e2")]),
        R("[[Predict weight (2, 1, 3, 3), output (1, 2, 30, 30), max |Gx| = 1 + 2 + 1 = 4, max |Gy| = 0, edge columns [14, 15]]]. In theory: a conv layer is a learnable filter."),
      ], { source: `${COLAB}, program 10` }),
  ]);

// ===================================================================
// c13 · Recap and exam card
// ===================================================================
C("c13", "Recap and exam card",
  "Two formulas, one rule, ten programs: predict every printed line by hand.",
  [
    S("c13-recap1", "recap", "Recap: the formulas",
      st(code("f1", "side = ⌊(n + 2p − k)/s⌋ + 1", 500, 70), code("f2", "conv = C_out·C_in·k·k + C_out", 500, 160), code("f3", "BatchNorm2d = 2·C", 500, 250),
        code("f4", "Linear = in·out + out", 500, 340), code("f5", "MB = params × 4 / 1024²", 500, 430), code("f6", "ReLU, pool, flatten: 0", 500, 520)),
      [
        R("Everything numeric in the ten programs comes from this card. Shapes: the formula, with (N, C, H, W) and C set by out_channels."),
        R("Counts: conv with its bias, BatchNorm2d with only γ and β, Linear with its bias, and zero for layers that learn nothing. Size: four bytes per parameter in FP32, divided by 1024² for MB.", [mark("f3")]),
      ], { source: `${COLAB}` }),
    S("c13-recap2", "recap", "Recap: the ten programs",
      st(code("a", "1 conv_block → (1, 64, 112, 112) · 1,920", 500, 50), code("b", "2 double → (1, 32, 64, 64) · 9,696", 500, 105), code("c", "3 SimpleVGG → [1, 512, 14, 14]", 500, 160),
        code("d", "4 StridedNet → (2, 9216) → (2, 2)", 500, 215), code("e", "5 freeze, swap → 3,591 (0.032%)", 500, 270), code("f", "6 + layer4 → 8,396,806 · [1e-4, 1e-3]", 500, 325),
        code("g", "7 heads → (3, 8) (3, 3) (3, 10) (3, 6)", 500, 380), code("h", "8 sizes → mobilenet_v2 8.5 MB", 500, 435), code("i", "9 loss 1.5592 → 0.6756", 500, 490), code("j", "10 Sobel → (1, 2, 30, 30) · 4", 500, 545)),
      [
        R("One line per program. Cover the right side of each line and say the printed result aloud. Then write each function once by hand: conv_block, double_conv_block, the model class, out_size, freeze_and_swap, unfreeze_last_stage, get_head and replace_head, model_size_mb, train_head and sobel_conv. On the finish screen, the Coding Guide PDF has every program with its twists."),
      ], { source: `${COLAB}` }),
    S("c13-exam", "exam", "Exam card: what the paper asks",
      st(box("q1", "predict a shape", 200, 120, { w: 220 }), box("q2", "count parameters", 500, 120, { w: 230 }), box("q3", "count trainable", 800, 120, { w: 220 }),
        box("q4", "find the bug", 300, 280, { w: 200 }), box("q5", "write the function", 700, 280, { w: 240 }),
        label("bugs", "swap-then-freeze · no zero_grad · typed fc size · wrong in_channels · no eval()", 500, 420)),
      [
        R("The coding 40% asks five things about these programs: predict a printed shape, count parameters, count trainable parameters, find the bug, and write the function."),
        R("[[Show your working: the formula with numbers for every layer, one count line per layer, and for a bug, the line, what breaks, and the fix]]. The common bugs are on the stage. Theory MCQs reuse Mid-sem Q13 and Q20.", [mark("bugs")]),
      ], { source: `${COLAB}; Mid-sem Q13, Q20` }),
  ]);

// ---------- glossary ----------
const glossary = {
  "CNN": "Convolutional neural network: a network built mostly from conv layers.",
  "RGB": "Red, green, blue: the three colour channels of a colour image.",
  "tensor": "A block of numbers with several sizes, such as (1, 3, 224, 224). PyTorch stores images and layer outputs as tensors.",
  "channel": "One 2-D slice of a tensor (one 'tray'): a colour image has 3; a conv layer outputs one per kernel.",
  "batch": "The images processed together; its size N is the first number of the shape.",
  "Conv2d": "A 2-D convolution layer: nn.Conv2d(in_channels, out_channels, kernel_size, stride, padding).",
  "kernel": "One small window of learnable weights (a filter), as deep as the input's channels.",
  "padding": "Zeros added around each edge (p per edge). k = 3 with p = 1 keeps the size.",
  "stride": "How far the kernel jumps between positions. Stride 2 roughly halves the side.",
  "output-size formula": "side = ⌊(n + 2p − k)/s⌋ + 1 (round down, then add 1).",
  "parameter": "A number the network learns. Conv2d: C_out·C_in·k·k + C_out.",
  "bias": "The one extra learned number per output channel, added to each sum. Off with bias=False.",
  "BatchNorm2d": "Batch normalization for images: normalises each channel, then a learned scale γ and shift β. 2·C parameters.",
  "ReLU": "Rectified linear unit: max(0, x). No parameters.",
  "MaxPool2d": "Keeps the maximum of each window; MaxPool2d(2) halves height and width (rounding down). No parameters.",
  "nn.Sequential": "A container that runs its layers one after another, in order.",
  "running statistics": "BatchNorm's running mean and variance per channel, used in eval mode.",
  "buffer": "A tensor saved with the model but not a parameter (not trained, not counted), such as BatchNorm's running statistics.",
  "receptive field": "The input patch that one output number depends on. Two stacked 3×3 convs: 5×5.",
  "VGG": "Visual Geometry Group network: stacks of 3×3 convs before each pooling step.",
  "nn.Module": "PyTorch's base class for models: build layers in __init__ (after super().__init__()), apply them in forward.",
  "forward": "The method that sends the input through the layers. model(x) calls it.",
  "flatten": "Unroll each image's tensor into one row; torch.flatten(x, 1) keeps the batch dimension.",
  "nn.Linear": "A fully connected layer: every input linked to every output. Parameters in·out + out.",
  "logits": "Raw class scores before softmax, shape (N, classes).",
  "ResNet": "Residual network: a CNN with skip connections. ResNet18's head is model.fc with 512 inputs.",
  "pretrained": "Already trained on a big dataset (ImageNet) and reused.",
  "backbone": "The reused feature-extracting body of a pretrained network.",
  "head": "The final task-specific layer that is replaced, e.g. model.fc.",
  "gradient": "How much the loss would change if a number moved a little; training moves numbers against it.",
  "freeze": "Set requires_grad = False so a parameter gets no gradient and never changes.",
  "trainable": "A parameter with requires_grad = True; counted with sum(p.numel() … if p.requires_grad).",
  "optimizer": "The tool that updates trainable parameters, e.g. optim.Adam(model.fc.parameters(), lr=…).",
  "learning rate": "The step size of each update (lr). Fine-tuning uses a low one.",
  "LR": "Learning rate.",
  "parameter group": "One dictionary in the optimizer's list, with its own params and lr: layer4 at LR/10, head at LR.",
  "classifier": "The name of the final block in AlexNet, VGG, EfficientNet, MobileNetV2 and DenseNet.",
  "AdaptiveAvgPool2d": "Averages to a fixed output size whatever the input size, so small images still reach the head.",
  "model size": "params × 4 bytes in FP32, ÷ 1024² for MB.",
  "FP32": "32-bit floating point: 4 bytes per number.",
  "INT8": "8-bit integer: 1 byte per number, 4× smaller than FP32.",
  "MB": "Megabyte: here 1024² bytes.",
  "loss": "A number measuring how wrong the predictions are; training lowers it.",
  "CrossEntropyLoss": "The classification loss; takes raw logits and integer class labels.",
  "training loop": "zero_grad → forward → loss → backward → step, repeated.",
  "eval mode": "model.eval(): BatchNorm uses stored running statistics and Dropout is off.",
  "torch.no_grad()": "Turns off gradient tracking (saves memory); does not change BatchNorm's mode.",
  "Sobel": "Hand-made 3×3 edge kernels: Gx for left-right change, Gy = Gxᵀ for top-bottom change.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "Coding · The instructor's CNN practice codes", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
