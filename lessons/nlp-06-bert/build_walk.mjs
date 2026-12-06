// Generates walk.json for NLP block 06, BERT (walkthrough v2, research/walkthrough-v2/spec.md §7).
// Edit this file, then run:  node lessons/nlp-06-bert/build_walk.mjs
// and check with:            node lessons/nlp-06-bert/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Table stages use data.tables (cells "<head>:<col>"). No lesson.js and no film: no legacyStep.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), char = E("char");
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
const mark = (...ids) => ({ do: "mark", ids });
const unmark = (...ids) => ({ do: "unmark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const group = (into, ...ids) => ({ do: "group", ids, into });

const YR = (s) => "Yaad rakho: " + s;

// ---------- tables (data.tables) ----------
const tables = {};
const T = (name, cols, rows, o = {}) => { tables[name] = { ...o, cols, rows: rows.map(([head, ...cells]) => ({ head, cells })) }; };
const cells = (name, ...cols) => tables[name].rows.flatMap((r) => cols.map((c) => `${r.head}:${c}`));
const row = (name, head) => tables[name].cols.map((c) => `${head}:${c}`);
const allCells = (name) => tables[name].rows.flatMap((r) => tables[name].cols.map((c) => `${r.head}:${c}`));
const cell = (r, c) => `${r}:${c}`;

T("w2v", ["Word2Vec", "BERT"], [
  ["vectors", "one per word (static)", "one per word in context"],
  ["context", "a small window", "the whole input"],
  ["depth", "shallow", "12 or 24 layers"],
  ["direction", "no Transformer context", "both sides, every layer"],
  ["use", "trained for embeddings", "pre-trained, fine-tuned"],
]);
T("sizes", ["layers L", "width H", "heads A", "per head H/A", "parameters"], [
  ["small", "12", "768", "12", "768/12 = 64", "≈ 110 M"],
  ["big", "24", "1024", "16", "1024/16 = 64", "≈ 340 M"],
], { corner: "version" });
T("tally", ["worked out", "parameters"], [
  ["input tables", "31,036 × 768 + 1,536", "23,837,184"],
  ["attention", "4 × (768 × 768 + 768)", "2,362,368"],
  ["FFN", "2 × 768 × 3,072 + 3,840", "4,722,432"],
  ["two norms", "2 × (768 + 768)", "3,072"],
  ["12 layers", "12 × 7,087,872", "85,054,464"],
  ["last layer", "768 × 768 + 768", "590,592"],
  ["total", "", "109,482,240"],
], { corner: "part" });
T("merge", ["count(a b)", "count(a)", "count(b)", "a b ÷ (a × b)"], [
  ["t + h", "30", "100", "60", "30 ÷ 6,000 = 0.005"],
  ["q + u", "10", "10", "50", "10 ÷ 500 = 0.02"],
], { corner: "pair" });
T("pad", ["The", "cat", "[PAD]"], [
  ["score", "2", "1", "3"],
  ["no mask: weight", "0.245", "0.090", "0.665"],
  ["masked score", "2", "1", "−∞"],
  ["masked: weight", "0.731", "0.269", "0"],
], { corner: "cat looks at" });
T("sum4", ["d1", "d2", "d3", "d4"], [
  ["piece: cat", "0.2", "0.5", "0.1", "0.7"],
  ["sentence: A", "0.1", "0", "0.1", "0"],
  ["slot: 2", "0", "0.3", "0.2", "0.1"],
  ["sum", "0.3", "0.8", "0.4", "0.8"],
], { corner: "row" });
T("esize", ["rows × width", "parameters"], [
  ["piece table", "30,000 × 768", "23,040,000"],
  ["sentence table", "2 × 768", "1,536"],
  ["slot table", "512 × 768", "393,216"],
], { corner: "table" });
const WORDS = ["The", "cat", "sat", "down"];
T("seeAll", WORDS, WORDS.map((w) => [w, "✓", "✓", "✓", "✓"]), { corner: "looks at →" });
T("seeLeft", WORDS, WORDS.map((w, i) => [w, ...WORDS.map((_, j) => (j <= i ? "✓" : "−∞"))]), { corner: "looks at →" });
T("mlm4", ["score", "exp(score)", "probability"], [
  ["w₁", "3", "20.086", "0.696"],
  ["w₂ (right)", "2", "7.389", "0.256"],
  ["w₃", "0", "1", "0.035"],
  ["w₄", "−1", "0.368", "0.013"],
  ["total", "", "28.843", "1.000"],
], { corner: "piece" });
T("c200", ["worked out", "count"], [
  ["targets", "15% of 200", "30"],
  ["[MASK]", "80% of 30", "24"],
  ["random", "10% of 30", "3"],
  ["unchanged", "10% of 30", "3"],
  ["input differs", "24 + 3", "27"],
  ["in the loss", "every target", "30"],
], { corner: "200 tokens" });
T("g2000", ["share of all tokens", "N = 2,000"], [
  ["not chosen", "0.85", "1,700"],
  ["[MASK]", "0.15 × 0.8 = 0.12", "240"],
  ["random", "0.15 × 0.1 = 0.015", "30"],
  ["unchanged", "0.15 × 0.1 = 0.015", "30"],
], { corner: "group" });
T("nsp", ["logit", "exp", "probability"], [
  ["yes, next", "2.0", "7.389", "0.818"],
  ["no, random", "0.5", "1.649", "0.182"],
  ["total", "", "9.038", "1.000"],
], { corner: "answer" });
T("heads", ["outputs k", "768 × k + k", "new parameters"], [
  ["sentiment", "2", "768 × 2 + 2", "1,538"],
  ["MNLI", "3", "768 × 3 + 3", "2,307"],
  ["9 tags", "9", "768 × 9 + 9", "6,921"],
  ["start/end", "2", "768 × 2 + 2", "1,538"],
], { corner: "task" });
T("ner", ["TP", "predicted", "actual", "P", "R", "F1"], [
  ["PER", "48", "61", "60", "0.787", "0.800", "0.793"],
  ["ORG", "55", "72", "70", "0.764", "0.786", "0.775"],
  ["LOC", "26", "37", "40", "0.703", "0.650", "0.675"],
  ["macro", "", "", "", "", "", "0.748"],
], { corner: "class" });
T("qa3", ["Paris (2.5)", "is (0.1)", "big (0.3)"], [
  ["Paris (3.0)", "5.5", "3.1", "3.3"],
  ["is (0.2)", "—", "0.3", "0.5"],
  ["big (−1.0)", "—", "—", "−0.7"],
], { corner: "start ↓ end →" });
T("apps", ["input", "read from", "head"], [
  ["sentiment", "[CLS] text [SEP]", "[CLS]", "768 × classes"],
  ["pair task", "[CLS] A [SEP] B [SEP]", "[CLS]", "768 × classes"],
  ["NER", "[CLS] text [SEP]", "every token", "768 × tags"],
  ["QA", "[CLS] q [SEP] p [SEP]", "passage tokens", "768 × 2"],
], { corner: "task" });
T("eff", ["predictions per epoch", "epochs for 4,000"], [
  ["left-to-right", "2,000", "2"],
  ["15% targets", "300", "4,000 ÷ 300 ≈ 13.3"],
], { corner: "model" });
T("albert", ["worked out", "parameters"], [
  ["one big table", "30,000 × 768", "23,040,000"],
  ["two thin tables", "30,000 × 128 + 128 × 768", "3,938,304"],
  ["12 own layers", "12 × 7,087,872", "85,054,464"],
  ["1 shared layer", "used 12 times", "7,087,872"],
], { corner: "part" });
T("cmp3", ["Transformer", "BERT", "GPT"], [
  ["parts", "encoder + decoder", "encoder only", "decoder only"],
  ["attention", "both; causal; cross", "both sides", "left only"],
  ["trained on", "translation pairs", "MLM + NSP", "next token"],
  ["positions", "sine formula", "learned, 512", "learned"],
  ["best at", "translation", "understanding", "writing"],
], { corner: "" });
// Practice 3 in the notes (new example): start (1.0, 0.2, 3.0, 0.5), end (2.0, 0.1, 0.4, 1.5)
const S4 = [1.0, 0.2, 3.0, 0.5], E4 = [2.0, 0.1, 0.4, 1.5];
// Sample Paper B11(b): start (0.1, 2.0, 0.5, −1.0, 0.0), end (−0.5, 0.2, 2.5, 0.1, 1.0)
const S5 = [0.1, 2.0, 0.5, -1.0, 0.0], E5 = [-0.5, 0.2, 2.5, 0.1, 1.0];
const fmt = (v) => (Math.round(v * 10) / 10).toFixed(1).replace("-", "−");
const spanTable = (name, S, Ecol) => T(name,
  Ecol.map((e, j) => `${j + 1} (${fmt(e)})`),
  S.map((s, i) => [`${i + 1} (${fmt(s)})`, ...Ecol.map((e, j) => (j < i ? "—" : fmt(s + e)))]),
  { corner: "start ↓ end →" });
spanTable("span4", S4, E4);
spanTable("span5", S5, E5);
// Round 3 (new example): start (0.5, 1.5, −0.2, 0.8), end (1.2, −0.3, 2.2, 0.4)
T("rowbest", ["start", "best end at or after", "sum"], [
  ["token 1", "0.5", "token 3 (2.2)", "2.7"],
  ["token 2", "1.5", "token 3 (2.2)", "3.7"],
  ["token 3", "−0.2", "token 3 (2.2)", "2.0"],
  ["token 4", "0.8", "token 4 (0.4)", "1.2"],
], { corner: "start at" });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const SRC = "BERT PDF";

// ===== c01 · Why BERT =====
C("c01", "Why BERT: one word, many meanings",
  "BERT gives every token a contextual vector computed from the whole sentence, left and right, unlike Word2Vec's one static vector per word; it is pre-trained on plain text and then fine-tuned.",
  [
    S("c01-why", "why", "One word, two meanings, one list of numbers",
      st(text("s1", "The bank was near the river.", 500, 90), text("s2", "The bank approved my loan.", 500, 160),
        code("v", "bank → [0.23, 0.71, 0.11, …]", 500, 300, H),
        label("trap", "the same numbers for a river bank and a money bank", 500, 390, { tone: "trap", hidden: true })),
      [
        R("Look at the word `bank` in these two sentences. In the first it is the side of a river. In the second it is a place that keeps money. You know this at once, from the words around it."),
        R("Word2Vec (block 02) learned ==one list of numbers per word==. It looks up `bank` and returns the same list, whatever the sentence says.", [appear("v"), arrow("s1", "v"), arrow("s2", "v")]),
        R("So both banks get !!exactly the same numbers!!. The meaning that the sentence makes obvious is lost before the model even starts.", [appear("trap")]),
      ], { source: `${SRC} pp. 1–2 (the two "bank" sentences; Word2Vec bank → [0.23, 0.71, 0.11, …])` }),
    S("c01-picture", "picture", "Picture a dictionary and a reader",
      st(box("dict", "dictionary: bank", 260, 200), label("d1", "1. side of a river   2. money place", 260, 270),
        box("reader", "a careful reader", 740, 200),
        label("r1", "sees river → picks 1", 740, 270, { tone: "reason", hidden: true }),
        label("r2", "sees loan → picks 2", 740, 320, { tone: "reason", hidden: true })),
      [
        R("A dictionary has one entry for `bank` and lists every meaning under it. It cannot know which meaning you need, because it never sees your sentence. A fixed word vector is like that entry."),
        R("A careful reader does better. They see `river` nearby and pick meaning 1. They see `loan` and pick meaning 2. ++The surrounding words decide the meaning.++", [appear("r1", "r2")]),
        R("We want a model that works like the reader: it builds each word's numbers only after looking at the whole sentence."),
      ], { source: "Analogy for notes 06-bert, Introduction" }),
    S("c01-build1", "build", "A fresh vector in each sentence",
      st(chip("a0", "The", 150, 110), chip("a1", "bank", 260, 110), chip("a2", "was", 370, 110), chip("a3", "near", 480, 110), chip("a4", "the", 590, 110), chip("a5", "river", 710, 110),
        code("va", "bank → [0.9, 0.1]", 260, 200, H),
        chip("b0", "The", 150, 320), chip("b1", "bank", 260, 320), chip("b2", "approved", 400, 320), chip("b3", "my", 530, 320), chip("b4", "loan", 640, 320),
        code("vb", "bank → [0.1, 0.8]", 260, 410, H),
        label("cos", "cosine = 0.23: they point different ways", 500, 520, { tone: "reason", hidden: true })),
      [
        R("Imagine a model that goes over the whole sentence before giving `bank` its numbers. In sentence 1 it notices `river` and `near`, and gives bank the list [0.9, 0.1]. (Two numbers keep the picture small.)", [arrow("a5", "a1"), arrow("a3", "a1"), appear("va")]),
        R("In sentence 2 it notices `approved` and `loan`, and gives bank a different list, [0.1, 0.8].", [arrow("b4", "b1"), arrow("b2", "b1"), appear("vb")]),
        R("Same word, two vectors. Their cosine similarity (block 02) is only 0.23, so they point in quite different directions. ==Each sentence gets its own vector for the word.==", [appear("cos"), mark("va", "vb")]),
      ], { source: `${SRC} p. 2 (h_bank in sentence 1 ≠ h_bank in sentence 2); the 2-number vectors are illustrative` }),
    S("c01-build2", "build", "Both sides are needed",
      st(text("sent", "The animal didn't cross the road because it was tired.", 500, 80),
        chip("an", "animal", 200, 230), chip("it", "it", 500, 230), chip("ti", "tired", 800, 230),
        label("lft", "left side", 200, 300, H), label("rgt", "right side", 800, 300, H),
        label("lr", "a left-to-right reader at 'it' has not seen 'tired' yet", 500, 450, { tone: "trap", hidden: true })),
      [
        R("Your teacher's sentence: `The animal didn't cross the road because it was tired`. What does `it` point to: the road, or the animal?", [mark("it")]),
        R("`animal` on the left is a candidate. But the deciding word is `tired`, on the right: roads do not get tired. ++You need both sides to settle it.++", [arrow("an", "it"), arrow("ti", "it"), appear("lft", "rgt")]),
        R("A model that only runs left to right has not reached `tired` when it handles `it`. Our model must use the words on the left and on the right at the same time.", [appear("lr")]),
      ], { source: `${SRC} p. 2 ("Why bidirectional?")` }),
    S("c01-build3", "build", "Learn from plain text first",
      st(box("big", "plain text: 3.3 billion words", 270, 150), label("nol", "no labels needed", 270, 215, { tone: "reason", hidden: true }),
        box("small", "labelled reviews: a few thousand", 270, 400, H),
        box("gen", "one general model", 760, 150, H), box("job", "a sentiment model", 760, 400, H)),
      [
        R("One more problem. Labelled data is expensive: a person must mark each review positive or negative. Most tasks have only a few thousand labelled examples.", [appear("small")]),
        R("But plain text is everywhere. Books and Wikipedia give about 3.3 billion words, and nobody has to label them. So the plan has two stages.", [appear("nol"), mark("big")]),
        R("Stage 1: learn general language from the huge plain text. Stage 2: take that model and train it a little on the small labelled set for one job. ==The expensive learning is done once and reused.==", [unmark("big"), appear("gen", "job"), arrow("big", "gen"), arrow("gen", "job"), arrow("small", "job")]),
      ], { source: "Limitations of Transformer p. 5 (transfer learning leads to BERT); BERT PDF p. 6" }),
    S("c01-name", "name", "Name it: BERT, bidirectional, contextual embedding",
      st(text("full", "Bidirectional Encoder Representations from Transformers", 500, 110, H), label("yr", "Google, 2018", 500, 170, H),
        code("va", "bank → [0.9, 0.1]", 270, 290), code("vb", "bank → [0.1, 0.8]", 730, 290),
        chip("pt", "stage 1", 300, 450, H), chip("ft", "stage 2", 700, 450, H)),
      [
        R("The model we just described is **BERT**, released by Google in 2018. The name spells out what it is: **Bidirectional** Encoder Representations from Transformers.", [appear("full", "yr")]),
        R("Bidirectional means it uses the words on both sides. A vector that depends on its sentence, like these two `bank` vectors, is a **contextual embedding**; Word2Vec's kind is called static.", [mark("va", "vb")]),
        R("Stage 1, learning from plain text, is **pre-training**. Stage 2, a short extra training for one job, is **fine-tuning**.", [unmark("va", "vb"), appear("pt", "ft"), set("pt", "pre-training"), set("ft", "fine-tuning")], YR("pehle pre-train (bahut saara plain text), phir fine-tune (chhota labelled data).")),
      ], { source: `${SRC} p. 1 (title, contextual representation); p. 6 (transfer learning)` }),
    S("c01-watch", "watchout", "Watch out: ELMo is only shallowly bidirectional",
      st(box("f", "forward LSTM →", 250, 130), box("b", "← backward LSTM", 250, 230), box("j", "joined at the end", 250, 350, H),
        label("elmo", "ELMo: two one-way readers", 250, 430, { tone: "trap", hidden: true }),
        box("mix", "every layer mixes both sides", 740, 230, H),
        label("bert", "BERT: both sides inside every layer", 740, 430, { tone: "reason", hidden: true })),
      [
        R("ELMo (block 02) also uses both sides, so students often call it the same. It is not. ELMo runs two separate LSTMs, one left to right and one right to left. Their outputs are joined only at the end.", [appear("j", "elmo"), arrow("f", "j"), arrow("b", "j")]),
        R("Inside ELMo, !!no layer ever mixes left and right together!!. In BERT, ++every layer mixes both sides at once++. So BERT is deeply bidirectional; ELMo is only shallowly bidirectional (mid-term Q9).", [appear("mix", "bert")]),
      ], { source: "Mid-term Q9; Glove and ELMO PDF" }),
    S("c01-check", "check", "Check: the two bank vectors",
      st(text("s1", "The bank approved my loan.", 500, 200), text("s2", "The bank is beside the river.", 500, 280)),
      [R("Think about what BERT looks at before it builds each vector.")],
      { check: {
        prompt: "BERT reads both sentences. What can you say about the two vectors it builds for \"bank\"?",
        options: ["They are identical, because there is one vector per word", "They are generally different, because each is computed from its whole sentence", "They differ only because of different slot numbers", "BERT gives no vector to ambiguous words"],
        answer: 1,
        why: "BERT builds a contextual embedding: each token's vector depends on every word in its sentence, left and right. The loan sentence and the river sentence push \"bank\" in different directions, so the two vectors generally differ.",
        wrong: { 0: "One vector per word is Word2Vec's static embedding, which BERT was built to replace.", 2: "\"bank\" sits in the same slot (second word) in both sentences. The difference comes from the other words.", 3: "Ambiguous words are exactly what contextual vectors handle well." },
      } }),
    S("c01-exam", "exam", "Exam line: Word2Vec vs BERT",
      tb("w2v"),
      [
        R("[[BERT gives every token a contextual embedding computed from the whole sentence, using both sides in every layer; Word2Vec gives one static vector per word.]]"),
        R("If asked for a table, use these five rows. Add the reason BERT was needed: word meaning depends on context, and pre-training on plain text makes up for small labelled datasets."),
      ], { source: `${SRC} p. 8 (Word2Vec vs BERT table)` }),
  ]);

// ===== c02 · Encoder-only architecture and sizes =====
C("c02", "Encoder-only architecture and sizes",
  "BERT is a stack of Transformer encoder layers with no decoder; BERT-base 12 layers, H = 768, 12 heads (64 each), ≈ 110 M; BERT-large 24, 1024, 16 (64 each), ≈ 340 M.",
  [
    S("c02-why", "why", "Keep only the reading half",
      st(box("enc", "encoder: reads", 300, 250), box("dec", "decoder: writes", 700, 250),
        label("l1", "understands the input", 300, 330, { tone: "reason", hidden: true }),
        label("l2", "not needed to understand", 700, 330, { tone: "trap", hidden: true })),
      [
        R("Recall the Transformer from block 05. It has two halves. The encoder reads the whole input at once. The decoder writes an output one word at a time, while looking back at the encoder."),
        R("BERT's jobs are understanding jobs: label a review, mark names, find an answer in a passage. Nothing has to be written word by word. ==So BERT keeps only the encoder== and drops the decoder.", [appear("l1", "l2"), dim("dec")]),
      ], { source: `${SRC} p. 2 ("BERT essentially takes the Encoder part")` }),
    S("c02-build1", "build", "One sentence through the stack",
      st(code("t", "The cat sleeps", 400, 50),
        box("p", "pieces → ID numbers", 400, 140, H), box("e", "one input vector per piece", 400, 235, H),
        box("L", "encoder layer × 12", 400, 345, { w: 300, hidden: true }), box("o", "one output vector per piece", 400, 470, H),
        label("i1", "self-attention", 820, 290, H), label("i2", "Add & Norm", 820, 325, H), label("i3", "FFN", 820, 360, H), label("i4", "Add & Norm", 820, 395, H)),
      [
        R("Follow one sentence through BERT. The text is cut into pieces, and each piece becomes an ID number from a fixed list (concept 3 shows how).", [appear("p"), arrow("t", "p")]),
        R("Each ID becomes an input vector (concept 5). These go into an encoder layer: self-attention, Add & Norm, a feed-forward network (FFN), Add & Norm, exactly as in block 05.", [appear("e", "L", "i1", "i2", "i3", "i4"), arrow("p", "e"), arrow("e", "L")]),
        R("The layer is stacked: its output feeds the next copy, 12 times over. Out of the top comes ==one vector per piece==, each shaped by the whole sentence.", [appear("o"), arrow("L", "o")]),
      ], { source: `${SRC} p. 2 (architecture diagram)` }),
    S("c02-build2", "build", "Two sizes",
      tb("sizes", { hidden: allCells("sizes") }),
      [
        R("The lecture gives two sizes. The small version stacks 12 layers. Each token vector has 768 numbers; call this width H. Attention is split into 12 heads.", [appear(cell("small", "layers L"), cell("small", "width H"), cell("small", "heads A"))]),
        R("Each head works on H ÷ A numbers: 768 ÷ 12 = 64. In total the small version has about 110 million parameters (learned numbers).", [appear(cell("small", "per head H/A"), cell("small", "parameters"))]),
        R("The big version: 24 layers, width 1024, 16 heads, so 1024 ÷ 16 = 64 again, and about 340 million parameters. ++It grows in depth and width; each head stays 64.++", [appear(...row("sizes", "big"))]),
      ], { source: `${SRC} p. 6 (BERT-Base, BERT-Large)` }),
    S("c02-build3", "build", "Where 110 million numbers live",
      tb("tally", { hidden: allCells("tally"), reason: "30,522 pieces + 512 slots + 2 sentences = 31,036 rows" }),
      [
        R("First, the input lookup tables: 30,522 pieces, 512 slots and 2 sentences, each a row of 768 numbers, plus one small norm. That is 23,837,184.", [appear(...row("tally", "input tables"))]),
        R("One encoder layer: attention has four 768 × 768 matrices with biases; the FFN widens to 3,072 and back; two norms add 3,072. One layer holds 7,087,872.", [appear(...row("tally", "attention"), ...row("tally", "FFN"), ...row("tally", "two norms")), set("reason", "one layer = 2,362,368 + 4,722,432 + 3,072 = 7,087,872")]),
        R("Twelve layers give 85,054,464. One last 768 × 768 layer adds 590,592. ==The total is 109,482,240==, the lecture's 110 M.", [appear(...row("tally", "12 layers"), ...row("tally", "last layer"), ...row("tally", "total")), set("reason", "23,837,184 + 85,054,464 + 590,592 ≈ 110 M")]),
      ], { source: "Notes 06-bert, parameter check (verified)" }),
    S("c02-name", "name", "Name it: encoder-only, BERT-base, BERT-large",
      st(box("enc", "encoder layers, no decoder", 500, 110),
        code("b", "base: 12 · 768 · 12 · ≈ 110 M", 500, 250, H), code("l", "large: 24 · 1024 · 16 · ≈ 340 M", 500, 340, H),
        label("h", "H = numbers in each token vector", 500, 450, H)),
      [
        R("Because it keeps only the stack of encoder layers, BERT is called **encoder-only**. There is no decoder, so there is no cross-attention either."),
        R("The small version is **BERT-base**: 12 layers, 768, 12 heads, about 110 M. The big one is **BERT-large**: 24 layers, 1024, 16 heads, about 340 M.", [appear("b", "l")]),
        R("The width H is the **hidden size**. The FFN inside each layer is 4H wide (3,072 for base). An input can be at most 512 tokens long.", [appear("h")], YR("base 12-768-12 (110 M), large 24-1024-16 (340 M).")),
      ], { source: `${SRC} pp. 2, 6, 9` }),
    S("c02-check", "check", "Check: one head of BERT-large",
      st(code("g", "H = 1024    A = 16", 500, 250)),
      [R("Use the rule from the sizes table: split the width evenly over the heads.")],
      { check: {
        prompt: "BERT-large has hidden size 1024 and 16 attention heads. How many numbers does each head work on?",
        options: ["64", "16", "128", "1024"],
        answer: 0,
        why: "Each head gets an equal share of the width: H ÷ A = 1024 ÷ 16 = 64. BERT-base gives 768 ÷ 12 = 64 too. The model grows by adding layers and width, while each head stays 64 numbers wide.",
        wrong: { 1: "16 is the number of heads, not the size of each head.", 2: "128 would need only 8 heads: 1024 ÷ 8.", 3: "1024 is the whole width, shared among the 16 heads." },
      } }),
    S("c02-exam", "exam", "Exam line: architecture and sizes",
      st(code("e1", "encoder-only: no decoder", 500, 150), code("e2", "base 12 · 768 · 12 · ≈ 110 M", 500, 250), code("e3", "large 24 · 1024 · 16 · ≈ 340 M", 500, 350), code("e4", "per head 64 · max 512 tokens", 500, 450)),
      [
        R("[[BERT is an encoder-only Transformer. BERT-base: 12 layers, hidden size 768, 12 heads, about 110 M parameters. BERT-large: 24 layers, 1024, 16 heads, about 340 M.]]"),
        R("Draw the pipeline if marks allow: pieces, token IDs, summed input vectors, N encoder layers, one contextual vector per token. Mention dₖ = 64 in both sizes."),
      ], { source: `${SRC} pp. 2, 6` }),
  ]);

// ===== c03 · WordPiece =====
const LET = Array.from("unhappiness");
const chars = LET.map((c, i) => char(`c${i}`, c, 80 + i * 44, 170));
C("c03", "WordPiece tokenisation",
  "WordPiece splits a rare word into known subword pieces by greedy longest-match; ## marks a continuation piece (play ##ing, un ##happi ##ness); it reduces [UNK] with a vocabulary of about 30,000.",
  [
    S("c03-why", "why", "A fixed word list runs out",
      st(box("list", "a fixed list of whole words", 500, 90),
        code("w1", "unhappiness", 250, 240), label("q1", "not in the list", 250, 300, { tone: "trap", hidden: true }),
        code("w2", "gooood", 750, 240), label("q2", "not in the list", 750, 300, { tone: "trap", hidden: true }),
        code("unk", "→ one 'unknown' symbol each", 500, 440, { tone: "trap", hidden: true })),
      [
        R("A model can only look up words that are in its fixed list. Real text keeps producing words that are not: a long word like `unhappiness`, a typo like `gooood`, a new product name.", [appear("q1", "q2")]),
        R("A whole-word list must turn each of these into one 'unknown' symbol. ++Every unknown word then looks the same++, so its meaning is lost. Making the list bigger never ends: new words keep coming.", [appear("unk")]),
      ], { source: `${SRC} p. 4 ("Why use subwords?")` }),
    S("c03-build1", "build", "Split unhappiness, longest piece first",
      st(chars,
        chip("p0", "un", 102, 320, H), chip("p1", "##happi", 256, 320, H), chip("p2", "##ness", 454, 320, H),
        label("vt", "the piece list", 820, 70),
        code("v0", "u", 820, 130), code("v1", "un", 820, 190), code("v2", "##h", 820, 250),
        code("v3", "##happi", 820, 310), code("v4", "##ne", 820, 370), code("v5", "##ness", 820, 430),
        label("rule", "## = glued to the piece before", 300, 450, { tone: "reason", hidden: true })),
      [
        R("Split `unhappiness` with this six-piece list. At the first letter, ask: what is the ==longest piece that matches here?== `u` matches, but `un` is longer. Take `un`.", [mark("v0", "v1"), group("p0", "c0", "c1")]),
        R("Continue from `h`. A piece inside a word carries `##` in front. `##h` matches, but `##happi` covers five letters. Take it.", [unmark("v0", "v1"), mark("v2", "v3"), group("p1", "c2", "c3", "c4", "c5", "c6")]),
        R("From `n`: `##ne` covers two letters, `##ness` covers four. Take `##ness`. The word is used up: `un ##happi ##ness`.", [unmark("v2", "v3"), mark("v4", "v5"), group("p2", "c7", "c8", "c9", "c10")]),
        R("The `##` means ++glued to the piece before, with no space++, so the pieces join back into the original word.", [unmark("v4", "v5"), appear("rule")]),
      ], { source: `${SRC} p. 4; Sample Paper A4 (un ##happi ##ness)` }),
    S("c03-build2", "build", "More words, same rule",
      st(code("a1", "playing", 220, 110), code("a2", "→ play ##ing", 600, 110, H),
        code("b1", "gooood", 220, 220), code("b2", "→ go ##oo ##od", 600, 220, H),
        code("x1", "x∰y", 220, 330), code("x2", "→ one unknown token", 600, 330, H),
        label("xl", "∰ matches no piece", 220, 390, { tone: "trap", hidden: true }),
        label("cost", "more pieces = a longer input", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Same rule, other words. `playing` becomes `play ##ing`. A common ending becomes one reusable piece, shared by playing, eating and reading.", [appear("a2")]),
        R("The typo `gooood` becomes `go ##oo ##od` (block 01's example). The model still sees `go` and can guess the meaning, instead of seeing nothing.", [appear("b2")]),
        R("Only if some part matches no piece at all, like the symbol ∰, does the whole word become the unknown token. With about 30,000 pieces that is rare. ==One cost: a split word takes more positions.==", [appear("x2", "xl", "cost")]),
      ], { source: `${SRC} p. 4 (playing → play ##ing); block 01 (gooood)` }),
    S("c03-build3", "build", "How the piece list is learned",
      tb("merge", { hidden: cells("merge", "a b ÷ (a × b)"), reason: "start: single letters, then merge pairs" }),
      [
        R("Where does the piece list come from? As with BPE in block 01, start with single letters and merge pairs again and again. The two methods differ in ==which pair they merge==."),
        R("BPE merges the most frequent pair. `t h` appears 30 times, `q u` only 10 times, so BPE merges `t h`.", [set("reason", "BPE: merge t + h (30 > 10)")]),
        R("BERT's method divides the pair count by the two letter counts. `q` almost never appears without `u`, so 10 ÷ (10 × 50) = 0.02 beats 30 ÷ (100 × 60) = 0.005. It merges `q u`, the pair that ++belongs together++.", [appear(...cells("merge", "a b ÷ (a × b)")), set("reason", "BERT's method: merge q + u (0.02 > 0.005)")]),
      ], { source: "Notes 06-bert, WordPiece (vocabulary learning); counts are a new example" }),
    S("c03-name", "name", "Name it: WordPiece, subword, [UNK]",
      st(code("res", "un ##happi ##ness", 500, 150),
        label("l1", "pieces from a list of about 30,000", 500, 250, H),
        label("l2", "## = continues the word", 500, 320, H), label("l3", "no possible split → unknown", 500, 390, H)),
      [
        R("BERT's splitting method is **WordPiece**. Each piece is a **subword**: smaller than a word, bigger than a letter. BERT's list holds about 30,000 of them.", [appear("l1")]),
        R("A piece marked `##` is a **continuation piece**: it continues the word. A word with no possible split becomes **[UNK]**, the unknown token.", [appear("l2", "l3")]),
        R("The rule we followed, always taking the longest matching piece, is **greedy longest-match**.", [], YR("## matlab pichhle piece se juda hua; sabse lamba piece pehle.")),
      ], { source: `${SRC} p. 4` }),
    S("c03-watch", "watchout", "Watch out: list size is a trade-off",
      st(box("sm", "tiny list: 1,000 pieces", 260, 120), label("sm1", "many splits → long inputs", 260, 200, { tone: "trap", hidden: true }),
        box("lg", "huge list: 1,000,000 pieces", 740, 120), label("lg1", "big table, rare pieces untrained", 740, 200, { tone: "trap", hidden: true }),
        label("mid", "about 30,000: the middle way", 500, 380, { tone: "reason", hidden: true }),
        label("dep", "the split depends on the list: learn the rule", 500, 460, H)),
      [
        R("Mid-term Q14 asks about list size. A tiny list splits words into many small pieces, so !!inputs get longer!! and attention costs more.", [appear("sm1")]),
        R("A huge list keeps inputs short, but !!its lookup table grows!! and rare pieces are seen too seldom to learn well. WordPiece's 30,000 sits in between. Also, splits differ between lists, so learn the rule rather than memorising splits.", [appear("lg1", "mid", "dep")]),
      ], { source: "Mid-term Q14; BERT PDF p. 4 (\"The exact segmentation depends on the learned vocabulary\")" }),
    S("c03-check", "check", "Check: split a new word",
      st(code("w", "unplayable", 500, 150), label("lst", "list: un · play · ##play · ##able · ##a · ##ble", 500, 270)),
      [R("Use greedy longest-match with this list, from the first letter.")],
      { check: {
        prompt: "With the list shown, how does WordPiece split \"unplayable\"?",
        options: ["un ##play ##able", "un play able", "un ##play ##a ##ble", "[UNK]"],
        answer: 0,
        why: "From u, the longest match is un. From p, a piece inside the word needs ##, so ##play. From a, ##able (four letters) is longer than ##a (one letter), so take ##able. Result: un ##play ##able.",
        wrong: { 1: "Pieces after the first one inside a word carry ##, so play and able must be ##play and ##able.", 2: "Greedy longest-match takes ##able, the longest piece, not ##a followed by ##ble.", 3: "[UNK] is only for a word that cannot be split; this one can." },
      } }),
    S("c03-exam", "exam", "Exam line: WordPiece",
      st(code("e1", "playing → play ##ing", 500, 150), code("e2", "unhappiness → un ##happi ##ness", 500, 250), code("e3", "## = continuation piece", 500, 350)),
      [
        R("[[WordPiece splits rare words into known subword pieces by greedy longest-match; ## marks a continuation piece. It reduces the unknown-word problem while keeping the vocabulary about 30,000.]]"),
        R("In an MCQ, \"un ##happi ##ness\" means WordPiece, not character or whitespace splitting. In a long answer, give one example split and the reason: fewer [UNK] tokens."),
      ], { source: "Sample Paper A4; BERT PDF p. 4" }),
  ]);

// ===== c04 · Special tokens and padding =====
const packRow = (p, y, words) => {
  // column centres and the widest chip text per column (see verify layout)
  const xs = [126, 262, 362, 489, 661, 833];
  return words.map((w, i) => chip(`${p}${i}`, w, xs[i], y, w === "⟨fill⟩" || w === "[PAD]" ? H : {}));
};
C("c04", "Special tokens and padding",
  "[CLS] is the first token, whose final vector summarises the input; [SEP] ends each sentence; [MASK] hides a word for MLM; [PAD] fills short inputs and the attention mask stops attention to it.",
  [
    S("c04-why", "why", "Four jobs that pieces cannot do",
      st(text("s1", "The cat is sleeping", 500, 90), text("s2", "The dog is running", 500, 150),
        label("q1", "1. a seat for a summary of the whole input", 500, 260, H),
        label("q2", "2. where each sentence ends", 500, 320, H),
        label("q3", "3. a way to hide a word for practice", 500, 400, H),
        label("q4", "4. a way to make short inputs as long as others", 500, 460, H)),
      [
        R("Pieces alone are not enough. When BERT gets two sentences at once, it must know where one ends and the next begins. It also needs a place to collect a summary of the whole input.", [appear("q1", "q2")]),
        R("Training adds two more needs: a way to hide a word, and a way to make inputs of different lengths equally long. ++BERT adds four reserved tokens for these four jobs.++", [appear("q3", "q4")]),
      ], { source: `${SRC} p. 3 (special tokens)` }),
    S("c04-build1", "build", "Packing one sentence and a pair",
      st(chip("s0", "⟨start⟩", 150, 150, H), chip("s1", "The", 290, 150), chip("s2", "cat", 390, 150), chip("s3", "is", 475, 150), chip("s4", "sleeping", 600, 150), chip("s5", "⟨end⟩", 770, 150, H),
        chip("t0", "⟨start⟩", 122, 360, H), chip("t1", "Cats", 269, 360, H), chip("t2", "sleep", 398, 360, H), chip("t3", "⟨end⟩", 536, 360, H),
        chip("t4", "Dogs", 665, 360, H), chip("t5", "run", 776, 360, H), chip("t6", "⟨end⟩", 896, 360, H),
        label("sa", "sentence A", 333, 430, H), label("sb", "sentence B", 720, 430, H)),
      [
        R("Take one sentence. BERT puts a ==start seat== in front and an end marker after it. The start seat has no word of its own.", [appear("s0", "s5")]),
        R("Why a seat with no word? After 12 layers every position has attended to every other, so the start seat's vector is free to become ++a summary of the whole input++.", [mark("s0")]),
        R("For two sentences, one end marker closes each: start, sentence A, end, sentence B, end. The model can now tell where each sentence stops.", [unmark("s0"), appear("t0", "t1", "t2", "t3", "t4", "t5", "t6", "sa", "sb")]),
      ], { source: `${SRC} p. 3 ([CLS] The cat is sleeping [SEP] The dog is running [SEP])` }),
    S("c04-build2", "build", "Padding a batch",
      st(packRow("r", 150, ["⟨start⟩", "The", "cat", "sleeps", "⟨end⟩", "⟨fill⟩"]),
        packRow("q", 260, ["⟨start⟩", "The", "dog", "is", "sleeping", "⟨end⟩"]),
        code("m1", "row 1: 1 1 1 1 1 0", 500, 380, H), code("m2", "row 2: 1 1 1 1 1 1", 500, 450, H)),
      [
        R("A computer trains on a batch of inputs at once, and every input in a batch must have the same length. Here row 1 has 5 tokens and row 2 has 6."),
        R("So the shorter one gets a ==filler token== at the end. Now both have 6 positions. The filler carries no meaning; it only takes up space.", [appear("r5")]),
        R("Each row also gets a list of 1s and 0s: 1 = a real token, 0 = filler. ++Attention will ignore every position marked 0.++", [appear("m1", "m2")]),
      ], { source: `${SRC} p. 3 (Sentence 1: The cat sleeps; Sentence 2: The dog is sleeping)` }),
    S("c04-name", "name", "Name it: [CLS], [SEP], [PAD], [MASK]",
      st(chip("k0", "⟨start⟩", 180, 100), chip("k1", "⟨end⟩", 180, 190), chip("k2", "⟨fill⟩", 180, 280), chip("k3", "[MASK]", 180, 370, H),
        label("d0", "first token: the summary seat", 560, 100), label("d1", "closes each sentence", 560, 190),
        label("d2", "fills a short input", 560, 280), label("d3", "hides a word for training", 560, 370, H),
        code("mm", "mask row: 1 1 1 1 1 0", 500, 480, H)),
      [
        R("The start seat is **[CLS]**, short for classification: its final vector feeds sentence-level classifiers. The end marker is **[SEP]**, the separator.", [set("k0", "[CLS]"), set("k1", "[SEP]")]),
        R("The filler is **[PAD]**, for padding. The fourth reserved token, **[MASK]**, replaces a hidden word, as in `The cat is [MASK]`. Concept 7 uses it.", [set("k2", "[PAD]"), appear("k3", "d3")]),
        R("The row of 1s and 0s is the **attention mask**. It tells attention which positions are real.", [appear("mm")], YR("CLS shuru mein, SEP har sentence ke baad, PAD bharne ke liye, MASK chhupane ke liye.")),
      ], { source: `${SRC} p. 3` }),
    S("c04-watch", "watchout", "Watch out: [PAD] must get zero attention",
      tb("pad", { hidden: [...row("pad", "no mask: weight"), ...row("pad", "masked score"), ...row("pad", "masked: weight")] }),
      [
        R("Why does the mask matter? Say `cat` gives the three positions the scores 2, 1 and 3, and the third is [PAD]."),
        R("Without the mask, softmax gives !!0.665 of the attention to padding!!, more than to any real word. A meaningless filler would dominate.", [appear(...row("pad", "no mask: weight"))]),
        R("The mask sets the [PAD] score to −∞ before softmax, and e to the power −∞ is 0. Now the weights are 0.731, 0.269 and 0: ++padding gets exactly nothing++.", [appear(...row("pad", "masked score"), ...row("pad", "masked: weight"))]),
      ], { source: "Contest 2 Q6 (a masked padding token gets weight 0); numbers are a new example" }),
    S("c04-check", "check", "Check: the job of [CLS]",
      st(code("in", "[CLS] The movie was great [SEP]", 500, 250)),
      [R("Think about where [CLS] sits and what its final vector is used for.")],
      { check: {
        prompt: "What is the main purpose of the [CLS] token in BERT?",
        options: ["It separates two sentences", "It marks the end of the input", "Its final vector is a summary of the whole input, used for classification", "It replaces unknown words"],
        answer: 2,
        why: "[CLS] is always the first token and has no word of its own. After all the layers, its vector has attended to every token, so it serves as a summary of the whole input. Sentence-level heads, such as sentiment and the pair game, read it.",
        wrong: { 0: "Separating sentences is the job of [SEP].", 1: "The end is marked by [SEP]; [CLS] sits at the start.", 3: "Unknown words are split by WordPiece or become [UNK]." },
      } }),
    S("c04-exam", "exam", "Exam line: the four special tokens",
      st(code("e1", "[CLS] text [SEP]", 500, 120), code("e2", "[CLS] A [SEP] B [SEP]", 500, 210), code("e3", "The cat is [MASK]", 500, 300), code("e4", "[CLS] The cat sleeps [SEP] [PAD]", 500, 390)),
      [
        R("[[CLS is the first token and its final vector summarises the input; SEP ends each sentence; MASK hides a word; PAD fills short inputs and is masked out.]]"),
        R("Write one input line for each, as on the stage. For a pair, show [CLS] A [SEP] B [SEP]; for padding, mention the attention mask."),
      ], { source: `${SRC} p. 3; Quiz 10 (5 Oct) Q2` }),
  ]);

// ===== c05 · Input representation =====
C("c05", "Input representation: three embeddings summed",
  "E = E_token + E_segment + E_position: the token embedding (which piece, V × H), the segment embedding (sentence A or B, 2 × H) and the learned position embedding (which slot, 512 × H), all of size H and added.",
  [
    S("c05-why", "why", "Three questions about every token",
      st(chip("cat", "cat", 500, 90),
        label("q1", "which piece is it?", 500, 200, H), label("q2", "which sentence: A or B?", 500, 260, H), label("q3", "which slot: 0 to 511?", 500, 320, H),
        label("r", "self-attention alone has no sense of order", 500, 450, { tone: "reason", hidden: true })),
      [
        R("The encoder accepts only vectors. For each token, the input vector must answer three questions: which piece is this, which sentence does it belong to, and which slot does it sit in?", [appear("q1", "q2", "q3")]),
        R("The slot matters because self-attention compares every pair of tokens with no sense of order (block 05). Without slot information, `dog bites man` and `man bites dog` would look the same.", [appear("r")]),
      ], { source: `${SRC} p. 3 (input representation)` }),
    S("c05-build1", "build", "Add three rows, number by number",
      tb("sum4", { hidden: allCells("sum4") }),
      [
        R("BERT keeps three lookup tables. For `cat` in slot 2 of sentence A, it takes the row for the piece `cat`, the row for sentence A and the row for slot 2. Each row has the same length: 4 here, 768 in BERT.", [appear(...row("sum4", "piece: cat"), ...row("sum4", "sentence: A"), ...row("sum4", "slot: 2"))]),
        R("Then it simply adds them, number by number. First: 0.2 + 0.1 + 0 = 0.3. Second: 0.5 + 0 + 0.3 = 0.8.", [appear(cell("sum", "d1"), cell("sum", "d2"))]),
        R("Third: 0.1 + 0.1 + 0.2 = 0.4. Fourth: 0.7 + 0 + 0.1 = 0.8. ==The input vector for cat is [0.3, 0.8, 0.4, 0.8]==, still 4 numbers long.", [appear(cell("sum", "d3"), cell("sum", "d4")), mark(...row("sum4", "sum"))]),
      ], { source: "Notes 06-bert, input representation numeric (new example, verified)" }),
    S("c05-build2", "build", "How big are the tables?",
      tb("esize", { hidden: allCells("esize"), reason: "every row is learned in training" }),
      [
        R("One row per piece: with a 30,000-piece list and width 768, the piece table holds 30,000 × 768 = 23,040,000 numbers. That is Sample Paper A20.", [appear(...row("esize", "piece table"))]),
        R("The sentence table has only 2 rows, A and B: 2 × 768 = 1,536. The slot table has 512 rows, one per position: 512 × 768 = 393,216.", [appear(...row("esize", "sentence table"), ...row("esize", "slot table"))]),
        R("++Every row is learned in training++, like Word2Vec's vectors. Because the slot table stops at 512 rows, BERT cannot take inputs longer than 512 tokens.", [set("reason", "512 slot rows → at most 512 tokens")]),
      ], { source: "Sample Paper A20; BERT PDF pp. 3, 9" }),
    S("c05-name", "name", "Name it: token, segment and position embeddings",
      st(code("f", "E = E_token + E_segment + E_position", 500, 120, H),
        code("pair", "[CLS] Cats sleep [SEP] Dogs run [SEP]", 500, 300, H),
        label("segs", "segments: A A A A · B B B", 500, 370, H)),
      [
        R("The piece row is the **token embedding**. The sentence row is the **segment embedding**, marking sentence A or B. The slot row is the **position embedding**."),
        R("Their sum is BERT's **input representation**: E = E_token + E_segment + E_position, for every token.", [appear("f")]),
        R("In a pair, segment A covers [CLS], sentence A and the first [SEP]. Segment B covers the rest.", [appear("pair", "segs")], YR("token + segment + position: teeno ko jodo (add), concat nahi.")),
      ], { source: `${SRC} p. 3 (E = E_token + E_segment + E_position; A A A A - B B B B)` }),
    S("c05-watch", "watchout", "Watch out: learned, and added",
      st(box("tr", "Transformer: sine formula", 260, 120), box("bt", "BERT: learned table, 512", 740, 120),
        code("add", "768 + 768 + 768 → still 768 numbers", 500, 300, H),
        code("join", "joining end to end → 2,304 numbers", 500, 390, { tone: "trap", hidden: true })),
      [
        R("Trap 1: !!BERT's position embeddings do not use the sine formula!! of the original Transformer (block 05). They are learned rows of a table, which is also why the limit is 512.", [mark("bt")]),
        R("Trap 2: the three rows are added, not joined end to end. Adding three rows of 768 gives 768 numbers; joining would give 2,304. Trap 3: segment means which sentence, position means which slot.", [unmark("bt"), appear("add", "join")]),
      ], { source: `${SRC} p. 3 ("BERT originally uses learned positional embeddings")` }),
    S("c05-check", "check", "Check: a token table",
      st(code("g", "vocabulary 32,000 · hidden size 512", 500, 250)),
      [R("One row per vocabulary entry, one number per hidden unit.")],
      { check: {
        prompt: "A BERT-style model has 32,000 WordPiece tokens and hidden size 512. How many parameters are in its token embedding table?",
        options: ["16,384,000", "32,512", "262,144", "16,384"],
        answer: 0,
        why: "The token table has one row per vocabulary entry, and each row has hidden-size numbers: 32,000 × 512 = 16,384,000. The same rule gave 30,000 × 768 = 23,040,000 for Sample Paper A20.",
        wrong: { 1: "32,512 adds the two sizes instead of multiplying them.", 2: "262,144 is 512 × 512: a square matrix, not the vocabulary table.", 3: "16,384 is 1,000 times too small: the vocabulary is 32,000, not 32." },
      } }),
    S("c05-exam", "exam", "Exam line: BERT's input",
      st(code("e1", "E = E_token + E_segment + E_position", 500, 150), code("e2", "token table = V × H", 500, 250), code("e3", "segment 2 × H · position 512 × H (learned)", 500, 350)),
      [
        R("[[Each token's input is the sum of its token embedding, segment embedding and learned position embedding, all of size H.]] Then give the table sizes: V × H, 2 × H and 512 × H."),
        R("For a numerical, add the three rows number by number. For a table-size MCQ, multiply vocabulary by hidden size: 30,000 × 768 = 23,040,000."),
      ], { source: `${SRC} p. 3; Sample Paper A20` }),
  ]);

// ===== c06 · Bidirectional self-attention =====
C("c06", "Bidirectional self-attention",
  "In BERT every token attends to every token, left and right: there is no causal mask (only [PAD] is masked). BERT models P(xᵢ ∣ x<ᵢ, x>ᵢ); GPT's causal mask gives P(xᵢ ∣ x₁ … xᵢ₋₁).",
  [
    S("c06-why", "why", "Which tokens may each token look at?",
      st(text("sent", "The animal didn't cross the road because it was tired.", 500, 100),
        chip("an", "animal", 220, 260), chip("it", "it", 500, 260), chip("ti", "tired", 780, 260),
        label("q", "which tokens may 'it' attend to?", 500, 400, { tone: "look", hidden: true })),
      [
        R("In concept 1, `it` needed the word `tired`, which comes after it. Inside the encoder, the tool that lets one token use another is self-attention: each token mixes in information from the tokens it attends to.", [arrow("an", "it"), arrow("ti", "it")]),
        R("So the key design question is simple: ==which tokens may each token attend to?== For understanding, we want the answer to be all of them, on both sides.", [appear("q")]),
      ], { source: `${SRC} p. 2` }),
    S("c06-build1", "build", "The everyone-sees-everyone grid",
      tb("seeAll", { hidden: allCells("seeAll") }),
      [
        R("Draw a grid for `The cat sat down`. Each row is a token doing the looking. Each column is a token being looked at. Row `The` may attend to all four tokens.", [appear(...row("seeAll", "The"))]),
        R("Row `cat` may also attend to all four, including `sat` and `down` on its right. The same holds for rows `sat` and `down`.", [appear(...row("seeAll", "cat"), ...row("seeAll", "sat"), ...row("seeAll", "down"))]),
        R("Every cell is allowed: ==16 of 16==. Nothing on the right is hidden from anyone. This is how BERT's encoder attends.", [mark(cell("The", "down"), cell("cat", "down"))]),
      ], { source: `${SRC} p. 2 (left context and right context)` }),
    S("c06-build2", "build", "A writer's grid: left only",
      tb("seeLeft", { hidden: allCells("seeLeft"), reason: "allowed cells: count them" }),
      [
        R("Compare a model built to write text from left to right. When it handles `cat`, the later words do not exist yet. So each token may attend only to tokens up to itself.", [appear(...row("seeLeft", "The"), ...row("seeLeft", "cat"))]),
        R("The forbidden cells, above the diagonal, get the score −∞ before softmax, so their weight becomes 0. Row `The` sees only itself; row `down` sees all four.", [appear(...row("seeLeft", "sat"), ...row("seeLeft", "down"))]),
        R("Count the allowed cells: 1 + 2 + 3 + 4 = 10 of 16. ++A writer must not peek at words it has not written yet.++", [set("reason", "allowed cells: 1 + 2 + 3 + 4 = 10 of 16")]),
      ], { source: "Transformers Phase 2 (masked self-attention); BERT PDF p. 8" }),
    S("c06-build3", "build", "Seeing everything creates a puzzle",
      st(label("task", "task: predict the word in slot 3", 500, 80),
        chip("w0", "The", 230, 200), chip("w1", "cat", 400, 200), chip("w2", "sat", 570, 200), chip("w3", "down", 740, 200),
        code("ans", "answer: sat, copied from itself", 500, 340, { tone: "trap", hidden: true }),
        code("fix", "fix: hide the word first", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Now a puzzle. How do we train a model that sees everything? A natural task: predict each word from its sentence.", [mark("w2")]),
        R("But in the all-✓ grid, the slot for `sat` attends to itself. !!It can simply copy the answer!!, and learns nothing about language.", [appear("ans"), arrow("w2", "ans")]),
        R("The fix is to hide the word before the model sees the sentence. Then it must work the word out from its neighbours on both sides. That hiding game is concept 7.", [unmark("w2"), appear("fix")]),
      ], { source: `${SRC} p. 4 ("Why does MLM make BERT bidirectional?")` }),
    S("c06-name", "name", "Name it: bidirectional self-attention, causal mask",
      st(code("b", "BERT: P(xᵢ ∣ x<ᵢ, x>ᵢ)", 500, 260, H), code("g", "GPT: P(xᵢ ∣ x₁ … xᵢ₋₁)", 500, 360, H),
        label("rd", "∣ reads 'given'; x<ᵢ = words before slot i, x>ᵢ = words after", 500, 460, H)),
      [
        R("Attention where every token may attend to every token, left and right, is **bidirectional self-attention**. It is the B in BERT."),
        R("The −∞ pattern above the diagonal is a **causal mask**. **GPT**, a model built to write text (block 07), uses it."),
        R("As formulas: BERT predicts a word from both sides, P(xᵢ ∣ x<ᵢ, x>ᵢ). GPT predicts it from the left only, P(xᵢ ∣ x₁ … xᵢ₋₁).", [appear("b", "g", "rd")], YR("BERT dono taraf dekhta hai, GPT sirf peeche (left).")),
      ], { source: `${SRC} pp. 4, 8 ("This one equation captures a huge part of the difference")` }),
    S("c06-watch", "watchout", "Watch out: no causal mask is not no mask",
      st(code("r", "[CLS] The cat sleeps [SEP] [PAD]", 500, 150),
        label("ok", "attends to all real tokens, both sides", 500, 260, { tone: "reason" }),
        label("no", "never to [PAD]: score −∞", 500, 330, { tone: "trap", hidden: true }),
        label("two", "causal mask hides the future · attention mask hides [PAD]", 500, 460, H)),
      [
        R("\"BERT has no causal mask\" does !!not mean BERT masks nothing!!. The attention mask from concept 4 still sets every [PAD] position to −∞.", [appear("no")]),
        R("So in a padded input, `cat` attends to every real token on both sides and to no [PAD]. Two different masks do two different jobs: one hides the future, the other hides fillers.", [appear("two")]),
      ], { source: "Notes 06-bert, Bidirectional self-attention table (\"none, only [PAD] is masked\")" }),
    S("c06-check", "check", "Check: assertion and reason",
      st(code("a", "A: right-hand words help predict a [MASK]", 500, 220), code("r", "R: no causal mask in BERT's attention", 500, 310)),
      [R("Decide whether each statement is true, then whether R explains A.")],
      { check: {
        prompt: "Assertion A: when a word is hidden, BERT can use words to its right to predict it. Reason R: BERT's self-attention is bidirectional, with no causal mask. Which is correct?",
        options: ["A and R are true, and R explains A", "A and R are true, but R does not explain A", "A is true, R is false", "A is false, R is true"],
        answer: 0,
        why: "Both are true. With no causal mask, the [MASK] position may attend to tokens after it, so right-hand words feed its vector. That is exactly why A holds: R is its direct explanation.",
        wrong: { 1: "R is the reason A holds: removing the causal mask is what lets right-hand words in.", 2: "R is true: BERT's encoder uses full bidirectional self-attention.", 3: "A is true: BERT models P(xᵢ ∣ x<ᵢ, x>ᵢ), both sides." },
      } }),
    S("c06-exam", "exam", "Exam line: bidirectional self-attention",
      st(code("e1", "BERT: all 16 cells allowed", 500, 150), code("e2", "GPT: 10 of 16, −∞ above the diagonal", 500, 250), code("e3", "P(xᵢ ∣ x<ᵢ, x>ᵢ) vs P(xᵢ ∣ x₁ … xᵢ₋₁)", 500, 350)),
      [
        R("[[In BERT every token attends to all tokens on both sides because there is no causal mask; GPT's causal mask lets a token attend only to earlier tokens.]]"),
        R("Write the two formulas side by side. Add that a fully bidirectional model needs a hiding game (concept 7), because otherwise a token could see itself and copy the answer."),
      ], { source: "Sample Paper A22; BERT PDF pp. 4, 8" }),
  ]);

// ===== c07 · Masked language modelling =====
C("c07", "Masked language modelling (MLM)",
  "MLM hides some tokens with [MASK] and trains BERT to predict the originals from both sides: h at [MASK] → linear → one logit per vocabulary piece → softmax; L_MLM = −Σ log P(xᵢ ∣ x∖M) over the prediction targets only.",
  [
    S("c07-why", "why", "A game where copying is impossible",
      st(text("q", "The students studied ____ models.", 500, 200),
        label("lf", "before the blank", 300, 290, H), label("rt", "after the blank", 700, 290, H),
        label("free", "the answer is already in the text", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Concept 6 left a puzzle: a model that sees both sides needs a training task where it cannot copy. Think of a school fill-in-the-blank exercise: `The students studied ___ models.`"),
        R("You fill the blank using words before it (`studied`) and after it (`models`). ++The answer is in the original text++, so nobody has to label anything. BERT trains exactly like this, millions of times.", [appear("lf", "rt", "free")]),
      ], { source: `${SRC} p. 4; analogy from notes 06-bert` }),
    S("c07-build1", "build", "Hide a word, keep the answer",
      st(chip("w0", "The", 116, 150), chip("w1", "students", 263, 150), chip("w2", "studied", 446, 150), chip("w3", "Transformer", 656, 150), chip("w4", "models", 857, 150),
        code("tgt", "answer kept aside: Transformer", 500, 290, H),
        label("q", "which of 30,000 pieces was hidden here?", 656, 420, { tone: "look", hidden: true })),
      [
        R("The instructor's sentence. We pick `Transformer` and replace it with [MASK] in the input. The original word is kept aside as the answer.", [set("w3", "[MASK]"), appear("tgt")]),
        R("The sentence runs through all 12 layers. Because attention is bidirectional, the [MASK] position collects information from `studied` on the left and `models` on the right.", [arrow("w2", "w3"), arrow("w4", "w3")]),
        R("At the top, the vector at the [MASK] position must become a guess: ==which of the 30,000 pieces was hidden here?==", [appear("q")]),
      ], { source: `${SRC} p. 4 (The students studied [MASK] models → Transformer)` }),
    S("c07-build2", "build", "The guessing head",
      st(chip("h", "vector at [MASK]: 768 numbers", 500, 60),
        box("lin", "linear layer 768 → 30,000", 500, 160, H), code("z", "30,000 scores", 500, 255, H),
        box("sm", "softmax", 500, 345, H), code("p", "30,000 probabilities, sum 1", 500, 435, H),
        label("goal", "training pushes P(Transformer) up", 500, 525, { tone: "reason", hidden: true })),
      [
        R("The guessing head on top is small. Take the final vector at the [MASK] position: 768 numbers. A linear layer turns it into ==one score per piece in the list==: 30,000 scores.", [appear("lin", "z"), arrow("h", "lin"), arrow("lin", "z")]),
        R("Softmax (block 04) turns the scores into probabilities that add up to 1. Training changes the weights so that the probability of the right piece, `Transformer`, goes up.", [appear("sm", "p", "goal"), arrow("z", "sm"), arrow("sm", "p")]),
      ], { source: `${SRC} p. 5 (h_MASK ∈ ℝ⁷⁶⁸ → Linear → z ∈ ℝ³⁰⁰⁰⁰ → softmax)` }),
    S("c07-build3", "build", "One masked position, worked out",
      tb("mlm4", { hidden: cells("mlm4", "exp(score)", "probability"), reason: "the right piece is w₂" }),
      [
        R("Shrink the list to 4 pieces. At one [MASK] the head gives scores 3, 2, 0 and −1. The right answer is w₂."),
        R("Softmax: e³ = 20.086, e² = 7.389, e⁰ = 1, e⁻¹ = 0.368, total 28.843. Divide each by the total. The right piece gets 7.389 ÷ 28.843 = 0.256.", [appear(...cells("mlm4", "exp(score)", "probability")), mark(cell("w₂ (right)", "probability"))]),
        R("The loss at this position is −ln(probability of the right piece) = −ln 0.256 = 1.362. ++A smaller probability means a bigger loss++, so training pushes 0.256 up.", [set("reason", "loss = −ln 0.256 = 1.362")]),
      ], { source: "Worksheet Section D Q11(b)" }),
    S("c07-name", "name", "Name it: MLM, prediction target, logit, perplexity",
      st(code("L", "L_MLM = − Σ log P(xᵢ ∣ x∖M), over i in M", 500, 200, H),
        label("m", "M = the hidden positions · x∖M = the visible tokens", 500, 290, H),
        code("pp", "perplexity = e^1.362 = 3.90", 500, 420, H)),
      [
        R("This hiding game is **MLM**, short for masked language modelling. Each position chosen for guessing is a **prediction target**. Each raw score before softmax is a **logit**."),
        R("The loss adds −log P over the targets only: L_MLM = −Σ log P(xᵢ ∣ x∖M), where M is the set of hidden positions and x∖M the visible tokens.", [appear("L", "m")]),
        R("e to the power of the loss is the **perplexity**: e^1.362 = 3.90. Read it as 'as unsure as choosing among about 4 pieces'.", [appear("pp")], YR("MLM = blank bharo, dono taraf dekh kar.")),
      ], { source: `${SRC} p. 5 (MLM objective)` }),
    S("c07-watch", "watchout", "Watch out: the sign, and perplexity as 1 ÷ p",
      st(code("a", "−ln 0.4 = +0.916", 500, 160), code("b", "perplexity = e^0.916 = 2.5 = 1 ÷ 0.4", 500, 280, H),
        label("only", "only prediction targets add to the loss", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Watch the sign. The log of a probability is negative, so the loss has a minus in front: −ln 0.4 = +0.916. !!A negative loss means a slip.!!"),
        R("If every target has the same probability p, perplexity = e^(−ln p) = 1 ÷ p. For p = 0.4 that is 2.5 (worksheet C7). And only the targets count: the other tokens add nothing to the loss.", [appear("b", "only")]),
      ], { source: "Worksheet Section C Q7 Part B(iii)" }),
    S("c07-check", "check", "Check: one loss",
      st(code("g", "P(right piece) = 0.5", 500, 220), label("h", "ln 0.5 = −0.693", 500, 320)),
      [R("Use the MLM loss at one prediction target: minus the log of the right piece's probability.")],
      { check: {
        prompt: "At one prediction target the model gives the right piece probability 0.5. What is the MLM loss at this position?",
        options: ["0.693", "−0.693", "0.5", "2"],
        answer: 0,
        why: "The loss is −ln P(right piece) = −ln 0.5 = −(−0.693) = 0.693. The minus sign makes the loss positive. If every target had p = 0.5, the perplexity would be 1 ÷ 0.5 = 2.",
        wrong: { 1: "That forgets the minus sign in front of the log. A loss is never negative here.", 2: "0.5 is the probability itself, not its loss.", 3: "2 is the perplexity (1 ÷ 0.5), not the loss." },
      } }),
    S("c07-exam", "exam", "Exam line: MLM",
      st(code("e1", "The students studied [MASK] models", 500, 150), code("e2", "h → linear → logits → softmax", 500, 250), code("e3", "L_MLM = −Σ log P(xᵢ ∣ x∖M)", 500, 350)),
      [
        R("[[MLM hides some tokens and trains BERT to predict each original token from the context on both sides; the loss is −Σ log P(xᵢ ∣ x∖M) over the prediction targets only.]]"),
        R("Give the instructor's example sentence and the head: the final vector at [MASK], a linear layer to vocabulary size, then softmax. For numericals: softmax, then −ln p."),
      ], { source: `${SRC} pp. 4–5` }),
  ]);

// ===== c08 · 15% and 80/10/10 =====
C("c08", "The 15% rule and the 80/10/10 split",
  "About 15% of positions are prediction targets; of them 80% → [MASK], 10% → a random token, 10% unchanged, and the target is always the original. For N tokens: 0.15N targets, 0.12N [MASK], 0.015N random, 0.015N unchanged; differs = [MASK] + random; in the loss = all targets.",
  [
    S("c08-why", "why", "Training input and real input look different",
      st(box("tr", "training: The cat [MASK] milk", 500, 150), box("re", "real use: The cat drinks milk", 500, 290),
        label("gap", "[MASK] never appears in real use", 500, 400, { tone: "trap", hidden: true })),
      [
        R("One problem with the hiding game. In training, every target shows up as [MASK]. In real use, sorting reviews or finding names, the input never contains [MASK]."),
        R("A model trained only this way learns that 'predict here' always looks like [MASK]. ==It sees one kind of input in training and another in real use.== BERT's fix is a clever recipe.", [appear("gap")]),
      ], { source: `${SRC} p. 5 ("there is a mismatch between pretraining and later use")` }),
    S("c08-build1", "build", "One chosen word, three fates",
      st(label("top", "drinks is chosen as a target", 500, 70, H),
        code("r1", "80%: The cat [MASK] milk.", 500, 170, H), code("r2", "10%: The cat eats milk.", 500, 260, H), code("r3", "10%: The cat drinks milk.", 500, 350, H),
        label("t", "target in all three: drinks", 500, 450, { tone: "reason", hidden: true })),
      [
        R("First, choose about ==15% of the positions== as targets. Say `drinks` in `The cat drinks milk` is chosen. Then roll a die for it.", [appear("top")]),
        R("80% of the time it becomes [MASK]. 10% of the time it becomes a random piece, like `eats`. 10% of the time it is left unchanged.", [appear("r1", "r2", "r3")]),
        R("In all three cases the model must still predict `drinks`. ++It never knows which visible words are real++, so it must build a good vector for every token.", [appear("t")]),
      ], { source: `${SRC} pp. 5–6 (The cat drinks milk; "The target remains drinks in all three cases")` }),
    S("c08-build2", "build", "Count for 200 tokens",
      tb("c200", { hidden: allCells("c200") }),
      [
        R("Mid-term Q12, 4 marks: 200 ordinary tokens. Targets: 15% of 200 = 30.", [appear(...row("c200", "targets"))]),
        R("Split the 30: [MASK] 0.8 × 30 = 24; random 0.1 × 30 = 3; unchanged 0.1 × 30 = 3.", [appear(...row("c200", "[MASK]"), ...row("c200", "random"), ...row("c200", "unchanged"))]),
        R("Two questions follow. Where does the input differ from the original? Only at [MASK] and random: 24 + 3 = 27. Which positions are in the loss? ==All 30 targets==, the unchanged ones too.", [appear(...row("c200", "input differs"), ...row("c200", "in the loss"))]),
      ], { source: "Mid-term Q12 (4 marks)" }),
    S("c08-build3", "build", "Four groups and a conditional probability",
      tb("g2000", { hidden: allCells("g2000"), reason: "four groups of all tokens" }),
      [
        R("Worksheet questions split all tokens into four groups. Per token: not chosen 0.85; [MASK] 0.15 × 0.8 = 0.12; random and unchanged 0.015 each. For 2,000 tokens: 1,700, 240, 30 and 30.", [appear(...allCells("g2000"))]),
        R("Chance a token is a target, given it is not [MASK]: 2,000 − 240 = 1,760 such tokens, of which 30 + 30 are targets. 60 ÷ 1,760 = 0.0341.", [set("reason", "P(target ∣ not [MASK]) = 60 ÷ 1,760 = 0.0341")]),
        R("Given a token looks unchanged: it is not chosen or chosen-but-unchanged, 0.85 + 0.015 = 0.865. Targets among them: 0.015. So 0.015 ÷ 0.865 = 0.0173.", [set("reason", "P(target ∣ looks unchanged) = 0.015 ÷ 0.865 = 0.0173")]),
      ], { source: "Worksheet Section C Q7 Part B(ii); Section D Q12(e)(i)" }),
    S("c08-name", "name", "Name it: the 80/10/10 rule and the [MASK] mismatch",
      st(code("r", "15% chosen → 80% [MASK] · 10% random · 10% same", 500, 200, H),
        code("t", "target = the original word, always", 500, 300, H)),
      [
        R("The recipe is the **80/10/10 rule**: of the 15% chosen targets, 80% become [MASK], 10% a random piece and 10% stay unchanged. The target is always the original word.", [appear("r", "t")]),
        R("The problem it softens is the **[MASK] mismatch**: [MASK] appears in pre-training but never in real inputs. The rule reduces the mismatch; it does not remove it.", [], YR("15% chuno; phir 80 MASK, 10 random, 10 waise hi. Loss sab 15% par.")),
      ], { source: `${SRC} p. 5` }),
    S("c08-watch", "watchout", "Watch out: the mid-term's three traps",
      st(code("a", "24 and 30: forgot the 3 random ones", 500, 120, { tone: "trap", hidden: true }),
        code("b", "27 and 27: unchanged are still predicted", 500, 220, { tone: "trap", hidden: true }),
        code("c", "30 and 30: called unchanged 'different'", 500, 320, { tone: "trap", hidden: true }),
        code("d", "27 and 30", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Each wrong option in Mid-term Q12 hides one slip. !!24 forgets the random replacements!!: they differ from the original too.", [appear("a")]),
        R("27 in the loss forgets that the 3 unchanged targets are still predicted. 30 that differ counts unchanged tokens as different. Right: 27 differ, 30 in the loss.", [appear("b", "c", "d")]),
      ], { source: "Mid-term Q12 explanation" }),
    S("c08-check", "check", "Check: 1,200 tokens",
      st(code("g", "N = 1,200 · 15% · 80/10/10", 500, 250)),
      [R("Work out the targets first, then split them.")],
      { check: {
        prompt: "1,200 ordinary tokens are prepared for MLM. How many positions have an input that differs from the original, and how many are in the MLM loss?",
        options: ["162 and 180", "144 and 180", "162 and 162", "180 and 180"],
        answer: 0,
        why: "Targets = 0.15 × 1,200 = 180, all in the loss. [MASK] = 0.8 × 180 = 144, random = 18, unchanged = 18. The input differs at [MASK] and random positions: 144 + 18 = 162.",
        wrong: { 1: "144 counts only [MASK] and forgets the 18 random replacements.", 2: "The 18 unchanged targets are still predicted, so the loss has 180 positions.", 3: "The 18 unchanged tokens look the same as the original, so only 162 differ." },
      } }),
    S("c08-exam", "exam", "Exam line: MLM counts",
      st(code("e1", "targets = 0.15N", 500, 120), code("e2", "[MASK] 0.12N · random 0.015N · same 0.015N", 500, 220),
        code("e3", "differs = [MASK] + random", 500, 320), code("e4", "in the loss = all targets", 500, 420)),
      [
        R("[[Targets = 0.15N; [MASK] = 0.8 of them, random = 0.1, unchanged = 0.1; input differs = [MASK] + random; the loss covers all targets.]] For 200 tokens: 27 and 30."),
        R("Explain why with one line: [MASK] never appears in fine-tuning, so the random and unchanged cases reduce the mismatch and force a good vector for every token."),
      ], { source: "Mid-term Q12; BERT PDF p. 5" }),
  ]);

// ===== c09 · NSP and pre-training =====
C("c09", "Next sentence prediction and pre-training",
  "NSP feeds [CLS] A [SEP] B [SEP] (50% real next sentence, 50% random) and classifies h_CLS → Linear 768 → 2 → softmax as IsNext or NotNext; pre-training is self-supervised with L = L_MLM + L_NSP on BooksCorpus + Wikipedia.",
  [
    S("c09-why", "why", "Some jobs are about two sentences",
      st(text("a", "Question: What is the capital of France?", 500, 150), text("b", "Passage: Paris is the capital of France.", 500, 220),
        label("q", "does B fit with A?", 500, 340, { tone: "look", hidden: true })),
      [
        R("MLM teaches words in context. But some jobs are about two sentences together. Does this passage answer this question? Does sentence B follow from sentence A? Filling single blanks never practises that.", [appear("q")]),
        R("So the original BERT added a second game, played on sentence pairs. The pairs are built automatically from ordinary text, so again ++no human labels are needed++."),
      ], { source: `${SRC} p. 6 ("Some NLP tasks involve understanding relationships between two sentences")` }),
    S("c09-build1", "build", "Real pairs and random pairs",
      st(text("t1", "[CLS] I went to the restaurant [SEP] I ordered pizza [SEP]", 500, 110),
        label("l1", "label 1: B really came next", 500, 170, { tone: "reason", hidden: true }),
        text("t2", "[CLS] I went to the restaurant [SEP] Penguins live in Antarctica [SEP]", 500, 290, H),
        label("l2", "label 0: B is a random sentence", 500, 350, { tone: "trap", hidden: true }),
        label("half", "50% real pairs · 50% random pairs", 500, 470, H)),
      [
        R("Take two sentences that really follow each other in a book: `I went to the restaurant.` then `I ordered pizza.` Pack them as a pair. The answer is yes: label 1.", [appear("l1")]),
        R("Half the time, sentence B is swapped for a random sentence from somewhere else: `Penguins live in Antarctica.` The answer is no: label 0.", [appear("t2", "l2")]),
        R("The game is a yes/no question: ==is B the real next sentence?== Making pairs 50% real and 50% random gives balanced practice.", [appear("half")]),
      ], { source: `${SRC} p. 6 (restaurant / pizza)` }),
    S("c09-build2", "build", "The [CLS] vector answers",
      tb("nsp", { hidden: cells("nsp", "exp", "probability"), reason: "h at [CLS] → linear 768 → 2 → softmax" }),
      [
        R("Which vector answers? The [CLS] vector, the summary seat. A linear layer turns its 768 numbers into 2 logits: one for yes, one for no. Say they are 2.0 and 0.5."),
        R("Softmax: e² = 7.389 and e^0.5 = 1.649, total 9.038. Probability of yes = 7.389 ÷ 9.038 = 0.818.", [appear(...cells("nsp", "exp", "probability"))]),
        R("For a real pair, the loss is −ln 0.818 = 0.201. ++Training pushes the yes probability towards 1 for real pairs and towards 0 for random ones.++", [set("reason", "loss for a real pair = −ln 0.818 = 0.201")]),
      ], { source: `${SRC} p. 6 (h_CLS → Linear → Softmax → P(IsNext)); logits are a new example` }),
    S("c09-build3", "build", "Both games at once",
      st(box("corp", "plain text: BooksCorpus + Wikipedia", 500, 60),
        box("ex", "make pairs, hide 15% of pieces", 500, 160, H),
        box("g1", "fill the blanks", 270, 270, H), box("g2", "next or not?", 730, 270, H),
        code("L", "total loss = blank loss + pair loss", 500, 380, H),
        box("up", "backpropagate, update every weight", 500, 490, H)),
      [
        R("Now the full first stage. Start from plain text: BooksCorpus and English Wikipedia, about 3.3 billion words. Cut it into sentence pairs and hide 15% of the pieces.", [appear("ex"), arrow("corp", "ex")]),
        R("Every example trains both games at once. ==The two losses are simply added==, and backpropagation updates all the weights in all 12 layers.", [appear("g1", "g2", "L", "up"), arrow("ex", "g1"), arrow("ex", "g2"), arrow("g1", "L"), arrow("g2", "L"), arrow("L", "up")]),
        R("No person labelled anything: the hidden words and the real next sentences come from the text itself."),
      ], { source: `${SRC} p. 6 (L = L_MLM + L_NSP; pretraining diagram)` }),
    S("c09-name", "name", "Name it: NSP, IsNext, self-supervised",
      st(code("L", "L = L_MLM + L_NSP", 500, 200, H), label("lab", "labels: IsNext = 1 · NotNext = 0", 500, 300, H)),
      [
        R("The pair game is **NSP**, next sentence prediction. Its two labels are **IsNext** (1) and NotNext (0).", [appear("lab")]),
        R("The total pre-training loss is L = L_MLM + L_NSP. Learning where the labels come from the data itself is called **self-supervised** learning.", [appear("L")], YR("NSP = kya B sach mein A ke baad aata hai? Jawab CLS se.")),
        R("Later work found that NSP was not essential: one improved model dropped it altogether (concept 12)."),
      ], { source: `${SRC} pp. 6, 9` }),
    S("c09-check", "check", "Check: how NSP is set up",
      st(code("a", "I went to the restaurant.", 500, 200), code("b", "I ordered pizza.", 500, 290)),
      [R("Think about the input format and which output vector is classified.")],
      { check: {
        prompt: "How does BERT perform next sentence prediction on a pair of sentences?",
        options: ["It writes sentence B word by word after sentence A", "It reads [CLS] A [SEP] B [SEP] and classifies the final [CLS] vector as IsNext or NotNext", "It predicts the hidden words of sentence B only", "It compares the average vectors of A and B with cosine similarity"],
        answer: 1,
        why: "Both sentences are packed into one input, [CLS] A [SEP] B [SEP]. The final [CLS] vector goes through a linear layer to 2 logits and a softmax, giving P(IsNext). Half the training pairs are real, half random.",
        wrong: { 0: "BERT does not write text; NSP is a yes/no classification.", 2: "Predicting hidden words is MLM, the other pre-training game.", 3: "Comparing two separate vectors is a sentence-similarity method, not NSP." },
      } }),
    S("c09-exam", "exam", "Exam line: NSP and pre-training",
      st(code("e1", "[CLS] A [SEP] B [SEP] → IsNext / NotNext", 500, 150), code("e2", "h_CLS → Linear 768 → 2 → softmax", 500, 250), code("e3", "L = L_MLM + L_NSP", 500, 350)),
      [
        R("[[BERT is pre-trained self-supervised on BooksCorpus and Wikipedia with two objectives, MLM and NSP, and the losses are added: L = L_MLM + L_NSP.]]"),
        R("For NSP give the input format, the 50/50 real and random pairs, and the [CLS] head. Add the later finding: NSP was not essential."),
      ], { source: `${SRC} p. 6` }),
  ]);

// ===== c10 · Fine-tuning and task heads =====
C("c10", "Fine-tuning and task heads",
  "Fine-tuning keeps the pre-trained body and adds one small task head (768 × k + k parameters): [CLS] for sentence tasks (after the pretrained pooler), every token for tagging, start/end scores for answer spans. Mid-term: MNLI 2,307, NER (9 tags) 6,921.",
  [
    S("c10-why", "why", "Reuse the body, add a small top",
      st(box("body", "pre-trained body: 12 layers", 500, 380),
        label("t1", "is this review positive?", 180, 120), label("t2", "which words are names?", 500, 120), label("t3", "where is the answer?", 820, 120),
        label("idea", "keep the body · add one small layer per job", 500, 500, { tone: "reason", hidden: true })),
      [
        R("Pre-training gives a model that understands language in general. Now we want specific jobs: is this review positive? Which words are names? Where in this passage is the answer?"),
        R("Training a new model for each job would waste the expensive learning. Instead, ==keep the pre-trained body and add one small layer on top== for the job. Like a graduate joining a company: a one-week course, not a new degree.", [appear("idea")]),
      ], { source: `${SRC} p. 7 (transfer learning)` }),
    S("c10-build1", "build", "Three shapes of head",
      st(box("body", "BERT body", 500, 500, { w: 700 }),
        chip("o0", "[CLS]", 180, 380), chip("o1", "h₁", 380, 380), chip("o2", "h₂", 500, 380), chip("o3", "h₃", 620, 380), chip("o4", "h₄", 820, 380),
        box("hc", "one label per text", 180, 170, H), box("ht", "one tag per token", 500, 170, H), box("hs", "start & end scores", 820, 170, H)),
      [
        R("The body outputs one vector per token. A text-level job, like sentiment, reads only the [CLS] vector: one linear layer gives one score per class.", [appear("hc"), arrow("o0", "hc")]),
        R("A token-level job, like tagging names, sends every token's vector through the same small linear layer: one tag per token.", [appear("ht"), arrow("o1", "ht"), arrow("o2", "ht"), arrow("o3", "ht")]),
        R("Finding an answer in a passage gives every passage token two scores: how likely it is to start the answer, and how likely to end it.", [appear("hs"), arrow("o4", "hs")]),
      ], { source: `${SRC} pp. 7–8 ("[CLS] head · Token head · Span head")` }),
    S("c10-build2", "build", "Count the new parameters",
      tb("heads", { hidden: allCells("heads") }),
      [
        R("A linear layer from 768 inputs to k outputs has 768 × k weights plus k biases. Sentiment, 2 classes: 768 × 2 + 2 = 1,538.", [appear(...row("heads", "sentiment"))]),
        R("Mid-term Q13: MNLI (does B follow from A, contradict it, or neither?) has 3 classes: 2,307. Tagging with 9 tags: 6,921.", [appear(...row("heads", "MNLI"), ...row("heads", "9 tags"))]),
        R("Start and end scores are 2 outputs per token: 1,538. ++These few thousand numbers are all that is new++; the 110 M body is reused.", [appear(...row("heads", "start/end"))]),
      ], { source: "Mid-term Q13 (4 marks)" }),
    S("c10-name", "name", "Name it: transfer learning, task head, pooler",
      st(code("pl", "768 × 768 + 768 = 590,592 (already trained)", 500, 250, H), code("tl", "pre-train → fine-tune → task", 500, 400, H)),
      [
        R("Reusing a model trained on one task for another is **transfer learning**. The small new layer is the **task head**.", [appear("tl")]),
        R("One detail. Before the [CLS] head, BERT already has a 768 × 768 layer with tanh, trained during NSP: the **pooler**. It has 590,592 parameters, and ++it is not new++.", [appear("pl")]),
        R("During fine-tuning, the head and the whole body train together on the labelled data, briefly, with small steps.", [], YR("body wahi, sirf chhota head naya; pooler purana hai.")),
      ], { source: `${SRC} pp. 6–8; Mid-term Q13 (pooler trained during NSP)` }),
    S("c10-watch", "watchout", "Watch out: the head-count traps",
      st(code("a", "2,304 and 6,912: forgot the biases", 500, 130, { tone: "trap", hidden: true }),
        code("b", "592,899: counted the pooler as new", 500, 230, { tone: "trap", hidden: true }),
        code("c", "597,513: put the pooler on tagging", 500, 330, { tone: "trap", hidden: true }),
        code("d", "2,307 and 6,921", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Mid-term Q13's wrong options are three slips. !!Forgetting the + k biases!! gives 2,304 and 6,912.", [appear("a")]),
        R("Adding the pooler's 590,592 to MNLI gives 592,899, but the pooler is already trained. Adding it to tagging gives 597,513, but tagging never uses [CLS] or the pooler. Right: 2,307 and 6,921.", [appear("b", "c", "d")]),
      ], { source: "Mid-term Q13 explanation" }),
    S("c10-check", "check", "Check: two new heads",
      st(code("g", "hidden 768 · 5 topics · 7 tags", 500, 250)),
      [R("Use 768 × k + k for each head, and count only what is new.")],
      { check: {
        prompt: "BERT-base is fine-tuned for 5-class topic classification and, separately, for tagging with 7 tags. How many new parameters does each single linear head (with bias) add?",
        options: ["3,845 and 5,383", "3,840 and 5,376", "594,437 and 5,383", "3,845 and 595,975"],
        answer: 0,
        why: "Topic classification reads [CLS] after the pretrained pooler: 768 × 5 + 5 = 3,845 new. Tagging reads every token: 768 × 7 + 7 = 5,383 new. The pooler is not new and tagging does not use it.",
        wrong: { 1: "These forget the bias terms (+5 and +7).", 2: "594,437 adds the pretrained pooler (590,592), which is not new.", 3: "Tagging never passes through the pooler, so 590,592 must not be added." },
      } }),
    S("c10-exam", "exam", "Exam line: fine-tuning",
      st(code("e1", "new head = 768 × k + k", 500, 150), code("e2", "sentence task → [CLS] · tagging → every token", 500, 250), code("e3", "MNLI 2,307 · 9 tags 6,921", 500, 350)),
      [
        R("[[Fine-tuning keeps the pre-trained body and adds a small task head; only the head is new, with 768 × k + k parameters.]] Sentence tasks use [CLS], tagging uses every token."),
        R("In a numerical, show the formula, the bias and one line saying the pooler is already trained. That earns the method marks even after a slip."),
      ], { source: "Mid-term Q13; BERT PDF pp. 7–8" }),
  ]);

// ===== c11 · Applications =====
C("c11", "Applications: classification, NER, QA, similarity",
  "Sentiment and classification read [CLS]; NER classifies every token (score with per-entity P, R, F1); extractive QA scores start + end over passage tokens with start ≤ end; sentence similarity uses a cross-encoder ([CLS] A [SEP] B [SEP]) or a bi-encoder with cosine.",
  [
    S("c11-why", "why", "Four task families, one body",
      st(code("a1", "1. classify a text: sentiment, topic", 500, 120), code("a2", "2. tag every token: names, places", 500, 210),
        code("a3", "3. find an answer inside a passage", 500, 300), code("a4", "4. say how similar two sentences are", 500, 390),
        label("one", "same pre-trained body, different heads", 500, 490, { tone: "reason", hidden: true })),
      [
        R("The syllabus lists the jobs BERT is used for. They fall into four families: classifying a whole text, tagging every token, finding an answer inside a passage, and measuring how similar two sentences are.", [trace("a1", "a2", "a3", "a4")]),
        R("Each family uses ++the same pre-trained body++ with a different input format and a different head. We take them one at a time, with their numbers.", [appear("one")]),
      ], { source: "Syllabus Unit 6 item 11; BERT PDF pp. 7–8" }),
    S("c11-build1", "build", "Sentiment from [CLS], tags from every token",
      st(code("in", "[CLS] The movie was excellent [SEP]", 500, 60),
        code("cl", "h_CLS → z = h_CLS W + b → softmax", 500, 150, H), chip("pos", "positive", 500, 235, H),
        chip("j", "John", 200, 345, H), chip("l", "lives", 380, 345, H), chip("i", "in", 520, 345, H), chip("lo", "London", 720, 345, H),
        chip("tj", "PERSON", 200, 430, H), chip("tl", "O", 380, 430, H), chip("ti", "O", 520, 430, H), chip("tlo", "LOCATION", 720, 430, H),
        label("first", "a split word: the tag goes on its first piece", 500, 520, { tone: "look", hidden: true })),
      [
        R("Sentiment: wrap the review as `[CLS] The movie was excellent [SEP]`. After 12 layers, take only the [CLS] vector, h_CLS. The head computes z = h_CLS W + b, two numbers, and softmax picks positive or negative.", [appear("cl", "pos"), arrow("in", "cl"), arrow("cl", "pos")]),
        R("Tagging names: `John lives in London`. Every token's vector goes through zᵢ = W hᵢ + b, and softmax picks a tag: PERSON, O (not a name), O, LOCATION.", [appear("j", "l", "i", "lo", "tj", "tl", "ti", "tlo"), arrow("j", "tj"), arrow("lo", "tlo")]),
        R("If WordPiece splits a word, say `Johnson` into `John ##son`, ==the tag goes on the first piece==, and the other pieces are left out of the loss.", [appear("first")]),
      ], { source: `${SRC} p. 7 (sentiment; John lives in London); Mid-term Q13 note (first sub-token)` }),
    S("c11-build2", "build", "Scoring a tagger, class by class",
      tb("ner", { hidden: allCells("ner"), reason: "most tokens are O: accuracy looks high anyway" }),
      [
        R("How do we judge tagging? Most tokens are O, so a model that says O everywhere still scores high accuracy. So we score ==each entity type separately== (Quiz 10 Q3)."),
        R("Worksheet D12 gives a confusion matrix. For PER: 48 correct, 61 predicted PER, 60 really PER. Precision 48 ÷ 61 = 0.787, recall 48 ÷ 60 = 0.800, F1 = 0.793 (block 01).", [appear(...row("ner", "PER"))]),
        R("Same for ORG and LOC. Macro F1 averages the three F1 values: 0.748. Micro F1 pools all counts: 129 correct out of 170 = 0.759.", [appear(...row("ner", "ORG"), ...row("ner", "LOC"), ...row("ner", "macro")), set("reason", "micro F1 = (48 + 55 + 26) ÷ 170 = 0.759")]),
      ], { source: "Worksheet Section D Q12 Part A; Quiz 10 (5 Oct) Q3" }),
    S("c11-build3", "build", "Finding the answer: start + end",
      tb("qa3", { hidden: allCells("qa3"), reason: "input: [CLS] question [SEP] Paris is big [SEP]" }),
      [
        R("Answer finding: the input is `[CLS] question [SEP] passage [SEP]`. Every passage token gets a start score and an end score. For `Paris is big`: start 3.0, 0.2, −1.0; end 2.5, 0.1, 0.3."),
        R("A candidate answer runs from a start token to an end token, and its score is start + end. ++The end cannot come before the start++, so the cells below the diagonal are crossed out.", [appear(...row("qa3", "Paris (3.0)"), cell("is (0.2)", "Paris (2.5)"), cell("big (−1.0)", "Paris (2.5)"), cell("big (−1.0)", "is (0.1)"))]),
        R("Fill the rest: 0.3, 0.5 and −0.7. The largest score is 5.5, starting and ending at `Paris`, so the answer is `Paris`.", [appear(cell("is (0.2)", "is (0.1)"), cell("is (0.2)", "big (0.3)"), cell("big (−1.0)", "big (0.3)")), mark(cell("Paris (3.0)", "Paris (2.5)"))]),
      ], { source: `${SRC} pp. 7–8 (two classifiers P(start = i), P(end = j)); scores are a new example` }),
    S("c11-build4", "build", "Two ways to compare sentences",
      st(code("x", "[CLS] A [SEP] B [SEP]", 270, 110),
        label("xl", "one score · accurate · a full run per pair", 270, 180, { tone: "trap", hidden: true }),
        code("y", "A → u · B → v", 740, 110, H),
        label("yl", "cosine · fast · stored in advance", 740, 180, { tone: "reason", hidden: true }),
        code("u", "u = (1, 2, 2)    v = (2, 1, 2)", 500, 340, H),
        code("cos", "cos = (2 + 2 + 4) ÷ (3 × 3) = 0.889", 500, 440, H)),
      [
        R("Sentence similarity, way 1: feed both sentences together, `[CLS] A [SEP] B [SEP]`, and read one score from [CLS]. Accurate, but comparing one sentence with a million others needs a million full runs.", [appear("xl")]),
        R("Way 2: run each sentence alone to get one vector each (average its token vectors, or take [CLS]), then compare with cosine (block 02). Vectors can be stored in advance, so search is fast.", [appear("y", "yl")]),
        R("Example: u = (1, 2, 2), v = (2, 1, 2). Dot product 8; both lengths 3; cosine = 8 ÷ 9 = 0.889, very similar.", [appear("u", "cos")]),
      ], { source: "Notes 06-bert, Applications (sentence similarity, new example)" }),
    S("c11-name", "name", "Name it: NER, extractive QA, cross-encoder, bi-encoder",
      st(label("n1", "tag every token", 250, 120), label("n2", "start + end over the passage", 750, 120),
        label("n3", "both sentences in one input", 250, 330), label("n4", "one vector per sentence", 750, 330)),
      [
        R("Tagging names, places and organisations is **NER**, named entity recognition. Finding the answer as a piece of the passage is **extractive QA**; the chosen piece is the **answer span**."),
        R("Way 1, both sentences in one input, is a **cross-encoder**. Way 2, one vector per sentence compared by cosine, is a **bi-encoder** (Sentence-BERT is the famous one; block 10).", [], YR("NER = har token ka tag; QA = start + end; CLS = poore text ka label.")),
      ], { source: `${SRC} pp. 7–8; notes 06-bert, sentence similarity` }),
    S("c11-watch", "watchout", "Watch out: three application traps",
      st(code("a", "NER from [CLS] only", 500, 130, { tone: "trap", hidden: true }), label("af", "fix: classify every token", 500, 190, { tone: "reason", hidden: true }),
        code("b", "span with end before start", 500, 290, { tone: "trap", hidden: true }), label("bf", "fix: only start ≤ end", 500, 350, { tone: "reason", hidden: true }),
        code("c", "judging NER by accuracy", 500, 450, { tone: "trap", hidden: true }), label("cf", "fix: per-entity P, R, F1", 500, 510, { tone: "reason", hidden: true })),
      [
        R("Trap 1: !!using [CLS] for NER!!. One summary vector gives one label for the whole text; NER needs a tag for every token.", [appear("a", "af")]),
        R("Trap 2: pairing the best start with an end that comes before it. Only start ≤ end is allowed. Trap 3: judging NER by token accuracy, which the many O tokens inflate.", [appear("b", "bf", "c", "cf")]),
      ], { source: "Notes 06-bert, Traps; Quiz 10 Q3; Sample Paper B11" }),
    S("c11-check", "check", "Check: how NER produces tags",
      st(code("in", "John lives in London", 500, 250)),
      [R("Recall which vectors the NER head reads, and how many tags it must give.")],
      { check: {
        prompt: "How does a BERT model fine-tuned for NER produce its output?",
        options: ["Every token's final vector goes through a classification layer that predicts that token's tag", "A decoder writes the tags left to right", "Only the [CLS] vector gives one label for the sentence", "It predicts whether sentence B follows sentence A"],
        answer: 0,
        why: "NER is a token-level task: for every token i, zᵢ = W hᵢ + b and softmax gives that token's tag, such as PERSON or O. The [CLS] vector would give only one label for the whole input.",
        wrong: { 1: "BERT has no decoder; all tags come out at once.", 2: "[CLS] suits sentence-level tasks such as sentiment, not one tag per token.", 3: "That is next sentence prediction, a pre-training game." },
      } }),
    S("c11-exam", "exam", "Exam line: inputs and outputs",
      tb("apps"),
      [
        R("[[Classification reads the [CLS] vector, NER classifies every token's vector, and extractive QA scores start and end over the passage tokens.]] This table is the whole topic."),
        R("For QA write the input as [CLS] question [SEP] passage [SEP], the head as 768 × 2, and the rule: the best span maximises start + end with start ≤ end."),
      ], { source: `${SRC} pp. 7–8; Sample Paper A21, B11` }),
  ]);

// ===== c12 · Limitations and fixes =====
C("c12", "Limitations and the fixes: RoBERTa, DistilBERT, ALBERT",
  "Limitations: [MASK] mismatch, only ~15% of tokens give a signal, not a natural generator, 512-token limit, NSP questioned, independent masked predictions, large and slow. Fixes: RoBERTa (no NSP, dynamic masking, more data), DistilBERT (6 layers, ≈ 66 M, knowledge distillation), ALBERT (factorised embeddings, shared layers).",
  [
    S("c12-why", "why", "Problem, solution, new problem",
      st(box("p", "problem", 200, 250), box("s", "solution", 500, 250), box("n", "new problem", 800, 250),
        label("road", "the lecture's roadmap", 500, 380, { tone: "reason" })),
      [
        R("Your teacher teaches this subject as a chain: ==problem → solution → new problem==. BERT solved the one-vector-per-word problem and the small-labelled-data problem.", [trace("p", "s", "n")]),
        R("But it brought, or kept, problems of its own. An exam answer on BERT's limitations should list them clearly and, for extra marks, say how later models fixed them."),
      ], { source: `${SRC} p. 8 ("Problem → solution → new problem")` }),
    S("c12-build1", "build", "Seven limitations",
      st(code("l1", "1. [MASK] in training, never in use", 500, 60, H), code("l2", "2. only 15 of 100 tokens give a signal", 500, 135, H),
        code("l3", "3. not a natural text writer", 500, 210, H), code("l4", "4. at most 512 tokens", 500, 285, H),
        code("l5", "5. NSP was questioned", 500, 360, H), code("l6", "6. hidden words guessed separately", 500, 435, H),
        code("l7", "7. big and slow: 110 M or 340 M", 500, 510, H)),
      [
        R("Your teacher's problem 1: [MASK] appears in training but never in real use; 80/10/10 only softens this. Problem 2: of 100 tokens only about 15 are targets, yet all 100 are processed.", [appear("l1", "l2")]),
        R("Problem 3: not a natural writer, since it learned with both sides visible. Problem 4: at most 512 tokens; attention scores every pair, 512 × 512 = 262,144 per head per layer. Problem 5: NSP was questioned.", [appear("l3", "l4", "l5")]),
        R("Two more examiners like: hidden words in one sentence are guessed separately, and the model is big and slow.", [appear("l6", "l7")]),
      ], { source: `${SRC} pp. 8–9 (Problems 1–5); notes 06-bert limitations 6–7` }),
    S("c12-build2", "build", "How slow is 15%?",
      tb("eff", { hidden: allCells("eff") }),
      [
        R("Worksheet C7 puts a number on problem 2. On 2,000 tokens, a left-to-right model predicts every token: 2,000 predictions per epoch. Two epochs give 4,000.", [appear(...row("eff", "left-to-right"))]),
        R("BERT predicts only its 15% targets: 300 per epoch. To make 4,000 predictions it needs 4,000 ÷ 300 ≈ 13.3 epochs. ++Same text, far fewer learning signals per pass.++", [appear(...row("eff", "15% targets"))]),
      ], { source: "Worksheet Section C Q7 Part B(iv)" }),
    S("c12-build3", "build", "Fix 1: train better. Fix 2: make it smaller",
      st(box("f1", "fix 1 (2019): same model, new recipe", 500, 60),
        label("a1", "drop the pair game (NSP)", 500, 130, H), label("a2", "a fresh hiding pattern each time a sentence is seen", 500, 175, H),
        label("a3", "160 GB of text instead of 16 GB, bigger batches, longer training", 500, 220, H),
        box("f2", "fix 2 (2019): a small student copies a big teacher", 500, 330, H),
        label("b1", "6 layers instead of 12 · about 66 M parameters", 500, 400, H),
        label("b2", "about 60% faster · keeps about 97% of the score", 500, 445, H)),
      [
        R("Fix 1 keeps the architecture and changes only the training. It drops NSP. It picks a fresh hiding pattern every time a sentence is seen, instead of fixing it once. It trains longer on 10× more text.", [appear("a1", "a2", "a3")]),
        R("Fix 2 attacks size. A 6-layer student network is trained to copy the outputs of the 12-layer teacher. ==It is about 40% smaller and 60% faster, yet keeps about 97% of the score.==", [appear("f2", "b1", "b2")]),
      ], { source: "BERT PDF p. 9 (BERT → RoBERTa); fix 1 and fix 2 figures from the RoBERTa and DistilBERT papers (2019), beyond the course slides" }),
    S("c12-build4", "build", "Fix 3: fewer parameters, same depth",
      tb("albert", { hidden: allCells("albert"), reason: "thin width E = 128" }),
      [
        R("Fix 3 also cuts parameters. One big piece table of 30,000 × 768 = 23,040,000 is replaced by two thin ones: 30,000 × 128, then 128 × 768. Together 3,938,304, about six times fewer.", [appear(...row("albert", "one big table"), ...row("albert", "two thin tables"))]),
        R("Then all 12 layers share one set of weights: 7,087,872 parameters reused 12 times instead of 85,054,464. It also swaps NSP for a harder game: are A and B in the right order?", [appear(...row("albert", "12 own layers"), ...row("albert", "1 shared layer")), set("reason", "one shared layer, used 12 times")]),
      ], { source: "ALBERT paper (2019), beyond the course slides; layer count from c02" }),
    S("c12-name", "name", "Name it: RoBERTa, DistilBERT, ALBERT",
      st(box("f1", "fix 1 → ?", 180, 200), box("f2", "fix 2 → ?", 500, 200), box("f3", "fix 3 → ?", 820, 200),
        label("note", "only RoBERTa is in the lecture slides", 500, 400, { tone: "muted", hidden: true })),
      [
        R("Fix 1 is **RoBERTa** (Facebook, 2019); its fresh hiding pattern is **dynamic masking**.", [set("f1", "RoBERTa"), appear("note")]),
        R("Fix 2 is **DistilBERT** (Hugging Face, 2019). Training a small student to copy a big teacher is **knowledge distillation**.", [set("f2", "DistilBERT")]),
        R("Fix 3 is **ALBERT**, 'A Lite BERT' (Google, 2019). Its thin tables are called factorised embeddings, its shared layer cross-layer parameter sharing, and its order game sentence-order prediction.", [set("f3", "ALBERT")], YR("RoBERTa = behtar training, DistilBERT = chhota, ALBERT = kam parameters.")),
      ], { source: "BERT PDF p. 9; RoBERTa, DistilBERT and ALBERT papers" }),
    S("c12-check", "check", "Check: which fix for NSP?",
      st(code("p", "problem 5: NSP was questioned", 500, 250)),
      [R("Match the problem to the model that changed the training recipe.")],
      { check: {
        prompt: "Which later model addressed BERT's questioned NSP objective by dropping it and training longer on more data with dynamic masking?",
        options: ["RoBERTa", "DistilBERT", "GPT", "Word2Vec"],
        answer: 0,
        why: "RoBERTa kept BERT's architecture and changed only the training: no NSP, dynamic masking, about ten times more text, bigger batches and longer training. Your teacher's lecture ends with exactly this step: BERT → RoBERTa.",
        wrong: { 1: "DistilBERT shrinks the model by knowledge distillation; it does not target NSP.", 2: "GPT is a different family that keeps only the decoder and learns to predict the next word.", 3: "Word2Vec came before BERT and has static vectors." },
      } }),
    S("c12-exam", "exam", "Exam line: limitations",
      st(code("e1", "[MASK] mismatch · 15% signal · not a writer", 500, 150), code("e2", "512 tokens · NSP questioned · big and slow", 500, 250), code("e3", "RoBERTa · DistilBERT · ALBERT", 500, 350)),
      [
        R("[[BERT's limitations: the [MASK] mismatch, only about 15% of tokens give a training signal, it is not a natural generator, a 512-token limit, and NSP was questioned.]]"),
        R("For two limitations in Sample B11(c), pick the first two and explain each in one line. For extra credit, name a fix: RoBERTa, DistilBERT or ALBERT."),
      ], { source: `${SRC} pp. 8–9; Sample Paper B11(c)` }),
  ]);

// ===== c13 · BERT vs Transformer vs GPT =====
C("c13", "BERT vs Transformer vs GPT",
  "Transformer: encoder + decoder, translation, sinusoidal positions; BERT: encoder-only, bidirectional, MLM (+ NSP), learned positions, understanding; GPT: decoder-only, causal, next-token prediction (autoregressive), generation.",
  [
    S("c13-why", "why", "Same blocks, three designs",
      st(box("t", "Transformer", 180, 250), box("b", "BERT", 500, 250), box("g", "GPT", 820, 250),
        label("q", "which parts? which training? which job?", 500, 400, { tone: "look", hidden: true })),
      [
        R("The exam's favourite comparison puts three models side by side: the original Transformer, BERT and GPT. All three are built from the same attention and FFN blocks."),
        R("They differ in ==which parts they keep, how they are trained and what they are best at==. One clear picture and one table answer the whole question.", [appear("q")]),
      ], { source: "Syllabus Unit 6 item 13" }),
    S("c13-build1", "build", "Three pictures, three formulas",
      st(box("te", "encoder", 180, 110), box("td", "decoder", 180, 210),
        box("be", "encoder", 500, 110), box("gd", "decoder", 820, 210),
        label("tf", "P(yₜ ∣ y<ₜ, x)", 180, 320, H), label("bf", "P(xᵢ ∣ x<ᵢ, x>ᵢ)", 500, 320, H), label("gf", "P(xᵢ ∣ x₁ … xᵢ₋₁)", 820, 320, H),
        label("tj", "translate", 180, 420, H), label("bj", "understand", 500, 420, H), label("gj", "write", 820, 420, H)),
      [
        R("The original Transformer keeps both halves: the encoder reads the source sentence, the decoder writes the translation. It predicts the next output word given the earlier outputs and the source: P(yₜ ∣ y<ₜ, x).", [arrow("te", "td"), appear("tf", "tj")]),
        R("BERT keeps only the encoder and predicts hidden words from both sides: P(xᵢ ∣ x<ᵢ, x>ᵢ). It is built to understand.", [appear("bf", "bj")]),
        R("GPT keeps only the decoder, with no cross-attention, and predicts each word from the words before it: P(xᵢ ∣ x₁ … xᵢ₋₁). ==It is built to write.==", [appear("gf", "gj")]),
      ], { source: `${SRC} p. 8; Transformer Phase 2 p. 13` }),
    S("c13-build2", "build", "The comparison table",
      tb("cmp3", { hidden: allCells("cmp3") }),
      [
        R("Build the table row by row. Parts: encoder + decoder, encoder only, decoder only. Attention: the Transformer's encoder sees both sides, its decoder is causal and also cross-attends; BERT sees both sides; GPT sees the left only.", [appear(...row("cmp3", "parts"), ...row("cmp3", "attention"))]),
        R("Trained on: translation pairs; MLM + NSP on plain text; predicting the next word on plain text. Positions: the sine formula; a learned table of 512; a learned table.", [appear(...row("cmp3", "trained on"), ...row("cmp3", "positions"))]),
        R("Best at: translation, understanding, writing. ++The training objective decides the job.++", [appear(...row("cmp3", "best at"))]),
      ], { source: `${SRC} p. 8 (BERT vs GPT table); notes 06-bert, BERT vs Transformer vs GPT` }),
    S("c13-name", "name", "Name it: decoder-only, next-token prediction",
      st(code("g", "GPT: decoder only, causal mask", 500, 200), code("n", "The cat sat → down", 500, 320, H)),
      [
        R("GPT is **decoder-only**: a stack of decoder layers with the causal mask and no cross-attention.", [mark("g")]),
        R("Its training task is **next-token prediction**: given the words so far, predict the next one. Generating text by feeding each predicted word back in as input is called **autoregressive**.", [unmark("g"), appear("n")], YR("BERT samajhta hai (encoder), GPT likhta hai (decoder).")),
      ], { source: `${SRC} p. 8; GPT PDF (block 07)` }),
    S("c13-watch", "watchout", "Watch out: more context is not always better",
      st(code("cl", "\"BERT sees more context, so it is better\"", 500, 150, { tone: "trap" }),
        label("w", "while writing, word t + 1 does not exist yet", 500, 280, H),
        label("r", "the task decides: understand → BERT, write → GPT", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Quiz 09 Q1: a student says !!BERT is strictly better because it uses more context!!. For writing, that fails.", [appear("w")]),
        R("When a model writes, the next word has not been produced yet, so there is no right side to look at. BERT learned with both sides visible, which does not match writing. ++The task decides the model.++", [appear("r")]),
      ], { source: "Quiz 09 (28 Sep) Q1" }),
    S("c13-check", "check", "Check: match the rows",
      st(label("t", "Transformer · BERT · GPT", 500, 250)),
      [R("Recall the parts and the training task of each model.")],
      { check: {
        prompt: "Which line correctly matches each model with its parts and training objective?",
        options: ["Transformer: encoder–decoder, translation; BERT: encoder-only, MLM (+ NSP); GPT: decoder-only, next-token prediction", "Transformer: encoder-only, MLM; BERT: decoder-only, next token; GPT: encoder–decoder, translation", "Transformer: decoder-only, MLM; BERT: encoder–decoder, NSP; GPT: encoder-only, translation", "All three are encoder-only and differ only in size"],
        answer: 0,
        why: "The original Transformer is an encoder–decoder trained for translation. BERT keeps the encoder and trains with MLM (and NSP). GPT keeps a causal decoder and trains with next-token prediction.",
        wrong: { 1: "All three labels are shuffled.", 2: "BERT has no decoder and GPT has no encoder.", 3: "GPT is decoder-only, and the original Transformer has both halves." },
      } }),
    S("c13-exam", "exam", "Exam line: the three-way comparison",
      tb("cmp3"),
      [
        R("[[Transformer: encoder + decoder for translation. BERT: encoder-only, bidirectional, MLM + NSP, for understanding. GPT: decoder-only, causal, next-token prediction, for generation.]]"),
        R("Draw this five-row table, then add the two formulas: P(xᵢ ∣ x<ᵢ, x>ᵢ) for BERT and P(xᵢ ∣ x₁ … xᵢ₋₁) for GPT. One line on why GPT is the better writer finishes it."),
      ], { source: `${SRC} p. 8` }),
  ]);

// ===== c14 · The long question, then the recap =====
const span4Rows = (i) => row("span4", tables.span4.rows[i].head);
const span5Rows = (i) => row("span5", tables.span5.rows[i].head);
C("c14", "The long question, start to finish",
  "Sample Paper B11: (a) [CLS] question [SEP] passage [SEP] with a 768 → 2 start/end head; (b) best span = max start[i] + end[j] with i ≤ j (tokens 2–3, 4.5); (c) [CLS] head for sentiment, per-token head for NER, and two limitations.",
  [
    S("c14-why", "why", "One question, every skill",
      st(text("q1", "BERT is fine-tuned for extractive QA.", 500, 90),
        label("a", "(a) the input format and the output layer", 500, 190, H),
        label("b", "(b) the best span from start and end logits, and its score", 500, 250, H),
        label("c", "(c) adapting to sentiment and NER; two limitations", 500, 310, H),
        label("plan", "round 1: worked · round 2: blanks · round 3: prompts only", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Sample Paper Section B Q11 is this block's long question. It joins the input format, the head, a span numerical, fine-tuning for two other tasks and the limitations.", [appear("a", "b", "c")]),
        R("We go in three rounds: first a fully worked example, then the paper's own numbers with blanks, then a fresh passage with only prompts. ++Keep paper and pen ready.++", [appear("plan")]),
      ], { source: "Sample Paper Section B Q11" }),
    S("c14-build1", "build", "Round 1: fully worked",
      tb("span4", { hidden: allCells("span4"), reason: "start (1.0, 0.2, 3.0, 0.5) · end (2.0, 0.1, 0.4, 1.5)" }),
      [
        R("Four passage tokens. Each cell is start of its row + end of its column. Row 1: 1.0 + 2.0 = 3.0, then 1.1, 1.4 and 2.5.", [appear(...span4Rows(0))]),
        R("Rows 2 to 4, crossing out every end before its start. Row 3 gives 3.4 and 4.5.", [appear(...span4Rows(1), ...span4Rows(2), ...span4Rows(3))]),
        R("The best is 4.5: start at token 3, end at token 4. !!Taking the best start (3.0) with the best end (2.0, token 1) gives 5.0, but that end comes first.!!", [mark(cell(tables.span4.rows[2].head, tables.span4.cols[3])), set("reason", "best span: tokens 3 to 4, score 3.0 + 1.5 = 4.5")]),
      ], { source: "Notes 06-bert, Practice 3 (new example)" }),
    S("c14-build2", "build", "Round 2: the sample paper, with blanks",
      tb("span5", { hidden: allCells("span5"), reason: "start (0.1, 2.0, 0.5, −1.0, 0.0) · end (−0.5, 0.2, 2.5, 0.1, 1.0)" }),
      [
        R("Now Sample B11(b). Before you continue, ==write row 1 on paper==: start 0.1 plus each end.", [appear(...span5Rows(0))]),
        R("Row 1: −0.4, 0.3, 2.6, 0.2, 1.1. Now write row 2, starting from column 2.", [appear(...span5Rows(1))]),
        R("Row 2: 2.2, 4.5, 2.1, 3.0. Now rows 3 to 5.", [appear(...span5Rows(2), ...span5Rows(3), ...span5Rows(4))]),
        R("Rows 3 to 5: 3.0, 0.6, 1.5; −0.9, 0.0; 1.0. The largest cell is 4.5: tokens 2 to 3. Here the best start (2.0) and best end (2.5) happen to be in order.", [mark(cell(tables.span5.rows[1].head, tables.span5.cols[2])), set("reason", "answer: tokens 2 to 3, score 2.0 + 2.5 = 4.5")]),
      ], { source: "Sample Paper Section B Q11(b)" }),
    S("c14-build3", "build", "Round 3: a fresh passage, prompts only",
      tb("rowbest", { hidden: cells("rowbest", "best end at or after", "sum"), reason: "end scores (1.2, −0.3, 2.2, 0.4)" }),
      [
        R("A shortcut for big grids: for each start, take the best end at or after it. Start scores: 0.5, 1.5, −0.2, 0.8. ==Find each row's best allowed end==, then continue."),
        R("From tokens 1, 2 and 3, the best end is token 3 (2.2). From token 4, only token 4 is allowed (0.4).", [appear(...cells("rowbest", "best end at or after"))]),
        R("Sums: 2.7, 3.7, 2.0 and 1.2. The best span is tokens 2 to 3, score 3.7. If yours matches, part (b) is safe.", [appear(...cells("rowbest", "sum")), set("reason", "best span: tokens 2 to 3, score 1.5 + 2.2 = 3.7")]),
      ], { source: "New example for the faded practice" }),
    S("c14-name", "name", "Name it: the answer layout",
      st(code("s1", "1. input with [CLS], [SEP], segments", 500, 70), code("s2", "2. head: 768 → 2, start and end", 500, 150),
        code("s3", "3. grid or row-best, start ≤ end", 500, 230), code("s4", "4. box the span and its score", 500, 310),
        code("s5", "5. sentiment [CLS] · NER every token", 500, 390), code("s6", "6. two limitations, one line each", 500, 470)),
      [
        R("Here is the layout that earns every mark in Sample B11: six steps, the same every time.", [trace("s1", "s2", "s3", "s4", "s5", "s6")]),
        R("Part (a) is steps 1 and 2: the input with segments A and B. Then one linear layer gives each passage token a start logit and an end logit, with softmax over positions.", [mark("s1", "s2")]),
        R("In step 3, write the rule start ≤ end before the numbers. Part (c) is steps 5 and 6: new heads on the same body, then two limitations.", [unmark("s1", "s2"), mark("s3")], YR("start ≤ end likhna mat bhoolo; method dikhao, marks milenge.")),
      ], { source: "Notes 06-bert, Exam recipe E" }),
    S("c14-check", "check", "Check: a three-token passage",
      st(code("s", "start (0.0, 1.0, 2.0)", 500, 200), code("e", "end (3.0, 0.5, 1.2)", 500, 290)),
      [R("Score every allowed pair with start ≤ end, then take the largest.")],
      { check: {
        prompt: "Start logits (0.0, 1.0, 2.0) and end logits (3.0, 0.5, 1.2) are given for a 3-token passage. What is the best span with start ≤ end?",
        options: ["tokens 3 to 3, score 3.2", "start 3, end 1, score 5.0", "tokens 1 to 1, score 3.0", "tokens 2 to 3, score 2.2"],
        answer: 0,
        why: "Allowed pairs: (1,1) 3.0, (1,2) 0.5, (1,3) 1.2, (2,2) 1.5, (2,3) 2.2, (3,3) 3.2. The largest is 3.2, starting and ending at token 3. The best start with the best end gives 5.0, but that end comes first.",
        wrong: { 1: "End token 1 comes before start token 3, which is not allowed.", 2: "3.0 is a valid span, but 2.0 + 1.2 = 3.2 is larger.", 3: "2.2 is valid but smaller than 3.2." },
      } }),
    S("c14-recap1", "recap", "Recap: what BERT is and how it learns",
      st(code("r1", "encoder-only · base 12/768/12 · large 24/1024/16", 500, 80), code("r2", "WordPiece: un ##happi ##ness", 500, 170),
        code("r3", "[CLS] A [SEP] B [SEP] [PAD]", 500, 260), code("r4", "E = token + segment + position", 500, 350), code("r5", "MLM 15% → 80/10/10 · NSP · L = sum", 500, 440)),
      [R("BERT is an encoder-only Transformer that gives each token a contextual vector using both sides. WordPiece splits rare words into pieces; [CLS], [SEP], [MASK] and [PAD] frame the input; each input vector is a token, segment and learned position row added together. Pre-training is self-supervised: MLM hides 15% of tokens (80/10/10) and NSP judges sentence pairs, with the two losses added.")]),
    S("c14-recap2", "recap", "Recap: how BERT is used and where it falls short",
      st(code("r1", "head = 768 × k + k · pooler is not new", 500, 80), code("r2", "[CLS] → class · every token → NER", 500, 170),
        code("r3", "QA: max start + end, start ≤ end", 500, 260), code("r4", "limits: mismatch · 15% · 512 · not a writer", 500, 350), code("r5", "BERT understands · GPT writes", 500, 440)),
      [R("Fine-tuning adds one small head: [CLS] for sentence tasks, every token for NER, start and end scores for extractive QA. Similarity uses a cross-encoder or a bi-encoder with cosine. Its limits are the [MASK] mismatch, the 15% signal, the 512-token cap and poor writing, answered by RoBERTa, DistilBERT and ALBERT. BERT is built to understand; GPT is built to write.")]),
    S("c14-exam", "exam", "Exam card: the numbers to know",
      st(code("a", "200 tokens → 30 in loss, 27 differ", 500, 90), code("b", "MNLI 2,307 · NER (9) 6,921", 500, 190, H),
        code("c", "30,000 × 768 = 23,040,000", 500, 290, H), code("d", "B11 span: tokens 2 to 3, score 4.5", 500, 390, H), code("e", "base ≈ 110 M · large ≈ 340 M · dₖ 64", 500, 490, H)),
      [
        R("[[MLM counts for 200 tokens: 30 in the loss and 27 that differ.]] Rebuild them from 0.15N and 80/10/10, never from memory alone."),
        R("[[New heads: MNLI 2,307 and NER 6,921; token table 30,000 × 768 = 23,040,000.]] Always add the bias, and never count the pooler as new.", [appear("b", "c")]),
        R("[[Sample B11 span: tokens 2 to 3, score 4.5; BERT-base about 110 M, BERT-large about 340 M.]] If you can rebuild these from a blank page, this block is safe.", [appear("d", "e")]),
      ], { source: "Notes 06-bert, One-day revision" }),
  ]);

// ---------- glossary ----------
const glossary = {
  // prior blocks (reminded in plain words at first use, exempt from the Name-it rule)
  "Word2Vec": "Block 02: learns one fixed vector per word from the words in a small window around it.",
  "ELMo": "Block 02: word vectors from a forward and a backward LSTM language model, joined at the end.",
  "Transformer": "Block 05: the attention-based model with an encoder (reads) and a decoder (writes).",
  "self-attention": "Block 05: every token builds its new vector as a weighted mix of the tokens it attends to.",
  "softmax": "Exponentiate each score, add them up, divide each by the total: positive numbers that sum to 1.",
  "FFN": "The feed-forward network inside each Transformer layer: widen (to 4H), apply a nonlinearity, shrink back.",
  "BPE": "Block 01: byte pair encoding; builds subword pieces by repeatedly merging the most frequent pair.",
  "cosine similarity": "Dot product of two vectors divided by the product of their lengths; 1 means same direction.",
  "precision": "Of the items predicted as a class, the share that really are that class: TP ÷ predicted.",
  "recall": "Of the items that really are a class, the share the model found: TP ÷ actual.",
  "F1": "The harmonic mean of precision and recall: 2PR ÷ (P + R).",
  // this block
  "BERT": "Bidirectional Encoder Representations from Transformers (Google, 2018): an encoder-only Transformer pre-trained with MLM and NSP, then fine-tuned.",
  "bidirectional": "Using the words on both sides, left and right, of each word.",
  "contextual embedding": "A word's vector computed from its whole sentence, so the same word gets different vectors in different sentences.",
  "pre-training": "Stage 1: learning general language from a huge unlabelled corpus (for BERT: MLM and NSP).",
  "fine-tuning": "Stage 2: training the pre-trained model briefly on labelled data for one task, with a small new head.",
  "encoder-only": "Built from the Transformer's encoder layers alone, with no decoder and no cross-attention.",
  "BERT-base": "12 layers, hidden size 768, 12 heads (64 each), about 110 M parameters.",
  "BERT-large": "24 layers, hidden size 1024, 16 heads (64 each), about 340 M parameters.",
  "hidden size": "H: the number of values in each token vector (768 for BERT-base).",
  "WordPiece": "BERT's subword tokenizer: splits rare words into known pieces by greedy longest-match; about 30,000 pieces.",
  "subword": "A piece smaller than a word and bigger than a letter, such as play or ##ing.",
  "continuation piece": "A WordPiece token starting with ##: it continues the previous piece with no space (##ing).",
  "[UNK]": "The unknown token, used only when a word cannot be split into pieces from the list.",
  "greedy longest-match": "WordPiece's splitting rule: at each point take the longest piece in the list that matches, then continue.",
  "[CLS]": "The first token of every input; its final vector summarises the input and feeds sentence-level heads and NSP.",
  "[SEP]": "The separator token: ends sentence A and sentence B.",
  "[PAD]": "The padding token: fills short inputs so that a batch has equal lengths; masked out of attention.",
  "[MASK]": "The token that replaces a hidden word during MLM pre-training.",
  "attention mask": "A row of 1s (real token) and 0s ([PAD]) per input; masked positions get score −∞, so weight 0.",
  "token embedding": "E_token: the learned row for a WordPiece token (table V × H, e.g. 30,000 × 768 = 23,040,000).",
  "segment embedding": "E_segment: the learned row for sentence A or B (table 2 × H).",
  "position embedding": "E_position: the learned row for a slot, 0 to 511 (table 512 × H). Learned, not sinusoidal.",
  "input representation": "E = E_token + E_segment + E_position: the three rows added for every token.",
  "bidirectional self-attention": "Self-attention with no causal mask: every token attends to every token, left and right.",
  "causal mask": "Sets the scores of later positions to −∞, so a token attends only to itself and earlier tokens (GPT).",
  "GPT": "Generative Pre-trained Transformer (block 07): a decoder-only model that writes text left to right.",
  "MLM": "Masked language modelling: hide some tokens and predict the originals from both sides; L_MLM = −Σ log P(xᵢ ∣ x∖M).",
  "prediction target": "A position chosen (about 15%) for MLM; only these positions are in the MLM loss.",
  "logit": "A raw score before softmax.",
  "perplexity": "e to the power of the average loss; if every target has probability p, perplexity = 1 ÷ p.",
  "80/10/10 rule": "Of the chosen 15% targets: 80% → [MASK], 10% → a random token, 10% unchanged; the target is always the original.",
  "[MASK] mismatch": "[MASK] appears in pre-training but never in real inputs; the 80/10/10 rule reduces it.",
  "NSP": "Next sentence prediction: given [CLS] A [SEP] B [SEP], classify from [CLS] whether B really follows A.",
  "IsNext": "The NSP label for a real next sentence (1); NotNext (0) is for a random sentence.",
  "self-supervised": "Learning where the labels come from the data itself (hidden words, real next sentences), with no human labels.",
  "transfer learning": "Reusing a model trained on one task (pre-training) as the start for another (fine-tuning).",
  "task head": "The small new output layer added for one task: 768 × k + k parameters for k outputs.",
  "pooler": "A pretrained 768 × 768 + tanh layer on the [CLS] vector (590,592 parameters), trained during NSP; not new in fine-tuning.",
  "NER": "Named entity recognition: give every token a tag such as PERSON, LOCATION or O.",
  "extractive QA": "Question answering where the answer is a piece of the given passage, found by start and end scores.",
  "answer span": "The passage tokens from the chosen start to the chosen end (start ≤ end).",
  "cross-encoder": "Both sentences in one input ([CLS] A [SEP] B [SEP]), scored from [CLS]: accurate but slow for search.",
  "bi-encoder": "Each sentence encoded alone into one vector, compared by cosine: fast, vectors can be stored (Sentence-BERT).",
  "RoBERTa": "Facebook, 2019: BERT's architecture with a better recipe: no NSP, dynamic masking, more data, longer training.",
  "dynamic masking": "Choosing a fresh set of hidden positions every time a sentence is seen, instead of once.",
  "DistilBERT": "Hugging Face, 2019: a 6-layer student of BERT-base, about 66 M parameters, about 60% faster, keeping about 97% of the score.",
  "knowledge distillation": "Training a small student model to copy the outputs of a big teacher model.",
  "ALBERT": "A Lite BERT (Google, 2019): factorised embeddings, one set of layer weights shared by all layers, sentence-order prediction.",
  "decoder-only": "Built from decoder layers alone, with the causal mask and no cross-attention (GPT).",
  "next-token prediction": "Training a model to predict the next token from all the tokens before it.",
  "autoregressive": "Generating one token at a time, feeding each new token back in as input.",
};

const walk = { version: 2, title: "BERT", glossary, concepts, data: { tables } };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
writeFileSync(join(here, "gap-map.json"), JSON.stringify({}, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
