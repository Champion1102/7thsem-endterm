// Generates walk.json for Computer Vision block 03, L3 · From pixels to shapes (walkthrough v2).
// Edit this file, then run:  node lessons/cv-03-pixels-shapes/build_walk.mjs
// and check with:            node lessons/cv-03-pixels-shapes/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L3.md (Worksheet 03),
// sources/cv/portal/CV_portal_questions.md (Mid-sem Q3, Q6, Q12) and cv_lecture_3_mcqs.csv.
// Every grid and number below was checked with OpenCV (scratchpad l3.py, ord.py) and is recomputed in verify_walk.mjs.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers (same as lessons/sd-08-caching) ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), slot = E("slot"), char = E("char");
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
const mark = (...ids) => ({ do: "mark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const fly = (id, to) => ({ do: "fly", id, to });
const YR = (s) => "Yaad rakho: " + s;

// ---------- binary grids (char elements, ids <p>-<row>-<col>) ----------
export const K = 3; // 3×3 structuring element, zero padding outside the grid
export const erode = (M) => M.map((r, i) => r.map((_, j) => {
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((M[i + a]?.[j + b] ?? 0) !== 1) return 0;
  return 1;
}));
export const dilate = (M) => M.map((r, i) => r.map((_, j) => {
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((M[i + a]?.[j + b] ?? 0) === 1) return 1;
  return 0;
}));
const zeros = (n) => Array.from({ length: n }, () => Array(n).fill(0));
const withOnes = (n, cells) => { const M = zeros(n); for (const [i, j] of cells) M[i][j] = 1; return M; };
const block = (r0, c0, r1, c1) => { const c = []; for (let i = r0; i <= r1; i++) for (let j = c0; j <= c1; j++) c.push([i, j]); return c; };

const grid = (p, M, cx, cy, dx = 44, dy = 54) => M.flatMap((row, i) => row.map((v, j) => char(`${p}-${i}-${j}`, String(v),
  Math.round(cx + (j - (row.length - 1) / 2) * dx), Math.round(cy + (i - (M.length - 1) / 2) * dy), { tone: v ? "ink" : "muted" })));
// moves that turn grid p from A into B: removed cells flash rose, added cells teal
const morph = (p, A, B) => {
  const out = [], gone = [], born = [];
  A.forEach((row, i) => row.forEach((v, j) => { if (v !== B[i][j]) { out.push(set(`${p}-${i}-${j}`, String(B[i][j]))); (v ? gone : born).push(`${p}-${i}-${j}`); } }));
  if (gone.length) out.push(tone("trap", ...gone));
  if (born.length) out.push(tone("reason", ...born));
  return out;
};
// moves that settle tones to ink (1) / muted (0)
const settle = (p, M) => {
  const ones = [], zs = [];
  M.forEach((row, i) => row.forEach((v, j) => (v ? ones : zs).push(`${p}-${i}-${j}`)));
  return [tone("ink", ...ones), tone("muted", ...zs)];
};

// The grids (checked with OpenCV: cv2.erode / cv2.dilate, 3×3 ones, BORDER_CONSTANT 0)
const SPECK3 = withOnes(3, [[1, 1]]);
const OPEN7 = withOnes(7, [[0, 0], ...block(2, 3, 4, 5)]);          // 3×3 block + corner speck
const OPEN7_E = erode(OPEN7), OPEN7_O = dilate(OPEN7_E);
const CLOSE7 = withOnes(7, block(2, 2, 4, 4).filter(([i, j]) => !(i === 3 && j === 3))); // 3×3 block with a hole
const CLOSE7_D = dilate(CLOSE7), CLOSE7_C = erode(CLOSE7_D);
const MERGE7 = withOnes(7, [[0, 2], ...block(2, 2, 4, 4).filter(([i, j]) => !(i === 3 && j === 3))]); // speck 1 row above
const MERGE7_D = dilate(MERGE7), MERGE7_C = erode(MERGE7_D);
// Practice P2 (official, conceptual answers)
const P2 = [[1, 0, 0, 0, 0], [0, 0, 1, 1, 1], [0, 0, 1, 0, 1], [0, 0, 1, 1, 1], [0, 0, 0, 0, 0]];
const P2_OPEN = [[0, 0, 0, 0, 0], [0, 0, 1, 1, 1], [0, 0, 1, 0, 1], [0, 0, 1, 1, 1], [0, 0, 0, 0, 0]];
const P2_CLOSE = [[1, 0, 0, 0, 0], [0, 0, 1, 1, 1], [0, 0, 1, 1, 1], [0, 0, 1, 1, 1], [0, 0, 0, 0, 0]];
export const GRIDS = { SPECK3, OPEN7, OPEN7_E, OPEN7_O, CLOSE7, CLOSE7_D, CLOSE7_C, MERGE7, MERGE7_D, MERGE7_C, P2, P2_OPEN, P2_CLOSE };

// ---------- number rows ----------
const ROW = [60, 130, 200, 90, 140, 255, 40];
const thr = (v, T) => (v >= T ? 255 : 0);
const rowChips = (p, vals, y, o = {}) => vals.map((v, i) => chip(`${p}${i}`, String(v), Math.round(140 + i * 120), y, o));

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;
T("decide", ["reach for", "because"], [
  ["object vs background", "threshold", "256 levels → 2"],
  ["uneven lighting", "adaptive", "local T per region"],
  ["white specks", "opening", "erode, then restore"],
  ["black holes", "closing", "dilate, then restore"],
  ["count, drop junk", "contours + area", "whole regions"],
  ["outlines", "Canny", "thin, linked lines"],
], { corner: "goal" });
T("canny", ["what it does", "fixes"], [
  ["1 smooth", "Gaussian blur", "noise as edges"],
  ["2 gradient", "Sobel x, y", "finds change"],
  ["3 NMS", "keep the peak", "thick edges"],
  ["4 hysteresis", "t1, t2, links", "broken / fake"],
], { corner: "stage" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "Worksheet L3";

// ===== c01 · Thresholding =====
C("c01", "Thresholding: from 256 greys to yes or no",
  "Threshold a row: ≥ T → 255, else 0. T = 128 on 60,130,200,90,140,255,40 gives 0,255,255,0,255,255,0; T too low turns everything white.",
  [
    S("c01-why", "why", "Count the coins",
      st(box("img", "grey photo: 256 levels", 270, 250, { w: 320 }), box("want", "coin or not coin?", 730, 250, { w: 320 }),
        label("hard", "too many in-between greys", 270, 340, { tone: "trap", hidden: true }), label("easy", "only two answers", 730, 340, { tone: "reason", hidden: true })),
      [
        R("You photograph dark coins on a bright table and want the computer to count them. The photo is a grid of grey levels from 0 to 255 (block 01).", [arrow("img", "want")]),
        R("To count, the computer first needs a simple answer for every pixel: ==coin or not coin==. But 256 shades of grey give no clean yes or no.", [appear("hard")]),
        R("So we squash 256 levels into just two. ++Everything after this step works on a two-value picture++, so this step decides everything.", [appear("easy")]),
      ], { source: `${W} Part 1 (hook)` }),
    S("c01-pic", "picture", "Picture it: a pass mark",
      st(code("rule", "marks ≥ 40 → PASS, else FAIL", 500, 180), chip("m1", "38 → FAIL", 300, 320, { tone: "trap" }), chip("m2", "40 → PASS", 700, 320, { tone: "reason" }),
        label("one", "one cutoff, two groups", 500, 440, { hidden: true })),
      [
        R("Think of an exam result. Marks run from 0 to 100, but the result sheet shows only PASS or FAIL. One number, the pass mark, decides it."),
        R("38 fails, 40 passes: ==exactly the pass mark counts as a pass==. Move the pass mark and different students pass. ++One cutoff turns many levels into two groups++.", [appear("one")]),
      ], { source: "new analogy" }),
    S("c01-build1", "build", "Cut the row at 128",
      st(code("rule", "≥ 128 → 255 · else → 0", 500, 80), label("in", "input", 40, 200), label("out", "output", 45, 360),
        rowChips("i", ROW, 200), rowChips("o", ROW.map(() => "?"), 360, { tone: "muted" })),
      [
        R("Here is one row of a grey image: 60, 130, 200, 90, 140, 255, 40. We pick the cutoff 128. The rule: ==at or above 128 becomes 255 (white), below becomes 0 (black)==."),
        R("60 is below 128, so 0. 130 and 200 are at or above, so 255. 90 is below, so 0.", [trace("i0", "i1", "i2", "i3"), ...[0, 1, 2, 3].map((i) => set(`o${i}`, String(thr(ROW[i], 128)))), tone("reason", "o1", "o2"), tone("ink", "o0", "o3")]),
        R("140 and 255 become 255; 40 becomes 0. The row now has ++only two values++: object and not-object.", [trace("i4", "i5", "i6"), ...[4, 5, 6].map((i) => set(`o${i}`, String(thr(ROW[i], 128)))), tone("reason", "o4", "o5"), tone("ink", "o6")]),
      ], { source: `${W} Part 1 worked example (T = 128)` }),
    S("c01-build2", "build", "Same row, cutoff 30",
      st(code("rule", "≥ 30 → 255 · else → 0", 500, 80), rowChips("i", ROW, 200), rowChips("o", ROW.map(() => "?"), 360, { tone: "muted" }),
        code("all", "all white: object lost", 500, 500, { tone: "trap", hidden: true })),
      [
        R("Now try a much lower cutoff, 30, on the same row. Every value, even 40, is at least 30.", [trace("i0", "i1", "i2", "i3", "i4", "i5", "i6")]),
        R("So ==every pixel becomes 255==. The whole row is white. Coin and table have merged, and nothing can be counted.", [...ROW.map((v, i) => set(`o${i}`, String(thr(v, 30)))), tone("trap", ...ROW.map((_, i) => `o${i}`)), appear("all")]),
        R("The rule itself is easy. ++Choosing the cutoff is the hard part++: a bad one destroys the result.", []),
      ], { source: `${W} Reflect R1` }),
    S("c01-name", "name", "Name it: threshold and binary mask",
      st(code("t", "T = threshold", 500, 120), code("r", "pixel ≥ T → 255 · pixel < T → 0", 500, 230, H), code("m", "result: binary mask (0 / 255)", 500, 340, H),
        code("cv", "cv2.threshold(img, 128, 255, cv2.THRESH_BINARY)", 500, 460, { hidden: true, w: 900 })),
      [
        R("The cutoff is the **threshold**, written T. Every pixel at or above T becomes 255 (foreground); every pixel below T becomes 0 (background).", [appear("r")]),
        R("The two-value result is a **binary mask**: object (255) and not-object (0). The cleaning and counting steps later in this block all run on this mask.", [appear("m")], YR("threshold = pass mark. T ke upar 255, neeche 0.")),
        R("In OpenCV (Open Source Computer Vision library) it is one line. ==The hard part is choosing T==, not the operation.", [appear("cv")]),
      ], { source: `${W} Part 1; In code` }),
    S("c01-watch", "watchout", "Watch out: too low, or too high?",
      st(code("lo", "bright object merged into background", 500, 120, { tone: "trap" }), code("lo2", "→ T too LOW: raise it", 500, 220, { tone: "reason", hidden: true }),
        code("hi", "bright object broke up / vanished", 500, 350, { tone: "trap", hidden: true }), code("hi2", "→ T too HIGH: lower it", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Self-check S1 says T = 100 merged a bright object into the background. Too high or too low? Too many background pixels passed the cutoff, so !!T was too low!!. Raise it, as in the T = 30 row.", [appear("lo2")]),
        R("The opposite failure: if the bright object breaks into pieces or disappears into black, T was too high; lower it. Better still, let the computer choose T from the data, which comes next.", [appear("hi", "hi2")]),
      ], { source: `${W} Self-check S1` }),
    S("c01-check", "check", "Check: threshold a row",
      st(code("rule", "T = 120 · ≥ T → 255", 500, 200), code("row", "70 200 110 255 40 150", 500, 320)),
      [R("A worksheet practice item. Apply the rule to each value in turn.")],
      { check: {
        prompt: "Apply threshold T = 120 to the row [70, 200, 110, 255, 40, 150]. Rule: pixel ≥ 120 becomes 255, else 0. What is the output row?",
        options: ["[0, 255, 0, 255, 0, 255]", "[255, 255, 0, 255, 0, 255]", "[0, 255, 255, 255, 0, 255]", "[0, 255, 0, 255, 255, 255]"],
        answer: 0,
        why: "Go value by value. 70 is below 120, so 0. 200 passes, 255. 110 is below 120, so 0. 255 passes. 40 is below, so 0. 150 passes. Output: 0, 255, 0, 255, 0, 255. This is the worksheet's official Practice P1 answer.",
        wrong: { 1: "70 is below 120, so it must become 0, not 255.", 2: "110 is close to 120 but still below it, so it becomes 0.", 3: "40 is below 120, so it must become 0." },
      }, source: "L3 worksheet MCQ 1 (Practice P1)" }),
    S("c01-exam", "exam", "Exam line: thresholding",
      st(code("e1", "≥ T → 255 · < T → 0", 500, 160), code("e2", "T = 30 → all white", 500, 280, { tone: "trap", hidden: true }), code("e3", "choosing T is the game", 500, 400, H)),
      [
        R("Numerical multiple-choice questions (MCQs) give a row and a T. Go value by value, and watch values just below T, such as 110 against 120.", [appear("e2")]),
        R("[[For theory, write: thresholding collapses 256 grey levels into a binary mask; the hard part is choosing T]], because a bad T merges object and background or breaks the object.", [appear("e3")]),
      ], { source: `${W} Part 1 key insight` }),
  ]);

// ===== c02 · Otsu =====
C("c02", "Otsu's method: let the histogram choose T",
  "Otsu picks T automatically from a two-hump (bimodal) histogram, in the valley: humps at 50 and 200 → T ≈ 125.",
  [
    S("c02-why", "why", "10,000 photos, 10,000 lightings",
      st(box("one", "1 photo: try T by hand", 270, 230, { w: 320 }), box("many", "10,000 photos?", 730, 230, { w: 320 }),
        label("diff", "each lit differently", 730, 320, { tone: "trap", hidden: true }), label("auto", "let the data pick T", 500, 450, { tone: "reason", hidden: true })),
      [
        R("For one photo you can try a few thresholds by hand until the coins look right. That works once.", [arrow("one", "many")]),
        R("Now a factory camera sends 10,000 photos a day, each lit a little differently. ==No human can hand-tune T for each one==.", [appear("diff")]),
        R("We need the computer to look at each photo and ++choose T by itself++, from the photo's own brightness counts.", [appear("auto")]),
      ], { source: `${W} Part 1 (Otsu hook)` }),
    S("c02-build", "build", "Two humps and a valley",
      st(code("h1", "▂▄█▄▂", 230, 250, { tone: "ink" }), code("h2", "▂▄█▄▂", 770, 250, { tone: "ink" }), slot("valley", "", 500, 250, H),
        label("l1", "coins ≈ 50", 230, 320), label("l2", "table ≈ 200", 770, 320), label("ax", "0  ←  brightness  →  255", 500, 380),
        chip("T", "T ≈ 125", 500, 500, { tone: "look", hidden: true })),
      [
        R("Count how many pixels have each brightness (the histogram from block 02). Dark coins make one hump near 50. The bright table makes another hump near 200."),
        R("Between them is a valley with very few pixels. A cutoff placed ==in the valley== puts nearly every coin pixel on one side and every table pixel on the other.", [mark("valley"), appear("T")]),
        R("The computer slides T along and picks the spot where ++each group is as tight as possible++. Here that lands at about 125, right in the valley.", [fly("T", "valley")]),
      ], { source: `${W} Part 1 worked example (humps 50 and 200 → T ≈ 125)` }),
    S("c02-name", "name", "Name it: Otsu's method, bimodal",
      st(code("o", "Otsu: T where each group is tightest", 500, 130), code("b", "bimodal = two clear humps", 500, 250, H),
        text("cv", "cv2.threshold(img, 0, 255, THRESH_BINARY + THRESH_OTSU)", 500, 400, { hidden: true, w: 900 })),
      [
        R("Choosing T automatically like this is **Otsu's method**. It finds the split that makes the dark group and the bright group each as tight as possible."),
        R("It works beautifully when the histogram is **bimodal**: two clear humps with a valley between them.", [appear("b")], YR("Otsu = do pahaad, beech ki ghaati mein T.")),
        R("In OpenCV you pass 0 as T and add the Otsu flag; ==the 0 is ignored== and Otsu returns the T it chose.", [appear("cv")]),
      ], { source: `${W} Part 1; In code` }),
    S("c02-check", "check", "Check: who picks T, and where?",
      st(code("h1", "▂▄█▄▂", 230, 260), code("h2", "▂▄█▄▂", 770, 260), label("l1", "≈ 50", 230, 330), label("l2", "≈ 200", 770, 330)),
      [R("A worksheet MCQ about the histogram you just saw.")],
      { check: {
        prompt: "A histogram has two clear humps: a dark cluster around 50 and a bright cluster around 200. Which method automatically chooses T, and approximately where does it place it?",
        options: ["Otsu's method; in the valley between the humps, about 125", "Adaptive thresholding; a different T in each region", "Global histogram equalization; it stretches the clusters first", "Canny edge detection; it uses the two peaks as its thresholds"],
        answer: 0,
        why: "Otsu looks at the histogram and chooses the cutoff that makes each of the two groups as tight as possible. With humps at 50 and 200, that cutoff sits in the valley between them, about 125. No hand-tuning: the data chose the split.",
        wrong: { 1: "That method is for uneven lighting. With two clean humps, one global T from Otsu is enough.", 2: "Equalization changes contrast. It never chooses a cutoff.", 3: "Canny finds outlines, and its two numbers are not histogram peaks." },
      }, source: "L3 worksheet MCQ 2" }),
    S("c02-exam", "exam", "Exam line: Otsu",
      st(code("e1", "Otsu = automatic T", 500, 160), code("e2", "needs two humps (bimodal)", 500, 280, H), code("e3", "50 & 200 → T ≈ 125", 500, 400, H)),
      [
        R("When a question says \"thousands of images, choose T automatically\", the answer is Otsu.", [appear("e2")]),
        R("[[Write: Otsu picks T from a bimodal histogram so each group is as tight as possible; with humps at 50 and 200 it lands near 125]]. Then add when it fails, which is next.", [appear("e3")]),
      ], { source: `${W} Part 1; Self-check S2` }),
  ]);

// ===== c03 · Otsu failure → adaptive =====
C("c03", "When one T fails: adaptive thresholding",
  "Mid-sem Q6: Otsu fails when lighting changes strongly across the image (or brightness overlaps); use adaptive thresholding, a local T per region. Same global-vs-local idea as equalization vs CLAHE.",
  [
    S("c03-why", "why", "A shadow across the page",
      st(box("left", "shadow side", 270, 200, { w: 300 }), box("right", "sunlit side", 730, 200, { w: 300 }),
        label("lv", "paper 80 · ink 30", 270, 280), label("rv", "paper 200 · ink 150", 730, 280),
        chip("g", "one T = 115", 500, 420, { tone: "look", hidden: true })),
      [
        R("You photograph a printed page, but your hand casts a shadow over the left half. On the left, paper is about 80 and ink about 30. On the right, paper is about 200 and ink about 150."),
        R("One cutoff for the whole page, say 115, must serve both halves. ==No single number can==, as the next scene shows.", [appear("g")]),
      ], { source: `${W} Reflect R2 (document with a shadow); new numbers` }),
    S("c03-build", "build", "One T, then a T per region",
      st(box("left", "shadow side", 270, 150, { w: 300 }), box("right", "sunlit side", 730, 150, { w: 300 }),
        label("lv", "paper 80 · ink 30", 270, 230), label("rv", "paper 200 · ink 150", 730, 230),
        code("gl", "T = 115: all black", 270, 340, { tone: "trap", hidden: true }), code("gr", "T = 115: all white", 730, 340, { tone: "trap", hidden: true }),
        code("ll", "local T = 55 ✓", 270, 470, { tone: "reason", hidden: true }), code("lr", "local T = 175 ✓", 730, 470, { tone: "reason", hidden: true })),
      [
        R("Try T = 115 everywhere. On the left, paper 80 and ink 30 are both below 115, so ==the whole shadow side turns black==.", [appear("gl")]),
        R("On the right, paper 200 and ink 150 are both above 115, so the sunlit side turns all white. The text is lost on both halves.", [appear("gr")]),
        R("Now give each region ++its own cutoff++: 55 on the shadow side, 175 on the sunlit side. Each sits between that region's ink and paper, so the text appears everywhere.", [appear("ll", "lr")]),
      ], { source: `${W} Part 1 (uneven lighting); new numbers` }),
    S("c03-name", "name", "Name it: adaptive thresholding",
      st(code("a", "adaptive: a local T per region", 500, 120), code("o", "Otsu fails: uneven light", 500, 230, H), code("o2", "Otsu fails: overlapping brightness", 500, 330, H),
        code("link", "one global rule vs tiles: CLAHE", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Choosing a separate cutoff for each region is **adaptive thresholding**. It is the fix whenever one global T cannot fit the whole frame."),
        R("So Otsu fails in two cases: strongly uneven lighting, and overlapping brightness, such as grey parts on a grey belt. ==No two clean humps==.", [appear("o", "o2")]),
        R("Same global-versus-local tension as block 02: one equalization mapping vs CLAHE (contrast-limited adaptive histogram equalization), which works tile by tile.", [appear("link")], YR("ek T poori photo ke liye fail ho, to har area ka apna T.")),
      ], { source: `${W} Part 1 key insight; Reflect R2` }),
    S("c03-watch", "watchout", "Watch out: two humps do not save Otsu",
      st(code("t", "bimodal → Otsu is always safe ✗", 500, 150, { tone: "trap" }), code("r", "humps, but light changes across frame", 500, 270, { hidden: true }),
        code("f", "one T still wrong in one region", 500, 390, { tone: "reason", hidden: true })),
      [
        R("A tempting thought: \"the histogram has two humps, so Otsu must work\". !!Not if the light changes across the image!!.", [appear("r")]),
        R("The shadowed page can still show humps overall, but the ink of the bright side is brighter than the paper of the dark side. Any single T is wrong somewhere. ++Read the lighting, not just the humps++.", [appear("f")]),
      ], { source: `${W} Self-check S2; L3 worksheet MCQ 9` }),
    S("c03-check", "check", "Check: when does Otsu fail?",
      st(box("left", "shadow", 300, 280, { w: 220 }), box("right", "sunlight", 700, 280, { w: 220 })),
      [R("A real mid-sem question (4 marks). Pick the failure case and its fix.")],
      { check: {
        prompt: "When does Otsu's automatic thresholding fail, and what should you use then?",
        options: ["When the histogram has two clear humps; use a manual T", "When lighting changes strongly across the image; use adaptive thresholding (a local T per region)", "When the image is larger than 1000 pixels; downsample it first", "When no pixel reaches 255; normalise the image first"],
        answer: 1,
        why: "Otsu chooses one global T from the whole histogram. If a shadow or uneven light changes brightness across the frame, no single cutoff fits every region. Adaptive thresholding computes a separate T for each region, so each part gets the right cutoff.",
        wrong: { 0: "Two clear humps is exactly when Otsu works best.", 2: "Otsu only looks at the histogram; image size does not matter.", 3: "Otsu does not need values at 255; it splits wherever the humps are." },
      }, source: "Mid-sem Q6 (also Contest 1) · options rebuilt" }),
    S("c03-exam", "exam", "Exam line: Otsu vs adaptive",
      st(code("e1", "bimodal + even light → Otsu", 500, 160), code("e2", "uneven light → adaptive", 500, 280, H), code("e3", "overlap → no clean split", 500, 400, H)),
      [
        R("Mid-sem Q6 asked exactly this. The keyword is uneven or changing lighting across the image.", [appear("e2")]),
        R("[[Write: Otsu needs a bimodal histogram and even lighting; under uneven light one global T fails, so use adaptive thresholding with a local T per region]].", [appear("e3")]),
      ], { source: "Mid-sem Q6; Self-check S2" }),
  ]);

// ===== c04 · Erosion and dilation =====
C("c04", "Erosion and dilation: the two atoms",
  "Erosion: white only if ALL under the 3×3 element are white → shrinks, kills specks. Dilation: white if ANY is white → grows, fills holes. A lone pixel: erode → 0, dilate → all 9.",
  [
    S("c04-why", "why", "Specks outside, holes inside",
      st(grid("m", withOnes(7, [[0, 0], [6, 6], ...block(2, 2, 4, 4).filter(([i, j]) => !(i === 3 && j === 3))]), 260, 300),
        label("sp", "stray white dots", 720, 200, { tone: "trap" }), label("ho", "black hole in the object", 720, 330, { tone: "trap", hidden: true }),
        label("nx", "cutoff cannot fix these", 720, 460, { tone: "look", hidden: true })),
      [
        R("Here is a fresh two-value picture after the cutoff step. The 3×3 square in the middle is the object. Two problems show up. First, ==tiny white dots== sit in the background, at two corners.", [mark("m-0-0", "m-6-6")]),
        R("Second, there is a small black hole inside the object, in its centre.", [appear("ho"), mark("m-3-3")]),
        R("Changing the cutoff cannot fix these. We need tools that ++reshape white regions++: shrink them, or grow them.", [appear("nx")]),
      ], { source: `${W} Part 2 (hook)` }),
    S("c04-pic", "picture", "Picture it: sanding and painting",
      st(box("sand", "sand the plank", 270, 220, { w: 280 }), box("paint", "paint a thick coat", 730, 220, { w: 280 }),
        label("s2", "splinters gone, plank smaller", 270, 310, { hidden: true }), label("p2", "cracks filled, plank bigger", 730, 310, { hidden: true })),
      [
        R("Sand a wooden plank: thin splinters disappear completely, but ==the whole plank also gets a little smaller==.", [appear("s2")]),
        R("Paint it with a thick coat: small cracks fill in, but the plank gets a little bigger. ++Each tool fixes one problem and changes the size++. Keep that in mind.", [appear("p2")]),
      ], { source: "new analogy" }),
    S("c04-build1", "build", "Shrink: a lone dot dies",
      st(grid("a", SPECK3, 270, 300), label("la", "shrink rule", 270, 150), text("rule", "stay white only if ALL 9 are white", 690, 200, { w: 520 }),
        text("res", "centre: 8 neighbours are 0 → 0", 690, 330, { hidden: true, w: 520 }), code("res2", "dot gone", 690, 450, { tone: "reason", hidden: true })),
      [
        R("Take a 3×3 picture with one white pixel in the centre. Slide a 3×3 window over each pixel. The shrink rule: a pixel ==stays white only if every one of the nine pixels under the window is white==."),
        R("Look at the centre. Its eight neighbours are 0, so not all nine are white. The centre becomes 0.", [mark("a-1-1"), appear("res")]),
        R("Every other pixel was already 0 and stays 0. The lone dot is gone. ++A dot smaller than the window cannot survive++.", [...morph("a", SPECK3, erode(SPECK3)), appear("res2")]),
      ], { source: `${W} Part 2 worked example (erosion of a lone speck)` }),
    S("c04-build2", "build", "Grow: a lone dot fills the window",
      st(grid("b", SPECK3, 270, 300), label("lb", "grow rule", 270, 150), text("rule", "become white if ANY of the 9 is white", 690, 200, { w: 520 }),
        text("res", "every window holds the centre", 690, 330, { hidden: true, w: 520 }), code("res2", "all 9 white", 690, 450, { tone: "reason", hidden: true })),
      [
        R("Same starting picture. The grow rule is the mirror image: a pixel ==becomes white if any one of the nine pixels under the window is white==."),
        R("Put the window on the top-left pixel. The centre is inside that window, so the top-left turns white. The same is true for every pixel of the 3×3.", [mark("b-0-0"), appear("res")]),
        R("All nine become 1. The dot spread to fill the whole window. ++Growing fills small black gaps++, the way paint fills cracks.", [...morph("b", SPECK3, dilate(SPECK3)), appear("res2")]),
      ], { source: `${W} Part 2 worked example (dilation of a lone pixel)` }),
    S("c04-build3", "build", "Shrinking costs the object too",
      st(grid("g", OPEN7, 260, 300), code("c1", "dot: gone ✓", 720, 200, { tone: "reason", hidden: true }),
        code("c2", "square 3×3 → 1 pixel ✗", 720, 320, { tone: "trap", hidden: true }), code("c3", "object shrank too", 720, 440, { hidden: true })),
      [
        R("Now a 7×7 picture: a 3×3 white square, plus a stray dot in the top-left corner. Apply the shrink rule everywhere at once.", [mark("g-0-0")]),
        R("The dot dies, as before. But the square also loses its border: ==only its centre pixel has all nine neighbours white==.", [...morph("g", OPEN7, OPEN7_E), appear("c1", "c2")]),
        R("So shrinking removes the dots ++but also shrinks the real object++; thin parts can even break. Keep this result: the next concept grows it back.", [appear("c3")]),
      ], { source: `${W} Reflect R3; new 7×7 example (checked with OpenCV)` }),
    S("c04-name", "name", "Name it: morphology, erosion, dilation",
      st(code("se", "structuring element: the 3×3 window", 500, 90, { w: 700 }), code("er", "erosion: ALL white → white · shrinks", 500, 200, { hidden: true, w: 700 }),
        code("di", "dilation: ANY white → white · grows", 500, 300, { hidden: true, w: 700 }),
        code("cv", "cv2.erode(mask, k) · cv2.dilate(mask, k)", 500, 420, { hidden: true, w: 760 })),
      [
        R("Reshaping a two-value picture with a small sliding shape is **morphology**. The sliding shape, often 3×3, is the **structuring element**."),
        R("The shrink rule is **erosion**: white stays only if all pixels under the element are white. White regions shrink and specks vanish.", [appear("er")]),
        R("The grow rule is **dilation**: white if any pixel is white. White regions grow and small holes fill. ==Every other morphology tool is built from these two==.", [appear("di", "cv")], YR("erosion = ghisaai (chhota), dilation = rang ki parat (bada).")),
      ], { source: `${W} Part 2; key terms; In code` }),
    S("c04-watch", "watchout", "Watch out: ALL vs ANY",
      st(code("t", "erosion: ANY white → white ✗", 500, 150, { tone: "trap" }), code("r", "erosion: ALL white · dilation: ANY", 500, 270, { tone: "reason", hidden: true }),
        code("t2", "erosion alone cleans a mask ✗", 500, 410, { tone: "trap", hidden: true })),
      [
        R("Students often swap the two rules. !!Erosion needs ALL nine white!!; dilation needs just ANY one. Say it with the result: all → shrink, any → grow.", [appear("r")]),
        R("Second slip: \"erosion alone cleans the specks, done\". It does remove them, but it shrinks the real object as well, as the 7×7 square showed. We need a way to get the size back.", [appear("t2")]),
      ], { source: `${W} Self-check S3; Reflect R3` }),
    S("c04-check", "check", "Check: grow a lone pixel",
      st(grid("q", SPECK3, 500, 300)),
      [R("One white pixel in the centre of a 3×3 picture. Apply dilation once.")],
      { check: {
        prompt: "A 3×3 binary picture has a single white pixel (1) in the centre and 0 everywhere else. After one dilation with a 3×3 structuring element, how many pixels are white? Type a number.",
        answer: "9",
        why: "Dilation makes a pixel white if any pixel under the 3×3 element is white. Each of the nine pixels has the centre inside its window, so all 9 become white. Erosion of the same picture would leave 0 white pixels.",
        wrong: { "1": "1 means nothing changed. Dilation spreads white to every pixel whose window touches it.", "0": "0 is what erosion gives. Dilation grows white, it never removes it." },
      }, source: "L3 Part 2 worked example (dilation of a lone pixel)" }),
    S("c04-exam", "exam", "Exam line: the two atoms",
      st(code("e1", "erosion: all → shrink, kills specks", 500, 160, { w: 700 }), code("e2", "dilation: any → grow, fills holes", 500, 280, { hidden: true, w: 700 })),
      [
        R("Self-check S3 wants one line each. Keep the rule and the effect together.", [appear("e2")]),
        R("[[Erosion shrinks white regions: a pixel stays white only if every pixel under the element is white, so small specks vanish. Dilation grows white regions: white if any pixel is white, so small holes fill]].", []),
      ], { source: `${W} Self-check S3` }),
  ]);

// ===== c05 · Opening =====
C("c05", "Opening: erode, then dilate",
  "Mid-sem Q12: remove white specks and keep the object's size → opening (erode, then dilate). Erosion alone shrinks the object.",
  [
    S("c05-why", "why", "Kill the dots, keep the square",
      st(grid("g", OPEN7_E, 260, 300), code("w1", "dots gone ✓", 720, 220, { tone: "reason" }), code("w2", "square tiny ✗", 720, 330, { tone: "trap" }),
        label("w3", "can we grow it back?", 720, 440, { tone: "look", hidden: true })),
      [
        R("This is where the last concept left us. Erosion killed the corner dot, but the 3×3 square has shrunk to a single pixel."),
        R("What if we now ++grow it back++ with dilation? The dot is already gone, so there is nothing left of it to grow. Only the object comes back.", [appear("w3")]),
      ], { source: `${W} Part 2 (opening and closing)` }),
    S("c05-build", "build", "Erode, then dilate, on the 7×7",
      st(grid("g", OPEN7, 260, 300), text("s1", "1 erode: dot dies, square → centre", 700, 200, { hidden: true, w: 520 }),
        text("s2", "2 dilate: centre → 3×3 again", 700, 320, { hidden: true, w: 520 }), code("s3", "dot gone · size kept", 700, 440, { tone: "reason", hidden: true })),
      [
        R("Start again from the 7×7 picture: a 3×3 square and a stray dot in the top-left corner.", [mark("g-0-0")]),
        R("Step 1, erosion. The dot dies and the square shrinks to its centre pixel.", [...morph("g", OPEN7, OPEN7_E), appear("s1")]),
        R("Step 2, dilation. The one centre pixel grows into a full ==3×3 square, exactly the original size==. The dot does not come back, because nothing of it survived step 1.", [...settle("g", OPEN7_E), ...morph("g", OPEN7_E, OPEN7_O), appear("s2")]),
        R("Net result: the background is clean and the object kept its size. ++The size change of step 1 is cancelled by step 2++.", [...settle("g", OPEN7_O), appear("s3")]),
      ], { source: `${W} Part 2; new 7×7 example (checked with OpenCV)` }),
    S("c05-name", "name", "Name it: opening",
      st(code("o", "opening = erosion → dilation", 500, 150), code("u", "removes background specks", 500, 270, H), code("k", "object size preserved", 500, 380, H),
        code("cv", "cv2.morphologyEx(mask, cv2.MORPH_OPEN, k)", 500, 500, { hidden: true, w: 800 })),
      [
        R("Erosion followed by dilation is called **opening**. Its job: remove small white specks from the background."),
        R("Because the dilation undoes the erosion's shrinking, ==the object keeps roughly its original size==. That is why we open instead of only eroding.", [appear("u", "k")], YR("opening = pehle ghisaai, phir rang. Daag gaye, size wahi.")),
        R("In OpenCV it is a single call with the MORPH_OPEN flag.", [appear("cv")]),
      ], { source: `${W} Part 2; In code` }),
    S("c05-check", "check", "Check: specks, same size",
      st(grid("q", OPEN7, 500, 300)),
      [R("A real mid-sem question (4 marks). Think about size as well as specks.")],
      { check: {
        prompt: "A binary mask has small white specks in the background. You must remove them and keep the object's size. Which operation?",
        options: ["Erosion alone", "Dilation alone", "Opening (erode, then dilate)", "Closing (dilate, then erode)"],
        answer: 2,
        why: "Erosion first kills the specks, because they are smaller than the 3×3 element. The dilation that follows grows the object back to about its original size. The specks cannot return, since nothing of them survived the erosion.",
        wrong: { 0: "Erosion removes the specks but also shrinks the object, and the question asks to keep its size.", 1: "Dilation grows the specks, making them bigger.", 3: "This order dilates first, which grows the specks; it is the tool for holes inside the object." },
      }, source: "Mid-sem Q12 (also Contest 1) · options rebuilt" }),
    S("c05-exam", "exam", "Exam line: opening",
      st(code("e1", "specks + keep size → opening", 500, 170), code("e2", "erode → dilate", 500, 290, H)),
      [
        R("Mid-sem Q12 hides the answer in four words: \"keep the object's size\". That rules out erosion alone.", [appear("e2")]),
        R("[[Write: opening = erosion then dilation; erosion kills the specks, dilation restores the object's size]]. Draw a tiny before-and-after grid if you have space; it earns the marks quickly.", []),
      ], { source: "Mid-sem Q12; DECIDE table" }),
  ]);

// ===== c06 · Closing =====
C("c06", "Closing: dilate, then erode",
  "Closing = dilation then erosion: fills small black holes inside the object and keeps its size.",
  [
    S("c06-why", "why", "A hole inside the object",
      st(grid("g", CLOSE7, 260, 300), label("h", "hole in the middle", 720, 250, { tone: "trap" }), label("q", "fill it, keep the size", 720, 370, { tone: "look", hidden: true })),
      [
        R("Now the other problem. This 7×7 picture has a 3×3 white square with a black hole in its centre. A real object, such as a coin, should be solid.", [mark("g-3-3")]),
        R("Growing would fill the hole but make the square bigger. So ==flip the order==: grow first, then shrink back.", [appear("q")]),
      ], { source: `${W} Part 2 (closing)` }),
    S("c06-build", "build", "Dilate, then erode, on the 7×7",
      st(grid("g", CLOSE7, 260, 300), text("s1", "1 dilate: hole fills, 3×3 → 5×5", 700, 200, { hidden: true, w: 520 }),
        text("s2", "2 erode: 5×5 → solid 3×3", 700, 320, { hidden: true, w: 520 }), code("s3", "hole gone · size kept", 700, 440, { tone: "reason", hidden: true })),
      [
        R("Step 1, dilation. Every pixel next to white turns white. The hole fills, and the square ==grows from 3×3 to 5×5==.", [...morph("g", CLOSE7, CLOSE7_D), appear("s1")]),
        R("Step 2, erosion. Only pixels whose whole 3×3 window is white stay white. The 5×5 shrinks back to a 3×3, and now it is solid.", [...settle("g", CLOSE7_D), ...morph("g", CLOSE7_D, CLOSE7_C), appear("s2")]),
        R("Net result: the hole is filled and ++the object is back to its original size++. Again the second step cancels the first step's size change.", [...settle("g", CLOSE7_C), appear("s3")]),
      ], { source: `${W} Part 2; new 7×7 example (checked with OpenCV)` }),
    S("c06-name", "name", "Name it: closing",
      st(code("c", "closing = dilation → erosion", 500, 150), code("u", "fills holes inside the object", 500, 270, H), code("k", "object size preserved", 500, 380, H),
        code("cv", "cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k)", 500, 500, { hidden: true, w: 800 })),
      [
        R("Dilation followed by erosion is called **closing**. It closes small black holes inside an object."),
        R("Like opening, ==the pair cancels its own size change==, so the object keeps its size. Opening cleans the background; closing fills the object.", [appear("u", "k")], YR("closing = pehle rang, phir ghisaai. Chhed bhar gaye.")),
        R("In OpenCV the flag is MORPH_CLOSE.", [appear("cv")]),
      ], { source: `${W} Part 2; In code` }),
    S("c06-check", "check", "Check: fill the holes",
      st(grid("q", CLOSE7, 500, 300)),
      [R("A worksheet MCQ. Name the operation and its order.")],
      { check: {
        prompt: "A binary mask has small black holes inside a connected white region. Which operation fills them, and what is the sequence of base operations?",
        options: ["Opening (erosion then dilation)", "Erosion alone", "Closing (dilation then erosion)", "Dilation alone"],
        answer: 2,
        why: "Dilation first spreads white into the small holes and fills them. The erosion that follows shrinks the outer boundary back to about its original size. That pair, dilation then erosion, is closing.",
        wrong: { 0: "Opening erodes first, which makes the holes bigger; it is the tool for background specks.", 1: "Erosion shrinks white, so the holes grow.", 3: "Dilation fills the holes but leaves the object bigger than before." },
      }, source: "L3 worksheet MCQ 13" }),
    S("c06-exam", "exam", "Exam line: opening vs closing",
      st(code("e1", "opening: erode → dilate · specks", 500, 170, { w: 640 }), code("e2", "closing: dilate → erode · holes", 500, 290, { hidden: true, w: 640 })),
      [
        R("Learn the pair as a mirror. Opening clears the background; closing fills the object.", [appear("e2")]),
        R("[[In MCQs, the first word of the order gives it away: opening starts with erosion, closing starts with dilation]]. Both keep the object's size, and both are built only from the two atoms.", []),
      ], { source: `${W} DECIDE table` }),
  ]);

// ===== c07 · Order matters (P2) =====
C("c07", "Both problems: opening first, then closing",
  "Specks and holes together → opening first, then closing. P2: opening kills the speck but keeps the hole; closing fills the hole but keeps the speck; neither alone fixes both.",
  [
    S("c07-why", "why", "A mask with both problems",
      st(grid("p", P2, 500, 300), label("sp", "speck", 330, 192, { tone: "trap" }), label("ho", "hole", 640, 300, { tone: "trap" })),
      [
        R("Worksheet Practice P2 gives this 5×5 mask. It has both problems at once: a ==stray speck in the top-left== and a black hole inside the block on the right.", [mark("p-0-0", "p-2-3")]),
        R("Which tool fixes it? Opening, closing, or both, and in what order? The worksheet works it out for us.", []),
      ], { source: `${W} Practice P2` }),
    S("c07-build", "build", "P2: each tool fixes one thing",
      st(grid("p", P2, 170, 330), grid("o", P2, 500, 330), grid("c", P2, 830, 330),
        label("lp", "original", 170, 170), label("lo", "after opening", 500, 170, H), label("lc", "after closing", 830, 170, H)),
      [
        R("Left: the original mask. Middle and right start as copies. These are the worksheet's official answers."),
        R("Opening (erode, then dilate) removes the top-left speck: it is a lone pixel. But the hole in the block ==is still there==.", [appear("lo"), ...morph("o", P2, P2_OPEN)]),
        R("Closing (dilate, then erode) fills the hole in the block. But the speck ==is still there==.", [appear("lc"), ...morph("c", P2, P2_CLOSE)]),
        R("So ++neither one alone fixes both problems++. You need both tools, one after the other.", []),
      ], { source: `${W} Practice P2 (official answer)` }),
    S("c07-build2", "build", "Why not close first?",
      st(grid("g", MERGE7, 260, 300), code("s1", "dilate: speck spreads", 700, 200, { hidden: true, w: 500 }),
        code("s2", "erode: speck now glued on", 700, 320, { tone: "trap", hidden: true, w: 500 }), code("s3", "so: open first, then close", 700, 450, { tone: "reason", hidden: true, w: 500 })),
      [
        R("Here a speck sits just above an object that has a hole. Suppose we close first. Dilation spreads both the speck and the object, and the two ==touch and join==.", [mark("g-0-2"), ...morph("g", MERGE7, MERGE7_D), appear("s1")]),
        R("Then erosion shrinks back. The hole is filled, but the speck has become a bump stuck to the object's top. It is now part of the object.", [...settle("g", MERGE7_D), ...morph("g", MERGE7_D, MERGE7_C), appear("s2")]),
        R("On a real, thicker object, opening first kills the lone speck ++before it can grow and merge++. That is the worksheet's order: open, then close.", [...settle("g", MERGE7_C), appear("s3")]),
      ], { source: `${W} Reflect R4; new 7×7 example (checked with OpenCV)` }),
    S("c07-name", "name", "Name it: the cleanup order",
      st(code("r", "both problems: opening → closing", 500, 130, { w: 640 }), code("w", "open first: clear the background", 500, 250, { hidden: true, w: 640 }),
        code("x", "then close: fill the object", 500, 360, { hidden: true, w: 640 }), code("d", "later: cleans U-Net masks", 500, 480, { tone: "reason", hidden: true, w: 640 })),
      [
        R("The rule: for a mask with specks and holes, ==run opening first, then closing==. Opening-then-closing and closing-then-opening give different results.", [appear("w", "x")]),
        R("Opening first clears the background, so the closing's dilation has no stray specks to grow or merge.", []),
        R("This is not only classical. A U-Net, a deep model that labels every pixel, also gives noisy masks, and you clean them with this exact opening and closing.", [appear("d")], YR("pehle open (daag hatao), phir close (chhed bharo).")),
      ], { source: `${W} Part 2 key insight; Carry this forward` }),
    S("c07-watch", "watchout", "Watch out: the official P2 grid vs strict maths",
      st(code("o", "exam: write the official P2 grids", 500, 150, { tone: "reason", w: 640 }), code("s", "strict 3×3 maths on tiny 5×5 → differs", 500, 280, { tone: "trap", hidden: true, w: 700 }),
        code("why", "thin 3-pixel block erodes away", 500, 400, { hidden: true, w: 640 })),
      [
        R("The worksheet's P2 grids show the intended idea: opening kills the speck, closing fills the hole.", [appear("s")]),
        R("If you compute it strictly, pixel by pixel with zeros outside, !!opening also erases the thin block!!, because no block pixel has all nine neighbours white. Tiny grids exaggerate erosion. In the exam, write the official grids and the reason; on real images, objects are much thicker than 3 pixels.", [appear("why")]),
      ], { source: `${W} Practice P2 study note (checked with OpenCV)` }),
    S("c07-check", "check", "Check: why does order matter?",
      st(grid("q", P2, 500, 300)),
      [R("A worksheet MCQ on the cleanup order. Think about what dilation does to specks.")],
      { check: {
        prompt: "A deep-learning segmentation mask has speckle in the background and small black holes inside the object. The worksheet says run opening first, then closing. Why does order matter?",
        options: ["It does not; opening and closing commute", "Opening first is required because erosion cannot run on a mask with holes", "Closing first is always preferred because dilation is more stable", "Closing first would expand the background specks before erosion; opening first clears the background, then closing fills the holes"],
        answer: 3,
        why: "The two orders give different results. If closing runs first, its dilation grows the stray specks and can merge them into the object, where they stay. Opening first removes the specks, so the closing then only fills the object's holes.",
        wrong: { 0: "The worksheet states the two orders give different results.", 1: "Erosion runs on any binary mask, holes or not.", 2: "Closing first is the risky order here: it grows the specks." },
      }, source: "L3 worksheet MCQ 6" }),
    S("c07-exam", "exam", "Exam: write the cleanup answer",
      st(text("a1", "Name: opening, then closing.", 500, 120, { w: 900 }),
        text("a2", "Opening = erode → dilate: removes background specks.", 500, 210, { w: 900, hidden: true }),
        text("a3", "Closing = dilate → erode: fills holes in the object.", 500, 300, { w: 900, hidden: true }),
        text("a4", "Order: open first, so closing cannot grow or merge specks.", 500, 390, { w: 900, hidden: true }),
        text("a5", "Both keep the object's size (each pair cancels).", 500, 480, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S4: \"A mask has background specks and holes inside the object. Name the two operations, state the order, and explain why.\" [[Name them, give each one's steps, state the order with the reason, then the size point]]."),
        R("Give each operation with its two steps and its job.", [appear("a2", "a3")]),
        R("Then the order and its reason, and finish with size: neither alone fixes both, as P2 shows.", [appear("a4", "a5")]),
      ], { source: `${W} Self-check S4, Reflect R4` }),
  ]);

// ===== c08 · Contours =====
const blobs = [["A", 950], ["B", 1020], ["C", 30]];
const P3 = [920, 1050, 25, 980, 12, 1100];
C("c08", "Contours: count, measure, filter",
  "Contours turn a mask into objects: count = number of kept contours. Area filter > 100: {950, 1020, 30} → 2; P3 {920, 1050, 25, 980, 12, 1100} → 4.",
  [
    S("c08-why", "why", "The mask is still just pixels",
      st(box("m", "clean two-value picture", 300, 250, { w: 340 }), box("q", "how many coins?", 740, 200, { w: 280 }),
        box("q2", "which are too small?", 740, 320, { w: 280, hidden: true })),
      [
        R("After cleaning, the picture is a set of white patches on black. But it is still ==just pixels==: the computer does not yet know that one patch is one coin.", [arrow("m", "q")]),
        R("We want answers about objects: how many coins, how big each one is, and which tiny patches are junk to ignore. ++We need to treat each white patch as one thing++.", [appear("q2")]),
      ], { source: `${W} Part 3 (hook)` }),
    S("c08-build1", "build", "Trace each patch, then filter",
      st(...blobs.map(([n, a], i) => box(`b${n}`, `patch ${n}: ${a}`, 180 + i * 320, 200, { w: 260 })),
        code("f", "keep area > 100", 500, 340, { hidden: true }), code("cnt", "count = ?", 500, 470, H)),
      [
        R("Walk round the border of each separate white patch. Each walk gives one outline. Here there are three patches, A, B and C. Inside each outline we can count pixels: the ==area==. A is 950 pixels, B 1020, C only 30.", [trace("bA", "bB", "bC")]),
        R("A real coin cannot be 30 pixels; that is leftover noise. So we set a rule: keep only patches with area above 100.", [appear("f"), tone("reason", "bA", "bB"), tone("trap", "bC")]),
        R("C is dropped. A and B are kept, so ++the count is 2++. We removed the junk without touching the real objects.", [hide("bC"), appear("cnt"), set("cnt", "count = 2")]),
      ], { source: `${W} Part 3 worked example ({950, 1020, 30} → 2)` }),
    S("c08-build2", "build", "Practice P3: six patches",
      st(...P3.map((a, i) => chip(`p${i}`, String(a), 140 + i * 144, 200)), code("f", "keep area > 100", 500, 330), code("cnt", "count = ?", 500, 460)),
      [
        R("Practice P3 gives six areas: 920, 1050, 25, 980, 12, 1100. Apply the same rule, area above 100.", [trace(...P3.map((_, i) => `p${i}`))]),
        R("920, 1050, 980 and 1100 pass. 25 and 12 ==fail and are dropped== as noise.", [tone("reason", ...P3.map((a, i) => (a > 100 ? `p${i}` : null)).filter(Boolean)), tone("trap", "p2", "p4")]),
        R("Four patches remain, so ++the count is 4++. This is the official answer.", [hide("p2", "p4"), set("cnt", `count = ${P3.filter((a) => a > 100).length}`)]),
      ], { source: `${W} Practice P3 (official answer)` }),
    S("c08-name", "name", "Name it: contour and what it measures",
      st(code("c", "contour = outline of one white region", 500, 90, { w: 720 }), code("m1", "count · area · perimeter", 500, 200, { hidden: true, w: 720 }),
        code("m2", "bounding box · aspect ratio", 500, 300, { hidden: true, w: 720 }),
        code("cv", "cv2.findContours(mask, ...) · cv2.contourArea(c)", 500, 430, { hidden: true, w: 900 })),
      [
        R("The outline of one connected white region is a **contour**. Contour detection walks the boundary of each separate patch and returns it as a list of points."),
        R("From contours you get the count (number of contours), each one's area and perimeter, a bounding box, and shape measures such as aspect ratio, width over height.", [appear("m1", "m2")]),
        R("==Count plus an area filter== is the heart of every \"how many objects, ignore the junk\" task.", [appear("cv")], YR("contour = har safed tukde ki boundary. Gino, area dekho, chhote hatao.")),
      ], { source: `${W} Part 3 key insight; In code` }),
    S("c08-watch", "watchout", "Watch out: regions, not pixels; and \">\"",
      st(code("t", "erode again to kill the last blob ✗", 500, 130, { tone: "trap", w: 700 }), code("r", "filter its contour by area ✓", 500, 240, { tone: "reason", hidden: true, w: 700 }),
        code("g", "area 100 with \"> 100\" → dropped", 500, 400, { tone: "trap", hidden: true, w: 700 })),
      [
        R("One stray blob survived cleaning. Eroding again would shrink every real object too. Contours work on whole regions, so ==you drop that one blob by its area== and the others stay untouched.", [appear("r")]),
        R("Second trap: read the filter sign. With \"area > 100\", a blob of exactly 100 is dropped. ++Only strictly bigger blobs pass++.", [appear("g")]),
      ], { source: `${W} Reflect R5; Self-check S5` }),
    S("c08-check", "check", "Check: count the kept blobs",
      st(code("a", "920 1050 25 980 12 1100", 500, 240), code("f", "area > 100", 500, 360)),
      [R("A worksheet MCQ built on Practice P3. Check each area against 100.")],
      { check: {
        prompt: "Contour detection on a clean mask returns blob areas {920, 1050, 25, 980, 12, 1100}. A filter keeps only blobs with area > 100. How many blobs are kept, and why filter?",
        options: ["5 kept; the filter removes the largest, overexposed blob", "3 kept; only blobs above the mean are real", "4 kept; the filter discards the small blobs (25 and 12) as noise", "6 kept; the filter does not change the count"],
        answer: 2,
        why: "Check each area against 100. 920, 1050, 980 and 1100 pass. 25 and 12 fail and are dropped as noise. Four blobs remain, so the object count is 4, the official P3 answer.",
        wrong: { 0: "Two blobs fail, not one, and the filter removes small blobs, never large ones.", 1: "The rule is area > 100, not area above the mean.", 3: "25 and 12 fail the filter, so they are not kept." },
      }, source: "L3 worksheet MCQ 4 (Practice P3)" }),
    S("c08-exam", "exam", "Exam line: contours",
      st(code("e1", "findContours → contourArea", 500, 160), code("e2", "keep area > min → count", 500, 280, H), code("e3", "{950, 1020, 30} → 2", 500, 400, H)),
      [
        R("Numerical MCQs give a list of areas and a filter. Check each, count the survivors.", [appear("e2")]),
        R("[[Write: contours turn a binary mask into countable, measurable objects; filter by a minimum area to drop junk, then count]]. Quote one example, such as 950, 1020, 30 giving 2.", [appear("e3")]),
      ], { source: `${W} Part 3; Self-check S5` }),
  ]);

// ===== c09 · Edges, gradient, Sobel =====
const PATCH = [[10, 10, 200], [10, 10, 200], [10, 10, 200]];
const SX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
const neg = (v) => (v < 0 ? `−${-v}` : String(v));
const gx = PATCH.flat().reduce((s, v, i) => s + v * SX.flat()[i], 0);
const g3 = (p, M, x0) => M.flatMap((row, i) => row.map((v, j) => chip(`${p}${i}${j}`, typeof v === "number" ? neg(v) : v, x0 + j * 90, 200 + i * 62)));
C("c09", "Edges: the gradient and Sobel",
  "An edge is a sharp brightness change; the gradient measures it, via Sobel kernels in x and y. Sobel-x on [10 10 200] rows → 800 − 40 = 760.",
  [
    S("c09-why", "why", "Outlines, not patches",
      st(box("p", "filled white patches", 270, 230, { w: 300 }), box("o", "just the outlines", 730, 230, { w: 300 }),
        label("w", "where dark meets bright", 500, 380, { tone: "look", hidden: true })),
      [
        R("Sometimes you do not want filled patches at all. You want only the ==outlines== of things: the border of a road, the shape of a leaf, the rim of a cup.", [arrow("p", "o")]),
        R("An outline is where the picture jumps from dark to bright, or bright to dark. So we need a number that says ++how sharply brightness changes at each pixel++.", [appear("w")]),
      ], { source: `${W} Part 4` }),
    S("c09-build", "build", "A difference kernel, cell by cell",
      st(label("lp", "patch", 190, 130), label("lk", "kernel", 510, 130), label("lr", "products", 830, 130),
        g3("p", PATCH, 100), g3("k", SX, 420), g3("r", PATCH.map((r) => r.map(() => "?")), 740),
        code("sum", "sum = ?", 500, 470)),
      [
        R("A patch: dark 10s on the left, bright 200s on the right. Use block 01's multiply-and-add with this kernel: −1, −2, −1 on the left, 1, 2, 1 on the right. It ==subtracts left from right==."),
        R("Left column: −10, −20, −10. Middle column times 0 gives 0.", [trace("p00", "p10", "p20"), ...[0, 1, 2].flatMap((i) => [set(`r${i}0`, neg(PATCH[i][0] * SX[i][0])), set(`r${i}1`, "0")]), tone("trap", "r00", "r10", "r20")]),
        R("Right column: 200, 400, 200.", [trace("p02", "p12", "p22"), ...[0, 1, 2].map((i) => set(`r${i}2`, neg(PATCH[i][2] * SX[i][2]))), tone("reason", "r02", "r12", "r22")]),
        R(`Add all nine: 800 − 40 = ${gx}. A big number means a sharp change. A flat patch of 10s gives 0.`, [set("sum", `800 − 40 = ${gx}`), tone("look", "sum")]),
      ], { source: "new example (Sobel stage of Worksheet L3 Part 4)" }),
    S("c09-name", "name", "Name it: edge, gradient, Sobel",
      st(code("e", "edge = sharp brightness change", 500, 90, { w: 700 }), code("g", "gradient = how fast it changes", 500, 190, { hidden: true, w: 700 }),
        code("s", "Sobel: x and y kernels", 500, 290, { hidden: true, w: 700 }), code("md", "magnitude + direction per pixel", 500, 390, { hidden: true, w: 700 }),
        code("cv", "cv2.Sobel(img, ...)", 500, 500, { hidden: true })),
      [
        R("A place where brightness changes sharply is an **edge**. How fast brightness rises or falls at a pixel is the **gradient**. Large gradient means a likely edge.", [appear("g")]),
        R("The kernel we used is the **Sobel** x kernel; a turned copy measures change in y. Together they give each pixel a gradient ==magnitude (how strong) and direction (which way)==.", [appear("s", "md")]),
        R("Our patch gave 760 in x and 0 in y: a strong edge running up and down.", [appear("cv")], YR("edge = jahan roshni achaanak badle. Sobel woh badlaav naapta hai.")),
      ], { source: `${W} Part 4; key terms` }),
    S("c09-watch", "watchout", "Watch out: raw gradients are messy",
      st(code("t", "Sobel output = finished outlines ✗", 500, 130, { tone: "trap", w: 700 }), code("r1", "thick: several pixels wide", 500, 260, { hidden: true, w: 700 }),
        code("r2", "noisy: specks give gradients too", 500, 370, { hidden: true, w: 700 })),
      [
        R("Sobel alone does not give clean outlines. !!Raw gradients are thick and noisy!!.", [appear("r1")]),
        R("Thick, because brightness ramps over a few pixels, so several neighbours all get big values. Noisy, because a single bright noise pixel also changes sharply. The next concepts clean both problems up.", [appear("r2")]),
      ], { source: `${W} Part 4` }),
    S("c09-check", "check", "Check: compute the gradient",
      st(g3("p", PATCH, 120), g3("k", SX, 620)),
      [R("Same patch and kernel. Compute it yourself, then type the number.")],
      { check: {
        prompt: "Apply the Sobel-x kernel [−1 0 1 / −2 0 2 / −1 0 1] to the patch [10 10 200 / 10 10 200 / 10 10 200]. Type gx.",
        answer: String(gx),
        why: "Multiply cell by cell and add. Right column: 200 + 400 + 200 = 800. Left column: −10 − 20 − 10 = −40. Middle column: 0. So gx = 800 − 40 = 760, a large value, which means a strong edge.",
        wrong: { "800": "800 is only the right column. Add the left column's −40 too.", "840": "840 adds the left column as +40. Its weights are negative, so it is −40." },
      }, source: "new example (Sobel stage of L3 Part 4)" }),
    S("c09-exam", "exam", "Exam line: gradient and Sobel",
      st(code("e1", "edge = sharp intensity change", 500, 160), code("e2", "gradient via Sobel x, y", 500, 280, H), code("e3", "magnitude + direction", 500, 400, H)),
      [
        R("Theory questions ask what an edge and a gradient are. Use the worksheet's words.", [appear("e2")]),
        R("[[Write: an edge is a place where intensity changes sharply; the gradient measures how fast, computed with Sobel operators in x and y, giving magnitude and direction]].", [appear("e3")]),
      ], { source: `${W} Part 4` }),
  ]);

// ===== c10 · Smooth first, then thin (NMS) =====
const ROWN = [20, 20, 30, 80, 160, 200, 210, 210];
const GRAD = ROWN.slice(1, -1).map((_, i) => ROWN[i + 2] - ROWN[i]); // positions 1..6
export const NMS_ROW = { ROWN, GRAD };
C("c10", "Canny begins: smooth, then thin",
  "Canny stage 1 smooths (noise would look like edges); stage 3, non-maximum suppression (NMS), keeps only the local maximum across the edge: gradients 10, 60, 130, 120, 50, 10 → only 130 stays.",
  [
    S("c10-why", "why", "Fat, fuzzy outlines",
      st(code("fat", "▁▃▇█▇▃▁", 500, 200, { tone: "trap" }), label("w", "one edge, 4 pixels wide", 500, 280), code("thin", "▁▁▁█▁▁▁", 500, 420, { tone: "reason", hidden: true }),
        label("w2", "one edge, 1 pixel wide", 500, 490, { hidden: true })),
      [
        R("Across one real outline, the gradient does not jump at a single pixel. It rises over a few pixels and falls again, so the outline drawn from it is ==a fat, fuzzy band==."),
        R("We want a crisp line exactly one pixel wide, at the very centre of the band. And noise must not create fake outlines. ++A four-stage recipe fixes both++.", [appear("thin", "w2")]),
      ], { source: `${W} Part 4` }),
    S("c10-build1", "build", "Stage 1: smooth before measuring",
      st(code("n", "flat 50 50 50 + noise pixel 90", 500, 120, { w: 640 }), code("g1", "→ big gradient: fake outline", 500, 230, { tone: "trap", hidden: true, w: 640 }),
        code("s", "Gaussian blur first (block 01)", 500, 360, { hidden: true, w: 640 }), code("g2", "→ noise flattened, no fake outline", 500, 470, { tone: "reason", hidden: true, w: 640 })),
      [
        R("A flat grey wall has one noisy pixel, 90 among 50s. The difference kernel sees ==a sharp change== around it and reports a fake outline.", [appear("g1")]),
        R("So stage 1 blurs the image first with a Gaussian blur from block 01. The noisy pixel is averaged with its neighbours and its jump becomes small.", [appear("s")]),
        R("Now only real, large brightness changes give big gradients. ++Smoothing must come before the gradient++, never after.", [appear("g2")]),
      ], { source: `${W} Part 4 stage 1; Reflect R6` }),
    S("c10-build2", "build", "Stage 3: keep only the peak",
      st(label("l1", "smoothed row", 80, 140), label("l2", "gradient", 75, 290), label("l3", "after thinning", 90, 440),
        ...ROWN.map((v, i) => chip(`x${i}`, String(v), 200 + i * 108, 140)),
        ...GRAD.map((v, i) => chip(`g${i + 1}`, "?", 200 + (i + 1) * 108, 290, { tone: "muted" })),
        ...GRAD.map((_, i) => chip(`n${i + 1}`, "?", 200 + (i + 1) * 108, 440, { tone: "muted", hidden: true }))),
      [
        R("A smoothed row crosses one edge: 20, 20, 30, 80, 160, 200, 210, 210. At each pixel, the gradient is right neighbour minus left neighbour.", [trace(...ROWN.map((_, i) => `x${i}`))]),
        R(`That gives ${GRAD.join(", ")}. Four pixels, 60, 130, 120 and 50, are all large: ==the edge is four pixels thick==.`, [...GRAD.map((v, i) => set(`g${i + 1}`, String(v))), tone("look", "g2", "g3", "g4", "g5")]),
        R("Now compare each value with its neighbours across the edge. Only 130 is bigger than both. Keep it; set every other value to 0.", [mark("g3"), appear(...GRAD.map((_, i) => `n${i + 1}`)), ...GRAD.map((v, i) => set(`n${i + 1}`, v === Math.max(...GRAD) ? String(v) : "0"))]),
        R("A four-pixel band became ++one pixel, at the true centre of the edge++.", [tone("reason", "n3")]),
      ], { source: "new example (Worksheet L3 Part 4 stage 3)" }),
    S("c10-name", "name", "Name it: Canny, non-maximum suppression",
      st(code("c", "Canny: smooth → gradient → thin → link", 500, 120, { w: 760 }), code("n", "NMS: keep the local max across the edge", 500, 250, { hidden: true, w: 760 }),
        code("f", "fixes: thick, blurry edges", 500, 370, { tone: "reason", hidden: true, w: 760 })),
      [
        R("The four-stage recipe is the **Canny** edge detector. You have seen stage 1 (Gaussian smoothing), stage 2 (the Sobel gradient) and stage 3."),
        R("Stage 3 is **non-maximum suppression**, NMS for short. It keeps only the local maximum of the gradient across the edge and suppresses (zeroes) the rest.", [appear("n")]),
        R("Its job: ==turn thick, blurry edges into one-pixel lines==. Stage 4, linking, comes next.", [appear("f")], YR("NMS = sirf choti wala pixel bachao, baaki zero. Edge patla.")),
      ], { source: `${W} Part 4 table; Reflect R7` }),
    S("c10-check", "check", "Check: what NMS fixes",
      st(code("fat", "▁▃▇█▇▃▁", 500, 220), code("thin", "▁▁▁█▁▁▁", 500, 380)),
      [R("A worksheet MCQ. Recall what the thinning stage changes.")],
      { check: {
        prompt: "Canny's stage 3 is non-maximum suppression. What specific problem does it fix that raw Sobel output does not solve?",
        options: ["Sobel finds edges in one direction only; NMS adds the other direction", "Sobel produces fat, blurry gradient bands several pixels wide; NMS thins each band to a one-pixel line by keeping only the local maximum", "Sobel amplifies noise; NMS applies a Gaussian to suppress it", "Sobel misses weak edges; NMS uses a lower threshold to recover them"],
        answer: 1,
        why: "The gradient rises and falls over several pixels around an edge, giving a thick band. Non-maximum suppression keeps only the pixel with the largest gradient across the edge and zeroes the rest, so each edge becomes one crisp pixel wide.",
        wrong: { 0: "Sobel already uses an x and a y kernel; NMS adds no direction.", 2: "Smoothing is stage 1, before the gradient; NMS does no blurring.", 3: "Recovering weak edges is the job of the linking stage that comes next." },
      }, source: "L3 worksheet MCQ 7" }),
    S("c10-exam", "exam", "Exam line: smoothing and NMS",
      st(code("e1", "smooth first: noise ≠ edges", 500, 170), code("e2", "NMS: thick → 1 pixel", 500, 290, H)),
      [
        R("Reflect R6 and R7 are classic one-line theory questions. Each wants the reason, not just the name.", [appear("e2")]),
        R("[[Write: smoothing comes first, because noise looks like sharp change and would become false edges. Non-maximum suppression keeps only the local maximum across the edge, thinning ridges to one-pixel lines]].", []),
      ], { source: `${W} Reflect R6, R7` }),
  ]);

// ===== c11 · Hysteresis =====
const HYS = { t1: 50, t2: 100, chain: [140, 80, 70, 120], lone: 75, low: 30 };
export const HYS_DATA = HYS;
C("c11", "Hysteresis: two thresholds that link",
  "Hysteresis with t1 (low) and t2 (high): above t2 = strong, kept; between = weak, kept only if connected to a strong edge; below t1 dropped. Chain 140, 80, 70, 120 kept; isolated 75 dropped.",
  [
    S("c11-why", "why", "One cutoff breaks the outline",
      st(code("hi", "one high cutoff → outline breaks", 500, 170, { tone: "trap", w: 700 }), code("lo", "one low cutoff → noise sneaks in", 500, 300, { tone: "trap", hidden: true, w: 700 }),
        label("q", "can we have both?", 500, 430, { tone: "look", hidden: true })),
      [
        R("After thinning, which pixels count as outline? Use one high cutoff on the gradient and ==faint stretches of a real outline drop out==, so the line breaks into pieces."),
        R("Use one low cutoff and stray noise pixels also pass, so fake bits of outline appear. One number cannot keep the faint real parts and still reject the noise.", [appear("lo", "q")]),
      ], { source: `${W} Part 4 stage 4` }),
    S("c11-build", "build", "Strong, weak, connected",
      st(code("th", `low ${HYS.t1} · high ${HYS.t2}`, 500, 70),
        ...HYS.chain.map((v, i) => chip(`h${i}`, String(v), 160 + i * 150, 220)),
        chip("lone", String(HYS.lone), 820, 380), chip("low", String(HYS.low), 160, 380),
        code("res", "kept: 140 80 70 120", 500, 520, { tone: "reason", hidden: true })),
      [
        R(`Four connected outline pixels have gradients 140, 80, 70, 120. Elsewhere sit lone pixels of ${HYS.lone} and ${HYS.low}. Two cutoffs: low ${HYS.t1}, high ${HYS.t2}.`, [arrow("h0", "h1"), arrow("h1", "h2"), arrow("h2", "h3")]),
        R("Above high is strong, always kept: 140 and 120. Below low is dropped: 30 goes.", [tone("reason", "h0", "h3"), tone("trap", "low"), hide("low")]),
        R("Between is weak: 80, 70 and 75. Weak is kept ==only if it connects to a strong pixel==. 80 and 70 sit in the chain from 140 to 120, so they stay.", [tone("look", "h1", "h2", "lone"), trace("h0", "h1", "h2", "h3"), tone("reason", "h1", "h2")]),
        R("75 touches nothing strong: dropped as noise. ++The faint middle of the outline survived; the speck did not++.", [tone("trap", "lone"), hide("lone"), appear("res")]),
      ], { source: "new example (Worksheet L3 Part 4 stage 4)" }),
    S("c11-name", "name", "Name it: hysteresis thresholding",
      st(code("h", "hysteresis: t1 low, t2 high", 500, 110, { w: 700 }), code("s", "> t2: strong, keep", 500, 210, { hidden: true, w: 700 }),
        code("w", "t1 to t2: weak, keep if linked to strong", 500, 310, { hidden: true, w: 760 }), code("d", "< t1: drop", 500, 410, { hidden: true, w: 700 }),
        code("cv", "cv2.Canny(img, t1, t2)", 500, 510, { hidden: true })),
      [
        R("Canny's stage 4, with two cutoffs, is **hysteresis thresholding**. The low one is t1, the high one t2.", [appear("s")]),
        R("Strong edges, above t2, are kept. Weak edges, between t1 and t2, are kept ==only if connected to a strong edge==. Everything below t1 is dropped.", [appear("w", "d")]),
        R("It fixes broken and fake edges at once. That is why `cv2.Canny` takes exactly two numbers.", [appear("cv")], YR("strong to rakho; weak tabhi jab strong se juda ho.")),
      ], { source: `${W} Part 4 table; key terms; In code` }),
    S("c11-watch", "watchout", "Watch out: weak is not \"always kept\"",
      st(code("t1", "weak edges always kept ✗", 500, 120, { tone: "trap" }), code("t2", "weak kept if bright enough ✗", 500, 230, { tone: "trap", hidden: true }),
        code("r", "weak kept only if connected ✓", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Two near misses. !!\"Weak edges are always kept\"!! would let every noise blip through. \"Weak edges are kept if bright enough\" just adds a third cutoff.", [appear("t2")]),
        R("The real rule is about ++connection++: a weak pixel survives only when it links to a strong edge. Noise blips rarely touch a real outline, so they fall away.", [appear("r")]),
      ], { source: "L3 worksheet MCQ 10" }),
    S("c11-check", "check", "Check: when is a weak edge kept?",
      st(code("th", "t1 = 50 · t2 = 100", 500, 200), chip("w", "weak: 75", 500, 340)),
      [R("A worksheet MCQ on the linking rule. Recall the 75 in the build.")],
      { check: {
        prompt: "Canny's stage 4 uses hysteresis with two thresholds, t1 (low) and t2 (high). A pixel with gradient between t1 and t2 is a weak edge. What decides whether it is kept?",
        options: ["Weak edges are always dropped; only pixels above t2 survive", "Weak edges are averaged with neighbours; if the average exceeds t1 they are kept", "Weak edges are kept if their direction matches the nearest strong edge, connected or not", "Weak edges are kept only if they are connected to a strong edge (above t2)"],
        answer: 3,
        why: "Strong edges are kept outright. A weak pixel stays only if it is connected to a strong one, so faint stretches of a real outline survive while isolated noise blips, which rarely touch a real outline, are dropped.",
        wrong: { 0: "Then faint parts of real outlines would break off; that is the problem this stage solves.", 1: "No averaging happens at this stage.", 2: "The rule is spatial connection, not direction alone." },
      }, source: "L3 worksheet MCQ 10" }),
    S("c11-exam", "exam", "Exam line: hysteresis",
      st(code("e1", "strong > t2: keep", 500, 150), code("e2", "weak: keep if linked", 500, 270, H), code("e3", "< t1: drop", 500, 390, H)),
      [
        R("MCQs test the weak-edge rule; theory asks what this stage fixes. Learn both.", [appear("e2", "e3")]),
        R("[[Write: hysteresis uses two thresholds; strong edges are kept, weak edges only if connected to a strong edge, so noise speckles are dropped and real faint edges survive]].", []),
      ], { source: `${W} Part 4` }),
  ]);

// ===== c12 · Canny, all four stages =====
C("c12", "Canny: all four stages in order",
  "Mid-sem Q3: the stage that thins edges to 1 pixel is non-maximum suppression. Order: smooth (noise), gradient, NMS (thickness), hysteresis (broken / spurious).",
  [
    S("c12-why", "why", "Four stages, four failures",
      st(chip("f1", "noise", 160, 250, { tone: "trap" }), chip("f2", "where?", 390, 250, { tone: "trap" }), chip("f3", "thick", 610, 250, { tone: "trap" }), chip("f4", "broken", 840, 250, { tone: "trap" }),
        label("l", "each stage kills one failure", 500, 380, { tone: "look", hidden: true })),
      [
        R("You have now met every Canny stage separately. Each one exists to remove ==one specific failure==: noise, not knowing where brightness changes, thick lines, and broken or fake lines.", [appear("l")]),
        R("The interview check for edge detection is to name the four stages in order and say what each fixes. Let us lay them out as a table.", []),
      ], { source: `${W} Part 4 key insight` }),
    S("c12-build", "build", "The four-stage table",
      tb("canny", { hidden: ["2 gradient", "2 gradient:what it does", "2 gradient:fixes", "3 NMS", "3 NMS:what it does", "3 NMS:fixes", "4 hysteresis", "4 hysteresis:what it does", "4 hysteresis:fixes"] }),
      [
        R("Stage 1, smooth: a Gaussian blur removes noise so it is not mistaken for edges."),
        R("Stage 2, gradient: Sobel gives every pixel a magnitude and a direction. Large means a likely edge.", [appear("2 gradient", "2 gradient:what it does", "2 gradient:fixes")]),
        R("Stage 3, non-maximum suppression: ==keeps the peak across the edge==, fixing thick lines.", [appear("3 NMS", "3 NMS:what it does", "3 NMS:fixes")]),
        R("Stage 4, hysteresis: two cutoffs, weak edges linked to strong ones, fixing broken and fake lines. ++Smooth, gradient, thin, link++.", [appear("4 hysteresis", "4 hysteresis:what it does", "4 hysteresis:fixes")]),
      ], { source: `${W} Part 4 table; Self-check S6` }),
    S("c12-name", "name", "Name it: smooth, gradient, thin, link",
      st(code("m", "smooth → gradient → thin → link", 500, 160, { w: 700 }), code("cv", "cv2.Canny(img, t1, t2) runs all four", 500, 300, { hidden: true, w: 700 })),
      [
        R("Memorise the four as ==smooth, gradient, thin, link==. Thin is non-maximum suppression; link is hysteresis.", [appear("cv")]),
        R("One OpenCV call, `cv2.Canny(img, t1, t2)`, runs the whole pipeline; `cv2.Sobel` gives only the raw stage 2 gradients. Thin, clean, connected edges are what Canny is known for.", [], YR("Canny = smooth, gradient, thin, link. Chaar kadam, chaar galtiyan theek.")),
      ], { source: `${W} Part 4; In code` }),
    S("c12-watch", "watchout", "Watch out: thin vs link",
      st(code("t", "hysteresis thins edges ✗", 500, 140, { tone: "trap" }), code("r", "NMS thins · hysteresis links", 500, 260, { tone: "reason", hidden: true }),
        code("t2", "gradient first, then smooth ✗", 500, 400, { tone: "trap", hidden: true })),
      [
        R("The most common swap: !!thinking hysteresis makes edges thin!!. It only decides which pixels survive. Thinning is non-maximum suppression.", [appear("r")]),
        R("Second swap: gradient before smoothing. Then every noise pixel has already become a fake edge before anything can clean it. Smoothing always comes first.", [appear("t2")]),
      ], { source: "Mid-sem Q3; L3 worksheet MCQ 5" }),
    S("c12-check", "check", "Check: the thinning stage",
      st(code("fat", "▁▃▇█▇▃▁ → ▁▁▁█▁▁▁", 500, 280)),
      [R("A real mid-sem question (2 marks). Thin is not the same as link.")],
      { check: {
        prompt: "Which stage of the Canny edge detector thins edges down to a single pixel wide?",
        options: ["Gaussian smoothing", "Sobel gradient", "Non-maximum suppression", "Hysteresis thresholding"],
        answer: 2,
        why: "Non-maximum suppression keeps only the largest gradient value across the edge and zeroes its neighbours, so a thick band becomes a one-pixel line. The other stages remove noise, measure change, or decide which pixels survive.",
        wrong: { 0: "Smoothing removes noise before the gradient; it makes nothing thinner.", 1: "The gradient is what produces the thick band in the first place.", 3: "This stage links weak edges to strong ones; it decides survival, not thickness." },
      }, source: "Mid-sem Q3 (also Contest 1) · options rebuilt" }),
    S("c12-exam", "exam", "Exam: the four stages, written",
      st(text("a1", "1 Gaussian smoothing: noise mistaken for edges.", 500, 130, { w: 900 }),
        text("a2", "2 Sobel gradient: magnitude + direction per pixel.", 500, 230, { w: 900, hidden: true }),
        text("a3", "3 Non-max suppression: thick edges → 1-pixel lines.", 500, 330, { w: 900, hidden: true }),
        text("a4", "4 Hysteresis (t1, t2): broken or spurious edges.", 500, 430, { w: 900, hidden: true })),
      [
        R("Self-check S6: \"List the four stages of Canny in order. State what specific failure each one fixes.\" [[Write each stage with its failure, one line each, in order]]."),
        R("Stages 2 and 3: the gradient finds where and how fast intensity changes; NMS fixes thickness.", [appear("a2", "a3")]),
        R("Stage 4: hysteresis keeps strong edges and weak ones linked to them. Mid-sem Q3 asked only the thinning stage, so know them all.", [appear("a4")]),
      ], { source: `${W} Self-check S6; Mid-sem Q3` }),
  ]);

// ===== c13 · DECIDE + lab project =====
C("c13", "Choosing the tool, and the vehicle counter",
  "DECIDE: mask → threshold (Otsu if bimodal); uneven light → adaptive; specks → opening; holes → closing; count → contours + area; outlines → Canny. Lab project: CLAHE → threshold → open + close → contours + area → count.",
  [
    S("c13-why", "why", "A goal, and six tools",
      st(chip("t1", "cutoff", 120, 260), chip("t2", "local cutoff", 330, 260), chip("t3", "open", 520, 260), chip("t4", "close", 660, 260), chip("t5", "outlines", 830, 260),
        label("q", "which one, in what order?", 500, 400, { tone: "look", hidden: true })),
      [
        R("Exam scenarios never say \"use closing\". They describe a goal, like counting cars or finding a leaf's border, and ==you must pick the tool==.", [appear("q")]),
        R("The worksheet ends with a decision table that maps each goal to its tool and its reason. Then it asks you to chain the tools into a full pipeline.", []),
      ], { source: `${W} Part 4 DECIDE` }),
    S("c13-build", "build", "The DECIDE table, row by row",
      tb("decide", { hidden: ["white specks", "white specks:reach for", "white specks:because", "black holes", "black holes:reach for", "black holes:because", "count, drop junk", "count, drop junk:reach for", "count, drop junk:because", "outlines", "outlines:reach for", "outlines:because"] }),
      [
        R("Rows 1 and 2: to split object from background, threshold (with Otsu if the histogram is bimodal). If uneven lighting breaks one cutoff, use adaptive thresholding."),
        R("Rows 3 and 4: stray white specks → opening; small black holes → closing. Each pair restores the size.", [appear("white specks", "white specks:reach for", "white specks:because", "black holes", "black holes:reach for", "black holes:because")]),
        R("Row 5: count objects and drop junk → ==contours with an area filter==, because they work on whole regions.", [appear("count, drop junk", "count, drop junk:reach for", "count, drop junk:because")]),
        R("Row 6: find outlines → Canny, for thin, connected edges in four stages.", [appear("outlines", "outlines:reach for", "outlines:because")]),
      ], { source: `${W} Part 4 DECIDE table` }),
    S("c13-build2", "build", "Chain them: count cars at night",
      st(chip("s1", "frame", 90, 300), chip("s2", "CLAHE", 230, 300, H), chip("s3", "threshold", 400, 300, H), chip("s4", "open+close", 620, 300, H), chip("s5", "contours", 850, 300, H),
        code("out", "count per frame → per minute", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Lab project: headlights are bright blobs on a dark road; count vehicles per minute with no deep learning."),
        R("Boost contrast with CLAHE (block 02) so the blobs stand out. Then cut to two values: Otsu if road and lights give two humps, adaptive if light is uneven.", [appear("s2", "s3"), arrow("s1", "s2"), arrow("s2", "s3")]),
        R("Clean the mask: opening removes small reflections, then closing fills holes in the blobs.", [appear("s4"), arrow("s3", "s4")]),
        R("Find contours, drop tiny ones by area, count. ==Two headlights ≈ one vehicle==; tally over a minute.", [appear("s5", "out"), arrow("s4", "s5")]),
      ], { source: `${W} Part 4 scenario (lab project); Self-check S7` }),
    S("c13-name", "name", "Name it: the classical counting pipeline",
      st(code("p", "enhance → threshold → clean → contours → count", 500, 170, { w: 860 }), code("d", "later: the same steps post-process a U-Net", 500, 320, { hidden: true, w: 860 })),
      [
        R("This chain, enhance, threshold, clean, contours, count, is the classical object counter. It needs no training data, only a few tuned numbers. Each step has one job, taken straight from the DECIDE table.", [appear("d")]),
        R("Later in the course, a deep model replaces the cutoff step, but ==the cleaning and counting stay==: morphology and contours become the post-processing of a deep pipeline.", [], YR("roshni badhao → T → saaf karo → gino.")),
      ], { source: `${W} Carry this forward` }),
    S("c13-check", "check", "Check: pick the pipeline",
      st(chip("h1", "● ●", 300, 280), chip("h2", "● ●", 700, 280), label("road", "dark road, bright headlights", 500, 400)),
      [R("A worksheet MCQ on the lab project. Follow the DECIDE table in order.")],
      { check: {
        prompt: "A night-time camera shows vehicle headlights as bright blobs on a dark road. You must count vehicles per minute using no deep learning. Which sequence is correct?",
        options: ["CLAHE for contrast, threshold to a binary mask, opening then closing, contours with an area filter to count", "Canny edge detection, count edges per frame, divide by average edge length", "Contour detection directly on the raw frame, filter by brightness, then threshold the contour areas", "Global histogram equalization, then Canny, then count closed edge loops as vehicles"],
        answer: 0,
        why: "Enhance contrast so the blobs stand out, threshold to a binary mask, clean it with opening and closing, then count contours above a minimum area. Each step is one row of the DECIDE table, in the order the data needs.",
        wrong: { 1: "Edge pixels do not correspond to objects; one blob gives many edge pixels.", 2: "Contours need a binary mask; the raw grey frame is not one.", 3: "Global equalization amplifies night noise, and edge loops are fragile to count." },
      }, source: "L3 worksheet MCQ 8" }),
    S("c13-exam", "exam", "Exam: write the lab-project answer",
      st(text("a1", "1 Grayscale + CLAHE: blobs stand out.", 500, 100, { w: 900 }),
        text("a2", "2 Threshold: Otsu if bimodal, adaptive if uneven.", 500, 190, { w: 900, hidden: true }),
        text("a3", "3 Opening (specks), then closing (holes).", 500, 280, { w: 900, hidden: true }),
        text("a4", "4 findContours + contourArea > min: drop junk.", 500, 370, { w: 900, hidden: true }),
        text("a5", "5 Count per frame (2 lights ≈ 1 car), tally per minute.", 500, 460, { w: 900, tone: "reason", hidden: true })),
      [
        R("Self-check S7: \"Write a no-deep-learning pipeline to count vehicles, naming each step.\" [[Number the steps and give each one a reason in a few words]]."),
        R("Steps 2 and 3 come from this block's first half: the cutoff, then the cleanup pair.", [appear("a2", "a3")]),
        R("Steps 4 and 5 count. Saying \"a pair of headlights is one vehicle\" shows you thought about the data.", [appear("a4", "a5")]),
      ], { source: `${W} Self-check S7; scenario model answer` }),
  ]);

// ===== c14 · Recap =====
C("c14", "Recap and the exam card",
  "Mid-sem Q3 (NMS), Q6 (Otsu fails → adaptive), Q12 (opening); numericals: threshold a row, count contours, erode/dilate a grid.",
  [
    S("c14-recap1", "recap", "Recap: masks and cleaning",
      st(code("r1", "threshold: ≥ T → 255, else 0", 500, 90, { w: 760 }), code("r2", "Otsu: T in the valley (50/200 → 125)", 500, 180, { w: 760 }),
        code("r3", "uneven light → adaptive (local T)", 500, 270, { w: 760 }), code("r4", "erosion ALL · dilation ANY", 500, 360, { w: 760 }),
        code("r5", "opening → specks · closing → holes", 500, 450, { w: 760 }), code("r6", "both: open, then close", 500, 540, { w: 760 })),
      [R("A threshold turns 256 greys into a binary mask; choosing T is the hard part. Otsu picks T from a bimodal histogram, but fails under uneven light, where adaptive thresholding uses a local T. Erosion shrinks white and kills specks; dilation grows white and fills holes. Opening removes specks, closing fills holes, both keep size, and for both problems you open first.")]),
    S("c14-recap2", "recap", "Recap: counting, edges, and your PDFs",
      st(code("r1", "contours + area > 100 → count", 500, 90, { w: 760 }), code("r2", "edge · gradient · Sobel (760)", 500, 180, { w: 760 }),
        code("r3", "Canny: smooth, gradient, thin, link", 500, 270, { w: 760 }), code("r4", "NMS thins · hysteresis links", 500, 360, { w: 760 }),
        code("r5", "Practice Bank · Coding · Syllabus PDFs", 500, 470, { tone: "exam", w: 760 })),
      [R("Contours turn a mask into countable objects; an area filter drops junk. An edge is a sharp change, measured by the Sobel gradient. Canny smooths, takes the gradient, thins with non-maximum suppression and links with hysteresis. The finish screen links the Practice Bank PDF (every L3 portal and worksheet question by pattern), the Coding Guide and the Syllabus & Exam Guide.")]),
    S("c14-exam", "exam", "Exam card: what the paper asks from L3",
      st(code("x1", "MCQ: thinning stage = NMS (Q3)", 500, 90, { w: 760 }), code("x2", "MCQ: Otsu fails → adaptive (Q6)", 500, 190, { hidden: true, w: 760 }),
        code("x3", "MCQ: specks, keep size → opening (Q12)", 500, 290, { hidden: true, w: 760 }), code("x4", "numerical: threshold row · count blobs", 500, 390, { hidden: true, w: 760 }),
        code("x5", "written: Canny 4 stages · lab pipeline", 500, 490, { hidden: true, w: 760 })),
      [
        R("[[Three mid-sem MCQs came from this worksheet, and the instructor reuses questions]]: the thinning stage of Canny, when Otsu fails, and which operation removes specks while keeping size.", [appear("x2", "x3")]),
        R("Numericals: threshold a row value by value, count contours after an area filter, erode or dilate a small grid.", [appear("x4")]),
        R("Written: the four Canny stages with their failures, the open-then-close order, and the vehicle-counting pipeline. The three PDFs on the finish screen hold every past question.", [appear("x5")]),
      ], { source: "Mid-sem Q3, Q6, Q12; Self-check S4, S6, S7" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "pixel": "One tiny square of an image, holding a brightness from 0 (black) to 255 (white) (block 01).",
  "histogram": "A count of how many pixels have each brightness, 0 to 255 (block 02).",
  "Gaussian blur": "A centre-heavy weighted average that smooths noise but softens edges (block 01).",
  "kernel": "A small grid of weights slid over an image; at each spot multiply and add (block 01).",
  "OpenCV": "Open Source Computer Vision library: the Python library (cv2) used in the course.",
  "CLAHE": "Contrast-limited adaptive histogram equalization: equalizes contrast tile by tile with a clip limit (block 02).",
  "NMS": "Non-maximum suppression: Canny's thinning stage.",
  "MCQ": "Multiple-choice question.",
  "threshold": "The cutoff T: pixel ≥ T → 255 (foreground), pixel < T → 0 (background).",
  "binary mask": "An image with only two values: object (255 or 1) and not-object (0).",
  "Otsu's method": "Chooses T automatically from the histogram so each of the two groups is as tight as possible. Humps at 50 and 200 → T ≈ 125.",
  "bimodal": "A histogram with two clear humps (dark group and bright group) and a valley between.",
  "adaptive thresholding": "A different, local T for each region of the image; the fix for uneven lighting.",
  "morphology": "Reshaping a binary mask by sliding a small structuring element over it.",
  "structuring element": "The small shape (often 3×3) slid over the mask in morphology.",
  "erosion": "A pixel stays white only if ALL pixels under the element are white. Shrinks white; kills specks.",
  "dilation": "A pixel becomes white if ANY pixel under the element is white. Grows white; fills holes.",
  "opening": "Erosion, then dilation. Removes background specks; object size preserved.",
  "closing": "Dilation, then erosion. Fills holes inside the object; object size preserved.",
  "contour": "The outline of one connected white region; gives count, area, perimeter, bounding box, aspect ratio.",
  "edge": "A place where brightness changes sharply.",
  "gradient": "How fast brightness changes at a pixel (magnitude and direction); large at edges.",
  "Sobel": "The x and y difference kernels that compute the gradient, e.g. x: [−1 0 1 / −2 0 2 / −1 0 1].",
  "Canny": "The four-stage edge detector: smooth, gradient, non-maximum suppression (thin), hysteresis (link).",
  "non-maximum suppression": "Keeps only the local maximum of the gradient across an edge, thinning thick ridges to one-pixel lines.",
  "hysteresis thresholding": "Two thresholds t1 < t2: strong edges (> t2) kept; weak edges (t1 to t2) kept only if connected to a strong edge.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L3 · From pixels to shapes", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
