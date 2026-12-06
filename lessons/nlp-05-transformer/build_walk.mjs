// Generates walk.json for NLP block 05, the Transformer (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/nlp/walk-brief.md).
// Edit this file, then run:  node lessons/nlp-05-transformer/build_walk.mjs
// and check with:            node lessons/nlp-05-transformer/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Element sizes (used by the overlap check) follow web/lib/walk/model.ts elSize().
// Every number shown here is recomputed in verify_walk.mjs.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text"), char = E("char"), stack = E("stack");
const H = { hidden: true };
const st = (...groups) => ({ kind: "elements", items: groups.flat(Infinity) });
const tab = (ref, hidden = [], o = {}) => ({ kind: "table", ref, ...(hidden.length ? { hidden } : {}), ...o });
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
const group = (ids, into) => ({ do: "group", ids, into });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const copy = (id, to, as) => ({ do: "copy", id, to, as });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const push = (stk, t, id) => (id ? { do: "push", stack: stk, text: t, id } : { do: "push", stack: stk, text: t });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const cells = (heads, cols) => heads.flatMap((h) => cols.map((c) => `${h}:${c}`));

const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });

const P1 = "Transformers Phase 1 lecture";
const P2 = "Transformer Phase 2 lecture";
const LIM = "Limitations of Transformer lecture";
const W3 = ["I", "love", "cats"];

// ===================================================================== c01
C("c01", "Why replace the RNN?",
  "List the RNN's limits (sequential steps, fading long-range links, one fixed-size memory) and say how the Transformer answers each: parallel matrix products and one-hop links between all words.",
  [
    S("c01-why", "why", "An RNN waits in line",
      st(code("f", "hₜ = f(xₜ, hₜ₋₁)", 500, 110),
        range(1, 5).map((i) => box("h" + i, "h" + "₀₁₂₃₄₅"[i], 20 + 160 * i, 290, { w: 110, hidden: true })),
        range(1, 5).map((i) => label("sl" + i, "step " + i, 20 + 160 * i, 370, H)),
        label("idle", "the graphics chip mostly waits", 500, 480, { tone: "trap", hidden: true })),
      [
        R("In block 03 you met the RNN. It runs through a sentence one word at a time, carrying a memory vector h. Each step needs the memory from the step before: hₜ = f(xₜ, hₜ₋₁).",
          [mark("f"), appear("h1", "h2", "h3", "h4", "h5", "sl1", "sl2", "sl3", "sl4", "sl5"), arrow("h1", "h2"), arrow("h2", "h3"), arrow("h3", "h4"), arrow("h4", "h5")]),
        R("So step 5 must wait for steps 1 to 4. ==Nothing can start early.== A long text makes a long queue, while a graphics chip that could do thousands of sums at once mostly waits.",
          [unmark("f"), trace("h1", "h2", "h3", "h4", "h5"), appear("idle")]),
      ], { source: `${P1} p. 3` }),
    S("c01-picture", "picture", "Picture a relay race and a round table",
      st(label("rl", "relay race", 230, 90, { tone: "muted" }),
        range(1, 4).map((i) => chip("r" + i, String(i), 50 + 90 * i, 200)),
        label("garble", "message gets garbled", 230, 300, { tone: "trap", hidden: true }),
        label("tl", "round table", 750, 90, { tone: "muted" }),
        chip("pA", "A", 750, 170), chip("pB", "B", 880, 290), chip("pC", "C", 750, 410), chip("pD", "D", 620, 290),
        label("hear", "everyone hears everyone", 750, 500, { tone: "reason", hidden: true })),
      [
        R("Picture a relay race where a message passes from runner to runner. Runner 4 cannot start until runner 3 arrives, and every handover can garble the message a little.",
          [arrow("r1", "r2"), arrow("r2", "r3"), arrow("r3", "r4"), trace("r1", "r2", "r3", "r4"), appear("garble")]),
        R("Now picture a round-table meeting. Everyone hears everyone directly, at the same time. ++No waiting in line, and no message passed through ten people.++",
          [arrow("pA", "pC"), arrow("pB", "pD"), arrow("pA", "pB"), arrow("pB", "pC"), arrow("pC", "pD"), arrow("pD", "pA"), appear("hear")],
          "Relay mein message bigadta hai; meeting mein sab seedha sunte hain."),
      ], { source: "Analogy from the block 05 notes (relay race vs round table)" }),
    S("c01-build1", "build", "A far-apart link takes many steps",
      st(text("s1", "The man who was standing near the cars that were", 500, 70),
        text("s2", "parked outside the building was very tired.", 500, 115),
        chip("wman", "man", 90, 260), range(1, 12).map((i) => char("d" + i, "•", 110 + 60 * i, 260, { tone: "muted" })), chip("wwas", "was", 900, 260),
        label("between", "12 words in between", 500, 330, { tone: "muted", hidden: true }),
        chip("wman2", "man", 220, 450, H), chip("wwas2", "was", 780, 450, H),
        label("hop", "one direct hop", 500, 530, { tone: "reason", hidden: true })),
      [
        R("Who was tired? The man. To get this right, the word 'was' near the end must connect to 'man' near the start.", [mark("wman", "wwas")]),
        R("In an RNN, the fact about 'man' travels through all 12 words in between, one step at a time. ==Each step can blur it a little==, as you saw with vanishing gradients in block 03.",
          [unmark("wman", "wwas"), appear("between"), trace("wman", ...range(1, 12).map((i) => "d" + i), "wwas")]),
        R("What if 'was' could look straight back at 'man', in a single step? ++One hop, however far apart the two words are.++",
          [appear("wman2", "wwas2", "hop"), arrow("wwas2", "wman2")]),
      ], { source: `${P1} p. 14 (her sentence)` }),
    S("c01-build2", "build", "Every word linked to every word, all at once",
      st(W3.map((w, i) => chip("t" + i, w, 200 + 300 * i, 120)), W3.map((w, i) => chip("b" + i, w, 200 + 300 * i, 420)),
        label("nine", "3 × 3 = 9 links, none waits", 500, 530, { tone: "reason", hidden: true })),
      [
        R("Now give every word a direct line to every word, itself included. For 'I love cats' that makes 3 × 3 = 9 lines.",
          [...[0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => arrow("t" + a, "b" + b)))]),
        R("No line waits for another line. All nine can be worked out at the same moment, as one table of numbers. ++Graphics chips are built for exactly this kind of job.++", [appear("nine")]),
        R("Each word can now take information from every other word. So it gets a new vector that fits this sentence: 'bank' near 'river' differs from 'bank' near 'money'.", [mark("b2")]),
      ], { source: `${P1} pp. 2–3, 9–10` }),
    S("c01-name", "name", "Name it: long-range dependency, parallelism, Transformer",
      st(code("n1", "long-range dependency", 500, 150, H), code("n2", "parallelism", 500, 270, H), code("n3", "Transformer: no recurrence", 500, 390, H)),
      [
        R("A link between words that are far apart is a **long-range dependency**. RNNs handle these badly, because the link passes through many steps.", [appear("n1")]),
        R("Doing many pieces of work at the same moment is **parallelism**. An RNN has almost none along the sentence.", [appear("n2")]),
        R("The model built only on 'every word looks at every word, all at once' is the **Transformer**, from the 2017 paper 'Attention Is All You Need'. It has no step-by-step memory at all.", [appear("n3")]),
      ], { source: `${P1} pp. 2–3, 20` }),
    S("c01-watch", "watchout", "Watch out: faster, not smaller, and not free",
      st(label("w1", "✗ fewer parameters", 260, 150, { tone: "trap" }), label("w2", "✓ parallel work, one-hop links", 720, 150, { tone: "reason" }),
        code("g1", "3 words → 9 links", 500, 330, H), code("g2", "1,000 words → 1,000,000 links", 500, 420, H)),
      [
        R("A common wrong answer: the Transformer wins because it has fewer parameters. !!It need not have fewer.!! It wins because its work runs in parallel and every pair of words is one hop apart (Quiz 07 Q2).", [mark("w1")]),
        R("And it is not free. With n words there are n × n links: 3 words make 9, but 1,000 words make 1,000,000. ++Part C of this block is about that cost and its fixes.++", [unmark("w1"), appear("g1", "g2")]),
      ], { source: "Portal Quiz 07 (21 Sep) Q2; Limitations lecture p. 1" }),
    S("c01-check", "check", "Check: why the RNN must wait",
      st(range(1, 5).map((i) => box("h" + i, "h" + "₀₁₂₃₄₅"[i], 20 + 160 * i, 300, { w: 110 }))),
      [R("One question on the RNN's main limit. Look at the chain of steps.")],
      {
        check: {
          prompt: "Why can an RNN not work out step 5 before step 4?",
          options: ["Step 5 needs the memory vector that step 4 produces", "Step 5 has more parameters than step 4", "A graphics chip can only run one step at a time"],
          answer: 0,
          why: "Each RNN step computes hₜ = f(xₜ, hₜ₋₁), so step 5 needs h₄ as an input. That chain is what blocks parallel work. The weights are shared, so every step has the same parameters, and a graphics chip can run thousands of sums at once; the RNN just gives it nothing to run side by side.",
          wrong: {
            "1": "Every RNN step uses the same shared weights, so step 5 has no more parameters than step 4. The real block is its input: h₄.",
            "2": "A graphics chip is good at doing many sums at once. The RNN cannot use that, because each step waits for the one before.",
          },
        },
      }),
    S("c01-exam", "exam", "Exam line: RNN limits and the Transformer's answer",
      tab("rnnVsT"),
      [
        R("[[Q: Give the limitations of RNNs and how the Transformer addresses them.]] Answer with this table: each RNN problem on the left, the Transformer's answer on the right."),
        R("Open with one definition line: the Transformer replaces step-by-step recurrence with attention between all words, computed in parallel. Its price, n × n links, comes in part C.", [mark("Order:Transformer")]),
      ], { source: `${P1} p. 21 (her summary table)` }),
  ]);

// ===================================================================== c02
const xRows = [["I", "[1, 0]", 170], ["love", "[0, 1]", 270], ["cats", "[1, 1]", 370]];
C("c02", "Self-attention: query, key, value",
  "Explain self-attention: each token attends to every token of the same sequence; Q = XW_Q, K = XW_K, V = XW_V; Q and K decide who, V decides what.",
  [
    S("c02-why", "why", "'it' needs 'animal', in the same sentence",
      st(text("sent", "The animal didn't cross the road because it was tired.", 500, 120),
        chip("cAnimal", "animal", 200, 320), chip("cRoad", "road", 420, 320), chip("cIt", "it", 620, 320), chip("cTired", "tired", 820, 320),
        label("same", "same sentence", 500, 450, { tone: "reason", hidden: true })),
      [
        R("A sentence from the teacher's slides: 'The animal didn't cross the road because it was tired.' What does 'it' mean? The animal, not the road.", [mark("cIt")]),
        R("So the vector for 'it' must take in information from 'animal'. ==Both words are in the same sentence.== There is no second sentence and no translation here.", [arrow("cIt", "cAnimal"), appear("same")]),
        R("Block 04's attention linked a word being written to a different, source sentence. ++Now each word must look at the other words of its own sentence.++"),
      ], { source: `${P1} p. 2` }),
    S("c02-picture", "picture", "Picture a library",
      st(box("lq", "your question", 180, 220, { w: 240 }), box("lt", "spine titles", 500, 220, { w: 240, hidden: true }), box("lp", "book pages", 820, 220, { w: 240, hidden: true }),
        label("lq2", "what you look for", 180, 300, { tone: "muted" }), label("lt2", "what you match against", 500, 300, { tone: "muted", hidden: true }), label("lp2", "what you take away", 820, 300, { tone: "muted", hidden: true })),
      [
        R("Think of a library. You walk in with a question, for example 'cats as pets'."),
        R("Each book has a title on its spine. You match your question against the titles. A close match means 'read this one'.", [appear("lt", "lt2"), arrow("lq", "lt")]),
        R("Then you take the pages, not the titles, from the matching books, and more from the better matches. ++Matching and taking use different parts of a book.++", [appear("lp", "lp2"), arrow("lt", "lp")]),
      ], { source: "Analogy for Q/K/V; lecture wording 'Q/K decide who, V decides what' (Phase 1 p. 10)" }),
    S("c02-build1", "build", "Three vectors from one",
      st(label("hx", "x", 200, 90, { tone: "muted" }),
        label("hq", "q = x·W_Q", 480, 90, { tone: "muted", hidden: true }), label("hk", "k = x·W_K", 680, 90, { tone: "muted", hidden: true }), label("hv", "v = x·W_V", 880, 90, { tone: "muted", hidden: true }),
        xRows.map(([w, v, y]) => [label("lw" + w, w, 90, y), code("x" + w, v, 200, y)]),
        label("ident", "toy example: grids = identity, so q = k = v = x", 500, 480, { tone: "reason", hidden: true })),
      [
        R("The teacher's tiny example is 'I love cats'. Each word has 2 numbers: I = [1, 0], love = [0, 1], cats = [1, 1]. Stacked as rows, they form a grid X.", [mark("xI", "xlove", "xcats")]),
        R("Each word multiplies its vector by three learned grids, W_Q, W_K and W_V, making three new vectors: q (what it looks for), k (what it offers for matching) and v (what it hands over).",
          [unmark("xI", "xlove", "xcats"), appear("hq", "hk", "hv")]),
        R("Here all three grids are the identity, which changes nothing. ==So q, k and v all equal the word's own vector.== Real models learn different grids.",
          [...xRows.flatMap(([w, , y]) => [copy("x" + w, [480, y], "q" + w), copy("x" + w, [680, y], "k" + w), copy("x" + w, [880, y], "v" + w)]), appear("ident")]),
      ], { source: `${P1} pp. 4–5` }),
    S("c02-build2", "build", "Score cats against every word",
      st(code("qc", "q(cats) = [1, 1]", 500, 90),
        code("k1", "k(I) = [1, 0]", 280, 220), code("k2", "k(love) = [0, 1]", 280, 310), code("k3", "k(cats) = [1, 1]", 280, 400),
        code("p1", "1·1 + 1·0 = 1", 720, 220, H), code("p2", "1·0 + 1·1 = 1", 720, 310, H), code("p3", "1·1 + 1·1 = 2", 720, 400, H),
        label("best", "best match: itself", 720, 490, { tone: "reason", hidden: true })),
      [
        R("Take 'cats'. Its q is [1, 1]. To score how well it matches each word, take a dot product with that word's k: multiply the matching numbers and add.", [mark("qc")]),
        R("Against I: 1·1 + 1·0 = 1. Against love: 1·0 + 1·1 = 1. Against cats itself: 1·1 + 1·1 = 2.", [unmark("qc"), appear("p1", "p2", "p3"), trace("p1", "p2", "p3")]),
        R("A bigger score means a better match, so cats matches itself most. ++Next, the scores become shares that add up to 1, and cats' new vector is the share-weighted mix of everyone's v.++", [appear("best"), mark("p3")]),
      ], { source: `${P1} pp. 6–8 (score(cats, love) = 1, cats → cats = 2)` }),
    S("c02-name", "name", "Name it: self-attention, query, key, value",
      st(code("fq", "Q = X·W_Q", 200, 150), code("fk", "K = X·W_K", 500, 150), code("fv", "V = X·W_V", 800, 150),
        label("lq", "query: looks for", 200, 225, { hidden: true }), label("lk", "key: offers", 500, 225, { hidden: true }), label("lv", "value: hands over", 800, 225, { hidden: true }),
        label("who", "Q and K decide who; V decides what", 500, 380, { tone: "reason", hidden: true })),
      [
        R("This is **self-attention**: each word builds its new vector by looking at all the words of the same sentence, itself included."),
        R("q is the **query**: what this word looks for. k is the **key**: what each word offers to be matched against. v is the **value**: the information it hands over.", [appear("lq", "lk", "lv")]),
        R("For all words at once: Q = X·W_Q, K = X·W_K, V = X·W_V. ++The query and key decide who to attend to; the value decides what is passed.++", [appear("who")], "Query = sawaal, Key = label, Value = asli maal."),
      ], { source: `${P1} pp. 5, 10` }),
    S("c02-watch", "watchout", "Watch out: 'self' does not mean 'only itself'",
      st(label("bad", "✗ each word looks only at itself", 260, 120, { tone: "trap" }), label("good", "✓ Q, K, V all come from one sentence", 730, 120, { tone: "reason", hidden: true }),
        W3.map((w, i) => chip("s" + i, w, 250 + 250 * i, 330))),
      [
        R("Watch the word 'self'. !!It does not mean each word looks only at itself.!! Then no vector would ever change.", [mark("bad")]),
        R("It means the queries, keys and values all come from the same sentence. Every word looks at every word, and its own vector is just one of them.",
          [unmark("bad"), appear("good"), arrow("s0", "s1"), arrow("s0", "s2"), arrow("s1", "s2")]),
      ], { source: `${P1} p. 20` }),
    S("c02-check", "check", "Check: where do the keys come from?",
      st(code("sent", "I love cats", 500, 250)),
      [R("One question on what 'self' means in self-attention.")],
      {
        check: {
          prompt: "In self-attention on 'I love cats', where do the keys come from?",
          options: ["From the same sentence, 'I love cats'", "From a second sentence, such as its translation", "Only from the word that is doing the looking"],
          answer: 0,
          why: "In self-attention the queries, keys and values are all made from the same sequence X: K = X·W_K. Every word of 'I love cats' offers a key, and every word's query is matched against all of them. A second sentence would be block 04's setting, where a word being written looks at a source sentence, and 'only itself' would change nothing.",
          wrong: {
            "1": "Keys from another sentence belong to block 04's attention between two sentences. 'Self' means the keys come from the same sentence as the queries.",
            "2": "If a word matched only its own key, its weights would be [1] and its vector would never take in anything new. Every word of the sentence offers a key.",
          },
        },
      }),
    S("c02-exam", "exam", "Exam line: explain self-attention",
      st(code("e1", "Q = X·W_Q   K = X·W_K   V = X·W_V", 500, 200), label("e2", "'it' → 'animal' in the same sentence", 500, 320, { tone: "reason" })),
      [
        R("[[Q: Explain the self-attention mechanism.]] Write: every token attends to all tokens of the same sequence. Give Q = XW_Q, K = XW_K, V = XW_V, then 'Q and K decide who, V decides what'."),
        R("Add the teacher's example, 'it' taking information from 'animal', and one line on why it was needed: an RNN links far words only through many steps."),
      ], { source: `${P1} pp. 2–10` }),
  ]);

// ===================================================================== c03
C("c03", "Attention by hand: QKᵀ, softmax, × V",
  "Compute self-attention by hand: S = QKᵀ (rows = queries, columns = keys), softmax each row, Z = AV; for 'I love cats' with identity weights, row I → [0.422, 0.155, 0.422] → [0.844, 0.577].",
  [
    S("c03-why", "why", "From scores to new vectors, for all words at once",
      st(code("X", "Q = K = V = X = [[1, 0], [0, 1], [1, 1]]", 500, 160),
        label("need1", "1. a score for every pair", 500, 270, { hidden: true }), label("need2", "2. shares that add up to 1", 500, 330, { hidden: true }), label("need3", "3. the mixed new vector", 500, 390, { hidden: true })),
      [
        R("We have q, k and v for all three words. Now the numbers. For every word we need three things: a score against each word, the shares, and the new vector.", [appear("need1", "need2", "need3")]),
        R("Doing this word by word is slow. ++Stack the rows into grids Q, K and V, and one grid product scores every query against every key at once.++", [mark("X")]),
      ], { source: `${P1} pp. 4–7` }),
    S("c03-build1", "build", "Fill the score grid cell by cell",
      tab("qkt", cells(W3, W3), { reason: "" }),
      [
        R("Write the queries down the side and the keys across the top. ==Each cell is one dot product: the row word's q with the column word's k.==", [mark("col:I", "col:love", "col:cats")]),
        R("Row I: [1, 0]·[1, 0] = 1, [1, 0]·[0, 1] = 0, [1, 0]·[1, 1] = 1.", [unmark("col:I", "col:love", "col:cats"), appear("I:I", "I:love", "I:cats"), trace("I:I", "I:love", "I:cats")]),
        R("Row love: 0, 1, 1. Row cats: 1, 1, 2, as you found before.", [appear("love:I", "love:love", "love:cats"), appear("cats:I", "cats:love", "cats:cats"), mark("cats:cats")]),
        R("This whole grid is Q times K turned on its side, written QKᵀ. The T means transpose: rows become columns. ++Row = query, column = key.++", [unmark("cats:cats"), set("reason", "S = QKᵀ   (row = query, column = key)")]),
      ], { source: `${P1} pp. 6–7` }),
    S("c03-build2", "build", "Turn row I into shares",
      st(label("hI", "I", 380, 80, { tone: "muted" }), label("hL", "love", 580, 80, { tone: "muted" }), label("hC", "cats", 780, 80, { tone: "muted" }),
        label("r1", "score", 140, 150), code("s1", "1", 380, 150), code("s2", "0", 580, 150), code("s3", "1", 780, 150),
        label("r2", "e to the power", 140, 250, H), code("e1", "2.718", 380, 250, H), code("e2", "1", 580, 250, H), code("e3", "2.718", 780, 250, H),
        label("r3", "total", 140, 340, H), code("sum", "6.436", 580, 340, H),
        label("r4", "÷ total", 140, 430, H), code("a1", "0.422", 380, 430, H), code("a2", "0.155", 580, 430, H), code("a3", "0.422", 780, 430, H),
        label("rows", "love: [0.155, 0.422, 0.422]   cats: [0.212, 0.212, 0.576]", 500, 530, H)),
      [
        R("Turn row I's scores [1, 0, 1] into shares. First raise e (about 2.718) to the power of each score: e¹ = 2.718, e⁰ = 1, e¹ = 2.718. ++This makes every number positive.++", [appear("r2", "e1", "e2", "e3")]),
        R("Add them up: 2.718 + 1 + 2.718 = 6.436.", [appear("r3", "sum")]),
        R("Divide each by the total: [0.422, 0.155, 0.422]. ==These shares add up to 1==, and bigger scores got bigger shares.", [appear("r4", "a1", "a2", "a3"), mark("a1", "a3")]),
        R("Do the same to the other rows. Row love gives [0.155, 0.422, 0.422]. Row cats gives [0.212, 0.212, 0.576].", [unmark("a1", "a3"), appear("rows")]),
      ], { source: `${P1} pp. 7–8` }),
    S("c03-build3", "build", "Mix the v vectors",
      st(code("o1", "o(I) = 0.422·[1, 0] + 0.155·[0, 1] + 0.422·[1, 1]", 500, 130),
        code("o2", "= [0.422 + 0.422, 0.155 + 0.422]", 500, 230, H), code("o3", "= [0.844, 0.577]", 500, 320, H),
        label("was", "I was [1, 0]", 300, 420, { tone: "muted", hidden: true }), label("now", "now it has some love and cats in it", 640, 420, { tone: "reason", hidden: true }),
        label("Z", "Z ≈ [[0.844, 0.577], [0.577, 0.844], [0.788, 0.788]]", 500, 510, H)),
      [
        R("Last step: mix the v vectors using row I's shares: 0.422 of v(I), 0.155 of v(love) and 0.422 of v(cats).", [mark("o1")]),
        R("Add the first numbers, then the second numbers: [0.422 + 0.422, 0.155 + 0.422] = [0.844, 0.577]. The teacher adds the rounded shares, as here.", [unmark("o1"), appear("o2", "o3")]),
        R("'I' started as [1, 0]. ++Its new vector has taken in some of 'love' and 'cats'.++ Doing every row gives the full output grid Z.", [appear("was", "now", "Z")], "Score, share, mix: teen kadam."),
      ], { source: `${P1} p. 9 (o_I = 0.422V_I + 0.155V_love + 0.422V_cats)` }),
    S("c03-name", "name", "Name it: attention score, softmax, attention weight",
      st(code("f1", "S = QKᵀ", 500, 110, H), code("f2", "A = softmax(S), each row sums to 1", 500, 210, H), code("f3", "Z = A·V", 500, 310, H), code("f4", "dₖ = 2 here", 500, 430, H)),
      [
        R("Each number in QKᵀ is an **attention score**. The e-power-then-divide step is **softmax**, and its outputs are the **attention weights**: A = softmax(QKᵀ), one row per query.", [appear("f1", "f2")]),
        R("Z = A·V gives each word a **contextual embedding**: a vector that depends on the sentence around it. Word2Vec gave 'bank' one fixed vector; now 'bank' near 'river' differs from 'bank' near 'money'.", [appear("f3")]),
        R("The length of each query and key vector is written **dₖ**. Here dₖ = 2.", [appear("f4")]),
      ], { source: `${P1} pp. 7–11` }),
    S("c03-watch", "watchout", "Watch out: QKᵀ, not QK",
      st(code("w1", "Q: 3 × 2      K: 3 × 2", 500, 120), code("w2", "QK = (3 × 2)(3 × 2)  ✗", 500, 230, { tone: "trap" }),
        code("w3", "QKᵀ = (3 × 2)(2 × 3) = 3 × 3  ✓", 500, 340, H), label("w4", "in general: (n × dₖ)(dₖ × n) = n × n", 500, 440, { tone: "reason", hidden: true })),
      [
        R("A common slip is to write QK. !!Q is 3 × 2 and K is 3 × 2, so QK cannot be multiplied!!: the inner sizes, 2 and 3, differ.", [mark("w2")]),
        R("Turn K on its side: Kᵀ is 2 × 3. Now (3 × 2)(2 × 3) = 3 × 3, ++one score for every query–key pair++. In general Q is n × dₖ and QKᵀ is n × n.", [unmark("w2"), appear("w3", "w4")]),
      ], { source: `${P1} pp. 6–7` }),
    S("c03-check", "check", "Check: one attention weight",
      st(code("row", "row love of QKᵀ = [0, 1, 1]", 500, 250)),
      [R("Use the row of attention scores and softmax, as built above.")],
      {
        check: {
          prompt: "Row love of QKᵀ is [0, 1, 1]. What attention weight does 'love' give to 'I'?",
          options: ["0.155", "0.422", "0", "0.333"],
          answer: 0,
          why: "Softmax the row: e⁰ = 1, e¹ = 2.718, e¹ = 2.718, total 6.436. The weight on I is 1 / 6.436 = 0.155. A score of 0 does not give a weight of 0, because e⁰ = 1. And 0.333 would need all three scores to be equal.",
          wrong: {
            "1": "0.422 is the weight on love and on cats, which both scored 1: 2.718 / 6.436. The score for I is 0.",
            "2": "A score of 0 still gives e⁰ = 1, so the weight is 1 / 6.436, not 0.",
            "3": "One third would need three equal scores. Here I scores 0 while the others score 1.",
          },
        },
      }),
    S("c03-exam", "exam", "Exam line: the attention recipe",
      st(code("r1", "1. Q = XW_Q, K = XW_K, V = XW_V", 500, 120), code("r2", "2. S = QKᵀ (rows = queries)", 500, 210),
        code("r3", "3. softmax each row; check sum = 1", 500, 300), code("r4", "4. Z = AV", 500, 390), label("r5", "next concept: one more step between 2 and 3", 500, 480, { tone: "muted", hidden: true })),
      [
        R("[[Recipe for an attention numerical: Q, K, V → S = QKᵀ → softmax each row → Z = AV.]] Label rows as queries and columns as keys, and show each row summing to 1."),
        R("The lecture's first pass skips one step, and so did we. The next concept adds it: dividing the scores by √dₖ before softmax.", [appear("r5")]),
      ], { source: `${P1} pp. 4–9; notes Recipe A` }),
  ]);

// ===================================================================== c04
C("c04", "Why divide by √dₖ",
  "Explain the √dₖ: with unit-variance parts Var(q·k) = dₖ; large scores saturate softmax and gradients vanish; dividing by √dₖ restores variance 1 (dₖ = 64: 8 → 1).",
  [
    S("c04-why", "why", "Big scores make softmax one-sided",
      st(label("real", "real models: dₖ = 64", 500, 90, { tone: "muted" }),
        code("sm1", "softmax([1, 2, 3]) = [0.090, 0.245, 0.665]", 500, 220, H),
        code("sm2", "softmax([10, 20, 30]) = [0.000, 0.000, 1.000]", 500, 350, H)),
      [
        R("Our vectors had 2 numbers. Real models use dₖ = 64 or more, and a dot product adds up dₖ products, so scores can get large."),
        R("Softmax of small scores [1, 2, 3] gives [0.090, 0.245, 0.665]: every word gets some weight.", [appear("sm1")]),
        R("Make the scores ten times bigger, [10, 20, 30], and softmax gives [0.000, 0.000, 1.000]. !!All the weight piles onto one word.!!", [appear("sm2"), mark("sm2")]),
      ], { source: `${P1} pp. 11–12; notes` }),
    S("c04-build1", "build", "How big do scores get?",
      st(code("sum", "q·k = q₁k₁ + q₂k₂ + … + q₆₄k₆₄", 500, 90),
        label("v1", "each term: average 0, variance 1", 500, 190, H), label("v2", "64 terms added: variance 64", 500, 270, H),
        label("v3", "typical size: √64 = 8", 500, 350, { tone: "look", hidden: true }), label("v4", "divide by √64 = 8: typical size 1", 500, 450, { tone: "reason", hidden: true })),
      [
        R("Why do scores grow with dₖ? Suppose each number in q and k is random, with average 0 and variance 1. Variance measures how widely numbers spread around their average.", [appear("v1")]),
        R("Each product qᵢkᵢ also has average 0 and variance 1. Adding dₖ independent terms adds their variances: ==Var(q·k) = dₖ==.", [appear("v2")]),
        R("The typical size of a score is the square root of the variance, √dₖ. With dₖ = 64 that is 8. ++Divide every score by √dₖ, and the typical size is back to 1, whatever dₖ is.++", [appear("v3", "v4")]),
      ], { source: `${P1} pp. 11–12; Contest 2 Q9` }),
    S("c04-build2", "build", "Why one-sided weights stop learning",
      st(code("w", "weights [0.000, 0.000, 1.000]", 500, 130), label("n1", "nudge a score a little", 500, 230, H),
        label("n2", "weights hardly move", 500, 300, H), label("n3", "gradient ≈ 0: learning stalls", 500, 380, { tone: "trap", hidden: true }),
        label("n4", "scaled scores: weights spread, learning goes on", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Why is a one-sided row bad? Training works by nudging the scores and watching how the weights change. That change, the gradient, tells the model which way to learn.", [appear("n1")]),
        R("When one weight is already 1.000 and the rest are 0.000, a small nudge changes almost nothing. ==The gradient is close to 0==, so learning stalls.", [appear("n2", "n3")]),
        R("With scores divided by √dₖ, the weights stay spread out, nudges matter, and learning keeps going.", [appear("n4")]),
      ], { source: `${P1} p. 12; Contest 2 Q9` }),
    S("c04-build3", "build", "The lecture example, scaled",
      st(label("hI", "I", 380, 70, { tone: "muted" }), label("hL", "love", 580, 70, { tone: "muted" }), label("hC", "cats", 780, 70, { tone: "muted" }),
        label("r1", "score ÷ √2", 140, 140), code("s1", "0.707", 380, 140), code("s2", "0", 580, 140), code("s3", "0.707", 780, 140),
        label("r2", "e to the power", 140, 230, H), code("e1", "2.028", 380, 230, H), code("e2", "1", 580, 230, H), code("e3", "2.028", 780, 230, H),
        label("r3", "÷ 5.056", 140, 320, H), code("a1", "0.401", 380, 320, H), code("a2", "0.198", 580, 320, H), code("a3", "0.401", 780, 320, H),
        label("old", "unscaled: [0.422, 0.155, 0.422]", 500, 410, { tone: "muted", hidden: true }),
        code("out", "o(I) = [0.802, 0.599]", 500, 500, H)),
      [
        R("Back to 'I love cats', where dₖ = 2 and √2 = 1.414. Row I's scores [1, 0, 1] become [0.707, 0, 0.707].", [mark("s1", "s3")]),
        R("e-powers: 2.028, 1 and 2.028. Their total is 5.056. Weights: [0.401, 0.198, 0.401].", [unmark("s1", "s3"), appear("r2", "e1", "e2", "e3", "r3", "a1", "a2", "a3")]),
        R("Compare the unscaled [0.422, 0.155, 0.422]. ++Scaling made the weights a little flatter.++ The output is 0.401·[1, 0] + 0.198·[0, 1] + 0.401·[1, 1] = [0.802, 0.599].", [appear("old", "out")]),
      ], { source: `${P1} p. 12` }),
    S("c04-name", "name", "Name it: scaled dot-product attention",
      st(code("F", "Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V", 500, 180, H),
        label("m1", "match", 330, 260, H), label("m2", "scale", 480, 260, H), label("m3", "normalise", 640, 260, H), label("m4", "retrieve", 800, 260, H),
        code("sat", "one-sided softmax → gradient ≈ 0", 500, 400, H)),
      [
        R("The full formula is **scaled dot-product attention**: Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V. 'Dot-product' is QKᵀ; 'scaled' is the ÷ √dₖ.", [appear("F")]),
        R("A softmax pushed to almost one-hot, with near-zero gradients, is called **softmax saturation**. Dividing by √dₖ prevents it.", [appear("sat")]),
        R("Read the formula as four verbs: match, scale, normalise, retrieve.", [appear("m1", "m2", "m3", "m4")], "QKᵀ = kaun relevant, softmax = kitna, × V = woh information le lo."),
      ], { source: `${P1} p. 23 (her one formula)` }),
    S("c04-watch", "watchout", "Watch out: two √dₖ traps",
      st(label("t1", "✗ √dₖ makes rows sum to 1 (softmax does)", 500, 100, { tone: "trap" }),
        code("q15a", "dₖ = 16, each number variance 4", 500, 220, H), code("q15b", "each product: 4 × 4 = 16", 500, 300, H),
        code("q15c", "Var(q·k) = 16 × 16 = 256", 500, 380, H), code("q15d", "÷ √16 = ÷ 4  →  256 / 16 = 16", 500, 460, H)),
      [
        R("Trap 1: !!√dₖ does not make each row add up to 1.!! Softmax does that. Scaling only controls how big the scores are.", [mark("t1")]),
        R("Trap 2: the scaled variance is 1 only when each number has variance 1. Mid-term Q15: dₖ = 16, and each number has variance 4. Each product then has variance 4 × 4 = 16.", [unmark("t1"), appear("q15a", "q15b")]),
        R("So Var(q·k) = 16 × 16 = 256. Dividing by √16 = 4 divides the variance by 16: 256 / 16 = 16, ++not 1++.", [appear("q15c", "q15d")]),
      ], { source: "Portal Mid-term Q15 (4 marks)" }),
    S("c04-check", "check", "Check: what does the code print?",
      st(code("c1", "Q = K = np.eye(2)", 500, 150), code("c2", "S = Q @ K.T / np.sqrt(2)", 500, 230),
        code("c3", "W = softmax of each row of S", 500, 310), code("c4", "print(np.round(W, 2))", 500, 390)),
      [R("Sample Paper A15, as printed. Work out S first, then each row.")],
      {
        check: {
          prompt: "What does the code print?",
          options: ["[[1. 0.] [0. 1.]]", "[[0.67 0.33] [0.33 0.67]]", "[[0.73 0.27] [0.27 0.73]]", "[[0.5 0.5] [0.5 0.5]]"],
          answer: 1,
          why: "QKᵀ is the identity, so after dividing by √2, S has 0.707 on the diagonal and 0 elsewhere. Row 1: e^0.707 = 2.028 and e⁰ = 1, total 3.028, so 0.67 and 0.33; row 2 mirrors it. 0.73 forgets the √2, because e / (e + 1) = 0.73. The identity skips softmax, and 0.5 treats both scores as equal.",
          wrong: {
            "0": "That is S before softmax (and before scaling). Softmax never gives an exact 0 here, because e⁰ = 1.",
            "2": "0.73 = e / (e + 1) is the unscaled softmax of [1, 0]. The code divides by √2 first, giving [0.707, 0].",
            "3": "Equal weights would need equal scores. The diagonal score is 0.707 and the other is 0.",
          },
        },
      }),
    S("c04-exam", "exam", "Exam line: why √dₖ",
      st(code("x1", "1. Var(q·k) = dₖ (unit-variance parts)", 500, 140), code("x2", "2. big scores saturate softmax", 500, 230),
        code("x3", "3. gradients vanish, learning stalls", 500, 320), code("x4", "4. ÷ √dₖ → variance 1", 500, 410)),
      [
        R("[[Q: Why does attention divide by √dₖ?]] Write the four lines on the stage: variance dₖ, saturation, vanishing gradients, and variance 1 after scaling."),
        R("Then the example: dₖ = 64, so a typical score is about 8 before scaling and about 1 after. If the question gives each number variance σ², the answers become dₖσ⁴ and σ⁴."),
      ], { source: "Contest 2 Q9 (3 marks); Mid-term Q15; Worksheet Q4–Q6" }),
  ]);

// ===================================================================== c05
const PEcols = ["sin p", "cos p", "sin(p/100)", "cos(p/100)"];
const PErows = ["p = 0", "p = 1", "p = 2", "p = 3"];
C("c05", "Positional encoding",
  "Compute sinusoidal PE (d_model = 4: [sin p, cos p, sin 0.01p, cos 0.01p], radians; PE(1) = [0.8415, 0.5403, 0.0100, 1.0000]) and explain why order is needed and why PE(p)·PE(p+k) depends only on k.",
  [
    S("c05-why", "why", "Attention cannot see word order",
      st(W3.map((w, i) => chip("a" + i, w, 250 + 250 * i, 150)), ["Cats", "love", "I"].map((w, i) => chip("b" + i, w, 250 + 250 * i, 290)),
        label("same", "same three output vectors, in a different order", 500, 410, { tone: "trap", hidden: true }),
        label("rnn", "an RNN got order for free, word by word", 500, 500, { tone: "muted", hidden: true })),
      [
        R("Attention compares every word with every word. But look closely: nothing in QKᵀ or softmax uses where a word sits in the sentence."),
        R("So 'I love cats' and 'Cats love I' give the same three output vectors, only listed in a different order. !!The model cannot tell who loves whom.!!", [appear("same"), mark("a2", "b0")]),
        R("An RNN knew the order for free, because it went word by word. ++Running all words at once threw the order away++, so we must put it back.", [unmark("a2", "b0"), appear("rnn")]),
      ], { source: `${P1} pp. 14–15 ('I love cats.' / 'Cats love I.')` }),
    S("c05-build1", "build", "Add a position vector to each word",
      st(label("l1", "word 'cats'", 210, 150), code("v1", "[0.2, 0.7, 0.1, 0.4]", 600, 150),
        label("l2", "+ position 2", 210, 250, H), code("v2", "[0.9, 0.1, 0.5, 0.2]", 600, 250, H),
        label("l3", "= what enters attention", 210, 370, H), code("v3", "[1.1, 0.8, 0.6, 0.6]", 600, 370, H),
        label("diff", "'cats' at position 5 enters as a different vector", 500, 480, { tone: "reason", hidden: true })),
      [
        R("The fix: give every position its own vector of numbers, and add it to the word's vector before attention starts."),
        R("The teacher's example: the word 'cats' has the vector [0.2, 0.7, 0.1, 0.4]. Position 2 has the vector [0.9, 0.1, 0.5, 0.2].", [appear("l2", "v2")]),
        R("Add them number by number: [1.1, 0.8, 0.6, 0.6]. ++Now 'cats' at position 2 and 'cats' at position 5 enter attention as different vectors.++", [appear("l3", "v3", "diff")]),
      ], { source: `${P1} p. 19 (X_cat = E_cat + PE)` }),
    S("c05-build2", "build", "Position vectors made of waves",
      st(code("g1", "angle for pair i = p / 10000^(2i/d)", 500, 110),
        code("g2", "even slot: sin(angle)   odd slot: cos(angle)", 500, 200, H),
        code("g3", "d = 4, pair 0: p / 1 = p", 500, 310, H), code("g4", "d = 4, pair 1: p / 100", 500, 390, H),
        code("g5", "p → [sin p, cos p, sin(p/100), cos(p/100)]", 500, 490, H)),
      [
        R("Where do position vectors come from? The original Transformer uses waves. Slots go in pairs, 0 and 1, then 2 and 3. Pair i turns position p into an angle.", [mark("g1")]),
        R("The angle is p / 10000^(2i/d): p divided by 10000 to the power 2i/d, where d is the vector length. Even slots take its sine, odd slots its cosine.", [unmark("g1"), appear("g2")]),
        R("For d = 4: pair 0 divides by 10000⁰ = 1, pair 1 by 10000^(2/4) = 100. ==So position p gets [sin p, cos p, sin(p/100), cos(p/100)]==: a fast wave and a slow wave.", [appear("g3", "g4", "g5")]),
      ], { source: `${P1} p. 18 (her formula); Worksheet Section A` }),
    S("c05-build3", "build", "Fill in the first positions",
      tab("pe", cells(PErows, PEcols)),
      [
        R("Work out the first positions. Angles are in radians, your calculator's RAD mode. Position 0: sin 0 = 0, cos 0 = 1, so [0, 1, 0, 1].", [appear(...cells(["p = 0"], PEcols))]),
        R("Position 1: sin 1 = 0.8415, cos 1 = 0.5403, sin 0.01 = 0.0100, cos 0.01 = 1.0000. ==This is exactly Sample Paper B10(a).==",
          [appear(...cells(["p = 1"], PEcols)), mark("p = 1")]),
        R("Positions 2 and 3 follow the same way. ++Every row is different, and every number stays between −1 and 1++, however long the sentence.",
          [unmark("p = 1"), appear(...cells(["p = 2", "p = 3"], PEcols))]),
      ], { source: "Sample Paper B10(a); Worksheet Section A (verified to 4 decimals)" }),
    S("c05-build4", "build", "The dot product sees only the gap",
      st(code("v2", "p₂ = [0.9093, −0.4161, 0.0200, 0.9998]", 500, 75), code("v5", "p₅ = [−0.9589, 0.2837, 0.0500, 0.9988]", 500, 145),
        code("dot", "p₂·p₅ = −0.87195 − 0.11805 + 0.00100 + 0.99855", 500, 235, H), code("dot2", "≈ 0.0096", 500, 300, H),
        code("cos", "cos 3 + cos 0.03 = −0.98999 + 0.99955 ≈ 0.0096", 500, 400, H),
        label("only", "depends on the gap (3), not on the place", 500, 500, { tone: "reason", hidden: true })),
      [
        R("One more property, and the teacher tests it. Write p₂ for the position vector of position 2, and p₅ for position 5. They are three apart. Take their dot product."),
        R("Multiply slot by slot and add: −0.87195 − 0.11805 + 0.00100 + 0.99855, which is about 0.0096.", [appear("dot", "dot2")]),
        R("Now cos 3 + cos 0.03 = −0.98999 + 0.99955, also about 0.0096. The same! For each pair, sin a·sin b + cos a·cos b = cos(b − a). ++So the dot product depends only on the gap, 3, not on where the pair sits.++", [appear("cos", "only"), mark("dot2", "cos")]),
      ], { source: "Worksheet Section A Q1; Mid-term Q16" }),
    S("c05-name", "name", "Name it: positional encoding, sinusoidal, d_model",
      st(code("n1", "Xᵢ = Eᵢ + PEᵢ", 500, 100, H),
        code("n2", "PE(pos, 2i) = sin(pos / 10000^(2i/d_model))", 500, 200, H),
        code("n3", "PE(pos, 2i+1) = cos(pos / 10000^(2i/d_model))", 500, 290, H),
        code("n4", "shuffle the inputs → outputs shuffle the same way", 500, 420, H)),
      [
        R("The position vector added to each word is its **positional encoding**, PE: Xᵢ = Eᵢ + PEᵢ, where Eᵢ is word i's own vector. The wave version is called **sinusoidal**, meaning sine-shaped.", [appear("n1")]),
        R("The vector length d is written **d_model**, the model's width. So PE(pos, 2i) = sin(pos / 10000^(2i/d_model)), and PE(pos, 2i+1) uses cos. Pair i's speed, 1 / 10000^(2i/d_model), is written ωᵢ.", [appear("n2", "n3")]),
        R("Without PE, shuffling the input words only shuffles the output vectors the same way. That is **permutation equivariance** (Contest 2 Q1).", [appear("n4")], "Position bhi ek vector hai: bas jod do."),
      ], { source: `${P1} pp. 14–19; Contest 2 Q1` }),
    S("c05-watch", "watchout", "Watch out: radians, and why PE exists",
      st(code("r1", "sin 1 (radians) = 0.8415  ✓", 500, 150), code("r2", "sin 1° (degrees) = 0.0175  ✗", 500, 250, { tone: "trap" }),
        label("q5", "PE restores order; not for GPU batching or sorting", 500, 400, { tone: "reason", hidden: true })),
      [
        R("!!The classic slip is a calculator in degree mode.!! It gives sin 1° = 0.0175, not 0.8415. Switch to radians before you start.", [mark("r2")]),
        R("And a quiz trap: PE is needed because processing all words at once loses the order. It is not for GPU batching, sorting, or restoring something the tokenizer removed (Quiz 07 Q5).", [unmark("r2"), appear("q5")]),
      ], { source: "Notes, Traps; Portal Quiz 07 (21 Sep) Q5" }),
    S("c05-check", "check", "Check: what does PE(p)·PE(p + k) depend on?",
      st(code("q", "PE(p) · PE(p + k)", 500, 250)),
      [R("Mid-term Q16, which you met before. Use the gap property built above.")],
      {
        check: {
          prompt: "For the sinusoidal encoding, the dot product PE(p)·PE(p + k), for a fixed gap k ≠ 0, depends on:",
          options: ["only k", "only p", "both p and k", "nothing; it is always 0"],
          answer: 0,
          why: "For each frequency pair, sin(ωp)·sin(ω(p + k)) + cos(ωp)·cos(ω(p + k)) = cos(ωk). The p cancels. Summing over the pairs gives Σ cos(ωᵢk), with no p in it. You checked it: PE(2)·PE(5) = 0.0096 = cos 3 + cos 0.03. It is not always 0: at k = 0 it equals d_model / 2.",
          wrong: {
            "1": "Positions 2 and 5 gave cos 3 + cos 0.03; positions 10 and 13 give the same. Moving the pair does not change the dot product.",
            "2": "Each pair contributes cos(ωk), and p cancels inside it. Only the gap is left.",
            "3": "The sum Σ cos(ωᵢk) is 0.0096 for k = 3 and d_model / 2 for k = 0: not always 0.",
          },
        },
      }),
    S("c05-exam", "exam", "Exam line: Sample Paper B10(a) and (b)",
      st(code("e1", "PE(1) = [0.8415, 0.5403, 0.0100, 1.0000]", 500, 180), code("e2", "PE(p)·PE(p+k) = Σ cos(ωᵢk)", 500, 300)),
      [
        R("[[Sample Paper B10: (a) the PE of position 1 for d_model = 4; (b) why positions are needed and why sinusoids help with relative positions.]] For (a), show both angles, 1 and 0.01, before the values."),
        R("For (b): attention alone ignores order, so PE adds it. PE(p)·PE(p + k) = Σ cos(ωᵢk) depends only on k, so a fixed gap looks the same anywhere in the sentence."),
      ], { source: "Sample Paper B10(a)(b); Mid-term Q16" }),
  ]);

// ===================================================================== c06
const shapeRows = ["X", "W_Q, W_K, W_V", "Q, K, V", "scores QKᵀ", "run output"];
C("c06", "Multi-head attention",
  "Explain multi-head attention: h heads in parallel with their own W_Q, W_K, W_V, concatenated and multiplied by W_O; dₖ = d_model / h (512 / 8 = 64); parameters 4·d_model² (+ 4·d_model).",
  [
    S("c06-why", "why", "One pattern per word is not enough",
      st(text("sent", "The animal didn't cross the road because it was tired.", 500, 100),
        chip("it", "it", 500, 250), chip("an", "animal", 220, 420), chip("ti", "tired", 780, 420),
        label("who", "who?", 330, 320, { tone: "muted", hidden: true }), label("state", "what state?", 690, 320, { tone: "muted", hidden: true })),
      [
        R("Back to 'The animal didn't cross the road because it was tired.' 'it' should link to 'animal' to know who. It should also link to 'tired' to know its state.", [arrow("it", "an"), arrow("it", "ti"), appear("who", "state")]),
        R("One attention run gives 'it' only one row of weights. !!Its shares must be split between both links, so each link is weaker.!!", [mark("it")]),
        R("Other words need other links too: 'cross' with 'road', and grammar links between neighbours. ++One pattern per word is not enough.++", [unmark("it")]),
      ], { source: `${P1} pp. 15–16` }),
    S("c06-picture", "picture", "Picture three film reviewers",
      st(box("r1", "story", 200, 160, { w: 180 }), box("r2", "music", 500, 160, { w: 180 }), box("r3", "acting", 800, 160, { w: 180 }),
        box("ed", "one review", 500, 400, { w: 240, hidden: true })),
      [
        R("A film magazine sends three reviewers to the same film. One watches only the story, one the music, one the acting."),
        R("Each writes a short note. The editor glues the notes together and rewrites them as one review. ++Three narrow views beat one person trying to watch everything.++",
          [appear("ed"), arrow("r1", "ed"), arrow("r2", "ed"), arrow("r3", "ed")], "Teen nazar, ek report."),
      ], { source: "Analogy for multiple heads" }),
    S("c06-build1", "build", "Two runs side by side: the shapes",
      tab("mhaShapes", cells(shapeRows, ["shape"]), { reason: "4 words, width 8, 2 runs, each 8 / 2 = 4 wide" }),
      [
        R("The teacher's shapes: 4 words, each a vector of 8 numbers, so X is 4 × 8. We will do 2 attention runs side by side, each 8 / 2 = 4 wide.", [appear("X:shape"), mark("reason")]),
        R("Each run has its own W_Q, W_K and W_V of size 8 × 4. So its Q, K and V are (4 × 8)(8 × 4) = 4 × 4.", [unmark("reason"), appear("W_Q, W_K, W_V:shape", "Q, K, V:shape")]),
        R("Its scores QKᵀ are 4 × 4, one per word pair as always. Softmax, then times V, gives a 4 × 4 output. ++Each run has its own weights, so each can learn its own pattern.++", [appear("scores QKᵀ:shape", "run output:shape")]),
      ], { source: `${P1} p. 17 (her shape walk-through)` }),
    S("c06-build2", "build", "Glue the runs, then mix",
      st(box("o1", "run 1: 4 × 4", 300, 120, { w: 220 }), box("o2", "run 2: 4 × 4", 700, 120, { w: 220 }),
        box("cat", "glued: 4 × 8", 500, 260, { w: 260, hidden: true }),
        code("mix", "× mixing grid (8 × 8)", 500, 370, H), code("res", "= 4 × 8, the same shape as X", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Now put the two 4 × 4 outputs side by side, word by word. Gluing them gives a 4 × 8 grid.", [group(["o1", "o2"], "cat")]),
        R("Multiply by one more learned 8 × 8 grid, which mixes what the two runs found: (4 × 8)(8 × 8) = 4 × 8.", [appear("mix")]),
        R("++The result is 4 × 8, the same shape as X.++ That will matter soon: it lets us add the input back and stack many layers.", [appear("res")]),
      ], { source: `${P1} p. 17` }),
    S("c06-build3", "build", "Count the weights",
      st(code("p1", "d = 512, 8 runs, each 64 wide", 500, 90),
        code("p2", "one run's W_Q: 512 × 64", 500, 180, H), code("p3", "8 runs: 512 × 512 = 262,144", 500, 260, H),
        code("p4", "W_Q, W_K, W_V, mixing: 4 × 262,144", 500, 350, H), code("p5", "= 1,048,576 + 2,048 biases", 500, 430, H),
        code("p6", "= 1,050,624", 500, 510, H)),
      [
        R("The original paper uses vectors of 512 numbers and 8 runs, each 512 / 8 = 64 wide."),
        R("One run's W_Q is 512 × 64. Eight runs side by side make 512 × 512 = 262,144 weights, the same as one big W_Q. The same holds for W_K and W_V.", [appear("p2", "p3")]),
        R("Add the 512 × 512 mixing grid: 4 × 262,144 = 1,048,576 weights, plus 4 × 512 = 2,048 biases, so 1,050,624 in all. ++Splitting into runs costs nothing extra.++", [appear("p4", "p5", "p6")]),
      ], { source: "Notes, Multi-head parameter count (verified)" }),
    S("c06-name", "name", "Name it: attention head, multi-head attention, W_O",
      st(code("f1", "headᵢ = Attention(X·W_Qⁱ, X·W_Kⁱ, X·W_Vⁱ)", 500, 120, H),
        code("f2", "MultiHead(X) = Concat(head₁, …, head_h)·W_O", 500, 220, H),
        code("f3", "dₖ = d_model / h", 500, 340, H), code("f4", "parameters: 4·d_model² (+ 4·d_model)", 500, 430, H)),
      [
        R("Each attention run is an **attention head**. Running h heads side by side, gluing (concatenating) their outputs and mixing them is **multi-head attention** (MHA).", [appear("f1")]),
        R("The mixing grid is called **W_O**, the output projection. So MultiHead(X) = Concat(head₁, …, head_h)·W_O.", [appear("f2")]),
        R("Rules to remember: dₖ = d_model / h, so 512 / 8 = 64, and BERT-base has 768 / 12 = 64. Parameters: 4·d_model², plus 4·d_model biases.", [appear("f3", "f4")]),
      ], { source: `${P1} pp. 15–17` }),
    S("c06-watch", "watchout", "Watch out: what heads are not",
      st(label("x1", "✗ chunks of the sentence", 500, 110, { tone: "trap" }), label("x2", "✗ identical copies, averaged", 500, 180, { tone: "trap" }),
        label("x3", "✗ layers stacked on top", 500, 250, { tone: "trap" }),
        label("ok", "✓ parallel views, each with its own learned weights", 500, 380, { tone: "reason", hidden: true })),
      [
        R("Quiz 07 Q3 offers wrong pictures of heads. !!Heads are not chunks of the sentence!!: every head sees all the words. They are not identical copies averaged together, and they are not layers stacked on top of each other.", [mark("x1")]),
        R("++They are parallel views of the same words, each with its own learned weights++, so each can learn a different pattern.", [unmark("x1"), appear("ok")]),
      ], { source: "Portal Quiz 07 (21 Sep) Q3" }),
    S("c06-check", "check", "Check: the head size",
      st(code("q", "d_model = 768, h = 12", 500, 250)),
      [R("Use the dimension rule from the Name-it scene.")],
      {
        check: {
          prompt: "A model has d_model = 768 and 12 heads. What is dₖ?",
          options: ["64", "768", "12", "9,216"],
          answer: 0,
          why: "dₖ = d_model / h = 768 / 12 = 64. Each head works on a 64-wide slice, and the 12 heads together cover all 768. 768 would mean one head with no split, and 9,216 is 768 × 12: multiplying instead of dividing.",
          wrong: {
            "1": "768 is the whole width. With 12 heads each head gets 768 / 12.",
            "2": "12 is the number of heads, not the size of each.",
            "3": "9,216 = 768 × 12. The rule divides: dₖ = d_model / h.",
          },
        },
      }),
    S("c06-exam", "exam", "Exam line: multi-head attention",
      st(code("e1", "4 × 8 → 2 heads of 4 × 4 → concat 4 × 8 → ·W_O → 4 × 8", 500, 200), code("e2", "4·512² = 1,048,576 (+ 2,048)", 500, 320)),
      [
        R("[[Q: Explain multi-head attention with its dimensions.]] Write headᵢ, the concatenation and W_O, the rule dₖ = d_model / h, and the 4 × 8 shape walk on the stage."),
        R("For a parameter question: 4·d_model², plus 4·d_model biases. For 512 that is 1,048,576, or 1,050,624 with biases. Watch for it as a wrong option in Sample Paper A16."),
      ], { source: `${P1} pp. 15–17; Sample Paper A16 options` }),
  ]);

// ===================================================================== c07
const NX = [300, 440, 580, 720];
const numRow = (p, vals, y, o = {}) => vals.map((v, i) => code(p + i, v, NX[i], y, o));
C("c07", "Add & Norm: residual connection and layer normalization",
  "Explain residual connections (Y = X + F(X): [2, 3, 1, 4] + [0.5, −1, 2, 0.5] = [2.5, 2, 3, 4.5]) and LayerNorm (per token: [2, 4, 6, 8] → μ 5, σ² 5 → [−1.342, −0.447, 0.447, 1.342]); Add & Norm = LayerNorm(X + Sublayer(X)).",
  [
    S("c07-why", "why", "Deep stacks need two safety nets",
      st(chip("x", "x", 150, 250), box("att", "attention", 450, 250, { w: 200 }), chip("new", "mixed vector", 780, 250),
        label("p1", "the original word could be washed away", 500, 380, { tone: "trap", hidden: true }),
        label("p2", "numbers drift; early layers learn slowly", 500, 450, { tone: "trap", hidden: true })),
      [
        R("So far, attention replaces each word's vector with a mix. Stack many such layers and two problems appear.", [arrow("x", "att"), arrow("att", "new")]),
        R("First, a layer could wash away what the word was. Second, in a deep stack the numbers can drift very large or very small, and the gradients that train the early layers fade, as in block 03.", [appear("p1", "p2")]),
        R("++We need to keep the original, and keep the numbers in a steady range.++"),
      ], { source: `${P2} pp. 2–3` }),
    S("c07-picture", "picture", "Picture 'track changes'",
      st(code("t1", "original text", 500, 140), code("t2", "+ small corrections", 500, 250, H), code("t3", "= edited text", 500, 360, H)),
      [
        R("When you edit a document with 'track changes', you do not retype the page. You keep the original and add small corrections on top.", [appear("t2", "t3")]),
        R("If a correction is useless, the original still stands. ++The editor only has to learn the changes.++", [], "Original rakho, sirf badlaav jodo."),
      ], { source: "Analogy from the block 05 notes" }),
    S("c07-build1", "build", "Add the input back",
      st(label("lx", "x", 140, 150), numRow("x", ["2", "3", "1", "4"], 150),
        label("la", "attention(x)", 140, 250), numRow("a", ["0.5", "−1", "2", "0.5"], 250),
        label("ls", "x + attention(x)", 140, 370, H), numRow("s", ["2.5", "2", "3", "4.5"], 370, H),
        label("same", "only works when both have the same length", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Do what the editor does. The teacher's example: x = [2, 3, 1, 4], and the attention layer outputs [0.5, −1, 2, 0.5].", [mark("x0", "a0")]),
        R("Add them slot by slot: 2 + 0.5 = 2.5, 3 − 1 = 2, 1 + 2 = 3, 4 + 0.5 = 4.5. The result is [2.5, 2, 3, 4.5].", [unmark("x0", "a0"), appear("ls", "s0", "s1", "s2", "s3"), trace("s0", "s1", "s2", "s3")]),
        R("In her words, the attention layer does not completely replace the original representation. ++Adding needs equal lengths++, which is why the width stays the same through the whole model.", [appear("same")]),
      ], { source: `${P2} pp. 2–3 (her example)` }),
    S("c07-build2", "build", "Steady one word's numbers",
      st(label("l1", "x", 110, 110), numRow("x", ["2", "4", "6", "8"], 110), label("m", "average = 5", 880, 110, H),
        label("l2", "x − 5", 110, 210, H), numRow("c", ["−3", "−1", "1", "3"], 210, H),
        label("l3", "squared", 110, 310, H), numRow("q", ["9", "1", "1", "9"], 310, H), label("var", "variance = 5", 880, 310, H),
        label("sd", "σ = √5 = 2.236", 880, 400, H),
        label("l4", "÷ 2.236", 110, 480, H), numRow("n", ["−1.342", "−0.447", "0.447", "1.342"], 480, H)),
      [
        R("Now steady the numbers. Take one word's vector, the teacher's x = [2, 4, 6, 8]. Its average is (2 + 4 + 6 + 8) / 4 = 5.", [appear("m")]),
        R("Subtract the average: [−3, −1, 1, 3]. Square these and average them: (9 + 1 + 1 + 9) / 4 = 5. That is the variance.", [appear("l2", "c0", "c1", "c2", "c3", "l3", "q0", "q1", "q2", "q3", "var")]),
        R("Its square root is √5 = 2.236. Divide the centred numbers by it: [−1.342, −0.447, 0.447, 1.342]. ++Now the average is 0 and the variance is 1.++", [appear("sd", "l4", "n0", "n1", "n2", "n3")]),
      ], { source: `${P2} p. 3 (her example)` }),
    S("c07-build3", "build", "Add, then steady, after every sub-layer",
      st(chip("x", "x", 110, 200), box("sub", "sub-layer", 330, 360, { w: 200 }), char("plus", "+", 540, 200),
        box("nrm", "steady", 730, 200, { w: 160 }), chip("out", "out", 910, 200),
        label("gb", "then stretch γ and shift β (learned; start at 1 and 0)", 520, 500, { tone: "muted", hidden: true })),
      [
        R("Put the two ideas together after every sub-layer, such as attention. The input x goes through the sub-layer, and it also skips around it.", [arrow("x", "sub"), arrow("x", "plus")]),
        R("At the plus sign, the skip and the sub-layer's output are added. Then the sum is steadied, as you just saw.", [arrow("sub", "plus"), arrow("plus", "nrm"), arrow("nrm", "out")]),
        R("Finally two learned numbers per slot, γ (stretch) and β (shift), let the model rescale if it needs to. They start at γ = 1 and β = 0, ++so at first the output is just the steadied vector.++", [appear("gb")]),
      ], { source: `${P2} pp. 3–4` }),
    S("c07-name", "name", "Name it: residual connection, layer normalization, Add & Norm",
      st(code("f1", "Y = X + F(X)", 500, 100, H), code("f2", "LN(x) = γ·(x − μ) / √(σ² + ε) + β", 500, 210, H),
        code("f3", "Add & Norm = LayerNorm(X + Sublayer(X))", 500, 330, H), label("f4", "BatchNorm: one slot across a batch", 500, 440, { tone: "muted", hidden: true })),
      [
        R("Adding the input back, Y = X + F(X), is a **residual connection**. Gradients flow straight through the plus, so deep stacks can train.", [appear("f1")]),
        R("Steadying one word's numbers to average 0 and variance 1, then applying γ and β, is **layer normalization** (LayerNorm). The tiny ε stops a divide by 0.", [appear("f2")]),
        R("The pair is written **Add & Norm**. A different method, **BatchNorm**, steadies one slot across many sentences in a batch instead.", [appear("f3", "f4")]),
      ], { source: `${P2} pp. 2–4` }),
    S("c07-watch", "watchout", "Watch out: LayerNorm is not BatchNorm",
      tab("lnbn", [], { reason: "her variance divides by n: 20 / 4 = 5, not 20 / 3" }),
      [
        R("!!Do not mix up the two norms.!! LayerNorm averages across the slots of one word. BatchNorm averages one slot across all the examples in a batch.", [mark("averages over:LayerNorm", "averages over:BatchNorm")]),
        R("So LayerNorm works the same for any batch size or sentence length, ++which is why Transformers use it++. Also, the teacher divides by n, not n − 1: variance 5, not 6.667.", [unmark("averages over:LayerNorm", "averages over:BatchNorm"), mark("reason")]),
      ], { source: `${P2} p. 4` }),
    S("c07-check", "check", "Check: LayerNorm of a short vector",
      st(code("q", "LayerNorm([1, 3]),  γ = 1, β = 0", 500, 250)),
      [R("Follow the three steps you used on [2, 4, 6, 8]: average, variance, divide.")],
      {
        check: {
          prompt: "What is LayerNorm([1, 3]) with γ = 1 and β = 0?",
          options: ["[−1, 1]", "[0.25, 0.75]", "[−0.707, 0.707]", "[1, 3]"],
          answer: 0,
          why: "The average is 2, so the centred vector is [−1, 1]. The variance is (1 + 1) / 2 = 1, so σ = 1, and [−1, 1] / 1 = [−1, 1]. [−0.707, 0.707] divides the squares by n − 1, giving variance 2. [0.25, 0.75] divides by the sum, which makes shares, not a norm.",
          wrong: {
            "1": "Dividing by the sum (4) turns the numbers into shares. LayerNorm subtracts the average and divides by σ.",
            "2": "That uses n − 1 = 1 in the variance: (1 + 1) / 1 = 2, σ = 1.414. The teacher divides by n.",
            "3": "That skips the norm entirely. With γ = 1 and β = 0, the output has average 0.",
          },
        },
      }),
    S("c07-exam", "exam", "Exam line: residual and LayerNorm",
      st(code("e1", "[2, 3, 1, 4] + [0.5, −1, 2, 0.5] = [2.5, 2, 3, 4.5]", 500, 180), code("e2", "[2, 4, 6, 8] → [−1.342, −0.447, 0.447, 1.342]", 500, 300)),
      [
        R("[[Q: Explain residual connections and layer normalization, with an example.]] Use the teacher's two examples on the stage, showing μ = 5 and σ² = 5 for the second."),
        R("Give the reasons: the residual keeps the original and lets gradients flow; LayerNorm keeps each token's numbers stable, whatever the batch size. Each LayerNorm has 2·d_model parameters (γ and β)."),
      ], { source: `${P2} pp. 2–4` }),
  ]);

// ===================================================================== c08
const blockFlow = (labels, y0 = 60, dy = 92) => labels.map(([id, t, tn], i) =>
  (i === 0 || i === labels.length - 1 ? chip(id, t, 420, y0 + dy * i) : box(id, t, 420, y0 + dy * i, { w: 360, ...(tn ? { tone: tn } : {}) })));
const encLabels = [["bIn", "input: 4 × 8"], ["bMha", "multi-head attention"], ["bAn1", "Add & Norm"], ["bNet", "per-word network"], ["bAn2", "Add & Norm"], ["bOut", "output: 4 × 8"]];
C("c08", "The feed-forward network and the encoder block",
  "Compute an FFN by hand (x = [2, 1] → [4, 5, 1] → ReLU → [5, 6]); count FFN parameters (512 → 2048 → 512 with biases: 2,099,712); draw the encoder block MHA → Add & Norm → FFN → Add & Norm, ×6.",
  [
    S("c08-why", "why", "After words talk, each word thinks alone",
      st(box("talk", "words share information", 300, 200, { w: 320 }), box("alone", "each word works alone", 700, 200, { w: 320, hidden: true }),
        label("avg", "a weighted average only mixes", 300, 290, { tone: "trap", hidden: true }), label("same", "same small network, every position", 700, 290, { tone: "reason", hidden: true })),
      [
        R("Attention lets words share information: each output is a weighted average of v vectors. But averaging only mixes. It cannot build new features out of what a word has gathered.", [appear("avg")]),
        R("So after the words talk, each word gets time alone. ++A small network processes each word's vector by itself++: the same network, with the same weights, at every position.", [appear("alone", "same"), arrow("talk", "alone")], "Pehle baat-cheet, phir apna kaam."),
      ], { source: `${P2} pp. 5–6 ('Attention = communication, FFN = transformation')` }),
    S("c08-build1", "build", "The small network, by hand",
      st(code("x", "x = [2, 1]", 500, 70), code("w1", "W₁ = [[1, 2], [2, 1], [1, −1]]", 500, 150),
        code("h", "W₁x = [1·2 + 2·1, 2·2 + 1·1, 1·2 − 1·1] = [4, 5, 1]", 500, 240, H),
        code("r", "keep positives: [4, 5, 1]", 500, 330, H), code("w2", "W₂ = [[1, 0, 1], [0, 1, 1]]", 500, 420, H),
        code("y", "W₂·[4, 5, 1] = [4 + 1, 5 + 1] = [5, 6]", 500, 510, H)),
      [
        R("The teacher's small example: x = [2, 1], and a first grid W₁ with 3 rows. No biases, for short.", [mark("x")]),
        R("Multiply: each row of W₁ dotted with x gives [4, 5, 1]. The vector got wider: 2 numbers became 3.", [unmark("x"), appear("h")]),
        R("Next, a gate keeps positive numbers and turns negative ones into 0. All three are positive, so [4, 5, 1] stays.", [appear("r")]),
        R("A second grid W₂ brings it back to 2 numbers: [4 + 1, 5 + 1] = [5, 6]. ++Wide in the middle, back to the original width at the end.++", [appear("w2", "y")]),
      ], { source: `${P2} p. 6 (her example)` }),
    S("c08-build2", "build", "Real sizes and the parameter count",
      st(box("a", "512", 200, 110, { w: 140 }), box("b", "2048", 500, 110, { w: 160 }), box("c", "512", 800, 110, { w: 140 }),
        code("p1", "512 × 2048 + 2048 = 1,050,624", 500, 260, H), code("p2", "2048 × 512 + 512 = 1,049,088", 500, 350, H),
        code("p3", "total = 2,099,712", 500, 460, { tone: "look", hidden: true })),
      [
        R("In the original paper each word vector has 512 numbers. The middle layer is 4 times wider: 512 → 2048 → 512.", [arrow("a", "b"), arrow("b", "c")]),
        R("Count its parameters, with biases. First grid: 512 × 2048 = 1,048,576 weights plus 2,048 biases. Second grid: 2048 × 512 = 1,048,576 weights plus 512 biases.", [appear("p1", "p2")]),
        R("Total: 1,048,576 + 2,048 + 1,048,576 + 512 = ==2,099,712==. That is Sample Paper A16.", [appear("p3")]),
      ], { source: `${P2} p. 9; Sample Paper A16 (verified)` }),
    S("c08-build3", "build", "Assemble one block",
      st(blockFlow(encLabels), ["s1", "s2", "s3", "s4"].map((id, i) => label(id, "step " + (i + 1), 140, 152 + 92 * i, H)),
        label("keep", "4 × 8 at every step", 800, 290, { tone: "reason", hidden: true })),
      [
        R("Now assemble one complete block from the pieces. Step 1: multi-head attention lets the words talk: A = MultiHead(X).", [appear("s1"), arrow("bIn", "bMha"), mark("bMha")]),
        R("Step 2: Add & Norm, Z = LayerNorm(X + A). Step 3: the per-word network, F = Net(Z). Step 4: Add & Norm again, out = LayerNorm(Z + F).",
          [unmark("bMha"), appear("s2", "s3", "s4"), arrow("bMha", "bAn1"), arrow("bAn1", "bNet"), arrow("bNet", "bAn2"), arrow("bAn2", "bOut")]),
        R("Every step keeps the shape 4 × 8. ++Same shape in, same shape out, so blocks can be stacked++ like identical floors of a building.", [appear("keep")]),
      ], { source: `${P2} pp. 7–8` }),
    S("c08-build4", "build", "Stack six blocks",
      st(range(1, 6).map((i) => box("f" + i, "block " + (7 - i), 220, 50 + 80 * i, { w: 200 })),
        code("c1", "attention     1,050,624", 650, 150, H), code("c2", "per-word net  2,099,712", 650, 230, H),
        code("c3", "2 LayerNorms  2,048", 650, 310, H), code("c4", "one block     3,152,384", 650, 400, H), code("c5", "six blocks ≈ 18.9 million", 650, 490, H)),
      [
        R("The original model stacks 6 such blocks. The output of block 1 is the input of block 2, and so on, up to block 6.", [trace("f6", "f5", "f4", "f3", "f2", "f1")]),
        R("Parameters of one block: attention 1,050,624, plus the per-word network 2,099,712, plus two LayerNorms of 2 × 512 each. That is 3,152,384.", [appear("c1", "c2", "c3", "c4")]),
        R("Six blocks hold about 18.9 million. The final output is one vector per input word, each now aware of the whole sentence.", [appear("c5")]),
      ], { source: `${P2} pp. 8–9; notes Example 7 (verified)` }),
    S("c08-name", "name", "Name it: feed-forward network, ReLU, encoder",
      st(blockFlow(encLabels), label("lab", "encoder block × N", 800, 290, { tone: "look", hidden: true })),
      [
        R("The gate that keeps positives and turns negatives into 0 is **ReLU**: ReLU(z) = max(0, z).", []),
        R("The per-word network is the **feed-forward network**, FFN: FFN(x) = W₂·ReLU(W₁x + b₁) + b₂. It is position-wise: the same weights at every position.", [set("bNet", "FFN"), mark("bNet")]),
        R("The stack that reads the input sentence is the **encoder**. Each floor is an **encoder block**: multi-head attention → Add & Norm → FFN → Add & Norm. Attention = communication, FFN = transformation.", [unmark("bNet"), appear("lab")]),
      ], { source: `${P2} pp. 5–8` }),
    S("c08-watch", "watchout", "Watch out: biases, and the FFN never mixes words",
      st(code("a", "with biases: 2,099,712  ✓", 500, 120), code("b", "no biases: 2,097,152  ✗", 500, 210, { tone: "trap" }),
        code("c", "1,048,576 / 1,050,624: attention, not FFN", 500, 300, { tone: "trap" }),
        label("d", "no word-to-word mixing inside the FFN", 500, 430, { tone: "reason", hidden: true })),
      [
        R("Sample Paper A16 offers 2,097,152. !!That forgets the biases.!! It also offers 1,048,576 and 1,050,624, the attention numbers. Read which part is asked.", [mark("b")]),
        R("And the FFN never mixes words. ++Inside it there is no word-to-word interaction++; all the mixing happens in attention.", [unmark("b"), appear("d")]),
      ], { source: `Sample Paper A16; ${P2} p. 6` }),
    S("c08-check", "check", "Check: which part links 'it' to 'animal'?",
      st(blockFlow(encLabels.map(([id, t]) => [id, t === "per-word network" ? "FFN" : t]))),
      [R("Think about which part lets words take information from each other.")],
      {
        check: {
          prompt: "In 'The animal didn't cross the road because it was tired', which part of an encoder block lets the vector of 'it' take in information from 'animal'?",
          options: ["Multi-head self-attention", "The feed-forward network", "Layer normalization"],
          answer: 0,
          why: "Only attention mixes information between words: the query of 'it' scores the key of 'animal', and the value of 'animal' flows into the output of 'it'. The FFN works on each word's vector alone, with no word-to-word interaction. LayerNorm only rescales the numbers of one word.",
          wrong: {
            "1": "The FFN is position-wise: it sees one word's vector at a time, so it cannot pull in 'animal'.",
            "2": "LayerNorm rescales one word's own numbers to average 0 and variance 1. It never looks at other words.",
          },
        },
      }),
    S("c08-exam", "exam", "Exam line: the encoder block",
      st(code("e1", "X → MHA → Add & Norm → FFN → Add & Norm", 500, 160), code("e2", "× N = 6, shape n × d_model throughout", 500, 260),
        code("e3", "FFN 2,099,712   block 3,152,384", 500, 360)),
      [
        R("[[Q: Draw and explain the Transformer encoder block.]] Draw the flow on the stage and write the four steps (A, Z, F, out). Say that the shape n × d_model never changes, which is what lets us stack N = 6."),
        R("Have the numbers ready: FFN 2,099,712 with biases, one block 3,152,384. Add 'Attention = communication, FFN = transformation'."),
      ], { source: `${P2} pp. 5–9` }),
  ]);

// ===================================================================== c09
const upper = ["I:love", "I:cats", "love:cats"];
const decLabels = [["dIn", "output so far + PE"], ["dS", "self-attention, looking back"], ["dA1", "Add & Norm"], ["dC", "attention to the encoder"], ["dA2", "Add & Norm"], ["dF", "FFN"], ["dA3", "Add & Norm"]];
const decFlow = () => decLabels.map(([id, t], i) => (i === 0 ? chip(id, t, 380, 46 + 80 * i) : box(id, t, 380, 46 + 80 * i, { w: 400 })));
C("c09", "The decoder: masked self-attention and cross-attention",
  "Trace a decoder block: masked self-attention (−∞ above the diagonal, before softmax) → Add & Norm → cross-attention (Q from the decoder, K and V from the encoder output) → Add & Norm → FFN → Add & Norm.",
  [
    S("c09-why", "why", "The writing half must not peek",
      st(label("tgt", "correct output shown in training", 500, 100, { tone: "muted" }), W3.map((w, i) => chip("w" + i, w, 300 + 200 * i, 200)),
        label("pos", "position that must predict 'love'", 300, 300, { tone: "look", hidden: true }),
        label("cheat", "may see only 'I'", 500, 420, { tone: "reason", hidden: true })),
      [
        R("So far we built the encoder, which reads. The other half writes the output, one word at a time, for example a translation."),
        R("In training we show it the whole correct output, say 'I love cats', to learn from. The position that must predict 'love' could simply look at 'love'. !!That is cheating!!, and nothing useful is learned.", [appear("pos"), arrow("w0", "w1")]),
        R("++Each position may look only at itself and the words before it++, like an exam where the rest of the answer sheet is covered.", [dim("w1", "w2"), appear("cheat")], "Aage ka mat dekho."),
      ], { source: `${P2} p. 10 ('Otherwise the model could cheat')` }),
    S("c09-build1", "build", "Block the look-ahead cells",
      tab("maskS", [], { reason: "scaled scores QKᵀ / √2 for 'I love cats'" }),
      [
        R("Start from the scaled scores QKᵀ / √2 of 'I love cats'. Row I is the one you scaled in concept 4; the other rows are scaled the same way. Rows are queries, columns are keys.", [mark("reason")]),
        R("Cells above the diagonal are a word looking ahead: I → love, I → cats, love → cats. Replace each one with −∞, minus infinity.",
          [unmark("reason"), ...upper.map((c) => set(c, "−∞")), tone("trap", ...upper)]),
        R("Why −∞? Softmax raises e to each score, and e^(−∞) = 0. ++So every future word gets weight exactly 0++, and each row still adds up to 1.", [set("reason", "e^(−∞) = 0: future words get weight 0")]),
      ], { source: `${P2} pp. 10–11` }),
    S("c09-build2", "build", "The blocked weights",
      tab("maskA", cells(W3, W3)),
      [
        R("Row I has only one allowed score, 0.707. Softmax of one number is 1, so I puts all its weight on itself: [1, 0, 0].", [appear("I:I", "I:love", "I:cats")]),
        R("Row love: scores [0, 0.707]. e-powers 1 and 2.028, total 3.028, so [0.330, 0.670, 0].", [appear("love:I", "love:love", "love:cats")]),
        R("Row cats sees all three: [0.248, 0.248, 0.503]. The same trick hides [PAD] tokens, which fill short sentences up to equal length: their columns also get −∞, so nobody attends to them.", [appear("cats:I", "cats:love", "cats:cats")]),
      ], { source: `${P2} p. 11; notes (new example, verified)` }),
    S("c09-build3", "build", "Ask the encoder which source words matter",
      st(label("encL", "encoder output", 230, 120, { tone: "muted" }), chip("e1", "k₁ = v₁ = [1, 0]", 230, 200), chip("e2", "k₂ = v₂ = [0, 1]", 230, 290),
        label("decL", "writing side", 760, 120, { tone: "muted" }), chip("q", "q = [2, 0]", 760, 200),
        code("s", "[2, 0] / √2 = [1.414, 0]", 500, 380, H), code("a", "softmax → [0.804, 0.196]", 500, 450, H),
        code("o", "0.804·[1, 0] + 0.196·[0, 1] = [0.804, 0.196]", 500, 530, H)),
      [
        R("The writing half also needs the input sentence. It asks the encoder's output: which source words matter for the word I am writing now?"),
        R("So the query comes from the writing side, q = [2, 0]. The keys and values come from the encoder output: [1, 0] and [0, 1]. Here dₖ = 2.", [mark("q"), arrow("q", "e1"), arrow("q", "e2")]),
        R("Scores [2, 0] / √2 = [1.414, 0]. Softmax: [0.804, 0.196]. Output: [0.804, 0.196]. ++It pulls mostly from source word 1.++", [unmark("q"), appear("s", "a", "o")]),
      ], { source: `${P2} p. 12; notes (new example, verified)` }),
    S("c09-build4", "build", "Assemble the writing block",
      st(decFlow(), box("enc", "encoder output", 820, 286, { w: 220, tone: "muted" })),
      [
        R("Assemble the writing block. Sub-layer 1: self-attention with the look-ahead cells set to −∞, then Add & Norm.", [arrow("dIn", "dS"), arrow("dS", "dA1"), mark("dS")]),
        R("Sub-layer 2: attention whose query comes from here, with keys and values from the encoder output. Then Add & Norm.", [unmark("dS"), arrow("dA1", "dC"), arrow("enc", "dC"), arrow("dC", "dA2"), mark("dC")]),
        R("Sub-layer 3: the FFN, then Add & Norm. ++Three sub-layers, each wrapped in Add & Norm++; the encoder block had two.", [unmark("dC"), arrow("dA2", "dF"), arrow("dF", "dA3")]),
      ], { source: `${P2} pp. 11–13` }),
    S("c09-name1", "name", "Name it: decoder, masked self-attention, causal mask",
      st(code("n1", "decoder = N stacked writing blocks", 500, 130, H), code("n2", "−∞ above the diagonal, before softmax", 500, 250, H),
        code("n3", "[PAD] columns → −∞ too", 500, 370, H)),
      [
        R("The writing half is the **decoder**: a stack of N blocks, like the encoder.", [appear("n1")]),
        R("Self-attention with the look-ahead cells set to −∞ is **masked self-attention**. The triangle of −∞ is the **causal mask**: 'future token → attention weight 0'.", [appear("n2")]),
        R("Setting the [PAD] columns to −∞ is the **padding mask**. Both masks are added after scaling and before softmax.", [appear("n3")]),
      ], { source: `${P2} pp. 10–11; Contest 2 Q6` }),
    S("c09-name2", "name", "Name it: cross-attention, decoder block",
      tab("selfCross", ["col:Cross-attention", ...cells(["Q from", "K, V from", "score grid", "example"], ["Cross-attention"])]),
      [
        R("Attention with the query from the decoder and the keys and values from the encoder output is **cross-attention**. It is block 04's attention, written with Q, K and V.",
          [appear("col:Cross-attention", ...cells(["Q from", "K, V from", "score grid", "example"], ["Cross-attention"]))]),
        R("One **decoder block** = masked self-attention → Add & Norm → cross-attention → Add & Norm → FFN → Add & Norm. The table compares the two kinds of attention.", [mark("K, V from:Cross-attention")]),
      ], { source: `${P2} pp. 11–12 (her comparison)` }),
    S("c09-watch", "watchout", "Watch out: mask before softmax, never after",
      st(code("bad1", "softmax first: [0.198, 0.401, 0.401]", 500, 120), code("bad2", "then zero the future: [0.198, 0.401, 0]", 500, 210, { tone: "trap", hidden: true }),
        label("bad3", "sum = 0.599, not 1", 500, 280, { tone: "trap", hidden: true }),
        code("good", "−∞ first: [0.330, 0.670, 0], sum = 1", 500, 420, { tone: "reason", hidden: true })),
      [
        R("!!Never mask after softmax.!! Suppose you softmax row love unmasked, getting [0.198, 0.401, 0.401], and then set the future weight to 0.", [appear("bad2")]),
        R("You get [0.198, 0.401, 0], which adds up to only 0.599. ++Putting −∞ in the scores first++ gives [0.330, 0.670, 0], which adds up to 1.", [appear("bad3", "good")]),
      ], { source: "Notes, Traps (masking after softmax)" }),
    S("c09-check", "check", "Check: which keys may token 3 see?",
      st(["1 [PAD]", "2", "3", "4"].map((t, i) => chip("t" + i, t, 200 + 200 * i, 250)), label("q", "query: token 3", 600, 350, { tone: "muted" })),
      [R("A decoder, a padding token and the causal mask, as in Contest 2 Q6.")],
      {
        check: {
          prompt: "In a decoder, token 3 of a 4-token sequence is the query, and token 1 is [PAD]. Which keys may token 3 attend to?",
          options: ["Tokens 2 and 3", "Tokens 1, 2 and 3", "Tokens 2, 3 and 4", "Token 3 only"],
          answer: 0,
          why: "The causal mask removes token 4, which comes after token 3. The padding mask removes token 1, which is [PAD]. That leaves token 2, an earlier real word, and token 3 itself. A token may always attend to itself; only later positions and padding are blocked.",
          wrong: {
            "1": "Token 1 is [PAD]. The padding mask sets its score to −∞, so it gets weight 0.",
            "2": "Token 4 comes after token 3. The causal mask blocks every later position.",
            "3": "Token 2 is an earlier real word, so it stays visible. Only padding and later tokens are blocked.",
          },
        },
      }),
    S("c09-exam", "exam", "Exam line: Sample Paper B8, the decoder part",
      st(code("e1", "masked self-attn: Q, K, V from decoder tokens", 500, 160), code("e2", "cross-attn: Q decoder, K and V encoder", 500, 260),
        code("e3", "each sub-layer → Add & Norm", 500, 360)),
      [
        R("[[Sample Paper B8: explain masked self-attention and cross-attention, saying what the queries, keys and values are.]] Masked: Q, K and V from the decoder's own tokens, with −∞ above the diagonal before softmax."),
        R("Cross: Q from the decoder, K and V from the encoder output; the score grid is target length × source length. Then the FFN, and Add & Norm after each sub-layer."),
      ], { source: "Sample Paper B8; " + `${P2} pp. 10–13` }),
  ]);

// ===================================================================== c10
C("c10", "From vector to word: output layer, generation, teacher forcing",
  "Explain the output layer (logits = hW + b, d_model × |V| = 512 × 10,000 = 5,120,000 weights; softmax), autoregressive generation (<BOS> → J' → … → <EOS>) and teacher forcing (true tokens shifted right, all positions in parallel) vs sequential inference.",
  [
    S("c10-why", "why", "512 numbers, but we want a word",
      st(chip("h", "h: 512 numbers", 220, 250), label("q", "?", 500, 250, { tone: "look" }), chip("w", "next word", 780, 250),
        label("p", "a probability for each of 10,000 words", 500, 400, { tone: "reason", hidden: true })),
      [
        R("At each position, the decoder's last block gives a vector of 512 numbers. But we want a word: which of the 10,000 words in the vocabulary comes next?", [arrow("h", "w")]),
        R("And we want more than one guess. ++We want a probability for every word++, so the model can pick the best one or sample from them.", [appear("p")]),
      ], { source: `${P2} p. 14` }),
    S("c10-build1", "build", "One score per vocabulary word",
      st(code("m", "h (1 × 512) · W (512 × 10,000)", 500, 90), code("s", "= 10,000 scores, one per word", 500, 170, H),
        code("c", "512 × 10,000 = 5,120,000 weights", 500, 270, H),
        code("t1", "scores [2.0, 1.0, 0.1]", 500, 390, H), code("t2", "softmax → [0.659, 0.242, 0.099]", 500, 470, H),
        label("ex", "the 0.31, cat 0.18, dog 0.07, love 0.04", 500, 545, { tone: "muted", hidden: true })),
      [
        R("Multiply h by one big grid W of size 512 × 10,000. Out comes one score per vocabulary word: 10,000 scores.", [appear("s")]),
        R("That grid holds 512 × 10,000 = 5,120,000 weights, plus 10,000 biases. It is often one of the biggest single pieces of the model.", [appear("c")]),
        R("Softmax turns the scores into probabilities. With 3 words, scores [2.0, 1.0, 0.1] give [0.659, 0.242, 0.099]. ++The highest score gets the highest probability, and all of them add up to 1.++", [appear("t1", "t2", "ex")]),
      ], { source: `${P2} p. 14 (her 512 × 10,000 example)` }),
    S("c10-build2", "build", "Write one word, feed it back",
      st(label("lab", "decoder input so far", 500, 130, { tone: "muted" }), stack("gen", "<BOS>", 500, 210, { w: 760 }),
        label("enc", "the encoder ran once on 'I love cats'", 500, 330, { tone: "muted" }),
        label("one", "one full decoder run per new word", 500, 440, { tone: "reason", hidden: true })),
      [
        R("We translate 'I love cats' into French, 'J'aime les chats'. Generation starts with a special start token, <BOS>. The decoder runs once and predicts the first word: J'.", [push("gen", "J'")]),
        R("J' is appended to the input. Run again: <BOS> J' → aime. Again: <BOS> J' aime → les.", [push("gen", "aime"), push("gen", "les")]),
        R("Then chats, then a special end token <EOS>, and we stop. ++Each new word needs one more full run of the decoder.++", [push("gen", "chats"), push("gen", "<EOS>"), appear("one")]),
      ], { source: `${P2} pp. 14–15 (her J' aime les chats steps)` }),
    S("c10-build3", "build", "Training: feed the true words, shifted",
      tab("shift", cells(["decoder input", "must predict"], ["1", "2", "3", "4", "5"])),
      [
        R("Training is different, because we already know the whole answer, 'J' aime les chats'. Feed the true words, shifted one place right, behind <BOS>.", [appear(...cells(["decoder input"], ["1", "2", "3", "4", "5"]))]),
        R("Each position must predict the next true word. ==Position 3 sees <BOS> J' aime and must output les.== The causal mask hides the rest.", [appear(...cells(["must predict"], ["1", "2", "3", "4", "5"])), mark("must predict:3")]),
        R("All five positions are computed in one run, with five losses at once. ++The causal mask is what makes this single run honest.++", [unmark("must predict:3")]),
      ], { source: "Sample Paper B8; notes Teacher Forcing" }),
    S("c10-build4", "build", "Inference: its own words go back in",
      st(label("lt", "training input:", 150, 150, { tone: "muted" }), ["<BOS>", "J'", "aime", "les"].map((t, i) => chip("t" + i, t, 340 + 160 * i, 150)),
        label("li", "inference input:", 150, 300, { tone: "muted" }), ["<BOS>", "J'", "adore", "…"].map((t, i) => chip("i" + i, t, 340 + 160 * i, 300)),
        label("snow", "every later word builds on the slip", 560, 420, { tone: "trap", hidden: true })),
      [
        R("At inference there is no true answer to feed. The model's own previous words go back in, one run per word."),
        R("Suppose it wrongly writes 'adore' instead of 'aime'. That slip becomes input for every later word. !!Errors can snowball.!!", [tone("trap", "i2"), appear("snow")]),
        R("In training it always saw perfect previous words, never its own mistakes, so it never practised recovering.", [], "Training mein instructor steering sambhalta tha; ab akele chalana hai."),
      ], { source: "Notes, Training vs inference (driving-instructor analogy)" }),
    S("c10-name", "name", "Name it: linear layer, logit, teacher forcing",
      st(code("f1", "logits = h·W_vocab + b", 500, 120, H), code("f2", "P(next token) = softmax(logits)", 500, 220, H),
        code("f3", "training: true tokens, shifted right", 500, 340, H), code("f4", "inference: own tokens, one per run", 500, 430, H)),
      [
        R("The big grid from vector to vocabulary is the **linear layer**; its scores are **logits**. P(next token) = softmax(logits).", [appear("f1", "f2")]),
        R("Predicting each token from the tokens so far, then feeding it back in, is **autoregressive generation**."),
        R("Feeding the true previous tokens during training is **teacher forcing**. The gap it leaves, never seeing its own mistakes, is **exposure bias**.", [appear("f3", "f4")]),
      ], { source: `${P2} pp. 14–15; Sample Paper B8` }),
    S("c10-watch", "watchout", "Watch out: teacher forcing is training only",
      tab("trainInf"),
      [
        R("!!Teacher forcing is for training only.!! At inference the true words are unknown.", [mark("decoder input:Inference")]),
        R("So training is parallel and fast, but generating m tokens needs m runs of the decoder. ++That gap is exactly what Sample Paper B8 asks you to explain.++", [unmark("decoder input:Inference"), mark("parallel?:Inference")]),
      ], { source: "Notes, Training vs inference table" }),
    S("c10-check", "check", "Check: the decoder input at position 3",
      st(code("q", "target: J' aime les chats", 500, 250)),
      [R("Teacher forcing on a French target, as built above.")],
      {
        check: {
          prompt: "With teacher forcing on the target 'J' aime les chats', what is the decoder input at position 3?",
          options: ["aime", "les", "J'", "the model's own guess for position 2"],
          answer: 0,
          why: "The decoder input is the target shifted right behind <BOS>: <BOS>, J', aime, les, chats. So position 3 holds aime, and it must predict les. The model's own guesses are fed back only at inference, never in teacher forcing.",
          wrong: {
            "1": "les is what position 3 must predict, not what it is given. The input is shifted one place right.",
            "2": "J' sits at position 2, after <BOS> at position 1.",
            "3": "Feeding its own guesses happens at inference. Teacher forcing always feeds the true tokens.",
          },
        },
      }),
    S("c10-exam", "exam", "Exam line: Sample Paper B8, the training and generation part",
      st(code("e1", "train: target shifted right, one parallel pass", 500, 180), code("e2", "infer: one token per run, own outputs fed back", 500, 300)),
      [
        R("[[Sample Paper B8: explain why teacher forcing allows parallel training while inference remains sequential.]] Training: the whole target is known, so feed it shifted right and compute every position in one pass; the causal mask stops cheating."),
        R("Inference: each token depends on the one before, so one run per token, with the risk of exposure bias. Mention the output layer too: logits = hW + b, then softmax."),
      ], { source: "Sample Paper B8" }),
  ]);

// ===================================================================== c11
const G = 6, GX = (j) => 80 + 46 * j, GY = (i) => 110 + 56 * i;
const dot = (i, j) => `g${i}${j}`;
const grid = () => range(0, G - 1).flatMap((i) => range(0, G - 1).map((j) => char(dot(i, j), "•", GX(j), GY(i))));
const offBand = range(0, G - 1).flatMap((i) => range(0, G - 1).filter((j) => Math.abs(i - j) > 1).map((j) => dot(i, j)));
const globalIds = range(0, G - 1).flatMap((k) => [dot(0, k), dot(k, 0)]).filter((v, i, a) => a.indexOf(v) === i);
C("c11", "The n² wall and cheaper attention",
  "Explain O(n²) attention cost (n²d vs nd²: 5,120,000 vs 26,214,400 for n = 100, d = 512), score memory h·n²·bytes (4,096 tokens, 16 heads, fp16: 32 MiB per head, 512 MiB per layer), and the fixes: local window (n·w, 16× smaller for w = 256), sparse/global, linear attention, FlashAttention.",
  [
    S("c11-why", "why", "Every word scores every word",
      tab("grow", ["10:scores", "1,000:scores", "100,000:scores"]),
      [
        R("Every word scores every word, so n words make an n × n grid of scores. 10 words: 100 scores.", [appear("10:scores")]),
        R("1,000 words: 1,000,000 scores. 100,000 words, about a short book: 10,000,000,000 scores, for one head in one layer.", [appear("1,000:scores", "100,000:scores"), mark("100,000:scores")]),
        R("Make the text k times longer and the grid gets k² times bigger. ==16 → 256 words is 16 times longer but 256 times more scores== (Quiz 08 Q1).", [unmark("100,000:scores")], "Lambai double, kharcha chaar guna."),
      ], { source: `${LIM} p. 1; Portal Quiz 08 (23 Sep) Q1` }),
    S("c11-build1", "build", "Attention against an RNN, per layer",
      tab("cost", [], { reason: "" }),
      [
        R("Compare one layer of each. Attention does about n²·d operations: n² pairs, d numbers per dot product. An RNN does about n·d²: n steps, each a d × d grid product.", [mark("attention:work per layer", "RNN:work per layer")]),
        R("Sample Paper A17: n = 100, d = 512. n²d = 5,120,000 and nd² = 26,214,400. ==Attention is about 5 times cheaper here.==",
          [unmark("attention:work per layer", "RNN:work per layer"), set("reason", "n = 100, d = 512:  5,120,000 vs 26,214,400 (5.12×)")]),
        R("They are equal when n = d = 512. ++Beyond 512 words attention costs more per layer++, though it still runs in parallel and links any two words in one step.", [mark("attention:steps in a row", "attention:path between words")]),
      ], { source: "Sample Paper A17 (verified)" }),
    S("c11-build2", "build", "The memory of the score grids",
      st(code("m1", "one head: 4,096 × 4,096 = 16,777,216 scores", 500, 100),
        code("m2", "× 2 bytes = 33,554,432 bytes = 32 MiB", 500, 190, H), label("mib", "1 MiB = 2²⁰ = 1,048,576 bytes", 500, 255, { tone: "muted", hidden: true }),
        code("m3", "× 16 heads = 512 MiB, one layer", 500, 340, H), code("m4", "n = 8,192: 2 GiB per layer", 500, 430, { tone: "trap", hidden: true }),
        label("cap", "so models set a maximum input length", 500, 520, { tone: "reason", hidden: true })),
      [
        R("Now memory. Mid-term Q17 and Sample Paper B9: n = 4,096 words, 16 heads, each score stored in 16 bits, which is 2 bytes. One head's grid has 4,096² = 16,777,216 scores.", [mark("m1")]),
        R("Times 2 bytes: 33,554,432 bytes. One MiB is 2²⁰ = 1,048,576 bytes, so that is 32 MiB.", [unmark("m1"), appear("m2", "mib")]),
        R("!!Every head keeps its own grid!!: 16 × 32 = 512 MiB for one layer. Double the length to 8,192 and it is 2 GiB. ++This is why models set a maximum input length.++", [appear("m3", "m4", "cap")]),
      ], { source: "Mid-term Q17 (4 marks); Sample Paper B9(a) (verified)" }),
    S("c11-build3", "build", "Look only at nearby words",
      st(grid(), label("gl", "row = word, column = word it sees", 195, 470, { tone: "muted" }),
        code("r1", "full: 4,096 × 4,096", 680, 120), code("r2", "= 16,777,216", 680, 190),
        code("r3", "window 256: 4,096 × 256", 680, 300, H), code("r4", "= 1,048,576", 680, 370, H),
        code("r5", "16× fewer (n / w)", 680, 470, { tone: "reason", hidden: true })),
      [
        R("Idea one: let each word look only at nearby words. In this dot grid, each row is a word and each column a word it may look at."),
        R("Keep only a band around the diagonal: each word sees its neighbours within a window. ==The far corners go dark.==", [dim(...offBand)]),
        R("With a window of 256: 4,096 × 256 = 1,048,576 scores per head, against 16,777,216. ++That is n / w = 16 times fewer++: 2 MiB instead of 32 MiB (Sample Paper B9(b)).", [appear("r3", "r4", "r5")]),
      ], { source: `Sample Paper B9(b) (verified); ${LIM} p. 1` }),
    S("c11-build4", "build", "Let a few words see everything",
      st(grid().map((e) => (offBand.includes(e.id) ? { ...e, dimmed: true } : e)),
        label("gl", "word 1 is now a global word", 195, 470, { tone: "muted", hidden: true }),
        label("f1", "word 1 cannot see word 6 directly", 680, 130, { tone: "trap" }),
        label("f2", "global word: any two words, two hops", 680, 230, { tone: "reason", hidden: true }),
        label("f3", "Longformer, BigBird", 680, 300, { tone: "muted", hidden: true }),
        label("f4", "or: never build the full grid", 680, 420, { hidden: true })),
      [
        R("But now word 1 cannot see word 6 in one layer. Information has to hop across several layers to get that far.", [mark(dot(0, 5), dot(5, 0))]),
        R("Fix: make a few words global. A global word sees every word, and every word sees it, so ==any two words are two hops apart==. Longformer and BigBird do this.",
          [unmark(dot(0, 5), dot(5, 0)), undim(...offBand.filter((d) => globalIds.includes(d))), tone("look", ...globalIds), appear("gl", "f2", "f3")]),
        R("Two other ideas avoid the full grid in other ways. One rewrites the formula so the n × n grid never forms. Another computes exact attention in small tiles, never storing the whole grid at once.", [appear("f4")]),
      ], { source: `${LIM} p. 1; notes Sparse and Local Attention` }),
    S("c11-name1", "name", "Name it: quadratic cost, context window, local and sparse attention",
      st(code("n1", "time O(n²·d), memory O(n²)", 500, 100, H), code("n2", "BERT: 512 tokens", 500, 200, H),
        code("n3", "band: O(n·w)", 500, 320, H), code("n4", "band + global words", 500, 420, H)),
      [
        R("Cost that grows with n² is **quadratic cost**: time about O(n²·d) and score memory O(n²), per head per layer. Read O(n²) as 'grows like n squared'.", [appear("n1")]),
        R("The maximum input length a model is trained for is its **context window**: 512 tokens for classic BERT, 4,096 in our example.", [appear("n2")]),
        R("Methods that avoid the full grid are **efficient attention**. The band is **local attention**, also called sliding-window attention. Band plus global words is **sparse attention**.", [appear("n3", "n4")]),
      ], { source: `${LIM} pp. 1–3; Portal Quiz 08 (23 Sep) Q2` }),
    S("c11-name2", "name", "Name it: linear attention, FlashAttention",
      tab("fixes", [...cells(["linear", "FlashAttention", "low-rank"], ["idea", "cost", "trade-off"]), "linear", "FlashAttention", "low-rank"]),
      [
        R("Rewriting softmax(QKᵀ)V with a feature map φ, as φ(Q)(φ(K)ᵀV), so the n × n grid never forms, is **linear attention**. It approximates softmax, often with lower quality.",
          [appear("linear", ...cells(["linear"], ["idea", "cost", "trade-off"]))]),
        R("Computing exact attention tile by tile, without storing the grid, is **FlashAttention**. Memory becomes linear in n, ++but the operation count stays O(n²·d)++.",
          [appear("FlashAttention", ...cells(["FlashAttention"], ["idea", "cost", "trade-off"]))]),
        R("Low-rank methods such as Linformer squeeze K and V from n rows down to k rows. The table gives each method's cost and trade-off, for Sample Paper B9(c).",
          [appear("low-rank", ...cells(["low-rank"], ["idea", "cost", "trade-off"]))]),
      ], { source: `${LIM} p. 1; notes Efficient Attention table` }),
    S("c11-watch", "watchout", "Watch out: the memory traps",
      st(code("a", "32 MiB: one head only  ✗", 500, 110, { tone: "trap" }), code("b", "256 MiB: forgot 2 bytes  ✗", 500, 190, { tone: "trap" }),
        code("c", "1 GiB: 4 bytes (32-bit)  ✗", 500, 270, { tone: "trap" }), code("d", "512 MiB  ✓", 500, 350, { tone: "reason" }),
        label("e", "FlashAttention: memory O(n), compute still O(n²·d)", 500, 470, { hidden: true })),
      [
        R("Mid-term Q17 traps: !!32 MiB counts one head only!!; 256 MiB forgets the 2 bytes; 1 GiB uses 4 bytes, which is 32-bit, not 16-bit. dₖ does not matter here: the grid is n × n.", [mark("a")]),
        R("And never write 'FlashAttention makes attention O(n)'. Memory, yes; ++compute, no++.", [unmark("a"), appear("e")]),
      ], { source: "Mid-term Q17 explanation" }),
    S("c11-check", "check", "Check: memory for a shorter input",
      st(code("q", "n = 2,048, 16 heads, 2 bytes per score", 500, 250)),
      [R("Same layer as before, but the input is half as long.")],
      {
        check: {
          prompt: "A layer has 16 heads and stores each score in 2 bytes. The input has n = 2,048 tokens. How much memory do the score grids need?",
          options: ["128 MiB", "256 MiB", "8 MiB", "512 MiB"],
          answer: 0,
          why: "One head: 2,048² = 4,194,304 scores × 2 bytes = 8,388,608 bytes = 8 MiB. Sixteen heads: 128 MiB. Halving n quarters the memory, 512 / 4 = 128, because the grid is n × n. 256 MiB halves it as if the cost were linear, and 8 MiB counts one head.",
          wrong: {
            "1": "256 MiB halves the 512 MiB, as if memory grew in a straight line with n. The grid is n × n, so half the length means a quarter of the memory.",
            "2": "8 MiB is one head's grid. Every one of the 16 heads keeps its own.",
            "3": "512 MiB is the answer for 4,096 tokens. This input is half as long.",
          },
        },
      }),
    S("c11-exam", "exam", "Exam line: Sample Paper B9",
      st(code("e1", "(a) 32 MiB per head, 512 MiB for 16 heads", 500, 150), code("e2", "(b) 1,048,576 scores, 16 times smaller", 500, 250),
        code("e3", "(c) sparse/global, linear, FlashAttention", 500, 350)),
      [
        R("[[Sample Paper B9: score memory for n = 4,096 and 16 heads in 16-bit numbers; a local window of 256; two other approaches and their trade-offs.]] Show every multiplication, and convert with 2²⁰ bytes = 1 MiB."),
        R("For (c), pick two rows of the fixes table and give each one's trade-off. A17's n²d vs nd² and the context window often appear in the same question."),
      ], { source: "Sample Paper B9, A17" }),
  ]);

// ===================================================================== c12
C("c12", "Generation limits and the KV cache",
  "List the limits of autoregressive generation (one pass per token, repeated K/V work, exposure bias, no revision); explain the KV cache and compute its size 2·layers·heads·d_head·tokens·bytes (32/32/128/2,048/fp16 → 1 GiB).",
  [
    S("c12-why", "why", "Generation goes one token at a time",
      st(code("g", "word 3 needs words 1 and 2", 500, 110),
        label("l1", "1. latency: m words take m runs", 500, 230, { tone: "trap", hidden: true }),
        label("l2", "2. repeated work in every run", 500, 300, { tone: "trap", hidden: true }),
        label("l3", "3. a wrong word is fed back, and stays", 500, 370, { tone: "trap", hidden: true })),
      [
        R("Training runs all positions in one pass. Generation cannot: word 2 needs word 1, and word 3 needs words 1 and 2. Writing m words takes m runs of the decoder, one after another.", [appear("l1")]),
        R("That brings three limits. Latency: long answers are slow. Repeated work: each run recomputes things it already computed. Mistakes: one wrong word is fed back, affects all later words, and cannot be taken back.", [appear("l2", "l3")]),
      ], { source: `${LIM} p. 3` }),
    S("c12-build1", "build", "The naive way recomputes everything",
      st(range(1, 4).map((s) => [label("st" + s, "step " + s, 100, 20 + 110 * s, H),
        ...range(1, s).map((j) => chip(`kv${s}${j}`, "k" + "₀₁₂₃₄"[j] + "v" + "₀₁₂₃₄"[j], 120 + 150 * j, 20 + 110 * s, { hidden: true, ...(j < s ? { tone: "muted" } : {}) }))]),
        label("tot", "1 + 2 + 3 + 4 = 10 pairs computed, only 4 new", 500, 540, { tone: "trap", hidden: true })),
      [
        R("Look inside the naive way. At step 1, with only word 1 in the input, the decoder computes a key and a value for word 1.", [appear("st1", "kv11")]),
        R("Step 2 computes keys and values for words 1 and 2. Step 3 does words 1, 2 and 3. Step 4 does all four. !!The grey ones were already computed before.!!", [appear("st2", "kv21", "kv22", "st3", "kv31", "kv32", "kv33", "st4", "kv41", "kv42", "kv43", "kv44")]),
        R("Four steps compute 1 + 2 + 3 + 4 = 10 key–value pairs, but only 4 are new. ++The waste grows fast with length.++", [appear("tot")]),
      ], { source: `${LIM} p. 3; GPT lecture p. 19` }),
    S("c12-build2", "build", "Keep the old keys and values",
      st(label("lk", "K", 150, 200, { tone: "muted" }), stack("K", "k₁ k₂ k₃", 520, 200, { w: 560 }),
        label("lv", "V", 150, 320, { tone: "muted" }), stack("V", "v₁ v₂ v₃", 520, 320, { w: 560 }),
        code("new", "new word 4: compute q₄, k₄, v₄ only", 500, 450, H),
        code("att", "softmax(q₄·Kᵀ / √dₖ)·V", 500, 535, H)),
      [
        R("Why can old keys and values be reused? Because of the causal mask, an earlier word never looks at later words. ++So its key and value never change once computed.++"),
        R("Keep them in two growing lists, K and V. At step 4, compute only the new word's q₄, k₄ and v₄.", [appear("new")]),
        R("Append k₄ and v₄ to the lists, then attend over all four. ==One new pair per step, nothing recomputed.==", [push("K", "k₄"), push("V", "v₄"), appear("att")]),
      ], { source: "GPT lecture p. 19 ('it just reuses the ones it saved'); notes KV Cache" }),
    S("c12-build3", "build", "What the stored lists cost",
      st(code("f", "2 × 32 × 32 × 128 × 2,048 × 2", 500, 120), label("fl", "K and V · layers · heads · d_head · tokens · bytes", 500, 190, { tone: "muted" }),
        code("r", "= 1,073,741,824 bytes = 1 GiB", 500, 300, H), code("pt", "per token: 524,288 bytes = 0.5 MiB", 500, 390, H),
        label("lin", "grows in a straight line with length and batch", 500, 490, { tone: "reason", hidden: true })),
      [
        R("The lists cost memory. For every token we store a key and a value, in every layer and every head, each d_head numbers long. Here d_head is the same as dₖ."),
        R("Sample Paper A19: 32 layers, 32 heads, d_head = 128, 2,048 tokens, 2 bytes per number. 2 × 32 × 32 × 128 × 2,048 × 2 = 1,073,741,824 bytes = 1 GiB.", [appear("r")]),
        R("That is 0.5 MiB per token. ++The lists grow in a straight line with length and with batch size++, so for long contexts memory becomes the limit.", [appear("pt", "lin")]),
      ], { source: "Sample Paper A19 (verified)" }),
    S("c12-name", "name", "Name it: KV cache",
      st(code("f1", "KV cache bytes = 2 × layers × heads", 500, 160, H), code("f2", "× d_head × tokens × bytes (× batch)", 500, 240, H),
        label("f3", "saves compute, spends memory", 500, 360, { tone: "reason", hidden: true })),
      [
        R("Storing past keys and values and reusing them is the **KV cache**. The teacher's GPT slide: GPT-2 'holds on to the key and value vectors … it just reuses the ones it saved'.", [appear("f1")]),
        R("Its memory: 2 × layers × heads × d_head × tokens × bytes per number, times the batch size. ++It saves compute and spends memory.++", [appear("f2", "f3")], "Purane K, V sambhal ke rakho; har baar naya mat banao."),
      ], { source: "GPT lecture p. 19; Limitations lecture p. 3" }),
    S("c12-watch", "watchout", "Watch out: the factor 2, and the waiting stays",
      st(code("a", "forgot the 2: 0.5 GiB  ✗", 500, 150, { tone: "trap" }), code("b", "1 GiB  ✓", 500, 240, { tone: "reason" }),
        label("c", "word 5 still waits for word 4", 500, 380, { tone: "trap", hidden: true })),
      [
        R("!!Forgetting the factor 2 gives 0.5 GiB!!, one of A19's wrong options. There is a K list and a V list.", [mark("a")]),
        R("And the cache removes repeated work, not the waiting. ++Word 5 still has to wait for word 4++, so generation stays one token per run. Mistakes still snowball, too.", [unmark("a"), appear("c")]),
      ], { source: "Sample Paper A19 options; notes Autoregressive generation limitations" }),
    S("c12-check", "check", "Check: a smaller cache",
      st(code("q", "16 layers, 32 heads, d_head 128, 2,048 tokens, 2 bytes", 500, 250)),
      [R("The A19 model, but with half the layers. Use the KV cache formula.")],
      {
        check: {
          prompt: "A decoder has 16 layers, 32 heads and d_head = 128, and stores keys and values in 2 bytes for 2,048 tokens. What is the KV cache size?",
          options: ["0.25 GiB", "0.5 GiB", "1 GiB", "2 GiB"],
          answer: 1,
          why: "2 × 16 × 32 × 128 × 2,048 × 2 = 536,870,912 bytes = 0.5 GiB. The size is a plain product, so halving the layers halves A19's 1 GiB. 0.25 GiB also drops the factor 2 for K and V, and 2 GiB doubles instead of halving.",
          wrong: {
            "0": "0.25 GiB halves the layers and also forgets the factor 2. Both K and V are stored.",
            "2": "1 GiB is the answer for 32 layers. Here there are 16, so the product halves.",
            "3": "2 GiB doubles the cache. Fewer layers means less memory, not more.",
          },
        },
      }),
    S("c12-exam", "exam", "Exam line: generation limits and the KV cache",
      st(code("e1", "sequential: m tokens → m runs", 500, 140), code("e2", "repeated K, V work → KV cache", 500, 230),
        code("e3", "exposure bias, no revision", 500, 320), code("e4", "2 × layers × heads × d_head × tokens × bytes", 500, 430)),
      [
        R("[[Q: Give the limitations of autoregressive generation and how they are addressed.]] Sequential: m tokens need m runs. Repeated K and V work: fixed by the KV cache. Exposure bias: one slip is fed back. No revision once a token is out."),
        R("For an A19-type question, write the product with every factor named, then convert with 2³⁰ bytes = 1 GiB."),
      ], { source: `${LIM} p. 3; Sample Paper A19` }),
  ]);

// ===================================================================== c13
const symCols = ["gap k", "score", "weight", "score, turned", "weight, turned"];
const symRows = ["j = 0", "j = 1", "j = 2", "j = 3", "j = 4"];
const turned = cells(symRows, ["score, turned", "weight, turned"]);
C("c13", "Position limits, relative PE and RoPE",
  "Give the limits of absolute PE (content–position mixing, length extrapolation, no direction: cos(−k) = cos k) and the fixes: relative PE (bias b(j − i), ALiBi −m|i − j|) and RoPE (rotate q, k by position; score depends only on n − m; 6.909 at (1, 3) and (5, 7)).",
  [
    S("c13-why", "why", "Where the added waves fall short",
      st(label("l1", "1. added once, then mixed with content by W_Q and W_K", 500, 140, { tone: "trap" }),
        label("l2", "2. learned position tables stop at the trained length", 500, 240, { tone: "trap", hidden: true }),
        label("l3", "3. cannot tell left from right", 500, 340, { tone: "trap", hidden: true })),
      [
        R("Our sine-wave positions have limits. First, they are added once at the input and then pass through W_Q and W_K, so content and position get mixed in the scores."),
        R("Second, learned position vectors exist only up to the trained length, 512 for BERT. Sine waves can be computed for any position, but models still struggle beyond the lengths they trained on.", [appear("l2")]),
        R("Third, a surprise: !!they cannot tell left from right!!, as the next build shows.", [appear("l3")]),
      ], { source: `${LIM} p. 2; Mid-term Q16 explanation` }),
    S("c13-build1", "build", "A mirror: left and right look the same",
      tab("sym", turned.concat(["col:score, turned", "col:weight, turned"])),
      [
        R("The worksheet's test: a query at position 2, keys at positions 0 to 4, positions only, with d_model = 4. The score is PE(2)·PE(j) / √4 = (cos k + cos 0.01k) / 2, where k = j − 2.", [mark("col:score")]),
        R("Gaps −2 and +2 both score 0.292; gaps −1 and +1 both score 0.770. Because cos(−k) = cos k, ==the weights are a mirror: 0.138, 0.222, 0.280, 0.222, 0.138.==", [unmark("col:score"), mark("j = 0:weight", "j = 4:weight")]),
        R("So 'two words before' looks exactly like 'two words after'. ++Direction is lost.++", [unmark("j = 0:weight", "j = 4:weight")]),
      ], { source: "Worksheet Section A Q1(e) (verified)" }),
    S("c13-build2", "build", "Score the gap instead",
      st(code("f", "score = q·k / √dₖ + b(j − i)", 500, 100),
        code("a1", "penalty: − m·|i − j|, m = 0.5", 500, 200, H),
        code("a2", "content [2, 2, 2], distance [2, 1, 0]", 500, 290, H),
        code("a3", "→ [1, 1.5, 2] → softmax [0.186, 0.307, 0.506]", 500, 390, H),
        label("a4", "nearer words get more weight, anywhere", 500, 490, { tone: "reason", hidden: true })),
      [
        R("A better idea: do not add a position to the word at all. Add a number to each score that depends only on the gap j − i between the two words.", [mark("f")]),
        R("One simple choice subtracts a penalty for distance, m·|i − j|. Three keys with equal content scores [2, 2, 2] at distances 2, 1 and 0, with m = 0.5, become [1, 1.5, 2].", [unmark("f"), appear("a1", "a2")]),
        R("Softmax gives [0.186, 0.307, 0.506]. ++Nearer words get more weight, and the same gap is treated the same anywhere.++", [appear("a3", "a4")]),
      ], { source: "Notes, Relative Positional Encoding (new example, verified)" }),
    S("c13-build3", "build", "Turn q and k by their positions",
      st(code("g", "q = (1, 2), k = (3, 1), θ = 0.5", 500, 90),
        code("r1", "positions 1 and 3: gap 2, turn by 1 rad", 500, 180, H), code("r2", "k → (0.779, 3.065); score = 6.909", 500, 260, H),
        code("r3", "positions 5 and 7: gap 2 → 6.909", 500, 360, { tone: "look", hidden: true }), code("r4", "positions 2 and 2: gap 0 → 3 + 2 = 5", 500, 450, H),
        label("r5", "turning keeps the length", 500, 540, { tone: "muted", hidden: true })),
      [
        R("A third idea: turn, do not add. Turn a 2-number query by an angle m·θ for its position m, and the key by n·θ for its position n. Turning keeps a vector's length.", [appear("r5")]),
        R("The score then sees only the difference, (n − m)·θ. Positions 1 and 3: gap 2, so in effect the key turns by 1 radian, to (0.779, 3.065). Score: 1·0.779 + 2·3.065 = 6.909.", [appear("r1", "r2")]),
        R("Positions 5 and 7, also gap 2: ==6.909 again.== Positions 2 and 2: plain q·k = 3 + 2 = 5.", [appear("r3", "r4")]),
      ], { source: "Notes, RoPE (new example, verified); Sample Paper A18, B10(c)" }),
    S("c13-build4", "build", "Turning breaks the mirror",
      tab("sym", turned),
      [
        R("Back to the mirror. The worksheet turns the first pair of each key by 90°. Then cos k becomes sin k, and the score is (sin k + cos 0.01k) / 2.", [appear(...cells(symRows, ["score, turned"]))]),
        R("sin(−k) = −sin k, so left and right now differ. ==Weights: 0.118, 0.122, 0.186, 0.283, 0.292.== ++The right-hand keys win: direction is back.++", [appear(...cells(symRows, ["weight, turned"])), mark("j = 4:weight, turned")]),
      ], { source: "Worksheet Section A Q1(f–g) (verified)" }),
    S("c13-name", "name", "Name it: absolute and relative PE, ALiBi, RoPE",
      st(code("n1", "absolute: Xᵢ = Eᵢ + PEᵢ", 500, 100, H), code("n2", "relative: + b(j − i) inside the score", 500, 190, H),
        code("n3", "ALiBi: − m·|i − j|", 500, 280, H), code("n4", "(R(mθ)q)·(R(nθ)k) = qᵀ·R((n − m)θ)·k", 500, 380, H),
        label("n5", "every layer; no table limit; one rotation per cached key", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Adding a 'position 7' vector at the input is **absolute positional encoding**. Scoring by the gap j − i inside attention is **relative positional encoding**.", [appear("n1", "n2")]),
        R("The fixed distance penalty −m·|i − j| is **ALiBi** (attention with linear biases). Turning q and k by position is **RoPE**, rotary positional embedding: (R(mθ)q)·(R(nθ)k) = qᵀ·R((n − m)θ)·k.", [appear("n3", "n4")]),
        R("RoPE acts on Q and K in every layer, with no table that ends at the trained length. It suits the KV cache: each key is turned once, by its own position.", [appear("n5")], "Seat number nahi, doori yaad rakho."),
      ], { source: `${LIM} pp. 2–3; Sample Paper A18` }),
    S("c13-watch", "watchout", "Watch out: Sample Paper A18's mix-up",
      st(label("a", "✗ 'stores keys and values of past tokens' = KV cache", 500, 120, { tone: "trap" }),
        label("b", "✗ 'adds a learned vector, up to the training length' = absolute", 500, 200, { tone: "trap" }),
        label("c", "✗ 'removes the need for positions'", 500, 280, { tone: "trap" }),
        label("d", "✓ turns q and k: score depends on relative position", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Sample Paper A18 mixes these up. !!'Stores keys and values of past tokens' describes the KV cache, not RoPE.!! 'Adds a learned vector limited to the training length' is absolute encoding.", [mark("a")]),
        R("'Removes the need for any positions' is false. ++RoPE turns queries and keys so that the score depends on relative position.++", [unmark("a"), appear("d")]),
      ], { source: "Sample Paper A18" }),
    S("c13-check", "check", "Check: RoPE at new positions",
      st(code("q", "q = (1, 2), k = (3, 1), θ = 0.5", 500, 200), code("s", "positions 1 and 3 → 6.909", 500, 300)),
      [R("Use what decides a RoPE score, as built above.")],
      {
        check: {
          prompt: "With RoPE, this q and k give score 6.909 when the query is at position 1 and the key at position 3. What is the score with the query at position 10 and the key at position 12?",
          options: ["6.909", "5", "larger than 6.909, because the positions are larger", "it cannot be found without the absolute positions"],
          answer: 0,
          why: "With RoPE the score depends only on the gap n − m. Positions 10 and 12 have gap 2, the same as positions 1 and 3, so the key is in effect turned by 2 × 0.5 = 1 radian again and the score is 6.909. The value 5 is the gap-0 score.",
          wrong: {
            "1": "5 is the score at gap 0, when both are at the same position. Here the gap is 2.",
            "2": "The size of the positions cancels: (R(mθ)q)·(R(nθ)k) depends only on n − m.",
            "3": "The absolute positions cancel out. The gap, 2, is all you need.",
          },
        },
      }),
    S("c13-exam", "exam", "Exam line: Sample Paper B10(c)",
      st(code("e1", "absolute: added once to the input", 500, 160), code("e2", "RoPE: q, k turned in every layer; score on n − m", 500, 260),
        code("e3", "limits: mixing, length, no direction", 500, 360)),
      [
        R("[[Sample Paper B10(c): explain how RoPE differs from adding an absolute encoding, and why it helps long contexts.]] Absolute: a vector added once to the input. RoPE: q and k are turned by position in every layer, so the score depends on n − m."),
        R("Why it helps: relative by design, no learned table capped at the training length, and it works with the KV cache. 'RoPE scaling' stretches θ to extend the context."),
      ], { source: `Sample Paper B10(c); ${LIM} pp. 2–3` }),
  ]);

// ===================================================================== c14
const encMap = [["mE0", "input + PE"], ["mE1", "multi-head self-attention"], ["mE2", "Add & Norm"], ["mE3", "FFN"], ["mE4", "Add & Norm"], ["mE5", "encoder × 6"]];
const decMap = [["mD0", "output so far + PE"], ["mD1", "masked self-attention"], ["mD2", "Add & Norm"], ["mD3", "cross-attention"], ["mD4", "Add & Norm"], ["mD5", "FFN"], ["mD6", "Add & Norm"], ["mD7", "linear + softmax"]];
const q7 = [
  ["w1", "Q = X·W_Q = [[1, 2], [0, 1], [1, 3]]"], ["w2", "K = X·W_K = [[1, 0], [1, 1], [2, 1]]"], ["w3", "V = X·W_V = [[2, 0], [0, 1], [2, 1]]"],
];
C("c14", "Recap and the long attention question",
  "Contest 2 Q6/Q7-style numerical: Q, K, V → QKᵀ row → ÷ √dₖ → masks → softmax → mix V rows; cats row → [1.365, 0.962]; masked + padded token 3 → [1.762, 2.000].",
  [
    S("c14-recap1", "recap", "The whole model on one screen",
      st(encMap.map(([id, t], i) => box(id, t, 240, 70 + 80 * i, { w: 340, hidden: i > 0 })),
        decMap.map(([id, t], i) => box(id, t, 730, 45 + 68 * i, { w: 340, hidden: true }))),
      [
        R("One screen for the whole model. The encoder: input plus positional encoding, then multi-head self-attention, Add & Norm, FFN, Add & Norm, stacked 6 times.", [appear(...encMap.map(([id]) => id).slice(1))]),
        R("The decoder: masked self-attention, cross-attention to the encoder output, and the FFN, each followed by Add & Norm. Then a linear layer and softmax pick the next word.",
          [appear(...decMap.map(([id]) => id)), arrow("mE5", "mD3")]),
        R("Training uses teacher forcing in one parallel pass. Generation is autoregressive, one token per run, sped up by the KV cache.", [mark("mD1")]),
      ], { source: `${P2} p. 13; notes Big picture` }),
    S("c14-recap2", "recap", "Every limitation and its fix",
      tab("limfix"),
      [
        R("The teacher asks you to explain limitations and how they are addressed. This table is the whole block in six rows."),
        R("For each row, write the limitation in one line, the fix in one line, and its trade-off. Local attention loses direct far links. The KV cache costs memory. FlashAttention saves memory but not operations."),
      ], { source: "Notes, Exam recipe F; Syllabus preparation guidelines" }),
    S("c14-build", "build", "Worked: Contest 2 Q7, the 'cats' row",
      st(q7.map(([id, t], i) => code(id, t, 500, 55 + 65 * i)),
        code("s", "q(cats) = [1, 3] → scores [1, 4, 5]", 500, 260, H), code("d", "÷ √2 = [0.707, 2.828, 3.536]", 500, 330, H),
        code("a", "softmax = [0.038, 0.318, 0.644]", 500, 400, H),
        code("o", "0.038·[2, 0] + 0.318·[0, 1] + 0.644·[2, 1]", 500, 470, H), code("z", "= [1.365, 0.962]", 500, 545, H)),
      [
        R("Worked: Contest 2 Q7 (3 marks). Same X as before: I = [1, 0], love = [0, 1], cats = [1, 1]. Multiply it by the given W_Q, W_K and W_V, row by row, to get Q, K and V."),
        R("Row cats: q = [1, 3] against each key gives 1·1 + 3·0 = 1, 1·1 + 3·1 = 4 and 1·2 + 3·1 = 5.", [appear("s")]),
        R("Divide by √2: [0.707, 2.828, 3.536]. Softmax: [0.038, 0.318, 0.644].", [appear("d", "a")]),
        R("Mix the V rows: 0.038·[2, 0] + 0.318·[0, 1] + 0.644·[2, 1] = [1.365, 0.962]. ++Skipping √2 gives [1.469, 0.987], one of the traps.++", [appear("o", "z")]),
      ], { source: "Contest 2 Q7 (3 marks, verified)" }),
    S("c14-check", "check", "Your step: the 'I' row",
      st(q7.map(([id, t], i) => code(id, t, 500, 55 + 65 * i)),
        code("s", "q(I) = [1, 2] → scores [1, 3, 4]", 500, 260), code("d", "÷ √2 = [0.707, 2.121, 2.828]", 500, 330),
        code("a", "softmax = [0.074, 0.306, 0.620]", 500, 400), code("o", "output = ?", 500, 480, { tone: "look" })),
      [R("Same grids, now the row for 'I'. Every step is done except the last one.")],
      {
        check: {
          prompt: "Mix the V rows with row I's weights. What is the output for 'I'?",
          options: ["[1.389, 0.926]", "[1.365, 0.962]", "[1.481, 0.965]", "[2, 1]"],
          answer: 0,
          why: "Output = 0.074·[2, 0] + 0.306·[0, 1] + 0.620·[2, 1]. First number: 2 × (0.0742 + 0.6197) = 1.389, using the unrounded weights. Second number: 0.306 + 0.620 = 0.926. [1.365, 0.962] is the cats row, [1.481, 0.965] is what you get without dividing by √2, and [2, 1] copies one V row.",
          wrong: {
            "1": "That is the cats row from the worked example. Row I has its own weights, [0.074, 0.306, 0.620].",
            "2": "That comes from softmax of [1, 3, 4] without dividing by √2. The step on the stage already scaled them.",
            "3": "[2, 1] is v(cats) alone. The output mixes all three V rows by their weights.",
          },
        },
      }),
    S("c14-exam1", "exam", "With support: Contest 2 Q6, masked and padded",
      st(code("g1", "token 3 of 4; token 1 = [PAD]; dₖ = 4", 500, 55), code("g2", "raw scores [4, 2, 6, 8]", 500, 120),
        code("g3", "v₁ [1, 0], v₂ [0, 2], v₃ [2, 2], v₄ [4, 1]", 500, 185),
        code("s1", "1. keep tokens 2 and 3", 500, 260, H), code("s2", "2. [2, 6] / 2 = [1, 3]", 500, 325, H),
        code("s3", "3. softmax → [0.119, 0.881]", 500, 390, H), code("s4", "4. 0.119·[0, 2] + 0.881·[2, 2] = [1.762, 2.000]", 500, 455, H),
        label("tr", "traps: no padding mask [1.575, 1.511]; no scaling [1.964, 2.000]", 500, 540, { tone: "trap", hidden: true })),
      [
        R("[[Your turn, on paper: Contest 2 Q6 (3 marks).]] Use the numbers on the stage. Work all four steps, then continue to check each one."),
        R("Step 1, masks: drop token 1 (padding) and token 4 (future). Step 2: divide the rest by √4 = 2, so [2, 6] becomes [1, 3].", [appear("s1", "s2")]),
        R("Step 3: e¹ = 2.718 and e³ = 20.086, total 22.804, so the weights are [0.119, 0.881]. Step 4: the output is [1.762, 2.000].", [appear("s3", "s4")]),
        R("Traps: no padding mask gives [1.575, 1.511], and no scaling gives [1.964, 2.000].", [appear("tr")]),
      ], { source: "Contest 2 Q6 (3 marks, verified)" }),
    S("c14-exam2", "exam", "Exam card: the long questions",
      st(code("b8", "B8: decoder trace + teacher forcing", 500, 120), code("b9", "B9: score memory, window, two fixes", 500, 210),
        code("b10", "B10: PE(1), why sinusoids, RoPE", 500, 300),
        label("num", "drill: Q6, Q7, √dₖ, PE, FFN and MHA counts, memory, KV cache", 500, 420, { tone: "muted", hidden: true })),
      [
        R("[[Exam card: the long questions of this block.]] B8: trace a decoder block and explain teacher forcing. B9: score memory, a local window and two other fixes. B10: PE of position 1, why sinusoids, and RoPE."),
        R("Numericals to drill: scaled and masked attention (Contest 2 Q6 and Q7), the √dₖ variance, PE values, FFN and multi-head counts, score memory and the KV cache.", [appear("num")]),
      ], { source: "Sample Paper Section B Q8–Q10; Contest 2; Mid-term Q15–Q17" }),
  ]);

// ===================================================================== glossary
const glossary = {
  "long-range dependency": "A link between words that are far apart in a sentence, such as 'man' … 'was' across twelve words.",
  "parallelism": "Doing many pieces of work at the same moment, as a graphics chip does with matrix products.",
  "Transformer": "The 2017 model built only from attention and small per-word networks, with no recurrence: every word looks at every word at once.",
  "self-attention": "Each token builds its new vector by attending to all tokens of the same sequence, itself included; Q, K and V all come from that sequence.",
  "query": "q = x·W_Q: what a token looks for when it scores the other tokens.",
  "key": "k = x·W_K: what a token offers to be matched against other tokens' queries.",
  "value": "v = x·W_V: the information a token hands over, mixed by the attention weights.",
  "attention score": "One entry of QKᵀ (scaled by √dₖ): how well a query matches a key.",
  "softmax": "Raise e to each score and divide by the total, so the results are positive and add up to 1.",
  "attention weight": "One entry of softmax(QKᵀ/√dₖ): the share of a token's attention given to another token. Each row sums to 1.",
  "contextual embedding": "A token vector that depends on the sentence around it (the output Z = AV), unlike Word2Vec's one fixed vector per word.",
  "dₖ": "The length of each query and key vector (per head). dₖ = d_model / h.",
  "scaled dot-product attention": "Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V.",
  "softmax saturation": "Softmax pushed to almost one-hot by large scores, so its gradients are near 0 and learning stalls.",
  "positional encoding": "PE: a position vector added to each token embedding, Xᵢ = Eᵢ + PEᵢ, so attention can know word order.",
  "sinusoidal": "Sine-shaped. Sinusoidal PE: PE(pos, 2i) = sin(pos/10000^(2i/d_model)), PE(pos, 2i+1) = cos(the same angle).",
  "d_model": "The model's width: the length of every token vector (512 in the original Transformer).",
  "permutation equivariance": "Without positions, shuffling the input tokens only shuffles the output vectors the same way.",
  "attention head": "One attention run with its own W_Q, W_K, W_V, working in a dₖ-wide slice.",
  "multi-head attention": "h heads in parallel, concatenated and multiplied by W_O: MultiHead(X) = Concat(head₁ … head_h)·W_O.",
  "W_O": "The output projection (d_model × d_model) that mixes the concatenated heads.",
  "residual connection": "Adding a sub-layer's input to its output: Y = X + F(X). Keeps the original and helps gradients flow.",
  "layer normalization": "LayerNorm: rescale one token's numbers to average 0 and variance 1, then apply learned γ and β.",
  "Add & Norm": "LayerNorm(X + Sublayer(X)): a residual connection followed by layer normalization.",
  "BatchNorm": "Normalising one feature across the examples of a batch; Transformers use LayerNorm instead.",
  "feed-forward network": "FFN(x) = W₂·ReLU(W₁x + b₁) + b₂, applied to each token separately with the same weights (512 → 2048 → 512).",
  "ReLU": "ReLU(z) = max(0, z): keeps positive numbers and turns negative ones into 0.",
  "encoder": "The stack of N = 6 encoder blocks that turns the input tokens into context-aware vectors.",
  "encoder block": "Multi-head self-attention → Add & Norm → FFN → Add & Norm; shape n × d_model in and out.",
  "decoder": "The stack of N blocks that writes the output one token at a time.",
  "masked self-attention": "Self-attention in the decoder where each position may attend only to itself and earlier positions.",
  "causal mask": "−∞ added above the diagonal of the score matrix before softmax, so future tokens get weight 0.",
  "padding mask": "−∞ added to the columns of [PAD] tokens before softmax, so no token attends to padding.",
  "cross-attention": "Attention with Q from the decoder and K, V from the encoder output.",
  "decoder block": "Masked self-attention → Add & Norm → cross-attention → Add & Norm → FFN → Add & Norm.",
  "linear layer": "The final grid W_vocab (d_model × |V|) that turns a decoder vector into one score per vocabulary word.",
  "logit": "A raw score from the linear layer, before softmax.",
  "autoregressive generation": "Predicting each token from the tokens generated so far, then feeding it back in: <BOS> → J' → aime → … → <EOS>.",
  "teacher forcing": "In training, feeding the decoder the true previous tokens (the target shifted right), so all positions run in one parallel pass.",
  "exposure bias": "The train–test gap of teacher forcing: the model never saw its own mistakes, so at inference a slip can snowball.",
  "quadratic cost": "Cost that grows like n²: attention takes O(n²·d) time and O(n²) score memory per head per layer.",
  "context window": "The maximum number of tokens a model is trained to take (512 for classic BERT).",
  "efficient attention": "Methods that avoid the full n × n attention cost: local, sparse, linear, low-rank, FlashAttention.",
  "local attention": "Sliding-window attention: each token attends only to w neighbours, O(n·w).",
  "sparse attention": "Each token attends to a chosen subset, such as a local window plus a few global tokens (Longformer, BigBird).",
  "linear attention": "Rewriting softmax(QKᵀ)V as φ(Q)(φ(K)ᵀV) with a feature map φ, so no n × n matrix is formed; it approximates softmax.",
  "FlashAttention": "Exact attention computed in tiles without storing the n × n matrix: memory O(n), compute still O(n²·d).",
  "KV cache": "Storing the keys and values of past tokens during generation and reusing them; size 2·layers·heads·d_head·tokens·bytes.",
  "absolute positional encoding": "A vector for each absolute position added to the token embedding at the input.",
  "relative positional encoding": "Position information that depends on the offset j − i, added inside the attention score.",
  "ALiBi": "A fixed linear distance penalty in the score: q·k/√dₖ − m·|i − j|.",
  "RoPE": "Rotary positional embedding: rotate q and k by position-dependent angles so the score depends only on n − m.",
};

// ===================================================================== data
const t = (cols, rows, o = {}) => ({ cols, rows: rows.map(([head, ...c]) => ({ head, cells: c })), ...o });
const data = {
  tables: {
    rnnVsT: t(["RNN", "Transformer"], [
      ["Order", "one step at a time", "all words at once"],
      ["Distance", "many steps apart", "one direct hop"],
      ["Summary", "one fixed memory", "a vector per word"],
      ["Meaning", "same vector anywhere", "fits the sentence"],
    ], { corner: "problem" }),
    qkt: t(W3, [["I", "1", "0", "1"], ["love", "0", "1", "1"], ["cats", "1", "1", "2"]], { corner: "query \\ key" }),
    pe: t(PEcols, [
      ["p = 0", "0", "1", "0", "1"],
      ["p = 1", "0.8415", "0.5403", "0.0100", "1.0000"],
      ["p = 2", "0.9093", "−0.4161", "0.0200", "0.9998"],
      ["p = 3", "0.1411", "−0.9900", "0.0300", "0.9996"],
    ], { corner: "position" }),
    mhaShapes: t(["shape"], [
      ["X", "4 × 8"], ["W_Q, W_K, W_V", "8 × 4"], ["Q, K, V", "(4 × 8)(8 × 4) = 4 × 4"], ["scores QKᵀ", "(4 × 4)(4 × 4) = 4 × 4"], ["run output", "4 × 4"],
    ], { corner: "one run of 2" }),
    lnbn: t(["LayerNorm", "BatchNorm"], [
      ["averages over", "the slots of one word", "one slot across a batch"],
      ["needs a batch?", "no", "yes"],
      ["used in Transformers", "yes", "no"],
    ]),
    maskS: t(W3, [["I", "0.707", "0", "0.707"], ["love", "0", "0.707", "0.707"], ["cats", "0.707", "0.707", "1.414"]], { corner: "query \\ key" }),
    maskA: t(W3, [["I", "1", "0", "0"], ["love", "0.330", "0.670", "0"], ["cats", "0.248", "0.248", "0.503"]], { corner: "weights" }),
    selfCross: t(["Self-attention", "Cross-attention"], [
      ["Q from", "the sequence X", "the decoder"],
      ["K, V from", "the same X", "the encoder output"],
      ["score grid", "n × n", "target × source"],
      ["example", "I ↔ love ↔ cats", "French word → English words"],
    ]),
    shift: t(["1", "2", "3", "4", "5"], [
      ["decoder input", "<BOS>", "J'", "aime", "les", "chats"],
      ["must predict", "J'", "aime", "les", "chats", "<EOS>"],
    ], { corner: "position" }),
    trainInf: t(["Training", "Inference"], [
      ["decoder input", "true previous tokens", "its own previous outputs"],
      ["parallel?", "yes, all positions at once", "no, one token per run"],
      ["risk", "none from inputs", "exposure bias"],
    ]),
    grow: t(["scores"], [["10", "100"], ["1,000", "1,000,000"], ["100,000", "10,000,000,000"]], { corner: "n words" }),
    cost: t(["work per layer", "steps in a row", "path between words"], [
      ["attention", "n²·d", "1", "1 step"],
      ["RNN", "n·d²", "n", "up to n steps"],
    ]),
    fixes: t(["idea", "cost", "trade-off"], [
      ["local", "w neighbours", "O(n·w)", "no direct far link"],
      ["sparse", "local + global words", "≈ O(n·k)", "may miss some links"],
      ["linear", "φ(Q)(φ(K)ᵀV)", "O(n·d²)", "approximates softmax"],
      ["FlashAttention", "exact, in tiles", "memory O(n)", "same O(n²·d) compute"],
      ["low-rank", "K, V: n → k rows", "O(n·k)", "assumes low rank"],
    ], { corner: "method" }),
    sym: t(symCols, [
      ["j = 0", "−2", "0.292", "0.138", "0.045", "0.118"],
      ["j = 1", "−1", "0.770", "0.222", "0.079", "0.122"],
      ["j = 2", "0", "1.000", "0.280", "0.500", "0.186"],
      ["j = 3", "+1", "0.770", "0.222", "0.921", "0.283"],
      ["j = 4", "+2", "0.292", "0.138", "0.955", "0.292"],
    ], { corner: "query at 2" }),
    limfix: t(["fix"], [
      ["RNN is sequential", "self-attention"],
      ["no word order", "positional encoding"],
      ["n² cost", "local, sparse, linear, Flash"],
      ["context cap", "efficient attention, retrieval"],
      ["absolute PE", "relative PE, ALiBi, RoPE"],
      ["slow generation", "KV cache"],
    ], { corner: "limitation" }),
  },
};

const walk = { version: 2, title: "The Transformer", glossary, concepts, data };
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
// gap-map.json: the concept that teaches each syllabus item listed as a gap for block 05 in
// subjects/nlp/videos.json (read only). Every block-05 syllabus topic is mapped here, and only
// the items videos.json currently lists as gaps are written.
const topicConcept = {
  "Limitations of RNN-based architectures": "c01", "Introduction to Transformers": "c01",
  "Self-Attention Mechanism": "c02", "Scaled Dot-Product Attention": "c04", "Positional Encoding": "c05",
  "Multi-Head Attention": "c06", "Transformer Encoder architecture": "c08", "Residual Connections": "c07",
  "Layer Normalization": "c07", "Feed-Forward Neural Network": "c08", "Encoder Block": "c08",
  "Masked Self-Attention": "c09", "Decoder Block": "c09", "Cross-Attention": "c09",
  "Linear Layer and Softmax": "c10", "Autoregressive text generation": "c10", "Teacher Forcing": "c10",
  "Computational complexity of Self-Attention": "c11", "Memory and long-sequence limitations": "c11",
  "Efficient Attention": "c11", "Sparse and Local Attention": "c11",
  "Autoregressive generation limitations": "c12", "KV Cache": "c12",
  "Positional encoding limitations": "c13", "Relative Positional Encoding": "c13", "Rotary Positional Embeddings (RoPE)": "c13",
};
const videos = JSON.parse(readFileSync(join(here, "../../subjects/nlp/videos.json"), "utf8"));
const gapItems = (videos.blocks.find((b) => b.block === "05")?.gaps ?? []).map((g) => g.item);
const gapMap = {};
for (const item of gapItems) {
  if (!topicConcept[item]) throw new Error(`gap "${item}" has no concept in topicConcept`);
  gapMap[item] = topicConcept[item];
}
writeFileSync(join(here, "gap-map.json"), JSON.stringify(gapMap, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`walk.json: ${concepts.length} concepts, ${n} scenes`);
