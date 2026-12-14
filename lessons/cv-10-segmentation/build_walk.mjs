// Generates walk.json for CV block 10, L10 · Labelling every pixel (walkthrough v2).
// Edit this file, then run:  node lessons/cv-10-segmentation/build_walk.mjs
// and check with:            node lessons/cv-10-segmentation/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L10.md,
// sources/cv/portal/CV_portal_questions.md (Contest 1, Mid-sem Q9), cv_lecture_10_mcqs.csv, L12 Q27–Q30.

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
const unmark = (...ids) => ({ do: "unmark", ids: ids.flat() });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });
const fly = (id, to) => ({ do: "fly", id, to });
const YR = (s) => "Yaad rakho: " + s;

// ---------- tables ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;
const colCells = (name, col, rows) => (rows ?? tables[name].rows.map((r) => r.head)).map((h) => `${h}:${col}`);

T("trace", ["encoder (down)", "across", "decoder (up)"], [
  ["stage 1", "256×256, save", "→", "256×256 mask"],
  ["stage 2", "128×128, save", "→", "128×128"],
  ["stage 3", "64×64, save", "→", "64×64"],
  ["stage 4", "32×32, save", "→", "32×32"],
  ["base", "16×16 bottleneck", "", ""],
], { corner: "" });
T("skips", ["ResNet skip (L6)", "U-Net skip (L10)"], [
  ["operation", "add: F(x) + x", "concatenate maps"],
  ["connects", "same size, one block", "encoder → decoder"],
  ["purpose", "gradient flow, depth", "sharp detail"],
], { corner: "" });
T("metrics", ["metric"], [
  ["semantic benchmark", "mean IoU"],
  ["medical, tiny foreground", "Dice"],
  ["panoptic scene", "panoptic score"],
  ["any tiny foreground", "never pixel accuracy"],
], { corner: "task" });
T("decide", ["do this"], [
  ["class per pixel only", "semantic: U-Net"],
  ["separate touching objects", "instance: Mask R-CNN"],
  ["classes + IDs, whole scene", "panoptic"],
  ["blurry boundaries", "keep the skips"],
  ["masks off by a pixel", "RoIAlign"],
  ["tiny foreground", "Dice / IoU"],
  ["holes, ragged edges", "closing"],
  ["new segmenter", "fine-tune pretrained"],
], { corner: "situation" });
T("p3", ["type", "model", "metric"], [
  ["count touching cells", "instance", "Mask R-CNN", "Dice / mask AP"],
  ["drivable road", "semantic", "U-Net", "mIoU"],
  ["full street scene", "panoptic", "panoptic model", "PQ"],
], { corner: "task" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "L10";

// 4×4 mask grids for Dice/IoU (worksheet Part 4)
const G1 = ["1111", "1111", "0000", "0000"], P1 = ["0011", "1111", "1100", "0000"];
const gridEls = (pre, rows, x0, y0, o = {}) => rows.flatMap((r, i) => [...r].map((v, j) => char(`${pre}${i}${j}`, o.blank ? "·" : v, x0 + j * 46, y0 + i * 58, { tone: v === "1" && !o.blank ? "look" : "muted", ...(o.hidden ? H : {}) })));
const ov = G1.map((r, i) => [...r].map((v, j) => (v === "1" && P1[i][j] === "1" ? "1" : "0")).join(""));
// 7×7 mask with a hole, for closing
const M0 = ["0000000", "0000000", "0011100", "0010100", "0011100", "0000000", "0000000"];
const MD = ["0000000", "0111110", "0111110", "0111110", "0111110", "0111110", "0000000"];
const ME = ["0000000", "0000000", "0011100", "0011100", "0011100", "0000000", "0000000"];
const setGrid = (pre, rows) => rows.flatMap((r, i) => [...r].map((v, j) => [set(`${pre}${i}${j}`, v)]).flat());
const toneGrid = (pre, rows) => {
  const on = [], off = [];
  rows.forEach((r, i) => [...r].forEach((v, j) => (v === "1" ? on : off).push(`${pre}${i}${j}`)));
  return [tone("look", on), tone("muted", off)];
};

// ===== c01 · Classify every pixel =====
C("c01", "Classify every pixel",
  "A segmenter outputs H × W × C scores (256 × 256 × 4 for 4 classes), not C numbers: it must carry \"where\" all the way to the output.",
  [
    S("c01-why", "why", "\"Tumour: yes\" is not enough",
      st(box("cls", "classifier: \"tumour: yes\"", 280, 200, { w: 330 }), box("sur", "surgeon: which pixels?", 720, 200, { w: 290 }),
        label("gap", "where exactly do I cut?", 720, 290, { tone: "trap", hidden: true })),
      [
        R("A classifier looks at a brain scan and says \"tumour: yes\". Useful, but a surgeon needs more: ==exactly which pixels are tumour==, to know where to cut.", [appear("gap")]),
        R("Earlier networks (L5, L6) answer \"what\" for the whole image. This lecture teaches networks that answer \"what\" ++at every single pixel++."),
      ], { source: `${W} Part 1 (hook)` }),
    S("c01-build", "build", "Four numbers vs a 256 × 256 × 4 map",
      st(box("img", "256 × 256 image", 160, 300, { w: 210 }), box("net1", "classifier", 450, 150, { w: 170 }), code("o1", "4 numbers", 780, 150, H),
        box("net2", "pixel labeller", 450, 450, { w: 200 }), code("o2", "256 × 256 × 4", 780, 450, H), label("n", "4 scores at 65,536 pixels", 780, 530, { tone: "reason", hidden: true })),
      [
        R("Say there are 4 classes. A classifier pools everything down and outputs ==4 numbers==, one score per class. Move the tumour to a corner and the answer stays the same: \"where\" was thrown away on purpose.", [arrow("img", "net1"), arrow("net1", "o1"), appear("o1")]),
        R("A pixel labeller outputs 4 scores at every pixel: a 256 × 256 × 4 map. 256 × 256 = 65,536 locations. Pick the top class at each one.", [arrow("img", "net2"), arrow("net2", "o2"), appear("o2", "n")]),
        R("So ++this network must carry spatial detail all the way to the output++ instead of pooling it away. That one constraint shapes every model in this lecture."),
      ], { source: `${W} Part 1 (output shapes)` }),
    S("c01-name", "name", "Name it: segmentation",
      st(code("def", "segmentation = classify every pixel", 500, 180), code("shape", "output: H × W × C scores", 500, 300), code("ex", "256 × 256 × 4 → 65,536 labels", 500, 420)),
      [
        R("Classifying every pixel of an image, rather than the image as a whole, is **segmentation**. The output is H × W × C: height, width, and one score per class."),
        R("The final label map takes the highest-scoring class at each pixel. Reflect question: a classifier discards \"where\" on purpose; ==a segmenter must not==, because if the object moves, its pixels move too.", [], YR("classify = poori image ka ek label; segment = har pixel ka label.")),
      ], { source: `${W} Part 1; Reflect 2` }),
    S("c01-check", "check", "Check: the output shape",
      st(code("q", "256 × 256 X-ray · lung, heart, background", 500, 300)),
      [R("A worksheet MCQ on output shapes. Count the classes first.")],
      { check: {
        prompt: "A segmentation network receives a 256 × 256 chest X-ray and must label every pixel as lung, heart or background. What is the correct output shape?",
        options: ["256 × 256 × 3, one score per class at every pixel", "256 × 256 × 1, one probability map for the dominant class", "3 numbers, one score per class", "256 × 256 with no channels, a label per pixel"],
        answer: 0,
        why: "Segmentation gives C class scores at every pixel, so the output is H × W × C = 256 × 256 × 3. The label map comes afterwards, by taking the top score at each pixel.",
        wrong: { 1: "One channel only works for a single foreground-versus-background task, not three classes.", 2: "Three numbers is a classifier's output; it has thrown away where things are.", 3: "That is the decoded label map, not the raw network output the loss is computed on." },
      }, source: "L10 worksheet MCQ 1" }),
    S("c01-exam", "exam", "Exam line: classify every pixel",
      st(code("e1", "classifier: C numbers", 500, 200), code("e2", "segmenter: H × W × C", 500, 320)),
      [
        R("[[Segmentation outputs H × W × C (one score per class at every pixel); a classifier outputs only C numbers because global pooling throws away where.]]"),
        R("Shape MCQs count the classes for C. Written answers add the reason: the segmenter must keep spatial detail all the way to the output."),
      ], { source: `${W} Part 1` }),
  ]);

// ===== c02 · Three kinds =====
const cellsAt = [[260, 250], [330, 250]];
C("c02", "Semantic, instance and panoptic segmentation",
  "Semantic = class per pixel (touching same-class objects merge); instance = separate mask per object (things only); panoptic = both, stuff included. Touching cells → instance (Contest 1).",
  [
    S("c02-why", "why", "Count the cells",
      st(chip("c1", "cell", 410, 260), chip("c2", "cell", 530, 260), label("t", "two cells touching", 470, 340),
        code("q", "one blob or two cells?", 500, 460, { tone: "look", hidden: true })),
      [
        R("A pathologist wants the computer to count cells on a slide. Many cells touch each other. If every cell pixel is simply labelled \"cell\", what does the computer see?", []),
        R("It sees ==one connected blob== where there were two cells, and the count is wrong. Labelling the class is not always enough; ++sometimes we need each object on its own.++", [appear("q")]),
      ], { source: `${W} Part 1; Reflect 1` }),
    S("c02-pic", "picture", "Picture it: painting a crowd photo",
      st(box("a", "paint every person red", 500, 140, { w: 360 }), box("b", "give each person a numbered sticker", 500, 280, { w: 460, hidden: true }),
        box("c", "stickers + paint road grey, sky blue", 500, 420, { w: 480, hidden: true })),
      [
        R("Take a crowd photo. Option one: paint every person the same red. You know where people are, but not ==how many==.", []),
        R("Option two: give each person a numbered sticker. Now you can count them, but the road and sky are ignored. Option three: ++do both++, and also paint the road and the sky.", [appear("b", "c")]),
      ], { source: "New analogy for L10 Part 1" }),
    S("c02-build", "build", "Same two cells, three answers",
      st(chip("s1", "cell", 190, 160), chip("s2", "cell", 300, 160), label("sl", "one label: cell", 245, 240),
        chip("i1", "cell 1", 490, 160, H), chip("i2", "cell 2", 640, 160, H), label("il", "two masks, background ignored", 565, 240, H),
        chip("p1", "cell 1", 370, 400, H), chip("p2", "cell 2", 520, 400, H), chip("bg", "slide", 680, 400, H), label("pl", "both + background labelled", 520, 480, H)),
      [
        R("Answer one: every pixel gets a class. The two cells share the class \"cell\", so they ==merge into one region==. The background slide is labelled too.", [tone("look", "s1", "s2")]),
        R("Answer two: each object gets its own mask, cell 1 and cell 2. Now you can count. But the background is ignored: only countable objects get masks.", [appear("i1", "i2", "il")]),
        R("Answer three: every pixel gets a class AND each countable object gets its own ID. ++Cells are separated and the slide is labelled.++", [appear("p1", "p2", "bg", "pl")]),
      ], { source: `${W} Part 1 (three kinds)` }),
    S("c02-name", "name", "Name it: semantic, instance, panoptic, stuff",
      st(code("s", "semantic: class per pixel, merges", 500, 110), code("i", "instance: mask per object", 500, 220), code("p", "panoptic: both, background too", 500, 330),
        code("ts", "things = countable · stuff = background", 500, 450)),
      [
        R("Answer one is **semantic segmentation**. Answer two is **instance segmentation**. Answer three is **panoptic segmentation**, the union of the two."),
        R("Countable objects (cells, cars, people) are \"things\". Shapeless background (road, sky, the glass slide) is **stuff**. Semantic labels both; instance handles only things; panoptic unifies them.", [], YR("semantic = rang, instance = number, panoptic = dono.")),
      ], { source: `${W} Part 1; Key terms` }),
    S("c02-watch", "watchout", "Watch out: semantic cannot separate touching objects",
      st(code("t", "semantic → count touching cells ✗", 500, 160, { tone: "trap" }), code("ok", "instance segmentation ✓", 500, 290, { tone: "reason", hidden: true }),
        code("cc", "semantic + connected components ✗", 500, 420, { tone: "trap", hidden: true })),
      [
        R("The classic trap: semantic segmentation ==knows classes, not objects==. Two touching cells of the same class become one region, so the count comes out too low.", [appear("ok")]),
        R("A near-miss option says \"semantic, then split blobs with connected components\". That fails exactly when objects touch. To count or mask objects one by one, ++use instance segmentation++.", [appear("cc")]),
      ], { source: `${W} Part 1 Key insight; L10 worksheet MCQ 9` }),
    S("c02-check", "check", "Check: touching cells",
      st(chip("c1", "cell", 440, 300), chip("c2", "cell", 560, 300)),
      [R("A real Contest 1 question. Which approach gives one mask per cell?")],
      { check: {
        prompt: "A pathology lab needs a separate mask for each cell, and many cells of the same type touch each other. Which approach fits?",
        options: ["Semantic segmentation with a U-Net", "Instance segmentation (Mask R-CNN)", "Image classification with a ResNet", "Global histogram equalization, then thresholding"],
        answer: 1,
        why: "Instance segmentation gives every object its own mask, so two touching cells of the same class become two masks. Semantic segmentation labels each pixel's class only, so touching cells merge into one blob.",
        wrong: { 0: "Semantic labels every cell pixel \"cell\", so touching cells merge and cannot be counted.", 2: "A classifier gives one label for the whole image, no pixels at all.", 3: "Equalizing and thresholding gives one foreground region; touching cells still merge." },
      }, source: "Contest 1 (touching cells)" }),
    S("c02-exam", "exam", "Exam line: which kind",
      st(code("e1", "count / separate same class → instance", 500, 160), code("e2", "class per pixel, road, organ → semantic", 500, 270), code("e3", "everything + each person → panoptic", 500, 380)),
      [
        R("[[Touching objects of the same class that must be counted or masked separately → instance segmentation; semantic would merge them into one region.]]"),
        R("Self-check S1 wants all three names and the one that separates touching objects: instance (panoptic includes it). The next concepts give the standard model for each kind, starting with the semantic one."),
      ], { source: "Contest 1; L10 S1; L12 Q27" }),
  ]);

// ===== c03 · U-Net: encoder and decoder =====
const down = ["d1", "d2", "d3", "d4", "d5"], up = ["u4", "u3", "u2", "u1"];
const sizes = ["256", "128", "64", "32", "16"];
C("c03", "U-Net: encoder, decoder and bottleneck",
  "Encoder: convolve and downsample (what); bottleneck: rich what, no where; decoder: upsample with transposed convolution or bilinear + conv (where).",
  [
    S("c03-why", "why", "Shrinking finds \"what\" but loses \"where\"",
      st(box("a", "256", 120, 300, { w: 110 }), box("b", "128", 290, 300, { w: 100 }), box("c", "64", 440, 300, { w: 90 }), box("d", "tiny grid", 610, 300, { w: 150 }),
        label("k", "knows: tumour present", 610, 380, { tone: "reason", hidden: true }), label("l", "lost: the sharp boundary", 610, 430, { tone: "trap", hidden: true })),
      [
        R("A normal network shrinks the image as it goes: 256, then 128, then 64, down to a tiny grid. Each step sees a bigger area, so it ==understands more==.", [arrow("a", "b"), arrow("b", "c"), arrow("c", "d")]),
        R("The tiny grid knows \"a tumour is here somewhere\". But the sharp outline was thrown away, and ++detail that was discarded cannot be invented later++.", [appear("k", "l")]),
      ], { source: `${W} Part 2 (hook)` }),
    S("c03-build", "build", "Down the left, up the right",
      st(down.map((d, i) => box(d, sizes[i], 120 + i * 95, 110 + i * 90, { w: 80 })), up.map((u, i) => box(u, sizes[3 - i], 595 + i * 95, 380 - i * 90, { w: 80, hidden: true })),
        label("lw", "what: context grows", 150, 520, { tone: "reason" }), label("rw", "where: size comes back", 820, 520, { tone: "reason", hidden: true })),
      [
        R("Left side: convolve, then halve the size, again and again: 256, 128, 64, 32, 16. Resolution falls, channels rise, and ==context grows==.", [arrow("d1", "d2"), arrow("d2", "d3"), arrow("d3", "d4"), arrow("d4", "d5")]),
        R("Right side, the mirror image: double the size at each step (32, 64, 128, 256) and convolve, back to full resolution. ++Now there is a label at every pixel.++", [appear(up, "rw"), arrow("d5", "u4"), arrow("u4", "u3"), arrow("u3", "u2"), arrow("u2", "u1")]),
        R("The shape is a U. But the right side is redrawing a detailed map from a 16 × 16 thumbnail. It places the region roughly, and the edges come out blurry. The fix comes next."),
      ], { source: `${W} Part 2 (encoder, decoder)` }),
    S("c03-name", "name", "Name it: encoder, decoder, bottleneck, transposed convolution",
      st(code("en", "encoder: down, \"what\"", 500, 90), code("bn", "bottleneck: 16×16, what, no where", 500, 200), code("de", "decoder: up, \"where\"", 500, 310),
        code("tc", "upsample: transposed conv or resize + conv", 500, 420)),
      [
        R("The left side is the **encoder** (contracting path). Its smallest layer at the base is the **bottleneck**: rich \"what\", tiny, no \"where\"."),
        R("The right side is the **decoder** (expanding path). It upsamples with a **transposed convolution** (a learnable upsampling) or with simple resizing followed by a convolution.", [], YR("encoder = kya hai, decoder = kahan hai.")),
      ], { source: `${W} Part 2; Key terms` }),
    S("c03-exam", "exam", "Exam line: encoder and decoder",
      st(code("e1", "encoder: downsample, context, what", 500, 180), code("e2", "decoder: upsample, full size, where", 500, 300)),
      [
        R("[[The encoder downsamples for context (what); the decoder upsamples back to full resolution (where); the bottleneck holds what but not where.]]"),
        R("For L12 Q28 and self-check S2 you also need the third part, which is the next concept. Learn the three together as one answer."),
      ], { source: `${W} S2; L12 Q28` }),
  ]);

// ===== c04 · Skip connections =====
C("c04", "Skip connections: getting the detail back",
  "Before each downsampling, save the map; on the way up, concatenate it onto the same-size decoder stage. Shallow skips carry the finest detail. Remove them → blurry boundaries.",
  [
    S("c04-why", "why", "The decoder needs the street names",
      st(box("map", "zoomed-out city map", 300, 200, { w: 280 }), box("zoom", "zoom back in: streets?", 700, 200, { w: 290 }),
        label("note", "notes you wrote on the way out", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Zoom a map all the way out: you see the whole city, ==but not the street names==. Zoom back in and the streets are just blurry lines, because the zoomed-out picture never kept them.", [arrow("map", "zoom")]),
        R("Now imagine you wrote down the street names at each zoom level on the way out, and ++stuck them back on as you zoom in++. That is the fix.", [appear("note")]),
      ], { source: `${W} Part 2; new analogy` }),
    S("c04-build", "build", "Save on the way down, join on the way up",
      tb("trace", { hidden: [...colCells("trace", "across").slice(0, 4), ...colCells("trace", "decoder (up)").slice(0, 4)] }),
      [
        R("At each stage on the way down, ==before halving==, save that stage's full map: 256, 128, 64, 32.", [mark(colCells("trace", "encoder (down)").slice(0, 4))]),
        R("On the way up, each decoder stage joins two inputs: the map upsampled from below, and the saved map of the ++same size++, carried across the U.", [unmark(colCells("trace", "encoder (down)").slice(0, 4)), appear(cell("stage 4", "across"), cell("stage 4", "decoder (up)"), cell("stage 3", "across"), cell("stage 3", "decoder (up)"))]),
        R("At 64 × 64, for example, the 32 × 32 map doubled to 64 is joined with the saved 64 × 64 map. Up to 256: the final mask now has sharp boundaries.", [appear(cell("stage 2", "across"), cell("stage 2", "decoder (up)"), cell("stage 1", "across"), cell("stage 1", "decoder (up)")), mark(cell("stage 3", "decoder (up)"))]),
      ], { source: `${W} Part 2 resolution trace; P1(a)` }),
    S("c04-name", "name", "Name it: skip connection, U-Net",
      st(code("sk", "skip: concatenate saved encoder map", 500, 140), code("un", "U-Net = encoder + decoder + skips", 500, 270), code("co", "smp.Unet(encoder_name=\"resnet34\")", 500, 400)),
      [
        R("Each link that carries a saved encoder map across to the decoder is a **skip connection**. It concatenates the maps: they are stacked side by side as extra channels, not added."),
        R("Encoder, decoder and skips together form the **U-Net**, the workhorse for semantic segmentation. In code, a pretrained ResNet encoder can sit under a U-Net decoder.", [], YR("skip = encoder ki detail decoder tak, concat karke.")),
      ], { source: `${W} Part 2; In code` }),
    S("c04-watch", "watchout", "Watch out: deepest skip, least detail",
      st(code("sh", "256 skip: finest detail", 500, 140, { tone: "reason" }), code("dp", "32 skip: least detail", 500, 260, { tone: "trap" }),
        code("rm", "remove all skips → blurry edges", 500, 400, { tone: "look", hidden: true })),
      [
        R("Which skip carries the most detail? The shallowest, at 256, ==saved before any halving==. The deepest, at 32, has been halved three times and holds mostly coarse context.", []),
        R("Delete all the skips and the masks still cover roughly the right area, but the boundaries melt. The decoder has only the bottleneck's \"what\" and ++cannot rebuild edges that pooling threw away++.", [appear("rm")]),
      ], { source: `${W} Part 2 Reflect; P1(c)` }),
    S("c04-check", "check", "Check: blurry vessel boundaries",
      st(code("q", "right coverage · blurry boundaries", 500, 300)),
      [R("A worksheet MCQ about an ablation that removed the skips.")],
      { check: {
        prompt: "A U-Net for retinal vessels gives masks with the right overall coverage but blurry, imprecise boundaries. The skip connections were removed in an ablation. Why does that cause this failure?",
        options: ["Without skips no gradient reaches the encoder, so the whole model underfits", "The decoder must rebuild fine boundaries from the downsampled bottleneck alone; pooling threw that detail away", "Without skips the bottleneck is too large for GPU memory", "Without skips global average pooling takes over and the model becomes a classifier"],
        answer: 1,
        why: "The bottleneck keeps what but little where. Skips hand the decoder the saved high-resolution encoder maps. Without them the decoder still places the region but cannot redraw sharp edges, so boundaries blur.",
        wrong: { 0: "Gradients still flow through the decoder path; coverage is right, only the edges suffer.", 2: "Removing skips uses less memory, not more.", 3: "The decoder still upsamples to full size; the model is a weaker segmenter, not a classifier." },
      }, source: "L10 worksheet MCQ 6" }),
    S("c04-exam", "exam", "Exam line: the three parts of U-Net",
      st(code("e1", "encoder: what · decoder: where", 500, 180), code("e2", "skips: concatenate → sharp where", 500, 300)),
      [
        R("[[Encoder answers what, decoder answers where, and the skips make where sharp by concatenating the encoder's high-resolution maps.]] Strip them out and boundaries melt."),
        R("Practice P1(a) asks what the 64 × 64 decoder stage receives: the map upsampled from 32 × 32, and the saved 64 × 64 encoder map, concatenated."),
      ], { source: `${W} Part 2 Key insight; P1` }),
  ]);

// ===== c05 · U-Net skip vs ResNet skip =====
C("c05", "U-Net skip vs ResNet skip",
  "ResNet adds (F(x) + x, same size, gradient flow); U-Net concatenates (encoder → decoder, detail recovery). Name both the operation and the purpose (Contest 1).",
  [
    S("c05-why", "why", "Same word, two different tricks",
      st(box("rn", "ResNet skip (L6)", 280, 220, { w: 250 }), box("un", "U-Net skip (L10)", 720, 220, { w: 250 }), code("q", "same thing?", 500, 380, { tone: "look" })),
      [
        R("You met \"skip connections\" in L6, in ResNet. Now U-Net has them too. ==Are they the same mechanism?=="),
        R("No, and the paper asks this directly. ++They differ in what they do to the tensors and why they exist.++ Build the comparison row by row."),
      ], { source: `${W} Part 2 ("Is this the same skip connection as ResNet?")` }),
    S("c05-build", "build", "Operation, connection, purpose",
      tb("skips", { hidden: [...colCells("skips", "U-Net skip (L10)"), ...colCells("skips", "ResNet skip (L6)").slice(1)] }),
      [
        R("Operation. ResNet ==adds== the input back: output = F(x) + x. U-Net concatenates: the saved maps are stacked as extra channels.", [appear(cell("operation", "U-Net skip (L10)"))]),
        R("What it connects. ResNet: same size, inside one block. U-Net: an encoder stage to the matching decoder stage, across the U.", [appear(cell("connects", "ResNet skip (L6)"), cell("connects", "U-Net skip (L10)"))]),
        R("Purpose. ResNet: let gradients flow so very deep nets train (the degradation fix). U-Net: ++recover fine spatial detail++ for a sharp mask.", [appear(cell("purpose", "ResNet skip (L6)"), cell("purpose", "U-Net skip (L10)"))]),
      ], { source: `${W} Part 2 comparison table` }),
    S("c05-watch", "watchout", "Watch out: the swapped option",
      st(code("sw", "U-Net adds for gradients; ResNet concats ✗", 500, 160, { tone: "trap" }), code("half", "\"skips help training\" only ✗", 500, 290, { tone: "trap" }),
        code("ok", "add/concat + gradient/detail ✓", 500, 420, { tone: "reason", hidden: true })),
      [
        R("The favourite wrong option ==swaps the two==: it says U-Net adds to fix gradients and ResNet concatenates for detail.", []),
        R("Also, \"skip connections help training\" alone loses marks. A full answer names both pairs: ++add vs concatenate, and gradient flow vs detail recovery++.", [appear("ok")], YR("ResNet jodta hai (add), U-Net chipkata hai (concat).")),
      ], { source: `${W} Part 2; L10 worksheet MCQ 3` }),
    S("c05-check", "check", "Check: the two skips",
      st(box("rn", "ResNet", 300, 300, { w: 160 }), box("un", "U-Net", 700, 300, { w: 160 })),
      [R("A real Contest 1 question. Pick the correct contrast.")],
      { check: {
        prompt: "How does a U-Net skip connection differ from a ResNet skip connection?",
        options: ["Both add the input element-wise; only the network depth differs", "U-Net concatenates encoder maps onto the decoder; ResNet adds the input back", "U-Net adds to fix vanishing gradients; ResNet concatenates to recover detail", "U-Net has only one skip, from the bottleneck to the output"],
        answer: 1,
        why: "U-Net concatenates the saved high-resolution encoder map onto the same-size decoder stage to recover detail. ResNet adds the input back, F(x) + x, at the same resolution so gradients flow and deep networks train.",
        wrong: { 0: "Only ResNet adds; U-Net concatenates.", 2: "This swaps them: ResNet adds for gradients, U-Net concatenates for detail.", 3: "U-Net has a skip at every level (256, 128, 64 and 32 in the trace)." },
      }, source: "Contest 1 (U-Net skip vs ResNet skip)" }),
    S("c05-exam", "exam", "Exam line: add vs concatenate",
      st(code("e1", "ResNet: add · same size · gradients", 500, 180), code("e2", "U-Net: concat · across U · detail", 500, 300)),
      [
        R("[[ResNet skips add the input back at the same resolution for gradient flow; U-Net skips concatenate encoder maps onto the decoder to recover spatial detail.]]"),
        R("Self-check S3 and practice P1(d) ask exactly this. Write it as two short lines, one per network, each with its operation and its purpose."),
      ], { source: "Contest 1; L10 S3, P1(d)" }),
  ]);

// ===== c06 · Mask R-CNN =====
C("c06", "Mask R-CNN: detection plus a mask head",
  "Mask R-CNN = Faster R-CNN + a parallel mask head: class, box and mask per region; one binary mask per class, the class head picks which to read.",
  [
    S("c06-why", "why", "Instance masks from a detector",
      st(box("det", "detector: one box per object", 280, 220, { w: 380 }), box("msk", "+ a mask inside each box?", 740, 220, { w: 340 }),
        label("t", "two touching cells = two boxes", 280, 320, { tone: "reason", hidden: true })),
      [
        R("A detector (L8) already finds each object separately and draws a box around it. Two touching cells get ==two separate boxes==.", [appear("t")]),
        R("So what if, inside each box, we also predicted which pixels belong to the object? ++Every object would get its own mask, almost for free.++", [arrow("det", "msk")]),
      ], { source: `${W} Part 3` }),
    S("c06-build", "build", "Faster R-CNN, plus one head",
      st(box("img", "image + backbone", 140, 300, { w: 220 }), box("rpn", "proposes regions", 410, 300, { w: 230 }),
        box("h1", "class", 700, 130, { w: 120 }), box("h2", "box", 700, 260, { w: 120 }), box("h3", "mask", 700, 390, { w: 120, hidden: true }),
        code("m", "small binary mask per region", 700, 500, { tone: "look", hidden: true })),
      [
        R("Recall Faster R-CNN (region-based convolutional neural network, L8). A region proposal network (RPN) suggests regions. A head then ==classifies each region and refines its box==.", [arrow("img", "rpn"), arrow("rpn", "h1"), arrow("rpn", "h2")]),
        R("Add one more head, in parallel with the other two: it predicts a small binary mask inside each region. ++Three outputs per region: class, box, mask.++", [appear("h3", "m"), arrow("rpn", "h3")]),
        R("It predicts one binary mask per class, and the class head decides which one to read. The new head never competes across classes; it only answers \"is this pixel part of this class's object?\""),
      ], { source: `${W} Part 3` }),
    S("c06-name", "name", "Name it: Mask R-CNN, mask head",
      st(code("mr", "Mask R-CNN = Faster R-CNN + mask head", 500, 160), code("mh", "mask head: binary mask per region", 500, 290),
        code("cd", "maskrcnn_resnet50_fpn(weights=...)", 500, 420)),
      [
        R("This model is **Mask R-CNN**, the instance-segmentation workhorse. The extra branch is the **mask head**."),
        R("In code it comes pretrained on a ResNet-50 backbone with an FPN (feature pyramid network). Two touching cells give two detections, so two masks: exactly what semantic U-Net could not do.", [], YR("Mask R-CNN = Faster R-CNN + mask head.")),
      ], { source: `${W} Part 3; In code` }),
    S("c06-watch", "watchout", "Watch out: what Mask R-CNN did not change",
      st(code("t1", "a second RPN ✗", 300, 160, { tone: "trap" }), code("t2", "a panoptic head ✗", 700, 160, { tone: "trap" }),
        code("t3", "one multi-class mask ✗", 500, 290, { tone: "trap" }), code("ok", "parallel mask head, K binary masks ✓", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Distractors invent changes: a second proposal network, a panoptic background head, a depth head. ==The proposal network is inherited unchanged==, and Mask R-CNN does not label background.", []),
        R("Another says it predicts one multi-class mask. It predicts ++one binary mask per class++, so classes never compete; the class head picks the mask to read.", [appear("ok")]),
      ], { source: "L10 worksheet MCQs 4, 12" }),
    S("c06-check", "check", "Check: the extra component",
      st(box("f", "Faster R-CNN", 500, 300, { w: 220 })),
      [R("A worksheet MCQ. What did Mask R-CNN add?")],
      { check: {
        prompt: "Mask R-CNN extends Faster R-CNN by adding one component. What is it?",
        options: ["A second region proposal network for small objects", "A panoptic head that labels the background", "A depth head that predicts distance per pixel", "A mask head that predicts a small binary mask inside each region, in parallel with the class and box heads"],
        answer: 3,
        why: "Mask R-CNN keeps the region proposal network, the class head and the box head, and adds a parallel mask head. Each region gets a class, a box and a mask, so each object gets its own mask: instance segmentation.",
        wrong: { 0: "The proposal network is inherited unchanged from Faster R-CNN.", 1: "Labelling background is panoptic segmentation, not Mask R-CNN.", 2: "Depth estimation is a different task altogether." },
      }, source: "L10 worksheet MCQ 4" }),
    S("c06-exam", "exam", "Exam line: Mask R-CNN",
      st(code("e1", "three heads: class, box, mask", 500, 180), code("e2", "one binary mask per class", 500, 300)),
      [
        R("[[Mask R-CNN is Faster R-CNN plus a parallel per-region mask head, so each detected object also gets a binary mask (instance segmentation).]]"),
        R("Self-check S4 continues with the detail that makes the masks usable: a better way to crop each region. That is the next concept, and Contest 1 asked it."),
      ], { source: `${W} S4; L12 Q29` }),
  ]);

// ===== c07 · RoIAlign =====
C("c07", "RoIAlign vs RoIPool",
  "RoIPool rounds region coordinates to the feature grid (shift up to a cell, e.g. 16 px at stride 16), fine for boxes, fatal for masks; RoIAlign samples exact positions with bilinear interpolation (Contest 1).",
  [
    S("c07-why", "why", "Region edges fall between grid lines",
      st(box("fm", "feature map: 1 cell = 16 pixels", 500, 110, { w: 400 }), code("r", "region left edge at x = 3.4 cells", 500, 240),
        code("g", "crop to a fixed 7 × 7 grid", 500, 360, H), label("q", "3.4 is not a whole cell", 500, 450, { tone: "trap", hidden: true })),
      [
        R("To predict a mask, each proposed region's features are cut out of the feature map and resized to a small fixed grid, say ==7 × 7==. One feature cell covers 16 image pixels here.", [appear("g")]),
        R("But a region's edges almost never fall on whole cells. Its left edge might sit at 3.4 cells. ++What do we do with the 0.4?++", [appear("q")]),
      ], { source: `${W} Part 3 (RoIAlign)` }),
    S("c07-build", "build", "Round it, or read between the cells",
      st(chip("a", "10", 260, 170), chip("b", "20", 380, 170), chip("c", "30", 260, 290), chip("d", "40", 380, 290),
        label("pt", "sample at (3.4, 5.7)", 320, 380, { tone: "look" }), code("pool", "round to cell (3, 5) → 10", 720, 170, H),
        code("w", "weights .18 .12 .42 .28", 720, 290, H), code("al", "blend = 28.0", 720, 410, { tone: "reason", hidden: true })),
      [
        R("Here are four neighbouring feature cells with values 10, 20, 30, 40. We need the feature at position (3.4, 5.7), between them.", []),
        R("Old way: ==round== the position down to cell (3, 5) and read 10. Every crop shifts by up to a whole cell, here 0.4 × 16 = 6.4 pixels sideways. The bins inside get rounded again.", [appear("pool"), mark("a")]),
        R("New way: blend the four neighbours, weighted by closeness. Weights (1 − 0.4)(1 − 0.7) = 0.18, 0.4 × 0.3 = 0.12, 0.6 × 0.7 = 0.42 and 0.4 × 0.7 = 0.28. Blend = 1.8 + 2.4 + 12.6 + 11.2 = 28.0. ++No rounding at all.++", [unmark("a"), appear("w", "al")]),
      ], { source: `${W} Part 3; new numbers` }),
    S("c07-name", "name", "Name it: RoI, RoIPool, RoIAlign, bilinear interpolation",
      st(code("roi", "RoI = region of interest", 500, 110), code("rp", "RoIPool: rounds to the grid", 500, 220), code("ra", "RoIAlign: exact positions, no rounding", 500, 330),
        code("bi", "bilinear: blend of 4 neighbours", 500, 440)),
      [
        R("A proposed region is an **RoI** (region of interest). The old crop that rounds to the grid is **RoIPool**, from detection."),
        R("Mask R-CNN's crop that samples exact fractional positions is **RoIAlign**. The four-neighbour weighted blend is **bilinear interpolation**.", [], YR("RoIPool round karta hai; RoIAlign nahi.")),
      ], { source: `${W} Part 3; Key terms` }),
    S("c07-watch", "watchout", "Watch out: fine for boxes, fatal for masks",
      st(code("bx", "box: shift 6 px → overlap barely changes", 500, 160, { tone: "reason" }), code("mk", "mask: every boundary pixel shifts", 500, 290, { tone: "trap" }),
        code("cl", "\"boxes are accurate, so RoIPool is fine\" ✗", 500, 420, { tone: "trap", hidden: true })),
      [
        R("Why did detectors get away with RoIPool? A box is scored by the overlap of a whole rectangle, so a few pixels of shift ==barely changes its score==. A mask must line up at every boundary pixel.", []),
        R("So a colleague who says \"our boxes are already accurate, RoIPool is fine\" is wrong for outlines: one cell at stride 16 is 16 pixels of boundary error. ++Use RoIAlign for masks.++", [appear("cl")]),
      ], { source: `${W} Part 3 Reflect 2; L10 worksheet MCQ 7` }),
    S("c07-check", "check", "Check: why RoIAlign?",
      st(code("q", "RoIPool → RoIAlign", 500, 300)),
      [R("A real Contest 1 question. Pick the reason for the swap.")],
      { check: {
        prompt: "Why does Mask R-CNN use RoIAlign instead of RoIPool?",
        options: ["RoIAlign is faster because it skips the region proposal network", "RoIPool rounds (quantizes) the region coordinates, so masks misalign; RoIAlign samples exact positions with bilinear interpolation", "RoIAlign adds more anchor boxes at each location", "RoIPool cannot handle more than one object class"],
        answer: 1,
        why: "RoIPool rounds the region and its bins to whole feature cells, shifting the crop by up to a cell, several image pixels. A box barely notices, but a pixel mask lands off the object. RoIAlign reads exact positions by bilinear interpolation.",
        wrong: { 0: "Mask R-CNN keeps the region proposal network; RoIAlign only changes the crop.", 2: "Anchors belong to the proposal stage; RoIAlign has nothing to do with them.", 3: "RoIPool works with any number of classes; its problem is rounding." },
      }, source: "Contest 1 (why RoIAlign)" }),
    S("c07-exam", "exam", "Exam line: RoIAlign",
      st(code("e1", "RoIPool: round → shift → misaligned mask", 500, 180), code("e2", "RoIAlign: bilinear, exact, aligned", 500, 300)),
      [
        R("[[RoIPool quantizes region coordinates to the feature grid, shifting the crop by up to a cell; fine for boxes, but masks misalign. RoIAlign uses bilinear interpolation at exact positions.]]"),
        R("Add the asymmetry for full marks: box scores barely move under a small shift, but a per-pixel mask must match every boundary pixel."),
      ], { source: "Contest 1; L10 S4; L12 Q29" }),
  ]);

// ===== c08 · Thresholding and why pixel accuracy lies =====
const probs = ["0.20", "0.70", "0.55", "0.40", "0.90"];
C("c08", "From probabilities to a mask, and why pixel accuracy lies",
  "Threshold the probability map at 0.5 (0.20, 0.70, 0.55, 0.40, 0.90 → 0, 1, 1, 0, 1). On a 1% foreground, \"all background\" is 99% pixel-accurate and finds nothing.",
  [
    S("c08-why", "why", "The network gives probabilities, not a mask",
      st(probs.map((p, i) => chip(`p${i}`, p, 180 + i * 160, 200)), label("l", "probability of tumour, per pixel", 500, 120),
        code("q", "which pixels are tumour?", 500, 380, { tone: "look", hidden: true })),
      [
        R("A segmenter's last layer gives a probability at each pixel: how sure it is that the pixel is tumour. Here are five pixels.", []),
        R("A surgeon needs a yes or no per pixel: a ==binary mask==. And once we have one, we need a fair way to score it. ++Both steps hide a trap.++", [appear("q")]),
      ], { source: `${W} Part 4 step 1` }),
    S("c08-build", "build", "Cut at 0.5",
      st(probs.map((p, i) => chip(`p${i}`, p, 180 + i * 160, 160)), probs.map((p, i) => chip(`b${i}`, Number(p) >= 0.5 ? "1" : "0", 180 + i * 160, 300, { hidden: true, tone: Number(p) >= 0.5 ? "look" : "muted" })),
        code("rule", "≥ 0.5 → 1, else 0", 500, 440)),
      [
        R("Pick a cutoff, 0.5, the same \"choose a cutoff\" idea as the confidence threshold in L8.", []),
        R("0.20 → 0. 0.70 → 1. 0.55 → 1. 0.40 → 0. 0.90 → 1. ==Mask: 0, 1, 1, 0, 1.==", [appear(probs.map((_, i) => `b${i}`))]),
        R("Now the scoring trap. A tumour often covers only 1% of a scan. ++A lazy model that says \"background\" everywhere is right on 99% of the pixels++, while finding nothing at all.", []),
      ], { source: `${W} Part 4 steps 1–2` }),
    S("c08-name", "name", "Name it: mask thresholding",
      st(code("th", "probability map → 0.5 cutoff → binary mask", 500, 170), code("pa", "pixel accuracy on 1% tumour: 99%, finds 0", 500, 310, { tone: "trap" })),
      [
        R("Turning the per-pixel probability map into a binary mask at a 0.5 cutoff is **mask thresholding**."),
        R("Counting the share of correctly labelled pixels is pixel accuracy. On a tiny foreground it is ==dominated by the easy background== (the L7 imbalance trap). We need a score that looks only at the foreground overlap.", [], YR("tiny tumour pe pixel accuracy jhooth bolti hai.")),
      ], { source: `${W} Part 4; Key terms` }),
    S("c08-check", "check", "Check: 99.2% pixel accuracy",
      st(code("q", "99.2% pixel accuracy · tumour = 1%", 500, 300)),
      [R("A worksheet MCQ. Why is the number nearly meaningless?")],
      { check: {
        prompt: "A tumour segmenter reports 99.2% pixel accuracy. The tumour covers about 1% of each image. Why is the number almost meaningless?",
        options: ["A model that predicts all pixels as background gets about the same accuracy while finding no tumour", "Pixel accuracy changes from batch to batch", "Pixel accuracy ignores the confidence scores", "The value is rounded to one decimal place"],
        answer: 0,
        why: "With 99% of pixels background, predicting background everywhere already scores about 99% while missing every tumour pixel. Overlap scores look only at how the predicted foreground matches the true foreground, so they expose this.",
        wrong: { 1: "Pixel accuracy is a fixed ratio for given masks; variance is not the issue.", 2: "Calibration is a separate topic; the failure here is class imbalance.", 3: "Rounding is irrelevant; even exact, 99.2% says nothing about the tumour." },
      }, source: "L10 worksheet MCQ 5" }),
    S("c08-exam", "exam", "Exam line: threshold, then never pixel accuracy",
      st(code("e1", "0.20 0.70 0.55 0.40 0.90 → 0 1 1 0 1", 500, 180), code("e2", "tiny foreground → overlap metric", 500, 300)),
      [
        R("[[Threshold the probability map at 0.5 for a binary mask, and never report bare pixel accuracy on a tiny foreground: \"all background\" scores 99%.]]"),
        R("Self-check S5 asks why pixel accuracy misleads on a tiny tumour and what to report instead. The answer, two overlap scores that ignore the background, is the next concept."),
      ], { source: `${W} S5; L12 Q30` }),
  ]);

// ===== c09 · IoU and Dice by hand =====
C("c09", "IoU and Dice by hand",
  "IoU = |G ∩ P| / (|G| + |P| − |G ∩ P|); Dice = 2|G ∩ P| / (|G| + |P|) = 2·IoU/(1 + IoU). Worked: 6/10 = 0.60 and 12/16 = 0.75. Dice ≥ IoU, same ranking.",
  [
    S("c09-why", "why", "Score only the overlap",
      st(gridEls("g", G1, 120, 220), gridEls("p", P1, 420, 220), label("gl", "truth G", 189, 140), label("pl", "prediction P", 489, 140),
        code("q", "how much do they overlap?", 500, 500, { tone: "look", hidden: true })),
      [
        R("Here is the worksheet's example: a 4 × 4 truth mask G (top two rows are foreground) and a prediction P. The 1s are foreground.", []),
        R("A fair score should ignore the easy background zeros and ==compare just the foreground regions==: how much of them overlaps, against how much there is in total.", [appear("q")]),
      ], { source: `${W} Part 4 worked example` }),
    S("c09-build", "build", "Count, overlap, union",
      st(gridEls("g", G1, 120, 160), gridEls("p", P1, 420, 160), gridEls("o", ov, 720, 160, { blank: true }),
        label("gl", "G", 189, 90), label("pl", "P", 489, 90), label("ol", "both 1", 789, 90),
        code("c1", "|G| = 8 · |P| = 8", 500, 420, H), code("c2", "overlap = 2 + 4 = 6", 500, 490, H), code("c3", "union = 8 + 8 − 6 = 10", 500, 560, H)),
      [
        R("Count each mask's 1s. G has two full rows: 8. P has 2 + 4 + 2 = 8.", [appear("c1")]),
        R("Overlap: cells that are 1 in both. Row 1 gives 2 (the last two columns), row 2 gives 4. ==Overlap = 6.==", [setGrid("o", ov), toneGrid("o", ov), appear("c2")]),
        R("Union: every cell that is 1 in either mask. Add the two counts and ++subtract the overlap, or it is counted twice++: 8 + 8 − 6 = 10.", [appear("c3")]),
      ], { source: `${W} Part 4 worked example` }),
    S("c09-build2", "build", "Two ratios from the same counts",
      st(code("i1", "overlap ÷ union = 6 ÷ 10 = 0.60", 500, 140), code("d1", "2 × overlap ÷ (|G| + |P|)", 500, 270, H), code("d2", "= 12 ÷ 16 = 0.75", 500, 350, H),
        label("dd", "counts the overlap twice → higher", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Ratio one: overlap divided by union. 6 ÷ 10 = 0.60.", []),
        R("Ratio two: twice the overlap, divided by the two mask sizes added. 2 × 6 ÷ (8 + 8) = 12 ÷ 16 = 0.75.", [appear("d1", "d2")]),
        R("Ratio two is higher because ==it counts the overlap twice==. It is more forgiving of partial overlap, which helps when the foreground is tiny.", [appear("dd")]),
      ], { source: `${W} Part 4 worked example` }),
    S("c09-name", "name", "Name it: IoU, Dice",
      st(code("iou", "IoU = |G ∩ P| / |G ∪ P|", 500, 140), code("dice", "Dice = 2|G ∩ P| / (|G| + |P|)", 500, 260), code("rel", "Dice = 2·IoU / (1 + IoU)", 500, 380, { tone: "look" })),
      [
        R("Ratio one is **IoU** (intersection over union), also called Jaccard. Ratio two is the **Dice** coefficient. ∩ means overlap and ∪ means union."),
        R("They are linked: Dice = 2·IoU / (1 + IoU). Check: 2 × 0.60 / 1.60 = 1.20 / 1.60 = 0.75. Memorise this line; it turns one into the other.", [], YR("Dice = 2·IoU ÷ (1 + IoU); Dice hamesha IoU se bada ya barabar.")),
      ], { source: `${W} Part 4 step 3` }),
    S("c09-watch", "watchout", "Watch out: union and ranking",
      st(code("u", "union = 8 + 8 = 16 → IoU 0.375 ✗", 500, 140, { tone: "trap" }), code("u2", "union = 8 + 8 − 6 = 10 ✓", 500, 250, { tone: "reason" }),
        code("r", "Dice and IoU rank models differently ✗", 500, 380, { tone: "trap", hidden: true }), code("r2", "same ranking, only the number differs ✓", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Slip one: forgetting to subtract the overlap in the union. That gives 16 and IoU 0.375. ==Always subtract the overlap.==", []),
        R("Slip two: thinking the two metrics can disagree on which model is best. Dice is a rising function of IoU, so ++they always rank models the same++. Dice ≥ IoU, equal only at 0 and 1.", [appear("r", "r2")]),
      ], { source: `${W} Part 4; L10 worksheet MCQ 10` }),
    S("c09-b3", "build", "Your turn: practice P2",
      st(gridEls("g", ["1110", "1100", "0000", "0000"], 120, 200), gridEls("p", ["1100", "1110", "0000", "0000"], 420, 200),
        label("gl", "G", 189, 120), label("pl", "P", 489, 120), code("c", "|G| = 5 · |P| = 5 · overlap = 4", 500, 470, H), code("u", "union = 6 · IoU = 0.667", 500, 545, H)),
      [
        R("Practice P2. G: row 1 = 1 1 1 0, row 2 = 1 1 0 0. P: row 1 = 1 1 0 0, row 2 = 1 1 1 0.", []),
        R("Counts: |G| = 5, |P| = 5. Overlap: two cells in row 1 and two in row 2, so 4. ==Union = 5 + 5 − 4 = 6==, so IoU = 4 ÷ 6 = 0.667.", [appear("c", "u")]),
        R("Now ++Dice is yours++: twice the overlap over the two sizes. Work it out, then type it in the check.", []),
      ], { source: `${W} Practice P2` }),
    S("c09-check", "check", "Check: Dice for P2",
      st(code("q", "|G| = 5 · |P| = 5 · overlap = 4", 500, 300)),
      [R("Type the Dice score for practice P2, two decimals.")],
      { check: {
        prompt: "G and P are 4 × 4 masks with |G| = 5, |P| = 5 and an overlap of 4 pixels. What is the Dice score? (two decimals)",
        answer: "0.80",
        why: "Dice = 2 × overlap ÷ (|G| + |P|) = 2 × 4 ÷ (5 + 5) = 8 ÷ 10 = 0.80. Check with the formula: IoU = 4 ÷ 6 = 0.667, and 2 × 0.667 ÷ 1.667 = 0.80.",
        wrong: { "0.67": "That is the IoU, 4 ÷ 6. Dice counts the overlap twice over the two sizes.", "0.4": "That is 4 ÷ 10: you forgot to double the overlap." },
      }, source: `${W} Practice P2` }),
    S("c09-exam", "exam", "Exam line: the five-line layout",
      st(code("e1", "|G|, |P|, overlap", 500, 110), code("e2", "union = |G| + |P| − overlap", 500, 210), code("e3", "IoU = overlap ÷ union", 500, 310),
        code("e4", "Dice = 2 × overlap ÷ (|G| + |P|)", 500, 410), code("e5", "check: 2·IoU ÷ (1 + IoU)", 500, 510)),
      [
        R("[[Write counts, union, IoU, Dice, then check Dice against 2·IoU/(1 + IoU).]] That layout earns full marks even if one count slips."),
        R("Self-check S6 is the same with numbers only: overlap 6, |G| = 10, |P| = 8 gives Dice 12/18 = 0.667 and IoU 6/12 = 0.50."),
      ], { source: `${W} S6, P2` }),
  ]);

// ===== c10 · Choosing the metric =====
C("c10", "Choosing the mask metric: mIoU, Dice, PQ",
  "mIoU for semantic benchmarks, Dice for medical masks, PQ for panoptic; Dice from IoU: 0.25 → 0.40 (Mid-sem Q9), 0.80 → 0.889.",
  [
    S("c10-why", "why", "Different fields report different numbers",
      st(box("city", "street scenes", 200, 220, { w: 200 }), box("med", "medical scans", 500, 220, { w: 200 }), box("pan", "full scene parsing", 800, 220, { w: 240 }),
        code("q", "which number do they report?", 500, 380, { tone: "look" })),
      [
        R("A road-scene team, a hospital team and a scene-parsing team all score masks. ==Each field has a standard number==, and the exam expects you to know which goes where."),
        R("You already have IoU and Dice. ++Two small additions++ cover the rest: an average over classes, and a score for panoptic output."),
      ], { source: `${W} Part 4 step 4` }),
    S("c10-build", "build", "Match the field to the metric",
      tb("metrics", { hidden: colCells("metrics", "metric") }),
      [
        R("Semantic benchmarks (Cityscapes, Pascal VOC) compute IoU for each class and average: the mean over classes.", [appear(cell("semantic benchmark", "metric"))]),
        R("Medical imaging uses Dice: the foreground is tiny, and ==counting the overlap twice is more forgiving and more stable to train against== (Dice loss = 1 − soft Dice).", [appear(cell("medical, tiny foreground", "metric"))]),
        R("Panoptic output has its own score, combining recognition and segmentation quality. And for any tiny foreground: ++never pixel accuracy++.", [appear(cell("panoptic scene", "metric"), cell("any tiny foreground", "metric"))]),
      ], { source: `${W} Part 4 step 4` }),
    S("c10-name", "name", "Name it: mIoU, PQ",
      st(code("m", "mIoU = mean IoU over classes", 500, 180), code("pq", "PQ = Panoptic Quality", 500, 300)),
      [
        R("The class-averaged IoU is **mIoU** (mean intersection over union), the semantic benchmark number. The panoptic score is **PQ** (Panoptic Quality)."),
        R("A reflect question: two models tie on mIoU, but one has cleaner boundaries. ==One region-overlap number cannot tell them apart==, because interior pixels dominate it; inspect the boundaries directly.", [], YR("semantic → mIoU, medical → Dice, panoptic → PQ.")),
      ], { source: `${W} Part 4; Reflect (Part 4)` }),
    S("c10-check", "check", "Check: Dice from IoU",
      st(code("f", "Dice = 2·IoU / (1 + IoU)", 500, 300)),
      [R("A real mid-semester question, 4 marks. Use the formula.")],
      { check: {
        prompt: "A predicted mask has IoU = 0.25 with the ground truth. What is its Dice score?",
        options: ["0.25", "0.40", "0.50", "0.20"],
        answer: 1,
        why: "Dice = 2·IoU / (1 + IoU) = 0.50 / 1.25 = 0.40. Dice counts the overlap twice, so it is always at least IoU, and both rank models the same way.",
        wrong: { 0: "Dice equals IoU only at 0 or 1; for partial overlap Dice is higher.", 2: "That is 2 × IoU without dividing by (1 + IoU).", 3: "Dice is never lower than IoU." },
      }, source: "Mid-sem Q9" }),
    S("c10-exam", "exam", "Exam line: metric choice",
      st(code("e1", "IoU 0.25 → Dice 0.40", 500, 160), code("e2", "IoU 0.80 → Dice 0.889", 500, 270), code("e3", "mIoU · Dice · PQ", 500, 380)),
      [
        R("[[Dice from IoU: 2·IoU/(1 + IoU); mid-sem Q9 gave 0.25 → 0.40, practice P2(d) gives 0.80 → 0.889.]]"),
        R("For \"which metric\" questions: mIoU for semantic benchmarks, Dice for medical masks with a tiny foreground, PQ for panoptic scenes, and never bare pixel accuracy on a tiny foreground."),
      ], { source: "Mid-sem Q9; L10 P2(d), P3" }),
  ]);

// ===== c11 · Closing =====
const M = (pre) => M0.flatMap((r, i) => [...r].map((v, j) => char(`${pre}${i}${j}`, v, 230 + j * 46, 130 + i * 58, { tone: v === "1" ? "look" : "muted" })));
C("c11", "Cleaning the mask: morphological closing",
  "Raw masks have holes and ragged edges; closing (dilate then erode, L3) fills them: classical post-processing on a deep model's output.",
  [
    S("c11-why", "why", "A mask with a hole",
      st(M("m"), label("h", "a hole inside the object", 800, 300, { tone: "trap", hidden: true })),
      [
        R("Thresholded masks often come out with small ==holes inside the object== and ragged edges. Here, a 3 × 3 object has a hole in its centre.", [appear("h"), mark("m33")]),
        R("Retraining the network is expensive. A cheap, data-free classical step from L3 can fix this on the output. ++That is the hybrid pipeline idea: classical CV after a deep model.++", [unmark("m33")]),
      ], { source: `${W} Part 4 step 5` }),
    S("c11-build", "build", "Grow, then shrink",
      st(M("m"), code("st", "start: hole at the centre", 770, 300, { w: 460 })),
      [
        R("Step 1, grow: any pixel with a 1 in its 3 × 3 neighbourhood becomes 1. The object swells by one pixel all round, and ==the hole fills in==.", [setGrid("m", MD), toneGrid("m", MD), set("st", "after dilate: 5 × 5")]),
        R("Step 2, shrink: a pixel stays 1 only if its whole 3 × 3 neighbourhood is 1. The extra border peels off, ++but the filled hole stays filled++.", [setGrid("m", ME), toneGrid("m", ME), set("st", "after erode: 3 × 3, solid")]),
      ], { source: `${W} Part 4 step 5; L3; new 7×7 example` }),
    S("c11-name", "name", "Name it: morphological closing",
      st(code("cl", "closing = dilate, then erode", 500, 180), code("cv", "cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k)", 500, 300)),
      [
        R("Grow-then-shrink is **morphological closing** (L3): it fills small holes and smooths the boundary without changing the object's size."),
        R("Its opposite, opening (erode then dilate), removes small specks instead. For holes in a mask, ==closing is the fix==. In code it is one OpenCV call.", [], YR("closing = pehle phulao, phir patla karo; hole bhar jaata hai.")),
      ], { source: `${W} Part 4 step 5; In code` }),
    S("c11-exam", "exam", "Exam line: the full mask pipeline",
      st(code("e1", "probability → 0.5 → binary mask", 500, 160), code("e2", "score: Dice or IoU", 500, 270), code("e3", "clean: closing", 500, 380)),
      [
        R("[[Probability map → threshold at 0.5 → score with Dice or IoU (never pixel accuracy) → clean with morphological closing.]] That is L12 Q30 word for word."),
        R("The worksheet calls this classical CV as the post-processor of a deep model: the hybrid pipeline you will meet again in L11."),
      ], { source: `${W} Part 4 Key insight; L12 Q30` }),
  ]);

// ===== c12 · DETR =====
C("c12", "DETR and set prediction",
  "DETR: a transformer encoder-decoder outputs a fixed set of predictions directly; no anchors, no NMS; Hungarian matching inside the loss (the cost matrix's fourth appearance).",
  [
    S("c12-why", "why", "Detection is full of hand-made rules",
      st(code("a", "anchors at every grid cell", 500, 150), code("n", "NMS deletes duplicates afterwards", 500, 270), code("q", "can the network output the objects directly?", 500, 410, { tone: "look", hidden: true })),
      [
        R("The detectors of L8 rely on hand-designed parts: anchor boxes at every grid cell, and NMS (non-maximum suppression) to delete duplicate boxes afterwards.", []),
        R("What if the network simply ==output a fixed list of objects, each once==, with no duplicates to clean up? Then both hand-made parts disappear.", [appear("q")]),
      ], { source: `${W} Carry forward` }),
    S("c12-build", "build", "Match predictions to the truth",
      st(chip("y1", "cat", 170, 150), chip("y2", "dog", 170, 270), chip("y3", "nothing", 170, 390), chip("y4", "nothing", 170, 510),
        chip("g1", "dog (truth)", 760, 210), chip("g2", "cat (truth)", 760, 350), label("c", "cheapest one-to-one pairing", 470, 560, { tone: "reason", hidden: true })),
      [
        R("The network outputs a fixed set of, say, four predictions. Some say \"nothing\". The image has two real objects.", []),
        R("During training, each real object is paired with exactly one prediction, choosing the pairing with the ==lowest total cost==. That is the assignment idea from ByteTrack (L9).", [arrow("y1", "g2"), arrow("y2", "g1"), appear("c")]),
        R("The loss is computed on those pairs. Unpaired predictions learn to say \"nothing\". ++One prediction per object, so no duplicates and no clean-up step.++", []),
      ], { source: `${W} Carry forward; S7` }),
    S("c12-name", "name", "Name it: DETR, set prediction, Hungarian matching",
      st(code("d", "DETR: transformer encoder-decoder", 500, 140), code("s", "set prediction: fixed unordered set", 500, 260), code("h", "Hungarian matching inside the loss", 500, 380)),
      [
        R("This model is **DETR** (DEtection TRansformer). Outputting a fixed, unordered set of objects directly is **set prediction**."),
        R("The cheapest one-to-one pairing inside the loss is **Hungarian matching**. So DETR has ==no anchors and no NMS==. Transformer mechanics come in L13.", [], YR("DETR = no anchors, no NMS, Hungarian matching loss mein.")),
      ], { source: `${W} Key terms; S7` }),
    S("c12-watch", "watchout", "Watch out: the four appearances of the cost matrix",
      st(code("a1", "1 shredder strips (L1)", 500, 100), code("a2", "2 SIFT descriptor matching (L4)", 500, 200), code("a3", "3 ByteTrack association (L9)", 500, 300),
        code("a4", "4 DETR matching loss (L10)", 500, 400, { tone: "look" }), code("x", "NMS is not one (greedy, no pairing) ✗", 500, 510, { tone: "trap", hidden: true })),
      [
        R("The course keeps returning to one idea: find the cheapest pairing between two sets. Shredder strips, SIFT (scale-invariant feature transform) descriptors, ByteTrack tracks, and now DETR.", []),
        R("A distractor slips NMS or RoIPool into the list. ==NMS greedily deletes boxes; it pairs nothing.== RoIPool is a crop. ++Neither is a cost-matrix assignment.++", [appear("x")]),
      ], { source: `${W} Carry forward; L10 worksheet MCQ 14` }),
    S("c12-check", "check", "Check: the first three appearances",
      st(code("q", "… → … → … → DETR", 500, 300)),
      [R("A worksheet MCQ. Pick the right three, in lecture order.")],
      { check: {
        prompt: "DETR is the fourth appearance of the course's cost-matrix idea, using Hungarian matching inside its loss. What were the first three, in lecture order?",
        options: ["SIFT matching (L4), ByteTrack (L9), NMS (L8)", "Global average pooling (L5), anchor matching (L8), ByteTrack (L9)", "Hamming distance (L4), RoIPool (L10), ByteTrack (L9)", "Shredder strip matching (L1), SIFT descriptor matching (L4), ByteTrack track association (L9)"],
        answer: 3,
        why: "The thread is finding the cheapest match between two sets: shredder strips (L1), keypoint descriptors (L4), tracks to detections with cost 1 − IoU (L9), and predictions to real objects inside DETR's loss (L10).",
        wrong: { 0: "NMS is greedy box deletion, not an assignment, and the order is wrong.", 1: "Pooling and anchor overlap are not cost-matrix assignments.", 2: "RoIPool is a crop and Hamming is only a distance, not the assignment." },
      }, source: "L10 worksheet MCQ 14" }),
    S("c12-exam", "exam", "Exam line: DETR",
      st(code("e1", "set prediction · no anchors · no NMS", 500, 180), code("e2", "Hungarian matching in the loss", 500, 300)),
      [
        R("[[DETR reframes detection as set prediction with a transformer: no anchors, no NMS, and Hungarian matching between predictions and ground truth inside the loss.]]"),
        R("Self-check S7 adds the thread: it is the cost matrix's fourth appearance, after the shredder, SIFT and ByteTrack."),
      ], { source: `${W} S7` }),
  ]);

// ===== c13 · Decide =====
C("c13", "Decide: type, model and metric",
  "The DECIDE table and practice P3: count cells → instance, Mask R-CNN, Dice; road → semantic, U-Net, mIoU; street scene → panoptic, PQ.",
  [
    S("c13-why", "why", "Scenario questions in three moves",
      st(code("a", "1 which type of segmentation?", 500, 160), code("b", "2 which model?", 500, 270), code("c", "3 which metric?", 500, 380)),
      [
        R("Most questions on this lecture describe a job and ask what to reach for. Answer in three moves: ==the type, the model, the metric==."),
        R("The worksheet's decision table and practice P3 give every pairing. ++Read the situation, find the row, then justify it in one line.++"),
      ], { source: `${W} DECIDE; P3` }),
    S("c13-build", "build", "The DECIDE table",
      tb("decide", { hidden: colCells("decide", "do this") }),
      [
        R("Class per pixel only → semantic, U-Net. Separate touching objects → instance, Mask R-CNN. Classes and IDs for the whole scene → panoptic.", [appear(colCells("decide", "do this").slice(0, 3))]),
        R("Blurry boundaries → keep the skips. Masks off by a pixel → RoIAlign.", [appear(colCells("decide", "do this").slice(3, 5))]),
        R("Tiny foreground → Dice or IoU. Holes and ragged edges → closing. Starting fresh → ==fine-tune a pretrained backbone== (L6), never from scratch.", [appear(colCells("decide", "do this").slice(5))]),
      ], { source: `${W} DECIDE` }),
    S("c13-b2", "build", "Practice P3: three jobs",
      tb("p3", { hidden: [...colCells("p3", "type"), ...colCells("p3", "model"), ...colCells("p3", "metric")] }),
      [
        R("Count overlapping cells: instance, Mask R-CNN, scored with Dice (or mask AP, average precision). ==Semantic U-Net would merge touching cells.==", [appear(cell("count touching cells", "type"), cell("count touching cells", "model"), cell("count touching cells", "metric"))]),
        R("Drivable road for a delivery robot: the road is stuff, so semantic, U-Net, mIoU.", [appear(cell("drivable road", "type"), cell("drivable road", "model"), cell("drivable road", "metric"))]),
        R("Full street scene with each pedestrian separate: panoptic, a panoptic model, PQ.", [appear(cell("full street scene", "type"), cell("full street scene", "model"), cell("full street scene", "metric"))]),
      ], { source: `${W} Practice P3` }),
    S("c13-exam", "exam", "Model answer: U-Net's three parts",
      st(code("d", "1 encoder: downsample, context, what", 500, 100), code("h", "2 decoder: upsample, full size, where", 500, 210, H),
        code("x", "3 skips: concatenate high-res maps", 500, 320, H), code("t", "4 vs ResNet: add, gradients", 500, 430, H)),
      [
        R("Self-check S2 and L12 Q28 as a model answer. [[Start with the encoder: convolve and downsample, growing context to learn what, ending in the bottleneck.]]", []),
        R("Then the decoder: upsample (transposed conv or bilinear + conv) back to full resolution to say where.", [appear("h")]),
        R("Then the skips: concatenate the saved high-resolution encoder maps onto matching decoder stages, so boundaries are sharp.", [appear("x")]),
        R("Finish with the contrast: ResNet skips add at the same size for gradient flow; U-Net skips concatenate for detail.", [appear("t")]),
      ], { source: `${W} S2, S3; L12 Q28` }),
  ]);

// ===== c14 · Recap =====
C("c14", "Recap and the exam card",
  "Contest 1 took three questions from L10 (touching cells, RoIAlign, U-Net vs ResNet skip); mid-sem Q9 tests Dice from IoU.",
  [
    S("c14-recap", "recap", "Recap: labelling every pixel",
      st(code("r1", "semantic · instance · panoptic", 500, 70), code("r2", "U-Net: encoder, decoder, concat skips", 500, 160),
        code("r3", "Mask R-CNN = Faster R-CNN + mask head", 500, 250), code("r4", "RoIAlign: no rounding, bilinear", 500, 340),
        code("r5", "Dice = 2·IoU/(1 + IoU)", 500, 430), code("r6", "DETR: no anchors, no NMS", 500, 520)),
      [
        R("Segmentation classifies every pixel. Semantic merges touching objects, instance separates them, panoptic does both. U-Net concatenates encoder maps for sharp masks; ResNet adds for gradients."),
        R("Mask R-CNN adds a mask head and uses RoIAlign. Threshold at 0.5, score with Dice or IoU, clean with closing. The finish screen links the Practice Bank, Coding Guide and Syllabus PDFs."),
      ], { source: `${W} takeaways` }),
    S("c14-exam", "exam", "Exam card: what the paper asks from L10",
      st(code("x1", "C1: touching cells → instance", 500, 90), code("x2", "C1: RoIPool rounds → RoIAlign", 500, 200),
        code("x3", "C1: U-Net concat vs ResNet add", 500, 310), code("x4", "MS Q9: IoU 0.25 → Dice 0.40", 500, 420), code("x5", "written: S1–S7, L12 Q27–Q30", 500, 520)),
      [
        R("[[Contest 1 asked three questions from this lecture, and the mid-semester Dice question uses its formula.]] The instructor reuses questions, so expect them again."),
        R("Written answers come from the self-checks: the three types, U-Net's three parts, the two skips, Mask R-CNN and RoIAlign, pixel accuracy vs Dice, Dice and IoU by hand, and DETR."),
      ], { source: "Contest 1; Mid-sem Q9; L10 S1–S7; L12 Q27–Q30" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "CNN": "Convolutional neural network.",
  "R-CNN": "Region-based convolutional neural network: Faster R-CNN proposes regions, then classifies and boxes each.",
  "RPN": "Region proposal network: the part of Faster R-CNN that suggests candidate regions.",
  "FPN": "Feature pyramid network: multi-scale feature maps for small and large objects.",
  "NMS": "Non-maximum suppression: deletes duplicate boxes that overlap a higher-scoring box.",
  "SIFT": "Scale-invariant feature transform: a keypoint descriptor for matching (L4).",
  "AP": "Average precision: area under the precision-recall curve.",
  "segmentation": "Classifying every pixel of an image, rather than the image as a whole.",
  "semantic segmentation": "Every pixel gets a class; touching objects of the same class merge into one region.",
  "instance segmentation": "A separate mask per object, even of the same class; usually things only.",
  "panoptic segmentation": "Both at once: a class for every pixel plus an instance ID for every thing.",
  "stuff": "Shapeless background such as road, sky or the glass slide; things are countable objects.",
  "encoder": "The contracting path: convolve and downsample to capture context (what).",
  "decoder": "The expanding path: upsample back to full resolution (where).",
  "bottleneck": "The smallest layer at the base of the U: rich what, no where.",
  "transposed convolution": "A learnable upsampling layer used in the decoder (or bilinear upsample then conv).",
  "skip connection": "In U-Net, a link that concatenates a saved high-resolution encoder map onto the matching decoder stage.",
  "U-Net": "The encoder-decoder segmenter with skip connections; the semantic workhorse.",
  "Mask R-CNN": "Faster R-CNN plus a per-region mask head; the instance workhorse.",
  "mask head": "The extra branch predicting a binary mask inside each region (one per class).",
  "RoI": "Region of interest: a proposed region whose features are cropped for the heads.",
  "RoIPool": "The old region crop that rounds coordinates to the feature grid; fine for boxes, misaligns masks.",
  "RoIAlign": "The region crop that samples exact fractional positions with bilinear interpolation; aligns masks.",
  "bilinear interpolation": "A weighted blend of the four nearest grid cells, weighted by closeness.",
  "mask thresholding": "Turning the per-pixel probability map into a binary mask at a 0.5 cutoff.",
  "IoU": "Intersection over union (Jaccard): |G ∩ P| / |G ∪ P|.",
  "Dice": "2|G ∩ P| / (|G| + |P|) = 2·IoU/(1 + IoU); always ≥ IoU; the medical default.",
  "mIoU": "Mean intersection over union across classes; the semantic benchmark number.",
  "PQ": "Panoptic Quality: the panoptic metric, combining recognition and segmentation quality.",
  "morphological closing": "Dilate then erode (L3): fills holes and smooths a mask.",
  "DETR": "DEtection TRansformer: detection as set prediction; no anchors, no NMS.",
  "set prediction": "Outputting a fixed unordered set of objects directly, matched to ground truth in the loss.",
  "Hungarian matching": "The cheapest one-to-one assignment; the cost-matrix idea inside DETR's loss.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L10 · Labelling every pixel", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
