// Generates walk.json for NLP block 07, GPT (walkthrough v2, research/walkthrough-v2/spec.md §7).
// Edit this file, then run:  node lessons/nlp-07-gpt/build_walk.mjs
// and check with:            node lessons/nlp-07-gpt/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Table stages use data.tables (cells "<head>:<col>"). No lesson.js and no film: no legacyStep.
// Plan and cold review: walk-plan.md. Content checklist: subjects/nlp/notes/07-gpt.md.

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
const rowCells = (name, head) => tables[name].cols.map((c) => `${head}:${c}`);
const cell = (row, col) => `${row}:${col}`;

// c01: the running example. "A robot may not …" (First Law of Robotics, GPT p. 3), four candidate words (new example).
T("next", ["score z", "e^z", "e^z ÷ total", "p"], [
  ["injure", "2", "7.389", "7.389 ÷ 12.124", "0.609"],
  ["harm", "1", "2.718", "2.718 ÷ 12.124", "0.224"],
  ["be", "0.5", "1.649", "1.649 ÷ 12.124", "0.136"],
  ["fly", "−1", "0.368", "0.368 ÷ 12.124", "0.030"],
  ["total", "", "12.124", "", "≈ 1"],
], { corner: "next word" });
// c03: GPT-2 sizes (GPT p. 4).
T("sizes", ["decoder blocks", "model dimension d"], [
  ["GPT-2 Small", "12", "768"],
  ["GPT-2 Medium", "24", "1024"],
  ["GPT-2 Large", "36", "1280"],
  ["GPT-2 XL", "48", "1600"],
]);
// c04: a toy 4-number embedding (new example) and the GPT-2 Small parameter counts (GPT pp. 9, 26).
T("emb", ["d1", "d2", "d3", "d4"], [
  ["token row: robot", "0.2", "−0.1", "0.5", "0.3"],
  ["position row: 2", "0.0", "0.1", "−0.2", "0.1"],
  ["sum → block 1", "0.2", "0.0", "0.3", "0.4"],
]);
T("embp", ["rows × columns", "parameters"], [
  ["token table", "50,257 × 768", "38,597,376"],
  ["position table", "1,024 × 768", "786,432"],
]);
// c05: the lecture's mask figure (GPT p. 18): scores before softmax for "robot must obey orders".
const ROWS = ["robot", "must", "obey", "orders"];
const SC = [["0.11", "0.00", "0.81", "0.79"], ["0.19", "0.50", "0.30", "0.48"], ["0.53", "0.98", "0.95", "0.14"], ["0.81", "0.86", "0.38", "0.90"]];
T("mask", ROWS, ROWS.map((r, i) => [r, ...SC[i]]), { corner: "query ↓ key →" });
T("maskw", ROWS, [
  ["robot", "1.000", "0", "0", "0"],
  ["must", "0.423", "0.577", "0", "0"],
  ["obey", "0.244", "0.383", "0.372", "0"],
  ["orders", "0.263", "0.277", "0.171", "0.288"],
], { corner: "weights" });
// Contest 2 Q6.
T("c2q6", ["q·k", "allowed?", "÷ √4", "weight", "value v"], [
  ["token 1", "4", "no: padding", "", "", "[1, 0]"],
  ["token 2", "2", "yes", "1", "0.119", "[0, 2]"],
  ["token 3", "6", "yes (itself)", "3", "0.881", "[2, 2]"],
  ["token 4", "8", "no: future", "", "", "[4, 1]"],
]);
// c06: LLM Lecture Notes p. 2.
T("loss", ["correct next", "P(correct)", "loss = −ln P"], [
  ["A tree can", "overfit", "0.20", "1.609"],
  ["A tree can overfit", "when", "0.80", "0.223"],
  ["… overfit when", "it", "0.50", "0.693"],
  ["mean", "", "", "0.842"],
], { corner: "words so far" });
// c08: beam search tree (new example).
T("beam", ["first word", "× second word", "= sentence score"], [
  ["will obey", "0.5", "0.4", "0.20"],
  ["will help", "0.5", "0.35", "0.175"],
  ["will stop", "0.5", "0.25", "0.125"],
  ["can obey", "0.4", "0.9", "0.36"],
  ["can help", "0.4", "0.1", "0.04"],
], { corner: "The robot …" });
// c09: temperature on the c01 scores.
T("temp", ["z", "z ÷ 0.5", "T = 1", "T = 0.5", "T = 2"], [
  ["injure", "2", "4", "0.609", "0.842", "0.434"],
  ["harm", "1", "2", "0.224", "0.114", "0.263"],
  ["be", "0.5", "1", "0.136", "0.042", "0.205"],
  ["fly", "−1", "−2", "0.030", "0.002", "0.097"],
]);
// c10: Sample Paper A24, p = (0.4, 0.3, 0.2, 0.1).
T("topk", ["p", "running total", "keep 2", "reach 0.75"], [
  ["w1", "0.4", "0.4", "0.4 ÷ 0.7 = 0.571", "0.4 ÷ 0.9 = 0.444"],
  ["w2", "0.3", "0.7", "0.3 ÷ 0.7 = 0.429", "0.3 ÷ 0.9 = 0.333"],
  ["w3", "0.2", "0.9", "0", "0.2 ÷ 0.9 = 0.222"],
  ["w4", "0.1", "1.0", "0", "0"],
]);
T("adapt", ["T = 1: p", "T = 1: total", "T = 0.5: p", "T = 0.5: total"], [
  ["injure", "0.609", "0.609", "0.842", "0.842 ✓"],
  ["harm", "0.224", "0.834 ✓", "0.114", ""],
  ["be", "0.136", "", "0.042", ""],
  ["fly", "0.030", "", "0.002", ""],
]);
// c11: training vs inference.
T("tvi", ["training", "generation"], [
  ["input", "the whole true text", "prompt + words made so far"],
  ["positions", "all at once (mask)", "one new word per step"],
  ["batch", "large (GPT-2: 512)", "often 1"],
  ["weights", "updated", "frozen"],
  ["speed-up", "parallel matrix maths", "store old keys, values"],
]);
T("kvwork", ["no cache", "with cache"], [
  ["step 1", "1", "1"],
  ["step 2", "2", "1"],
  ["step 3", "3", "1"],
  ["step 4", "4", "1"],
  ["total, 4 words", "10", "4"],
  ["total, 1,000 words", "500,500", "1,000"],
], { corner: "K, V computed" });
// c12: the GPT line (GPT-1/3/4 from the published papers; GPT-2 from GPT pp. 3–4).
T("evo", ["year", "size", "big idea"], [
  ["GPT-1", "2018", "117 M, 12 blocks", "pre-train, then fine-tune per task"],
  ["GPT-2", "2019", "1.5 B, 48 blocks", "bigger + 40 GB web text: tasks from the prompt"],
  ["GPT-3", "2020", "175 B, 96 blocks", "examples in the prompt, no weight change"],
  ["InstructGPT, ChatGPT", "2022", "GPT-3.5 family", "human feedback: follows instructions"],
  ["GPT-4", "2023", "not published", "text + image input, stronger reasoning"],
], { corner: "model" });
// c13: GPT vs BERT.
T("vs", ["BERT", "GPT"], [
  ["stack", "encoder blocks only", "decoder blocks only"],
  ["each token sees", "left and right", "itself and the left"],
  ["pre-training task", "fill [MASK] blanks", "predict next token"],
  ["output", "a vector per token", "next-token chances"],
  ["one at a time?", "no", "yes"],
  ["best at", "classify, NER, extract", "write, chat, few-shot"],
]);
// c14: Sample Paper B Q12 with the printed exponentials, and a fresh support question (new example).
T("q12a", ["z", "e^z (given)", "p = e^z ÷ 24.18", "running total"], [
  ["A", "3", "20.09", "0.831", "0.831"],
  ["B", "1", "2.72", "0.112", "0.943 ✓ stop"],
  ["C", "0", "1", "0.041", ""],
  ["D", "−1", "0.37", "0.015", ""],
  ["sum", "", "24.18", "≈ 1", ""],
]);
T("q12b", ["z ÷ 0.5", "e^(z/T) (given)", "p = e ÷ 411.92", "running total"], [
  ["A", "6", "403.4", "0.979", "0.979 ✓ stop"],
  ["B", "2", "7.39", "0.018", ""],
  ["C", "0", "1", "0.002", ""],
  ["D", "−2", "0.135", "0.0003", ""],
  ["sum", "", "411.92", "≈ 1", ""],
]);
T("fresh", ["T = 1: e^z", "T = 1: p", "T = 2: e^(z/2)", "T = 2: p"], [
  ["w1 (z = 1)", "2.718", "0.644", "1.649", "0.455"],
  ["w2 (z = 0)", "1", "0.237", "1", "0.276"],
  ["w3 (z = −1)", "0.368", "0.087", "0.607", "0.167"],
  ["w4 (z = −2)", "0.135", "0.032", "0.368", "0.102"],
  ["sum", "4.221", "", "3.623", ""],
]);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const GPTPDF = "GPT PDF (The Illustrated GPT-2)";
const SP = "Sample Paper";

// ===== c01 · Next-token prediction =====
C("c01", "Next-token prediction: from scores to probabilities",
  "GPT is a language model: at every step it gives a logit to every token in its vocabulary, softmax turns the logits into probabilities, and the next token is chosen from them.",
  [
    S("c01-why", "why", "Your phone already does this",
      st(code("typed", "I will see you", 500, 130),
        chip("s1", "later", 300, 260, H), chip("s2", "tomorrow", 500, 260, H), chip("s3", "soon", 700, 260, H),
        label("kb", "the three suggestions above a phone keyboard", 500, 330, { tone: "muted", hidden: true }),
        text("big", "the same job, with 50,257 possible words and far more skill", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Type `I will see you` on a phone. Above the keyboard, three words pop up: later, tomorrow, soon. The phone has guessed ==what word comes next==.", [appear("s1", "s2", "s3", "kb")]),
        R("The model in this block does exactly that job, just far better. It reads the words so far and guesses the next one. ++Everything it does, from chatting to writing code, is built from this one guess, repeated.++", [appear("big")]),
      ], { source: `${GPTPDF} p. 3 (smartphone keyboards that suggest the next word)` }),
    S("c01-build1", "build", "Step 1: a score for every word",
      tb("next", { hidden: [...cells("next", "score z", "e^z", "e^z ÷ total", "p"), ...rowCells("next", "total"), "total"], reason: "words so far: A robot may not ___" }),
      [
        R("The words so far are `A robot may not`, from the First Law of Robotics in your lecture. The model knows tens of thousands of words; we show four of them."),
        R("For every word it knows, the model gives one ==score==. A bigger score means a better fit. `injure` gets 2, `harm` gets 1, `be` gets 0.5, and `fly` gets −1.", [appear(...cells("next", "score z")), mark(cell("injure", "score z"))]),
        R("Scores can be negative and they do not add up to 1. So they are not chances yet. ++We need a fair way to turn them into chances.++", [unmark(cell("injure", "score z"))]),
      ], { source: `${GPTPDF} pp. 3, 8; scores are a new example` }),
    S("c01-build2", "build", "Step 2: exp, add, divide",
      tb("next", { hidden: [...cells("next", "e^z", "e^z ÷ total", "p"), ...rowCells("next", "total"), "total"], reason: "e = 2.718, a fixed number" }),
      [
        R("First, raise e to each score: e² = 7.389, e¹ = 2.718, e^0.5 = 1.649 and e^−1 = 0.368. Every result is positive, and bigger scores stay bigger.", [appear(...cells("next", "e^z"))]),
        R("Add them up: 7.389 + 2.718 + 1.649 + 0.368 = 12.124.", [appear("total", cell("total", "e^z"))]),
        R("Divide each one by the total. `injure` gets 0.609, `harm` 0.224, `be` 0.136, `fly` 0.030. ==They add up to 1== (0.999 here, from rounding). Now they are chances.", [appear(...cells("next", "e^z ÷ total", "p"), cell("total", "p")), mark(cell("injure", "p"))]),
      ], { source: "Notes 07-gpt, Softmax; Practice Q2(a)" }),
    S("c01-name", "name", "Name it: language model, vocabulary, logit, softmax",
      st(code("v", "vocabulary: 50,257 tokens (GPT-2)", 500, 90, H),
        code("z", "logits: one score per token", 500, 200, H),
        code("f", "softmax(z)ᵢ = e^(zᵢ) ÷ Σⱼ e^(zⱼ)", 500, 310, H),
        code("p", "P(next = injure) = 0.609", 500, 420, H)),
      [
        R("A program that reads part of a text and gives chances for the next word is a **language model**. Every token it knows makes up its **vocabulary**: about 50,257 tokens for GPT-2.", [appear("v")]),
        R("The raw score of one token is its **logit**. Turning logits into chances by exp, add, divide is **softmax**. Read the formula as: e to this token's logit, divided by the total over all tokens.", [appear("z", "f")]),
        R("GPT stands for Generative (it writes), Pre-trained (learns first from huge text) Transformer.", [appear("p")], YR("score → e^score → total se divide = softmax.")),
      ], { source: `${GPTPDF} pp. 3, 8, 13` }),
    S("c01-watch", "watchout", "Watch out: the output is a list of chances",
      st(code("wrong", "output = \"injure\"", 260, 200, { tone: "trap" }),
        code("right", "output = 50,257 chances", 700, 200, { tone: "reason", hidden: true }),
        label("then", "a separate rule then picks one word", 700, 270, { hidden: true })),
      [
        R("A common slip is to say the model ==outputs a word==. !!It does not.!! Its last layer outputs one chance for every token in the vocabulary.", [appear("right")]),
        R("Picking one word from those chances is a separate step. The simplest rule takes the top word. Later in this block you will meet smarter rules that sometimes pick `harm` instead.", [appear("then")]),
      ], { source: `${GPTPDF} p. 8 (scored against the vocabulary)` }),
    S("c01-check", "check", "Check: logits to probabilities",
      st(code("g", "logits: cat 1, dog 1, car −3", 500, 250)),
      [R("Use only what you just saw: exp, add, divide.")],
      { check: {
        prompt: "Three tokens have logits cat = 1, dog = 1 and car = −3. Which statement about their softmax probabilities is true?",
        options: ["cat and dog get equal probabilities, car gets the smallest, and all three add up to 1", "car gets a negative probability", "cat and dog each get exactly 0.5", "The probabilities are 1, 1 and −3 divided by their sum −1"],
        answer: 0,
        why: "e¹ = 2.718 twice and e^−3 = 0.050, total 5.486. So cat = dog = 0.495 and car = 0.009. Equal logits always give equal probabilities, every probability is positive, and together they add up to 1.",
        wrong: { 1: "e to any power is positive, so softmax never gives a negative probability.", 2: "car still takes a little: 0.009. So cat and dog get 0.495 each, not 0.5.", 3: "Softmax divides the exponentials, not the raw logits. Dividing by −1 would give negative chances." },
      } }),
    S("c01-exam", "exam", "Exam line: what GPT is",
      st(code("e1", "GPT = a language model", 500, 200), code("e2", "logits → softmax → next-token probabilities", 500, 300)),
      [
        R("[[Define GPT as a Generative Pre-trained Transformer: a language model that predicts the next token.]] Add the keyboard picture; your lecture uses it."),
        R("If a question gives logits, always show three columns: e^z, the total, then each probability. The marks are in that working, not just the final list."),
      ], { source: `${GPTPDF} p. 3; Notes 07-gpt, Introduction` }),
  ]);

// ===== c02 · Autoregressive generation =====
C("c02", "Autoregressive generation",
  "Autoregressive: each generated token is appended to the input and the model runs again; P(x₁ … xₙ) = Π P(xₜ | x₁ … xₜ₋₁); generation stops at <|endoftext|> or a full context window.",
  [
    S("c02-why", "why", "One word is not a sentence",
      st(chip("a", "A", 150, 200), chip("b", "robot", 270, 200), chip("c", "may", 390, 200), chip("d", "not", 500, 200),
        chip("n1", "injure", 650, 200, { tone: "look", hidden: true }),
        label("q", "and then what?", 650, 300, { tone: "trap", hidden: true })),
      [
        R("Concept 1 gave us one next word: `injure`. But we want whole sentences, even pages.", [appear("n1")]),
        R("The model can only ever answer one question: ==what comes next?== So how does a model that guesses a single word write a full paragraph? The trick is simple, and it is the heart of this block.", [appear("q")]),
      ], { source: `${GPTPDF} p. 4` }),
    S("c02-build1", "build", "Feed the new word back in",
      st(chip("a", "A", 120, 120), chip("b", "robot", 240, 120), chip("c", "may", 360, 120), chip("d", "not", 470, 120),
        chip("n1", "injure", 610, 120, H), chip("n2", "a", 730, 120, H), chip("n3", "human", 860, 120, H),
        box("m", "model", 500, 330, { w: 200 }),
        code("o", "→ injure", 500, 470, { tone: "look" })),
      [
        R("Round 1: the input is `A robot may not`. The model runs and picks `injure`.", [arrow("d", "m"), arrow("m", "o")]),
        R("Round 2: ==`injure` is added to the end of the input==. The model runs again on all five words and picks `a`.", [appear("n1"), set("o", "→ a")]),
        R("Round 3: `a` is added, and the model picks `human`. Each round, the model's own output becomes part of its next input. ++That is how one-word guesses build a sentence.++", [appear("n2"), set("o", "→ human"), appear("n3")]),
      ], { source: `${GPTPDF} p. 4 ("after each token is produced, that token is added to the sequence of inputs")` }),
    S("c02-build2", "build", "The chances multiply",
      st(code("l1", "P(injure | A robot may not) = 0.609", 500, 90),
        code("l2", "P(a | … not injure) = 0.7", 500, 180, H),
        code("l3", "P(human | … injure a) = 0.8", 500, 270, H),
        code("l4", "P(all three) = 0.609 × 0.7 × 0.8 = 0.341", 500, 390, { tone: "look", hidden: true }),
        label("note", "0.7 and 0.8 are made-up numbers for this example", 500, 470, { tone: "muted", hidden: true })),
      [
        R("Each round gives a chance for the word it picked. Read P(injure | A robot may not) as: the chance of `injure`, given the words before it. Round 1 gave 0.609.", [mark("l1")]),
        R("Say round 2 gave `a` a chance of 0.7, and round 3 gave `human` 0.8. Each chance depends on all the words before it.", [unmark("l1"), appear("l2", "l3", "note")]),
        R("The chance of the whole three-word ending is the product: 0.609 × 0.7 × 0.8 = 0.341. ++A sentence's chance is built from next-word chances, one by one.++", [appear("l4")]),
      ], { source: "Notes 07-gpt, Autoregressive Language Modelling (chain rule)" }),
    S("c02-name", "name", "Name it: prompt, autoregressive, chain rule, context window",
      st(code("pr", "prompt: A robot may not", 500, 80, H),
        code("ar", "output → appended → input again", 500, 180, H),
        code("cr", "P(x₁…xₙ) = P(x₁) · P(x₂|x₁) · … · P(xₙ|x₁…xₙ₋₁)", 500, 290, H),
        code("cw", "stop: <|endoftext|> or 1,024 tokens", 500, 400, H)),
      [
        R("The text you give the model to start with is the **prompt**. Feeding each output back in as input is called **autoregressive** generation: auto = self, regressive = going back.", [appear("pr", "ar")]),
        R("Multiplying next-word chances to get a sentence's chance is the **chain rule**. Each factor is one next-token prediction.", [appear("cr")]),
        R("The most tokens the model can see at once is its **context window**: 1,024 for GPT-2. It stops at a special end token, `<|endoftext|>`, or when the window is full.", [appear("cw")], YR("apna output wapas input mein: autoregressive.")),
      ], { source: `${GPTPDF} pp. 4, 8, 14` }),
    S("c02-watch", "watchout", "Watch out: old words are not re-read",
      st(chip("a", "robot", 250, 180), chip("b", "must", 450, 180), chip("c", "obey", 650, 180, H),
        label("l1", "its view of robot is fixed", 250, 260, { tone: "reason", hidden: true }),
        label("l2", "only the new word's path runs", 650, 260, { tone: "look", hidden: true })),
      [
        R("When `obey` arrives, you might think the model rethinks `robot` with the new word in mind. ==It does not.== Each earlier word keeps the meaning it got when it arrived.", [appear("c", "l1")]),
        R("Only the newest word's path is computed. Your lecture says GPT-2 \"does not re-interpret the first token in light of the second token.\" Concept 11 turns this into a big speed-up.", [appear("l2")]),
      ], { source: `${GPTPDF} p. 8` }),
    S("c02-check", "check", "Check: the input at round 3",
      st(code("p", "prompt: The sky is", 500, 200), code("r", "round 1 → blue · round 2 → and", 500, 300)),
      [R("Follow the loop you just saw: every output is added to the input.")],
      { check: {
        prompt: "The prompt is \"The sky is\". Round 1 produced \"blue\" and round 2 produced \"and\". What is the model's input in round 3?",
        options: ["and", "The sky is", "The sky is blue and", "blue and"],
        answer: 2,
        why: "Autoregressive means every output is appended to the input. After two rounds the input is the prompt plus both new words: \"The sky is blue and\". The model reads all of it to guess the next word.",
        wrong: { 0: "The model never sees just the last word; it reads everything so far.", 1: "That was round 1's input. Two words have been added since.", 3: "The prompt is never dropped. It stays at the start of the input." },
      } }),
    S("c02-exam", "exam", "Exam line: autoregressive",
      st(code("e", "output appended → input for the next step", 500, 260)),
      [
        R("[[Autoregressive: each generated token is appended to the input, and the model predicts again.]] Write the chain rule under it."),
        R("Add the stop rule: an end token or a full context window. A comparison line also helps: BERT is not autoregressive; it gave that up to read both sides."),
      ], { source: `${GPTPDF} pp. 4–5` }),
  ]);

// ===== c03 · Decoder-only architecture =====
C("c03", "The decoder-only architecture",
  "GPT keeps only the Transformer decoder, without cross-attention: each block is masked self-attention → feed-forward (768 → 3072 → 768), each with residual + layer norm; GPT-2 stacks 12/24/36/48 blocks of size 768/1024/1280/1600.",
  [
    S("c03-why", "why", "A translator has two halves; a writer needs one",
      st(box("enc", "Encoder", 260, 250, { w: 240 }), box("dec", "Decoder", 740, 250, { w: 240 }),
        label("el", "reads the source sentence", 260, 320), label("dl", "writes the output", 740, 320),
        label("q", "no source sentence to read: just keep writing", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Recall the Transformer from block 05. It was built for translation, so it has two halves. The encoder reads the English sentence. The decoder writes the Hindi, peeking at the encoder as it goes.", [arrow("enc", "dec")]),
        R("Our job is different. There is no source sentence, only text to continue. So ==one half is enough==. Which half, and what must change?", [appear("q"), dim("enc", "el")]),
      ], { source: `${GPTPDF} pp. 5–7` }),
    S("c03-build1", "build", "Keep the decoder, drop what needs the encoder",
      st(box("enc", "Encoder", 170, 300, { w: 200 }),
        box("ff", "feed-forward", 640, 140, { w: 320 }),
        box("ca", "cross-attention", 640, 270, { w: 320 }),
        box("sa", "look-left self-attention", 640, 400, { w: 320 }),
        label("dl", "one decoder block", 640, 490),
        label("x", "nothing to attend to", 640, 330, { tone: "trap", hidden: true })),
      [
        R("A block of the original decoder has three layers. Self-attention looks at the words written so far, but only to the left. Cross-attention looks at the encoder. Feed-forward then works on each word alone.", [arrow("enc", "ca"), trace("sa", "ca", "ff")]),
        R("Remove the encoder. ==Cross-attention now has nothing to look at==, so it is removed too.", [hide("enc"), tone("trap", "ca"), appear("x")]),
        R("What is left is two layers: look-left self-attention, then feed-forward. Each has a shortcut that adds its input back (residual) and a layer norm, as in block 05.", [hide("ca", "x"), arrow("sa", "ff")]),
      ], { source: `${GPTPDF} pp. 6–7 ("they did away with that second self-attention layer")` }),
    S("c03-build2", "build", "Stack it, then score the vocabulary",
      st(code("out", "softmax → 50,257 probabilities", 500, 60, H),
        code("head", "top vector × embedding matrixᵀ", 500, 150, H),
        box("b12", "block 12", 500, 250, { w: 260 }),
        label("dots", "⋮  same design, own weights", 500, 325),
        box("b1", "block 1", 500, 400, { w: 260 }),
        code("in", "word vectors + positions", 500, 510)),
      [
        R("Stack the slimmed block again and again. GPT-2 Small uses 12 blocks. Each word's vector goes up through block 1, block 2, and on to block 12. ++Every block has its own weights.++", [arrow("in", "b1"), arrow("b1", "b12")]),
        R("At the top, the last word's vector is multiplied by the embedding matrix turned on its side. That gives one score for every token: 50,257 logits.", [appear("head"), arrow("b12", "head")]),
        R("Softmax turns those logits into next-token probabilities, exactly as in concept 1.", [appear("out"), arrow("head", "out")]),
      ], { source: `${GPTPDF} pp. 8–13` }),
    S("c03-build3", "build", "How big are the GPT-2 models?",
      tb("sizes", { hidden: [...cells("sizes", "decoder blocks", "model dimension d")], reason: "feed-forward: 768 → 3,072 → 768 (4 × d)" }),
      [
        R("Your lecture shows four GPT-2 sizes. They use the same block; they differ in how many blocks are stacked.", [appear(...cells("sizes", "decoder blocks"))]),
        R("They also differ in how long each word's vector is: 768 numbers for Small, up to 1,600 for XL.", [appear(...cells("sizes", "model dimension d"))]),
        R("Inside each block the feed-forward layer widens the vector ==4 times==: 768 → 3,072 → 768 for GPT-2 Small.", [mark("reason")]),
      ], { source: `${GPTPDF} pp. 4, 24` }),
    S("c03-name", "name", "Name it: decoder-only, masked self-attention, model dimension",
      st(code("n1", "decoder-only = decoder stack, no encoder", 500, 120, H),
        code("n2", "block = masked self-attention → feed-forward", 500, 240, H),
        code("n3", "model dimension d = 768 (GPT-2 Small)", 500, 360, H)),
      [
        R("A model built from the decoder stack alone, with no encoder and no cross-attention, is a **decoder-only** Transformer. GPT is decoder-only.", [appear("n1")]),
        R("The look-left self-attention layer is called **masked self-attention**: self-attention where each token may use only itself and earlier tokens. Concept 5 builds it with numbers.", [appear("n2")]),
        R("The length of each token's vector through the stack is the **model dimension**, written d.", [appear("n3")], YR("GPT = sirf decoder; cross-attention hata do.")),
      ], { source: `${GPTPDF} pp. 6–7, 24` }),
    S("c03-check", "check", "Check: what was removed",
      st(box("sa", "masked self-attention", 500, 200, { w: 320 }), box("ff", "feed-forward", 500, 330, { w: 320 })),
      [R("Think about which layer needs something GPT does not have.")],
      { check: {
        prompt: "Compared with a block of the original Transformer decoder, which layer does a GPT block leave out?",
        options: ["Feed-forward", "Masked self-attention", "Cross-attention", "Layer normalisation"],
        answer: 2,
        why: "Cross-attention takes its keys and values from the encoder's output. GPT is decoder-only and has no encoder, so this layer has nothing to attend to and is removed. Masked self-attention and feed-forward stay, each with its residual and layer norm.",
        wrong: { 0: "Feed-forward stays: it works on each token by itself and needs no encoder.", 1: "Masked self-attention is the layer GPT keeps; it is how tokens use earlier tokens.", 3: "Layer norm stays around both remaining layers, as in block 05." },
      } }),
    S("c03-exam", "exam", "Exam line: the decoder-only block",
      st(code("e", "masked self-attn → feed-forward, × 12 to 48", 500, 260)),
      [
        R("[[Draw a GPT block: masked self-attention, then feed-forward, each with residual and layer norm, and no cross-attention.]]"),
        R("Then write the stack: embeddings at the bottom, N identical blocks, and at the top a multiply by the embedding matrix and softmax. Quote one size: GPT-2 Small has 12 blocks and d = 768."),
      ], { source: `${GPTPDF} pp. 6–13; Sample Paper B Q8` }),
  ]);

// ===== c04 · GPT input representation =====
C("c04", "GPT input representation",
  "Input to block 1 at position t = token embedding[token] + position embedding[t]; GPT-2 Small: 50,257 × 768 = 38,597,376 token parameters, 1,024 × 768 = 786,432 position parameters; no segment embeddings or [CLS]/[SEP].",
  [
    S("c04-why", "why", "Numbers in, and order matters",
      st(chip("a", "robot", 300, 180), chip("b", "must", 500, 180), chip("c", "obey", 700, 180),
        text("q1", "the blocks work on numbers, not letters", 500, 300, { hidden: true }),
        text("q2", "attention alone cannot tell first from last", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Before block 1 can work, each word must become a list of numbers, a vector. That part you know from block 02.", [appear("q1")]),
        R("There is a second need. Attention compares every word with every word, but it has no idea which came first. ++`robot must obey` and `obey must robot` would look alike.++ So, like a name badge plus a seat number, the input must carry what each word is and where it sits.", [appear("q2")]),
      ], { source: `${GPTPDF} pp. 9–10` }),
    S("c04-build1", "build", "Two look-ups, then add",
      tb("emb", { hidden: [...rowCells("emb", "position row: 2"), ...rowCells("emb", "sum → block 1"), "position row: 2", "sum → block 1"], reason: "toy size: 4 numbers (GPT-2 Small uses 768)" }),
      [
        R("Text is first cut into tokens by BPE, often parts of words. `robot` becomes one token. The model keeps a table with one row per token. It looks up the `robot` row.", [mark("token row: robot")]),
        R("It keeps a second table with one row per position, 1 to 1,024. `robot` sits at position 2, so that row is fetched too.", [unmark("token row: robot"), appear("position row: 2", ...rowCells("emb", "position row: 2"))]),
        R("Add them number by number: 0.2 + 0.0 = 0.2, −0.1 + 0.1 = 0.0, 0.5 − 0.2 = 0.3, 0.3 + 0.1 = 0.4. ==This sum is what enters block 1.==", [appear("sum → block 1", ...rowCells("emb", "sum → block 1")), mark(...rowCells("emb", "sum → block 1"))]),
      ], { source: `${GPTPDF} pp. 9–10, 14; toy numbers are a new example` }),
    S("c04-build2", "build", "How many numbers are in those tables?",
      tb("embp", { hidden: [...cells("embp", "parameters")], reason: "the token table is used again at the top" }),
      [
        R("For GPT-2 Small, the token table has 50,257 rows of 768 numbers: 50,257 × 768 = 38,597,376 learned numbers.", [appear(cell("token table", "parameters"))]),
        R("The position table has 1,024 rows of 768: 786,432. Both tables are learned in training.", [appear(cell("position table", "parameters"))]),
        R("Remember the top of the stack? The same token table is reused there to score the vocabulary. ++One table, two jobs, so fewer numbers to learn.++ The whole model has about 124 million.", [mark("reason")]),
      ], { source: `${GPTPDF} pp. 9, 13, 26` }),
    S("c04-name", "name", "Name it: token embedding, position embedding, weight tying",
      st(code("f", "input(t) = TokenEmb[token] + PosEmb[t]", 500, 150, H),
        code("t1", "token embedding: 50,257 × 768", 500, 270, H),
        code("t2", "position embedding: 1,024 × 768", 500, 360, H),
        code("t3", "weight tying: same table at the top", 500, 450, H)),
      [
        R("A token's row from the first table is its **token embedding**. A position's row from the second table is its **position embedding**. GPT-2 learns these; it does not use the sine waves of block 05.", [appear("t1", "t2")]),
        R("Input to block 1 = token embedding + position embedding.", [appear("f")]),
        R("Reusing the token table to score words at the top is **weight tying**.", [appear("t3")], YR("kaun (token) + kahan (position) = input.")),
      ], { source: `${GPTPDF} pp. 9–10, 13` }),
    S("c04-watch", "watchout", "Watch out: GPT's input is not BERT's input",
      st(code("bert", "BERT: token + segment + position, [CLS] … [SEP]", 500, 180, { tone: "trap" }),
        code("gpt", "GPT-2: token + position, start: <|endoftext|>", 500, 320, { tone: "reason", hidden: true })),
      [
        R("Recall BERT from block 06. It adds three things: token, ==segment== (sentence A or B) and position. It also wraps the input in [CLS] and [SEP].", [mark("bert")]),
        R("!!GPT-2 has no segment embedding and no [CLS] or [SEP].!! It adds only two things. Its one special token, `<|endoftext|>`, marks the start and the end of a text.", [unmark("bert"), appear("gpt")]),
      ], { source: `${GPTPDF} p. 8; Notes 07-gpt, Compare BERT` }),
    S("c04-check", "check", "Check: the position table",
      st(code("g", "context 1,024 tokens · d = 768", 500, 260)),
      [R("Count rows and columns of the position table, as you just did.")],
      { check: {
        prompt: "How many learned numbers are in GPT-2 Small's position-embedding table?",
        options: ["768", "786,432", "38,597,376", "1,024"],
        answer: 1,
        why: "There is one row per position the model can see, 1,024 rows, and each row has d = 768 numbers. 1,024 × 768 = 786,432. The 38,597,376 figure is the token table: 50,257 rows of 768.",
        wrong: { 0: "768 is one row only. There is a row for each of the 1,024 positions.", 2: "That is the token table, 50,257 × 768.", 3: "1,024 is the number of rows. Multiply by the 768 numbers in each row." },
      } }),
    S("c04-exam", "exam", "Exam line: the input",
      st(code("e", "x_t = TokenEmb + PosEmb (learned)", 500, 260)),
      [
        R("[[Input representation: BPE tokens → token embedding + learned position embedding → block 1.]]"),
        R("For a parameter question, multiply rows by columns: vocabulary × d for the token table, and context length × d for the position table. Mention that GPT-2 has no segment embeddings and no [CLS] token, unlike BERT."),
      ], { source: `${GPTPDF} pp. 9–10, 26` }),
  ]);

// ===== c05 · Causal masked self-attention =====
const upper = ["must:obey", "must:orders", "obey:orders"];
C("c05", "Causal masked self-attention, with a numeric mask",
  "Causal mask: add −∞ (GPT-2: about −1 billion) to every score above the diagonal (key after query) BEFORE softmax, so future tokens get weight exactly 0; GPT masks attention scores, BERT masks input tokens.",
  [
    S("c05-why", "why", "Training would be too easy without a cover",
      st(chip("a", "robot", 200, 150), chip("b", "must", 400, 150), chip("c", "obey", 600, 150), chip("d", "orders", 800, 150),
        label("job", "job at 'must': guess the next word", 400, 250, { tone: "look" }),
        label("cheat", "but 'obey' is sitting right there", 600, 330, { tone: "trap", hidden: true }),
        text("fix", "so each word may look only at itself and words to its left", 500, 470, { tone: "reason", hidden: true })),
      [
        R("In training, the whole sentence `robot must obey orders` goes in at once, and every word tries to guess the word after it. At `must`, the right answer is `obey`.", [mark("b")]),
        R("Self-attention lets every word look at every word. So `must` could simply look at `obey` and copy it. !!That is cheating!!, and it learns nothing it can use when writing new text, where the next word does not exist yet.", [unmark("b"), appear("cheat"), arrow("b", "c")]),
        R("The fix: ==each word may look only at itself and the words to its left==.", [appear("fix")]),
      ], { source: `${GPTPDF} p. 6 (position #4 may attend only to the present and previous tokens)` }),
    S("c05-build1", "build", "The scores before the cover",
      tb("mask", { reason: "rows = the word looking · columns = the word looked at" }),
      [
        R("This is your lecture's own table. Each row is one word asking (its query). Each column is one word being matched (its key). Each cell is the score q · k ÷ √d, already scaled.", [mark("col:robot", "col:orders")]),
        R("Look at the `must` row: 0.19, 0.50, 0.30, 0.48. ==The last two cells score `obey` and `orders`==, words that come after `must`.", [unmark("col:robot", "col:orders"), mark("must:obey", "must:orders")]),
        R("Every cell above the diagonal is a word looking at the future. ++Those are the cells to block.++", [unmark("must:obey", "must:orders"), tone("trap", "robot:must", "robot:obey", "robot:orders", ...upper)]),
      ], { source: `${GPTPDF} p. 18 (scores before softmax)` }),
    S("c05-build2", "build", "Put −∞ above the diagonal",
      tb("mask", { reason: "GPT-2 writes about −1 billion instead of −∞" }),
      [
        R("Row `robot`: the first word may see only itself. Its three future cells become −∞, minus infinity.", [set("robot:must", "−∞"), set("robot:obey", "−∞"), set("robot:orders", "−∞"), tone("trap", "robot:must", "robot:obey", "robot:orders")]),
        R("Row `must` loses two cells and row `obey` loses one. Row `orders` is last, so it keeps all four.", [set("must:obey", "−∞"), set("must:orders", "−∞"), set("obey:orders", "−∞"), tone("trap", ...upper)]),
        R("Why minus infinity? Softmax raises e to each score, and ++e^−∞ = 0++. So a blocked cell will get a weight of exactly zero, and the other weights still add up to 1.", [mark("reason")]),
      ], { source: `${GPTPDF} p. 18 ("set the cells we want to mask to -infinity … (e.g. -1 billion in GPT2)")` }),
    S("c05-build3", "build", "Softmax each row",
      tb("maskw", { hidden: [...rowCells("maskw", "must"), ...rowCells("maskw", "obey"), ...rowCells("maskw", "orders")], reason: "each row adds up to 1 (0.999 from rounding)" }),
      [
        R("Row `robot` has one score left, so it gives ==100% to itself==. That is true for the first word of every sentence.", [mark("robot:robot")]),
        R("Row `must` keeps 0.19 and 0.50. e^0.19 = 1.209 and e^0.50 = 1.649, total 2.858. Weights: 0.423 and 0.577, then 0 and 0.", [unmark("robot:robot"), appear(...rowCells("maskw", "must"))]),
        R("Row `obey` keeps three scores and gets 0.244, 0.383, 0.372. Row `orders` keeps all four. ++Every row still adds to 1, and every future word gets 0.++", [appear(...rowCells("maskw", "obey"), ...rowCells("maskw", "orders"))]),
      ], { source: `${GPTPDF} p. 18; weights recomputed` }),
    S("c05-build4", "build", "A past contest question: two masks at once",
      tb("c2q6", { hidden: [...cells("c2q6", "allowed?", "÷ √4", "weight")], reason: "output for token 3 = Σ weight × value" }),
      [
        R("Contest 2 Q6. Token 3 of 4 has raw scores 4, 2, 6, 8, and each key has length d_k = 4. Token 1 is padding (an empty filler slot), so it is blocked too.", [appear(...cells("c2q6", "allowed?"))]),
        R("Keep tokens 2 and 3 only. Scale by √4 = 2: scores 1 and 3. Softmax: e¹ = 2.718, e³ = 20.086, so the weights are 0.119 and 0.881.", [appear(...cells("c2q6", "÷ √4", "weight"))]),
        R("Blend the values: 0.119 × [0, 2] + 0.881 × [2, 2] = ==[1.762, 2.000]==. Forget the padding and you get [1.575, 1.511]; forget the mask and you get [3.137, 1.182].", [set("reason", "output = [1.762, 2.000]")]),
      ], { source: "Contest 2 Q6 (3 marks)" }),
    S("c05-name", "name", "Name it: the causal mask",
      st(code("m", "scores + mask → softmax → × V", 500, 140, H),
        code("t", "mask = 0 on and below the diagonal, −∞ above", 500, 260, H),
        code("b", "BERT: hides input words · GPT: blocks scores", 500, 400, { tone: "reason", hidden: true })),
      [
        R("The grid of 0s and −∞s added to the scores is the **causal mask**. Causal means \"only the past can affect the present\". Masked self-attention is self-attention with this mask.", [appear("m", "t")]),
        R("Your lecture stresses one difference. BERT hides a word by replacing it with [MASK] in the input. GPT never touches the input; it ==blocks the attention scores== instead.", [appear("b")], YR("diagonal ke upar −∞, softmax ke baad 0.")),
      ], { source: `${GPTPDF} pp. 6, 18 ("not by changing the word to [mask] like BERT")` }),
    S("c05-watch", "watchout", "Watch out: mask before softmax, and the figure's 48%",
      st(code("w1", "zero after softmax: 0.107 + 0.787 + 0 = 0.894", 500, 160, { tone: "trap" }),
        code("w2", "−∞ before softmax: weights add up to 1", 500, 260, { tone: "reason" }),
        code("w3", "lecture figure 48% / 52%; exact 42.3% / 57.7%", 500, 400, H)),
      [
        R("!!Do not apply softmax first and then zero the future.!! Take a row (1, 3, 1) for word 2. Softmax gives 0.107, 0.787, 0.107. Zeroing the last leaves a total of 0.894, not 1.", [mark("w1")]),
        R("The lecture's mask figure prints 48% and 52% for row 2. Those are only illustrative. The exact softmax of 0.19 and 0.50 is 42.3% and 57.7%. ==In the exam, compute it yourself.==", [unmark("w1"), appear("w3")]),
      ], { source: `${GPTPDF} p. 18; Notes 07-gpt, Example 4 note` }),
    S("c05-check", "check", "Check: a fresh row",
      st(code("g", "word 2 of 4: scaled scores (1, 1, 5, 2)", 500, 260)),
      [R("Apply the mask first, then softmax what is left.")],
      { check: {
        prompt: "Word 2 of a 4-word input has scaled scores (1, 1, 5, 2) against words 1 to 4. With the causal mask, what are its attention weights?",
        options: ["(0.5, 0.5, 0, 0)", "(0.017, 0.017, 0.920, 0.046)", "(0.25, 0.25, 0.25, 0.25)", "(1, 0, 0, 0)"],
        answer: 0,
        why: "Word 2 may see words 1 and 2 only, so 5 and 2 become −∞ and then weight 0. The two kept scores are equal (1 and 1), so softmax splits evenly: 0.5 and 0.5. The big score 5 does not matter at all, because it belongs to a future word.",
        wrong: { 1: "That is softmax with no mask: word 2 is peeking at words 3 and 4.", 2: "Equal weights for all four ignore both the scores and the mask.", 3: "Only word 1 sees just itself. Word 2 may see words 1 and 2." },
      } }),
    S("c05-exam", "exam", "Exam line: masked attention",
      st(code("e", "allowed keys → ÷ √d_k → softmax → Σ αv", 500, 260)),
      [
        R("[[For a masked-attention numerical: list the allowed keys, scale by √d_k, softmax the allowed scores, then sum weight × value.]]"),
        R("For theory, give the reason: without the mask, training could copy the answer. Add the side fact from Contest 2 Q1: the mask lets some order information leak in, because word i sees only i words."),
      ], { source: "Contest 2 Q1, Q6; Notes 07-gpt, Recipe E" }),
  ]);

// ===== c06 · Training objective and cross-entropy =====
C("c06", "The training objective and cross-entropy",
  "Language-modelling objective: L = − Σₜ ln P(xₜ | x₁ … xₜ₋₁), averaged over tokens; cross-entropy per token = −ln p(correct); teacher forcing feeds the true previous tokens, so all positions train in one pass.",
  [
    S("c06-why", "why", "Where do the right answers come from?",
      st(code("s", "A tree can overfit when it", 500, 150),
        text("q", "nobody labelled this sentence", 500, 260, { hidden: true }),
        text("a", "the answer at each word is simply the next word", 500, 360, { tone: "reason", hidden: true })),
      [
        R("To learn, a model needs right answers to compare against. For BERT's fine-tuning, people labelled examples by hand. That is slow and costly.", [appear("q")]),
        R("Here the text labels itself. After `A tree can`, the right answer is `overfit`, because that is what the text says next. ++Any sentence on the internet is free training data.++ We still need a score for how wrong a guess was.", [appear("a")]),
      ], { source: "LLM Lecture Notes p. 2 (\"A tree can overfit when it\")" }),
    S("c06-picture", "picture", "Picture a fine for being surprised",
      st(box("calm", "expected it: tiny fine", 280, 230, { w: 320 }), box("shock", "ruled it out: huge fine", 720, 230, { w: 320, tone: "trap" }),
        label("r", "the fine depends only on the chance you gave the true word", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Imagine you pay a fine each time the real next word arrives. If you had said \"80% sure\", the fine is tiny. If you had said \"almost impossible\", the fine is huge.", [mark("calm", "shock")]),
        R("Only one thing sets the fine: ==the chance you gave the word that really came==. Training lowers the total fine.", [unmark("calm", "shock"), appear("r")]),
      ], { source: "Analogy from notes 07-gpt" }),
    S("c06-build1", "build", "The fine for each word",
      tb("loss", { hidden: [...cells("loss", "loss = −ln P"), ...rowCells("loss", "mean"), "mean"], reason: "ln is the natural log (base e)" }),
      [
        R("Here is your lecture's example. At each prefix, the model gave the true next word a chance: 0.20 for `overfit`, 0.80 for `when`, 0.50 for `it`.", [mark(...cells("loss", "P(correct)"))]),
        R("The fine is minus the natural log of that chance, in units called nats. −ln 0.20 = 1.609; −ln 0.80 = 0.223; −ln 0.50 = 0.693. ++A low chance gives a big fine.++", [unmark(...cells("loss", "P(correct)")), appear(...cells("loss", "loss = −ln P"))]),
        R("Average them: (1.609 + 0.223 + 0.693) ÷ 3 = 2.525 ÷ 3 = ==0.842==. Training changes the weights to push this number down.", [appear("mean", cell("mean", "loss = −ln P")), mark(cell("mean", "loss = −ln P"))]),
      ], { source: "LLM Lecture Notes p. 2; Notes 07-gpt, Example 1" }),
    S("c06-build3", "build", "Feed the true words, train every position at once",
      st(code("in", "in:  A  tree  can  overfit  when", 500, 140),
        code("tg", "aim: tree can overfit when it", 500, 240, { hidden: true }),
        label("t", "true words go in, even if the model guessed wrong", 500, 330, { tone: "look", hidden: true }),
        text("p", "the mask lets all five positions run in one pass", 500, 440, { tone: "reason", hidden: true })),
      [
        R("In training, the input is the real text. Under each word, the target is the next real word. Every position is one guessing task.", [appear("tg")]),
        R("Even if the model guessed `grow` instead of `overfit`, the next input is still the true word `overfit`. ==It always gets the true previous words.==", [appear("t")]),
        R("Thanks to the mask from concept 5, all five guesses run together in one pass. Five losses come out at once, and they are averaged. ++That is why training is fast.++", [appear("p")]),
      ], { source: "LLM Lecture Notes p. 2; Sample Paper B Q8" }),
    S("c06-name", "name", "Name it: cross-entropy, objective, teacher forcing",
      st(code("ce", "loss per token = −ln p(correct)", 500, 90, H),
        code("L", "L(θ) = − Σₜ ln P(xₜ | x₁ … xₜ₋₁)", 500, 200, H),
        code("tf", "true previous tokens in, all positions at once", 500, 310, H),
        code("ss", "labels come from the text itself", 500, 420, H)),
      [
        R("The fine −ln p(correct) is the **cross-entropy loss**. Summed or averaged over every position, it is the **language-modelling objective**: make each true next token as likely as possible.", [appear("ce", "L")]),
        R("Feeding the true previous tokens during training, not the model's guesses, is **teacher forcing**.", [appear("tf")]),
        R("Learning from labels taken out of the data itself is **self-supervised learning**. θ just means all the weights.", [appear("ss")], YR("loss = −ln (sahi token ki probability).")),
      ], { source: "LLM Lecture Notes p. 2; Notes 07-gpt, GPT training objective" }),
    S("c06-check", "check", "Check: one fine",
      st(code("g", "P(correct next token) = 0.5", 500, 260)),
      [R("Use the natural log, with a minus sign in front.")],
      { check: {
        prompt: "The model gives the correct next token a probability of 0.5. What is the cross-entropy loss for this position, in nats?",
        options: ["0.5", "0.301", "0.693", "−0.693"],
        answer: 2,
        why: "Loss = −ln 0.5 = 0.693 nats. The natural log of 0.5 is −0.693, and the minus sign makes the loss positive. 0.301 is the base-10 log, which the exam does not use unless it says so.",
        wrong: { 0: "The loss is −ln p, not p itself.", 1: "0.301 is −log₁₀ 0.5. Use the natural log (ln).", 3: "ln 0.5 is −0.693; the loss puts a minus in front, so it is +0.693." },
      } }),
    S("c06-exam", "exam", "Exam line: the objective",
      st(code("e", "L = − (1/N) Σ ln P(true next token)", 500, 260)),
      [
        R("[[Training objective: maximise the probability of every true next token, i.e. minimise the average cross-entropy −ln P(xₜ | x<t).]]"),
        R("Then write the training trace: input the true sequence, one masked forward pass, a loss at every position, average, then backpropagate. Use natural logs and show each −ln value."),
      ], { source: "Sample Paper B Q8; LLM Lecture Notes p. 2" }),
  ]);

// ===== c07 · Perplexity =====
C("c07", "Perplexity",
  "Perplexity = e^(average cross-entropy in nats) = 1 / geometric mean of the correct-token probabilities; 0.693 → 2; uniform over V → V; perfect → 1; lower is better, comparable only on the same tokenizer and test set.",
  [
    S("c07-why", "why", "0.842 of what?",
      st(code("l", "average loss = 0.842", 500, 200),
        text("q", "is that good? bad? nobody can feel 0.842", 500, 320, { tone: "trap", hidden: true })),
      [
        R("Concept 6 ended with an average loss of 0.842. A teacher reading a report asks: is that good?", [mark("l")]),
        R("A log-sized number is hard to picture. ==We want a number you can feel==: something like \"the model was torn between about two words\". One small step turns the loss into that.", [unmark("l"), appear("q")]),
      ], { source: "LLM Lecture Notes p. 14" }),
    S("c07-build1", "build", "Undo the log",
      st(code("a", "e^0.842 = 2.32", 500, 120),
        code("b", "1 ÷ (0.20 × 0.80 × 0.50)^(1/3)", 500, 230, H),
        code("c", "= 1 ÷ 0.08^(1/3) = 1 ÷ 0.431 = 2.32", 500, 320, H),
        label("m", "as unsure as a fair pick between about 2.3 words", 500, 430, { tone: "reason", hidden: true })),
      [
        R("The loss came from logs, so undo the log: raise e to it. e^0.842 = 2.32.", [mark("a")]),
        R("Check it another way. Multiply the three chances, 0.20 × 0.80 × 0.50 = 0.08, and take the cube root: 0.431. That is the typical chance per word. One over it is 2.32 again.", [unmark("a"), appear("b", "c")]),
        R("So on this text, ==the model was as unsure as if it picked fairly between about 2.3 words== at every step.", [appear("m")]),
      ], { source: "LLM Lecture Notes pp. 2, 14; Notes 07-gpt, Example 1" }),
    S("c07-build2", "build", "Three reference points",
      st(code("r1", "0.5, 0.25, 0.125 → mean loss 1.386 → e^1.386 = 4", 500, 120),
        code("r2", "fair pick from V words → V", 500, 250, H),
        code("r3", "always right with p = 1 → loss 0 → 1", 500, 360, H),
        label("lw", "lower is better", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Chances 0.5, 0.25, 0.125 give losses 0.693, 1.386 and 2.079. Their mean is 1.386, and e^1.386 = 4. Like a fair choice among 4 words.", [mark("r1")]),
        R("A model that spreads its chance evenly over all V words of its vocabulary scores exactly V. A perfect model scores 1, its lowest possible value.", [unmark("r1"), appear("r2", "r3")]),
        R("So ==lower is better==, and 1 is the floor.", [appear("lw")]),
      ], { source: "Notes 07-gpt, Perplexity (new example)" }),
    S("c07-name", "name", "Name it: perplexity",
      st(code("f", "PPL = exp( − (1/N) Σ ln P(xᵢ | x<i) )", 500, 160, H),
        code("f2", "PPL = e^(mean loss)   (bits: 2^loss)", 500, 280, H),
        code("f3", "0.693 → 2 · 0.842 → 2.32 · ln 4 → 4", 500, 400, H)),
      [
        R("e raised to the average cross-entropy is called **perplexity**. It is the standard score of a language model on a test text.", [appear("f")]),
        R("Short form: PPL = e^(mean loss). If a question gives the loss in bits (log base 2), use 2^loss instead.", [appear("f2", "f3")], YR("perplexity = e^loss; loss nahi.")),
      ], { source: "LLM Lecture Notes p. 14" }),
    S("c07-watch", "watchout", "Watch out: what perplexity does not tell you",
      st(code("w1", "loss 0.693 ≠ perplexity 0.693", 500, 130, { tone: "trap" }),
        code("w2", "different tokenizers: not comparable", 500, 250, { hidden: true }),
        code("w3", "low perplexity ≠ true or helpful", 500, 370, { hidden: true })),
      [
        R("!!Perplexity is not the loss.!! Loss 0.693 gives perplexity e^0.693 = 2. One sample-paper option offers 0.693 as a trap.", [mark("w1")]),
        R("Two limits. A model that cuts text into smaller pieces faces easier guesses, so ==compare perplexity only with the same tokenizer and test text==. And a model can fit text well yet still say false or unhelpful things.", [unmark("w1"), appear("w2", "w3")]),
      ], { source: "LLM Lecture Notes p. 14; Sample Paper A23" }),
    S("c07-check", "check", "Check: from the sample paper",
      st(code("g", "average cross-entropy = 0.693 nats per token", 500, 260)),
      [R("This is Sample Paper A23. Undo the log.")],
      { check: {
        prompt: "A language model has an average cross-entropy loss of 0.693 nats per token on a test set. Its perplexity is approximately:",
        options: ["0.693", "4", "1.386", "2"],
        answer: 3,
        why: "Perplexity = e^(average loss) = e^0.693 = 2. The model is as unsure as a fair pick between 2 tokens. 0.693 is the loss itself, and 1.386 is double the loss, which would give perplexity 4.",
        wrong: { 0: "That is the loss. Perplexity is e raised to the loss.", 1: "4 would need an average loss of 1.386 (ln 4).", 2: "1.386 is 2 × 0.693. Perplexity uses exp, not doubling." },
      } }),
    S("c07-exam", "exam", "Exam line: perplexity",
      st(code("e", "−ln p each → average → e^average", 500, 260)),
      [
        R("[[Perplexity: compute −ln p for each correct token, average, then raise e to it; lower is better.]]"),
        R("Then write its meaning in one sentence: as unsure as a fair choice among PPL words. If asked for a limit, say it compares only on the same tokenizer and test set. It does not measure truth or safety."),
      ], { source: "Notes 07-gpt, Recipe D" }),
  ]);

// ===== c08 · Greedy decoding and beam search =====
C("c08", "Greedy decoding and beam search",
  "Greedy decoding takes the argmax token every step (deterministic, can loop); beam search keeps the B best partial sequences by total probability and can find a better whole sequence; both suit tasks with one right answer.",
  [
    S("c08-why", "why", "Chances in, one word out",
      st(code("p", "injure 0.609 · harm 0.224 · be 0.136 · fly 0.030", 500, 150),
        text("q", "which one do we actually write?", 500, 260, { tone: "look", hidden: true }),
        text("r", "the choice of rule changes the text you get", 500, 370, { tone: "reason", hidden: true })),
      [
        R("Concept 1 left us with a list of chances. The model is finished at that point. Now ==some rule must pick one word== to write.", [appear("q")]),
        R("Different rules give very different text: safe and dull, or lively and surprising. The next three concepts are those rules. We start with the two rules that involve no luck at all.", [appear("r")]),
      ], { source: `${GPTPDF} p. 8` }),
    S("c08-build1", "build", "Rule 1: always take the top word",
      st(chip("a", "The", 140, 120), chip("b", "robot", 270, 120),
        chip("w", "will 0.5", 420, 120, { hidden: true }), chip("o", "obey 0.4", 600, 120, { hidden: true }),
        code("sc", "0.5 × 0.4 = 0.20", 500, 260, { hidden: true }),
        label("loop", "keep tapping the middle suggestion: \"the the the …\"", 500, 420, { tone: "trap", hidden: true })),
      [
        R("The simplest rule: at every step, ==write the word with the biggest chance==. After `The robot`, the top word is `will` (0.5). Then after `will`, the top word is `obey` (0.4).", [appear("w", "o")]),
        R("The two-word ending has a total chance of 0.5 × 0.4 = 0.20. The rule is fast, and the same prompt always gives the same text.", [appear("sc")]),
        R("Your lecture warns of a weakness. Like tapping a phone's middle suggestion again and again, ++it can get stuck in repetitive loops++.", [appear("loop")]),
      ], { source: `${GPTPDF} p. 8 (keyboard suggestion loops); numbers are a new example` }),
    S("c08-build2", "build", "Rule 2: keep two candidates alive",
      tb("beam", { hidden: [...cells("beam", "× second word", "= sentence score")], reason: "keep the 2 best at each step" }),
      [
        R("Rule 2 keeps the ==best two first words==: `will` (0.5) and `can` (0.4). It does not commit yet.", [mark(...cells("beam", "first word"))]),
        R("It tries the next word after each. `will` → obey 0.4, help 0.35, stop 0.25. `can` → obey 0.9, help 0.1. Each sentence score is first × second.", [unmark(...cells("beam", "first word")), appear(...cells("beam", "× second word", "= sentence score"))]),
        R("The best whole ending is `can obey` with 0.36, not rule 1's `will obey` with 0.20. ++`can` looked weaker at step 1 but led somewhere much better.++", [mark(cell("can obey", "= sentence score")), set("reason", "best: can obey 0.36 > will obey 0.20")]),
      ], { source: "New example (beam search is not in the lecture PDF)" }),
    S("c08-name", "name", "Name it: decoding strategy, greedy, beam search",
      st(code("d", "decoding strategy: chances → one token", 500, 100, H),
        code("g", "greedy: argmax each step", 500, 210, H),
        code("b", "beam search: keep the B best partial texts", 500, 320, H),
        code("w", "beam width B = 2 above · B = 1 is greedy", 500, 430, H)),
      [
        R("A rule that turns the chances into the token to write is a **decoding strategy**. Always taking the top token is **greedy decoding** (argmax means \"the position of the biggest value\").", [appear("d", "g")]),
        R("Keeping several partial texts and comparing their total chances is **beam search**. How many it keeps is the **beam width**. With width 1 it is just greedy.", [appear("b", "w")], YR("greedy = har step pe top; beam = B raaste saath chalao.")),
      ], { source: `${GPTPDF} p. 8; Notes 07-gpt, Greedy decoding` }),
    S("c08-watch", "watchout", "Watch out: best chance is not best writing",
      st(code("w1", "translation, maths, code: one right answer", 500, 150, { tone: "reason" }),
        code("w2", "stories, chat: highest chance = bland, repetitive", 500, 280, { tone: "trap", hidden: true })),
      [
        R("Greedy and beam search are good when there is ==one right answer==: translating a sentence, finishing a sum, writing code.", [mark("w1")]),
        R("!!For open-ended writing they work badly.!! The highest-chance text is often the dullest and can repeat itself. Human writing is full of words that were not the top choice. The next rules add controlled luck.", [unmark("w1"), appear("w2")]),
      ], { source: "Notes 07-gpt, When to use which" }),
    S("c08-check", "check", "Check: why beam won",
      st(code("g", "greedy: will obey 0.20 · beam: can obey 0.36", 500, 260)),
      [R("Think about what greedy decided at step 1.")],
      { check: {
        prompt: "In the example, why did beam search find a better ending than greedy decoding?",
        options: ["Beam search adds random luck", "Greedy committed to `will` at step 1, while beam search also kept `can`, whose next word was far more likely", "Beam search uses a bigger model", "Greedy multiplies chances wrongly"],
        answer: 1,
        why: "Greedy locks in the top word at each step. `will` (0.5) beat `can` (0.4) at step 1, but `can obey` scores 0.4 × 0.9 = 0.36 against 0.5 × 0.4 = 0.20. Beam search kept both first words alive and compared whole endings.",
        wrong: { 0: "Beam search has no luck in it; the same input always gives the same output.", 2: "Both rules use the very same model and the same chances.", 3: "Both multiply the same chances. Greedy simply never looks at the `can` branch." },
      } }),
    S("c08-exam", "exam", "Exam line: greedy and beam",
      st(code("e", "greedy = argmax · beam = B best paths", 500, 260)),
      [
        R("[[Greedy decoding: pick the most probable token at each step; deterministic, but can repeat and miss better sequences.]]"),
        R("For beam search, show a two-step tree with products, as here. For \"when to use\": tasks with one right answer, such as maths, code, extraction and translation."),
      ], { source: "Sample Paper B Q12(d); Notes 07-gpt" }),
  ]);

// ===== c09 · Temperature sampling =====
C("c09", "Temperature sampling",
  "Temperature: pᵢ = e^(zᵢ/T) / Σⱼ e^(zⱼ/T); T < 1 sharper, T > 1 flatter; T → 0 greedy, T → ∞ uniform; T changes only the sampling distribution, never the training loss.",
  [
    S("c09-why", "why", "Add some luck, but how much?",
      st(code("p", "injure 61% · harm 22% · be 14% · fly 3%", 500, 140),
        text("d", "roll a die shaped by these chances", 500, 250, { hidden: true }),
        text("k", "we want a dial: more careful ↔ more adventurous", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Instead of always taking the top word, let luck choose, using the chances themselves. Out of 100 runs, about 61 write `injure`, 22 `harm`, 14 `be`, and 3 `fly`. Text now varies from run to run.", [appear("d")]),
        R("But sometimes we want the model more careful, and sometimes more adventurous. ==We need one dial that controls how bold the luck is.==", [appear("k")]),
      ], { source: "Notes 07-gpt, Temperature sampling" }),
    S("c09-build1", "build", "Divide the scores, then softmax",
      tb("temp", { hidden: [...cells("temp", "z ÷ 0.5", "T = 1", "T = 0.5", "T = 2")], reason: "same scores as concept 1: 2, 1, 0.5, −1" }),
      [
        R("Before softmax, ==divide every score by the dial value==. With 1, nothing changes, and we get concept 1's chances: 0.609, 0.224, 0.136, 0.030.", [appear(...cells("temp", "T = 1"))]),
        R("Now divide by 0.5: the scores become 4, 2, 1, −2. The gaps between them doubled, like turning up the contrast on a photo.", [appear(...cells("temp", "z ÷ 0.5"))]),
        R("Softmax them: e⁴ = 54.598, e² = 7.389, e¹ = 2.718, e^−2 = 0.135, total 64.841. Chances: 0.842, 0.114, 0.042, 0.002. ++The top word grew from 0.609 to 0.842.++", [appear(...cells("temp", "T = 0.5")), mark(cell("injure", "T = 0.5"))]),
      ], { source: "Notes 07-gpt, Practice Q2(d) (new example)" }),
    S("c09-build2", "build", "Now divide by 2",
      tb("temp", { hidden: [...cells("temp", "T = 2")], reason: "dial 2: scores 1, 0.5, 0.25, −0.5" }),
      [
        R("Divide by 2 instead. The scores become 1, 0.5, 0.25 and −0.5. The gaps halved.", [mark("reason")]),
        R("Softmax: e¹ = 2.718, e^0.5 = 1.649, e^0.25 = 1.284, e^−0.5 = 0.607, total 6.258. Chances: 0.434, 0.263, 0.205, 0.097. ==`fly` rose from 0.030 to 0.097.==", [unmark("reason"), appear(...cells("temp", "T = 2"))]),
        R("Read across a row. A value below 1 makes the chances sharper; a value above 1 makes them flatter. ++The order of the words stays the same every time.++", [mark(...rowCells("temp", "injure"))]),
      ], { source: "Notes 07-gpt, Example 2 (method)" }),
    S("c09-name", "name", "Name it: sampling, temperature",
      st(code("f", "pᵢ = e^(zᵢ/T) ÷ Σⱼ e^(zⱼ/T)", 500, 110, H),
        code("a", "T < 1: sharper  ·  T > 1: flatter", 500, 230, H),
        code("b", "T → 0: greedy  ·  T → ∞: uniform", 500, 340, H)),
      [
        R("Choosing the next token at random, in proportion to its probability, is **sampling**. The dial that divides the logits before softmax is the **temperature**, written T.", [appear("f")]),
        R("At the extremes: as T → 0 the top token takes nearly all the probability, so sampling becomes greedy. As T → ∞ all tokens become equally likely (uniform).", [appear("a", "b")], YR("kam T = sharp (safe), zyada T = flat (random).")),
      ], { source: `${SP} A25` }),
    S("c09-watch", "watchout", "Watch out: the direction, and when T acts",
      st(code("w1", "low T = MORE random   ✗", 500, 140, { tone: "trap" }),
        code("w2", "low T = closer to greedy   ✓", 500, 240, { tone: "reason", hidden: true }),
        code("w3", "T is set at generation; training never sees it", 500, 380, { hidden: true })),
      [
        R("!!Students often flip the direction.!! Remember the division: a small T makes the logit gaps bigger, so the top token wins more often. ==Low temperature is careful, not wild.==", [appear("w2")]),
        R("Second, temperature is a setting you choose when generating. It does not change the model's weights or its training loss.", [appear("w3")]),
      ], { source: `${SP} A25 (option D is the trap)` }),
    S("c09-check", "check", "Check: the sample paper's statement",
      st(code("g", "pᵢ = e^(zᵢ/T) ÷ Σ e^(zⱼ/T)", 500, 260)),
      [R("This is Sample Paper A25. Think about tiny T and huge T.")],
      { check: {
        prompt: "Which statement about the sampling temperature T is correct?",
        options: ["As T → 0 sampling approaches greedy decoding; as T → ∞ the distribution approaches uniform", "As T → 0 the distribution becomes uniform; as T → ∞ it approaches greedy decoding", "T > 1 makes the distribution sharper than T = 1", "T changes only the training loss, not the sampling distribution"],
        answer: 0,
        why: "Dividing by a tiny T blows the gaps between logits up, so the top token takes almost all the probability: greedy. Dividing by a huge T squeezes every logit towards 0, and e⁰ is the same for all, so the distribution becomes uniform.",
        wrong: { 1: "This flips the direction. Small T sharpens; large T flattens.", 2: "T > 1 divides the gaps down, which flattens. T = 2 gave 0.434, below 0.609.", 3: "T is used only when sampling. Training never uses it." },
      } }),
    S("c09-exam", "exam", "Exam line: temperature",
      st(code("e", "z ÷ T → e^(z/T) → ÷ sum", 500, 260)),
      [
        R("[[Temperature numerical: divide each logit by T, write e^(z/T), add them, divide; then state sharper or flatter.]]"),
        R("Use the exponentials printed in the question; they save time and match the marking scheme. Always end with one sentence comparing the two temperatures."),
      ], { source: `${SP} B Q12(a), (b)` }),
  ]);

// ===== c10 · Top-k and top-p =====
C("c10", "Top-k and top-p (nucleus) sampling",
  "Top-k: keep the k most probable tokens, renormalise, sample (GPT-2 used k = 40). Top-p: sort, keep the smallest top set whose cumulative probability reaches p, renormalise, sample; the kept set adapts to the model's confidence.",
  [
    S("c10-why", "why", "The long tail of silly words",
      st(code("t", "50,257 tokens, most with a tiny chance", 500, 140),
        text("s", "each is unlikely, but together they add up", 500, 250, { hidden: true }),
        text("r", "cut the tail off before rolling the die", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Sampling from the whole vocabulary has a hidden danger. Each strange token has a tiny chance, but there are tens of thousands of them.", [appear("s")]),
        R("Added together, they can win surprisingly often, and one odd word can derail a whole sentence. ++So we cut off the unlikely tail first++, then sample only from the good part.", [appear("r")]),
      ], { source: `${GPTPDF} p. 13` }),
    S("c10-build1", "build", "Keep the top 2, then rescale",
      tb("topk", { hidden: [...cells("topk", "running total", "keep 2", "reach 0.75")], reason: "Sample Paper A24: k = 2" }),
      [
        R("Sample Paper A24 has four tokens with chances 0.4, 0.3, 0.2, 0.1, already sorted. Rule: ==keep only the top 2== and set the others to 0.", [mark(cell("w1", "p"), cell("w2", "p"))]),
        R("The two kept chances add to only 0.7. ++Chances must add up to 1++, so divide each by 0.7: 0.4 ÷ 0.7 = 0.571 and 0.3 ÷ 0.7 = 0.429.", [unmark(cell("w1", "p"), cell("w2", "p")), appear(...cells("topk", "keep 2"))]),
        R("So the code prints `[0.571 0.429 0. 0.]`. Leaving out the divide gives `[0.4 0.3 0. 0.]`, the trap option.", [set("reason", "A24 answer: [0.571 0.429 0. 0.]")]),
      ], { source: `${SP} A24` }),
    S("c10-build2", "build", "Keep enough to cover 75%",
      tb("topk", { hidden: [...cells("topk", "running total", "reach 0.75")], reason: "target total: 0.75" }),
      [
        R("A second rule ignores counts and looks at totals. Keep adding words from the top ==until the running total reaches 0.75==.", [mark("reason")]),
        R("Running total: 0.4, not enough. 0.7, still not enough. 0.9, which passes 0.75. So we keep three words, ++including the one that crossed the line++.", [unmark("reason"), appear(...cells("topk", "running total")), mark(cell("w3", "running total"))]),
        R("Rescale by their total, 0.9: 0.444, 0.333 and 0.222. Again they add up to 1.", [unmark(cell("w3", "running total")), appear(...cells("topk", "reach 0.75"))]),
      ], { source: "Notes 07-gpt, Example 3 (new: p = 0.75)" }),
    S("c10-build3", "build", "Why the total rule adapts",
      tb("adapt", { hidden: [...cells("adapt", "T = 1: total", "T = 0.5: total")], reason: "target total: 0.8" }),
      [
        R("Use concept 9's two lists with a target of 0.8. At T = 1: 0.609, then 0.834. ==Two words are kept.==", [appear(...cells("adapt", "T = 1: total"))]),
        R("At T = 0.5 the top word alone has 0.842, already past 0.8. ==One word is kept==, so the rule acts like greedy here.", [appear(...cells("adapt", "T = 0.5: total"))]),
        R("++When the model is sure, the list is short; when it is unsure, it is long.++ A fixed count of 2 cannot do that. Your lecture notes GPT-2 kept a fixed 40.", [set("reason", "sure → few words kept · unsure → many")]),
      ], { source: `${GPTPDF} p. 13 (top_k = 40); Notes 07-gpt, Top-p` }),
    S("c10-name", "name", "Name it: top-k, top-p, renormalise",
      st(code("k", "top-k: keep the k most probable", 500, 110, H),
        code("p", "top-p: smallest top set with total ≥ p", 500, 220, H),
        code("r", "renormalise: divide kept p's by their sum", 500, 330, H),
        code("s", "sort → keep → renormalise → sample", 500, 450, H)),
      [
        R("Keeping a fixed number k of the most probable tokens is **top-k sampling**. GPT-2 used k = 40.", [appear("k")]),
        R("Keeping the smallest group of top tokens whose total reaches p is **top-p sampling**, also called nucleus sampling.", [appear("p")]),
        R("Dividing the kept probabilities by their sum, so they add to 1 again, is to **renormalise**.", [appear("r", "s")], YR("kaato, phir total se divide: renormalise.")),
      ], { source: `${GPTPDF} p. 13; Notes 07-gpt` }),
    S("c10-watch", "watchout", "Watch out: two ways to lose marks",
      st(code("w1", "kept 0.4, 0.3 → answer 0.4, 0.3   ✗", 500, 150, { tone: "trap" }),
        code("w2", "p = 0.75: stop at 0.7   ✗  (0.7 < 0.75)", 500, 270, { tone: "trap", hidden: true }),
        code("w3", "keep going until the total is ≥ p", 500, 390, { tone: "reason", hidden: true })),
      [
        R("!!Trap 1: forgetting to renormalise.!! The kept numbers must be divided by their sum. Markers look for that line.", [mark("w1")]),
        R("!!Trap 2: stopping one word early.!! At 0.7 the total is still below 0.75, so the third word must be added. ==Include the word that crosses p.==", [unmark("w1"), appear("w2", "w3")]),
      ], { source: "Notes 07-gpt, Exam tip and Traps" }),
    S("c10-check", "check", "Check: top-p at 0.5",
      st(code("g", "p = (0.4, 0.3, 0.2, 0.1)", 500, 260)),
      [R("Same four chances as A24. Build the running total.")],
      { check: {
        prompt: "With p = (0.4, 0.3, 0.2, 0.1), what does top-p sampling with p = 0.5 give after renormalising?",
        options: ["(1, 0, 0, 0)", "(0.4, 0.3, 0, 0)", "(0.571, 0.429, 0, 0)", "(0.444, 0.333, 0.222, 0)"],
        answer: 2,
        why: "Running total: 0.4 is below 0.5, so keep going; 0.7 reaches 0.5, so stop with two words. Their total is 0.7, so 0.4 ÷ 0.7 = 0.571 and 0.3 ÷ 0.7 = 0.429. Here top-p 0.5 happens to match top-2.",
        wrong: { 0: "0.4 alone has not reached 0.5, so the second word is needed.", 1: "Those are the kept chances before renormalising; they add to only 0.7.", 3: "That keeps three words, which is the answer for p = 0.75." },
      } }),
    S("c10-exam", "exam", "Exam line: top-k and top-p",
      st(code("e", "sort · running total · stop at ≥ p · ÷ sum", 500, 260)),
      [
        R("[[Top-p: sort, write the running total, stop at the first total ≥ p, renormalise the kept ones, and state how many were kept.]]"),
        R("For top-k, keep k and renormalise. For \"when to use\": top-k for simple fixed variety, top-p for open-ended chat and stories, because its list adapts to the model's confidence."),
      ], { source: `${SP} A24, B Q12(c), (d)` }),
  ]);

// ===== c11 · Training vs inference, KV cache =====
C("c11", "Training vs inference, and the KV cache",
  "Training: whole true sequence, teacher forcing, all positions in parallel, weights updated. Inference: one token per step, sequential, weights frozen. KV cache stores each layer's past keys and values; memory = 2 × layers × heads × head_dim × tokens × bytes.",
  [
    S("c11-why", "why", "Fast to train, slow to write",
      st(code("tr", "learning: 5 positions in one pass", 500, 150),
        code("gen", "writing: step 1 → step 2 → step 3 → …", 500, 270, { hidden: true }),
        text("q", "why the difference, and can writing be faster?", 500, 390, { tone: "look", hidden: true })),
      [
        R("In concept 6, learning ran all positions of a sentence in one pass. Yet when the model writes, it plainly works one word at a time.", [appear("gen")]),
        R("Two questions follow. ==Why can learning be parallel but writing cannot?== And since writing is the slow part that users wait for, can we make each writing step cheaper?", [appear("q")]),
      ], { source: `${SP} B Q8` }),
    S("c11-build1", "build", "Learning time vs writing time",
      tb("tvi", { hidden: [...cells("tvi", "training", "generation")], reason: "the next word cannot be used before it is chosen" }),
      [
        R("When learning, the whole true text is known in advance. So ==every position can be fed at once==, and the mask keeps each one honest.", [appear(...rowCells("tvi", "input"), ...rowCells("tvi", "positions"))]),
        R("When writing, word 4 does not exist until it has been picked. ++Word 5 needs word 4 as input, so the steps must wait for each other.++", [mark("reason")]),
        R("Other rows: learning uses big batches (GPT-2: 512) and updates the weights. Writing often serves one user at a time with frozen weights.", [unmark("reason"), appear(...rowCells("tvi", "batch"), ...rowCells("tvi", "weights"), ...rowCells("tvi", "speed-up"))]),
      ], { source: `${GPTPDF} p. 14 (batch 512 in training, 1 in evaluation)` }),
    S("c11-build2", "build", "What step 4 really needs",
      st(chip("t1", "robot", 160, 120), chip("t2", "must", 330, 120), chip("t3", "obey", 500, 120), chip("t4", "orders", 690, 120, { tone: "look" }),
        code("k1", "k, v", 160, 230, { tone: "muted" }), code("k2", "k, v", 330, 230, { tone: "muted" }), code("k3", "k, v", 500, 230, { tone: "muted" }),
        code("k4", "q, k, v", 690, 230, { tone: "look", hidden: true }),
        label("same", "same as last step: stored", 330, 310, { tone: "reason", hidden: true }),
        label("new", "only these are new", 690, 310, { tone: "look", hidden: true })),
      [
        R("At step 4 the new word `orders` arrives. Its query must be matched against the keys of all four words, then it blends their values.", [appear("k4")]),
        R("The keys and values of `robot`, `must` and `obey` are ==exactly the same as in step 3==. Old words are never re-read (concept 2). So keep them, like a shopkeeper who adds one new line to a running bill.", [appear("same")]),
        R("Each step then computes the query, key and value of the new word only. Every layer keeps its own store.", [appear("new")]),
      ], { source: `${GPTPDF} p. 19 ("Every self-attention layer holds on to its respective key and value vectors")` }),
    S("c11-build3", "build", "Count the work saved",
      tb("kvwork", { hidden: [...cells("kvwork", "no cache", "with cache")], reason: "key-value pairs computed at each step" }),
      [
        R("Without the store, step t recomputes keys and values for all t words: 1, 2, 3, 4. Over 4 steps that is 10.", [appear(...cells("kvwork", "no cache").slice(0, 5))]),
        R("With the store, each step computes one new pair: 4 in total.", [appear(...cells("kvwork", "with cache").slice(0, 5))]),
        R("For 1,000 words: 1 + 2 + … + 1,000 = 500,500 against 1,000. ++The saving grows with length.++", [appear(cell("total, 1,000 words", "no cache"), cell("total, 1,000 words", "with cache")), mark(cell("total, 1,000 words", "no cache"))]),
      ], { source: "Notes 07-gpt, KV Cache (cost without a cache grows like n²)" }),
    S("c11-build4", "build", "The memory bill",
      st(code("f", "2 × layers × heads × head size × tokens × bytes", 500, 90),
        code("n", "2 × 32 × 32 × 128 × 2,048 × 2", 500, 200, H),
        code("r", "= 1,073,741,824 bytes ≈ 1 GB", 500, 300, { tone: "look", hidden: true }),
        label("w", "per token: 524,288 bytes ≈ 0.5 MB", 500, 390, { hidden: true }),
        label("why2", "2 = one key AND one value", 500, 470, { tone: "reason", hidden: true })),
      [
        R("The store costs memory. For every token, every layer keeps one key and one value. Each has heads × head size numbers, and each number takes some bytes.", [mark("f")]),
        R("Sample Paper A19: 32 layers, 32 heads, head size 128, 2-byte numbers, 2,048 tokens.", [unmark("f"), appear("n")]),
        R("Multiply: 1,073,741,824 bytes, about ==1 GB== for one sequence. ++The leading 2 counts the key and the value.++", [appear("r", "w", "why2")]),
      ], { source: `${SP} A19` }),
    S("c11-name", "name", "Name it: inference, KV cache",
      st(code("i", "inference: fixed weights, generating", 500, 140, H),
        code("kv", "KV cache: stored past keys and values", 500, 260, H),
        code("t", "trades memory for speed", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Using a trained model with frozen weights to produce output is called **inference**. For GPT, inference means generation, one token per step.", [appear("i")]),
        R("The per-layer store of past keys and values is the **KV cache**. It trades memory for speed. Its size grows in step with the text length and the batch size.", [appear("kv", "t")], YR("purane K, V save karo; sirf naye token ka nikalo.")),
      ], { source: `${GPTPDF} pp. 14, 19` }),
    S("c11-watch", "watchout", "Watch out: three slips in KV questions",
      st(code("w1", "forgot the 2: 0.5 GB  ✗", 500, 130, { tone: "trap" }),
        code("w2", "used 4 bytes (fp32): 2 GB  ✗", 500, 240, { tone: "trap", hidden: true }),
        code("w3", "queries are not cached: used once", 500, 360, { tone: "reason", hidden: true })),
      [
        R("!!Forget the 2 for key and value and you get 0.5 GB!!, a listed wrong option. Using 4 bytes instead of the stated 2 gives 2 GB, another one.", [appear("w2")]),
        R("Also, only keys and values are cached. ==A query is used once==, by its own token at its own step, so storing it would be wasted memory.", [appear("w3")]),
      ], { source: `${SP} A19 options` }),
    S("c11-check", "check", "Check: GPT-2 Small's cache",
      st(code("g", "12 layers · d = 768 · 1,024 tokens · 2 bytes", 500, 260)),
      [R("Here heads × head size = d = 768. Use the formula.")],
      { check: {
        prompt: "GPT-2 Small has 12 layers and d = 768 (heads × head size). For 1,024 tokens stored in 2-byte numbers, how big is the KV cache?",
        options: ["18 MiB", "36 MiB", "72 MiB", "432 MiB"],
        answer: 1,
        why: "2 × 12 × 768 × 1,024 × 2 = 37,748,736 bytes. Dividing by 1,048,576 (one MiB) gives 36 MiB. The 2 at the front is for keys and values; the 2 at the end is bytes per number.",
        wrong: { 0: "18 MiB forgets the 2 for keys and values.", 2: "72 MiB uses 4 bytes per number; the question says 2.", 3: "432 MiB multiplies by 12 heads again. d = 768 already includes all heads." },
      } }),
    S("c11-exam", "exam", "Exam line: training vs inference",
      st(code("e", "train: parallel · generate: sequential + KV cache", 500, 260)),
      [
        R("[[Training is parallel (teacher forcing + causal mask); inference is sequential because token t+1 needs token t; the KV cache avoids recomputing past keys and values.]]"),
        R("For a memory question, write the formula, put in the numbers, and give the answer in bytes and then GB."),
      ], { source: `${SP} A19, B Q8` }),
  ]);

// ===== c12 · Evolution of GPT and in-context learning (video gap: full Build scenes) =====
T("evo", ["year", "size", "new idea"], [
  ["GPT-1", "2018", "117 M", "pre-train on books,\nthen fine-tune per task"],
  ["GPT-2", "2019", "1.5 B", "40 GB web text: tasks\nfrom the prompt alone"],
  ["GPT-3", "2020", "175 B", "learns a task from\nexamples in the prompt"],
  ["ChatGPT", "2022", "GPT-3.5", "human feedback:\nfollows instructions"],
  ["GPT-4", "2023", "not public", "reads text and images,\nstronger reasoning"],
], { corner: "model" });
C("c12", "Evolution of GPT models and in-context learning",
  "GPT-1 (2018, 117 M): pre-train + fine-tune; GPT-2 (2019, 1.5 B): zero-shot from the prompt; GPT-3 (2020, 175 B): few-shot in-context learning, no weight updates; InstructGPT/ChatGPT (2022): SFT + RLHF; GPT-4 (2023): multimodal, size not published.",
  [
    S("c12-why", "why", "Same recipe, five times bigger ideas",
      st(code("r", "decoder-only + next-token prediction", 500, 150),
        text("s", "kept the same from 2018 to 2023", 500, 250, { hidden: true }),
        text("c", "what changed: size, data, and how people used it", 500, 350, { tone: "reason", hidden: true })),
      [
        R("Everything so far is one recipe: a decoder-only stack trained to predict the next token. OpenAI kept this recipe for five years.", [appear("s")]),
        R("What changed was the size, the data, and, surprisingly, ==what the bigger models could suddenly do==. The sample paper asks about one of those abilities, so we walk the line from GPT-1 to GPT-4.", [appear("c")]),
      ], { source: `${SP} A26; videos.json gap "Evolution of GPT models"` }),
    S("c12-build1", "build", "GPT-1 (2018): pre-train, then fine-tune",
      tb("evo", { hidden: [...rowCells("evo", "GPT-2"), ...rowCells("evo", "GPT-3"), ...rowCells("evo", "ChatGPT"), ...rowCells("evo", "GPT-4"), "GPT-2", "GPT-3", "ChatGPT", "GPT-4"], reason: "GPT-1: 12 blocks, d = 768, 512-token context" }),
      [
        R("GPT-1 came in 2018 with 117 million weights: 12 decoder blocks, each vector 768 numbers, a context of 512 tokens. It learned next-token prediction on about 7,000 unpublished books.", [mark(...rowCells("evo", "GPT-1"))]),
        R("Its big idea: ==first pre-train on plain text, then fine-tune a copy for each task== with labelled examples: one copy for classifying, another for question answering. Pre-training made every task need far fewer labels.", [unmark(...rowCells("evo", "GPT-1"))]),
        R("Its limit: ++one new task still meant one new round of training.++", [mark("reason")]),
      ], { source: "Radford et al. 2018 (not in the lecture PDF); Notes 07-gpt, Evolution" }),
    S("c12-build2", "build", "GPT-2 and GPT-3: scale unlocks new uses",
      tb("evo", { hidden: [...rowCells("evo", "GPT-2"), ...rowCells("evo", "GPT-3"), ...rowCells("evo", "ChatGPT"), ...rowCells("evo", "GPT-4"), "GPT-2", "GPT-3", "ChatGPT", "GPT-4"], reason: "1.5 B ÷ 117 M ≈ 13 ×   ·   175 B ÷ 1.5 B ≈ 117 ×" }),
      [
        R("GPT-2 (2019) is your lecture's model: up to 1.5 billion weights, 48 blocks, a 1,024-token context, 40 GB of web text. ==It could do some tasks with no fine-tuning==, just from a prompt ending in \"TL;DR:\" (internet slang for \"too long, didn't read\") to get a summary.", [appear("GPT-2", ...rowCells("evo", "GPT-2"))]),
        R("GPT-3 (2020) jumped to 175 billion: 96 blocks, a 2,048-token context. ++Put a few solved examples in the prompt and it does the task++, with no change to its weights.", [appear("GPT-3", ...rowCells("evo", "GPT-3"))]),
        R("Each jump was huge: about 13 times, then about 117 times more weights.", [mark("reason")]),
      ], { source: `${GPTPDF} pp. 3–4 (GPT-2); Brown et al. 2020 (GPT-3, not in the lecture PDF)` }),
    S("c12-build3", "build", "ChatGPT and GPT-4: following people",
      tb("evo", { hidden: [...rowCells("evo", "ChatGPT"), ...rowCells("evo", "GPT-4"), "ChatGPT", "GPT-4"], reason: "every row is still a decoder-only next-token predictor" }),
      [
        R("GPT-3 continued text, but it did not reliably do what people asked. InstructGPT (2022) fixed that: train on human-written answers, then ==learn from people's ratings of its replies==. ChatGPT (late 2022) used this on the GPT-3.5 models.", [appear("ChatGPT", ...rowCells("evo", "ChatGPT"))]),
        R("GPT-4 (2023) can take images as well as text and reasons better. OpenAI did not publish its size or design.", [appear("GPT-4", ...rowCells("evo", "GPT-4"))]),
        R("++Under all of them sits the same next-token recipe.++", [mark("reason")]),
      ], { source: "Ouyang et al. 2022; OpenAI 2023 (not in the lecture PDF); Notes 07-gpt" }),
    S("c12-build4", "build", "Teaching by examples inside the prompt",
      st(code("i", "Translate English to French:", 500, 70),
        code("e1", "sea otter => loutre de mer", 500, 150, H),
        code("e2", "peppermint => menthe poivrée", 500, 230, H),
        code("e3", "plush giraffe => girafe peluche", 500, 310, H),
        code("q", "cheese =>", 500, 400),
        chip("a", "fromage", 500, 480, { tone: "look", hidden: true }),
        label("n", "0 examples", 850, 400, { tone: "muted" })),
      [
        R("This is GPT-3's own demo. First, give only the instruction and the word to translate. The model must work out the task from the instruction alone.", [mark("i")]),
        R("Now add one solved example above the question.", [unmark("i"), appear("e1"), set("n", "1 example")]),
        R("Or add a few. ==The model reads the pattern and continues it==: `fromage`. No weight changed; the examples live only in the prompt.", [appear("e2", "e3", "a"), set("n", "3 examples")]),
      ], { source: "Brown et al. 2020, Figure 2.1 (GPT-3 paper)" }),
    S("c12-name1", "name", "Name it: RLHF, multimodal",
      st(code("r", "RLHF: learn from human ratings of replies", 500, 200, H),
        code("m", "multimodal: more than one kind of input", 500, 340, H)),
      [
        R("Training a model with people's ratings of its replies is **RLHF**, reinforcement learning from human feedback. Block 09 builds it step by step; for now, remember that ChatGPT added it after training on human-written answers.", [appear("r")]),
        R("A model that takes more than one kind of input, such as text and images, is **multimodal**. GPT-4 is multimodal.", [appear("m")]),
      ], { source: "Notes 07-gpt, Evolution" }),
    S("c12-name2", "name", "Name it: zero-, one-, few-shot, in-context learning",
      st(code("z", "zero-shot: instruction only", 500, 100, H),
        code("o", "one-shot: one example in the prompt", 500, 200, H),
        code("f", "few-shot: a few examples in the prompt", 500, 300, H),
        code("c", "in-context learning: no weight updates", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Doing a task from the instruction alone is **zero-shot**. With one example in the prompt it is **one-shot**; with a few, **few-shot**.", [appear("z", "o", "f")]),
        R("Learning a task from examples inside the prompt, with no change to the weights, is **in-context learning**. GPT-3 made it famous.", [appear("c")], YR("1 = fine-tune, 2 = zero-shot, 3 = few-shot, ChatGPT = RLHF.")),
      ], { source: `Brown et al. 2020; ${SP} A26` }),
    S("c12-watch", "watchout", "Watch out: in-context learning is not fine-tuning",
      st(code("ft", "fine-tuning: weights change, kept", 500, 170),
        code("ic", "in-context: weights fixed, gone after the prompt", 500, 300, { tone: "reason", hidden: true })),
      [
        R("!!Do not call few-shot prompting \"training\".!! Fine-tuning runs gradient steps and changes the weights for good.", [mark("ft")]),
        R("In-context learning changes nothing inside the model. ==The examples work only while they sit in the context window==; start a new prompt and they are gone. That is why it is fast and cheap, but limited by the context length.", [unmark("ft"), appear("ic")]),
      ], { source: `${SP} A26 ("with no gradient updates")` }),
    S("c12-check", "check", "Check: the sample paper's question",
      st(code("g", "a few examples in the prompt, no gradient updates", 500, 260)),
      [R("This is Sample Paper A26. Ask yourself: did any weight change?")],
      { check: {
        prompt: "GPT-3 showed that a large pre-trained model can perform a new task from a few examples written in the prompt, with no gradient updates. This ability is called:",
        options: ["In-context (few-shot) learning", "Reward modelling", "Parameter-efficient fine-tuning with LoRA", "Next sentence prediction"],
        answer: 0,
        why: "The examples sit in the prompt (the context) and the weights never change, so it is in-context learning; with a few examples it is called few-shot. Fine-tuning methods such as LoRA change weights, and reward modelling belongs to RLHF.",
        wrong: { 1: "Reward modelling scores replies for RLHF; it is a training stage, not prompting.", 2: "LoRA trains a few new weights, so it has gradient updates.", 3: "Next sentence prediction is one of BERT's pre-training tasks." },
      } }),
    S("c12-exam", "exam", "Exam line: the GPT line",
      st(code("e", "fine-tune → zero-shot → few-shot → RLHF", 500, 260)),
      [
        R("[[Evolution: GPT-1 pre-train + fine-tune (117 M); GPT-2 zero-shot (1.5 B); GPT-3 in-context few-shot (175 B); ChatGPT adds RLHF; GPT-4 is multimodal.]]"),
        R("Draw it as a table with year, size and one new idea per row. Say that the architecture stayed decoder-only throughout, and that scale is what unlocked each new ability."),
      ], { source: "Notes 07-gpt, Evolution" }),
  ]);

// ===== c13 · GPT vs BERT =====
C("c13", "GPT vs BERT",
  "BERT: encoder-only, bidirectional attention, masked-LM pre-training, best for understanding. GPT: decoder-only, causal attention, next-token pre-training, autoregressive, best for generation; BERT generating left to right would face a train–inference mismatch.",
  [
    S("c13-why", "why", "Same parts, opposite choices",
      st(box("b", "BERT (block 06)", 280, 220, { w: 300 }), box("g", "GPT (this block)", 720, 220, { w: 300 }),
        text("q", "which one for which job, and why?", 500, 380, { tone: "look", hidden: true })),
      [
        R("BERT and GPT both came out in 2018, both from Transformer blocks, both pre-trained on huge piles of plain text. Yet one is used to understand text and the other to write it.", [mark("b", "g")]),
        R("Exams love this comparison. ==The whole difference comes from one choice: may a word look to its right?==", [unmark("b", "g"), appear("q")]),
      ], { source: "Syllabus Unit 6 item 13; Portal Quiz 09 Q1" }),
    S("c13-picture", "picture", "Picture a crossword solver and a storyteller",
      st(code("cw", "c _ t   (letters on both sides)", 300, 200), code("tl", "Once upon a …", 720, 200),
        label("cl", "uses both sides: great at filling a blank", 300, 290, { hidden: true }),
        label("tlb", "only the past: can keep going", 720, 290, { hidden: true })),
      [
        R("A crossword solver sees letters on both sides of a blank, which makes filling it easy. But a crossword solver cannot write a new story.", [appear("cl")]),
        R("A storyteller only has what was already said, yet ==can keep talking forever==. BERT is the solver; GPT is the storyteller.", [appear("tlb")]),
      ], { source: "Analogy from notes 07-gpt, Big picture" }),
    S("c13-build1", "build", "Line them up, row by row",
      tb("vs", { hidden: [...cells("vs", "BERT", "GPT")] }),
      [
        R("Stack: BERT keeps only encoder blocks, GPT only decoder blocks. What each token sees: BERT, left and right; GPT, itself and the left.", [appear(...rowCells("vs", "stack"), ...rowCells("vs", "each token sees"))]),
        R("Pre-training task: BERT fills [MASK] blanks; GPT predicts the next token. So BERT outputs a vector per token, while GPT outputs next-token chances.", [appear(...rowCells("vs", "pre-training task"), ...rowCells("vs", "output"))]),
        R("Only GPT writes one token at a time. ==BERT shines at classifying, tagging names, and pulling an answer out of a passage; GPT at writing, chat and few-shot tasks.==", [appear(...rowCells("vs", "one at a time?"), ...rowCells("vs", "best at"))]),
      ], { source: "Notes 07-gpt, comparison table" }),
    S("c13-build2", "build", "Why BERT is a poor writer",
      st(code("t", "The robot must ___", 500, 120),
        label("g", "GPT trained exactly like this: left side only", 500, 210, { tone: "reason", hidden: true }),
        label("b", "BERT trained with both sides visible", 500, 300, { hidden: true }),
        label("x", "but while writing, the right side does not exist yet", 500, 390, { tone: "trap", hidden: true })),
      [
        R("While writing, the model must choose word 4 having seen only words 1 to 3. GPT learned under exactly that condition, thanks to its mask.", [appear("g")]),
        R("BERT always learned with words on both sides of its blanks. ==At writing time there is no right side.== It would face a situation it never trained for. That is the strongest argument, from your portal quiz.", [appear("b", "x")]),
      ], { source: "Portal Quiz 09 Q1 (3 marks)" }),
    S("c13-name", "name", "Name it: encoder-only, bidirectional, mismatch",
      st(code("e", "encoder-only: BERT", 500, 130, H),
        code("b", "bidirectional: sees left and right", 500, 240, H),
        code("m", "train–inference mismatch: BERT writing", 500, 350, H)),
      [
        R("A model built from the encoder stack alone is **encoder-only**, like BERT. Its attention is **bidirectional**: each token sees both its left and its right.", [appear("e", "b")]),
        R("When a model is used in a setting that differs from how it learned, that is a **train–inference mismatch**. BERT generating left to right is the classic case.", [appear("m")], YR("BERT samajhta hai, GPT likhta hai.")),
      ], { source: "Portal Quiz 09 Q1; Notes 07-gpt" }),
    S("c13-watch", "watchout", "Watch out: \"more context means better at everything\"",
      st(code("w1", "BERT sees more → better at everything  ✗", 500, 160, { tone: "trap" }),
        code("w2", "the right choice depends on the task  ✓", 500, 290, { tone: "reason", hidden: true })),
      [
        R("!!A tempting but wrong claim: BERT uses more context, so it must beat GPT at every task.!! For understanding a finished sentence, seeing both sides does help.", [mark("w1")]),
        R("For writing, the right side does not exist yet, so the extra context is useless and the training does not match the use. ==Pick the design that matches the task.==", [unmark("w1"), appear("w2")]),
      ], { source: "Portal Quiz 09 Q1 (option A and the student's argument)" }),
    S("c13-check", "check", "Check: the assertion and the reason",
      st(code("a", "A: BERT's blank-filling can use right-side words", 500, 200), code("r", "R: no causal mask in BERT's attention", 500, 310)),
      [R("This is Sample Paper A22. Is each true, and does R explain A?")],
      { check: {
        prompt: "Assertion: during masked-LM pre-training, BERT can use words to the right of a masked token to predict it. Reason: BERT's self-attention is bidirectional and is not restricted by a causal mask. Which is correct?",
        options: ["Both are true, and the reason correctly explains the assertion", "Both are true, but the reason does not explain the assertion", "The assertion is true, but the reason is false", "The assertion is false, but the reason is true"],
        answer: 0,
        why: "BERT is encoder-only, and its attention has no causal mask, so every token sees both sides. That is exactly why a masked token can be predicted from the words to its right. GPT's causal mask is what forbids this.",
        wrong: { 1: "The reason is the cause: no mask means the right side is visible.", 2: "The reason is true: BERT's attention is not masked.", 3: "The assertion is true: masked-LM uses both sides of the blank." },
      } }),
    S("c13-exam", "exam", "Exam line: GPT vs BERT",
      st(code("e", "stack · attention · task · output · use", 500, 260)),
      [
        R("[[Compare in a table: stack, attention direction, pre-training task, output, autoregressive or not, and best use.]]"),
        R("Then add one sentence of reasoning: GPT suits generation because its causal mask matches left-to-right writing, while BERT would face a train–inference mismatch. Name one task each: sentiment for BERT, story writing for GPT."),
      ], { source: "Portal Quiz 09 Q1; Syllabus Unit 6 item 13" }),
  ]);

// ===== c14 · The long question, recap and exam card =====
C("c14", "The long question, start to finish",
  "Sample Paper B Q12: softmax at T = 1 and T = 0.5 from printed exponentials, top-p 0.9 in each case (2 tokens, then 1), and when to use greedy, top-k and top-p.",
  [
    S("c14-why", "why", "One question, the whole decoding toolkit",
      st(text("q1", "Logits (3, 1, 0, −1) for tokens A, B, C, D.", 500, 90),
        label("a", "(a) probabilities at T = 1 (e³ = 20.09, e¹ = 2.72, e⁰ = 1, e⁻¹ = 0.37)", 500, 180, H),
        label("b", "(b) at T = 0.5 (e⁶ = 403.4, e² = 7.39, e⁰ = 1, e⁻² = 0.135)", 500, 250, H),
        label("c", "(c) tokens kept by top-p with p = 0.9 in each case", 500, 320, H),
        label("d", "(d) when to prefer greedy, top-k and top-p", 500, 390, H)),
      [
        R("This is Section B Q12 of the sample paper, the long question for this block. It joins softmax, temperature, top-p and the use cases.", [appear("a", "b", "c", "d")]),
        R("We go in three rounds. First, part (a) and its top-p fully worked. Then part (b) with blanks for you to fill. Then a fresh question with only prompts. ++Keep paper and a calculator ready.++"),
      ], { source: `${SP} B Q12` }),
    S("c14-build1", "build", "Round 1: fully worked, T = 1",
      tb("q12a", { hidden: [...cells("q12a", "e^z (given)", "p = e^z ÷ 24.18", "running total"), ...rowCells("q12a", "sum"), "sum"], reason: "(a) T = 1: the logits stay as they are" }),
      [
        R("At T = 1 the logits stay as they are. Copy the printed exponentials: 20.09, 2.72, 1 and 0.37.", [appear(...cells("q12a", "e^z (given)"))]),
        R("Add: 20.09 + 2.72 + 1 + 0.37 = 24.18. Divide each by 24.18: A 0.831, B 0.112, C 0.041, D 0.015.", [appear("sum", ...rowCells("q12a", "sum")), appear(...cells("q12a", "p = e^z ÷ 24.18"))]),
        R("Part (c) at T = 1: running total 0.831, below 0.9; add B, 0.943, which reaches 0.9. ==Keep A and B.==", [appear(...cells("q12a", "running total")), mark(cell("B", "running total"))]),
        R("Renormalise over 0.943: A = 0.831 ÷ 0.943 = 0.881 and B = 0.119. That completes (a) and (c) for T = 1.", [unmark(cell("B", "running total")), set("reason", "top-p 0.9 at T = 1: A 0.881, B 0.119")]),
      ], { source: `${SP} B Q12(a), (c); Notes 07-gpt, Example 2` }),
    S("c14-build2", "build", "Round 2: T = 0.5, with blanks",
      tb("q12b", { hidden: [...cells("q12b", "z ÷ 0.5", "e^(z/T) (given)", "p = e ÷ 411.92", "running total"), ...rowCells("q12b", "sum"), "sum"], reason: "(b) T = 0.5" }),
      [
        R("Part (b). ==Write z ÷ 0.5 for all four tokens== on paper, then continue."),
        R("6, 2, 0 and −2. Now copy the printed exponentials and add them.", [appear(...cells("q12b", "z ÷ 0.5"))]),
        R("403.4 + 7.39 + 1 + 0.135 = 411.92. Now divide each by the sum.", [appear(...cells("q12b", "e^(z/T) (given)"), "sum", cell("sum", "e^(z/T) (given)"))]),
        R("A 0.979, B 0.018, C 0.002, D 0.0003. Now part (c): which tokens does top-p 0.9 keep?", [appear(...cells("q12b", "p = e ÷ 411.92"), cell("sum", "p = e ÷ 411.92"))]),
        R("A alone gives 0.979, already past 0.9. ++Only A is kept, so at T = 0.5 top-p acts like greedy.++ Lower temperature, fewer tokens kept.", [appear(...cells("q12b", "running total")), mark(cell("A", "running total"))]),
      ], { source: `${SP} B Q12(b), (c)` }),
    S("c14-build3", "build", "Round 3: your turn, with prompts only",
      tb("fresh", { hidden: [...cells("fresh", "T = 1: e^z", "T = 1: p", "T = 2: e^(z/2)", "T = 2: p"), ...rowCells("fresh", "sum"), "sum"], reason: "logits (1, 0, −1, −2) · top-p with p = 0.8" }),
      [
        R("A fresh question: logits (1, 0, −1, −2), top-p with p = 0.8. ==Do T = 1 first: the exponentials and their sum.==", [mark("reason")]),
        R("2.718, 1, 0.368, 0.135; sum 4.221. Now the probabilities.", [unmark("reason"), appear(...cells("fresh", "T = 1: e^z"), "sum", cell("sum", "T = 1: e^z"))]),
        R("0.644, 0.237, 0.087, 0.032. Top-p: 0.644, then 0.881, so keep w1 and w2. Now T = 2: halve the logits and take exponentials.", [appear(...cells("fresh", "T = 1: p"))]),
        R("1.649, 1, 0.607, 0.368; sum 3.623. Now the probabilities and top-p.", [appear(...cells("fresh", "T = 2: e^(z/2)"), cell("sum", "T = 2: e^(z/2)"))]),
        R("0.455, 0.276, 0.167, 0.102. Running total 0.455, 0.731, 0.898: three words kept. Higher T, more words kept. If yours match, you can do B Q12.", [appear(...cells("fresh", "T = 2: p"))]),
      ], { source: "New example" }),
    S("c14-build4", "build", "Part (d) in words",
      st(label("g", "greedy", 110, 130, { tone: "look" }), text("g1", "one right answer: maths, code, extraction", 560, 130),
        label("k", "top-k", 110, 250, { tone: "look" }), text("k1", "fixed variety; simple, but k ignores confidence", 560, 250, H),
        label("p", "top-p", 110, 370, { tone: "look" }), text("p1", "open-ended chat and stories; set size adapts", 560, 370, H),
        text("x", "here: 2 tokens kept at T = 1, only 1 at T = 0.5", 560, 470, { tone: "reason", hidden: true })),
      [
        R("Part (d) wants one line per strategy, with a reason. Greedy: when there is one right answer, such as maths, code or pulling out facts. It is repeatable, but it can loop.", [mark("g1")]),
        R("Top-k: when you want some variety with a simple cut. Its weakness is that k stays fixed whether the model is sure or not.", [unmark("g1"), appear("k1")]),
        R("Top-p: for open-ended chat and stories, because the kept set adapts. ==Quote your own numbers as evidence==: 2 tokens at T = 1, 1 at T = 0.5.", [appear("p1", "x")]),
      ], { source: `${SP} B Q12(d); Notes 07-gpt, When to use which` }),
    S("c14-name", "name", "Name it: the answer layout",
      st(code("s1", "1. divide logits by T (write z/T)", 500, 70), code("s2", "2. e^(z/T) for each token (given values)", 500, 150),
        code("s3", "3. the sum", 500, 230), code("s4", "4. p = e ÷ sum, check they add to ≈ 1", 500, 310),
        code("s5", "5. top-p: running total, stop at ≥ p", 500, 390), code("s6", "6. renormalise kept; say how many", 500, 470)),
      [
        R("Here is the layout that earns every step mark in a decoding numerical. It is the same six lines every time; only the numbers change.", [trace("s1", "s2", "s3", "s4", "s5", "s6")]),
        R("For top-k, replace line 5 with \"keep the k largest\". End every part with one comparing sentence: sharper or flatter, and how many tokens were kept.", [mark("s5")], YR("har step likho: marks working ke milte hain.")),
      ], { source: "Notes 07-gpt, Exam recipes A–C" }),
    S("c14-check", "check", "Check: two tokens, low temperature",
      st(code("g", "logits (2, 0) · T = 0.5 · e⁴ = 54.598", 500, 260)),
      [R("Divide by T first, then exp, add, divide.")],
      { check: {
        prompt: "Two tokens have logits (2, 0). At T = 0.5, what is the probability of the first token?",
        options: ["0.982", "0.881", "0.731", "0.5"],
        answer: 0,
        why: "Divide by 0.5: (4, 0). e⁴ = 54.598 and e⁰ = 1, sum 55.598. So p = 54.598 ÷ 55.598 = 0.982. At T = 1 it would be 0.881 and at T = 2 it would be 0.731: lower T, sharper.",
        wrong: { 1: "0.881 is the T = 1 answer. Dividing by 0.5 doubles the logits first.", 2: "0.731 is the T = 2 answer: that halves the logits, flattening the result.", 3: "0.5 would need equal logits. The gap of 2 becomes a gap of 4." },
      } }),
    S("c14-recap1", "recap", "Recap: how GPT works",
      st(code("r1", "decoder-only: masked self-attn → feed-forward", 500, 90), code("r2", "input = token emb + position emb", 500, 180),
        code("r3", "mask: −∞ above the diagonal, before softmax", 500, 270), code("r4", "loss = −ln p(correct) · PPL = e^mean loss", 500, 360), code("r5", "train parallel · generate one by one + KV cache", 500, 450)),
      [R("GPT is a decoder-only language model. Its input is a token embedding plus a position embedding. Each block runs masked self-attention, with −∞ above the diagonal before softmax, then feed-forward. The top gives logits over the vocabulary. Training is parallel with teacher forcing and minimises cross-entropy; perplexity is e to the mean loss. Generation is autoregressive, one token per step, sped up by the KV cache.")]),
    S("c14-recap2", "recap", "Recap: choosing words, and the GPT line",
      st(code("r1", "greedy = argmax · beam = B best paths", 500, 90), code("r2", "temperature: z ÷ T; low T sharper", 500, 180),
        code("r3", "top-k: keep k · top-p: total ≥ p · renormalise", 500, 270), code("r4", "GPT-1 → 2 → 3 → ChatGPT → 4", 500, 360), code("r5", "BERT understands · GPT writes", 500, 450)),
      [R("A decoding strategy turns probabilities into one token. Greedy takes the top; beam search keeps the B best paths. Temperature divides logits by T: low T is sharper, high T flatter. Top-k keeps k tokens and top-p the smallest set reaching p; always renormalise. GPT-1 fine-tuned, GPT-2 went zero-shot, GPT-3 brought few-shot in-context learning, ChatGPT added RLHF, GPT-4 is multimodal. BERT is encoder-only and bidirectional; GPT is the writer.")]),
    S("c14-exam", "exam", "Exam card: the numbers to know",
      st(code("a", "B12: T = 1 → 0.831, 0.112, 0.041, 0.015", 500, 90), code("b", "top-p 0.9: {A, B} → 0.881, 0.119", 500, 180, H),
        code("c", "T = 0.5 → 0.979 … → keeps A only", 500, 270, H), code("d", "A19 1 GB · A23 PPL 2 · A24 [0.571 0.429 0 0]", 500, 380, H),
        code("e", "Contest Q6 [1.762, 2.000] · loss 0.842 → 2.32", 500, 470, H)),
      [
        R("[[B Q12: at T = 1 the probabilities are 0.831, 0.112, 0.041, 0.015, and top-p 0.9 keeps A and B.]]"),
        R("[[At T = 0.5, A has 0.979, so top-p keeps A alone.]] Rebuild both tables from a blank page once before the exam.", [appear("b", "c")]),
        R("[[Sample paper MCQs: A19 1 GB, A23 perplexity 2, A24 0.571 and 0.429; Contest 2 Q6 gives 1.762 and 2.000.]] If you can redo these, this block is safe.", [appear("d", "e")]),
      ], { source: "Notes 07-gpt, One-day revision" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // prior blocks (reminded in plain words at first use, exempt from the Name-it rule)
  "token": "A piece of text the model works with: a word, part of a word or a symbol (block 01).",
  "BPE": "Byte-pair encoding: cuts text into frequent pieces, often parts of words (block 01).",
  "embedding": "A list of numbers (a vector) that stands for a token (block 02).",
  "vector": "An ordered list of numbers, such as [0.2, 0.0, 0.3, 0.4].",
  "attention": "Mixing information from other positions, weighted by how relevant each one is (block 04).",
  "self-attention": "Attention where every token's query is matched against the keys of the same sequence (block 05).",
  "query": "Q: what a position is looking for in self-attention (block 05).",
  "key": "K: what a position offers to be matched against queries (block 05).",
  "value": "V: the information a position hands over once the weights are known (block 05).",
  "Transformer": "The architecture of blocks 05–07: attention and feed-forward layers, stacked, with no recurrence.",
  "encoder": "The Transformer half that reads the whole input (block 05).",
  "decoder": "The Transformer half that writes output one token at a time (block 05).",
  "cross-attention": "Decoder attention whose keys and values come from the encoder's output (block 05).",
  "feed-forward network": "A small two-layer network applied to each token's vector on its own (block 05).",
  "layer normalisation": "Rescaling each vector to a standard spread, used with a residual shortcut around every layer (block 05).",
  "BERT": "An encoder-only Transformer pre-trained by filling [MASK] blanks (block 06).",
  "fine-tuning": "Further training of a pre-trained model on labelled examples for one task; the weights change (blocks 06, 08).",
  "GPT": "Generative Pre-trained Transformer: a decoder-only language model from OpenAI.",
  // this block
  "language model": "A model that reads part of a text and gives a probability for every possible next token.",
  "vocabulary": "All the tokens a model knows. GPT-2: 50,257.",
  "logit": "A raw score for one vocabulary token, before softmax. Any real number.",
  "softmax": "pᵢ = e^(zᵢ) / Σⱼ e^(zⱼ): exponentiate, add up, divide. Gives positive numbers that sum to 1.",
  "prompt": "The text given to the model to start from.",
  "autoregressive": "Generating by appending each output token to the input and predicting again.",
  "chain rule": "P(x₁ … xₙ) = P(x₁) · P(x₂ | x₁) · … · P(xₙ | x₁ … xₙ₋₁): a sequence's probability as a product of next-token probabilities.",
  "context window": "The most tokens the model can see at once. GPT-2: 1,024; GPT-3: 2,048.",
  "decoder-only": "A Transformer made of the decoder stack alone, with no encoder and no cross-attention. GPT is decoder-only.",
  "masked self-attention": "Self-attention in which each token may use only itself and earlier tokens (the causal mask).",
  "model dimension": "d: the length of each token's vector inside the model. GPT-2 Small: 768.",
  "token embedding": "A token's learned row in the token table (vocabulary × d).",
  "position embedding": "A position's learned row in the position table (context length × d). GPT-2 learns one per position.",
  "weight tying": "Reusing the token-embedding matrix at the output to score every vocabulary token.",
  "causal mask": "A matrix with 0 on and below the diagonal and −∞ above it, added to the attention scores before softmax so future tokens get weight 0.",
  "cross-entropy loss": "−ln p(correct token): small when the model gave the true token a high probability.",
  "language-modelling objective": "L = − Σₜ ln P(xₜ | x₁ … xₜ₋₁): make every true next token as likely as possible.",
  "teacher forcing": "Feeding the true previous tokens during training, not the model's own guesses.",
  "self-supervised learning": "Learning from labels taken from the data itself, such as the next word of a text.",
  "perplexity": "e^(average cross-entropy): how many tokens the model was effectively choosing between. Lower is better.",
  "decoding strategy": "The rule that turns next-token probabilities into the token actually written.",
  "greedy decoding": "Always writing the most probable token (argmax). Deterministic; can repeat itself.",
  "beam search": "Keeping the B most probable partial sequences at each step and comparing their total probabilities.",
  "beam width": "B, the number of partial sequences beam search keeps. Width 1 is greedy.",
  "sampling": "Choosing the next token at random, in proportion to its probability.",
  "temperature": "T: logits are divided by T before softmax. T < 1 sharper, T > 1 flatter; T → 0 greedy, T → ∞ uniform.",
  "top-k sampling": "Keep the k most probable tokens, renormalise, then sample. GPT-2 used k = 40.",
  "top-p sampling": "Nucleus sampling: keep the smallest set of top tokens whose total probability reaches p, renormalise, then sample.",
  "renormalise": "Divide the kept probabilities by their sum so they add up to 1 again.",
  "inference": "Using a trained model with frozen weights to produce output; for GPT, generation.",
  "KV cache": "Each layer's stored keys and values of past tokens, so a generation step computes them only for the new token. Memory = 2 × layers × heads × head size × tokens × bytes.",
  "RLHF": "Reinforcement learning from human feedback: improving a model with people's ratings of its replies (block 09).",
  "multimodal": "Taking more than one kind of input, such as text and images. GPT-4 is multimodal.",
  "zero-shot": "Doing a task from the instruction alone, with no examples.",
  "one-shot": "Doing a task from one example written in the prompt.",
  "few-shot": "Doing a task from a few examples written in the prompt.",
  "in-context learning": "Learning a task from examples inside the prompt, with no weight updates.",
  "encoder-only": "A Transformer made of the encoder stack alone, such as BERT.",
  "bidirectional": "Attention in which every token sees both its left and its right.",
  "train–inference mismatch": "Using a model in a setting that differs from how it was trained, such as BERT writing left to right.",
};

const walk = { version: 2, title: "GPT: decoder-only language models", glossary, concepts, data: { tables } };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
writeFileSync(join(here, "gap-map.json"), JSON.stringify({ "Evolution of GPT models": "c12" }, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
