// Generates walk.json for NLP block 02, word embeddings (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/nlp/walk-brief.md).
// Edit this file, then run:  node lessons/nlp-02-word-embeddings/build_walk.mjs
// and check with:            node lessons/nlp-02-word-embeddings/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Element sizes come from web/lib/walk/model.ts (elSize), the same formula the
// verifier and the renderer use.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { elSize } from "../../web/lib/walk/model.ts";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), char = E("char"), slot = E("slot");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const R = (txt, moves, hinglish) => {
  const r = { text: txt };
  if (hinglish) r.hinglish = hinglish;
  if (moves && moves.length) r.moves = moves;
  return r;
};
const appear = (...ids) => ({ do: "appear", ids: ids.flat() });
const hide = (...ids) => ({ do: "hide", ids: ids.flat() });
const dim = (...ids) => ({ do: "dim", ids: ids.flat() });
const undim = (...ids) => ({ do: "undim", ids: ids.flat() });
const mark = (...ids) => ({ do: "mark", ids: ids.flat() });
const unmark = (...ids) => ({ do: "unmark", ids: ids.flat() });
const group = (ids, into) => ({ do: "group", ids, into });
const fly = (id, to) => ({ do: "fly", id, to });
const trace = (...path) => ({ do: "trace", path: path.flat() });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids: ids.flat(), tone: t });

// Lay out elements in one row centred on cx, with `gap` between their boxes.
// specs: [maker, id, text, opts?]
function row(y, specs, gap = 24, cx = 500) {
  const els = specs.map(([mk, id, t, o = {}]) => mk(id, t, 0, y, o));
  const ws = els.map((e) => elSize(e.type, e.text, e.w).w);
  const total = ws.reduce((a, b) => a + b, 0) + gap * (els.length - 1);
  let x = cx - total / 2;
  els.forEach((e, i) => { e.x = Math.round(x + ws[i] / 2); x += ws[i] + gap; });
  return els;
}

// ---------- table helpers ----------
const tables = {};
const T = (name, cols, rows, extra = {}) => {
  tables[name] = { ...extra, cols, rows: rows.map(([head, ...cells]) => ({ head, cells: cells.map(String) })) };
  return name;
};
const tst = (ref, o = {}) => ({ kind: "table", ref, ...o });
const cellsOf = (name, head) => tables[name].cols.map((c) => `${head}:${c}`);
const rowIds = (name, head) => [head, ...cellsOf(name, head)];
const allRows = (name) => tables[name].rows.flatMap((r) => rowIds(name, r.head));

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const SRC = {
  we: (p) => `Lecture WordEmbeddings.pdf p. ${p}`,
  ge: (p) => `Lecture "Glove and ELMO.pdf" p. ${p}`,
  l3: (p) => `L3 worksheet (Word2Vec) p. ${p}`,
  sp: (q) => `NLP Practice Sample Paper ${q}`,
  mt: (q) => `Mid-term ${q} (portal/mid-term.md)`,
};

// =====================================================================
// c01 · Word representations
// =====================================================================
const famStage = (named = false) => st(
  box("fam1", named ? "Count it" : "Count it", 250, 90, { w: 260 }),
  box("fam2", "Learn it", 750, 90, { w: 260 }),
  chip("cb", "bag of words", 250, 200, H), chip("tf", "TF-IDF", 250, 280, H),
  label("l1", "reads a huge pile of text", 750, 190, H),
  label("l2", "keeps adjusting its numbers", 750, 240, H),
  label("l3", "similar use → similar numbers", 750, 290, { tone: "reason", hidden: true }),
  label("cmpl", "counting: good, excellent unrelated", 250, 420, { tone: "trap", hidden: true }),
  label("cmpr", "learning: good ≈ excellent", 750, 420, { tone: "reason", hidden: true }),
);
C("c01", "Word representations: count or learn",
  "A word representation maps each word to a vector; name the two families, count-based and learned by a neural network.",
  [
    S("c01-why", "why", "A model can only do arithmetic",
      st(code("rev", "The food is good", 500, 100),
        chip("wgood", "good", 330, 260, H),
        box("q", "[ ?, ?, ?, … ]", 640, 260, H),
        box("model", "learning program", 500, 430, H),
        label("lm", "it can only add and multiply numbers", 500, 500, H)),
      [
        R("Say you want a program that tells happy reviews from angry ones. A review arrives: `The food is good`. The program learns by adding and multiplying numbers. It has no idea what to do with the letters g, o, o, d.",
          [mark("rev"), appear("model", "lm")]),
        R("So every word must first become ==a list of numbers==. Here `good` needs its list.",
          [appear("wgood", "q"), arrow("wgood", "q")]),
        R("This whole block asks one question: ++which numbers should a word get, so that its meaning survives?++",
          [], "Model sirf numbers samajhta hai, letters nahi."),
      ], { source: SRC.we(5) }),
    S("c01-build", "build", "Two families of answers", famStage(),
      [
        R("The first family just counts. Give each word a slot, then count which words appear. You met two members in block 01: bag of words and TF-IDF.",
          [appear("cb", "tf")]),
        R("The second family learns. A program with many adjustable numbers reads a huge pile of text. It keeps adjusting until ==words used in similar ways get similar numbers==.",
          [appear("l1", "l2", "l3")]),
        R("Why bother learning? Counting is blind: `good` and `excellent` get unrelated numbers. ++Learned numbers can show that the two words are alike++, and every task built on top gets that for free.",
          [appear("cmpl", "cmpr")]),
      ], { source: SRC.we(5) }),
    S("c01-name", "name", "Name it: vector, word representation, corpus",
      st(famStage().items,
        code("vec", "good → [0.21, −0.40, 0.88, …]", 500, 520, H)),
      [
        R("The list of numbers for one word is its **vector**. How you choose those numbers is the **word representation**. Every NLP system needs one before it can do anything else.",
          [appear("vec"), mark("vec")]),
        R("The big pile of text you learn from is the **corpus**. The first family is the **count-based method**. The second uses a **neural network**: a program of adjustable numbers that learns from examples.",
          [set("fam1", "count-based"), set("fam2", "neural network")]),
      ], { source: SRC.we(5) }),
    S("c01-exam", "exam", "Exam line: two families",
      st(code("e1", "word → vector", 500, 120),
        box("e2", "count-based", 300, 270, { w: 280 }), box("e3", "neural network", 700, 270, { w: 280 }),
        label("e4", "bag of words, TF-IDF", 300, 350), label("e5", "learned from a corpus", 700, 350)),
      [
        R("[[Define: a word representation maps each word to a vector. Name both families: count-based and learned by a neural network.]]"),
        R("Her lecture diagram shows exactly this split: 'Count or frequency' on one side and 'Deep Learning Trained Model' on the other. The rest of this block walks down both sides, one method at a time."),
      ], { source: SRC.we(5) }),
  ]);

// =====================================================================
// c02 · One-hot encoding and its limitations
// =====================================================================
const VOC = ["The", "food", "is", "good", "bad", "Pizza", "Amazing"];
const onehot = (w) => VOC.map((v) => (v === w ? 1 : 0));
T("oh7", VOC, VOC.map((w) => [w, ...onehot(w)]));
T("d1", VOC, ["The", "food", "is", "good"].map((w) => [w, ...onehot(w)]));
const ohRest = ["is", "good", "bad", "Pizza", "Amazing"];
C("c02", "One-hot encoding and its limitations",
  "With a 7-word vocabulary, \"The food is good\" is a 4 × 7 one-hot matrix; list the limits: sparse, no fixed size, no meaning, OOV.",
  [
    S("c02-why", "why", "The simplest idea: one slot per word",
      st(code("d1", "D1: The food is good", 500, 110),
        code("d2", "D2: The food is bad", 500, 185),
        code("d3", "D3: Pizza is Amazing", 500, 260),
        label("idea", "one slot per different word", 500, 370, { tone: "look", hidden: true }),
        code("ex", "good → 0 0 0 1 0 0 0", 500, 450, H)),
      [
        R("Her lecture starts with three tiny reviews, D1, D2 and D3. We want numbers for every word in them, using the simplest count-based method possible.",
          [mark("d1", "d2", "d3")]),
        R("Give every different word its own slot. A word's vector is then ==a 1 in its own slot and 0 everywhere else==. ++There is nothing to learn and nothing to tune++, which is why every course starts here.",
          [unmark("d1", "d2", "d3"), appear("idea", "ex")]),
      ], { source: SRC.we(1) }),
    S("c02-build1", "build", "Seven words, seven slots",
      tst("oh7", { hidden: allRows("oh7") }),
      [
        R("First collect every different word across the three reviews. `The`, `food` and `is` repeat, so there are 7 different words. Each gets one column, in a fixed order."),
        R("`The` gets a 1 under its own column and 0 under the other six.",
          [appear(rowIds("oh7", "The")), mark("The:The")]),
        R("`food` gets its 1 one column further right.",
          [unmark("The:The"), appear(rowIds("oh7", "food")), mark("food:food")]),
        R("Every word follows the same rule: seven numbers, ++exactly one 1++. The position of the 1 tells you which word it is.",
          [unmark("food:food"), appear(ohRest.flatMap((w) => rowIds("oh7", w)))], "Har word ka apna ek khana."),
      ], { source: SRC.we(1) }),
    S("c02-build2", "build", "A review becomes a grid",
      tst("d1", { hidden: allRows("d1"), reason: "D1 = The food is good → 4 × 7" }),
      [
        R("Now a whole review. D1 has 4 words. Each word becomes its 7-number row, so D1 becomes ==4 rows of 7 numbers==: a 4 × 7 grid.",
          [appear(allRows("d1"))]),
        R("D3, `Pizza is Amazing`, has only 3 words, so it becomes 3 × 7. ++Most learning programs need every input to be the same size++, but here the size changes with the sentence.",
          [set("reason", "D3 = Pizza is Amazing → 3 × 7, a different size"), tone("trap", "reason")]),
      ], { source: SRC.we("1–2") }),
    S("c02-build3", "build", "Two more problems: zeros and strangers",
      st(code("big", "50,000 words → 49,999 zeros + one 1", 500, 130),
        label("bigl", "almost every number is wasted", 500, 200, { tone: "trap", hidden: true }),
        code("test", "New review: The Burger is good", 500, 330, H),
        label("nob", "Burger: no column, no numbers", 500, 400, { tone: "trap", hidden: true })),
      [
        R("A real word list has about 50,000 words. Then each word is 49,999 zeros and a single 1. ==Almost every number is wasted==, and a model fed so many empty numbers tends to memorise its training data instead of learning, which is called over-fitting.",
          [appear("bigl")]),
        R("Next, a new review arrives after the columns were fixed: `The Burger is good`. `Burger` was never seen, so !!it has no column at all!!. The method simply has no numbers for it.",
          [appear("test", "nob"), mark("test")]),
      ], { source: SRC.we(2) }),
    S("c02-build4", "build", "No two words look alike",
      st(code("vf", "food  = 0 1 0 0 0 0 0", 500, 110),
        code("vp", "Pizza = 0 0 0 0 0 1 0", 500, 180),
        code("vx", "×     = 0 0 0 0 0 0 0", 500, 260, H),
        code("vs", "add up → 0", 500, 330, H),
        code("vg", "food · good = 0    food · bad = 0", 500, 450, H)),
      [
        R("To compare two words, multiply their lists position by position, then add up. Take `food` and `Pizza`.",
          [mark("vf", "vp")]),
        R("Their 1s sit in different columns, so every product is 0, and the sum is 0.",
          [unmark("vf", "vp"), appear("vx", "vs"), mark("vs")]),
        R("Try `food` with `good`, or `food` with `bad`, written food · good: also 0. ++Every pair of different words scores exactly 0++, so `good` looks no closer to `great` than to `bad`. The numbers carry no meaning.",
          [unmark("vs"), appear("vg")]),
      ], { source: `${SRC.we(2)}; ${SRC.mt("Q4 R1")}` }),
    S("c02-name", "name", "Name it: one-hot, vocabulary, sparse, OOV, dot product",
      st(box("p1", "mostly zeros", 160, 150, { w: 260 }), box("p2", "size changes", 440, 150, { w: 260 }),
        box("p3", "no meaning", 160, 290, { w: 260 }), box("p4", "unseen word", 440, 290, { w: 260 }),
        code("hot", "good → 0 0 0 1 0 0 0", 790, 150, { w: 380 }),
        code("v7", "V = 7", 790, 290, H)),
      [
        R("Giving each word a 1 in its own slot is **one-hot encoding**. The list of all different words is the **vocabulary**; its size is written V. Here V = 7.",
          [appear("v7")]),
        R("A list that is almost all zeros is a **sparse vector**. A word that is not in the vocabulary is **out of vocabulary**, or OOV.",
          [set("p1", "sparse"), set("p4", "OOV")]),
        R("Multiply-and-add is the **dot product**, written a · b. Two different one-hot vectors always have dot product 0, which is the no-meaning problem.",
          [set("p3", "dot product 0"), set("p2", "no fixed size")]),
      ], { source: SRC.we("1–2") }),
    S("c02-check", "check", "Check: the meaning problem",
      st(code("vf", "food  = 0 1 0 0 0 0 0", 500, 200), code("vp", "Pizza = 0 0 0 0 0 1 0", 500, 280)),
      [R("One question on what you just saw with `food` and `Pizza`.")],
      {
        check: {
          prompt: "Why can one-hot encoding not show that `good` is closer to `great` than to `bad`?",
          options: [
            "Any two different words have dot product 0",
            "The vectors are too short",
            "The vocabulary is sorted alphabetically",
            "The 1 sits in the wrong column",
          ],
          answer: 0,
          why: "Each word's single 1 sits in its own column, so two different words never share a non-zero position. Every product is 0 and the dot product is 0 for every pair. good–great scores the same as good–bad, so similarity is invisible. The mid-term calls this 'orthogonal by construction'.",
          wrong: {
            1: "The opposite: one-hot vectors are very long (V numbers). Length is the sparsity problem, not the meaning problem.",
            2: "Column order does not matter; any order gives dot product 0 for different words.",
            3: "Each word's 1 is in its own column by design. That is exactly why no two words overlap.",
          },
        },
        source: SRC.mt("Q4"),
      }),
    S("c02-exam", "exam", "Exam line: shape and four limits",
      st(code("sh", "The food is good → 4 × 7", 500, 120),
        row(260, [[box, "x1", "sparse"], [box, "x2", "no fixed size"], [box, "x3", "no meaning"], [box, "x4", "OOV"]], 30)),
      [
        R("[[With the 7-word vocabulary, \"The food is good\" is a 4 × 7 one-hot matrix.]] Rows are the sentence's words; columns are vocabulary slots. Never write 7 × 4."),
        R("[[List four limits: sparse (over-fitting), no fixed-size input, no semantic meaning, OOV.]] Her one advantage: easy to implement, for example scikit-learn's OneHotEncoder."),
      ], { source: SRC.we("1–2") }),
  ]);

// =====================================================================
// c03 · Word embeddings
// =====================================================================
T("feat", ["Boy", "Girl", "King", "Queen", "Apple", "Mango"], [
  ["Gender", -1, 1, -0.92, 0.93, 0.01, 0.05],
  ["Royal", 0.01, 0.02, 0.95, 0.96, -0.02, 0.02],
  ["Age", 0.03, 0.02, 0.75, 0.68, 0.95, 0.96],
  ["Food", "–", "–", "–", "–", 0.91, 0.92],
].map((r) => r.map((v) => (typeof v === "number" && v < 0 ? "−" + String(-v) : v))));
C("c03", "Word embeddings",
  "Define a word embedding: a dense, real-valued vector learned from a corpus, such that words closer in the vector space are similar in meaning.",
  [
    S("c03-why", "why", "We want closeness to mean something",
      st(chip("g", "good", 200, 160), chip("ex", "excellent", 500, 460), chip("b", "bad", 800, 160),
        slot("sx", "", 230, 270, { w: 200 }),
        label("lab", "one-hot: all equally far apart", 500, 560, { tone: "trap" })),
      [
        R("One-hot keeps every word in its own private slot, so `good`, `excellent` and `bad` are all exactly as far apart as each other.",
          [mark("g", "ex", "b")]),
        R("We want the opposite: ==words with similar meaning should get similar numbers==, so `excellent` moves next to `good`, and `bad` stays away.",
          [unmark("g", "ex", "b"), fly("ex", "sx"), set("lab", "wanted: similar meaning, nearby"), tone("reason", "lab")]),
        R("We also want short lists: 50 to 300 numbers instead of 50,000, ++with every number in use++ instead of wasted as a zero."),
      ], { source: SRC.we(5) }),
    S("c03-picture", "picture", "Picture a city map",
      st(chip("s1", "jalebi", 170, 150, H), chip("s2", "laddoo", 300, 220, H), chip("s3", "barfi", 160, 290, H),
        label("sm", "sweet market", 230, 370, { tone: "reason", hidden: true }),
        chip("p1", "phone", 720, 180, H), chip("p2", "charger", 850, 250, H), chip("p3", "SIM", 700, 320, H),
        label("pm", "phone market", 780, 400, { tone: "reason", hidden: true }),
        label("near", "find a shop like this one = look at the nearest dots", 500, 520, H)),
      [
        R("Picture a city map. Each shop gets just two numbers: how far east it is and how far north it is.",
          [appear("s1", "p1")]),
        R("Sweet shops cluster in one market. Phone shops cluster in another. Nobody wrote 'sweet' on the map; ==the positions alone show it==.",
          [appear("s2", "s3", "sm", "p2", "p3", "pm")]),
        R("Now 'find a shop like this one' becomes ++look at the nearest dots++. We want words placed the same way, with a few more numbers per word.",
          [appear("near")], "Jaise dost, waisa vector."),
      ], { source: "Analogy from subjects/nlp/notes/02-word-embeddings.md" }),
    S("c03-build1", "build", "Her table of made-up features",
      tst("feat", { hidden: ["Royal", ...cellsOf("feat", "Royal"), "Age", ...cellsOf("feat", "Age"), "Food", ...cellsOf("feat", "Food")] }),
      [
        R("Her lecture shows the idea with a made-up table. Each column is a word; each row is one feature. Look at Gender: Boy −1, Girl 1. King sits near Boy, Queen near Girl.",
          [mark("Gender:Boy", "Gender:Girl")]),
        R("Royal: King and Queen both score about 0.95. Everyone else is near 0.",
          [unmark("Gender:Boy", "Gender:Girl"), appear(rowIds("feat", "Royal")), mark("Royal:King", "Royal:Queen")]),
        R("Age and Food: Apple and Mango both score about 0.95 on Age and about 0.91 on Food.",
          [unmark("Royal:King", "Royal:Queen"), appear(rowIds("feat", "Age"), rowIds("feat", "Food"))]),
        R("Now read down the columns. ==Apple and Mango have almost the same numbers==, so they sit close together. King and Queen differ mainly in Gender.",
          [mark("col:Apple", "col:Mango")]),
      ], { source: SRC.we(5) }),
    S("c03-build2", "build", "Arithmetic on meanings",
      st(code("k", "King      = (−0.92, 0.95, 0.75)", 500, 80),
        code("b", "− Boy     = (−1, 0.01, 0.03)", 500, 150, H),
        code("kb", "= (0.08, 0.94, 0.72)", 500, 220, H),
        code("gi", "+ Girl    = (1, 0.02, 0.02)", 500, 300, H),
        code("r", "= (1.08, 0.96, 0.74)", 500, 370, H),
        code("q", "Queen     = (0.93, 0.96, 0.68)", 500, 470, H),
        label("dims", "numbers = (Gender, Royal, Age)", 500, 550, { tone: "muted" })),
      [
        R("Offsets between words carry meaning. Take King's first three numbers (Gender, Royal, Age) and subtract Boy's. The 'male' part cancels out: King − Boy = (0.08, 0.94, 0.72).",
          [appear("b", "kb")]),
        R("Now add Girl's numbers. We took 'male' out and put 'female' in: (1.08, 0.96, 0.74).",
          [appear("gi", "r"), mark("r")]),
        R("Which word is nearest to this result? Queen, at (0.93, 0.96, 0.68). ++The arithmetic landed next to the right word.++ Her slide writes the same idea as king − man + woman ≈ queen.",
          [unmark("r"), appear("q"), mark("q")]),
      ], { source: SRC.we("5–6") }),
    S("c03-build3", "build", "Where the numbers come from",
      st(code("s1", "the doctor at the hospital saw the patient", 500, 110),
        code("s2", "the nurse at the hospital helped the patient", 500, 190, H),
        code("s3", "the banana was ripe, so peel it", 500, 300, H),
        chip("cd", "doctor", 280, 440, H), chip("cn", "nurse", 430, 440, H), chip("cbn", "banana", 780, 440, H),
        label("same", "same company → similar numbers", 360, 520, { tone: "reason", hidden: true })),
      [
        R("Real numbers are not typed in by hand. They come from the words around each word. `doctor` turns up next to `hospital` and `patient`.",
          [mark("s1")]),
        R("`nurse` turns up next to the same words. `banana` keeps different company: `ripe`, `peel`.",
          [unmark("s1"), appear("s2", "s3")]),
        R("Training nudges words that keep the same company towards similar numbers. So `doctor` ends near `nurse` and far from `banana`, ++without anyone telling the program what the words mean++.",
          [appear("cd", "cn", "cbn", "same")]),
      ], { source: `${SRC.mt("Q4 R2")}` }),
    S("c03-name1", "name", "Name it: word embedding, dense vector, dimension",
      st(code("e", "Apple → (0.01, −0.02, 0.95, 0.91)", 500, 140),
        label("d", "4 numbers = 4 dimensions", 500, 220, H),
        chip("cd", "doctor", 380, 360), chip("cn", "nurse", 540, 360), chip("cbn", "banana", 820, 460)),
      [
        R("A short list of real numbers learned for a word is its **word embedding**. Her definition: words closer in the vector space are expected to be similar in meaning.",
          [mark("e")]),
        R("It is a **dense vector**: most of its numbers are non-zero. Each position is one **dimension**. Real embeddings use 50 to 300 dimensions.",
          [unmark("e"), appear("d")]),
        R("The rule 'similar company, similar meaning' is the **distributional hypothesis**. It is why `doctor` lands near `nurse`.",
          [mark("cd", "cn")]),
      ], { source: SRC.we(5) }),
    S("c03-name2", "name", "Name it: pre-trained, transfer learning",
      st(box("g", "Google News, about 3 billion words", 500, 120, { w: 460 }),
        code("v", "300 numbers per word", 500, 240, H),
        box("you", "your small project", 500, 380, { w: 300, hidden: true }),
        label("tiny", "6 sentences from scratch → near-random neighbours", 500, 500, { tone: "trap", hidden: true })),
      [
        R("Good embeddings need a very large corpus. Google trained 300-dimension vectors on about 3 billion words of news and shared them.",
          [appear("v"), arrow("g", "v")]),
        R("Downloading and reusing such vectors means using **pre-trained embeddings**. Carrying what was learned on one big job into your small job is **transfer learning**.",
          [appear("you"), arrow("v", "you")]),
        R("The alternative is training on your own corpus. Her six-sentence demo, trained from scratch, gave nearly random neighbours: ++tiny data cannot teach meaning++.",
          [appear("tiny")]),
      ], { source: `${SRC.we("6, 8")}; ${SRC.l3("7, 14")}` }),
    S("c03-watch", "watchout", "Watch out: nobody labels the dimensions",
      st(box("hers", "her table: Gender, Royal, Age, Food", 500, 130, { w: 470 }),
        label("hl", "a teaching picture", 500, 200, { tone: "muted" }),
        box("real", "real: d1, d2, …, d300 (no names)", 500, 330, { w: 470, hidden: true }),
        label("rl", "learned by training; only distances mean something", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Her Gender/Royal/Age table is only a picture to build intuition. !!Real dimensions are not assigned by hand!!, and one dimension usually means nothing you can name.",
          [appear("real")]),
        R("Mid-term Q4 marked this claim false: 'the dimensions are assigned by hand to properties such as is a person'. Training finds the numbers, and ++only the distances between words carry meaning++.",
          [appear("rl")]),
      ], { source: SRC.mt("Q4 R3") }),
    S("c03-check", "check", "Check: why doctor is near nurse",
      st(chip("cd", "doctor", 350, 300), chip("cn", "nurse", 520, 300), chip("cbn", "banana", 800, 300)),
      [R("You saw where the numbers come from. Pick the reason.")],
      {
        check: {
          prompt: "Why does a trained embedding put `doctor` closer to `nurse` than to `banana`?",
          options: [
            "Both appear near the same words, such as hospital and patient",
            "Someone set a 'person' dimension to 1 for both",
            "Their one-hot vectors share a 1",
            "They are spelled alike",
          ],
          answer: 0,
          why: "Training nudges words that keep the same company towards similar vectors: this is the distributional hypothesis. doctor and nurse share neighbours such as hospital and patient; banana does not. Nobody labels dimensions by hand, one-hot vectors never share a 1, and spelling plays no part.",
          wrong: {
            1: "That is the mid-term trap: dimensions are learned, not assigned by hand.",
            2: "Different one-hot vectors never share a 1; that is why one-hot has no meaning.",
            3: "doctor and nurse are not spelled alike, and spelling is not what training looks at.",
          },
        },
        source: SRC.mt("Q4"),
      }),
    S("c03-exam", "exam", "Exam line: define and give advantages",
      st(code("def", "word → dense, learned vector", 500, 140),
        row(280, [[box, "a1", "dense"], [box, "a2", "captures meaning"], [box, "a3", "fixed size (300)"]], 30)),
      [
        R("[[Define a word embedding: a dense, real-valued vector, learned from a corpus, such that words closer in the vector space are similar in meaning.]]"),
        R("[[Advantages over one-hot: dense instead of sparse, captures meaning (king − man + woman ≈ queen), fixed size such as 300 whatever the vocabulary.]] Say the dimensions are learned."),
      ], { source: SRC.we("5, 9") }),
  ]);

// =====================================================================
// c04 · Cosine similarity
// =====================================================================
T("ang", ["a", "b", "angle", "score", "1 − score"], [
  ["same way", "(2, 0)", "(5, 0)", "0°", "1", "0"],
  ["halfway", "(1, 0)", "(1, 1)", "45°", "0.7071", "0.29"],
  ["right angle", "(1, 0)", "(0, 1)", "90°", "0", "1"],
]);
T("dotcos", ["vector", "q · c", "cos(q, c)"], [
  ["c1", "(1, 1)", "2", "1"],
  ["c2", "(5, 0)", "5", "0.7071"],
], { corner: "q = (1, 1)" });
C("c04", "Cosine similarity",
  "cos(a, b) = a · b / (‖a‖ ‖b‖): show the dot product, both norms, then divide; cosine distance = 1 − cos.",
  [
    S("c04-why", "why", "Which word is nearest?",
      st(label("o", "start", 120, 520),
        chip("a", "a", 420, 200, H), chip("b", "b", 560, 300, H), chip("c", "long c", 860, 470, H),
        label("dir", "compare direction, not length", 500, 60, { tone: "reason", hidden: true })),
      [
        R("Embeddings put similar words close together. To pick the nearest word, we need one number that says how alike two vectors are.",
          [appear("a", "b"), arrow("o", "a"), arrow("o", "b")]),
        R("Measuring the gap between the tips is tempting. But a word used very often can get a longer vector. ++Two vectors pointing the same way should count as alike, whatever their length.++",
          [appear("c"), arrow("o", "c")]),
        R("So we compare ==direction==: the angle between the arrows. A small angle means alike. A right angle means unrelated.",
          [appear("dir")]),
      ], { source: SRC.we(6) }),
    S("c04-build1", "build", "Step 1: the dot product",
      st(code("a", "a = (3, 4)", 300, 100), code("b", "b = (4, 3)", 700, 100),
        code("m1", "3 × 4 = 12", 500, 220, H), code("m2", "4 × 3 = 12", 500, 290, H),
        code("ab", "a · b = 12 + 12 = 24", 500, 400, H)),
      [
        R("Take a = (3, 4) and b = (4, 3). Step 1 is the dot product you met with one-hot: multiply matching positions.",
          [mark("a", "b")]),
        R("First positions: 3 × 4 = 12. Second positions: 4 × 3 = 12.",
          [unmark("a", "b"), appear("m1", "m2")]),
        R("Add them: a · b = ==24==. ++A big dot product means the vectors agree, but it also grows with length++, so the next step removes length.",
          [appear("ab"), mark("ab")], "Pehle multiply, phir add."),
      ], { source: SRC.we(6) }),
    S("c04-build2", "build", "Step 2: divide by both lengths",
      st(code("ab", "a · b = 24", 500, 80),
        code("la", "length of a = √(9 + 16) = √25 = 5", 500, 190, H),
        code("lb", "length of b = √(16 + 9) = 5", 500, 270, H),
        code("sc", "24 ÷ (5 × 5) = 0.96", 500, 390, H)),
      [
        R("The length of a vector comes from Pythagoras: square each number, add, take the square root. For a: √(9 + 16) = √25 = 5.",
          [appear("la")]),
        R("b has the same numbers swapped, so its length is also 5.",
          [appear("lb")]),
        R("Divide the dot product by both lengths: 24 ÷ (5 × 5) = ==0.96==. That is very close to 1, so a and b point almost the same way. ++Dividing removes length and leaves only direction.++",
          [appear("sc"), mark("sc")]),
      ], { source: SRC.we(6) }),
    S("c04-build3", "build", "What the score means at each angle",
      tst("ang", { hidden: ["same way", ...cellsOf("ang", "same way"), "halfway", ...cellsOf("ang", "halfway"), "right angle", ...cellsOf("ang", "right angle")], reason: "opposite directions score −1" }),
      [
        R("Same direction, different lengths: (2, 0) and (5, 0). Dot product 10, lengths 2 and 5, score 10 ÷ 10 = 1.",
          [appear(rowIds("ang", "same way"))]),
        R("Halfway, 45°: (1, 0) and (1, 1). Dot product 1, lengths 1 and √2, score 1 ÷ √2 = ==0.7071==.",
          [appear(rowIds("ang", "halfway"))]),
        R("Right angle, 90°: (1, 0) and (0, 1). Dot product 0, score 0: unrelated. The last column, 1 − score, works like a distance: 0, 0.29, 1. ++Opposite directions would score −1.++",
          [appear(rowIds("ang", "right angle")), mark("col:1 − score")]),
      ], { source: SRC.we(6) }),
    S("c04-name", "name", "Name it: cosine similarity, norm, cosine distance",
      st(code("f", "cos(a, b) = a · b / (‖a‖ ‖b‖)", 500, 120, H),
        code("n", "‖a‖ = √(a₁² + a₂² + …)", 500, 230, H),
        label("rg", "−1 opposite · 0 unrelated · 1 same direction", 500, 320, H),
        code("d", "distance = 1 − cos(a, b)", 500, 430, H)),
      [
        R("The score is the **cosine similarity**: cos(a, b) = a · b / (‖a‖ ‖b‖). It equals the cosine of the angle between the vectors.",
          [appear("f"), mark("f")]),
        R("‖a‖ is the **norm** of a: its length. The score runs from −1 (opposite) through 0 (unrelated) to 1 (same direction).",
          [unmark("f"), appear("n", "rg")]),
        R("**Cosine distance** = 1 − cos. At 45° the cosine is 0.7071, so the distance is 0.29.",
          [appear("d")]),
      ], { source: SRC.we(6) }),
    S("c04-watch", "watchout", "Watch out: the raw dot product picks wrong",
      tst("dotcos", { hidden: ["col:cos(q, c)", ...["c1", "c2"].map((h) => `${h}:cos(q, c)`)] }),
      [
        R("Query q = (1, 1). Candidate c1 = (1, 1) points the same way. Candidate c2 = (5, 0) is long but points elsewhere."),
        R("!!By dot product, c2 wins: 5 against 2.!! By cosine, c1 wins: 1 against 0.7071.",
          [mark("c2:q · c"), appear("col:cos(q, c)", "c1:cos(q, c)", "c2:cos(q, c)"), tone("reason", "c1:cos(q, c)")]),
        R("Nearest-word questions always use cosine. ++Show the dot product and both norms separately++, so the marker can follow every step."),
      ], { source: SRC.we(6) }),
    S("c04-check", "check", "Check: does length matter?",
      st(code("a", "a = (1, 2)", 320, 280), code("b", "b = (2, 4)", 680, 280)),
      [R("Use the formula you just built. Watch what the lengths do.")],
      {
        check: {
          prompt: "What is the cosine similarity of a = (1, 2) and b = (2, 4)?",
          options: ["1", "0.5", "10", "0"],
          answer: 0,
          why: "Dot product = 1×2 + 2×4 = 10. ‖a‖ = √5, ‖b‖ = √20, and √5 × √20 = √100 = 10. So cos = 10 / 10 = 1. b is just a doubled, so both point the same way; cosine ignores the length.",
          wrong: {
            1: "0.5 would be the ratio of the lengths. Cosine compares direction, and these point the same way.",
            2: "10 is the raw dot product. Divide by both norms.",
            3: "0 means a right angle. These vectors point the same way.",
          },
        },
        source: SRC.we(6),
      }),
    S("c04-exam", "exam", "Exam line: show every step",
      st(code("f", "cos = a · b / (‖a‖ ‖b‖)", 500, 140), code("d", "distance = 1 − cos", 500, 260),
        label("v", "45° → 0.7071, distance 0.29", 500, 360)),
      [
        R("[[Write cos(a, b) = a · b / (‖a‖ ‖b‖), then show the dot product, each norm and the division as separate lines.]]"),
        R("Syllabus guidance names similarity measures as a source of numericals, and she asks for special attention to cosine. ++The steps carry marks even if the arithmetic slips.++"),
      ], { source: "Syllabus.pdf, Preparation Guidelines" }),
  ]);

// =====================================================================
// c05 · Word2Vec's game and the context window
// =====================================================================
const SENT = ["claim", "your", "free", "cashback", "today"];
T("pairs2", ["neighbours (±2)", "pairs"], [
  ["claim", "your, free", 2],
  ["your", "claim, free, cashback", 3],
  ["free", "claim, your, cashback, today", 4],
  ["cashback", "your, free, today", 3],
  ["today", "free, cashback", 2],
  ["total", "", 14],
]);
const sentRow = (y) => row(y, SENT.map((w) => [chip, "w-" + w, w]), 20);
C("c05", "Word2Vec's game and the context window",
  "Given a sentence and a window, list each centre word's context words, stopping at the sentence edges, and count the training pairs.",
  [
    S("c05-why", "why", "A game whose answers are in the text",
      st(box("net", "neural network", 500, 120, { w: 300 }),
        label("loop", "guess → check the answer → adjust", 500, 210),
        code("cor", "corpus: just text, no answer key", 500, 360, H),
        label("need", "needed: a guessing game the text can mark", 500, 450, { tone: "reason", hidden: true })),
      [
        R("We want a neural network to learn the numbers. A network learns by guessing, checking the right answer and adjusting itself.",
          [mark("loop")]),
        R("But a corpus is just text. Nobody wrote 'the meaning of free' anywhere, so there is no answer key to check against.",
          [unmark("loop"), appear("cor")]),
        R("So we need a guessing game ++whose answers are already inside the text++. Then billions of sentences become free practice questions.",
          [appear("need")]),
      ], { source: SRC.l3(11) }),
    S("c05-picture", "picture", "Picture a fill-in-the-blank",
      st(code("blank", "Claim your ___ now.", 500, 130),
        row(280, [[chip, "g1", "reward"], [chip, "g2", "prize"], [chip, "g3", "gift"], [chip, "g4", "cashback"]], 30).map((e) => ({ ...e, hidden: true })),
        label("alike", "words that fill the same blanks are used alike", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Read: `Claim your ___ now.` Your brain fills the blank with reward, prize, gift or cashback, because you have seen those words in that spot before.",
          [appear("g1", "g2", "g3", "g4")]),
        R("Words that keep filling the same blanks are used alike. A program that gets good at this game ++must learn which words are alike++.",
          [appear("alike")], "Khaali jagah bharo, matlab seekho."),
      ], { source: SRC.l3(11) }),
    S("c05-build1", "build", "Pick a word and look around it",
      st(sentRow(130),
        row(290, [[chip, "pr1", "(free, claim)"], [chip, "pr2", "(free, your)"]], 40).map((e) => ({ ...e, hidden: true })),
        row(380, [[chip, "pr3", "(free, cashback)"], [chip, "pr4", "(free, today)"]], 40).map((e) => ({ ...e, hidden: true })),
        label("four", "4 practice pairs from one middle word", 500, 480, { tone: "look", hidden: true })),
      [
        R("Take the sentence `claim your free cashback today`. Pick a middle word: `free`.",
          [mark("w-free")]),
        R("Look 2 words to its left and 2 to its right: `claim`, `your`, `cashback`, `today`. These are its neighbours.",
          [tone("reason", "w-claim", "w-your", "w-cashback", "w-today")]),
        R("Each neighbour makes one practice pair with `free`: (free, claim), (free, your), (free, cashback), (free, today). ==4 pairs from one middle word.==",
          [appear("pr1", "pr2", "pr3", "pr4", "four")]),
      ], { source: SRC.l3(12) }),
    S("c05-build2", "build", "Count the pairs for every word",
      tst("pairs2", { hidden: tables.pairs2.rows.flatMap((r) => cellsOf("pairs2", r.head)), reason: "" }),
      [
        R("Now do it for every word. `claim` is first, so it has no left neighbours: only `your` and `free`. That gives 2 pairs. `your` has 1 on the left and 2 on the right: 3 pairs.",
          [appear(cellsOf("pairs2", "claim"), cellsOf("pairs2", "your"))]),
        R("`free` has the full 4. `cashback` has 3, and `today`, at the end, has 2.",
          [appear(cellsOf("pairs2", "free"), cellsOf("pairs2", "cashback"), cellsOf("pairs2", "today"))]),
        R("Total: 2 + 3 + 4 + 3 + 2 = ==14 pairs==. ++Edge words have fewer neighbours++, so the total is less than 2 × 2 × 5 = 20.",
          [appear(cellsOf("pairs2", "total")), set("reason", "edges have fewer neighbours: 14, not 2 × 2 × 5 = 20"), tone("reason", "reason")]),
      ], { source: SRC.l3(12) }),
    S("c05-name", "name", "Name it: Word2Vec, window, centre, context, pair",
      st(sentRow(130),
        label("cw", "centre word", 500, 200, { tone: "look", hidden: true }),
        label("ctx", "context words", 500, 260, { tone: "reason", hidden: true }),
        label("win", "context window = 2 on each side", 500, 340, H),
        chip("tp", "(free, cashback) = one training pair", 500, 450, H)),
      [
        R("This game is the heart of **Word2Vec**, a shallow neural network from Google (2013). Her worksheet: the game is not the goal; the weights it learns along the way are the word vectors."),
        R("The word in the middle is the **centre word**. Its neighbours are **context words**. How far you look on each side is the **context window**; here it was 2.",
          [mark("w-free"), appear("cw", "ctx", "win"), tone("reason", "w-claim", "w-your", "w-cashback", "w-today")]),
        R("Each (centre, context) pair is one **training pair**.",
          [appear("tp")]),
      ], { source: `${SRC.l3("6, 11")}; ${SRC.we(5)}` }),
    S("c05-watch", "watchout", "Watch out: what does 'window 2' count?",
      st(code("gen", "Gensim window=2 → 2 words each side", 500, 110),
        code("hers", "her slide: window size = 5 → 5-word span", 500, 210, H),
        label("same", "same picture: 4 context words + the centre", 500, 290, { tone: "reason", hidden: true }),
        code("bad", "2 × window × length = 20", 500, 420, { tone: "trap", hidden: true }),
        label("badl", "wrong: edge words have fewer neighbours", 500, 490, { tone: "trap", hidden: true })),
      [
        R("In code (Gensim, `window=2`) and in most questions, the window counts words on each side of the centre word."),
        R("Her lecture slide says 'window size = 5' for a 5-word span: 4 context words plus the centre. !!Same idea, different counting!!, so read each question's wording.",
          [appear("hers", "same")]),
        R("Second trap: do not just multiply 2 × window × length. ++Count the edges properly.++",
          [appear("bad", "badl")]),
      ], { source: `${SRC.l3(6)}; ${SRC.we(7)}` }),
    S("c05-check", "check", "Check: a smaller window",
      st(sentRow(250)),
      [R("Same sentence, smaller window. Count on paper, edges included.")],
      {
        check: {
          prompt: "Sentence `claim your free cashback today`, context window = 1. How many training pairs? Type a number.",
          answer: "8",
          why: "With 1 word each side: claim has 1 neighbour (your), your has 2, free has 2, cashback has 2, today has 1. Total 1 + 2 + 2 + 2 + 1 = 8. The two edge words lose one neighbour each, so it is not 2 × 1 × 5 = 10.",
          wrong: { "10": "10 is 2 × 1 × 5: it forgets that claim and today sit at the edges, with only one neighbour each." },
        },
        source: "subjects/nlp/notes/02-word-embeddings.md Example 3",
      }),
    S("c05-exam", "exam", "Exam line: count training pairs",
      st(code("rec", "for each word: neighbours within ±window", 500, 160), code("rec2", "stop at the edges, then count", 500, 260)),
      [
        R("[[Given a sentence and a window, list each centre word's context words, stopping at the edges, and count the pairs: window 2 on `claim your free cashback today` gives 14.]]"),
        R("These training pairs are exactly what the next two models learn from. Keep this table in mind."),
      ], { source: SRC.l3(12) }),
  ]);

// =====================================================================
// c06 · CBOW
// =====================================================================
T("cbow", ["context words (input)", "centre (output)"], [
  ["1", "iNeuron, Company, Related, To", "Is"],
  ["2", "Company, Is, To, Data", "Related"],
  ["3", "Is, Related, Data, Science", "To"],
], { corner: "row" });
T("avg", ["n1", "n2", "n3"], [
  ["claim", "0.3", "0.4", "0.0"],
  ["your", "−0.1", "0.2", "0.1"],
  ["cashback", "0.4", "0.3", "−0.2"],
  ["sum", "0.6", "0.9", "−0.1"],
  ["÷ 3", "0.20", "0.30", "−0.03"],
  ["free (true)", "0.2", "0.5", "−0.1"],
]);
const NETX = { in: 130, mid: 430, out: 800 };
const netStage = (o = {}) => st(
  ["iNeuron", "Company", "Related", "To"].map((w, i) => chip("in" + i, `${w} 1×7`, NETX.in, 110 + 110 * i, o.inputs ? {} : H)),
  box("t1", "shared table 7 × 5", NETX.mid, 140, { w: 300, ...(o.inputs ? {} : H) }),
  box("avg", "average → 5 numbers", NETX.mid, 290, { w: 300, ...(o.all ? {} : H) }),
  box("t2", "second table 5 × 7", NETX.mid, 440, { w: 300, ...(o.all ? {} : H) }),
  box("pr", "7 scores → chances", NETX.out, 290, { w: 300, ...(o.all ? {} : H) }),
  chip("out", "Is", NETX.out, 440, o.all ? {} : H),
  label("nud", "wrong? nudge both tables", NETX.out, 530, { tone: "reason", ...(o.all ? {} : H) }),
);
C("c06", "CBOW: guess the centre from the context",
  "Draw CBOW: one-hot context words (1 × V) → shared W (V × d) → average (hidden layer, d) → W′ (d × V) → softmax → centre word; the rows of W are the embeddings.",
  [
    S("c06-why", "why", "Turn the game into a network",
      st(code("bl", "claim your ___ cashback today", 500, 150),
        chip("ans", "free", 500, 290, H),
        label("q", "in → out → where are the vectors?", 500, 420, { tone: "look" })),
      [
        R("Word2Vec comes in two versions. In the first, the network sees the context words and must guess the centre word: `claim your ___ cashback today` → `free`.",
          [appear("ans"), arrow("bl", "ans")]),
        R("To understand it we need three things: what goes in, what comes out, and ++where the word vectors hide inside the network++. Her lecture builds it on one small sentence."),
      ], { source: SRC.we(7) }),
    S("c06-build1", "build", "Her corpus becomes practice rows",
      tst("cbow", { hidden: ["1", ...cellsOf("cbow", "1"), "2", ...cellsOf("cbow", "2"), "3", ...cellsOf("cbow", "3")], reason: "iNeuron Company Is Related To Data Science · 7 words" }),
      [
        R("Her corpus is one sentence: `iNeuron Company Is Related To Data Science`, 7 different words. She uses a 5-word span: 2 context words on each side of the centre."),
        R("First full span: iNeuron, Company, [Is], Related, To. Input: the 4 context words. Output: `Is`.",
          [appear(rowIds("cbow", "1"))]),
        R("Slide one word right: the output is `Related`. Slide again: the output is `To`. ++Each row is one practice question with its answer.++",
          [appear(rowIds("cbow", "2"), rowIds("cbow", "3"))]),
      ], { source: SRC.we(7) }),
    S("c06-build2", "build", "The network, box by box",
      netStage(),
      [
        R("Each context word enters as its one-hot list of 7. Multiplying it by a 7 × 5 table simply ==picks that word's row==: 5 numbers.",
          [appear("in0", "in1", "in2", "in3", "t1"), arrow("in0", "t1"), arrow("in1", "t1"), arrow("in2", "t1"), arrow("in3", "t1")]),
        R("All four context words use the same table. Average their four rows to get one list of 5 numbers.",
          [appear("avg"), arrow("t1", "avg")]),
        R("Multiply by a second table, 5 × 7, to get 7 scores, one per word. Turn the scores into chances that add up to 1.",
          [appear("t2", "pr"), arrow("avg", "t2"), arrow("t2", "pr")]),
        R("The highest chance should be `Is`. If not, ++the network nudges both tables++. Repeat over the whole corpus.",
          [appear("out", "nud"), arrow("pr", "out")]),
      ], { source: SRC.we(7) }),
    S("c06-build3", "build", "Averaging by hand",
      tst("avg", { hidden: [...rowIds("avg", "sum"), ...rowIds("avg", "÷ 3"), ...rowIds("avg", "free (true)")] }),
      [
        R("Her worksheet does the averaging by hand with 3-number vectors. Context: claim, your, cashback. The word to guess: free."),
        R("Add column by column: 0.3 − 0.1 + 0.4 = 0.6, then 0.9, then −0.1.",
          [appear(rowIds("avg", "sum"))]),
        R("Divide by 3: ==[0.20, 0.30, −0.03]==. That is the network's picture of the blank.",
          [appear(rowIds("avg", "÷ 3"))]),
        R("The real `free` is [0.2, 0.5, −0.1]. The first number matches; the second is off by 0.2. ++Training nudges the vectors until the average lands closer.++",
          [appear(rowIds("avg", "free (true)")), mark("÷ 3:n2", "free (true):n2")]),
      ], { source: SRC.l3(11) }),
    S("c06-build4", "build", "The table rows are the vectors",
      st(label("l1", "after training, row 'iNeuron' of the 7 × 5 table:", 500, 90),
        code("row", "[0.92, 0.44, 0.25, 0.36, 0.45]", 500, 150),
        label("l2", "7 words → 7 rows → 7 word vectors", 500, 240, { tone: "reason", hidden: true }),
        label("l3", "one vector for a message = average of its words:", 500, 350, H),
        code("msg", "claim your free cashback → [0.20, 0.35, −0.05]", 500, 410, H),
        label("ord", "word order is lost", 500, 490, { tone: "trap", hidden: true })),
      [
        R("After training, throw the guessing away and keep the first table. Its row for `iNeuron` is iNeuron's 5-number vector.",
          [mark("row")]),
        R("Every word has its row: 7 words, 7 vectors of 5 numbers. ++The game was only an excuse to fill this table.++",
          [unmark("row"), appear("l2")], "Game sirf bahana hai, asli cheez table hai."),
        R("For one vector per message, average its word vectors: `claim your free cashback` → [0.20, 0.35, −0.05]. She calls this average Word2Vec. !!It ignores word order.!!",
          [appear("l3", "msg", "ord")]),
      ], { source: `${SRC.we("7, 9")}; ${SRC.l3(13)}` }),
    S("c06-name", "name", "Name it: CBOW, W, hidden layer, W′, softmax",
      netStage({ inputs: true, all: true }),
      [
        R("Guessing the centre from its context is **CBOW**, Continuous Bag of Words. 'Bag' because the context words are averaged, so their order is lost."),
        R("The first table is the **input matrix** W, size V × d: one row per word, and these rows are the embeddings. The averaged list sits in the **hidden layer**, size d.",
          [set("t1", "W  (V × d = 7 × 5)"), set("avg", "hidden layer (d = 5)"), mark("t1")]),
        R("The second table is the **output matrix** W′, size d × V. **Softmax** turns the V scores into chances that add up to 1.",
          [unmark("t1"), set("t2", "W′ (d × V = 5 × 7)"), set("pr", "softmax → 7 chances")]),
      ], { source: SRC.we(7) }),
    S("c06-check", "check", "Check: one more practice row",
      st(code("c", "iNeuron Company Is Related To Data Science", 500, 280)),
      [R("Use her sentence and her 5-word span: 2 context words on each side.")],
      {
        check: {
          prompt: "In her CBOW example, which input row predicts the output `To`?",
          options: ["Is, Related, Data, Science", "Company, Is, Related, Data", "Related, Data", "iNeuron, Company, Is, Related"],
          answer: 0,
          why: "`To` is the centre of the span Is, Related, [To], Data, Science. CBOW's input is the 2 words on each side: Is, Related, Data, Science. That is her third row, after the rows for Is and Related.",
          wrong: {
            1: "This list includes Related and stops before To's right side. Around `To` the span is Is, Related, [To], Data, Science.",
            2: "That is only one word on each side. Her span is 5 words: 2 each side.",
            3: "These are the 4 words before `To`. CBOW takes 2 on each side, not 4 on one side.",
          },
        },
        source: SRC.we(7),
      }),
    S("c06-exam", "exam", "Exam line: draw CBOW",
      netStage({ inputs: true, all: true }),
      [
        R("[[Draw CBOW: one-hot context words (1 × V) → shared W (V × d) → average in the hidden layer (d) → W′ (d × V) → softmax → centre word.]]",
          [set("t1", "W  (V × d)"), set("avg", "hidden (d)"), set("t2", "W′ (d × V)"), set("pr", "softmax")]),
        R("Add one sentence: [[after training, the rows of W are the word embeddings.]] Label every size on your drawing, because the marker checks V × d and d × V."),
      ], { source: SRC.we(7) }),
  ]);

// =====================================================================
// c07 · Skip-gram, and CBOW vs skip-gram
// =====================================================================
const RARE = [
  ["input", "4 context words, averaged", "the centre word alone"],
  ["guesses per position", "1", "4 (one per context word)"],
  ["speed", "faster", "slower"],
  ["best for", "frequent words", "rare words, small data"],
];
T("rare2", ["CBOW", "skip-gram"], RARE);
T("rare", ["CBOW", "flipped game"], RARE);
C("c07", "Skip-gram, and CBOW vs skip-gram",
  "Compare: CBOW guesses the centre from the averaged context (faster, good for frequent words); skip-gram guesses each context word from the centre (several updates per occurrence, better for rare words).",
  [
    S("c07-why", "why", "Flip the game",
      st(code("cb", "claim your ___ cashback today → free", 500, 150),
        code("sk", "free → claim, your, cashback, today", 500, 300, H),
        label("four", "4 separate guesses", 500, 380, { tone: "look", hidden: true })),
      [
        R("CBOW squeezes four context words into one average and makes one guess. What if we flip it? Give the network only the centre word and ask it to guess each context word.",
          [appear("sk")]),
        R("One appearance of `free` then makes ==four separate guesses==. ++Each guess is its own lesson++ for the network, with its own correction.",
          [appear("four")]),
      ], { source: SRC.we(8) }),
    S("c07-build", "build", "One centre word, four guesses",
      st(chip("c", "free", 120, 300),
        box("w", "W row of free", 360, 300, { w: 230, hidden: true }),
        box("w2", "W′ + softmax", 600, 300, { w: 210, hidden: true }),
        chip("o1", "claim", 860, 120, H), chip("o2", "your", 860, 240, H), chip("o3", "cashback", 860, 360, H), chip("o4", "today", 860, 480, H)),
      [
        R("Input: `free` as a one-hot list. It picks free's row of W, its d numbers. There is no averaging, because only one word goes in.",
          [appear("w"), arrow("c", "w")]),
        R("That row is multiplied by W′, and softmax gives V chances. The network should give a high chance to `claim`.",
          [appear("w2", "o1"), arrow("w", "w2"), arrow("w2", "o1")]),
        R("The same row is used again to predict `your`, `cashback` and `today`. ++Each context word is a separate training pair with its own correction.++ These are exactly the 14 pairs you counted.",
          [appear("o2", "o3", "o4"), arrow("w2", "o2"), arrow("w2", "o3"), arrow("w2", "o4")]),
      ], { source: SRC.we(8) }),
    S("c07-build2", "build", "Why rare words prefer the flipped game",
      tst("rare", { hidden: ["speed", ...cellsOf("rare", "speed"), "best for", ...cellsOf("rare", "best for")] }),
      [
        R("Suppose `cashback` appears only 3 times in the corpus. With the flipped game, each appearance makes 4 guesses straight from cashback's own vector: up to 12 corrections.",
          [mark("guesses per position:flipped game")]),
        R("With CBOW, cashback's vector only ever enters inside an average of four context vectors, so ==its lessons are shared and smoothed==.",
          [unmark("guesses per position:flipped game"), mark("input:CBOW")]),
        R("So the flipped game usually learns rare words better. CBOW makes one guess per position, so ++it is faster and does well on frequent words++.",
          [unmark("input:CBOW"), appear(rowIds("rare", "speed"), rowIds("rare", "best for"))], "Rare word ko zyada sabak, ulte game mein."),
      ], { source: SRC.mt("Q5") }),
    S("c07-name", "name", "Name it: skip-gram",
      st(code("sk", "centre → each context word", 500, 120),
        code("g1", "Gensim: sg=1 → skip-gram", 500, 250, H),
        code("g0", "sg=0 (default) → CBOW", 500, 320, H),
        label("imp", "improve either: more data, bigger window, bigger vector size", 500, 450, H)),
      [
        R("Guessing each context word from the centre word is **skip-gram**. Same two tables, same sizes; only the direction of the game changes.",
          [mark("sk")]),
        R("In Python's Gensim library, `sg=1` trains skip-gram and `sg=0`, the default, trains CBOW. Portal Quiz 03 asked exactly this.",
          [unmark("sk"), appear("g1", "g0")]),
        R("Her slide lists three ways to improve either model: more training data, a larger window, or a larger vector size.",
          [appear("imp")]),
      ], { source: `${SRC.we(8)}; Quiz 03 (31 Aug) Q2` }),
    S("c07-watch", "watchout", "Watch out: her slide vs her graded answer",
      st(box("slide", "her slide: small data → CBOW", 500, 120, { w: 470 }),
        box("mid", "graded mid-term Q5: rare words, small data → skip-gram", 500, 270, { w: 700, tone: "reason", hidden: true }),
        label("why", "several updates per occurrence vs one averaged guess", 500, 400, H)),
      [
        R("Her CBOW slide says: small dataset, use CBOW; huge dataset, use skip-gram."),
        R("!!Her graded mid-term Q5 says the opposite for small data!!: skip-gram learns rare words better, because each occurrence gives several updates. The original Word2Vec paper agrees.",
          [appear("mid")]),
        R("In the exam, follow the graded answer and ++give the mechanism, not just a slogan++: several updates per occurrence, versus one averaged guess.",
          [appear("why")]),
      ], { source: `${SRC.we(8)}; ${SRC.mt("Q5")}` }),
    S("c07-check", "check", "Check: rare words",
      st(chip("cb", "cashback ×3", 500, 280)),
      [R("A corpus where many words are rare, like `cashback` here.")],
      {
        check: {
          prompt: "A corpus has many rare words. Which model and reason match the graded answer?",
          options: [
            "Skip-gram: each occurrence gives several separate updates",
            "CBOW: averaging gives rare words more updates",
            "CBOW: small datasets always need CBOW",
            "Skip-gram: it has fewer adjustable numbers",
          ],
          answer: 0,
          why: "Skip-gram turns each occurrence of a word into several (centre, context) pairs, so even a word seen 3 times gets many corrections. CBOW averages the context, which smooths a rare word's signal. This is mid-term Q5's graded reasoning; the slide's 'small data → CBOW' slogan is the one to avoid.",
          wrong: {
            1: "Averaging does the opposite: it blends the rare word with its neighbours, so it gets less signal of its own.",
            2: "That is her slide's slogan, which her graded mid-term contradicts.",
            3: "Both models use the same two tables, V × d and d × V, so the sizes are equal.",
          },
        },
        source: SRC.mt("Q5"),
      }),
    S("c07-exam", "exam", "Exam line: compare the two",
      tst("rare2"),
      [
        R("[[Compare CBOW and skip-gram: CBOW guesses the centre from the averaged context (faster, frequent words); skip-gram guesses each context word from the centre (more updates, rare words).]]"),
        R("Mention Gensim's `sg=1` if code appears, and give the mechanism behind 'rare words', not just the slogan."),
      ], { source: SRC.mt("Q5") }),
  ]);

// =====================================================================
// c08 · Parameter count
// =====================================================================
C("c08", "Word2Vec parameter count",
  "Word2Vec parameters = V·d (W) + d·V (W′) = 2Vd; V = 20,000, d = 100 → 4,000,000.",
  [
    S("c08-why", "why", "How many numbers does it learn?",
      st(box("w", "W  (V × d)", 300, 200, { w: 260 }), box("w2", "W′ (d × V)", 700, 200, { w: 260 }),
        label("q", "how many adjustable numbers in total?", 500, 360, { tone: "look" })),
      [
        R("Sample paper Section A Q5 asks how many adjustable numbers Word2Vec learns. That number tells you how big the model is and how much data it needs.",
          [mark("q")]),
        R("You already know both tables, W and W′. ++Every entry of each table is one learned number++, so the count is one multiplication per table.",
          [unmark("q"), mark("w", "w2")]),
      ], { source: SRC.sp("Section A Q5") }),
    S("c08-build1", "build", "Her small network",
      st(code("a", "W  : 7 × 5 = 35", 500, 140), code("b", "W′ : 5 × 7 = 35", 500, 230, H),
        code("t", "total = 35 + 35 = 70", 500, 350, H)),
      [
        R("Her network: V = 7 words, d = 5 numbers per word. W has one row per word and one column per number: 7 × 5 = 35 entries.",
          [mark("a")]),
        R("W′ goes back from 5 numbers to 7 scores: 5 × 7 = 35 entries.",
          [unmark("a"), appear("b")]),
        R("Total: 35 + 35 = ==70== learned numbers. ++Two tables of the same size, so the total is twice one table.++",
          [appear("t"), mark("t")]),
      ], { source: SRC.we(7) }),
    S("c08-build2", "build", "The sample-paper numbers",
      st(code("v", "V = 20,000    d = 100", 500, 90),
        code("a", "W  : 20,000 × 100 = 2,000,000", 500, 200, H),
        code("b", "W′ : 100 × 20,000 = 2,000,000", 500, 280, H),
        code("t", "total = 4,000,000", 500, 400, H)),
      [
        R("Sample paper: vocabulary 20,000 words, 100 numbers per word.",
          [mark("v")]),
        R("W: 20,000 × 100 = 2,000,000. W′: 100 × 20,000 = 2,000,000. Write both lines; each earns a step mark.",
          [unmark("v"), appear("a", "b")]),
        R("Total: ==4,000,000==. ++Biases are ignored because the question says so.++ A bias is one extra number per output word, so including them would add V.",
          [appear("t"), mark("t")]),
      ], { source: SRC.sp("Section A Q5") }),
    S("c08-name", "name", "Name it: parameter, 2Vd",
      st(code("f", "parameters = V·d + d·V = 2·V·d", 500, 160, H),
        code("e", "2 × 20,000 × 100 = 4,000,000", 500, 280, H)),
      [
        R("Each learned number is a **parameter**. Word2Vec's parameters are the entries of W and W′.",
          [appear("f"), mark("f")]),
        R("So parameters = V·d + d·V = 2·V·d. For the sample paper, 2 × 20,000 × 100 = 4,000,000. The same formula holds for CBOW and skip-gram, which share both tables.",
          [unmark("f"), appear("e")]),
      ], { source: SRC.sp("Section A Q5") }),
    S("c08-watch", "watchout", "Watch out: the three wrong options",
      st(code("o1", "2,000,000", 260, 140, { tone: "trap" }), label("w1", "only one table", 260, 200, { tone: "trap" }),
        code("o2", "20,100", 740, 140, { tone: "trap", hidden: true }), label("w2", "added V + d", 740, 200, { tone: "trap", hidden: true }),
        code("o3", "400,000", 260, 360, { tone: "trap", hidden: true }), label("w3", "dropped a zero", 260, 420, { tone: "trap", hidden: true }),
        code("o4", "4,000,000", 740, 360, { tone: "reason", hidden: true }), label("w4", "both tables: 2Vd", 740, 420, { tone: "reason", hidden: true })),
      [
        R("Each wrong option in Q5 is a real slip. !!2,000,000 counts only W!! and forgets the output table."),
        R("20,100 adds V and d instead of multiplying. 400,000 drops a zero.",
          [appear("o2", "w2", "o3", "w3")]),
        R("4,000,000 is both tables. ++Write W and W′ on separate lines++ and the first trap cannot catch you.",
          [appear("o4", "w4")]),
      ], { source: SRC.sp("Section A Q5") }),
    S("c08-check", "check", "Check: a bigger model",
      st(code("v", "V = 50,000    d = 300", 500, 280)),
      [R("New numbers, same two tables, no biases. Work it on paper first.")],
      {
        check: {
          prompt: "Word2Vec with V = 50,000 and d = 300, input and output matrices, no biases. How many parameters?",
          options: ["15,000,000", "30,000,000", "50,300", "300,000,000"],
          answer: 1,
          why: "W is 50,000 × 300 = 15,000,000 and W′ is 300 × 50,000 = 15,000,000. Total 2Vd = 30,000,000. Write W and W′ on separate lines so the one-table slip cannot happen.",
          wrong: {
            0: "15,000,000 is one table only. Word2Vec has both W and W′.",
            2: "50,300 adds V and d. Each table has V × d entries.",
            3: "300,000,000 is ten times too big; recheck 50,000 × 300 = 15,000,000.",
          },
        },
        source: "subjects/nlp/notes/02-word-embeddings.md Practice Q1",
      }),
    S("c08-exam", "exam", "Exam line: 2Vd",
      st(code("f", "W: V × d   W′: d × V   total 2Vd", 500, 220)),
      [
        R("[[Word2Vec parameters = V·d + d·V = 2Vd; V = 20,000, d = 100 → 4,000,000 (option C).]]"),
        R("Show the two products on separate lines. Mention biases only if the question includes them. This is one of the 'maths of Word2Vec' items on her list.", [], "Do table, do guna: 2Vd."),
      ], { source: SRC.sp("Section A Q5") }),
  ]);

// =====================================================================
// c09 · Negative sampling
// =====================================================================
T("sq", ["2", "0", "−1"], [["squash(x)", "0.881", "0.5", "0.269"]], { corner: "score x" });
T("pen", ["score", "right answer", "its chance", "−ln(chance)"], [
  ["cashback", "2", "yes", "0.881", "0.127"],
  ["dinner", "−1", "no", "0.731", "0.313"],
  ["river", "0.5", "no", "0.378", "0.974"],
  ["total", "", "", "", "1.414"],
]);
T("noise", ["count", "plain share", "count^0.75", "share used"], [
  ["the", "81", "0.827", "27", "0.750"],
  ["food", "16", "0.163", "8", "0.222"],
  ["ruby", "1", "0.010", "1", "0.028"],
]);
C("c09", "Negative sampling",
  "With k negatives per positive pair, update k + 1 output vectors (k = 5 → 6) plus the centre word's input vector; loss = −log σ(u_o·v_c) − Σ log σ(−u_n·v_c).",
  [
    S("c09-why", "why", "One guess costs 20,000 sums",
      st(chip("c", "free", 140, 250),
        box("sm", "chances for all 20,000 words", 500, 250, { w: 400 }),
        label("cost", "20,000 dot products per training pair", 500, 360, { tone: "trap", hidden: true }),
        label("bil", "× billions of training pairs", 500, 430, { tone: "trap", hidden: true })),
      [
        R("With V = 20,000, every guess needs softmax over all 20,000 words: 20,000 dot products just to make one guess.",
          [arrow("c", "sm"), appear("cost")]),
        R("A real corpus gives billions of training pairs. ++Most of that work is spent on words that are obviously wrong answers.++ Can we skip them?",
          [appear("bil")]),
      ], { source: SRC.sp("Section A Q6") }),
    S("c09-picture", "picture", "Picture a few yes/no questions",
      st(code("q0", "Which of 20,000 words is free's neighbour?", 500, 110, { tone: "trap" }),
        code("q1", "Is cashback a neighbour of free?  yes", 500, 260, H),
        code("q2", "Is dinner a neighbour of free?    no", 500, 340, H)),
      [
        R("A 20,000-way choice is like reading the whole dictionary for every question."),
        R("Instead, ask a few yes/no questions. 'Is cashback a neighbour of free?' Yes. 'Is dinner?' No. ++A handful of quick questions teach almost as much++, at a tiny fraction of the cost.",
          [appear("q1", "q2")], "Sabse mat poochho, kuch se poochho."),
      ], { source: SRC.l3(12) }),
    S("c09-build1", "build", "One true pair, five fake ones",
      st(chip("c", "free", 130, 300),
        chip("p", "cashback → yes (1)", 560, 90, { tone: "reason", hidden: true }),
        ...["dinner", "river", "seven", "blue", "chair"].map((w, i) => chip("n" + i, `${w} → no (0)`, 560, 170 + 70 * i, { tone: "trap", hidden: true })),
        label("cnt", "updated: 1 + 5 = 6 vectors, not 20,000", 560, 560, { tone: "look", hidden: true })),
      [
        R("Keep the true pair (free, cashback). The network must answer yes, 1.",
          [appear("p"), arrow("c", "p")]),
        R("Now draw k = 5 random words that are not neighbours: dinner, river, seven, blue, chair. For each, the network must answer no, 0.",
          [appear("n0", "n1", "n2", "n3", "n4")]),
        R("Only these 6 output vectors change, plus free's own input row. ==6 instead of 20,000.== Her worksheet says it simply: ++pull true neighbours closer, push random words away++.",
          [appear("cnt")]),
      ], { source: `${SRC.sp("Section A Q6")}; ${SRC.l3(12)}` }),
    S("c09-build2", "build", "Turning a score into a yes-chance",
      tst("sq", { hidden: cellsOf("sq", "squash(x)"), reason: "squash(x) = 1 / (1 + e^(−x))" }),
      [
        R("Each yes/no answer starts from a score: the dot product of free's row of W with the other word's column of W′, its output vector. Big score, probably a neighbour."),
        R("A squash function turns any score into a chance between 0 and 1: squash(x) = 1 / (1 + e^(−x)).",
          [mark("reason")]),
        R("Score 2 gives 0.881, likely yes. Score 0 gives 0.5, unsure. Score −1 gives 0.269, likely no. ++The chance of 'no' is squash(−x).++",
          [unmark("reason"), appear(cellsOf("sq", "squash(x)"))]),
      ], { source: "subjects/nlp/notes/02-word-embeddings.md (negative sampling)" }),
    S("c09-build3", "build", "How badly did it do? (new example)",
      tst("pen", { hidden: [...cellsOf("pen", "cashback").slice(2), ...cellsOf("pen", "dinner").slice(2), ...cellsOf("pen", "river").slice(2), ...cellsOf("pen", "total")] }),
      [
        R("Take a small example with k = 2 negatives. For each word, find the chance the network gives to the right answer. A score of −1 for dinner means 'no' has chance squash(1) = 0.731."),
        R("Take −ln of each chance: near 0 when the network is confident and right, large when it is wrong.",
          [appear(cellsOf("pen", "cashback").slice(2), cellsOf("pen", "dinner").slice(2), cellsOf("pen", "river").slice(2))]),
        R("Add: 0.127 + 0.313 + 0.974 = 1.414. ==river contributes most==: its score 0.5 wrongly looks like a neighbour, so ++training pushes it down hardest++.",
          [appear(cellsOf("pen", "total")), mark("river:−ln(chance)")]),
      ], { source: "subjects/nlp/notes/02-word-embeddings.md Example 9 (new example)" }),
    S("c09-build4", "build", "Which fake words get picked?",
      tst("noise", { hidden: ["col:count^0.75", "col:share used", ...["the", "food", "ruby"].flatMap((h) => [`${h}:count^0.75`, `${h}:share used`])] }),
      [
        R("Picking fake words by plain frequency would draw `the` almost every time. Word2Vec first raises each count to the power 3/4."),
        R("81^0.75 = 27, 16^0.75 = 8, 1^0.75 = 1. The total is 36, so the shares become 27/36, 8/36 and 1/36.",
          [appear("col:count^0.75", "the:count^0.75", "food:count^0.75", "ruby:count^0.75")]),
        R("The rare word's share almost triples, ==0.010 → 0.028==, and `the` drops from 0.827 to 0.750. ++Rare words get pushed away sometimes too.++",
          [appear("col:share used", "the:share used", "food:share used", "ruby:share used"), mark("ruby:share used")]),
      ], { source: "subjects/nlp/notes/02-word-embeddings.md Example 8 (new example)" }),
    S("c09-name", "name", "Name it: negative sampling, sigmoid, loss",
      st(code("pp", "(free, cashback): positive pair", 500, 80, H),
        code("ns", "dinner, river, …: k negative samples", 500, 160, H),
        code("sg", "σ(x) = 1 / (1 + e^(−x))", 500, 260, H),
        code("ls", "loss = −log σ(u_o·v_c) − Σ log σ(−u_n·v_c)", 500, 360, H),
        label("key", "v_c centre input · u_o true context output · u_n negatives' outputs", 500, 450, H)),
      [
        R("Training with a few yes/no questions instead of full softmax is **negative sampling**. The true pair is the **positive pair**; each random wrong word is a **negative sample**. Their number is k.",
          [appear("pp", "ns")]),
        R("The squash function is the **sigmoid**, σ(x) = 1 / (1 + e^(−x)). The total you computed is the **loss** for one pair: loss = −log σ(u_o·v_c) − Σ log σ(−u_n·v_c), where log means ln.",
          [appear("sg", "ls")]),
        R("v_c is the centre word's input vector, u_o the true context word's output vector, and u_n each negative's output vector.",
          [appear("key")]),
      ], { source: "subjects/nlp/notes/02-word-embeddings.md (negative sampling)" }),
    S("c09-check", "check", "Check: how many vectors change?",
      st(code("k", "k = 10 negatives per positive pair", 500, 280)),
      [R("Count the output vectors one training pair touches.")],
      {
        check: {
          prompt: "Skip-gram with negative sampling, k = 10 negatives per positive pair. How many output vectors are updated for one pair? Type a number.",
          answer: "11",
          why: "One output vector for the true context word plus one for each of the 10 negatives: 10 + 1 = 11. The centre word's input vector also changes, but the question asks about output vectors. A full softmax would touch all V of them.",
          wrong: { "10": "10 counts only the negatives. The true context word's output vector is pulled closer, so it changes too.", "12": "12 adds the centre word's input vector. The question counts output vectors only." },
        },
        source: SRC.sp("Section A Q6"),
      }),
    S("c09-exam", "exam", "Exam line: k + 1",
      st(code("f", "k negatives → k + 1 output vectors", 500, 160), code("e", "k = 5 → 6", 500, 260)),
      [
        R("[[Negative sampling: with k negatives, update k + 1 output vectors (k = 5 → 6), plus the centre word's input vector. Full softmax would touch all V.]]"),
        R("For a longer answer, write the loss with σ, and add that negatives are drawn in proportion to count^0.75."),
      ], { source: SRC.sp("Section A Q6") }),
  ]);

// =====================================================================
// c10 · GloVe co-occurrence
// =====================================================================
const GW = ["I", "love", "Python", "Java"];
T("co1", GW, [
  ["I", 0, 1, 0, 0], ["love", 1, 0, 1, 1], ["Python", 0, 1, 0, 0], ["Java", 0, 1, 0, 0],
]);
T("co1t", [...GW, "total"], [
  ["I", 0, 2, 0, 0, 2], ["love", 2, 0, 1, 1, 4], ["Python", 0, 1, 0, 0, 1], ["Java", 0, 1, 0, 0, 1],
]);
T("co2", [...GW, "total"], [
  ["I", 0, 2, 1, 1, 4], ["love", 2, 0, 1, 1, 4], ["Python", 1, 1, 0, 0, 2], ["Java", 1, 1, 0, 0, 2],
]);
const co1Cells = GW.flatMap((h) => cellsOf("co1", h));
const co1Step1 = ["I:love", "love:I", "love:Python", "Python:love"];
const co1Step2 = ["love:Java", "Java:love"];
C("c10", "GloVe: counting the whole corpus",
  "Build the co-occurrence matrix X for a window, add row totals, and compute P(j | i) = X_ij / X_i; state the definition you use.",
  [
    S("c10-why", "why", "Count everything first",
      st(box("w2v", "Word2Vec: one window at a time", 500, 120, { w: 460 }),
        label("miss", "never sees the totals", 500, 190, { tone: "trap" }),
        box("gl", "count the whole corpus once, then fit", 500, 330, { w: 520, tone: "reason", hidden: true })),
      [
        R("Word2Vec slides a small window across the text, one training pair at a time. It never looks at the totals: how often does `ice` appear near `solid` across the whole corpus?"),
        R("A Stanford team (2014) asked: why not ++count everything once++, in one big table, and then choose vectors that fit the counts?",
          [appear("gl")]),
      ], { source: SRC.ge(1) }),
    S("c10-build1", "build", "Fill the grid, window 1",
      tst("co1", { hidden: co1Cells, reason: "S1 = I love Python · S2 = I love Java · window 1" }),
      [
        R("Her example: S1 = `I love Python`, S2 = `I love Java`, with a window of 1. Make a grid with one row and one column per word."),
        R("S1: `I` sits next to `love`, and `love` next to `Python`. Add 1 to each pair, in both directions.",
          [appear(co1Step1)]),
        R("S2: `I` next to `love` again, so that cell becomes ==2==. `love` next to `Java`: add 1.",
          [set("I:love", "2"), set("love:I", "2"), mark("I:love"), appear(co1Step2)]),
        R("Every other cell is 0. ++The grid is symmetric++: row I, column love equals row love, column I.",
          [unmark("I:love"), appear(co1Cells.filter((c) => !co1Step1.includes(c) && !co1Step2.includes(c)))], "Pehle poora corpus gin lo, phir vector banao."),
      ], { source: SRC.ge(1) }),
    S("c10-build2", "build", "From counts to chances",
      tst("co1t", { hidden: GW.map((h) => `${h}:total`).concat(["col:total"]), reason: "" }),
      [
        R("Add up each row: I → 2, love → 4, Python → 1, Java → 1.",
          [appear("col:total", GW.map((h) => `${h}:total`))]),
        R("How likely is word j near word i? Divide the cell by its row's total. Of everything seen near `love`, `I` was 2 out of 4.",
          [mark("love:I", "love:total")]),
        R("So P(I | love) = 2 / 4 = ==0.5==. ++Dividing by the total of the row turns counts into chances that add up to 1 across the row.++",
          [set("reason", "P(I | love) = 2 / 4 = 0.5"), tone("look", "reason")]),
      ], { source: SRC.ge(1) }),
    S("c10-build3", "build", "Window 2: twins appear",
      tst("co2", { reason: "" }),
      [
        R("With window 2, each 3-word sentence is fully covered, so `I` also meets `Python` and `Java` once. The I row is now [0, 2, 1, 1].",
          [mark("I:Python", "I:Java")]),
        R("Look at Python's and Java's rows: [1, 1, 0, 0] and [1, 1, 0, 0]. ==Identical.== Both words appear in exactly the same company.",
          [unmark("I:Python", "I:Java"), mark("Python", "Java")]),
        R("So vectors fitted to these counts will make Python and Java alike. ++That is right: both are programming languages++, and nobody told the method.",
          [set("reason", "same rows → similar vectors"), tone("reason", "reason")]),
      ], { source: SRC.ge(1) }),
    S("c10-build4", "build", "Ratios carry the meaning",
      st(code("r1", "P(solid | ice) ÷ P(solid | steam) ≈ 8.9", 500, 110),
        label("m1", "big: solid goes with ice", 500, 170, { tone: "reason" }),
        code("r2", "P(gas | ice) ÷ P(gas | steam) ≈ 0.085", 500, 260, H),
        label("m2", "small: gas goes with steam", 500, 320, { tone: "reason", hidden: true }),
        code("r3", "water, fashion: ratio ≈ 1", 500, 410, H),
        label("m3", "near 1: no signal", 500, 470, { tone: "muted", hidden: true })),
      [
        R("Single chances are noisy. The trick is to compare them. The original paper behind this method looked at words near `ice` and near `steam`."),
        R("`solid` is about 8.9 times likelier near ice than near steam. `gas` is the reverse: a ratio of about 0.085.",
          [appear("r2", "m2")]),
        R("`water` (related to both) and `fashion` (related to neither) give about 1. ++Big ratio, goes with the first word; small ratio, goes with the second; near 1, no signal.++",
          [appear("r3", "m3")]),
      ], { source: "GloVe paper (Pennington et al., 2014), cited in the notes" }),
    S("c10-name", "name", "Name it: GloVe, co-occurrence matrix, P(j | i)",
      tst("co2", { reason: "P(j | i) = X_ij / X_i" }),
      [
        R("This method is **GloVe**, Global Vectors for Word Representation (Stanford, 2014). 'Global' because it uses counts from the whole corpus."),
        R("The grid is the **co-occurrence matrix** X. X_ij is how often word j appears in the window of word i.",
          [mark("love:I")]),
        R("The **row total** X_i adds up row i. The **co-occurrence probability** is P(j | i) = X_ij / X_i.",
          [unmark("love:I"), mark("col:total")]),
      ], { source: SRC.ge(1) }),
    S("c10-watch", "watchout", "Watch out: what to divide by",
      st(code("hers", "her board: P(I | love) = 2/2 = 100%", 500, 120, { tone: "trap" }),
        label("hl", "divides by how often love occurs", 500, 180, { tone: "trap" }),
        code("rule", "row total: P(I | love) = 2/4 = 0.5", 500, 300, { tone: "reason", hidden: true }),
        label("rl", "the GloVe paper's definition", 500, 360, { tone: "reason", hidden: true }),
        label("w2", "window 2 changes I–Java as well as I–Python", 500, 470, H)),
      [
        R("Her board computes P(I | love) = 2/2 = 100%, dividing by the number of times `love` occurs."),
        R("!!The GloVe paper divides by the row total!!, which gives 2/4 = 0.5. In the exam, use the row total and ++write the definition you are using++, so the marker sees your rule.",
          [appear("rule", "rl")]),
        R("One more slip on her board: she changes the window to 2 but updates only the I–Python cell. A full window of 2 changes I–Java too.",
          [appear("w2")]),
      ], { source: `${SRC.ge(1)}; notes "GloVe" section` }),
    S("c10-check", "check", "Check: one more chance",
      tst("co1t"),
      [R("Window-1 grid with row totals. Use the row-total rule.")],
      {
        check: {
          prompt: "From the window-1 grid, what is P(Python | love)? Type a decimal.",
          answer: "0.25",
          why: "Row love is [2, 0, 1, 1] with total 4. X(love, Python) = 1, so P(Python | love) = 1/4 = 0.25. Dividing by the number of times love occurs (2) would give 0.5, which is the board's slip.",
          wrong: { "0.5": "0.5 divides by how often love occurs (2). Divide by the row total, 4.", "1": "1 is the raw count X(love, Python). Divide it by the row total, 4." },
        },
        source: SRC.ge(1),
      }),
    S("c10-exam", "exam", "Exam line: build X, then P(j | i)",
      tst("co2", { reason: "P(I | love) = 2/4 = 0.5" }),
      [
        R("[[Build X by counting neighbours within the window in both directions, add row totals, then P(j | i) = X_ij / X_i.]] State the window and the definition."),
        R("Add one line on meaning: words with identical rows, like Python and Java, get similar vectors."),
      ], { source: SRC.ge(1) }),
  ]);

// =====================================================================
// c11 · GloVe weighting and cost; Word2Vec vs GloVe
// =====================================================================
T("fw", ["f(X)", "effect"], [
  ["1", "0.032", "rare: damped"],
  ["4", "0.089", "rare: damped"],
  ["10", "0.178", ""],
  ["50", "0.595", ""],
  ["100", "1", "full weight"],
  ["1000", "1", "capped"],
], { corner: "X" });
T("cmp", ["Word2Vec", "GloVe"], [
  ["learns from", "local windows", "global counts"],
  ["method", "predicts words", "fits log counts"],
  ["speed trick", "negative sampling", "weighting function f"],
  ["gives", "one fixed vector per word", "one fixed vector per word"],
]);
C("c11", "GloVe's weighting and cost; Word2Vec vs GloVe",
  "GloVe minimises J = Σ f(X_ij)(w_iᵀw̃_j + b_i + b̃_j − log X_ij)²; f caps frequent pairs and damps rare ones. Word2Vec predicts local context; GloVe fits global counts; both give one vector per word.",
  [
    S("c11-why", "why", "Fit vectors to counts, fairly",
      st(code("x", "counts: 1 … millions", 500, 140),
        label("the", "`the` sits near almost everything", 500, 220, { tone: "trap", hidden: true }),
        label("rare", "pairs seen once are mostly noise", 500, 290, { tone: "trap", hidden: true })),
      [
        R("GloVe has its counts. Now it must choose vectors for every word so that the vectors explain the counts."),
        R("But counts range from 1 to millions. ++If every count mattered equally, pairs with `the` would swamp training++, and pairs seen once, mostly noise, would add junk.",
          [appear("the", "rare")]),
      ], { source: SRC.sp("Section A Q7") }),
    S("c11-build1", "build", "The target for each pair (new example)",
      st(code("t", "w_i · w̃_j + b_i + b̃_j  ≈  log X_ij", 500, 90),
        code("x", "X = 4 → log 4 = 1.386", 500, 200, H),
        code("s", "current left side = 1.0", 500, 280, H),
        code("e", "error = 1.0 − 1.386 = −0.386", 500, 370, H),
        code("e2", "squared = 0.149", 500, 450, H)),
      [
        R("Each word gets two vectors, w and w̃, and two single numbers, b and b̃. The goal for words i and j: ==dot product plus the two numbers ≈ log of their count==.",
          [mark("t")]),
        R("New example: X = 4, so the target is log 4 = 1.386 (natural log). Suppose the left side is 1.0 right now.",
          [unmark("t"), appear("x", "s")]),
        R("Error = 1.0 − 1.386 = −0.386. Square it: 0.149. ++Training shrinks this squared error for every non-zero cell++ of the grid.",
          [appear("e", "e2")]),
      ], { source: "GloVe paper objective, via the notes (new example)" }),
    S("c11-build2", "build", "Weigh each error by its count",
      tst("fw", { hidden: tables.fw.rows.flatMap((r) => cellsOf("fw", r.head)), reason: "f(x) = (x/100)^0.75, capped at 1 · X = 0 skipped" }),
      [
        R("Now weight each squared error. The weight grows with the count: (x / 100)^0.75.",
          [mark("reason")]),
        R("A pair seen once gets 0.032. Our X = 4 pair gets 0.089. Seen 50 times, 0.595.",
          [unmark("reason"), appear(cellsOf("fw", "1"), cellsOf("fw", "4"), cellsOf("fw", "10"), cellsOf("fw", "50"))]),
        R("From 100 up, the weight stops at 1: ++1,000 counts no more than 100, so frequent pairs cannot dominate++. Zero cells are skipped, because log 0 does not exist.",
          [appear(cellsOf("fw", "100"), cellsOf("fw", "1000"))], "Count bada ho toh bhi weight 1 se upar nahi."),
        R("Our X = 4 pair adds 0.089 × 0.149 ≈ ==0.0133== to the total.",
          [set("reason", "X = 4: 0.089 × 0.149 ≈ 0.0133"), tone("look", "reason")]),
      ], { source: `${SRC.sp("Section A Q7")}; notes Example 7` }),
    S("c11-name", "name", "Name it: weighting function, cost function",
      st(code("f", "f(x) = (x / x_max)^α  if x < x_max, else 1", 500, 110),
        label("fp", "x_max = 100, α = 3/4", 500, 170),
        code("j", "J = Σ f(X_ij)(w_iᵀw̃_j + b_i + b̃_j − log X_ij)²", 500, 300, H),
        label("jp", "sum over cells with X_ij > 0", 500, 360, H)),
      [
        R("f is the **weighting function**: f(x) = (x / x_max)^α below x_max, else 1, with x_max = 100 and α = 3/4.",
          [mark("f")]),
        R("Adding up every weighted squared error gives GloVe's **cost function** J, summed over the cells with X_ij > 0.",
          [unmark("f"), appear("j", "jp")]),
        R("w_iᵀw̃_j is the same dot product, w_i · w̃_j, written the matrix way. The 'ᵀ' means the row vector times the column vector."),
      ], { source: "GloVe paper; notes (GloVe training objective)" }),
    S("c11-watch", "watchout", "Watch out: different method, same output",
      tst("cmp", { hidden: ["gives", ...cellsOf("cmp", "gives")] }),
      [
        R("Put the two side by side. Word2Vec learns from local windows by predicting words. GloVe learns from global counts by fitting them."),
        R("Their efficiency tricks differ too: negative sampling against the weighting function.",
          [mark("speed trick:Word2Vec", "speed trick:GloVe")]),
        R("!!But the last row is the same: one fixed vector per word.!! GloVe changes how vectors are learned, not what you get. ++Both still blend the meanings of `bank` and have no vector for unseen words.++",
          [unmark("speed trick:Word2Vec", "speed trick:GloVe"), appear(rowIds("cmp", "gives")), tone("trap", "gives:Word2Vec", "gives:GloVe")]),
      ], { source: `${SRC.mt("Q3 explanation")}` }),
    S("c11-check", "check", "Check: the sample-paper assertion",
      st(code("a", "A: GloVe's loss weights each count", 500, 220), label("r", "R: frequent pairs should not dominate; rare ones are noisy", 500, 320)),
      [R("Sample paper Section A Q7, an assertion and a reason.")],
      {
        check: {
          prompt: "A: GloVe's training loss applies a weighting function to each co-occurrence count. R: very frequent co-occurrences should not dominate training, and very rare ones are noisy. Choose.",
          options: [
            "Both true, and R explains A",
            "Both true, but R does not explain A",
            "A true, R false",
            "A false, R true",
          ],
          answer: 0,
          why: "A is true: every squared error is multiplied by f(X_ij). R is true and is the reason f has its shape: it is capped at 1, so frequent pairs cannot dominate, and it is small for small counts, so rare noisy pairs count less.",
          wrong: {
            1: "R is not a side fact: it is exactly why f caps big counts and shrinks small ones.",
            2: "R is true: f(1000) = f(100) = 1 and f(1) ≈ 0.032 show both halves.",
            3: "A is true: f(X_ij) multiplies every term of the cost function.",
          },
        },
        source: SRC.sp("Section A Q7"),
      }),
    S("c11-exam", "exam", "Exam line: Word2Vec vs GloVe",
      tst("cmp"),
      [
        R("[[Word2Vec vs GloVe: local prediction with negative sampling against global log-count fitting with a weighting function; both give one fixed vector per word.]]"),
        R("For the cost, write J = Σ f(X_ij)(w_iᵀw̃_j + b_i + b̃_j − log X_ij)² and say what f does to frequent and rare pairs."),
      ], { source: `${SRC.sp("Section B Q3(c)")}; ${SRC.mt("Q3")}` }),
  ]);

// =====================================================================
// c12 · Contextual embeddings
// =====================================================================
T("svc", ["lookup table", "sentence reader"], [
  ["vectors per word", "one, fixed", "one per occurrence"],
  ["same word, 2 meanings", "identical (cos 1.0)", "different vectors"],
  ["unseen word", "often no vector", "built from its pieces"],
  ["memory", "one V × d table", "a whole network"],
  ["time per word", "a lookup (microseconds)", "a full pass (milliseconds)"],
]);
const chargeStage = () => st(
  code("s1", "The bank put an extra charge on my card", 500, 90),
  label("m1", "fee", 920, 90, { tone: "muted" }),
  code("s2", "My phone will not hold a charge", 500, 180),
  label("m2", "battery", 920, 180, { tone: "muted" }),
  code("s3", "The police filed a charge", 500, 270),
  label("m3", "accusation", 920, 270, { tone: "muted" }),
);
C("c12", "Contextual embeddings",
  "Static: one fixed vector per word (Word2Vec, GloVe); contextual: one vector per occurrence, computed from the sentence. Compare on meaning, unseen words, memory and inference time.",
  [
    S("c12-why", "why", "One word, three meanings",
      st(chargeStage().items, box("row", "one row: charge", 500, 430, { w: 300, tone: "trap", hidden: true })),
      [
        R("Her bank-complaint data uses the word `charge` in three ways: a fee, a phone battery's power, and a police accusation.",
          [mark("s1", "s2", "s3")]),
        R("Every method so far gives `charge` ==one row of one table==. All three meanings must share one vector. ++That cannot be right for all three.++",
          [unmark("s1", "s2", "s3"), appear("row"), arrow("s3", "row")]),
      ], { source: SRC.ge(2) }),
    S("c12-picture", "picture", "Pocket dictionary or a friend?",
      st(box("dict", "pocket dictionary: one entry", 280, 180, { w: 380 }),
        label("dl", "fee + battery + accusation, mixed", 280, 250, { tone: "trap" }),
        box("fr", "a friend who heard you", 720, 180, { w: 380, hidden: true }),
        label("fl", "knows which one you meant", 720, 250, { tone: "reason", hidden: true })),
      [
        R("A pocket dictionary has one entry for `charge`, and it mixes all the meanings."),
        R("A friend sitting beside you heard your whole sentence. She knows at once whether you meant a fee, a battery or a police case.",
          [appear("fr", "fl")]),
        R("We want vectors like the friend: ++built after reading the sentence++, not looked up before it.",
          [], "Dictionary ek, matlab anek; dost poora sentence sunta hai."),
      ], { source: SRC.ge(3) }),
    S("c12-build1", "build", "A lookup gives the same row",
      st(code("s1", "…an extra charge on my card", 260, 90), code("s2", "…not hold a charge", 760, 90),
        box("row", "table row: charge", 500, 250, { w: 300 }),
        chip("v1", "v", 300, 400, H), chip("v2", "v", 700, 400, H),
        code("c", "cos(v, v) = 1.0", 500, 520, H)),
      [
        R("With a lookup table, `charge` in the fee sentence fetches the row `charge`. In the battery sentence it fetches ==the same row==.",
          [arrow("s1", "row"), arrow("s2", "row")]),
        R("Same vector both times, so the cosine between the two is exactly 1.0. The model cannot tell the meanings apart.",
          [appear("v1", "v2", "c"), arrow("row", "v1"), arrow("row", "v2")]),
        R("Worse, that row is a blend, ++pulled mostly towards whichever meaning is commoner in the corpus++.",
          [mark("row")]),
      ], { source: `${SRC.ge("3, 8")}; ${SRC.mt("Q3 II")}` }),
    S("c12-build2", "build", "A reader gives different vectors",
      st(code("s1", "…an extra charge on my card", 260, 90), code("s2", "…not hold a charge", 760, 90),
        box("rd", "reads the whole sentence", 500, 250, { w: 340 }),
        chip("v1", "v_fee", 300, 400, H), chip("v2", "v_battery", 700, 400, H),
        code("c", "cos ≈ 0.5 to 0.7 in her run", 500, 520, H)),
      [
        R("Now imagine a model that reads the whole sentence first and only then gives `charge` its vector.",
          [arrow("s1", "rd"), arrow("s2", "rd")]),
        R("The fee sentence and the battery sentence now give two different vectors. In her run their cosine was about 0.5 to 0.7: ++same word, related but different meanings++.",
          [appear("v1", "v2", "c"), arrow("rd", "v1"), arrow("rd", "v2")]),
        R("==Every occurrence of a word gets its own vector==, made from the words around it."),
      ], { source: SRC.ge("3, 8") }),
    S("c12-build3", "build", "What reading the sentence costs",
      tst("svc", { hidden: ["memory", ...cellsOf("svc", "memory"), "time per word", ...cellsOf("svc", "time per word")] }),
      [
        R("Compare the lookup table with the sentence reader. The reader wins on meaning, and it can even build a vector for a new word from its pieces."),
        R("Memory: a V × d table against a whole network of weights, which is much larger.",
          [appear(rowIds("svc", "memory"))]),
        R("Time: one lookup per word against a full pass over the sentence. ++Better meaning, paid for in memory and speed.++",
          [appear(rowIds("svc", "time per word"))]),
      ], { source: `${SRC.ge(8)}; ${SRC.sp("Section B Q4")}` }),
    S("c12-name", "name", "Name it: polysemy, static, contextual",
      st(chargeStage().items,
        label("lk", "lookup table", 250, 420), label("rd", "sentence reader", 750, 420),
        label("chain", "one-hot → Word2Vec, GloVe → contextual → BERT → GPT", 500, 530, H)),
      [
        R("One word with several meanings is **polysemy**. `charge` and `bank` are the course's examples.",
          [mark("s1", "s2", "s3")]),
        R("One fixed vector per word, from a lookup table, is a **static embedding**: Word2Vec and GloVe. One vector per occurrence, computed from the sentence, is a **contextual embedding**.",
          [unmark("s1", "s2", "s3"), set("lk", "static"), set("rd", "contextual")]),
        R("Her chain: one-hot → static (Word2Vec, GloVe) → contextual (the next concept builds the first one) → BERT and GPT later.",
          [appear("chain")]),
      ], { source: SRC.ge("1–2") }),
    S("c12-check", "check", "Check: which words change?",
      st(code("s", "Please credit my account for the reversed UPI charge.", 500, 280)),
      [R("A new complaint from her bank data. Think about which words have several meanings.")],
      {
        check: {
          prompt: "For which TWO words would a contextual model give the most meaningfully different vectors from a static one?",
          options: ["credit and charge", "please and my", "account and UPI", "the and for"],
          answer: 0,
          why: "credit (a refund here, but also a loan or a score) and charge (a fee here, but also a battery or an accusation) are polysemous, so context changes their meaning. UPI, account, please and the function words have one usual meaning, so static and contextual vectors carry about the same information.",
          wrong: {
            1: "please and my have one usual meaning; context changes little.",
            2: "UPI is an unambiguous keyword in her data; account is mostly one sense here.",
            3: "Function words carry little meaning of their own; polysemy is what context fixes.",
          },
        },
        source: "Quiz 04 (2 Sep) Q1",
      }),
    S("c12-exam", "exam", "Exam line: static vs contextual",
      tst("svc"),
      [
        R("[[Static vs contextual: one fixed vector per word against one per occurrence; polysemy blended (cos 1.0) or separated; a V × d table against a whole network; a lookup against a full pass.]]",
          [set("col:lookup table", "static"), set("col:sentence reader", "contextual")]),
        R("Her lesson: measure, do not assume. On her small bank data, contextual vectors did not clearly beat averaged GloVe, because keywords like UPI and OTP did most of the work."),
      ], { source: `${SRC.ge("8, 11")}; Quiz 04 (2 Sep) Q3` }),
  ]);

// =====================================================================
// c13 · ELMo
// =====================================================================
const SENTC = ["The", "bank", "put", "an", "extra", "charge", "on", "my", "card"];
const sentC = (y) => row(y, SENTC.map((w) => [chip, "e-" + w, w]), 10);
C("c13", "ELMo: Embeddings from Language Models",
  "ELMo: character encoder (context-free, handles new words) → 2-layer forward and backward LSTM language models, joined → task-weighted sum γ Σ s_j h_j; same input vector for bank, different top vectors.",
  [
    S("c13-why", "why", "Borrow the insides of a next-word guesser",
      st(code("p", "She sat on the river ___", 500, 140),
        chip("g", "bank", 500, 280, H),
        label("in", "its inside numbers at each word already hold the context", 500, 420, { tone: "reason", hidden: true })),
      [
        R("How do you build the sentence reader? The first famous answer (Peters and others, 2018) trains a network to predict the next word, then borrows its insides.",
          [appear("g"), arrow("p", "g")]),
        R("To predict the next word well, the network must keep track of the sentence so far. ++So its internal numbers at each word already contain the context.++ Use those numbers as the word's vector.",
          [appear("in")]),
      ], { source: SRC.ge(5) }),
    S("c13-build1", "build", "Step 1: a starting vector from letters",
      st(row(120, ["b", "a", "n", "k"].map((c, i) => [char, "ch" + i, c]), 8),
        chip("bank", "bank → starting vector", 500, 230, H),
        code("u1", "river bank   → same starting vector", 500, 340, H),
        code("u2", "cash at bank → same starting vector", 500, 410, H),
        code("new", "RuPay → still gets a vector", 500, 520, H)),
      [
        R("Step 1 builds each word's starting vector from its letters, not from a lookup table. `b`, `a`, `n`, `k` go in; a vector comes out.",
          [group(["ch0", "ch1", "ch2", "ch3"], "bank")]),
        R("Letters do not change with the sentence, so `bank` gets ==the same starting vector== in `river bank` and in `cash at the bank`.",
          [appear("u1", "u2")], "Spelling same, toh starting vector bhi same."),
        R("Bonus: a brand-new word like `RuPay` still has letters, ++so it still gets a sensible vector++ instead of 'unknown'.",
          [appear("new")]),
      ], { source: `${SRC.ge(6)}; Quiz 04 (2 Sep) Q2` }),
    S("c13-build2", "build", "Step 2: read from both ends",
      st(sentC(120),
        label("fw", "forward reader → (has seen: The bank put an extra)", 500, 230, { tone: "reason", hidden: true }),
        label("bw", "← backward reader (has seen: card my on)", 500, 300, { tone: "reason", hidden: true }),
        code("j", "at charge: [ forward | backward ]", 500, 410, H),
        label("two", "2 such layers, stacked", 500, 490, H)),
      [
        R("A forward reader goes left to right, one word at a time, carrying a running memory. Reaching `charge`, it has seen `The bank put an extra`.",
          [trace("e-The", "e-bank", "e-put", "e-an", "e-extra", "e-charge"), appear("fw")]),
        R("A separate backward reader goes right to left. Reaching `charge`, it has seen `card`, `my`, `on`.",
          [trace("e-card", "e-my", "e-on", "e-charge"), appear("bw")]),
        R("At `charge`, put the two readers' numbers side by side: [forward | backward]. ==Now the vector has seen both sides.== There are two such reader layers, stacked.",
          [appear("j", "two"), mark("e-charge")]),
      ], { source: `${SRC.ge("1, 6")}; ${SRC.mt("Q9")}` }),
    S("c13-build3", "build", "Step 3: mix the layers (new example)",
      st(code("h0", "h0 = (1, 0)   letters layer", 500, 80),
        code("h1", "h1 = (0, 2)   reader layer 1", 500, 150),
        code("h2", "h2 = (2, 2)   reader layer 2", 500, 220),
        code("s", "weights 0.2, 0.3, 0.5   scale γ = 1", 500, 320, H),
        code("r", "0.2·h0 + 0.3·h1 + 0.5·h2 = (1.2, 1.6)", 500, 420, H),
        label("lh", "lower layers: grammar · higher layers: meaning", 500, 520, H)),
      [
        R("For each word we now have three vectors: the letters layer and two reader layers. Which one should a task use? A mix of all three."),
        R("Each task learns its own weights for the mix, plus one overall scale γ. New example: weights 0.2, 0.3, 0.5 on h0, h1, h2.",
          [appear("s")]),
        R("Result: (0.2 + 0 + 1.0, 0 + 0.6 + 1.0) = ==(1.2, 1.6)==, times γ = 1. ++Lower layers carry more grammar, such as part of speech; higher layers carry more meaning.++",
          [appear("r", "lh")]),
      ], { source: `${SRC.ge(6)}; ${SRC.mt("Q8 explanation")}` }),
    S("c13-name1", "name", "Name it: ELMo, language model, character encoder",
      st(box("l0", "letters → starting vector", 500, 470, { w: 420 }),
        box("l1", "reader layer 1 (→ and ←)", 500, 330, { w: 420 }),
        box("l2", "reader layer 2 (→ and ←)", 500, 190, { w: 420 }),
        box("mix", "task mix", 500, 60, { w: 420 })),
      [
        R("A **language model** predicts the next word from the words so far, or, read backwards, the previous word from the words after it. Both readers are language models.",
          [mark("l1", "l2")]),
        R("This whole design is **ELMo**, Embeddings from Language Models (2018).",
          [unmark("l1", "l2"), mark("l0", "l1", "l2", "mix")]),
        R("Step 1, which builds vectors from letters with a small convolutional network (CNN), is the **character encoder**.",
          [unmark("l0", "l1", "l2", "mix"), set("l0", "character encoder"), mark("l0")]),
      ], { source: SRC.ge("5–6") }),
    S("c13-name2", "name", "Name it: LSTM, biLM, shallow bidirectionality",
      st(box("l0", "character encoder", 500, 470, { w: 420 }),
        box("l1", "reader layer 1 (→ and ←)", 500, 330, { w: 420 }),
        box("l2", "reader layer 2 (→ and ←)", 500, 190, { w: 420 }),
        box("mix", "task mix", 500, 60, { w: 420 }),
        label("f", "ELMo_k = γ · Σ s_j · h_k,j  (j = 0, 1, 2)", 500, 560, H)),
      [
        R("Each reader is an **LSTM**: a network that reads one word at a time and carries a memory. Block 03 opens it up.",
          [set("l1", "LSTM layer 1 (→ and ←)"), set("l2", "LSTM layer 2 (→ and ←)")]),
        R("Forward plus backward language models, two layers each, make the **biLM**, the bidirectional language model. The mix is ELMo_k = γ · Σ s_j · h_k,j over layers j = 0, 1, 2.",
          [set("mix", "γ · Σ s_j · h_j"), appear("f")]),
        R("The two directions are trained separately and only joined at the end. That is **shallow bidirectionality**."),
      ], { source: `${SRC.ge("1, 6")}; ${SRC.mt("Q9")}` }),
    S("c13-watch", "watchout", "Watch out: two mid-term traps",
      st(code("q8", "Q8: letters-layer vectors for bank: identical", 500, 110),
        label("q8b", "only the top-layer vectors differ", 500, 170, { tone: "reason" }),
        code("q9", "Q9: ELMo = two one-way readers, joined", 500, 290, H),
        label("q9b", "BERT mixes both sides in every layer", 500, 350, { tone: "reason", hidden: true }),
        label("neg", "still weak: negation (did NOT authorise), sarcasm", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Mid-term Q8, scored 0/2 last time: the two character-encoder vectors for `bank` are !!identical!!. Only the top-layer vectors differ and reflect the two senses."),
        R("Mid-term Q9: ELMo is not 'deeply' bidirectional. No layer mixes left and right together; BERT does that in every layer.",
          [appear("q9", "q9b")]),
        R("ELMo still struggles with negation (`I did NOT authorise this charge`) and sarcasm. ++Knowing word sense is not understanding the sentence++; attention and Transformers come next.",
          [appear("neg")]),
      ], { source: `${SRC.mt("Q8, Q9")}; ${SRC.ge(11)}; Quiz 05 (14 Sep) Q4` }),
    S("c13-check", "check", "Check: two bank vectors",
      st(code("s1", "She sat on the river bank", 500, 230), code("s2", "He deposited money at the bank", 500, 310)),
      [R("You read out two vectors for `bank` in each sentence: from the character encoder and from the top LSTM layer.")],
      {
        check: {
          prompt: "Which prediction is most accurate?",
          options: [
            "Input-layer vectors identical; top-layer vectors differ",
            "Both pairs differ, since the whole sentence goes in first",
            "Both pairs identical: one vector per word type",
            "Input-layer vectors differ; top-layer vectors identical",
          ],
          answer: 0,
          why: "The character encoder sees only the letters b-a-n-k, so it gives the same vector in both sentences. Context enters only in the biLM's LSTM layers, so the top-layer vectors differ and lean towards the river sense and the money sense. This is mid-term Q8.",
          wrong: {
            1: "The bottom layer never sees the neighbours; only the LSTM layers above it do.",
            2: "That describes a static embedding, which is exactly what ELMo moves away from.",
            3: "This reverses the layers: letters cannot change with context; the LSTM layers are where context enters.",
          },
        },
        source: SRC.mt("Q8"),
      }),
    S("c13-exam", "exam", "Exam line: the ELMo long answer",
      st(box("l0", "1 character encoder", 500, 470, { w: 440 }),
        box("l1", "2 forward + backward LSTM LMs, 2 layers", 500, 330, { w: 560 }),
        box("mix", "3 task-weighted sum γ Σ s_j h_j", 500, 190, { w: 440 }),
        label("c", "+ static vs contextual: polysemy, memory, inference", 500, 70, { tone: "exam" })),
      [
        R("[[ELMo for bank: character encoder (same vector in both sentences, handles new words) → forward and backward LSTM language models, joined → task-weighted sum of layers → different top vectors.]]"),
        R("[[Finish with static vs contextual on polysemy, memory and inference cost.]] That is Sample paper Section B Q4 in full."),
      ], { source: SRC.sp("Section B Q4") }),
  ]);

// =====================================================================
// c14 · The long question, faded
// =====================================================================
T("kq", ["c", "v · c", "‖c‖", "cos"], [
  ["queen", "(4, 5)", "41", "6.403", "1.000"],
  ["prince", "(5, 1)", "25", "5.099", "0.766"],
  ["castle", "(1, −2)", "−6", "2.236", "−0.419"],
], { corner: "v = (4, 5)" });
T("fp", ["c", "v · c", "‖c‖", "cos"], [
  ["rome", "(2, 3)", "13", "3.606", "1.000"],
  ["milan", "(3, 1)", "?", "?", "?"],
  ["pasta", "(−1, 2)", "?", "?", "?"],
], { corner: "v = (2, 3)" });
const kqHidden = ["queen", "prince", "castle"].flatMap((h) => cellsOf("kq", h).slice(1));
C("c14", "The long question, start to finish",
  "Sample paper B Q3: v = b − a + c, cosine with every candidate (dot, both norms, divide), pick the highest, then two reasons analogies fail and how Word2Vec and GloVe train.",
  [
    S("c14-why", "why", "The whole block in one question",
      st(code("q1", "king (5, 3) · man (2, 1) · woman (1, 3)", 500, 100),
        code("q2", "queen (4, 5) · prince (5, 1) · castle (1, −2)", 500, 180),
        label("a", "(a) v = king − man + woman", 500, 290, H),
        label("b", "(b) cosine with each candidate; name the word", 500, 340, H),
        label("c", "(c) two reasons analogies fail; Word2Vec vs GloVe training", 500, 390, H)),
      [
        R("Sample paper Section B Q3 puts this block into one long question. The word vectors are king = (5, 3), man = (2, 1), woman = (1, 3). The candidates are queen, prince and castle."),
        R("It has three parts: (a) v = king − man + woman; (b) the cosine of v with each candidate, and the predicted word; (c) theory. ++We do it worked, then faded, then you.++",
          [appear("a", "b", "c")]),
      ], { source: SRC.sp("Section B Q3") }),
    S("c14-build1", "build", "Fully worked",
      tst("kq", { hidden: kqHidden, reason: "v = (5 − 2 + 1, 3 − 1 + 3) = (4, 5) · ‖v‖ = √41 ≈ 6.403" }),
      [
        R("(a) v = (5 − 2 + 1, 3 − 1 + 3) = (4, 5). Its norm is √(16 + 25) = √41 ≈ 6.403.",
          [mark("reason")]),
        R("queen: v · c = 16 + 25 = 41, ‖c‖ = √41, so cos = 41 / 41 = 1.000.",
          [unmark("reason"), appear(cellsOf("kq", "queen").slice(1))]),
        R("prince: 20 + 5 = 25, ‖c‖ = √26 ≈ 5.099, so cos = 25 / 32.65 ≈ 0.766.",
          [appear(cellsOf("kq", "prince").slice(1))]),
        R("castle: 4 − 10 = −6, ‖c‖ = √5 ≈ 2.236, so cos ≈ −0.419.",
          [appear(cellsOf("kq", "castle").slice(1))]),
        R("The highest cosine is ==queen==. ++Write all three values++; each line carries marks.",
          [mark("queen:cos")]),
      ], { source: SRC.sp("Section B Q3") }),
    S("c14-build2", "build", "Faded: you do one row",
      tst("fp", { hidden: [...cellsOf("fp", "rome").slice(1), "milan", ...cellsOf("fp", "milan"), "pasta", ...cellsOf("fp", "pasta")], reason: "france : paris :: italy : ?" }),
      [
        R("Now a faded one: france : paris :: italy : ?, with paris = (4, 1), france = (3, 0), italy = (1, 2). Order matters: v = paris − france + italy."),
        R("v = (4 − 3 + 1, 1 − 0 + 2) = (2, 3), and ‖v‖ = √13 ≈ 3.606. rome = (2, 3): v · c = 13, so cos = 1.000.",
          [set("reason", "v = (2, 3) · ‖v‖ = √13 ≈ 3.606"), appear(cellsOf("fp", "rome").slice(1))]),
        R("Your turn on paper: milan = (3, 1). ==Find v · c, ‖c‖ and cos before you press Continue.==",
          [appear(rowIds("fp", "milan"))]),
        R("milan: 6 + 3 = 9, ‖c‖ = √10 ≈ 3.162, cos = 9 / 11.40 ≈ 0.789. ++Lower than rome++, as expected.",
          [set("milan:v · c", "9"), set("milan:‖c‖", "3.162"), set("milan:cos", "0.789")]),
      ], { source: "subjects/nlp/notes/02-word-embeddings.md Practice Q3 (adapted from Sample paper B Q3)" }),
    S("c14-name", "name", "The recipe",
      st(code("s1", "1  a : b :: c : ?  →  v = b − a + c", 500, 90),
        code("s2", "2  each candidate: v · c, ‖c‖, cos", 500, 190, H),
        code("s3", "3  answer = highest cos; write every value", 500, 290, H),
        code("s4", "4  (c): reasons + Word2Vec vs GloVe", 500, 390, H)),
      [
        R("Here is the recipe for every analogy question. Step 1: for a : b :: c : ?, compute v = b − a + c. For man : woman :: king : ?, that is king − man + woman.",
          [mark("s1")]),
        R("Step 2: for each candidate, the dot product, its norm, then the cosine. Step 3: the answer is the highest cosine, and you write every value.",
          [unmark("s1"), appear("s2", "s3")], "Har candidate ka cos likho; marks wahin hain."),
        R("Step 4: the theory part, which the next screen gives you in full.",
          [appear("s4")]),
      ], { source: SRC.sp("Section B Q3") }),
    S("c14-watch", "watchout", "Part (c): why analogies fail",
      st(row(110, [[box, "f1", "blended meanings"], [box, "f2", "rare words"]], 40),
        row(230, [[box, "f3", "input words excluded"], [box, "f4", "noisy relations"]], 40),
        label("tr", "Word2Vec: predicts local context · GloVe: fits global log counts", 500, 380, H)),
      [
        R("Part (c) asks why analogies fail on real embeddings. !!One: a word with several meanings has one blended vector!!, so its offsets are noisy. Two: rare words have poorly trained vectors."),
        R("Three: the nearest word is often an input word, so the input words must be excluded. Four: relations like bird : fly :: fish : swim are noisy, because `fly` is also an insect."),
        R("Then the training difference: ++Word2Vec predicts local context (skip-gram or CBOW, with negative sampling); GloVe fits global log co-occurrence counts with a weighted cost function.++",
          [appear("tr")]),
      ], { source: `${SRC.sp("Section B Q3(c)")}; Quiz 03 (31 Aug) Q3` }),
    S("c14-check", "check", "Your turn: finish the faded table",
      tst("fp", { reason: "v = (2, 3) · ‖v‖ = √13 ≈ 3.606" }),
      [R("Last row of the faded example. Work on paper: dot product, norm, divide.")],
      {
        check: {
          prompt: "Cosine of v = (2, 3) with pasta = (−1, 2), to 3 decimals. Type it, for example 0.123.",
          answer: "0.496",
          why: "v · pasta = 2×(−1) + 3×2 = −2 + 6 = 4. ‖pasta‖ = √(1 + 4) = √5 ≈ 2.236. cos = 4 / (3.606 × 2.236) = 4 / 8.062 ≈ 0.496. rome (1.000) is still the highest, so the answer is rome.",
          wrong: { "4": "4 is the dot product. Divide it by ‖v‖ × ‖pasta‖ ≈ 8.062." },
        },
        source: "subjects/nlp/notes/02-word-embeddings.md Practice Q3",
      }),
    S("c14-recap", "recap", "Block recap: the chain and the numbers",
      st(label("ch", "one-hot → Word2Vec (CBOW, skip-gram) → GloVe → contextual → ELMo", 500, 50),
        code("n1", "cos = a · b / (‖a‖ ‖b‖)", 260, 150), code("n2", "parameters = 2Vd", 760, 150),
        code("n3", "k negatives → k + 1", 260, 240), code("n4", "window 2: 14 pairs", 760, 240),
        code("n5", "P(j | i) = X_ij / X_i", 260, 330), code("n6", "f(x) = (x/100)^0.75 ≤ 1", 760, 330),
        label("t1", "traps: Word2Vec has no OOV vector · GloVe is still static", 500, 430, { tone: "trap" }),
        label("t2", "ELMo's character vectors for bank are identical · ELMo is shallow", 500, 480, { tone: "trap" })),
      [
        R("The chain: one-hot (sparse, no meaning) → Word2Vec and GloVe (dense, one fixed vector per word) → contextual vectors, first from ELMo."),
        R("The numericals: cosine, 2Vd, k + 1, pair counting, P(j | i) and the weighting f. ++Each one is a short, fixed recipe.++"),
        R("The traps: her slide says Word2Vec solves OOV, but standard Word2Vec has no vector for an unseen word; FastText and ELMo's characters do. And small data favours skip-gram, per the graded mid-term."),
      ], { source: "subjects/nlp/notes/02-word-embeddings.md (one-day revision)" }),
    S("c14-exam", "exam", "Exam line: the long question",
      tst("kq"),
      [
        R("[[Sample B Q3: v = (4, 5); cosines 1.000, 0.766, −0.419 → queen; then two failure reasons and local prediction (Word2Vec) vs global counts (GloVe).]]"),
        R("Practise once more from a blank page with new numbers. Then this block's practice stage tests each recipe separately."),
      ], { source: SRC.sp("Section B Q3") }),
  ]);

// =====================================================================
// glossary
// =====================================================================
const glossary = {
  "vector": "A list of numbers that stands for something, here a word.",
  "word representation": "The way a word is turned into a vector of numbers.",
  "corpus": "The large collection of text a method counts or learns from.",
  "count-based method": "A word representation built by counting words: one-hot, bag of words, TF-IDF.",
  "neural network": "A program of many adjustable numbers (weights) that learns from examples.",
  "vocabulary": "The list of all different words a method knows; its size is V.",
  "one-hot encoding": "Each word is a V-long vector with a 1 in its own slot and 0 everywhere else.",
  "sparse vector": "A vector that is almost all zeros.",
  "out of vocabulary": "OOV: a word that was not in the vocabulary, so the method has no vector for it.",
  "dot product": "Multiply two vectors position by position and add up: a · b.",
  "word embedding": "A short, dense, learned vector for a word; similar words get nearby vectors.",
  "dense vector": "A vector whose numbers are mostly non-zero.",
  "dimension": "One position in a vector; an embedding has 50–300 of them.",
  "distributional hypothesis": "Words used in similar contexts tend to have similar meanings.",
  "pre-trained embedding": "Vectors trained by someone else on a huge corpus, downloaded and reused.",
  "transfer learning": "Reusing what was learned on one big task for another, smaller task.",
  "cosine similarity": "cos(a, b) = a · b / (‖a‖ ‖b‖): how alike two directions are, from −1 to 1.",
  "norm": "The length of a vector: ‖a‖ = √(sum of squares).",
  "cosine distance": "1 − cosine similarity.",
  "Word2Vec": "Google's 2013 shallow network that learns word vectors by a fill-in-the-blank game.",
  "context window": "How many words on each side of the centre word count as its neighbours.",
  "centre word": "The word in the middle of the window.",
  "context word": "A neighbour of the centre word inside the window.",
  "training pair": "One (centre word, context word) pair used for training.",
  "CBOW": "Continuous Bag of Words: Word2Vec that guesses the centre word from its averaged context.",
  "input matrix": "W, size V × d: one row per word; after training its rows are the embeddings.",
  "hidden layer": "The middle list of d numbers; in CBOW, the average of the context rows.",
  "output matrix": "W′, size d × V: turns the hidden numbers into one score per word.",
  "softmax": "Turns a list of scores into chances that add up to 1.",
  "skip-gram": "Word2Vec that guesses each context word from the centre word.",
  "parameter": "One number the network learns; Word2Vec has 2Vd of them.",
  "negative sampling": "Training on the true pair plus k random wrong words as yes/no questions, instead of full softmax.",
  "positive pair": "A true (centre, context) pair from the text.",
  "negative sample": "A random word that is not a neighbour, used as a 'no' example.",
  "sigmoid": "σ(x) = 1 / (1 + e^(−x)): squashes a score into a chance between 0 and 1.",
  "loss": "A number saying how badly the network did; training makes it smaller.",
  "GloVe": "Global Vectors (Stanford, 2014): word vectors fitted to whole-corpus co-occurrence counts.",
  "co-occurrence matrix": "X, where X_ij counts how often word j appears in the window of word i.",
  "co-occurrence probability": "P(j | i) = X_ij / X_i: the chance that word j appears near word i.",
  "row total": "X_i, the sum of row i of the co-occurrence matrix.",
  "weighting function": "f(x) = (x/x_max)^α, capped at 1: stops frequent pairs dominating and damps rare ones.",
  "cost function": "GloVe's J = Σ f(X_ij)(w_iᵀw̃_j + b_i + b̃_j − log X_ij)², minimised in training.",
  "polysemy": "One word having several meanings, like bank or charge.",
  "static embedding": "One fixed vector per word, whatever the sentence (Word2Vec, GloVe).",
  "contextual embedding": "A vector per occurrence, computed from the surrounding sentence (ELMo, BERT).",
  "ELMo": "Embeddings from Language Models (2018): contextual vectors from a character encoder and a 2-layer biLM.",
  "language model": "A model that predicts the next word (or the previous one) from the words around it.",
  "character encoder": "ELMo's first layer: builds a word's vector from its letters with a small CNN.",
  "LSTM": "A network that reads one word at a time and carries a memory (block 03).",
  "biLM": "Bidirectional language model: a forward and a backward LSTM language model.",
  "shallow bidirectionality": "Left and right context are learned separately and only joined at the end.",
};

const walk = {
  version: 2,
  title: "Word embeddings",
  glossary,
  concepts,
  data: { tables },
};
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes, ${Object.keys(tables).length} tables`);
