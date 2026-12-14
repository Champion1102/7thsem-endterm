// Generates walk.json for Computer Vision block 02, L2 · Colour spaces and contrast (walkthrough v2,
// research/walkthrough-v2/spec.md §7, research/cv/walk-brief.md).
// Edit this file, then run:  node lessons/cv-02-colour-contrast/build_walk.mjs
// and check with:            node lessons/cv-02-colour-contrast/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L2.md,
// sources/cv/portal/CV_portal_questions.md and cv_lecture_2_mcqs.csv.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), slot = E("slot");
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
const fly = (id, to) => ({ do: "fly", id, to });

const YR = (s) => "Yaad rakho: " + s;
const BAR = (n) => (n ? "■".repeat(n) + " " + n : "0");

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;

T("rgbRule", ["R", "G", "B", "rule?"], [
  ["bright red", "–", "–", "–", "–"],
  ["shaded red", "–", "–", "–", "–"],
], { corner: "pixel" });
T("hsvRule", ["H", "S", "V", "rule?"], [
  ["red, sun", "–", "–", "–", "–"],
  ["red, shade", "–", "–", "–", "–"],
  ["green, noon", "–", "–", "–", "–"],
  ["green, dawn", "–", "–", "–", "–"],
], { corner: "pixel" });
// 4×4 patch from L2 Part 2: value, count, running total, new value
T("cdf", ["count", "running total", "new value"], [
  ["100", "–", "–", "–"], ["105", "–", "–", "–"], ["110", "–", "–", "–"], ["115", "–", "–", "–"],
  ["120", "–", "–", "–"], ["125", "–", "–", "–"], ["130", "–", "–", "–"],
], { corner: "value" });
T("decide", ["reach for", "because"], [
  ["colour, changing light", "HSV, threshold H", "light moves V only"],
  ["brighten, keep colour", "LAB, enhance L", "a, b untouched"],
  ["flat, even lighting", "global equalize", "one map is enough"],
  ["dark, uneven, medical", "CLAHE on L", "local + clipped"],
], { corner: "problem" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "L2";

// the 4×4 low-contrast patch of L2 Part 2
const PATCH = [[110, 120, 105, 115], [100, 130, 110, 120], [115, 105, 125, 100], [120, 110, 115, 130]];
const VALS = [100, 105, 110, 115, 120, 125, 130];
const patchEls = (x0 = 90, y0 = 140) => PATCH.flatMap((row, r) => row.map((v, c) => chip(`p${r}${c}`, String(v), x0 + c * 90, y0 + r * 80)));
// running counts after rows 1, 2 and all 4 rows
const countUpTo = (rows) => VALS.map((v) => PATCH.slice(0, rows).flat().filter((x) => x === v).length);

// ===== c01 · RGB =====
C("c01", "RGB mixes colour and brightness",
  "RGB entangles colour and brightness: a shadow lowers R, G and B together, so a fixed rule like R > 200 fails. OpenCV loads BGR.",
  [
    S("c01-why", "why", "Find the red ball",
      st(box("sun", "Ball in sunlight", 270, 140, { w: 300 }), box("shade", "Ball in shade", 730, 140, { w: 300 }),
        code("rule", "keep pixel if red > 200", 500, 300),
        chip("ok", "found ✓", 270, 450, { tone: "reason", hidden: true }), chip("miss", "missed ✗", 730, 450, { tone: "trap", hidden: true })),
      [
        R("In block 01 a colour pixel was three numbers: red, green, blue (RGB). A robot must find a red ball, so a student writes a simple rule: keep a pixel if its red number is above 200. Indoors it works every time.", [appear("ok"), arrow("rule", "sun")]),
        R("Then a cloud passes. The same ball is now in shade, and the rule ==misses it==. Nothing about the ball changed. Only the light did.", [appear("miss"), tone("trap", "shade")]),
        R("++A rule on raw colour numbers breaks when the light changes++. To see why, we look inside the numbers."),
      ], { source: `${W} Part 1 (hook: "find the red ball")` }),
    S("c01-build", "build", "The same red, two sets of numbers",
      tb("rgbRule", { reason: "rule: R > 200 and G < 50 and B < 50" }),
      [
        R("The worksheet's rule is: R above 200, and G and B below 50. The bright ball is (255, 0, 0). 255 > 200, 0 < 50, 0 < 50: ==all three tests pass==.", [set(cell("bright red", "R"), "255"), set(cell("bright red", "G"), "0"), set(cell("bright red", "B"), "0"), set(cell("bright red", "rule?"), "YES"), tone("reason", cell("bright red", "rule?"))]),
        R("In shade the same ball reads about (120, 0, 0). Now 120 > 200 is false, so the rule says NO.", [set(cell("shaded red", "R"), "120"), set(cell("shaded red", "G"), "0"), set(cell("shaded red", "B"), "0"), set(cell("shaded red", "rule?"), "NO"), tone("trap", cell("shaded red", "R"), cell("shaded red", "rule?"))]),
        R("Both are red to your eye. A shadow shrinks every channel: a green leaf in shade loses R, G and B together, so G > 200 fails too. ++Which colour and how bright sit in the same three numbers++.", [set("reason", "shadow: all three channels drop together")]),
      ], { source: `${W} Part 1 (RGB table); Reflect R1 (green leaf)` }),
    S("c01-name", "name", "Name it: colour space, RGB, BGR",
      st(code("n1", "RGB: colour + brightness mixed", 500, 140), code("n2", "OpenCV loads BGR (R and B swapped)", 500, 270, H),
        code("n3", "cv2.imread(...) → B, G, R", 500, 390, H)),
      [
        R("A way of writing a pixel's colour as numbers is a **colour space**. RGB is one colour space. Its weakness: ==colour and brightness are entangled==, so you cannot change one without disturbing the other."),
        R("One practical fact. OpenCV (Open Source Computer Vision Library) loads images as BGR: blue, green, red. Same three numbers, ++R and B in reversed order++. Keep that in mind when you convert.", [appear("n2", "n3")], YR("RGB mein rang aur roshni ek saath ghule hain. OpenCV ulta padhta hai: BGR.")),
      ], { source: `${W} Part 1 (key insight; note on BGR)` }),
    S("c01-watch", "watchout", "Watch out: a looser rule is not the fix",
      st(code("t", "fix: lower it to R > 100 ✗", 500, 130, { tone: "trap" }), code("t2", "deeper shade: R = 80 → missed again", 500, 250, { tone: "trap", hidden: true }),
        code("r", "fix: change the colour space ✓", 500, 400, { tone: "reason", hidden: true })),
      [
        R("A tempting answer: \"just lower the cutoff to R > 100\". !!That only moves the problem!!. A deeper shadow gives R = 80, and the ball is missed again. A low cutoff also catches orange and brown things.", [appear("t2")]),
        R("The worksheet says any task that must survive lighting changes is fighting the representation itself. ++The fix is a colour space that keeps brightness apart from colour++. That is the next concept.", [appear("r")]),
      ], { source: `${W} Part 1 (key insight); L2 worksheet MCQ 1` }),
    S("c01-check", "check", "Check: what the failing rule shows",
      st(code("a", "sun: (255, 0, 0) ✓", 500, 220), code("b", "shade: (120, 0, 0) ✗", 500, 330)),
      [R("A worksheet multiple-choice question (MCQ) on the red-ball rule. Pick the real reason it fails.")],
      { check: {
        prompt: "A program detects a red ball using the rule 'R > 200' in RGB. It works in bright light (R=255, G=0, B=0) but fails in shade (R=120, G=0, B=0). What does this reveal about RGB for colour detection?",
        options: ["RGB is unreliable because the camera sensor adds noise to all three channels", "The rule 'R > 200' is too strict; using 'R > 100' would fix the problem without changing colour space", "RGB is fine for colour detection; the problem is that the ball's actual colour changed in shade", "RGB mixes colour and brightness into the same numbers; a lighting change shifts R without the hue changing, breaking any fixed-threshold colour rule"],
        answer: 3,
        why: "The ball is the same red; only the light changed. In RGB a shadow lowers the channel values together, so any fixed threshold on R cannot tell 'red in shade' from 'not red'. The representation mixes colour and brightness.",
        wrong: { 0: "Sensor noise is a different problem. Here R fell from 255 to 120 because of the shadow, not because of noise.", 1: "A looser cutoff fails again in a deeper shadow and starts catching other colours. The representation is still wrong.", 2: "To the eye the ball is still red. The colour did not change; the brightness did." },
      }, source: "L2 worksheet MCQ 1" }),
    S("c01-exam", "exam", "Exam line: why RGB fails",
      st(code("e1", "RGB = colour and brightness entangled", 500, 170), code("e2", "shadow → R, G, B all drop", 500, 290, H), code("e3", "OpenCV: BGR order", 500, 410, H)),
      [
        R("In an MCQ, the right option for \"why does the RGB rule fail in shade\" says colour and brightness are mixed into the same numbers.", [appear("e2")]),
        R("[[In a written answer, give the two rows: (255, 0, 0) passes R > 200, (120, 0, 0) fails, though both are red]]. Add that OpenCV loads BGR.", [appear("e3")]),
      ], { source: `${W} Part 1; Self-check S1` }),
  ]);

// ===== c02 · HSV =====
C("c02", "HSV: which colour, how vivid, how bright",
  "HSV = hue (which colour, an angle), saturation (how vivid), value (how bright). Lighting changes V; H stays. Mid-sem Q4: threshold H.",
  [
    S("c02-why", "why", "Two numbers that should be apart",
      st(box("which", "which colour?", 270, 200, { w: 300 }), box("bright", "how bright?", 730, 200, { w: 300 }),
        label("shadow", "a shadow touches only this", 730, 290, { tone: "look", hidden: true }), label("stays", "stays the same", 270, 290, { tone: "reason", hidden: true })),
      [
        R("What if a pixel kept ==which colour== in one number and how bright in another? Then a shadow would change only the brightness number.", [appear("shadow")]),
        R("A rule on the colour number would then work in sun and in shade. ++We would simply ignore the brightness number++. Let us build exactly that split for the red ball.", [appear("stays")]),
      ], { source: `${W} Part 1 (HSV)` }),
    S("c02-pic", "picture", "Picture it: a coloured bulb with a dimmer",
      st(box("bulb", "red bulb", 300, 220, { w: 220 }), box("dim", "dimmer: 100%", 700, 220, { w: 240 }),
        label("still", "still a red bulb", 300, 310, { tone: "reason", hidden: true })),
      [
        R("Think of a lamp with a red bulb and a dimmer switch. Turn the dimmer down and the room gets darker.", [set("dim", "dimmer: 47%")]),
        R("But the bulb is ==still red==. Its colour and its brightness are set by two different things. ++Turning one does not turn the other++. That is the split we want inside every pixel.", [appear("still")]),
      ], { source: `${W} Part 1; new analogy` }),
    S("c02-build1", "build", "The red ball as three new numbers",
      st(label("h1", "which colour", 380, 100), label("h2", "how vivid", 600, 100), label("h3", "how bright", 820, 100),
        label("sun", "sun (255, 0, 0)", 130, 220), label("shade", "shade (120, 0, 0)", 130, 360, H),
        chip("s1", "0°", 380, 220), chip("s2", "255", 600, 220), chip("s3", "255", 820, 220),
        chip("d1", "0°", 380, 360, H), chip("d2", "255", 600, 360, H), chip("d3", "120", 820, 360, H),
        code("max", "how bright = largest of R, G, B", 500, 500, H)),
      [
        R("Write the sunny pixel (255, 0, 0) as three new numbers. Which colour: red, at angle 0° on a colour wheel. How vivid: 255, fully vivid. How bright: 255.", [trace("s1", "s2", "s3")]),
        R("Now the shaded pixel (120, 0, 0). How bright is simply the largest of R, G, B, so it is 120.", [appear("shade", "d2", "d3", "max"), tone("look", "d3")]),
        R("And which colour? Still red, still 0°. ==Only the brightness number moved==, from 255 to 120. ++The colour number did not change at all++.", [appear("d1"), tone("reason", "s1", "d1")]),
      ], { source: `${W} Part 1 (HSV table)` }),
    S("c02-build2", "build", "Which colour is an angle",
      st(chip("red", "red 0°", 140, 200), chip("yel", "yellow 60°", 360, 200), chip("grn", "green 120°", 610, 200), chip("blu", "blue 240°", 860, 200),
        code("wheel", "a full turn = 360°", 500, 340), code("half", "one byte holds 0–255, so halve it", 500, 450, H)),
      [
        R("The colour number is an angle around a colour wheel. Red is at 0°, yellow at 60°, green at 120°, blue at 240°. A full turn is 360°, back to red.", [trace("red", "yel", "grn", "blu")]),
        R("But one byte only holds 0 to 255, and 360 does not fit. So the library ++halves the angle++: red 0, yellow 30, green 60, blue 120. ==The scale runs 0 to 179==.", [appear("half"), set("red", "red 0"), set("yel", "yellow 30"), set("grn", "green 60"), set("blu", "blue 120"), set("wheel", "stored range: 0 to 179")]),
      ], { source: `${W} Part 1 ("OpenCV H runs 0 to 179, not 0 to 360"); angles checked with cv2.cvtColor` }),
    S("c02-name", "name", "Name it: HSV",
      st(code("h", "H, hue: which colour (angle)", 500, 110), code("s", "S, saturation: how vivid (0 = grey)", 500, 220, H),
        code("v", "V, value: how bright (0 = black)", 500, 330, H), code("rule", "light changes V; H stays put", 500, 450, { tone: "reason", hidden: true })),
      [
        R("This split is the **HSV** colour space: hue, saturation, value. Hue (H) is which colour, the angle you just saw.", [appear("s", "v")]),
        R("Saturation (S) is how vivid: 0 is grey. Value (V) is how bright: 0 is black. ==When the light changes, mostly V changes while H stays put==. So HSV is the default for colour-based segmentation.", [appear("rule")], YR("rang pakadna ho to H dekho, V ko bhool jao.")),
      ], { source: `${W} Part 1 (HSV; key insight)` }),
    S("c02-check", "check", "Check: which channel?",
      st(chip("h", "H", 300, 300), chip("s", "S", 500, 300), chip("v", "V", 700, 300)),
      [R("Mid-sem Q4, 2 marks. The options are rebuilt; the key is the portal's.")],
      { check: {
        prompt: "You must detect a red object under changing lighting, after converting the image to HSV. Which channel do you threshold?",
        options: ["H (Hue)", "S (Saturation)", "V (Value)", "All three of R, G and B"],
        answer: 0,
        why: "Hue carries which colour the pixel is. When the light changes, mostly V changes while H stays put: the red ball has H = 0 in sun and in shade. So you threshold H and ignore V.",
        wrong: { 1: "S is how vivid the colour is. It does not name the colour: a pale red and a pale blue can share the same S.", 2: "V is brightness, the very thing the lighting changes. A V rule breaks in shade.", 3: "R, G and B all drop in shade. That is the problem we left RGB to avoid." },
      }, source: "Mid-sem Q4 (also Contest 1) · options rebuilt" }),
    S("c02-exam", "exam", "Exam line: HSV",
      st(code("e1", "H = which colour · S = vivid · V = bright", 500, 170), code("e2", "sun: H 0, V 255 · shade: H 0, V 120", 500, 290, H)),
      [
        R("Learn the three letters in order and what each means. Mid-sem Q4 asked which one to threshold.", [appear("e2")]),
        R("[[For any colour detection under changing light, answer: convert to HSV and threshold H]]. Give the red ball as proof: H 0 in both, V 255 versus 120."),
      ], { source: "Mid-sem Q4; Self-check S1" }),
  ]);

// ===== c03 · Colour rules that survive light =====
C("c03", "Colour rules that survive light: threshold H, OpenCV's 0–179",
  "Threshold H around the colour, ignore V (or bound it loosely); OpenCV H runs 0–179 (red 0, yellow 30, green 60, blue 120); convert with COLOR_BGR2HSV.",
  [
    S("c03-why", "why", "The rule must hold at dawn and at noon",
      st(box("dawn", "Dawn: dim", 270, 200, { w: 260 }), box("noon", "Noon: bright", 730, 200, { w: 260 }),
        code("same", "same rule for both?", 500, 360, { tone: "look" })),
      [
        R("A traffic camera must spot a green light at dawn and at midday. At dawn every pixel is dim; at noon every pixel is bright.", [tone("muted", "dawn")]),
        R("An RGB rule would need two different cutoffs. We want ==one rule that works at both times==, so we write it on the HSV numbers. ++The light changes V, so the rule must not depend on V++.", [mark("same")]),
      ], { source: `${W} Reflect R2; L2 revision quiz (green traffic light)` }),
    S("c03-build", "build", "One H rule, four pixels",
      tb("hsvRule", { reason: "rule: H near the colour; ignore V" }),
      [
        R("Red ball in sun: H 0, S 255, V 255. Rule \"H near 0\": yes.", [set(cell("red, sun", "H"), "0"), set(cell("red, sun", "S"), "255"), set(cell("red, sun", "V"), "255"), set(cell("red, sun", "rule?"), "YES")]),
        R("Red ball in shade: H 0, S 255, V 120. ==V changed, H did not==, so the rule still says yes.", [set(cell("red, shade", "H"), "0"), set(cell("red, shade", "S"), "255"), set(cell("red, shade", "V"), "120"), set(cell("red, shade", "rule?"), "YES"), tone("look", cell("red, shade", "V"))]),
        R("A green light at noon, RGB (0, 255, 0): H 60, V 255. At dawn, (0, 90, 0): H still 60, V 90. Rule \"H near 60\": yes, both times.", [set(cell("green, noon", "H"), "60"), set(cell("green, noon", "S"), "255"), set(cell("green, noon", "V"), "255"), set(cell("green, noon", "rule?"), "YES"), set(cell("green, dawn", "H"), "60"), set(cell("green, dawn", "S"), "255"), set(cell("green, dawn", "V"), "90"), set(cell("green, dawn", "rule?"), "YES")]),
        R("++One rule on H covers sun, shade, dawn and noon++. In practice you also keep S above a minimum, so greys are not caught.", [set("reason", "H decides; V only says how bright")]),
      ], { source: `${W} Part 1 (HSV table); R2; HSV values checked with cv2.cvtColor` }),
    S("c03-name", "name", "Name it: thresholding H in OpenCV",
      st(code("c1", "hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)", 500, 110), code("c2", "H: 0–179 (not 0–360)", 500, 230, H),
        code("c3", "red 0 · yellow 30 · green 60 · blue 120", 500, 340, H), code("c4", "blue sign: threshold H ≈ 120, ignore V", 500, 460, H)),
      [
        R("In code you convert with `cv2.cvtColor(img, cv2.COLOR_BGR2HSV)`. Note the BGR: that is how OpenCV loaded the image."),
        R("Then threshold H. Remember ==OpenCV's H runs 0 to 179==, the halved angle, so red is 0, yellow 30, green 60 and blue 120.", [appear("c2", "c3")]),
        R("Reflect R2: a blue sign must be found at dawn and at noon. ++Threshold H around blue and ignore V++, since dawn versus noon mainly changes V.", [appear("c4")], YR("OpenCV mein H 0 se 179 tak, 360 tak nahi.")),
      ], { source: `${W} "In code" lines; Reflect R2` }),
    S("c03-watch", "watchout", "Watch out: two silent bugs",
      st(code("t1", "red if hue < 20 (degrees) ✗", 500, 110, { tone: "trap" }), code("r1", "OpenCV: H < 10 ✓", 500, 210, { tone: "reason", hidden: true }),
        code("t2", "cv2.COLOR_RGB2HSV on imread ✗", 500, 350, { tone: "trap", hidden: true }), code("r2", "cv2.COLOR_BGR2HSV ✓", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Bug one: a rule written in degrees. \"Red is hue below 20°\" must become H < 10 in OpenCV. !!The code runs, but silently catches the wrong colours!!.", [appear("r1")]),
        R("Bug two: converting a BGR image as if it were RGB. Red and blue swap, so a red ball gets a blue hue. ++Always match the conversion to how the image was loaded++.", [appear("t2", "r2")]),
      ], { source: `${W} "In code" lines; L2 worksheet MCQ 11` }),
    S("c03-check", "check", "Check: the green traffic light",
      st(box("dawn", "dawn", 300, 300, { w: 180 }), box("noon", "midday", 700, 300, { w: 180 })),
      [R("From the L2 revision quiz, worded as the worksheet MCQ.")],
      { check: {
        prompt: "A colour-based detector must find green traffic lights at dawn and at midday. The worksheet's decision table maps 'colour detection that must survive lighting changes' to one specific approach. Which approach and which channel do you threshold?",
        options: ["Convert to LAB; threshold the a channel because it carries green-red information", "Convert to HSV; threshold the H channel because hue carries colour identity regardless of how bright the scene is", "Stay in BGR; threshold the G channel with a high value because green lights are always bright", "Convert to HSV; threshold the V channel because traffic lights are always brighter than the background"],
        answer: 1,
        why: "Dawn and midday differ mainly in brightness, which lives in V. The green light keeps the same hue, H about 60 on OpenCV's scale, at both times. So one H rule works all day while V is ignored.",
        wrong: { 0: "The a channel belongs to the LAB colour space, whose job is brightening without a colour shift. For colour detection under changing light the worksheet picks HSV and H.", 2: "G drops at dawn along with R and B, so a high fixed G cutoff fails in the morning.", 3: "V is exactly what changes between dawn and noon; it does not say 'green'." },
      }, source: "L2 worksheet MCQ 9 (asked in the L2 revision quiz)" }),
    S("c03-exam", "exam", "Exam line: the H rule",
      st(code("e1", "BGR → HSV → threshold H", 500, 170), code("e2", "H: 0–179 in OpenCV", 500, 290, H), code("e3", "ignore V (lighting)", 500, 410, H)),
      [
        R("Scenario MCQs change the object: a red ball, a blue sign, a green light, yellow labels under flickering lamps. The answer pattern stays the same.", [appear("e2")]),
        R("[[Write: convert BGR to HSV, threshold H around the colour on the 0–179 scale, ignore V because the light changes V]].", [appear("e3")]),
      ], { source: `${W} DECIDE row 1; L2 worksheet MCQs 9, 14` }),
  ]);

// ===== c04 · LAB =====
C("c04", "LAB: brightness alone in L",
  "LAB: L = all brightness, a = green↔red, b = blue↔yellow; enhance L only → no colour shift; perceptually uniform.",
  [
    S("c04-why", "why", "Brightening RGB changes the colour",
      st(chip("px", "(200, 120, 60)", 260, 150), chip("px2", "(255, 180, 120)", 740, 150, H),
        code("r1", "R ÷ G = 200 ÷ 120 = 1.67", 260, 300), code("r2", "R ÷ G = 255 ÷ 180 = 1.42", 740, 300, H),
        label("clip", "R hit the 255 ceiling", 740, 400, { tone: "trap", hidden: true })),
      [
        R("A photo is too dark, so we brighten it. Take one orange pixel, (200, 120, 60), and add 60 to every channel."),
        R("Red would be 260, but a byte stops at 255, so it gets cut. The new pixel is (255, 180, 120). The ratio of red to green fell from 1.67 to 1.42: ==the colour itself shifted==, paler and less orange.", [appear("px2", "r2", "clip"), arrow("px", "px2")]),
        R("Brightness in RGB is spread over all three channels. ++Unless they change in exact proportion, a tint appears++."),
      ], { source: `${W} Reflect R3; new example (numbers recomputed)` }),
    S("c04-pic", "picture", "Picture it: one brightness dial, two colour dials",
      st(box("l", "brightness dial", 500, 130, { w: 300 }), box("a", "green ↔ red dial", 300, 330, { w: 300 }), box("b", "blue ↔ yellow dial", 700, 330, { w: 300 }),
        label("hands", "hands off", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Imagine a mixing desk with three dials. ==One dial holds all the brightness==. The other two hold all the colour: one runs from green to red, the other from blue to yellow.", [mark("l")]),
        R("To brighten a photo you turn only the brightness dial. ++You never touch the colour dials++, so the colour cannot change.", [appear("hands"), tone("reason", "a", "b")]),
      ], { source: `${W} Part 1 (LAB)` }),
    S("c04-build", "build", "Convert, change one channel, convert back",
      st(code("in", "BGR image", 120, 120), chip("L", "L", 420, 120), chip("A", "a", 600, 120), chip("B", "b", 780, 120),
        chip("up", "brighten", 420, 300, H), code("out", "BGR image", 600, 470, H), label("same", "a, b untouched", 690, 200, { tone: "reason", hidden: true })),
      [
        R("Step 1: convert the image into the dial form. Every pixel becomes three numbers: L for brightness, a and b for colour.", [arrow("in", "L"), arrow("in", "A"), arrow("in", "B")]),
        R("Step 2: brighten or boost contrast on ==L only==.", [appear("up"), arrow("up", "L"), tone("look", "L")]),
        R("Step 3: convert back. The a and b numbers ++never changed++, so every pixel keeps its colour. Only its lightness moved: no strange colour cast.", [appear("out", "same"), tone("reason", "A", "B")]),
      ], { source: `${W} Part 1 (LAB three steps)` }),
    S("c04-name", "name", "Name it: LAB, perceptually uniform",
      st(code("n1", "L: lightness (all brightness)", 500, 100), code("n2", "a: green ↔ red · b: blue ↔ yellow", 500, 210),
        code("n3", "cv2.cvtColor(img, cv2.COLOR_BGR2LAB)", 500, 330, H), code("n4", "equal steps look equally different", 500, 450, H)),
      [
        R("This colour space is **LAB**, also written CIELAB: L for lightness, a and b for the two colour axes. ==L holds all the brightness; a and b hold all the colour==. In code: `cv2.COLOR_BGR2LAB`.", [appear("n3")]),
        R("LAB is also **perceptually uniform**: equal numeric steps look like equal changes to the eye. So distances in LAB match how different two colours look.", [appear("n4")], YR("roshni badhani ho to LAB ka L chhedo, a aur b ko nahi.")),
      ], { source: `${W} Part 1 (LAB; key terms)` }),
    S("c04-watch", "watchout", "Watch out: LAB is not for colour detection",
      st(code("t", "detect a colour → LAB a ✗", 500, 130, { tone: "trap" }), code("r", "detect a colour → HSV, H ✓", 500, 240, { tone: "reason", hidden: true }),
        code("t2", "brighten → R, G, B each ✗", 500, 380, { tone: "trap", hidden: true }), code("r2", "brighten → LAB, L only ✓", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Students mix up the two colour spaces. !!LAB is not the worksheet's tool for finding a colour!!. Colour detection under changing light is HSV and H.", [appear("r")]),
        R("And for brightening, do not enhance R, G and B one by one: they change by different amounts and the colour shifts. ++LAB's job is brightening or contrast without a colour shift++, on L only.", [appear("t2", "r2")]),
      ], { source: `${W} DECIDE rows 1–2; Self-check S2` }),
    S("c04-check", "check", "Check: perceptually uniform",
      st(code("q", "distance 10 in LAB", 500, 300)),
      [R("A worksheet MCQ on the LAB key term. CV means computer vision.")],
      { check: {
        prompt: "LAB is described as 'perceptually uniform.' What does this mean in practice for a CV engineer comparing two colours?",
        options: ["Equal numeric differences in LAB look like equal perceptual differences to the human eye, so a distance of 10 in LAB always looks the same regardless of which colours you compare", "Perceptually uniform means L, a, and b all have the same numeric range, making computations simpler", "Perceptually uniform means the colour space is invariant to camera white-balance settings", "Perceptually uniform means the a and b channels are always zero for achromatic (grey) pixels"],
        answer: 0,
        why: "Perceptually uniform means equal numeric steps look like equal changes to the eye. In RGB a step of 10 can look tiny for one colour and large for another; in LAB it looks about the same everywhere, so LAB distances suit colour comparison.",
        wrong: { 1: "Equal ranges would be a numeric convenience, not a statement about what the eye sees.", 2: "A white-balance change still changes a and b; LAB does not undo it.", 3: "Greys do sit near a = b = 0, but that is not what 'perceptually uniform' means." },
      }, source: "L2 worksheet MCQ 12" }),
    S("c04-exam", "exam", "Exam line: LAB",
      st(code("e1", "LAB: L = brightness, a, b = colour", 500, 170), code("e2", "enhance L only → no colour cast", 500, 290, H), code("e3", "RGB brightening → tint", 500, 410, { tone: "trap", hidden: true })),
      [
        R("Self-check S2 asks why contrast enhancement is done on L, not on R, G, B. Name what each channel holds.", [appear("e2")]),
        R("[[Answer: LAB isolates brightness in L and colour in a and b, so enhancing L boosts contrast with no colour shift; enhancing R, G, B changes all three and tints the image]].", [appear("e3")]),
      ], { source: `${W} Self-check S2; Reflect R3` }),
  ]);

// ===== c05 · Histogram =====
const barRows = (x = 700, y0 = 90, dy = 66) => VALS.flatMap((v, i) => [label(`lv${v}`, String(v), x - 180, y0 + i * dy), code(`bar${v}`, "0", x, y0 + i * dy, { w: 220 })]);
C("c05", "Histogram: counting intensities",
  "A histogram counts pixels per intensity (0–255). Narrow cluster = low contrast (no true black or white); wide spread = high contrast.",
  [
    S("c05-why", "why", "Why a foggy photo looks flat",
      st(patchEls(), code("q", "how much of 0–255 is used?", 700, 300, { tone: "look", hidden: true })),
      [
        R("Here is a 4 × 4 corner of a dark, foggy photo. Every number is somewhere between 100 and 130. On screen it looks ==flat and grey==.", [trace("p00", "p01", "p02", "p03")]),
        R("Nothing here is near 0 (black) or 255 (white). To describe the problem, we need a picture of all the values at once, not one pixel at a time. ++We need to count++.", [appear("q")]),
      ], { source: `${W} Part 2 (4×4 low-contrast patch)` }),
    S("c05-build", "build", "Count the patch into bars",
      st(patchEls(70, 140), barRows(),
        label("lo", "0–99: empty", 160, 520, { tone: "trap", hidden: true }), label("hi", "131–255: empty", 420, 520, { tone: "trap", hidden: true })),
      [
        R("Go row by row and drop each pixel into the bar for its value. Row 1 (110, 120, 105, 115) adds one to four bars.", [trace("p00", "p01", "p02", "p03"), ...VALS.map((v, i) => set(`bar${v}`, BAR(countUpTo(1)[i])))]),
        R("Row 2 (100, 130, 110, 120) adds four more.", [trace("p10", "p11", "p12", "p13"), ...VALS.map((v, i) => set(`bar${v}`, BAR(countUpTo(2)[i])))]),
        R("Rows 3 and 4 finish the count. Sixteen pixels: 100 twice, 105 twice, 110, 115 and 120 three times each, 125 once, 130 twice.", [trace("p20", "p21", "p22", "p23", "p30", "p31", "p32", "p33"), ...VALS.map((v, i) => set(`bar${v}`, BAR(countUpTo(4)[i])))]),
        R("All the bars sit between 100 and 130. ==Below 100: zero pixels. Above 130: zero pixels==. ++The image uses only 31 of the 256 levels++.", [appear("lo", "hi")]),
      ], { source: `${W} Part 2 (histogram worked example); counts recomputed` }),
    S("c05-name", "name", "Name it: histogram and contrast",
      st(code("n1", "histogram: pixels per intensity 0–255", 500, 110), code("n2", "narrow cluster → low contrast", 500, 230, H),
        code("n3", "spread over 0–255 → high contrast", 500, 340, H), code("n4", "cv2.calcHist([img],[0],None,[256],[0,256])", 500, 460, H)),
      [
        R("Those bars are a **histogram**: a count of how many pixels hold each intensity from 0 to 255.", [appear("n4")]),
        R("Contrast is how much of the 0–255 range an image actually uses. A well-lit, sharp photo spreads across the range. ==A narrow, tall cluster means low contrast==: no true black, no true white, so it looks flat grey. Widening the spread adds contrast.", [appear("n2", "n3")], YR("histogram patla = contrast kam. Phailao to contrast zyada.")),
      ], { source: `${W} Part 2 (key insight; In code)` }),
    S("c05-watch", "watchout", "Watch out: narrow does not mean overexposed",
      st(code("f", "fog: all pixels 140–180", 500, 120), code("t", "\"overexposed\" ✗", 500, 240, { tone: "trap", hidden: true }),
        code("r", "narrow band → washed out ✓", 500, 350, { tone: "reason", hidden: true }), code("e", "0–139 and 181–255 empty", 500, 460, H)),
      [
        R("Reflect R4: a foggy photo has every pixel between 140 and 180. Why does it look washed out? A tempting word is \"overexposed\". !!That is a different problem!!, where pixels pile up at 255.", [appear("t")]),
        R("The real reason: the histogram is a narrow band. ++The dark end, 0 to 139, and the bright end, 181 to 255, are both empty++. No true blacks or whites, so everything looks flat light grey.", [appear("r", "e")]),
      ], { source: `${W} Reflect R4; L2 worksheet MCQ 3` }),
    S("c05-exam", "exam", "Exam line: reading a histogram",
      st(code("e1", "narrow histogram = low contrast", 500, 180), code("e2", "both ends empty → flat grey", 500, 300, H)),
      [
        R("A histogram question gives a range of values and asks what the image looks like or what it means.", [appear("e2")]),
        R("[[Say: the histogram is a narrow cluster, so contrast is low; there are no true blacks or whites, so the image looks flat grey or washed out]]."),
      ], { source: `${W} Part 2; Reflect R4` }),
  ]);

// ===== c06 · Histogram equalization =====
C("c06", "Histogram equalization: stretch to 0–255",
  "Equalization remaps intensities by the cumulative count so the darkest go toward 0 and the brightest toward 255; one global mapping. cv2.equalizeHist takes one channel.",
  [
    S("c06-why", "why", "Use the empty ends",
      st(code("used", "used: 140 → 180", 500, 150), code("empty", "unused: 0–139 and 181–255", 500, 260, { tone: "trap" }),
        code("goal", "goal: spread over 0 → 255", 500, 400, { tone: "reason", hidden: true })),
      [
        R("The fog photo uses only 41 of 256 levels. Most of the range is ==wasted==: nothing is dark, nothing is bright.", [mark("empty")]),
        R("What if we moved the values apart, so the darkest pixel became near-black and the brightest near-white, keeping their order? ++Small differences in the fog would become large ones++, and detail would appear.", [appear("goal")]),
      ], { source: `${W} Part 2 (histogram equalization)` }),
    S("c06-pic", "picture", "Picture it: rescaling class marks",
      st(code("raw", "marks: 41 to 52 out of 100", 500, 150), code("new", "rescaled: 0 to 100", 500, 300, H),
        label("order", "same order, wider gaps", 500, 400, { tone: "reason", hidden: true })),
      [
        R("A teacher's test was too hard: every mark sits between 41 and 52. You cannot tell students apart at a glance.", []),
        R("So the teacher rescales: the lowest mark becomes 0, the highest 100, and everyone in between is spread out ==in the same order==. ++Nobody overtakes anybody, but the gaps get wider++.", [appear("new", "order")]),
      ], { source: `${W} Part 2; new analogy` }),
    S("c06-build", "build", "Stretch the fog band",
      st(code("in", "140 ··· 160 ··· 180", 500, 120), code("out", "0 ······················ 255", 500, 300, H),
        label("dark", "140 → near 0", 220, 410, { hidden: true }), label("bright", "180 → near 255", 780, 410, { hidden: true }),
        code("how", "in between: by how many pixels are darker", 500, 520, H)),
      [
        R("Start with the fog band, 140 to 180. The darkest value, 140, is pushed ==toward 0==.", [appear("dark")]),
        R("The brightest, 180, is pushed toward 255. The band now fills the whole range.", [appear("out", "bright"), arrow("in", "out")]),
        R("Each value in between moves by ++how many pixels are darker than it++, a running count. Crowded values get more room. Self-check S3 is the same with a band of 90 to 120: 90 goes toward 0, 120 toward 255.", [appear("how")]),
      ], { source: `${W} Part 2 (worked example); Self-check S3` }),
    S("c06-name", "name", "Name it: histogram equalization",
      st(code("n1", "darkest → 0 · brightest → 255", 500, 110), code("n2", "in between: by cumulative count", 500, 220, H),
        code("n3", "ONE mapping for the whole image", 500, 330, { tone: "look", hidden: true }), code("n4", "cv2.equalizeHist(gray)  # 1 channel", 500, 450, H)),
      [
        R("This is **histogram equalization**: remap each intensity so the histogram spreads across the full range, using the cumulative pixel count.", [appear("n2")]),
        R("Note two things. It is ==global==: one mapping, built from the whole image, for every pixel. And in OpenCV, `cv2.equalizeHist(gray)` takes a ++single-channel grayscale image only++.", [appear("n3", "n4")], YR("equalization = ek hi niyam poori photo par.")),
      ], { source: `${W} Part 2 (key insight; In code)` }),
    S("c06-check", "check", "Check: the 140–180 photo",
      st(code("q", "all pixels: 140–180", 500, 300)),
      [R("From the L2–3 revision quiz, worded as the worksheet MCQ.")],
      { check: {
        prompt: "A low-contrast foggy photo has all pixels between 140 and 180. A student applies global histogram equalization. Which output is closest to what the worksheet says will happen?",
        options: ["All pixels are mapped to 160, the midpoint, because equalization normalises to the mean", "The histogram is shifted left by 140 so values run 0 to 40, preserving relative differences", "Equalization fails entirely because the range 140 to 180 does not include 0 or 255", "The cluster is stretched so the darkest pixels (140) map near 0 and the brightest (180) map near 255, using the cumulative pixel count"],
        answer: 3,
        why: "Equalization pushes the darkest values toward 0 and the brightest toward 255, spacing the ones in between by the cumulative pixel count. The 40-level band is stretched over the full range, so the photo gains contrast.",
        wrong: { 0: "Mapping every pixel to one value would erase all contrast, the opposite of equalization.", 1: "A shift keeps the band 40 levels wide; equalization widens it to the full 0–255.", 2: "A narrow band is exactly the case equalization is built for." },
      }, source: "L2 worksheet MCQ 10 (asked in the L2–3 revision quiz)" }),
    S("c06-exam", "exam", "Exam line: equalization",
      st(code("e1", "stretch to 0–255 via cumulative count", 500, 180), code("e2", "global: one mapping", 500, 300, H)),
      [
        R("The revision quiz answer was \"the range is stretched toward 0–255\" by the cumulative count. The next concept turns that count into numbers you can compute.", [appear("e2")]),
        R("[[Write: darkest toward 0, brightest toward 255, in-between values stretched by the cumulative count; one global mapping for the whole image]]."),
      ], { source: "Portal: L2–3 revision quiz; Self-check S3" }),
  ]);

// ===== c07 · CDF by hand =====
const NEW = { 100: 0, 105: 36, 110: 91, 115: 146, 120: 200, 125: 219, 130: 255 };
const CNT = { 100: 2, 105: 2, 110: 3, 115: 3, 120: 3, 125: 1, 130: 2 };
const CUM = { 100: 2, 105: 4, 110: 7, 115: 10, 120: 13, 125: 14, 130: 16 };
C("c07", "Equalization by hand: the CDF formula",
  "new = round((CDF(v) − CDF_min) ÷ (N − CDF_min) × 255). On the 4×4 patch: 100→0, 105→36, 110→91, 115→146, 120→200, 125→219, 130→255.",
  [
    S("c07-why", "why", "How far does each value move?",
      st(code("a", "100 → 0 and 130 → 255: clear", 500, 170), code("b", "105, 110, … 125 → ?", 500, 290, { tone: "look" })),
      [
        R("We know the two ends: on the 4 × 4 patch, 100 goes to 0 and 130 goes to 255. But where do 105, 110, 115, 120 and 125 go?", [mark("b")]),
        R("The rule is \"by how many pixels are darker\". Let us turn that into a number for every value, using the histogram we counted. ++It is one table with three columns++, filled cell by cell."),
      ], { source: `${W} Part 2; new numbers on the worksheet's patch` }),
    S("c07-build1", "build", "Counts, running total, new value",
      tb("cdf", { reason: "N = 16 pixels" }),
      [
        R("Column 1 is the histogram: 2, 2, 3, 3, 3, 1, 2 pixels. They add up to N = 16.", VALS.map((v) => set(cell(String(v), "count"), String(CNT[v])))),
        R("Column 2 is the ==running total==: pixels at this value or darker. 2, then 2 + 2 = 4, then 7, 10, 13, 14, and finally 16.", VALS.map((v) => set(cell(String(v), "running total"), String(CUM[v])))),
        R("The formula: new = (running total − 2) ÷ (16 − 2) × 255, rounded. The 2 is the darkest value's total, so the darkest lands on 0.", [set("reason", "new = (total − 2) ÷ 14 × 255, rounded")]),
        R("Fill column 3: 0, 36, 91, 146, 200, 219, 255. ++The narrow band 100–130 now covers 0–255++. These match OpenCV's own result.", VALS.map((v) => set(cell(String(v), "new value"), String(NEW[v])))),
      ], { source: `${W} Part 2 patch; mapping checked with cv2.equalizeHist` }),
    S("c07-build2", "build", "One value, step by step: 110",
      st(code("f", "new = (total − min) ÷ (N − min) × 255", 500, 80), code("s1", "total at 110 = 2 + 2 + 3 = 7", 500, 190, H),
        code("s2", "(7 − 2) ÷ (16 − 2) = 5 ÷ 14 = 0.357", 500, 300, H), code("s3", "0.357 × 255 = 91.07 → 91", 500, 410, { tone: "reason", hidden: true }),
        text("why", "share 5 ÷ 14 ≈ 36% → 36% of the way up", 500, 510, { w: 600, hidden: true })),
      [
        R("Do 110 alone, like a written answer. Formula first. \"total\" is the running total at the value; \"min\" is the running total at the darkest value; N is the pixel count."),
        R("The running total at 110 is 2 + 2 + 3 = ==7==.", [appear("s1")]),
        R("Subtract the darkest's total and divide: (7 − 2) ÷ (16 − 2) = 5 ÷ 14 = 0.357.", [appear("s2")]),
        R("Scale to the range: 0.357 × 255 = 91.07, which rounds to 91. ++The share 5 ÷ 14, about 36%, sends 110 about 36% of the way up the range++.", [appear("s3", "why")]),
      ], { source: `${W} Part 2; new numbers` }),
    S("c07-name", "name", "Name it: CDF",
      st(code("n1", "CDF(v) = pixels with value ≤ v", 500, 130), code("n2", "new = round((CDF − CDF_min) ÷ (N − CDF_min) × 255)", 500, 270, { w: 960 }),
        code("n3", "checked: cv2.equalizeHist gives the same", 500, 410, H)),
      [
        R("The running total has a name: the **CDF**, cumulative distribution function. CDF(v) is the number of pixels with value v or darker.", [appear("n3")]),
        R("So the equalization mapping is ==new = round((CDF(v) − CDF_min) ÷ (N − CDF_min) × 255)==. The worksheet only asks for the words, but this formula lets you check any value.", [], YR("CDF = ab tak ke kitne pixel. Wahi batata hai kitna upar jaana hai.")),
      ], { source: `${W} Part 2 ("using the cumulative pixel count"); standard formula used by cv2.equalizeHist` }),
    S("c07-check", "check", "Check: where does 115 go?",
      st(code("c", "counts: 2, 2, 3, 3, 3, 1, 2", 500, 230), code("n", "N = 16 · CDF_min = 2", 500, 350)),
      [R("Same patch. Use the CDF formula with N = 16 and CDF_min = 2. Type a whole number.")],
      { check: {
        prompt: "The 4×4 patch has counts 100 → 2, 105 → 2, 110 → 3, 115 → 3, 120 → 3, 125 → 1, 130 → 2 (N = 16). With new = round((CDF(v) − 2) ÷ 14 × 255), what does 115 become?",
        answer: "146",
        why: "CDF(115) = 2 + 2 + 3 + 3 = 10. Then (10 − 2) ÷ 14 = 0.571, and 0.571 × 255 = 145.7, which rounds to 146. OpenCV's equalizeHist gives 146 for this pixel too.",
        wrong: { "145": "145 cuts 145.7 down instead of rounding it to the nearest whole number.", "182": "182 uses (10 ÷ 14) × 255: it forgets to subtract CDF_min = 2 first.", "159": "159 is 10 ÷ 16 × 255: it skips the CDF_min correction in both places." },
      }, source: "L2 worksheet Part 2 patch (new numbers)" }),
    S("c07-exam", "exam", "Exam line: the equalization numerical",
      st(code("e1", "count → CDF → formula → round", 500, 170), code("e2", "100→0 · 110→91 · 130→255", 500, 290, H)),
      [
        R("If a numerical appears, lay it out as a three-column table: count, CDF, new value. Then show one value worked in full.", [appear("e2")]),
        R("[[Write the formula, label CDF, CDF_min and N, then substitute; the darkest value always maps to 0 and the brightest to 255]]."),
      ], { source: `${W} Part 2; new numbers` }),
  ]);

// ===== c08 · Global fails =====
C("c08", "Why one global mapping fails under uneven light",
  "Global equalization over-brightens shadows, blows out highlights and amplifies noise under uneven lighting, because one mapping is driven by the dominant region.",
  [
    S("c08-why", "why", "Half sky, half ground",
      st(box("sky", "bright sky: 180–255", 500, 150, { w: 520 }), box("gnd", "dark ground: 20–60", 500, 330, { w: 520, tone: "muted" }),
        code("one", "one rule for both?", 500, 490, { tone: "look", hidden: true })),
      [
        R("A photo is half bright sky and half dark ground, with a person standing in the dark part. Most pixels are sky.", [mark("sky")]),
        R("Equalization builds ==one mapping from the whole image== and applies it everywhere. ++The same rule must serve a bright sky and a dark corner++. Let us see what that does.", [appear("one")]),
      ], { source: `${W} Reflect R5; Self-check S4` }),
    S("c08-build", "build", "The sky decides the mapping",
      st(code("cdf", "running total: mostly sky pixels", 500, 90), code("few", "ground: few pixels, 20 → 60", 500, 200, H),
        code("str", "stretched over a wide output range", 500, 310, H), code("noise", "noise 2 levels apart → far apart", 500, 420, { tone: "trap", hidden: true }),
        label("grain", "grainy, noisy person", 500, 520, { tone: "trap", hidden: true })),
      [
        R("The running count is ==dominated by the many sky pixels==, so the mapping is built mostly for the sky."),
        R("The few dark ground pixels, 20 to 60, get stretched over a wide range of output values.", [appear("few", "str")]),
        R("Sensor noise in the dark makes neighbours differ by a level or two. After stretching, those tiny differences become big ones. ++Noise is amplified into visible grain++, and shadows are over-brightened while bright highlights get blown out.", [appear("noise", "grain")]),
      ], { source: `${W} Part 2 (key insight); Reflect R5` }),
    S("c08-name", "name", "Name it: the three failures",
      st(code("f1", "over-brightens shadows", 500, 130), code("f2", "blows out highlights", 500, 240), code("f3", "amplifies noise", 500, 350),
        code("fix", "need: local + limited", 500, 480, { tone: "reason", hidden: true })),
      [
        R("The worksheet names three failures of global equalization under uneven lighting: it ==over-brightens shadows, blows out highlights, and amplifies noise==. One cause: it treats a dark corner and a bright sky with the same single rule."),
        R("So we need two fixes. Work ++locally++, so each region gets its own rule. And ++limit++ how hard any region is stretched. The next two concepts build exactly those.", [appear("fix")], YR("ek niyam sab par = andhere mein noise, ujaale mein blow-out.")),
      ], { source: `${W} Part 2 (key insight)` }),
    S("c08-watch", "watchout", "Watch out: when global is fine",
      st(code("ok", "even light, low contrast → global ✓", 500, 160, { tone: "reason" }), code("bad", "uneven light → global ✗", 500, 290, { tone: "trap" }),
        code("nf", "\"the two halves are done separately\" ✗", 500, 420, { tone: "trap", hidden: true })),
      [
        R("Global equalization is not useless. When the lighting is even and the image is just low in contrast, ==one mapping is enough==. That is a row of the worksheet's decision table."),
        R("The trap option says the sky and the person are enhanced independently because their values do not overlap. !!No: global equalization never splits the image!!. That separate treatment is the fix you are about to meet.", [appear("nf")]),
      ], { source: `${W} DECIDE row 3; L2 worksheet MCQ 4` }),
    S("c08-check", "check", "Check: sky and person",
      st(box("sky", "sky 180–255", 500, 220, { w: 300 }), box("p", "person 20–60", 500, 380, { w: 300, tone: "muted" })),
      [R("A worksheet MCQ on the failure of one global mapping.")],
      { check: {
        prompt: "Global histogram equalization is applied to a surveillance image: half is bright sky (values 180 to 255), half is a dark foreground person (values 20 to 60). What failure mode does the worksheet predict, and why?",
        options: ["The person becomes invisible because equalization maps all dark pixels to the same output value", "The sky becomes perfectly uniform grey because equalization averages all pixel values globally", "The global mapping is pulled by the dominant sky pixels; the few dark foreground pixels are over-stretched, amplifying noise and making the person look grainy", "Equalization works correctly here; the two regions are enhanced independently because their histograms do not overlap"],
        answer: 2,
        why: "One mapping is built from the whole image, and the sky pixels dominate the cumulative count. The dark range is stretched hard, so small noise differences between neighbouring dark pixels become visible grain on the person.",
        wrong: { 0: "Equalization pulls dark values apart; the trouble is that it pulls them too far, not that it merges them.", 1: "Equalization remaps values; it does not average pixels together, so the sky keeps its detail.", 3: "Global equalization never treats regions separately. That local treatment is the fix, not what happens here." },
      }, source: "L2 worksheet MCQ 4" }),
    S("c08-exam", "exam", "Exam line: why global fails",
      st(code("e1", "one mapping, dominated by the sky", 500, 180), code("e2", "dark region over-stretched → grain", 500, 300, H)),
      [
        R("Self-check S4 and Reflect R5 ask why global equalization fails on a half-sky, half-ground photo.", [appear("e2")]),
        R("[[Answer: one global mapping treats the dark ground and bright sky with the same rule, so it over-brightens shadows, blows out highlights and amplifies noise in the dark region]]."),
      ], { source: `${W} Self-check S4; Reflect R5` }),
  ]);

// ===== c09 · Tiles =====
const tiles = () => [
  box("t1", "sky", 330, 160, { w: 240 }), box("t2", "sky", 670, 160, { w: 240 }),
  box("t3", "sky + roof", 330, 320, { w: 240 }), box("t4", "dark ground", 670, 320, { w: 240, tone: "muted" }),
];
C("c09", "Idea 1: equalize tile by tile",
  "Adaptive (local) equalization: split the image into tiles and equalize each tile from its own pixel range, so a dark corner is not ruled by the bright sky.",
  [
    S("c09-why", "why", "Give each region its own rule",
      st(tiles(), label("q", "one rule for all four?", 500, 450, { tone: "trap" })),
      [
        R("Cut the same photo into a grid of four squares. Three are mostly sky; one is the dark ground with the person.", [tone("look", "t4")]),
        R("With one global rule, the sky squares decide how the dark square is stretched. What if ==every square got its own mapping==, built only from its own pixels? ++A dark corner would then be judged by dark-corner standards++."),
      ], { source: `${W} Part 2 (CLAHE idea 1)` }),
    S("c09-pic", "picture", "Picture it: each class with its own teacher",
      st(box("c1", "Class A marks: 70–95", 300, 220, { w: 340 }), box("c2", "Class B marks: 20–45", 700, 220, { w: 340 }),
        label("own", "each rescaled on its own", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Back to the marks. Two classes took very different tests: class A scored 70 to 95, class B scored 20 to 45. One rescaling rule for both would squash one class.", []),
        R("So ==each teacher rescales their own class==. Class B's top student now looks like a top student. ++Local rules, local fairness++.", [appear("own")]),
      ], { source: `${W} Part 2; new analogy` }),
    S("c09-build", "build", "Four squares, four mappings",
      st(tiles(), label("m1", "own map", 330, 230, H), label("m2", "own map", 670, 230, H), label("m3", "own map", 330, 390, H), label("m4", "own map: 20–60 → 0–255", 670, 390, { tone: "reason", hidden: true }),
        code("seam", "edges blended so no seams show", 500, 500, H)),
      [
        R("Each square builds its own histogram and its own running count, just as you did for the 4 × 4 patch.", [appear("m1", "m2", "m3")]),
        R("The dark square is equalized ==from its own range, 20 to 60==. The person gains contrast without the sky dictating the stretch.", [appear("m4"), tone("reason", "t4")]),
        R("The sky squares are equalized from sky values, so they are not blown out. ++At the borders, neighbouring mappings are blended++, so no hard seams appear.", [appear("seam")]),
      ], { source: `${W} Part 2 (adaptive, local)` }),
    S("c09-name", "name", "Name it: tile, adaptive",
      st(code("n1", "tile: one small square of the grid", 500, 150), code("n2", "adaptive = each tile equalized locally", 500, 280, H),
        code("n3", "fixes: global over-brightening", 500, 410, { tone: "reason", hidden: true })),
      [
        R("Each small square is a **tile**. Equalizing every tile from its own pixels is called **adaptive** equalization: the rule adapts to each region.", [appear("n2")]),
        R("This is the first of two ideas. It fixes ==global over-brightening under uneven light==: a dark corner is enhanced from its own pixel range, not from the bright sky across the image.", [appear("n3")], YR("adaptive = har tukde ka apna niyam.")),
      ], { source: `${W} Part 2; Self-check S5 (idea 1)` }),
    S("c09-watch", "watchout", "Watch out: local stretch can boost noise too",
      st(code("t", "flat, dark tile: 40–44", 500, 150), code("u", "stretched to 0–255 → noise blown up", 500, 280, { tone: "trap", hidden: true }),
        code("r", "next: limit the stretch", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Tiles solve the sky problem but create a new risk. Imagine a nearly flat dark tile, values 40 to 44, mostly sensor noise.", []),
        R("Equalizing it alone stretches 40–44 over 0–255. !!The noise is blown up even more than before!!. ++So the second idea limits how hard any tile can be stretched++.", [appear("u", "r")]),
      ], { source: `${W} Part 2 (why the clip limit is needed)` }),
    S("c09-exam", "exam", "Exam line: idea 1",
      st(code("e1", "tiles → local equalization", 500, 180), code("e2", "solves: over-brightening (uneven light)", 500, 300, H)),
      [
        R("Self-check S5 asks for both ideas and the problem each solves. This is the first.", [appear("e2")]),
        R("[[Idea 1, adaptive: split the image into tiles and equalize each on its own; this solves global over-brightening under uneven lighting]]. Then add idea 2, which you meet next."),
      ], { source: `${W} Self-check S5` }),
  ]);

// ===== c10 · Clip =====
const clipBars = () => [1, 8, 2, 1].flatMap((n, i) => [label(`bl${i}`, `bin ${i + 1}`, 180, 120 + i * 90), code(`cb${i}`, BAR(n), 480, 120 + i * 90, { w: 340 })]);
C("c10", "Idea 2: clip the peaks; CLAHE",
  "Contrast limited: clip each tile's histogram at clipLimit and spread the excess before equalizing, so noise spikes are not amplified. CLAHE = tiles + clip, on L.",
  [
    S("c10-why", "why", "Noise shows up as a tall spike",
      st(clipBars(), label("spike", "tall spike", 800, 210, { tone: "trap", hidden: true })),
      [
        R("Here is one tile's histogram with four bins (new example). Bin 2 has 8 pixels; the others have 1, 2 and 1. A flat, noisy patch looks just like this: ==one tall spike==.", [appear("spike"), tone("trap", "cb1")]),
        R("Equalization gives each value room in proportion to its count. ++A tall spike grabs a huge share of the output range++, so tiny differences inside it are stretched into strong contrast: noise amplified."),
      ], { source: `${W} Part 2 (contrast limited); new example` }),
    S("c10-build", "build", "Clip at 4, spread the excess",
      st(clipBars(), code("cap", "cap = 4", 830, 120, { w: 320, tone: "look", hidden: true }), code("ex", "excess 8 − 4 = 4", 830, 230, { w: 320, hidden: true }),
        code("sp", "+1 to each bin", 830, 340, { w: 320, hidden: true }), code("tot", "total still 12", 830, 450, { w: 320, tone: "reason", hidden: true })),
      [
        R("Set a cap of 4 pixels per bin.", [appear("cap")]),
        R("Bin 2 has 8, so ==cut it down to 4==. The 4 pixels cut off are the excess.", [set("cb1", BAR(4)), appear("ex")]),
        R("Spread the excess evenly over all four bins: 4 ÷ 4 = +1 each. The bins become 2, 5, 3, 2.", [appear("sp"), set("cb0", BAR(2)), set("cb1", BAR(5)), set("cb2", BAR(3)), set("cb3", BAR(2))]),
        R("Still 12 pixels in total, but the spike is now much lower. ++Equalizing this clipped histogram stretches far less++, so the noise is not blown up.", [appear("tot"), tone("reason", "cb1")]),
      ], { source: `${W} Part 2 (clip the histogram peaks); new example, arithmetic recomputed` }),
    S("c10-name", "name", "Name it: clipLimit and CLAHE",
      st(code("n1", "clipLimit: the cap on each bin", 500, 100), code("n2", "C L A H E", 500, 210, H),
        code("n3", "Contrast Limited · Adaptive", 500, 320, H), code("n4", "Histogram Equalization", 500, 420, H),
        code("n5", "= tiles + clip, run on L", 500, 520, { tone: "reason", hidden: true })),
      [
        R("The cap is the **clipLimit**. Clipping each tile's histogram peaks at clipLimit, before equalizing, stops noise being amplified."),
        R("Put idea 1 and idea 2 together and you get **CLAHE**: Contrast Limited Adaptive Histogram Equalization. ==Adaptive is the tiles; contrast limited is the clip==.", [appear("n2", "n3", "n4")]),
        R("It is applied to the L channel, so colour is preserved. ++It is the low-light and medical-imaging workhorse++.", [appear("n5")], YR("CLAHE = tukdon mein equalize + peaks ko clip.")),
      ], { source: `${W} Part 2 (CLAHE key insight)` }),
    S("c10-watch", "watchout", "Watch out: wrong descriptions of CLAHE",
      st(code("t1", "\"global, with a clip\" ✗", 500, 110, { tone: "trap" }), code("t2", "\"on R, G, B at once\" ✗", 500, 220, { tone: "trap" }),
        code("t3", "\"a bigger blur kernel\" ✗", 500, 330, { tone: "trap" }), code("r", "local tiles + clipped peaks, on L ✓", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Wrong options describe CLAHE as global with a clip, as running on all three RGB channels, or as using some kernel. !!CLAHE is not global, not on R, G, B, and not a blur!!."),
        R("The right description always has both halves: ==each tile equalized locally== and ++peaks clipped before equalizing++, run on L.", [appear("r")]),
      ], { source: "L2 worksheet MCQ 5" }),
    S("c10-check", "check", "Check: the two ideas",
      st(code("i1", "idea 1: ?", 500, 240), code("i2", "idea 2: ?", 500, 350)),
      [R("A worksheet MCQ, the same as Self-check S5.")],
      { check: {
        prompt: "CLAHE differs from global histogram equalization in two specific ways. Which statement correctly names both differences and what problem each solves?",
        options: ["CLAHE uses a larger kernel size (solving blur) and applies equalization to all three RGB channels simultaneously (solving colour shift)", "CLAHE equalizes globally but with a clip limit (solving over-brightening) and applies only to grayscale images (solving colour shift)", "CLAHE uses adaptive kernel sizes (solving edge blur) and normalises the histogram to unit area (solving noise amplification)", "CLAHE equalizes each tile locally (solving uneven lighting over-brightening) and clips histogram peaks before equalizing (solving noise amplification)"],
        answer: 3,
        why: "Adaptive means each tile is equalized from its own pixels, so a dark corner is not over-stretched because of a bright sky. Contrast limited means each tile's histogram peaks are clipped at clipLimit first, so noise spikes are not amplified.",
        wrong: { 0: "CLAHE has no blur kernel, and running it on R, G and B separately would shift colours.", 1: "CLAHE is local, not global; the tiles are the whole point.", 2: "Neither idea is about edge blur or unit area. The two ideas are tiles and clipping." },
      }, source: "L2 worksheet MCQ 5" }),
    S("c10-exam", "exam", "Exam line: CLAHE's two ideas",
      st(code("e1", "adaptive: tiles → no over-brightening", 500, 180), code("e2", "limited: clip → no noise blow-up", 500, 300, H)),
      [
        R("S5 is a likely written question. Spell out the full form first, then give each idea with the problem it solves.", [appear("e2")]),
        R("[[CLAHE = local equalization per tile (no global over-brightening) + clip limit (no noise amplification), applied to the L channel so colour is preserved]]."),
      ], { source: `${W} Self-check S5; key insight` }),
  ]);

// ===== c11 · Knobs =====
C("c11", "The knobs: clipLimit and tileGridSize",
  "clipLimit higher = more contrast, more noise risk (Mid-sem Q17); tileGridSize: smaller tiles = more local enhancement.",
  [
    S("c11-why", "why", "Two knobs to turn",
      st(code("k1", "cv2.createCLAHE(clipLimit=2.0,", 500, 200), code("k2", "tiles: an (8,8) grid", 500, 280),
        label("q1", "how high a cap?", 300, 400, { tone: "look" }), label("q2", "how big a tile?", 700, 400, { tone: "look" })),
      [
        R("In OpenCV you create the tool with two settings. One is the cap from idea 2; the other sets the tiles from idea 1.", [mark("k1")]),
        R("The paper asks what happens when you turn each one. ==Each knob is a trade-off==. ++Turning it up buys something and costs something++."),
      ], { source: `${W} Part 2 (knobs; In code)` }),
    S("c11-build1", "build", "Raise the cap from 2 to 8",
      st(code("lo", "clipLimit 2: peaks cut low", 500, 110), code("lo2", "mild contrast, noise kept down", 500, 210, { tone: "reason" }),
        code("hi", "clipLimit 8: taller peaks allowed", 500, 350, H), code("hi2", "more contrast, more noise", 500, 450, { tone: "trap", hidden: true })),
      [
        R("At clipLimit 2.0, histogram peaks are cut low before equalizing. Each tile gets a mild, safe enhancement.", []),
        R("Raise it to 8. Now ==taller peaks get through== before clipping, so each tile is stretched more: more contrast.", [appear("hi")]),
        R("But tall peaks are often noise. ++Letting them through means the noise is amplified more++. Higher clipLimit: more contrast, more risk of noise. Lower: milder but safer.", [appear("hi2")]),
      ], { source: `${W} Reflect R6; key terms` }),
    S("c11-build2", "build", "Make the tiles smaller",
      st(code("b", "bigger tiles: many pixels each", 500, 120), code("b2", "closer to one global mapping", 500, 220, { tone: "muted" }),
        code("s", "smaller tiles: fewer, nearer pixels", 500, 360, H), code("s2", "more local enhancement", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Bigger tiles cover more of the image, so each mapping is built from many pixels. Make a tile as big as the image and you are back to one global mapping.", []),
        R("Smaller tiles cover less. Each region is equalized from ==its own nearby pixels==, so contrast follows the local lighting closely.", [appear("s")]),
        R("The worksheet's rule: ++smaller tiles = more local enhancement++. With fewer pixels per tile, each mapping is also more sensitive to what is in that small patch.", [appear("s2")]),
      ], { source: `${W} Reflect R7; key terms` }),
    S("c11-name", "name", "Name it: tileGridSize",
      st(code("n1", "clipLimit ↑ → more contrast + more noise", 500, 160), code("n2", "tileGridSize: smaller tiles → more local", 500, 290),
        code("n3", "default: clipLimit=2.0, tileGridSize=(8,8)", 500, 420, H)),
      [
        R("The tile knob is **tileGridSize**: it sets how local the enhancement is. ==Smaller tiles mean more local enhancement==."),
        R("Together with clipLimit, that is the whole control panel. The worksheet's standard setting is clipLimit 2.0 with an 8 × 8 grid.", [appear("n3")], YR("clipLimit upar = contrast bhi, noise bhi.")),
      ], { source: `${W} key terms; "In code" lines` }),
    S("c11-watch", "watchout", "Watch out: higher is not safer",
      st(code("t", "\"higher clipLimit = less noise\" ✗", 500, 130, { tone: "trap" }), code("t2", "\"clipLimit changes the tile size\" ✗", 500, 250, { tone: "trap" }),
        code("r", "clipLimit ↔ peaks · tileGridSize ↔ tiles", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Two near misses. !!A higher clipLimit does not reduce noise!!; it lets more of it through. Lowering clipLimit is what makes the result milder and safer."),
        R("And clipLimit has nothing to do with tile size. ++Each knob controls one idea++: clipLimit the peak cap, tileGridSize the tiles.", [appear("r")]),
      ], { source: "Mid-sem Q17; L2 worksheet MCQs 8, 13" }),
    S("c11-check", "check", "Check: raising clipLimit",
      st(code("k", "clipLimit: 2.0 → 8.0", 500, 300)),
      [R("Mid-sem Q17, 4 marks. Options rebuilt; the key is the portal's.")],
      { check: {
        prompt: "In CLAHE, what happens when you raise clipLimit (for example from 2.0 to 8.0)?",
        options: ["More contrast, but more noise amplification", "Less contrast and less noise", "The tiles get smaller, so the enhancement becomes more local", "Nothing changes except the number of histogram bins"],
        answer: 0,
        why: "clipLimit caps the histogram peaks before each tile is equalized. A higher cap lets taller peaks through, so each tile is stretched more and gets more contrast; but tall peaks are often noise, so the noise is amplified more too.",
        wrong: { 1: "That is what lowering clipLimit does: a milder, safer enhancement.", 2: "Tile size is the other knob, tileGridSize. clipLimit does not change the tiles.", 3: "The number of bins is not a CLAHE knob. clipLimit changes how hard each tile is stretched." },
      }, source: "Mid-sem Q17 (also Contest 1 and the L2–3 revision quiz) · options rebuilt" }),
    S("c11-exam", "exam", "Exam line: the knobs",
      st(code("e1", "clipLimit ↑: more contrast, more noise", 500, 180), code("e2", "tileGridSize: smaller → more local", 500, 300, H)),
      [
        R("Mid-sem Q17 and the revision quiz both asked about raising clipLimit, from 2 to 8.", [appear("e2")]),
        R("[[Answer: a higher clipLimit lets taller peaks through, giving more contrast but more noise amplification; smaller tiles make the enhancement more local]]. Lower clipLimit is the safe choice."),
      ], { source: "Mid-sem Q17; Reflect R6, R7" }),
  ]);

// ===== c12 · Pipeline in code =====
C("c12", "The pipeline in code: BGR → LAB → CLAHE(L) → BGR",
  "Mid-sem Q11: CLAHE goes on L after BGR → LAB; merge with untouched a, b and convert back. Grayscale images skip LAB.",
  [
    S("c12-why", "why", "Put the pieces together",
      st(chip("lab", "LAB: brightness in L", 250, 200), chip("clahe", "CLAHE: local + clipped", 750, 200),
        code("goal", "contrast up, colour unchanged", 500, 380, { tone: "reason", hidden: true })),
      [
        R("We now have two tools. LAB keeps all the brightness in L. CLAHE adds contrast locally without blowing up noise.", []),
        R("Combine them: ==run CLAHE on L only==. Then the contrast rises while a and b, the colour, are never touched. ++This is the standard pipeline for low-light and medical images++.", [appear("goal"), arrow("lab", "clahe")]),
      ], { source: `${W} Part 2 (standard pipeline)` }),
    S("c12-build", "build", "Five lines, one at a time",
      st(code("l1", "lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)", 500, 80, H), code("l2", "L, a, b = cv2.split(lab)", 500, 170, H),
        code("l3", "clahe = cv2.createCLAHE(2.0, (8,8))", 500, 260, H), code("l4", "L2 = clahe.apply(L)", 500, 350, { tone: "look", hidden: true }),
        code("l5", "out = cv2.cvtColor(cv2.merge([L2, a, b]),", 500, 440, H), code("l6", "cv2.COLOR_LAB2BGR)", 500, 520, H)),
      [
        R("Line 1 converts from BGR, the order OpenCV loaded, to LAB.", [appear("l1")]),
        R("Line 2 splits the three channels apart, so we can work on L alone.", [appear("l2")]),
        R("Line 3 builds the tool with clipLimit 2.0 and an 8 × 8 tile grid. Line 4 applies it to ==L only==.", [appear("l3", "l4")]),
        R("Lines 5 and 6 merge the new L with the ++untouched a and b++ and convert back to BGR. Dark regions gain contrast locally; the colours stay the same.", [appear("l5", "l6")]),
      ], { source: `${W} Part 2 (five-step pipeline; In code)` }),
    S("c12-name", "name", "Name it: the preprocessing pipeline",
      st(code("p", "BGR → LAB → CLAHE(L) → merge → BGR", 500, 160), code("g", "grayscale: clahe.apply(gray) directly", 500, 300, H),
        code("e", "cv2.equalizeHist: one channel only", 500, 430, H)),
      [
        R("Say it as one line: ==BGR to LAB, CLAHE on L, merge, back to BGR==. That is the colour-safe contrast pipeline.", []),
        R("Two side facts. A grayscale image has no colour to protect, so you apply CLAHE to it directly, no LAB needed. And plain `cv2.equalizeHist` also takes one channel only.", [appear("g", "e")], YR("pehle LAB, phir L par CLAHE, phir wapas BGR.")),
      ], { source: `${W} Part 2; L2 worksheet MCQ 15` }),
    S("c12-watch", "watchout", "Watch out: CLAHE on each colour channel",
      st(code("t", "CLAHE on B, G, R separately ✗", 500, 140, { tone: "trap" }), code("t2", "each channel stretched differently → tint", 500, 260, { tone: "trap", hidden: true }),
        code("r", "CLAHE on L only ✓", 500, 400, { tone: "reason", hidden: true })),
      [
        R("A tempting shortcut for a colour image: run CLAHE on B, G and R one by one. !!Each channel gets its own, different stretch!!, so the ratios between them change.", [appear("t2")]),
        R("Changed ratios mean ++changed colours++: a strange tint, the same problem as brightening in RGB. On a colour image, CLAHE goes on L.", [appear("r")]),
      ], { source: `${W} Part 1 key insight; L2 worksheet MCQ 15` }),
    S("c12-check", "check", "Check: where does CLAHE go?",
      st(code("q", "colour photo, no colour shift", 500, 300)),
      [R("Mid-sem Q11, 4 marks. Options rebuilt; the key is the portal's.")],
      { check: {
        prompt: "You want to apply CLAHE (contrast-limited adaptive histogram equalization) to a colour photo without shifting its colours. Where do you apply it?",
        options: ["Separately on each of the R, G and B channels", "On the L channel after converting BGR → LAB, then convert back", "On the H channel after converting BGR → HSV", "On the whole BGR image at once with cv2.equalizeHist"],
        answer: 1,
        why: "LAB holds all brightness in L and all colour in a and b. Running CLAHE on L alone raises contrast while a and b stay untouched, so after converting back the colours are unchanged.",
        wrong: { 0: "Each channel would be stretched differently, so their ratios change and the colours shift.", 2: "H is the colour itself. Equalizing it would change which colour each pixel is.", 3: "cv2.equalizeHist takes one channel only, and global equalization is not CLAHE." },
      }, source: "Mid-sem Q11 (also Contest 1) · options rebuilt" }),
    S("c12-exam", "exam", "Exam line: the pipeline",
      st(code("e1", "BGR → LAB → CLAHE(L) → BGR", 500, 180), code("e2", "createCLAHE(clipLimit=2.0, tileGridSize=(8,8))", 500, 300, H)),
      [
        R("Mid-sem Q11 asked where to apply CLAHE. Coding questions may ask you to write the five lines.", [appear("e2")]),
        R("[[Answer: on L after BGR → LAB; then merge L with the untouched a, b and convert LAB → BGR]]. Name the two settings, clipLimit and tileGridSize."),
      ], { source: "Mid-sem Q11; L2 Part 2" }),
  ]);

// ===== c13 · DECIDE =====
const ROWS = tables.decide.rows.map((r) => r.head);
const allCells = (h) => [h, ...tables.decide.cols.map((c) => cell(h, c))];
C("c13", "The DECIDE table: which colour space, which enhancement",
  "Colour under changing light → HSV, H; brighten without colour shift → LAB, L; even light → global equalization; low / uneven light or medical → CLAHE on L.",
  [
    S("c13-why", "why", "A model fails on a hard image",
      st(code("q", "Which colour space? Which enhancement?", 500, 200), label("h", "read the scenario's key words", 500, 330, { tone: "look", hidden: true })),
      [
        R("Every scenario MCQ in this block hides the same question: ==which colour space, and which enhancement==? The worksheet answers it with one decision table.", [appear("h")]),
        R("You have met all four tools. Now line them up, so a new scenario becomes a lookup. ++Find the key words, find the row++."),
      ], { source: `${W} Part 4 (DECIDE)` }),
    S("c13-build", "build", "The four rows",
      tb("decide", { hidden: ROWS.slice(1).flatMap(allCells) }),
      [
        R("Row 1: colour detection that must survive lighting changes. Reach for HSV and threshold H, because the light moves V, not H.", [mark(cell(ROWS[0], "reach for"))]),
        R("Row 2: brighten or boost contrast with no colour shift. LAB, enhance L; a and b stay untouched.", [appear(...allCells(ROWS[1]))]),
        R("Row 3: low contrast but ==even lighting==. Global equalization: one mapping is enough.", [appear(...allCells(ROWS[2]))]),
        R("Row 4: low light, uneven light, or medical images. CLAHE on L: ++local and clipped, so no over-brightening, no noise blow-up, colour safe++.", [appear(...allCells(ROWS[3]))]),
      ], { source: `${W} Part 4 (DECIDE table)` }),
    S("c13-name", "name", "Name it: the key words",
      st(code("k1", "\"changing light\", \"find a colour\" → HSV, H", 500, 110), code("k2", "\"no colour cast\", \"brighten\" → LAB, L", 500, 220),
        code("k3", "\"even lighting\" → global", 500, 330), code("k4", "\"night\", \"medical\", \"uneven\" → CLAHE on L", 500, 440)),
      [
        R("Learn the trigger words. ==\"Find a colour\" with changing light== points to HSV. \"No colour cast\" or \"brighten\" points to LAB and L.", []),
        R("\"Even lighting\" allows global equalization. \"Night\", \"low light\", \"fog\", \"medical\" or \"uneven\" mean CLAHE on L. Many questions combine two rows.", [], YR("scenario ke shabd padho, table ki row pakdo.")),
      ], { source: `${W} Part 4` }),
    S("c13-check", "check", "Check: the fundus image",
      st(code("a", "(A) +50 on R, G, B", 500, 240), code("b", "(B) LAB → CLAHE on L → back", 500, 350)),
      [R("From the L2 revision quiz, worded as the worksheet MCQ.")],
      { check: {
        prompt: "A team wants to brighten a dark retinal fundus image without introducing any colour cast. They consider two approaches: (A) add 50 to each R, G, B channel equally, or (B) convert to LAB, apply CLAHE to the L channel only, then convert back. Which approach is correct and why?",
        options: ["Approach A is correct; adding equally to all three channels preserves the ratio of R, G, B and therefore preserves colour", "Approach B is correct; LAB isolates brightness in L while a and b hold colour, so enhancing L alone changes brightness without touching colour", "Both approaches are equivalent; any linear operation on RGB that preserves relative channel ratios leaves colour unchanged", "Approach A is correct for bright images; approach B is only needed when the image is already in LAB format"],
        answer: 1,
        why: "DECIDE row 2 plus row 4: brighten with no colour cast, on a medical image. LAB keeps brightness in L, and CLAHE on L adds local contrast while a and b, the colour, stay exactly as they were.",
        wrong: { 0: "Adding the same amount changes the ratios between channels (200 ÷ 120 is not 250 ÷ 170) and can hit the 255 ceiling, so the colour shifts.", 2: "Adding a constant does not keep the ratios, and A adds no local contrast at all.", 3: "Any image can be converted to LAB; the pipeline does that conversion itself." },
      }, source: "L2 worksheet MCQ 6 (asked in the L2 revision quiz)" }),
    S("c13-exam", "exam", "Exam line: DECIDE",
      st(code("e1", "HSV·H · LAB·L · global · CLAHE on L", 500, 180), code("e2", "scenario words → row → reason", 500, 300, H)),
      [
        R("Revision quizzes quote this table directly: \"the worksheet's decision table maps … to …\".", [appear("e2")]),
        R("[[In any scenario, name the row and give its reason: colour identity lives in H; brightness is isolated in L; one mapping suits even light; local plus clipped suits uneven light]]."),
      ], { source: `${W} Part 4; portal revision quizzes` }),
  ]);

// ===== c14 · Night front end =====
C("c14", "The night-time detector front end",
  "Contest 1 and the interview question: BGR → LAB → CLAHE on L (clipLimit 2.0, 8×8) → merge → BGR → the unchanged detector; no retraining.",
  [
    S("c14-why", "why", "A detector that cannot see at night",
      st(box("cam", "night CCTV frame", 200, 200, { w: 260 }), box("det", "YOLO detector", 760, 200, { w: 260 }),
        label("miss", "misses people", 760, 290, { tone: "trap" }), label("rule", "no retraining allowed", 500, 420, { tone: "look", hidden: true })),
      [
        R("A YOLO (You Only Look Once) object detector works by day, but on a dark, foggy CCTV (closed-circuit television) feed at night it ==misses people==.", [arrow("cam", "det")]),
        R("You are not allowed to retrain the model. ++So you change what the model sees, not the model++. Design a preprocessing front end that sits between camera and detector.", [appear("rule")]),
      ], { source: `${W} Part 4 scenario; Contest 1` }),
    S("c14-build", "build", "The frame passes through four stations",
      st(chip("f", "frame", 90, 300), box("s1", "BGR → LAB", 250, 150, { w: 200 }), box("s2", "CLAHE on L", 500, 150, { w: 200 }),
        box("s3", "merge → BGR", 750, 150, { w: 200 }), box("s4", "YOLO", 500, 470, { w: 200 }),
        slot("x1", "", 250, 250, H), slot("x2", "", 500, 250, H), slot("x3", "", 750, 250, H), slot("x4", "", 500, 370, H)),
      [
        R("Station 1: convert BGR to LAB, so all brightness sits in L and we can boost contrast without shifting colours.", [fly("f", "x1"), tone("look", "s1")]),
        R("Station 2: CLAHE on L only, clipLimit 2.0 with an 8 × 8 grid. ==Tiles brighten dark regions from their own range==, and the clip stops fog and noise spikes being amplified.", [fly("f", "x2"), tone("look", "s2")]),
        R("Station 3: merge the enhanced L with the untouched a and b, and convert back to BGR.", [fly("f", "x3"), tone("look", "s3")]),
        R("Station 4: feed the result to the ++unchanged detector++. The classical front end recovers detection without retraining.", [fly("f", "x4"), tone("reason", "s4")]),
      ], { source: `${W} Part 4 (model answer)` }),
    S("c14-name", "name", "Name it: the classical front end",
      st(code("n1", "classical preprocessing in front of a deep model", 500, 160), code("n2", "fixes the input, not the weights", 500, 290, { tone: "reason" }),
        code("n3", "later: the hybrid pipeline", 500, 420, H)),
      [
        R("A chain like this is a ==classical preprocessing front end==: hand-designed steps placed in front of a deep model.", []),
        R("The worksheet calls it the exact fix for \"recover detection without retraining\". ++It changes the input, not the model's weights++. In the deep-learning weeks it becomes the front end of a hybrid pipeline.", [appear("n3")], YR("model mat chhedo, uski aankh ka chashma badlo.")),
      ], { source: `${W} Carry this forward` }),
    S("c14-watch", "watchout", "Watch out: three wrong front ends",
      st(code("t1", "global equalization on BGR ✗", 500, 110, { tone: "trap" }), code("t2", "HSV, threshold V away ✗", 500, 220, { tone: "trap" }),
        code("t3", "Gaussian + median for fog ✗", 500, 330, { tone: "trap" }), code("r", "LAB → CLAHE(L) → BGR ✓", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Global equalization on BGR fails twice: `equalizeHist` takes one channel, and one mapping amplifies night noise. Thresholding V throws dark people away. !!Blur filters cannot add contrast!!.", []),
        R("Only one option keeps colour safe, works locally and caps noise: ++LAB, CLAHE on L, back to BGR++.", [appear("r")]),
      ], { source: "L2 worksheet MCQ 7" }),
    S("c14-check", "check", "Check: YOLO at night",
      st(box("cam", "night feed", 260, 300, { w: 200 }), box("det", "YOLO", 740, 300, { w: 200 })),
      [R("Contest 1 and the L2–3 revision quiz asked this. Worded as the worksheet MCQ.")],
      { check: {
        prompt: "A YOLO detector misses pedestrians in a dark, foggy night-time CCTV feed. You cannot retrain the model. Which preprocessing pipeline does the worksheet prescribe, and in what order?",
        options: ["Apply global histogram equalization directly to the BGR image, then feed to YOLO", "Convert BGR to HSV, threshold the V channel to remove dark pixels, then feed to YOLO", "Convert BGR to LAB, apply CLAHE to the L channel, convert LAB back to BGR, then feed to YOLO", "Apply a Gaussian blur to reduce fog noise, then apply median filter for any remaining spikes, then feed to YOLO"],
        answer: 2,
        why: "LAB isolates brightness in L; CLAHE on L brightens dark regions locally while its clip limit stops fog and noise spikes being amplified; converting back gives the detector a natural colour image. The model itself is unchanged.",
        wrong: { 0: "equalizeHist takes one channel, and one global mapping mishandles uneven night light and amplifies noise.", 1: "Thresholding V removes dark pixels, including the people; it does not add contrast.", 3: "Blur filters remove detail and add no contrast; the problem is darkness, not salt-and-pepper noise." },
      }, source: "Contest 1 (YOLO at night) · wording from L2 worksheet MCQ 7" }),
    S("c14-exam", "exam", "Exam: write the front-end answer",
      st(text("a1", "(1) BGR → LAB: brightness isolated in L, no colour shift.", 500, 90, { w: 900 }),
        text("a2", "(2) CLAHE on L, clipLimit 2.0, 8×8 tiles: local, clipped.", 500, 190, { w: 900, hidden: true }),
        text("a3", "(3) Merge L with untouched a, b; LAB → BGR.", 500, 290, { w: 900, hidden: true }),
        text("a4", "(4) Feed the unchanged YOLO: no retraining.", 500, 390, { w: 900, hidden: true }),
        text("a5", "Why not global equalization: one mapping, noise blow-up.", 500, 490, { w: 900, tone: "trap", hidden: true })),
      [
        R("Self-check S6 and the interview question: \"write a preprocessing pipeline and justify each step\". [[Number the steps and give one reason per step]]. Step 1 with its reason."),
        R("Step 2 carries the marks: name both CLAHE ideas, tiles and clip, and the settings.", [appear("a2")]),
        R("Step 3 closes the loop back to a normal colour image. Step 4 says the model is unchanged.", [appear("a3", "a4")]),
        R("Finish with one trade-off line: why not global equalization. That shows you know the alternative and its failure.", [appear("a5")]),
      ], { source: `${W} Part 4 model answer; Self-check S6` }),
  ]);

// ===== c15 · Recap =====
C("c15", "Recap and the exam card",
  "HSV H for colour under light; LAB L for colour-safe brightening; narrow histogram = low contrast; equalization via CDF; CLAHE = tiles + clip on L; clipLimit ↑ = more contrast + noise.",
  [
    S("c15-recap1", "recap", "Recap: colour spaces",
      st(code("r1", "RGB: colour + brightness entangled", 500, 90), code("r2", "OpenCV loads BGR", 500, 180),
        code("r3", "HSV: threshold H, ignore V; H 0–179", 500, 270), code("r4", "LAB: enhance L; a, b = colour", 500, 360), code("r5", "LAB: perceptually uniform", 500, 450)),
      [R("RGB mixes which colour and how bright, so a shadow breaks rules like R > 200; OpenCV loads BGR. HSV separates hue, saturation and value: lighting moves V, so threshold H on OpenCV's 0–179 scale. LAB keeps all brightness in L and colour in a and b, so enhance L for contrast with no colour cast. LAB is perceptually uniform.")]),
    S("c15-recap2", "recap", "Recap: contrast, and your PDFs",
      st(code("r1", "narrow histogram = low contrast", 500, 90), code("r2", "equalization: CDF, one mapping", 500, 180),
        code("r3", "CLAHE: tiles + clip, on L", 500, 270), code("r4", "clipLimit ↑: contrast + noise", 500, 360), code("r5", "Practice Bank · Coding · Syllabus", 500, 450, { tone: "exam" })),
      [R("A histogram counts pixels per intensity; a narrow one means low contrast. Equalization stretches it to 0–255 by the CDF, but one global mapping fails under uneven light. CLAHE equalizes each tile and clips the peaks, run on L. The finish screen links the Practice Bank PDF, the Coding Guide and the Syllabus & Exam Guide.")]),
    S("c15-exam", "exam", "Exam card: what the paper asks from L2",
      st(code("x1", "MCQ: HSV channel → H (Mid-sem Q4)", 500, 90), code("x2", "MCQ: CLAHE on L (Mid-sem Q11)", 500, 190, H),
        code("x3", "MCQ: clipLimit ↑ (Mid-sem Q17)", 500, 290, H), code("x4", "MCQ: YOLO at night (Contest 1)", 500, 390, H), code("x5", "written: CLAHE ideas, night pipeline", 500, 490, H)),
      [
        R("[[Three mid-sem questions came from this worksheet: threshold H, CLAHE on L after BGR → LAB, and clipLimit up means more contrast and more noise]].", [appear("x2", "x3")]),
        R("Contest 1 added the night-time YOLO front end, and the revision quizzes asked the fundus, the traffic light and the 140–180 histogram.", [appear("x4")]),
        R("For written answers, practise Self-check S5 (CLAHE's two ideas) and S6 (the night pipeline). The DECIDE table answers every scenario.", [appear("x5")]),
      ], { source: "Portal: Mid-sem Q4, Q11, Q17; Contest 1; revision quizzes" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "RGB": "Red, green, blue: the three numbers of a colour pixel. Mixes colour and brightness.",
  "BGR": "Blue, green, red: the channel order OpenCV uses when it loads an image (R and B swapped).",
  "OpenCV": "Open Source Computer Vision Library, used through the cv2 module in Python.",
  "colour space": "A way of writing a pixel's colour as numbers: RGB, HSV and LAB are colour spaces.",
  "HSV": "Hue, saturation, value. H = which colour (an angle; 0–179 in OpenCV), S = how vivid, V = how bright. Lighting changes V; H stays.",
  "LAB": "CIELAB: L = lightness (all brightness), a = green↔red, b = blue↔yellow. Enhance L to boost contrast without a colour shift.",
  "perceptually uniform": "Equal numeric steps look like equal changes to the eye. LAB has this property.",
  "histogram": "A count of how many pixels hold each intensity, 0 to 255. Narrow = low contrast; wide = high contrast.",
  "histogram equalization": "Remaps intensities so the histogram spreads over 0–255, using the cumulative count. Global: one mapping for the whole image.",
  "CDF": "Cumulative distribution function: CDF(v) = how many pixels have value v or darker. new = round((CDF − CDF_min) ÷ (N − CDF_min) × 255).",
  "tile": "One small square of the grid CLAHE splits the image into.",
  "adaptive": "Local: each tile is equalized from its own pixels, so a dark corner is not ruled by a bright sky.",
  "clipLimit": "CLAHE's cap on each histogram bin before equalizing. Higher = more contrast and more noise.",
  "CLAHE": "Contrast Limited Adaptive Histogram Equalization: equalize each tile locally and clip the peaks; applied to L.",
  "tileGridSize": "CLAHE's tile knob. Smaller tiles = more local enhancement. Default (8, 8).",
  "YOLO": "You Only Look Once: a fast one-stage object detector (block 08).",
  "CCTV": "Closed-circuit television: a security camera feed.",
  "MCQ": "Multiple-choice question.",
  "CV": "Computer vision.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L2 · Colour spaces and contrast", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
