// Generates walk.json for NLP block 03, RNN, LSTM, GRU and seq2seq (walkthrough v2,
// research/walkthrough-v2/spec.md §7).
// Edit this file, then run:  node lessons/nlp-03-rnn-lstm/build_walk.mjs
// and check with:            node lessons/nlp-03-rnn-lstm/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Table stages use data.tables (cells "<head>:<col>"). No lesson.js and no film: no legacyStep.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tb = (ref, o = {}) => ({ kind: "table", ref, ...o });
const R = (txt, moves, hinglish) => {
  const r = { text: txt };
  if (hinglish) r.hinglish = hinglish;
  if (moves && moves.length) r.moves = moves;
  return r;
};
const appear = (...ids) => ({ do: "appear", ids });
const hide = (...ids) => ({ do: "hide", ids });
const dim = (...ids) => ({ do: "dim", ids });
const undim = (...ids) => ({ do: "undim", ids });
const mark = (...ids) => ({ do: "mark", ids });
const unmark = (...ids) => ({ do: "unmark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cells = (name, ...cols) => tables[name].rows.flatMap((r) => cols.map((c) => `${r.head}:${c}`));
const rowIds = (name, ...heads) => heads.flatMap((h) => [h, ...tables[name].cols.map((c) => `${h}:${c}`)]);
const cell = (row, col) => `${row}:${col}`;

// c01: Bag of Words cannot tell the two sentences apart (block 01).
T("bow", ["dog", "bites", "man"], [
  ["Dog bites man", "1", "1", "1"],
  ["Man bites dog", "1", "1", "1"],
], { corner: "counts" });
// c02: the portal's shapes (Quiz 06 Q3): embedding 6, hidden 4.
T("shapes", ["multiplies", "shape", "numbers"], [
  ["Wₓ", "xₜ (6)", "4 × 6", "24"],
  ["Wₕ", "hₜ₋₁ (4)", "4 × 4", "16"],
  ["b", "(added)", "4", "4"],
  ["total", "", "", "44"],
]);
// c03: Sample Paper A9, hₜ = 0.5·hₜ₋₁ + xₜ on 2, 4, 2.
T("lin", ["xₜ", "0.5·hₜ₋₁ + xₜ", "hₜ"], [
  ["t = 1", "2", "0.5·0 + 2", "2"],
  ["t = 2", "4", "0.5·2 + 4", "5"],
  ["t = 3", "2", "0.5·5 + 2", "4.5"],
]);
// c03: a tanh RNN (notes, new example): hₜ = tanh(1·xₜ + 0.5·hₜ₋₁) on 1, 0, −1.
T("tanh", ["xₜ", "a = xₜ + 0.5·hₜ₋₁", "hₜ = tanh(a)"], [
  ["t = 1", "1", "1 + 0 = 1", "0.7616"],
  ["t = 2", "0", "0 + 0.3808 = 0.3808", "0.3634"],
  ["t = 3", "−1", "−1 + 0.1817 = −0.8183", "−0.6741"],
]);
// c04: one weight, one example (new example): h = w·x, x = 2, y = 3, w = 1, α = 0.1.
T("upd", ["value"], [
  ["guess h = w·x", "1 × 2 = 2"],
  ["L = ½(h − y)²", "½(2 − 3)² = 0.5"],
  ["dL/dh = h − y", "2 − 3 = −1"],
  ["dh/dw = x", "2"],
  ["dL/dw", "−1 × 2 = −2"],
  ["new w", "1 − 0.1 × (−2) = 1.2"],
  ["new h, new L", "2.4, 0.18"],
], { corner: "step" });
// c05 and c13: Sample Paper B5, w = 0.5, x = (1, 2, 3), L = ½(h₃ − 4)².
T("b5f", ["xₜ", "hₜ = 0.5·hₜ₋₁ + xₜ"], [
  ["t = 1", "1", "0.5·0 + 1 = 1"],
  ["t = 2", "2", "0.5·1 + 2 = 2.5"],
  ["t = 3", "3", "0.5·2.5 + 3 = 4.25"],
  ["loss", "", "½(4.25 − 4)² = 0.03125"],
]);
T("b5g", ["hₜ₋₁", "∂hₜ/∂w = hₜ₋₁ + 0.5·∂hₜ₋₁/∂w"], [
  ["t = 1", "0", "0 + 0.5·0 = 0"],
  ["t = 2", "1", "1 + 0.5·0 = 1"],
  ["t = 3", "2.5", "2.5 + 0.5·1 = 3"],
  ["dL/dw", "", "(4.25 − 4) × 3 = 0.75"],
]);
// c06: products of per-step factors (notes table).
T("pow", ["steps", "product"], [
  ["0.5", "49", "≈ 1.8 × 10⁻¹⁵"],
  ["0.25", "10", "≈ 9.5 × 10⁻⁷"],
  ["1.5", "50", "≈ 6.4 × 10⁸"],
  ["2", "50", "≈ 1.1 × 10¹⁵"],
], { corner: "factor" });
// c06: Sample Paper A10, clip (12, 16) by norm, threshold 5.
T("clip", ["value"], [
  ["g", "(12, 16)"],
  ["‖g‖", "√(144 + 256) = 20"],
  ["20 > 5?", "yes: rescale"],
  ["scale", "5 ÷ 20 = 0.25"],
  ["new g", "(3, 4)"],
  ["new ‖g‖", "√(9 + 16) = 5"],
], { corner: "step" });
// c08: one LSTM step on three memory slots (illustrative gate values, new example).
T("slots", ["slot 1", "slot 2", "slot 3"], [
  ["Cₜ₋₁", "0.8", "0.6", "−0.5"],
  ["fₜ", "1", "0", "0.5"],
  ["fₜ ⊙ Cₜ₋₁", "0.8", "0", "−0.25"],
  ["iₜ", "0", "1", "0"],
  ["C̃ₜ", "0.3", "−0.9", "0.2"],
  ["iₜ ⊙ C̃ₜ", "0", "−0.9", "0"],
  ["Cₜ", "0.8", "−0.9", "−0.25"],
]);
T("slots2", ["slot 1", "slot 2", "slot 3"], [
  ["Cₜ", "0.8", "−0.9", "−0.25"],
  ["oₜ", "1", "0", "0"],
  ["tanh(Cₜ)", "0.664", "−0.716", "−0.245"],
  ["hₜ", "0.664", "0", "0"],
]);
// c09: Contest 2 Q8, one unit: xₜ = 1, hₜ₋₁ = 0.5, Cₜ₋₁ = 1, biases 0.
T("step", ["pre-activation", "value"], [
  ["fₜ", "1·1 + 2·0.5 = 2", "σ(2) = 0.8808"],
  ["iₜ", "−1·1 + 2·0.5 = 0", "σ(0) = 0.5"],
  ["C̃ₜ", "2·1 − 2·0.5 = 1", "tanh(1) = 0.7616"],
  ["oₜ", "1·1 + 1·0.5 = 1.5", "σ(1.5) = 0.8176"],
  ["Cₜ", "0.8808·1 + 0.5·0.7616", "1.2616"],
  ["hₜ", "0.8176·tanh(1.2616)", "0.8176·0.8515 = 0.696"],
]);
// c09: Sample Paper A11, input 10, hidden 20.
T("lstmp", ["count"], [
  ["one gate: weights", "20 × (20 + 10) = 600"],
  ["one gate: bias", "20"],
  ["one gate", "600 + 20 = 620"],
  ["four gates", "4 × 620 = 2,480"],
], { corner: "piece" });
// c10: one GRU step (new example): xₜ = 1, hₜ₋₁ = 0.5.
T("gru", ["pre-activation", "value"], [
  ["zₜ", "1·1 − 2·0.5 = 0", "σ(0) = 0.5"],
  ["rₜ", "−1·1 − 2·0.5 = −2", "σ(−2) = 0.1192"],
  ["h̃ₜ", "1·1 + 1·(0.1192·0.5)", "tanh(1.0596) = 0.7855"],
  ["hₜ", "0.5·0.5 + 0.5·0.7855", "0.6428"],
]);
// c10: the comparison (notes, RNN vs LSTM, plus GRU).
T("cmp", ["RNN", "LSTM", "GRU"], [
  ["memory", "hₜ", "hₜ and Cₜ", "hₜ"],
  ["gates", "none", "3: f, i, o", "2: z, r"],
  ["update", "rewrite", "erase + add", "blend"],
  ["gradient", "fades fast", "kept if f ≈ 1", "kept if z ≈ 0"],
  ["parameters", "620", "2,480", "1,860"],
  ["long gaps", "≈ 10–20 steps", "100s of steps", "like LSTM"],
  ["speed", "fastest", "slowest", "in between"],
], { corner: "10 → 20" });
// c12: Worksheet Q4(g): T = 25 states of d = 128.
T("count", ["numbers"], [
  ["one context vector", "128"],
  ["all 25 encoder states", "25 × 128 = 3,200"],
  ["how many times more", "3,200 ÷ 128 = 25"],
], { corner: "what the decoder can use" });
// c12: the limitation → fix chain.
T("chain", ["fix"], [
  ["BoW ignores order", "RNN with a hidden state"],
  ["RNN gradients vanish", "LSTM / GRU gates"],
  ["gradients explode", "clipping by norm"],
  ["full BPTT costs too much", "truncated BPTT"],
  ["one fixed context vector", "attention (block 04)"],
  ["one step at a time", "Transformer (block 05)"],
], { corner: "limitation" });
// c13: the faded worked example. Round 1 = Sample B5; round 2 = notes Practice Q2; round 3 = new.
T("r1", ["xₜ", "hₜ", "∂hₜ/∂w"], [
  ["t = 1", "1", "1", "0"],
  ["t = 2", "2", "2.5", "1"],
  ["t = 3", "3", "4.25", "3"],
  ["result", "", "L = 0.03125", "dL/dw = 0.75"],
]);
T("r2", ["xₜ", "hₜ", "∂hₜ/∂w"], [
  ["t = 1", "2", "2", "0"],
  ["t = 2", "0", "1", "2"],
  ["t = 3", "1", "1.5", "2"],
  ["result", "", "L = 0.125", "dL/dw = 1.0"],
]);
T("r3", ["xₜ", "hₜ", "∂hₜ/∂w"], [
  ["t = 1", "2", "2", "0"],
  ["t = 2", "2", "3", "2"],
  ["t = 3", "0", "1.5", "4"],
  ["result", "", "L = 0.125", "dL/dw = −2"],
]);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const SEQ = "Sequence Models PDF p. 1 (handwritten)";
const LSTMPDF = "LSTM PDF";

// ===== c01 · Sequences: why order needs memory =====
C("c01", "Sequences: why order needs memory",
  "Sequence modelling: models whose output depends on the order of the input. Name the task shape: many-to-one (sentiment), one-to-many (captioning), many-to-many (tagging; translation with different lengths).",
  [
    S("c01-why", "why", "Same words, different news",
      st(code("s1", "Dog bites man", 500, 150), code("s2", "Man bites dog", 500, 290, H),
        label("same", "the same three words", 500, 380, { tone: "look", hidden: true }),
        label("diff", "one is normal, one is front-page news", 500, 440, { tone: "trap", hidden: true })),
      [
        R("Read this short headline: `Dog bites man`. Nothing surprising. Now swap the first and last words.", [mark("s1")]),
        R("`Man bites dog` uses exactly the same three words, yet it means something very different. ++The order of the words carries the meaning.++", [unmark("s1"), appear("s2", "same", "diff")]),
        R("So a model for language must notice order. This block builds models that read words in order and remember what they have read."),
      ], { source: "Portal Quiz 03 Q1 and Quiz 06 Q1 (\"Dog bites man\")" }),
    S("c01-build1", "build", "Counting words loses the order",
      tb("bow", { hidden: rowIds("bow", "Man bites dog"), reason: "Bag of Words: count each word" }),
      [
        R("Recall Bag of Words from block 01: count how often each word appears. For `Dog bites man` the counts are 1, 1 and 1.", [mark(...cells("bow", "dog", "bites", "man").slice(0, 3))]),
        R("Now count `Man bites dog`. Again 1, 1 and 1. ==The two rows are identical==, so any model fed these counts must treat both sentences the same.", [appear(...rowIds("bow", "Man bites dog"))]),
        R("Averaging the word vectors fails the same way: the same vectors, added in any order, give the same average. ++Order is thrown away by design.++", [set("reason", "averaged word vectors: also identical")]),
      ], { source: "Notes 03-rnn-lstm, Introduction to sequence modelling; portal Quiz 06 Q1" }),
    S("c01-build2", "build", "A reader that keeps a running note",
      st(chip("w1", "Dog", 300, 120), chip("w2", "bites", 500, 120), chip("w3", "man", 700, 120),
        box("note", "note: (empty)", 500, 280, { w: 520 }),
        code("other", "Man bites dog → note: a man bit a dog", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Instead, read one word at a time, left to right, and keep a short note. After `Dog`, the note says a dog is involved.", [mark("w1"), set("note", "note: a dog …")]),
        R("After `bites`, the note says the dog did the biting. After `man`, it says a dog bit a man. Each new note is built from the old note plus the new word.", [unmark("w1"), trace("w2", "w3"), set("note", "note: a dog bit a man")]),
        R("Read the other sentence the same way and the final note is different. ++A note that is updated in order remembers who did what.++", [appear("other")]),
      ]),
    S("c01-name", "name", "Name it: sequence modelling and task shapes",
      st(text("t1", "a review's words → one label (positive)", 560, 130, H), text("t2", "one photo → a caption, word by word", 560, 230, H),
        text("t3", "each word → its own tag (noun, verb …)", 560, 330, H), text("t4", "an English sentence → a Hindi one, other length", 560, 430, H),
        label("n1", "many-to-one", 90, 130, { tone: "look", hidden: true }), label("n2", "one-to-many", 90, 230, { tone: "look", hidden: true }),
        label("n3", "many-to-many", 90, 330, { tone: "look", hidden: true }), label("n4", "many-to-many", 90, 430, { tone: "look", hidden: true })),
      [
        R("Data whose order matters is a sequence: words, characters, prices over days. Building models whose output depends on that order is **sequence modelling**.", [appear("t1", "t2", "t3", "t4")]),
        R("Exam answers name the task's shape. A whole review in, one label out is **many-to-one**. One photo in, a caption out is **one-to-many**.", [appear("n1", "n2")]),
        R("One tag per word is **many-to-many**. Translation is many-to-many too, but the two lengths can differ.", [appear("n3", "n4")], YR("order badla, matlab badla. Isliye sequence model chahiye.")),
      ], { source: "Notes 03-rnn-lstm, task shapes table" }),
    S("c01-check", "check", "Check: pick the shape",
      st(code("q", "\"Great phone, poor battery, would not buy.\"", 500, 220), label("l", "→ positive or negative?", 500, 310)),
      [R("A model reads this whole review and outputs one word: positive or negative.")],
      { check: {
        prompt: "What is the shape of this sentiment task?",
        options: ["One-to-many", "Many-to-one", "Many-to-many with one output per word", "One-to-one"],
        answer: 1,
        why: "Many words go in, and one label comes out after the last word, so it is many-to-one. The model reads the whole review in order, then decides once. Captioning is the reverse (one in, many out), and tagging gives one output per word.",
        wrong: { 0: "One-to-many takes one input, such as a photo, and writes many outputs. Here many words go in.", 2: "That would give a label for every word. Sentiment gives one label for the whole review.", 3: "One-to-one ignores sequences entirely. The review is many words." },
      } }),
    S("c01-exam", "exam", "Exam line: why sequences need a new model",
      st(code("e1", "BoW and averaging: order-blind", 500, 160), code("e2", "fix: read in order, keep a memory", 500, 260), code("e3", "say the task shape", 500, 360)),
      [
        R("[[BoW and averaged word vectors ignore word order by design: Dog bites man equals Man bites dog.]] The fix is a model that reads words in order and keeps a running memory."),
        R("When a question gives a task, state its shape first: many-to-one, one-to-many or many-to-many. Then say which output the model uses."),
      ], { source: "Notes 03-rnn-lstm, Exam tip (portal Quiz 01 Q8, Quiz 03 Q1)" }),
  ]);

// ===== c02 · The RNN cell =====
const chain = (o = {}) => [
  chip("h0", "h₀ = 0", 80, 300, o.h0 ?? {}),
  box("c1", o.cell ?? "cell", 250, 300, o.c1 ?? {}), box("c2", o.cell ?? "cell", 500, 300, o.c ?? {}), box("c3", o.cell ?? "cell", 750, 300, o.c ?? {}),
  chip("h1", "h₁", 375, 300, o.h ?? {}), chip("h2", "h₂", 625, 300, o.h ?? {}), chip("h3", "h₃", 900, 300, o.h ?? {}),
  chip("x1", "Dog", 250, 470), chip("x2", "bites", 500, 470), chip("x3", "man", 750, 470),
];
C("c02", "The RNN cell: one step, used again and again",
  "RNN: hₜ = tanh(Wₓ·xₜ + Wₕ·hₜ₋₁ + b), h₀ = 0, the same weights at every time step; Wₓ is hidden × input, Wₕ is hidden × hidden; parameters d_h(d_x + d_h + 1).",
  [
    S("c02-why", "why", "A note that travels from word to word",
      st(chip("w1", "Dog", 300, 140), chip("w2", "bites", 500, 140), chip("w3", "man", 700, 140),
        box("n", "note", 500, 330, { w: 200 }), label("q", "how do we turn the note into numbers?", 500, 430, { tone: "look", hidden: true })),
      [
        R("A computer cannot keep an English note. Every word is already a vector, a list of numbers (block 02). So the note must be a list of numbers too.", [trace("w1", "w2", "w3")]),
        R("We need one small calculation that takes the old note and the new word and produces the new note. ==Then we run that same calculation at every word.== That is the whole idea of this block's first model.", [appear("q")]),
      ], { source: "Notes 03-rnn-lstm, Big picture" }),
    S("c02-picture", "picture", "Picture a friend with one page of notes",
      st(box("page", "one notebook page", 500, 180), label("p1", "rewritten after every sentence", 500, 250, H),
        label("p2", "recent events: clear", 330, 380, { tone: "reason", hidden: true }), label("p3", "page-one events: faded", 680, 380, { tone: "trap", hidden: true })),
      [
        R("You read a long story aloud to a friend. She may keep only one notebook page of notes. After each sentence she rewrites the page using the old page and the new sentence.", [appear("p1")]),
        R("Recent events stay clear on her page. ++Things from the first chapter fade++, because the page has been rewritten so many times. Keep this picture: it explains this block's main problem later.", [appear("p2", "p3")]),
      ], { source: "Notes 03-rnn-lstm, Analogy" }),
    S("c02-build1", "build", "One step of the calculation",
      st(chip("hp", "hₜ₋₁", 90, 300), label("hp-l", "old note", 90, 360),
        chip("x", "xₜ", 420, 500), label("x-l", "this word (a vector)", 620, 500),
        box("mix", "Wₓ·xₜ + Wₕ·hₜ₋₁ + b", 420, 300, H),
        box("sq", "squash to −1…1", 700, 300, H),
        chip("hn", "hₜ", 920, 300, H), label("hn-l", "new note", 920, 360, H)),
      [
        R("The old note is a vector called hₜ₋₁, read 'h at step t minus 1', the step before. The new word arrives as a vector xₜ, 'x at step t'."),
        R("Each is multiplied by its own grid of learned numbers, a matrix: Wₓ for the word and Wₕ for the old note. The two results are added, plus one more learned vector b.", [appear("mix"), arrow("hp", "mix"), arrow("x", "mix")]),
        R("Finally every number is squashed into the range −1 to 1, so values never grow out of control. ==The result is the new note hₜ.==", [appear("sq", "hn", "hn-l"), arrow("mix", "sq"), arrow("sq", "hn")]),
      ], { source: "Notes 03-rnn-lstm, The recurrence" }),
    S("c02-build2", "build", "The same step, run at every word",
      st(chain({ h: H, c: H }), label("same", "the same Wₓ, Wₕ and b in every copy", 500, 170, { tone: "reason", hidden: true }),
        label("all", "has seen all three words", 870, 380, { tone: "look", hidden: true })),
      [
        R("Start with an empty note, h₀ = 0, a vector of zeros. Step 1 takes `Dog` and h₀ and makes h₁.", [mark("h0"), appear("h1"), arrow("h0", "c1"), arrow("x1", "c1"), arrow("c1", "h1")]),
        R("Step 2 takes `bites` and h₁, and makes h₂. Step 3 takes `man` and h₂, and makes h₃. Each note is passed on to the next step.", [unmark("h0"), appear("c2", "c3", "h2", "h3"), arrow("h1", "c2"), arrow("x2", "c2"), arrow("c2", "h2"), arrow("h2", "c3"), arrow("x3", "c3"), arrow("c3", "h3")]),
        R("These are not three different networks. ++It is one calculation drawn three times, with the same weights.++ That is why it can read a sentence of any length.", [appear("same")]),
        R("h₃ was made last, so it carries something from all three words.", [appear("all"), mark("h3")]),
      ], { source: `${SEQ}: the loop picture and "Python is a Programming ___"` }),
    S("c02-build3", "build", "How big is each matrix?",
      tb("shapes", { hidden: [...cells("shapes", "shape", "numbers"), "total"], reason: "word vector: 6 numbers · note: 4 numbers" }),
      [
        R("Take your teacher's quiz numbers: each word vector has 6 numbers and the note has 4. Wₓ must turn 6 numbers into 4, so it has 4 rows and 6 columns.", [appear(cell("Wₓ", "shape"), cell("Wₓ", "numbers"))]),
        R("Wₕ turns the 4-number note into 4 numbers: 4 × 4. And b adds one number to each of the 4 slots.", [appear(cell("Wₕ", "shape"), cell("Wₕ", "numbers"), cell("b", "shape"), cell("b", "numbers"))]),
        R("Total: 24 + 16 + 4 = 44 learned numbers. ++Rule: note size × (word size + note size + 1).++ For word size 10 and note size 20: 20 × 31 = 620.", [appear("total", cell("total", "numbers")), set("reason", "20 × (10 + 20 + 1) = 620")]),
      ], { source: "Portal Quiz 06 Q3 (embedding_dim = 6, hidden_dim = 4); notes parameter count" }),
    S("c02-name", "name", "Name it: RNN, hidden state, time step",
      st(chain()),
      [
        R("This reader is a recurrent neural network, an **RNN**. 'Recurrent' means it runs again and again, feeding its own note back in.", [set("c1", "RNN"), set("c2", "RNN"), set("c3", "RNN")]),
        R("Its note is the **hidden state** hₜ: hidden, because it is the model's private memory, not an answer.", [mark("h1", "h2", "h3")]),
        R("Each position in the sentence is one **time step** t. `Dog` is step 1, `bites` step 2, `man` step 3.", [unmark("h1", "h2", "h3"), trace("x1", "x2", "x3")]),
      ], { source: "Notes 03-rnn-lstm, RNN" }),
    S("c02-name2", "name", "Name it: tanh, bias, shared weights, unrolling",
      st(chain({ cell: "RNN" }), code("eq", "hₜ = tanh(Wₓ·xₜ + Wₕ·hₜ₋₁ + b)", 500, 70, H)),
      [
        R("The squash is **tanh**: it maps any number into the range −1 to 1. The extra learned vector b is the **bias**.", [appear("eq")]),
        R("Using one Wₓ, Wₕ and b at every step is **shared weights**. That is why one RNN can read 3 words or 300.", [mark("c1", "c2", "c3")]),
        R("Drawing the loop as a chain of copies, one per time step, is **unrolling**.", [unmark("c1", "c2", "c3")], YR("ek hi cell, har word par dobara; memory aage pass hoti hai.")),
      ], { source: `Notes 03-rnn-lstm, RNN; ${LSTMPDF} p. 1 ("a chain of copies of the same network")` }),
    S("c02-watch", "watchout", "Watch out: rows are the hidden size",
      st(code("ok", "Wₓ: (4 × 6) times 6 numbers → 4 numbers", 500, 160),
        code("bad", "(6 × 4) times 6 numbers → does not fit", 500, 280, { tone: "trap", hidden: true }),
        label("rule", "rows = hidden size · columns = what it multiplies", 500, 390, { tone: "reason", hidden: true })),
      [
        R("A matrix with r rows and c columns takes c numbers in and gives r numbers out. Wₓ takes the word (6) and gives the hidden state (4): ==4 × 6==.", [mark("ok")]),
        R("!!Writing (6, 4) is the classic slip!!. It cannot multiply a 6-number word. Wₕ is always hidden × hidden, here 4 × 4.", [unmark("ok"), appear("bad", "rule")]),
      ], { source: "Portal Quiz 06 Q3" }),
    S("c02-check", "check", "Check: the shapes",
      st(code("g", "word vectors: 8 numbers · hidden state: 3 numbers", 500, 220), code("f", "hₜ = tanh(Wₓ·xₜ + Wₕ·hₜ₋₁ + b)", 500, 330)),
      [R("Use the rule you just saw: rows are the hidden size.")],
      { check: {
        prompt: "What are the shapes of Wₓ and Wₕ?",
        options: ["(8, 3) and (3, 3)", "(3, 8) and (3, 3)", "(3, 8) and (8, 8)", "(3, 3) and (3, 8)"],
        answer: 1,
        why: "Wₓ turns the 8-number word into the 3-number hidden state, so it has 3 rows and 8 columns: (3, 8). Wₕ turns the hidden state into a new hidden state: (3, 3). Rows are always the hidden size.",
        wrong: { 0: "(8, 3) has the rows and columns swapped; it could not multiply an 8-number word.", 2: "Wₕ multiplies the hidden state (3 numbers), not the word, so it is 3 × 3.", 3: "These are swapped between Wₓ and Wₕ." },
      } }),
    S("c02-exam", "exam", "Exam line: the RNN equation",
      st(code("e1", "hₜ = tanh(Wₓ·xₜ + Wₕ·hₜ₋₁ + b), h₀ = 0", 500, 140), code("e2", "yₜ = softmax(W_y·hₜ + c)  (if an output is needed)", 500, 240, H),
        code("e3", "parameters = d_h·(d_x + d_h + 1)", 500, 340, H)),
      [
        R("[[Write hₜ = tanh(Wₓxₜ + Wₕhₜ₋₁ + b) with h₀ = 0, and say the same weights are shared across all time steps.]]"),
        R("If the task needs an output at a step, add yₜ = softmax(W_y·hₜ + c), using softmax from block 02. For parameter questions use the count: hidden size times (input + hidden + 1).", [appear("e2", "e3")]),
      ], { source: "Notes 03-rnn-lstm, The recurrence" }),
  ]);

// ===== c03 · Forward propagation by hand =====
C("c03", "Forward propagation by hand",
  "Forward propagation: start from h₀ = 0 and fill a table, one row per time step. Linear RNN 0.5·h + x on 2, 4, 2 → 2, 5, 4.5. Use tanh only when the formula has it.",
  [
    S("c03-why", "why", "The exam gives you numbers",
      st(text("q", "\"hₜ = 0.5·hₜ₋₁ + xₜ, h₀ = 0. Inputs 2, 4, 2. Find h₃.\"", 500, 200),
        label("src", "Sample Paper, Section A Q9", 500, 260, { tone: "muted" }),
        label("plan", "one row per step, h₀ = 0 to start", 500, 400, { tone: "look", hidden: true })),
      [
        R("Real RNNs use vectors, but exam questions shrink them to single numbers so you can work by hand. Here the note is one number and the weight is 0.5."),
        R("This formula has no squash at all, which keeps the arithmetic easy. The method is always the same: ==start from h₀ = 0 and fill one row per step==.", [appear("plan")]),
      ], { source: "Sample Paper Section A Q9" }),
    S("c03-build1", "build", "Row by row: 2, then 5, then 4.5",
      tb("lin", { hidden: cells("lin", "0.5·hₜ₋₁ + xₜ", "hₜ").concat(rowIds("lin", "t = 2", "t = 3")) }),
      [
        R("Step 1: the input is 2 and the old note is h₀ = 0. So h₁ = 0.5·0 + 2 = 2.", [appear(cell("t = 1", "0.5·hₜ₋₁ + xₜ"), cell("t = 1", "hₜ"))]),
        R("Step 2: half of the old note, plus the new input: h₂ = 0.5·2 + 4 = 5.", [appear(...rowIds("lin", "t = 2"))]),
        R("Step 3: h₃ = 0.5·5 + 2 = 4.5. ==That is the answer, option (B).==", [appear(...rowIds("lin", "t = 3")), mark(cell("t = 3", "hₜ"))]),
        R("For a task with one label, such as sorting a complaint, the label is computed from this last state alone. ++It is the only state that has seen every input.++"),
      ], { source: "Sample Paper Section A Q9; portal Quiz 06 Q6–Q7 (last hidden state)" }),
    S("c03-build2", "build", "Unroll it: old inputs shrink",
      st(code("u1", "h₁ = x₁", 500, 90), code("u2", "h₂ = w·x₁ + x₂", 500, 180, H), code("u3", "h₃ = w²·x₁ + w·x₂ + x₃", 500, 270, H),
        code("u4", "= 0.25·2 + 0.5·4 + 2 = 4.5", 500, 360, H),
        label("rule", "an input k steps back is multiplied by wᵏ", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Write h₃ without numbers, with w for the weight. Since h₀ = 0, h₁ is just x₁. Then h₂ = w·h₁ + x₂ = w·x₁ + x₂.", [appear("u2")]),
        R("One more step: h₃ = w·h₂ + x₃ = w²·x₁ + w·x₂ + x₃. With w = 0.5 this gives 0.5 + 2 + 2 = 4.5, the same answer.", [appear("u3", "u4")]),
        R("Look at x₁: it is multiplied by w twice. ++An input k steps back is multiplied by wᵏ.++ With w = 0.5, each step halves it, so old inputs fade.", [appear("rule"), mark("u3")]),
      ], { source: "Notes 03-rnn-lstm, Linear RNN by hand" }),
    S("c03-build3", "build", "With tanh: one more column",
      tb("tanh", { hidden: cells("tanh", "a = xₜ + 0.5·hₜ₋₁", "hₜ = tanh(a)"), reason: "hₜ = tanh(1·xₜ + 0.5·hₜ₋₁), h₀ = 0" }),
      [
        R("Now a formula with tanh. First work out the inside, call it a. Then apply tanh with your calculator. Step 1: a = 1 + 0 = 1, and tanh(1) = 0.7616.", [appear(cell("t = 1", "a = xₜ + 0.5·hₜ₋₁"), cell("t = 1", "hₜ = tanh(a)"))]),
        R("Step 2: a = 0 + 0.5 × 0.7616 = 0.3808, and tanh gives 0.3634.", [appear(cell("t = 2", "a = xₜ + 0.5·hₜ₋₁"), cell("t = 2", "hₜ = tanh(a)"))]),
        R("Step 3: a = −1 + 0.1817 = −0.8183, so h₃ = −0.6741. ++Keep four decimals, and use the rounded h of each row in the next.++", [appear(cell("t = 3", "a = xₜ + 0.5·hₜ₋₁"), cell("t = 3", "hₜ = tanh(a)"))]),
      ], { source: "Notes 03-rnn-lstm, tanh RNN by hand (new example)" }),
    S("c03-name", "name", "Name it: forward propagation, linear RNN",
      st(code("n1", "h₀ = 0", 500, 110), code("n2", "inside: a = Wₓ·xₜ + Wₕ·hₜ₋₁ + b", 500, 210), code("n3", "squash: hₜ = tanh(a)", 500, 310),
        code("n4", "linear RNN: hₜ = w·hₜ₋₁ + xₜ (no tanh)", 500, 430, { tone: "trap", hidden: true })),
      [
        R("Computing h₁, h₂, h₃ … from h₀ = 0, then the output and the mistake, is **forward propagation**, also called the forward pass.", [trace("n1", "n2", "n3")]),
        R("The inside value a, before the squash, is the **pre-activation**. Exam tables often give it a column of its own.", [mark("n2")]),
        R("An RNN with no squash at all, like the sample paper's, is a **linear RNN**. ==Apply tanh only if the formula shows it.==", [unmark("n2"), appear("n4")], YR("linear RNN mein tanh nahi lagta.")),
      ], { source: "Notes 03-rnn-lstm, Forward propagation; Exam recipe" }),
    S("c03-watch", "watchout", "Watch out: same state, same future",
      st(code("p1", "prefix A → h = [0.2, −0.7, 0.5]", 500, 120), code("p2", "prefix B → h = [0.2, −0.7, 0.5]", 500, 210),
        label("same", "same next word: 'the'", 500, 300, H),
        code("f", "every later state and output: identical", 500, 400, { tone: "trap", hidden: true })),
      [
        R("A mid-term question: two different beginnings of sentences, of different lengths, happen to end in exactly the same hidden state. The next word is also the same.", [appear("same")]),
        R("Each new state depends only on the current state and the current word. So from here on, !!the RNN must behave identically for both!!. ++The hidden state is a lossy summary: whatever it dropped is gone for good.++", [appear("f")]),
      ], { source: "Mid-term Q20 (6 marks; the learner scored 0)" }),
    S("c03-check", "check", "Check: your own forward pass",
      st(code("f", "hₜ = 0.8·hₜ₋₁ + xₜ,  h₀ = 0", 500, 200), code("i", "inputs: 1, 1, 1", 500, 300)),
      [R("Fill one row per step on paper, then choose.")],
      { check: {
        prompt: "What is h₃?",
        options: ["1.8", "2.44", "3", "2.6"],
        answer: 1,
        why: "h₁ = 0.8·0 + 1 = 1. h₂ = 0.8·1 + 1 = 1.8. h₃ = 0.8·1.8 + 1 = 1.44 + 1 = 2.44. Unrolled: 0.64 + 0.8 + 1 = 2.44, since x₁ is multiplied by 0.8 twice.",
        wrong: { 0: "1.8 is h₂. One more step is needed.", 2: "3 just adds the inputs. The old note must be multiplied by 0.8 first.", 3: "2.6 uses h₂ = 2. Recompute h₂ = 0.8·1 + 1 = 1.8." },
      } }),
    S("c03-exam", "exam", "Exam line: forward pass",
      tb("lin"),
      [
        R("[[Forward pass: write the recurrence with the numbers, start from h₀ = 0, and fill a table t | xₜ | hₜ, one row per step.]] The sample paper's answer is h₃ = 4.5."),
        R("Add a pre-activation column when there is tanh, and keep four decimals. For a many-to-one task, say that the last state feeds the output."),
      ], { source: "Notes 03-rnn-lstm, Exam recipe" }),
  ]);

// ===== c04 · Learning from a mistake =====
C("c04", "Learning from a mistake: loss, gradient, update",
  "Training: compute the loss, the gradient ∂L/∂W (via the chain rule), and update W_new = W_old − α·∂L/∂W_old (her \"thumb rule\").",
  [
    S("c04-why", "why", "Random weights make wrong guesses",
      st(code("g", "guess: 2", 330, 200), code("w", "wanted: 3", 670, 200),
        code("l", "mistake: L = ½(guess − wanted)² = 0.5", 500, 320, H),
        label("q", "which way should each weight move, and how far?", 500, 430, { tone: "look", hidden: true })),
      [
        R("A new RNN starts with random weights, so its guesses are wrong. Here it guessed 2 but the answer was 3. The loss from block 02 measures the mistake as one number.", [appear("l")]),
        R("Training means nudging every weight so the loss gets smaller. For each weight we must know ==which way to move it, and how far==. One number answers both questions.", [appear("q")]),
      ], { source: `${SEQ} ("L = ŷ − y")` }),
    S("c04-picture", "picture", "Picture tuning a radio",
      st(box("knob", "radio knob", 500, 200), label("k1", "turn a little: is the noise less?", 500, 290, H),
        label("k2", "much less → keep turning that way", 330, 400, { tone: "reason", hidden: true }), label("k3", "more → turn back", 700, 400, { tone: "trap", hidden: true })),
      [
        R("You tune an old radio by turning the knob a little and listening. If the noise drops, keep turning the same way. If it grows, turn back.", [appear("k1")]),
        R("The bigger the change in noise for a small turn, the clearer the direction. ++Training does exactly this for every weight++, but with a formula instead of trial turns.", [appear("k2", "k3")]),
      ]),
    S("c04-build", "build", "One weight, one nudge",
      tb("upd", { hidden: [...cells("upd", "value"), "dL/dh = h − y", "dh/dw = x", "dL/dw", "new w", "new h, new L"] }),
      [
        R("Simplest model: h = w·x, with x = 2, target y = 3 and w = 1. Guess 2, loss ½(2 − 3)² = 0.5.", [appear(cell("guess h = w·x", "value"), cell("L = ½(h − y)²", "value"))]),
        R("How fast does L change with h? Slope dL/dh = h − y = −1. How fast does h change with w? Slope x = 2.", [appear("dL/dh = h − y", "dh/dw = x", cell("dL/dh = h − y", "value"), cell("dh/dw = x", "value"))]),
        R("Multiply the two links: L's slope with respect to w is −1 × 2 = −2. ++Negative means a bigger w lowers the loss.++", [appear("dL/dw", cell("dL/dw", "value"))]),
        R("Step against the slope with step size α = 0.1: w = 1 − 0.1 × (−2) = 1.2. The guess becomes 2.4 and ==the loss falls from 0.5 to 0.18==.", [appear("new w", cell("new w", "value"), "new h, new L", cell("new h, new L", "value"))]),
      ], { source: "New example; the update rule from Sequence Models PDF p. 1" }),
    S("c04-name", "name", "Name it: gradient, learning rate, chain rule",
      st(code("rule", "W_new = W_old − α · ∂L/∂W_old", 500, 150), label("r-l", "your teacher's \"thumb rule\"", 500, 210, { tone: "muted" }),
        code("ch", "∂L/∂w = ∂L/∂h · ∂h/∂w", 500, 340, H), label("read", "∂L/∂w: how much L changes when w changes a little", 500, 420, { tone: "reason", hidden: true })),
      [
        R("The slope of the loss with respect to a weight is its **gradient**, written ∂L/∂W. Read it as 'how much L changes when W changes a little'.", [appear("read")]),
        R("The step size α is the **learning rate**. Your teacher's thumb rule: new weight = old weight minus α times the gradient.", [mark("rule")]),
        R("Multiplying the links, ∂L/∂h times ∂h/∂w, is the **chain rule**. Long models just have longer chains.", [unmark("rule"), appear("ch")], YR("gradient ki ulti disha mein chalo, chhota step α.")),
      ], { source: `${SEQ} ("Thumb rule: W_new = W_old − α ∂L/∂W_old")` }),
    S("c04-check", "check", "Check: which way does w move?",
      st(code("r", "W_new = W_old − α · ∂L/∂W_old", 500, 200), code("v", "∂L/∂w = +4,  α = 0.1,  w = 2", 500, 310)),
      [R("Use your teacher's thumb rule with these three numbers.")],
      { check: {
        prompt: "What is the new w?",
        options: ["2.4", "1.6", "2", "−2"],
        answer: 1,
        why: "New w = 2 − 0.1 × 4 = 2 − 0.4 = 1.6. A positive gradient means the loss rises when w rises, so the update moves w down. The minus sign in the rule always steps against the gradient.",
        wrong: { 0: "That adds α × gradient. The rule subtracts it, so the step goes against the slope.", 2: "A non-zero gradient always moves the weight.", 3: "That subtracts the whole gradient times 1. Use α = 0.1: the step is only 0.4." },
      } }),
    S("c04-exam", "exam", "Exam line: the update rule",
      st(code("e1", "1. forward pass → loss L", 500, 140), code("e2", "2. gradient ∂L/∂W by the chain rule", 500, 240), code("e3", "3. W_new = W_old − α·∂L/∂W_old", 500, 340)),
      [
        R("[[Training: compute the loss, the gradient ∂L/∂W by the chain rule, then W_new = W_old − α·∂L/∂W_old.]]"),
        R("Explain the sign in one line: the gradient points uphill, so subtracting it moves the weight downhill, towards a smaller loss. α decides how big each step is."),
      ], { source: SEQ }),
  ]);

// ===== c05 · BPTT =====
const pyChain = (o = {}) => [
  chip("p0", "Python", 130, 450), chip("p1", "is", 340, 450), chip("p2", "a", 550, 450), chip("p3", "Programming", 790, 450),
  box("o1", "O₁", 130, 300), box("o2", "O₂", 340, 300), box("o3", "O₃", 550, 300), box("o4", "O₄", 790, 300),
  chip("yh", "ŷ", 920, 140, o.yh ?? {}), label("loss", "L = ŷ − y", 760, 140, o.loss ?? {}),
];
C("c05", "Backpropagation through time (BPTT)",
  "BPTT: unroll the RNN, then backpropagate through every copy; because the weight is shared, ∂L/∂W is the sum over time steps. For hₜ = w·hₜ₋₁ + xₜ: ∂hₜ/∂w = hₜ₋₁ + w·∂hₜ₋₁/∂w.",
  [
    S("c05-why", "why", "One weight, used at every step",
      st(pyChain({ yh: H, loss: H }), label("w", "the same w at every arrow", 450, 200, { tone: "look", hidden: true })),
      [
        R("Your teacher's example: the RNN reads `Python is a Programming` and must guess the next word. The outputs O₁ to O₄ are its notes after each word.", [trace("o1", "o2", "o3", "o4")]),
        R("The mistake is measured only at the end. But ==the same weight w was used at every step==. To nudge it, we need its effect through all four steps, not just the last one.", [appear("w", "yh", "loss"), arrow("o4", "yh")]),
      ], { source: `${SEQ} ("Python is a Programming ___")` }),
    S("c05-build1", "build", "Send the blame backwards",
      st(pyChain(), code("c", "∂L/∂W(t=3) = ∂L/∂O₄ · ∂O₄/∂W(t=3)", 500, 60, H),
        label("sum", "add up the blame from every step", 450, 200, { tone: "reason", hidden: true })),
      [
        R("Forward, each note is built from the one before: O₂ = f(w·x₁ + O₁·w′), where w′ is the weight on the old note. Then L is computed from the last output.", [arrow("o1", "o2"), arrow("o2", "o3"), arrow("o3", "o4"), arrow("o4", "yh")]),
        R("Backward, we start at L and use the chain rule, one link at a time. Your teacher's last link: ∂L/∂W at step 3 = ∂L/∂O₄ × ∂O₄/∂W.", [appear("c"), trace("o4", "o3", "o2", "o1")]),
        R("Each step gives w its own share of blame. ++Because w is shared, its gradient is the sum of all the shares.++", [appear("sum")]),
      ], { source: `${SEQ} (forward and backward propagation)` }),
    S("c05-build2", "build", "Sample paper: the forward pass first",
      tb("b5f", { hidden: [...cells("b5f", "hₜ = 0.5·hₜ₋₁ + xₜ"), "loss"], reason: "w = 0.5, h₀ = 0, x = (1, 2, 3), L = ½(h₃ − 4)²" }),
      [
        R("The long question in the sample paper. Same rule as before, hₜ = w·hₜ₋₁ + xₜ with w = 0.5, and the target is 4. Fill the rows: h₁ = 1, h₂ = 2.5.", [appear(cell("t = 1", "hₜ = 0.5·hₜ₋₁ + xₜ"), cell("t = 2", "hₜ = 0.5·hₜ₋₁ + xₜ"))]),
        R("h₃ = 0.5 × 2.5 + 3 = 4.25. The loss is ½(4.25 − 4)² = ½ × 0.0625 = 0.03125.", [appear(cell("t = 3", "hₜ = 0.5·hₜ₋₁ + xₜ"), "loss", cell("loss", "hₜ = 0.5·hₜ₋₁ + xₜ"))]),
        R("From the loss, the first link is easy: ∂L/∂h₃ = h₃ − 4 = ==0.25==. Now we need ∂h₃/∂w.", [set("reason", "∂L/∂h₃ = h₃ − 4 = 0.25")]),
      ], { source: "Sample Paper Section B Q5(a)" }),
    S("c05-build3", "build", "∂hₜ/∂w, one row at a time",
      tb("b5g", { hidden: [...cells("b5g", "∂hₜ/∂w = hₜ₋₁ + 0.5·∂hₜ₋₁/∂w"), "dL/dw"], reason: "w appears twice in w·hₜ₋₁: directly, and inside hₜ₋₁" }),
      [
        R("hₜ = w·hₜ₋₁ + xₜ. When w changes, w·hₜ₋₁ changes in two ways: w itself, and hₜ₋₁, which was also made with w. ++So ∂hₜ/∂w = hₜ₋₁ + w·∂hₜ₋₁/∂w.++"),
        R("Step 1: h₀ = 0 and nothing came before, so ∂h₁/∂w = 0. Step 2: 1 + 0.5 × 0 = 1.", [appear(cell("t = 1", "∂hₜ/∂w = hₜ₋₁ + 0.5·∂hₜ₋₁/∂w"), cell("t = 2", "∂hₜ/∂w = hₜ₋₁ + 0.5·∂hₜ₋₁/∂w"))]),
        R("Step 3: 2.5 + 0.5 × 1 = 3. The previous row's answer feeds the next row.", [appear(cell("t = 3", "∂hₜ/∂w = hₜ₋₁ + 0.5·∂hₜ₋₁/∂w"))]),
        R("Chain the links: dL/dw = 0.25 × 3 = ==0.75==. Check by unrolling: h₃ = w²x₁ + w·x₂ + x₃, so ∂h₃/∂w = 2w·x₁ + x₂ = 1 + 2 = 3.", [appear("dL/dw", cell("dL/dw", "∂hₜ/∂w = hₜ₋₁ + 0.5·∂hₜ₋₁/∂w"))]),
      ], { source: "Sample Paper Section B Q5(b); notes Worked example 2" }),
    S("c05-build4", "build", "Very long texts: cut into pieces",
      st(box("s1", "segment 1", 180, 250, { w: 240 }), box("s2", "segment 2", 500, 250, { w: 240 }), box("s3", "segment 3", 820, 250, { w: 240 }),
        label("fw", "the note h is passed on →", 500, 140, { tone: "reason", hidden: true }),
        label("bw", "blame flows back only inside each piece", 500, 360, { tone: "trap", hidden: true })),
      [
        R("A book has millions of words. Sending blame back through all of them costs too much memory and time. So we cut the text into pieces.", [mark("s1", "s2", "s3")]),
        R("The last note of one piece is passed on as the first note of the next, so the model still reads continuously.", [unmark("s1", "s2", "s3"), appear("fw"), arrow("s1", "s2"), arrow("s2", "s3")]),
        R("But blame is sent back only inside each piece. ==Nothing teaches the model to keep information across a cut.==", [appear("bw")]),
      ], { source: "Mid-term Q22" }),
    S("c05-name", "name", "Name it: BPTT and truncated BPTT",
      st(chain({ cell: "RNN" }), code("t", "∂L/∂W = Σₜ ∂Lₜ/∂W", 500, 80, H)),
      [
        R("Sending the blame backwards with the chain rule is **backpropagation**. Doing it through the unrolled copies of an RNN is **backpropagation through time**, or BPTT.", [trace("h3", "h2", "h1")]),
        R("The shared weight's gradient is the sum over steps: ∂L/∂W = Σₜ ∂Lₜ/∂W. Σ means 'add up over every t'.", [appear("t")]),
        R("Cutting a long text into pieces, passing the state on but not the blame, is **truncated BPTT**.", [], YR("BPTT = unroll karo, peeche jao, har step ka gradient jodo.")),
      ], { source: "Notes 03-rnn-lstm, BPTT" }),
    S("c05-watch", "watchout", "Watch out: the second term",
      st(code("ok", "∂h₃/∂w = h₂ + w·∂h₂/∂w = 2.5 + 0.5 = 3", 500, 170),
        code("bad", "∂h₃/∂w = h₂ = 2.5", 500, 290, { tone: "trap", hidden: true }),
        label("why", "h₂ was also made with w", 500, 400, { tone: "reason", hidden: true })),
      [
        R("The most common slip in this question is writing ∂hₜ/∂w = hₜ₋₁ and stopping.", [appear("bad")]),
        R("!!That forgets that hₜ₋₁ itself depends on w!!. It gives 2.5 instead of 3, and dL/dw = 0.625 instead of 0.75. Always write both terms, and check by unrolling.", [appear("why"), mark("ok")]),
      ], { source: "Notes 03-rnn-lstm, Traps (BPTT product rule)" }),
    S("c05-watch2", "watchout", "Watch out: passing the state is not a reset",
      st(code("a", "carried state: the model can use earlier text", 500, 160),
        code("b", "cut blame: no lesson to keep it for later", 500, 270),
        code("c", "≠ resetting the note to zeros", 500, 390, { tone: "trap", hidden: true })),
      [
        R("A mid-term question on truncated BPTT. The passed-on note really carries traces of the earlier text, so the model can use them when it predicts.", [mark("a")]),
        R("What it gets no blame signal for is storing information for later pieces. !!It is not the same as resetting the note to zeros!!. The values passed on are real.", [unmark("a"), appear("c")]),
      ], { source: "Mid-term Q22 (6 marks; the learner scored 0)" }),
    S("c05-check", "check", "Check: the recursive derivative",
      st(code("f", "hₜ = 0.5·hₜ₋₁ + xₜ,  h₀ = 0,  x = (1, 1, 1)", 500, 200), code("h", "h₁ = 1,  h₂ = 1.5,  h₃ = 1.75", 500, 300)),
      [R("Fill the derivative column: start with ∂h₁/∂w = 0.")],
      { check: {
        prompt: "What is ∂h₃/∂w?",
        options: ["1.5", "2", "1", "3"],
        answer: 1,
        why: "∂h₁/∂w = h₀ = 0. ∂h₂/∂w = h₁ + 0.5 × 0 = 1. ∂h₃/∂w = h₂ + 0.5 × 1 = 1.5 + 0.5 = 2. Unrolling agrees: h₃ = w²x₁ + w·x₂ + x₃, so ∂h₃/∂w = 2w·x₁ + x₂ = 1 + 1 = 2. Both terms are needed.",
        wrong: { 0: "1.5 is h₂ alone. Add the second term, w × ∂h₂/∂w = 0.5 × 1.", 2: "1 is ∂h₂/∂w, one row too early.", 3: "3 is the sample paper's value for x = (1, 2, 3). Here x₂ = 1." },
      } }),
    S("c05-exam", "exam", "Exam line: BPTT",
      tb("b5g"),
      [
        R("[[BPTT: unroll the RNN, backpropagate through every time step, and add the shared weight's gradient over all steps.]]"),
        R("For the linear RNN: a forward table, then ∂L/∂h_T, then the column ∂hₜ/∂w = hₜ₋₁ + w·∂hₜ₋₁/∂w, then multiply. Check by unrolling. Mention truncated BPTT if long texts come up."),
      ], { source: "Notes 03-rnn-lstm, Exam recipe" }),
  ]);

// ===== c06 · Vanishing and exploding gradients =====
C("c06", "Vanishing and exploding gradients",
  "BPTT multiplies one factor per step: factors < 1 make the gradient vanish (no long-range learning), factors > 1 make it explode (fix: clip by norm, g × τ/‖g‖). Clipping never fixes vanishing gradients.",
  [
    S("c06-why", "why", "A long chain of multiplications",
      st(chain({ cell: "RNN" }), label("back", "blame from the end must pass every copy", 500, 170, { tone: "look", hidden: true })),
      [
        R("To reach the first word, the blame from the loss must travel back through every copy of the RNN. At each copy, the chain rule multiplies it by one factor.", [trace("h3", "h2", "h1", "h0"), appear("back")]),
        R("A sentence of 50 words means about 50 factors multiplied together. ++What happens to a product of 50 numbers depends on whether they are below 1 or above 1.++"),
      ], { source: "Notes 03-rnn-lstm, BPTT chain" }),
    S("c06-build1", "build", "Your teacher's four factors",
      st(code("f1", "0.1", 200, 200), code("f2", "× 0.2", 380, 200, H), code("f3", "× 0.3", 560, 200, H), code("f4", "× 0.1", 740, 200, H),
        code("p", "= 0.0006", 500, 330, { tone: "look", hidden: true }),
        code("u", "W_new = W_old − α × 0.0006", 500, 450, H)),
      [
        R("Your teacher's page shows four small step factors: 0.1, then 0.2, then 0.3, then 0.1.", [appear("f2", "f3", "f4")]),
        R("Multiply them: 0.1 × 0.2 = 0.02, × 0.3 = 0.006, × 0.1 = ==0.0006==. Only four steps, and the number is already tiny.", [appear("p")]),
        R("Put it in the thumb rule: the early weight moves by α × 0.0006. ++It barely changes, so the early steps barely learn.++", [appear("u")]),
      ], { source: `${SEQ} ("0.1 × 0.2 × 0.3 × 0.1 = 0.0006")` }),
    S("c06-build2", "build", "Fifty steps: shrink or blow up",
      tb("pow", { hidden: cells("pow", "product") }),
      [
        R("Repeat one factor many times. 0.5 for 49 steps, as in the sample paper's linear RNN, gives about 1.8 × 10⁻¹⁵: fifteen zeros after the point.", [appear(cell("0.5", "product"))]),
        R("0.25 is the largest slope sigmoid can have. Ten steps already give 9.5 × 10⁻⁷.", [appear(cell("0.25", "product"))]),
        R("Now factors above 1. 1.5 for 50 steps gives 6.4 × 10⁸, and 2 gives 1.1 × 10¹⁵. ==The weights jump wildly, and the loss can become NaN, 'not a number'.==", [appear(cell("1.5", "product"), cell("2", "product"))]),
      ], { source: "Notes 03-rnn-lstm, More numbers to quote" }),
    S("c06-build3", "build", "Near words are easy, far words are hard",
      st(code("a", "the clouds are in the sky", 500, 120), label("a-l", "the clue is 2 words back: easy", 500, 180, { tone: "reason", hidden: true }),
        code("b", "I grew up in France … I speak fluent French", 500, 320, H),
        label("b-l", "the clue is many words back: hard", 500, 380, { tone: "trap", hidden: true })),
      [
        R("Your teacher's example. To predict `sky`, the clue `clouds` is only two words back. A plain RNN manages this.", [appear("a-l")]),
        R("To predict `French`, the clue `France` may be dozens of words back. ++Its blame signal has passed through dozens of small factors++, so the RNN never learns the link.", [appear("b", "b-l")]),
        R("The portal demo showed the same in the forward direction: a different first word changes the last state less and less as more words follow. ==Memory fades gradually.==", [mark("a")]),
      ], { source: `${LSTMPDF} p. 2; portal Quiz 06 Q8` }),
    S("c06-build4", "build", "Taming a blow-up: rescale to length 5",
      tb("clip", { hidden: [...cells("clip", "value").slice(1), "‖g‖", "20 > 5?", "scale", "new g", "new ‖g‖"], reason: "threshold τ = 5 (Sample Paper A10)" }),
      [
        R("A gradient for two weights is a vector, here g = (12, 16). Its length, the norm from block 02, is √(144 + 256) = 20.", [appear("‖g‖", cell("‖g‖", "value"))]),
        R("We allow a length of at most 5. 20 is too long, so scale the whole vector by 5 ÷ 20 = 0.25.", [appear("20 > 5?", cell("20 > 5?", "value"), "scale", cell("scale", "value"))]),
        R("New g = (3, 4). Its length is exactly 5. ==It points the same way, only shorter.==", [appear("new g", cell("new g", "value"), "new ‖g‖", cell("new ‖g‖", "value"))]),
      ], { source: "Sample Paper Section A Q10" }),
    S("c06-name", "name", "Name it: vanishing, exploding, clipping",
      st(code("v", "factors < 1 → product → 0", 500, 110), code("e", "factors > 1 → product → huge", 500, 210),
        code("c", "if ‖g‖ > τ:  g ← g × τ / ‖g‖", 500, 340, H), label("c-l", "same direction, length τ", 500, 400, { tone: "reason", hidden: true })),
      [
        R("A gradient that shrinks towards zero over many steps is a **vanishing gradient**. One that blows up is an **exploding gradient**.", [mark("v", "e")]),
        R("A link between words far apart, like France and French, is a **long-range dependency**. Vanishing gradients are why plain RNNs fail at these.", [unmark("v", "e")]),
        R("Rescaling a too-long gradient to length τ is **gradient clipping** by norm.", [appear("c", "c-l")], YR("chhota × chhota = gayab; bada × bada = blast. Blast ke liye clipping.")),
      ], { source: `${SEQ} ("Drawbacks: vanishing GD, exploding GD"); notes clipping` }),
    S("c06-watch", "watchout", "Watch out: two clipping traps",
      st(code("n", "by norm: (12, 16) → (3, 4)", 500, 130), code("v", "by value: (12, 16) → (5, 5)", 500, 230, { tone: "trap", hidden: true }),
        code("t", "a tiny gradient stays tiny", 500, 380, { tone: "trap", hidden: true })),
      [
        R("Trap one: capping each number at 5 separately gives (5, 5). !!That changes the direction!!. The sample paper's distractor is exactly this. Clipping by norm scales all numbers together.", [appear("v")]),
        R("Trap two: clipping only ever shrinks a gradient that is too large. ++It never enlarges a tiny one.++ So it cures exploding gradients but does nothing for vanishing ones. Those need a new cell design, coming next.", [appear("t")]),
      ], { source: "Sample Paper Section A Q10; mid-term Q21" }),
    S("c06-check", "check", "Check: will clipping help?",
      st(text("s", "The label depends only on the first word of a long input.", 500, 170),
        text("g", "The gradient at early steps is tiny; at the last steps it is normal.", 500, 250),
        text("p", "A colleague adds gradient clipping.", 500, 330)),
      [R("This is the mid-term's question. Think about what clipping can and cannot change.")],
      { check: {
        prompt: "Will gradient clipping fix this?",
        options: ["Yes, it brings every part of the gradient to a healthy size", "No, clipping only shrinks large gradients; the cell design must change", "Yes, if the threshold is set very low", "No, because no change could ever help"],
        answer: 1,
        why: "This is a vanishing gradient: the blame fades on its way back to the first word. Clipping only scales a too-large gradient down. It cannot enlarge a tiny one, and it keeps the ratio between early and late parts. A structural fix, a new cell design (next concept), is needed.",
        wrong: { 0: "Clipping rescales the whole vector down when it is too long. It never boosts the small early parts.", 2: "A low threshold shrinks everything further; the early part stays tiny compared with the rest.", 3: "The new cells of the next concepts do help, because they give the blame a path that does not shrink as fast." },
      } }),
    S("c06-exam", "exam", "Exam line: vanishing and exploding",
      st(code("e1", "vanishing: product of factors < 1 → 0", 500, 130), code("e2", "exploding: product of factors > 1 → huge", 500, 220),
        code("e3", "exploding → clip by norm", 500, 310), code("e4", "vanishing → a new cell design (next)", 500, 400, H)),
      [
        R("[[Vanishing gradient: BPTT multiplies many factors below 1, so early steps get almost no learning signal and long-range dependencies are not learned.]]"),
        R("Exploding is the reverse, cured by clipping by norm. Quote a number: 0.1 × 0.2 × 0.3 × 0.1 = 0.0006, or 0.5⁴⁹ ≈ 1.8 × 10⁻¹⁵. Vanishing needs a new cell.", [appear("e4")]),
      ], { source: "Notes 03-rnn-lstm, Fixes table" }),
  ]);

// ===== c07 · The LSTM idea =====
// Gate diagram; `names` switches the plain valve labels to the exam names.
const lstmStage = (names, hidden = [], extra = []) => {
  const hid = (id) => (hidden.includes(id) ? { hidden: true } : {});
  return st(
    label("belt-l", names ? "cell state: runs along the whole chain" : "the belt: a second memory along the chain", 500, 40, hid("belt-l")),
    code("cprev", "Cₜ₋₁", 80, 110, hid("cprev")), chip("mulF", "×", 300, 110, hid("mulF")), chip("addI", "+", 540, 110, hid("addI")), code("cnow", "Cₜ", 920, 110, hid("cnow")),
    chip("mulI", "×", 540, 240, hid("mulI")), box("tanhC", "tanh", 790, 240, hid("tanhC")), chip("mulO", "×", 790, 360, hid("mulO")), chip("hnow", "hₜ", 920, 360, hid("hnow")),
    box("vE", names ? "forget σ" : "erase σ", 280, 470, hid("vE")), box("vW", names ? "input σ" : "write σ", 430, 470, hid("vW")),
    box("vN", names ? "candidate tanh" : "new tanh", 600, 470, hid("vN")), box("vS", names ? "output σ" : "show σ", 790, 470, hid("vS")),
    code("inp", "[hₜ₋₁, xₜ]", 530, 565, hid("inp")),
    extra,
  );
};
C("c07", "The LSTM idea: a memory belt with gates",
  "LSTM: a cell state Cₜ carried along the chain and edited additively by three sigmoid gates (forget, input, output); ∂Cₜ/∂Cₜ₋₁ = fₜ, so the gradient survives when fₜ ≈ 1. It mitigates vanishing gradients; it does not guarantee against them.",
  [
    S("c07-why", "why", "The note gets rewritten too often",
      st(code("r", "plain RNN: hₜ = tanh(Wₓ·xₜ + Wₕ·hₜ₋₁ + b)", 500, 150),
        label("r-l", "the whole note is rebuilt at every word", 500, 220, { tone: "trap", hidden: true }),
        label("want", "wanted: a memory that can keep a fact unchanged", 500, 380, { tone: "look", hidden: true })),
      [
        R("Look again at the plain RNN. At every word the whole hidden state goes through a matrix and tanh again. ++Every fact on the note is rebuilt at every step++, and its blame signal shrinks each time.", [appear("r-l")]),
        R("We want a memory that can carry a fact, such as 'the subject is plural', for fifty words without touching it. ==Change it only when there is a reason.==", [appear("want")]),
      ], { source: `${LSTMPDF} pp. 1–3` }),
    S("c07-picture", "picture", "Picture a conveyor belt",
      st(box("belt", "conveyor belt →", 500, 160, { w: 600 }),
        label("w1", "worker 1: removes items", 500, 270, H), label("w2", "worker 2: adds items", 500, 320, H), label("w3", "worker 3: shows some to the customer", 500, 370, H),
        label("rest", "items nobody touches ride along unchanged", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Your teacher's reading calls it a conveyor belt running down the whole chain. Items on the belt ride along unchanged unless someone acts.", [appear("rest")]),
        R("Three workers stand beside it. One removes items, one adds new items, and one decides which items to show the customer. ++Each acts only when needed.++", [appear("w1", "w2", "w3")]),
      ], { source: `${LSTMPDF} p. 4 ("like a conveyor belt … minor linear interactions")` }),
    S("c07-build1", "build", "The belt and its three valves",
      lstmStage(false, ["mulI", "tanhC", "mulO", "hnow", "vE", "vW", "vN", "vS", "inp"]),
      [
        R("Along the top runs a second memory vector, Cₜ₋₁ in and Cₜ out, changed only by one multiply and one add.", [trace("cprev", "mulF", "addI", "cnow")]),
        R("A valve is a sigmoid (block 02): a number from 0 to 1 per slot, multiplied in slot by slot. 0 closes a slot, 1 lets it through. The erase valve multiplies the belt.", [appear("vE", "inp"), arrow("inp", "vE"), arrow("vE", "mulF")]),
        R("The write valve picks slots, and a tanh layer proposes new values from −1 to 1. Their product is ==added== to the belt.", [appear("vW", "vN", "mulI"), arrow("vW", "mulI"), arrow("vN", "mulI"), arrow("mulI", "addI")]),
        R("The show valve picks which slots of tanh(Cₜ) become the output hₜ.", [appear("tanhC", "mulO", "hnow", "vS"), arrow("cnow", "tanhC"), arrow("tanhC", "mulO"), arrow("vS", "mulO"), arrow("mulO", "hnow")]),
      ], { source: `${LSTMPDF} pp. 3–5` }),
    S("c07-build2", "build", "Why the blame survives on the belt",
      st(code("eq", "Cₜ = (erase)·Cₜ₋₁ + (write)·(new)", 500, 100),
        code("d", "slope of Cₜ by Cₜ₋₁ = the erase valve f", 500, 200, H),
        code("a", "f = 0.99 for 50 steps: 0.99⁵⁰ ≈ 0.61", 500, 310, { tone: "reason", hidden: true }),
        code("b", "factor 0.5 for 50 steps: 0.5⁵⁰ ≈ 8.9 × 10⁻¹⁶", 500, 400, { tone: "trap", hidden: true }),
        code("c", "f = 0.9 for 50 steps: 0.9⁵⁰ ≈ 0.005", 500, 490, H)),
      [
        R("The belt update is: erase-valve times old belt, plus write-valve times new values. When Cₜ₋₁ changes, Cₜ changes by exactly the erase valve. No matrix and no tanh sit in that path.", [appear("d")]),
        R("If the valve stays near 1, say 0.99, fifty steps keep 0.99⁵⁰ ≈ 0.61 of the blame. ==A plain RNN factor of 0.5 leaves 8.9 × 10⁻¹⁶.==", [appear("a", "b")]),
        R("But if the valve sits at 0.9, fifty steps leave only 0.005. ++The belt helps a lot; it does not make fading impossible.++", [appear("c")]),
      ], { source: "Contest 2 Q2 (1 mark); notes LSTM" }),
    S("c07-name1", "name", "Name it: LSTM, cell state, gate",
      lstmStage(false),
      [
        R("This cell is the Long Short-Term Memory, the **LSTM** (Hochreiter and Schmidhuber, 1997). The belt is the **cell state** Cₜ.", [mark("cprev", "cnow")]),
        R("Each valve, a sigmoid layer followed by a multiply, is a **gate**. Multiplying two vectors slot by slot is the **element-wise product**, written ⊙.", [unmark("cprev", "cnow"), mark("vE", "vW", "vS")]),
        R("Your teacher's reading: remembering for long periods is 'practically their default behaviour'.", [unmark("vE", "vW", "vS")]),
      ], { source: `${LSTMPDF} pp. 3–4` }),
    S("c07-name2", "name", "Name it: the three gates and the candidate",
      lstmStage(false),
      [
        R("The erase valve is the **forget gate** fₜ: 1 means keep completely, 0 means get rid of completely.", [set("vE", "forget σ"), mark("vE")]),
        R("The write valve is the **input gate** iₜ. The proposed new values form the **candidate** C̃ₜ, read 'C tilde'.", [unmark("vE"), set("vW", "input σ"), set("vN", "candidate tanh"), mark("vW", "vN")]),
        R("The show valve is the **output gate** oₜ. All four layers read the same joined input [hₜ₋₁, xₜ].", [unmark("vW", "vN"), set("vS", "output σ"), mark("inp")], YR("forget = bhoolo, input = likho, output = batao.")),
      ], { source: `${LSTMPDF} pp. 4–5` }),
    S("c07-watch", "watchout", "Watch out: mitigates, not eliminates",
      st(code("ok", "∂Cₜ/∂Cₜ₋₁ = diag(fₜ): additive, no Wₕ, no tanh′", 500, 140),
        code("x1", "\"sigmoid is bounded, so it can never vanish\"", 500, 270, { tone: "trap", hidden: true }),
        code("x2", "\"more parameters cancel the decay\"", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Contest 2's right answer: along the cell state, the slope is diag(fₜ), the forget values placed on a diagonal. The update is additive and element-wise.", [mark("ok")]),
        R("Two wrong options to avoid. !!A bounded sigmoid does not stop fading!!, and more parameters do not cancel it. If fₜ stays well below 1, the gradient still fades.", [unmark("ok"), appear("x1", "x2")]),
      ], { source: "Contest 2 Q2 (options and explanation)" }),
    S("c07-check", "check", "Check: why the LSTM helps",
      lstmStage(true),
      [R("Contest 2 asked this for one mark. Think about the path along the top.")],
      { check: {
        prompt: "Why do LSTMs suffer much less from vanishing gradients than a plain tanh RNN?",
        options: ["Their gates are bounded between 0 and 1, so gradients can never vanish", "Along the cell state the step slope is the forget gate fₜ, with no repeated Wₕ and tanh′, so it stays near 1 when fₜ ≈ 1", "They have four times the parameters, which cancels the decay", "The cell state passes through tanh, whose slope is exactly 1"],
        answer: 1,
        why: "Cₜ = fₜ ⊙ Cₜ₋₁ + iₜ ⊙ C̃ₜ, so ∂Cₜ/∂Cₜ₋₁ = diag(fₜ). The update is additive and element-wise, with no matrix Wₕ and no tanh slope in the path. When fₜ ≈ 1 the blame flows back almost unchanged; if fₜ is well below 1 it still fades.",
        wrong: { 0: "A bounded number below 1, multiplied many times, still shrinks. Boundedness is not the reason.", 2: "The parameter count does not appear in the gradient path at all.", 3: "tanh's slope is at most 1, not exactly 1, and the belt path does not go through tanh." },
      } }),
    S("c07-exam", "exam", "Exam line: what an LSTM adds",
      st(code("e1", "cell state Cₜ: the conveyor belt", 500, 140), code("e2", "gates: forget, input, output (σ, then ⊙)", 500, 240),
        code("e3", "∂Cₜ/∂Cₜ₋₁ = fₜ → gradient survives if fₜ ≈ 1", 500, 340)),
      [
        R("[[An LSTM adds a cell state, edited additively by forget, input and output gates; along it ∂Cₜ/∂Cₜ₋₁ = fₜ, so gradients survive when fₜ ≈ 1.]]"),
        R("Call it a mitigation, not a cure. The usual trick is to start the forget gate's bias at 1, so the gates begin near 'keep'."),
      ], { source: "Notes 03-rnn-lstm, Why it fixes vanishing gradients" }),
  ]);

// ===== c08 · The LSTM equations =====
const eq = {
  f: "fₜ = σ(W_f·[hₜ₋₁, xₜ] + b_f)",
  i: "iₜ = σ(W_i·[hₜ₋₁, xₜ] + b_i)",
  c: "C̃ₜ = tanh(W_C·[hₜ₋₁, xₜ] + b_C)",
  C: "Cₜ = fₜ ⊙ Cₜ₋₁ + iₜ ⊙ C̃ₜ",
  o: "oₜ = σ(W_o·[hₜ₋₁, xₜ] + b_o)",
  h: "hₜ = oₜ ⊙ tanh(Cₜ)",
};
const slotRows = ["Cₜ₋₁", "fₜ", "fₜ ⊙ Cₜ₋₁", "iₜ", "C̃ₜ", "iₜ ⊙ C̃ₜ", "Cₜ"];
C("c08", "The LSTM equations, gate by gate",
  "Six lines: fₜ = σ(W_f[hₜ₋₁, xₜ] + b_f); iₜ = σ(…); C̃ₜ = tanh(…); Cₜ = fₜ ⊙ Cₜ₋₁ + iₜ ⊙ C̃ₜ; oₜ = σ(…); hₜ = oₜ ⊙ tanh(Cₜ). Gates use sigmoid (0 to 1, how much), values use tanh (−1 to 1).",
  [
    S("c08-why", "why", "Six lines the paper asks for",
      st(code("l1", eq.f, 500, 70), code("l2", eq.i, 500, 150), code("l3", eq.c, 500, 230), code("l4", eq.C, 500, 310), code("l5", eq.o, 500, 390), code("l6", eq.h, 500, 470)),
      [
        R("Long answers on the LSTM must include these six lines. They look heavy, but four of them have the same shape: a weight matrix, the joined input, a bias, and a squash.", [mark("l1", "l2", "l3", "l5")]),
        R("We now build each line on a tiny cell with three memory slots, so every symbol has a number behind it. ++The gate values here are made up to show behaviour clearly.++", [unmark("l1", "l2", "l3", "l5")]),
      ], { source: `${LSTMPDF} pp. 4–5; notes LSTM architecture` }),
    S("c08-build1", "build", "First, join the two inputs",
      st(code("h", "hₜ₋₁ = [0.2, 0.5]", 280, 150), code("x", "xₜ = [1, 0, 3]", 720, 150),
        code("j", "[hₜ₋₁, xₜ] = [0.2, 0.5, 1, 0, 3]", 500, 300, H),
        label("j-l", "one list: the old output, then the new word", 500, 370, { tone: "reason", hidden: true }),
        label("all", "all four layers read this same list", 500, 470, { tone: "look", hidden: true })),
      [
        R("Every gate looks at two things: the previous hidden state and the current word. Here they have 2 and 3 numbers.", [mark("h", "x")]),
        R("The square brackets mean 'join end to end'. The result is one list of 5 numbers.", [unmark("h", "x"), appear("j", "j-l")]),
        R("==All four layers read this same joined list==, each with its own weights. That is why the LSTM has four weight matrices.", [appear("all")]),
      ], { source: `${LSTMPDF} p. 4 ([hₜ₋₁, xₜ])` }),
    S("c08-build2", "build", "Forget: decide what to erase",
      tb("slots", { hidden: rowIds("slots", ...slotRows.slice(1)), reason: eq.f }),
      [
        R("The old cell state has three slots: 0.8, 0.6 and −0.5. The forget gate's layer sees the joined input and outputs one number per slot.", [appear(...rowIds("slots", "fₜ"))]),
        R("Here fₜ = [1, 0, 0.5]: keep slot 1, erase slot 2, halve slot 3. Multiply slot by slot.", [appear(...rowIds("slots", "fₜ ⊙ Cₜ₋₁"))]),
        R("Result: [0.8, 0, −0.25]. ==Slot 2 is now empty, ready for something new.==", [mark(cell("fₜ ⊙ Cₜ₋₁", "slot 2"))]),
      ], { source: `${LSTMPDF} p. 4 (forget gate)` }),
    S("c08-build3", "build", "Input and candidate: write, then add",
      tb("slots", { hidden: rowIds("slots", ...slotRows.slice(3)), reason: eq.i }),
      [
        R("The input gate chooses which slots to write: iₜ = [0, 1, 0], only slot 2.", [appear(...rowIds("slots", "iₜ"))]),
        R("The candidate layer proposes new values with tanh, between −1 and 1: C̃ₜ = [0.3, −0.9, 0.2]. Their product keeps only slot 2's −0.9.", [set("reason", eq.c), appear(...rowIds("slots", "C̃ₜ", "iₜ ⊙ C̃ₜ"))]),
        R("Now add the two products: ==Cₜ = [0.8, −0.9, −0.25]==. ++Erase first, then add.++ Slot 1 rode along untouched.", [set("reason", eq.C), appear(...rowIds("slots", "Cₜ"))]),
      ], { source: `${LSTMPDF} pp. 4–5 (input gate, cell update)` }),
    S("c08-build4", "build", "Output: decide what to show",
      tb("slots2", { hidden: rowIds("slots2", "oₜ", "tanh(Cₜ)", "hₜ"), reason: eq.o }),
      [
        R("The new cell state is [0.8, −0.9, −0.25]. Not every stored fact is needed right now. The output gate picks slots to show: oₜ = [1, 0, 0].", [appear(...rowIds("slots2", "oₜ"))]),
        R("First squash the cell state with tanh: [0.664, −0.716, −0.245].", [set("reason", eq.h), appear(...rowIds("slots2", "tanh(Cₜ)"))]),
        R("Then multiply: hₜ = [0.664, 0, 0]. ++Slots 2 and 3 stay stored in Cₜ but are hidden from this step's output.++", [appear(...rowIds("slots2", "hₜ")), mark(cell("Cₜ", "slot 2"))]),
      ], { source: `${LSTMPDF} p. 5 (output gate)` }),
    S("c08-build5", "build", "The cats … were hungry",
      st(chip("w1", "cats,", 160, 80), chip("w2", "which … afternoon,", 470, 80), chip("w3", "were", 760, 80), chip("w4", "hungry", 900, 80),
        text("g1", "at “cats”: input ≈ 1 writes “plural” into a slot", 500, 200, H),
        text("g2", "through “which … afternoon”: forget ≈ 1, input ≈ 0", 500, 290, H),
        label("g2b", "keep the slot; “were sitting” must not overwrite it", 500, 340, { tone: "reason", hidden: true }),
        text("g3", "at the main verb: output opens the slot → “were”", 500, 430, H)),
      [
        R("The sample paper's sentence: `The cats, which were sitting near the window all afternoon, were hungry`. The verb must agree with `cats`, many words back.", [mark("w1", "w3")]),
        R("At `cats`, the input gate opens for a 'number' slot and the candidate writes 'plural'.", [unmark("w1", "w3"), appear("g1")]),
        R("Through the clause, the forget gate stays near 1 for that slot and the input gate near 0.", [appear("g2", "g2b")]),
        R("At the main verb, the output gate opens the slot, so hₜ shows 'plural' and the model predicts ==were, not was==.", [appear("g3")]),
      ], { source: "Sample Paper Section B Q6" }),
    S("c08-name", "name", "Name it: the six lines, in exam notation",
      st(code("l1", eq.f, 500, 70), code("l2", eq.i, 500, 150), code("l3", eq.c, 500, 230), code("l4", eq.C, 500, 310), code("l5", eq.o, 500, 390), code("l6", eq.h, 500, 470),
        label("k", "σ = sigmoid · ⊙ = slot-by-slot product", 500, 545, { tone: "muted" })),
      [
        R("No new words here, just the notation you have now built. Lines 1, 2 and 5 are the three gates, all sigmoid.", [mark("l1", "l2", "l5")]),
        R("Line 3 is the candidate with tanh, and line 4 is the cell update: erase, then add.", [unmark("l1", "l2", "l5"), mark("l3", "l4")]),
        R("Line 6 makes the hidden state from the squashed cell. Learn them in this order.", [unmark("l3", "l4"), mark("l6")], YR("pehle bhoolo, phir likho, phir batao.")),
      ], { source: `${LSTMPDF} pp. 4–5` }),
    S("c08-watch", "watchout", "Watch out: sigmoid vs tanh, and the last line",
      st(code("s", "gates: σ → 0 to 1: how much to let through", 500, 120), code("t", "values: tanh → −1 to 1: can go up or down", 500, 220),
        code("ok", "hₜ = oₜ ⊙ tanh(Cₜ)", 330, 380), code("bad", "hₜ = oₜ ⊙ Cₜ", 720, 380, { tone: "trap", hidden: true })),
      [
        R("Why two squashes? A gate scales 'how much', so it needs 0 to 1. ++New values and the output need −1 to 1++, centred at 0, so the cell can be pushed up or down and stays bounded.", [mark("s", "t")]),
        R("!!Do not drop the tanh in the last line!!. In Contest 2, skipping it gave the wrong option 1.031 instead of 0.696.", [unmark("s", "t"), appear("bad")]),
      ], { source: "Sample Paper Section B Q6; Contest 2 Q8" }),
    S("c08-check", "check", "Check: inside the clause",
      st(text("s", "The cats, which were sitting near the window all afternoon, were hungry.", 500, 200),
        label("q", "the slot that stores “the subject is plural”, while reading “which … afternoon”", 500, 300)),
      [R("Think about what must happen to that slot until the main verb.")],
      { check: {
        prompt: "What should the gates do for that slot during the clause?",
        options: ["Forget ≈ 0 and input ≈ 1, to store “were sitting”", "Forget ≈ 1 and input ≈ 0, to keep “plural” unchanged", "Output ≈ 1 at every word", "All gates ≈ 0.5"],
        answer: 1,
        why: "Forget near 1 keeps the stored 'plural'; input near 0 stops the clause's own verb from overwriting it. The output gate can stay low until the main verb, where it opens so the model predicts 'were'.",
        wrong: { 0: "That erases the main subject's number and writes the clause instead. The main verb would lose its clue.", 2: "Showing the slot all the time is not needed; the output gate opens at the main verb.", 3: "Half-open gates would slowly blur the stored fact." },
      } }),
    S("c08-exam", "exam", "Exam line: the gates in words",
      st(code("e1", "forget: what to erase from Cₜ₋₁", 500, 130), code("e2", "input + candidate: what to write", 500, 220),
        code("e3", "cell: erase, then add", 500, 310), code("e4", "output: which parts of tanh(Cₜ) to show", 500, 400)),
      [
        R("[[Write the six LSTM equations, say what each gate does in one line, and explain sigmoid (gates, 0 to 1) versus tanh (values, −1 to 1).]]"),
        R("For Section B Q6, walk through the sentence: write at 'cats', keep through the clause, show at 'were'. End with why a plain RNN fails: it rewrites its whole state at every word."),
      ], { source: "Sample Paper Section B Q6; notes Exam recipe" }),
  ]);

// ===== c09 · One LSTM step by hand =====
const stepHeads = ["fₜ", "iₜ", "C̃ₜ", "oₜ", "Cₜ", "hₜ"];
C("c09", "One LSTM step by hand, and its parameters",
  "One step: four pre-activations → σ, σ, tanh, σ → Cₜ = f·Cₜ₋₁ + i·C̃ → hₜ = o·tanh(Cₜ) (Contest 2: 0.696). Parameters = 4 × [d_h(d_h + d_x) + d_h] (10 → 20: 2,480).",
  [
    S("c09-why", "why", "A 3-mark question with one unit",
      st(text("q1", "One LSTM unit: xₜ = 1, hₜ₋₁ = 0.5, Cₜ₋₁ = 1, biases 0.", 500, 120),
        text("q2", "forget 1·x + 2·h · input −1·x + 2·h", 500, 200), text("q3", "candidate 2·x − 2·h · output 1·x + 1·h", 500, 260),
        label("src", "Contest 2 Q8, 3 marks", 500, 330, { tone: "muted" }),
        label("plan", "four squashes, then Cₜ, then hₜ", 500, 440, { tone: "look", hidden: true })),
      [
        R("Exams shrink the LSTM to one unit, so every vector is a single number. You get the inputs and the inside formula for each of the four layers."),
        R("The method never changes: ==compute four inside values, squash each, then the cell, then the output==. Keep four decimals and round only the answer.", [appear("plan")]),
      ], { source: "Contest 2 Q8" }),
    S("c09-build1", "build", "Contest 2, row by row",
      tb("step", { hidden: [...cells("step", "pre-activation", "value")], reason: "xₜ = 1, hₜ₋₁ = 0.5, Cₜ₋₁ = 1" }),
      [
        R("Forget: 1·1 + 2·0.5 = 2, and σ(2) = 0.8808. Input: −1 + 1 = 0, and σ(0) = 0.5.", [appear(cell("fₜ", "pre-activation"), cell("fₜ", "value"), cell("iₜ", "pre-activation"), cell("iₜ", "value"))]),
        R("Candidate uses tanh: 2 − 1 = 1, tanh(1) = 0.7616. Output: 1 + 0.5 = 1.5, σ(1.5) = 0.8176.", [appear(cell("C̃ₜ", "pre-activation"), cell("C̃ₜ", "value"), cell("oₜ", "pre-activation"), cell("oₜ", "value"))]),
        R("Cell: Cₜ = 0.8808 × 1 + 0.5 × 0.7616 = 0.8808 + 0.3808 = 1.2616.", [appear(cell("Cₜ", "pre-activation"), cell("Cₜ", "value"))]),
        R("Output: tanh(1.2616) = 0.8515, so hₜ = 0.8176 × 0.8515 = ==0.696==, option (D). ++Rounding early to 0.818 × 0.852 would give 0.697.++", [appear(cell("hₜ", "pre-activation"), cell("hₜ", "value")), mark(cell("hₜ", "value"))]),
      ], { source: "Contest 2 Q8 (explanation)" }),
    S("c09-build2", "build", "Counting an LSTM's parameters",
      tb("lstmp", { hidden: cells("lstmp", "count"), reason: "input size 10, hidden size 20 (Sample Paper A11)" }),
      [
        R("Each of the four layers has a weight matrix. It reads [hₜ₋₁, xₜ], which has 20 + 10 = 30 numbers, and outputs 20. So 20 × 30 = 600 weights.", [appear(cell("one gate: weights", "count"))]),
        R("Plus a bias of 20. One layer: 620, exactly a plain RNN of the same size.", [appear(cell("one gate: bias", "count"), cell("one gate", "count"))]),
        R("Four layers, f, i, C̃ and o: 4 × 620 = ==2,480==, option (C).", [appear(cell("four gates", "count"))]),
      ], { source: "Sample Paper Section A Q11" }),
    S("c09-name", "name", "Name it: the step recipe",
      st(code("s1", "1. four pre-activations from xₜ, hₜ₋₁", 500, 100), code("s2", "2. σ for f, i, o · tanh for C̃", 500, 190),
        code("s3", "3. Cₜ = f·Cₜ₋₁ + i·C̃", 500, 280), code("s4", "4. hₜ = o·tanh(Cₜ)", 500, 370),
        code("p", "parameters = 4 × [d_h·(d_h + d_x) + d_h]", 500, 480, H)),
      [
        R("No new words: this is the recipe for any one-step LSTM question. Four inside values, four squashes, the cell, the output.", [trace("s1", "s2", "s3", "s4")]),
        R("For counts: four layers, each with d_h × (d_h + d_x) weights plus d_h biases.", [appear("p")], YR("LSTM = chaar layer, isliye RNN ka 4 guna.")),
      ], { source: "Notes 03-rnn-lstm, Exam recipe" }),
    S("c09-watch", "watchout", "Watch out: the distractors",
      st(code("a", "1.031 = o·Cₜ (skipped tanh)", 500, 100, { tone: "trap" }), code("b", "0.578 = no input-gate update", 500, 190, { tone: "trap" }),
        code("c", "0.297 = no forget path", 500, 280, { tone: "trap" }), code("d", "2,400 = forgot the biases", 500, 400, { tone: "trap", hidden: true }),
        code("e", "2,560 = PyTorch's two biases per gate", 500, 490, { tone: "muted", hidden: true })),
      [
        R("Every wrong option in Contest 2 is one skipped piece. !!1.031 forgets the tanh on Cₜ!!. 0.578 drops the write term, and 0.297 drops the forget term.", [mark("a")]),
        R("For counts, 2,400 forgets the biases. PyTorch stores two bias vectors per gate and reports 2,560. ++The paper says one set per gate, so write 2,480.++", [unmark("a"), appear("d", "e")]),
      ], { source: "Contest 2 Q8; Sample Paper A11; notes Example 4" }),
    S("c09-check", "check", "Check: a fresh step",
      st(text("q1", "xₜ = 2, hₜ₋₁ = 0, Cₜ₋₁ = 0.5, biases 0", 500, 140),
        text("q2", "forget 0.5·x · input x − 1 · candidate 0.5·x · output 0", 500, 220),
        label("v", "σ(1) = 0.7311 · tanh(1) = 0.7616 · σ(0) = 0.5 · tanh(0.9223) = 0.7270", 500, 320)),
      [R("Follow the four-step recipe on paper. Keep four decimals.")],
      { check: {
        prompt: "What is hₜ?",
        options: ["0.4611", "0.3635", "0.9223", "0.3808"],
        answer: 1,
        why: "f = σ(1) = 0.7311, i = σ(1) = 0.7311, C̃ = tanh(1) = 0.7616, o = σ(0) = 0.5. Cₜ = 0.7311 × 0.5 + 0.7311 × 0.7616 = 0.3655 + 0.5568 = 0.9223. hₜ = 0.5 × tanh(0.9223) = 0.5 × 0.7270 = 0.3635.",
        wrong: { 0: "0.4611 is o × Cₜ. The output uses tanh(Cₜ).", 2: "0.9223 is the cell state Cₜ. One more line: hₜ = o·tanh(Cₜ).", 3: "0.3808 is o × C̃. Build the cell state first." },
      } }),
    S("c09-exam", "exam", "Exam line: one step and the count",
      tb("step"),
      [
        R("[[One LSTM step: f, i, o by sigmoid and C̃ by tanh, then Cₜ = f·Cₜ₋₁ + i·C̃, then hₜ = o·tanh(Cₜ). Contest 2's answer is 0.696.]]"),
        R("Parameters: 4 × [d_h(d_h + d_x) + d_h]; input 10 and hidden 20 give 2,480. Show the one-gate count of 620 first, then multiply by four."),
      ], { source: "Notes 03-rnn-lstm, One-day revision" }),
  ]);

// ===== c10 · GRU =====
C("c10", "The GRU, and RNN vs LSTM vs GRU",
  "GRU (Cho et al., 2014): update gate zₜ and reset gate rₜ, no separate cell state; hₜ = (1 − zₜ)·hₜ₋₁ + zₜ·h̃ₜ. Compare RNN / LSTM / GRU: memory, gates, update, gradient, parameters (620 / 2,480 / 1,860), long gaps, speed.",
  [
    S("c10-why", "why", "Can the memory cell be simpler?",
      st(code("l", "LSTM: 2 memories (hₜ, Cₜ), 4 layers", 500, 160),
        code("g", "2014: 1 memory, 3 layers, similar results", 500, 280, { tone: "reason", hidden: true }),
        label("src", "your teacher's reading: “a slightly more dramatic variation”", 500, 400, { tone: "muted", hidden: true })),
      [
        R("The LSTM works, but it carries two memories and trains four layers at every step. That costs time and memory."),
        R("In 2014, Cho and others asked whether one memory could do both jobs. ++Their cell keeps a single hidden state and uses three layers instead of four++, with similar results on many tasks.", [appear("g", "src")]),
      ], { source: `${LSTMPDF} p. 6` }),
    S("c10-build1", "build", "Two dials instead of three valves",
      st(chip("hp", "hₜ₋₁", 130, 150), chip("hc", "h̃ₜ", 870, 150, H), label("hc-l", "new suggestion (tanh)", 870, 210, H),
        code("blend", "hₜ = (1 − z)·hₜ₋₁ + z·h̃ₜ", 500, 320, H),
        label("z", "blend dial z: 0 = keep old, 1 = take new", 500, 390, { tone: "reason", hidden: true }),
        code("r", "h̃ₜ = tanh(W·[r ⊙ hₜ₋₁, xₜ])", 500, 500, H),
        label("r-l", "reset dial r: how much old memory the suggestion may use", 500, 560, { tone: "look", hidden: true })),
      [
        R("Start from the old hidden state. The cell first makes a new suggestion h̃ₜ, read 'h tilde', with tanh, just like an RNN step.", [appear("hc", "hc-l")]),
        R("A sigmoid dial z then blends old and new, slot by slot. ==One dial does the LSTM's erase and write together==: whatever is added is taken from the old.", [appear("blend", "z")]),
        R("A second dial r decides how much of the old state the suggestion may look at. r near 0 lets the cell start fresh.", [appear("r", "r-l")]),
      ], { source: `${LSTMPDF} p. 6; Cho et al. 2014` }),
    S("c10-build2", "build", "One step by hand",
      tb("gru", { hidden: cells("gru", "pre-activation", "value"), reason: "xₜ = 1, hₜ₋₁ = 0.5 (new example)" }),
      [
        R("Blend dial: 1·1 − 2·0.5 = 0, and σ(0) = 0.5. Half old, half new.", [appear(cell("zₜ", "pre-activation"), cell("zₜ", "value"))]),
        R("Reset dial: −1 − 1 = −2, and σ(−2) = 0.1192. The suggestion sees only 0.1192 × 0.5 = 0.0596 of the old state.", [appear(cell("rₜ", "pre-activation"), cell("rₜ", "value"))]),
        R("Suggestion: tanh(1 + 0.0596) = tanh(1.0596) = 0.7855.", [appear(cell("h̃ₜ", "pre-activation"), cell("h̃ₜ", "value"))]),
        R("Blend: 0.5 × 0.5 + 0.5 × 0.7855 = 0.25 + 0.3928 = ==0.6428==, about 0.643.", [appear(cell("hₜ", "pre-activation"), cell("hₜ", "value"))]),
      ], { source: "New example (notes 03-rnn-lstm, GRU variant)" }),
    S("c10-name1", "name", "Name it: GRU, update gate, reset gate",
      st(code("n1", "zₜ = σ(W_z·[hₜ₋₁, xₜ])", 500, 100), code("n2", "rₜ = σ(W_r·[hₜ₋₁, xₜ])", 500, 190),
        code("n3", "h̃ₜ = tanh(W·[rₜ ⊙ hₜ₋₁, xₜ])", 500, 280), code("n4", "hₜ = (1 − zₜ) ⊙ hₜ₋₁ + zₜ ⊙ h̃ₜ", 500, 370),
        label("sw", "some books swap z and 1 − z; say which one you use", 500, 470, { tone: "trap", hidden: true })),
      [
        R("This cell is the Gated Recurrent Unit, the **GRU**. The blend dial is the **update gate** zₜ: it merges the LSTM's forget and input gates into one.", [mark("n1", "n4")]),
        R("The second dial is the **reset gate** rₜ. The GRU also merges the cell state and hidden state, so it keeps just hₜ.", [unmark("n1", "n4"), mark("n2", "n3")]),
        R("One caution: some textbooks swap z and 1 − z. Both are fine if you state which.", [unmark("n2", "n3"), appear("sw")], YR("GRU = do gate: update aur reset.")),
      ], { source: `${LSTMPDF} p. 6 ("combines the forget and input gates into a single update gate")` }),
    S("c10-name2", "name", "Name it: RNN vs LSTM vs GRU",
      tb("cmp", { hidden: rowIds("cmp", "gates", "update", "gradient", "parameters", "long gaps", "speed") }),
      [
        R("The paper asks for a comparison table. Memory: the RNN and GRU keep hₜ; the LSTM keeps hₜ and Cₜ. Gates: none, three, two.", [appear(...rowIds("cmp", "gates"))]),
        R("Update: rewrite everything, erase then add, or blend. Gradient: fades fast, kept when f ≈ 1, kept when z ≈ 0.", [appear(...rowIds("cmp", "update", "gradient"))]),
        R("For input 10 and hidden 20: one layer each is 620, so 620, four times that and three times that. ==RNN 620, LSTM 2,480, GRU 1,860.==", [appear(...rowIds("cmp", "parameters"))]),
        R("Plain RNNs manage gaps of about 10–20 steps; gated cells handle hundreds. The RNN is fastest, the LSTM slowest.", [appear(...rowIds("cmp", "long gaps", "speed"))]),
      ], { source: "Notes 03-rnn-lstm, RNN vs LSTM table and GRU parameter count" }),
    S("c10-check", "check", "Check: count a GRU",
      tb("cmp", { hidden: [cell("parameters", "GRU")] }),
      [R("A GRU has three layers of the same shape as one RNN layer.")],
      { check: {
        prompt: "A GRU has input size 10 and hidden size 20. How many parameters (one bias per layer)?",
        options: ["620", "1,240", "1,860", "2,480"],
        answer: 2,
        why: "Each GRU layer (update gate, reset gate, candidate) has 20 × (20 + 10) = 600 weights plus 20 biases: 620. Three layers: 3 × 620 = 1,860. The LSTM has four such layers (2,480); the plain RNN has one (620).",
        wrong: { 0: "620 is one layer, the plain RNN.", 1: "1,240 is two layers. The GRU has two gates plus the candidate layer: three.", 3: "2,480 is the LSTM, with four layers." },
      } }),
    S("c10-exam", "exam", "Exam line: compare the three cells",
      tb("cmp"),
      [
        R("[[Compare RNN, LSTM and GRU in a table: memory, gates, update, gradient flow, parameters and speed.]] Give the counts 620, 2,480 and 1,860 for input 10 and hidden 20."),
        R("Then the shared limit: all three read one step at a time, so they cannot run in parallel over a sentence, and they squeeze the past into a fixed-size state."),
      ], { source: "Notes 03-rnn-lstm, RNN vs LSTM" }),
  ]);

// ===== c11 · Seq2seq =====
const encRow = (o = {}) => [
  chip("x1", "I", 110, 470), chip("x2", "love", 240, 470), chip("x3", "Python", 380, 470),
  box("e1", "RNN", 110, 330, o.e ?? {}), box("e2", "RNN", 240, 330, o.e ?? {}), box("e3", "RNN", 380, 330, o.e ?? {}),
];
const decRow = (o = {}) => [
  box("d1", "RNN", 540, 330, o.d ?? {}), box("d2", "RNN", 640, 330, o.d ?? {}), box("d3", "RNN", 740, 330, o.d ?? {}), box("d4", "RNN", 840, 330, o.d ?? {}), box("d5", "RNN", 940, 330, o.d ?? {}),
  chip("y1", "mujhe", 540, 180, o.y ?? {}), chip("y2", "Python", 640, 110, o.y ?? {}), chip("y3", "pasand", 740, 180, o.y ?? {}), chip("y4", "hai", 840, 110, o.y ?? {}), chip("y5", "<eos>", 940, 180, o.y ?? {}),
];
C("c11", "Seq2seq: the encoder–decoder",
  "Seq2seq: an encoder RNN reads the source; its final state is the context vector; a decoder RNN starts from it and generates one token at a time, feeding each back, until <eos>. Training uses teacher forcing.",
  [
    S("c11-why", "why", "Input and output of different lengths",
      st(code("en", "I love Python", 500, 160), code("hi", "mujhe Python pasand hai", 500, 290, H),
        label("n", "3 words in, 4 words out, and in a different order", 500, 380, { tone: "trap", hidden: true }),
        label("i", "like an interpreter: listen to the whole sentence, then speak", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Translation turns the source sentence `I love Python` into `mujhe Python pasand hai`. One output per input word cannot work: the lengths differ, and so does the word order.", [appear("hi", "n")]),
        R("A human interpreter first listens to the whole sentence, then speaks. ++We copy that: one RNN listens, a second RNN speaks.++", [appear("i")]),
      ], { source: "Notes 03-rnn-lstm, Sequence-to-sequence" }),
    S("c11-build1", "build", "The listener reads the whole sentence",
      st(encRow({ e: H }), chip("sum", "h₃", 470, 250, H), label("sum-l", "summary of the whole input", 300, 200, { tone: "look", hidden: true })),
      [
        R("The first RNN reads `I`, then `love`, then `Python`, passing its hidden state along, exactly as before.", [appear("e1", "e2", "e3"), arrow("x1", "e1"), arrow("x2", "e2"), arrow("x3", "e3"), arrow("e1", "e2"), arrow("e2", "e3")]),
        R("It produces no words. ==Only its last hidden state h₃ is kept==: the one state that has seen the whole sentence. It can be an RNN or, more often, an LSTM.", [appear("sum", "sum-l"), arrow("e3", "sum")]),
      ]),
    S("c11-build2", "build", "The speaker writes one word at a time",
      st(encRow(), chip("sum", "h₃", 470, 250), decRow({ d: H, y: H })),
      [
        R("The second RNN starts its hidden state from h₃, not from zeros. It outputs the first word, `mujhe`.", [appear("d1", "y1"), arrow("sum", "d1"), arrow("d1", "y1")]),
        R("That word is fed back in as the next input, and the speaker writes `Python`, then `pasand`, then `hai`.", [appear("d2", "d3", "d4", "y2", "y3", "y4"), arrow("y1", "d2"), arrow("d1", "d2"), arrow("d2", "y2"), arrow("y2", "d3"), arrow("d2", "d3"), arrow("d3", "y3"), arrow("y3", "d4"), arrow("d3", "d4"), arrow("d4", "y4")]),
        R("It keeps going until it outputs a special end mark, written `<eos>`. ++That is how the output length is decided++: four words here, from three.", [appear("d5", "y5"), arrow("y4", "d5"), arrow("d4", "d5"), arrow("d5", "y5")]),
      ], { source: "Notes 03-rnn-lstm, seq2seq diagram" }),
    S("c11-build3", "build", "Training: feed the true word",
      st(chip("g", "guess: Java", 300, 170, { tone: "trap" }), chip("t", "true: Python", 700, 170, { tone: "reason" }),
        box("next", "next speaker step", 500, 340, { w: 260 }), label("l", "during training, the true word goes in", 500, 430, { tone: "look", hidden: true })),
      [
        R("Early in training the speaker makes wrong guesses. If a wrong guess like `Java` were fed back, every later word would be built on a mistake.", [mark("g")]),
        R("So during training we feed the true previous word from the answer instead. ==The speaker always continues from a correct prefix.== At test time there is no answer, so its own guesses go back in.", [unmark("g"), appear("l"), arrow("t", "next")]),
      ], { source: "Notes 03-rnn-lstm (teacher forcing; block 05 covers it in detail)" }),
    S("c11-name", "name", "Name it: encoder, decoder, context vector",
      st(encRow(), chip("sum", "c = h₃", 470, 250), decRow()),
      [
        R("The listener is the **encoder** and the speaker is the **decoder**. The whole design is **sequence-to-sequence**, or seq2seq.", [mark("e1", "e2", "e3")]),
        R("The encoder's last state, handed to the decoder, is the **context vector** c. The decoder stops when it writes `<eos>`, 'end of sequence'.", [unmark("e1", "e2", "e3"), mark("sum", "y5")]),
        R("Feeding the true previous word during training is **teacher forcing**.", [unmark("sum", "y5")], YR("encoder sunta hai, decoder bolta hai; beech mein sirf c.")),
      ], { source: "Notes 03-rnn-lstm, Sequence-to-sequence" }),
    S("c11-watch", "watchout", "Watch out: the reversal trick",
      st(code("a", "I love Python", 500, 120), code("b", "Python love I", 500, 220, H),
        label("n", "the first source word now sits next to the first output word", 500, 290, { tone: "reason", hidden: true }),
        code("c", "long sentences: still bad", 500, 420, { tone: "trap", hidden: true })),
      [
        R("Early seq2seq papers fed the source sentence in reverse, keeping the target order. It helped: the first source word ends up close in time to the first word the decoder writes.", [appear("b", "n")]),
        R("But !!long sentences still failed!!. Reversal changes the order, not the amount. ++The single context vector still has to carry everything.++", [appear("c")]),
      ], { source: "Mid-term Q23 (6 marks)" }),
    S("c11-check", "check", "Check: what the decoder knows",
      st(encRow(), chip("sum", "c", 470, 250), decRow({ y: H })),
      [R("Look at the arrows between the two halves.")],
      { check: {
        prompt: "In a plain seq2seq model, what does the decoder receive about the source sentence?",
        options: ["Every encoder hidden state", "Only the context vector c, the encoder's last state", "The source words themselves", "Nothing; it uses only its own guesses"],
        answer: 1,
        why: "The encoder hands over one vector, its final hidden state (with an LSTM, the final hidden and cell states). The decoder starts from c and sees nothing else of the source: not the words, not the earlier encoder states.",
        wrong: { 0: "The earlier states are thrown away in the plain design. Keeping them is the next block's idea.", 2: "The decoder never sees the source words, only their summary c.", 3: "It does feed back its own words, but it starts from c, which carries the source." },
      } }),
    S("c11-exam", "exam", "Exam line: seq2seq",
      st(code("e1", "encoder RNN → c (last state) → decoder RNN", 500, 160), code("e2", "decoder: one token at a time, fed back, until <eos>", 500, 260),
        code("e3", "training: teacher forcing", 500, 360)),
      [
        R("[[Seq2seq: the encoder reads the source; its final state is the context vector; the decoder generates the output token by token until <eos>.]]"),
        R("Draw the diagram with a few words on each side. Mention teacher forcing for training, and that both halves are usually LSTMs."),
      ], { source: "Notes 03-rnn-lstm" }),
  ]);

// ===== c12 · Context vector and information bottleneck =====
C("c12", "Context vector and the information bottleneck",
  "The context vector is one fixed-size vector (d numbers) for an input of any length: the information bottleneck. Long inputs lose detail, especially early words; T states × d vs d numbers (25 × 128 = 3,200 vs 128). Fix: attention.",
  [
    S("c12-why", "why", "How much can one vector hold?",
      st(box("c", "c: [ 4 numbers ]", 500, 260), code("s", "I love Python", 500, 120),
        text("l", "I love Python and I usually take part in hackathons and any coding contest …", 500, 420, { tone: "trap", hidden: true })),
      [
        R("The decoder learns everything about the source from c. For `I love Python`, a few numbers can hold enough.", [arrow("s", "c")]),
        R("Now give the encoder your teacher's long sentence. ++c is still the same size.++ Every extra word has to share the same few numbers. Something must be lost.", [appear("l"), arrow("l", "c")]),
      ], { source: "Attention Mechanism PDF p. 1 (the instructor's long hackathon sentence)" }),
    S("c12-picture", "picture", "Picture one postcard for a whole trip",
      st(box("card", "one postcard", 500, 200), label("a", "a weekend trip: fits", 300, 330, { tone: "reason", hidden: true }),
        label("b", "a month abroad: most of it left out", 700, 330, { tone: "trap", hidden: true })),
      [
        R("You may send home one postcard of fixed size, whatever the trip. For a weekend, it holds the whole story.", [appear("a")]),
        R("For a month abroad, you must leave out most of it, and the first week gets one line, if any. ==The card did not grow; the story did.==", [appear("b")]),
      ]),
    S("c12-build1", "build", "Counting what the decoder can use",
      tb("count", { hidden: [cell("all 25 encoder states", "numbers"), "how many times more", cell("how many times more", "numbers")], reason: "25 words in · each state has d = 128 numbers" }),
      [
        R("The worksheet's numbers: a 25-word sentence, and every hidden state has 128 numbers. The context vector holds exactly 128.", [mark(cell("one context vector", "numbers"))]),
        R("The encoder actually computed 25 states. All together they hold 25 × 128 = 3,200 numbers.", [unmark(cell("one context vector", "numbers")), appear(cell("all 25 encoder states", "numbers"))]),
        R("3,200 ÷ 128 = 25. ==The decoder sees 25 times less than the encoder computed==, and the gap grows with every extra word.", [appear("how many times more", cell("how many times more", "numbers"))]),
      ], { source: "Worksheet Section B Q4(g)" }),
    S("c12-build2", "build", "Which words suffer most",
      st(chain({ cell: "RNN" }), label("f", "the first word: the most rewrites", 250, 170, { tone: "trap", hidden: true }),
        label("q", "quality drops as sentences grow", 640, 550, { tone: "look", hidden: true })),
      [
        R("c is the last state. The last word went in one step ago. ++The first word has been through every rewrite since++, and in a 40-word sentence that is 40 rewrites.", [dim("x1", "h1"), appear("f"), mark("h3")]),
        R("So the start of a long sentence is the most blurred in c. Translations of long sentences get worse, often at the beginning. ==Quality drops as length grows.==", [appear("q")]),
      ], { source: "Mid-term Q23; notes Context vector and information bottleneck" }),
    S("c12-name", "name", "Name it: the bottleneck and its fix",
      tb("chain", { hidden: [...rowIds("chain", "BoW ignores order", "RNN gradients vanish", "gradients explode", "full BPTT costs too much", "one fixed context vector", "one step at a time")] }),
      [
        R("Squeezing an input of any length into one fixed-size context vector is the **information bottleneck**: a narrow neck that everything must pass through."),
        R("Your teacher asks for limitation → fix chains. This block's chain so far: order → RNN, fading → gates, blow-ups → clipping, cost → truncation.", [appear(...rowIds("chain", "BoW ignores order", "RNN gradients vanish", "gradients explode", "full BPTT costs too much"))]),
        R("The bottleneck's fix is **attention**: the decoder looks back at all encoder states at every step (block 04). Sequential slowness leads to the Transformer (block 05).", [appear(...rowIds("chain", "one fixed context vector", "one step at a time"))], YR("poora sentence ek chhote c mein: yahi bottleneck.")),
      ], { source: "Notes 03-rnn-lstm, Limitation → fix chain" }),
    S("c12-watch", "watchout", "Watch out: fixes that do not fix it",
      st(code("a", "make d bigger", 330, 150), label("a-l", "still fixed; costs more everywhere", 330, 210, { tone: "trap", hidden: true }),
        code("b", "reverse the source", 700, 150), label("b-l", "changes order, not amount", 700, 210, { tone: "trap", hidden: true }),
        code("ok", "let the decoder see every encoder state", 500, 380, { tone: "reason", hidden: true })),
      [
        R("A bigger vector helps a little, but !!it is still fixed!!, while sentences can always be longer, and every step gets slower. Reversal shortens early gaps but carries the same amount.", [appear("a-l", "b-l")]),
        R("The real fix removes the single vector: ++let the decoder look at every encoder state++. That is the next block.", [appear("ok")]),
      ], { source: "Mid-term Q23" }),
    S("c12-check", "check", "Check: count the gap",
      tb("count", { hidden: cells("count", "numbers") }),
      [R("Use the same counting as the worksheet, with new numbers.")],
      { check: {
        prompt: "A 40-word source gives 40 encoder states of 256 numbers each. How many numbers do all the states hold, and how many times more is that than one context vector?",
        options: ["10,240 and 40 times", "296 and 1.2 times", "10,240 and 256 times", "256 and 1 time"],
        answer: 0,
        why: "All states: 40 × 256 = 10,240 numbers. One context vector: 256. 10,240 ÷ 256 = 40, the number of words. The ratio always equals the sentence length, so the bottleneck tightens as the input grows.",
        wrong: { 1: "296 adds 40 + 256. Each of the 40 states has 256 numbers: multiply.", 2: "10,240 is right, but divide by the context size 256: the ratio is 40.", 3: "256 is the single context vector, not all the states." },
      } }),
    S("c12-exam", "exam", "Exam line: the bottleneck",
      st(code("e1", "context vector = encoder's last state, d numbers", 500, 140), code("e2", "any input length → the same d: bottleneck", 500, 240),
        code("e3", "T × d values exist, only d reach the decoder", 500, 340), code("e4", "fix: attention (block 04)", 500, 440)),
      [
        R("[[Information bottleneck: the whole source must fit into one fixed-size context vector, so long inputs lose detail, especially early words, and quality falls with length.]]"),
        R("Add a count when you can, such as 25 × 128 = 3,200 values versus 128. Finish with the fix: attention lets the decoder use every encoder state."),
      ], { source: "Notes 03-rnn-lstm; Worksheet Q4(g); mid-term Q23" }),
  ]);

// ===== c13 · Faded worked example =====
C("c13", "The long question, start to finish",
  "Sample Paper B5: forward table, loss, ∂hₜ/∂w column, dL/dw, and the 50-step factor w⁴⁹ with what it shows (vanishing gradient). B6: the LSTM gates on the cats sentence.",
  [
    S("c13-why", "why", "One question, every skill",
      st(text("q1", "hₜ = w·hₜ₋₁ + xₜ, w = 0.5, h₀ = 0, x = (1, 2, 3), L = ½(h₃ − 4)²", 500, 110),
        label("a", "(a) forward pass and L", 500, 210, H), label("b", "(b) dL/dw by BPTT", 500, 270, H),
        label("c", "(c) 50 steps: the first input's factor, and what it shows", 500, 330, H)),
      [
        R("This is Section B Q5, the long numerical on this block. It joins the forward pass, the loss, BPTT and vanishing gradients in one question.", [appear("a", "b", "c")]),
        R("We go in three rounds: fully worked, then with blanks for you, then with only prompts. ++Keep paper and a calculator ready, and write before you press Continue.++"),
      ], { source: "Sample Paper Section B Q5" }),
    S("c13-build1", "build", "Round 1: fully worked",
      tb("r1", { hidden: [...cells("r1", "hₜ", "∂hₜ/∂w"), "result"], reason: "w = 0.5, x = (1, 2, 3), target 4" }),
      [
        R("Forward: hₜ = 0.5·hₜ₋₁ + xₜ gives 1, 2.5 and 4.25.", [appear(...cells("r1", "hₜ").slice(0, 3))]),
        R("Loss: ½(4.25 − 4)² = 0.03125. First link: ∂L/∂h₃ = 0.25.", [appear("result", cell("result", "hₜ"))]),
        R("Derivative column, ∂hₜ/∂w = hₜ₋₁ + 0.5·∂hₜ₋₁/∂w: 0, then 1, then 3.", [appear(...cells("r1", "∂hₜ/∂w").slice(0, 3))]),
        R("dL/dw = 0.25 × 3 = 0.75. Part (c): x₁ reaches h₅₀ multiplied by 0.5⁴⁹ ≈ 1.8 × 10⁻¹⁵. ==The early gradient vanishes.==", [appear(cell("result", "∂hₜ/∂w")), set("reason", "(c) 0.5⁴⁹ ≈ 1.8 × 10⁻¹⁵: vanishing gradient")]),
      ], { source: "Sample Paper Section B Q5" }),
    S("c13-build2", "build", "Round 2: your turn, with blanks",
      tb("r2", { hidden: [...cells("r2", "hₜ", "∂hₜ/∂w"), "result"], reason: "w = 0.5, x = (2, 0, 1), target 1" }),
      [
        R("Same rule, new inputs (2, 0, 1) and target 1. ==Write h₁, h₂ and h₃==, then continue."),
        R("2, then 0.5 × 2 + 0 = 1, then 0.5 + 1 = 1.5. Now the loss.", [appear(...cells("r2", "hₜ").slice(0, 3))]),
        R("½(1.5 − 1)² = 0.125, and ∂L/∂h₃ = 0.5. Now the derivative column.", [appear("result", cell("result", "hₜ"))]),
        R("0, then h₁ + 0 = 2, then h₂ + 0.5 × 2 = 1 + 1 = 2. Now multiply.", [appear(...cells("r2", "∂hₜ/∂w").slice(0, 3))]),
        R("dL/dw = 0.5 × 2 = 1.0. Unrolled check: ∂h₃/∂w = 2w·x₁ + x₂ = 2 + 0 = 2.", [appear(cell("result", "∂hₜ/∂w"))]),
      ], { source: "Notes 03-rnn-lstm, Practice Q2 (adapted from Sample Paper B5)" }),
    S("c13-build3", "build", "Round 3: prompts only",
      tb("r3", { hidden: [...cells("r3", "hₜ", "∂hₜ/∂w"), "result"], reason: "w = 0.5, x = (2, 2, 0), target 2 (new example)" }),
      [
        R("Inputs (2, 2, 0), target 2. ==Do all of it on paper first==: the three states, the loss, the column and dL/dw."),
        R("States: 2, 3, 1.5. Loss: ½(1.5 − 2)² = 0.125.", [appear(...cells("r3", "hₜ").slice(0, 3)), appear("result", cell("result", "hₜ"))]),
        R("Column: 0, 2, 4. dL/dw = (1.5 − 2) × 4 = −2. ++A negative gradient means increasing w would lower the loss.++", [appear(...cells("r3", "∂hₜ/∂w").slice(0, 3)), appear(cell("result", "∂hₜ/∂w"))]),
      ], { source: "New example" }),
    S("c13-build4", "build", "The theory long question: an outline",
      st(code("o1", "1. problem: RNN rewrites its state; gradient vanishes", 500, 70), code("o2", "2. cell state = conveyor belt", 500, 150, H),
        code("o3", "3. six equations", 500, 230, H), code("o4", "4. cats: write · keep · show at were", 500, 310, H),
        code("o5", "5. σ for gates, tanh for values", 500, 390, H), code("o6", "6. limit: sequential, fixed-size state", 500, 470, H)),
      [
        R("Section B Q6 asks for words, not numbers. Start with the problem: a plain RNN rewrites its whole state at every word, and its gradient vanishes over the clause."),
        R("Then the belt, the six equations, and the sentence walked through at `cats`, the clause, and `were`.", [appear("o2", "o3", "o4")]),
        R("Finish with sigmoid versus tanh, and the limit that remains: still one step at a time, still a fixed-size state.", [appear("o5", "o6")]),
      ], { source: "Sample Paper Section B Q6; notes Exam recipe (long answer)" }),
    S("c13-name", "name", "Name it: the answer layout",
      st(code("s1", "1. forward table t | xₜ | hₜ", 500, 80), code("s2", "2. L and ∂L/∂h_T", 500, 160), code("s3", "3. column ∂hₜ/∂w (two terms)", 500, 240),
        code("s4", "4. dL/dw = ∂L/∂h_T × ∂h_T/∂w", 500, 320), code("s5", "5. check by unrolling", 500, 400), code("s6", "6. T steps: w^(T−1); < 1 vanishes", 500, 480)),
      [
        R("Here is the layout that earns every step mark in a BPTT numerical. The structure never changes; only the numbers do.", [trace("s1", "s2", "s3", "s4", "s5", "s6")]),
        R("If |w| is above 1, the same power explodes instead. Say which, and name the fix: clipping for exploding, LSTM or GRU for vanishing.", [mark("s6")], YR("har step likho: marks working ke milte hain.")),
      ], { source: "Notes 03-rnn-lstm, Exam recipe" }),
    S("c13-check", "check", "Check: part (c) with a new weight",
      st(code("f", "hₜ = 0.8·hₜ₋₁ + xₜ, 50 steps", 500, 220), label("q", "by what factor does x₁ reach h₅₀?", 500, 310)),
      [R("Count how many times x₁ is multiplied by w on its way to step 50.")],
      { check: {
        prompt: "What is the factor, and what does it show?",
        options: ["0.8⁴⁹ ≈ 1.8 × 10⁻⁵: the early gradient vanishes", "0.8 × 49 ≈ 39: the gradient explodes", "0.5⁴⁹ ≈ 1.8 × 10⁻¹⁵: it vanishes", "1, because the weight is shared"],
        answer: 0,
        why: "x₁ enters at step 1 and is multiplied by w at each of the 49 later steps, so its factor is 0.8⁴⁹ ≈ 1.8 × 10⁻⁵. Since 0.8 is below 1 the factor is tiny: the first input's contribution to the gradient vanishes.",
        wrong: { 1: "Repeated multiplication gives a power, not a product with 49.", 2: "That is the sample paper's w = 0.5. Here w = 0.8.", 3: "Sharing the weight is exactly why it is multiplied again at every step." },
      } }),
    S("c13-exam", "exam", "Exam line: the long question",
      tb("r1"),
      [
        R("[[Sample B5: h = 1, 2.5, 4.25; L = 0.03125; ∂h₃/∂w = 3; dL/dw = 0.75; 50 steps scale x₁ by 0.5⁴⁹ ≈ 1.8 × 10⁻¹⁵, a vanishing gradient.]]"),
        R("Practise once more from a blank page with your own inputs. Then write the B6 outline from memory in six lines."),
      ], { source: "Sample Paper Section B Q5, Q6" }),
  ]);

// ===== c14 · Recap =====
C("c14", "Recap and the exam card",
  "Order needs memory → RNN; BPTT; vanishing/exploding → clipping, LSTM/GRU; seq2seq and its fixed context vector → attention.",
  [
    S("c14-recap1", "recap", "Recap: RNN to LSTM",
      st(code("r1", "hₜ = tanh(Wₓxₜ + Wₕhₜ₋₁ + b), shared weights", 500, 90), code("r2", "BPTT: ∂hₜ/∂w = hₜ₋₁ + w·∂hₜ₋₁/∂w", 500, 180),
        code("r3", "products: < 1 vanish · > 1 explode → clip", 500, 270), code("r4", "Cₜ = f⊙Cₜ₋₁ + i⊙C̃ₜ · hₜ = o⊙tanh(Cₜ)", 500, 360),
        code("r5", "GRU: z and r, one state", 500, 450)),
      [R("An RNN reads in order and rewrites one hidden state with the same weights at every step. BPTT sends the blame back through every copy and adds it up. Long products of small factors vanish, large ones explode; clipping by norm tames only the explosions. The LSTM's cell state is edited by forget, input and output gates, so blame survives when f ≈ 1. The GRU does it with two gates.")]),
    S("c14-recap2", "recap", "Recap: seq2seq and the bottleneck",
      st(code("r1", "encoder → context vector c → decoder → <eos>", 500, 120), code("r2", "teacher forcing in training", 500, 220),
        code("r3", "one fixed c: information bottleneck", 500, 320), code("r4", "fix: attention (block 04)", 500, 420)),
      [R("For different-length input and output, an encoder reads the source and hands its last state, the context vector, to a decoder that writes token by token until <eos>. Training feeds the true previous word. The single fixed-size context vector is an information bottleneck: long inputs lose detail, early words most. Attention removes it in the next block.")]),
    S("c14-exam", "exam", "Exam card: the numbers to know",
      st(code("a", "linear RNN 0.5h + x on 2, 4, 2 → 4.5", 500, 80), code("b", "B5: L = 0.03125, dL/dw = 0.75, 0.5⁴⁹", 500, 170, H),
        code("c", "clip (12, 16), τ = 5 → (3, 4)", 500, 260, H), code("d", "LSTM step → 0.696 · params 2,480", 500, 350, H),
        code("e", "RNN 620 · GRU 1,860 · 25 × 128 = 3,200", 500, 440, H)),
      [
        R("[[Sample A9: h₃ = 4.5. Sample B5: L = 0.03125 and dL/dw = 0.75, with 0.5⁴⁹ ≈ 1.8 × 10⁻¹⁵.]]", [appear("b")]),
        R("[[Sample A10: (3, 4). Contest 2: hₜ = 0.696. Sample A11: 2,480.]] Also know the plain RNN's 620 and the GRU's 1,860.", [appear("c", "d")]),
        R("[[Worksheet: 3,200 values versus 128.]] If you can rebuild these from a blank page, this block is safe.", [appear("e")]),
      ], { source: "Notes 03-rnn-lstm, One-day revision" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // prior blocks (reminded in plain words at first use, exempt from the Name-it rule)
  "vector": "A list of numbers, such as [0.2, 0.5]. Words are represented as vectors (block 02).",
  "matrix": "A grid of numbers. A matrix with r rows and c columns turns c numbers into r numbers.",
  "Bag of Words": "Represent a text by counting each word, ignoring order (block 01).",
  "sigmoid": "σ(z) = 1 / (1 + e⁻ᶻ): squashes any number into 0 to 1 (block 02).",
  "softmax": "Turns a list of scores into positive numbers that add up to 1 (block 02).",
  "loss": "One number measuring how wrong the model's output is; training makes it smaller (block 02).",
  "norm": "The length of a vector: ‖g‖ = √(sum of squares) (block 02).",
  // this block
  "sequence modelling": "Building models whose output depends on the order of the input: words, characters, prices over days.",
  "many-to-one": "A task shape: a whole sequence in, one output out (sentiment, complaint routing).",
  "one-to-many": "A task shape: one input in, a sequence out (image captioning).",
  "many-to-many": "A task shape: a sequence in, a sequence out; same length (tagging) or different lengths (translation).",
  "RNN": "Recurrent neural network: one small network applied at every step, feeding its hidden state back in with the next input.",
  "hidden state": "hₜ, the RNN's memory after step t: a fixed-size vector summarising everything read so far.",
  "time step": "One position in the sequence, t = 1, 2, 3, …; the RNN does one update per time step.",
  "tanh": "A squashing function that maps any number into −1 to 1; tanh(0) = 0, tanh(1) = 0.7616.",
  "bias": "The learned vector b added inside a layer, one number per slot.",
  "shared weights": "The same Wₓ, Wₕ and b used at every time step, so one RNN handles any length.",
  "unrolling": "Drawing the RNN's loop as a chain of copies, one per time step, all with the same weights.",
  "forward propagation": "Computing h₁, h₂, … from h₀ = 0 in order, then the output and the loss. Also called the forward pass.",
  "pre-activation": "The value inside the squash, before tanh or sigmoid is applied, e.g. a = Wₓxₜ + Wₕhₜ₋₁ + b.",
  "linear RNN": "An RNN with no squash: hₜ = w·hₜ₋₁ + xₜ. Used in exams for hand calculation.",
  "gradient": "∂L/∂W: how much the loss changes when a weight changes a little. Its sign says which way to move the weight.",
  "learning rate": "α, the step size in W_new = W_old − α·∂L/∂W_old.",
  "chain rule": "To find how L depends on w through h, multiply the links: ∂L/∂w = ∂L/∂h · ∂h/∂w.",
  "backpropagation": "Computing every weight's gradient by applying the chain rule backwards from the loss.",
  "backpropagation through time": "BPTT: unroll the RNN over all time steps, backpropagate through the chain, and add each shared weight's gradient over the steps.",
  "truncated BPTT": "Cut a long sequence into segments; carry the hidden state forward across a cut, but backpropagate only inside each segment.",
  "vanishing gradient": "A gradient that shrinks towards 0 because BPTT multiplies many factors below 1; early steps stop learning.",
  "exploding gradient": "A gradient that blows up because BPTT multiplies many factors above 1; weights jump and the loss can become NaN.",
  "long-range dependency": "A link between words far apart, e.g. 'France' … 'French'. Plain RNNs fail to learn these.",
  "gradient clipping": "If ‖g‖ > τ, replace g by g × τ/‖g‖: same direction, length τ. Treats exploding gradients only.",
  "LSTM": "Long Short-Term Memory (1997): an RNN cell with a cell state and forget, input and output gates.",
  "cell state": "Cₜ, the LSTM's conveyor belt: a memory vector changed only by element-wise multiply (forget) and add (input).",
  "gate": "A sigmoid layer (0 to 1 per slot) followed by element-wise multiplication: decides how much passes.",
  "element-wise product": "⊙: multiply two vectors slot by slot, e.g. [1, 0] ⊙ [0.8, 0.6] = [0.8, 0].",
  "forget gate": "fₜ = σ(W_f·[hₜ₋₁, xₜ] + b_f): what to erase from the cell state (1 = keep, 0 = erase).",
  "input gate": "iₜ = σ(W_i·[hₜ₋₁, xₜ] + b_i): which slots of the cell state to write.",
  "candidate": "C̃ₜ = tanh(W_C·[hₜ₋₁, xₜ] + b_C): the proposed new values, between −1 and 1.",
  "output gate": "oₜ = σ(W_o·[hₜ₋₁, xₜ] + b_o): which parts of tanh(Cₜ) to show as the hidden state hₜ.",
  "GRU": "Gated Recurrent Unit (Cho et al., 2014): an update gate and a reset gate, one state hₜ, three layers.",
  "update gate": "zₜ in a GRU: blends old state and new candidate, hₜ = (1 − zₜ)·hₜ₋₁ + zₜ·h̃ₜ; merges the LSTM's forget and input gates.",
  "reset gate": "rₜ in a GRU: how much of the old state the candidate may use; near 0 lets the cell start fresh.",
  "encoder": "In seq2seq, the RNN that reads the source sequence; its last state becomes the context vector.",
  "decoder": "In seq2seq, the RNN that starts from the context vector and writes the output one token at a time.",
  "sequence-to-sequence": "Seq2seq: an encoder–decoder model for tasks whose input and output lengths differ, such as translation.",
  "context vector": "c, the single fixed-size vector (the encoder's last state) that the decoder gets about the source.",
  "teacher forcing": "In training, feeding the decoder the true previous token instead of its own guess.",
  "information bottleneck": "Forcing an input of any length into one fixed-size context vector, so long inputs lose detail.",
  "attention": "Letting the decoder look back at all encoder states at every step, instead of one context vector (block 04).",
};

const walk = { version: 2, title: "RNN, LSTM, GRU and seq2seq", glossary, concepts, data: { tables } };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
writeFileSync(join(here, "gap-map.json"), JSON.stringify({ "Context vector and information bottleneck": "c12" }, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
