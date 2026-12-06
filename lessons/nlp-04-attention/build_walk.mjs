// Generates walk.json for NLP block 04, attention (walkthrough v2, research/walkthrough-v2/spec.md §7).
// Edit this file, then run:  node lessons/nlp-04-attention/build_walk.mjs
// and check with:            node lessons/nlp-04-attention/verify_walk.mjs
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
const copy = (id, to, as) => ({ do: "copy", id, to, as });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cells = (name, ...cols) => tables[name].rows.flatMap((r) => cols.map((c) => `${r.head}:${c}`));
const cell = (row, col) => `${row}:${col}`;

// The instructor's example (Attention PDF pp. 1–2): s = [0.8, 0.6].
T("score", ["hᵢ", "s · hᵢ", "eᵢ"], [
  ["h₁", "[1, 0]", "0.8·1 + 0.6·0", "0.8"],
  ["h₂", "[0.5, 1]", "0.8·0.5 + 0.6·1", "1.0"],
  ["h₃", "[1, 1.5]", "0.8·1 + 0.6·1.5", "1.7"],
]);
T("soft", ["eᵢ", "exp(eᵢ)", "exp ÷ total", "αᵢ"], [
  ["h₁", "0.8", "2.2255", "2.2255 ÷ 10.4177", "0.214"],
  ["h₂", "1.0", "2.7183", "2.7183 ÷ 10.4177", "0.261"],
  ["h₃", "1.7", "5.4739", "5.4739 ÷ 10.4177", "0.525"],
  ["total", "", "10.4177", "", "1.000"],
]);
T("props", ["α₁", "α₂", "α₃"], [
  ["[1, 2, 3]", "0.090", "0.245", "0.665"],
  ["[0, 1, 2]", "0.090", "0.245", "0.665"],
  ["[2, 1, 3]", "0.245", "0.090", "0.665"],
  ["[6, 3, 9]", "0.047", "0.002", "0.950"],
], { corner: "scores" });
T("ctx", ["αᵢ", "hᵢ", "αᵢ × hᵢ"], [
  ["h₁", "0.214", "[1, 0]", "[0.214, 0]"],
  ["h₂", "0.261", "[0.5, 1]", "[0.1305, 0.261]"],
  ["h₃", "0.525", "[1, 1.5]", "[0.525, 0.7875]"],
  ["c = sum", "", "", "[0.8695, 1.0485]"],
]);
T("step2", ["s₂ · hᵢ", "eᵢ", "αᵢ"], [
  ["h₁", "0.2·1 + 0.9·0", "0.2", "0.141"],
  ["h₂", "0.2·0.5 + 0.9·1", "1.0", "0.314"],
  ["h₃", "0.2·1 + 0.9·1.5", "1.55", "0.545"],
]);
// Illustrative weights (new example): Hindi "main seb khaata hoon" → English "I eat apples".
T("align", ["main", "seb", "khaata", "hoon"], [
  ["I", "0.85", "0.05", "0.05", "0.05"],
  ["eat", "0.05", "0.10", "0.70", "0.15"],
  ["apples", "0.05", "0.85", "0.05", "0.05"],
], { corner: "writes ↓ reads →" });
// Tiny additive example (new example, notes c09): s = [1, 0], Wₛ = Wₕ = identity, v = [1, 1].
T("bah", ["Wₛs + Wₕhᵢ", "tanh of each", "v · tanh"], [
  ["h₁ = [0, 1]", "[1, 1]", "[0.762, 0.762]", "1.523"],
  ["h₂ = [1, 1]", "[2, 1]", "[0.964, 0.762]", "1.726"],
  ["h₃ = [−1, 0]", "[0, 0]", "[0, 0]", "0"],
]);
T("cmp", ["Bahdanau", "Luong"], [
  ["other name", "additive", "multiplicative"],
  ["score", "vᵀ tanh(Wₛs + Wₕh)", "sᵀh · sᵀWh · concat"],
  ["decoder state", "previous sₜ₋₁", "current sₜ"],
  ["parameters", "Wₛ, Wₕ and v", "none (dot) or W"],
  ["speed", "slower", "faster"],
  ["then", "softmax, weighted sum", "softmax, weighted sum"],
]);
T("pc", ["parameters"], [
  ["Luong dot", "0"],
  ["Luong general", "256 × 256 = 65,536"],
  ["Bahdanau", "65,536 + 65,536 + 256 = 131,328"],
], { corner: "size 256" });
T("full", ["hᵢ", "eᵢ", "exp(eᵢ)", "αᵢ", "αᵢ × hᵢ"], [
  ["h₁", "[1, 0]", "0.8", "2.2255", "0.214", "[0.214, 0]"],
  ["h₂", "[0.5, 1]", "1.0", "2.7183", "0.261", "[0.1305, 0.261]"],
  ["h₃", "[1, 1.5]", "1.7", "5.4739", "0.525", "[0.525, 0.7875]"],
  ["total", "", "", "10.4177", "1.000", "[0.8695, 1.0485]"],
]);
// Sample Paper Section B Q7(a): scores (0, 2, 2), e⁰ = 1, e² = 7.39.
T("b7", ["hᵢ", "eᵢ", "exp(eᵢ)", "αᵢ", "αᵢ × hᵢ"], [
  ["h₁", "(4, 0)", "0", "1", "0.063", "(0.253, 0)"],
  ["h₂", "(2, 2)", "2", "7.39", "0.468", "(0.937, 0.937)"],
  ["h₃", "(0, 6)", "2", "7.39", "0.468", "(0, 2.810)"],
  ["total", "", "", "15.78", "≈ 1", "(1.190, 3.747)"],
]);
// Worksheet Section B Q4: s = [2, 1].
T("ws4", ["hᵢ", "eᵢ", "exp(eᵢ)", "αᵢ", "αᵢ × hᵢ"], [
  ["h₁", "[1, 0]", "2", "7.389", "0.245", "[0.245, 0]"],
  ["h₂", "[0, 1]", "1", "2.718", "0.090", "[0, 0.090]"],
  ["h₃", "[1, 1]", "3", "20.086", "0.665", "[0.665, 0.665]"],
  ["total", "", "", "30.193", "1.000", "[0.910, 0.755]"],
]);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const SRC = "Attention Mechanism PDF";

// shared pieces
const hRow = (y, o = {}) => [chip("h1", "h₁", 250, y, o), chip("h2", "h₂", 500, y, o), chip("h3", "h₃", 750, y, o)];

// ===== c01 · Encoder–decoder and its bottleneck =====
C("c01", "Encoder–decoder and its bottleneck",
  "List the limitations of the plain encoder–decoder: one fixed-size context vector (the information bottleneck), the same c for every output word, early words fading over long inputs.",
  [
    S("c01-why", "why", "One small box for a whole sentence",
      st(chip("w1", "I", 340, 90), chip("w2", "love", 440, 90), chip("w3", "Python", 580, 90),
        text("long", "I love Python and I usually take part in the hackathons and any coding …", 500, 90, { tone: "trap", hidden: true }),
        box("memo", "[ 4 numbers ]", 500, 250, H),
        label("memo-lbl", "the only thing passed on", 500, 305, H),
        code("out", "mujhe Python pasand hai", 500, 420, H)),
      [
        R("A machine must translate `I love Python` into Hindi. One part runs through the English words, one at a time. A second part writes the Hindi words, one at a time.", [trace("w1", "w2", "w3")]),
        R("In the old design, the first part hands over ==one small box of numbers==. The writing part gets nothing else. For three words, that box is enough.", [appear("memo", "memo-lbl", "out"), arrow("w2", "memo"), arrow("memo", "out")]),
        R("Now give it your teacher's long sentence. ++The box stays the same size++, so early words get squeezed out. Long sentences come out badly translated.", [hide("w1", "w2", "w3", "out"), appear("long"), tone("trap", "memo")]),
      ], { source: `${SRC} p. 1 (handwritten: "I love Python", the long hackathon sentence)` }),
    S("c01-build1", "build", "The first part runs word by word",
      st(chip("h1", "h₁", 250, 150, H), chip("h2", "h₂", 500, 150, H), chip("h3", "h₃", 750, 150, H),
        box("r1", "RNN", 250, 300, { w: 110, hidden: true }), box("r2", "RNN", 500, 300, { w: 110, hidden: true }), box("r3", "RNN", 750, 300, { w: 110, hidden: true }),
        chip("x1", "I", 250, 450), chip("x2", "love", 500, 450), chip("x3", "Python", 750, 450),
        label("l1", "x₁", 250, 510), label("l2", "x₂", 500, 510), label("l3", "x₃", 750, 510)),
      [
        R("Recall the RNN from block 03. It takes one word per step and updates its memory, a list of numbers called the hidden state. Step 1 takes `I` and makes h₁.", [appear("r1", "h1"), arrow("x1", "r1"), arrow("r1", "h1")]),
        R("Step 2 takes `love` and also gets h₁, so h₂ remembers both words. Step 3 takes `Python` and makes h₃.", [appear("r2", "h2", "r3", "h3"), arrow("r1", "r2"), arrow("r2", "r3"), arrow("x2", "r2"), arrow("r2", "h2"), arrow("x3", "r3"), arrow("r3", "h3")]),
        R("h₃ is made last, so it has seen all three words. The old design keeps ==only h₃==. ++h₁ and h₂ are thrown away++, even though h₁ was made right at `I`.", [dim("h1", "h2"), mark("h3")]),
      ], { source: `${SRC} p. 1 (handwritten x₁ x₂ x₃ → h₁ h₂)` }),
    S("c01-build2", "build", "The second part writes from h₃ alone",
      st(chip("h3", "h₃", 90, 300),
        box("sum", "summary: h₃", 245, 300),
        box("d1", "RNN", 430, 300, { w: 100, hidden: true }), box("d2", "RNN", 570, 300, { w: 100, hidden: true }),
        box("d3", "RNN", 710, 300, { w: 100, hidden: true }), box("d4", "RNN", 850, 300, { w: 100, hidden: true }),
        chip("o1", "mujhe", 430, 160, H), chip("o2", "Python", 570, 160, H), chip("o3", "pasand", 710, 160, H), chip("o4", "hai", 850, 160, H),
        label("u1", "sees h₃", 430, 380, { tone: "look", hidden: true }), label("u2", "sees h₃", 570, 380, { tone: "look", hidden: true }),
        label("u3", "sees h₃", 710, 380, { tone: "look", hidden: true }), label("u4", "sees h₃", 850, 380, { tone: "look", hidden: true })),
      [
        R("A second RNN writes the Hindi. Its memory does not start empty. It starts from h₃, the summary of the English sentence.", [appear("d1"), arrow("h3", "sum"), arrow("sum", "d1")]),
        R("It writes one Hindi word per step: `mujhe`, `Python`, `pasand`, `hai`. Each step passes its memory on to the next.", [appear("d2", "d3", "d4", "o1", "o2", "o3", "o4"), trace("d1", "d2", "d3", "d4")]),
        R("Now see what each step can use. For the first word and the last, ==it only has what h₃ carried==. ++It cannot go back and look at `love` itself++.", [appear("u1", "u2", "u3", "u4")]),
      ], { source: `${SRC} p. 1` }),
    S("c01-name", "name", "Name it: encoder, decoder, context vector, bottleneck",
      st(box("enc", "Encoder", 200, 250, H), code("c", "c = h₃", 430, 250, H), box("dec", "Decoder", 660, 250, H),
        label("enc-l", "reads English", 200, 320, H), label("neck", "one fixed size, any length", 430, 320, { tone: "trap", hidden: true }), label("dec-l", "writes Hindi", 660, 320, H),
        code("seq", "Input → Encoder → c → Decoder → Output", 500, 470, H)),
      [
        R("The reading RNN is the **encoder**. The writing RNN is the **decoder**. Together they make an encoder–decoder model, also called seq2seq (sequence to sequence).", [appear("enc", "dec", "enc-l", "dec-l")]),
        R("The summary passed between them is the **context vector**, written c. Here c = h₃, the encoder's last hidden state. Your teacher writes: context vector = hidden states summary.", [appear("c"), arrow("enc", "c"), arrow("c", "dec")]),
        R("One fixed-size c must carry a sentence of any length. That narrow neck is the **information bottleneck**.", [appear("neck", "seq")], YR("poora sentence ek chhote vector mein: yahi bottleneck hai.")),
      ], { source: `${SRC} p. 1 ("Input → Encoder → ONE fixed representation → Decoder → Output")` }),
    S("c01-watch", "watchout", "Watch out: reversing the input is not the fix",
      st(code("src", "I love Python", 500, 130), code("rev", "Python love I", 500, 250, H),
        label("near", "first word in now sits next to first word out", 500, 320, { tone: "reason", hidden: true }),
        code("still", "still one fixed-size c", 500, 440, { tone: "trap", hidden: true })),
      [
        R("Early researchers tried a trick: feed the English words in reverse order. It helped. The first English word now sits right beside the first Hindi word the decoder writes.", [appear("rev", "near"), arrow("src", "rev")]),
        R("But long sentences still failed. Reversing changes the order, not the amount. !!The single context vector still has to carry everything!!. Only letting the decoder look back at every encoder state fixes that.", [appear("still")]),
      ], { source: "Mid-term Q23 (6 marks)" }),
    S("c01-check", "check", "Check: why long inputs suffer",
      st(box("enc", "Encoder", 200, 280), code("c", "c", 500, 280), box("dec", "Decoder", 800, 280),
        text("in", "a 5-word sentence or a 50-word sentence", 500, 150)),
      [R("Think about what the decoder receives, whatever the input length.")],
      { check: {
        prompt: "Why does a plain encoder–decoder translate long sentences worse than short ones?",
        options: ["The decoder writes words too quickly", "Every input, short or long, must fit into the same fixed-size context vector", "The encoder skips words it does not know", "Long sentences use more rare words"],
        answer: 1,
        why: "The decoder sees only c, and c has the same size for 5 words or 50. The more words you squeeze in, the more information is lost, especially the early words, which must survive many RNN steps. This is the information bottleneck.",
        wrong: { 0: "Speed is not the problem. The decoder simply has too little information: one fixed vector.", 2: "The encoder reads every word. The loss happens when all of it is squeezed into one c.", 3: "Rare words are a different issue. Even common words get lost when the summary is too small." },
      } }),
    S("c01-exam", "exam", "Exam line: limitations of the encoder–decoder",
      st(code("l1", "1. fixed-size c: information bottleneck", 500, 150),
        code("l2", "2. the same c for every output word", 500, 250, H),
        code("l3", "3. early words fade over many steps", 500, 350, H)),
      [
        R("[[Limitations: the whole input is forced into one fixed-size vector, an information bottleneck.]] Use your teacher's phrase. Quality drops as sentences get longer."),
        R("Add two more points. The decoder gets the same c for every word it writes. And the first words must survive many RNN steps, so they fade (block 03's vanishing gradient).", [appear("l2", "l3")]),
      ], { source: `${SRC} p. 1; Transformers Phase 1 p. 1` }),
  ]);

// ===== c02 · The attention idea =====
C("c02", "The attention idea: a fresh mix at every step",
  "Attention keeps all encoder hidden states h₁ … hₜ and builds a new context vector cₜ at every decoder step, mixing the states by how relevant each one is now.",
  [
    S("c02-why", "why", "Keep every state, look back each time",
      st(hRow(150, { dimmed: true }), box("dec", "Decoder", 500, 430),
        label("q", "which one do I need now?", 500, 340, { tone: "look", hidden: true })),
      [
        R("The fix is simple to say. ++Do not throw away h₁ and h₂.++ Keep every encoder hidden state, and let the decoder look back at all of them.", [undim("h1", "h2", "h3")]),
        R("But the decoder should not use them equally. Writing `Python`, it needs h₃ most. Writing `mujhe` (me), it needs h₁ most. So at every step it decides ==how much to use each one==.", [appear("q"), arrow("dec", "h1"), arrow("dec", "h2"), arrow("dec", "h3")]),
      ], { source: `${SRC} p. 1 (handwritten: "Attention: context vector [h₁ h₂ h₃ h₄]")` }),
    S("c02-picture", "picture", "Picture an open-book exam",
      st(box("sheet", "one-page cheat sheet", 260, 230), box("book", "the whole book", 740, 230),
        label("sheet-l", "cram everything first", 260, 300, { tone: "trap", hidden: true }),
        label("book-l", "flip to what each question needs", 740, 300, { tone: "reason", hidden: true }),
        code("qs", "Q1 → ch. 2 mostly · Q2 → ch. 7 mostly", 500, 450, H)),
      [
        R("Imagine an exam where you may bring only one page of notes. You must cram the whole chapter onto it, and details get lost. That is the old design.", [appear("sheet-l")]),
        R("Now imagine an open-book exam. You keep the whole book. ==For each question, you flip to the pages that matter== and read those closely, while glancing at others.", [appear("book-l")]),
        R("Each question gets its own reading. That is exactly what the decoder will do at each step.", [appear("qs")]),
      ], { source: "Analogy from notes 04-attention, Big picture" }),
    S("c02-build1", "build", "Step 1: a mix made for this word",
      st(hRow(120),
        code("a1", "0.214", 250, 210, H), code("a2", "0.261", 500, 210, H), code("a3", "0.525", 750, 210, H),
        label("sum1", "0.214 + 0.261 + 0.525 = 1", 500, 270, { tone: "reason", hidden: true }),
        chip("c1", "c₁", 500, 360, H),
        box("writer", "writing word 1", 500, 480, { w: 240 })),
      [
        R("The decoder is about to write word 1. It gives each encoder state a share. Here the shares are 0.214, 0.261 and 0.525. They add up to 1. We will compute them ourselves soon.", [appear("a1", "a2", "a3", "sum1")]),
        R("It builds a mix: every number in h₁ times 0.214, plus h₂ times 0.261, plus h₃ times 0.525. That mix is a fresh context vector, c₁, made just for this step.", [appear("c1"), arrow("h1", "c1"), arrow("h2", "c1"), arrow("h3", "c1"), arrow("c1", "writer")]),
        R("h₃ gets the ==biggest share==, but ++h₁ and h₂ still count++. It is a mix, not a pick.", [mark("a3")]),
      ], { source: `${SRC} p. 1 (instructor's weights [0.214 0.261 0.525])` }),
    S("c02-build2", "build", "Step 2: a new mix",
      st(hRow(120),
        code("a1", "0.214", 250, 210), code("a2", "0.261", 500, 210), code("a3", "0.525", 750, 210),
        chip("c1", "c₁", 500, 360),
        box("writer", "writing word 1", 500, 480, { w: 240 })),
      [
        R("Now the decoder has written word 1. Its own memory has changed, so it needs different things from the input.", [set("writer", "writing word 2")]),
        R("So the shares are worked out again: 0.141, 0.314 and 0.545. The encoder states have not changed at all. Only the shares did.", [set("a1", "0.141"), set("a2", "0.314"), set("a3", "0.545"), mark("a1", "a2", "a3")]),
        R("The new mix is c₂, which is different from c₁. ++Every step gets its own context vector.++ Step 3 gets c₃, and so on.", [unmark("a1", "a2", "a3"), set("c1", "c₂")]),
      ], { source: `${SRC} p. 2 (next step: the decoder state changes, so the context changes)` }),
    S("c02-name", "name", "Name it: attention, decoder state, soft attention",
      st(hRow(120), code("a1", "0.141", 250, 210), code("a2", "0.314", 500, 210), code("a3", "0.545", 750, 210),
        chip("c1", "c₂", 500, 330), box("writer", "decoder", 380, 470, { w: 160 }), chip("s", "s", 560, 470, { tone: "look", hidden: true })),
      [
        R("Looking back at every encoder state and mixing them by relevance, again at every step, is called **attention**.", [arrow("h1", "c1"), arrow("h2", "c1"), arrow("h3", "c1")]),
        R("The decoder's current hidden state, its memory right now, is the **decoder state**, written s. When s changes, the shares change.", [appear("s")]),
        R("Every state gets some share, and the shares add to 1. This blending is **soft attention**. A 'hard' version would pick exactly one state; it is not in your syllabus.", [], YR("har decoder step par naya context.")),
      ], { source: `${SRC} pp. 1–2` }),
    S("c02-watch", "watchout", "Watch out: attention is a mix, not a pick",
      st(label("top", "writing the word for 'mouse'", 500, 80),
        chip("t1", "The", 150, 190), chip("t2", "cat", 300, 190), chip("t3", "ate", 450, 190), chip("t4", "the", 600, 190), chip("t5", "mouse", 790, 190),
        code("p1", "0.02", 150, 280, H), code("p2", "0.03", 300, 280, H), code("p3", "0.05", 450, 280, H), code("p4", "0.10", 600, 280, H), code("p5", "0.80", 790, 280, H),
        code("rest", "0.80 on mouse + 0.20 on the rest = 1", 500, 420, { tone: "trap", hidden: true })),
      [
        R("Your teacher's example: translating `The cat ate the mouse`. While writing the word for mouse, the shares might be 0.02, 0.03, 0.05, 0.10 and 0.80.", [appear("p1", "p2", "p3", "p4", "p5")]),
        R("It is tempting to say attention 'chose' mouse. !!It did not pick one word.!! 0.80 is a large share, but 0.20 still comes from the other words. Always describe attention as a weighted mix.", [appear("rest"), mark("p5")]),
      ], { source: "Transformers Phase 1 p. 2; Attention PDF p. 2 (common misconceptions)" }),
    S("c02-check", "check", "Check: what changes at step 2",
      st(hRow(150), box("writer", "decoder at step 2", 500, 430, { w: 260 })),
      [R("Picture the decoder moving from word 1 to word 2.")],
      { check: {
        prompt: "With attention, what happens at decoder step 2?",
        options: ["The decoder reuses c₁ from step 1", "The decoder uses only the last encoder state", "A new context vector c₂ is built from all encoder states, with new shares", "The encoder runs again on the input"],
        answer: 2,
        why: "The encoder states stay as they are. The decoder state has changed after writing word 1, so the shares are worked out again, and the new mix of h₁, h₂ and h₃ is c₂. Every step gets its own context vector.",
        wrong: { 0: "Reusing one c for every word is the old design, the one attention replaces.", 1: "Using only the last state is the bottleneck again. Attention keeps all of them.", 3: "The encoder runs once. Only the shares and the mix are recomputed." },
      } }),
    S("c02-exam", "exam", "Exam line: introduce attention",
      st(code("e1", "keep h₁, h₂, …, hₜ", 500, 160), code("e2", "step 1 → c₁ · step 2 → c₂ · step 3 → c₃", 500, 260), code("e3", "no bottleneck · soft mix", 500, 360)),
      [
        R("[[Attention keeps all encoder hidden states and computes a fresh context vector at every decoder step, weighting each state by its relevance.]]"),
        R("Then say why it helps: no single fixed vector, the decoder can reach every input word directly, and the mix changes as the decoder state changes."),
      ], { source: `${SRC} pp. 1–2` }),
  ]);

// ===== c03 · Query, key, value =====
const qkv = (o = {}) => [
  chip("s", "s", 130, 300, { tone: "look" }), label("s-l", "asks", 130, 360, o.sLbl ?? {}),
  label("top-l", "matched against", 600, 90, o.top ?? {}),
  chip("k1", "h₁", 420, 170, o.k ?? {}), chip("k2", "h₂", 600, 170, o.k ?? {}), chip("k3", "h₃", 780, 170, o.k ?? {}),
  label("bot-l", "taken from", 600, 520, o.bot ?? {}),
  chip("v1", "h₁", 420, 440, o.v ?? {}), chip("v2", "h₂", 600, 440, o.v ?? {}), chip("v3", "h₃", 780, 440, o.v ?? {}),
];
C("c03", "Query, key and value",
  "Query = what the current position is looking for (the decoder state); key = what each position offers for matching; value = the information taken (in encoder–decoder attention both are the encoder states).",
  [
    S("c03-why", "why", "One look back, three jobs",
      st(chip("s", "s", 150, 300), hRow(300), label("j1", "1. something asks", 500, 120, H), label("j2", "2. each state is compared", 500, 400, H), label("j3", "3. something is taken", 500, 470, H)),
      [
        R("Every time the decoder looks back, three different jobs happen. Something asks: what do I need now? Each encoder state is compared with that request. Then information is taken from the states.", [appear("j1", "j2", "j3")]),
        R("In block 05 the Transformer gives each job its own learned vector. Naming the three jobs now makes that block much easier. ++Same idea, more parts.++"),
      ], { source: `${SRC} p. 2 (Query, Key, Value)` }),
    S("c03-picture", "picture", "Picture a library search",
      st(chip("srch", "you ask: a Python book?", 500, 80),
        box("b1", "label: Cooking", 200, 220), box("b2", "label: Python", 500, 220), box("b3", "label: History", 800, 220),
        label("m1", "weak match", 200, 300, H), label("m2", "strong match", 500, 300, { tone: "look", hidden: true }), label("m3", "weak match", 800, 300, H),
        code("c1", "recipes", 200, 400, H), code("c2", "loops, lists", 500, 400, H), code("c3", "kings, wars", 800, 400, H)),
      [
        R("You walk into a library with a request: a Python book. You compare your request with the label on every shelf.", [appear("m1", "m2", "m3")]),
        R("Then you read what is inside. You read the Python shelf closely, and glance at the others. You read each one in proportion to how well its label matched.", [appear("c1", "c2", "c3"), mark("c2")]),
        R("Three different things were used: ++your request, the labels, and the contents++. The label is for matching; the contents are what you take home."),
      ], { source: "Analogy from notes 04-attention, Q/K/V" }),
    S("c03-build", "build", "Asking, matching, taking",
      st(qkv({ k: H, v: H, top: H, bot: H })),
      [
        R("The decoder state s does the asking. It carries what the decoder needs right now.", [mark("s")]),
        R("Each encoder state hᵢ is compared with s, to see how well it matches. That gives one match number per state.", [appear("top-l", "k1", "k2", "k3"), arrow("s", "k1"), arrow("s", "k2"), arrow("s", "k3")]),
        R("Then information is taken from the states, in the shares the matching decided.", [appear("bot-l", "v1", "v2", "v3"), arrow("k1", "v1"), arrow("k2", "v2"), arrow("k3", "v3")]),
        R("Notice: ==the same hᵢ appear in both rows==. In this block, one vector does both jobs. In block 05, each job gets its own vector.", [mark("k1", "v1")]),
      ], { source: `${SRC} p. 1 (the same hᵢ are scored and averaged)` }),
    S("c03-name", "name", "Name it: query, key, value",
      st(qkv({ sLbl: H, top: H, bot: H }), label("Q", "Q", 130, 230, { tone: "look", hidden: true }),
        label("K", "K (keys)", 600, 120, { tone: "look", hidden: true }), label("V", "V (values)", 600, 500, { tone: "look", hidden: true })),
      [
        R("The asker is the **query**, Q: what the current position is looking for. Here the query is the decoder state.", [appear("Q")]),
        R("What each position offers for matching is its **key**, K. What is actually taken is its **value**, V. Here the encoder states are both keys and values.", [appear("K", "V")]),
        R("Q from the decoder with K, V from the encoder is **cross-attention**. Q, K and V all from one sentence is **self-attention**, the heart of block 05.", [], YR("Q poochta hai, K match hota hai, V diya jaata hai.")),
      ], { source: `${SRC} p. 2 (Attention vs self-attention)` }),
    S("c03-watch", "watchout", "Watch out: they are vectors, not questions",
      st(code("q", "query = a list of numbers", 500, 140), code("k", "key = a list of numbers", 500, 230), code("v", "value = a list of numbers", 500, 320),
        label("learn", "all learned during training", 500, 410, { tone: "reason" })),
      [
        R("The names come from searching, but !!Q, K and V are not real questions and answers!!. Each is just a vector, a list of numbers.", [mark("q", "k", "v")]),
        R("The model learns what to put in them during training. Nobody writes them by hand. Your teacher lists this as a common misconception, so say it plainly in an answer."),
      ], { source: `${SRC} p. 2 (common misconceptions)` }),
    S("c03-check", "check", "Check: where the keys come from",
      st(qkv({ sLbl: H, top: H, bot: H })),
      [R("Think about a translation model with encoder–decoder attention.")],
      { check: {
        prompt: "In encoder–decoder (cross) attention, where do the keys come from?",
        options: ["From the decoder state", "From the encoder hidden states", "From the output words already written", "They are typed in by the designer"],
        answer: 1,
        why: "The query is the decoder state: it asks. Each encoder hidden state is matched against it, so the encoder states are the keys. In this block they are also the values: the same hᵢ are blended into the context vector.",
        wrong: { 0: "The decoder state is the query, the one doing the asking.", 2: "The written words feed the decoder, not the keys of cross-attention.", 3: "Keys are vectors the model computes. Nothing is typed in by hand." },
      } }),
    S("c03-exam", "exam", "Exam line: Q, K, V in one line each",
      st(code("e1", "Q: what I look for (decoder state)", 500, 160), code("e2", "K: what each position offers to match", 500, 250), code("e3", "V: what is taken (encoder states)", 500, 340)),
      [
        R("[[Query = what the current position is looking for; key = what each position offers to be matched; value = the information actually taken.]]"),
        R("Add one comparison line: cross-attention takes Q from the decoder and K, V from the encoder; self-attention takes all three from one sequence."),
      ], { source: `${SRC} p. 2` }),
  ]);

// ===== c04 · Alignment scores =====
C("c04", "Alignment scores",
  "An alignment score eₜᵢ = score(s, hᵢ) says how relevant encoder state hᵢ is to the decoder state; with the dot product, eᵢ = sᵀhᵢ.",
  [
    S("c04-why", "why", "One match number per encoder state",
      st(code("s", "s = [0.8, 0.6]", 500, 110, { tone: "look" }),
        code("h1", "h₁ = [1, 0]", 200, 280), code("h2", "h₂ = [0.5, 1]", 500, 280), code("h3", "h₃ = [1, 1.5]", 800, 280),
        label("q1", "match?", 200, 350, H), label("q2", "match?", 500, 350, H), label("q3", "match?", 800, 350, H)),
      [
        R("Here are your teacher's numbers. The decoder state is s = [0.8, 0.6]. Each encoder state is a vector with two entries. A real model has hundreds of entries; two keep the arithmetic small."),
        R("Before any shares, we need ==one number per encoder state== that says how well it matches s. A bigger number should mean a better match. How do we turn two vectors into one number?", [appear("q1", "q2", "q3"), arrow("s", "h1"), arrow("s", "h2"), arrow("s", "h3")]),
      ], { source: `${SRC} p. 1 (numerical example)` }),
    S("c04-build1", "build", "Multiply matching entries, then add",
      st(label("sl", "s", 260, 150), code("s1", "0.8", 400, 150), code("s2", "0.6", 560, 150),
        label("hl", "h₁", 260, 240), code("h1a", "1", 400, 240), code("h1b", "0", 560, 240),
        code("p1", "0.8 × 1 = 0.8", 480, 350, H), code("p2", "0.6 × 0 = 0", 480, 410, H),
        code("sum", "0.8 + 0 = 0.8", 480, 510, { tone: "look", hidden: true })),
      [
        R("Line the two vectors up, entry above entry. The first entries pair up, and the second entries pair up."),
        R("Multiply each pair: 0.8 × 1 = 0.8, and 0.6 × 0 = 0.", [trace("s1", "h1a"), appear("p1"), trace("s2", "h1b"), appear("p2")]),
        R("Add the products: 0.8 + 0 = 0.8. That one number is the match for h₁. ++It is large when both vectors are large in the same places++, so it measures how much they point the same way.", [appear("sum")]),
      ], { source: `${SRC} p. 1 (e₁ = 0.8·1 + 0.6·0 = 0.8)` }),
    S("c04-build2", "build", "Score every encoder state",
      tb("score", { hidden: cells("score", "s · hᵢ", "eᵢ"), reason: "s = [0.8, 0.6]" }),
      [
        R("Now the same recipe for every row. Row h₁: 0.8·1 + 0.6·0 = 0.8. We call this number e₁.", [appear(cell("h₁", "s · hᵢ")), appear(cell("h₁", "eᵢ")), mark(cell("h₁", "eᵢ"))]),
        R("Row h₂: 0.8·0.5 + 0.6·1 = 0.4 + 0.6 = 1.0.", [unmark(cell("h₁", "eᵢ")), appear(cell("h₂", "s · hᵢ")), appear(cell("h₂", "eᵢ")), mark(cell("h₂", "eᵢ"))]),
        R("Row h₃: 0.8·1 + 0.6·1.5 = 0.8 + 0.9 = 1.7.", [unmark(cell("h₂", "eᵢ")), appear(cell("h₃", "s · hᵢ")), appear(cell("h₃", "eᵢ")), mark(cell("h₃", "eᵢ"))]),
        R("So e = [0.8, 1.0, 1.7]. ++h₃ matches s best++, so it should get the biggest share. But 0.8, 1.0 and 1.7 add up to 3.5, not 1, so they are not shares yet.", [unmark(cell("h₃", "eᵢ")), set("reason", "e = [0.8, 1.0, 1.7]")]),
      ], { source: `${SRC} p. 1 (Step 1, alignment scores)` }),
    S("c04-name", "name", "Name it: alignment score, scoring function, dot product",
      st(code("f1", "eᵢ = sᵀhᵢ = s · hᵢ", 500, 150, H), code("f2", "e = [0.8, 1.0, 1.7]", 500, 250),
        label("f3", "sᵀ: s turned on its side, so it can multiply h", 500, 330, H),
        code("f4", "score(s, hᵢ) → eᵢ", 500, 440, H)),
      [
        R("Each match number is an **alignment score**, written eᵢ (or eₜᵢ at decoder step t). Bigger means hᵢ is more relevant to the decoder right now."),
        R("Multiplying matching entries and adding is the **dot product**, written s · h or sᵀh. The small ᵀ (transpose) turns s on its side; you still just multiply and add.", [appear("f1", "f3")]),
        R("The rule that turns s and hᵢ into eᵢ is the **scoring function**. The dot product is the simplest; later ones learn.", [appear("f4")], YR("score = s aur h ka dot product: multiply karo, jodo.")),
      ], { source: `${SRC} p. 1 (Step 2: eᵢ = sᵀhᵢ)` }),
    S("c04-watch", "watchout", "Watch out: scores are made by the model",
      st(code("a", "e = [1, 2, 3]", 300, 160), label("a-l", "a practice drill", 300, 220),
        code("b", "e = [0.8, 1.0, 1.7]", 700, 160), label("b-l", "computed from s and h", 700, 220),
        code("neg", "e = [−2, 0.5, 4]", 500, 380, { tone: "trap", hidden: true }), label("neg-l", "also allowed: any size, any sign", 500, 440, H)),
      [
        R("In drills your teacher writes scores like [1, 2, 3]. She stresses that in a real model these ++come out of a scoring function++. Nobody picks them by hand.", [mark("b")]),
        R("Scores can be any real numbers, even negative ones. !!So a score is not yet a share!!: shares must be positive and add up to 1. The next concept fixes that.", [unmark("b"), appear("neg", "neg-l")]),
      ], { source: `${SRC} p. 1 ("they are not normally hand-chosen")` }),
    S("c04-check", "check", "Check: score a new state",
      st(code("s", "s = [0.8, 0.6]", 500, 200), code("h", "h = [1, 1]", 500, 300)),
      [R("Use the dot product: multiply matching entries, then add.")],
      { check: {
        prompt: "With s = [0.8, 0.6] and h = [1, 1], what is the alignment score s · h?",
        options: ["0.48", "1.4", "1.0", "0.7"],
        answer: 1,
        why: "Multiply the first entries, 0.8 × 1 = 0.8, and the second entries, 0.6 × 1 = 0.6. Then add them: 0.8 + 0.6 = 1.4. A dot product is always a sum of products.",
        wrong: { 0: "0.48 is 0.8 × 0.6, which multiplies the two entries of s. Pair s with h instead.", 2: "Check both products: 0.8 × 1 and 0.6 × 1, then add.", 3: "0.7 is the average of 0.8 and 0.6. Add the products, do not average." },
      } }),
    S("c04-exam", "exam", "Exam line: show every product",
      st(code("e1", "e₁ = 0.8·1 + 0.6·0 = 0.8", 500, 160), code("e2", "e₂ = 0.8·0.5 + 0.6·1 = 1.0", 500, 250), code("e3", "e₃ = 0.8·1 + 0.6·1.5 = 1.7", 500, 340)),
      [
        R("[[Write one line per encoder state: eᵢ = s · hᵢ, showing each product, then the sum.]] The working earns marks even if a later number slips."),
        R("Say what the score means in words: how relevant hᵢ is to the current decoder state."),
      ], { source: "Notes 04-attention, Exam recipe A" }),
  ]);

// ===== c05 · Softmax and attention weights =====
C("c05", "Softmax and attention weights",
  "Attention weights αᵢ = exp(eᵢ) / Σⱼ exp(eⱼ): positive, sum to 1, keep the order of the scores, unchanged when the same number is added to every score.",
  [
    S("c05-why", "why", "Turn match numbers into shares",
      st(code("e", "e = [0.8, 1.0, 1.7]", 500, 100),
        label("n1", "adds to 3.5, not 1", 500, 160, { tone: "trap" }),
        label("w1", "need 1: every share positive", 500, 290, H), label("w2", "need 2: shares add up to 1", 500, 350, H), label("w3", "need 3: bigger score → bigger share", 500, 410, H)),
      [
        R("We have scores, but we need shares: how much of each hᵢ goes into the mix. The scores 0.8, 1.0 and 1.7 add up to 3.5. And scores can be negative."),
        R("So we need a recipe with three promises. ==Every share is positive. The shares add up to 1. A bigger score always gets a bigger share.==", [appear("w1", "w2", "w3")]),
      ], { source: `${SRC} p. 1 (Softmax)` }),
    S("c05-build1", "build", "Exp, add, divide",
      tb("soft", { hidden: [...cells("soft", "exp(eᵢ)", "exp ÷ total", "αᵢ"), "total"], reason: "exp(x) = 2.718 raised to the power x (eˣ key)" }),
      [
        R("Step 1: make every score positive. Use exp: the number 2.718 raised to the power of the score. Your calculator's eˣ key does it. exp(0.8) ≈ 2.2255. ++This e is the fixed number 2.718, not a score.++", [appear(cell("h₁", "exp(eᵢ)")), mark(cell("h₁", "exp(eᵢ)"))]),
        R("Then exp(1.0) ≈ 2.7183 and exp(1.7) ≈ 5.4739. Bigger score, bigger exp, and never negative.", [unmark(cell("h₁", "exp(eᵢ)")), appear(cell("h₂", "exp(eᵢ)"), cell("h₃", "exp(eᵢ)"))]),
        R("Step 2: add them up. 2.2255 + 2.7183 + 5.4739 = 10.4177.", [appear("total", cell("total", "exp(eᵢ)")), mark(cell("total", "exp(eᵢ)"))]),
        R("Step 3: divide each one by the total. 2.2255 ÷ 10.4177 = 0.214, then 0.261, then 0.525. Call each share α (alpha).", [unmark(cell("total", "exp(eᵢ)")), appear(...cells("soft", "exp ÷ total").slice(0, 3)), appear(cell("h₁", "αᵢ"), cell("h₂", "αᵢ"), cell("h₃", "αᵢ"))]),
        R("Check: 0.214 + 0.261 + 0.525 = 1.000. ++Same as your teacher's handwritten answer.++", [appear(cell("total", "αᵢ")), mark(cell("total", "αᵢ"))]),
      ], { source: `${SRC} pp. 1–2 (Step 3, α = exp eᵢ / Σ exp eⱼ)` }),
    S("c05-build2", "build", "Three facts about the shares",
      tb("props", { hidden: cells("props", "α₁", "α₂", "α₃").slice(3).concat(["[0, 1, 2]", "[2, 1, 3]", "[6, 3, 9]"]) }),
      [
        R("Your teacher's drill: scores [1, 2, 3] give shares 0.090, 0.245 and 0.665. The order is kept: the biggest score gets the biggest share."),
        R("Now take 1 away from every score: [0, 1, 2]. ==The shares do not change at all.== The same change to every score multiplies every exp by the same amount, which cancels in the division.", [appear("[0, 1, 2]", ...cells("props", "α₁", "α₂", "α₃").slice(3, 6))]),
        R("Now scores [2, 1, 3], then the same scores tripled, [6, 3, 9]. Tripling makes the shares sharper: 0.950 on one state. ++Bigger gaps between scores make the shares more extreme.++", [appear("[2, 1, 3]", "[6, 3, 9]", ...cells("props", "α₁", "α₂", "α₃").slice(6))]),
      ], { source: `${SRC} p. 1 (drill [1, 2, 3]); Worksheet Section B Q4(e)` }),
    S("c05-name", "name", "Name it: softmax, attention weights, shift-invariant",
      st(code("f", "αᵢ = exp(eᵢ) / Σⱼ exp(eⱼ)", 500, 140, H),
        label("f-l", "Σⱼ means: add up over every j", 500, 205, H),
        code("w", "α = [0.214, 0.261, 0.525]", 500, 320, H),
        code("sh", "[1, 2, 3] and [0, 1, 2] → same α", 500, 440, H)),
      [
        R("Exp, add, divide: this recipe is **softmax**. Written as a formula, αᵢ = exp(eᵢ) divided by the sum of exp(eⱼ) over every j.", [appear("f", "f-l")]),
        R("Its outputs are the **attention weights**, αᵢ, also written αₜᵢ at decoder step t. They are the shares from concept 2.", [appear("w")]),
        R("Adding one number to every score leaves softmax unchanged. Softmax is **shift-invariant**. Multiplying the scores does change it: bigger gaps, sharper weights.", [appear("sh")], YR("exp lo, jodo, divide karo, aur check karo ki total 1 hai.")),
      ], { source: `${SRC} p. 1` }),
    S("c05-watch", "watchout", "Watch out: shift the keys, not the query",
      st(code("base", "score = qᵢ · kⱼ", 500, 60),
        label("k-l", "add u to every key:", 500, 150, H),
        code("k", "qᵢ · (kⱼ + u) = qᵢ · kⱼ + qᵢ · u", 500, 205, H),
        label("k-r", "qᵢ · u is the same for every j → weights unchanged", 500, 265, { tone: "reason", hidden: true }),
        label("q-l", "add u to the query:", 500, 360, H),
        code("q", "(qᵢ + u) · kⱼ = qᵢ · kⱼ + u · kⱼ", 500, 415, H),
        label("q-r", "u · kⱼ is different for each j → weights change", 500, 475, { tone: "trap", hidden: true })),
      [
        R("A 4-mark mid-term question you scored 0 on: add a fixed vector to something. When are the weights unchanged? Call the vector u (the paper says c). Score query i against key j."),
        R("Add u to every key. Each score gains qᵢ · u. For one query, ++that extra is the same for every key j++, so softmax ignores it.", [appear("k-l", "k", "k-r")]),
        R("Add u to the query instead. Each score gains u · kⱼ, which depends on j. !!Different keys get different extras!!, so the weights change.", [appear("q-l", "q", "q-r")]),
      ], { source: "Mid-term Q18 (4 marks; scored 0/4)" }),
    S("c05-check", "check", "Check: softmax of [5, 6, 7]",
      st(code("a", "[1, 2, 3] → [0.090, 0.245, 0.665]", 500, 200), code("b", "[5, 6, 7] → ?", 500, 300)),
      [R("Compare the new scores with the drill. What was done to every score?")],
      { check: {
        prompt: "The scores [1, 2, 3] give weights [0.090, 0.245, 0.665]. What weights do the scores [5, 6, 7] give?",
        options: ["[0.090, 0.245, 0.665]", "[0.278, 0.333, 0.389]", "[0.5, 0.25, 0.25]", "[0.002, 0.018, 0.980]"],
        answer: 0,
        why: "[5, 6, 7] is [1, 2, 3] with 4 added to every score. Softmax is shift-invariant: exp(e + 4) = exp(4) · exp(e), and exp(4) cancels top and bottom. So the weights are exactly the same, [0.090, 0.245, 0.665].",
        wrong: { 1: "That is each score divided by 18, their plain total. Softmax uses exp, not the raw scores.", 2: "Bigger scores must get bigger weights, and these do not even keep the order.", 3: "Sharper weights come from multiplying the scores. Adding a constant changes nothing." },
      } }),
    S("c05-exam", "exam", "Exam line: softmax by hand",
      st(code("e1", "exp: 2.2255 · 2.7183 · 5.4739", 500, 150), code("e2", "total = 10.4177", 500, 240), code("e3", "α = [0.214, 0.261, 0.525], sum 1.000", 500, 330)),
      [
        R("[[Show the three exponentials, their total, then each division; round to 3 decimals and check the weights add to 1.]]"),
        R("In the paper the exponentials are usually printed, such as e² = 7.39. Use the printed values so your rounding matches the marking. Calculators are allowed."),
      ], { source: "Notes 04-attention, Exam tip; Sample Paper Section B instructions" }),
  ]);

// ===== c06 · Context vector =====
C("c06", "The context vector",
  "The context vector is the weighted sum cₜ = Σᵢ αₜᵢ hᵢ (equivalently c = αH, (1 × T)(T × d) = 1 × d): a timestep-specific summary of the input.",
  [
    S("c06-why", "why", "Mix the vectors, using the shares",
      st(code("a", "α = [0.214, 0.261, 0.525]", 500, 110),
        code("h1", "h₁ = [1, 0]", 200, 280), code("h2", "h₂ = [0.5, 1]", 500, 280), code("h3", "h₃ = [1, 1.5]", 800, 280),
        label("q", "c = ?", 500, 420, { tone: "look" })),
      [
        R("We have the shares: 0.214, 0.261 and 0.525. Now we build the mix itself, the context vector c."),
        R("What gets mixed? ++The encoder states h₁, h₂ and h₃++, the vectors that carry the meaning of the input. The scores only decided how much of each to take. So c will be a vector with two entries, just like each hᵢ.", [mark("h1", "h2", "h3")]),
      ], { source: `${SRC} p. 1 (Context vector)` }),
    S("c06-build1", "build", "Scale each state, then add down",
      tb("ctx", { hidden: [...cells("ctx", "αᵢ × hᵢ"), "c = sum"] }),
      [
        R("Row 1: multiply every entry of h₁ by its share. 0.214 × [1, 0] = [0.214, 0].", [appear(cell("h₁", "αᵢ × hᵢ")), mark(cell("h₁", "αᵢ × hᵢ"))]),
        R("Row 2: 0.261 × [0.5, 1] = [0.1305, 0.261].", [unmark(cell("h₁", "αᵢ × hᵢ")), appear(cell("h₂", "αᵢ × hᵢ")), mark(cell("h₂", "αᵢ × hᵢ"))]),
        R("Row 3: 0.525 × [1, 1.5] = [0.525, 0.7875].", [unmark(cell("h₂", "αᵢ × hᵢ")), appear(cell("h₃", "αᵢ × hᵢ")), mark(cell("h₃", "αᵢ × hᵢ"))]),
        R("Now add down each position. First: 0.214 + 0.1305 + 0.525 = 0.8695. Second: 0 + 0.261 + 0.7875 = 1.0485. ==c = [0.8695, 1.0485].==", [unmark(cell("h₃", "αᵢ × hᵢ")), appear("c = sum", cell("c = sum", "αᵢ × hᵢ")), mark(cell("c = sum", "αᵢ × hᵢ"))]),
      ], { source: `${SRC} p. 2 (handwritten Step 4: [0.8695 1.0485])` }),
    S("c06-build2", "build", "The same thing as a matrix product",
      st(label("al", "α (1 × 3)", 205, 170), code("a1", "0.214", 90, 300), code("a2", "0.261", 205, 300), code("a3", "0.525", 320, 300),
        label("x", "×", 405, 300),
        label("hl", "H (3 × 2)", 527, 170), code("m11", "1", 480, 240), code("m12", "0", 575, 240), code("m21", "0.5", 480, 300), code("m22", "1", 575, 300), code("m31", "1", 480, 360), code("m32", "1.5", 575, 360),
        label("eq", "=", 645, 300),
        label("cl", "c (1 × 2)", 810, 170), code("c1", "?", 740, 300), code("c2", "?", 880, 300),
        label("shape", "(1 × 3)(3 × 2) = 1 × 2", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Your teacher also writes this as a matrix product. Put the shares in a row, α. Stack the encoder states as the rows of a matrix H."),
        R("First entry of c: run along α and down the ==first column== of H. 0.214×1 + 0.261×0.5 + 0.525×1 = 0.8695.", [mark("m11", "m21", "m31"), set("c1", "0.8695")]),
        R("Second entry: α against the second column. 0.214×0 + 0.261×1 + 0.525×1.5 = 1.0485. Same answer as the table.", [unmark("m11", "m21", "m31"), mark("m12", "m22", "m32"), set("c2", "1.0485")]),
        R("Check the shapes: a 1 × 3 row times a 3 × 2 matrix gives a 1 × 2 row. ++Row-by-row mixing and the matrix product are the same operation.++", [unmark("m12", "m22", "m32"), appear("shape")]),
      ], { source: `${SRC} p. 2 (handwritten: Context vector = [ ] 1×3 × 3×2)` }),
    S("c06-name", "name", "Name it: weighted sum, the attention formula",
      st(code("f1", "cₜ = Σᵢ αₜᵢ hᵢ", 500, 120, H), code("f2", "c = αH", 500, 210, H),
        code("f3", "Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V", 500, 340, H),
        label("f4", "scores of Q against every K → softmax → mix of V", 500, 410, H)),
      [
        R("Scaling each vector by its share and adding is a **weighted sum**: cₜ = Σᵢ αₜᵢ hᵢ, or c = αH. It is a summary of the input made for step t.", [appear("f1", "f2")]),
        R("Now all of attention fits in one formula: Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V. In words: score the query against every key, softmax, then take a weighted sum of the values.", [appear("f3", "f4")]),
        R("Dividing by √dₖ (the square root of the key length) keeps scores from growing too big. More in block 05.", [], YR("vectors ko mix karo, scores ko nahi.")),
      ], { source: `${SRC} pp. 1–2` }),
    S("c06-watch", "watchout", "Watch out: mix the vectors, not the scores",
      st(code("bad", "0.214·0.8 + 0.261·1.0 + 0.525·1.7", 500, 150, { tone: "trap" }), label("bad-l", "wrong: mixes the scores", 500, 210, { tone: "trap" }),
        code("good", "0.214·h₁ + 0.261·h₂ + 0.525·h₃", 500, 310, { tone: "reason", hidden: true }), label("good-l", "right: mixes the vectors", 500, 370, { tone: "reason", hidden: true }),
        label("round", "1.0485 (3-decimal weights) vs 1.0491 (unrounded): both fine", 500, 480, H)),
      [
        R("!!A common slip: multiplying the shares by the scores.!! That gives one number, not a vector. The scores only choose the shares. The context is built from the hᵢ.", [mark("bad")]),
        R("The right mix gives a vector the same length as each hᵢ.", [unmark("bad"), appear("good", "good-l")]),
        R("Rounding: with 3-decimal weights you get 1.0485, as on the lecture sheet. Unrounded weights give 1.0491. Either is accepted when the working is shown.", [appear("round")]),
      ], { source: "Notes 04-attention, Traps and Example 1" }),
    S("c06-check", "check", "Check: a sample-paper context vector",
      st(code("a", "α = (0.5, 0.3, 0.2)", 500, 140), code("h", "h₁ = (2, 0)  h₂ = (0, 5)  h₃ = (10, 10)", 500, 260)),
      [R("This is Section A Q12 of the sample paper. Work it on paper first.")],
      { check: {
        prompt: "Weights (0.5, 0.3, 0.2) are applied to h₁ = (2, 0), h₂ = (0, 5) and h₃ = (10, 10). What is the context vector?",
        options: ["(12, 15)", "(4, 5)", "(2, 5)", "(3, 3.5)"],
        answer: 3,
        why: "Scale each state: 0.5(2, 0) = (1, 0), 0.3(0, 5) = (0, 1.5), 0.2(10, 10) = (2, 2). Add down each position: (1 + 0 + 2, 0 + 1.5 + 2) = (3, 3.5).",
        wrong: { 0: "(12, 15) adds the states without the weights. Multiply each state by its weight first.", 1: "(4, 5) is the plain average of the three states, which treats every weight as 1/3.", 2: "(2, 5) mixes up the positions. Add the first entries together and the second entries together." },
      } }),
    S("c06-exam", "exam", "Exam line: context vector with its shape",
      st(code("e1", "c = Σ αᵢ hᵢ", 500, 150), code("e2", "first:  0.214 + 0.1305 + 0.525 = 0.8695", 500, 250), code("e3", "second: 0 + 0.261 + 0.7875 = 1.0485", 500, 340)),
      [
        R("[[Write c = Σ αᵢhᵢ, then one line per dimension, and box the answer with its shape (1 × d).]]"),
        R("For 'matrix form', write α as a 1 × T row and H as a T × d matrix. Then show the shapes multiplying to 1 × d."),
      ], { source: "Notes 04-attention, Exam recipe A" }),
  ]);

// ===== c07 · Attention-based encoder–decoder =====
C("c07", "The attention-based encoder–decoder",
  "At each decoder step: encoder states + decoder state → alignment scores → softmax → weights → weighted sum → context vector → decoder; a new decoder state gives new scores, weights and context.",
  [
    S("c07-why", "why", "Where does c go, and what happens next?",
      st(code("c1", "c₁ = [0.8695, 1.0485]", 500, 200), label("q1", "who uses it?", 500, 280, { tone: "look" }), label("q2", "what happens at step 2?", 500, 360, { tone: "look" })),
      [
        R("We computed one context vector, c₁, for one decoder step. Two questions remain. Where does c₁ go? And what happens at the next step?"),
        R("Answering both gives the whole machine, the picture your teacher wants you to draw in every answer about attention. ++Then the same pipeline repeats for every word.++"),
      ], { source: `${SRC} p. 2 (Complete mental model)` }),
    S("c07-build1", "build", "The whole loop for one step",
      st(chip("x1", "I", 110, 560), chip("x2", "love", 240, 560), chip("x3", "Python", 380, 560),
        box("e1", "RNN", 110, 470, { w: 90 }), box("e2", "RNN", 240, 470, { w: 90 }), box("e3", "RNN", 380, 470, { w: 90 }),
        chip("h1", "h₁", 110, 370, H), chip("h2", "h₂", 240, 370, H), chip("h3", "h₃", 380, 370, H),
        label("enc-l", "encoder", 245, 300),
        box("attn", "scores → softmax → weighted sum", 470, 190, { w: 420, hidden: true }),
        chip("s", "s", 680, 330, H), box("dec", "Decoder", 820, 330),
        chip("c", "c₁", 820, 190, H), chip("out", "mujhe", 820, 470, H)),
      [
        R("The encoder runs over the input once and keeps every hidden state: h₁, h₂, h₃.", [appear("h1", "h2", "h3"), arrow("e1", "h1"), arrow("e2", "h2"), arrow("e3", "h3")]),
        R("The decoder state s joins them in the attention box.", [appear("attn", "s"), arrow("h1", "attn"), arrow("h2", "attn"), arrow("h3", "attn"), arrow("s", "attn")]),
        R("Inside the box: scores, softmax, weighted sum. Out comes the context vector c₁.", [appear("c"), arrow("attn", "c"), mark("attn")]),
        R("The decoder combines c₁ with its state s and writes the next word, `mujhe`. Writing it updates s, so ==the next step starts again with a new s==.", [unmark("attn"), arrow("c", "dec"), appear("out"), arrow("dec", "out")]),
      ], { source: `${SRC} p. 2 (handwritten: Encoder state + Decoder state → Attention → Context vector → Decoder)` }),
    S("c07-build2", "build", "Step 2 with your teacher's numbers",
      tb("step2", { hidden: cells("step2", "s₂ · hᵢ", "eᵢ", "αᵢ"), reason: "s₂ = [0.2, 0.9]" }),
      [
        R("At step 2 the decoder state is s₂ = [0.2, 0.9]. The encoder states are the same three. Score each one with the dot product.", [appear(...cells("step2", "s₂ · hᵢ"))]),
        R("The scores are 0.2, 1.0 and 1.55. Step 1 had 0.8, 1.0 and 1.7.", [appear(...cells("step2", "eᵢ"))]),
        R("Softmax gives 0.141, 0.314 and 0.545. They add up to 1.000.", [appear(...cells("step2", "αᵢ"))]),
        R("The weighted sum gives c₂ = [0.843, 1.131]. Step 1 gave c₁ = [0.8695, 1.0485]. ++Changing the decoder state changes the scores, the weights and the context.++", [set("reason", "c₂ = [0.843, 1.131]   (c₁ was [0.8695, 1.0485])"), mark("reason")]),
      ], { source: `${SRC} p. 2 (next step: s₂ = [0.2, 0.9], e = [0.2, 1.0, 1.55])` }),
    S("c07-name", "name", "Name it: the attention-based encoder–decoder",
      st(code("p1", "encoder states + decoder state", 500, 70), code("p2", "↓ alignment scores", 500, 150), code("p3", "↓ softmax → attention weights", 500, 230),
        code("p4", "↓ weighted sum → context vector", 500, 310), code("p5", "↓ decoder writes the next word", 500, 390),
        label("loop", "new decoder state → repeat", 500, 470, { tone: "reason", hidden: true })),
      [
        R("The whole machine is the **attention-based encoder–decoder**. Your teacher's pipeline, drawn top to bottom, is what to copy into every answer.", [trace("p1", "p2", "p3", "p4", "p5")]),
        R("It repeats once for every output word. Decoder step 1 gives c₁, step 2 gives c₂, step 3 gives c₃.", [appear("loop")], YR("naya decoder state, naye scores, naya context.")),
      ], { source: `${SRC} p. 1 (pipeline) and p. 2 (Complete mental model)` }),
    S("c07-check", "check", "Check: why c₂ differs from c₁",
      st(code("c1", "c₁ = [0.8695, 1.0485]", 500, 200), code("c2", "c₂ = [0.843, 1.131]", 500, 300)),
      [R("Look back at what changed between the two steps.")],
      { check: {
        prompt: "Why is c₂ different from c₁ in your teacher's example?",
        options: ["The encoder states were recomputed", "The decoder state changed, so the scores and the weights changed", "Softmax adds random noise", "The weights were reused but rounded differently"],
        answer: 1,
        why: "The encoder states h₁, h₂, h₃ stay fixed. The decoder state moved from [0.8, 0.6] to [0.2, 0.9], so the dot-product scores changed, softmax gave new weights, and the weighted sum of the same states gave a new context vector.",
        wrong: { 0: "The encoder runs once. The same h₁, h₂, h₃ are used at every step.", 2: "Softmax is an exact formula. The same scores always give the same weights.", 3: "The weights are recomputed from new scores, not reused." },
      } }),
    S("c07-exam", "exam", "Exam line: draw the pipeline",
      st(code("e1", "Encoder → h₁ … hₜ", 500, 140), code("e2", "eₜᵢ = score(sₜ, hᵢ) → αₜᵢ = softmax", 500, 230), code("e3", "cₜ = Σ αₜᵢ hᵢ → decoder → next word", 500, 320)),
      [
        R("[[Draw the pipeline: encoder states + decoder state → alignment scores → softmax → weights → weighted sum → context vector → decoder.]]"),
        R("Then add your teacher's sentence: at every decoder step the decoder state changes, which changes the scores, the weights and the context vector. Label every arrow in the drawing."),
      ], { source: `${SRC} p. 2` }),
  ]);

// ===== c08 · Alignment matrix =====
C("c08", "The alignment matrix and reading attention",
  "An alignment matrix plots the weights of every step (rows = output words, columns = input words); alignments are soft and learned only from the translation loss, and a large weight alone does not prove cause.",
  [
    S("c08-why", "why", "Save every step's weights",
      st(code("r1", "step 1: [0.85, 0.05, 0.05, 0.05]", 500, 160), code("r2", "step 2: [0.05, 0.10, 0.70, 0.15]", 500, 240), code("r3", "step 3: [0.05, 0.85, 0.05, 0.05]", 500, 320),
        label("q", "stack them into a grid?", 500, 420, { tone: "look" })),
      [
        R("Each decoder step produces one row of weights, one per input word. A whole translation produces one row per output word."),
        R("Stack the rows into a grid and you can ==see which input word each output word used==. The sample paper asks you to describe this grid for Hindi and English."),
      ], { source: "Sample Paper Section B Q7(b)" }),
    S("c08-build1", "build", "Hindi in, English out",
      tb("align", { hidden: ["eat", "apples", ...cells("align", "main", "seb", "khaata", "hoon").slice(4)], reason: "Hindi: main seb khaata hoon  →  English: I eat apples" }),
      [
        R("Columns are the Hindi words the model reads: `main seb khaata hoon`. Rows are the English words it writes. Row `I` puts 0.85 on `main`. Every row adds up to 1.", [mark(cell("I", "main"))]),
        R("Row `eat`: its biggest weight, 0.70, is on `khaata`, the third Hindi word.", [unmark(cell("I", "main")), appear("eat", ...cells("align", "main", "seb", "khaata", "hoon").slice(4, 8)), mark(cell("eat", "khaata"))]),
        R("Row `apples`: 0.85 on `seb`, the second Hindi word. ++Hindi puts the verb at the end (subject, object, verb); English puts it in the middle (subject, verb, object).++ So the bright cells jump off the diagonal.", [unmark(cell("eat", "khaata")), appear("apples", ...cells("align", "main", "seb", "khaata", "hoon").slice(8)), mark(cell("apples", "seb"))]),
      ], { source: "Sample Paper Section B Q7(b); weights are a new illustrative example" }),
    S("c08-build2", "build", "Learned without labels, paid for in scores",
      st(label("n1", "no one told the model: main = I", 500, 90, H),
        label("n2", "learned only by trying to translate well", 500, 150, { tone: "reason", hidden: true }),
        code("c1", "T inputs × T′ outputs = T × T′ scores", 500, 290, H),
        code("c2", "20 × 20 = 400", 500, 370, H), code("c3", "1,000 × 1,000 = 1,000,000", 500, 450, { tone: "trap", hidden: true })),
      [
        R("No one ever told the model that `main` means `I`. These links come out of one goal only: translate well. ++They are a by-product of the translation loss++, so they are soft and may differ from what a linguist would draw.", [appear("n1", "n2")]),
        R("There is a cost. Every output word scores every input word. With T input words and T′ output words, that is T × T′ scores. 20 by 20 is 400.", [appear("c1", "c2")]),
        R("For a 1,000-word input, a million scores. !!Very long inputs get expensive!!, and the weights spread thin over many positions.", [appear("c3")]),
      ], { source: "Contest 2 Q5; Sample Paper Section B Q7(c)" }),
    S("c08-name", "name", "Name it: alignment matrix",
      tb("align", { reason: "rows = output words · columns = input words · each row sums to 1" }),
      [
        R("This grid is the **alignment matrix**, usually drawn as a heat map: bright cells are big weights. Each row is one decoder step's attention weights.", [mark(cell("I", "main"), cell("eat", "khaata"), cell("apples", "seb"))]),
        R("For two languages with the same word order, the bright cells run down the diagonal. For different orders, like Hindi and English, they jump off it.", [], YR("bada weight matlab cause nahi.")),
      ], { source: "Sample Paper Section B Q7(b)" }),
    S("c08-watch", "watchout", "Watch out: a big weight is not proof",
      st(chip("w1", "the", 200, 180), chip("w2", "food", 360, 180), chip("w3", "was", 520, 180), chip("w4", "terrible", 720, 180, { tone: "look" }),
        code("big", "weight 0.9 on 'terrible'", 500, 290),
        label("mix", "its state already mixes in the neighbours", 500, 370, H),
        label("test", "to prove a cause: remove the word and watch the output", 500, 450, { tone: "reason", hidden: true })),
      [
        R("A review model puts weight 0.9 on `terrible` and predicts 'negative'. !!It is tempting to say that one word caused the prediction.!!"),
        R("But if the encoder runs in both directions, the state at `terrible` already mixes in its neighbours. And a large weight alone does not measure influence.", [appear("mix")]),
        R("To claim a cause, you need an intervention: remove or replace the word and check whether the prediction changes.", [appear("test")]),
      ], { source: "Contest 2 Q10 (3 marks)" }),
    S("c08-check", "check", "Check: where the alignments come from",
      tb("align", { reason: "no alignment labels were used in training" }),
      [R("This is Contest 2 Q5, a 3-mark question. Read every option fully.")],
      { check: {
        prompt: "No word-alignment labels were used, yet the plotted weights look like a clean alignment. Which statement is most accurate?",
        options: ["They must match human alignments exactly, or the loss could not fall", "They come from a separate alignment tool trained first", "They are hard one-to-one links: each output word picks one input word", "They emerge from minimising the translation loss, are soft, and may differ from human alignments"],
        answer: 3,
        why: "The weights are trained only through the translation loss. They form a softmax distribution, so each output word draws on several input words. The model uses whatever pattern helps prediction, which often looks like human alignment but need not.",
        wrong: { 0: "The loss can fall with useful patterns that are not human alignments, such as attending to a neighbour.", 1: "Attention is part of the same network, trained together with the encoder and decoder.", 2: "A sharp picture is still a distribution: soft weights that add to 1, not a single pick." },
      } }),
    S("c08-exam", "exam", "Exam line: describe the alignment matrix",
      st(code("e1", "rows = output words, columns = input words", 500, 150), code("e2", "same order → diagonal; different order → off-diagonal", 500, 240), code("e3", "soft, learned without labels; not proof of cause", 500, 330)),
      [
        R("[[Alignment matrix: rows are output words, columns are input words, each row is one step's weights; for SOV Hindi and SVO English the verb's bright cell moves off the diagonal.]]"),
        R("If asked for a drawback for long inputs: every output step scores every input word, so the cost grows with length and the weights spread thin."),
      ], { source: "Sample Paper Section B Q7(b), (c)" }),
  ]);

// ===== c09 · Bahdanau (additive) attention =====
C("c09", "Bahdanau (additive) attention",
  "Bahdanau: eₜᵢ = vₐᵀ tanh(Wₛ sₜ₋₁ + Wₕ hᵢ), using the previous decoder state; parameters a·dₛ + a·dₕ + a.",
  [
    S("c09-why", "why", "Can the model learn how to compare?",
      st(code("dot", "eᵢ = s · hᵢ", 500, 150), label("d1", "no learned numbers", 500, 215, { tone: "trap" }),
        label("d2", "s and h must be the same length", 500, 270, { tone: "trap" }),
        code("net", "eᵢ = a tiny learned network(s, hᵢ)", 500, 420, { tone: "reason", hidden: true })),
      [
        R("The dot product compares s and hᵢ in a fixed way. It cannot learn which entries matter more. And it only works when s and hᵢ have the same length."),
        R("In 2015, Bahdanau and colleagues had a different idea. ++Let a tiny neural network do the comparing++, and train it together with the rest of the model.", [appear("net")]),
      ], { source: `${SRC} p. 2 (Bahdanau attention)` }),
    S("c09-build1", "build", "Transform, add, squash, project",
      st(code("s", "sₜ₋₁", 110, 170, H), code("h", "hᵢ", 110, 400, H),
        box("ws", "× Wₛ", 290, 170, H), box("wh", "× Wₕ", 290, 400, H),
        box("add", "+", 460, 285, { w: 70, hidden: true }), box("tanh", "tanh", 610, 285, H),
        label("tanh-l", "squash to −1 … 1", 610, 350, H), box("v", "· v", 760, 285, { w: 80, hidden: true }),
        chip("e", "eᵢ", 900, 285, H), label("e-l", "one number", 900, 350, H)),
      [
        R("In come the decoder's ==previous state, sₜ₋₁==, and one encoder state hᵢ.", [appear("s", "h")]),
        R("Each is multiplied by its own learned matrix, Wₛ or Wₕ. Both give a vector of the same size, a.", [appear("ws", "wh"), arrow("s", "ws"), arrow("h", "wh")]),
        R("The two vectors are added together. This adding step gives the method its name.", [appear("add"), arrow("ws", "add"), arrow("wh", "add")]),
        R("tanh squashes every entry to between −1 and 1, as in the LSTM of block 03.", [appear("tanh", "tanh-l"), arrow("add", "tanh")]),
        R("A dot product with a learned vector v turns it into one number, the score eᵢ. ++Softmax and the weighted sum then run as before.++", [appear("v", "e", "e-l"), arrow("tanh", "v"), arrow("v", "e")]),
      ], { source: `${SRC} p. 2 (transform decoder state → transform encoder state → add → tanh → project)` }),
    S("c09-build2", "build", "A tiny worked example of the network",
      tb("bah", { hidden: cells("bah", "Wₛs + Wₕhᵢ", "tanh of each", "v · tanh"), reason: "s = [1, 0] · Wₛ = Wₕ = identity · v = [1, 1]" }),
      [
        R("To keep the numbers small, both matrices are the identity, which leaves a vector unchanged. So Wₛs + Wₕhᵢ is just s + hᵢ. Row h₁: [1, 0] + [0, 1] = [1, 1]; tanh gives [0.762, 0.762]; v · tanh = 1.523.", [appear(cell("h₁ = [0, 1]", "Wₛs + Wₕhᵢ"), cell("h₁ = [0, 1]", "tanh of each"), cell("h₁ = [0, 1]", "v · tanh"))]),
        R("Row h₂: [1, 0] + [1, 1] = [2, 1]; tanh gives [0.964, 0.762]; the score is 1.726.", [appear(cell("h₂ = [1, 1]", "Wₛs + Wₕhᵢ"), cell("h₂ = [1, 1]", "tanh of each"), cell("h₂ = [1, 1]", "v · tanh"))]),
        R("Row h₃: [1, 0] + [−1, 0] = [0, 0]; tanh(0) = 0, so the score is 0. Softmax then gives [0.409, 0.501, 0.089], and c = [0.412, 0.911].", [appear(cell("h₃ = [−1, 0]", "Wₛs + Wₕhᵢ"), cell("h₃ = [−1, 0]", "tanh of each"), cell("h₃ = [−1, 0]", "v · tanh")), set("reason", "α = [0.409, 0.501, 0.089] → c = [0.412, 0.911]")]),
      ], { source: "Notes 04-attention, Bahdanau tiny numeric example (new example)" }),
    S("c09-build3", "build", "Count the learned numbers",
      st(label("given", "dₛ = 256 · dₕ = 512 · a = 128", 500, 70),
        code("p1", "Wₛ: a × dₛ = 128 × 256 = 32,768", 500, 170, H), code("p2", "Wₕ: a × dₕ = 128 × 512 = 65,536", 500, 250, H),
        code("p3", "v: a = 128", 500, 330, H), code("tot", "32,768 + 65,536 + 128 = 98,432", 500, 440, H)),
      [
        R("Sample paper Section A Q14: the decoder state has 256 entries, the encoder state 512, and the size a inside the network is 128. How many learned numbers are there?"),
        R("Wₛ turns 256 entries into 128, so it is a 128 × 256 grid: 32,768 numbers. Wₕ is 128 × 512: 65,536.", [appear("p1", "p2")]),
        R("v has one number per entry of the squashed vector: 128.", [appear("p3")]),
        R("Total: 32,768 + 65,536 + 128 = 98,432. ++List the three pieces separately++, and the sum takes care of itself.", [appear("tot")]),
      ], { source: "Sample Paper Section A Q14" }),
    S("c09-name", "name", "Name it: additive attention, attention size",
      st(code("f", "eₜᵢ = vₐᵀ tanh(Wₛ sₜ₋₁ + Wₕ hᵢ)", 500, 160, H),
        code("p", "parameters = a·dₛ + a·dₕ + a", 500, 300, H),
        label("a", "a = the attention size", 500, 380, H)),
      [
        R("This is Bahdanau attention, also called **additive attention**, because the two transformed vectors are added. The score is eₜᵢ = vₐᵀ tanh(Wₛ sₜ₋₁ + Wₕ hᵢ).", [appear("f")]),
        R("The length a of the vectors inside is the **attention size**. The parameter count is a·dₛ + a·dₕ + a, where dₛ and dₕ are the lengths of s and h.", [appear("p", "a")], YR("Bahdanau = add, tanh, v, aur pichhla state sₜ₋₁.")),
      ], { source: `${SRC} p. 2` }),
    S("c09-watch", "watchout", "Watch out: two classic slips",
      st(code("bad", "32,768 + 65,536 = 98,304", 500, 140, { tone: "trap" }), label("bad-l", "forgot v (a trap option)", 500, 200, { tone: "trap" }),
        code("st", "sₜ₋₁, not sₜ", 500, 340, { tone: "trap", hidden: true }), label("st-l", "the context is made before the new state", 500, 400, H)),
      [
        R("!!Forgetting v gives 98,304!!, one of the printed options. Always list Wₛ, Wₕ and v as three separate lines.", [mark("bad")]),
        R("Second slip: the decoder state. Additive attention uses the previous state sₜ₋₁, because the context vector is computed before the decoder produces its new state.", [unmark("bad"), appear("st", "st-l")]),
      ], { source: "Sample Paper Section A Q14 (option A); notes 04-attention, Traps" }),
    S("c09-check", "check", "Check: a fresh parameter count",
      st(label("g", "dₛ = 512 · dₕ = 1024 · a = 256", 500, 220)),
      [R("Count Wₛ, Wₕ and v separately, then add.")],
      { check: {
        prompt: "An additive attention layer has decoder state size 512, encoder state size 1024 and attention size 256. How many parameters do Wₛ, Wₕ and v hold?",
        options: ["393,216", "393,472", "131,328", "262,400"],
        answer: 1,
        why: "Wₛ is 256 × 512 = 131,072. Wₕ is 256 × 1024 = 262,144. v is 256. Total 131,072 + 262,144 + 256 = 393,472. The general formula is a·dₛ + a·dₕ + a.",
        wrong: { 0: "393,216 forgets v. Add its 256 entries.", 2: "131,328 is the count when both states have size 256. Use 512 and 1024 here.", 3: "262,400 counts only Wₕ and v. Wₛ is missing." },
      } }),
    S("c09-exam", "exam", "Exam line: Bahdanau in three lines",
      st(code("e1", "eₜᵢ = vₐᵀ tanh(Wₛ sₜ₋₁ + Wₕ hᵢ)", 500, 150), code("e2", "previous decoder state sₜ₋₁", 500, 240), code("e3", "parameters a·dₛ + a·dₕ + a", 500, 330)),
      [
        R("[[Bahdanau (additive): score = vᵀ tanh(Wₛsₜ₋₁ + Wₕhᵢ); a small feed-forward network; uses the previous decoder state; parameters a·dₛ + a·dₕ + a.]]"),
        R("Then the same three steps as always: softmax to weights, weighted sum to the context vector, and the context into the decoder. Name all three learned pieces."),
      ], { source: `${SRC} p. 2; Sample Paper Section A Q14` }),
  ]);

// ===== c10 · Luong (multiplicative) attention =====
C("c10", "Luong (multiplicative) attention: dot, general, concat",
  "Luong scores with the current decoder state sₜ: dot sᵀh (no parameters, equal sizes), general sᵀWh (W of size dₛ × dₕ), concat vᵀtanh(W[s ; h]).",
  [
    S("c10-why", "why", "A faster way to score",
      st(code("b", "vᵀ tanh(Wₛs + Wₕh)", 500, 150), label("b-l", "a small network: more work per score", 500, 215, { tone: "trap" }),
        code("l", "s · h", 500, 360, { tone: "reason", hidden: true }), label("l-l", "one multiplication: fast", 500, 420, { tone: "reason", hidden: true })),
      [
        R("The additive score runs a small network for every pair of states. That is extra work at every step."),
        R("Also in 2015, Luong and colleagues scored with a multiplication instead. It is simpler and faster. They also used the decoder's current state sₜ, after it has updated, ++not the previous one++.", [appear("l", "l-l")]),
      ], { source: `${SRC} p. 2 (Luong attention)` }),
    S("c10-build1", "build", "Version 1: the plain dot product",
      st(text("t", "your teacher's handwritten steps, headed 'Luong':", 500, 60, { tone: "muted" }),
        code("s1", "Step 1: take every hᵢ and the current s", 500, 150, H), code("s2", "Step 2: eᵢ = sᵀhᵢ", 500, 240, H),
        code("s3", "Step 3: αᵢ = exp(eᵢ) / Σ exp(eⱼ)", 500, 330, H), code("s4", "Step 4: c = Σ αᵢ hᵢ", 500, 420, H),
        code("r", "[0.214 0.261 0.525] → [0.8695 1.0485]", 500, 520, { tone: "reason", hidden: true })),
      [
        R("Good news: you have already done the first version. Your teacher heads her worked example 'Luong' and writes four steps.", [appear("s1", "s2")]),
        R("Step 2 is the dot product, sᵀhᵢ. Steps 3 and 4 are softmax and the weighted sum.", [appear("s3", "s4")]),
        R("Her answers, [0.214 0.261 0.525] and [0.8695 1.0485], are the ones you built cell by cell. ++This version learns nothing in the score itself++, and needs s and h of the same length.", [appear("r")]),
      ], { source: `${SRC} p. 1 (handwritten "Luong", Steps 1–4)` }),
    S("c10-build2", "build", "Version 2: put a learned grid in the middle",
      st(code("sv", "s = (1, 2)", 230, 90), code("hv", "h = (3, 1)", 500, 90), code("W", "W = [[1, 0], [0, 2]]", 500, 170),
        code("w1", "W h = (1·3 + 0·1, 0·3 + 2·1)", 500, 280, H), code("w2", "W h = (3, 2)", 500, 350, H),
        code("sc", "s · (W h) = 1·3 + 2·2 = 7", 500, 460, H)),
      [
        R("Sample paper Section A Q13. The score is sᵀ W h: a learned matrix W sits between s and h. It can learn which entries of s should match which entries of h."),
        R("Work from the right. First W times h: each row of W dotted with h. Row 1: 1·3 + 0·1 = 3. Row 2: 0·3 + 2·1 = 2. So W h = (3, 2).", [appear("w1"), appear("w2")]),
        R("Then dot s with that: 1·3 + 2·2 = 7. ==Compute W h first==, then the dot product.", [appear("sc")]),
      ], { source: "Sample Paper Section A Q13" }),
    S("c10-build3", "build", "Version 3: join, squash, project",
      st(code("g", "s = [1, 0]   h = [1, 1]   v = [1, 1]", 500, 70),
        code("j", "[s ; h] = [1, 0, 1, 1]", 500, 150, H), code("W", "W = [[1, 0, 1, 0], [0, 1, 0, −1]]", 500, 230, H),
        code("m", "W[s ; h] = [1 + 1, 0 − 1] = [2, −1]", 500, 310, H), code("t", "tanh → [0.964, −0.762]", 500, 390, H),
        code("e", "v · tanh = 0.964 − 0.762 = 0.202", 500, 480, H)),
      [
        R("The third version writes s and h one after the other as one long vector, [s ; h].", [appear("j")]),
        R("Multiply by a learned W. Row 1 of W picks 1 + 1 = 2. Row 2 picks 0 − 1 = −1.", [appear("W", "m")]),
        R("Squash with tanh, then dot with a learned v: 0.964 − 0.762 = 0.202. ++It looks like the additive score++, but it uses the current state sₜ.", [appear("t", "e")]),
      ], { source: "Notes 04-attention, Luong concat (new example)" }),
    S("c10-name", "name", "Name it: multiplicative attention and its three scores",
      st(code("d", "dot:      sₜᵀ hᵢ", 500, 140, H), code("g", "general:  sₜᵀ Wₐ hᵢ", 500, 230, H), code("c", "concat:   vₐᵀ tanh(Wₐ [sₜ ; hᵢ])", 500, 320, H),
        label("n", "all use the current state sₜ", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Luong attention is also called **multiplicative attention**: the score is built by multiplying. The plain version is the dot score.", [appear("d")]),
        R("Putting a matrix in the middle gives the **general score**, sₜᵀ Wₐ hᵢ. Its W has dₛ × dₕ numbers, so s and h may differ in size.", [appear("g")]),
        R("Joining s and h is the **concat score**, vₐᵀ tanh(Wₐ[sₜ ; hᵢ]). All three use the current state.", [appear("c", "n")], YR("Luong = multiply, aur current state sₜ.")),
      ], { source: `${SRC} p. 2 ("Luong also described dot, general, and concat scoring variants")` }),
    S("c10-watch", "watchout", "Watch out: general is not dot",
      st(code("bad", "s · h = 1·3 + 2·1 = 5", 500, 170, { tone: "trap" }), label("bad-l", "the trap option: W was skipped", 500, 230, { tone: "trap" }),
        code("good", "s · (W h) = 1·3 + 2·2 = 7", 500, 370, { tone: "reason", hidden: true })),
      [
        R("In Q13, !!5 is printed as an option!!. It is the plain dot score s · h, which ignores W completely.", [mark("bad")]),
        R("When a question names the general score, it gives you a W for a reason. Multiply W h first, then dot with s. The answer is 7.", [unmark("bad"), appear("good")]),
      ], { source: "Sample Paper Section A Q13 (option C)" }),
    S("c10-check", "check", "Check: a fresh general score",
      st(code("g", "s = (1, 2)   h = (3, 1)", 500, 200), code("W", "W = [[2, 0], [0, 1]]", 500, 300)),
      [R("Multiply W h first, then take the dot product with s.")],
      { check: {
        prompt: "With s = (1, 2), h = (3, 1) and W with rows (2, 0) and (0, 1), what is the general score sᵀWh?",
        options: ["5", "8", "7", "10"],
        answer: 1,
        why: "W h = (2·3 + 0·1, 0·3 + 1·1) = (6, 1). Then s · (W h) = 1·6 + 2·1 = 8. Always work out W h on its own line before you take the dot product with s.",
        wrong: { 0: "5 is the plain dot score s · h. The general score must use W.", 2: "7 is the sample paper's answer, which used a different W. Recompute W h with this W.", 3: "Check W h again: row 2 of W is (0, 1), so its entry is 1, not 2." },
      } }),
    S("c10-exam", "exam", "Exam line: Luong's three scores",
      st(code("e1", "dot sᵀh · general sᵀWh · concat vᵀtanh(W[s ; h])", 500, 170), code("e2", "current state sₜ", 500, 270)),
      [
        R("[[Luong (multiplicative): dot sᵀh, general sᵀWh, concat vᵀtanh(W[s ; h]); uses the current decoder state sₜ; dot has no parameters.]]"),
        R("For a general-score numerical, show W h as its own line before the final dot product. For concat, show [s ; h], then W times it, then tanh, then v."),
      ], { source: `${SRC} p. 2; Sample Paper Section A Q13` }),
  ]);

// ===== c11 · Bahdanau vs Luong =====
const cmpRows = ["other name", "score", "decoder state", "parameters", "speed", "then"];
C("c11", "Bahdanau vs Luong",
  "Compare: additive vs multiplicative; vᵀtanh(Wₛs + Wₕh) vs sᵀh / sᵀWh; previous sₜ₋₁ vs current sₜ; more parameters and slower vs fewer and faster; both then softmax and a weighted sum.",
  [
    S("c11-why", "why", "The comparison the paper asks for",
      st(text("q", "\"Compare additive and multiplicative attention, and state one drawback\"", 500, 180),
        label("src", "Sample Paper, Section B Q7(c)", 500, 240, { tone: "muted" }),
        label("need", "a table with at least four rows", 500, 380, { tone: "look", hidden: true })),
      [
        R("The long question in the sample paper ends with this. Markers look for a table, not a paragraph. You already know every fact in it."),
        R("We build the table row by row, then count parameters for one size, so the 'more parameters' row has numbers behind it. ++A table with four or more rows earns the marks.++", [appear("need")]),
      ], { source: "Sample Paper Section B Q7(c)" }),
    S("c11-build1", "build", "The comparison, row by row",
      tb("cmp", { hidden: cmpRows.slice(1).flatMap((r) => [r, cell(r, "Bahdanau"), cell(r, "Luong")]) }),
      [
        R("Names: Bahdanau is additive, Luong is multiplicative."),
        R("The score: a small network with tanh, versus a multiplication. Luong has three versions: dot, general and concat.", [appear("score", cell("score", "Bahdanau"), cell("score", "Luong"))]),
        R("Which decoder state: ==Bahdanau the previous sₜ₋₁, Luong the current sₜ==.", [appear("decoder state", cell("decoder state", "Bahdanau"), cell("decoder state", "Luong"))]),
        R("Parameters and speed: Bahdanau learns Wₛ, Wₕ and v and is slower. Luong's dot learns nothing in the score; general learns one W. Both are faster.", [appear("parameters", cell("parameters", "Bahdanau"), cell("parameters", "Luong"), "speed", cell("speed", "Bahdanau"), cell("speed", "Luong"))]),
        R("Then ++both do exactly the same thing++: softmax to weights, weighted sum to the context vector.", [appear("then", cell("then", "Bahdanau"), cell("then", "Luong"))]),
      ], { source: `${SRC} p. 2 (Bahdanau vs Luong table)` }),
    S("c11-build2", "build", "Parameters for one size",
      tb("pc", { hidden: [cell("Luong general", "parameters"), cell("Bahdanau", "parameters")] }),
      [
        R("Take the decoder and encoder states both of size 256, and attention size 256. Luong dot has nothing to learn in the score: 0.", [mark(cell("Luong dot", "parameters"))]),
        R("Luong general has one W of 256 × 256 = 65,536 numbers.", [unmark(cell("Luong dot", "parameters")), appear(cell("Luong general", "parameters"))]),
        R("Bahdanau has Wₛ and Wₕ, each 256 × 256, plus v: 65,536 + 65,536 + 256 = 131,328. ++About twice the general score, while dot has none.++", [appear(cell("Bahdanau", "parameters"))]),
      ], { source: "Notes 04-attention, Example 4 (new example)" }),
    S("c11-name", "name", "Name it: the four rows markers look for",
      st(code("r1", "1. name: additive vs multiplicative", 500, 110), code("r2", "2. formula: vᵀtanh(Wₛs + Wₕh) vs sᵀh, sᵀWh", 500, 190),
        code("r3", "3. decoder state: sₜ₋₁ vs sₜ", 500, 270), code("r4", "4. parameters and speed", 500, 350),
        label("r5", "close: both then use softmax and a weighted sum", 500, 440, { tone: "reason", hidden: true })),
      [
        R("No new words here, just an answer layout. Write at least these four rows: the name, the formula, which decoder state, and parameters with speed.", [trace("r1", "r2", "r3", "r4")]),
        R("Finish with one sentence on what they share: after scoring, both apply softmax and take a weighted sum of the encoder states.", [appear("r5")], YR("table banao, paragraph nahi.")),
      ], { source: "Notes 04-attention, Exam recipe D" }),
    S("c11-watch", "watchout", "Watch out: the drawback they share",
      st(code("t", "every step scores every input word", 500, 170),
        code("n", "T × T′ scores for a whole translation", 500, 260),
        label("x", "not a Bahdanau-only or Luong-only problem", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Part (c) also asks for one drawback for very long inputs. Both kinds score every input word at every output step, so the cost grows with the input length."),
        R("!!Do not pin the drawback on one family!!: it belongs to the attention idea itself. Weights also spread thin over many positions.", [appear("x")]),
      ], { source: "Sample Paper Section B Q7(c)" }),
    S("c11-check", "check", "Check: which family is this?",
      tb("cmp", { hidden: cmpRows.flatMap((r) => [cell(r, "Bahdanau"), cell(r, "Luong")]) }),
      [R("A question describes a scoring method in words. Match it to a family.")],
      { check: {
        prompt: "A scoring method uses the previous decoder state, adds two transformed vectors, applies tanh, and projects with a vector v. Which is it?",
        options: ["Luong dot", "Luong general", "Bahdanau (additive)", "Self-attention"],
        answer: 2,
        why: "Adding two transformed vectors, then tanh, then a projection with v is the additive score vᵀtanh(Wₛsₜ₋₁ + Wₕhᵢ). Using the previous state sₜ₋₁ is the other giveaway: Luong uses the current state sₜ.",
        wrong: { 0: "Dot just multiplies s and h. There is no tanh, no v and no adding.", 1: "General multiplies through one W. There is no tanh and no v.", 3: "Self-attention is about where Q, K and V come from, not this scoring network." },
      } }),
    S("c11-exam", "exam", "Exam line: the comparison table",
      tb("cmp"),
      [
        R("[[Compare additive (Bahdanau) and multiplicative (Luong) attention in a table: name, formula, decoder state, parameters and speed; both then use softmax and a weighted sum.]]"),
        R("Add the shared drawback if asked: every output step scores every input word, so the cost grows with input length."),
      ], { source: `${SRC} p. 2; Sample Paper Section B Q7(c)` }),
  ]);

// ===== c12 · Faded worked example =====
C("c12", "The long question, start to finish",
  "Sample Paper B7: weights from scores with printed exponentials, the context vector, the alignment matrix for different word order, the additive vs multiplicative table and one drawback.",
  [
    S("c12-why", "why", "One question, every skill",
      st(text("q1", "Hindi → English with attention. Scores (0, 2, 2).", 500, 110),
        text("q2", "h₁ = (4, 0), h₂ = (2, 2), h₃ = (0, 6). Use e⁰ = 1, e² = 7.39.", 500, 170),
        label("a", "(a) attention weights and the context vector", 500, 270, H),
        label("b", "(b) the alignment matrix for different word order", 500, 330, H),
        label("c", "(c) additive vs multiplicative; one drawback", 500, 390, H)),
      [
        R("This is Section B Q7 of the sample paper, the long question on this block. It joins softmax, the weighted sum, the alignment matrix and the comparison."),
        R("We go in three rounds. First, a fully worked example. Then this question with blanks for you to fill. Then a worksheet question with only prompts. ++Keep paper and a calculator ready.++", [appear("a", "b", "c")]),
      ], { source: "Sample Paper Section B Q7" }),
    S("c12-build1", "build", "Round 1: fully worked, one table",
      tb("full", { hidden: [...cells("full", "eᵢ", "exp(eᵢ)", "αᵢ", "αᵢ × hᵢ"), "total"], reason: "s = [0.8, 0.6] (your teacher's example)" }),
      [
        R("All of your teacher's example on one table. Scores: s · hᵢ gives 0.8, 1.0 and 1.7.", [appear(...cells("full", "eᵢ"))]),
        R("Exponentials: 2.2255, 2.7183 and 5.4739. Their total is 10.4177.", [appear(...cells("full", "exp(eᵢ)"), "total")]),
        R("Divide each by the total: 0.214, 0.261 and 0.525. They add up to 1.000.", [appear(...cells("full", "αᵢ"))]),
        R("Scale each hᵢ and add down: c = [0.8695, 1.0485]. ==This one table is a complete answer to part (a).==", [appear(...cells("full", "αᵢ × hᵢ")), mark(cell("total", "αᵢ × hᵢ"))]),
      ], { source: `${SRC} pp. 1–2` }),
    S("c12-build2", "build", "Round 2: the sample paper, with blanks",
      tb("b7", { hidden: [...cells("b7", "exp(eᵢ)", "αᵢ", "αᵢ × hᵢ"), "total"], reason: "e⁰ = 1, e² = 7.39 (printed in the question)" }),
      [
        R("The scores are given, so start at the exponentials. Use the printed values: 1, 7.39 and 7.39. ==Write the total on paper==, then continue.", [appear(cell("h₁", "exp(eᵢ)"), cell("h₂", "exp(eᵢ)"), cell("h₃", "exp(eᵢ)"))]),
        R("Total: 1 + 7.39 + 7.39 = 15.78. Now write the three weights.", [appear("total", cell("total", "exp(eᵢ)"))]),
        R("Weights: 1 ÷ 15.78 = 0.063, and 7.39 ÷ 15.78 = 0.468 twice. Equal scores always get equal weights. Now scale each hᵢ.", [appear(cell("h₁", "αᵢ"), cell("h₂", "αᵢ"), cell("h₃", "αᵢ"), cell("total", "αᵢ"))]),
        R("Scaled: (0.253, 0), (0.937, 0.937), (0, 2.810). Now add down.", [appear(cell("h₁", "αᵢ × hᵢ"), cell("h₂", "αᵢ × hᵢ"), cell("h₃", "αᵢ × hᵢ"))]),
        R("c = (1.190, 3.747), using unrounded weights. With the 3-decimal weights you get (1.188, 3.744); both are fine when the working is shown.", [appear(cell("total", "αᵢ × hᵢ")), mark(cell("total", "αᵢ × hᵢ"))]),
      ], { source: "Sample Paper Section B Q7(a)" }),
    S("c12-build3", "build", "Round 3: your turn, with prompts only",
      tb("ws4", { hidden: [...cells("ws4", "eᵢ", "exp(eᵢ)", "αᵢ", "αᵢ × hᵢ"), "total"], reason: "s = [2, 1] · Luong dot (Worksheet Section B Q4)" }),
      [
        R("Worksheet Section B Q4. s = [2, 1], and the encoder states are in the table. ==Write all three scores==, then continue."),
        R("Scores: 2, 1 and 3. Now the exponentials and their total.", [appear(...cells("ws4", "eᵢ"))]),
        R("7.389, 2.718 and 20.086; the total is 30.193. Now the weights.", [appear(...cells("ws4", "exp(eᵢ)"), "total")]),
        R("0.245, 0.090 and 0.665. Now the context vector.", [appear(...cells("ws4", "αᵢ"))]),
        R("c = [0.910, 0.755]. If yours matches, you can do part (a) of the long question alone.", [appear(...cells("ws4", "αᵢ × hᵢ")), mark(cell("total", "αᵢ × hᵢ"))]),
      ], { source: "Worksheet Section B Q4(a), (b)" }),
    S("c12-build4", "build", "Parts (b) and (c) in words",
      st(label("b-h", "(b)", 60, 110, { tone: "look" }), text("b1", "rows = English words written, columns = Hindi words read", 520, 110),
        text("b2", "Hindi SOV, English SVO: the verb's bright cell leaves the diagonal", 520, 170, H),
        label("c-h", "(c)", 60, 290, { tone: "look" }), text("c1", "table: additive vs multiplicative, four rows", 520, 290, H),
        text("c2", "drawback: every step scores every input word", 520, 350, H),
        text("c3", "cost grows with input length; weights spread thin", 520, 410, H)),
      [
        R("Part (b) is a description. Say what the rows and columns are, and that each row is one step's weights adding up to 1.", [mark("b1")]),
        R("Then the word-order point: Hindi puts the verb last, English in the middle, so the verb's bright cell sits off the diagonal.", [unmark("b1"), appear("b2")]),
        R("Part (c): draw the four-row table from concept 11. For the drawback, write one sentence on cost and one on spreading.", [appear("c1", "c2", "c3")]),
      ], { source: "Sample Paper Section B Q7(b), (c)" }),
    S("c12-name", "name", "Name it: the answer layout",
      st(code("s1", "1. given: s and every hᵢ", 500, 70), code("s2", "2. scores: eᵢ = s · hᵢ, with products", 500, 150), code("s3", "3. exponentials and their total", 500, 230),
        code("s4", "4. weights to 3 decimals, check sum 1", 500, 310), code("s5", "5. context: one line per dimension", 500, 390), code("s6", "6. box c with its shape (1 × d)", 500, 470)),
      [
        R("Here is the layout that earns every step mark in an attention numerical. It is the same six steps every time.", [trace("s1", "s2", "s3", "s4", "s5", "s6")]),
        R("If the scores are given, start at step 3. If the score is general or additive, replace step 2 with that formula, written out line by line.", [mark("s2")], YR("har step likho: marks working ke milte hain.")),
      ], { source: "Notes 04-attention, Exam recipes A and B" }),
    S("c12-check", "check", "Check: a fresh pair",
      st(code("g", "s = [1, 2]   h₁ = [1, 0]   h₂ = [0, 1]", 500, 220), label("e", "exp(1) = 2.718 · exp(2) = 7.389", 500, 320)),
      [R("This is from your teacher's practice list. Scores first, then softmax.")],
      { check: {
        prompt: "With Luong dot scoring, s = [1, 2], h₁ = [1, 0] and h₂ = [0, 1], what are the attention weights?",
        options: ["[0.269, 0.731]", "[0.333, 0.667]", "[0.5, 0.5]", "[0.731, 0.269]"],
        answer: 0,
        why: "Scores: e₁ = 1·1 + 2·0 = 1 and e₂ = 1·0 + 2·1 = 2. Exponentials 2.718 and 7.389, total 10.107. Weights 2.718 ÷ 10.107 = 0.269 and 7.389 ÷ 10.107 = 0.731. The context is then [0.269, 0.731] too.",
        wrong: { 1: "That divides the raw scores by 3. Softmax uses the exponentials, not the scores.", 2: "Equal weights need equal scores, but here e₂ is bigger.", 3: "The order is reversed: the bigger score, e₂ = 2, must get the bigger weight." },
      } }),
    S("c12-exam", "exam", "Exam line: the long question",
      st(code("e1", "(a) table: e, exp, total, α, αh, c", 500, 150), code("e2", "(b) rows, columns, word order", 500, 240), code("e3", "(c) four-row table + one drawback", 500, 330)),
      [
        R("[[Long question: (a) weights and context with every step shown, (b) the alignment matrix in words, (c) the comparison table and one drawback.]]"),
        R("Practise once more from a blank page with the worksheet's other numbers. The structure never changes; only the numbers do."),
      ], { source: "Sample Paper Section B Q7" }),
  ]);

// ===== c13 · Recap =====
C("c13", "Recap and the exam card",
  "Bottleneck → attention; scores → softmax → weights → weighted sum → context; Bahdanau vs Luong; the alignment matrix.",
  [
    S("c13-recap1", "recap", "Recap: from bottleneck to attention",
      st(code("r1", "one fixed c = information bottleneck", 500, 90), code("r2", "keep h₁ … hₜ; new cₜ every step", 500, 180),
        code("r3", "eᵢ = s · hᵢ → softmax → αᵢ", 500, 270), code("r4", "cₜ = Σ αᵢ hᵢ = αH", 500, 360), code("r5", "Q asks · K matches · V is taken", 500, 450)),
      [R("The plain encoder–decoder squeezes the whole input into one fixed-size context vector: the information bottleneck. Attention keeps every encoder state. At every decoder step it scores each one against the decoder state, turns the scores into weights with softmax (exp, add, divide), and takes the weighted sum. A new decoder state gives new scores, weights and context. The decoder state is the query; the encoder states are the keys and values.")]),
    S("c13-recap2", "recap", "Recap: scores, families, cautions",
      st(code("r1", "dot sᵀh · general sᵀWh · concat vᵀtanh(W[s ; h])", 500, 90), code("r2", "Bahdanau vᵀtanh(Wₛsₜ₋₁ + Wₕh)", 500, 180),
        code("r3", "parameters a·dₛ + a·dₕ + a", 500, 270), code("r4", "softmax: shift-invariant, sharper when scaled", 500, 360), code("r5", "alignments: soft, learned, not proof", 500, 450)),
      [R("Luong (multiplicative) scores with the current state: dot, general or concat. Bahdanau (additive) uses a small network on the previous state, with a·dₛ + a·dₕ + a parameters; do not forget v. Softmax ignores a constant added to every score and gets sharper when scores are scaled up. The alignment matrix shows soft, learned links; a big weight is not proof of cause.")]),
    S("c13-exam", "exam", "Exam card: the numbers to know",
      st(code("a", "s = [0.8, 0.6] → e = [0.8, 1.0, 1.7]", 500, 100), code("b", "α = [0.214, 0.261, 0.525]", 500, 190, H),
        code("c", "c = [0.8695, 1.0485]", 500, 280, H), code("d", "A12 (3, 3.5) · A13 7 · A14 98,432", 500, 400, H), code("e", "B7: α = (0.063, 0.468, 0.468), c = (1.190, 3.747)", 500, 490, H)),
      [
        R("[[Your teacher's example: scores 0.8, 1.0, 1.7.]] Know it well enough to rebuild it from a blank page."),
        R("[[Weights 0.214, 0.261 and 0.525; context 0.8695 and 1.0485.]] Write the shape too: c is 1 × 2.", [appear("b", "c")]),
        R("[[Sample paper answers: A12 (3, 3.5), A13 7, A14 98,432, and B7 (1.190, 3.747).]] If you can rebuild these from scratch, this block is safe.", [appear("d", "e")]),
      ], { source: "Notes 04-attention, One-day revision" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // prior blocks (reminded in plain words at first use, exempt from the Name-it rule)
  "RNN": "A recurrent neural network: it reads a sequence one item per step and carries a memory vector from step to step (block 03).",
  "hidden state": "The RNN's memory after a step: a vector that summarises what it has read so far (block 03).",
  "matrix": "A grid of numbers. Multiplying a matrix by a vector gives a new vector: each row of the matrix is dotted with the vector.",
  "tanh": "A squashing function that maps any number into the range −1 to 1 (also used in LSTM gates, block 03).",
  // this block
  "encoder": "The network that reads the input sentence and produces hidden states h₁ … hₜ.",
  "decoder": "The network that writes the output sentence, one word per step.",
  "context vector": "The summary of the input that the decoder uses. Old design: the encoder's last state. With attention: a weighted sum of all encoder states, new at every step.",
  "information bottleneck": "The problem of forcing an input of any length into one fixed-size context vector, so long inputs lose information.",
  "attention": "Looking back at all encoder states at every decoder step and mixing them by relevance into a fresh context vector.",
  "decoder state": "The decoder's current hidden state, written s (or sₜ). It changes after every word, so the attention changes too.",
  "soft attention": "Attention where every encoder state gets some weight and the weights add up to 1: a mix, not a pick.",
  "query": "Q: what the current position is looking for. In encoder–decoder attention, the decoder state.",
  "key": "K: what each position offers to be matched against the query. Here, the encoder states.",
  "value": "V: the information actually taken once the weights are known. Here, also the encoder states.",
  "cross-attention": "Attention where the query comes from the decoder and the keys and values from the encoder.",
  "self-attention": "Attention where the queries, keys and values all come from the same sequence (block 05).",
  "alignment score": "eᵢ: one number saying how relevant encoder state hᵢ is to the current decoder state. Bigger means more relevant.",
  "dot product": "Multiply matching entries of two vectors and add: s · h = sᵀh. Example: [0.8, 0.6] · [1, 0] = 0.8.",
  "scoring function": "The rule that turns the decoder state and one encoder state into an alignment score: dot, general, concat or additive.",
  "softmax": "αᵢ = exp(eᵢ) / Σⱼ exp(eⱼ): exponentiate, add up, divide. Gives positive numbers that sum to 1.",
  "attention weights": "αᵢ (or αₜᵢ): the softmax of the alignment scores. Positive, they sum to 1; they say how much of each encoder state goes into the context.",
  "shift-invariant": "Unchanged when the same number is added to every input. Softmax is shift-invariant: [0, 1, 2] and [1, 2, 3] give the same weights.",
  "weighted sum": "Multiply each vector by its weight and add the results: c = Σ αᵢhᵢ.",
  "attention-based encoder–decoder": "An encoder–decoder in which the decoder builds a fresh context vector with attention at every step.",
  "alignment matrix": "A grid of the attention weights of a whole translation: rows are output words, columns are input words.",
  "additive attention": "Bahdanau attention: eₜᵢ = vᵀ tanh(Wₛ sₜ₋₁ + Wₕ hᵢ). Uses the previous decoder state and a small learned network.",
  "attention size": "a, the length of the vectors inside the additive scoring network. Bahdanau parameters = a·dₛ + a·dₕ + a.",
  "multiplicative attention": "Luong attention: scores by multiplying, with the current decoder state sₜ. Variants: dot, general, concat.",
  "general score": "Luong's sₜᵀ W hᵢ: a learned matrix between s and h. Compute W h first.",
  "concat score": "Luong's vᵀ tanh(W [sₜ ; hᵢ]): join s and h end to end, multiply by W, tanh, dot with v.",
};

const walk = { version: 2, title: "Attention mechanism", glossary, concepts, data: { tables } };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
writeFileSync(join(here, "gap-map.json"), JSON.stringify({}, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
