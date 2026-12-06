// Generates walk.json for NLP block 08, GPT fine-tuning: SFT, LoRA and QLoRA (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/nlp/walk-brief.md).
// Edit this file, then run:  node lessons/nlp-08-finetuning/build_walk.mjs
// and check with:            node lessons/nlp-08-finetuning/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Sizes used by the overlap check live in verify_walk.mjs (sizeOf, = web/lib/walk/model.ts elSize).
// No film and no lesson.js for NLP, so scenes carry no legacyStep.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), char = E("char");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tbl = (ref, o = {}) => ({ kind: "table", ref, ...o });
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
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const NOTES = "LLM Lecture Notes";
const SP = "Sample Paper";

// cells of a table, for hidden lists: cells(["A","B"], ["x","y"]) -> ["A:x","A:y","B:x","B:y"]
const cells = (heads, cols) => heads.flatMap((h) => cols.map((c) => `${h}:${c}`));
const row = (h, cols) => cols.map((c) => `${h}:${c}`);

// ---------- data tables ----------
const tables = {};

// =====================================================================
// c01 · Pre-training vs fine-tuning
// =====================================================================
const C01 = ["stage 1", "stage 2"];
tables.stages = {
  corner: "", cols: C01,
  rows: [
    { head: "data", cells: ["huge raw text (40 GB)", "a few thousand examples"] },
    { head: "labels", cells: ["none: next token", "an ideal answer each"] },
    { head: "starts from", cells: ["random weights", "stage 1's weights"] },
    { head: "cost", cells: ["weeks, many GPUs", "low to moderate"] },
    { head: "learns", cells: ["grammar, facts", "format, task, style"] },
  ],
};
const C01H = ["data", "labels", "starts from", "cost", "learns"];
C("c01", "Pre-training vs fine-tuning",
  "Pre-training learns general language from huge raw text; fine-tuning continues from those weights on a small curated dataset to adapt behaviour, task, domain or style.",
  [
    S("c01-why", "why", "A model that knows language, not your job",
      st(box("gpt", "GPT from block 07", 500, 90, { w: 360 }),
        label("gl", "guessed the next token over billions of sentences", 500, 160),
        chip("w1", "our report format", 180, 300, H), chip("w2", "medical words", 500, 300, H), chip("w3", "a calm tone", 810, 300, H),
        label("no", "nobody taught it these", 500, 380, { tone: "trap", hidden: true }),
        label("zero", "train a new model for every job? weeks of GPUs", 500, 480, { tone: "muted", hidden: true })),
      [
        R("In block 07, GPT learned by guessing the next token over a huge pile of text. It now writes fluent English and knows many facts.", [mark("gpt")]),
        R("But a hospital wants answers in its own report format, with correct medical words, in a calm tone. !!Nothing in that pile taught this exact job.!!", [unmark("gpt"), appear("w1", "w2", "w3", "no")]),
        R("Building a new model from zero for every job would cost weeks on many GPUs. ++We want to reuse what the model already knows++ and only teach the job.", [appear("zero")]),
      ], { source: `${NOTES} p. 2 §1.1` }),
    S("c01-picture", "picture", "Picture a doctor's degree, then a short course",
      st(box("mbbs", "MBBS: 5 years, all of medicine", 500, 120, { w: 520 }),
        box("spec", "short course: skin specialist", 500, 330, { w: 520, hidden: true }),
        label("keep", "keeps everything from the degree", 500, 420, { tone: "reason", hidden: true })),
      [
        R("A doctor first studies medicine broadly for years: the body, diseases, medicines. That general knowledge is slow and costly to build.", [mark("mbbs")]),
        R("Then the same doctor takes a short course and becomes, say, a skin specialist. ++They keep everything from the degree++ and add one new skill on top. Nobody repeats the five years.",
          [unmark("mbbs"), appear("spec", "keep"), arrow("mbbs", "spec")], "Pehle bhasha seekho, phir kaam seekho."),
      ], { source: "Analogy from the block 08 notes, Big picture" }),
    S("c01-build", "build", "Two stages of training, side by side",
      tbl("stages", { hidden: cells(C01H, C01) }),
      [
        R("Stage 1 reads a huge pile of raw text, about 40 GB for GPT-2. The next token is the only label.", [appear("data:stage 1", "labels:stage 1")]),
        R("It starts from random weights, so it takes weeks on many GPUs. What it learns is general: grammar, facts, patterns.", [appear("starts from:stage 1", "cost:stage 1", "learns:stage 1")]),
        R("Stage 2 uses a small, hand-picked set of examples, often just thousands, each with an ideal answer.", [appear("data:stage 2", "labels:stage 2")]),
        R("It starts from ==stage 1's weights==, which already hold the language. ++So it needs far less data and far fewer steps.++", [appear("starts from:stage 2", "cost:stage 2"), mark("starts from:stage 2")]),
        R("What changes is behaviour: format, task, special words, style.", [unmark("starts from:stage 2"), appear("learns:stage 2")]),
      ], { source: `${NOTES} p. 2 §1.1; 40 GB WebText from the GPT lecture` }),
    S("c01-name", "name", "Name it: pre-training, base model, fine-tuning",
      st(code("pt", "stage 1 = pre-training", 500, 110, H), code("bm", "result = base model", 500, 210, H),
        code("ft", "stage 2 = fine-tuning", 500, 330, H), label("cd", "on a small curated dataset", 500, 400, H),
        label("goal", "adapts behaviour · task · domain · style", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Stage 1 is **pre-training**: learning general language from a giant unlabelled pile of text by predicting the next token. Its result is the **base model**.", [appear("pt", "bm")]),
        R("Stage 2 is **fine-tuning**: continuing training from the base model's weights on a small **curated dataset**, which means examples chosen and cleaned by people.", [appear("ft", "cd")]),
        R("Its purpose, in your teacher's words: ++adapt behaviour, task, domain or style++.", [appear("goal")]),
      ], { source: `${NOTES} p. 2` }),
    S("c01-check", "check", "Check: why the second stage is cheap",
      st(code("a", "stage 1 → base model → stage 2", 500, 250)),
      [R("A checkpoint question from your teacher's notes. Pick the answer a marker would accept.")],
      {
        check: {
          prompt: "Why is fine-tuning much cheaper than pre-training a model from scratch?",
          options: [
            "It starts from weights that already encode language, so it needs far less data and far fewer training steps",
            "It uses a smaller vocabulary, so every training step multiplies much smaller matrices",
            "It skips the loss function and copies the ideal answers straight into the weights",
            "It runs on raw web text, which is cheaper to collect than labelled examples",
          ],
          answer: 0,
          why: "Fine-tuning continues from the base model's weights, which already hold grammar, facts and general patterns. Only the new behaviour has to be learned, so a few thousand curated examples and a short run are enough. Pre-training starts from random weights and needs a huge corpus and weeks of compute.",
          wrong: {
            1: "The vocabulary and the matrices are the same model's; nothing gets smaller.",
            2: "Fine-tuning still trains with a loss; it does not copy answers into weights.",
            3: "Raw web text is pre-training's data. Fine-tuning uses a small curated set.",
          },
        },
        source: `${NOTES} p. 4, checkpoint 1`,
      }),
    S("c01-exam", "exam", "Exam line: define both stages",
      st(code("a", "pre-training: random → base model", 500, 200), code("b", "fine-tuning: base → adapted model", 500, 290)),
      [
        R("[[Pre-training learns general language from huge raw text by next-token prediction; fine-tuning continues from those weights on a small curated dataset to adapt behaviour, task, domain or style.]]"),
        R("For 'why is it cheaper?', write: it starts from weights that already encode language, so it needs far less data and fewer steps. Later in this block you add a third reason: only a tiny add-on may be trained."),
      ], { source: `${NOTES} pp. 2, 4` }),
  ]);

// =====================================================================
// c02 · Supervised fine-tuning
// =====================================================================
tables.sftloss = {
  corner: "step", cols: ["prefix given", "next", "p", "−ln p"],
  rows: [
    { head: "1", cells: ["A tree can", "overfit", "0.20", "1.609"] },
    { head: "2", cells: ["A tree can overfit", "when", "0.80", "0.223"] },
    { head: "3", cells: ["A tree can overfit when", "it", "0.50", "0.693"] },
    { head: "mean", cells: ["", "", "", "0.842"] },
  ],
};
const SFTC = ["prefix given", "next", "p", "−ln p"];
C("c02", "Supervised fine-tuning (SFT)",
  "SFT trains on (prompt, ideal answer) pairs with L_SFT = − Σₜ log P_θ(yₜ | x, y<t); for answer-only SFT the prompt tokens are masked out of the loss.",
  [
    S("c02-why", "why", "How do we show the model the job?",
      st(code("p", "Explain overfitting in one paragraph.", 500, 110),
        label("bad", "base model: “Explain underfitting in one paragraph. Explain…”", 500, 190, { tone: "trap", hidden: true }),
        box("ex", "prompt + ideal answer, written by an expert", 500, 360, { hidden: true }),
        label("pr", "train it to produce that answer", 500, 440, { tone: "reason", hidden: true })),
      [
        R("A base model only knows what usually comes next in text. Ask it 'Explain overfitting in one paragraph.' It may !!continue with more questions!! like it, because lists of questions are common on the web.", [appear("bad")]),
        R("To teach the job we need examples: a prompt plus the ideal answer an expert would write. Then we train the model to produce exactly that answer. ++It is like practising with model answers.++", [appear("ex", "pr"), arrow("ex", "pr")]),
      ], { source: `${NOTES} p. 2 §1.2` }),
    S("c02-build1", "build", "One training record",
      st(text("o", "{", 120, 80),
        text("f1", "\"instruction\": \"Explain overfitting in one paragraph.\",", 500, 150),
        text("f2", "\"input\": \"\",", 500, 230),
        text("f3", "\"output\": \"Overfitting occurs when a model learns ...\"", 500, 310),
        text("c", "}", 120, 380),
        label("l1", "the task, in words", 500, 450, { tone: "look", hidden: true }),
        label("l2", "extra context (empty here)", 500, 450, { tone: "look", hidden: true }),
        label("l3", "the ideal answer the model must learn", 500, 450, { tone: "look", hidden: true })),
      [
        R("This is a training record from your teacher's notes. It has three fields. ==instruction== says the task in words: explain overfitting.", [mark("f1"), appear("l1")]),
        R("input gives optional extra context, such as a paragraph to summarise. Here it is empty.", [unmark("f1"), hide("l1"), mark("f2"), appear("l2")]),
        R("output is the ideal answer, written by an expert. The model sees the instruction and input as its prompt, and ++the output is what it must learn to write++.", [unmark("f2"), hide("l2"), mark("f3"), appear("l3")]),
      ], { source: `${NOTES} p. 2 §1.2 (the instructor's record)` }),
    S("c02-build2", "build", "Grade only the answer tokens",
      st(label("pl", "prompt", 70, 130), chip("p1", "Explain", 230, 130), chip("p2", "overfitting", 490, 130), chip("p3", "…", 690, 130),
        label("al", "answer", 70, 300), chip("a1", "A", 180, 300), chip("a2", "tree", 290, 300), chip("a3", "can", 410, 300),
        chip("a4", "overfit", 560, 300), chip("a5", "when", 720, 300), chip("a6", "it", 840, 300),
        label("pg", "no grade: these labels are switched off", 450, 200, { tone: "muted", hidden: true }),
        label("ag", "graded: −ln (probability of the right token)", 500, 380, { tone: "look", hidden: true }),
        label("tf", "each step sees the correct earlier answer tokens", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Prompt and answer are joined into one token sequence and passed through GPT, as in block 07.", [mark("p1", "p2", "a1", "a2")]),
        R("Each position has a label: the token the model should predict there. The prompt's labels are switched off, so the model is never scored for repeating the question.", [unmark("p1", "p2", "a1", "a2"), tone("muted", "p1", "p2", "p3"), appear("pg")]),
        R("Each answer token is graded with block 07's loss: −ln of the probability the model gave the right token.", [tone("look", "a1", "a2", "a3", "a4", "a5", "a6"), appear("ag")]),
        R("At every step the model gets the correct earlier answer tokens, even if it guessed differently. ++So one mistake cannot snowball++ during training.", [appear("tf")]),
      ], { source: `${NOTES} p. 2 §1.2` }),
    S("c02-build3", "build", "Work out the loss, token by token",
      tbl("sftloss", { hidden: [...cells(["1", "2", "3", "mean"], SFTC), "mean"], reason: "loss = −ln p" }),
      [
        R("Your teacher's example. The answer is 'A tree can overfit when it'. Given 'A tree can', the model gave 'overfit' probability 0.20.", [appear(...row("1", ["prefix given", "next", "p"]))]),
        R("Loss = −ln 0.20 = 1.609. Low probability on the right token means a big loss.", [appear("1:−ln p"), mark("1:−ln p")]),
        R("Next, given 'A tree can overfit', it gave 'when' 0.80: loss −ln 0.80 = 0.223. Fairly sure and right means a small loss.", [unmark("1:−ln p"), appear(...row("2", SFTC))]),
        R("Then 'it' with 0.50: loss 0.693.", [appear(...row("3", SFTC))]),
        R("Mean loss = (1.609 + 0.223 + 0.693) ÷ 3 = 0.842 nats. Training nudges the weights to make this smaller over many records.", [appear("mean", "mean:−ln p"), set("reason", "mean = (1.609 + 0.223 + 0.693) ÷ 3"), mark("mean:−ln p")]),
      ], { source: `${NOTES} p. 2, worked example: token-level loss` }),
    S("c02-name", "name", "Name it: SFT, teacher forcing, loss masking",
      st(code("f", "L_SFT(θ) = − Σₜ log P_θ(yₜ | x, y<t)", 500, 80, H),
        label("x", "x = the prompt", 260, 170, H), label("yt", "yₜ = answer token at position t", 700, 170, H),
        label("yl", "y<t = the earlier answer tokens", 260, 240, H), label("th", "θ = the model's weights", 700, 240, H),
        code("tf", "correct prefix given = teacher forcing", 500, 360, H),
        code("lm", "prompt labels off = loss masking", 500, 450, H)),
      [
        R("Training on (prompt, ideal answer) pairs with the next-token loss is **SFT**, supervised fine-tuning. Its formula: add up −log of the probability of each correct answer token.", [appear("f")]),
        R("Read the parts: x is the prompt, yₜ the answer token at position t, y<t the answer tokens before it, θ the weights. The loss is small when the right tokens get high probability.", [appear("x", "yt", "yl", "th")]),
        R("Handing over the correct earlier tokens is **teacher forcing**. Switching off the prompt's labels is **loss masking**; with it, we call this answer-only SFT.", [appear("tf", "lm")]),
      ], { source: `${NOTES} p. 2 §1.2` }),
    S("c02-watch", "watchout", "Watch out: clean data beats more data",
      st(chip("d1", "duplicates", 200, 110), chip("d2", "wrong answers", 500, 110), chip("d3", "private data", 800, 110),
        chip("d4", "test questions copied into training", 500, 220),
        label("bad", "remove all four", 500, 290, { tone: "trap", hidden: true }),
        chip("k1", "train", 250, 420, H), chip("k2", "validation", 500, 420, H), chip("k3", "test (kept aside)", 780, 420, H),
        label("ok", "tune on validation, never on test", 500, 500, { tone: "reason", hidden: true })),
      [
        R("SFT copies whatever the curated dataset shows. Duplicates over-teach one example, wrong answers teach mistakes, and private data can leak out later.", [mark("d1", "d2", "d3")]),
        R("Worst: !!test questions copied into training!!. The test score then looks great but means nothing. This is called data leakage.", [unmark("d1", "d2", "d3"), mark("d4"), appear("bad")]),
        R("So split the data: train, validation and a held-out test set kept aside. Include edge cases, not only easy examples, and do not tune again and again against the test set.", [unmark("d4"), appear("k1", "k2", "k3", "ok")], "Data saaf, toh model saaf."),
      ], { source: `${NOTES} p. 2, Dataset quality` }),
    S("c02-check", "check", "Check: which tokens are graded?",
      st(code("f", "L_SFT(θ) = − Σₜ log P_θ(yₜ | x, y<t)", 500, 250)),
      [R("Look at what the sum runs over, and what loss masking switches off.")],
      {
        check: {
          prompt: "In answer-only SFT, which tokens contribute to the loss?",
          options: [
            "Only the answer tokens yₜ; the prompt positions are masked out",
            "Only the prompt tokens x, because they come first",
            "Every token, prompt and answer alike, with equal weight",
            "Only the last answer token, which completes the reply",
          ],
          answer: 0,
          why: "The sum in L_SFT runs over the answer tokens yₜ, each predicted from the prompt x and the earlier answer tokens y<t (teacher forcing). The prompt is context, not a target, so its labels are masked. Grading the prompt is one of the common mistakes your teacher lists.",
          wrong: {
            1: "The prompt is the condition x, not the target. Grading it teaches the model to repeat questions.",
            2: "That is the mistake 'loss on prompt tokens when answer-only SFT was intended'.",
            3: "Every answer token is graded, not just the last: the sum runs over all t.",
          },
        },
        source: `${NOTES} pp. 2, 4 (common mistakes)`,
      }),
    S("c02-exam", "exam", "Exam line: write the SFT objective",
      st(code("f", "L_SFT(θ) = − Σₜ log P_θ(yₜ | x, y<t)", 500, 200), label("m", "mean of 1.609, 0.223, 0.693 = 0.842 nats", 500, 290)),
      [
        R("[[Write L_SFT(θ) = − Σₜ log P_θ(yₜ | x, y<t), define x, yₜ, y<t and θ, and say that prompt tokens are masked for answer-only SFT.]] That is the checkpoint 'write the SFT objective and explain its terms'."),
        R("If a numerical asks for the loss, work it like the table: −ln of each probability, then the mean."),
      ], { source: `${NOTES} p. 4, checkpoint 2` }),
  ]);

// =====================================================================
// c03 · Instruction tuning
// =====================================================================
C("c03", "Instruction tuning",
  "Instruction tuning is SFT on many different tasks written as (instruction, response) pairs, so the model learns to follow instructions in general.",
  [
    S("c03-why", "why", "A model that keeps talking instead of doing",
      st(code("in", "Summarise this paragraph: Sales rose…", 500, 120),
        label("out", "model: “Summarise this paragraph: Costs fell…”", 500, 210, { tone: "trap", hidden: true }),
        label("why", "on the web, such requests are often followed by more requests", 500, 290, { tone: "muted", hidden: true }),
        box("hab", "knows how to summarise, lacks the habit", 500, 430, { tone: "look", hidden: true })),
      [
        R("Give a base model: 'Summarise this paragraph: Sales rose…'. Often it does not summarise. It !!continues the text!!, perhaps writing another similar request.", [appear("out")]),
        R("Why? On the web, a line like that is often followed by more lines like it. The model has the knowledge to summarise, but not the habit of ++treating your text as an order to carry out++.", [appear("why", "hab")]),
      ], { source: `${SP} Section A Q29 (the scenario)` }),
    S("c03-build", "build", "Many tasks, one habit",
      st(code("e1", "Summarise: … → a short summary", 500, 60, H),
        code("e2", "Translate to Hindi: … → Hindi text", 500, 130, H),
        code("e3", "List 3 causes of … → three bullets", 500, 200, H),
        code("e4", "Is this review positive? → positive", 500, 270, H),
        box("sft", "SFT on all of them", 500, 370, H),
        code("new", "Write a haiku about rain → a haiku", 500, 470, H),
        label("nl", "a task it never saw in training", 500, 540, { tone: "reason", hidden: true })),
      [
        R("Collect thousands of records, each an instruction plus a good response. ++Make the tasks as varied as possible.++ Start with summarising.", [appear("e1")]),
        R("Add translating, listing and classifying, and many more kinds: explain, rewrite, answer, extract.", [appear("e2", "e3", "e4")]),
        R("Train on all of them with SFT, exactly as in the last concept.", [appear("sft"), arrow("e4", "sft")]),
        R("Now give a brand-new instruction: 'Write a haiku about rain'. The model writes one. It learned the general habit: read the instruction, then do it.", [appear("new", "nl"), arrow("sft", "new")]),
      ], { source: `${NOTES} p. 2 §1.2 (instruction records); block 08 notes` }),
    S("c03-name", "name", "Name it: instruction tuning",
      st(code("it", "instruction tuning = SFT + many tasks as instructions", 500, 100, H),
        box("b1", "SFT: the method", 170, 300, { w: 320, hidden: true }),
        box("b2", "instruction tuning: data", 500, 300, { w: 320, hidden: true }),
        box("b3", "which weights move?", 830, 300, { w: 320, hidden: true }),
        label("nx", "a separate question: next concept", 810, 380, { tone: "muted", hidden: true })),
      [
        R("This is **instruction tuning**: SFT on many different tasks written as (instruction, response) pairs, so the model learns to follow instructions in general.", [appear("it")]),
        R("Keep three ideas apart. SFT is the training method. Instruction tuning is SFT with this varied instruction data. ++Which weights change is a separate question++, answered next.", [appear("b1", "b2", "b3", "nx")], "SFT = tareeka, instruction tuning = data ka type."),
      ], { source: `${NOTES} p. 2; block 08 notes, How the terms relate` }),
    S("c03-watch", "watchout", "Watch out: decoding tricks cannot teach a skill",
      st(chip("t", "raise the temperature", 260, 120), chip("q", "store it in fewer bits", 740, 120),
        chip("w", "more raw web text", 260, 260), chip("i", "(instruction, response) pairs", 720, 260),
        label("tl", "changes how randomly words are picked", 260, 190, { tone: "trap", hidden: true }),
        label("wl", "more of the habit causing the problem", 260, 330, { tone: "trap", hidden: true }),
        label("il", "teaches the missing habit", 720, 330, { tone: "reason", hidden: true })),
      [
        R("Sample paper Q29 offers tempting wrong fixes. !!Raising the temperature!! only changes how randomly the next word is picked (block 07). It adds no new skill.", [mark("t"), appear("tl")]),
        R("Storing the model in fewer bits saves memory and adds no skill. More raw web text is more stage 1 training: it strengthens the very habit of continuing text.", [unmark("t"), appear("wl")]),
        R("Only training on (instruction, response) pairs ++teaches the missing habit++.", [mark("i"), appear("il")]),
      ], { source: `${SP} Section A Q29` }),
    S("c03-check", "check", "Check: keep the three ideas apart",
      st(box("b1", "SFT", 200, 250, { w: 240 }), box("b2", "instruction tuning", 500, 250, { w: 260 }), box("b3", "which weights?", 800, 250, { w: 240 })),
      [R("Pick the statement that keeps method, data and weights apart correctly.")],
      {
        check: {
          prompt: "Which statement about SFT and instruction tuning is correct?",
          options: [
            "Instruction tuning is SFT whose data are many different tasks written as instructions",
            "Instruction tuning replaces SFT and does not use a next-token loss at all",
            "SFT always updates every weight, while instruction tuning never changes any weight",
            "Instruction tuning means raising the temperature until the model obeys instructions",
          ],
          answer: 0,
          why: "SFT is the method: a next-token loss on ideal answers. Instruction tuning is SFT with a particular kind of data, many varied (instruction, response) pairs, which builds a general habit of following instructions. Which weights move is a separate choice, made next.",
          wrong: {
            1: "Instruction tuning is a kind of SFT, so it uses the same loss.",
            2: "Which weights change is a separate question from SFT or instruction tuning.",
            3: "Temperature only changes sampling. It teaches nothing.",
          },
        },
        source: "Block 08 notes, Instruction Tuning",
      }),
    S("c03-exam", "exam", "Exam line: the Q29 scenario",
      st(code("a", "continues text, ignores instructions", 500, 200), code("b", "→ instruction tuning", 500, 290)),
      [
        R("[[A model that continues text but ignores instructions needs instruction tuning on (instruction, response) pairs, not a higher temperature, compression or more raw text.]] That is sample paper Q29."),
        R("In a long answer, define it as SFT on many tasks written as instructions, and give two example records."),
      ], { source: `${SP} Section A Q29` }),
  ]);

// =====================================================================
// c04 · Full fine-tuning → PEFT
// =====================================================================
tables.mem = {
  corner: "for each trained weight", cols: ["bytes"],
  rows: [
    { head: "the weight (16-bit)", cells: ["2"] },
    { head: "its gradient (16-bit)", cells: ["2"] },
    { head: "a 32-bit master copy", cells: ["4"] },
    { head: "Adam's two averages", cells: ["8"] },
    { head: "total", cells: ["16"] },
  ],
};
const MEMH = ["the weight (16-bit)", "its gradient (16-bit)", "a 32-bit master copy", "Adam's two averages", "total"];
C("c04", "Full fine-tuning, then PEFT",
  "Full fine-tuning updates all weights: weights, gradients and optimizer states (≈16 bytes per weight), with overfitting and catastrophic forgetting risks; PEFT freezes the base and trains a small subset or add-on.",
  [
    S("c04-why", "why", "Which weights should change?",
      st(box("m", "7,000,000,000 weights", 500, 150, { w: 420 }),
        label("q", "change all of them, as stage 1 did?", 500, 230, { tone: "look", hidden: true }),
        code("u", "8 bits = 1 byte", 500, 400, H), label("ul", "a bit is a single 0 or 1", 500, 470, H)),
      [
        R("We know how to train on the job's examples. Now the cost question: which weights do we change? The simplest answer is ==all of them==, as stage 1 did.", [appear("q")]),
        R("A 7-billion-weight model is big, so let us count the memory this needs. First, the unit: a bit is a single 0 or 1, and 8 bits make one byte. ++Memory is counted in bytes.++", [appear("u", "ul")]),
      ], { source: `${NOTES} p. 3 §1.3` }),
    S("c04-build1", "build", "Memory for one weight while it trains",
      tbl("mem", { hidden: [...MEMH.map((h) => `${h}:bytes`), "total"], reason: "a standard rule of thumb, not in the lecture notes" }),
      [
        R("The weight itself is stored in 16 bits, that is 2 bytes.", [appear("the weight (16-bit):bytes")]),
        R("Training computes its gradient: which way, and how much, to nudge it. 2 more bytes.", [appear("its gradient (16-bit):bytes")]),
        R("Training also keeps a more precise 32-bit copy, so that tiny updates are not lost to rounding: 4 bytes.", [appear("a 32-bit master copy:bytes")]),
        R("The usual training algorithm, Adam, keeps two running averages of past gradients for every weight, 4 bytes each: 8 bytes.", [appear("Adam's two averages:bytes")]),
        R("Total: 2 + 2 + 4 + 8 = ==16 bytes for every weight that trains==. Your notes say 'substantial memory'; 16 is the usual estimate.", [appear("total", "total:bytes"), mark("total:bytes")]),
      ], { source: `${NOTES} p. 3 §1.3; 16 bytes per weight from the block 08 notes (not in the lecture notes)` }),
    S("c04-build2", "build", "Seven billion times sixteen",
      st(code("sum", "7,000,000,000 × 16 bytes = 112 GB", 500, 70),
        box("gpu", "one big GPU: 24 GB or 80 GB", 500, 160, { w: 420, hidden: true }),
        label("nf", "does not fit", 500, 225, { tone: "trap", hidden: true }),
        chip("r1", "overfits a small dataset", 500, 320, H),
        chip("r2", "forgets old skills", 500, 410, H),
        chip("r3", "a full 14 GB copy per task", 500, 500, H)),
      [
        R("7 billion weights × 16 bytes = 112 billion bytes, which is 112 GB. A big single GPU has 24 or 80 GB. !!It does not fit.!!", [appear("gpu", "nf")]),
        R("Memory is not the only problem. With billions of weights free to move and only thousands of examples, the model can memorise the examples instead of learning the job.", [appear("r1")]),
        R("Moving every weight can also wipe out useful stage 1 skills, like general knowledge.", [appear("r2")]),
        R("And every task needs its own full copy: 7 billion × 2 bytes = 14 GB per task. ++Ten tasks, ten huge files.++", [appear("r3")]),
      ], { source: `${NOTES} p. 3 §1.3` }),
    S("c04-build3", "build", "Lock most weights, train a small add-on",
      st(box("base", "7 B weights, locked", 300, 120, { w: 360, tone: "muted" }),
        code("bm", "7 B × 2 bytes = 14 GB", 300, 200, H),
        chip("add", "small add-on: 4 M weights", 760, 120, { tone: "look", hidden: true }),
        code("am", "4 M × 16 bytes = 0.064 GB", 740, 200, H),
        code("tot", "total ≈ 14 GB, not 112 GB", 500, 330, H),
        label("pl", "old skills stay · one base, many small add-on files", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Most of the 16 bytes went on training extras: the gradient, the master copy and Adam's averages. Idea: lock the 7 billion weights. A locked weight needs no extras, just its own 2 bytes.", [appear("bm")]),
        R("Then add a small set of new weights, say 4 million, and train only them. They cost the full 16 bytes each: 0.064 GB.", [appear("add", "am")]),
        R("Total: about 14 GB instead of 112 GB. And because the big weights never change, ++old skills are kept++, and one base can serve many small add-on files.", [appear("tot", "pl")]),
      ], { source: `${NOTES} p. 3 §1.4` }),
    S("c04-name1", "name", "Name it: full fine-tuning and its costs",
      st(code("ff", "all weights change = full fine-tuning", 500, 120, H),
        code("os", "Adam's averages = optimizer states", 500, 240, H),
        code("cf", "losing old skills = catastrophic forgetting", 500, 360, H)),
      [
        R("Updating all or most weights is **full fine-tuning**. It is the most flexible, and it can reach the best quality for big changes.", [appear("ff")]),
        R("The extra numbers a training algorithm keeps for each weight, like Adam's two averages, are the **optimizer states**.", [appear("os")]),
        R("When fine-tuning wipes out useful skills from pre-training, that is **catastrophic forgetting**. With overfitting, it is the risk your teacher names.", [appear("cf")]),
      ], { source: `${NOTES} p. 3 §1.3` }),
    S("c04-name2", "name", "Name it: freeze, PEFT, adapter",
      st(code("fr", "locked = frozen", 500, 90, H),
        code("pe", "train a little = PEFT", 500, 190, H),
        code("ad", "small trainable add-on = adapter", 500, 290, H),
        label("fam", "family: adapter layers · prefix tuning · BitFit · one more, next", 500, 400, { tone: "muted", hidden: true })),
      [
        R("Locking a weight so training never changes it is to **freeze** it; the base is frozen.", [appear("fr")]),
        R("Freezing most weights and training only a small subset, or a few new weights, is **PEFT**: parameter-efficient fine-tuning.", [appear("pe")]),
        R("A small trainable add-on is an **adapter**. Family members to recognise: adapter layers inside each block, prefix tuning (trainable vectors before the input) and BitFit (train only the biases). The star of this block comes next.", [appear("ad", "fam")], "Bada model frozen, chhota hissa train."),
      ], { source: `${NOTES} p. 3 §1.4; family names from the block 08 notes` }),
    S("c04-watch", "watchout", "Watch out: the frozen base must still be loaded",
      st(code("w", "trainable: 4 M  ≠  model size: 7 B", 500, 150),
        label("q", "“The frozen base model must still be loaded.”", 500, 260, { tone: "reason", hidden: true }),
        code("m", "GPU still holds 14 GB of frozen weights", 500, 380, H)),
      [
        R("A common slip: !!'PEFT makes the model small'!!. It does not. PEFT shrinks the number of weights that train, not the model you load.", [mark("w")]),
        R("Your teacher says it directly: ++the frozen base model must still be loaded++. Every frozen weight is used in every forward pass.", [unmark("w"), appear("q")]),
        R("So the GPU still holds the 14 GB of frozen weights. Shrinking those needs a different trick, coming later in this block.", [appear("m")]),
      ], { source: `${NOTES} p. 3 (the LoRA count paragraph) and p. 4 (common mistakes)` }),
    S("c04-check", "check", "Check: why freezing saves memory",
      st(code("a", "trained: 16 bytes   frozen: 2 bytes", 500, 250)),
      [R("A checkpoint question asks why base weights are frozen. Pick the main memory reason.")],
      {
        check: {
          prompt: "Why does freezing the base weights save most of the training memory?",
          options: [
            "Frozen weights need no gradients and no optimizer states, only the weights themselves",
            "Frozen weights are deleted from the GPU after loading, so they take no memory",
            "Frozen weights are stored in 1 bit each, so they become sixteen times smaller",
            "Frozen weights skip the forward pass, so the model runs only the add-on",
          ],
          answer: 0,
          why: "A trained weight costs about 16 bytes: the weight, its gradient, a master copy and Adam's optimizer states. A frozen weight needs only itself, 2 bytes in 16-bit. Freezing also keeps pre-trained skills (less catastrophic forgetting) and lets one base serve many small adapters.",
          wrong: {
            1: "The frozen base must still be loaded; it is used in every forward pass.",
            2: "Freezing does not change how a weight is stored. Fewer bits is a separate trick.",
            3: "Every frozen weight still takes part in the forward pass.",
          },
        },
        source: `${NOTES} p. 4, checkpoint 4`,
      }),
    S("c04-exam", "exam", "Exam line: full fine-tuning vs PEFT",
      st(code("a", "full: ≈16 bytes per weight", 500, 200), code("b", "PEFT: freeze base, train a little", 500, 290)),
      [
        R("[[Full fine-tuning updates all weights and needs memory for weights, gradients and optimizer states; it risks overfitting and catastrophic forgetting. PEFT freezes most weights and trains a small subset or adapter.]]"),
        R("Add the warning sentence: PEFT reduces trainable parameters, not the model you load."),
      ], { source: `${NOTES} p. 3` }),
  ]);

// =====================================================================
// c05 · The LoRA idea: low rank
// =====================================================================
tables.grid = {
  corner: "column ↓ · row →", cols: ["2", "0", "1"],
  rows: [
    { head: "1", cells: ["2", "0", "1"] },
    { head: "2", cells: ["4", "0", "2"] },
    { head: "3", cells: ["6", "0", "3"] },
  ],
};
C("c05", "The LoRA idea: a low-rank change",
  "LoRA freezes W₀ and learns the change as BA, a product of two thin matrices of small rank r: W′ = W₀ + BA.",
  [
    S("c05-why", "why", "The change itself is huge",
      st(box("w", "W_Q: 4,096 × 4,096", 500, 100, { w: 400 }),
        label("wl", "one attention grid inside one block (block 05)", 500, 170),
        code("dw", "the change ΔW: 16,777,216 numbers", 500, 300, H),
        label("q", "describe the change with far fewer numbers?", 500, 400, { tone: "look", hidden: true })),
      [
        R("Inside each Transformer block are big grids of weights, like W_Q, W_K, W_V and W_O from block 05. In a large model each can be 4,096 × 4,096.", [mark("w")]),
        R("Training the job changes each grid by some change grid. Call it ΔW; the Greek letter Δ (delta) means 'change'. Learning ΔW directly means 16,777,216 numbers for one grid.", [unmark("w"), appear("dw")]),
        R("The question for this concept: ==can we describe the change with far fewer numbers?==", [appear("q")]),
      ], { source: `${NOTES} p. 3 §1.4` }),
    S("c05-picture", "picture", "Picture a times table",
      st(box("t", "a 10 × 10 times table: 100 numbers", 500, 120, { w: 520 }),
        code("r", "row: 1 2 3 … 10", 500, 260, H), code("c", "column: 1 2 3 … 10", 500, 340, H),
        label("s", "20 numbers rebuild all 100", 500, 430, { tone: "reason", hidden: true })),
      [
        R("A school times table has 100 numbers. Do you need to remember all 100?", [mark("t")]),
        R("No. Keep the row 1 to 10 and the column 1 to 10. Any cell is just its row number times its column number.", [unmark("t"), appear("r", "c")]),
        R("++Twenty numbers rebuild all hundred++, because the table has a simple pattern. If a change grid has a simple pattern too, we can store it the same way.", [appear("s")], "Pattern ho toh poori table yaad rakhne ki zaroorat nahi."),
      ], { source: "Analogy chosen for this walkthrough" }),
    S("c05-build1", "build", "Build a grid from one column and one row",
      tbl("grid", { hidden: cells(["1", "2", "3"], ["2", "0", "1"]), reason: "cell = column number × row number" }),
      [
        R("Take a column of 3 numbers (1, 2, 3), down the left, and a row of 3 numbers (2, 0, 1), across the top. Fill each cell by multiplying its column number by its row number.", []),
        R("First line: 1 × (2, 0, 1) = 2, 0, 1.", [appear(...row("1", ["2", "0", "1"]))]),
        R("Second line: 2 × (2, 0, 1) = 4, 0, 2. It is exactly double the first line.", [appear(...row("2", ["2", "0", "1"])), mark("2:2", "2:0", "2:1")]),
        R("Third line: 3 × (2, 0, 1) = 6, 0, 3. ++Nine numbers built from only 3 + 3 = 6.++ Every line is a multiple of one pattern, (2, 0, 1).", [unmark("2:2", "2:0", "2:1"), appear(...row("3", ["2", "0", "1"])), set("reason", "9 cells from 3 + 3 numbers")]),
      ], { source: "New example" }),
    S("c05-build2", "build", "A few patterns, at full size",
      st(box("B", "B", 120, 300, { w: 70 }), label("Bs", "4,096 × r", 120, 380),
        label("x1", "×", 200, 300), box("A", "A", 420, 300, { w: 340 }), label("As", "r × 4,096", 420, 380),
        label("eq", "=", 630, 300), box("D", "ΔW", 810, 300, { w: 300 }), label("Ds", "4,096 × 4,096", 810, 380),
        code("n1", "full: 16,777,216 numbers", 500, 80, H),
        code("n2", "r = 8: 8 × 4,096 + 4,096 × 8 = 65,536", 500, 150, H),
        code("f", "W′ = W₀ + B A", 500, 490, H)),
      [
        R("One pattern is too simple, so use r patterns. B is tall and thin, with r columns; A is wide and thin, with r rows. B times A is a full 4,096 × 4,096 grid.", [mark("B", "A")]),
        R("The full change needs 16,777,216 numbers. With r = 8, B and A together hold only 65,536.", [unmark("B", "A"), appear("n1", "n2")]),
        R("Research found that ++fine-tuning changes are simple++, so a small r (4, 8 or 16) is enough. Keep the original grid W₀ locked, learn only B and A, and add them: the new grid W′ (say 'W prime') = W₀ + BA.", [appear("f"), mark("f")]),
      ], { source: `${NOTES} p. 3 §1.4` }),
    S("c05-name", "name", "Name it: rank and LoRA",
      st(code("rk", "rank = number of independent patterns", 500, 80, H),
        label("rk2", "the 3 × 3 grid above has rank 1", 500, 145, H),
        code("lo", "LoRA: W′ = W₀ + B A", 500, 260, H),
        label("lo2", "W₀ frozen · B, A thin, trained · r small", 500, 325, H),
        code("tm", "target_modules = [\"q_proj\", \"v_proj\"]", 500, 450, H),
        label("tm2", "usually the attention grids W_Q and W_V", 500, 515, H)),
      [
        R("The number of independent patterns a grid contains is its **rank**. Our 3 × 3 grid has rank 1. A grid with d_out rows and d_in columns, of rank r, can always be written as (d_out × r) times (r × d_in).", [appear("rk", "rk2")]),
        R("**LoRA**, Low-Rank Adaptation: freeze W₀ and learn the change as BA, two thin matrices of small rank r. So W′ = W₀ + BA.", [appear("lo", "lo2")]),
        R("Where is it used? Usually on the attention grids, written in code as q_proj and v_proj. Names differ between model families, so check the model first.", [appear("tm", "tm2")]),
      ], { source: `${NOTES} pp. 3–4 (§1.4, §1.6)` }),
    S("c05-check", "check", "Check: why so few numbers?",
      st(code("a", "4,096 × 4,096 change → 65,536 numbers", 500, 250)),
      [R("Think about the times table and the 3 × 3 grid.")],
      {
        check: {
          prompt: "Why can LoRA describe a change to a 4,096 × 4,096 grid with only 65,536 trained numbers?",
          options: [
            "It assumes the change has low rank, so it is the product of two thin matrices",
            "It changes only 65,536 chosen cells and leaves every other cell fixed",
            "It stores the change in 4-bit numbers, which take less room",
            "It trains a smaller 256 × 256 grid and stretches it to full size",
          ],
          answer: 0,
          why: "LoRA writes the change as ΔW = BA, with B of size 4,096 × r and A of size r × 4,096. With r = 8 that is 65,536 numbers, yet BA is still a full 4,096 × 4,096 grid, like the times table rebuilt from its row and column. It works because fine-tuning changes have low rank.",
          wrong: {
            1: "BA changes every cell of the grid, not a chosen few.",
            2: "Fewer bits is a different idea, coming later. LoRA's saving comes from the shapes.",
            3: "There is no small grid that is stretched; BA has full size.",
          },
        },
        source: `${NOTES} p. 3 §1.4`,
      }),
    S("c05-exam", "exam", "Exam line: what LoRA is",
      st(code("a", "W′ = W₀ + B A  (W₀ frozen)", 500, 250)),
      [
        R("[[LoRA freezes W₀ and learns the update as a low-rank product BA of two thin matrices: W′ = W₀ + BA, with r much smaller than the grid's sides.]]"),
        R("Add one sentence of why: fine-tuning changes are low-rank, so a few patterns describe them. Name where it goes: the attention projections, such as q_proj and v_proj."),
      ], { source: `${NOTES} pp. 3–4` }),
  ]);

// =====================================================================
// c06 · LoRA maths
// =====================================================================
C("c06", "LoRA maths: shapes, α/r, start, merge",
  "W′ = W₀ + (α/r)·BA with W₀ d_out × d_in (frozen), A r × d_in, B d_out × r (trained); B = 0 at the start; after training BA can be merged into W₀.",
  [
    S("c06-why", "why", "Make every part exact",
      st(code("f", "W′ = W₀ + (α / r) · B A", 500, 150),
        label("p1", "shapes?", 260, 260, { tone: "look", hidden: true }),
        label("p2", "what is α / r?", 500, 260, { tone: "look", hidden: true }),
        label("p3", "starting values?", 740, 260, { tone: "look", hidden: true })),
      [
        R("This is the formula in your teacher's notes. Exam questions ask three things: the shapes of A and B, what the factor α / r does, and how to work out an update.", [appear("p1", "p2", "p3")]),
        R("We will take each part slowly, with small numbers, then put it together and see why ++LoRA adds no delay once training is over++.", []),
      ], { source: `${NOTES} p. 3 §1.4; ${SP} Section A Q27` }),
    S("c06-build1", "build", "Shapes first",
      st(box("W", "W₀", 150, 280, { w: 160 }), label("Ws", "d_out × d_in", 150, 360),
        box("B", "B", 380, 280, { w: 60, hidden: true }), label("Bs", "d_out × r", 380, 360, H),
        box("A", "A", 620, 240, { w: 220, hidden: true }), label("As", "r × d_in", 620, 310, H),
        code("p", "(d_out × r)(r × d_in) = d_out × d_in", 500, 470, H)),
      [
        R("W₀ has d_out rows and d_in columns: it turns an input of d_in numbers into an output of d_out numbers.", [mark("W")]),
        R("A comes first in the work: it squeezes the input to just r numbers, so A is r × d_in.", [unmark("W"), appear("A", "As")]),
        R("B then expands those r numbers back to d_out, so B is d_out × r.", [appear("B", "Bs")]),
        R("Multiply: (d_out × r) times (r × d_in). ++The two inner r's meet and cancel++, leaving d_out × d_in, exactly W₀'s shape. That is why BA can be added to W₀.", [appear("p"), mark("p")]),
      ], { source: `${NOTES} p. 3 §1.4` }),
    S("c06-build2", "build", "A dial for the update's strength",
      st(code("f", "W′ = W₀ + (α / r) · B A", 500, 80),
        code("g", "α = 16,  r = 4", 500, 200, H),
        code("s", "α / r = 16 / 4 = 4", 500, 290, H),
        code("e", "BA entry 0.03 → 4 × 0.03 = 0.12", 500, 380, H),
        label("l", "0.12 is added to the matching entry of W₀", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Real LoRA multiplies BA by a factor before adding it. α (alpha) is a number you choose, and r is the rank. The factor is α divided by r.", [mark("f")]),
        R("Sample paper Q27 gives α = 16 and r = 4. So α / r = 16 / 4 = 4: the update is made four times stronger.", [unmark("f"), appear("g", "s")]),
        R("If an entry of BA is 0.03, its contribution is 4 × 0.03 = 0.12. ++That 0.12 is what gets added++ to the matching entry of W₀.", [appear("e", "l")], "Pehle α/r, phir guna karo."),
      ], { source: `${SP} Section A Q27; ${NOTES} p. 3` }),
    S("c06-build3", "build", "Start at exactly the old model",
      st(code("s", "start: A = small random numbers, B = 0", 500, 110),
        code("z", "B A = 0  →  W′ = W₀", 500, 220, H),
        label("zl", "training begins exactly at the base model", 500, 290, { tone: "reason", hidden: true }),
        code("bz", "both 0 → every nudge is 0 → stuck", 500, 420, { tone: "trap", hidden: true })),
      [
        R("At the start, A gets small random numbers and B is all zeros. This comes from the LoRA paper, not your lecture notes.", [mark("s")]),
        R("Anything times a zero grid is zero, so BA = 0 and W′ = W₀. ++The model starts exactly as the base model++, with no random damage. Training then moves B away from zero.", [unmark("s"), appear("z", "zl")]),
        R("Why not make both zero? Then the gradient for A and for B would both be zero, and !!nothing would ever change!!.", [appear("bz")]),
      ], { source: "LoRA paper (Hu et al., 2021), as in the block 08 notes" }),
    S("c06-build4", "build", "A full update by hand",
      st(code("g", "W₀ = [1 0; 0 1]  B = [1; 2]  A = [0.5 −1]", 500, 50),
        label("gl", "α = 2, r = 1 · read ; as “next row”", 500, 105),
        code("b1", "BA row 1: 1 × (0.5, −1) = ?", 500, 180),
        code("b2", "BA row 2: 2 × (0.5, −1) = ?", 500, 260),
        code("sc", "α / r = 2 → 2·BA = ?", 500, 340),
        code("w", "W′ = W₀ + 2·BA = ?", 500, 420)),
      [
        R("A tiny case for paper. W₀ is the 2 × 2 grid with diagonal 1s. B is the column (1, 2), A the row (0.5, −1), α = 2, r = 1.", []),
        R("BA line by line: line 1 is 1 × (0.5, −1) = (0.5, −1).", [set("b1", "BA row 1: 1 × (0.5, −1) = (0.5, −1)")]),
        R("Line 2 is 2 × (0.5, −1) = (1, −2).", [set("b2", "BA row 2: 2 × (0.5, −1) = (1, −2)")]),
        R("The factor is α / r = 2 / 1 = 2, so 2·BA = [1 −2; 2 −4], written row by row with ; between rows.", [set("sc", "α / r = 2 → 2·BA = [1 −2; 2 −4]")]),
        R("Add W₀: W′ = [2 −2; 2 −3]. ++Every entry moved, yet only 4 numbers were trained.++", [set("w", "W′ = W₀ + 2·BA = [2 −2; 2 −3]"), mark("w")]),
      ], { source: "Block 08 notes, Example 4 (new example)" }),
    S("c06-build5", "build", "Two paths, same answer",
      st(label("x", "input x = (1, 1)", 500, 40),
        code("p1", "W₀x = (1, 1)", 250, 130, H), code("p2", "Ax = 0.5 − 1 = −0.5", 250, 210, H),
        code("p3", "2·B(Ax) = (−1, −2)", 250, 290, H), code("p4", "sum = (0, −1)", 250, 370, H),
        code("m1", "W′x = (2−2, 2−3)", 750, 210, H), code("m2", "= (0, −1)", 750, 290, H),
        label("same", "same output: add BA into W₀ once", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Path 1 keeps the adapter separate. The layer's output is h = W₀x + (α/r)·B(Ax). With x = (1, 1), W₀x = (1, 1). Ax is a single number: 0.5 − 1 = −0.5.", [appear("p1", "p2")]),
        R("B times −0.5 is (−0.5, −1); times 2 is (−1, −2). Add: (1, 1) + (−1, −2) = (0, −1). Computing Ax first keeps it cheap: only r numbers in the middle.", [appear("p3", "p4")]),
        R("Path 2 uses the combined W′ = [2 −2; 2 −3]: W′x = (0, −1). ++The same answer++, so after training you can add BA into W₀ once and run at full speed.", [appear("m1", "m2", "same")]),
      ], { source: "Block 08 notes, Example 4 and LoRA merging (new numbers)" }),
    S("c06-name", "name", "Name it: the full LoRA formula",
      st(code("f", "W′ = W₀ + (α / r) · B A", 500, 60),
        code("s1", "W₀ ∈ ℝ^(d_out × d_in)  frozen", 500, 150, H),
        code("s2", "A ∈ ℝ^(r × d_in),  B ∈ ℝ^(d_out × r)", 500, 230, H),
        label("rd", "read ℝ^(m × n) as “a grid of real numbers, m rows, n columns”", 500, 290, H),
        code("sf", "α / r = scaling factor", 500, 390, H),
        code("mg", "W₀ + (α / r)·BA saved once = merging", 500, 480, H)),
      [
        R("The exam form: W₀ ∈ ℝ^(d_out × d_in) is frozen. A ∈ ℝ^(r × d_in) and B ∈ ℝ^(d_out × r) are trained, with r far smaller than d_out and d_in. Read ℝ^(m × n) as a grid of real numbers with m rows and n columns.", [appear("s1", "s2", "rd")]),
        R("α / r is the **scaling factor**; α is set in code as lora_alpha.", [appear("sf")]),
        R("Adding (α / r)·BA into W₀ once after training is **merging**: no extra delay when the model answers. Or keep adapters separate and swap one per task.", [appear("mg")]),
      ], { source: `${NOTES} p. 3; merging from the block 08 notes (LoRA paper)` }),
    S("c06-watch", "watchout", "Watch out: three ways to miss sample paper Q27",
      st(code("t1", "16 × 0.03 = 0.48", 260, 110), code("t2", "0.03 ÷ 4 = 0.0075", 740, 110),
        code("t3", "0.03 (no factor)", 260, 220), code("ok", "(16 / 4) × 0.03 = 0.12", 740, 220, H),
        label("l1", "used α, not α / r", 260, 165, { tone: "trap", hidden: true }),
        label("l2", "used r / α", 740, 165, { tone: "trap", hidden: true }),
        label("l3", "forgot the factor", 260, 275, { tone: "trap", hidden: true }),
        code("sh", "A: r × d_in   B: d_out × r", 500, 400, H),
        label("shl", "swapping these is the shape trap", 500, 465, { tone: "trap", hidden: true })),
      [
        R("Q27's wrong options each hide one slip. 0.48 !!multiplies by α alone!!. 0.0075 divides, as if the factor were r / α. 0.03 forgets the factor.", [appear("l1", "l2", "l3")]),
        R("The right one: α / r = 16 / 4 = 4, and 4 × 0.03 = 0.12.", [appear("ok"), mark("ok")]),
        R("The other classic slip is swapping the shapes. A meets the input, so its second size is d_in; B produces the output, so its first size is d_out. ++Write the shapes before any numbers.++", [unmark("ok"), appear("sh", "shl")]),
      ], { source: `${SP} Section A Q27` }),
    S("c06-check", "check", "Check: one entry of W′",
      st(code("g", "α = 32,  r = 8", 500, 180), code("e", "BA entry = −0.05,  W₀ entry = 0.40", 500, 280)),
      [R("Find the scaling factor first, then the change, then add it to W₀.")],
      {
        check: {
          prompt: "What is the matching entry of W′ = W₀ + (α / r)·BA?",
          options: ["0.20", "−1.20", "0.3875", "0.35"],
          answer: 0,
          why: "The scaling factor is α / r = 32 / 8 = 4. The change is 4 × (−0.05) = −0.20. Add it to W₀: 0.40 − 0.20 = 0.20. Write the three lines exactly like this in the exam: factor, change, new weight.",
          wrong: {
            1: "−1.20 multiplies by α = 32 instead of α / r = 4: 0.40 − 1.60.",
            2: "0.3875 divides by 4, as if the factor were r / α.",
            3: "0.35 adds BA without the scaling factor.",
          },
        },
        source: "Block 08 notes, Practice Q6 (new example)",
      }),
    S("c06-exam", "exam", "Exam line: the LoRA formula",
      st(code("a", "W′ = W₀ + (α / r) · B A", 500, 200), code("b", "A: r × d_in   B: d_out × r", 500, 290)),
      [
        R("[[Write W′ = W₀ + (α/r)·BA with W₀ ∈ ℝ^(d_out × d_in) frozen, A ∈ ℝ^(r × d_in) and B ∈ ℝ^(d_out × r) trained, r ≪ d.]] State that BA has W₀'s shape."),
        R("For extra marks: B = 0 at the start so training begins at the base model, and BA can be merged into W₀ after training, so there is no extra delay at inference."),
      ], { source: `${NOTES} p. 3` }),
  ]);

// =====================================================================
// c07 · LoRA parameter counts
// =====================================================================
const CNT = ["working", "value"];
tables.count1 = {
  corner: "4,096 × 4,096, r = 8", cols: CNT,
  rows: [
    { head: "A (r × d_in)", cells: ["8 × 4,096", "32,768"] },
    { head: "B (d_out × r)", cells: ["4,096 × 8", "32,768"] },
    { head: "LoRA total", cells: ["32,768 + 32,768", "65,536"] },
    { head: "full", cells: ["4,096 × 4,096", "16,777,216"] },
    { head: "times fewer", cells: ["16,777,216 ÷ 65,536", "256×"] },
    { head: "% trained", cells: ["65,536 ÷ 16,777,216 × 100", "0.39%"] },
  ],
};
const CNT1H = ["A (r × d_in)", "B (d_out × r)", "LoRA total", "full", "times fewer", "% trained"];
tables.count2 = {
  corner: "3,072 × 3,072, r = 4", cols: CNT,
  rows: [
    { head: "LoRA", cells: ["4 × (3,072 + 3,072)", "24,576"] },
    { head: "full", cells: ["3,072 × 3,072", "9,437,184"] },
    { head: "times fewer", cells: ["9,437,184 ÷ 24,576", "384×"] },
    { head: "% trained", cells: ["24,576 ÷ 9,437,184 × 100", "0.26%"] },
  ],
};
const CNT2H = ["LoRA", "full", "times fewer", "% trained"];
tables.count3 = {
  corner: "7 B model, 32 layers, r = 8", cols: CNT,
  rows: [
    { head: "per matrix", cells: ["8 × (4,096 + 4,096)", "65,536"] },
    { head: "per layer (q, v)", cells: ["2 × 65,536", "131,072"] },
    { head: "32 layers", cells: ["32 × 131,072", "4,194,304"] },
    { head: "% of model", cells: ["4,194,304 ÷ 7,000,000,000 × 100", "0.06%"] },
  ],
};
const CNT3H = ["per matrix", "per layer (q, v)", "32 layers", "% of model"];
C("c07", "LoRA parameter counts",
  "Per matrix LoRA trains r(d_in + d_out) parameters versus d_out × d_in; multiply by matrices per layer and layers, then divide by the whole model for the %.",
  [
    S("c07-why", "why", "How many numbers does LoRA train?",
      st(box("B", "B: d_out × r", 280, 200, { w: 280 }), box("A", "A: r × d_in", 720, 200, { w: 280 }),
        label("q", "count each thin grid, then compare with the full grid", 500, 320, { tone: "look", hidden: true })),
      [
        R("The most likely LoRA numerical asks: how many parameters does LoRA train, and how does that compare with full training?", [mark("B", "A")]),
        R("Since LoRA trains exactly two thin grids, the method is just counting: ==rows × columns for each grid==, then add. We will use your teacher's own numbers.", [unmark("B", "A"), appear("q")]),
      ], { source: `${NOTES} p. 3; ${SP} Section B Q13(b)` }),
    S("c07-build1", "build", "Your teacher's example, row by row",
      tbl("count1", { hidden: [...cells(CNT1H, CNT), ...CNT1H.slice(2)] }),
      [
        R("W₀ is 4,096 × 4,096 and r = 8. A is r × d_in = 8 × 4,096 = 32,768. B is d_out × r = 4,096 × 8 = 32,768.", [appear(...row("A (r × d_in)", CNT), ...row("B (d_out × r)", CNT))]),
        R("LoRA trains 32,768 + 32,768 = 65,536 parameters for this matrix.", [appear("LoRA total", ...row("LoRA total", CNT)), mark("LoRA total:value")]),
        R("Full training of the same matrix updates all 4,096 × 4,096 = 16,777,216 weights.", [unmark("LoRA total:value"), appear("full", ...row("full", CNT))]),
        R("Divide: 16,777,216 ÷ 65,536 = ==256 times fewer== trainable parameters.", [appear("times fewer", ...row("times fewer", CNT))]),
        R("As a percentage: 65,536 ÷ 16,777,216 × 100 = 0.39%. ++LoRA trains less than half of one percent++ of this matrix.", [appear("% trained", ...row("% trained", CNT))]),
      ], { source: `${NOTES} p. 3, LoRA parameter-count example` }),
    S("c07-build2", "build", "A shortcut, and the checkpoint question",
      tbl("count2", { hidden: cells(CNT2H, CNT), reason: "per matrix: r × d_in + d_out × r = r (d_in + d_out)" }),
      [
        R("Shortcut: r × d_in + d_out × r = ==r (d_in + d_out)==. Now your teacher's checkpoint question: a 3,072 × 3,072 matrix at rank 4.", []),
        R("LoRA = 4 × (3,072 + 3,072) = 4 × 6,144 = 24,576.", [appear(...row("LoRA", CNT))]),
        R("Full = 3,072 × 3,072 = 9,437,184.", [appear(...row("full", CNT))]),
        R("9,437,184 ÷ 24,576 = 384 times fewer, and 24,576 ÷ 9,437,184 × 100 = 0.26% trained. ++Smaller r means a bigger saving.++", [appear(...row("times fewer", CNT), ...row("% trained", CNT))]),
      ], { source: `${NOTES} p. 4, checkpoint 3` }),
    S("c07-build3", "build", "From one matrix to the whole model",
      tbl("count3", { hidden: cells(CNT3H, CNT), reason: "per matrix × matrices per layer × layers" }),
      [
        R("Real questions adapt many matrices. Say a 7 B model has 32 layers, each with two 4,096 × 4,096 grids q_proj and v_proj, and r = 8. Per matrix: 65,536.", [appear(...row("per matrix", CNT))]),
        R("Per layer, two matrices: 2 × 65,536 = 131,072.", [appear(...row("per layer (q, v)", CNT))]),
        R("All 32 layers: 32 × 131,072 = 4,194,304, about 4.2 million.", [appear(...row("32 layers", CNT))]),
        R("For '% of the model', divide by the ==whole model==, 7 billion: 4,194,304 ÷ 7,000,000,000 × 100 ≈ 0.06%.", [appear(...row("% of model", CNT)), mark("% of model:value")]),
      ], { source: "Block 08 notes, Practice Q1 (new example)" }),
    S("c07-name", "name", "Name it: saving factor and % trained",
      st(code("a", "LoRA per matrix = r (d_in + d_out)", 500, 90),
        code("b", "full per matrix = d_out × d_in", 500, 180),
        code("c", "saving factor = full ÷ LoRA", 500, 290, H),
        code("d", "% trained = LoRA ÷ full × 100", 500, 380, H),
        label("e", "for a model: total LoRA ÷ total model size", 500, 460, { tone: "reason", hidden: true })),
      [
        R("The two counts per matrix: LoRA trains r (d_in + d_out); full training updates d_out × d_in.", [mark("a", "b")]),
        R("Full divided by LoRA is the **saving factor**, written like 256×: 'how many times fewer'.", [unmark("a", "b"), appear("c")]),
        R("LoRA divided by full, times 100, is the % trained. For a whole model, divide the total LoRA count by the model's total size.", [appear("d", "e")], "Pehle shapes, phir r(d_in + d_out), phir × layers."),
      ], { source: "Block 08 notes, Exam recipe A" }),
    S("c07-watch", "watchout", "Watch out: three counting traps",
      st(code("t1", "8 × 4,096 = 32,768", 260, 100), label("l1", "counted only one thin grid", 260, 160, { tone: "trap", hidden: true }),
        code("t2", "0.39% of the model", 740, 100), label("l2", "that was one matrix only", 740, 160, { tone: "trap", hidden: true }),
        code("t3", "the model is 256× smaller", 500, 280), label("l3", "only the trained part shrinks", 500, 340, { tone: "trap", hidden: true })),
      [
        R("Trap 1: !!counting r × d!!. LoRA has two thin grids, so it is r (d_in + d_out), not just r × d_in.", [appear("l1")]),
        R("Trap 2: giving one matrix's percentage when asked for the percentage of the full model. Multiply up to all matrices and layers, then divide by the whole model.", [appear("l2")]),
        R("Trap 3: 'the model is 256 times smaller'. Your teacher warns against exactly this: ++the frozen base must still be loaded++.", [appear("l3")]),
      ], { source: `${NOTES} p. 3; block 08 notes, Traps` }),
    S("c07-check", "check", "Check: a matrix that is not square",
      st(code("g", "W₀: d_out = 4,096,  d_in = 11,008,  r = 8", 500, 250)),
      [R("Use the shortcut r (d_in + d_out). The matrix is not square.")],
      {
        check: {
          prompt: "How many parameters does LoRA train for this one matrix?",
          options: ["120,832", "65,536", "88,064", "45,088,768"],
          answer: 0,
          why: "LoRA trains r (d_in + d_out) = 8 × (11,008 + 4,096) = 8 × 15,104 = 120,832. Full training would update 4,096 × 11,008 = 45,088,768, so LoRA trains about 373 times fewer, about 0.27%. With a non-square grid, add the two different sides.",
          wrong: {
            1: "65,536 treats the grid as 4,096 × 4,096. Here d_in is 11,008.",
            2: "88,064 is 8 × 11,008, only one thin grid. Add B's 8 × 4,096.",
            3: "45,088,768 is the full count, d_out × d_in.",
          },
        },
        source: "Block 08 notes, Practice Q2 (new example)",
      }),
    S("c07-exam", "exam", "Exam line: the LoRA count",
      st(code("a", "r (d_in + d_out) × matrices × layers", 500, 200), code("b", "% = LoRA ÷ whole model × 100", 500, 290)),
      [
        R("[[Show A's and B's shapes, the per-matrix count r (d_in + d_out), multiply by matrices per layer and layers, then give the % of the whole model.]]"),
        R("Quote 4,096 × 4,096 at r = 8 → 65,536, 256 times fewer, and add that the frozen base must still be loaded."),
      ], { source: `${NOTES} pp. 3–4` }),
  ]);

// =====================================================================
// c08 · Bits, bytes and model memory
// =====================================================================
const FMC = ["bits", "bytes", "7 B model", "13 B model"];
const FMH = ["32-bit float", "16-bit float", "8-bit integer", "4-bit"];
tables.formats = {
  corner: "format", cols: FMC,
  rows: [
    { head: "32-bit float", cells: ["32", "4", "28 GB", "52 GB"] },
    { head: "16-bit float", cells: ["16", "2", "14 GB", "26 GB"] },
    { head: "8-bit integer", cells: ["8", "1", "7 GB", "13 GB"] },
    { head: "4-bit", cells: ["4", "0.5", "3.5 GB", "6.5 GB"] },
  ],
};
C("c08", "Bits, bytes and model memory",
  "Weight memory = parameters × bytes per parameter (fp32 4, fp16 2, int8 1, 4-bit 0.5); b bits give 2^b possible values.",
  [
    S("c08-why", "why", "Thirteen billion weights, one 24 GB GPU",
      st(code("m", "13,000,000,000 × 2 bytes = 26 GB", 500, 120),
        box("g", "GPU: 24 GB", 500, 230, { w: 260 }),
        label("nf", "the frozen weights alone do not fit", 500, 300, { tone: "trap", hidden: true }),
        label("idea", "store each weight in fewer bits?", 500, 420, { tone: "look", hidden: true })),
      [
        R("Sample paper Q13: a company has a 13-billion-weight model and one 24 GB GPU. Each weight in 16 bits takes 2 bytes, so 13 billion × 2 = 26 GB.", [mark("m")]),
        R("Even with LoRA, !!the frozen weights alone do not fit!!: remember, the base must still be loaded.", [unmark("m"), appear("nf")]),
        R("The fix to try: ==store each weight in fewer bits==, at the cost of a little precision.", [appear("idea")]),
      ], { source: `${SP} Section B Q13(a)` }),
    S("c08-picture", "picture", "Picture a ruler with fewer marks",
      st(code("mm", "|||||||||||||||||||| every millimetre", 500, 150),
        code("cm", "|    |    |    |    every centimetre", 500, 280, H),
        label("r", "7.3 cm is read as 7 cm: a small rounding error", 500, 380, { tone: "reason", hidden: true })),
      [
        R("A ruler marked every millimetre can record 7.3 cm exactly. It needs many marks.", [mark("mm")]),
        R("A ruler marked only every centimetre has far fewer marks. Every reading is ++rounded to the nearest mark++: 7.3 cm becomes 7 cm.", [unmark("mm"), appear("cm", "r")]),
        R("Storing a weight in fewer bits is the same trade: fewer marks to choose from, less to store, a small rounding error.", [], "Kam bits, kam jagah, thoda rounding."),
      ], { source: "Analogy chosen for this walkthrough" }),
    S("c08-build1", "build", "Memory = parameters × bytes",
      tbl("formats", { hidden: cells(FMH, FMC.slice(2)), reason: "memory = parameters × bytes per parameter" }),
      [
        R("Four common formats. 32 bits is 4 bytes, 16 bits is 2 bytes, 8 bits is 1 byte, and 4 bits is half a byte.", [mark("4-bit:bytes")]),
        R("For a 7 B model, multiply. 7 billion × 4 bytes = 28 GB; × 2 = 14 GB; × 1 = 7 GB; × 0.5 = 3.5 GB.", [unmark("4-bit:bytes"), appear(...FMH.map((h) => `${h}:7 B model`))]),
        R("For the 13 B model: 52, 26, 13 and 6.5 GB. Divide bytes by 10⁹ to get GB.", [appear(...FMH.map((h) => `${h}:13 B model`))]),
        R("Q13(a) is right here: ==26 GB in 16-bit== and 6.5 GB in 4-bit. ++Only the 4-bit version fits++ easily in 24 GB.", [mark("16-bit float:13 B model", "4-bit:13 B model")]),
      ], { source: `${SP} Section B Q13(a); block 08 notes, bytes per parameter` }),
    S("c08-build2", "build", "How many values can b bits hold?",
      st(code("b1", "1 bit:   0, 1  → 2 values", 500, 70),
        code("b2", "2 bits:  00, 01, 10, 11 → 4 values", 500, 150, H),
        code("b4", "4 bits:  2 × 2 × 2 × 2 = 16 values", 500, 230, H),
        code("b8", "8 bits:  2⁸ = 256 values", 500, 310, H),
        code("bb", "b bits:  2^b values", 500, 400, H),
        label("only", "every weight must become one of only 16 numbers", 500, 480, { tone: "trap", hidden: true })),
      [
        R("Why does a smaller format lose precision? One bit holds 2 values.", []),
        R("Two bits hold 4 values: 00, 01, 10, 11. Each new bit doubles the count.", [appear("b2")]),
        R("Four bits: 2 × 2 × 2 × 2 = 16 values. Eight bits: 2⁸ = 256 values. In general, b bits give 2^b values.", [appear("b4", "b8", "bb")]),
        R("So in 4-bit storage, !!every weight must become one of only 16 numbers!!. Which 16, and how do we round? That is the next concept.", [appear("only")]),
      ], { source: "Block 08 notes, Quantization fundamentals" }),
    S("c08-name", "name", "Name it: quantization and the formats",
      st(code("q", "fewer bits + rounding = quantization", 500, 90, H),
        code("lv", "one allowed value = a level", 500, 190, H),
        chip("f32", "fp32 · 4 B", 170, 320, H), chip("f16", "fp16 / bf16 · 2 B", 450, 320, H), chip("i8", "int8 · 1 B", 750, 320, H),
        label("f4", "4-bit (int4) · 0.5 B", 500, 410, H)),
      [
        R("Storing numbers with fewer bits, by rounding each one to the nearest allowed value, is **quantization**. Each allowed value is a **quantization level**; b bits give 2^b levels.", [appear("q", "lv")]),
        R("Format names: 32-bit float is **fp32**; 16-bit float is **fp16** (bf16 is a 16-bit cousin); 8-bit integer is **int8**. Four-bit formats are simply called 4-bit or int4; a smarter one comes next.", [appear("f32", "f16", "i8", "f4")]),
      ], { source: `${NOTES} p. 3 §1.5; block 08 notes` }),
    S("c08-check", "check", "Check: a 70 B model in 4-bit",
      st(code("g", "70,000,000,000 weights, 4-bit", 500, 250)),
      [R("Turn bits into bytes per weight first, then multiply by the number of weights.")],
      {
        check: {
          prompt: "How many GB do the weights of a 70 B model need in 4-bit format (1 GB = 10⁹ bytes)?",
          options: ["35 GB", "140 GB", "280 GB", "70 GB"],
          answer: 0,
          why: "4 bits is half a byte. 70,000,000,000 × 0.5 bytes = 35,000,000,000 bytes = 35 GB. In fp16 the same model needs 140 GB, and in fp32 280 GB. Always turn bits into bytes before you multiply.",
          wrong: {
            1: "140 GB is fp16 (2 bytes per weight).",
            2: "280 GB is fp32 (4 bytes per weight), or 4 bits mistaken for 4 bytes.",
            3: "70 GB is int8 (1 byte per weight).",
          },
        },
        source: "Block 08 notes, Exam recipe C (new example)",
      }),
    S("c08-exam", "exam", "Exam line: weight memory",
      st(code("a", "13 B × 2 bytes = 26 GB (16-bit)", 500, 200), code("b", "13 B × 0.5 bytes = 6.5 GB (4-bit)", 500, 290)),
      [
        R("[[Weight memory = parameters × bytes per parameter: fp32 4, fp16 2, int8 1, 4-bit 0.5. For 13 B: 26 GB in 16-bit, 6.5 GB in 4-bit.]] That is Q13(a)."),
        R("Then compare with the GPU: 26 GB does not fit in 24 GB; 6.5 GB does, with room left for training."),
      ], { source: `${SP} Section B Q13(a)` }),
  ]);

// =====================================================================
// c09 · Rounding to fewer levels: uniform, absmax, NF4
// =====================================================================
// number line for [−1, 1]: x = 500 + 420·v (verify recomputes these)
const LX = (v) => Math.round((500 + 420 * v) * 10) / 10;
const UNI = Array.from({ length: 16 }, (_, k) => -1 + (2 * k) / 15);
// NF4 levels (QLoRA paper, bitsandbytes): normal quantiles, scaled to [−1, 1]; verify rebuilds them
const NF4 = [-1, -0.6962, -0.5251, -0.3949, -0.2844, -0.1848, -0.0911, 0, 0.0796, 0.1609, 0.2461, 0.3379, 0.4407, 0.5626, 0.723, 1];
const dots = (prefix, vals, y, o = {}) => vals.map((v, k) => char(`${prefix}${k}`, "•", LX(v), y, { w: 20, ...o }));
const ABC = ["× scale", "stored q", "q ÷ scale", "error"];
tables.absmax = {
  corner: "x", cols: ABC,
  rows: [
    { head: "0.5", cells: ["26.46", "26", "0.491", "0.009"] },
    { head: "−1.2", cells: ["−63.50", "−64", "−1.209", "0.009"] },
    { head: "0.3", cells: ["15.88", "16", "0.302", "0.002"] },
    { head: "2.4", cells: ["127.00", "127", "2.400", "0.000"] },
  ],
};
const ABH = ["0.5", "−1.2", "0.3", "2.4"];
tables.absmax24 = {
  corner: "x", cols: ABC,
  rows: [
    { head: "0.5", cells: ["2.65", "3", "0.567", "0.067"] },
    { head: "−1.2", cells: ["−6.35", "−6", "−1.134", "0.066"] },
    { head: "0.3", cells: ["1.59", "2", "0.378", "0.078"] },
    { head: "24", cells: ["127.00", "127", "24.000", "0.000"] },
  ],
};
const AB24H = ["0.5", "−1.2", "0.3", "24"];
C("c09", "Rounding to fewer levels: uniform, absmax, NF4",
  "Uniform levels: step = range ÷ (levels − 1), round to the nearest; absmax int8: scale = 127 ÷ max|x|; NF4 puts its 16 levels at normal quantiles, crowded near 0.",
  [
    S("c09-why", "why", "Which 16 numbers, and how to round?",
      st(code("q1", "which 16 values are allowed?", 500, 150), code("q2", "how is each weight rounded?", 500, 260),
        label("t", "Q28 asks exactly this", 500, 370, { tone: "look", hidden: true })),
      [
        R("Four bits allow only 16 values. Two questions decide how good the stored model is: ++which 16 values are allowed++, and how each weight is rounded to one of them.", [mark("q1", "q2")]),
        R("Sample paper Q28 asks exactly this, with numbers. We will build the simple even answer first, then a smarter one used by real 4-bit fine-tuning.", [unmark("q1", "q2"), appear("t")]),
      ], { source: `${SP} Section A Q28` }),
    S("c09-build1", "build", "Sixteen even levels on [−1, 1]",
      st(dots("u", UNI, 200),
        label("lm", "−1", LX(-1), 260), label("lp", "1", LX(1), 260),
        label("l10", "0.333", LX(UNI[10]), 260, H), label("l11", "0.467", LX(UNI[11]), 260, H), label("l12", "0.600", LX(UNI[12]), 260, H),
        chip("w", "w = 0.5", LX(0.5), 110, { tone: "look", hidden: true }),
        code("st", "step = 2 ÷ 15 = 0.133", 500, 360, H),
        code("k", "k = (0.5 + 1) ÷ 0.133 = 11.25 → 11", 500, 450, H),
        code("e", "stored 0.467 · error 0.033", 500, 530, H)),
      [
        R("Sample paper Q28: weights from −1 to 1 are stored as 16 evenly spaced values, including both ends. Each dot is one allowed value.", [mark("u0", "u15")]),
        R("16 dots make ++15 gaps++, not 16, so the step is 2 ÷ 15 = 0.133. Dot k sits at −1 + k × 0.133, for k = 0 to 15.", [unmark("u0", "u15"), appear("st")]),
        R("Near 0.5: dots 10, 11 and 12 are 0.333, 0.467 and 0.600.", [appear("l10", "l11", "l12")]),
        R("Store w = 0.5. It sits (0.5 + 1) ÷ 0.133 = 11.25 steps up, so the nearest is dot 11: 0.467, 0.033 away. ==0.600 is 0.100 away==.", [appear("w", "k", "e"), mark("u11")], "Gaps = levels − 1."),
      ], { source: `${SP} Section A Q28` }),
    S("c09-build2", "build", "8-bit integers: scale by the biggest value",
      tbl("absmax", { hidden: cells(ABH, ABC), reason: "scale = 127 ÷ max|x| = 127 ÷ 2.4 = 52.92" }),
      [
        R("Real weights can be bigger than 1. An 8-bit integer stores whole numbers from −127 to 127. Take 0.5, −1.2, 0.3 and 2.4. The biggest size, ignoring sign, is 2.4.", []),
        R("Pick a scale so 2.4 lands on 127: 127 ÷ 2.4 = 52.92. Multiply every weight by it.", [appear(...ABH.map((h) => `${h}:× scale`))]),
        R("Round: 26, −64, 16, 127. −63.5 is half-way; halves round away from zero. ++Only these integers are stored.++", [appear(...ABH.map((h) => `${h}:stored q`))]),
        R("To use them, divide back by the scale: 0.491, −1.209, 0.302, 2.400.", [appear(...ABH.map((h) => `${h}:q ÷ scale`))]),
        R("Errors stay at 0.009 or less, using one byte per weight, not four.", [appear(...ABH.map((h) => `${h}:error`)), mark("0.5:error", "−1.2:error")]),
      ], { source: "Block 08 notes, absmax example (new example)" }),
    S("c09-build3", "build", "Put the levels where the weights are",
      st(code("bell", "▁▁▂▃▅▇█▇▅▃▂▁▁", 500, 60),
        label("bl", "how many weights have each value: most sit near 0", 500, 115),
        dots("e", UNI, 200, { hidden: true }),
        label("el", "even gaps: few values where most weights are", 500, 255, { tone: "trap", hidden: true }),
        dots("n", NF4, 360, { hidden: true }),
        label("nl", "crowded near 0: each value used about equally often", 500, 415, { tone: "reason", hidden: true }),
        label("ql", "placed at the quantiles of a bell curve", 500, 500, { tone: "muted", hidden: true })),
      [
        R("Trained weights are not spread evenly. Most are close to 0 and only a few are large, a bell shape (a normal distribution).", [mark("bell")]),
        R("Even spacing !!wastes values on the rare large weights!! and leaves few values in the crowded middle, where most rounding happens.", [unmark("bell"), appear(...UNI.map((_, k) => `e${k}`), "el")]),
        R("Smarter: crowd the 16 values near 0, so each one is used about equally often. They are placed at the quantiles of a bell curve: cut it into slices of equal area, one value per slice. ++Less rounding error where it matters.++", [appear(...NF4.map((_, k) => `n${k}`), "nl", "ql")]),
      ], { source: "QLoRA paper (Dettmers et al., 2023), as in the block 08 notes (not in the lecture notes)" }),
    S("c09-name", "name", "Name it: absmax, dequantize, NF4, outlier",
      st(code("am", "scale = 127 ÷ max|x|  →  absmax", 500, 80, H),
        code("dq", "q ÷ scale  →  dequantize", 500, 190, H),
        code("nf", "16 levels at normal quantiles  →  NF4", 500, 300, H),
        code("ol", "one very large weight  →  outlier", 500, 410, H)),
      [
        R("Scaling by the largest absolute value, so it lands on 127, is **absmax** quantization.", [appear("am")]),
        R("Turning stored integers back into ordinary numbers, by dividing by the scale, is to **dequantize**.", [appear("dq")]),
        R("The 4-bit format with its 16 levels at normal quantiles is **NF4**, '4-bit NormalFloat', from a 2023 paper on 4-bit fine-tuning. A weight far larger than the rest is an **outlier**.", [appear("nf", "ol")]),
      ], { source: "Block 08 notes, Quantization fundamentals (absmax and NF4 are not in the lecture notes)" }),
    S("c09-watch", "watchout", "Watch out: one outlier spoils the rest",
      tbl("absmax24", { hidden: cells(AB24H, ABC), reason: "scale = 127 ÷ 24 = 5.29" }),
      [
        R("Change one weight: 2.4 becomes 24, an outlier. Now the scale is only 127 ÷ 24 = 5.29.", [appear(...row("24", ABC))]),
        R("The small weights get only a few integers between them: 0.5 → 3 → 0.567. !!Errors jump to about 0.07!!, roughly seven times worse than the 0.009 before.", [appear(...cells(["0.5", "−1.2", "0.3"], ABC)), mark("0.5:error", "0.3:error")]),
        R("The fix: quantize in small blocks, say 64 weights each, with ++one scale per block++. An outlier then spoils only its own block.", [unmark("0.5:error", "0.3:error")], "Ek bada number sabki precision kha jaata hai."),
      ], { source: "Block 08 notes, Quantization fundamentals (new example)" }),
    S("c09-check", "check", "Check: round another weight",
      st(code("g", "[−1, 1] · 16 equal levels · w = 0.25", 500, 250)),
      [R("Same steps as Q28: the step size first, then the nearest level.")],
      {
        check: {
          prompt: "Which level is the weight 0.25 stored as?",
          options: ["0.200", "0.333", "0.250", "0.133"],
          answer: 0,
          why: "Step = 2 ÷ 15 = 0.133. Position = (0.25 + 1) ÷ 0.133 = 9.375 steps, so the nearest level is k = 9: −1 + 9 × 2/15 = 0.200, which is 0.05 away. Level 10 is 0.333, which is 0.083 away. So 0.25 is stored as 0.200.",
          wrong: {
            1: "0.333 is level 10. It is 0.083 away; 0.200 is closer.",
            2: "0.250 would be a level only with 16 gaps (step 0.125). 16 levels make 15 gaps.",
            3: "0.133 is the step size, not the level nearest to 0.25.",
          },
        },
        source: `New example in the style of ${SP} Section A Q28`,
      }),
    S("c09-exam", "exam", "Exam line: rounding to levels",
      st(code("a", "step = range ÷ (levels − 1)", 500, 200), code("b", "level = min + round((w − min) ÷ step) × step", 500, 290)),
      [
        R("[[For uniform levels: step = range ÷ (levels − 1); index = (w − min) ÷ step, rounded; level = min + index × step. Q28: 0.5 → 0.467.]]"),
        R("For theory, add absmax (scale = 127 ÷ max|x|, hurt by outliers) and NF4 (levels at normal quantiles, more of them near 0)."),
      ], { source: `${SP} Section A Q28` }),
  ]);

// =====================================================================
// c10 · QLoRA
// =====================================================================
const QMC = ["16-bit base + LoRA", "4-bit base + LoRA"];
const QMH = ["frozen base", "adapters + extras", "total", "fits 24 GB?"];
tables.qmem = {
  corner: "13 B model", cols: QMC,
  rows: [
    { head: "frozen base", cells: ["26 GB", "6.5 GB"] },
    { head: "adapters + extras", cells: ["0.42 GB", "0.42 GB"] },
    { head: "total", cells: ["26.42 GB", "6.92 GB"] },
    { head: "fits 24 GB?", cells: ["no", "yes"] },
  ],
};
C("c10", "QLoRA: a 4-bit base with LoRA adapters",
  "QLoRA = a quantized (commonly 4-bit NF4) frozen base + trainable 16-bit LoRA adapters; the base is dequantized for computation, and only A and B get gradients.",
  [
    S("c10-why", "why", "LoRA's base still does not fit",
      st(code("l", "LoRA: frozen base 13 B × 2 bytes = 26 GB", 500, 120),
        label("nf", "too big for 24 GB", 500, 185, { tone: "trap", hidden: true }),
        code("q", "4-bit base: 13 B × 0.5 bytes = 6.5 GB", 500, 300, H),
        label("idea", "combine the two ideas", 500, 400, { tone: "look", hidden: true })),
      [
        R("LoRA cut the trainable part to a few million numbers, but the frozen base of the 13 B model still takes 26 GB in 16-bit. !!It does not fit on the 24 GB GPU.!!", [appear("nf")]),
        R("Quantization stores the same base in 4-bit: 6.5 GB. So ==combine the two ideas==: a 4-bit frozen base, plus LoRA's small trainable matrices.", [appear("q", "idea")]),
      ], { source: `${NOTES} p. 3 §1.5; ${SP} Section B Q13` }),
    S("c10-build1", "build", "One training step, piece by piece",
      st(box("base", "W₀: 4-bit, frozen", 250, 70, { w: 380 }),
        box("ad", "A, B: 16-bit, trained", 750, 70, { w: 380, hidden: true }),
        box("dq", "dequantize W₀ → bf16", 250, 200, { w: 380, hidden: true }),
        code("h", "h = W₀x + (α / r)·B A x", 500, 330, H),
        box("loss", "loss", 500, 440, { w: 160, hidden: true }),
        label("g", "gradients flow only into A and B", 500, 530, { tone: "reason", hidden: true })),
      [
        R("The base weights W₀ are stored in 4-bit and frozen. This is what makes the base small.", [mark("base")]),
        R("4-bit numbers are too rough to multiply with directly. So in the forward pass each base matrix is dequantized to a 16-bit format such as bf16, used for the multiply, then thrown away.", [unmark("base"), appear("dq"), arrow("base", "dq")]),
        R("The LoRA matrices A and B are kept in 16-bit. The output is the usual LoRA sum.", [appear("ad", "h"), arrow("dq", "h"), arrow("ad", "h")]),
        R("The loss is computed, and ++gradients flow back only into A and B++. The 4-bit base never changes.", [appear("loss", "g"), arrow("h", "loss"), arrow("loss", "ad")]),
      ], { source: `${NOTES} p. 3 §1.5 (the instructor's QLoRA figure)` }),
    S("c10-build2", "build", "The memory, side by side",
      tbl("qmem", { hidden: [...cells(QMH, QMC), "total", "fits 24 GB?"], reason: "adapters: 26,214,400 × 16 bytes ≈ 0.42 GB; activations extra" }),
      [
        R("The 13 B model again. Frozen base: 26 GB in 16-bit for LoRA, 6.5 GB in 4-bit for this method.", [appear(...row("frozen base", QMC))]),
        R("Q13's LoRA trains 26,214,400 numbers (we count them in the last full question). At the full 16 bytes each, that is about 0.42 GB, the same for both.", [appear(...row("adapters + extras", QMC))]),
        R("Totals before activations (the in-between outputs each layer keeps for the backward pass): 26.42 GB against ==6.92 GB==.", [appear("total", ...row("total", QMC))]),
        R("Only the 4-bit version fits in 24 GB, ++with plenty of room left++ for activations.", [appear("fits 24 GB?", ...row("fits 24 GB?", QMC)), tone("trap", "fits 24 GB?:16-bit base + LoRA"), tone("reason", "fits 24 GB?:4-bit base + LoRA")]),
      ], { source: `${SP} Section B Q13; block 08 notes, Example 2` }),
    S("c10-build3", "build", "Three extra memory tricks",
      st(chip("t1", "NF4 levels for the base", 500, 100),
        chip("t2", "the block scales are stored in 8 bits too", 500, 240, H),
        label("t2l", "0.5 → about 0.127 extra bits per weight", 500, 305, { tone: "reason", hidden: true }),
        chip("t3", "optimizer states spill to CPU memory", 500, 420, H),
        label("t3l", "only when the GPU runs short", 500, 485, { tone: "reason", hidden: true })),
      [
        R("The paper behind this method adds three tricks, not in your lecture notes. First, the base uses NF4 levels, crowded near 0 where most weights are.", [mark("t1")]),
        R("Second, every block of 64 weights has its own scale, a 32-bit number: 32 ÷ 64 = 0.5 extra bits per weight. Storing those scales in 8 bits as well cuts this to about 0.127.", [unmark("t1"), appear("t2", "t2l")]),
        R("Third, a long input can make GPU memory spike. Then the optimizer states move to ordinary CPU memory for a moment, ++instead of the run crashing++.", [appear("t3", "t3l")]),
      ], { source: "QLoRA paper, as in the block 08 notes (not in the lecture notes)" }),
    S("c10-name", "name", "Name it: QLoRA and its tricks",
      st(code("q", "4-bit frozen base + LoRA adapters = QLoRA", 500, 100, H),
        code("d", "quantize the scales too = double quantization", 500, 250, H),
        code("p", "spill to CPU when full = paged optimizer", 500, 400, H)),
      [
        R("**QLoRA**, Quantized LoRA: a quantized frozen base, commonly 4-bit, plus trainable LoRA adapters. The base is dequantized for computing; only the adapters train.", [appear("q")]),
        R("Quantizing the block scales as well is **double quantization**. Moving optimizer states to CPU memory when the GPU is full is a **paged optimizer**.", [appear("d", "p")], "QLoRA = 4-bit base + LoRA, bas."),
      ], { source: `${NOTES} p. 3 §1.5; block 08 notes` }),
    S("c10-watch", "watchout", "Watch out: what QLoRA does not do",
      st(code("t1", "“QLoRA trains 4-bit weights”", 500, 100), label("l1", "the 4-bit base is frozen; A, B train in 16-bit", 500, 160, { tone: "trap", hidden: true }),
        code("t2", "“QLoRA always equals full fine-tuning”", 500, 270, H), label("l2", "your teacher warns against assuming this", 500, 330, { tone: "trap", hidden: true }),
        code("t3", "“QLoRA is faster”", 500, 440, H), label("l3", "dequantizing costs time", 500, 500, { tone: "trap", hidden: true })),
      [
        R("Trap 1: !!'QLoRA trains 4-bit weights'!!. No: the 4-bit base is frozen. Only A and B train, in 16-bit.", [appear("l1")]),
        R("Trap 2: 'QLoRA always matches full fine-tuning'. Your teacher lists this as a common mistake. Rounding can cost a little quality.", [appear("t2", "l2")]),
        R("Trap 3: 'it is faster'. Every multiply first dequantizes the base, so it is usually a bit slower. ++Its win is memory, not speed.++", [appear("t3", "l3")]),
      ], { source: `${NOTES} p. 4 (common mistakes); block 08 notes` }),
    S("c10-check", "check", "Check: what QLoRA adds",
      st(code("a", "LoRA  →  QLoRA", 500, 250)),
      [R("A checkpoint question from your teacher's notes, word for word.")],
      {
        check: {
          prompt: "What additional technique does QLoRA use compared with LoRA?",
          options: [
            "Quantization of the frozen base model, commonly to 4 bits",
            "Training every weight of the base model in 4 bits",
            "A higher rank r for the adapters, to make up for lost quality",
            "Removing the base model from memory during training",
          ],
          answer: 0,
          why: "QLoRA keeps LoRA's frozen base and trainable adapters, and adds quantization of that frozen base, commonly 4-bit NF4 with double quantization. The base is dequantized for computation, and only the 16-bit adapters train. That cuts the base's memory to a quarter of 16-bit.",
          wrong: {
            1: "The base stays frozen in QLoRA. Only A and B train.",
            2: "The rank is chosen as in LoRA; QLoRA's addition is quantization.",
            3: "The base must still be loaded; QLoRA stores it in fewer bits.",
          },
        },
        source: `${NOTES} p. 4, checkpoint 5`,
      }),
    S("c10-exam", "exam", "Exam line: define QLoRA",
      st(code("a", "QLoRA = 4-bit frozen base + LoRA", 500, 200), code("b", "dequantize to bf16 for compute", 500, 290)),
      [
        R("[[QLoRA combines a quantized frozen base (commonly 4-bit) with trainable LoRA adapters; the base is dequantized to a higher-precision compute type, and gradients reach only the adapters.]]"),
        R("For extra marks name NF4, double quantization and paged optimizers, and the trade-off: least memory, a possible small quality loss."),
      ], { source: `${NOTES} p. 3 §1.5` }),
  ]);

// =====================================================================
// c11 · Full vs LoRA vs QLoRA
// =====================================================================
const CMC = ["base weights", "trains", "bytes per base weight", "trade-off"];
const CMH = ["full fine-tuning", "LoRA", "QLoRA"];
tables.cmp = {
  corner: "method", cols: CMC,
  rows: [
    { head: "full fine-tuning", cells: ["updated", "all weights", "≈16", "flexible; forgetting risk; a copy per task"] },
    { head: "LoRA", cells: ["frozen, 16-bit", "A and B only", "2", "small trainable state; base still loaded"] },
    { head: "QLoRA", cells: ["frozen, 4-bit", "A and B only", "0.5", "least memory; small rounding loss; slower"] },
  ],
};
const DCC = ["full", "LoRA", "QLoRA", "choose"];
const DCH = ["7 B on 24 GB", "70 B on 48 GB"];
tables.decide = {
  corner: "job", cols: DCC,
  rows: [
    { head: "7 B on 24 GB", cells: ["112 GB ✗", "14 GB ✓", "3.5 GB ✓", "LoRA"] },
    { head: "70 B on 48 GB", cells: ["1,120 GB ✗", "140 GB ✗", "35 GB ✓", "QLoRA"] },
  ],
};
C("c11", "Full fine-tuning vs LoRA vs QLoRA",
  "Compare base weights, what trains, memory and trade-offs; recommend the method with the least compromise that fits the GPU, backed by memory numbers.",
  [
    S("c11-why", "why", "Three methods, one decision",
      st(box("f", "full fine-tuning", 180, 200, { w: 280 }), box("l", "LoRA", 500, 200, { w: 280 }), box("q", "QLoRA", 820, 200, { w: 280 }),
        label("ask", "compare them, then recommend one with reasons", 500, 330, { tone: "look", hidden: true })),
      [
        R("You now know three ways to adapt a model. Sample paper Q13(c) asks you to ==compare them and recommend one with reasons==.", [appear("ask")]),
        R("A marker wants two things: a clear comparison table, and a recommendation ++backed by memory numbers++, not by taste. We build both.", [mark("f", "l", "q")]),
      ], { source: `${SP} Section B Q13(c)` }),
    S("c11-build1", "build", "The comparison table, row by row",
      tbl("cmp", { hidden: cells(CMH, CMC) }),
      [
        R("Full fine-tuning: every weight is updated, so each needs about 16 bytes while training. Most flexible, but it risks forgetting and needs a full copy per task.", [appear(...row("full fine-tuning", CMC))]),
        R("LoRA: the base is frozen in 16-bit, 2 bytes per weight; only A and B train. Small trainable state, but the base must still be loaded.", [appear(...row("LoRA", CMC))]),
        R("QLoRA: the base is frozen and 4-bit, half a byte per weight; only A and B train. ++Least memory++, with a possible small rounding loss and slower steps.", [appear(...row("QLoRA", CMC))]),
      ], { source: `${NOTES} p. 3 (the instructor's comparison table)` }),
    S("c11-build2", "build", "Recommend with numbers",
      tbl("decide", { hidden: [...cells(DCH, DCC), "70 B on 48 GB"], reason: "full ≈16 B, LoRA 2 B, QLoRA 0.5 B per weight (+ small adapters)" }),
      [
        R("A 7 B model on a 24 GB GPU. Full: 7 B × 16 = 112 GB, no. LoRA: 14 GB, yes. QLoRA: 3.5 GB, yes.", [appear(...row("7 B on 24 GB", DCC.slice(0, 3)))]),
        R("Both adapter methods fit. Choose LoRA: its 16-bit base has ++no rounding loss++, and 10 GB are left for activations.", [appear("7 B on 24 GB:choose"), mark("7 B on 24 GB:choose")]),
        R("A 70 B model on a 48 GB GPU. Full: 1,120 GB. LoRA: 140 GB. Both too big. QLoRA: 35 GB fits.", [unmark("7 B on 24 GB:choose"), appear("70 B on 48 GB", ...row("70 B on 48 GB", DCC.slice(0, 3)))]),
        R("So choose QLoRA, and name its trade-off: a possible small quality loss from rounding.", [appear("70 B on 48 GB:choose"), mark("70 B on 48 GB:choose")], "Jo fit ho, usme sabse kam samjhauta."),
      ], { source: "Block 08 notes, Exam recipe E (new examples)" }),
    S("c11-name", "name", "Name it: the recommendation rule",
      st(code("r1", "1. memory for each method", 500, 120), code("r2", "2. which ones fit the GPU?", 500, 220),
        code("r3", "3. least compromise that fits", 500, 320), code("r4", "4. name its trade-off", 500, 420)),
      [
        R("The rule, as four lines you can write. First, work out each method's memory: about 16, 2 and 0.5 bytes per base weight. Second, see which ones fit the GPU.", [mark("r1", "r2")]),
        R("Third, pick the one with the least compromise that fits. Full fine-tuning needs a cluster; LoRA suits when its 16-bit base fits; QLoRA when only 4-bit fits. Fourth, name its trade-off.", [unmark("r1", "r2"), mark("r3", "r4")]),
      ], { source: "Block 08 notes, Exam recipe E" }),
    S("c11-check", "check", "Check: a 30 B model on 24 GB",
      st(code("g", "30 B weights · one 24 GB GPU", 500, 250)),
      [R("Work out each method's memory, then apply the rule.")],
      {
        check: {
          prompt: "Which method should the team choose?",
          options: ["QLoRA", "LoRA", "Full fine-tuning", "None of them can fit"],
          answer: 0,
          why: "Full: 30 B × 16 bytes = 480 GB. LoRA's 16-bit base: 30 B × 2 = 60 GB. Both are far above 24 GB. QLoRA's 4-bit base: 30 B × 0.5 = 15 GB, plus small adapters, which fits. So QLoRA, accepting a possible small rounding loss.",
          wrong: {
            1: "LoRA's frozen base is 60 GB in 16-bit. It must be loaded, so it cannot fit in 24 GB.",
            2: "Full fine-tuning needs about 480 GB.",
            3: "QLoRA's base is 15 GB, which fits.",
          },
        },
        source: "New example in the style of Sample Paper Section B Q13(c)",
      }),
    S("c11-exam", "exam", "Exam line: compare and recommend",
      st(code("a", "table: base · trains · memory · trade-off", 500, 200), code("b", "then: numbers → fits? → choose", 500, 290)),
      [
        R("[[Draw the three-row table (base weights, what trains, memory, trade-off), then recommend with memory numbers: the method with the least compromise that fits the GPU.]]"),
        R("For Q13 itself: 208 GB and 26 GB do not fit in 24 GB, 6.5 GB does, so QLoRA."),
      ], { source: `${NOTES} p. 3; ${SP} Section B Q13(c)` }),
  ]);

// =====================================================================
// c12 · Workflow and applications (videos.json gap item)
// =====================================================================
const WF = [
  ["s1", "1 · choose a base model", 250, 90], ["s2", "2 · collect, clean, split data", 250, 200],
  ["s3", "3 · tokenize, template, mask", 250, 310], ["s4", "4 · configure LoRA (r, α, targets)", 250, 420],
  ["s5", "5 · train, watch validation loss", 750, 90], ["s6", "6 · evaluate on held-out prompts", 750, 200],
  ["s7", "7 · optional: align (RLHF / DPO)", 750, 310], ["s8", "8 · merge or serve adapter; monitor", 750, 420],
];
const wfBoxes = (shown) => WF.map(([id, t, x, y]) => box(id, t, x, y, { w: 460, ...(shown.includes(id) ? {} : H) }));
const codeL = (id, t, left, y, o = {}) => code(id, t, left + (Array.from(t).length * 18 + 16) / 2, y, o);
C("c12", "Fine-tuning workflow and applications",
  "Workflow: base model → curated data (clean, split) → tokenize and mask → LoRA config → train → evaluate held-out → optional alignment → merge or serve, monitor. Use RAG, not fine-tuning, for changing facts.",
  [
    S("c12-why", "why", "From a base model to a working assistant",
      st(box("a", "base model", 200, 250, { w: 240 }), box("b", "deployed assistant", 780, 250, { w: 320 }),
        label("q", "what happens in between, in order?", 500, 360, { tone: "look", hidden: true })),
      [
        R("Sample paper Q13(d) asks you to outline the workflow from a pre-trained model to a deployed model that follows instructions.", [mark("a", "b")]),
        R("You know every piece already. Now we ==put the pieces in order==, as eight steps you can write from memory, and see where fine-tuning is the wrong tool.", [unmark("a", "b"), appear("q"), arrow("a", "b")]),
      ], { source: `${SP} Section B Q13(d)` }),
    S("c12-build1", "build", "Steps 1 to 4: get ready",
      st(wfBoxes([])),
      [
        R("Step 1: choose a base model. Its size must fit your hardware, and its licence must allow your use.", [appear("s1")]),
        R("Step 2: collect (instruction, input, output) records; remove duplicates, leaks and private data; split into train, validation and test.", [appear("s2")]),
        R("Step 3: tokenize with the model's own tokenizer, wrap each record in its chat template (the fixed text the model expects around a message), and mask the prompt labels.", [appear("s3")]),
        R("Step 4: configure LoRA: rank r, α, dropout and target grids. For QLoRA, ++load the base in 4-bit first++.", [appear("s4")]),
      ], { source: `${NOTES} pp. 2–4 (§1.2, §1.6)` }),
    S("c12-build2", "build", "Steps 5 to 8: train, check, ship",
      st(wfBoxes(["s1", "s2", "s3", "s4"]).map((b) => ({ ...b, dimmed: true }))),
      [
        R("Step 5: train with a modest learning rate, watching the loss on the validation set. Too high a rate damages what pre-training built.", [appear("s5")]),
        R("Step 6: evaluate on held-out prompts, with task metrics and human checks. ++A falling training loss alone proves little.++", [appear("s6")]),
        R("Step 7, optional: align the model with human preference data using RLHF or DPO, which is block 09.", [appear("s7")]),
        R("Step 8: merge the adapter into W₀, or serve the base plus a small adapter per task. Then keep monitoring real use.", [appear("s8"), undim("s1", "s2", "s3", "s4")], "Data → train → test → deploy."),
      ], { source: `${NOTES} pp. 2–4; ${SP} Section B Q13(d)` }),
    S("c12-build3", "build", "Step 4 in your teacher's code",
      st(codeL("c0", "config = LoraConfig(", 40, 60),
        codeL("c1", "  task_type=TaskType.CAUSAL_LM,", 40, 120),
        codeL("c2", "  r=8,", 40, 180), codeL("c3", "  lora_alpha=16,", 40, 240),
        codeL("c4", "  lora_dropout=0.05,", 40, 300),
        codeL("c5", "  target_modules=[\"q_proj\", \"v_proj\"])", 40, 360),
        label("a2", "rank r = 8", 880, 180, H), label("a3", "α / r = 16 / 8 = 2", 870, 240, H),
        label("a4", "drop 5% of inputs", 880, 300, H), label("a5", "W_Q and W_V", 880, 360, H),
        codeL("pt", "model.print_trainable_parameters()", 40, 460, H),
        label("ptl", "prints the trainable count and its %", 500, 530, { tone: "reason", hidden: true })),
      [
        R("This is the setup from your teacher's notes. task_type says the model is a causal, next-token model like GPT.", [mark("c0", "c1")]),
        R("r=8 is the rank, and lora_alpha=16 is α, so the scaling factor is 16 / 8 = 2.", [unmark("c0", "c1"), appear("a2", "a3"), mark("c2", "c3")]),
        R("lora_dropout=0.05 randomly drops 5% of the adapter's inputs while training, which fights overfitting. target_modules picks the grids that get A and B.", [unmark("c2", "c3"), appear("a4", "a5")]),
        R("Finally the model prints its trainable count and percentage: ++the same sum you did by hand++.", [appear("pt", "ptl")]),
      ], { source: `${NOTES} p. 4 §1.6` }),
    S("c12-build4", "build", "Where it pays off, and where it does not",
      st(chip("u1", "legal or medical assistant", 250, 70), chip("u2", "always-JSON output", 740, 70),
        chip("u3", "a house tone for support", 250, 160), chip("u4", "classify or extract", 740, 160),
        chip("u5", "company code style", 250, 250), chip("u6", "a low-resource language", 740, 250),
        chip("no", "facts that change every week", 500, 380, { tone: "trap", hidden: true }),
        label("nl", "look them up at answer time instead (block 11)", 500, 450, { tone: "reason", hidden: true }),
        label("qt", "“fine-tuning changes how a model responds”", 500, 530, { tone: "muted", hidden: true })),
      [
        R("Fine-tuning pays off when the job is a way of answering. Think of domain words, a fixed output format, a tone, classifying, a company's code style, or a rare language.", [mark("u1", "u2", "u3")]),
        R("It is the wrong tool for !!facts that change every week!!, such as prices. Training them in is slow, and the model soon goes out of date.", [unmark("u1", "u2", "u3"), appear("no")]),
        R("For those, the system looks the facts up and hands them to the model when the question arrives, which is block 11. Your teacher's rule: ++fine-tuning changes how a model responds++.", [appear("nl", "qt")]),
      ], { source: `${NOTES} p. 12 (rule of thumb); block 08 notes, Applications` }),
    S("c12-name", "name", "Name it: RAG, and the rule of thumb",
      st(code("r", "look up facts at answer time = RAG", 500, 150, H),
        label("q", "“Fine-tuning changes how a model responds; RAG supplies what it should consult.”", 500, 260, { tone: "reason", hidden: true }),
        label("c", "they can be combined", 500, 330, H)),
      [
        R("Looking up documents and giving them to the model at answer time is **RAG**, retrieval-augmented generation. Block 11 builds it.", [appear("r")]),
        R("Your teacher's rule of thumb, worth quoting: ++fine-tuning changes how a model responds; RAG supplies what it should consult++. The two can be combined: a fine-tuned model that also reads retrieved documents.", [appear("q", "c")]),
      ], { source: `${NOTES} p. 12` }),
    S("c12-watch", "watchout", "Watch out: five mistakes your teacher lists",
      st(chip("m1", "loss on prompt tokens", 260, 80), chip("m2", "learning rate too high", 740, 80),
        chip("m3", "judging by training loss only", 500, 180),
        chip("m4", "“adapters mean no base needed”", 500, 280),
        chip("m5", "“QLoRA always equals full”", 500, 380),
        label("fix", "each one appeared in this block", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Your teacher's notes end the module with five common mistakes. Two are about training: !!putting loss on the prompt tokens!! when answer-only SFT was meant, and a learning rate so high it damages pre-trained skills.", [mark("m1", "m2")]),
        R("One is about checking: judging success by training loss instead of held-out prompts.", [unmark("m1", "m2"), mark("m3")]),
        R("Two are about memory and quality: thinking adapters remove the need to load the base, and assuming QLoRA always matches full fine-tuning. ++You met each one in this block.++", [unmark("m3"), mark("m4", "m5"), appear("fix")]),
      ], { source: `${NOTES} p. 4 §1.7` }),
    S("c12-check", "check", "Check: a too-quick launch",
      st(code("g", "training loss: 2.1 → 0.4  ⇒  deploy!", 500, 250)),
      [R("A team sees the training loss fall steadily and deploys at once. Which mistake is this?")],
      {
        check: {
          prompt: "What should the team have done before deploying?",
          options: [
            "Evaluate on held-out prompts, not judge by the training loss alone",
            "Raise the learning rate so the loss falls even faster",
            "Put the loss on the prompt tokens as well",
            "Remove the base model, since the adapter now holds the skill",
          ],
          answer: 0,
          why: "A falling training loss only shows the model fits its training records; it may be memorising them. Step 6 of the workflow evaluates on held-out prompts, with task metrics and human checks. 'Judging success only by training loss' is one of the common mistakes in your teacher's notes.",
          wrong: {
            1: "A too-high learning rate is another listed mistake; it damages pre-trained behaviour.",
            2: "Loss on prompt tokens is a mistake when answer-only SFT is intended.",
            3: "The frozen base must still be loaded; the adapter only adds to it.",
          },
        },
        source: `${NOTES} p. 4 §1.7`,
      }),
    S("c12-exam", "exam", "Exam line: the workflow",
      st(code("a", "base → data → tokenize, mask → LoRA config", 500, 200), code("b", "→ train → evaluate → align? → merge, monitor", 500, 290)),
      [
        R("[[Outline: choose a base model → curate and split data → tokenize, template, mask prompts → configure LoRA or QLoRA → train → evaluate on held-out prompts → optional RLHF/DPO → merge or serve the adapter, and monitor.]]"),
        R("Add one application and the RAG rule of thumb for facts that change."),
      ], { source: `${SP} Section B Q13(d)` }),
  ]);

// =====================================================================
// c13 · One full question: Sample Paper Section B Q13 (faded)
// =====================================================================
C("c13", "One full question, start to finish",
  "Section B Q13: (a) 26 GB vs 6.5 GB; (b) 16 × 10,240 × 4 × 40 = 26,214,400 ≈ 0.20%; (c) table + QLoRA with numbers; (d) the eight-step workflow.",
  [
    S("c13-why", "why", "The block's long question",
      st(box("a", "(a) memory 16-bit, 4-bit", 270, 150, { w: 400 }), box("b", "(b) LoRA count and %", 730, 150, { w: 400 }),
        box("c", "(c) compare, recommend", 270, 330, { w: 400 }), box("d", "(d) workflow", 730, 330, { w: 400 }),
        label("g", "13 B model · one 24 GB GPU · r = 16 · 4 × (5,120 × 5,120) · 40 layers", 500, 470, { tone: "look" })),
      [
        R("Sample paper Section B Q13 is this block's long question. A company adapts a 13-billion-parameter model on a single 24 GB GPU.", [mark("a", "b", "c", "d")]),
        R("LoRA of rank 16 goes on the four attention matrices, each 5,120 × 5,120, in each of 40 layers. ++First a worked answer, then blanks, then your turn.++", [unmark("a", "b", "c", "d")]),
      ], { source: `${SP} Section B Q13` }),
    S("c13-build1", "build", "Worked: parts (a) and (b)",
      st(code("a1", "(a) 16-bit: 13 × 10⁹ × 2 B = 26 GB > 24", 500, 50),
        code("a2", "4-bit: 13 × 10⁹ × 0.5 B = 6.5 GB", 500, 120, H),
        code("b1", "(b) per matrix: 16 × (5,120 + 5,120) = 163,840", 500, 230, H),
        code("b2", "per layer: 4 × 163,840 = 655,360", 500, 300, H),
        code("b3", "40 layers: 40 × 655,360 = 26,214,400", 500, 370, H),
        code("b4", "% = 26,214,400 ÷ (13 × 10⁹) × 100 ≈ 0.20%", 500, 440, H)),
      [
        R("Part (a): in 16-bit, 13 × 10⁹ weights × 2 bytes = 26 GB, more than the 24 GB GPU.", [mark("a1")]),
        R("In 4-bit, × 0.5 bytes = 6.5 GB.", [unmark("a1"), appear("a2")]),
        R("Part (b), shapes first: each matrix is 5,120 × 5,120 with r = 16, so 16 × (5,120 + 5,120) = 163,840 per matrix.", [appear("b1")]),
        R("Four matrices per layer: 655,360. Forty layers: 26,214,400 trainable parameters.", [appear("b2", "b3")]),
        R("% of the full model: 26,214,400 ÷ 13,000,000,000 × 100 ≈ 0.20%. ++Divide by the whole model++, not by one matrix.", [appear("b4"), mark("b4")]),
      ], { source: `${SP} Section B Q13(a), (b); block 08 notes, Example 2` }),
    S("c13-build2", "build", "Worked: parts (c) and (d)",
      st(code("c1", "(c) full: 13 B × 16 B ≈ 208 GB ✗", 500, 50),
        code("c2", "LoRA: 26 GB frozen base ✗", 500, 120, H),
        code("c3", "QLoRA: 6.5 + 0.42 GB + activations ✓", 500, 190, H),
        label("rec", "recommend QLoRA; trade-off: small possible rounding loss", 500, 260, { tone: "reason", hidden: true }),
        code("d1", "(d) base → data → tokenize, mask", 500, 370, H),
        code("d2", "→ 4-bit + LoRA → train → evaluate", 500, 440, H),
        code("d3", "→ align? → merge or serve, monitor", 500, 510, H)),
      [
        R("Part (c): draw the three-row comparison table, then the numbers. Full fine-tuning: 13 B × 16 bytes ≈ 208 GB. Impossible.", [mark("c1")]),
        R("LoRA: the frozen base alone is 26 GB in 16-bit. It does not fit either.", [unmark("c1"), appear("c2")]),
        R("QLoRA: 6.5 GB base + about 0.42 GB for the adapters and their extras, plus activations. It fits. ++Recommend QLoRA++, and name the trade-off.", [appear("c3", "rec")]),
        R("Part (d): the eight workflow steps, written as a chain, with step 4 as 'load in 4-bit, add LoRA r = 16'.", [appear("d1", "d2", "d3")]),
      ], { source: `${SP} Section B Q13(c), (d); block 08 notes, Example 2` }),
    S("c13-build3", "build", "Blanks: the same steps, new numbers",
      st(label("g", "7 B model · 12 GB GPU · r = 8 · 4 × (4,096 × 4,096) · 32 layers", 500, 40),
        code("b1", "16-bit: 7 × 10⁹ × 2 B = ?", 500, 110),
        code("b2", "4-bit: 7 × 10⁹ × 0.5 B = ?", 500, 180),
        code("b3", "per matrix: 8 × (4,096 + 4,096) = ?", 500, 270),
        code("b4", "per layer: 4 × 65,536 = ?", 500, 340),
        code("b5", "32 layers: 32 × 262,144 = ?", 500, 410),
        code("b6", "% = 8,388,608 ÷ (7 × 10⁹) × 100 ≈ ?", 500, 480)),
      [
        R("Your turn. Work each blank on paper, then press Continue to check it. Start with part (a) for both formats.", []),
        R("16-bit: 14 GB, more than 12 GB. 4-bit: 3.5 GB, which fits.", [set("b1", "16-bit: 7 × 10⁹ × 2 B = 14 GB ✗"), set("b2", "4-bit: 7 × 10⁹ × 0.5 B = 3.5 GB ✓")]),
        R("Per matrix: 8 × 8,192 = 65,536.", [set("b3", "per matrix: 8 × (4,096 + 4,096) = 65,536")]),
        R("Per layer, four matrices: 262,144.", [set("b4", "per layer: 4 × 65,536 = 262,144")]),
        R("All 32 layers: 8,388,608.", [set("b5", "32 layers: 32 × 262,144 = 8,388,608")]),
        R("% of the model: about 0.12%.", [set("b6", "% = 8,388,608 ÷ (7 × 10⁹) × 100 ≈ 0.12%")], "Shapes → per matrix → × matrices → × layers → %."),
      ], { source: "New example in the style of Sample Paper Section B Q13" }),
    S("c13-build4", "build", "With support: parts (c) and (d)",
      st(code("c1", "(c) full ≈ 7 B × 16 B = ___ ✗", 500, 70),
        code("c2", "LoRA base ___ > 12 GB ✗", 500, 160),
        code("c3", "QLoRA base ___ ✓ → recommend ___", 500, 250),
        code("d1", "(d) ___ → mask → ___ → train → ___", 500, 370),
        label("tip", "write your words first, then press Continue", 500, 470, { tone: "muted" })),
      [
        R("Now part (c) with the same 7 B model and 12 GB GPU. Fill each blank on paper first.", []),
        R("Full fine-tuning needs about 112 GB, and LoRA's 16-bit base is 14 GB: neither fits in 12 GB.", [set("c1", "(c) full ≈ 7 B × 16 B = 112 GB ✗"), set("c2", "LoRA base 14 GB > 12 GB ✗")]),
        R("QLoRA's base is 3.5 GB, so recommend QLoRA, with its small possible rounding loss.", [set("c3", "QLoRA base 3.5 GB ✓ → recommend QLoRA")]),
        R("Part (d): base model → curated, split data → tokenize and mask → 4-bit base + LoRA → train → evaluate on held-out prompts → merge or serve.", [set("d1", "(d) data → mask → 4-bit + LoRA → train → evaluate")]),
      ], { source: "New example in the style of Sample Paper Section B Q13(c), (d)" }),
    S("c13-name", "name", "Name it: the answer layout",
      st(code("l1", "(a) params × bytes, both formats, vs GPU", 500, 100),
        code("l2", "(b) shapes → per matrix → × 4 × 40 → %", 500, 200),
        code("l3", "(c) table + numbers + choice + trade-off", 500, 300),
        code("l4", "(d) eight steps as a chain", 500, 400)),
      [
        R("A full answer has four labelled parts. (a) is two multiplications compared with the GPU. (b) is shapes, then the count, multiplied up, then the % of the whole model.", [mark("l1", "l2")]),
        R("(c) is the comparison table, each method's memory, a clear choice and its trade-off. (d) is the eight-step chain. ++Label each part++: markers scan for (a), (b), (c), (d).", [unmark("l1", "l2"), mark("l3", "l4")]),
      ], { source: `${SP} Section B Q13` }),
    S("c13-check", "check", "Check: a fresh part (b)",
      st(code("g", "r = 4 · 2 matrices of 2,048 × 2,048 · 24 layers", 500, 250)),
      [R("Count the LoRA parameters for the whole model, as in part (b).")],
      {
        check: {
          prompt: "How many trainable parameters does LoRA add in total?",
          options: ["786,432", "393,216", "16,384", "201,326,592"],
          answer: 0,
          why: "Per matrix: 4 × (2,048 + 2,048) = 16,384. Two matrices per layer: 32,768. Twenty-four layers: 24 × 32,768 = 786,432. Full training of the same matrices would update 2,048² × 2 × 24 = 201,326,592 weights, 256 times more.",
          wrong: {
            1: "393,216 counts one matrix per layer. There are two.",
            2: "16,384 is one matrix. Multiply by matrices and layers.",
            3: "201,326,592 is the full count for those matrices, not LoRA's.",
          },
        },
        source: "New example in the style of Sample Paper Section B Q13(b)",
      }),
    S("c13-exam", "exam", "Exam line: practise the long question",
      st(code("a", "26 GB / 6.5 GB · 26,214,400 ≈ 0.20% · QLoRA", 500, 250)),
      [
        R("[[Q13 answers: (a) 26 GB and 6.5 GB; (b) 26,214,400 trainable, about 0.20%; (c) the table, then QLoRA because only the 4-bit base fits; (d) the eight-step workflow.]]"),
        R("Practise (a) and (b) until the lines are automatic. They are quick, sure marks."),
      ], { source: `${SP} Section B Q13` }),
  ]);

// =====================================================================
// c14 · Recap and exam card
// =====================================================================
C("c14", "Recap and the exam card",
  "SFT objective, LoRA formula and count, α/r, bytes per parameter, uniform levels, QLoRA, the comparison and the workflow.",
  [
    S("c14-recap1", "recap", "Recap: teaching a base model a job",
      st(code("r1", "pre-training → base model → fine-tuning", 500, 70),
        code("r2", "L_SFT = − Σₜ log P_θ(yₜ | x, y<t)", 500, 160),
        code("r3", "instruction tuning = SFT on many tasks", 500, 250),
        code("r4", "full: ≈16 bytes per weight", 500, 340),
        code("r5", "PEFT: freeze base, train a little", 500, 430)),
      [
        R("Pre-training learns language from huge raw text; fine-tuning continues from the base model on a small curated dataset. SFT grades only the answer tokens. Instruction tuning is SFT on many tasks phrased as instructions.", [mark("r1", "r2")]),
        R("Full fine-tuning moves every weight: about 16 bytes each, with forgetting risk. PEFT freezes the base and trains a small adapter, but the base must still be loaded.", [unmark("r1", "r2"), mark("r4", "r5")]),
      ], { source: `${NOTES} pp. 2–3` }),
    S("c14-recap2", "recap", "Recap: LoRA, quantization, QLoRA",
      st(code("s1", "W′ = W₀ + (α / r) · B A", 500, 70),
        code("s2", "count = r (d_in + d_out) per matrix", 500, 160),
        code("s3", "bytes: 4 · 2 · 1 · 0.5", 500, 250),
        code("s4", "step = range ÷ (levels − 1)", 500, 340),
        code("s5", "QLoRA = 4-bit frozen base + LoRA", 500, 430)),
      [
        R("LoRA freezes W₀ and trains two thin matrices; the update is scaled by α / r, starts at zero because B = 0, and can be merged after training. Count r (d_in + d_out) per matrix.", [mark("s1", "s2")]),
        R("Quantization stores weights in fewer bits, rounded to levels. QLoRA puts LoRA on a 4-bit frozen base, the lowest-memory choice.", [unmark("s1", "s2"), mark("s3", "s5")]),
      ], { source: `${NOTES} p. 3` }),
    S("c14-exam", "exam", "Exam card",
      st(code("e1", "α / r × BA entry (16/4 × 0.03 = 0.12)", 500, 70),
        code("e2", "0.5 → 0.467 (16 levels, step 2/15)", 500, 160),
        code("e3", "4,096², r = 8 → 65,536 (256×)", 500, 250),
        code("e4", "13 B: 26 GB / 6.5 GB → QLoRA", 500, 340),
        code("e5", "ignores instructions → instruction tuning", 500, 430)),
      [
        R("[[Numericals: α / r times a BA entry; the nearest uniform level; the LoRA count and % of the whole model; weight memory in 16-bit and 4-bit.]]"),
        R("[[Theory: the SFT objective with its terms; why fine-tuning is cheaper; why base weights are frozen; what QLoRA adds; the comparison table; the workflow.]] Then go to Practice."),
      ], { source: "Block 08 notes, Exam recipe" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "pre-training": "The first, costly stage: learning general language from a huge unlabelled text corpus by predicting the next token, starting from random weights.",
  "base model": "The model that pre-training produces; it continues text but has not been taught a particular job.",
  "fine-tuning": "Continuing training from a pre-trained model's weights on a small curated dataset, to adapt its behaviour, task, domain or style.",
  "curated dataset": "A small set of examples chosen and cleaned by people: representative prompts, accurate answers, no duplicates, leaks or private data.",
  "SFT": "Supervised fine-tuning: training on (prompt, ideal answer) pairs with L_SFT = − Σₜ log P_θ(yₜ | x, y<t).",
  "teacher forcing": "Giving the model the correct earlier tokens at every training step, whatever it would have predicted.",
  "loss masking": "Switching off the labels of the prompt tokens so only the answer tokens add to the loss (answer-only SFT).",
  "instruction tuning": "SFT on many different tasks written as (instruction, response) pairs, so the model learns to follow instructions in general.",
  "full fine-tuning": "Fine-tuning that updates all or most weights; needs memory for weights, gradients and optimizer states.",
  "optimizer state": "Extra numbers the training algorithm keeps for every trained weight, e.g. Adam's two running averages.",
  "catastrophic forgetting": "Losing useful pre-trained abilities because fine-tuning changed the weights too much.",
  "freeze": "To lock weights so training never changes them; frozen weights need no gradients or optimizer states.",
  "PEFT": "Parameter-efficient fine-tuning: freeze most weights and train only a small subset or a few new parameters.",
  "adapter": "A small set of trainable parameters added to a frozen model, e.g. LoRA's A and B.",
  "rank": "The number of independent patterns in a matrix; a rank-r d_out × d_in matrix equals (d_out × r)(r × d_in).",
  "LoRA": "Low-Rank Adaptation: freeze W₀ and learn the update as BA, two thin matrices of small rank r: W′ = W₀ + (α/r)·BA.",
  "scaling factor": "α / r in LoRA: it multiplies BA before it is added to W₀ (α = lora_alpha, chosen by you).",
  "merging": "Adding (α/r)·BA into W₀ once after training, so the model runs with no extra delay.",
  "saving factor": "Full count ÷ LoRA count: how many times fewer parameters LoRA trains (e.g. 256×).",
  "quantization": "Storing numbers with fewer bits by rounding each to the nearest allowed value; saves memory, adds a small error.",
  "quantization level": "One of the allowed values in a quantized format; b bits give 2^b levels.",
  "fp32": "32-bit floating point: 4 bytes per number.",
  "fp16": "16-bit floating point: 2 bytes per number (bf16 is a 16-bit variant with a wider range).",
  "int8": "8-bit integer: 1 byte per number, 256 values (absmax uses −127 … 127).",
  "absmax": "Quantization that scales by the largest absolute value: scale = 127 ÷ max|x|, q = round(x × scale).",
  "dequantize": "Turn stored integers back into ordinary numbers by dividing by the scale (q ÷ scale).",
  "outlier": "A weight much larger than the rest; in absmax it stretches the scale and makes small weights coarse.",
  "NF4": "4-bit NormalFloat (QLoRA paper): 16 levels at the quantiles of a normal distribution, crowded near 0.",
  "QLoRA": "Quantized LoRA: a quantized (commonly 4-bit) frozen base plus trainable LoRA adapters; the base is dequantized for computing.",
  "double quantization": "Quantizing the per-block scale constants as well, cutting their cost from 0.5 to about 0.127 bits per weight.",
  "paged optimizer": "Moving optimizer states to CPU memory when the GPU runs short, so training does not crash.",
  "RAG": "Retrieval-augmented generation: look up documents and give them to the model at answer time (block 11).",
};

const walk = {
  version: 2,
  title: "GPT fine-tuning: SFT, LoRA and QLoRA",
  glossary,
  concepts,
  data: { tables },
};
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`wrote walk.json: ${concepts.length} concepts, ${n} scenes, ${Object.keys(tables).length} tables`);
