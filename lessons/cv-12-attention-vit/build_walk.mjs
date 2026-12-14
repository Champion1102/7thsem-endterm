// Generates walk.json for CV block 12, L13 · Attention and the Vision Transformer (walkthrough v2).
// Edit this file, then run:  node lessons/cv-12-attention-vit/build_walk.mjs
// and check with:            node lessons/cv-12-attention-vit/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// No lesson.js and no film: no legacyStep. Content source: sources/cv/worksheet-notes/L13.md,
// sources/cv/portal/CV_portal_questions.md (Contest 2), sources/cv/portal/cv_lecture_13_mcqs.csv.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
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
const appear = (...ids) => ({ do: "appear", ids: ids.flat() });
const hide = (...ids) => ({ do: "hide", ids: ids.flat() });
const dim = (...ids) => ({ do: "dim", ids: ids.flat() });
const mark = (...ids) => ({ do: "mark", ids: ids.flat() });
const unmark = (...ids) => ({ do: "unmark", ids: ids.flat() });
const trace = (...path) => ({ do: "trace", path: path.flat() });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });
const fly = (id, to) => ({ do: "fly", id, to });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cell = (row, col) => `${row}:${col}`;
const cells = (name, ...cols) => tables[name].rows.flatMap((r) => cols.map((c) => `${r.head}:${c}`));
const colCells = (name, col, rows) => (rows ?? tables[name].rows.map((r) => r.head)).map((h) => `${h}:${col}`);

const AC = ["k", "q · k", "÷ 2", "eˣ", "share", "share × v"];
// Worksheet Part 2 worked example (dk = 4): q = [1,0,1,0].
T("w1", AC, [
  ["k₁", "[1,0,1,0]", "2", "1.0", "2.718", "0.506", "[0.506, 0]"],
  ["k₂", "[0,1,0,1]", "0", "0.0", "1.000", "0.186", "[0, 0.186]"],
  ["k₃", "[1,0,0,0]", "1", "0.5", "1.649", "0.307", "[0.307, 0.307]"],
  ["sum", "", "", "", "5.367", "1.0", "[0.813, 0.493]"],
], { corner: "key" });
// Contest 2 Q22: q = [0,2,0,0].
T("q22", AC, [
  ["k₁", "[0,2,0,0]", "4", "2", "7.389", "0.665", "[0.665, 0]"],
  ["k₂", "[0,0,0,2]", "0", "0", "1.000", "0.090", "[0, 0.090]"],
  ["k₃", "[2,1,0,0]", "2", "1", "2.718", "0.245", "[0.245, 0.245]"],
  ["sum", "", "", "", "11.107", "1.0", "[0.910, 0.335]"],
], { corner: "key" });
// Worksheet P1: q = [2,0,0,0].
T("p1", AC, [
  ["k₁", "[2,0,0,0]", "4", "2", "7.39", "0.665", "[0.665, 0]"],
  ["k₂", "[1,0,0,0]", "2", "1", "2.72", "0.245", "[0, 0.245]"],
  ["k₃", "[0,0,1,0]", "0", "0", "1.00", "0.090", "[0.090, 0.090]"],
  ["sum", "", "", "", "11.11", "1.0", "?"],
], { corner: "key" });
// Saturation (worksheet Part 2, interview detail).
T("sat", ["scores", "after softmax"], [
  ["dₖ = 4, ÷ 2", "[2, 0, 1]", "[0.665, 0.090, 0.245]"],
  ["dₖ = 64, raw", "[16, 0, 8]", "[0.9997, 0.0000, 0.0003]"],
  ["÷ √64 = 8", "[2, 0, 1]", "[0.665, 0.090, 0.245]"],
], { corner: "case" });
// Token arithmetic.
T("tok", ["per side", "patches", "flattened", "tokens"], [
  ["224, 16×16", "14", "196", "768", "197"],
  ["384, 32×32", "12", "144", "3072", "145"],
  ["224, 8×8", "28", "784", "192", "785"],
], { corner: "image, patch" });
// CNN vs ViT (worksheet Part 5 table).
T("cmp", ["CNN", "ViT"], [
  ["core step", "local convolution", "global self-attention"],
  ["built-in bias", "locality + translation", "almost none"],
  ["small data", "strong", "data-hungry"],
  ["reach", "grows with depth", "global from layer 1"],
  ["cost driver", "image resolution", "tokens, squared"],
  ["best when", "little data, edge", "big data or pretrained"],
], { corner: "" });
// DECIDE (worksheet).
T("decide", ["reach for"], [
  ["long-range relations", "self-attention"],
  ["small data, from scratch", "CNN"],
  ["ViT but little data", "pretrained ViT + augment"],
  ["order matters", "positional encoding"],
  ["softmax saturating", "check the ÷ √dₖ"],
  ["many relation types", "multi-head attention"],
  ["edge, real-time", "CNN or small hybrid"],
], { corner: "situation" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const W = "L13";

// a row of 21 pixels for the reach picture
const PX = Array.from({ length: 21 }, (_, i) => `p${i}`);
const pxRow = (y) => PX.map((id, i) => char(id, i === 0 || i === 20 ? "●" : "·", 60 + i * 44, y, { tone: i === 0 ? "look" : i === 20 ? "trap" : "muted" }));
const reach = (layer) => PX.filter((_, i) => i <= 2 * layer && i > 0);

// ===== c01 · Local vs global =====
C("c01", "Why convolution is local and attention is global",
  "Each 3×3 conv layer adds about 2 pixels of reach, so 20 pixels needs about 10 layers; one attention layer links every position to every other.",
  [
    S("c01-why", "why", "Two far pixels that need to talk",
      st(pxRow(260), label("l-a", "pixel A", 60, 320, { tone: "look" }), label("l-b", "pixel B, 20 away", 880, 320, { tone: "trap" }),
        code("q", "does A know about B?", 500, 440, H)),
      [
        R("Picture one row of an image. Pixel A sits at the left end, pixel B is 20 pixels to the right. To spot \"a dog chasing a ball\", the network must connect things that are ==far apart==."),
        R("A 3×3 convolution only looks at a pixel and its 8 neighbours. So after one layer, A still knows nothing about B. ++Something has to carry information across the gap.++", [appear("q")]),
      ], { source: `${W} Part 1 (hook)` }),
    S("c01-pic", "picture", "Picture it: whispers vs a group call",
      st(box("wh", "Chinese whispers", 260, 200, { w: 300 }), box("call", "Group call", 740, 200, { w: 300 }),
        label("wh-l", "message hops neighbour to neighbour", 260, 290), label("call-l", "everyone hears everyone at once", 740, 290, H),
        label("wh-s", "slow, and it fades", 260, 350, { tone: "trap", hidden: true }), label("call-s", "one step", 740, 350, { tone: "reason", hidden: true })),
      [
        R("In Chinese whispers, a message crosses a room one neighbour at a time. It takes many hops and ==gets weaker on the way==.", [appear("wh-s")]),
        R("On a group call, everybody hears everybody at once. ++One step is enough.++ Convolution is the whispers game. The new idea of this lecture is the group call.", [appear("call-l", "call-s")]),
      ], { source: `${W} Part 1; new analogy` }),
    S("c01-build", "build", "Watch the reach grow, layer by layer",
      st(pxRow(220), code("lay", "layer 1: reach 1 each side", 500, 360), code("cnt", "20 ÷ 2 ≈ 10 layers", 500, 470, { tone: "look", hidden: true })),
      [
        R("Layer 1: a 3×3 window around A covers A and 1 pixel on each side. A now \"knows\" its right neighbour, nothing more.", [tone("reason", reach(1))]),
        R("Layer 2 looks at layer 1's outputs, so the reach grows to 2 each side. ++Each layer adds about 2 pixels in total++, 1 per side.", [tone("reason", reach(2)), set("lay", "layer 2: reach 2 each side")]),
        R("Keep stacking. After 5 layers, A reaches 5 pixels right. B is still far.", [tone("reason", reach(5)), set("lay", "layer 5: reach 5 each side")]),
        R("To span 20 pixels at about 2 per layer, you need ==about 10 layers==. Long-range links form late and weak.", [tone("reason", reach(10)), set("lay", "layer 10: A reaches B"), appear("cnt")]),
      ], { source: `${W} Part 1; Reflect R1` }),
    S("c01-build2", "build", "One layer that links everything",
      st(chip("a", "A", 140, 150), chip("b", "B", 860, 150), chip("c", "C", 140, 430), chip("d", "D", 860, 430),
        label("one", "one layer, every pair linked", 500, 540, { tone: "reason", hidden: true })),
      [
        R("Now a different kind of layer. Every position directly compares itself with ==every other position==, near or far, in the same step.", [arrow("a", "b"), arrow("a", "d"), arrow("a", "c")]),
        R("B, C and D do the same. After one layer every pair is connected. ++Global from layer 1++, no stacking needed. The rest of this lecture is how that comparison works.", [arrow("b", "c"), arrow("c", "d"), arrow("b", "d"), appear("one")]),
      ], { source: `${W} Part 1 (figure)` }),
    S("c01-name", "name", "Name it: receptive field, token, self-attention",
      st(code("rf", "receptive field: 3, 5, 7, … wide", 500, 150, H), code("tk", "token = one position in the input", 500, 290, H),
        code("sa", "self-attention: all pairs, one layer", 500, 430, H)),
      [
        R("The stretch of input that one output can see is its **receptive field**. For stacked 3×3 layers it grows slowly: 3, 5, 7 pixels wide.", [appear("rf")]),
        R("Each position the new layer works on is a **token**: here a pixel, later a piece of the image.", [appear("tk")]),
        R("A layer where every token relates to every other token is **self-attention**. Convolution is local by construction; self-attention is global by construction.", [appear("sa")], YR("conv = local, depth chahiye; attention = global, ek layer kaafi.")),
      ], { source: `${W} Part 1, Key insight` }),
    S("c01-exam", "exam", "Exam line: local vs global",
      st(code("e1", "3×3 conv: +2 px reach per layer", 500, 170), code("e2", "20 px → about 10 layers", 500, 280), code("e3", "self-attention: global in 1 layer", 500, 390)),
      [
        R("An MCQ asks how many 3×3 layers reach a pixel 20 away. [[About 10, because each layer adds about 2 pixels; attention reaches it in one layer.]]"),
        R("For a written answer (self-check S1), say why: convolution is local, so global context costs depth, while self-attention scores every token against every other in a single layer."),
      ], { source: `${W} S1, R1; L13 worksheet MCQ 1` }),
  ]);

// ===== c02 · Query, key, value =====
C("c02", "Query, key and value: attention as soft matching",
  "Q = what a token looks for, K = what it offers for matching, V = the content it contributes once matched (Contest 2 Q4).",
  [
    S("c02-why", "why", "You have matched things before",
      st(chip("m1", "shredder strips", 170, 160), chip("m2", "SIFT descriptors", 500, 160), chip("m3", "ByteTrack boxes", 830, 160),
        code("old", "compare, then pick ONE winner", 500, 330, { tone: "trap", hidden: true }), code("new", "compare, then BLEND them all", 500, 450, { tone: "reason", hidden: true })),
      [
        R("You have matched things all course: shredder strips, SIFT (scale-invariant feature transform) descriptors, ByteTrack boxes. Each time: describe, compare with candidates, ==pick the best one==.", [appear("old")]),
        R("The group-call layer matches too, with two twists. The comparison is a simple multiply-and-add. And instead of one winner, ++it takes a weighted blend of all candidates++.", [appear("new")]),
      ], { source: `${W} Part 2 (hook)` }),
    S("c02-pic", "picture", "Picture it: a library search",
      st(box("ask", "What you type", 180, 160, { w: 230 }), box("tag", "Tags on each book", 500, 160, { w: 260 }), box("pg", "The pages", 820, 160, { w: 200 }),
        label("ask-l", "\"dogs playing\"", 180, 240), label("tag-l", "compared with your search", 500, 240), label("pg-l", "what you take home", 820, 240),
        code("mix", "best-matching books → most pages", 500, 420, { tone: "reason", hidden: true })),
      [
        R("In a library search you type a request. The system compares it with the ==tags on each book==. The books whose tags match best are what you read.", [arrow("ask", "tag")]),
        R("But you don't take the tags home; you take the pages. Now imagine reading a little of every book, ++more from the better matches++. That is exactly the blend.", [arrow("tag", "pg"), appear("mix")]),
      ], { source: "New analogy for L13 Part 2" }),
    S("c02-build", "build", "One token makes three vectors",
      st(chip("t", "token", 140, 300), box("pq", "× W_Q", 420, 140, { w: 140 }), box("pk", "× W_K", 420, 300, { w: 140 }), box("pv", "× W_V", 420, 460, { w: 140 }),
        code("q", "Q: what I look for", 770, 140, H), code("k", "K: what I offer", 770, 300, H), code("v", "V: what I hand over", 770, 460, H)),
      [
        R("Each token is a vector of numbers. It goes through three separate ==learned weight matrices==. Same input, three different outputs.", [arrow("t", "pq"), arrow("t", "pk"), arrow("t", "pv")]),
        R("Output one, Q, describes what this token is searching for. Output two, K, is its tag: what it offers when others search.", [arrow("pq", "q"), arrow("pk", "k"), appear("q", "k")]),
        R("Output three, V, is its content, the thing it hands over if someone matches it. ++Training learns all three matrices++, so the model learns what to ask and what to offer.", [arrow("pv", "v"), appear("v")]),
      ], { source: `${W} Part 2` }),
    S("c02-name", "name", "Name it: query, key, value",
      st(code("q", "Q = query: what it looks for", 500, 150), code("k", "K = key: what it offers", 500, 280), code("v", "V = value: what it contributes", 500, 410)),
      [
        R("Q is the **query**: what this token is looking for. Every query is compared with every token's **key** (K): what that token offers for matching."),
        R("The **value** (V) is the content a token contributes once it is matched. Keys decide how much; values are what gets blended.", [], YR("Q = sawaal, K = label, V = asli maal.")),
      ], { source: `${W} Part 2; Key terms` }),
    S("c02-watch", "watchout", "Watch out: K and V are not the same thing",
      st(code("right", "V = content handed over ✓", 500, 160, { tone: "reason" }), code("k", "K = what it offers for matching", 500, 300, { tone: "trap", hidden: true }),
        code("q", "Q = what it looks for", 500, 430, { tone: "trap", hidden: true })),
      [
        R("Contest 2 asked what V is. The trap options describe the other two vectors. ==\"What a token offers for matching\"== sounds like content, but it is the key.", [appear("k")]),
        R("And \"what a token is looking for\" is the query. A fourth trap calls V \"the final weight\", but weights are computed from Q and K; ++V is never a weight++.", [appear("q")]),
      ], { source: "Contest 2 Q4" }),
    S("c02-check", "check", "Check: what is V?",
      st(chip("t", "token", 500, 300)),
      [R("A real Contest 2 question. Pick the role of V.")],
      { check: {
        prompt: "In attention, V is:",
        options: ["what a token is looking for", "what a token offers for matching against queries", "the content a token contributes once it is matched", "the softmax weight given to a token"],
        answer: 2,
        why: "V, the value, is the payload. Each query is scored against every key, the scores become weights, and the output is the weighted blend of the values. So V is the content a token contributes once matched.",
        wrong: { 0: "What a token is looking for is the query, Q.", 1: "What a token offers for matching is the key, K. Keys are dotted with queries; values are blended.", 3: "Weights come out of comparing Q with K; V is a vector the token makes, not a weight." },
      }, source: "Contest 2 Q4" }),
    S("c02-exam", "exam", "Exam line: Q, K, V",
      st(code("e1", "Q looks · K offers · V contributes", 500, 200), code("e2", "three learned projections per token", 500, 320)),
      [
        R("[[Q = what a token looks for, K = what it offers for matching, V = the content it contributes once matched.]] Contest 2 Q4 asked V for 1 mark."),
        R("In a written answer, add that Q, K and V are three learned linear projections of the same token, so training decides what to ask and what to offer."),
      ], { source: "Contest 2 Q4; L13 worksheet MCQ 2" }),
  ]);

// ===== c03 · The four steps by hand =====
const w1all = cells("w1", ...AC.slice(1)).filter((c) => !["sum:q · k", "sum:÷ 2", "sum:k"].includes(c));
C("c03", "The four steps by hand: score, scale, softmax, blend",
  "Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V: dot the query with each key, divide by √dₖ, softmax, then take the weighted sum of the values.",
  [
    S("c03-why", "why", "Turning \"how well it matches\" into a blend",
      st(code("q", "q = [1,0,1,0]", 500, 120), code("ks", "k₁ = [1,0,1,0]  k₂ = [0,1,0,1]  k₃ = [1,0,0,0]", 500, 230),
        code("vs", "v₁ = [1,0]  v₂ = [0,1]  v₃ = [1,1]", 500, 340), label("goal", "goal: one output vector", 500, 440, { tone: "look" })),
      [
        R("Here is the worksheet's example. One query q, three keys and their three values. Each vector has 4 numbers, so the key size is 4."),
        R("We want one output that ==mixes the three values==, giving more to the values whose keys match q best. ++Four small steps get us there++, and you will do them by hand in the exam."),
      ], { source: `${W} Part 2 worked example` }),
    S("c03-b1", "build", "Step 1: score each key",
      tb("w1", { hidden: w1all, reason: "q = [1,0,1,0] · values v₁=[1,0] v₂=[0,1] v₃=[1,1]" }),
      [
        R("Multiply q and k₁ position by position, then add: 1·1 + 0·0 + 1·1 + 0·0 = 2. ==A big number means a good match.==", [appear(cell("k₁", "q · k")), mark(cell("k₁", "q · k"))]),
        R("k₂ = [0,1,0,1] shares no 1s with q, so its score is 0. k₃ = [1,0,0,0] shares one, so 1.", [unmark(cell("k₁", "q · k")), appear(cell("k₂", "q · k"), cell("k₃", "q · k"))]),
        R("Scores [2, 0, 1]. ++q is identical to k₁++, so k₁ wins the score. Step 1 done.", [mark(colCells("w1", "q · k", ["k₁", "k₂", "k₃"]))]),
      ], { source: `${W} Part 2 step 1` }),
    S("c03-b2", "build", "Step 2: scale, Step 3: turn into shares",
      tb("w1", { hidden: w1all.filter((c) => !c.endsWith(":q · k")), reason: "e ≈ 2.718 · eˣ is your calculator's exp key" }),
      [
        R("Step 2: divide every score by the square root of the key size, √4 = 2. Scores become 1.0, 0.0 and 0.5. Why this division matters comes two concepts later.", [appear(colCells("w1", "÷ 2", ["k₁", "k₂", "k₃"]))]),
        R("Step 3a: make every number positive with eˣ: e¹ = 2.718, e⁰ = 1, e^0.5 = 1.649. ++Bigger score, bigger eˣ++.", [appear(colCells("w1", "eˣ", ["k₁", "k₂", "k₃"]))]),
        R("Step 3b: add them, 5.367, and divide each by the total: 0.506, 0.186, 0.307. ==The shares add up to 1.==", [appear(cell("sum", "eˣ"), ...colCells("w1", "share")), mark(cell("sum", "share"))]),
      ], { source: `${W} Part 2 steps 2–3` }),
    S("c03-b3", "build", "Step 4: blend the values",
      tb("w1", { hidden: [...colCells("w1", "share × v")], reason: "output = Σ shareᵢ × vᵢ, column by column" }),
      [
        R("Step 4: scale each value by its share. 0.506 × [1,0] = [0.506, 0]. 0.186 × [0,1] = [0, 0.186]. 0.307 × [1,1] = [0.307, 0.307].", [appear(colCells("w1", "share × v", ["k₁", "k₂", "k₃"]))]),
        R("Add column by column: 0.506 + 0.307 = 0.813 and 0.186 + 0.307 = 0.493. ==Output [0.813, 0.493].==", [appear(cell("sum", "share × v")), mark(cell("sum", "share × v"))]),
        R("Value 1 got the biggest share because its key matched best. But ++the output is a blend, not a pick++: a little of every value is in it."),
      ], { source: `${W} Part 2 step 4` }),
    S("c03-name", "name", "Name it: dot product, softmax, scaled dot-product attention",
      st(code("dp", "dot product: q·k = Σ qᵢkᵢ", 500, 90, H), code("sm", "softmax: eˣ ÷ Σ eˣ", 500, 200, H), code("aw", "attention weights = [0.506, 0.186, 0.307]", 500, 310, H),
        code("f", "Attention(Q,K,V) = softmax(QKᵀ/√dₖ) V", 500, 450, { tone: "look", hidden: true })),
      [
        R("Multiply-position-by-position-and-add is the **dot product**. Exponentiate-then-divide-by-the-total is **softmax**.", [appear("dp", "sm")]),
        R("Its outputs, the shares, are the **attention weights**. dₖ is the key size, here 4.", [appear("aw")]),
        R("The whole recipe is **scaled dot-product attention**. Written for all queries at once: softmax(QKᵀ / √dₖ) V. Score, scale, soften, blend.", [appear("f")], YR("score, scale, softmax, blend — chaar kadam.")),
      ], { source: `${W} Part 2, "the one equation"` }),
    S("c03-watch", "watchout", "Watch out: a blend, not a pick",
      st(code("hard", "pick the best: v₁ = [1, 0]", 500, 160, { tone: "trap" }), code("soft", "blend: [0.813, 0.493]", 500, 290, { tone: "reason", hidden: true }),
        label("why", "a smooth blend has a gradient, so Q and K can learn", 500, 400, { hidden: true })),
      [
        R("Hungarian matching (L9) would take the single best match and return v₁ = [1, 0]. That is a ==hard pick==. Attention returns [0.813, 0.493].", [appear("soft")]),
        R("Why soft? A hard pick (argmax) has no useful gradient, so backpropagation cannot teach Q and K. ++Softmax is smooth, so attention is differentiable++ and trainable. You also keep information from every token (reflect R2).", [appear("why")]),
      ], { source: `${W} Part 2 reading; Reflect R2` }),
    S("c03-check", "check", "Check: softmax of [2, 1, 0]",
      st(code("s", "scaled scores [2, 1, 0]", 500, 220), code("e", "e² = 7.39 · e¹ = 2.72 · e⁰ = 1", 500, 330)),
      [R("Self-check S3. Exponentiate, add, divide. Type the first weight to three decimals.")],
      { check: {
        prompt: "Scaled scores are [2, 1, 0]. Using e² = 7.39, e¹ = 2.72, e⁰ = 1, what attention weight does the first score get? (three decimals)",
        answer: "0.665",
        why: "Exponentiate: 7.39, 2.72 and 1. Add: 11.11. Divide each by the total: 7.39 / 11.11 = 0.665, then 0.245 and 0.090. The weights add up to 1, and the highest score gets the largest share, but not all of it.",
        wrong: { "0.667": "That is 2 ÷ 3, the score divided by the sum of scores. Softmax exponentiates first.", "1": "Softmax never gives the whole share to one score unless the others are minus infinity." },
      }, source: `${W} Self-check S3` }),
    S("c03-exam", "exam", "Exam line: write all four steps",
      st(code("e1", "scores [2, 0, 1] → ÷2 → [1, 0, 0.5]", 500, 150), code("e2", "eˣ 2.718, 1, 1.649 · sum 5.367", 500, 260), code("e3", "weights [0.506, 0.186, 0.307]", 500, 370), code("e4", "output [0.813, 0.493]", 500, 480)),
      [
        R("[[Write the formula, then the scores, the scaled scores, each eˣ and their sum, the weights, and the output column by column.]]"),
        R("Self-check S2 asks you to name the four steps in words: score (dot product), scale (÷ √dₖ), weight (softmax, adds to 1), blend (weighted sum of values). Learn that sentence by heart."),
      ], { source: `${W} S2; Part 2` }),
  ]);

// ===== c04 · Matrix form =====
C("c04", "The matrix form and the attention matrix",
  "Q (n × dₖ) · Kᵀ (dₖ × n) = an n × n score matrix; softmax per row gives the attention matrix (rows sum to 1); times V (n × dᵥ) gives n × dᵥ.",
  [
    S("c04-why", "why", "Every token asks at the same time",
      st(chip("t1", "token 1", 200, 300), chip("t2", "token 2", 500, 300), chip("t3", "token 3", 800, 300), label("all", "each one is a query", 500, 400, { tone: "look", hidden: true })),
      [
        R("We did one query. In a real layer ==every token is a query== at the same time, and each one scores every token's key.", [appear("all")]),
        R("Doing that one by one would be slow. ++Stacking all queries into one matrix lets the computer do every dot product in a single multiplication.++"),
      ], { source: `${W} Part 2 matrix form` }),
    S("c04-build", "build", "Follow the shapes",
      st(code("q", "Q: n × dₖ", 130, 160), code("kt", "Kᵀ: dₖ × n", 400, 160), code("s", "scores: n × n", 720, 160, H),
        code("a", "softmax each row → A: n × n", 500, 300, H), code("v", "A · V: (n × n)(n × dᵥ)", 360, 440, H), code("o", "= n × dᵥ", 790, 440, { tone: "look", hidden: true })),
      [
        R("Put the n queries as rows of Q, each dₖ long. Kᵀ is K turned on its side, so each key becomes a column. ==Rows times columns gives every query·key score.==", [appear("s"), arrow("kt", "s")]),
        R("The scores form an n × n grid: row i says how much token i matches each token. Divide by √dₖ, then softmax ++each row++, so every row adds up to 1.", [appear("a")]),
        R("Multiply by V, whose n rows are the values. Each output row is a blend of value rows. The result is n × dᵥ: one new vector per token.", [appear("v", "o")]),
      ], { source: `${W} Part 2 matrix form` }),
    S("c04-name", "name", "Name it: attention matrix",
      st(code("a", "A = softmax(QKᵀ / √dₖ)", 500, 170), label("rows", "row i: how token i spreads its attention", 500, 260, H),
        code("cost", "n × n entries → cost grows with n²", 500, 390, { tone: "trap", hidden: true })),
      [
        R("The n × n grid of weights is the **attention matrix**: \"who attends to whom\". Each row adds up to 1.", [appear("rows")]),
        R("Notice its size. With n tokens there are n × n entries, so ==doubling the tokens makes it four times bigger==. Remember this for the image tokens later.", [appear("cost")], YR("n tokens → n × n matrix; tokens double, kaam chaar guna.")),
      ], { source: `${W} Key terms (attention matrix, attention cost)` }),
    S("c04-exam", "exam", "Exam line: the shapes",
      st(code("e1", "QKᵀ: (n × dₖ)(dₖ × n) = n × n", 500, 180), code("e2", "A · V: (n × n)(n × dᵥ) = n × dᵥ", 500, 300)),
      [
        R("[[A shape question wants n × n for the attention matrix and n × dᵥ for the output, with rows of A summing to 1.]]"),
        R("If asked why attention gets expensive for many tokens, point to the n × n attention matrix: the cost grows with the square of the token count."),
      ], { source: `${W} Part 2; Key terms` }),
  ]);

// ===== c05 · Why √dk =====
C("c05", "Why divide by √dₖ",
  "Dot products grow with dₖ; big scores saturate softmax toward one-hot and kill the gradient; dividing by √dₖ keeps the weights soft (Contest 2 Q9).",
  [
    S("c05-why", "why", "Longer vectors, bigger scores",
      st(code("d4", "4 numbers: sum of 4 products", 500, 170), code("d64", "64 numbers: sum of 64 products", 500, 290, H),
        label("big", "same pattern, much bigger score", 500, 390, { tone: "trap", hidden: true })),
      [
        R("A dot product adds up one product per position. With 4 positions you add 4 products.", []),
        R("Real models use 64 positions per key. ==Sixty-four products added up give much bigger scores==, even when the match pattern is the same. What does softmax do with big scores?", [appear("d64", "big")]),
      ], { source: `${W} Part 2, why √dₖ` }),
    S("c05-build", "build", "Softmax on small and on big scores",
      tb("sat", { hidden: [...colCells("sat", "after softmax"), "dₖ = 64, raw", "÷ √64 = 8", cell("dₖ = 64, raw", "scores"), cell("÷ √64 = 8", "scores")] }),
      [
        R("Scaled scores [2, 0, 1] give weights [0.665, 0.090, 0.245]. Every token gets some share: ++healthy and soft++.", [appear(cell("dₖ = 4, ÷ 2", "after softmax"))]),
        R("With dₖ = 64 and no scaling, the same pattern gives raw scores of about [16, 0, 8]. Softmax: [0.9997, 0.0000, 0.0003]. ==Almost all of it on one token.==", [appear("dₖ = 64, raw", cell("dₖ = 64, raw", "scores"), cell("dₖ = 64, raw", "after softmax")), mark(cell("dₖ = 64, raw", "after softmax"))]),
        R("Now divide by √64 = 8: [16, 0, 8] becomes [2, 0, 1], and the weights are soft again. ++The scaling undoes the growth.++", [unmark(cell("dₖ = 64, raw", "after softmax")), appear("÷ √64 = 8", cell("÷ √64 = 8", "scores"), cell("÷ √64 = 8", "after softmax"))]),
      ], { source: `${W} Part 2 (saturation numbers); S4` }),
    S("c05-name", "name", "Name it: saturation",
      st(code("one", "[0.9997, 0, 0.0003] ≈ one-hot", 500, 160, { tone: "trap" }), code("grad", "tiny change in score → no change in weight", 500, 290, H),
        code("fix", "fix: ÷ √dₖ before softmax", 500, 420, { tone: "reason", hidden: true })),
      [
        R("When softmax puts nearly everything on one entry, it has hit **saturation**: the output is almost one-hot.", []),
        R("At saturation, nudging a score barely changes the weights, so ==the gradient is almost zero== and Q and K stop learning.", [appear("grad")]),
        R("Dividing by √dₖ keeps the scores in a range where softmax stays soft, whatever the key size.", [appear("fix")], YR("√dₖ se divide karo, warna softmax one-hot ho jaata hai aur learning ruk jaati hai.")),
      ], { source: `${W} Part 2; Key terms (the √dₖ scaling)` }),
    S("c05-watch", "watchout", "Watch out: the scaling does not make weights add to 1",
      st(code("t1", "÷ √dₖ makes weights sum to 1 ✗", 500, 160, { tone: "trap" }), code("t2", "softmax makes them sum to 1 ✓", 500, 280, { tone: "reason", hidden: true }),
        code("t3", "÷ √dₖ = cosine similarity ✗", 500, 400, { tone: "trap", hidden: true })),
      [
        R("A tempting wrong option says the division makes the weights add up to 1. ++Softmax does that++, with or without the scaling.", [appear("t2")]),
        R("Another says it turns the dot product into a cosine. A cosine divides by each vector's own length; √dₖ is the ==same fixed number for every score==. The division also adds no parameters.", [appear("t3")]),
      ], { source: "Contest 2 Q9 (distractors rebuilt)" }),
    S("c05-check", "check", "Check: why √dₖ?",
      st(code("f", "softmax(QKᵀ / √dₖ) V", 500, 300)),
      [R("A real Contest 2 question, worth 2 marks. Pick the reason for the division.")],
      { check: {
        prompt: "Why are attention scores divided by √dₖ before the softmax?",
        options: ["To make the attention weights add up to 1", "Large dot products saturate softmax toward one-hot and shrink the gradients", "To turn the dot product into a cosine similarity", "To reduce the number of parameters in each head"],
        answer: 1,
        why: "A dot product adds dₖ products, so scores grow as dₖ grows. Big scores make softmax nearly one-hot (raw [16, 0, 8] gives [0.9997, 0, 0.0003]), so the gradient vanishes. Dividing by √dₖ (here 8) brings the scores back to [2, 0, 1].",
        wrong: { 0: "Softmax makes the weights add up to 1 on its own; the division is applied before it.", 2: "Cosine divides by each vector's length; √dₖ is one constant for all scores.", 3: "The division has no parameters and removes none." },
      }, source: "Contest 2 Q9" }),
    S("c05-exam", "exam", "Exam line: √dₖ",
      st(code("e1", "dₖ = 64: [16, 0, 8] → one-hot", 500, 180), code("e2", "÷ √64 = 8 → [2, 0, 1] → soft", 500, 300)),
      [
        R("[[Big dₖ → big dot products → softmax saturates to one-hot → gradients vanish; dividing by √dₖ keeps it soft.]] That is the 2-mark answer."),
        R("For self-check S4, add the numbers: raw [16, 0, 8] at dₖ = 64 gives about [0.9997, 0, 0.0003]; divided by 8 it becomes [2, 0, 1] and about [0.67, 0.09, 0.24]."),
      ], { source: "Contest 2 Q9; L13 S4" }),
  ]);

// ===== c06 · Contest 2 Q22 end to end =====
C("c06", "Attention by hand: the Contest 2 numerical",
  "Contest 2 Q22: scores [4, 0, 2] → ÷2 → [2, 0, 1] → weights [0.665, 0.090, 0.245] → output [0.910, 0.335]. Keep each weight with its own value.",
  [
    S("c06-why", "why", "The 3-mark question",
      st(code("q", "q = [0,2,0,0] · dₖ = 4", 500, 110), code("k", "k₁ = [0,2,0,0]  k₂ = [0,0,0,2]  k₃ = [2,1,0,0]", 500, 230),
        code("v", "v₁ = [1,0]  v₂ = [0,1]  v₃ = [1,1]", 500, 350), label("ans", "find the output vector", 500, 450, { tone: "look" })),
      [
        R("Contest 2 gave exactly this, for 3 marks. The values are the same as the worksheet's; ==only q and the keys changed==."),
        R("The instructor reuses questions, so expect this again, maybe with new numbers. ++Follow the same four steps and write every number.++"),
      ], { source: "Contest 2 Q22" }),
    S("c06-b1", "build", "Scores and scaling",
      tb("q22", { hidden: cells("q22", ...AC.slice(1)).filter((c) => !c.startsWith("sum:k")), reason: "q = [0,2,0,0] · dₖ = 4, so divide by 2" }),
      [
        R("q has a single 2, in position 2. So each score is 2 × (the key's second number). k₁: 2 × 2 = 4. k₂: 2 × 0 = 0. k₃: 2 × 1 = 2.", [appear(colCells("q22", "q · k", ["k₁", "k₂", "k₃"]))]),
        R("Divide by √4 = 2: [2, 0, 1]. ++These are the same scaled scores as the saturation example++, so you may already know the weights.", [appear(colCells("q22", "÷ 2", ["k₁", "k₂", "k₃"])), mark(colCells("q22", "÷ 2", ["k₁", "k₂", "k₃"]))]),
      ], { source: "Contest 2 Q22" }),
    S("c06-b2", "build", "Weights, then the blend",
      tb("q22", { hidden: [...colCells("q22", "eˣ"), ...colCells("q22", "share"), ...colCells("q22", "share × v")], reason: "careful: k₃ scored 2, so v₃ = [1,1] gets 0.245" }),
      [
        R("eˣ: e² = 7.389, e⁰ = 1, e¹ = 2.718. Sum 11.107. Weights 0.665, 0.090, 0.245.", [appear(colCells("q22", "eˣ"), colCells("q22", "share"))]),
        R("Blend: 0.665 × [1,0], 0.090 × [0,1], 0.245 × [1,1]. ==Keep each weight with its own value==: the 0.245 belongs to v₃.", [appear(colCells("q22", "share × v", ["k₁", "k₂", "k₃"]))]),
        R("Add columns: 0.665 + 0.245 = 0.910 and 0.090 + 0.245 = 0.335. Output [0.910, 0.335], the portal's answer.", [appear(cell("sum", "share × v")), mark(cell("sum", "share × v"))]),
      ], { source: "Contest 2 Q22" }),
    S("c06-watch", "watchout", "Watch out: three ways to lose the marks",
      st(code("w1", "skip ÷ 2 → [0.984, 0.133] ✗", 500, 140, { tone: "trap" }), code("w2", "0.245 on v₂ → [0.755, 0.335] ✗", 500, 260, { tone: "trap", hidden: true }),
        code("w3", "forget v₃ in column 1 → [0.665, …] ✗", 500, 380, { tone: "trap", hidden: true }), code("ok", "[0.910, 0.335] ✓", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Skip the scaling and softmax works on [4, 0, 2]: weights 0.867, 0.016, 0.117, output [0.984, 0.133]. !!Always divide first!!", []),
        R("Copy the worksheet's order, where the middle key scored 1, and you attach 0.245 to v₂. Forget that v₃ = [1,1] feeds both columns and column 1 stays at 0.665.", [appear("w2", "w3")]),
        R("Write a small table, one row per key, and fill it left to right. ++That layout prevents all three slips.++", [appear("ok")]),
      ], { source: "Contest 2 Q22 (slips recomputed)" }),
    S("c06-b3", "build", "Your turn: worksheet P1",
      tb("p1", { hidden: [...colCells("p1", "share × v"), cell("sum", "share × v")], reason: "q = [2,0,0,0] · v₁=[1,0] v₂=[0,1] v₃=[1,1]" }),
      [
        R("Practice P1. q = [2,0,0,0], so each score is 2 × (the key's first number): [4, 2, 0]. Scaled: [2, 1, 0]."),
        R("Weights 7.39, 2.72, 1 over 11.11: 0.665, 0.245, 0.090. ==This time the 0.090 belongs to v₃==, because k₃ scored lowest.", [mark(colCells("p1", "share", ["k₃"]))]),
        R("Each weighted value is filled in. ++Add the columns yourself++ on paper, then type your answer in the next scene.", [unmark(colCells("p1", "share", ["k₃"])), appear(colCells("p1", "share × v", ["k₁", "k₂", "k₃"]))]),
      ], { source: `${W} Practice P1` }),
    S("c06-check", "check", "Check: finish P1",
      st(code("r", "0.665·[1,0] + 0.245·[0,1] + 0.090·[1,1]", 500, 300)),
      [R("Add the three weighted values column by column. Type the output as [a, b].")],
      { check: {
        prompt: "q = [2,0,0,0]; k₁ = [2,0,0,0], k₂ = [1,0,0,0], k₃ = [0,0,1,0]; v₁ = [1,0], v₂ = [0,1], v₃ = [1,1]; dₖ = 4. Write the attention output, three decimals, as [a, b].",
        answer: "[0.755, 0.335]",
        why: "Scores [4, 2, 0], scaled [2, 1, 0], weights [0.665, 0.245, 0.090]. Column 1 = 0.665 + 0.090 = 0.755 (v₁ and v₃). Column 2 = 0.245 + 0.090 = 0.335 (v₂ and v₃). Output [0.755, 0.335].",
        wrong: { "[0.910, 0.335]": "That is the Contest 2 answer, where k₃ scored 2. Here k₃ scores 0, so v₃ gets only 0.090.", "[0.665, 0.245]": "v₃ = [1,1] adds 0.090 to both columns; include it." },
      }, source: `${W} Practice P1` }),
    S("c06-exam", "exam", "Exam line: the numerical layout",
      st(code("e1", "q·k → ÷√dₖ → eˣ → share → share × v", 500, 200), code("e2", "Q22 → [0.910, 0.335]", 500, 320), code("e3", "P1 → [0.755, 0.335]", 500, 420)),
      [
        R("[[Draw the five-column table, one row per key, and show every number; the final vector is worth the marks only with the working.]]"),
        R("Contest 2 printed no eˣ values, so carry e ≈ 2.718 and round the weights to three decimals. Check that the weights add up to 1 before blending.", [], YR("har key ki apni row, har weight apni value ke saath.")),
      ], { source: "Contest 2 Q22; L13 P1" }),
  ]);

// ===== c07 · Multi-head attention =====
const heads = Array.from({ length: 12 }, (_, i) => `h${i + 1}`);
C("c07", "Multi-head attention",
  "h heads run attention in parallel, each in dₖ = D / h dimensions (768/12 = 64, 512/8 = 64), each learning a different relationship; concatenate, then project.",
  [
    S("c07-why", "why", "One kind of match is not enough",
      st(chip("p", "a piece of sky", 500, 120), chip("c", "same colour", 200, 320), chip("pos", "next to it", 500, 320), chip("tx", "same texture", 800, 320),
        label("one", "one blend can mix only one way", 500, 450, { tone: "trap", hidden: true })),
      [
        R("A piece of sky relates to other pieces in several ways at once: ==same colour, right next to it, same texture==.", [arrow("p", "c"), arrow("p", "pos"), arrow("p", "tx")]),
        R("One attention computation gives one set of weights, so it can capture only one kind of relationship. ++We want several at the same time.++", [appear("one")]),
      ], { source: `${W} Part 3 (hook)` }),
    S("c07-build", "build", "Split the vector into twelve parts",
      st(box("d", "token vector: 768 numbers", 500, 90, { w: 380 }), heads.map((h, i) => chip(h, String(i + 1), 115 + i * 70, 230, H)),
        label("sz", "each part: 768 ÷ 12 = 64 numbers", 500, 300, H), box("cat", "join the 12 outputs: 768", 500, 410, { w: 380, hidden: true }), box("proj", "one final linear layer", 500, 520, { w: 340, hidden: true })),
      [
        R("Take a model width of 768 numbers per token. Instead of one big attention, run ==12 smaller ones side by side==, each with its own learned Q, K and V matrices.", [appear(heads)]),
        R("Each one works in 768 ÷ 12 = 64 numbers. So each runs the same four steps you know, with key size 64.", [appear("sz")]),
        R("Each learns its own relationship. Their 12 outputs of 64 are placed side by side, back to 768, then ++one more learned layer mixes them++.", [appear("cat"), appear("proj"), arrow("cat", "proj")]),
      ], { source: `${W} Part 3 (D = 768, h = 12 → 64)` }),
    S("c07-name", "name", "Name it: multi-head attention, head",
      st(code("f", "dₖ = D / h", 500, 160), code("e1", "768 / 12 = 64", 300, 290), code("e2", "512 / 8 = 64", 700, 290),
        label("why", "different heads → different relationships", 500, 410, { tone: "reason" })),
      [
        R("Each parallel attention is a **head**. Running several and joining them is **multi-head attention**."),
        R("With model width D and h heads, each head works in dₖ = D / h. The standard base image model: 768 / 12 = 64. The practice: 512 / 8 = 64. Each head learns a different relationship.", [mark("f")], YR("heads alag-alag rishte seekhte hain; dₖ = D ÷ h.")),
      ], { source: `${W} Part 3; P2(a)` }),
    S("c07-watch", "watchout", "Watch out: heads are not copies",
      st(code("t1", "heads = same relation, an ensemble ✗", 500, 180, { tone: "trap" }), code("t2", "each head: full 768 numbers ✗", 500, 300, { tone: "trap" }),
        code("ok", "own Q, K, V · 64 numbers · own relation ✓", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Two traps from the worksheet MCQs. One says the heads learn the same thing from different random starts, like an ensemble. Another gives each head the full 768.", []),
        R("Neither is right. ==Each head has its own projections and works in D / h numbers==, so heads specialise. ++Concatenate, then project.++", [appear("ok")]),
      ], { source: "L13 worksheet MCQ 8" }),
    S("c07-check", "check", "Check: dₖ per head",
      st(code("f", "dₖ = D / h", 500, 300)),
      [R("Practice P2(a). Divide the width by the number of heads and type the number.")],
      { check: {
        prompt: "A model has width D = 512 and uses 8 attention heads. What is dₖ, the key size of each head?",
        answer: "64",
        why: "Each head works in D / h dimensions: 512 / 8 = 64. The 8 head outputs of 64 numbers are joined back to 512, then one learned layer projects them.",
        wrong: { "512": "That is the whole model width; each head gets only a slice of it.", "4096": "That multiplies instead of dividing: 512 × 8." },
      }, source: `${W} Practice P2(a)` }),
    S("c07-exam", "exam", "Exam line: multi-head",
      st(code("e1", "h heads, dₖ = D / h", 500, 180), code("e2", "concat → linear projection", 500, 300)),
      [
        R("[[Multi-head attention runs h heads in parallel, each with its own Q, K, V in D/h dimensions, so each learns a different relationship; outputs are concatenated and projected.]]"),
        R("Numericals ask only the division: 512 with 8 heads is 64, 768 with 12 heads is 64. Show D / h before the answer."),
      ], { source: `${W} P2; L13 worksheet MCQ 8` }),
  ]);

// ===== c08 · Positional encoding =====
const toks = ["t1", "t2", "t3", "t4"];
C("c08", "Positional encoding",
  "Attention is permutation-equivariant (a set, no order), so a position vector is ADDED to each token before the encoder: sinusoidal (original) or learned (ViT).",
  [
    S("c08-why", "why", "Shuffle the input — does attention notice?",
      st(toks.map((t, i) => chip(t, ["sky", "tree", "dog", "grass"][i], 170 + i * 220, 150)), toks.map((t, i) => slot(`s${i}`, "", 170 + i * 220, 330, H)),
        label("q", "same blends, just reordered", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Four pieces of an image: sky, tree, dog, grass. Attention scores every pair by dot products. ==Nothing in those four steps looks at where a token sits.=="),
        R("Shuffle them: grass, dog, sky, tree. Each token still meets the same partners with the same scores, so ++each output is the same, only reordered++.", [fly("t4", "s0"), fly("t3", "s1"), fly("t1", "s2"), fly("t2", "s3"), appear("q")]),
      ], { source: `${W} Part 3 (positional encoding)` }),
    S("c08-pic", "picture", "Picture it: a tipped-out jigsaw",
      st(box("pz", "jigsaw pieces, no box picture", 500, 160, { w: 420 }), box("num", "grid number written on the back", 500, 340, { w: 440, hidden: true }),
        label("ok", "now order is recoverable", 500, 440, { tone: "reason", hidden: true })),
      [
        R("Tip a jigsaw out of its box. Every piece is there, but ==you can't tell where each one goes==: top-left and bottom-right look like just two pieces.", []),
        R("Write each piece's grid number on its back and the order comes back. ++The fix for attention is the same: attach the position to every token.++", [appear("num", "ok")]),
      ], { source: "New analogy for L13 Part 3" }),
    S("c08-build", "build", "Add a position vector to each token",
      st(chip("tok", "token: [0.2, 0.7, 0.1]", 260, 160), chip("pos", "position 5: [0.1, 0.0, 0.3]", 260, 300),
        code("plus", "+", 560, 230), chip("sum", "[0.3, 0.7, 0.4]", 800, 230, H), label("same", "same length, numbers added", 800, 310, { tone: "reason", hidden: true })),
      [
        R("Every position gets its own vector of the same length as a token. Here is a token and the vector for position 5 (small made-up numbers).", [mark("pos")]),
        R("Add them number by number: [0.2 + 0.1, 0.7 + 0.0, 0.1 + 0.3] = [0.3, 0.7, 0.4]. ==The length stays the same==; the position is mixed into the token.", [appear("sum", "same"), arrow("plus", "sum")]),
        R("Now two identical pieces in different places give different vectors, so ++attention can use the layout++. This happens once, before the encoder.", []),
      ], { source: `${W} Part 3 (token + position = encoder input); new numbers` }),
    S("c08-name", "name", "Name it: permutation equivariance, positional encoding",
      st(code("pe", "shuffle in → same outputs, shuffled", 500, 140), code("add", "encoder input = token + position", 500, 280, H),
        code("kinds", "sinusoidal (fixed) · learned", 500, 420, H)),
      [
        R("\"Shuffle the input and the outputs shuffle the same way\" is **permutation equivariance**. Attention has it, so on its own it treats tokens as a set."),
        R("The vector added for each position is the **positional encoding**. It is added, not joined on the end.", [appear("add")]),
        R("Two kinds: fixed sinusoidal waves (the original 2017 model) and learned position vectors (used by the image model in concept 10).", [appear("kinds")], YR("attention ko order nahi pata; position jodo, concat nahi.")),
      ], { source: `${W} Part 3; Key terms` }),
    S("c08-watch", "watchout", "Watch out: added, and the prediction does not change",
      st(code("t1", "concatenate the position ✗", 500, 150, { tone: "trap" }), code("t2", "token + position ✓", 500, 260, { tone: "reason" }),
        code("t3", "no positions + shuffled pieces → same class", 500, 400, { tone: "look", hidden: true })),
      [
        R("Exam options like \"concatenated to the token\". The worksheet is firm: ==it is an addition==, so the vector length does not change.", []),
        R("Practice P2(b): scramble the image pieces and leave out positions. Does the class change? No. ++The model literally cannot tell the scrambled order apart.++", [appear("t3")]),
      ], { source: `${W} Part 3; P2(b)` }),
    S("c08-exam", "exam", "Exam line: positional encoding",
      st(code("e1", "attention = permutation-equivariant", 500, 180), code("e2", "add (not concat) a position vector", 500, 300), code("e3", "sinusoidal or learned", 500, 420)),
      [
        R("[[Attention is permutation-equivariant, so it cannot tell token order; a positional encoding is added to each token before the encoder, sinusoidal or learned.]]"),
        R("Self-check S5 adds what breaks without it: for images position carries meaning, and a scrambled image would give the same prediction."),
      ], { source: `${W} S5` }),
  ]);

// ===== c09 · The encoder block =====
C("c09", "The transformer encoder block",
  "Block = multi-head self-attention → add → LayerNorm, then feed-forward (two linear layers, GELU) → add → LayerNorm; stack L blocks. LayerNorm, not BatchNorm.",
  [
    S("c09-why", "why", "One attention layer is not a whole model",
      st(box("in", "tokens + positions", 500, 90, { w: 300 }), box("att", "multi-head attention", 500, 220, { w: 320 }), label("q", "how do we stack many of these safely?", 500, 340, { tone: "look", hidden: true })),
      [
        R("Multi-head attention lets tokens share information. But a model needs depth: ==many such layers stacked==, plus some per-token processing in between.", [arrow("in", "att")]),
        R("Deep stacks are hard to train, as L6 showed with the degradation problem. ++We reuse the same fixes: a skip path and a normalisation step.++", [appear("q")]),
      ], { source: `${W} Part 3 (block)` }),
    S("c09-build", "build", "Build one block",
      st(box("x", "input x", 500, 50, { w: 200 }), box("mh", "multi-head attention", 500, 130, { w: 320, hidden: true }), box("a1", "add x back, then normalise", 500, 220, { w: 380, hidden: true }),
        box("ff", "feed-forward: linear, GELU, linear", 500, 330, { w: 460, hidden: true }), box("a2", "add back, then normalise", 500, 420, { w: 360, hidden: true }),
        box("stk", "repeat L times", 500, 530, { w: 260, hidden: true })),
      [
        R("Sublayer 1: multi-head attention mixes information across tokens. Then ==add its input x back== and normalise.", [appear("mh", "a1"), arrow("x", "mh"), arrow("mh", "a1")]),
        R("Sublayer 2 works on each token alone: a linear layer, a smooth activation called GELU (Gaussian error linear unit), another linear layer. Then add back and normalise again.", [appear("ff", "a2"), arrow("a1", "ff"), arrow("ff", "a2")]),
        R("That is one block. ++Stack L of them++ and you have the encoder. The output of each block is the input of the next.", [appear("stk"), arrow("a2", "stk")]),
      ], { source: `${W} Part 3 (encoder block diagram)` }),
    S("c09-name", "name", "Name it: transformer, encoder block, residual, LayerNorm",
      st(code("blk", "encoder block = attention + feed-forward", 500, 110), code("res", "residual: output = F(x) + x", 500, 230), code("ln", "LayerNorm: per token, across features", 500, 350),
        code("tr", "transformer = a stack of these blocks", 500, 470)),
      [
        R("The unit we built is an **encoder block**. The \"add x back\" is a **residual connection**, the ResNet skip from L6: add, not concatenate, a highway for the gradient."),
        R("The normalising step is **LayerNorm**: it normalises each token across its own features, so it does not depend on the batch size.", [mark("ln")]),
        R("A model built from stacked attention blocks is a **transformer**. Its encoder is L encoder blocks.", [], YR("block = attention + feed-forward, dono ke baad add aur LayerNorm.")),
      ], { source: `${W} Part 3; Key terms` }),
    S("c09-watch", "watchout", "Watch out: BatchNorm, and where the norm goes",
      st(code("bn", "BatchNorm in a transformer ✗", 500, 120, { tone: "trap" }), code("ln", "LayerNorm: batch-size independent ✓", 500, 230, { tone: "reason" }),
        code("post", "post-norm: add, then LayerNorm (2017)", 500, 370, H), code("pre", "pre-norm: LayerNorm before each sublayer", 500, 470, H)),
      [
        R("A worksheet trap lists BatchNorm in the block. ==Transformers use LayerNorm==, because it works per token and does not care how many images are in a batch.", []),
        R("A nuance: the original transformer normalises after each add (post-norm). Image models and most modern ones normalise before each sublayer (pre-norm), which ++trains more stably when very deep++.", [appear("post", "pre")]),
      ], { source: `${W} Part 3 nuance; L13 worksheet MCQ 12` }),
    S("c09-exam", "exam", "Exam line: the block",
      st(code("e1", "MHSA → add → LayerNorm", 500, 180), code("e2", "FFN (GELU) → add → LayerNorm", 500, 300), code("e3", "× L blocks", 500, 420)),
      [
        R("[[An encoder block is multi-head self-attention then a feed-forward layer, each wrapped in a residual add and a LayerNorm; L blocks form the encoder.]]"),
        R("If asked why LayerNorm: it normalises per token, independent of batch size. Why the residual: it is the L6 skip, so deep stacks still train."),
      ], { source: `${W} Part 3 takeaway; L13 worksheet MCQ 12` }),
  ]);

// ===== c10 · The ViT pipeline =====
const grid = Array.from({ length: 16 }, (_, i) => `g${i}`);
const gx = (i) => 110 + (i % 4) * 66, gy = (i) => 180 + Math.floor(i / 4) * 66;
const seqSlots = Array.from({ length: 6 }, (_, i) => `q${i}`);
C("c10", "The Vision Transformer, image to class",
  "ViT: patchify → flatten + shared linear patch embedding → prepend a learnable CLS token → add learned position embeddings → L encoder blocks → final CLS → MLP head → class.",
  [
    S("c10-why", "why", "A transformer reads sentences. Make the image one.",
      st(box("img", "image", 230, 300, { w: 220 }), code("sen", "\"the dog chased the ball\"", 680, 200), code("arr", "image → ? → sequence", 680, 380, { tone: "look", hidden: true })),
      [
        R("Transformers were built for sentences: a sequence of word tokens. An image is a grid of pixels, not a sequence."),
        R("The one idea of this lecture's image model: ==cut the image into squares and treat each square as a word==. Then the whole machinery of the last five concepts works unchanged.", [appear("arr")]),
      ], { source: `${W} Part 4 (hook)` }),
    S("c10-b1", "build", "Cut, flatten, embed",
      st(grid.map((g, i) => chip(g, String(i + 1), gx(i), gy(i), { w: 60 })), label("gl", "64×64 image → 16 squares of 16×16", 210, 110),
        code("flat", "16×16×3 = 768 numbers", 700, 200, H), box("lin", "one shared linear layer", 700, 320, { w: 340, hidden: true }),
        code("tokv", "→ a token of width D", 700, 440, H)),
      [
        R("Take a small 64 × 64 colour image and cut it into 16 × 16 squares: 4 across, 4 down, ==16 squares==.", [mark(grid)]),
        R("Flatten one square: 16 × 16 pixels × 3 colour channels = 768 numbers in a row.", [unmark(grid), mark("g0"), appear("flat")]),
        R("Pass each row of 768 through ++the same learned linear layer++. Out comes a token of width D. Every square uses the same layer.", [appear("lin", "tokv"), arrow("flat", "lin"), arrow("lin", "tokv")]),
      ], { source: `${W} Part 4 steps 1–2; new 64×64 example` }),
    S("c10-b2", "build", "Line the tokens up, add a summary token",
      st(seqSlots.map((s, i) => slot(s, "", 120 + i * 152, 150, { w: 140, hidden: true })), chip("cls", "summary", 160, 300, { w: 160, hidden: true }),
        ["t1", "t2", "t3", "t4"].map((t, i) => chip(t, `sq ${i + 1}`, 350 + i * 130, 300, { w: 110 })), chip("more", "…16", 880, 300, { w: 110 }),
        label("pos", "+ a learned position vector on every token", 500, 450, { tone: "reason", hidden: true })),
      [
        R("The 16 square tokens form a sequence, like words in a sentence (four are shown).", [fly("t1", "q1"), fly("t2", "q2"), fly("t3", "q3"), fly("t4", "q4"), fly("more", "q5")]),
        R("Now put ==one extra learnable token at the front==. It belongs to no square. Its job is to collect a summary of the whole image as the layers run.", [appear("cls"), fly("cls", "q0")]),
        R("Add a learned position vector to every token, including the summary one: 17 positions here. ++Now order is known.++", [appear("pos")]),
      ], { source: `${W} Part 4 steps 3–4` }),
    S("c10-b3", "build", "Run the encoder, read the summary",
      st(box("enc", "L encoder blocks", 500, 110, { w: 300 }), chip("c2", "summary", 500, 250, { w: 160, hidden: true }),
        box("head", "small classifier: 2 layers", 500, 380, { w: 360, hidden: true }), code("out", "class: \"dog\"", 500, 510, { tone: "look", hidden: true })),
      [
        R("The 17 tokens go through L encoder blocks. In every block, ==every square attends to every other==, and the summary token attends to all of them.", []),
        R("At the end, keep only the summary token's final vector. ++It has gathered information from the whole image.++", [appear("c2"), arrow("enc", "c2")]),
        R("A small two-layer classifier reads it and outputs the class. The square tokens are not read out at all.", [appear("head", "out"), arrow("c2", "head"), arrow("head", "out")]),
      ], { source: `${W} Part 4 steps 5–6` }),
    S("c10-name", "name", "Name it: patch, patch embedding, CLS token, MLP head, ViT",
      st(code("p", "patch = one square of the image", 500, 80), code("pe", "patch embedding = shared linear layer", 500, 180), code("cls", "CLS token = learnable summary token", 500, 280),
        code("mlp", "MLP head = small classifier on CLS", 500, 380), code("vit", "ViT = transformer on patch tokens", 500, 480)),
      [
        R("Each square is a **patch**. The shared linear layer that turns a flattened patch into a token is the **patch embedding**, the only image-specific learned step."),
        R("The extra summary token is the **CLS token** (CLS = classification). The small classifier on top is the **MLP head** (MLP = multi-layer perceptron)."),
        R("The whole thing is the **Vision Transformer** (ViT): a transformer applied to patch tokens. Not a new engine; the engine is the attention you computed by hand.", [], YR("image ko patches ki sentence banao, CLS aage lagao, CLS se class padho.")),
      ], { source: `${W} Part 4; Key insight` }),
    S("c10-watch", "watchout", "Watch out: no convolution stack, no pooling",
      st(code("bad", "flatten → conv layers → average pool ✗", 500, 140, { tone: "trap" }),
        code("good", "patchify → embed → CLS → positions", 500, 250, { tone: "reason" }), code("good2", "→ encoder → CLS → MLP head", 500, 320, { tone: "reason" }),
        label("dino", "trained CLS attends to the object: free maps (DINO)", 500, 440, H)),
      [
        R("A worksheet MCQ quotes a colleague: \"flatten patches, run conv layers, average-pool\". ==Both the convolutions and the pooling are wrong.== The six steps are below it.", []),
        R("A bonus fact: a trained CLS token attends mostly to the object, not the background. ++That gives a free attention map++, the seed of label-free segmentation in DINO (self-distillation with no labels, L15).", [appear("dino")]),
      ], { source: `${W} Part 4; L13 worksheet MCQ 15` }),
    S("c08-check", "check", "Check: scrambled pieces, no positions",
      st(chip("a", "patches in order", 280, 300), chip("b", "patches scrambled", 720, 300)),
      [R("A worksheet MCQ on the same idea. Does the answer change?")],
      { check: {
        prompt: "A ViT is fed its patch tokens in a random order, and the positional encodings are not added. Does the class prediction change, and why?",
        options: ["Yes: the patch-embedding layer gives different vectors at different sequence positions", "No: attention is order-blind, so the CLS token gets the same blend whatever the order", "No: the CLS token keeps its own position information", "Yes: LayerNorm statistics depend on the input order"],
        answer: 1,
        why: "Attention is permutation-equivariant: shuffling the tokens only shuffles the outputs, and the summary read for the class is unchanged. With no positional encodings nothing carries order, which is exactly why they must be added.",
        wrong: { 0: "One shared linear layer embeds every patch the same way wherever it sits.", 2: "Without positional encodings no token carries position information.", 3: "LayerNorm normalises each token by its own features; order never enters." },
      }, source: "L13 worksheet MCQ 7" }),
    S("c10-exam", "exam", "Exam line: the six steps",
      st(code("e1", "1 patchify · 2 flatten + linear embed", 500, 150), code("e2", "3 prepend CLS · 4 add positions", 500, 260), code("e3", "5 L encoder blocks · 6 CLS → MLP head", 500, 370)),
      [
        R("[[Draw the pipeline in six labelled steps: patchify, linear patch embedding, prepend CLS, add learned positions, L encoder blocks, CLS through the MLP head.]] That is self-check S6."),
        R("Mention that only patchify, the patch embedding, the CLS token and the position embeddings are image-specific; the rest is the standard transformer."),
      ], { source: `${W} S6` }),
  ]);

// ===== c11 · Token arithmetic and cost =====
C("c11", "Token arithmetic and the cost of small patches",
  "Tokens = (image ÷ patch)² + 1: 224/16 → 197, 256/16 → 257 (Contest 2 Q11), 384/32 → 145. Flattened patch = p × p × 3. Halving the patch: 4× tokens, about 16× attention.",
  [
    S("c11-why", "why", "The question always asks for numbers",
      st(code("q", "224 × 224 image · 16 × 16 patches · RGB", 500, 180), code("a", "patches? vector length? tokens?", 500, 300, { tone: "look" })),
      [
        R("Every ViT exam question gives an image size and a patch size, then asks three numbers: how many patches, how long each flattened patch is, and how many tokens go into the encoder."),
        R("++Four short formulas answer all three.++ We do the worksheet's 224 example first, then the 384 practice."),
      ], { source: `${W} Part 4 (patch and token arithmetic)` }),
    S("c11-build", "build", "224 with 16×16 patches",
      tb("tok", { hidden: [...cells("tok", "per side", "patches", "flattened", "tokens"), "384, 32×32", "224, 8×8"] }),
      [
        R("Patches per side = image side ÷ patch side = 224 ÷ 16 = 14.", [appear(cell("224, 16×16", "per side"))]),
        R("Patches = 14 × 14 = 196. Flattened patch = 16 × 16 × 3 = 768 numbers (ViT-Base also uses D = 768).", [appear(cell("224, 16×16", "patches"), cell("224, 16×16", "flattened"))]),
        R("Tokens = 196 patches ==+ 1 CLS== = 197.", [appear(cell("224, 16×16", "tokens")), mark(cell("224, 16×16", "tokens"))]),
        R("Practice P3: 384 ÷ 32 = 12 per side, 144 patches, 32 × 32 × 3 = 3072, and 145 tokens. ++Same four steps.++", [unmark(cell("224, 16×16", "tokens")), appear("384, 32×32", ...cells("tok", "per side", "patches", "flattened", "tokens").filter((c) => c.startsWith("384")))]),
      ], { source: `${W} Part 4 worked; S7; P3` }),
    S("c11-b2", "build", "Smaller patches: more detail, much more cost",
      tb("tok", { hidden: [...cells("tok", "per side", "patches", "flattened", "tokens").filter((c) => c.startsWith("224, 8")), "224, 8×8"], reason: "attention cost grows with tokens²" }),
      [
        R("Halve the patch side to 8 × 8 on the same 224 image: 28 per side, 784 patches. ==Four times the tokens.==", [appear("224, 8×8", cell("224, 8×8", "per side"), cell("224, 8×8", "patches"))]),
        R("Smaller patches keep finer detail, so accuracy usually rises. But the attention matrix is n × n: 4× the tokens means ++about 16× the attention work++.", [appear(cell("224, 8×8", "flattened"), cell("224, 8×8", "tokens")), mark(cell("224, 8×8", "patches"))]),
        R("Same story at 384: 16 × 16 patches give 576 tokens; 8 × 8 give 2304, four times as many, about 16× the cost (reflect R3).", []),
      ], { source: `${W} Reflect R3; L13 worksheet MCQ 10` }),
    S("c11-name", "name", "Name it: sequence length",
      st(code("f1", "per side = image ÷ patch", 500, 90), code("f2", "patches = (per side)²", 500, 190), code("f3", "flattened = p × p × 3", 500, 290),
        code("f4", "sequence length = patches + 1", 500, 390, { tone: "look" }), label("note", "the +1 is the CLS token", 500, 470, { tone: "reason" })),
      [
        R("The number of tokens fed to the encoder is the **sequence length**. With a CLS token it is the patch count plus one."),
        R("Write these four lines first in every answer. The flattened length uses 3 because colour images have three channels (red, green, blue).", [], YR("side ÷ patch, square karo, CLS ka +1 mat bhoolo.")),
      ], { source: `${W} Part 4` }),
    S("c11-watch", "watchout", "Watch out: the +1 and the ×3",
      st(code("w1", "256 tokens (forgot CLS) ✗", 500, 140, { tone: "trap" }), code("w2", "flattened 16×16 = 256 (forgot RGB) ✗", 500, 260, { tone: "trap" }),
        code("w3", "8×8 patches → cost ×4 (linear) ✗", 500, 380, { tone: "trap" }), code("ok", "tokens², and patches + 1", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Three slips. Forgetting the CLS token. Forgetting the 3 colour channels in the flattened length. ==Calling attention cost linear== in the token count.", []),
        R("Contest 2 Q11 sets the first trap directly: 256 is an option next to the right answer. ++Always finish with \"+ 1 CLS\".++", [appear("ok")]),
      ], { source: "Contest 2 Q11; L13 worksheet MCQs 4, 10" }),
    S("c11-check", "check", "Check: 256 × 256 image",
      st(code("q", "256 × 256 · 16 × 16 patches", 500, 300)),
      [R("A real Contest 2 question, 2 marks. Work it out on paper first.")],
      { check: {
        prompt: "A ViT gets a 256 × 256 image cut into 16 × 16 patches. What is the sequence length fed to the encoder, including the CLS token?",
        options: ["256", "257", "196", "197"],
        answer: 1,
        why: "Per side: 256 ÷ 16 = 16. Patches: 16 × 16 = 256. The encoder also gets the learnable CLS token in front, so the sequence length is 256 + 1 = 257. Each flattened patch has 16 × 16 × 3 = 768 numbers.",
        wrong: { 0: "256 is the patch count; it forgets the CLS token in front.", 2: "196 is the patch count for a 224 × 224 image (14 × 14).", 3: "197 is the 224 × 224 answer, not 256 × 256." },
      }, source: "Contest 2 Q11" }),
    S("c11-exam", "exam", "Exam line: token counts",
      st(code("e1", "224/16 → 14² = 196 → 197", 500, 150), code("e2", "256/16 → 16² = 256 → 257", 500, 260), code("e3", "384/32 → 12² = 144 → 145 · 3072", 500, 370)),
      [
        R("[[Show per side, patches, flattened length and sequence length, ending with + 1 for CLS.]] These four lines earn the full 2 marks."),
        R("For \"why are smaller patches more accurate but expensive\", say: more tokens keep finer detail, but attention cost grows with the square of the token count."),
      ], { source: "Contest 2 Q11; L13 S7, P3, R3" }),
  ]);

// ===== c12 · ViT vs CNN =====
const kern = Array.from({ length: 5 }, (_, i) => `ks${i}`);
C("c12", "ViT vs CNN: inductive bias and data",
  "CNNs build in locality and translation equivariance, so they learn well from small data; a ViT has almost no inductive bias, so it is data-hungry: pretrain and fine-tune (Contest 2 Q19).",
  [
    S("c12-why", "why", "ViT can win big, or lose to a plain ResNet",
      st(box("big", "huge dataset: ViT wins", 280, 220, { w: 320 }), box("small", "a few thousand images: ResNet wins", 700, 220, { w: 440 }),
        code("q", "same model, opposite results. Why?", 500, 400, { tone: "look", hidden: true })),
      [
        R("A ViT can beat the best convolutional neural networks (CNNs). It can also lose badly to a plain ResNet. ==The deciding factor is how much data you have.==", []),
        R("To see why, look at what each design assumes about images before it sees a single example.", [appear("q")]),
      ], { source: `${W} Part 5 (hook)` }),
    S("c12-build", "build", "What a convolution assumes for free",
      st(kern.map((k, i) => slot(k, "", 120 + i * 190, 160, { w: 170, hidden: true })), chip("k", "same 3×3", 120, 160, { w: 170 }),
        label("loc", "looks only at neighbours", 500, 260, { tone: "reason", hidden: true }), label("tr", "same detector everywhere", 500, 330, { tone: "reason", hidden: true }),
        code("vit", "attention: no window, no sliding", 500, 460, { tone: "trap", hidden: true })),
      [
        R("A convolution kernel looks only at a small window. That builds in a belief: ==nearby pixels belong together==.", [appear("loc")]),
        R("The same kernel slides across the whole image. So an edge detector found top-left also works bottom-right: ++a feature is the same wherever it appears++.", [fly("k", "ks2"), fly("k", "ks4"), appear("tr")]),
        R("Attention has neither belief. It compares every token with every token, and its only hint about space is the learned position vectors. It must learn image structure from examples.", [appear("vit")]),
      ], { source: `${W} Part 5` }),
    S("c12-b2", "build", "Accuracy against dataset size",
      st(label("y", "accuracy ↑", 90, 80), label("x", "dataset size (log) →", 820, 540),
        code("s", "small data: CNN ahead", 260, 400), code("m", "medium: still CNN", 500, 300, H), code("l", "huge / pretrained: ViT ahead", 720, 170, { tone: "look", hidden: true }),
        label("cross", "crossover", 640, 240, { tone: "reason", hidden: true })),
      [
        R("Plot accuracy against data size. On small data the CNN's correct beliefs make it learn fast, so ==the CNN is ahead==.", []),
        R("On medium datasets the CNN usually stays ahead.", [appear("m")]),
        R("Only with huge data, or large-scale pretraining then fine-tuning, does the ViT ++overtake++, because it can learn relationships the CNN's window rule would forbid.", [appear("l", "cross")]),
      ], { source: `${W} Part 5 (accuracy vs data figure)` }),
    S("c12-name", "name", "Name it: inductive bias, locality, translation equivariance, data-hungry",
      st(code("ib", "inductive bias = built-in assumptions", 500, 110), code("cnn", "CNN: locality + translation equivariance", 500, 230),
        code("vit", "ViT: almost none (learned positions)", 500, 350), code("dh", "→ ViT is data-hungry", 500, 470, { tone: "look" })),
      [
        R("Assumptions baked into an architecture are its **inductive bias**. A CNN has two: **locality** (nearby pixels relate) and **translation equivariance** (a feature is the same wherever it appears)."),
        R("A ViT has almost none, so it must learn them from data. It is **data-hungry**: it needs large data or pretraining.", [], YR("CNN ke paas image ki samajh pehle se; ViT ko data se seekhni padti hai.")),
      ], { source: `${W} Part 5; Key terms` }),
    S("c12-watch", "watchout", "Watch out: from scratch on a few thousand images",
      st(code("bad", "ViT-L from scratch on 3k–5k images ✗", 500, 150, { tone: "trap" }), code("g1", "fine-tune a pretrained ViT + heavy augmentation", 500, 290, { tone: "reason", hidden: true }),
        code("g2", "or a CNN", 500, 390, { tone: "reason", hidden: true }), label("why", "the property: weak inductive bias", 500, 480, H)),
      [
        R("Practice P4: a colleague wants ViT-Large from scratch on 5,000 chest X-rays. ==It will overfit and lose==, because it must learn what a CNN assumes for free.", []),
        R("Better: fine-tune a pretrained ViT with heavy augmentation and regularisation (L6, L11), or use a CNN. ++Near-miss option: \"too few parameters\"++; ViT-L has hundreds of millions.", [appear("g1", "g2", "why")]),
      ], { source: `${W} P4; S8` }),
    S("c12-check", "check", "Check: ViT-L from scratch",
      st(code("q", "ViT-L · from scratch · 3,000 images", 500, 300)),
      [R("A real Contest 2 question, worth 3 marks. Pick the reason.")],
      { check: {
        prompt: "A team trains ViT-L from scratch on 3,000 images, and it does worse than a ResNet. Why?",
        options: ["Attention cannot process images with fine detail", "ViT has weak inductive bias (no built-in locality prior) and is data-hungry", "ViT-L has too few parameters for the task", "The CLS token overfits to the background"],
        answer: 1,
        why: "A CNN builds in locality and translation equivariance, correct beliefs about images that make it data-efficient. A ViT has almost none, so it must learn image structure from data, and 3,000 images is far too few. Fine-tune a pretrained ViT or use a CNN.",
        wrong: { 0: "Given enough data or pretraining, ViTs handle images very well.", 2: "ViT-L is enormous; too many parameters for 3,000 images is closer to the truth.", 3: "The CLS token is not the cause; the missing built-in assumptions are." },
      }, source: "Contest 2 Q19" }),
    S("c12-exam", "exam", "Exam line: ViT vs CNN",
      st(code("e1", "CNN: locality + translation → small data", 500, 170), code("e2", "ViT: no bias → data-hungry → pretrain", 500, 290)),
      [
        R("[[The architecture question is a data-budget question: CNN (or a pretrained, fine-tuned ViT) on limited data; a ViT from scratch only with large data.]]"),
        R("Name the property for the marks: weak inductive bias. Then name both fixes: fine-tune a pretrained ViT with heavy augmentation, or use a CNN."),
      ], { source: "Contest 2 Q19; L13 P4, S8" }),
  ]);

// ===== c13 · Decide and the written answer =====
C("c13", "Decide: when to reach for what",
  "The worksheet's DECIDE table and CNN vs ViT table, plus the model written answer for \"ViT from scratch or fine-tuned CNN?\".",
  [
    S("c13-why", "why", "The paper hands you a situation",
      st(code("s", "\"edge device, real-time, little data…\"", 500, 220), code("a", "→ which tool?", 500, 340, { tone: "look" })),
      [
        R("Scenario MCQs describe a situation and ask what to reach for. The worksheet gives a decision table for exactly that."),
        R("Each row is something you already learned in this walk. ++Read the situation, find the matching row, then give its reason in one line.++"),
      ], { source: `${W} DECIDE` }),
    S("c13-build", "build", "The DECIDE table, row by row",
      tb("decide", { hidden: colCells("decide", "reach for") }),
      [
        R("Long-range relations → self-attention. Small data from scratch → a CNN, whose locality wins.", [appear(colCells("decide", "reach for", ["long-range relations", "small data, from scratch"]))]),
        R("Want a ViT with little data → a pretrained ViT plus augmentation. Order matters → positional encodings.", [appear(colCells("decide", "reach for", ["ViT but little data", "order matters"]))]),
        R("Training stalls with saturated softmax → ==check the ÷ √dₖ is there==. Many relation types → more heads.", [appear(colCells("decide", "reach for", ["softmax saturating", "many relation types"]))]),
        R("Edge or real-time → a CNN or a small hybrid, ++because attention cost is quadratic in tokens++.", [appear(cell("edge, real-time", "reach for"))]),
      ], { source: `${W} DECIDE` }),
    S("c13-b2", "build", "CNN vs ViT, side by side",
      tb("cmp", { hidden: [...cells("cmp", "ViT")] }),
      [
        R("The CNN column first: local convolution, built-in locality and translation, strong on small data, reach that grows with depth.", []),
        R("Now the ViT column, row by row. ==Every row is the opposite.==", [appear(cells("cmp", "ViT").slice(0, 3))]),
        R("Cost: a CNN pays for image resolution, a ViT pays for tokens squared. ++Best when: CNN for little data or edge, ViT for big data or strong pretraining.++", [appear(cells("cmp", "ViT").slice(3))]),
      ], { source: `${W} Part 5 table` }),
    S("c13-exam", "exam", "Model answer: ViT from scratch or fine-tuned CNN?",
      st(code("d", "1 choice: fine-tuned CNN (or pretrained ViT)", 500, 100), code("h", "2 why: ViT has almost no inductive bias", 500, 210, H),
        code("x", "3 so: 4,000 images too few → overfits", 500, 320, H), code("t", "4 CNN priors are correct → data-efficient", 500, 430, H)),
      [
        R("Self-check S8: \"4,000 images: ViT from scratch, or a fine-tuned CNN?\" [[Start with the choice: a fine-tuned CNN, or a pretrained ViT fine-tuned with heavy augmentation.]]", []),
        R("Then how it works: a ViT has almost no inductive bias, so from scratch it must learn image structure from data.", [appear("h")]),
        R("The consequence: 4,000 images is far too few, so it overfits and loses to the CNN.", [appear("x")]),
        R("The trade-off: the CNN's locality and translation equivariance are correct priors, so it is data-efficient. The architecture question is really a data-budget question.", [appear("t")]),
      ], { source: `${W} S8, P4` }),
  ]);

// ===== c14 · Recap and exam card =====
C("c14", "Recap and the exam card",
  "Five Contest 2 questions came from this block: V, √dₖ, 257 tokens, ViT data-hunger, attention by hand.",
  [
    S("c14-recap", "recap", "Recap: attention and ViT on one screen",
      st(code("r1", "conv: +2 px per layer · attention: global", 500, 70), code("r2", "Q looks · K offers · V contributes", 500, 160),
        code("r3", "softmax(QKᵀ/√dₖ) V", 500, 250), code("r4", "dₖ = D/h · positions added", 500, 340),
        code("r5", "tokens = (side ÷ patch)² + 1", 500, 430), code("r6", "ViT: weak bias → pretrain", 500, 520)),
      [
        R("Convolution is local; self-attention is global in one layer. Each token makes a query, a key and a value. Score by dot product, divide by √dₖ, softmax, blend the values."),
        R("Heads split the width: dₖ = D/h. Positions are added because attention is order-blind. A ViT is a transformer on patch tokens with a CLS token; tokens = patches + 1; it is data-hungry. The finish screen links the Practice Bank, Coding Guide and Syllabus PDFs."),
      ], { source: `${W} takeaways` }),
    S("c14-carry", "recap", "Where this goes next",
      st(box("detr", "DETR (L10): first transformer", 500, 90, { w: 420 }), box("clip", "CLIP (L15): image + text encoders", 500, 200, { w: 460 }),
        box("sam", "SAM (L17): ViT image encoder", 500, 310, { w: 420 }), box("dino", "DINO: CLS attention segments", 500, 420, { w: 420 }), box("hyb", "hybrid CNN + transformer", 500, 530, { w: 380 })),
      [
        R("You met a transformer before: DETR (DEtection TRansformer) in L10. Next, CLIP (Contrastive Language–Image Pre-training) matches an image encoder with a text encoder, and SAM (Segment Anything Model) uses a ViT image encoder with a prompt."),
        R("Self-supervised ViTs (DINO) give attention maps that segment objects without labels, and many modern backbones are hybrids: a CNN's data efficiency plus attention's global reach."),
      ], { source: `${W} Carry forward` }),
    S("c14-exam", "exam", "Exam card: what the paper asks from L13",
      st(code("x1", "Q4 [1]: V = content once matched", 500, 70), code("x2", "Q9 [2]: √dₖ stops softmax saturation", 500, 170),
        code("x3", "Q11 [2]: 256/16 → 257 tokens", 500, 270), code("x4", "Q19 [3]: weak bias, data-hungry", 500, 370), code("x5", "Q22 [3]: [0.910, 0.335]", 500, 470)),
      [
        R("[[Contest 2 took five questions from this lecture, 11 marks, and the instructor reuses questions.]] Expect the same five, with new numbers in Q11 and Q22."),
        R("Written answers come from the self-checks: the four steps, √dₖ, positional encoding, the six-step ViT pipeline, the 224 token count, and ViT vs CNN. The Practice Bank PDF on the finish screen has every pattern solved."),
      ], { source: "Contest 2 Q4, Q9, Q11, Q19, Q22; L13 S1–S8" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "CNN": "Convolutional neural network: a network built from sliding convolution kernels.",
  "SIFT": "Scale-invariant feature transform: a keypoint descriptor for matching (L4).",
  "GELU": "Gaussian error linear unit: the smooth activation used between the two linear layers of the feed-forward sublayer.",
  "CLS": "Classification: the CLS token is the extra learnable token whose final state is classified.",
  "MLP": "Multi-layer perceptron: a small stack of fully connected layers.",
  "ViT": "Vision Transformer: a transformer applied to image patches.",
  "DINO": "Self-distillation with no labels: a self-supervised ViT whose CLS attention maps segment objects (L15).",
  "DETR": "DEtection TRansformer: detection as set prediction with a transformer (L10).",
  "CLIP": "Contrastive Language–Image Pre-training: image and text encoders trained to match (L15).",
  "SAM": "Segment Anything Model: promptable segmentation with a ViT image encoder (L17).",
  "receptive field": "The stretch of input one output can see. Stacked 3×3 convs grow it by about 2 pixels per layer.",
  "token": "One position in the input sequence: a word in text, a patch in a ViT.",
  "self-attention": "A layer where every token relates to every other token directly, by matching queries to keys.",
  "query": "Q: a learned projection of a token describing what it is looking for.",
  "key": "K: a learned projection of a token describing what it offers for matching against queries.",
  "value": "V: a learned projection of a token holding the content it contributes once matched.",
  "dot product": "Multiply two vectors position by position and add: q·k. Big = good match.",
  "softmax": "Exponentiate each score and divide by the total, so the outputs are positive and add up to 1.",
  "attention weights": "The softmax outputs: how much of each value goes into the blend.",
  "scaled dot-product attention": "Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V: score, scale, soften, blend.",
  "attention matrix": "The n × n matrix of attention weights, \"who attends to whom\"; each row adds up to 1.",
  "saturation": "Softmax putting nearly all weight on one entry (one-hot), so gradients vanish. Prevented by ÷ √dₖ.",
  "head": "One of several attention computations run in parallel, each in D/h dimensions.",
  "multi-head attention": "h heads in parallel, each with its own Q, K, V, learning different relationships; concatenated and projected.",
  "permutation equivariance": "Shuffle the input tokens and the outputs shuffle the same way; why attention needs positions.",
  "positional encoding": "A position vector added (not concatenated) to each token: sinusoidal or learned (ViT).",
  "encoder block": "Multi-head self-attention then a feed-forward layer, each with a residual add and a LayerNorm.",
  "residual connection": "The L6 skip: add the input back, F(x) + x; a gradient highway.",
  "LayerNorm": "Normalises each token across its own features; independent of batch size (unlike BatchNorm).",
  "transformer": "A model built from stacked attention blocks.",
  "patch": "A fixed-size square of the image (e.g. 16×16): the ViT's token.",
  "patch embedding": "The shared linear layer that turns a flattened patch into a token; the only image-specific learned step.",
  "CLS token": "A learnable token prepended to the sequence; its final state summarises the image for the classifier.",
  "MLP head": "The small classifier that reads the final CLS vector.",
  "Vision Transformer": "ViT: patchify, embed, prepend CLS, add positions, run a transformer encoder, read CLS through an MLP head.",
  "sequence length": "The number of tokens fed to the encoder: patches + 1 for CLS.",
  "inductive bias": "Assumptions built into an architecture. CNNs have strong ones; ViTs almost none.",
  "locality": "The CNN assumption that nearby pixels relate.",
  "translation equivariance": "The CNN assumption that a feature is the same wherever it appears (one kernel slides everywhere).",
  "data-hungry": "Needing large data or pretraining, as a ViT does, because it must learn image structure.",
};

const links = [
  { label: "Coding Guide PDF", href: "/pdf/CV_Coding_Guide.pdf", note: "The 40% coding section: PyTorch syntax sheet, then the instructor's 10 CNN programs with verified outputs, twists and bugs" },
  { label: "Syllabus & Exam Guide PDF", href: "/pdf/CV_Syllabus_Exam_Guide.pdf", note: "Worksheets L1–L20 in about 3 pages each: concepts, DECIDE tables, traps, plus the last-hour sheet" },
  { label: "Numericals by Pattern PDF", href: "/pdf/CV_Numericals_by_Pattern.pdf", note: "Every numerical type in 46 patterns: method, one solved example, the usual slip, and the variants" },
  { label: "Practice Bank PDF", href: "/pdf/CV_Practice_Bank.pdf", note: "Every portal and worksheet MCQ sorted into 66 patterns, each with a solved real question, plus model written answers" },
];

const walk = { version: 2, title: "L13 · Attention and the Vision Transformer", glossary, concepts, data: { tables }, links };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
