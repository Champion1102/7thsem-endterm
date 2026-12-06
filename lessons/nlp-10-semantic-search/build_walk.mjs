// Generates walk.json for NLP block 10, embeddings and semantic search (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/nlp/walk-brief.md).
// Edit this file, then run:  node lessons/nlp-10-semantic-search/build_walk.mjs
// and check with:            node lessons/nlp-10-semantic-search/verify_walk.mjs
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
const mark = (...ids) => ({ do: "mark", ids });
const unmark = (...ids) => ({ do: "unmark", ids });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const NOTES = "LLM Lecture Notes";

// cells of a table, for hidden lists: cells(["A","B"], ["x","y"]) -> ["A:x","A:y","B:x","B:y"]
const cells = (heads, cols) => heads.flatMap((h) => cols.map((c) => `${h}:${c}`));

// ---------- data tables ----------
const tables = {};

// =====================================================================
// c01 · Text embeddings and the embedding space
// =====================================================================
// toy 2-number "map": x = 120 + 700·v0, y = 520 − 400·v1 (verify recomputes these)
const TOY = { Q1: [0.85, 0.5], Q2: [0.7, 0.65], pizza: [0.1, 0.99] };
const mapX = (v) => 120 + 700 * v[0], mapY = (v) => 520 - 400 * v[1];
C("c01", "A list of numbers for meaning",
  "Define an embedding: a fixed-length, dense, learned vector for a text, placed so that similar meanings are close.",
  [
    S("c01-why", "why", "Two questions, almost no shared words",
      st(code("s1", "How can I reduce model overfitting?", 500, 110),
        code("s2", "Ways to prevent a model from memorizing training data", 500, 190),
        label("shared", "words in common: only “model”", 500, 290, { tone: "look", hidden: true }),
        label("weak", "a word-matching search: weak match", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Two students type these questions. Read them slowly. They ask for the same thing: how to stop a model from learning its training data by heart.", [mark("s1", "s2")]),
        R("Now count the words they share. Only one: `model`. A search that matches words would call them almost unrelated.", [appear("shared"), appear("weak")]),
        R("So we need a way to compare ++what a text means++, not which words it uses. This block builds that way, then makes it fast for millions of passages.", [unmark("s1", "s2")]),
      ], { source: `${NOTES} p. 8 §3.1 (the instructor's example pair)` }),
    S("c01-picture", "picture", "Picture a map of a library",
      st(chip("bk1", "biryani", 180, 150), chip("bk2", "dal tadka", 330, 230),
        chip("bk3", "cricket", 700, 150), chip("bk4", "IPL score", 840, 230),
        chip("bk5", "overfitting", 250, 440), chip("bk6", "memorizing", 480, 500),
        chip("you", "your question", 400, 380, { tone: "look", hidden: true })),
      [
        R("Imagine a library where every book is pinned on a giant map. Books about similar things are pinned near each other: cooking in one corner, cricket in another.", []),
        R("Your question gets pinned on the same map. You walk to the pin and pick up the books nearest to it.", [appear("you"), mark("you")]),
        R("The old card catalogue only finds books with your exact words. ++The map finds books about the same idea++, whatever words they use.", [mark("bk5", "bk6")], "Text → numbers → paas paas = same meaning."),
      ], { source: "Analogy from the block 10 notes, Big picture" }),
    S("c01-build", "build", "Turn each question into a list of numbers",
      st(code("how", "text → trained model → list of numbers", 500, 40, { hidden: true }),
        chip("o", "0", 120, 520),
        chip("q1", "Q1", mapX(TOY.Q1), mapY(TOY.Q1), H), label("q1v", "[0.85, 0.50]", 850, mapY(TOY.Q1), H),
        chip("q2", "Q2", mapX(TOY.Q2), mapY(TOY.Q2), H), label("q2v", "[0.70, 0.65]", 610, 196, H),
        chip("pz", "pizza", mapX(TOY.pizza), mapY(TOY.pizza), H), label("pzv", "[0.10, 0.99]", 330, mapY(TOY.pizza), H)),
      [
        R("A trained model reads a text and outputs a fixed-length list of numbers. Real models output hundreds; to draw it, we pretend there are two.", [appear("how")]),
        R("Q1 becomes [0.85, 0.50]: a position 0.85 to the right and 0.50 up. Draw an arrow from 0 to it.", [appear("q1", "q1v"), arrow("o", "q1")]),
        R("Q2 becomes [0.70, 0.65]. Its arrow points ++almost the same way++, because the model was trained to put texts with the same meaning close together.", [appear("q2", "q2v"), arrow("o", "q2")]),
        R("A pizza question lands far away. 'Similar meaning' has become 'nearby arrows', which we can measure.", [appear("pz", "pzv"), arrow("o", "pz")]),
      ], { source: `${NOTES} p. 8 §3.1–3.2; toy numbers are a new example` }),
    S("c01-name", "name", "Name it: embedding, dimension, dense, embedding space",
      st(code("f", "f(text) = e ∈ ℝ^d", 500, 90),
        label("dd", "d = 384, 768 or 1536", 500, 160, H),
        code("oh", "one-hot: [0 0 0 1 0 0 … 0]", 500, 270, H),
        code("em", "embedding: [0.12 −0.40 0.88 …]", 500, 350, H),
        label("pt", "each text = one point", 500, 450, H)),
      [
        R("The list is an **embedding**, made by an **embedding model**. The notes write f(text) = e ∈ ℝ^d: 'model f turns a text into a list e of d real numbers'.", [mark("f")]),
        R("d is the **dimension**: how many numbers each list has, often 384, 768 or 1536. Every text gets the same d, short or long.", [appear("dd")]),
        R("An embedding is **dense**: almost every number is non-zero and learned. A one-hot list from block 01 is long and nearly all zeros.", [appear("oh", "em")]),
        R("All possible lists form the **embedding space**. Each text is one point in it.", [appear("pt")]),
      ], { source: `${NOTES} p. 8 §3.1–3.2` }),
    S("c01-watch", "watchout", "Watch out: no single number means 'sport'",
      st(code("e", "e = [0.12, −0.40, 0.88, …]", 500, 90),
        label("t1", "3rd number = sport? ✗", 500, 160, { tone: "trap", hidden: true }),
        box("ma", "model A", 300, 330, H), box("mb", "model B", 700, 330, H),
        chip("qq", "questions", 300, 450, H), chip("dd", "documents", 700, 450, H),
        label("t2", "two different maps ✗", 500, 540, { tone: "trap", hidden: true })),
      [
        R("Trap 1: reading meaning into one number. Nobody can say 'the third number is sport'. ++The meaning is spread across all the numbers together.++", [appear("t1")]),
        R("Trap 2: embedding questions with model A and documents with model B. Each model draws its own map, so you would compare !!positions on two different maps!!.", [appear("ma", "mb", "qq", "dd"), arrow("qq", "ma"), arrow("dd", "mb"), appear("t2")]),
        R("Use one model, or a compatible pair, for both. Change the model, and you must embed every document again.", [], "Ek hi model, ek hi naksha."),
      ], { source: `${NOTES} p. 8 §3.1–3.2` }),
    S("c01-check", "check", "Check: little overlap, close embeddings",
      st(code("s1", "How can I reduce model overfitting?", 500, 200),
        code("s2", "Ways to prevent a model from memorizing training data", 500, 300)),
      [R("A checkpoint question from your teacher's notes. Pick the reason a marker would accept.")],
      {
        check: {
          prompt: "Why can these two questions get embeddings that are close, though they share almost no words?",
          options: [
            "The embedding model was trained on meaning, so paraphrases land near each other even with few shared words",
            "Embeddings count shared words, and both questions happen to contain the word “model”",
            "Both questions have a similar number of words, and embeddings mostly measure length",
            "Each number stands for one topic, and both lists have their ‘machine learning’ number set to 1",
          ],
          answer: 0,
          why: "An embedding model is trained so that texts with the same meaning get nearby lists, for example on many pairs of paraphrases. Closeness is measured on the numbers, not on shared words. That is why these two questions sit close although only “model” is shared.",
          wrong: {
            1: "Counting shared words is what word-matching search does. One shared word would give a weak match, not a close pair.",
            2: "Length is not what the lists capture. A short and a long text about the same idea can be very close.",
            3: "No single number means a topic. Meaning is spread across all the numbers.",
          },
        },
        source: `${NOTES} p. 10, checkpoint 1`,
      }),
    S("c01-exam", "exam", "Exam line: define an embedding",
      st(code("f", "f(text) = e ∈ ℝ^d", 500, 200), label("ex", "dense · learned · similar meaning = close", 500, 290)),
      [
        R("[[Define an embedding: a fixed-length, dense, learned vector for a text, placed so that texts with similar meaning are close.]] Write f(text) = e ∈ ℝ^d beside it."),
        R("For 'why are paraphrases close?', write: the model is trained on meaning, and similarity is computed on the vectors, not on shared words. Use your teacher's overfitting pair as the example."),
      ], { source: `${NOTES} pp. 8, 10` }),
  ]);

// =====================================================================
// c02 · Sentence and document embeddings
// =====================================================================
tables.pool = {
  corner: "word", cols: ["x", "y"],
  rows: [
    { head: "dog", cells: ["1", "2"] },
    { head: "bites", cells: ["3", "0"] },
    { head: "man", cells: ["2", "4"] },
    { head: "mean", cells: ["2", "2"] },
  ],
};
C("c02", "From words to sentences and documents",
  "Mean pooling averages the word vectors (cheap, ignores order); a sentence encoder reads the whole sentence; documents are cut into chunks and each chunk is embedded.",
  [
    S("c02-why", "why", "Words have lists; questions are sentences",
      st(chip("w1", "dog", 250, 170), chip("w2", "bites", 500, 170), chip("w3", "man", 750, 170),
        label("v1", "(1, 2)", 250, 235), label("v2", "(3, 0)", 500, 235), label("v3", "(2, 4)", 750, 235),
        box("one", "one list for the sentence?", 500, 420, { tone: "look", hidden: true })),
      [
        R("In block 02, Word2Vec gave one list of numbers per word. Here are three tiny made-up word lists for 'dog bites man'.", [mark("w1", "w2", "w3")]),
        R("But a search compares a whole question with a whole passage. So we need ++one list for a whole sentence++, and later for a whole document. How do we turn three lists into one?", [unmark("w1", "w2", "w3"), appear("one"), arrow("w2", "one")]),
      ], { source: "Block 10 notes, Sentence and Document Embeddings (new example)" }),
    S("c02-build1", "build", "Average the word lists",
      tbl("pool", { hidden: [...cells(["dog", "bites", "man", "mean"], ["x", "y"]), "mean"], reason: "add each column, divide by 3" }),
      [
        R("The simplest idea: average the lists, number by number. Write the three word lists as rows: dog (1, 2), bites (3, 0), man (2, 4).", [appear(...cells(["dog", "bites", "man"], ["x", "y"]))]),
        R("First numbers: 1 + 3 + 2 = 6, and 6 ÷ 3 = 2.", [appear("mean", "mean:x"), set("reason", "x: (1 + 3 + 2) ÷ 3 = 2"), mark("mean:x")]),
        R("Second numbers: 2 + 0 + 4 = 6, and 6 ÷ 3 = 2. So 'dog bites man' gets the list (2, 2). It is cheap and quick: ++no training needed++, just an average.", [unmark("mean:x"), appear("mean:y"), set("reason", "y: (2 + 0 + 4) ÷ 3 = 2"), mark("mean:y")]),
      ], { source: "Block 10 notes and quiz nlp-10-02 (new example)" }),
    S("c02-build2", "build", "Same average, opposite story",
      st(code("a", "dog bites man → (2, 2)", 500, 60),
        code("b", "man bites dog → (2, 2)", 500, 130, H),
        label("same", "same list, opposite meaning", 500, 195, { tone: "trap", hidden: true }),
        chip("in", "man bites dog", 140, 360, H), box("enc", "Transformer encoder", 420, 360, { w: 280, hidden: true }),
        label("encl", "each output sees its neighbours", 420, 430, H),
        box("pool", "pool", 660, 360, H), chip("out", "one list", 850, 360, H),
        label("pl", "trained on paraphrase pairs", 760, 500, { tone: "reason", hidden: true })),
      [
        R("Averaging has a big weakness. Swap the words: 'man bites dog'. Same three word lists, so the same average, (2, 2).", [appear("b")]),
        R("Yet the two sentences tell opposite stories. !!Averaging throws away word order.!!", [appear("same")]),
        R("The fix: a Transformer encoder (block 05) reads the whole sentence in order, so each word's output depends on its neighbours.", [appear("in", "enc", "encl"), arrow("in", "enc")]),
        R("Then the outputs are pooled into one list: averaged, or the [CLS] output is taken. Trained on pairs of paraphrases, ++texts with the same meaning land close++.", [appear("pool", "out", "pl"), arrow("enc", "pool"), arrow("pool", "out")]),
      ], { source: "Block 10 notes; Sentence-BERT reference, LLM Notes p. 22" }),
    S("c02-build3", "build", "A long document becomes pieces",
      st(box("doc", "50-page document", 170, 300),
        label("blur", "one list for 50 pages = blurred", 170, 390, { tone: "trap", hidden: true }),
        ["1", "2", "3", "4"].map((k, i) => chip("pc" + k, "piece " + k, 500, 120 + 120 * i, H)),
        ["1", "2", "3", "4"].map((k, i) => chip("ls" + k, "list " + k, 780, 120 + 120 * i, H))),
      [
        R("What about a 50-page document? One list for all of it would mix dozens of topics: !!one list blurs them together!!, like stacking every face of a class photo into one.", [appear("blur")]),
        R("So we cut the document into short pieces, a few hundred words each.", [hide("blur"), appear("pc1", "pc2", "pc3", "pc4"), arrow("doc", "pc1"), arrow("doc", "pc4")]),
        R("Each piece gets its own list. A question can now land right next to the one piece that answers it. Block 11 studies how to cut well.", [appear("ls1", "ls2", "ls3", "ls4"), arrow("pc1", "ls1"), arrow("pc2", "ls2"), arrow("pc3", "ls3"), arrow("pc4", "ls4")]),
      ], { source: "Block 10 notes, Sentence and Document Embeddings" }),
    S("c02-name", "name", "Name it: sentence and document embeddings",
      st(code("mp", "average of word lists", 500, 120), code("se", "encoder reads all → pool", 500, 230),
        code("ch", "piece 1 · piece 2 · piece 3 …", 500, 340)),
      [
        R("A list for a whole sentence is a **sentence embedding**; one for a document or a part of it is a **document embedding**.", []),
        R("Averaging word lists is **mean pooling**. A Transformer trained to give whole sentences good lists is a **sentence encoder**; Sentence-BERT is the famous one.", [mark("mp"), mark("se")]),
        R("Each short piece of a document is a **chunk**. Real systems embed chunks, not whole documents.", [unmark("mp", "se"), mark("ch")]),
      ], { source: "Block 10 notes; LLM Notes p. 22" }),
    S("c02-check", "check", "Check: mean pooling",
      st(code("t", "(4, 0)   (2, 2)   (0, 4)", 500, 250)),
      [R("Three token lists for a short sentence. Average them by mean pooling.")],
      {
        check: {
          prompt: "Mean pooling of (4, 0), (2, 2) and (0, 4) gives which sentence list?",
          options: ["(2, 2)", "(6, 6)", "(3, 3)", "(4, 4)"],
          answer: 0,
          why: "Average each position separately. First numbers: (4 + 2 + 0) ÷ 3 = 2. Second numbers: (0 + 2 + 4) ÷ 3 = 2. So the sentence list is (2, 2). Remember that any order of these three words gives the same answer.",
          wrong: { 1: "(6, 6) is the sum. Mean pooling divides the sum by the number of tokens, 3.", 2: "(3, 3) divides by 2. There are three tokens, so divide by 3.", 3: "(4, 4) takes the largest number in each position, which is max pooling, not mean pooling." },
        },
        source: "New example, quiz style nlp-10-02",
      }),
    S("c02-exam", "exam", "Exam line: sentence embeddings",
      st(code("a", "mean pooling: cheap, loses order", 500, 200), code("b", "sentence encoder: keeps order", 500, 290), code("c", "documents → chunks → one vector each", 500, 380)),
      [
        R("[[Mean pooling averages the token vectors: cheap, but 'dog bites man' = 'man bites dog'.]] Name the limitation and the fix together.", []),
        R("The fix is a sentence encoder (Sentence-BERT style) that reads the whole sentence and is trained on paraphrases. Long documents are split into chunks, one vector per chunk.", [], "Average sasta hai, par order bhool jaata hai."),
      ], { source: "Block 10 notes" }),
  ]);

// =====================================================================
// c03 · Cosine similarity
// =====================================================================
C("c03", "Cosine similarity",
  "cos(u, v) = u·v / (‖u‖ ‖v‖): write the dot product, both norms, then divide; near 1 similar, 0 unrelated, −1 opposite.",
  [
    S("c03-why", "why", "Near means what, exactly?",
      st(chip("o", "0", 150, 500), chip("q", "q", 330, 140), chip("d", "d", 510, 320),
        label("ql", "q = [1, 2]", 430, 140), label("dl", "d = [2, 1]", 620, 320),
        label("hc", "how close?", 760, 200, { tone: "look", hidden: true })),
      [
        R("Every text is now an arrow from 0. We need one number that says how close two arrows are, for a question q and a document d.", [arrow("o", "q"), arrow("o", "d"), appear("hc")]),
        R("Arrows can be long or short. A short question and a long passage about the same thing should still count as close. So we compare ++directions++, not lengths. You met this score for word vectors in block 02; here we build it from zero.", []),
      ], { source: `${NOTES} p. 8 §3.3` }),
    S("c03-picture", "picture", "Picture two friends pointing at a star",
      st(chip("star", "★ star", 780, 110), chip("riya", "Riya (long arm)", 220, 470), chip("aman", "Aman (short arm)", 560, 520)),
      [
        R("Riya and Aman point at the same star. Riya has a long arm, Aman a short one.", [arrow("riya", "star"), arrow("aman", "star")]),
        R("Do they agree on which star? Yes: they point the same way. ++Arm length does not matter for 'which star'.++ Our score works the same way: it looks only at the angle between two arrows.", [mark("star")], "Lambai chhodo, disha dekho."),
      ], { source: "Analogy from the block 10 notes" }),
    S("c03-build1", "build", "Your teacher's example, step by step",
      st(code("top", "q = [1, 2]    d = [2, 1]", 500, 35),
        label("l1", "step 1: multiply matching numbers, add", 500, 95, H), code("c1", "1×2 + 2×1 = 4", 500, 145, H),
        label("l2", "step 2: length of each arrow", 500, 215, H), code("c2", "√(1² + 2²) = √5", 270, 265, H), code("c3", "√(2² + 1²) = √5", 730, 265, H),
        label("l3", "step 3: divide", 500, 335, H), code("c4", "4 / (√5 × √5) = 4/5 = 0.80", 500, 385, H),
        label("mean", "0.80: a fairly close direction", 500, 460, { tone: "reason", hidden: true })),
      [
        R("Your teacher's notes use q = [1, 2] for the question and d = [2, 1] for a document.", [mark("top")]),
        R("Step 1: multiply the matching numbers and add: 1×2 + 2×1 = 4. A big total means the arrows lean the same way.", [unmark("top"), appear("l1", "c1")]),
        R("Step 2: the length of each arrow, by Pythagoras: square, add, square root. Both lengths are √5.", [appear("l2", "c2", "c3")]),
        R("Step 3: divide the total by both lengths: 4 / (√5 × √5) = 4/5 = 0.80. ++Dividing cancels the lengths++, so only direction is left. 0.80 is close to 1: a fairly close direction.", [appear("l3", "c4", "mean")]),
      ], { source: `${NOTES} p. 8 (worked numerical example)` }),
    S("c03-build2", "build", "A second pair, and the scale from −1 to 1",
      st(code("e1", "[1, 0] and [1, 1]: 1×1 + 0×1 = 1", 500, 60),
        code("e2", "lengths: 1 and √2", 500, 130, H),
        code("e3", "1 / (1 × √2) = 0.707", 500, 200, H),
        label("ang", "45° apart", 500, 260, { tone: "reason", hidden: true }),
        box("s1", "same way: 1", 190, 400, H), box("s0", "right angle: 0", 500, 400, H), box("sm", "opposite: −1", 810, 400, H),
        label("s1l", "similar", 190, 470, H), label("s0l", "unrelated", 500, 470, H), label("sml", "opposite", 810, 470, H)),
      [
        R("A pair from your teacher's checkpoint list: [1, 0] and [1, 1]. Multiply and add: 1×1 + 0×1 = 1.", [mark("e1")]),
        R("Lengths: √(1²) = 1 and √(1² + 1²) = √2. Divide: 1 / √2 = 0.707. These arrows are 45° apart.", [unmark("e1"), appear("e2", "e3", "ang")]),
        R("The score always lies between −1 and 1. Same direction gives 1; a right angle gives 0, meaning unrelated; exactly opposite directions give −1.", [appear("s1", "s0", "sm", "s1l", "s0l", "sml")]),
      ], { source: `${NOTES} p. 8 §3.3 and p. 10 checkpoint 2` }),
    S("c03-build3", "build", "Shrink each arrow to length 1",
      st(code("q1", "q = [1, 2] ÷ √5 = [0.447, 0.894]", 500, 70),
        code("d1", "d = [2, 1] ÷ √5 = [0.894, 0.447]", 500, 140),
        label("ln", "both now have length 1", 500, 205, H),
        code("dp", "0.447×0.894 + 0.894×0.447 = 0.80", 500, 300, H),
        label("same", "the same 0.80, with nothing to divide", 500, 370, { tone: "reason", hidden: true })),
      [
        R("A trick search engines use: divide each arrow by its own length. The direction stays the same, but every arrow now has length 1.", [appear("ln")]),
        R("Now do only step 1 on the new lists: 0.447×0.894 + 0.894×0.447 = 0.80. The same answer as before.", [appear("dp")]),
        R("Why? Both lengths are now 1, so step 3 divides by 1 × 1 and changes nothing. ++For arrows of length 1, multiply-and-add already is the score.++", [appear("same")]),
      ], { source: `${NOTES} p. 8 §3.3 ("with normalized vectors, cosine similarity equals the dot product")` }),
    S("c03-name", "name", "Name it: cosine similarity, dot product, norm",
      st(code("cf", "cos(u, v) = (u · v) / (‖u‖ ‖v‖)", 500, 100),
        code("dp", "u · v = Σ uᵢvᵢ", 280, 220, H), code("nm", "‖u‖ = √(Σ uᵢ²)", 720, 220, H),
        code("un", "‖u‖ = 1  ⇒  cos = u · v", 500, 340, H)),
      [
        R("The score is **cosine similarity**: cos(u, v) = (u · v) / (‖u‖ ‖v‖). It measures the angle between two vectors.", [mark("cf")]),
        R("Step 1 is the **dot product**, u · v = Σ uᵢvᵢ (Σ means 'add up over every position i'). Step 2's length is the **norm**, written ‖u‖ = √(Σ uᵢ²).", [unmark("cf"), appear("dp", "nm")]),
        R("A vector of length 1 is a **unit vector**. Dividing a vector by its norm to make it one is to **normalise** it. For unit vectors, cosine = dot product.", [appear("un")]),
      ], { source: `${NOTES} p. 8 §3.3` }),
    S("c03-watch", "watchout", "Watch out: a longer arrow is not 'more similar'",
      st(code("w1", "[1, 2] · [2, 4] = 2 + 8 = 10", 500, 110),
        code("w2", "‖[1, 2]‖ = √5    ‖[2, 4]‖ = √20", 500, 200, H),
        code("w3", "10 / (√5 × √20) = 10 / 10 = 1", 500, 290, H),
        label("t", "same direction ⇒ cosine 1, whatever the lengths", 500, 380, { tone: "trap", hidden: true })),
      [
        R("A common slip: thinking a longer vector is 'more similar'. Try [1, 2] against [2, 4], the same arrow stretched to twice the length. Dot product: 10.", [mark("w1")]),
        R("Norms: √5 and √20. Their product is √100 = 10.", [unmark("w1"), appear("w2")]),
        R("Cosine = 10 / 10 = 1 exactly. !!Cosine ignores length!!: same direction means 1, and cosine can never go above 1. A cosine of 1.4 in your answer means an arithmetic slip.", [appear("w3", "t")]),
      ], { source: "New example; block 10 notes, Traps" }),
    S("c03-check", "check", "Check: a cosine numerical",
      st(code("v", "q = [1, 3]    d = [3, 1]", 500, 250)),
      [R("Use the three steps: dot product, both norms, then divide.")],
      {
        check: {
          prompt: "What is the cosine similarity of q = [1, 3] and d = [3, 1]?",
          options: ["0.6", "6", "0.8", "0.3"],
          answer: 0,
          why: "Dot product: 1×3 + 3×1 = 6. Norms: ‖q‖ = √(1 + 9) = √10 and ‖d‖ = √10. Divide: 6 / (√10 × √10) = 6/10 = 0.6. The arrows lean the same way only moderately, so the score is well below 1.",
          wrong: { 1: "6 is the dot product alone. You still divide by both norms, √10 × √10 = 10.", 2: "0.8 is the answer for [1, 2] and [2, 1], your teacher's pair. These vectors give 6/10.", 3: "0.3 divides by 20, as if √10 × √10 were 10 + 10. A root times itself gives the number: √10 × √10 = 10." },
        },
        source: "Block 10 notes, Practice Q1 (adapted from LLM Notes Part B Q3)",
      }),
    S("c03-exam", "exam", "Exam line: the cosine numerical",
      st(code("a", "q · d = 2×1 + 1×2 = 4", 500, 150), code("b", "‖q‖ = ‖d‖ = √5", 500, 240), code("c", "cos = 4 / 5 = 0.8", 500, 330)),
      [
        R("[[Cosine numerical: write the formula, the dot product, both norms, then divide.]] Your teacher's practice question uses q = [2, 1] and d = [1, 2]; her key reads 'Dot = 4; both norms = √5; cosine = 4/5 = 0.8'."),
        R("End with one line of meaning: near 1 similar, 0 unrelated, −1 opposite. If the vectors are normalised, say that cosine equals the dot product."),
      ], { source: `${NOTES} p. 21, Part B Q3 answer key` }),
  ]);

// =====================================================================
// c04 · Euclidean distance and dot product (videos.json gap item)
// =====================================================================
tables.stretch = {
  corner: "q = [1, 2] vs", cols: ["dot product", "ruler distance", "cosine"],
  rows: [
    { head: "d = [2, 1]", cells: ["4", "1.414", "0.80"] },
    { head: "d′ = [4, 2]", cells: ["8", "3.000", "0.80"] },
  ],
};
C("c04", "Euclidean distance and dot product",
  "Euclidean distance √Σ(uᵢ − vᵢ)²: smaller is closer; dot product grows with length; for unit vectors ‖u − v‖² = 2 − 2cos.",
  [
    S("c04-why", "why", "Two more ways to say 'close'",
      st(chip("o", "0", 150, 500), chip("q", "q", 330, 140), chip("d", "d", 510, 320),
        label("gap", "gap between the tips", 640, 200, { tone: "look", hidden: true })),
      [
        R("Cosine is not the only way to compare vectors. Many search systems use two others: the dot product on its own, and the straight ruler distance between the two arrow tips.", [arrow("o", "q"), arrow("o", "d"), appear("gap"), arrow("q", "d")]),
        R("They look alike, but they ++react differently when a vector gets longer++. That decides which document comes first, so you must know all three and when they disagree.", []),
      ], { source: `${NOTES} p. 8 §3.3` }),
    S("c04-build1", "build", "Ruler distance between the tips",
      st(code("top", "q = [1, 2]    d = [2, 1]", 500, 50),
        code("r1", "differences: 1 − 2 = −1,  2 − 1 = 1", 500, 140, H),
        code("r2", "square and add: 1 + 1 = 2", 500, 220, H),
        code("r3", "square root: √2 ≈ 1.414", 500, 300, H),
        label("rule", "smaller = closer · 0 = the same point", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Measure the straight line from q's tip to d's tip. First subtract matching numbers: 1 − 2 = −1 and 2 − 1 = 1.", [appear("r1")]),
        R("Square each difference, so minus signs vanish, and add: 1 + 1 = 2.", [appear("r2")]),
        R("Take the square root: √2 ≈ 1.414. This is Pythagoras again, now on the gap between the tips.", [appear("r3")]),
        R("Read it the opposite way from cosine: ++a smaller distance means closer++, and 0 means the two points are the same.", [appear("rule")]),
      ], { source: `${NOTES} p. 8 §3.3 (formula); numbers are a new example` }),
    S("c04-build2", "build", "Stretch d and watch the three scores",
      tbl("stretch", { hidden: [...cells(["d = [2, 1]", "d′ = [4, 2]"], ["dot product", "ruler distance", "cosine"]), "d′ = [4, 2]"], reason: "d′ points the same way as d, twice as long" }),
      [
        R("For q = [1, 2] and d = [2, 1] we have: dot product 4, ruler distance 1.414, cosine 0.80.", [appear("d = [2, 1]:dot product", "d = [2, 1]:ruler distance", "d = [2, 1]:cosine")]),
        R("Now stretch d to d′ = [4, 2]. The dot product doubles: 1×4 + 2×2 = 8. It now says d′ is closer!", [appear("d′ = [4, 2]", "d′ = [4, 2]:dot product"), mark("d′ = [4, 2]:dot product")]),
        R("The distance grows: √((1 − 4)² + (2 − 2)²) = 3. It now says d′ is farther!", [unmark("d′ = [4, 2]:dot product"), appear("d′ = [4, 2]:ruler distance"), mark("d′ = [4, 2]:ruler distance")]),
        R("The cosine stays 0.80. ++Dot product rewards length, distance punishes it, cosine ignores it.++", [unmark("d′ = [4, 2]:ruler distance"), appear("d′ = [4, 2]:cosine"), mark("d′ = [4, 2]:cosine")]),
      ], { source: "New example; LLM Notes p. 8 §3.3 ('affected by magnitude')" }),
    S("c04-build3", "build", "One formula links distance and cosine",
      st(code("f1", "‖u − v‖² = ‖u‖² + ‖v‖² − 2 u·v", 500, 60),
        code("f2", "length 1: ‖u‖ = ‖v‖ = 1 and u·v = cos", 500, 140, H),
        code("f3", "‖u − v‖² = 1 + 1 − 2 cos = 2 − 2 cos", 500, 220, H),
        code("f4", "q, d of length 1: 2 − 2(0.80) = 0.40", 500, 320, H),
        code("f5", "direct: 0.447² + 0.447² = 0.40", 500, 400, H),
        label("so", "bigger cosine ⇔ smaller distance", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Expand the squared distance like (a − b)² = a² + b² − 2ab. You get ‖u − v‖² = ‖u‖² + ‖v‖² − 2 u·v.", [mark("f1")]),
        R("For vectors of length 1, both norms are 1 and u·v is the cosine. So ‖u − v‖² = 2 − 2 cos.", [unmark("f1"), appear("f2", "f3")]),
        R("Test it on q and d shrunk to length 1 (cosine 0.80): 2 − 2(0.80) = 0.40. Measured directly, the two differences are ±0.447, and 0.447² + 0.447² = 0.40 too.", [appear("f4", "f5")]),
        R("++A bigger cosine always means a smaller distance++, so for length-1 vectors the two measures put documents in the same order.", [appear("so")]),
      ], { source: `${NOTES} p. 8 §3.3 (‖u−v‖² = 2 − 2cos(u,v))` }),
    S("c04-name", "name", "Name it: Euclidean distance",
      st(code("de", "d_E(u, v) = √( Σ (uᵢ − vᵢ)² )", 500, 120),
        code("dp", "u · v = Σ uᵢvᵢ = ‖u‖ ‖v‖ cos θ", 500, 240, H),
        label("sim", "similarity: bigger is better", 280, 360, { tone: "reason", hidden: true }),
        label("dis", "distance: smaller is better", 720, 360, { tone: "reason", hidden: true })),
      [
        R("The ruler distance is the **Euclidean distance**: d_E(u, v) = √(Σ (uᵢ − vᵢ)²). Smaller means more similar; 0 means the same point.", [mark("de")]),
        R("The dot product can also be written u · v = ‖u‖ ‖v‖ cos θ, where θ (theta) is the angle between the arrows. That shows why it grows with both lengths.", [unmark("de"), appear("dp")]),
        R("Cosine and dot product are similarities: bigger is better. Euclidean distance is a distance: smaller is better.", [appear("sim", "dis")]),
      ], { source: `${NOTES} p. 8 §3.3` }),
    S("c04-watch", "watchout", "Watch out: two slips in the sample paper",
      st(code("ok", "2 − 2(0.8) = 0.4", 500, 380, { tone: "reason", hidden: true }),
        code("x1", "1 − 0.8 = 0.2", 260, 250, { tone: "trap", hidden: true }),
        code("x2", "2 × 0.8 = 1.6", 740, 250, { tone: "trap", hidden: true }),
        label("hd", "unit a, b with cos 0.8: ‖a − b‖² = ?", 500, 110)),
      [
        R("Slip 1: ranking by Euclidean distance with the largest first. !!For a distance, the smallest wins.!! Write '(smaller is better)' over that column.", []),
        R("Slip 2 is in the sample paper: unit vectors with cosine 0.8, find ‖a − b‖². Two wrong options come from slips: 0.2 forgets the factor 2, and 1.6 stops at 2 × 0.8.", [appear("x1", "x2")]),
        R("The right working: 1 + 1 − 2(0.8) = 2 − 1.6 = 0.4.", [appear("ok")], "Distance chhota = achha. Do minus do cos."),
      ], { source: "Sample Paper Section A Q33" }),
    S("c04-check", "check", "Check: distance from a cosine",
      st(code("g", "‖a‖ = ‖b‖ = 1,   cos(a, b) = 0.5", 500, 250)),
      [R("Expand the square: use ‖a − b‖² = ‖a‖² + ‖b‖² − 2 a·b.")],
      {
        check: {
          prompt: "a and b are unit vectors with cosine similarity 0.5. What is ‖a − b‖²?",
          options: ["1", "0.5", "1.5", "0"],
          answer: 0,
          why: "For unit vectors ‖a‖² = ‖b‖² = 1 and a·b equals the cosine, 0.5. So ‖a − b‖² = 1 + 1 − 2(0.5) = 2 − 1 = 1. This is the same working as sample paper Q33, which uses cosine 0.8 and gets 0.4.",
          wrong: { 1: "0.5 is 1 − 0.5: it forgets the factor 2 in 2 − 2cos.", 2: "1.5 is 2 − 0.5: subtract 2 × 0.5 = 1, not 0.5.", 3: "0 would need cosine 1, the same direction. Here the vectors are 60° apart." },
        },
        source: "New example in the style of Sample Paper Section A Q33",
      }),
    S("c04-exam", "exam", "Exam line: Euclidean distance and dot product",
      st(code("a", "d_E = √Σ(uᵢ − vᵢ)²   (smaller = closer)", 500, 180), code("b", "unit: ‖u − v‖² = 2 − 2cos", 500, 280)),
      [
        R("[[Euclidean distance is the straight-line distance, smaller is closer; the dot product grows with vector length.]] Both depend on vector length; cosine does not."),
        R("Then the link: for unit vectors dot = cosine and ‖u − v‖² = 2 − 2cos, so all give the same ranking. Sample paper Section A Q33 asks exactly this, with cosine 0.8 giving 0.4."),
      ], { source: `${NOTES} p. 8; Sample Paper Section A Q33` }),
  ]);

// =====================================================================
// c05 · When the three measures disagree
// =====================================================================
tables.judges = {
  corner: "doc", cols: ["q · d", "‖d‖", "cos", "distance"],
  rows: [
    { head: "A = [0.6, 0.8]", cells: ["5", "1", "1.000", "4.000"] },
    { head: "B = [8, 2]", cells: ["32", "8.246", "0.776", "5.385"] },
    { head: "C = [4, 4]", cells: ["28", "5.657", "0.990", "1.000"] },
  ],
};
tables.unit = {
  corner: "doc", cols: ["unit d", "dot = cos", "distance"],
  rows: [
    { head: "A", cells: ["[0.600, 0.800]", "1.000", "0.000"] },
    { head: "B", cells: ["[0.970, 0.243]", "0.776", "0.669"] },
    { head: "C", cells: ["[0.707, 0.707]", "0.990", "0.142"] },
  ],
};
const JR = ["A = [0.6, 0.8]", "B = [8, 2]", "C = [4, 4]"];
C("c05", "When the measures disagree",
  "Build a table of dot, norm, cos and distance; rank each column (distance smallest first); blame magnitude; after normalising all three agree.",
  [
    S("c05-why", "why", "One query, three judges",
      st(chip("q", "q = [3, 4]", 500, 90),
        chip("a", "A = [0.6, 0.8]", 200, 230), chip("b", "B = [8, 2]", 500, 230), chip("c", "C = [4, 4]", 800, 230),
        box("j1", "dot product", 200, 420, H), box("j2", "cosine", 500, 420, H), box("j3", "distance", 800, 420, H),
        label("w1", "winner?", 200, 500, H), label("w2", "winner?", 500, 500, H), label("w3", "winner?", 800, 500, H)),
      [
        R("Here is a query q = [3, 4] and three documents A, B and C. We ask three judges, the dot product, the cosine and the Euclidean distance, to pick the closest document.", [mark("q")]),
        R("Will they agree? Most students guess yes. Let us compute all three for every document and see.", [unmark("q"), appear("j1", "j2", "j3", "w1", "w2", "w3")]),
      ], { source: "Block 10 notes, Example 2 (new example)" }),
    S("c05-build1", "build", "Fill the table, column by column",
      tbl("judges", { hidden: cells(JR, ["q · d", "‖d‖", "cos", "distance"]), reason: "‖q‖ = √(9 + 16) = 5" }),
      [
        R("Dot products first: A gives 3×0.6 + 4×0.8 = 5, B gives 24 + 8 = 32, C gives 12 + 16 = 28.", [appear(...cells(JR, ["q · d"]))]),
        R("Norms: ‖q‖ = 5 (under the table), ‖A‖ = 1, ‖B‖ = √68 ≈ 8.246, ‖C‖ = √32 ≈ 5.657. Cosine = dot ÷ (5 × ‖d‖): 1.000, 0.776, 0.990.", [appear(...cells(JR, ["‖d‖", "cos"]))]),
        R("Distances: q − A = (2.4, 3.2), so √(5.76 + 10.24) = 4.000. q − B = (−5, 2), so √29 ≈ 5.385. q − C = (−1, 0), so 1.000.", [appear(...cells(JR, ["distance"]))]),
        R("Winners: dot picks B, cosine picks A, distance picks C. ++Three judges, three different winners.++", [mark("B = [8, 2]:q · d", "A = [0.6, 0.8]:cos", "C = [4, 4]:distance"), set("reason", "dot → B · cos → A · distance (smallest) → C")]),
      ], { source: "Block 10 notes, Euclidean Distance and Dot Product table (new example)" }),
    S("c05-build2", "build", "Shrink everything to length 1",
      tbl("unit", { hidden: cells(["A", "B", "C"], ["unit d", "dot = cos", "distance"]), reason: "q of length 1 = [3, 4] ÷ 5 = [0.6, 0.8]" }),
      [
        R("Why did they disagree? B is long, so the dot product loves it. A is short and its tip sits 4 units from q's, so distance dislikes it. Cosine ignores length.", []),
        R("Now divide every vector by its norm. q becomes [0.6, 0.8]; A already has length 1.", [appear(...cells(["A", "B", "C"], ["unit d"]))]),
        R("Dot products of length-1 vectors are cosines: 1.000, 0.776, 0.990. Distances: 0, 0.669, 0.142.", [appear(...cells(["A", "B", "C"], ["dot = cos", "distance"]))]),
        R("All three now say ++A, then C, then B++. After normalising, the judges agree, exactly as 2 − 2cos predicted.", [set("reason", "every measure: A > C > B")], "Lambai se dot aur distance badalte hain, cosine nahi."),
      ], { source: "Block 10 notes, Example 2" }),
    S("c05-name", "name", "Name it: magnitude",
      st(code("m1", "dot, distance: depend on length", 500, 150), code("m2", "cosine: direction only", 500, 240),
        code("m3", "all unit vectors ⇒ same ranking", 500, 360, H)),
      [
        R("A vector's length, its norm, is also called its **magnitude**. The dot product and the Euclidean distance depend on magnitude; cosine does not.", [mark("m1", "m2")]),
        R("So when the documents' magnitudes differ a lot, the three measures can rank them differently, as A, B and C showed.", [unmark("m1", "m2")]),
        R("When every vector is normalised, dot = cosine and ‖u − v‖² = 2 − 2cos, so all three give the same ranking. That is why search systems usually normalise.", [appear("m3")]),
      ], { source: `${NOTES} p. 8 §3.3` }),
    S("c05-check", "check", "Check: which document does distance pick?",
      st(code("v", "q = [1, 1]   X = [5, 5]   Y = [1, 0.9]   Z = [2, 0]", 500, 250)),
      [R("Find each document's distance from q with the ruler formula, then pick the smallest.")],
      {
        check: {
          prompt: "Which document does Euclidean distance rank first for q = [1, 1]?",
          options: ["Y", "X", "Z", "All three tie"],
          answer: 0,
          why: "Distances: X is √(16 + 16) ≈ 5.657, Y is √(0 + 0.01) = 0.100, Z is √(1 + 1) ≈ 1.414. The smallest wins, so Y. Cosine would pick X (1.000, the same direction) and so would the dot product (10), because X is long.",
          wrong: { 1: "X points exactly the same way as q, but its tip is 5.657 away. Distance punishes its large magnitude.", 2: "Z is 1.414 away, farther than Y at 0.100.", 3: "The three distances are 5.657, 0.100 and 1.414, all different." },
        },
        source: "Block 10 notes, Practice Q2 (new example)",
      }),
    S("c05-exam", "exam", "Exam line: compare the measures",
      st(code("t", "doc | dot | ‖d‖ | cos | distance", 500, 200), label("r", "rank each column · explain with magnitude", 500, 290)),
      [
        R("[[Compare measures in one table: dot, norm, cos, distance; rank each column, distance smallest first.]] Then explain any disagreement with magnitude."),
        R("Finish with the fix: after normalising, dot = cosine and ‖u − v‖² = 2 − 2cos, so all three rank the documents the same way."),
      ], { source: "Block 10 notes, Exam recipe B" }),
  ]);

// =====================================================================
// c06 · Semantic search
// =====================================================================
tables.chunks = {
  corner: "chunk", cols: ["text", "cosine"],
  rows: [
    { head: "A", cells: ["Pruning removes branches that add little predictive value.", "0.91"] },
    { head: "B", cells: ["Gini impurity measures class mixing in a tree.", "0.72"] },
    { head: "C", cells: ["Word embeddings represent words as vectors.", "0.18"] },
  ],
};
C("c06", "Semantic search",
  "Pipeline: documents → chunk → embed → vector index; query → embed (same model) → cosine → top-k.",
  [
    S("c06-why", "why", "From one passage to a million",
      st(chip("q", "your question", 180, 300),
        chip("p1", "passage 1", 640, 120), chip("p2", "passage 2", 640, 220), label("dots", "⋮", 640, 300),
        chip("p3", "passage 1,000,000", 640, 400, H), label("goal", "the best few, by meaning, in a blink", 640, 500, { tone: "look", hidden: true })),
      [
        R("We can now score one question against one passage. A real system holds thousands or millions of passages: textbooks, policies, web pages.", [appear("p3")]),
        R("Every time someone asks, we want ++the few passages that best answer the question++, by meaning, in a blink. Let us build that machine one box at a time.", [appear("goal")]),
      ], { source: `${NOTES} p. 8 §3` }),
    S("c06-build1", "build", "The pipeline, box by box",
      st(label("once", "done once, in advance", 450, 75, { tone: "muted" }),
        box("b1", "Documents", 110, 150), box("b2", "Chunk", 300, 150, H), box("b3", "Embed chunks", 500, 150, H), box("b4", "Vector index", 760, 150, H),
        label("each", "for every question", 450, 320, { tone: "muted", hidden: true }),
        box("b5", "Question", 110, 400, H), box("b6", "Embed question", 330, 400, H), box("b7", "Compare + rank", 580, 400, H), box("b8", "Top results", 840, 400, H)),
      [
        R("Part one happens once, before any question arrives. Collect the documents and cut them into chunks.", [appear("b2"), arrow("b1", "b2")]),
        R("Embed every chunk (turn it into its embedding) and store all the vectors in a structure built for searching, an index.", [appear("b3", "b4"), arrow("b2", "b3"), arrow("b3", "b4")]),
        R("Part two happens for every question. Embed the question with ++the same model++.", [appear("each", "b5", "b6"), arrow("b5", "b6")]),
        R("Compare the question vector with the stored vectors, usually by cosine, and return the few highest scores.", [appear("b7", "b8"), arrow("b6", "b7"), arrow("b4", "b7"), arrow("b7", "b8")]),
        R("At question time only the question is embedded. ++The slow work on the documents was done in advance.++", [mark("b4")]),
      ], { source: `${NOTES} p. 8 §3.4 (pipeline figure)` }),
    S("c06-build2", "build", "Your teacher's retrieval example",
      tbl("chunks", { hidden: ["A:cosine", "B:cosine", "C:cosine"], reason: "question: How do I stop a decision tree from becoming too complex?" }),
      [
        R("Your teacher's example question: 'How do I stop a decision tree from becoming too complex?' Three chunks come back.", []),
        R("Their cosine scores with the question are 0.91, 0.72 and 0.18.", [appear("A:cosine", "B:cosine", "C:cosine")]),
        R("A ranks first because it answers the question, though it shares almost no words with it: 'pruning' is not 'stop' or 'complex'. C is about something else.", [mark("A:cosine")]),
        R("Keep the best two: A and B. ++These scores are illustrative++: 0.8 can be 'close' in one model and 'average' in another, so never treat one number as a universal cut-off.", [unmark("A:cosine"), mark("A", "B")]),
      ], { source: `${NOTES} p. 9 §3.5` }),
    S("c06-build3", "build", "The search in four lines of code",
      st(code("l1", "doc_vectors = embed(texts, normalize=True)", 500, 70),
        code("l2", "query_vector = embed([question], normalize=True)[0]", 500, 160, H),
        code("l3", "scores = doc_vectors @ query_vector", 500, 250, H),
        code("l4", "ranked_ids = scores.argsort()[::-1]", 500, 340, H),
        label("why", "@ = one dot product per chunk, all at once", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Your teacher's notes show the search in four lines. Line 1 embeds every chunk with normalize=True, so every vector gets length 1.", [mark("l1")]),
        R("Line 2 embeds the question the same way.", [unmark("l1"), appear("l2")]),
        R("Line 3: `@` multiplies the table of chunk vectors by the question vector. That is one dot product per chunk, all at once.", [appear("l3", "why")]),
        R("Line 4 sorts from the highest score down. ++Because every vector was normalised, these dot products are cosines.++", [appear("l4")]),
      ], { source: `${NOTES} p. 9 §3.9 (pseudocode)` }),
    S("c06-name", "name", "Name it: semantic search, dense retrieval, top-k",
      tbl("chunks"),
      [
        R("Finding text by meaning like this is **semantic search**. Because it compares dense embeddings, it is also called **dense retrieval**.", [mark("A", "B", "C")]),
        R("Returning the k highest-scoring chunks is **top-k** retrieval. Above, k = 2 gave A and B.", [unmark("C")]),
        R("Semantic search is the R (retrieval) in RAG, which block 11 builds on.", [], "Shabd nahi, matlab dhoondo."),
      ], { source: `${NOTES} p. 8 §3` }),
    S("c06-check", "check", "Check: why a plain dot product?",
      st(code("l1", "doc_vectors = embed(texts, normalize=True)", 500, 200), code("l3", "scores = doc_vectors @ query_vector", 500, 300)),
      [R("Look at the argument in the first line.")],
      {
        check: {
          prompt: "Why can this code score chunks with a plain dot product (@) instead of the full cosine formula?",
          options: [
            "The vectors were normalised, so every norm is 1 and the dot product equals the cosine",
            "A dot product is a distance, so a smaller score means a closer chunk",
            "The dot product counts how many words the question and the chunk share",
            "The question vector is longer than the chunk vectors, so no division is needed",
          ],
          answer: 0,
          why: "normalize=True makes every vector length 1. Cosine is u·v divided by ‖u‖‖v‖, and here that is 1 × 1, so the division changes nothing: dot product = cosine. Sorting the dot products from high to low ranks by cosine.",
          wrong: { 1: "A dot product is a similarity: bigger is better. Line 4 sorts it from the highest down.", 2: "Dense vectors do not count words; each number is a learned feature of meaning.", 3: "After normalising, every vector has length 1. The reason is the normalising, not a length difference." },
        },
        source: `${NOTES} p. 9 §3.9; quiz nlp-10-09`,
      }),
    S("c06-exam", "exam", "Exam line: the semantic search pipeline",
      st(code("p1", "documents → chunk → embed → vector index", 500, 200), code("p2", "query → embed → cosine → top-k", 500, 300)),
      [
        R("[[Draw the pipeline: documents → chunk → embed → vector index; query → embed with the same model → cosine → top-k.]]"),
        R("Add your teacher's example: for 'stop a decision tree from becoming too complex', the pruning chunk (0.91) beats Gini (0.72) and Word2Vec (0.18) with almost no shared words."),
      ], { source: `${NOTES} pp. 8–9` }),
  ]);

// =====================================================================
// c07 · Sparse retrieval and BM25
// =====================================================================
tables.bm25 = {
  corner: "word use", cols: ["count part", "score"],
  rows: [
    { head: "1 time", cells: ["1.000", "4.56"] },
    { head: "3 times", cells: ["1.571", "7.16"] },
    { head: "6 times", cells: ["1.833", "8.36"] },
    { head: "10 times", cells: ["1.964", "8.95"] },
    { head: "3, long passage", cells: ["1.294", "5.90"] },
  ],
};
tables.sd2 = {
  corner: "approach", cols: ["representation", "strength", "limitation"],
  rows: [
    { head: "Sparse (BM25)", cells: ["term-based weighted features", "exact terms, IDs, rare keywords", "may miss paraphrases"] },
    { head: "Dense", cells: ["learned dense vectors", "meaning and paraphrases", "can miss exact identifiers"] },
  ],
};
const BMROWS = ["1 time", "3 times", "6 times", "10 times", "3, long passage"];
C("c07", "Sparse retrieval and BM25",
  "Sparse retrieval (BM25) scores exact terms: TF-IDF plus saturation and length normalisation; it wins on IDs, codes and rare words, but misses paraphrases.",
  [
    S("c07-why", "why", "Dense retrieval loses a code",
      st(code("q", "Rule FIN-204", 500, 100),
        chip("r1", "general finance passage", 500, 230, H), chip("r2", "another finance passage", 500, 310, H),
        label("miss", "the FIN-204 passage: not returned ✗", 500, 400, { tone: "trap", hidden: true })),
      [
        R("A student searches the handbook for 'Rule FIN-204'. Dense retrieval returns general passages about finance, but not the one passage that contains FIN-204.", [appear("r1", "r2", "miss")]),
        R("Why? An embedding blurs a rare code like FIN-204 into 'something about finance'. ++Exact codes, names and IDs need exact word matching++, the old idea behind TF-IDF in block 01.", [mark("q")]),
      ], { source: `${NOTES} p. 9 §3.6; quiz nlp-10-08` }),
    S("c07-build1", "build", "A list as long as the vocabulary",
      st(["a", "cancel", "FIN-204", "loan", "refund", "zebra"].map((w, i) => label("vw" + i, w, 120 + 150 * i, 180)),
        ["0", "0", "4.6", "0", "1.2", "0"].map((v, i) => chip("vv" + i, v, 120 + 150 * i, 250, H)),
        label("len", "… one position for each of 50,000 words", 500, 340, H),
        label("zero", "almost every position is 0", 500, 400, { tone: "look", hidden: true })),
      [
        R("Score text by the words it contains. Make a list with one position per vocabulary word: perhaps 50,000 positions.", [appear("len")]),
        R("A passage fills in a weight only for the words it actually uses. Everything else stays 0, so ++almost the whole list is zeros++.", [appear("vv0", "vv1", "vv2", "vv3", "vv4", "vv5", "zero")]),
        R("Matching means: find passages with non-zero weights on the question's words. 'FIN-204' now matches exactly, because it is its own position.", [mark("vv2")]),
      ], { source: `${NOTES} p. 9 §3.6 ('term-based weighted features')` }),
    S("c07-build2", "build", "The keyword scorer: TF-IDF with two fixes",
      tbl("bm25", { hidden: [...cells(BMROWS, ["count part", "score"]), ...BMROWS], reason: "rarity weight IDF = ln(1 + 990.5 / 10.5) = 4.557" }),
      [
        R("TF-IDF rewards a word frequent here but rare overall. The standard keyword scorer adds two fixes.", []),
        R("Example: our word is in 10 of 1,000 passages. Its rarity weight is 4.557 (below the table).", [mark("reason")]),
        R("Fix 1: repeats help less and less. The count part grows but never passes 2.2. Score = 4.557 × count part: 4.56, 7.16, 8.36, 8.95.", [unmark("reason"), appear("1 time", "3 times", "6 times", "10 times", ...cells(["1 time", "3 times", "6 times", "10 times"], ["count part", "score"]))]),
        R("++Doubling 3 uses to 6 adds only 17%++: stuffing a word in does not win.", [mark("6 times:score")]),
        R("Fix 2: length alone does not win. Three uses in a double-length passage score 5.90, not 7.16.", [unmark("6 times:score"), appear("3, long passage", "3, long passage:count part", "3, long passage:score")]),
      ], { source: "BM25 reference (beyond the lecture notes), k₁ = 1.2, b = 0.75; block 10 notes" }),
    S("c07-name", "name", "Name it: sparse retrieval, BM25",
      st(code("f", "Σ IDF·tf(k₁+1) / (tf + k₁(1−b+b·|D|/avgdl))", 500, 330, { hidden: true }),
        label("fd", "k₁ = 1.2, b = 0.75 · |D| = passage length", 500, 400, H),
        code("sv", "[0, 0, 4.6, 0, 1.2, 0, …]", 500, 130)),
      [
        R("Word-matching search is **sparse retrieval**: its vectors are as long as the vocabulary and nearly all zeros. Dense retrieval is its opposite.", [mark("sv")]),
        R("The standard sparse scorer is **BM25**. Fix 1 is **term-frequency saturation**; fix 2 is **length normalisation**.", [unmark("sv")]),
        R("The full formula is beyond your notes: know the idea, not the algebra. tf is the count in the passage; avgdl is the average passage length.", [appear("f", "fd")]),
      ], { source: "BM25 reference; block 10 notes, Dense vs Sparse Retrieval" }),
    S("c07-watch", "watchout", "Watch out: dense is not always better",
      tbl("sd2", { hidden: [...cells(["Sparse (BM25)", "Dense"], ["representation", "strength", "limitation"]), "Dense"] }),
      [
        R("A common wrong belief: 'dense retrieval is newer, so it is always better'. !!Each method wins somewhere.!! This is your teacher's comparison table.", []),
        R("Sparse wins on exact terms, IDs and rare keywords. But it may miss paraphrases: 'money back' will not match 'refund'.", [appear(...cells(["Sparse (BM25)"], ["representation", "strength", "limitation"]))]),
        R("Dense finds meaning and paraphrases, but can miss exact identifiers like FIN-204.", [appear("Dense", ...cells(["Dense"], ["representation", "strength", "limitation"]))], "Code ya ID ho to BM25; matlab ho to dense."),
      ], { source: `${NOTES} p. 9 §3.6 (table)` }),
    S("c07-exam", "exam", "Exam line: when BM25 beats dense",
      tbl("sd2"),
      [
        R("[[When might BM25 outperform dense retrieval? When the query depends on an exact token: a policy ID, product code, name, error code or rare technical term.]]"),
        R("Also when the domain is one the embedding model never saw. Dense vectors blur such tokens; BM25 matches them exactly. This is a checkpoint question in your teacher's notes."),
      ], { source: `${NOTES} p. 10, checkpoint 3` }),
  ]);

// =====================================================================
// c08 · Vector databases and ANN
// =====================================================================
C("c08", "Vector databases and ANN",
  "A vector database stores vectors with payloads; an ANN index (HNSW, IVF, PQ) trades a little recall for much faster search.",
  [
    S("c08-why", "why", "Ten million vectors, one question, a blink",
      st(chip("q", "question", 150, 300), box("store", "10,000,000 vectors", 600, 300),
        label("p1", "where do the texts live?", 600, 160, { tone: "look", hidden: true }),
        label("p2", "how to avoid checking all of them?", 600, 440, { tone: "look", hidden: true })),
      [
        R("A big company may have 10 million chunks, so 10 million vectors. Each question must be compared with them and answered in a blink.", [arrow("q", "store")]),
        R("Two problems: ++where to keep the vectors together with their texts++, and how to find the nearest ones without checking all 10 million. This concept solves both.", [appear("p1", "p2")]),
      ], { source: `${NOTES} p. 9 §3.7` }),
    S("c08-picture", "picture", "Picture finding a friend in a stadium",
      st(box("st", "stadium: 50,000 seats", 500, 150), box("sec", "section C", 300, 360, H), chip("fr", "friend", 300, 480, H),
        label("miss", "rarely: they moved to section D", 720, 420, { tone: "trap", hidden: true })),
      [
        R("Finding a friend in a 50,000-seat stadium by checking every seat would take hours.", [mark("st")]),
        R("Instead you ask which section they are in, and search only there. You are hundreds of times faster.", [unmark("st"), appear("sec", "fr"), arrow("sec", "fr")]),
        R("Now and then you miss them, because they moved to the next section. ++Much faster, almost always right++: that is the deal we will make.", [appear("miss")], "Thoda risk, bahut speed."),
      ], { source: "New analogy" }),
    S("c08-build1", "build", "What is stored with each vector",
      st(chip("v", "[0.12, −0.40, …]", 175, 120),
        ["text", "source", "page", "date", "who may read"].map((f, i) => box("f" + i, f, 560, 70 + 80 * i, { w: 220, hidden: true })),
        code("flt", "only year 2026, only what this user may read", 500, 500, H),
        code("sz", "1,000,000 × 768 × 4 bytes = 3.072 GB", 500, 560, H)),
      [
        R("Each record keeps the vector plus facts about its chunk: the text, the source file, the page, the date and who may read it.", [appear("f0", "f1", "f2", "f3", "f4"), arrow("v", "f0")]),
        R("Why keep the text? A vector cannot be turned back into words, and an answer must ++show and cite++ the passage.", [mark("f0", "f1", "f2")]),
        R("The extra facts also allow filters, such as 'only 2026 policies' or 'only documents this user may see'.", [unmark("f0", "f1", "f2"), appear("flt")]),
        R("Size check: 1,000,000 chunks × 768 numbers × 4 bytes each = 3.072 GB of vectors.", [appear("sz")]),
      ], { source: `${NOTES} p. 9 §3.7; storage arithmetic is a new example` }),
    S("c08-build2", "build", "Checking everything is slow",
      st(code("all", "10,000,000 × 768 = 7,680,000,000 multiplications", 500, 90),
        label("pq1", "per question", 500, 150, { tone: "muted" }),
        box("sub", "check only a smart subset", 500, 270, H),
        label("price", "price: sometimes misses the true best", 500, 350, { tone: "trap", hidden: true }),
        code("pq", "768 × 4 bytes = 3,072 B → 96 B codes (32× smaller)", 500, 470, H)),
      [
        R("The simplest search compares the question with every stored vector. With 10 million vectors of 768 numbers, that is 7.68 billion multiplications for one question.", [mark("all")]),
        R("Instead, an index checks only a ++smart subset++: the vectors likely to be near the question. Far fewer comparisons, so much faster.", [unmark("all"), appear("sub")]),
        R("The price: it is not guaranteed. Now and then the true nearest vector sits outside the subset and is missed.", [appear("price")]),
        R("Another trick shrinks each vector: 3,072 bytes become 96 one-byte codes, 32 times smaller, with approximate distances.", [appear("pq")]),
      ], { source: `${NOTES} p. 9 §3.7; numbers are a new example` }),
    S("c08-name1", "name", "Name it: vector database, payload",
      st(chip("v", "vector", 220, 250), chip("pl", "text · source · page · date · access", 500, 400, H)),
      [
        R("A store built to keep vectors and find the nearest ones fast is a **vector database**.", [mark("v")]),
        R("The facts kept with each vector (text, source, page, date, permissions) are its **payload**.", [unmark("v"), appear("pl"), mark("pl")]),
        R("Filtering results on those facts, such as date or access rights, uses the **metadata**: data about the data. Your teacher lists exactly these payload fields.", [unmark("pl")]),
      ], { source: `${NOTES} p. 9 §3.7` }),
    S("c08-name2", "name", "Name it: exact search, ANN, recall, PQ",
      st(box("ex", "every vector", 250, 200), box("an", "a smart subset", 750, 200),
        label("exl", "slow, always right", 250, 280, H), label("anl", "fast, almost always right", 750, 280, H),
        code("pqc", "short codes, 32× smaller", 500, 430, H)),
      [
        R("Comparing with every vector is **exact search**. An index that checks a smart subset is **ANN**: approximate nearest neighbour search.", [appear("exl", "anl")]),
        R("The share of the true nearest neighbours that an index still finds is its **recall**. ANN trades some recall for speed.", [mark("anl")]),
        R("Shrinking vectors into short codes is **product quantization** (PQ). Your teacher's notes list three ANN ideas; the next two concepts teach the other two.", [unmark("anl"), appear("pqc")]),
      ], { source: `${NOTES} p. 9 §3.7` }),
    S("c08-check", "check", "Check: what ANN gives up",
      st(box("an", "ANN index", 500, 250)),
      [R("Another checkpoint question from your teacher's lecture notes.")],
      {
        check: {
          prompt: "What does an ANN index trade for speed?",
          options: [
            "Some recall: it may occasionally miss a true nearest neighbour",
            "The payload: results come back without their text and source",
            "Cosine similarity: it can only match exact words",
            "Nothing: it always returns the exact nearest neighbours",
          ],
          answer: 0,
          why: "Exact search compares the question with every vector. ANN checks only a smart subset, so it is far faster, but the true best match can sit outside that subset and be missed. That lost share is lower recall.",
          wrong: { 1: "The payload is stored whatever index is used; results still carry their text and source.", 2: "ANN indexes work with cosine, dot product or Euclidean distance. Exact word matching is sparse retrieval.", 3: "'Approximate' is the point: the speed comes from not checking every vector." },
        },
        source: `${NOTES} p. 10, checkpoint 4; quiz nlp-10-10`,
      }),
    S("c08-exam", "exam", "Exam line: vector databases and ANN",
      st(code("a", "vector + payload: text, source, page, date", 500, 200), code("b", "ANN: less recall, much more speed", 500, 300)),
      [
        R("[[ANN trades a little accuracy (recall: it may miss some true nearest neighbours) for much faster search and lower cost.]] That one line answers the checkpoint question."),
        R("For a vector database, name the payload and its two uses: showing and citing the passage, and filtering by metadata. Then name the three ANN ideas from your notes: PQ and the two indexes in the next concepts."),
      ], { source: `${NOTES} pp. 9–10` }),
  ]);

// =====================================================================
// c09 · IVF
// =====================================================================
// 4 clusters, 3 points each; query Q. verify recomputes nearest centre and nearest point.
const CENT = { c1: [200, 160], c2: [750, 160], c3: [220, 450], c4: [760, 450] };
const OFFS = [[-80, -40], [80, -40], [0, 70]];
const PTS = Object.entries(CENT).flatMap(([c, [x, y]], ci) => OFFS.map(([dx, dy], k) => ({ id: `p${ci * 3 + k + 1}`, c, x: x + dx, y: y + dy })));
const QPOS = [590, 360];
tables.ivfcost = {
  corner: "", cols: ["Q34", "Q15(c)"],
  rows: [
    { head: "vectors N", cells: ["10,000,000", "1,000,000"] },
    { head: "lists", cells: ["100", "1,000"] },
    { head: "per list", cells: ["100,000", "1,000"] },
    { head: "lists probed", cells: ["5", "10"] },
    { head: "vectors compared", cells: ["500,000", "10,000"] },
    { head: "+ centres", cells: ["(ignored)", "1,000"] },
    { head: "total", cells: ["500,000", "11,000"] },
    { head: "vs everything", cells: ["20× fewer", "≈ 91× fewer"] },
  ],
};
const IVR = tables.ivfcost.rows.map((r) => r.head);
C("c09", "IVF: search only the nearest clusters",
  "IVF: k-means into nlist clusters; compare the query with the centroids; search only the nprobe nearest lists. Cost = nlist + nprobe × N/nlist.",
  [
    S("c09-why", "why", "Which subset should we check?",
      st(box("all", "all vectors", 250, 300), box("grp", "groups of neighbours", 720, 300, H),
        label("idea", "open only the groups near the question", 720, 390, { tone: "look", hidden: true })),
      [
        R("ANN checks only a subset of vectors. But which subset? A random one would miss most good answers.", [mark("all")]),
        R("One idea: ++sort the vectors into groups of near neighbours in advance++. At question time, open only the groups near the question.", [unmark("all"), appear("grp", "idea"), arrow("all", "grp")]),
      ], { source: `${NOTES} p. 9 §3.7 ('partitions vectors into clusters')` }),
    S("c09-picture", "picture", "Picture a post office sorting by PIN code",
      st(box("pin", "PIN 411001", 250, 200), box("area", "Pune sorting room", 650, 200, H), chip("house", "one house", 650, 400, H)),
      [
        R("A post office does not compare your letter with every house in India. It reads the PIN code first and sends the letter to one area's sorting room.", [appear("area"), arrow("pin", "area")]),
        R("Only inside that area does anyone look for the exact house. ++Pick the area first, then the house.++", [appear("house"), arrow("area", "house")], "Pehle area, phir ghar."),
      ], { source: "New analogy" }),
    S("c09-build1", "build", "Group, compare the centres, open one group",
      st(PTS.map((p) => char(p.id, "•", p.x, p.y, H)),
        Object.entries(CENT).map(([c, [x, y]]) => chip(c, c, x, y, H)),
        chip("Q", "Q", QPOS[0], QPOS[1], { tone: "look", hidden: true })),
      [
        R("Before any question: sort all vectors into groups of near neighbours. Here 12 vectors form 4 groups.", [appear(...PTS.map((p) => p.id))]),
        R("Each group gets a centre point: the average of its members. We store which vectors belong to which centre.", [appear("c1", "c2", "c3", "c4")]),
        R("A question Q arrives. Compare it with the 4 centres only. The nearest centre is c4.", [appear("Q"), trace("c1", "c2", "c3", "c4"), arrow("Q", "c4")]),
        R("Open only c4's group and compare Q with its 3 vectors. ++7 comparisons instead of 12++, and we still found the nearest vector.", [mark("p10"), arrow("Q", "p10")]),
      ], { source: "New example of the LLM Notes p. 9 §3.7 idea" }),
    S("c09-build2", "build", "The sample paper's cost questions",
      tbl("ivfcost", { hidden: cells(IVR, ["Q34", "Q15(c)"]) }),
      [
        R("Sample paper Q34: 10,000,000 vectors in 100 equal groups. Each group holds 10,000,000 ÷ 100 = 100,000.", [appear(...cells(IVR.slice(0, 3), ["Q34"]))]),
        R("Open 5 groups: 5 × 100,000 = 500,000 vectors compared. Q34 says to ignore the centres, so that is the answer.", [appear(...cells(IVR.slice(3), ["Q34"]))]),
        R("Section B Q15(c): 1,000,000 vectors in 1,000 groups, so 1,000 per group. Open 10 groups: 10,000 vectors.", [appear(...cells(IVR.slice(0, 5), ["Q15(c)"]))]),
        R("This time ++add the 1,000 centre comparisons++. Total 11,000, against 1,000,000 for checking everything: about 91 times fewer.", [appear(...cells(IVR.slice(5), ["Q15(c)"])), mark("total:Q15(c)")]),
      ], { source: "Sample Paper Section A Q34 and Section B Q15(c)" }),
    S("c09-name", "name", "Name it: IVF, centroid, nlist, nprobe",
      st(code("cost", "cost = nlist + nprobe × N / nlist", 500, 400, H),
        code("ex", "1,000 + 10 × 1,000 = 11,000", 500, 480, H),
        chip("c", "c4", 500, 150), label("cl", "centre of a group", 500, 220)),
      [
        R("This index is **IVF**, the inverted file index. Each group's centre is a **centroid**, found by **k-means** clustering.", [mark("c")]),
        R("The number of groups is **nlist**. The number of groups opened per question is **nprobe**.", [unmark("c")]),
        R("Cost per question = nlist centroid comparisons + nprobe × N/nlist vectors, where N is the number of vectors.", [appear("cost", "ex")]),
      ], { source: `${NOTES} p. 9 §3.7; Sample Paper Section B Q15(b)` }),
    S("c09-watch", "watchout", "Watch out: a neighbour across the border",
      st(chip("cA", "A", 300, 300), chip("cB", "B", 700, 300),
        char("a1", "•", 220, 220), char("a2", "•", 220, 380), char("a3", "•", 380, 380),
        char("b1", "•", 560, 300), char("b2", "•", 780, 220), char("b3", "•", 780, 380),
        chip("Q", "Q", 480, 300, { tone: "look" }),
        label("lost", "true nearest: in B, never checked", 640, 500, { tone: "trap", hidden: true })),
      [
        R("IVF can miss. This question sits near the border. Its nearest centroid is A's, so with nprobe = 1 only group A is opened.", [arrow("Q", "cA")]),
        R("But the truly nearest vector sits just across the border, in group B. !!It is never checked, so it is missed.!!", [mark("b1"), appear("lost")]),
        R("Raise nprobe to 2 and it is found, at extra cost. Set nprobe = nlist and you are back to exact search. Larger nprobe: better recall, slower.", [arrow("Q", "b1")], "nprobe badhao, recall badhega."),
      ], { source: "Block 10 notes, HNSW and IVF (boundary miss)" }),
    S("c09-check", "check", "Check: an IVF count",
      st(code("g", "N = 2,000,000   nlist = 2,000   nprobe = 5", 500, 250)),
      [R("Count the centroids too. Work it on paper first: per list, then probed, then total.")],
      {
        check: {
          prompt: "Counting centroid comparisons, how many distance computations per query?",
          options: ["7,000", "5,000", "2,005", "10,000"],
          answer: 0,
          why: "Each list holds 2,000,000 ÷ 2,000 = 1,000 vectors. Probing 5 lists compares 5 × 1,000 = 5,000 vectors. Add the 2,000 centroid comparisons: 7,000 in total, against 2,000,000 for exact search.",
          wrong: { 1: "5,000 forgets the 2,000 centroid comparisons that the question asks you to count.", 2: "2,005 adds 5 as if each probed list held one vector. Each list holds 1,000.", 3: "10,000 is 5 × 2,000: it multiplies by nlist instead of by the vectors per list, 1,000." },
        },
        source: "New example in the style of Sample Paper Section B Q15(c)",
      }),
    S("c09-exam", "exam", "Exam line: IVF",
      st(code("a", "k-means → nlist lists → probe nprobe", 500, 200), code("b", "nlist + nprobe × N/nlist", 500, 300)),
      [
        R("[[IVF: k-means splits the vectors into nlist clusters; the query is compared with the centroids, and only the nprobe nearest lists are searched.]]"),
        R("Write the cost as nlist + nprobe × N/nlist and the speed-up as N divided by it. Add the trade-off: a bigger nprobe gives better recall but slower queries."),
      ], { source: "Sample Paper Section B Q15(b), (c)" }),
  ]);

// =====================================================================
// c10 · HNSW
// =====================================================================
const LET = "ABCDEFGHIJKL".split("");
const NX = (i) => 80 + 76 * i;
const LAYERS = { 2: ["A", "K"], 1: ["A", "E", "H", "K"], 0: LET };
const LY = { 2: 120, 1: 270, 0: 420 };
const QX = 713; // query position on the line, between I and J
const node = (l, n, o = {}) => chip(`l${l}${n}`, n, NX(LET.indexOf(n)), LY[l], o);
tables.knobs = {
  corner: "setting", cols: ["what it is", "raise it →"],
  rows: [
    { head: "M", cells: ["links per node", "better recall, more memory, slower build"] },
    { head: "efConstruction", cells: ["candidates kept while building", "better graph, slower build"] },
    { head: "efSearch", cells: ["candidates kept while searching", "higher recall, slower queries"] },
    { head: "nprobe (IVF)", cells: ["lists opened per query", "higher recall, slower queries"] },
  ],
};
C("c10", "HNSW: a layered graph",
  "HNSW: a multi-layer graph; enter at the top, hop greedily toward the query, drop a layer, repeat. M = links per node; efSearch = candidate list size (higher recall, slower).",
  [
    S("c10-why", "why", "A second way to skip most vectors",
      st(chip("a", "vector", 200, 300), chip("b", "neighbour", 450, 200), chip("c", "neighbour", 450, 400), chip("d", "closer still", 760, 300, H)),
      [
        R("IVF sorts vectors into clusters. A second design links each vector to a few of its nearest neighbours, like a web of friendships.", [arrow("a", "b"), arrow("a", "c")]),
        R("To search, start somewhere and keep stepping to whichever neighbour is closer to the question. The trick that makes it fast: ++add express links on top++.", [appear("d"), arrow("b", "d")]),
      ], { source: `${NOTES} p. 9 §3.7 ('navigable multi-layer graph')` }),
    S("c10-picture", "picture", "Picture a trip to a friend's house",
      st(box("hw", "highway: to the right city", 500, 130), box("mr", "main road: to the right area", 500, 280), box("ln", "lanes: to the door", 500, 430)),
      [
        R("To reach a friend's house in another city, you take the highway to the right city, then a main road to the right area, then small lanes to the door.", [trace("hw", "mr", "ln")]),
        R("Big jumps first, small steps last. ++You never walk lane by lane across the whole country.++", [mark("hw")], "Highway, phir main road, phir gali."),
      ], { source: "Analogy from the block 10 notes" }),
    S("c10-build", "build", "Three layers, and a search from the top",
      st(label("ly2", "layer 2: few vectors, long links", 460, 75, H), LAYERS[2].map((n) => node(2, n, H)),
        label("ly1", "layer 1", 460, 220, H), LAYERS[1].map((n) => node(1, n, H)),
        label("ly0", "layer 0: all 12 vectors, short links", 460, 370), LAYERS[0].map((n) => node(0, n)),
        chip("Q", "Q", QX, 530, { tone: "look", hidden: true })),
      [
        R("Bottom layer: all 12 vectors, each linked to its nearest neighbours, drawn on a line.", [trace(...LET.map((n) => "l0" + n))]),
        R("Upper layers keep fewer vectors, 4 then 2, with ++long links that cross the space in one jump++.", [appear("ly1", "ly2", ...LAYERS[1].map((n) => "l1" + n), ...LAYERS[2].map((n) => "l2" + n))]),
        R("Question Q arrives. Start at the top, at A. K is closer to Q: hop.", [appear("Q"), mark("l2A"), arrow("l2A", "l2K")]),
        R("Nothing closer on layer 2: drop to K on layer 1. H is closer: hop. Then drop again.", [unmark("l2A"), arrow("l2K", "l1K"), arrow("l1K", "l1H"), arrow("l1H", "l0H")]),
        R("Layer 0: I is closer, hop. J is farther, so stop at I, the true nearest, after looking at 7 of 12 vectors.", [arrow("l0H", "l0I"), mark("l0I")]),
      ], { source: "Block 10 notes, HNSW diagram (layers A–L)" }),
    S("c10-name", "name", "Name it: HNSW, greedy search, M, efSearch",
      st(box("h", "Hierarchical · Navigable · Small World", 500, 150),
        label("hl", "layers · walkable · few hops between any two", 500, 230)),
      [
        R("This index is **HNSW**: Hierarchical (layers), Navigable (you can walk it), Small World (any vector is a few hops from any other).", [mark("h")]),
        R("Always hopping to the closer neighbour is **greedy search**.", [unmark("h")]),
        R("Three settings: **M** = links per node; **efConstruction** = candidates kept while building the graph; **efSearch** = candidates kept while searching.", []),
      ], { source: "Sample Paper Section B Q15(b); block 10 notes" }),
    S("c10-watch", "watchout", "Watch out: which knob does what",
      tbl("knobs", { hidden: cells(["M", "efConstruction", "efSearch", "nprobe (IVF)"], ["what it is", "raise it →"]) }),
      [
        R("The long question asks what each setting trades. For M and efConstruction: more links or more candidates make a better graph, but use more memory and build slower.", [appear(...cells(["M", "efConstruction"], ["what it is", "raise it →"]))]),
        R("efSearch: a longer candidate list. Greedy search can stop at a vector that only looks best nearby; ++more candidates explore more++, so recall rises and queries slow down.", [appear(...cells(["efSearch"], ["what it is", "raise it →"]))]),
        R("!!efSearch belongs to HNSW, nprobe to IVF.!! They trade the same thing, recall for speed, but they are different knobs.", [appear(...cells(["nprobe (IVF)"], ["what it is", "raise it →"])), tone("trap", "nprobe (IVF)")]),
      ], { source: "Sample Paper Section B Q15(b); quiz nlp-10-13" }),
    S("c10-check", "check", "Check: raising efSearch",
      tbl("knobs", { hidden: ["efSearch:raise it →"] }),
      [R("Think about what a longer candidate list does during the search.")],
      {
        check: {
          prompt: "In an HNSW index, what happens when you increase efSearch?",
          options: [
            "Recall goes up and queries get slower, because more candidates are explored",
            "Queries get faster and recall goes up, at no cost",
            "Each node gets more links, so memory grows",
            "More clusters are opened per query",
          ],
          answer: 0,
          why: "efSearch is the size of the candidate list kept during the greedy search. A longer list explores more of the graph, so it is less likely to stop at a vector that only looks best locally. Recall rises, and each query does more work.",
          wrong: { 1: "Exploring more candidates always costs time. ANN settings trade recall against speed.", 2: "Links per node is M, a build-time setting. efSearch changes only the search.", 3: "Opening clusters is IVF's nprobe. HNSW is a graph, not a set of clusters." },
        },
        source: "Sample Paper Section B Q15(b); quiz nlp-10-13",
      }),
    S("c10-exam", "exam", "Exam line: HNSW",
      st(code("a", "top layer → greedy hops → drop a layer", 500, 200), code("b", "M · efConstruction · efSearch", 500, 300)),
      [
        R("[[HNSW: a multi-layer graph; enter at the top, hop greedily toward the query, drop a layer and repeat until the bottom layer.]]"),
        R("Then the settings: M is links per node; efSearch is the candidate list while searching, larger means higher recall but slower queries. Draw the three layers as in the build."),
      ], { source: "Sample Paper Section B Q15(b)" }),
  ]);

// =====================================================================
// c11 · Hybrid search and RRF
// =====================================================================
const BM_LIST = ["D3", "D1", "D2", "D5"], DENSE_LIST = ["D1", "D2", "D4", "D3"];
const rrfPart = (list, d) => (list.includes(d) ? 1 / (60 + list.indexOf(d) + 1) : 0);
const f5 = (x) => (x === 0 ? "0" : x.toFixed(5));
const RRF_DOCS = ["D1", "D2", "D3", "D4", "D5"];
tables.rrf = {
  corner: "doc", cols: ["BM25 rank", "dense rank", "BM25 part", "dense part", "total"],
  rows: RRF_DOCS.map((d) => {
    const b = rrfPart(BM_LIST, d), n = rrfPart(DENSE_LIST, d);
    return { head: d, cells: [BM_LIST.includes(d) ? String(BM_LIST.indexOf(d) + 1) : "—", DENSE_LIST.includes(d) ? String(DENSE_LIST.indexOf(d) + 1) : "—", f5(b), f5(n), f5(b + n)] };
  }),
};
tables.sd3 = {
  corner: "approach", cols: ["representation", "strength", "limitation"],
  rows: [...tables.sd2.rows, { head: "Hybrid", cells: ["sparse + dense", "balances exact and semantic match", "requires fusion and tuning"] }],
};
tables.minmax = {
  corner: "doc", cols: ["BM25", "cos", "BM25 0–1", "cos 0–1", "mix α = 0.5"],
  rows: [
    { head: "D1", cells: ["12", "0.62", "1.000", "0.000", "0.500"] },
    { head: "D2", cells: ["6", "0.90", "0.333", "1.000", "0.667"] },
    { head: "D3", cells: ["3", "0.80", "0.000", "0.643", "0.321"] },
  ],
};
C("c11", "Hybrid search and RRF",
  "Hybrid search runs BM25 and dense retrieval and fuses the lists, e.g. RRF(d) = Σ 1/(60 + rank); never add raw scores.",
  [
    S("c11-why", "why", "Why not run both searches?",
      st(box("bm", "keyword list", 260, 150), box("dn", "meaning list", 740, 150),
        code("s1", "12.4", 260, 260), code("s2", "0.83", 740, 260),
        label("sc", "different scales: 12.4 would swamp 0.83", 500, 380, { tone: "trap", hidden: true })),
      [
        R("Dense retrieval finds paraphrases but can miss FIN-204. BM25 finds FIN-204 but misses 'money back' for 'refund'. Why not run both and combine the two ranked lists?", [mark("bm", "dn")]),
        R("Can we just add their scores? No. A BM25 score like 12.4 and a cosine like 0.83 ++live on different scales++, so the bigger numbers would swamp the smaller ones.", [unmark("bm", "dn"), appear("sc")]),
      ], { source: `${NOTES} p. 9 §3.6` }),
    S("c11-build1", "build", "Combine by position, not by score",
      tbl("rrf", { hidden: cells(RRF_DOCS, ["BM25 rank", "dense rank", "BM25 part", "dense part", "total"]), reason: "each part = 1 / (60 + rank); missing = 0" }),
      [
        R("Use only the positions. BM25 ranks D3, D1, D2, D5. Dense ranks D1, D2, D4, D3. A dash means missing.", [appear(...cells(RRF_DOCS, ["BM25 rank", "dense rank"]))]),
        R("Each position earns 1 / (60 + rank): first place earns 1/61, second 1/62, and so on. A missing document earns 0 from that list.", [appear(...cells(RRF_DOCS, ["BM25 part", "dense part"]))]),
        R("Add the two parts for each document.", [appear(...cells(RRF_DOCS, ["total"]))]),
        R("Order: D1, D3, D2, D4, D5. ++D1 wins because it is high in both lists.++ D3 was BM25's first but dense's 4th. D4 and D5 sit in one list only, so they get about half.", [mark("D1:total"), set("reason", "combined order: D1, D3, D2, D4, D5")]),
      ], { source: "Block 10 notes, Example 5 (new example)" }),
    S("c11-build2", "build", "An example query with both kinds of words",
      st(code("q", "refund rules in policy FIN-204 for cancelled orders", 500, 70),
        box("bm", "keyword search finds “FIN-204”", 260, 220, { w: 420, hidden: true }),
        box("dn", "meaning search finds “money back”", 740, 220, { w: 420, hidden: true }),
        chip("both", "the passage with both → first", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Here is a query that needs both kinds of search. It has an exact code, FIN-204, and an idea, refunds for cancelled orders.", [mark("q")]),
        R("BM25 finds passages containing FIN-204 exactly. Dense retrieval finds a passage about 'money back after cancellation', with no shared words.", [unmark("q"), appear("bm", "dn")]),
        R("Combining the two lists puts the passage that matches both ++at the top++. That is the example to write for 'explain with an example'.", [appear("both"), arrow("bm", "both"), arrow("dn", "both")]),
      ], { source: "Block 10 notes, Hybrid Search exam tip (Sample Paper Section B Q15(d))" }),
    S("c11-name", "name", "Name it: hybrid search, fusion, RRF",
      tbl("sd3", { hidden: ["Hybrid", ...cells(["Hybrid"], ["representation", "strength", "limitation"])] }),
      [
        R("Running sparse and dense retrieval together is **hybrid search**. It completes your teacher's table.", [appear("Hybrid", ...cells(["Hybrid"], ["representation", "strength", "limitation"]))]),
        R("Combining ranked lists into one is **fusion**. The rank method you just used is **RRF**, reciprocal rank fusion: RRF(d) = Σ 1/(k + rank), with k = 60.", [mark("Hybrid:limitation")]),
        R("The constant 60 stops first place from dominating: 1/61 and 1/62 are close.", [unmark("Hybrid:limitation")]),
      ], { source: `${NOTES} p. 9 §3.6; RRF k = 60 from the block 10 notes` }),
    S("c11-watch", "watchout", "Watch out: never add raw scores",
      tbl("minmax", { hidden: cells(["D1", "D2", "D3"], ["BM25 0–1", "cos 0–1", "mix α = 0.5"]), reason: "raw sums: D1 12.62 · D2 6.90 · D3 3.80" }),
      [
        R("!!Adding raw scores is wrong.!! Here the raw sums make D1 win on BM25's 12 alone; the cosine column hardly counts.", [mark("reason")]),
        R("If you want to use scores, first squash each column to 0–1 with min–max: (score − min) ÷ (max − min).", [unmark("reason"), appear(...cells(["D1", "D2", "D3"], ["BM25 0–1", "cos 0–1"]))]),
        R("Then mix with a weight α: 0.5 × dense + 0.5 × sparse. Now D2 wins with 0.667. Raise α to favour meaning; lower it to favour exact words.", [appear(...cells(["D1", "D2", "D3"], ["mix α = 0.5"])), set("reason", "mixed order: D2, D1, D3")], "Raw score mat jodo; rank ya scale karo."),
      ], { source: "Block 10 notes, Example 6 (new example)" }),
    S("c11-check", "check", "Check: a small RRF",
      st(code("a", "BM25:  A, B, C", 500, 200), code("b", "dense: C, A, D", 500, 280), label("k", "k = 60", 500, 360)),
      [R("Give each document 1/(60 + rank) from each list it is in, then add.")],
      {
        check: {
          prompt: "Which document is first after reciprocal rank fusion?",
          options: ["A", "C", "B", "A and C tie"],
          answer: 0,
          why: "A = 1/61 + 1/62 ≈ 0.03252 (1st and 2nd). C = 1/63 + 1/61 ≈ 0.03227 (3rd and 1st). B = 1/62 ≈ 0.01613 and D = 1/63 ≈ 0.01587 appear in one list only. A is high in both lists, so A wins by a small margin.",
          wrong: { 1: "C is 1st in dense but only 3rd in BM25: 1/63 + 1/61 ≈ 0.03227, just below A.", 2: "B is in the BM25 list only, so it gets a single part, 1/62.", 3: "Their positions differ (A: 1st and 2nd; C: 3rd and 1st), so their totals differ." },
        },
        source: "Block 10 notes, Practice Q4",
      }),
    S("c11-exam", "exam", "Exam line: hybrid search",
      st(code("a", "BM25 list + dense list → RRF → one list", 500, 200), code("b", "RRF(d) = Σ 1/(60 + rank)", 500, 300)),
      [
        R("[[Hybrid search runs BM25 and dense retrieval and fuses the two ranked lists, for example with RRF(d) = Σ 1/(60 + rank).]]"),
        R("Give the FIN-204 refund query as the example, and add your teacher's limitation: it requires fusion and tuning. Never add raw BM25 and cosine scores."),
      ], { source: "Sample Paper Section B Q15(d); LLM Notes p. 9 §3.6" }),
  ]);

// =====================================================================
// c12 · Reranking: bi-encoder vs cross-encoder
// =====================================================================
tables.bicross = {
  corner: "", cols: ["bi-encoder", "cross-encoder"],
  rows: [
    { head: "input", cells: ["query and passage separately", "query + passage together"] },
    { head: "output", cells: ["two vectors, then cosine", "one relevance score"] },
    { head: "precompute passages?", cells: ["yes", "no"] },
    { head: "speed", cells: ["very fast (ANN)", "slow: one pass per pair"] },
    { head: "accuracy", cells: ["good", "better (full interaction)"] },
    { head: "role", cells: ["first stage: top-k", "rerank the top few dozen"] },
  ],
};
const BCR = tables.bicross.rows.map((r) => r.head);
C("c12", "Reranking: bi-encoder vs cross-encoder",
  "Bi-encoder: separate encodings, precomputed, fast, first stage. Cross-encoder: query and passage together, one score, accurate, slow, reranks the top-k.",
  [
    S("c12-why", "why", "The first search is fast but rough",
      st(chip("q", "question", 200, 200), chip("c", "chunk", 200, 400), chip("vq", "vector", 560, 200), chip("vc", "vector", 560, 400),
        label("never", "never see each other", 800, 300, { tone: "look", hidden: true })),
      [
        R("Our search so far embeds the question and each chunk separately. A chunk's vector is made without ever seeing the question, which is why it can be made in advance and searched fast.", [arrow("q", "vq"), arrow("c", "vc"), appear("never")]),
        R("But it is rough. Details such as 'not', a number, or which sentence answers the question get squeezed into one list. ++Can we look again, carefully, at just the best few?++", []),
      ], { source: `${NOTES} p. 9 §3.8` }),
    S("c12-picture", "picture", "Picture a job hiring round",
      st(box("cv", "10,000 CVs", 160, 300), box("sl", "shortlist: 100", 500, 300, H), box("iv", "interviews → hire 5", 840, 300, { w: 260, hidden: true })),
      [
        R("A company gets 10,000 CVs. Interviewing everyone would take a year.", [mark("cv")]),
        R("So a quick filter makes a shortlist of 100. Then careful interviews pick the best 5. ++Cheap check for everyone, careful check for a few.++", [unmark("cv"), appear("sl", "iv"), arrow("cv", "sl"), arrow("sl", "iv")], "Pehle shortlist, phir interview."),
      ], { source: "New analogy" }),
    S("c12-build1", "build", "Two ways to score a question and a chunk",
      st(label("w1", "way 1", 250, 40), chip("q", "question", 150, 110), chip("c", "chunk", 360, 110),
        box("e1", "encoder", 150, 240, H), box("e2", "encoder", 360, 240, H),
        chip("v1", "vector", 150, 360, H), chip("v2", "vector", 360, 360, H), box("cs", "cosine", 255, 480, H),
        label("w2", "way 2", 720, 40, H), chip("j", "[CLS] question [SEP] chunk", 720, 110, H),
        box("tf", "one Transformer", 720, 260, H), chip("sc", "score 0.93", 720, 410, H)),
      [
        R("Way 1: encode the question and the chunk separately, then compare the vectors with cosine. Chunk vectors are made once, in advance.", [appear("e1", "e2", "v1", "v2", "cs"), arrow("q", "e1"), arrow("c", "e2"), arrow("e1", "v1"), arrow("e2", "v2"), arrow("v1", "cs"), arrow("v2", "cs")]),
        R("Way 2: glue the question and the chunk into one input, [CLS] question [SEP] chunk, and run it through one Transformer. It outputs one relevance score.", [appear("w2", "j", "tf", "sc"), arrow("j", "tf"), arrow("tf", "sc")]),
        R("Inside way 2, ++every question word can attend to every chunk word++, as in BERT. It notices 'not', numbers and exact matches, so its scores are better.", [mark("tf")]),
        R("But nothing is done in advance: each new question needs a fresh pass per chunk.", [unmark("tf"), mark("sc")]),
      ], { source: `${NOTES} p. 9 §3.8` }),
    S("c12-build2", "build", "Count the cost, then use both",
      st(code("c1", "way 2 on every chunk: 10,000,000 passes per question", 500, 60),
        code("c2", "way 1 → top 100, then way 2 on 100: 100 passes", 500, 140, H),
        box("p1", "10,000,000 chunks", 130, 330, H), box("p2", "way 1: top 100", 390, 330, H), box("p3", "way 2: re-score", 640, 330, H), box("p4", "best 5", 870, 330, H)),
      [
        R("Way 2 on a 10-million-chunk collection means 10 million Transformer passes for one question. Far too slow.", [mark("c1")]),
        R("So use both. Way 1, with an ANN index, quickly finds the top 100. Way 2 then reads only those 100: 100 passes.", [unmark("c1"), appear("c2")]),
        R("The pipeline: 10 million chunks → way 1 keeps 100 → way 2 re-scores them → the best 5 go to the answer. ++Fast where there is a lot, careful where there is little.++", [appear("p1", "p2", "p3", "p4"), arrow("p1", "p2"), arrow("p2", "p3"), arrow("p3", "p4")]),
      ], { source: `${NOTES} p. 9 §3.8 (two-stage figure); numbers are a new example` }),
    S("c12-name", "name", "Name it: bi-encoder, cross-encoder, reranking",
      st(box("b", "way 1", 250, 200), box("x", "way 2", 750, 200), code("ts", "top-k → re-score → best", 500, 400)),
      [
        R("Way 1 is a **bi-encoder**: two separate encodings. Way 2 is a **cross-encoder**: the question and passage cross inside one model.", [set("b", "bi-encoder"), set("x", "cross-encoder")]),
        R("Re-scoring the top-k with a more careful model is **reranking**.", [mark("ts")]),
        R("Retrieving with one model and reranking with another is **two-stage retrieval**, your teacher's 'Query → Bi-encoder top-k → Cross-encoder rerank → Best passages'.", [unmark("ts")]),
      ], { source: `${NOTES} p. 9 §3.8` }),
    S("c12-watch", "watchout", "Watch out: the cross-encoder never searches everything",
      tbl("bicross", { hidden: cells(BCR, ["bi-encoder", "cross-encoder"]) }),
      [
        R("Here is the comparison table for part (a) of the long question. Input and output first.", [appear(...cells(BCR.slice(0, 2), ["bi-encoder", "cross-encoder"]))]),
        R("The key row: bi-encoder passage vectors can be precomputed; cross-encoder scores cannot. So the bi-encoder is fast and the cross-encoder slow, but more accurate.", [appear(...cells(BCR.slice(2, 5), ["bi-encoder", "cross-encoder"])), mark("precompute passages?:cross-encoder")]),
        R("!!Using a cross-encoder to search the whole corpus is the trap.!! Its role is only to rerank the top few dozen.", [unmark("precompute passages?:cross-encoder"), appear(...cells(BCR.slice(5), ["bi-encoder", "cross-encoder"]))]),
      ], { source: "Block 10 notes, Reranking table; Sample Paper Section A Q35" }),
    S("c12-check", "check", "Check: what can be done in advance?",
      tbl("bicross", { hidden: cells(["precompute passages?"], ["bi-encoder", "cross-encoder"]) }),
      [R("Think about which outputs depend on the question.")],
      {
        check: {
          prompt: "Which of these can be computed before any question arrives?",
          options: [
            "The bi-encoder's passage vectors",
            "The cross-encoder's score for each passage",
            "The cross-encoder's joint [CLS] question [SEP] passage outputs",
            "Both models' outputs, since both use Transformers",
          ],
          answer: 0,
          why: "A bi-encoder encodes each passage on its own, so its vectors do not depend on the question and can be stored in advance. A cross-encoder's input contains the question, so nothing can be computed until the question arrives. That is why it only reranks a short list.",
          wrong: { 1: "The cross-encoder's score depends on the question, which is part of its input.", 2: "The joint input contains the question text, so it cannot exist before the question.", 3: "Using a Transformer is not the point; what matters is whether the question is part of the input." },
        },
        source: `${NOTES} p. 9 §3.8; p. 10 checkpoint 5`,
      }),
    S("c12-exam", "exam", "Exam line: why the cross-encoder only reranks",
      st(code("a", "bi-encoder top-k → cross-encoder rerank → best", 500, 250)),
      [
        R("[[A cross-encoder must process every query–passage pair jointly, so passage embeddings cannot be precomputed and scoring millions is too slow.]] That is sample paper Q35's answer."),
        R("So use a bi-encoder (or hybrid search) for the top-k, then a cross-encoder to rerank them. It improves the ranking because question and passage words attend to each other."),
      ], { source: "Sample Paper Section A Q35; LLM Notes p. 10 checkpoint 5" }),
  ]);

// =====================================================================
// c13 · One full question: Sample Paper Section B Q15 (faded)
// =====================================================================
C("c13", "One full question, start to finish",
  "Section B Q15: (a) bi vs cross table; (b) HNSW and IVF with M, efSearch, nprobe; (c) nlist + nprobe × N/nlist; (d) a hybrid query.",
  [
    S("c13-why", "why", "The block's long question",
      st(box("a", "(a) bi vs cross", 270, 150, { w: 380 }), box("b", "(b) HNSW, IVF, knobs", 730, 150, { w: 380 }),
        box("c", "(c) IVF cost", 270, 330, { w: 380 }), box("d", "(d) hybrid example", 730, 330, { w: 380 })),
      [
        R("The sample paper's long question on this block is Section B Q15. It has four parts, and you have now seen every piece.", [mark("a", "b", "c", "d")]),
        R("(a) bi-encoder vs cross-encoder, and why both; (b) how HNSW and IVF work, with efSearch, M and nprobe; (c) an IVF cost estimate; (d) hybrid search with an example. ++First a worked answer, then blanks, then your turn.++", [unmark("a", "b", "c", "d")]),
      ], { source: "Sample Paper Section B Q15" }),
    S("c13-build1", "build", "Worked: parts (a) and (c)",
      st(code("a1", "(a) bi: separate, precomputed, fast → top-k", 500, 50),
        code("a2", "cross: joint pair, one score, slow → rerank", 520, 110, H),
        code("c1", "(c) per list = 1,000,000 / 1,000 = 1,000", 500, 230, H),
        code("c2", "compared = 1,000 + 10 × 1,000 = 11,000", 520, 290, H),
        code("c3", "brute force 1,000,000 → ≈ 91× fewer", 520, 350, H),
        label("tr", "trade-off: a neighbour in an unprobed list is missed", 500, 440, { tone: "reason", hidden: true })),
      [
        R("Part (a) in two lines: the bi-encoder encodes separately, precomputes passages and is fast, so it finds the top-k.", [mark("a1")]),
        R("The cross-encoder reads each pair jointly and gives one score: accurate but slow, so it reranks. Add the table from the reranking concept.", [unmark("a1"), appear("a2")]),
        R("Part (c), your teacher's numbers: 1,000,000 vectors in 1,000 lists is 1,000 per list. Then 1,000 centroids + 10 × 1,000 = 11,000.", [appear("c1", "c2")]),
        R("Against 1,000,000 for brute force (checking every vector), that is about 91 times fewer. ++End with the trade-off sentence++, which earns the explanation mark.", [appear("c3", "tr")]),
      ], { source: "Sample Paper Section B Q15(a), (c)" }),
    S("c13-build2", "build", "Blanks: the same steps, new numbers",
      st(label("g", "N = 20,000,000 · nlist = 4,000 · nprobe = 8", 500, 40),
        code("b1", "per list = 20,000,000 / 4,000 = ?", 500, 110),
        code("b2", "centroids = ?", 500, 190),
        code("b3", "probed = 8 × 5,000 = ?", 500, 270),
        code("b4", "total = 4,000 + 40,000 = ?", 500, 350),
        code("b5", "speed-up = 20,000,000 / 44,000 ≈ ?", 500, 430)),
      [
        R("Your turn to fill each blank. Work it on paper, then press Continue to check one line at a time. First: the vectors per list.", []),
        R("20,000,000 ÷ 4,000 = 5,000 vectors in each list.", [set("b1", "per list = 20,000,000 / 4,000 = 5,000")]),
        R("Centroid comparisons: one per list, so 4,000.", [set("b2", "centroids = 4,000")]),
        R("Probed vectors: 8 lists × 5,000 = 40,000.", [set("b3", "probed = 8 × 5,000 = 40,000")]),
        R("Total: 4,000 + 40,000 = 44,000 distance computations.", [set("b4", "total = 4,000 + 40,000 = 44,000")]),
        R("Speed-up: 20,000,000 ÷ 44,000 ≈ 455 times fewer than brute force. Then write the trade-off sentence.", [set("b5", "speed-up = 20,000,000 / 44,000 ≈ 455×")], "Teen line: per list, total, speed-up."),
      ], { source: "Block 10 notes, Practice Q3 (adapted from Sample Paper Section A Q34)" }),
    S("c13-build3", "build", "With support: parts (b) and (d)",
      st(code("i1", "(b) IVF: k-means → nlist lists → search ___", 500, 70),
        code("h1", "HNSW: layers; top → ___ hops → drop", 500, 160),
        code("k1", "raise efSearch or nprobe: ___", 500, 250),
        code("d1", "(d) query: ___ + ___ → fuse", 500, 360),
        label("tip", "write your words first, then press Continue", 500, 460, { tone: "muted" })),
      [
        R("Now the two describe-it parts. Fill each blank on paper before you continue.", []),
        R("IVF: search only the nprobe nearest lists, chosen by comparing the query with the centroids.", [set("i1", "(b) IVF: k-means → nlist lists → search nprobe nearest")]),
        R("HNSW: greedy hops toward the query on each layer, then drop a layer.", [set("h1", "HNSW: layers; top → greedy hops → drop")]),
        R("Raising efSearch or nprobe gives higher recall but slower queries. M is links per node: better recall, more memory.", [set("k1", "raise efSearch or nprobe: recall ↑, speed ↓")]),
        R("(d): an exact code for BM25 plus an idea for dense search, for example 'policy FIN-204' + 'refund for cancelled orders', fused with RRF.", [set("d1", "(d) query: FIN-204 (BM25) + refund idea (dense) → fuse")]),
      ], { source: "Sample Paper Section B Q15(b), (d)" }),
    S("c13-name", "name", "Name it: the answer layout",
      st(code("l1", "(a) table: input · output · precompute · speed · role", 500, 100),
        code("l2", "(b) IVF steps + HNSW steps + knob table", 500, 200),
        code("l3", "(c) per list · total · speed-up · trade-off", 500, 300),
        code("l4", "(d) one query, two matches, RRF", 500, 400)),
      [
        R("A full answer has four labelled parts. (a) is a comparison table: input, output, precompute, speed, accuracy and role.", [mark("l1")]),
        R("(b) is two short procedures plus the knob table. (c) is the three-line arithmetic with a trade-off sentence. (d) is one concrete query with an exact code and a paraphrase.", [unmark("l1"), mark("l2", "l3", "l4")]),
        R("Label each part clearly: a marker scans for (a), (b), (c), (d).", [unmark("l2", "l3", "l4")]),
      ], { source: "Sample Paper Section B Q15" }),
    S("c13-check", "check", "Check: a fresh part (c)",
      st(code("g", "N = 5,000,000   nlist = 500   nprobe = 4", 500, 250)),
      [R("Count centroids plus probed vectors, as in part (c).")],
      {
        check: {
          prompt: "Including centroid comparisons, how many distance computations per query?",
          options: ["40,500", "40,000", "10,500", "504"],
          answer: 0,
          why: "Per list: 5,000,000 ÷ 500 = 10,000 vectors. Probing 4 lists compares 4 × 10,000 = 40,000. Add the 500 centroid comparisons: 40,500. Against 5,000,000 for brute force, that is about 123 times fewer.",
          wrong: { 1: "40,000 forgets the 500 centroid comparisons.", 2: "10,500 probes only one list. nprobe = 4, so four lists of 10,000.", 3: "504 adds 4 as if each list held one vector. Each list holds 10,000." },
        },
        source: "New example in the style of Sample Paper Section B Q15(c)",
      }),
    S("c13-exam", "exam", "Exam line: practise the long question",
      st(code("a", "(a) table · (b) steps · (c) sums · (d) query", 500, 250)),
      [
        R("[[Section B Q15 is this block's long question: a table for (a), two procedures and the knobs for (b), the arithmetic for (c), a concrete query for (d).]]"),
        R("Practise (c) until the three lines are automatic, and learn the knob table. Both are quick marks."),
      ], { source: "Sample Paper Section B Q15" }),
  ]);

// =====================================================================
// c14 · Recap and exam card
// =====================================================================
C("c14", "Recap and the exam card",
  "Cosine in three lines, the measures table, the IVF count, RRF, and the bi/cross table.",
  [
    S("c14-recap1", "recap", "Recap: from text to a score",
      st(code("r1", "text → embedding (dense, d numbers)", 500, 70),
        code("r2", "cos = u·v / (‖u‖ ‖v‖)", 500, 160),
        code("r3", "distance: smaller is better", 500, 250),
        code("r4", "unit: ‖u − v‖² = 2 − 2cos", 500, 340),
        code("r5", "normalise → dot = cos → all agree", 500, 430)),
      [
        R("An embedding model turns a text into a dense list of d numbers; similar meanings land close. Sentences come from a sentence encoder, documents from chunks.", [mark("r1")]),
        R("Cosine compares directions: dot product over both norms. Dot product and Euclidean distance also feel magnitude, so they can disagree. Normalise, and all three give the same ranking.", [unmark("r1"), mark("r2", "r5")]),
      ], { source: `${NOTES} pp. 8–9` }),
    S("c14-recap2", "recap", "Recap: from one score to a search engine",
      st(code("s1", "BM25: exact IDs · dense: paraphrases", 500, 70),
        code("s2", "hybrid: RRF = Σ 1/(60 + rank)", 500, 160),
        code("s3", "vector database: vector + payload", 500, 250),
        code("s4", "ANN: less recall, much faster", 500, 340),
        code("s5", "bi-encoder top-k → cross-encoder", 500, 430)),
      [
        R("Semantic search embeds chunks once and each question at query time. BM25 catches exact codes; hybrid search fuses both lists by rank.", [mark("s1", "s2")]),
        R("A vector database keeps each vector with its payload. ANN indexes (IVF with nlist and nprobe, HNSW with M and efSearch) trade a little recall for speed. A cross-encoder reranks the bi-encoder's top-k.", [unmark("s1", "s2"), mark("s4", "s5")]),
      ], { source: `${NOTES} p. 9` }),
    S("c14-exam", "exam", "Exam card",
      st(code("e1", "cos: dot · norms · divide (0.8)", 500, 70),
        code("e2", "‖a − b‖² = 2 − 2cos (0.4)", 500, 160),
        code("e3", "IVF: nlist + nprobe × N/nlist", 500, 250),
        code("e4", "RRF: Σ 1/(60 + rank)", 500, 340),
        code("e5", "cross-encoder: rerank only", 500, 430)),
      [
        R("[[Numericals: cosine in three lines; ‖a − b‖² = 2 − 2cos for unit vectors; the IVF count with centroids; an RRF table.]]"),
        R("[[Theory: embedding definition; dense vs sparse with the FIN-204 example; what ANN trades; HNSW and IVF knobs; why a cross-encoder only reranks.]] Then go to Practice."),
      ], { source: "Block 10 notes, Exam recipe" }),
  ]);

// ---------- glossary ----------
const glossary = {
  "embedding": "A fixed-length list of numbers (a vector) that stands for a piece of text, placed so that similar meanings are close.",
  "embedding model": "A trained model that turns text into an embedding: f(text) = e ∈ ℝ^d.",
  "dimension": "d, how many numbers are in each embedding (often 384, 768 or 1536).",
  "dense": "Almost every number is non-zero and learned; the opposite of a long, mostly-zero one-hot or count vector.",
  "embedding space": "All possible embeddings; each text is one point in it, and nearby points mean similar meaning.",
  "sentence embedding": "One embedding for a whole sentence.",
  "document embedding": "One embedding for a document or a part (chunk) of it.",
  "mean pooling": "Averaging the token vectors, number by number, to get one sentence vector. Cheap, but ignores word order.",
  "sentence encoder": "A Transformer (e.g. Sentence-BERT) that reads the whole sentence and pools its outputs into one vector, trained so paraphrases land close.",
  "chunk": "A short piece of a document (a few hundred words) that gets its own embedding.",
  "cosine similarity": "cos(u, v) = u·v / (‖u‖ ‖v‖): the cosine of the angle between two vectors, from −1 (opposite) through 0 (unrelated) to 1 (same direction).",
  "dot product": "u · v = Σ uᵢvᵢ: multiply matching numbers and add. Grows with vector length.",
  "norm": "The length of a vector, ‖u‖ = √(Σ uᵢ²).",
  "unit vector": "A vector of length (norm) 1.",
  "normalise": "Divide a vector by its norm so it becomes a unit vector; its direction does not change.",
  "Euclidean distance": "The straight-line distance √Σ(uᵢ − vᵢ)² between two vector tips. Smaller means more similar.",
  "magnitude": "A vector's length, its norm. Dot product and Euclidean distance depend on it; cosine does not.",
  "semantic search": "Retrieving text by meaning: embed every chunk once, embed the question, return the most similar chunks.",
  "dense retrieval": "Semantic search with dense embeddings, ranked by cosine or dot product.",
  "top-k": "Returning the k highest-scoring results.",
  "sparse retrieval": "Retrieval by the exact words a text contains; its vectors are vocabulary-long and mostly zeros (TF-IDF, BM25).",
  "BM25": "The standard sparse scorer: TF-IDF with term-frequency saturation and length normalisation.",
  "term-frequency saturation": "In BM25, each extra repeat of a word adds less than the one before.",
  "length normalisation": "In BM25, a word in a long passage counts less than the same word in a short one.",
  "vector database": "A store built to keep vectors with their payloads and find the nearest vectors fast.",
  "payload": "The data kept with each vector: text, source, page, date, permissions.",
  "metadata": "Data about the data (source, date, permissions) used to filter search results.",
  "exact search": "Comparing the query with every stored vector: always right, slow at scale.",
  "ANN": "Approximate nearest neighbour search: an index checks only a smart subset of vectors, much faster, may miss some true neighbours.",
  "recall": "The share of the true nearest neighbours (or relevant items) that a search actually finds.",
  "product quantization": "PQ: compressing each vector into short codes, so it takes less memory and distances are cheaper.",
  "IVF": "Inverted file index: k-means clusters; search only the lists whose centroids are nearest the query.",
  "centroid": "The centre (average) of a cluster of vectors.",
  "k-means": "A clustering method that splits vectors into k groups around k centroids.",
  "nlist": "In IVF, the number of clusters (lists).",
  "nprobe": "In IVF, how many of the nearest lists are searched per query. Larger: better recall, slower.",
  "HNSW": "Hierarchical Navigable Small World: a multi-layer graph searched greedily from the top layer down.",
  "greedy search": "Always moving to the neighbour that is closest to the query, until none is closer.",
  "M": "In HNSW, the number of links per node. Larger: better recall, more memory, slower build.",
  "efConstruction": "In HNSW, the candidate list size while building the graph.",
  "efSearch": "In HNSW, the candidate list size while searching. Larger: higher recall, slower queries.",
  "hybrid search": "Running sparse (BM25) and dense retrieval together and fusing their ranked lists.",
  "fusion": "Combining several ranked lists into one.",
  "RRF": "Reciprocal rank fusion: score(d) = Σ 1/(k + rank of d), usually k = 60; a missing document scores 0 from that list.",
  "bi-encoder": "Encodes the query and each passage separately into vectors; passage vectors are precomputed, so search is fast.",
  "cross-encoder": "Reads the query and one passage together and outputs one relevance score: accurate but slow.",
  "reranking": "Re-scoring the top-k results with a more careful model, usually a cross-encoder.",
  "two-stage retrieval": "A fast retriever finds the top-k, then a reranker orders them: query → bi-encoder top-k → cross-encoder → best passages.",
};

const walk = {
  version: 2,
  title: "Embeddings and semantic search",
  glossary,
  concepts,
  data: { tables },
};
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`wrote walk.json: ${concepts.length} concepts, ${n} scenes, ${Object.keys(tables).length} tables`);
