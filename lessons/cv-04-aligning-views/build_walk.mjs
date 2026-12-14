// Generates walk.json for Computer Vision block 04, L4 · Aligning two views
// (walkthrough v2, research/walkthrough-v2/spec.md §7; research/cv/walk-brief.md).
// Edit this file, then run:  node lessons/cv-04-aligning-views/build_walk.mjs
// and check with:            node lessons/cv-04-aligning-views/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content: sources/cv/worksheet-notes/L4.md (worksheet L4),
// sources/cv/portal/CV_portal_questions.md (Mid-sem Q16, Q18; revision quizzes L4 and L5–L8),
// cv_lecture_4_mcqs.csv.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), char = E("char");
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
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });
const trace = (...path) => ({ do: "trace", path: path.flat() });
const YR = (s) => "Yaad rakho: " + s;

// ---------- tables ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;
const cellsOf = (name, ...cols) => tables[name].rows.flatMap((r) => cols.map((c) => cell(r.head, c)));

T("shear", ["x' = x + y", "y' = y", "output"], [
  ["(0, 0)", "–", "–", "–"],
  ["(2, 0)", "–", "–", "–"],
  ["(2, 2)", "–", "–", "–"],
  ["(0, 2)", "–", "–", "–"],
], { corner: "corner" });
T("cmp", ["affine", "homography"], [
  ["matrix", "2×3", "3×3"],
  ["degrees of freedom", "6", "8"],
  ["point pairs", "3", "4"],
  ["parallel lines", "kept", "not kept"],
  ["perspective", "no", "yes"],
], { corner: "property" });
T("so", ["SIFT", "ORB"], [
  ["keypoints", "DoG scale space", "FAST corners"],
  ["descriptor", "128 floats", "256 bits"],
  ["distance", "L2 / SSD", "Hamming"],
  ["speed", "slower", "fast"],
  ["scale change", "strong", "weaker"],
  ["use when", "accuracy, offline", "real time, mobile"],
], { corner: "property" });
T("ham", ["D1 1110", "D2 0000", "D3 0011"], [
  ["QA 1100", "–", "–", "–"],
  ["QB 0011", "–", "–", "–"],
], { corner: "query" });
T("ratio", ["best", "second", "ratio", "< 0.75?"], [
  ["KP1", "1", "2", "–", "–"],
  ["KP2", "7", "8", "–", "–"],
  ["KP3", "2", "9", "–", "–"],
], { corner: "keypoint" });
T("decide", ["reach for"], [
  ["shift/rotate/scale, keep parallels", "affine · warpAffine"],
  ["flatten a plane, stitch", "homography (4 pairs)"],
  ["accuracy, offline", "SIFT + SSD"],
  ["real time, mobile", "ORB + Hamming"],
  ["small descriptor set", "brute force (exact)"],
  ["huge descriptor set", "FLANN (approximate)"],
  ["ambiguous matches", "ratio test < 0.75"],
  ["impossible geometry", "RANSAC"],
], { corner: "goal" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "Worksheet L4";

// ===== c01 · Moving pixels: the affine matrix =====
C("c01", "Moving pixels with one 2×3 matrix",
  "Apply a 2×3 affine matrix to [x, y, 1] row by row; translation lives in the third column; affine keeps parallel lines; 6 degrees of freedom → 3 point pairs.",
  [
    S("c01-why", "why", "Where does each pixel go?",
      st(box("doc", "scanned form", 250, 260), box("rot", "rotated 90°", 750, 260), label("q", "same brightness, new place", 500, 400, { tone: "reason" })),
      [
        R("You scan a form sideways and must turn it upright, or shrink a photo into a thumbnail. Every pixel must move to a new position.", [arrow("doc", "rot")]),
        R("Notice what does not change: ==each pixel keeps its brightness==. Only its position changes. So all we need is a rule that takes a position (x, y) and gives the new position (x', y')."),
      ], { source: `${W} Part 1 hook` }),
    S("c01-build1", "build", "Rotate the point (4, 1) by 90°",
      st(code("m1", "[ 0  −1  0 ]", 260, 160), code("m2", "[ 1   0  0 ]", 260, 240), code("p", "[4, 1, 1]", 560, 200),
        code("x", "x' = 0·4 + (−1)·1 + 0 = −1", 500, 360, H), code("y", "y' = 1·4 + 0·1 + 0 = 4", 500, 450, H),
        code("r", "(4, 1) → (−1, 4)", 500, 545, { tone: "look", hidden: true })),
      [
        R("Here is the rule for a quarter turn counter-clockwise: a grid of 2 rows and 3 columns. Write the point with an extra 1 at the end: [4, 1, 1].", [mark("p")]),
        R("Multiply row 1 by the point, number by number, and add: 0·4 + (−1)·1 + 0 = −1. That is the new x.", [appear("x"), mark("m1")]),
        R("Row 2 gives the new y: 1·4 + 0·1 + 0 = 4. So ==(4, 1) moves to (−1, 4)==. ++The point landed at negative x++, so in practice you add a shift afterwards to bring the image back into the frame.", [appear("y", "r"), mark("m2")]),
      ], { source: `${W} Part 1 worked example` }),
    S("c01-build2", "build", "Scale, and the job of the extra 1",
      st(code("s", "[[2, 0, 0], [0, 2, 0]] · [3, 2, 1]", 500, 100), code("sr", "x' = 6, y' = 4 → (6, 4)", 500, 200, H),
        code("t", "[[1, 0, 5], [0, 1, −2]] · [3, 2, 1]", 500, 330, H), code("tr", "x' = 3 + 5 = 8, y' = 2 − 2 = 0", 500, 430, H),
        label("third", "the shift sits in column 3", 500, 520, { tone: "reason", hidden: true })),
      [
        R("Practice P1(a): scale by 2. x' = 2·3 + 0·2 + 0 = 6 and y' = 0·3 + 2·2 + 0 = 4, so (3, 2) becomes (6, 4). Both coordinates double.", [appear("sr")]),
        R("Now a shift. Put 5 and −2 in the third column. Then x' = 3 + 5 = 8 and y' = 2 − 2 = 0: the point moved right 5 and down 2.", [appear("t", "tr")]),
        R("This works only because of the extra 1: ==it multiplies the third column==. Without it, a shift would need separate adding code.", [appear("third")]),
      ], { source: `${W} P1(a), Reflect 1-2 (translation example new)` }),
    S("c01-build3", "build", "Shear a square, corner by corner",
      tb("shear", { reason: "rule: x' = x + y, y' = y  (matrix [[1, 1, 0], [0, 1, 0]])" }),
      [
        R("Practice P1(b) slides each point right by its own height: x' = x + y, y' = y. The bottom corners have y = 0, so they stay put.", [set(cell("(0, 0)", "x' = x + y"), "0"), set(cell("(0, 0)", "y' = y"), "0"), set(cell("(0, 0)", "output"), "(0, 0)"), set(cell("(2, 0)", "x' = x + y"), "2"), set(cell("(2, 0)", "y' = y"), "0"), set(cell("(2, 0)", "output"), "(2, 0)")]),
        R("The top corners have y = 2, so each slides right by 2: (2, 2) → (4, 2) and (0, 2) → (2, 2).", [set(cell("(2, 2)", "x' = x + y"), "4"), set(cell("(2, 2)", "y' = y"), "2"), set(cell("(2, 2)", "output"), "(4, 2)"), set(cell("(0, 2)", "x' = x + y"), "2"), set(cell("(0, 2)", "y' = y"), "2"), set(cell("(0, 2)", "output"), "(2, 2)")]),
        R("The square became a parallelogram. ==Opposite sides are still parallel==, but ++the right angles are gone++.", [tone("look", cell("(2, 2)", "output"), cell("(0, 2)", "output"))]),
      ], { source: `${W} P1(b), Reflect 1-1` }),
    S("c01-name", "name", "Name it: affine transform",
      st(code("n1", "[x', y'] = M (2×3) · [x, y, 1]", 500, 100), code("n2", "shift · rotate · scale · shear", 500, 210),
        code("n3", "keeps straight AND parallel lines", 500, 320, H), code("n4", "6 numbers → 6 DOF → 3 point pairs", 500, 430, H)),
      [
        R("Any rule of this kind, one 2×3 matrix applied to every point, is an **affine transform**. Shift, rotation, scaling and shear are all affine, and they keep straight lines straight and parallel lines parallel.", [appear("n3")]),
        R("The appended 1 is the **homogeneous coordinate**. The matrix holds 6 free numbers, so an affine transform has 6 **degrees of freedom** (DOF). Each matched point pair gives 2 equations, so 3 pairs fix it.", [appear("n4")], YR("affine = 2×3, 6 DOF, 3 points. Parallel lines parallel hi rehti hain.")),
      ], { source: `${W} Part 1 KEY INSIGHT, Key terms` }),
    S("c01-watch", "watchout", "Watch out: direction and brightness",
      st(code("w1", "positive angle = counter-clockwise ✓", 500, 120), code("w2", "clockwise matrix → (1, −4) ✗", 500, 240, { tone: "trap" }),
        code("w3", "brightness changes ✗ · only positions ✓", 500, 380, H)),
      [
        R("In OpenCV, `cv2.getRotationMatrix2D(centre, angle, scale)` turns !!counter-clockwise for a positive angle!!. Using the clockwise matrix sends (4, 1) to (1, −4), a different point.", [appear("w3")]),
        R("And a transform never edits brightness: ++a geometric transform only moves pixels++. To warp a whole image you call `cv2.warpAffine(img, M, (w, h))`, which runs the same multiply for every pixel."),
      ], { source: `${W} Part 1, In code` }),
    S("c01-check", "check", "Check: what survives a shear?",
      st(code("c", "x' = x + y,  y' = y", 500, 280)),
      [R("A worksheet MCQ on the shear you just built. Think about which property affine transforms always keep.")],
      { check: {
        prompt: "A horizontal shear x' = x + y, y' = y is applied to the square (0,0), (2,0), (2,2), (0,2). Which property survives?",
        options: ["Right angles are kept; it becomes a larger square", "Parallel lines are kept (it becomes a parallelogram); the right angles are lost", "The area doubles because the top edge stretches", "Parallel lines are lost; only the perimeter is kept"],
        answer: 1,
        why: "The corners go to (0,0), (2,0), (4,2), (2,2). Top and bottom stay horizontal and the sides lean the same way, so opposite sides stay parallel: a parallelogram. The 90° corners are gone.",
        wrong: { 0: "The sides lean after the shear, so the angles are no longer 90°.", 2: "The base and height are unchanged (2 and 2), so the area is the same; shear does not stretch area.", 3: "Shear is affine, and affine transforms always keep parallel lines parallel." },
      }, source: "L4 worksheet MCQ 12" }),
    S("c01-exam", "exam", "Exam line: apply the matrix",
      st(code("e1", "write [x, y, 1]", 500, 120), code("e2", "x' = row 1 · point, y' = row 2 · point", 500, 240, H), code("e3", "shape: transform every corner", 500, 360, H)),
      [
        R("[[For a by-hand transform, write the point as [x, y, 1], multiply each row, and give (x', y')]].", [appear("e2")]),
        R("For a shape, transform every corner and name the result. Reflect answers: shear keeps parallels and loses right angles; the 1 lets translation live in the third column.", [appear("e3")]),
      ], { source: `${W} P1, Reflect 1-1, 1-2` }),
  ]);

// ===== c02 · Homography =====
C("c02", "Homography: one plane onto another",
  "Homography = 3×3, 8 degrees of freedom (scale is arbitrary), 4 point pairs with no 3 collinear; keeps straight lines, not parallels; valid only for a planar scene or a camera that only rotates.",
  [
    S("c02-why", "why", "A whiteboard photographed from the side",
      st(code("trap", "slanted trapezoid", 250, 260), code("rect", "flat rectangle", 750, 260), label("q", "2×3 matrix cannot do this", 500, 400, { tone: "trap", hidden: true })),
      [
        R("You photograph a whiteboard standing off to one side. In the photo its rectangle looks like a slanted trapezoid: the far edge is shorter, and the sides lean toward each other.", [arrow("trap", "rect")]),
        R("We want a flat, head-on rectangle back. But a 2×3 matrix always keeps parallel lines parallel, ==and the trapezoid's sides are not parallel==. We need a more powerful rule.", [appear("q")]),
      ], { source: `${W} Part 2 hook` }),
    S("c02-build", "build", "Count what a 3×3 matrix needs",
      st(code("a", "3×3 matrix: 9 entries", 500, 90), code("b", "overall scale does not matter → 8 free", 500, 190, H),
        code("c", "1 point pair → 2 equations (x and y)", 500, 300, H), code("d", "4 pairs × 2 = 8 equations ✓", 500, 410, { tone: "look", hidden: true }),
        code("e", "trapezoid corners → rectangle corners", 500, 520, H)),
      [
        R("The bigger rule is a 3×3 matrix: 9 numbers. But multiplying all nine by the same factor gives the same warp, so only 8 of them are really free.", [appear("b")]),
        R("Each pair of matching points, one in each image, gives 2 equations: one for x, one for y.", [appear("c")]),
        R("So 4 pairs give the 8 equations needed: ==exactly four points pin it down==. For the whiteboard, the four corners of the trapezoid matched with the four corners of a rectangle are enough.", [appear("d", "e")]),
      ], { source: `${W} Part 2 (why exactly 4)` }),
    S("c02-name", "name", "Name it: homography and correspondences",
      tb("cmp"),
      [
        R("This 3×3 warp from one flat plane to another is a **homography**. A matched pair of points, the same physical spot in both images, is a **correspondence**. A homography needs 4 correspondences, no three on one line."),
        R("It keeps straight lines straight but not parallel lines, so it models perspective: railway tracks meeting in the distance. Using one to flatten a slanted surface is **rectification**; joining overlapping photos is **image stitching**.", [], YR("homography = 3×3, 8 DOF, 4 points, perspective. Affine = 6 DOF, 3 points.")),
      ], { source: `${W} Part 2 table, Key terms` }),
    S("c02-watch", "watchout", "Watch out: when one homography fails",
      st(box("m", "flat mural, rotating tripod", 260, 150), code("mo", "works ✓", 260, 240, { tone: "reason" }),
        box("r", "3D room, walking sideways", 740, 150), code("ro", "fails: parallax ✗", 740, 240, { tone: "trap", hidden: true }),
        code("rule", "planar scene OR camera only rotates", 500, 420, H)),
      [
        R("A homography maps one plane. A flat mural photographed from a tripod that only rotates is fine: one homography maps one view onto the other.", [appear("rule")]),
        R("Walk sideways past a furnished room and it fails. !!Near objects shift more than far ones!! (parallax), so no single 3×3 matrix fits every point. ++Planar scene, or a camera that only rotates++: otherwise one homography cannot describe it.", [appear("ro")]),
      ], { source: `${W} Part 2 Reflect 2, S2` }),
    S("c02-check", "check", "Check: tripod vs walking camera",
      st(box("a", "mural + tripod", 300, 280), box("b", "room + walking", 700, 280)),
      [R("A portal revision-quiz question (L4 Aligning views). Decide which stitching works with one homography.")],
      { check: {
        prompt: "Team A stitches photos of a flat mural from a tripod that only rotates. Team B stitches photos of a 3D room taken while walking sideways. With one homography, what happens?",
        options: ["Both work, because a homography has 8 degrees of freedom", "A works; B fails, because a 3D scene seen from a translating camera has parallax that one homography cannot model", "B works; A fails, because pure rotation needs an affine transform", "Neither works; stitching always needs a deep network"],
        answer: 1,
        why: "A homography is exact only for a planar scene or a camera that only rotates. The tripod mural meets both conditions. Walking past a 3D room translates the camera, so near and far points move differently (parallax), which one 3×3 matrix cannot describe.",
        wrong: { 0: "Extra degrees of freedom do not help when the one-plane model itself is wrong for a 3D scene.", 2: "Reversed: the rotating tripod is exactly the case a homography handles.", 3: "Classical homography stitching is the standard tool for planar or rotation-only views." },
      }, source: "Portal quiz: L4 Aligning views Q2" }),
    S("c02-exam", "exam", "Exam line: why 4, and when it breaks",
      st(code("e1", "9 entries − scale = 8 free", 500, 120), code("e2", "4 pairs × 2 equations = 8", 500, 230, H), code("e3", "fails: non-planar + translating camera", 500, 340, H)),
      [
        R("[[Self-check S2: four correspondences, because 9 entries minus scale leaves 8 unknowns and each pair gives 2 equations]].", [appear("e2")]),
        R("Then the failure: a non-planar scene with a translating camera has parallax. Self-check S1: affine keeps parallels, so a rectangle can only become a parallelogram; a homography can map it to any quadrilateral. Solve it with `cv2.findHomography` and `cv2.warpPerspective`.", [appear("e3")]),
      ], { source: `${W} S1, S2, In code` }),
  ]);

// ===== c03 · Features: keypoint + descriptor =====
C("c03", "Features: keypoint plus descriptor",
  "A feature = keypoint (where: a corner or blob) + descriptor (a vector fingerprint of the patch). Good features are repeatable and distinctive.",
  [
    S("c03-why", "why", "Finding the same spot automatically",
      st(box("a", "image A", 250, 250), box("b", "image B", 750, 250), code("n", "need 4 matching points", 500, 420, { tone: "look" })),
      [
        R("A homography needs four points that are the same physical spot in both images. For a whiteboard you could click the corners by hand."),
        R("For a panorama of thousands of photos you cannot. Among millions of pixels, ==how does the computer find the same spot twice==? A plain patch of white wall looks the same everywhere, so it is useless.", [arrow("a", "b")]),
      ], { source: `${W} Part 3 hook` }),
    S("c03-pic", "picture", "Picture it: faces in two class photos",
      st(box("p1", "class photo 2023", 250, 250), box("p2", "class photo 2024", 750, 250), code("t", "spot faces, then compare them", 500, 420, H)),
      [
        R("Find your friends in two class photos. You do not compare every pixel. You first spot the faces: distinctive places worth looking at."),
        R("Then you describe each face, glasses, a mole, curly hair, and pair it with the most similar face in the other photo. ==Find interesting places, describe them, compare the descriptions==.", [appear("t")]),
      ], { source: "new analogy" }),
    S("c03-build", "build", "Where, and what it looks like",
      st(chip("corner", "corner", 200, 140), chip("wall", "flat wall", 200, 300), chip("edge", "straight edge", 200, 460),
        code("v", "patch → [0.12, 0.80, 0.05, …]", 650, 140, H), code("rw", "same everywhere ✗", 650, 300, { tone: "trap", hidden: true }),
        code("re", "slides along the edge ✗", 650, 460, { tone: "trap", hidden: true })),
      [
        R("A corner changes in every direction you move, so it can be found again in the other photo. We note where it is, then turn the small patch around it into a list of numbers, a fingerprint.", [appear("v"), tone("reason", "corner")]),
        R("A flat wall looks the same everywhere, so its fingerprint matches everything.", [appear("rw")]),
        R("A point on a straight edge can slide along the edge without changing. ==Corners and blobs win==.", [appear("re")]),
      ], { source: `${W} Part 3` }),
    S("c03-name", "name", "Name it: keypoint, descriptor",
      st(code("n1", "feature = keypoint + descriptor", 500, 130), code("n2", "repeatable: found again after changes", 500, 260, H), code("n3", "distinctive: unlike other patches", 500, 370, H)),
      [
        R("The location is a **keypoint**: a corner or blob with high local contrast. The fingerprint vector of the patch around it is a **descriptor**. Keypoint plus descriptor is a feature."),
        R("A good feature is repeatable, found again after rotation, zoom or a lighting change, and distinctive: its descriptor is unlike other patches, so it matches uniquely.", [appear("n2", "n3")], YR("feature = kahan (keypoint) + kaisa dikhta hai (descriptor). Repeatable bhi, distinctive bhi.")),
      ], { source: `${W} Part 3, Key terms` }),
    S("c03-watch", "watchout", "Watch out: repeatable is not enough",
      st(code("w1", "repeatable but not distinctive", 500, 130, { tone: "trap" }), code("w2", "many near-equal matches", 500, 250), code("w3", "ambiguous → wrong or rejected", 500, 370, H)),
      [
        R("Reflect 3-2: a feature is found reliably in both images, but its descriptor looks like many other patches, say one window in a building full of identical windows.", [appear("w3")]),
        R("Then the search finds several almost equally good partners. !!The match is ambiguous!!: likely wrong, and later thrown away. ++A useful feature must be both repeatable and distinctive++."),
      ], { source: `${W} Part 3 Reflect 2` }),
    S("c03-exam", "exam", "Exam line: define a feature",
      st(code("e1", "keypoint = where (corner, blob)", 500, 150), code("e2", "descriptor = fingerprint vector", 500, 270, H)),
      [
        R("[[Define a feature as keypoint (where) plus descriptor (a vector fingerprint of the local patch)]].", [appear("e2")]),
        R("Add the two qualities: repeatable, so it is found again after rotation, scale or lighting changes, and distinctive, so it matches uniquely. Explain why a repeatable but not distinctive feature gives ambiguous matches."),
      ], { source: `${W} Reflect 3-2` }),
  ]);

// ===== c04 · SIFT vs ORB =====
const ringN = 16;
const ring = Array.from({ length: ringN }, (_, k) => char(`r${k}`, "·", Math.round(290 + 170 * Math.cos((2 * Math.PI * k) / ringN)), Math.round(300 + 170 * Math.sin((2 * Math.PI * k) / ringN))));
C("c04", "Two descriptor recipes: SIFT vs ORB",
  "Mid-sem Q18: real-time matching on mobile → ORB + Hamming distance. SIFT = 128-D float + L2/SSD, accurate and scale-robust; ORB = FAST + BRIEF, 256 bits, fast and free.",
  [
    S("c04-why", "why", "Accurate or fast?",
      st(box("lab", "offline photo lab", 250, 250), box("phone", "phone, 30 frames/s", 750, 250), label("q", "one recipe cannot win both", 500, 400, { tone: "reason" })),
      [
        R("A satellite lab matching photos overnight wants the most accurate fingerprints, however slow. A phone app overlaying graphics live needs fingerprints it can compute and compare 30 times a second."),
        R("So the course teaches two recipes. ==One is accurate and heavy; the other is fast and light==. Picking the right one for the constraint is a sure exam question."),
      ], { source: `${W} Part 3` }),
    S("c04-build1", "build", "The fast recipe: a ring test and bit comparisons",
      st(ring, char("ctr", "●", 290, 300), label("lr", "16-pixel ring", 290, 520),
        code("b1", "pixel p > pixel q ? → 1", 740, 160, H), code("b2", "p₂ > q₂ ? → 0", 740, 250, H), code("b3", "… 256 comparisons", 740, 340, H),
        code("b4", "256 bits = 32 bytes", 740, 440, { tone: "look", hidden: true })),
      [
        R("Finding the spot: look at a ring of 16 pixels around a candidate. If enough of them in an unbroken arc are all brighter, or all darker, than the centre, it is a corner.", [tone("reason", "r12", "r13", "r14", "r15", "r0", "r1", "r2", "r3", "r4"), mark("ctr")]),
        R("Describing it: pick pairs of pixels in the patch and ask \"is the first brighter than the second?\" Yes is 1, no is 0.", [appear("b1", "b2")]),
        R("Do 256 such comparisons and the fingerprint is a string of ==256 bits, just 32 bytes==. Very cheap to compute.", [appear("b3", "b4")]),
      ], { source: `${W} Part 3, Key terms (FAST, BRIEF)` }),
    S("c04-build2", "build", "The accurate recipe: gradient histograms",
      st(code("s1", "find blobs at many zoom levels", 500, 110), code("s2", "histograms of edge directions", 500, 220, H),
        code("s3", "128 numbers (floats) per point", 500, 330, H), code("s4", "128 × 4 bytes = 512 bytes", 500, 440, { tone: "look", hidden: true })),
      [
        R("The accurate recipe finds blobs at many zoom levels, by subtracting blurred copies of the image from each other. That makes it robust to big changes of scale.", [mark("s1")]),
        R("It describes the patch with histograms of edge directions: 128 decimal numbers per point.", [appear("s2", "s3")]),
        R("Each number takes 4 bytes, so a fingerprint is ==512 bytes against 32==, and comparing two needs many multiplications. Accurate, but heavier.", [appear("s4")]),
      ], { source: `${W} Part 3 table; MCQ 4.3 (512 vs 32 bytes)` }),
    S("c04-name", "name", "Name it: SIFT, ORB, FAST, BRIEF",
      tb("so"),
      [
        R("The accurate recipe is SIFT (Scale-Invariant Feature Transform): DoG (Difference of Gaussians) keypoints, 128-D float descriptors. The fast one is ORB (Oriented FAST and Rotated BRIEF)."),
        R("Inside ORB, the ring test is FAST (Features from Accelerated Segment Test) and the bit string is BRIEF (Binary Robust Independent Elementary Features). Floats compare by L2 (Euclidean) distance or SSD (sum of squared differences); ORB's bits compare by **Hamming distance**, the count of differing bits.", [], YR("SIFT = accurate, float, offline. ORB = fast, binary, mobile.")),
      ], { source: `${W} Part 3 table, Key terms` }),
    S("c04-watch", "watchout", "Watch out: the descriptor picks the distance",
      st(code("w1", "SIFT floats → L2 / SSD ✓", 500, 110), code("w2", "ORB bits → Hamming ✓", 500, 220),
        code("w3", "SIFT + Hamming ✗ · ORB + L2 ✗", 500, 360, { tone: "trap", hidden: true }), code("w4", "big zoom change → SIFT", 500, 480, H)),
      [
        R("ORB is free and real-time but weaker to large scale changes. And the fingerprint type fixes the comparison: floats by L2 or SSD, bit strings by Hamming distance, worked by hand next.", [appear("w3")]),
        R("!!The descriptor type decides the metric!!, so mixed pairs are wrong. And ORB handles rotation well but is weaker to large scale change: ++offline, big zoom differences → SIFT++.", [appear("w4")]),
      ], { source: `${W} Part 3 KEY INSIGHT; MCQ 4.14` }),
    S("c04-check", "check", "Check: real-time on a phone",
      st(box("p", "mobile, real time", 500, 280)),
      [R("From the mid-sem paper (Q18, 4 marks), reused in Contest 1.")],
      { check: {
        prompt: "An app must match features between camera frames in real time on a mobile phone. Which detector and distance should it use?",
        options: ["SIFT with Hamming distance", "SIFT with L2 (Euclidean) distance", "ORB with Hamming distance", "ORB with L2 (Euclidean) distance"],
        answer: 2,
        why: "ORB is fast and light and gives 256-bit binary descriptors. Binary strings are compared with Hamming distance, XOR (exclusive OR) then count the 1-bits, which is extremely cheap. That suits real time on a phone.",
        wrong: { 0: "SIFT descriptors are 128 floats, not bits, so Hamming distance does not apply.", 1: "Correct pairing for accuracy-first offline work, but SIFT is too slow and heavy for real time on a phone.", 3: "ORB descriptors are binary; the descriptor sets the metric, and for bits that is Hamming." },
      }, source: "Mid-sem Q18 (also Contest 1)" }),
    S("c04-exam", "exam", "Exam line: choose by the constraint",
      st(code("e1", "real time, mobile, edge → ORB + Hamming", 500, 150), code("e2", "accuracy, offline, big zoom → SIFT + SSD", 500, 270, H)),
      [
        R("[[Self-check S3: choose ORB for real-time, edge or mobile work; switching to ORB changes the metric from L2/SSD to Hamming]].", [appear("e2")]),
        R("Reflect 3-1 asks why binary matching is faster beyond size: Hamming is XOR (exclusive OR) then a popcount, a single cheap hardware instruction, while SSD needs many float subtractions, squares and additions. In code: `cv2.ORB_create()` or `cv2.SIFT_create()`, then `detectAndCompute`."),
      ], { source: `${W} S3, Reflect 3-1, In code` }),
  ]);

// ===== c05 · Matching: Hamming and the cost matrix =====
const bitsRow = (p, bits, y, o = {}) => bits.split("").map((b, i) => char(`${p}${i + 1}`, b, 420 + i * 60, y, o));
C("c05", "Matching: Hamming distance and the cost matrix",
  "Build the cost matrix of distances (Hamming for ORB, SSD for SIFT) and take each row's minimum. QA = 1100 → D1 (1), QB = 0011 → D3 (0). Brute force for small sets, FLANN for large.",
  [
    S("c05-why", "why", "500 fingerprints here, 500 there",
      st(box("a", "500 in image A", 250, 250), box("b", "500 in image B", 750, 250), code("q", "which pairs are the same spot?", 500, 420, { tone: "look" })),
      [
        R("Image A gives 500 keypoints with descriptors; image B gives another 500. Which pairs are the same physical point?"),
        R("The plan is simple: measure how different every A-descriptor is from every B-descriptor, then pair each one with ==the B-descriptor that differs least==. First we need a way to measure the difference of two bit strings.", [arrow("a", "b")]),
      ], { source: `${W} Part 4 hook` }),
    S("c05-build1", "build", "Count the differing bits",
      st(label("lq", "Q", 340, 150), bitsRow("q", "1011", 150), label("l1", "B1", 340, 260), bitsRow("x", "1001", 260),
        label("l2", "B2", 340, 400, H), bitsRow("y", "0110", 400, H), code("d1", "differ: 1", 820, 260, H), code("d2", "differ: 3", 820, 400, H)),
      [
        R("Use tiny 4-bit fingerprints (real ORB ones have 256 bits). Line up the query Q = 1011 above B1 = 1001 and compare column by column.", [trace("q1", "x1", "q2", "x2", "q3", "x3", "q4", "x4")]),
        R("Only column 3 differs. So Q and B1 are ==1 bit apart==.", [tone("trap", "q3", "x3"), appear("d1")]),
        R("Now B2 = 0110: columns 1, 2 and 4 differ, 3 bits apart. B1 is the nearer match, clearly.", [appear("l2", "y1", "y2", "y3", "y4", "d2"), tone("trap", "y1", "y2", "y4")]),
      ], { source: `${W} Part 4 worked example` }),
    S("c05-build2", "build", "Fill the whole table, then take row minima",
      tb("ham"),
      [
        R("Practice P2: queries QA = 1100 and QB = 0011, candidates D1 = 1110, D2 = 0000, D3 = 0011. Row QA: D1 differs only at bit 3 (1); D2 at bits 1, 2 (2); D3 everywhere (4).", [set(cell("QA 1100", "D1 1110"), "1"), set(cell("QA 1100", "D2 0000"), "2"), set(cell("QA 1100", "D3 0011"), "4")]),
        R("Row QB: D1 differs at bits 1, 2, 4 (3); D2 at bits 3, 4 (2); D3 is identical (0).", [set(cell("QB 0011", "D1 1110"), "3"), set(cell("QB 0011", "D2 0000"), "2"), set(cell("QB 0011", "D3 0011"), "0")]),
        R("Now take ==the smallest number in each row==. QA's partner is D1; QB's is D3, a perfect match.", [tone("look", cell("QA 1100", "D1 1110"), cell("QB 0011", "D3 0011"))]),
      ], { source: `${W} P2; Portal quiz: L4 Aligning views Q1` }),
    S("c05-name1", "name", "Name it: Hamming distance, cost matrix",
      st(code("n1", "Hamming = number of differing bits", 500, 110), code("n2", "= XOR, then count the 1s", 500, 220, H),
        code("n3", "table of all distances → row minimum", 500, 340, H)),
      [
        R("So the Hamming distance from concept 4 is just this count of differing columns. A computer finds it with XOR (exclusive OR: 1 where the bits differ), then counts the 1s.", [appear("n2")]),
        R("The table of distances, rows from A and columns from B, is the **cost matrix**. Each row's smallest entry is that descriptor's **nearest neighbour**: its match.", [appear("n3")], YR("matching = har row ka minimum. Bits → Hamming, floats → SSD.")),
      ], { source: `${W} Part 4 KEY INSIGHT, Key terms` }),
    S("c05-name2", "name", "Name it: brute force vs FLANN, and the cost-matrix thread",
      st(code("b", "brute force: all N × M, exact", 500, 90), code("f", "FLANN: approximate, much faster", 500, 190, H),
        code("t1", "shredder strips (edge SSD)", 500, 320, H), code("t2", "→ descriptors (here)", 500, 400, H), code("t3", "→ ByteTrack L9 → DETR L10", 500, 480, H)),
      [
        R("Computing every cell exactly is the **brute-force matcher**: exact, fine for hundreds to a few thousand descriptors. For tens of thousands, FLANN (Fast Library for Approximate Nearest Neighbors) finds almost-nearest partners far faster.", [appear("f")]),
        R("The cost matrix is the course's connective thread: the shredder opener matched paper strips by edge SSD, here we match descriptors, and it returns in L9's ByteTrack and L10's DETR.", [appear("t1", "t2", "t3")]),
      ], { source: `${W} Part 4, Reflect 4-1, Carry forward` }),
    S("c05-watch", "watchout", "Watch out: two classic slips",
      st(code("w1", "1100 vs 0000 = 2, not 3", 500, 120, { tone: "trap" }), code("w2", "nearest = SMALLEST distance", 500, 240),
        code("w3", "brute force on 80,000 → too slow", 500, 380, { tone: "trap", hidden: true })),
      [
        R("Count carefully: !!1100 and 0000 differ in two places, not three!!. And the match is the smallest distance in the row, not the largest.", [appear("w3")]),
        R("Second slip: \"brute force is always better because it is exact\". Its cost grows with N × M, so ++at tens of thousands of descriptors switch to FLANN++."),
      ], { source: "MCQ 4.6 distractors; DECIDE table" }),
    S("c05-check", "check", "Check: where else is the cost matrix?",
      st(code("c", "distance table → row minimum", 500, 280)),
      [R("A portal revision-quiz question (L5–L8 feature-matching pipeline). Recall the thread.")],
      { check: {
        prompt: "Descriptor matching builds a distance table and picks the minimum in each row. Which other places in the course reuse this cost-matrix idea?",
        options: ["Gaussian and bilateral filtering", "The shredder-strip opener, ByteTrack association across frames, and the DETR Hungarian matching loss", "Histogram equalization and CLAHE (contrast-limited adaptive histogram equalization)", "Morphological opening and closing"],
        answer: 1,
        why: "The worksheet calls it the connective thread: edge SSD between paper strips in the shredder opener, descriptor matching here, ByteTrack matching detections across frames (L9), and DETR's Hungarian matching loss (L10).",
        wrong: { 0: "These filters weight neighbouring pixels; nothing is paired between two sets.", 2: "These remap brightness through a histogram; nothing is matched.", 3: "These are local shape operations on a binary mask." },
      }, source: "Portal quiz: L5–L8 feature-matching pipeline Q2" }),
    S("c05-exam", "exam", "Exam line: Hamming by hand",
      st(code("e1", "align bits, count differences", 500, 150), code("e2", "QA → D1 (1) · QB → D3 (0)", 500, 270, H)),
      [
        R("[[For a Hamming question, write the strings one above the other, count the differing columns, then circle each row's minimum]].", [appear("e2")]),
        R("In code: `bf = cv2.BFMatcher(cv2.NORM_HAMMING)` then `bf.knnMatch(desA, desB, k=2)`. The k = 2 returns the best and the second-best partner; the next concept needs both."),
      ], { source: `${W} P2, In code` }),
  ]);

// ===== c06 · Lowe ratio test =====
C("c06", "Lowe's ratio test",
  "Mid-sem Q16: keep a match only if best ÷ second-best < 0.75; 30/36 = 0.83 → rejected. KP1 0.50 ✓, KP2 0.875 ✗, KP3 0.22 ✓.",
  [
    S("c06-why", "why", "A winner that barely won",
      st(chip("a", "A-point", 160, 300), chip("b1", "B: 7", 600, 200), chip("b2", "B: 8", 600, 400), label("q", "which one?", 850, 300, { tone: "trap" })),
      [
        R("Taking each row's minimum always produces some winner. But look at this A-point: one candidate is 7 bits away, another 8 bits away.", [arrow("a", "b1"), arrow("a", "b2")]),
        R("The \"winner\" beat the runner-up by a single bit. Either could be the true partner. ==Trusting such a near-tie gives wrong matches==, and wrong matches ruin the homography."),
      ], { source: `${W} Part 4 (filtering matches)` }),
    S("c06-pic", "picture", "Picture it: asking two shopkeepers",
      st(box("s1", "shop 1: 200 m", 250, 200), box("s2", "shop 2: 2 km", 750, 200), box("s3", "shop 1: 200 m", 250, 400, H), box("s4", "shop 2: 220 m", 750, 400, H)),
      [
        R("You ask two shopkeepers how far the station is. One says 200 metres, the other 2 kilometres. The first answer clearly stands out, so you trust it."),
        R("If they say 200 m and 220 m, neither stands out; you cannot tell which one knows. ==Trust an answer only when it clearly beats the runner-up==.", [appear("s3", "s4")]),
      ], { source: "new analogy" }),
    S("c06-build1", "build", "Divide best by second-best",
      tb("ratio"),
      [
        R("Practice P3 gives each keypoint's best and second-best distance. Divide: KP1 1 ÷ 2 = 0.50, KP2 7 ÷ 8 = 0.875, KP3 2 ÷ 9 = 0.22.", [set(cell("KP1", "ratio"), "0.50"), set(cell("KP2", "ratio"), "0.875"), set(cell("KP3", "ratio"), "0.22")]),
        R("A small ratio means the best is far ahead of the runner-up. Keep a match only when the ratio is ==below 0.75==: KP1 and KP3 pass.", [set(cell("KP1", "< 0.75?"), "keep"), set(cell("KP3", "< 0.75?"), "keep")]),
        R("KP2's 0.875 is close to 1: a near-tie. ++It is rejected as ambiguous++, even though 7 is a small distance.", [set(cell("KP2", "< 0.75?"), "reject"), tone("trap", cell("KP2", "< 0.75?"))]),
      ], { source: `${W} P3` }),
    S("c06-build2", "build", "The mid-sem numbers",
      st(code("a", "best 30, second-best 36", 500, 110), code("b", "30 ÷ 36 = 0.833", 500, 220, H), code("c", "0.833 < 0.75 ? no", 500, 330, H),
        code("d", "cross-check: 0.75 × 36 = 27; 30 < 27? no", 500, 450, H)),
      [
        R("The mid-sem gave best 30 and second-best 36 with threshold 0.75. Divide: ==30 ÷ 36 = 0.833==.", [appear("b")]),
        R("Is 0.833 below 0.75? No. So the match is rejected: the two candidates are too close to call.", [appear("c")]),
        R("OpenCV writes the same test without dividing: keep m if `m.distance < 0.75 * n.distance`. Here 0.75 × 36 = 27, and 30 is not below 27. ++Same verdict, a handy cross-check++.", [appear("d")]),
      ], { source: "Mid-sem Q16; worksheet In code" }),
    S("c06-name", "name", "Name it: Lowe's ratio test",
      st(code("n1", "keep if best ÷ second-best < 0.75", 500, 130), code("n2", "m.distance < 0.75 * n.distance", 500, 250), code("n3", "small ratio = clear winner", 500, 370, H)),
      [
        R("This filter is the **Lowe ratio test**, after its inventor. Keep a match only when best ÷ second-best is below about 0.75. It needs the two nearest neighbours, which is why `knnMatch` uses k = 2."),
        R("A small ratio means one clear winner; a ratio near 1 means a near-tie, so the match is thrown away.", [appear("n3")], YR("ratio chhota = pakka match. 0.75 se upar = confusion, reject.")),
      ], { source: `${W} Part 4, Key terms` }),
    S("c06-watch", "watchout", "Watch out: fixed thresholds and flipped inequalities",
      st(code("f1", "best 5, second 50 → ratio 0.10 ✓", 500, 110), code("f2", "best 5, second 6 → ratio 0.83 ✗", 500, 220, { tone: "trap" }),
        code("f3", "fixed 'best < 10' keeps both ✗", 500, 340, H), code("f4", "accept only BELOW 0.75", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Why not just keep every match with a small distance? A fixed threshold sees 5-versus-50 and 5-versus-6 as equally good. !!It cannot tell a unique match from a near-tie!!; the ratio can.", [appear("f3")]),
        R("Second trap: reading \"0.83 is above 0.75, so accept\". ++Accept only below the threshold++. The ratio measures uniqueness, not closeness.", [appear("f4")]),
      ], { source: `${W} Reflect 4-filters-1, S4; Portal quiz L5–L8 Q3` }),
    S("c06-check", "check", "Check: 30 and 36",
      st(code("c", "best 30 · second 36 · threshold 0.75", 500, 280)),
      [R("From the mid-sem paper (Q16, 4 marks), reused in Contest 1. RANSAC (Random Sample Consensus), named in one option, is the filter of the next concept.")],
      { check: {
        prompt: "Feature matching uses Lowe's ratio test with threshold 0.75. For one keypoint the best match distance is 30 and the second-best is 36. What happens to this match?",
        options: ["Accepted, because 30 is a small distance", "Rejected, because 30 / 36 = 0.83, which is above 0.75", "Accepted, because 30 / 36 = 0.83, which is above 0.75", "Rejected, because RANSAC must run before the ratio test"],
        answer: 1,
        why: "Ratio = best ÷ second-best = 30 ÷ 36 = 0.833. A match is kept only when the ratio is below 0.75, meaning one clear winner. 0.833 is a near-tie, so the match is ambiguous and is rejected.",
        wrong: { 0: "The test never judges the raw distance alone; it compares the best with the runner-up.", 2: "The rule is the other way round: accept only when the ratio is below 0.75.", 3: "The order is ratio test first, then RANSAC on the survivors." },
      }, source: "Mid-sem Q16 (also Contest 1)" }),
    S("c06-exam", "exam", "Exam line: the two-line answer",
      st(code("e1", "ratio = best ÷ second-best", 500, 150), code("e2", "< 0.75 keep · else reject (ambiguous)", 500, 270, H)),
      [
        R("[[Write the ratio as a decimal, compare it with 0.75, and give the verdict with the word ambiguous]].", [appear("e2")]),
        R("Self-check S4 asks why the second-best is the right comparison: it measures whether one candidate clearly wins, which a fixed threshold cannot do. Quote P3: KP2, 7 against 8, gives 0.875 and is rejected."),
      ], { source: `${W} S4` }),
  ]);

// ===== c07 · RANSAC =====
const ys = [80, 170, 260, 350, 440, 530];
const Apts = ys.map((y, i) => chip(`a${i + 1}`, `A${i + 1}`, 200, y));
const Bpts = ys.map((y, i) => chip(`b${i + 1}`, `B${i + 1}`, 800, y));
C("c07", "RANSAC: let the geometry vote",
  "RANSAC repeatedly fits a homography to 4 random matches, counts the inliers, and keeps the largest consistent set; it removes geometrically impossible matches that the ratio test cannot see.",
  [
    S("c07-why", "why", "A confident match in the wrong place",
      st(Apts.slice(0, 2), Bpts.slice(0, 2), label("t", "clear winner, impossible place", 500, 400, { tone: "trap" })),
      [
        R("Some matches pass the ratio test with a beautifully clear winner, yet are nonsense. A window on the left of image A is matched to a similar window on the right of image B.", [arrow("a1", "b2")]),
        R("Every other match says the camera moved the opposite way. ==The fingerprints agree, but the geometry does not==. A homography fitted with such matches is ruined. We need a filter that checks positions, not fingerprints.", [arrow("a2", "b1")]),
      ], { source: `${W} Part 4 (filtering), Reflect filters-2` }),
    S("c07-build", "build", "Sample, fit, count, repeat",
      st(Apts, Bpts, code("cnt", "try 1: —", 500, 40, { tone: "look" })),
      [
        R("Six matches survived the ratio test. Four go straight across; A5 → B2 and A6 → B1 cross over, against the crowd.", [arrow("a1", "b1"), arrow("a2", "b2"), arrow("a3", "b3"), arrow("a4", "b4"), arrow("a5", "b2"), arrow("a6", "b1")]),
        R("Try 1: pick 4 matches at random, here A1, A2, A3, A4, fit a homography to them, and count how many of all six agree with it.", [tone("look", "a1", "a2", "a3", "a4"), set("cnt", "try 1: 4 of 6 agree")]),
        R("Try 2: a random pick that includes A5 → B2 gives a warped homography. ==Only 2 matches agree==.", [tone("ink", "a1", "a2", "a3", "a4"), tone("look", "a5", "a1", "a3", "a6"), set("cnt", "try 2: 2 of 6 agree")]),
        R("Repeat many times and keep the winner, try 1. ++The four that agree are kept; A5 and A6 are thrown out++.", [tone("ink", "a1", "a3"), tone("reason", "a1", "a2", "a3", "a4"), tone("trap", "a5", "a6"), set("cnt", "best: 4 of 6 → keep A1–A4")]),
      ], { source: `${W} Part 4 (new 6-match example)` }),
    S("c07-name", "name", "Name it: RANSAC, inliers, outliers",
      st(code("n1", "1. pick 4 random matches", 500, 90), code("n2", "2. fit a homography", 500, 180), code("n3", "3. count agreeing matches", 500, 270),
        code("n4", "4. repeat; keep the largest set", 500, 360), code("n5", "H, mask = cv2.findHomography(..., cv2.RANSAC)", 500, 490, H)),
      [
        R("This loop is RANSAC (Random Sample Consensus). Matches that agree with the winning homography are **inliers**; the rest are outliers, discarded."),
        R("It samples 4 because 4 is the fewest that fix a homography. In OpenCV it is one flag: `cv2.findHomography(pts_A, pts_B, cv2.RANSAC)`, and `mask` marks the inliers.", [appear("n5")], YR("RANSAC = random 4, fit, vote, sabse bada group jeeta.")),
      ], { source: `${W} Part 4, Key terms, S6` }),
    S("c07-watch", "watchout", "Watch out: two filters, two failures",
      st(code("w1", "ratio test → kills AMBIGUOUS (near-ties)", 500, 140), code("w2", "RANSAC → kills IMPOSSIBLE (bad geometry)", 500, 260),
        code("w3", "RANSAC fixes near-ties ✗", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Students mix the two filters up. The ratio test removes ambiguous matches, two candidates almost equally close. RANSAC removes matches whose fingerprints are fine but whose positions break the geometry.", [appear("w3")]),
        R("!!Neither filter can do the other's job!!. A near-tie may even sit in a plausible place, and an impossible match may have a perfect fingerprint. ++That is why the pipeline uses both++."),
      ], { source: `${W} Part 4 KEY INSIGHT` }),
    S("c07-check", "check", "Check: what RANSAC removes",
      st(code("c", "after the ratio test → RANSAC", 500, 280)),
      [R("A worksheet MCQ. Name the failure only RANSAC can catch.")],
      { check: {
        prompt: "RANSAC runs after the ratio test. Which bad matches does it remove that the ratio test cannot?",
        options: ["Matches whose descriptors are far apart", "Matches where two candidates are almost equally close", "Matches with a good, unambiguous descriptor distance but a position inconsistent with the homography most matches agree on", "Matches found at different scales"],
        answer: 2,
        why: "RANSAC fits a homography to 4 random matches many times and keeps the one with the most inliers. Matches that disagree with that geometry are outliers, however good their descriptor distance was.",
        wrong: { 0: "Far-apart descriptors never become nearest neighbours in the first place.", 1: "Near-ties are exactly what the ratio test removes.", 3: "Scale is handled by a scale-invariant detector such as SIFT, not by RANSAC." },
      }, source: "L4 worksheet MCQ 5" }),
    S("c07-exam", "exam", "Exam line: why the RANSAC flag",
      st(code("e1", "4 random → fit H → count inliers → repeat", 500, 150), code("e2", "removes geometrically impossible matches", 500, 270, H)),
      [
        R("[[Self-check S6: findHomography takes a RANSAC flag because outliers would corrupt the fit; RANSAC keeps the largest consistent inlier set]].", [appear("e2")]),
        R("Name the kind of bad match it removes: a confident, unambiguous fingerprint match in a geometrically impossible place, such as left-edge to right-edge while every other match agrees on the opposite."),
      ], { source: `${W} S6, Reflect filters-2` }),
  ]);

// ===== c08 · The pipeline =====
C("c08", "The full pipeline: two photos to one flat view",
  "Detect + describe → cost matrix (nearest neighbour, knnMatch k=2) → ratio test 0.75 → RANSAC homography → warpPerspective. Also a hybrid front end before deep models.",
  [
    S("c08-why", "why", "Put the pieces in order",
      st(box("in", "two raw photos", 180, 300), box("out", "one flat, aligned view", 780, 300), label("q", "five steps in between", 480, 210, { tone: "look" })),
      [
        R("You now have every piece: fingerprints, matching, two filters and the warp. The exam asks for them ==in the right order==, often with one OpenCV call per step.", [arrow("in", "out")]),
        R("The order is forced by what each step needs: you cannot match fingerprints you have not computed, or filter matches you have not made."),
      ], { source: `${W} Part 4 pipeline` }),
    S("c08-build", "build", "Five steps, one line each",
      st(code("p1", "1. kp, des = det.detectAndCompute(img, None)", 500, 70), code("p2", "2. bf.knnMatch(desA, desB, k=2)", 500, 170, H),
        code("p3", "3. keep m if m.distance < 0.75*n.distance", 500, 270, H), code("p4", "4. H, mask = findHomography(.., RANSAC)", 500, 370, H),
        code("p5", "5. cv2.warpPerspective(img, H, (w, h))", 500, 470, H), label("why", "each step needs the one before", 500, 560, { tone: "reason", hidden: true })),
      [
        R("Step 1: detect keypoints and compute descriptors, with `cv2.SIFT_create()` or `cv2.ORB_create()`.", [mark("p1")]),
        R("Step 2: build the cost matrix and take the two nearest neighbours of each descriptor. Step 3: the ratio test keeps only clear winners.", [appear("p2", "p3")]),
        R("Step 4: RANSAC fits the homography and drops outliers. Step 5: warp the image with that ==verified homography==.", [appear("p4", "p5")]),
        R("++Each step consumes what the previous one produced++, so the order cannot change.", [appear("why")]),
      ], { source: `${W} Part 4 pipeline, In code` }),
    S("c08-name", "name", "Name it: the hybrid front end",
      st(code("n1", "photo of a plate at an angle", 500, 120), code("n2", "homography → flat, head-on plate", 500, 240), code("n3", "→ deep model reads it better", 500, 360),
        label("n4", "no retraining needed", 500, 450, { tone: "reason" })),
      [
        R("This classical pipeline often runs before a deep network. Rectify a document or a number plate first, then let the model read the flat version. That classical-then-deep pattern is a **hybrid front end**."),
        R("It improves accuracy at no retraining cost, because the model now sees the head-on view it was trained on.", [], YR("pehle detect, phir match, phir ratio, phir RANSAC, phir warp.")),
      ], { source: `${W} Carry forward` }),
    S("c08-watch", "watchout", "Watch out: swapped steps",
      st(code("w1", "RANSAC before the ratio test ✗", 500, 120, { tone: "trap" }), code("w2", "cost matrix before detecting ✗", 500, 230, { tone: "trap" }),
        code("w3", "detect → match → ratio → RANSAC → warp ✓", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Wrong options swap two steps. !!Running RANSAC before the ratio test!! feeds it every near-tie, and building a cost matrix before detecting has no descriptors to put in it.", [appear("w3")]),
        R("The worksheet also links the pipeline backwards and forwards: flips and crops used for augmentation in L5 are these same affine transforms, and ++the cost matrix returns in tracking and DETR++."),
      ], { source: "Portal quiz L5–L8 Q1 distractors; MCQ 4.8" }),
    S("c08-check", "check", "Check: the order",
      st(code("c", "two photos → ? → aligned", 500, 280)),
      [R("A portal revision-quiz question (L5–L8 feature-matching pipeline). Use what each step needs.")],
      { check: {
        prompt: "What is the correct order of the feature-matching pipeline that aligns two images?",
        options: ["Ratio test → detect keypoints → RANSAC → cost matrix → warp", "Detect keypoints → RANSAC → ratio test → cost matrix → warp", "Detect keypoints and descriptors → cost matrix (nearest neighbour) → ratio test → RANSAC → warp with the verified homography", "Cost matrix → detect keypoints → ratio test → warp → RANSAC"],
        answer: 2,
        why: "Descriptors must exist before they can be compared, matches before they can be filtered, and a verified homography before the warp. So: detect and describe, nearest neighbour in the cost matrix, ratio test, RANSAC, warp.",
        wrong: { 0: "The ratio test needs best and second-best distances, which come from matching; it cannot be first.", 1: "RANSAC works on the matches that survived the ratio test, so it comes after it.", 3: "The cost matrix needs descriptors from detection, and the warp needs RANSAC's homography." },
      }, source: "Portal quiz: L5–L8 feature-matching pipeline Q1" }),
    S("c08-exam", "exam", "Exam line: the whiteboard answer",
      st(code("e1", "detect + describe (SIFT/ORB)", 500, 90), code("e2", "knnMatch k=2 → ratio test 0.75", 500, 200, H),
        code("e3", "findHomography RANSAC (≥ 4, planar ✓)", 500, 310, H), code("e4", "warpPerspective → flat copy", 500, 420, H)),
      [
        R("[[Self-check S7: angled whiteboard photo to flat copy. Write the five steps with one OpenCV call each]].", [appear("e2", "e3")]),
        R("Add the two conditions that make it valid: at least 4 non-collinear correspondences, and a planar board, so one homography fits. End with `cv2.warpPerspective(img, H, (w, h))`.", [appear("e4")]),
      ], { source: `${W} S7` }),
  ]);

// ===== c09 · Recap =====
C("c09", "Recap and the exam card",
  "Mid-sem Q16 (ratio 30/36 → reject) and Q18 (ORB + Hamming), plus revision-quiz Hamming, homography and pipeline questions.",
  [
    S("c09-recap1", "recap", "Recap: geometry and features",
      st(code("r1", "affine: 2×3 on [x, y, 1], 6 DOF, 3 pairs", 500, 80), code("r2", "(4,1) → (−1,4) · square → parallelogram", 500, 170),
        code("r3", "homography: 3×3, 8 DOF, 4 pairs", 500, 260), code("r4", "planar or rotation only (no parallax)", 500, 350),
        code("r5", "SIFT 128 floats + SSD · ORB 256 bits + Hamming", 500, 440), code("r6", "feature = keypoint + descriptor", 500, 530)),
      [R("An affine transform is one 2×3 matrix on [x, y, 1]: it keeps parallels, has 6 degrees of freedom and needs 3 point pairs. A homography is 3×3 with 8, needs 4 pairs, models perspective, and holds only for a plane or a rotating camera. A feature is a keypoint plus a descriptor; SIFT is accurate, ORB is fast.")]),
    S("c09-recap2", "recap", "Recap: matching and filtering",
      st(code("r1", "Hamming: QA → D1 (1), QB → D3 (0)", 500, 80), code("r2", "brute force small · FLANN large", 500, 170),
        code("r3", "ratio < 0.75: 0.50 ✓ 0.875 ✗ 0.22 ✓", 500, 260), code("r4", "mid-sem 30/36 = 0.83 → reject", 500, 350),
        code("r5", "RANSAC: random 4, keep most inliers", 500, 440), code("r6", "PDFs on the finish screen", 500, 530, { tone: "exam" })),
      [R("Match by the row minimum of the cost matrix: Hamming for bits, SSD for floats. The ratio test removes near-ties; RANSAC removes impossible geometry; then warp. The finish screen links the Practice Bank, the Coding Guide and the Syllabus & Exam Guide PDFs, with every portal question from this block.")]),
    S("c09-decide", "recap", "The worksheet's DECIDE table",
      tb("decide"),
      [R("This is the worksheet's DECIDE table, the whole block on one screen. Cover the right column and say the tool for each goal: affine or homography, SIFT or ORB, brute force or FLANN, then the ratio test for ambiguous matches and RANSAC for impossible ones.")],
      { source: `${W} DECIDE` }),
    S("c09-exam", "exam", "Exam card: what the paper asks from L4",
      st(code("x1", "MCQ: ratio test 30/36 (Mid-sem Q16)", 500, 100), code("x2", "MCQ: mobile → ORB + Hamming (Q18)", 500, 210, H),
        code("x3", "numerical: Hamming, affine by hand", 500, 320, H), code("x4", "written: pipeline, why 4 points", 500, 430, H)),
      [
        R("[[Two mid-sem questions, both reused in Contest 1: the ratio test with 30 and 36, and ORB with Hamming for real-time mobile matching]].", [appear("x2")]),
        R("Revision quizzes added Hamming distances, the tripod-vs-walking homography, the pipeline order, and why a ratio beats a fixed threshold. Expect a hand computation of an affine point or a Hamming row.", [appear("x3")]),
        R("Written answers come from the self-checks: why a homography needs 4 points, SIFT vs ORB, what RANSAC removes, and the whiteboard pipeline.", [appear("x4")]),
      ], { source: "Mid-sem Q16, Q18; revision quizzes" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "DOF": "Degrees of freedom.",
  "SIFT": "Scale-Invariant Feature Transform: DoG keypoints, 128-D float descriptor, compared with L2/SSD. Accurate, scale-robust, slower.",
  "ORB": "Oriented FAST and Rotated BRIEF: FAST keypoints, 256-bit binary BRIEF descriptor, compared with Hamming. Fast and free.",
  "FAST": "Features from Accelerated Segment Test: ORB's corner detector; checks a ring of 16 pixels for an arc all brighter or all darker than the centre.",
  "BRIEF": "Binary Robust Independent Elementary Features: ORB's descriptor; one bit per pixel-pair brightness comparison.",
  "DoG": "Difference of Gaussians: subtracting blurred copies of an image to find blobs at many scales (SIFT's detector).",
  "SSD": "Sum of squared differences: the distance for float descriptors such as SIFT (same ranking as L2).",
  "L2": "Euclidean (straight-line) distance between two vectors.",
  "XOR": "Exclusive OR: gives 1 where two bits differ. XOR + popcount = Hamming distance.",
  "FLANN": "Fast Library for Approximate Nearest Neighbors: much faster than brute force for large descriptor sets.",
  "RANSAC": "Random Sample Consensus: fit a model to random minimal samples (4 matches for a homography), keep the one with the most inliers.",
  "affine transform": "A 2×3 matrix applied to [x, y, 1]: shift, rotate, scale, shear. Keeps straight and parallel lines; 6 DOF, 3 point pairs.",
  "homogeneous coordinate": "The extra 1 in [x, y, 1], which lets the matrix's third column hold the translation.",
  "degrees of freedom": "The number of independent numbers that fix a transform: affine 6, homography 8.",
  "homography": "A 3×3 matrix mapping one plane onto another; 8 DOF, 4 point pairs (no 3 collinear); keeps straight lines, not parallels; models perspective.",
  "correspondence": "A pair of points, one in each image, that are the same physical location.",
  "rectification": "Using a homography to warp a slanted planar surface back to a head-on view.",
  "image stitching": "Aligning overlapping photos of the same scene with a homography so they join seamlessly.",
  "keypoint": "A distinctive location (corner or blob) that can be found again across viewpoint and lighting changes.",
  "descriptor": "A vector fingerprint of the patch around a keypoint, used to compare features between images.",
  "Hamming distance": "The number of bit positions where two binary strings differ (XOR, then count the 1s). The metric for ORB.",
  "cost matrix": "A table of distances between every descriptor of A (rows) and of B (columns); match = row minimum.",
  "nearest neighbour": "The candidate with the smallest distance to a query descriptor: its match.",
  "brute-force matcher": "Computes every descriptor-pair distance exactly; correct but slow for large sets.",
  "Lowe ratio test": "Keep a match only if best ÷ second-best distance < ~0.75; rejects ambiguous near-ties.",
  "inliers": "Matches consistent with the homography RANSAC chose; the others are outliers and are discarded.",
  "hybrid front end": "A classical step (e.g. homography rectification) placed before a deep model to improve it without retraining.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L4 · Aligning two views", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
