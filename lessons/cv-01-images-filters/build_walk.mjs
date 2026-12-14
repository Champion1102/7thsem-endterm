// Generates walk.json for Computer Vision block 01, L1 · Images as numbers and filters (walkthrough v2).
// Edit this file, then run:  node lessons/cv-01-images-filters/build_walk.mjs
// and check with:            node lessons/cv-01-images-filters/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L1.md (worksheet L1),
// sources/cv/portal/CV_portal_questions.md (Mid-sem Q1, Q5, Q7; L1 revision quiz) and cv_lecture_1_mcqs.csv.
// Every number shown here is recomputed in verify_walk.mjs.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers (as in lessons/sd-08-caching) ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), stack = E("stack");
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
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const copy = (id, to, as) => ({ do: "copy", id, to, as });
const push = (stk, t) => ({ do: "push", stack: stk, text: t });
const YR = (s) => "Yaad rakho: " + s;

// A 3×3 (or r×c) grid of chips. ids `${p}${row}${col}`. vals: array of rows.
const DX = 80, DY = 62;
function grid(p, vals, cx, cy, o = {}) {
  const rows = vals.length, cols = vals[0].length;
  const dx = o.dx ?? DX, dy = o.dy ?? DY;
  const out = [];
  vals.forEach((row, r) => row.forEach((v, c) => {
    const el = chip(`${p}${r}${c}`, String(v), cx + (c - (cols - 1) / 2) * dx, cy + (r - (rows - 1) / 2) * dy, { w: o.w ?? 72 });
    if (o.hidden) el.hidden = true;
    if (o.tone) el.tone = o.tone;
    out.push(el);
  }));
  return out;
}
const ids = (p, rows = 3, cols = 3) => Array.from({ length: rows * cols }, (_, i) => `${p}${Math.floor(i / cols)}${i % cols}`);
const CORNERS = (p) => [`${p}00`, `${p}02`, `${p}20`, `${p}22`];
const EDGES = (p) => [`${p}01`, `${p}10`, `${p}12`, `${p}21`];

// ---------- the worksheet's patches (all recomputed in verify_walk.mjs) ----------
export const PATCH = {
  box: [[10, 20, 30], [40, 50, 60], [70, 80, 90]],          // L1 Part 2: 450 / 9 = 50
  p1: [[12, 18, 24], [30, 36, 42], [48, 54, 60]],           // P1: 324 / 9 = 36
  gauss: [[10, 10, 10], [10, 90, 10], [10, 10, 10]],        // 480 / 16 = 30 (flat 18.9)
  p2: [[20, 20, 20], [20, 100, 20], [20, 20, 20]],          // P2: 640 / 16 = 40
  salt: [[48, 52, 50], [51, 255, 49], [50, 47, 53]],        // median 50, mean 72.8
  p3: [[60, 62, 61], [59, 0, 63], [58, 64, 60]],            // P3: median 60
  spike: [[50, 52, 51], [49, 240, 50], [51, 49, 52]],       // median 51 (≈ 50)
  clean: [[50, 52, 51], [49, 50, 50], [51, 49, 52]],
  edge: [[10, 10, 200], [10, 10, 200], [10, 10, 200]],      // Gaussian 57.5
  bil: [[30, 30, 200], [30, 30, 200], [30, 30, 200]],       // Gaussian 72.5, bilateral ≈ 30
  ramp: [[10, 20, 30, 40, 50], [40, 50, 60, 70, 80], [70, 80, 90, 100, 110], [100, 110, 120, 130, 140], [130, 140, 150, 160, 170]],
};
const GK = [[1, 2, 1], [2, 4, 2], [1, 2, 1]];

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
T("decide", ["use", "because"], [
  ["grain, edges not needed", "Gaussian", "fast, centre-weighted"],
  ["black / white dots", "median", "ranking ignores the dots"],
  ["noise, keep edges sharp", "bilateral", "guards edges"],
], { corner: "situation" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "Worksheet L1";

// ===== c01 · Pictures are grids of numbers =====
C("c01", "A picture is a grid of numbers",
  "Grayscale image = a matrix of intensities, 0 (black) to 255 (white); 256 levels because one pixel is one byte.",
  [
    S("c01-why", "why", "A computer has no eyes",
      st(box("photo", "Photo of a cat", 200, 260, { w: 240 }), box("cpu", "Processor", 760, 260, { w: 220 }),
        code("ops", "+  −  ×  ÷  <  >", 760, 380, H), label("q", "how does it 'see' this?", 480, 160, { tone: "look" })),
      [
        R("You look at a photo and see a cat at once. A computer cannot. Its processor can do only two kinds of things: ==arithmetic and comparisons on numbers==.", [arrow("photo", "cpu"), appear("ops")]),
        R("So before a computer can blur a photo, find an edge or spot a face, ++the picture must become numbers++. Every computer vision method you will learn is arithmetic on those numbers."),
      ], { source: `${W} Part 1; Reflect R1` }),
    S("c01-pic", "picture", "Picture it: a mosaic of tiles",
      st(grid("m", [["", "", ""], ["", "", ""], ["", "", ""]], 250, 280, { tone: "muted" }),
        label("ml", "tiny tiles", 250, 130), code("rule", "dark = small · bright = big", 680, 280, H)),
      [
        R("Think of a floor mosaic. From far away you see a picture. Up close it is just small square tiles, and each tile has a single shade."),
        R("Now replace every tile's shade with a number that says ==how bright it is==: small for dark, big for bright. Write the numbers in the same places as the tiles, and the picture is stored.", [appear("rule")]),
      ], { source: `${W} Part 1` }),
    S("c01-build1", "build", "Cut a corner into squares and write numbers",
      st(grid("g", [["?", "?", "?"], ["?", "?", "?"], ["?", "?", "?"]], 250, 280),
        label("gl", "a 3×3 corner of a photo", 250, 130),
        label("dark", "0 = black", 680, 200, H), label("bright", "255 = white", 680, 260, H),
        label("edge", "the diagonal = the edge", 680, 380, { tone: "look", hidden: true })),
      [
        R("Take a tiny 3×3 corner of a photo: a bright triangle on a dark background. Each little square must get one number."),
        R("Dark squares get 0. Bright squares get 255. Write them in place, row by row.", [
          set("g00", "0"), set("g01", "0"), set("g02", "255"), set("g10", "0"), set("g11", "255"), set("g12", "255"),
          set("g20", "255"), set("g21", "255"), set("g22", "255"), appear("dark", "bright"), tone("muted", "g00", "g01", "g10")]),
        R("Look at the line of 255s running corner to corner. That diagonal is ==the edge== between dark and bright. ++Position carries meaning++, so the numbers must stay in a grid, not a list.", [appear("edge"), trace("g02", "g11", "g20")]),
      ], { source: `${W} Part 1 (3×3 corner example)` }),
    S("c01-build2", "build", "Why exactly 0 to 255?",
      st(code("b1", "1 byte = 8 bits", 500, 150), code("b2", "2 × 2 × … × 2 (8 times) = 256", 500, 260, H),
        code("b3", "levels 0, 1, 2, … , 255", 500, 370, H), label("b4", "fine for the eye, cheap to store", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Each square's number is stored in one byte. A byte is 8 bits, and each bit is a 0 or a 1."),
        R("Eight bits give 2⁸ = 256 different patterns. Counting from zero, that is the levels 0 up to 255.", [appear("b2", "b3")]),
        R("Why is one byte enough? ++256 steps of grey are so fine that the eye sees no jumps++, and one byte per square keeps the file small. That is the trade-off behind 0 to 255.", [appear("b4")]),
      ], { source: `${W} Part 1` }),
    S("c01-name", "name", "Name it: pixel and intensity",
      st(code("n1", "pixel = one small square", 500, 130), code("n2", "intensity: 0 black … 255 white", 500, 240, H),
        code("n3", "grayscale image = matrix of intensities", 500, 350, H), code("n4", "img[0, 0] → top-left pixel", 500, 460, H)),
      [
        R("Each small square is a **pixel**, short for picture element. It is the smallest unit of an image."),
        R("The brightness number a pixel holds is its **intensity**: 0 is black, 255 is white, and greys sit in between.", [appear("n2")]),
        R("So a grey (grayscale) image is ==a matrix of pixel intensities==. In code you read one pixel by its row and column, like `img[0, 0]` for the top-left.", [appear("n3", "n4")], YR("Image = numbers ka grid. 0 kaala, 255 safed.")),
      ], { source: `${W} Part 1 (Key insight; In code)` }),
    S("c01-watch", "watchout", "Watch out: 0 is black, and a list loses the picture",
      st(code("t1", "0 = white ✗", 300, 150, { tone: "trap" }), code("r1", "0 = black ✓", 700, 150, { tone: "reason", hidden: true }),
        code("t2", "0 0 255 0 255 255 255 255 255", 500, 320, { tone: "trap", hidden: true }), label("t2l", "same numbers as a list: no edge", 500, 400, { tone: "trap", hidden: true })),
      [
        R("A worksheet MCQ (multiple-choice question) offers \"value 0 means white\". !!Zero means no light at all, so it is black!!. 255 is the brightest.", [appear("r1")]),
        R("Second slip: writing the pixels as one long list. The numbers are the same, but you can no longer tell which pixel touches which, so the diagonal edge is gone. ++Neighbours only exist in a grid++.", [appear("t2", "t2l")]),
      ], { source: `${W} Part 1; L1 worksheet MCQ 1` }),
    S("c01-exam", "exam", "Exam: why a computer needs numbers",
      st(text("a1", "A processor can only do arithmetic and comparisons.", 500, 130, { w: 900 }),
        text("a2", "So a picture is stored as a grid of pixel intensities, 0–255.", 500, 230, { w: 900, hidden: true }),
        text("a3", "Example: the 3×3 corner; the 255 diagonal is an edge.", 500, 330, { w: 900, hidden: true }),
        text("a4", "Every CV operation, up to deep networks, is maths on this grid.", 500, 430, { w: 900, tone: "reason", hidden: true })),
      [
        R("Reflect R1 asks: why does a computer need the picture as numbers? [[Answer in three lines: what a processor can do, how the picture is stored, and what follows]]."),
        R("Add the tiny example to show you understand position matters.", [appear("a2", "a3")]),
        R("Finish with the consequence: every computer vision (CV) operation, including the deep networks of later weeks, is arithmetic on this matrix.", [appear("a4")]),
      ], { source: `${W} Reflect R1 (model answer)` }),
  ]);

// ===== c02 · Colour and shape =====
C("c02", "Colour images and their shape",
  "Mid-sem Q5: shape is (height, width, 3), height first; a 1280×720 image gives (720, 1280, 3) = 2,764,800 values.",
  [
    S("c02-why", "why", "One number cannot say 'red'",
      st(chip("one", "200", 300, 260), label("oneq", "bright red? bright green?", 300, 340, { tone: "trap" }),
        chip("three", "200, 30, 30", 700, 260, H), label("threeq", "how much of each light", 700, 340, { tone: "reason", hidden: true })),
      [
        R("One brightness number per pixel gives only shades of grey. A pixel with intensity 200 could be ==bright red or bright green==; one number cannot tell them apart."),
        R("Colour needs more. Our eyes have three kinds of colour sensors, so ++three numbers per pixel are enough++ to rebuild every colour we see: how much red, green and blue light.", [appear("three", "threeq")]),
      ], { source: `${W} Part 1 (colour image)` }),
    S("c02-build1", "build", "Mix three lights",
      st(chip("c1", "255, 0, 0", 200, 180), chip("c2", "0, 255, 0", 500, 180), chip("c3", "0, 0, 255", 800, 180),
        label("l1", "red", 200, 250), label("l2", "green", 500, 250), label("l3", "blue", 800, 250),
        chip("c4", "255, 255, 0", 500, 380, H), label("l4", "yellow = red + green", 500, 450, { tone: "look", hidden: true })),
      [
        R("Write each colour pixel as three numbers in the order red, green, blue. Full red with no green or blue is (255, 0, 0). Pure green is (0, 255, 0); pure blue is (0, 0, 255)."),
        R("Mix full red and full green with no blue: (255, 255, 0). That is ==yellow==, just as two coloured torches shining on a wall make yellow.", [appear("c4", "l4")]),
      ], { source: `${W} Part 1 (2×2 colour patch)` }),
    S("c02-build2", "build", "Three grids stacked, and counting the numbers",
      st(box("gR", "R grid", 190, 160, { w: 150 }), box("gG", "G grid", 210, 240, { w: 150, hidden: true }), box("gB", "B grid", 230, 320, { w: 150, hidden: true }),
        code("s1", "height 1080 · width 1920", 660, 160, H), code("s2", "1080 × 1920 = 2,073,600 pixels", 620, 300, H),
        code("s3", "× 3 = 6,220,800 numbers", 620, 420, { tone: "look", hidden: true })),
      [
        R("A colour image is one grid of red numbers, one of green and one of blue, stacked like three sheets of paper.", [appear("gG", "gB")]),
        R("Take a full HD photo, 1920 wide and 1080 tall. First count the squares: 1080 rows × 1920 columns = 2,073,600.", [appear("s1", "s2")]),
        R("Each square has three numbers, so the photo holds ==2,073,600 × 3 = 6,220,800 numbers==. ++Height is written first++ because a grid is stored row by row.", [appear("s3")]),
      ], { source: `${W} Part 1; Reflect R2` }),
    S("c02-name", "name", "Name it: channel, RGB, BGR and image shape",
      st(code("n1", "grayscale: H × W", 500, 100), code("n2", "colour: H × W × 3", 500, 190, H),
        code("n3", "img.shape == (1080, 1920, 3)", 500, 280, H), code("n4", "cv2.imread → BGR order", 500, 380, H),
        code("n5", "PyTorch tensor: 3 × H × W", 500, 480, H)),
      [
        R("Each colour grid is a **channel**. The three are R, G and B, so this is **RGB** (red, green, blue). A grey image has just one grid."),
        R("The sizes of the grid make the **image shape**: H × W for grey, H × W × 3 for colour, height first. In code, `img.shape` gives it.", [appear("n2", "n3")]),
        R("OpenCV (Open Source Computer Vision Library), imported as `cv2`, loads colour as **BGR**: blue, green, red. ==Same shape, channels reversed==. PyTorch puts channels first: 3 × H × W.", [appear("n4", "n5")], YR("Shape mein pehle height, phir width, phir 3.")),
      ], { source: `${W} Part 1 (Key insight; note on channels-first)` }),
    S("c02-watch", "watchout", "Watch out: 1280×720 is width × height",
      st(code("q", "1280×720 photo → img.shape = ?", 500, 110),
        code("t1", "(1280, 720, 3) ✗", 240, 250, { tone: "trap", hidden: true }), code("t2", "(3, 720, 1280) ✗", 760, 250, { tone: "trap", hidden: true }),
        code("r", "(720, 1280, 3) ✓", 500, 380, { tone: "reason", hidden: true }), code("cnt", "720 × 1280 × 3 = 2,764,800", 500, 490, H)),
      [
        R("Image sizes are spoken as width × height, but shapes are written height first. !!So (1280, 720, 3) swaps them!!. And (3, 720, 1280) is the PyTorch layout, not what OpenCV returns.", [appear("t1", "t2")]),
        R("The right shape is (720, 1280, 3): 720 rows, 1280 columns, 3 channels. It holds 720 × 1280 × 3 = 2,764,800 values. A grey image would drop the 3.", [appear("r", "cnt")]),
      ], { source: "Mid-sem Q5; L1 worksheet MCQ 11" }),
    S("c02-check", "check", "Check: the mid-sem shape question",
      st(code("q", "cv2.imread('photo.jpg')", 500, 250), label("ql", "1280 wide · 720 tall · colour", 500, 330)),
      [R("A real mid-sem question. Height first, then width, then channels.")],
      { check: {
        prompt: "A 1280×720 colour image is read with cv2.imread. What is img.shape, and how many values does the array hold?",
        options: ["(1280, 720, 3), 2,764,800 values", "(720, 1280, 3), 2,764,800 values", "(3, 720, 1280), 2,764,800 values", "(720, 1280), 921,600 values"],
        answer: 1,
        why: "NumPy and OpenCV store rows first, so the shape is (height, width, channels) = (720, 1280, 3). The count is 720 × 1280 × 3 = 2,764,800. The 3 is the BGR channels.",
        wrong: { 0: "Width and height are swapped. The first axis counts rows, which is the height, 720.", 2: "Channels-first (3, H, W) is the PyTorch tensor layout, not what cv2.imread returns.", 3: "That is a grayscale shape. cv2.imread loads colour by default, which adds the axis of 3." },
      }, source: "Mid-sem Q5 (also Contest 1) · options rebuilt" }),
    S("c02-exam", "exam", "Exam line: shapes and counts",
      st(code("e1", "grey: (H, W) · colour: (H, W, 3)", 500, 150), code("e2", "values = H × W × 3", 500, 270, H), code("e3", "1920×1080 → 6,220,800", 500, 390, H)),
      [
        R("Shape questions test the order: height, width, channels. Grey has no third axis at all, and PyTorch puts the channels first.", [appear("e2")]),
        R("[[For a count, write H × W × 3, then multiply]]: a 1920×1080 colour photo holds 6,220,800 numbers and a 1280×720 one holds 2,764,800.", [appear("e3")]),
      ], { source: `${W} Reflect R2; Mid-sem Q5` }),
  ]);

// ===== c03 · Noise and filters =====
C("c03", "Noise, and fixing a pixel from its neighbours",
  "A filter recomputes each pixel from the neighbourhood around it; a value that disagrees with all its neighbours is probably noise.",
  [
    S("c03-why", "why", "Wrong numbers from the camera",
      st(box("cam", "Camera sensor", 200, 260, { w: 220 }), box("img", "Image grid", 700, 260, { w: 200 }),
        chip("bad", "240?", 700, 380, { tone: "trap", hidden: true })),
      [
        R("A camera sensor is not perfect, especially in low light. Some pixels come out with ==a wrong, random value==: a dark pixel recorded as bright, or the other way round.", [arrow("cam", "img"), appear("bad")]),
        R("We cannot ask the camera again. We only have the numbers. So how do we guess what a wrong pixel should have been? ++The answer is hiding in the pixels around it++."),
      ], { source: `${W} Part 2 (noise and filtering)` }),
    S("c03-pic", "picture", "Picture it: ask your neighbours",
      st(chip("you", "you", 500, 280, { tone: "look" }), chip("n1", "50", 360, 180), chip("n2", "52", 640, 180), chip("n3", "49", 360, 380), chip("n4", "51", 640, 380),
        label("odd", "one friend says 240", 500, 480, { tone: "trap", hidden: true })),
      [
        R("You are unsure of a fact, so you ask the people around you. If almost everyone agrees, you trust them."),
        R("If one friend says something wildly different from everyone else, you suspect that friend made a mistake. ==Trust the group, not the odd one out==. A camera picture works the same way.", [appear("odd")]),
      ], { source: `${W} Part 2` }),
    S("c03-build", "build", "A clean patch and a spoilt patch",
      st(grid("c", PATCH.clean, 250, 260), grid("d", PATCH.clean, 750, 260),
        label("cl", "clean patch", 250, 130), label("dl", "same patch, one wrong value", 750, 130, H),
        label("sig", "disagrees with all 8 neighbours", 750, 430, { tone: "trap", hidden: true })),
      [
        R("Here is a 3×3 patch from a smooth, plain area. All nine values sit between 49 and 52. ++Neighbouring pixels are almost always similar++, because real surfaces change gradually."),
        R("Now the sensor makes one mistake: the centre becomes 240.", [appear("dl"), set("d11", "240"), tone("trap", "d11")]),
        R("That 240 disagrees with every one of its eight neighbours. That is ==the signature of a wrong value==, not real detail. Real detail, like an edge, is shared by a line of pixels.", [appear("sig"), trace("d00", "d01", "d02", "d12", "d22", "d21", "d20", "d10")]),
      ], { source: `${W} Part 2 (clean vs noisy patch)` }),
    S("c03-name", "name", "Name it: noise and filter",
      st(code("n1", "noise = wrong, random pixel values", 500, 160), code("n2", "filter = recompute each pixel", 500, 290, H),
        code("n3", "from the neighbourhood around it", 500, 380, H)),
      [
        R("Pixels holding a wrong, random value are called **noise**. Usually it comes from the camera sensor."),
        R("A **filter** repairs an image by recomputing every pixel from the neighbourhood around it. It works because ++a pixel is almost always similar to the ones touching it++.", [appear("n2", "n3")]),
        R("Different filters combine the neighbours in different ways. The rest of this block is three of them, and how to pick one.", [], YR("Filter = padosiyon par bharosa.")),
      ], { source: `${W} Part 2 (Key insight)` }),
    S("c03-exam", "exam", "Exam line: what a filter does",
      st(code("e1", "filter: pixel ← f(neighbourhood)", 500, 200), code("e2", "noise: disagrees with all neighbours", 500, 330, H)),
      [
        R("Many questions start from this one idea. A filter recomputes each pixel from its neighbourhood; noise is a value that disagrees with all its neighbours.", [appear("e2")]),
        R("[[In a written answer, define noise first, then say a filter fixes a pixel by trusting its neighbours]]. Then name which filter, which the next concepts teach."),
      ], { source: `${W} Part 2 (Takeaway)` }),
  ]);

// ===== c04 · Convolution =====
const KBOX = [["1", "1", "1"], ["1", "1", "1"], ["1", "1", "1"]];
C("c04", "Convolution: a sliding weighted sum",
  "Convolution = slide a kernel, multiply, add, write to the centre. Box kernel: sum ÷ 9 (P1: 324 ÷ 9 = 36). Padding gives border pixels neighbours.",
  [
    S("c04-why", "why", "One recipe for every pixel",
      st(box("img", "1920 × 1080 image", 300, 260, { w: 280 }), code("n", "2,073,600 pixels to fix", 300, 380, H),
        box("rule", "one fixed recipe", 740, 260, { w: 240, hidden: true })),
      [
        R("A photo has millions of pixels. We cannot hand-fix each one. We need ==one recipe== that a computer can apply to every pixel in exactly the same way.", [appear("n")]),
        R("The recipe should say how much each neighbour counts. Then the computer can move from pixel to pixel, ++treating every pixel identically++, and repair the whole image.", [appear("rule"), arrow("rule", "img")]),
      ], { source: `${W} Part 2 (convolution)` }),
    S("c04-pic", "picture", "Picture it: a number stencil",
      st(grid("s", KBOX, 300, 280, { tone: "look" }), label("sl", "a stencil of weights", 300, 130),
        label("sr", "slide → multiply → add → write", 700, 280, H)),
      [
        R("Imagine a small see-through stencil with a number printed in each of its nine boxes. You lay it over nine pixels of the image."),
        R("At each stop you multiply every pixel by the number above it, add the nine answers, and write the total in the middle. Then you ==slide the stencil one pixel along== and do it again.", [appear("sr")]),
      ], { source: `${W} Part 2` }),
    S("c04-build1", "build", "Average a patch with weights 1/9",
      st(grid("p", PATCH.box, 170, 220), label("x", "×", 335, 220), grid("k", KBOX, 500, 220, { w: 56 }), label("kl", "then ÷ 9", 500, 330),
        label("pl", "patch", 170, 110), label("kl2", "weights", 500, 110),
        code("s1", "10 + 20 + 30 = 60", 790, 160, H), code("s2", "40 + 50 + 60 = 150", 790, 230, H), code("s3", "70 + 80 + 90 = 240", 790, 300, H),
        code("sum", "60 + 150 + 240 = 450", 500, 430, H), code("res", "450 ÷ 9 = 50", 500, 520, { tone: "look", hidden: true })),
      [
        R("The simplest stencil gives every neighbour the same weight, 1/9. Lay it on the worksheet's patch. Each pixel times 1, then divide the total by 9 at the end."),
        R("Multiply and add, row by row. Row 1 gives 60, row 2 gives 150, row 3 gives 240.", [trace(...ids("p")), appear("s1", "s2", "s3")]),
        R("Add the rows: 450. Divide by 9: ==the new centre is 50==. It replaces the old centre value. ++With equal weights this is just the plain average of the nine++.", [appear("sum", "res"), set("p11", "50"), tone("look", "p11")]),
      ], { source: `${W} Part 2 (averaging worked example)` }),
    S("c04-build2", "build", "Slide it across the image",
      st(grid("im", PATCH.ramp, 250, 290, { w: 72 }), label("il", "5×5 image", 250, 110),
        grid("o", [["·", "·", "·"], ["·", "·", "·"], ["·", "·", "·"]], 760, 290, { w: 72 }), label("ol", "results", 760, 170)),
      [
        R("Now a 5×5 image. Put the stencil on the top-left 3×3 window. The average is 50, so write 50 as the first result.", [tone("look", "im00", "im01", "im02", "im10", "im11", "im12", "im20", "im21", "im22"), set("o00", "50")]),
        R("Slide ==one pixel to the right== and repeat: the window now averages to 60. Slide again: 70.", [tone("ink", "im00", "im10", "im20"), tone("look", "im03", "im13", "im23"), set("o01", "60"), set("o02", "70")]),
        R("Move down a row and sweep again, until every position is done. ++Every window gets the identical recipe++. This smooth ramp comes back unchanged, which is what an average should do to a smooth area.", [set("o10", "80"), set("o11", "90"), set("o12", "100"), set("o20", "110"), set("o21", "120"), set("o22", "130"), tone("reason", ...ids("o"))]),
      ], { source: `${W} Part 2 ("slide one pixel over and repeat"); new example` }),
    S("c04-build3", "build", "The border problem",
      st(grid("b", [["0", "0", "0", "0", "0"], ["0", "10", "20", "30", "0"], ["0", "40", "50", "60", "0"], ["0", "70", "80", "90", "0"], ["0", "0", "0", "0", "0"]], 280, 300, { dx: 76, w: 64, hidden: true }),
        grid("c", PATCH.box, 280, 300, { dx: 76, w: 64 }),
        label("bl", "corner 10: neighbours missing", 280, 110, { tone: "trap" }),
        code("bs", "0+0+0+0+10+20+0+40+50 = 120", 730, 260, H), code("br", "120 ÷ 9 ≈ 13.3", 730, 360, H)),
      [
        R("Put the stencil on the corner pixel, 10. Five of its nine neighbours ==do not exist==: they are outside the image. The recipe needs nine numbers."),
        R("The fix: add a border of extra values around the image, often zeros. Now every pixel, even a corner one, has a full 3×3 window.", [hide("c00", "c01", "c02", "c10", "c11", "c12", "c20", "c21", "c22"), appear(...ids("b", 5, 5)), set("bl", "a border of zeros added")]),
        R("The corner's window is 0, 0, 0, 0, 10, 20, 0, 40, 50. The sum is 120, and 120 ÷ 9 ≈ 13.3. ++The output keeps the same size as the input++.", [tone("look", "b00", "b01", "b02", "b10", "b11", "b12", "b20", "b21", "b22"), appear("bs", "br")]),
      ], { source: `${W} Part 2 ("at the border we pad"); L1 worksheet MCQ 13` }),
    S("c04-name", "name", "Name it: kernel, convolution, padding",
      st(code("f", "new centre = Σ (pixel × weight)", 500, 110), code("n1", "kernel = the small grid of weights", 500, 220, H),
        code("n2", "padding = extra border values", 500, 330, H), code("n3", "cv2.filter2D(img, -1, kernel)", 500, 440, H)),
      [
        R("The stencil of weights is a **kernel**. Sliding a kernel and taking the weighted sum at every position is **convolution**. Σ means \"add them all up\".", [appear("n1")]),
        R("The extra border is **padding**. It lets the kernel always have neighbours, so the output stays the same size.", [appear("n2")]),
        R("In OpenCV, `cv2.filter2D` convolves an image with any kernel you give it. ==Convolution is a sliding weighted sum==; the weights decide how much each neighbour counts.", [appear("n3")], YR("Convolution = kernel khiskao, guna karo, jodo.")),
      ], { source: `${W} Part 2 (Key insight; formula; In code)` }),
    S("c04-watch", "watchout", "Watch out: divide by the weight total",
      st(code("t", "answer 324 ✗", 280, 200, { tone: "trap" }), code("r", "324 ÷ 9 = 36 ✓", 720, 200, { tone: "reason", hidden: true }),
        code("cnn", "CNN filter = convolution with learned weights", 500, 400, H)),
      [
        R("In the worksheet MCQ for Practice P1, one option is 324. !!That is the raw sum, before dividing by 9!!. With weights of 1/9, the division is part of the recipe.", [appear("r")]),
        R("Remember why this matters later. ++A CNN (convolutional neural network) filter is exactly this sliding weighted sum++, except the weights are learned from data instead of chosen by us. The same arithmetic, and the same output-size rules, come back in the coding section.", [appear("cnn")]),
      ], { source: "L1 worksheet MCQ 2; Worksheet L1 Carry this forward" }),
    S("c04-check", "check", "Check: Practice P1",
      st(grid("p", PATCH.p1, 500, 280), label("pl", "kernel: all 1/9", 500, 120)),
      [R("Worksheet Practice P1. Add the nine values, then divide.")],
      { check: {
        prompt: "Apply the 1/9 box kernel to the patch [12 18 24 / 30 36 42 / 48 54 60]. Type the new centre value.",
        answer: "36",
        why: "Sum = 12 + 18 + 24 + 30 + 36 + 42 + 48 + 54 + 60 = 324. Divide by 9: 324 ÷ 9 = 36. With equal weights the result is the plain average of the nine pixels.",
        wrong: { "324": "324 is the sum before dividing by 9. Each weight is 1/9, so the total must be divided by 9.", "40": "40 is the Gaussian answer for Practice P2, a different patch and kernel." },
      }, source: "L1 Practice P1 (L1 worksheet MCQ 2)" }),
    S("c04-exam", "exam", "Exam line: convolution by hand",
      st(code("e1", "multiply cell by cell → add → ÷ total", 500, 160), code("e2", "box: [10..90] → 450 ÷ 9 = 50", 500, 280, H), code("e3", "P1 → 324 ÷ 9 = 36", 500, 400, H)),
      [
        R("A convolution numerical gives a 3×3 patch and a kernel. Multiply cell by cell, add the nine products, then divide by the kernel's total.", [appear("e2")]),
        R("[[Write the sum, then the division, then the answer: 324 ÷ 9 = 36]]. The definition line: convolution is a sliding weighted sum, with padding at the border.", [appear("e3")]),
      ], { source: `${W} Practice P1` }),
  ]);

// ===== c05 · Gaussian blur =====
C("c05", "Gaussian blur: a centre-heavy average",
  "Kernel [1 2 1 / 2 4 2 / 1 2 1] ÷ 16: corners × 1, edges × 2, centre × 4. Revision quiz: border 20, centre 100 → 640 ÷ 16 = 40. It blurs edges.",
  [
    S("c05-why", "why", "Equal weights look blocky",
      st(grid("p", PATCH.gauss, 250, 260), label("pl", "centre 90, neighbours 10", 250, 130),
        code("flat", "170 ÷ 9 ≈ 18.9", 720, 220, H), label("fl", "centre almost vanishes", 720, 300, { tone: "trap", hidden: true })),
      [
        R("The 1/9 average trusts a far corner as much as the pixel itself. On this patch the centre is 90 and its neighbours are 10."),
        R("A flat average gives (90 + 8 × 10) ÷ 9 = 170 ÷ 9 ≈ 18.9. ==The centre's own value barely counts==, and results look blocky. ++Nearer pixels should matter more than farther ones++.", [appear("flat", "fl")]),
      ], { source: `${W} Part 2 (Gaussian blur)` }),
    S("c05-build1", "build", "Weights shaped like a bell",
      st(grid("k", GK, 300, 260, { w: 60 }), label("kl", "weights", 300, 130), label("kd", "then ÷ 16", 300, 370),
        code("w1", "centre: 4", 720, 170, H), code("w2", "up/down/left/right: 2", 720, 260, H), code("w3", "corners: 1", 720, 350, H),
        code("w4", "4 + 4 × 2 + 4 × 1 = 16", 720, 470, { tone: "look", hidden: true })),
      [
        R("Give the centre the most weight, 4. Its four closest neighbours, up, down, left and right, get 2. The four corners, farthest away, get 1.", [appear("w1", "w2", "w3"), mark("k11")]),
        R("Seen from the side, these weights ++rise to a peak in the middle and fall off++, like a bell. They add up to 4 + 8 + 4 = 16, so we divide by 16 at the end.", [appear("w4")]),
      ], { source: `${W} Part 2 (kernel ÷ 16)` }),
    S("c05-build2", "build", "Compute it: 480 ÷ 16 = 30",
      st(grid("p", PATCH.gauss, 170, 220), label("x", "×", 335, 220), grid("k", GK, 500, 220, { w: 56 }), label("eq", "=", 665, 220),
        grid("q", [["", "", ""], ["", "", ""], ["", "", ""]], 830, 220, { w: 72 }),
        label("pl", "patch", 170, 110), label("kl", "weights", 500, 110), label("ql", "products", 830, 110),
        code("c1", "corners 1 × 10 × 4 = 40", 500, 380, H), code("c2", "edges 2 × 10 × 4 = 80", 500, 440, H), code("c3", "centre 4 × 90 = 360", 500, 500, H),
        code("tot", "480 ÷ 16 = 30", 500, 565, { tone: "look", hidden: true })),
      [
        R("The four corners: weight 1 × value 10, four times. That is 40.", [set("q00", "10"), set("q02", "10"), set("q20", "10"), set("q22", "10"), appear("c1"), tone("look", ...CORNERS("p"))]),
        R("The four edge-neighbours: weight 2 × 10, four times. That is 80.", [set("q01", "20"), set("q10", "20"), set("q12", "20"), set("q21", "20"), appear("c2"), tone("ink", ...CORNERS("p")), tone("look", ...EDGES("p"))]),
        R("The centre: 4 × 90 = 360. Add everything: 40 + 80 + 360 = 480. Divide by 16: ==the new centre is 30==.", [set("q11", "360"), appear("c3", "tot"), tone("ink", ...EDGES("p")), tone("look", "p11")]),
      ], { source: `${W} Part 2 (worked example)` }),
    S("c05-build3", "build", "Compare: 30 against 18.9",
      st(code("g", "centre-heavy: 30", 300, 200), code("f", "flat: 18.9", 700, 200),
        code("gp", "centre: 4/16 = 25%", 300, 320, H), code("fp", "centre: 1/9 ≈ 11%", 700, 320, H),
        label("why", "random noise still averages out", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Same patch, two recipes. The bell-shaped weights give 30; the flat average gives 18.9. The bell result ==stays closer to the centre's own value==."),
        R("Why? In the bell kernel the centre carries 4 of the 16 parts, a quarter. In the flat kernel it carries one part in nine.", [appear("gp", "fp")]),
        R("Yet the neighbours still pull it toward them, so random noise is still averaged away. ++Natural-looking smoothing, without the blocky look++.", [appear("why")]),
      ], { source: `${W} Part 2 ("a flat average gives only about 18.9"); L1 worksheet MCQ 14` }),
    S("c05-name", "name", "Name it: Gaussian blur",
      st(code("n1", "Gaussian kernel: [1 2 1 / 2 4 2 / 1 2 1] ÷ 16", 500, 150), code("n2", "cv2.GaussianBlur(img, (3,3), 0)", 500, 280, H),
        code("n3", "smooths noise · softens edges", 500, 410, H)),
      [
        R("This centre-heavy, bell-shaped average is **Gaussian blur**, named after the bell-shaped Gaussian curve. It is a convolution with these weights."),
        R("In OpenCV it is `cv2.GaussianBlur(img, (3,3), 0)`: a 3×3 kernel, and the 0 lets OpenCV pick the bell's width. For 3×3 it uses exactly 1-2-1 ÷ 16.", [appear("n2")]),
        R("It is fast and simple, and averaging cancels random noise. But it has one catch, shown next.", [appear("n3")], YR("Gaussian = beech wale ko zyada vote, kone ko kam.")),
      ], { source: `${W} Part 2 (Key insight; In code)` }),
    S("c05-watch", "watchout", "Watch out: the Gaussian blurs edges",
      st(grid("e", PATCH.edge, 250, 260, { dx: 96, w: 88 }), label("el", "dark | bright edge", 250, 130),
        code("e1", "420 + 460 + 40 = 920", 700, 200, H), code("e2", "920 ÷ 16 = 57.5", 700, 300, H),
        label("e3", "the dark pixel turns grey", 700, 390, { tone: "trap", hidden: true })),
      [
        R("Put the kernel on a dark pixel, 10, right beside a bright column of 200s. That is an edge.", [mark("e11")]),
        R("Corners give 420, edge-neighbours 2 × 230 = 460, centre 4 × 10 = 40. Total 920 ÷ 16 = 57.5. !!The dark pixel becomes grey!!, so the sharp step turns into a ramp.", [appear("e1", "e2", "e3"), set("e11", "57.5"), tone("trap", "e11")]),
        R("Self-check S1: any average across a boundary ++mixes dark and bright into an in-between grey++. That is why edges blur.", []),
      ], { source: `${W} Part 2 ("Catch: it blurs edges"); Self-check S1; new numbers` }),
    S("c05-check", "check", "Check: the revision-quiz Gaussian",
      st(grid("p", PATCH.p2, 300, 280), grid("k", GK, 720, 280, { w: 56 }), label("kl", "÷ 16", 720, 400)),
      [R("This was asked in the L1 revision quiz (Practice P2). Group by weight.")],
      { check: {
        prompt: "Apply the Gaussian kernel [1 2 1 / 2 4 2 / 1 2 1] ÷ 16 to a patch whose eight border pixels are 20 and whose centre is 100. Type the new centre value.",
        answer: "40",
        why: "Group the cells by weight. Corners 1 × 20 × 4 = 80. Edge-neighbours 2 × 20 × 4 = 160. Centre 4 × 100 = 400. Total 640, and 640 ÷ 16 = 40. The bright centre is pulled down, but less than a flat average would pull it.",
        wrong: { "28.9": "28.9 is the flat 1/9 average (260 ÷ 9). The Gaussian weights the centre 4 times.", "30": "30 is the other worked example (centre 90, border 10). Recompute with 20 and 100.", "640": "640 is the weighted sum before dividing by 16." },
      }, source: "Portal quiz: L1 revision (Gaussian 640 ÷ 16) = L1 Practice P2" }),
    S("c05-exam", "exam", "Exam line: the Gaussian numerical",
      st(code("e1", "corners × 1 + edges × 2 + centre × 4", 500, 150), code("e2", "÷ 16", 500, 260, H), code("e3", "smooths noise, blurs edges", 500, 380, H)),
      [
        R("For a Gaussian numerical, group the nine cells by weight. It is quicker than nine multiplications and harder to get wrong.", [appear("e2")]),
        R("[[Write the three group totals, add them, divide by 16]]. For theory, say: Gaussian is a centre-heavy weighted average that smooths noise but softens edges.", [appear("e3")]),
      ], { source: `${W} Practice P2; revision quiz` }),
  ]);

// ===== c06 · Median: sort and take the middle =====
C("c06", "Median filter: sort and take the middle",
  "Median = sort the nine values, keep the 5th. Salt patch → 50 (mean 72.8); Practice P3 → 60.",
  [
    S("c06-why", "why", "One wild value drags the average",
      st(grid("p", PATCH.salt, 250, 260), label("pl", "one pixel is 255", 250, 130),
        code("m", "655 ÷ 9 ≈ 72.8", 720, 220, H), label("ml", "dragged up by the 255", 720, 300, { tone: "trap", hidden: true })),
      [
        R("This patch is all values near 50, except one pixel stuck at full white, 255.", [mark("p11")]),
        R("Average it: 655 ÷ 9 ≈ 72.8. ==One wild value dragged the answer up== by more than 20. Any weighted average, Gaussian included, lets the outlier in. ++We need a way to ignore it++, not to share it out.", [appear("m", "ml")]),
      ], { source: `${W} Part 2 (median filter)` }),
    S("c06-pic", "picture", "Picture it: line up the guesses",
      st(chip("a", "5'4\"", 150, 280), chip("b", "5'5\"", 270, 280), chip("c", "5'6\"", 390, 280), chip("e", "5'7\"", 510, 280),
        chip("f", "10'0\"", 660, 280, { tone: "trap" }), label("mid", "middle guess", 390, 370, { tone: "look", hidden: true })),
      [
        R("Five friends guess your height. One jokes: \"ten feet\". If you average the guesses, the joke ruins the answer."),
        R("Instead, line the guesses up from smallest to largest and take the one in the middle. ==The joke sits at the far end== and never reaches the middle, so it changes nothing.", [appear("mid")]),
      ], { source: `${W} Part 2; new analogy` }),
    S("c06-build1", "build", "Sort the nine values",
      st(grid("p", PATCH.salt, 170, 200), label("pl", "patch", 170, 90),
        stack("s", "", 640, 200, { w: 620 }), label("sl", "sorted, smallest on the left", 640, 120),
        label("ix", "1st … 5th … 9th", 640, 280, H), code("r", "5th value = 50", 640, 380, { tone: "look", hidden: true })),
      [
        R("List all nine values, the centre included, and sort them from smallest to largest. First the four smallest: 47, 48, 49, 50.", [push("s", "47"), push("s", "48"), push("s", "49"), push("s", "50"), tone("muted", "p21", "p00", "p12", "p02")]),
        R("Then the rest: 50, 51, 52, 53, and last of all 255. ++The extreme value lands at the very end++.", [push("s", "50"), push("s", "51"), push("s", "52"), push("s", "53"), push("s", "255"), tone("muted", "p20", "p10", "p01", "p22", "p11"), appear("ix")]),
        R("Nine values, so the middle is the 5th. It is 50. ==Write 50 into the centre==. The 255 is simply gone.", [mark("s:4"), appear("r"), set("p11", "50"), tone("look", "p11")]),
      ], { source: `${W} Part 2 (worked example)` }),
    S("c06-build2", "build", "Middle vs average, side by side",
      st(code("a", "middle → 50", 300, 180), code("b", "mean → 72.8", 700, 180),
        grid("sp", PATCH.spike, 200, 380, { dy: 58 }), code("c", "49 49 50 50 [51] 51 52 52 240", 680, 330, H),
        code("d", "middle = 51 ≈ 50", 680, 420, { tone: "look", hidden: true })),
      [
        R("On the 255 patch the middle value is 50, a normal neighbour. The average is 72.8, pulled toward the spike."),
        R("The revision quiz used the worksheet's other patch: values 49 to 52 with a 240 in the middle. Sort them: 49, 49, 50, 50, 51, 51, 52, 52, 240.", [appear("c")]),
        R("The 5th is 51, so about 50. ++Whatever the spike's size, it can only ever sit at an end of the line++.", [appear("d")]),
      ], { source: `${W} Part 2 (clean vs noisy patch); revision quiz "240 spike → ≈ 50"` }),
    S("c06-name", "name", "Name it: median filter",
      st(code("n1", "median filter: sort neighbours, keep the middle", 500, 160), code("n2", "cv2.medianBlur(img, 3)", 500, 290, H),
        code("n3", "3×3 → 9 values → the 5th", 500, 410, H)),
      [
        R("Keeping the middle of the sorted neighbourhood is the **median filter**. The middle value of a sorted list is its median."),
        R("In OpenCV it is `cv2.medianBlur(img, 3)`, where 3 means a 3×3 window. Like convolution, it slides over every pixel.", [appear("n2")]),
        R("A 3×3 window always has nine values, so ==the median is always the 5th==: four smaller, four larger.", [appear("n3")], YR("Median = sort karo, beech wala lo.")),
      ], { source: `${W} Part 2 (Key insight; In code)` }),
    S("c06-watch", "watchout", "Watch out: the 5th, with the centre included",
      st(code("t1", "4th value ✗", 220, 180, { tone: "trap" }), code("t2", "centre left out ✗", 500, 180, { tone: "trap" }), code("t3", "the mean ✗", 800, 180, { tone: "trap" }),
        code("r", "all nine, sorted, 5th ✓", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Three slips cost marks. !!Taking the 4th or 6th value!! because you counted from zero. Leaving the centre out of the list, which leaves eight values with no single middle. Or quietly computing the mean instead."),
        R("The worksheet MCQ for P3 offers 59, the 3rd value, as a trap. Write all nine, sort, and point to the 5th.", [appear("r")]),
      ], { source: "L1 worksheet MCQ 3 and 7" }),
    S("c06-check", "check", "Check: Practice P3",
      st(grid("p", PATCH.p3, 500, 280), label("pl", "the 0 is a black pixel", 500, 120)),
      [R("Worksheet Practice P3. List all nine, sort, take the 5th.")],
      { check: {
        prompt: "Median filter on the patch [60 62 61 / 59 0 63 / 58 64 60]. Type the new centre value.",
        answer: "60",
        why: "Sorted: 0, 58, 59, 60, 60, 61, 62, 63, 64. The 5th (middle) value is 60. The 0 sits first in the line and never reaches the middle, so it is ignored.",
        wrong: { "0": "The median never returns an extreme value from a patch of normal neighbours; 0 sorts to the start.", "59": "59 is the 3rd value. Nine values have their middle at the 5th.", "54.1": "54.1 is the mean, dragged down by the 0. The median does not average." },
      }, source: "L1 Practice P3 (L1 worksheet MCQ 7)" }),
    S("c06-exam", "exam", "Exam line: median by hand",
      st(code("e1", "list 9 → sort → 5th", 500, 160), code("e2", "47 48 49 50 [50] 51 52 53 255", 500, 290, H), code("e3", "mean would be 72.8", 500, 410, H)),
      [
        R("A median numerical always has the same three steps: list all nine, sort them, take the 5th.", [appear("e2")]),
        R("[[Show the sorted list with the middle boxed, then give the mean too, to show the median ignored the spike]]. That comparison is what the marker looks for.", [appear("e3")]),
      ], { source: `${W} Part 2; Practice P3` }),
  ]);

// ===== c07 · Salt-and-pepper noise =====
C("c07", "Salt-and-pepper noise: why the median wins",
  "Mid-sem Q1: salt-and-pepper → median 3×3. The median is not a convolution: no weights, no multiplication, just ranking.",
  [
    S("c07-why", "why", "Black and white specks",
      st(box("doc", "Scanned page", 250, 260, { w: 220 }), chip("w", "255", 180, 380, { tone: "look" }), chip("b", "0", 320, 380, { tone: "look" }),
        label("q", "which recipe removes them?", 700, 260, H)),
      [
        R("Some images are spoilt by isolated pixels that are ==pure white (255) or pure black (0)==: a scanned page with specks, or dead pixels on a sensor."),
        R("They are rare and extreme: one wild value among normal neighbours. We have two recipes so far, a weighted average and the sorted middle. ++Which one ignores a single extreme value?++", [appear("q")]),
      ], { source: `${W} Part 2; Self-check S2, S4` }),
    S("c07-build", "build", "Same speck, two recipes",
      st(grid("p", PATCH.salt, 170, 220), label("pl", "white speck 255", 170, 110),
        code("g1", "Gaussian: 1619 ÷ 16 ≈ 101", 650, 170, H), label("g2", "a grey blob, 2× the background", 650, 240, { tone: "trap", hidden: true }),
        code("m1", "median: 50", 650, 360, H), label("m2", "the speck is gone", 650, 430, { tone: "reason", hidden: true })),
      [
        R("Take the speck patch again, background near 50 and a 255 speck.", [mark("p11")]),
        R("The Gaussian gives the speck weight 4 of 16: corners 201, edges 2 × 199 = 398, centre 1020. Total 1619 ÷ 16 ≈ 101. ==The speck becomes a grey blob==, about twice the background.", [appear("g1", "g2")]),
        R("The median gives 50, a normal neighbour value. ++The speck vanishes completely++, and the plain area keeps its true value.", [appear("m1", "m2")]),
      ], { source: `${W} Part 2 ("Gaussian smears salt and pepper dots into grey blobs"); new numbers` }),
    S("c07-name", "name", "Name it: salt-and-pepper noise",
      st(code("n1", "salt = 255 · pepper = 0", 500, 140), code("n2", "also called impulse noise", 500, 250, H),
        code("n3", "best tool: median filter", 500, 360, H), code("n4", "median ≠ convolution", 500, 470, { tone: "look", hidden: true })),
      [
        R("Random pure-white and pure-black pixels are **salt-and-pepper noise**: white specks are salt, black ones pepper. It is also called impulse noise, because each is a sudden spike.", [appear("n2")]),
        R("The median filter is the right tool for it. Sorting pushes every spike to an end of the line.", [appear("n3")]),
        R("Notice the machinery. The median is ==not a convolution==: no weights, no multiplication, just ranking. ++That is why a single extreme value has no pull at all++.", [appear("n4")], YR("Namak-mirch noise = median.")),
      ], { source: `${W} Part 2 (Key insight); Self-check S5` }),
    S("c07-watch", "watchout", "Watch out: the edge-keeping filter keeps the speck",
      st(code("t", "salt-and-pepper → edge-preserving filter ✗", 500, 160, { tone: "trap" }),
        label("tl", "a lone 255 looks like an edge", 500, 250, { tone: "trap", hidden: true }),
        code("r", "salt-and-pepper → median ✓", 500, 380, { tone: "reason", hidden: true })),
      [
        R("A trap option in the mid-sem: use the filter that keeps edges sharp. It sounds careful, but !!a lone 255 among 50s looks like a very strong edge!!. A filter built to protect edges protects the speck.", [appear("tl")]),
        R("The mean and the Gaussian fail too: they spread the speck into a grey smudge. Only ranking removes it.", [appear("r")]),
      ], { source: "Mid-sem Q1 distractors" }),
    S("c07-check", "check", "Check: mid-sem Q1",
      st(chip("w", "255", 420, 280, { tone: "look" }), chip("b", "0", 580, 280, { tone: "look" }), label("l", "random white and black pixels", 500, 360)),
      [R("A real mid-sem question. Name the noise, then the tool that ignores extremes.")],
      { check: {
        prompt: "An image is corrupted by salt-and-pepper noise. Which filter should you apply first?",
        options: ["Mean (box) filter 3×3", "Gaussian blur 3×3", "Median filter 3×3", "Bilateral filter"],
        answer: 2,
        why: "Salt-and-pepper is impulse noise: isolated 0 and 255 pixels. The median sorts the nine neighbours and keeps the 5th, so a 0 or 255 sits at an end and never becomes the answer. The speck disappears.",
        wrong: { 0: "The mean adds the 255 into the average, leaving a grey smudge instead of removing the speck.", 1: "The Gaussian is also a weighted average; it smears each speck into a grey blob (about 101 on the worksheet patch).", 3: "The bilateral filter treats a 255 among 50s as a strong edge and keeps it." },
      }, source: "Mid-sem Q1 (also Contest 1) · options rebuilt" }),
    S("c07-exam", "exam", "Exam: Gaussian vs median in one sentence",
      st(text("a1", "Gaussian: a convolution; fixed weights, multiply and add.", 500, 150, { w: 900 }),
        text("a2", "Median: not a convolution; no weights; sort, take the middle.", 500, 250, { w: 900, hidden: true }),
        text("a3", "So a spike pulls the Gaussian but not the median.", 500, 350, { w: 900, tone: "reason", hidden: true }),
        text("a4", "Use: grain → Gaussian; salt-and-pepper → median.", 500, 450, { w: 900, hidden: true })),
      [
        R("Self-check S5 asks for the difference in machinery. [[Contrast the two in one sentence: weighted sum versus ranking]]."),
        R("Then add the consequence for a spike, and when you use each filter. Those two extra lines turn a one-line answer into full marks.", [appear("a2", "a3", "a4")]),
      ], { source: `${W} Self-check S5 (model answer)` }),
  ]);

// ===== c08 · Bilateral =====
C("c08", "Bilateral filter: smooth, but keep edges",
  "Mid-sem Q7: a neighbour gets high weight only if near in position AND similar in brightness. Keeps edges; slower; a tiny sigmaColor barely denoises.",
  [
    S("c08-why", "why", "Smooth the noise, keep the boundary",
      st(box("img", "Eye scan, noisy", 250, 220, { w: 240 }), label("need", "optic-disc edge must stay sharp", 250, 300, { tone: "look" }),
        code("g", "Gaussian: noise ✓ edge ✗", 700, 200, H), code("m", "median: grain ✗", 700, 320, H)),
      [
        R("A retinal eye scan has random grain everywhere, and a doctor needs the sharp boundary of the optic disc. We must ==remove grain but keep the edge==."),
        R("The Gaussian removes grain but blurs that edge, as you saw (10 became 57.5). The median is for black and white specks, not fine grain everywhere. ++We need a smarter average++.", [appear("g", "m")]),
      ], { source: "L1 worksheet MCQ 8; Worksheet L1 Part 2" }),
    S("c08-build1", "build", "The Gaussian across an edge",
      st(grid("p", PATCH.bil, 250, 260), label("pl", "centre 30, next to 200s", 250, 130),
        code("g1", "460 + 580 + 120 = 1160", 700, 220, H), code("g2", "1160 ÷ 16 = 72.5", 700, 320, H),
        label("g3", "muddy grey", 700, 400, { tone: "trap", hidden: true })),
      [
        R("Here the centre pixel is 30, on the dark side of an edge. The column on the right is bright, 200.", [mark("p11")]),
        R("The Gaussian weighs only distance. Corners 460, edge-neighbours 2 × 290 = 580, centre 4 × 30 = 120. Total 1160 ÷ 16 = 72.5. ==The dark side is muddied toward grey==.", [appear("g1", "g2", "g3")]),
      ], { source: `${W} Part 2 (bilateral example); new numbers` }),
    S("c08-build2", "build", "Add a second check: similar brightness?",
      st(grid("p", PATCH.bil, 170, 230), label("pl", "patch", 170, 120),
        grid("c", [["✓", "✓", "✗"], ["✓", "✓", "✗"], ["✓", "✓", "✗"]], 500, 230, { w: 56, hidden: true }), label("cl", "brightness close to 30?", 500, 120, H),
        code("r1", "200s: weight ≈ 0", 820, 200, H), code("r2", "result ≈ 30", 820, 300, { tone: "look", hidden: true }),
        label("r3", "flat areas still smoothed", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Now give each neighbour a second test. Is its brightness close to the centre's 30? The six 30s pass. The three 200s fail badly.", [appear(...ids("c"), "cl"), tone("trap", "c02", "c12", "c22")]),
        R("A neighbour must pass ==both tests, near AND similar==, to get a real vote. The 200s get almost zero weight, so the centre averages only with 30s and stays about 30.", [appear("r1", "r2"), tone("muted", "p02", "p12", "p22")]),
        R("In a flat area every neighbour passes, so grain is averaged away as before. ++Smoothing happens inside regions, never across a boundary++.", [appear("r3")]),
      ], { source: `${W} Part 2 ("two checks instead of one")` }),
    S("c08-name", "name", "Name it: bilateral filter and sigmaColor",
      st(code("n1", "weight = near in position × similar in brightness", 500, 120), code("n2", "cv2.bilateralFilter(img, 9, 75, 75)", 500, 240, H),
        code("n3", "9 = window · sigmaColor · sigmaSpace", 500, 350, H), label("n4", "Gaussian + a brightness check", 500, 450, { tone: "reason", hidden: true })),
      [
        R("This is the **bilateral filter**: a Gaussian plus a brightness check. Bilateral means two-sided, because two things are checked."),
        R("In OpenCV: `cv2.bilateralFilter(img, 9, 75, 75)`. 9 is the window's diameter. The next number is **sigmaColor**: how different in brightness a neighbour may be and still count. The last is sigmaSpace: how far away it may be.", [appear("n2", "n3")]),
        R("It smooths flat regions while ==keeping edges crisp==.", [appear("n4")], YR("Bilateral = paas bhi ho AUR milta-julta bhi ho.")),
      ], { source: `${W} Part 2 (Key insight; In code)` }),
    S("c08-watch1", "watchout", "Watch out: the price is speed",
      st(code("g", "Gaussian: one kernel, reused everywhere", 500, 160), code("b", "bilateral: new weights at every pixel", 500, 290, { tone: "trap", hidden: true }),
        label("w", "weights depend on pixel values", 500, 390, { tone: "reason", hidden: true })),
      [
        R("Reflect R3 asks why the bilateral filter is slower. The Gaussian's weights depend only on distance, so ==one fixed kernel is reused== at every pixel."),
        R("The bilateral's weights depend on brightness, and brightness differs everywhere. So !!a fresh set of weights must be computed at every pixel!!. Keeping edges costs time.", [appear("b", "w")]),
      ], { source: `${W} Reflect R3 (model answer)` }),
    S("c08-watch2", "watchout", "Watch out: a tiny sigmaColor barely denoises",
      st(code("s", "sigmaColor = 5", 500, 140, { tone: "trap" }), code("e1", "noise wobble of 10–20 levels", 500, 260, H),
        code("e2", "→ neighbours fail the check", 500, 360, H), code("e3", "→ almost no smoothing", 500, 460, { tone: "trap", hidden: true })),
      [
        R("A revision-quiz question sets sigmaColor = 5 on a chest X-ray. Then a neighbour must be within about 5 brightness levels to count."),
        R("Ordinary noise wobbles by 10 or 20 levels, so !!almost every neighbour fails the check!!. The filter treats noise as edges and barely smooths. A huge sigmaColor goes the other way and behaves like a Gaussian.", [appear("e1", "e2", "e3")]),
      ], { source: "Portal quiz: L2 revision (bilateral sigmaColor = 5); L1 worksheet MCQ 9" }),
    S("c08-check", "check", "Check: mid-sem Q7",
      st(grid("p", PATCH.bil, 500, 280), label("pl", "which neighbours count?", 500, 130)),
      [R("A real 4-mark mid-sem question. Two tests, joined by one small word.")],
      { check: {
        prompt: "How does the bilateral filter decide how much weight a neighbouring pixel gets?",
        options: ["A neighbour gets high weight only if it is near in position AND similar in brightness", "A neighbour gets high weight if it is near in position OR similar in brightness", "Every neighbour gets the same weight, as in a box filter", "Neighbours are sorted and only the middle value is used"],
        answer: 0,
        why: "Both tests must pass. Near in position is the Gaussian part; similar in brightness is the extra check. Pixels across an edge fail the brightness test, get almost no weight, and so the edge is preserved.",
        wrong: { 1: "With OR, the bright 200s right next to the 30 would count because they are near, and the edge would blur.", 2: "Equal weights describe the box (mean) filter, which blurs edges.", 3: "Sorting and taking the middle is the median filter." },
      }, source: "Mid-sem Q7 (also Contest 1) · options rebuilt" }),
    S("c08-exam", "exam", "Exam: explain the bilateral filter",
      st(text("a1", "Definition: Gaussian + a brightness check.", 500, 90, { w: 900 }),
        text("a2", "How: weight only if near AND similar in brightness.", 500, 180, { w: 900, hidden: true }),
        text("a3", "Example: 30 beside 200s → Gaussian 72.5, bilateral ≈ 30.", 500, 270, { w: 900, hidden: true }),
        text("a4", "+ smooths flat areas, edges stay crisp", 500, 370, { w: 900, tone: "reason", hidden: true }),
        text("a5", "− slower: new weights at every pixel", 500, 460, { w: 900, tone: "trap", hidden: true })),
      [
        R("[[Build the answer in four steps: definition, how it works, example, trade-off]]. Start with the definition."),
        R("How it works and a worked example with numbers.", [appear("a2", "a3")]),
        R("Then the trade-off: edges kept, but slower, since weights depend on pixel values. Mention that a tiny sigmaColor switches smoothing off.", [appear("a4", "a5")]),
      ], { source: `${W} Part 2; Reflect R3` }),
  ]);

// ===== c09 · Choosing a filter =====
C("c09", "Choosing a filter for the noise",
  "DECIDE: grain, edges not critical → Gaussian; black/white dots → median; noise + keep edges → bilateral; both noises → median first. Night CCTV speckle before edge detection → bilateral.",
  [
    S("c09-why", "why", "Three tools, one decision",
      st(box("g", "Gaussian", 200, 200, { w: 180 }), box("m", "Median", 500, 200, { w: 180 }), box("b", "Bilateral", 800, 200, { w: 180 }),
        code("q", "which one for THIS image?", 500, 360, { tone: "look" })),
      [
        R("You now own three filters. Each is best at one job and poor at another. In the exam you will rarely be asked to define them; you will be given ==an image with a problem== and asked which to use."),
        R("Two questions decide it. ++What kind of noise is it?++ And do the edges matter for the next step?"),
      ], { source: `${W} Part 4 (DECIDE)` }),
    S("c09-build1", "build", "The worksheet's decision table",
      tb("decide", { hidden: ["black / white dots", "black / white dots:use", "black / white dots:because", "noise, keep edges sharp", "noise, keep edges sharp:use", "noise, keep edges sharp:because"] }),
      [
        R("Row 1: general grain, and edges are not critical. Use the Gaussian: fast and simple."),
        R("Row 2: random black or white dots. Use the median: ==ranking ignores the extreme dots==.", [appear("black / white dots", "black / white dots:use", "black / white dots:because")]),
        R("Row 3: remove noise but keep edges sharp. Use the bilateral: its brightness check protects edges. ++Match the row, then name the reason++.", [appear("noise, keep edges sharp", "noise, keep edges sharp:use", "noise, keep edges sharp:because")]),
      ], { source: `${W} Part 4 (DECIDE table)` }),
    S("c09-build2", "build", "Three self-check cases",
      st(code("q1", "page with black and white specks", 330, 140), chip("a1", "median", 820, 140, H),
        code("q2", "grainy all over, edges not critical", 330, 270), chip("a2", "Gaussian", 820, 270, H),
        code("q3", "dead pixels: isolated white dots", 330, 400), chip("a3", "median", 820, 400, H)),
      [
        R("Self-check S2: a scanned document with random black and white specks. Those are salt-and-pepper, so the median.", [appear("a1"), arrow("q1", "a1")]),
        R("S3: a photo grainy all over, and edges need not stay razor sharp. General grain, edges don't matter: ==the Gaussian==, `cv2.GaussianBlur(img, (3,3), 0)`.", [appear("a2"), arrow("q2", "a2")]),
        R("S4: a few dead pixels show as isolated pure-white dots. That is salt, so the median.", [appear("a3"), arrow("q3", "a3")]),
      ], { source: `${W} Self-check S2, S3, S4 (model answers)` }),
    S("c09-build3", "build", "Two kinds of noise at once",
      st(code("n", "grain everywhere + white spikes", 500, 100),
        box("s1", "1. median", 300, 260, { w: 180 }), box("s2", "2. Gaussian or bilateral", 700, 260, { w: 340 }),
        code("t", "Gaussian first → grey blobs ✗", 500, 430, { tone: "trap", hidden: true })),
      [
        R("A low-light camera image has fine grain everywhere and some pure-white spikes. One filter cannot do both jobs well."),
        R("Run the median first: it throws the spikes out cleanly. Then smooth the leftover grain with a Gaussian, or the bilateral if edges matter.", [arrow("s1", "s2")]),
        R("Why not the other order? !!A Gaussian first smears every spike into a grey blob!!, and a blob is no longer an extreme value the median can drop.", [appear("t")]),
      ], { source: "L1 worksheet MCQ 5" }),
    S("c09-name", "name", "Name it: the two questions",
      st(code("n1", "1. noise type: dots or grain?", 500, 170), code("n2", "2. must edges survive?", 500, 290, H),
        code("n3", "dots → median · grain → Gaussian · edges → bilateral", 500, 420, H)),
      [
        R("Here is the whole decision rule as two questions. First, what is the noise: isolated pure black or white dots, or fine random grain spread everywhere?"),
        R("Second, does the next step need the edges, for example edge detection or a medical boundary?", [appear("n2")]),
        R("Dots go to the median; grain goes to the Gaussian; grain plus edges that must survive go to the bilateral. ==Both kinds of noise: median first==.", [appear("n3")], YR("Dots → median, daane → Gaussian, edge bachao → bilateral.")),
      ], { source: `${W} Part 4` }),
    S("c09-watch", "watchout", "Watch out: speckle before edge detection",
      st(code("s", "night CCTV · sensor speckle · then edge detection", 500, 110),
        code("t1", "median? speckle isn't pure 0/255 ✗", 500, 240, { tone: "trap", hidden: true }), code("t2", "Gaussian? blurs the edges ✗", 500, 340, { tone: "trap", hidden: true }),
        code("r", "bilateral ✓", 500, 460, { tone: "reason", hidden: true })),
      [
        R("The worksheet's scenario: a night CCTV (closed-circuit television) frame has sensor speckle, and the next step is edge detection."),
        R("\"Speckle\" tempts you toward the median, but !!sensor speckle is random grain, not pure black and white dots!!. The Gaussian would soften the very edges you need.", [appear("t1", "t2")]),
        R("So the bilateral: it smooths the grain and keeps boundaries crisp. If the specks were pure 0 and 255, the median would win.", [appear("r")]),
      ], { source: `${W} Part 4 (scenario and model answer)` }),
    S("c09-check", "check", "Check: two kinds of noise",
      st(code("n", "grain everywhere + white spikes", 500, 260)),
      [R("A worksheet MCQ. Think about what each filter does to a spike.")],
      { check: {
        prompt: "A low-light security camera image has random grain everywhere AND occasional pure-white spike pixels. Which order of filters is best?",
        options: ["Gaussian blur first, then a median filter", "Median filter first, then Gaussian or bilateral smoothing", "Bilateral filter only", "Median filter only"],
        answer: 1,
        why: "Remove the spikes first with the median, because sorting drops them cleanly. Then smooth the remaining grain with a Gaussian, or a bilateral if edges matter. Each filter does the job it is best at.",
        wrong: { 0: "A Gaussian first smears each spike into a grey blob that the median can no longer remove cleanly.", 2: "The bilateral treats a white spike as an edge and keeps it.", 3: "The median removes spikes, but averaging is the better tool for fine random grain." },
      }, source: "L1 worksheet MCQ 5" }),
    S("c09-exam", "exam", "Exam: the CCTV scenario answer",
      st(text("a1", "Filter: bilateral.", 500, 100, { w: 900 }),
        text("a2", "Noise: random sensor speckle, not pure 0/255 dots.", 500, 190, { w: 900, hidden: true }),
        text("a3", "Next step is edge detection, so edges must survive.", 500, 280, { w: 900, hidden: true }),
        text("a4", "Gaussian would soften them; bilateral's brightness check keeps them.", 500, 370, { w: 900, tone: "reason", hidden: true }),
        text("a5", "If the specks were pure black/white → median.", 500, 460, { w: 900, hidden: true })),
      [
        R("[[Open with the choice, then justify it with the two questions]]: the noise type and whether edges matter."),
        R("Name the noise and the next step.", [appear("a2", "a3")]),
        R("Then reject the near miss and add the exception. That is the worksheet's full model answer.", [appear("a4", "a5")]),
      ], { source: `${W} Part 4 (model answer)` }),
  ]);

// ===== c10 · Recap =====
C("c10", "Recap and the exam card",
  "Shapes, convolution, Gaussian, median and bilateral numericals and choices: Mid-sem Q1, Q5, Q7 and the L1 revision quiz.",
  [
    S("c10-recap1", "recap", "Recap: images and convolution",
      st(code("r1", "pixel intensity 0 black … 255 white", 500, 90), code("r2", "shape (H, W) · (H, W, 3) · height first", 500, 180),
        code("r3", "1920×1080 → 6,220,800 · 1280×720 → 2,764,800", 500, 270), code("r4", "convolution: slide, multiply, add", 500, 360),
        code("r5", "box 450 ÷ 9 = 50 · P1 324 ÷ 9 = 36", 500, 450)),
      [R("A picture is a grid of pixel intensities from 0 to 255. Colour adds three channels, and OpenCV loads them as BGR. Shapes are written height first. A filter recomputes each pixel from its neighbours. Convolution slides a kernel of weights, multiplies, adds and writes the centre, with padding at the border. A CNN later learns those weights.")]),
    S("c10-recap2", "recap", "Recap: three filters, and your PDFs",
      st(code("r1", "Gaussian 1-2-1 ÷ 16: 480→30 · 640→40", 500, 90), code("r2", "median: sort, 5th: 50 · P3 60", 500, 180),
        code("r3", "bilateral: near AND similar", 500, 270), code("r4", "dots→median · grain→Gaussian · edges→bilateral", 500, 360),
        code("r5", "Practice Bank · Syllabus & Exam Guide", 500, 450, { tone: "exam" })),
      [R("The Gaussian is a centre-heavy average that smooths but blurs edges. The median sorts and keeps the middle, ignoring salt-and-pepper. The bilateral counts a neighbour only if it is near and similar in brightness, so edges stay sharp, at the cost of speed. The finish screen links the Practice Bank PDF, the Coding Guide and the Syllabus & Exam Guide.")]),
    S("c10-exam", "exam", "Exam card: what the paper asks from L1",
      st(code("x1", "MCQ: salt-and-pepper → median (MS Q1)", 500, 90), code("x2", "MCQ: imread shape (720, 1280, 3) (MS Q5)", 500, 190, H),
        code("x3", "MCQ: bilateral = near AND similar (MS Q7)", 500, 290, H), code("x4", "numerical: Gaussian 640 ÷ 16 = 40", 500, 390, H),
        code("x5", "short answer: CCTV speckle → bilateral", 500, 490, H)),
      [
        R("[[Three mid-sem questions came from this one worksheet, and the instructor reuses questions]]: the filter for salt-and-pepper, the shape from `cv2.imread`, and what the bilateral weighs.", [appear("x2", "x3")]),
        R("Expect one hand numerical: a box, Gaussian or median on a 3×3 patch. Write every step.", [appear("x4")]),
        R("For written answers, use the DECIDE rule and the worksheet's self-checks: why edges blur, median vs Gaussian machinery, why bilateral is slower.", [appear("x5")]),
      ], { source: "Mid-sem Q1, Q5, Q7; L1 revision quiz; Worksheet L1 Self-check" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "pixel": "Picture element: the smallest square of an image. One number in grayscale, three in colour.",
  "intensity": "The brightness number a pixel holds: 0 is black, 255 is white (one byte, 256 levels).",
  "channel": "One colour grid of an image. A colour image has three (R, G, B); grayscale has one.",
  "image shape": "The array size: grayscale H × W, colour H × W × 3 (height first). PyTorch uses 3 × H × W.",
  "RGB": "Red, green, blue: the three colour channels. (255, 255, 0) is yellow.",
  "BGR": "Blue, green, red: the channel order OpenCV uses when it loads an image.",
  "OpenCV": "Open Source Computer Vision Library, imported in Python as cv2.",
  "MCQ": "Multiple-choice question.",
  "CV": "Computer vision: getting computers to understand images.",
  "CNN": "Convolutional neural network: a network whose filters are convolutions with learned weights.",
  "CCTV": "Closed-circuit television: a security camera feed.",
  "noise": "Pixels holding a wrong, random value, usually from the camera sensor.",
  "filter": "A rule that recomputes every pixel from the neighbourhood around it.",
  "kernel": "A small grid of weights slid over an image in convolution.",
  "convolution": "Sliding a kernel over the image and taking the weighted sum at each position: new centre = Σ pixel × weight.",
  "padding": "Extra border values (often zeros) so the kernel has neighbours at the image edge; keeps the output the same size.",
  "Gaussian blur": "Convolution with a centre-heavy, bell-shaped kernel ([1 2 1 / 2 4 2 / 1 2 1] ÷ 16). Smooths noise but softens edges.",
  "median filter": "Sort the neighbourhood and keep the middle (5th of 9). Not a convolution. Best for salt-and-pepper noise.",
  "salt-and-pepper noise": "Impulse noise: random pure-white (255, salt) and pure-black (0, pepper) pixels.",
  "bilateral filter": "Gaussian + a brightness check: a neighbour counts only if near in position AND similar in brightness. Keeps edges; slower.",
  "sigmaColor": "Bilateral parameter: how different in brightness a neighbour may be and still count. Tiny → barely denoises.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L1 · Images as numbers and filters", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
