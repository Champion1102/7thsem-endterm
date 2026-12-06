// Generates walk.json for NLP block 01 (walkthrough v2, research/walkthrough-v2/spec.md §7,
// research/nlp/walk-brief.md). Edit this file, then run:
//   node lessons/nlp-01-preprocessing/build_walk.mjs
//   node lessons/nlp-01-preprocessing/verify_walk.mjs
//
// Stage coordinates: a 1000 x 600 box, and (x, y) is the CENTRE of each element.
// Element sizes follow web/lib/walk/model.ts elSize (checked for overlap by verify_walk.mjs).
// Content follows subjects/nlp/notes/01-preprocessing.md (same numbers, same wording).

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// ---------- element helpers ----------
const E = (type) => (id, text, x, y, o = {}) => ({ id, type, text, x, y, ...o });
const code = E("code"), chip = E("chip"), box = E("box"), slot = E("slot"),
  label = E("label"), text = E("text"), char = E("char");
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
const group = (ids, into) => ({ do: "group", ids, into });
const fly = (id, to) => ({ do: "fly", id, to });
const trace = (...path) => ({ do: "trace", path });
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });
const copy = (id, to, as) => ({ do: "copy", id, to, as });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });

const L1 = "L1 worksheet (sources/nlp/raw/L1 -NLP_Worksheet_Three_Paradigms_That_Failed.pdf)";
const L2 = "L2 worksheet (sources/nlp/raw/L2_-NLP_Worksheet_Failure_Measuring_Understanding.pdf)";
const WE = "WordEmbeddings.pdf";
const SP = "NLP Practice Sample Paper";

// =====================================================================
// c01 · What NLP is: three ways to build a spam filter
// =====================================================================
const era = (named = false) => [
  label("y1", "1950s–1980s", 180, 60, { tone: "muted" }),
  label("y2", "1990s–2000s", 500, 60, { tone: "muted" }),
  label("y3", "2013–now", 820, 60, { tone: "muted" }),
  box("w1", named ? "Rule-based" : "Way 1", 180, 120, { w: 240 }),
  box("w2", named ? "Statistical" : "Way 2", 500, 120, { w: 240 }),
  box("w3", named ? "Neural" : "Way 3", 820, 120, { w: 240 }),
];
C("c01", "What NLP is: three ways to build it",
  "Name the three paradigms (rules, statistics, neural) and say what broke in each.",
  [
    S("c01-why", "why", "Computers only work with numbers",
      st(label("you", "you type", 500, 80, { tone: "muted" }),
        code("typed", "How do I reset my …", 500, 140),
        chip("sugg", "password", 500, 225, { tone: "look", hidden: true }),
        label("sees", "inside, the computer only has", 500, 345, H),
        code("nums", "[ 7, 2, 0, 1, 0, 5, … ]", 500, 405, H)),
      [
        R("You type \"How do I reset my\" and your phone offers ==password==. A translation app turns Hindi into English. A mail app hides junk messages. Each is a program working with human language.", [appear("sugg"), mark("sugg")]),
        R("But a computer cannot read words the way you do. Inside, it only works with numbers. ++So every such program must first turn words into numbers++, and then learn patterns from those numbers.", [unmark("sugg"), appear("sees", "nums"), arrow("typed", "nums")]),
      ], { source: "Notes 01 'Big picture'; WordEmbeddings.pdf p. 1" }),
    S("c01-build1", "build", "Way 1: write the rules by hand",
      st(box("rule", "IF message has \"congratulations\" → junk", 500, 70, { w: 600 }),
        code("m1", "Congratulations! You have won Rs 50,000", 500, 190, H),
        label("v1", "hidden as junk  ✓", 500, 245, { tone: "reason", hidden: true }),
        code("m2", "Congratulations on your promotion!", 500, 340, H),
        label("v2", "hidden as junk  ✗  (a real message)", 500, 395, { tone: "trap", hidden: true }),
        label("score1", "about 6–7 right out of 10", 500, 500, { tone: "muted", hidden: true })),
      [
        R("Say you must hide junk messages, called spam. The oldest way: a person writes rules by hand. The rule at the top says: if a message has the word \"congratulations\", hide it.", [mark("rule")]),
        R("The lottery message is caught. Good.", [unmark("rule"), appear("m1", "v1")]),
        R("But \"Congratulations on your promotion!\" is a real message from your boss, and the same rule hides it. !!A rule matches letters, not meaning.!! Every new trick needs one more rule, and soon the rules clash.", [appear("m2", "v2", "score1")]),
      ], { source: `${L1} pp. 3–7 (her messages and keyword rule)` }),
    S("c01-build2", "build", "Way 2: count words in examples",
      st(label("lab", "learned from thousands of labelled messages", 500, 50, { tone: "muted" }),
        label("hs", "often in spam", 270, 110, { tone: "trap" }), label("hr", "often in real mail", 730, 110, { tone: "reason" }),
        chip("k1", "won", 150, 170), chip("k2", "free", 265, 170), chip("k3", "click", 390, 170),
        chip("k4", "meeting", 620, 170), chip("k5", "exam", 750, 170), chip("k6", "cake", 860, 170),
        code("d1", "Dog bites man", 300, 330, H), code("d2", "Man bites dog", 700, 330, H),
        label("same", "2 × 3 = 3 × 2  →  same score", 500, 420, { tone: "trap", hidden: true }),
        label("score2", "about 8–9 right out of 10", 500, 520, { tone: "muted", hidden: true })),
      [
        R("The second way learns from examples: thousands of messages, each labelled spam or not spam. It counts which words show up more often in spam.", [mark("k1", "k2", "k3")]),
        R("To judge a new message, it gives each word a score and multiplies the scores. This trained program is called a model. It got about 8–9 out of 10 right.", [unmark("k1", "k2", "k3"), appear("score2")]),
        R("But multiplying ignores order: 2 × 3 = 3 × 2. So \"Dog bites man\" and \"Man bites dog\" get ++exactly the same score++, though they mean different things.", [appear("d1", "d2", "same")]),
      ], { source: `${L1} pp. 8–9, 12` }),
    S("c01-build3", "build", "Way 3: read billions of sentences first",
      st(era(false),
        label("s1", "6–7 / 10", 180, 185, H), label("s2", "8–9 / 10", 500, 185, H), label("s3", "9–10 / 10", 820, 185, H),
        label("p1", "brittle", 180, 260, { tone: "trap", hidden: true }),
        label("p2", "ignores order", 500, 260, { tone: "trap", hidden: true }),
        label("p3", "costly, hard to explain", 820, 260, { tone: "trap", hidden: true }),
        label("lesson", "each way fixed the last one's problem, and made a new one", 500, 400, { tone: "reason", hidden: true })),
      [
        R("The third way uses a huge program made of layers of numbers that tune themselves while learning. It first reads billions of sentences from the web, so it learns how words are used together. Then that knowledge is reused for spam.", [mark("w3")]),
        R("It got about 9–10 out of 10 and handles context far better. But it is costly to run, hard to explain, and rare sentence shapes still fool it.", [unmark("w3"), appear("s1", "s2", "s3", "p1", "p2", "p3")]),
        R("See the pattern on the timeline: ++each way fixed the last one's problem but created a new one++.", [appear("lesson"), arrow("w1", "w2"), arrow("w2", "w3")]),
      ], { source: `${L1} pp. 3, 9` }),
    S("c01-name1", "name", "Name it: NLP and the three paradigms",
      st(era(false),
        label("t1", "hand-written IF–THEN rules", 180, 200, H),
        label("t2", "counts, e.g. Naive Bayes", 500, 200, H),
        label("t3", "huge text first, e.g. BERT", 820, 200, H)),
      [
        R("The field of programs that work with human language is **NLP**, natural language processing. \"Natural\" means languages people speak, like Hindi and English, not programming languages."),
        R("Each of the three ways is a **paradigm**, a whole style of building systems. Way 1 is a **rule-based system**.", [set("w1", "Rule-based"), appear("t1")]),
        R("Way 2 is statistical: it learns from counts. Its classic method is **Naive Bayes**, which multiplies one score per word.", [set("w2", "Statistical"), appear("t2")]),
        R("Way 3 is a **neural network**, those self-tuning layers of numbers.", [set("w3", "Neural"), appear("t3")]),
      ], { source: `${L1} p. 3 (the three paradigms table)` }),
    S("c01-name2", "name", "Name it: pre-trained model, transfer learning",
      st(era(true),
        box("pre", "read billions of sentences", 330, 330, { w: 380, hidden: true }),
        box("reuse", "reuse for spam", 760, 330, { w: 300, hidden: true }),
        label("pre-l", "pre-training", 330, 400, { tone: "muted", hidden: true }),
        label("reuse-l", "transfer", 760, 400, { tone: "muted", hidden: true })),
      [
        R("A model that first learns from a huge amount of text, and is then reused, is a **pre-trained model**. BERT and GPT are famous ones; you will meet them in later blocks.", [mark("w3"), appear("pre", "pre-l")]),
        R("Reusing knowledge learned on one task for another task is **transfer learning**. That is why the pre-trained model does well on spam even with few spam examples.", [appear("reuse", "reuse-l"), arrow("pre", "reuse")], "Rules → counting → neural: har naya tareeka purane ki kami theek karta hai."),
      ], { source: `${L1} pp. 3, 9; notes 01 'Ambiguity, history and three paradigms that failed'` }),
    S("c01-watch", "watchout", "Watch out: a true reason that explains the wrong thing",
      st(label("claim", "Claim: Naive Bayes scores both dog sentences the same", 500, 90),
        chip("r1", "R1: it multiplies word scores (order-free)", 500, 230, { tone: "reason", hidden: true }),
        chip("r2", "R2: it is cheap to train", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Papers often give a claim and a reason, and ask whether the reason explains the claim. Here the claim is about the two dog sentences.", [mark("claim")]),
        R("Reason 1: Naive Bayes multiplies one score per word, and a product ignores order. ++This explains the claim.++", [unmark("claim"), appear("r1")]),
        R("Reason 2: Naive Bayes is cheap to train. !!True, but it says nothing about order.!! A true reason that explains something else is the classic wrong option.", [appear("r2")]),
      ], { source: "Notes 01 'How it is asked' (mid-term Q10 assertion–reason)" }),
    S("c01-check", "check", "Check: why the same score?",
      st(code("d1", "Dog bites man", 300, 250), code("d2", "Man bites dog", 700, 250)),
      [R("Think about what happens to a product when you swap the order of the numbers.")],
      {
        check: {
          prompt: "Why does Naive Bayes give \"Dog bites man\" and \"Man bites dog\" exactly the same score?",
          options: [
            "It multiplies one score per word, and a product does not depend on word order",
            "It was trained on too few example messages about dogs",
            "It is cheap to train, so it skips the harder sentences",
            "Its hand-written rules match the letters, not the meaning",
          ],
          answer: 0,
          why: "Naive Bayes gives every word its own score and multiplies them. Both sentences contain the same three words, and a product is the same in any order (2 × 3 = 3 × 2), so the scores match exactly. More data would not change this, because the method never looks at order.",
          wrong: {
            1: "More dog examples would not help: both sentences still contain the same three words, and the product ignores their order.",
            2: "Being cheap to train is true, but it explains nothing about order. This is the classic true-but-unrelated reason.",
            3: "That describes Way 1, the rule-based system. Naive Bayes learns from counts; it has no hand-written rules.",
          },
        },
      }),
    S("c01-exam", "exam", "Exam line: three paradigms",
      st(era(true),
        label("p1", "brittle", 180, 200, { tone: "trap" }),
        label("p2", "ignores order", 500, 200, { tone: "trap" }),
        label("p3", "costly, hard to explain", 820, 200, { tone: "trap" })),
      [
        R("[[Name the three paradigms, rules, statistics and neural, and say what broke in each.]] Rules are brittle and fire on every sense of a word. Naive Bayes ignores word order. Neural models are costly and hard to explain."),
        R("The mid-term asks why rules and Naive Bayes fail. Give the reason that explains the failure, not just any true fact."),
      ], { source: "Mid-term Q7, Q10 (notes 01)" }),
  ]);

// =====================================================================
// c02 · Applications and challenges
// =====================================================================
const apps = ["translation", "autocomplete", "chatbots", "spam filter", "review sentiment",
  "complaint router", "answer questions", "summaries", "finding names"];
const appChips = (y0, hidden = false) => apps.map((a, i) =>
  chip("a" + i, a, 170 + (i % 3) * 330, y0 + Math.floor(i / 3) * 70, { w: 320, ...(hidden ? H : {}) }));
C("c02", "Applications, and why language is hard",
  "List NLP applications and explain ambiguity at the word, grammar, meaning and intent levels with one example each.",
  [
    S("c02-why", "why", "Many jobs, one wall",
      st(appChips(90), label("wall", "one sentence can mean more than one thing", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Here are jobs NLP does every day. It translates, completes your typing, chats, and filters spam. It judges if a review is happy or angry, and sends a bank complaint to the right team. It answers questions, writes summaries, and finds names of people and places."),
        R("They all hit the same wall. ++Human language is full of sentences that can mean more than one thing++, and the program must pick the meaning the speaker intended.", [appear("wall")]),
      ], { source: `${L1} p. 1 (applications); notes 01 'Applications and challenges'` }),
    S("c02-picture", "picture", "Picture a pocket dictionary and a friend",
      st(box("dict", "pocket dictionary", 270, 200, { w: 320 }),
        box("friend", "friend who heard you", 730, 200, { w: 320 }),
        label("dict-l", "one entry per word", 270, 280, { tone: "muted" }),
        label("friend-l", "knows what you meant", 730, 280, { tone: "reason", hidden: true })),
      [
        R("A pocket dictionary gives each word its list of meanings. It cannot tell you which meaning you meant in this sentence.", [mark("dict")]),
        R("A friend who heard your whole sentence, and knows the situation, picks the right meaning at once. ++Most of NLP history is the move from the dictionary to the friend.++", [unmark("dict"), appear("friend-l"), mark("friend")]),
      ], { source: "Notes 01 analogy" }),
    S("c02-build1", "build", "Four places where meaning splits",
      st(label("l1", "word", 90, 90, { tone: "muted" }), code("e1", "I went to the bank", 380, 90), label("r1", "river side? money place?", 800, 90, { tone: "look", hidden: true }),
        label("l2", "grammar", 90, 210, { tone: "muted" }), code("e2", "The old man the boats.", 380, 210, H), label("r2", "\"man\" = to crew", 800, 210, { tone: "look", hidden: true }),
        label("l3", "meaning", 90, 330, { tone: "muted" }), code("e3", "Flying planes can be dangerous.", 430, 330, H), label("r3", "piloting? planes in air?", 850, 395, { tone: "look", hidden: true }),
        label("l4", "intent", 90, 470, { tone: "muted" }), code("e4", "Can you pass the salt?", 380, 470, H), label("r4", "a request, not a quiz", 800, 470, { tone: "look", hidden: true })),
      [
        R("Word level: one spelling, many senses. \"Bank\" can be a river side or a money place.", [appear("r1")]),
        R("Grammar level: \"The old man the boats.\" You first read \"old man\" as a person. But \"man\" is the verb, meaning to crew: old people crew the boats.", [appear("e2", "r2")]),
        R("Meaning level: \"Flying planes can be dangerous.\" Is piloting dangerous, or are planes in the air dangerous? Both fit.", [appear("e3", "r3")]),
        R("Intent level: \"Can you pass the salt?\" ++is a request, not a question about your ability++. The words alone do not tell you that.", [appear("e4", "r4")]),
      ], { source: `${L1} pp. 1–2 (her four examples)` }),
    S("c02-build2", "build", "More traps a program meets",
      st(code("t1", "The food was not good.", 270, 80), label("n1", "\"not\" flips it", 730, 80, { tone: "look" }),
        code("t2", "Wonderful, if you enjoy watching paint dry.", 500, 170, H), label("n2", "sounds happy, is not", 500, 225, { tone: "look", hidden: true }),
        code("t3", "The phone fell. It broke.", 280, 310, H), label("n3", "what is \"it\"?", 730, 310, { tone: "look", hidden: true }),
        code("t4", "Movie toh bahut bakwaas thi", 330, 400, H), label("n4", "two languages", 800, 400, { tone: "look", hidden: true }),
        code("t5", "gooood  pls  RuPay", 280, 500, H), label("n5", "spellings, new names", 730, 500, { tone: "look", hidden: true })),
      [
        R("Beyond those four levels, the quizzes test more traps. A \"not\" turns a happy review into an angry one."),
        R("Sarcasm: the first half sounds happy, but the ending flips it. Programs are fooled most by these twist endings.", [appear("t2", "n2")]),
        R("A word like \"it\" points back to something said earlier. Here \"it\" is the phone, and the program must work that out.", [appear("t3", "n3")]),
        R("People mix languages in one sentence, write \"gooood\" and \"pls\", and invent new names a program has never seen.", [appear("t4", "n4", "t5", "n5")], "Ek sentence, kai matlab: yahi NLP ki asli mushkil hai."),
      ], { source: "Notes 01 'Applications and challenges'; portal quizzes 01, 05" }),
    S("c02-name", "name", "Name it: ambiguity and its friends",
      st(label("l1", "word: lexical", 160, 100, { tone: "muted" }), label("l2", "grammar: syntactic", 160, 170, { tone: "muted" }),
        label("l3", "meaning: semantic", 160, 240, { tone: "muted" }), label("l4", "intent: pragmatic", 160, 310, { tone: "muted" }),
        chip("c1", "bank", 620, 100, H), chip("c2", "not good", 620, 190, H), chip("c3", "it → the phone", 620, 280, H),
        chip("c4", "toh bahut bakwaas", 620, 370, H)),
      [
        R("A sentence with more than one possible meaning has **ambiguity**. The four levels have exam names: lexical (word), syntactic (grammar), semantic (meaning) and pragmatic (intent)."),
        R("One spelling with many related senses, like \"bank\", is **polysemy**. A \"not\" word that flips meaning is a **negation**.", [appear("c1", "c2")]),
        R("Working out what \"it\" or \"she\" points back to is **coreference**. A sentence that mixes Hindi and English is **code-mixed text**.", [appear("c3", "c4")]),
      ], { source: `${L1} p. 2; notes 01` }),
    S("c02-check", "check", "Check: which one is coreference?",
      st(label("q", "Which complaint needs the program to find what a word points back to?", 500, 280)),
      [R("Coreference means working out what a word like \"it\" points back to.")],
      {
        check: {
          prompt: "Which bank complaint is MOST likely to expose a coreference problem in a model?",
          options: [
            "\"I paid the card bill, but it still shows as due.\"",
            "\"Paisa kat gaya but recharge nahi hua.\"",
            "\"The app is not working at all.\"",
            "\"Wonderful service, if you like waiting three days.\"",
          ],
          answer: 0,
          why: "In the first complaint the model must decide what \"it\" points back to: the bill, not the card or the payment. That is coreference. The Hinglish one is code-mixed text, the third is a plain statement with a negation, and the last one is sarcasm.",
          wrong: {
            1: "This one mixes Hindi and English, so it tests code-mixed text, not coreference.",
            2: "This has a negation, but nothing points back to an earlier thing.",
            3: "This is sarcasm: happy words with an unhappy meaning. Nothing points back to an earlier thing.",
          },
        },
      }),
    S("c02-exam", "exam", "Exam line: ambiguity at four levels",
      st(label("l1", "word: \"bank\"", 250, 120), label("l2", "grammar: \"The old man the boats\"", 600, 200),
        label("l3", "meaning: \"Flying planes…\"", 300, 300), label("l4", "intent: \"pass the salt\"", 650, 400)),
      [
        R("[[Explain ambiguity with one example per level: word (bank), grammar (The old man the boats), meaning (Flying planes) and intent (pass the salt).]]"),
        R("Then add the other challenges: negation, sarcasm, coreference, word order, code-mixed text, new words and spelling variants. One example each earns the marks."),
      ], { source: "Notes 01 'One-day revision'" }),
  ]);

// =====================================================================
// c03 · Normalisation and cleaning
// =====================================================================
const road = (hidden = false, look = -1) => ["clean", "cut", "trim", "to numbers", "learn"].map((t, i) =>
  box("r" + i, t, 110 + i * 195, 80, { w: 180, ...(hidden ? H : {}), ...(i === look ? { tone: "look" } : {}) }));
const REV = [
  "I didn't LOVE the product!!! :( #fail",
  "I did not LOVE the product!!! :( #fail",
  "I did not LOVE the product!!! sad fail",
  "i did not love the product!!! sad fail",
  "i did not love the product! sad fail",
];
C("c03", "Normalisation and cleaning",
  "Order the cleaning steps for a messy review and justify each one for the task.",
  [
    S("c03-why", "why", "The road from text to numbers",
      st(road(),
        code("g1", "Good", 260, 300, H), code("g2", "GOOD", 500, 300, H), code("g3", "good", 740, 300, H),
        label("three", "three different strings to a computer", 500, 380, { tone: "trap", hidden: true })),
      [
        R("Every system in this block follows the same road: clean the text, cut it into pieces, trim the words, turn them into numbers, and let the model learn. Our instructor draws exactly this road.", [trace("r0", "r1", "r2", "r3", "r4")]),
        R("Why clean first? To a computer, \"Good\", \"GOOD\" and \"good\" are three different strings. ++It would learn three separate things for one word++, and messy text makes that problem much worse.", [mark("r0"), appear("g1", "g2", "g3", "three")]),
      ], { source: `${WE} p. 1 (her pipeline)` }),
    S("c03-build1", "build", "Clean the review, one step at a time",
      st(REV.map((t, i) => code("v" + i, t, 520, 80 + i * 105, i ? H : {})),
        label("s1", "1", 40, 185, { tone: "muted", hidden: true }), label("s2", "2", 40, 290, { tone: "muted", hidden: true }),
        label("s3", "3", 40, 395, { tone: "muted", hidden: true }), label("s4", "4", 40, 500, { tone: "muted", hidden: true })),
      [
        R("Here is the review from the sample paper. A shop wants to know if it is happy or angry. Each step will rewrite it, and we keep every version on screen.", [mark("v0")]),
        R("Step 1: write the short form in full, \"didn't\" → \"did not\". ++Now \"not\" is its own word++, so the angry meaning cannot be lost later.", [unmark("v0"), appear("s1", "v1")]),
        R("Step 2: turn \":(\" into the word sad, and \"#fail\" into fail. Both carry the feeling.", [appear("s2", "v2")]),
        R("Step 3: lowercase, so LOVE matches love. Step 4: squash \"!!!\" to one \"!\".", [appear("s3", "v3", "s4", "v4")]),
      ], { source: `${SP} Section B Q1; notes 01 Practice Q6` }),
    S("c03-build2", "build", "Noise, stretched words and numbers",
      st(code("n0", "<b>Great</b> phone!! see http://x.co", 500, 90),
        code("n1", "Great phone!! see <URL>", 500, 180, H),
        code("e0", "sooo gooood", 300, 320), code("e1", "so good", 700, 320, H),
        code("u0", "paid 499 for it", 300, 460), code("u1", "paid <NUM> for it", 700, 460, H)),
      [
        R("Web text brings noise: HTML tags like <b> and links. Strip the tags. Replace a link with a marker like <URL>, in case links matter, as in fake bank messages.", [appear("n1"), arrow("n0", "n1")]),
        R("People stretch words: \"gooood\". Squash repeated letters so it matches \"good\".", [appear("e1"), arrow("e0", "e1")]),
        R("Numbers: keep them, or replace them with a marker like <NUM>, ++whichever helps this task++. A price rarely tells you if a review is happy.", [appear("u1"), arrow("u0", "u1")]),
      ], { source: "Notes 01 'Text normalization and cleaning'" }),
    S("c03-name", "name", "Name it: normalisation, cleaning, contraction",
      st(REV.map((t, i) => code("v" + i, t, 520, 80 + i * 105))),
      [
        R("Rewriting text into one standard form, so that same-meaning words look the same, is **normalisation**. Lowercasing is one normalisation step.", [mark("v3")]),
        R("Removing noise that does not help the task, like tags and links, is **cleaning**.", [unmark("v3")]),
        R("A short form like \"didn't\" or \"can't\" is a **contraction**. Expanding contractions is step 1, so the \"not\" survives.", [mark("v1")]),
      ], { source: "Notes 01 'Text normalization and cleaning'" }),
    S("c03-watch", "watchout", "Watch out: every step loses something",
      st(code("w1", "US  →  us", 280, 130), label("w1l", "country becomes a pronoun", 720, 130, { tone: "trap" }),
        code("w2", "LOVE  →  love", 280, 260, H), label("w2l", "shouting is lost", 720, 260, { tone: "trap", hidden: true }),
        code("w3", "!!!  →  !", 280, 390, H), label("w3l", "strength of feeling is lost", 720, 390, { tone: "trap", hidden: true })),
      [
        R("No step is free. Lowercasing turns \"US\", the country, into \"us\".", [mark("w1")]),
        R("In capitals, \"LOVE\" carries emphasis, and lowercasing removes it. Squashing \"!!!\" removes how strongly the writer felt.", [unmark("w1"), appear("w2", "w2l", "w3", "w3l")]),
        R("So the marks are in the justification. !!Do not just list steps.!! For each step say ++what it keeps and what it loses for this task++, here judging a review.", [], "Har step ka reason likho, sirf list nahi."),
      ], { source: "Notes 01 exam tip (Sample paper Section B Q1)" }),
    S("c03-check", "check", "Check: which step comes first?",
      st(code("v0", REV[0], 500, 250)),
      [R("Later steps will split words at the apostrophe and may delete short words.")],
      {
        check: {
          prompt: "For judging this review as happy or angry, which step must come before splitting the text into words, so the angry meaning survives?",
          options: [
            "Expand contractions: didn't → did not",
            "Lowercase everything: LOVE → love",
            "Squash repeated punctuation: !!! → !",
            "Replace numbers with a <NUM> marker",
          ],
          answer: 0,
          why: "Splitting at the apostrophe would turn \"didn't\" into \"didn\" and \"t\", and the \"not\" meaning would be lost. Expanding first gives \"did not\", so \"not\" is its own word and the review stays angry. Lowercasing and squashing punctuation can happen in any order; there are no numbers here.",
          wrong: {
            1: "Lowercasing helps LOVE match love, but it does nothing to keep the negation inside \"didn't\".",
            2: "This keeps the strength of feeling tidy, but the negation inside \"didn't\" would still be split apart.",
            3: "This review has no numbers, so this step changes nothing here.",
          },
        },
      }),
    S("c03-exam", "exam", "Exam line: order and justify",
      st(REV.map((t, i) => code("v" + i, t, 520, 80 + i * 105))),
      [
        R("[[Section B Q1: give the cleaning steps in order and justify each one for the task.]] Expand contractions so \"not\" survives. Map \":(\" and \"#fail\" to words, because they carry the feeling."),
        R("Lowercase, and say that the emphasis in LOVE is lost. Squash \"!!!\", or keep a count if strength matters. Then cut the text into pieces."),
      ], { source: `${SP} Section B Q1` }),
  ]);

// =====================================================================
// c04 · Tokenisation
// =====================================================================
const ROWA = "Dr. Rao's NLP-101";
const ROWB = "course costs $250!";
const PITCH = 50;
const cxA = (i) => 500 - ((ROWA.length - 1) * PITCH) / 2 + i * PITCH;
const cxB = (i) => 500 - ((ROWB.length - 1) * PITCH) / 2 + i * PITCH;
const tapeA = (y) => Array.from(ROWA).map((c, i) => char("a" + i, c === " " ? "·" : c, cxA(i), y, c === " " ? { tone: "muted" } : {}));
const tapeB = (y) => Array.from(ROWB).map((c, i) => char("b" + i, c === " " ? "·" : c, cxB(i), y, c === " " ? { tone: "muted" } : {}));
const RUNS = [
  { id: "k0", text: "Dr", row: "a", chars: [0, 1] },
  { id: "k1", text: "Rao", row: "a", chars: [4, 5, 6] },
  { id: "k2", text: "s", row: "a", chars: [8] },
  { id: "k3", text: "NLP", row: "a", chars: [10, 11, 12] },
  { id: "k4", text: "101", row: "a", chars: [14, 15, 16] },
  { id: "k5", text: "course", row: "b", chars: range(0, 5) },
  { id: "k6", text: "costs", row: "b", chars: range(7, 11) },
  { id: "k7", text: "250", row: "b", chars: [14, 15, 16] },
];
const CUTS_A = [2, 3, 7, 9, 13].map((i) => "a" + i);
const CUTS_B = [6, 12, 13, 17].map((i) => "b" + i);
const runChip = (r, ya, yb) => {
  const xs = r.chars.map(r.row === "a" ? cxA : cxB);
  return chip(r.id, r.text, (xs[0] + xs[xs.length - 1]) / 2, r.row === "a" ? ya : yb, H);
};
const RSLOT = [[230, 400], [410, 400], [590, 400], [770, 400], [230, 480], [410, 480], [590, 480], [770, 480]];
C("c04", "Tokenisation: sentences, words and \\w+",
  "Predict the output of re.findall(r\"\\w+\", s) by walking the string; know split() and the sentence-split trap.",
  [
    S("c04-why", "why", "A model needs pieces it can count",
      st(road(false, 1), code("s", "Dr. Rao's NLP-101 course costs $250!", 500, 250),
        label("q", "where exactly do we cut?", 500, 330, { tone: "look", hidden: true })),
      [
        R("The next stop on the road is cutting the text into pieces. A model counts and compares pieces, so it needs them cut the same way every time.", [mark("r1")]),
        R("That sounds easy until you look at real text. Where do the full stops, apostrophes, dashes and dollar signs go? ++Different cutting rules give different pieces++, and the paper asks you to predict them exactly.", [unmark("r1"), appear("q")]),
      ], { source: `${WE} p. 1; ${SP} Section A Q1` }),
    S("c04-build1", "build", "Cutting a paragraph into sentences",
      st(code("p", "Dr. Rao teaches NLP. It is fun!", 500, 90),
        label("rule", "rule: cut after every . ! ? followed by a space", 500, 170, { tone: "muted" }),
        chip("x1", "Dr.", 200, 280, { tone: "trap", hidden: true }), chip("x2", "Rao teaches NLP.", 500, 280, H), chip("x3", "It is fun!", 810, 280, H),
        chip("y1", "Dr. Rao teaches NLP.", 330, 450, { tone: "reason", hidden: true }), chip("y2", "It is fun!", 740, 450, { tone: "reason", hidden: true })),
      [
        R("First we cut a paragraph into sentences. A simple rule: cut after every full stop, ! or ?, when a space follows.", [mark("rule")]),
        R("The rule gives three pieces. !!It cut after \"Dr.\" as well!!, because that full stop marks a short form of Doctor, not the end of a sentence.", [unmark("rule"), appear("x1", "x2", "x3")]),
        R("The right answer has two sentences. ++Short forms like Dr., Mr. and e.g. are the classic trap++, so real sentence cutters keep a list of them.", [appear("y1", "y2")]),
      ], { source: "Notes 01 'Tokenization' tiny example (verified with the regex (?<=[.!?])\\s+)" }),
    S("c04-build2", "build", "Cutting at spaces only",
      st(code("s", "Dr. Rao's NLP-101 course costs $250!", 500, 90),
        code("cmd", "s.split()", 500, 180, { tone: "muted" }),
        ["Dr.", "Rao's", "NLP-101", "course", "costs", "$250!"].map((t, i) =>
          chip("p" + i, t, 140 + (i % 3) * 360, 300 + Math.floor(i / 3) * 90, H)),
        label("glue", "punctuation stays glued on", 500, 500, { tone: "trap", hidden: true })),
      [
        R("Now cut one sentence into words. The simplest way in Python is `s.split()`, which cuts only at spaces.", [mark("cmd")]),
        R("It gives six pieces: `Dr.`, `Rao's`, `NLP-101`, `course`, `costs` and `$250!`.", [unmark("cmd"), appear("p0", "p1", "p2", "p3", "p4", "p5")]),
        R("!!The full stop, the dollar sign and the ! stay glued to the words.!! So `$250!` and `250` would count as different words. We need a smarter cutting rule.", [appear("glue"), mark("p5")]),
      ], { source: `${SP} Section A Q1 (option D is split())` }),
    S("c04-build3", "build", "Walk the string with \\w+",
      st(code("cmd", "re.findall(r\"\\w+\", s)", 500, 36), tapeA(110), tapeB(200),
        RUNS.map((r) => runChip(r, 110, 200)),
        RSLOT.map(([x, y], i) => slot("o" + i, "", x, y, { w: 150 }))),
      [
        R("This command keeps every run of word characters. `\\w` means one letter, digit or underscore; `+` means one or more in a row. A dot · marks a space. Walk left to right.", [mark("cmd")]),
        R("Letters and digits join into a run. ==Every other character cuts the run and is thrown away==: full stop, space, apostrophe, dash.", [unmark("cmd"), ...RUNS.slice(0, 5).map((r) => group(r.chars.map((c) => "a" + c), r.id)), tone("trap", ...CUTS_A)]),
        R("The second line goes the same way. The space, the $ and the ! are cut. ++Digits are word characters++, so 250 survives.", [hide(...CUTS_A), ...RUNS.slice(5).map((r) => group(r.chars.map((c) => "b" + c), r.id)), tone("trap", ...CUTS_B)]),
        R("Out come eight pieces, in order. That is option (B) in the sample paper.", [hide(...CUTS_B), ...RUNS.map((r, i) => fly(r.id, "o" + i))]),
      ], { source: `${SP} Section A Q1 (verified by running it)` }),
    S("c04-name", "name", "Name it: token, tokenisation, regular expression",
      st(code("cmd", "re.findall(r\"\\w+\", s)", 500, 70),
        RUNS.map((r, i) => chip(r.id, r.text, RSLOT[i][0], RSLOT[i][1] - 230)),
        code("pat1", "\\w   letter, digit or _", 260, 400, H), code("pat2", "\\s   space, tab, newline", 740, 400, H),
        code("pat3", "+  one or more   * zero or more", 500, 490, H)),
      [
        R("Each piece is a **token**. Splitting text into tokens is **tokenisation**.", [mark("k0", "k1", "k2", "k3")]),
        R("Cutting a paragraph into sentences is **sentence tokenisation**. Cutting a sentence into words and punctuation is **word tokenisation**.", [unmark("k0", "k1", "k2", "k3")]),
        R("A pattern for finding text, like `\\w+`, is a **regular expression**. `re.findall` returns every match, left to right. `\\s` means any space, and `[^\\w\\s]` means anything else, that is, punctuation.", [appear("pat1", "pat2", "pat3")]),
      ], { source: "Notes 01 regex table; portal Quiz 02 (26 Aug) Q1" }),
    S("c04-watch", "watchout", "Watch out: digits stay, apostrophes cut",
      st(code("a", "NLP-101  →  NLP, 101", 500, 120), label("al", "digits are \\w", 500, 175, { tone: "reason" }),
        code("b", "didn't  →  didn, t", 500, 300, H), label("bl", "the apostrophe cuts", 500, 355, { tone: "trap", hidden: true }),
        label("cl", "expand didn't → did not before tokenising", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Two slips cost marks here. First, people drop the numbers. But digits are word characters, so `101` and `250` stay as tokens.", [mark("a")]),
        R("Second, the apostrophe is not a word character. So `\\w+` turns \"didn't\" into `didn` and `t`. !!The \"not\" is no longer a word.!!", [unmark("a"), appear("b", "bl")]),
        R("That is exactly why the cleaning concept expanded contractions first.", [appear("cl")], "Har non-\\w character ek cut hai, aur woh gayab ho jaata hai."),
      ], { source: "Notes 01 exam tip and traps" }),
    S("c04-check", "check", "Check: findall on the review",
      st(code("cmd", "re.findall(r\"\\w+\", \"I didn't LOVE it!!! #fail\")", 500, 250)),
      [R("Walk the string. Each character that is not a letter, digit or underscore cuts and disappears.")],
      {
        check: {
          prompt: "What does `re.findall(r\"\\w+\", \"I didn't LOVE it!!! #fail\")` return?",
          options: [
            "['I', 'didn', 't', 'LOVE', 'it', 'fail']",
            "['I', \"didn't\", 'LOVE', 'it', 'fail']",
            "['I', 'didn', 't', 'LOVE', 'it', '!!!', '#fail']",
            "['i', 'didn', 't', 'love', 'it', 'fail']",
          ],
          answer: 0,
          why: "Letters join into runs. The apostrophe cuts \"didn't\" into didn and t. The spaces, the three ! marks and the # are not word characters, so they cut and disappear, leaving fail. findall does not change case, so LOVE stays in capitals.",
          wrong: {
            1: "The apostrophe is not a word character, so \"didn't\" cannot stay whole.",
            2: "! and # are not word characters, so they are cut and dropped, never kept as tokens.",
            3: "findall only finds runs; it never lowercases. Lowercasing is a separate cleaning step.",
          },
        },
      }),
    S("c04-exam", "exam", "Exam line: predict the tokens",
      st(code("cmd", "re.findall(r\"\\w+\", s)", 500, 120),
        label("t1", "keep: letters, digits, _", 500, 230, { tone: "reason" }),
        label("t2", "cut and drop: . ' - $ ! space", 500, 300, { tone: "trap" })),
      [
        R("[[Section A Q1: predict re.findall(r\"\\w+\", s) by walking the string; every non-word character cuts and disappears.]] The distractors keep punctuation, keep \"Rao's\" whole, or show the split() output."),
        R("For sentence tokenisation, mention the Dr. trap. For word tokenisation, say why split() is not enough."),
      ], { source: `${SP} Section A Q1` }),
  ]);

// =====================================================================
// c05 · Subwords and BPE
// =====================================================================
const BPE_WORDS = [["h u g", "×10"], ["p u g", "×5"], ["p u n", "×12"], ["b u n", "×4"], ["h u g s", "×5"]];
const bpeWords = (texts) => texts.map((t, i) => [
  code("bw" + i, t, 220, 90 + i * 80), label("bc" + i, BPE_WORDS[i][1], 380, 90 + i * 80, { tone: "muted" }),
]);
const R1 = ["h ug", "p ug", "p u n", "b u n", "h ug s"];
const R2 = ["h ug", "p ug", "p un", "b un", "h ug s"];
const R3 = ["hug", "p ug", "p un", "b un", "hug s"];
C("c05", "Subwords: unknown words and BPE",
  "Explain the OOV problem and run BPE merges: count adjacent pairs weighted by word count, merge the top pair, repeat.",
  [
    S("c05-why", "why", "A word the program has never seen",
      st(label("known", "words seen in training", 250, 80, { tone: "muted" }),
        ["good", "phone", "love", "bad", "pay"].map((w, i) => chip("kw" + i, w, 250, 140 + i * 65)),
        code("new", "gooood", 700, 200, H), code("new2", "RuPay", 700, 330, H),
        chip("unk", "[UNK]", 700, 450, { tone: "trap", hidden: true })),
      [
        R("Our program keeps a fixed list of the whole words it saw in training. Each word on the list gets its own number.", [mark("kw0", "kw1", "kw2", "kw3", "kw4")]),
        R("Then a review says \"gooood\", or a brand new card called \"RuPay\" appears. Neither is on the list.", [unmark("kw0", "kw1", "kw2", "kw3", "kw4"), appear("new", "new2")]),
        R("All such words become one symbol, [UNK], meaning unknown. !!Every unseen word looks the same!!, so the meaning is lost completely.", [appear("unk"), arrow("new2", "unk")]),
      ], { source: "Notes 01 'Subword tokenization'; mid-term Q11" }),
    S("c05-picture", "picture", "Picture sounding out a new shop board",
      st(code("board", "RuPay", 500, 160), chip("ru", "Ru", 400, 320, H), chip("pay", "Pay", 600, 320, H)),
      [
        R("You see the shop board \"RuPay\" for the first time. You do not panic. You read it by sounding out pieces you already know: \"Ru\" and \"Pay\".", [appear("ru", "pay"), arrow("board", "ru"), arrow("board", "pay")]),
        R("++If the list holds frequent pieces of words, not only whole words, any new word can be spelled from known pieces.++ The next scenes build such a list.", [], "Naya shabd? Jaane-pehchaane tukdon se jodo."),
      ], { source: "Glove and ELMO.pdf p. 6 (RuPay example)" }),
    S("c05-build1", "build", "Round 1: count neighbouring pairs",
      st(bpeWords(BPE_WORDS.map((w) => w[0])),
        label("pc0", "u g: 10+5+5 = 20", 740, 90, H), label("pc1", "p u: 5+12 = 17", 740, 150, H),
        label("pc2", "u n: 12+4 = 16", 740, 210, H), label("pc3", "h u: 10+5 = 15", 740, 270, H),
        label("sym", "symbols: b g h n p s u  (7)", 500, 520, { tone: "muted" })),
      [
        R("Training text: hug 10 times, pug 5, pun 12, bun 4, hugs 5. Start by writing every word as single letters. The starting symbol list has 7 letters.", [mark("sym")]),
        R("Count every pair of neighbouring symbols, ++weighted by how often the word occurs++. \"u g\" sits in hug, pug and hugs: 10 + 5 + 5 = 20. It is the most frequent pair.", [unmark("sym"), appear("pc0", "pc1", "pc2", "pc3"), mark("pc0")]),
        R("Merge it: everywhere \"u\" is followed by \"g\", join them into one new symbol \"ug\", and add \"ug\" to the list.", [unmark("pc0"), ...R1.map((t, i) => set("bw" + i, t)), set("sym", "symbols: 7 letters + ug  (8)")]),
      ], { source: "Notes 01 Example 7 (new example; merges verified by script)" }),
    S("c05-build2", "build", "Rounds 2 and 3: merge, rewrite, repeat",
      st(bpeWords(R1),
        label("pc0", "u n: 12+4 = 16", 740, 90), label("pc1", "h ug: 10+5 = 15", 740, 150), label("pc2", "p u: 12", 740, 210),
        label("pd0", "h ug: 10+5 = 15", 740, 300, H), label("pd1", "p un: 12", 740, 360, H),
        label("sym", "symbols: 7 letters + ug  (8)", 500, 520, { tone: "muted" })),
      [
        R("Count again on the new words. Now \"u n\" is top, from pun and bun: 12 + 4 = 16. Merge it into \"un\".", [mark("pc0"), ...R2.map((t, i) => set("bw" + i, t)), set("sym", "symbols: 7 letters + ug, un  (9)")]),
        R("Count again. \"h ug\" is top with 10 + 5 = 15. Merge it into \"hug\".", [unmark("pc0"), dim("pc0", "pc1", "pc2"), appear("pd0", "pd1"), mark("pd0"), ...R3.map((t, i) => set("bw" + i, t)), set("sym", "symbols: 7 letters + ug, un, hug  (10)")]),
        R("After 3 merges the list has 7 + 3 = 10 symbols. ++You choose how many merges to do++, and that number sets the size of the list.", [unmark("pd0")]),
      ], { source: "Notes 01 Example 7" }),
    S("c05-build3", "build", "New words use the merges in order",
      st(label("ml", "merges, in order:  1. u g   2. u n   3. h ug", 500, 70, { tone: "muted" }),
        code("n0", "bug", 220, 200), code("n1", "puns", 220, 310), code("n2", "snug", 220, 420),
        code("o0", "b ug", 700, 200, H), code("o1", "p un s", 700, 310, H), code("o2", "s n ug", 700, 420, H),
        label("nounk", "no [UNK] needed", 500, 530, { tone: "reason", hidden: true })),
      [
        R("Now words never seen in training arrive. Write each as letters, then apply the learned merges ==in the same order==, nothing new.", [mark("ml")]),
        R("\"bug\" becomes b ug. \"puns\" becomes p un s. \"snug\" becomes s n ug: merge 1 makes ug, and then there is no \"u n\" pair left.", [unmark("ml"), appear("o0", "o1", "o2"), arrow("n0", "o0"), arrow("n1", "o1"), arrow("n2", "o2")]),
        R("Whatever cannot merge stays as smaller pieces, down to single letters. Real systems start from all 256 bytes, so every character is known. ++No word ever becomes [UNK].++", [appear("nounk")]),
      ], { source: "Notes 01 'Subword tokenization' (test-time merges); mid-term Q11" }),
    S("c05-name", "name", "Name it: corpus, vocabulary, OOV, subword, BPE",
      st(bpeWords(R3), label("sym", "symbols: 7 letters + ug, un, hug  (10)", 500, 520, { tone: "muted" }),
        chip("unk", "[UNK]", 760, 200, { tone: "trap" })),
      [
        R("The training text is the **corpus**. The list of symbols the model knows is its **vocabulary**. Here the vocabulary has 10 symbols.", [mark("sym")]),
        R("A word not in the vocabulary is an **OOV word**, short for out of vocabulary. Word-level lists turn every OOV word into [UNK].", [unmark("sym"), mark("unk")]),
        R("Pieces smaller than a word are **subword** units. Our recipe, merge the most frequent pair and repeat, is **BPE**, byte-pair encoding.", [unmark("unk")]),
      ], { source: "Notes 01; portal Quiz 02 (26 Aug); mid-term Q11" }),
    S("c05-watch", "watchout", "Watch out: BPE pieces are not grammar",
      st(chip("ug", "ug", 280, 160), label("ugl", "not a real word part", 640, 160, { tone: "trap" }),
        code("t", "same merges, same order, every time", 500, 330, H),
        label("tl", "no new merges at test time", 500, 400, { tone: "reason", hidden: true })),
      [
        R("BPE pieces come from counting, not from grammar. \"ug\" is not a meaningful part of English. !!Do not claim BPE finds real word parts!!; it only finds frequent ones.", [mark("ug")]),
        R("At test time BPE never learns new merges. It replays the training merges in order, so the same word always splits the same way.", [unmark("ug"), appear("t", "tl")]),
      ], { source: "Mid-term Q11 (notes 01 traps)" }),
    S("c05-check", "check", "Check: the round-4 merge",
      st(bpeWords(R3)),
      [R("Count the neighbouring pairs on these words, weighted by the counts beside them.")],
      {
        check: {
          prompt: "After round 3 the words are: hug ×10, p ug ×5, p un ×12, b un ×4, hug s ×5. Which pair does BPE merge in round 4?",
          options: ["p + un", "p + ug", "hug + s", "b + un"],
          answer: 0,
          why: "The pairs are p un (12, from pun), p ug (5), hug s (5) and b un (4). hug alone has no pair. The most frequent is p un with 12, so round 4 makes the symbol pun. bun stays as b un.",
          wrong: {
            1: "p ug appears only in pug, which occurs 5 times. p un occurs 12 times.",
            2: "hug s comes only from hugs, 5 times. p un occurs 12 times.",
            3: "b un comes only from bun, 4 times, the smallest count here.",
          },
        },
      }),
    S("c05-exam", "exam", "Exam line: BPE and unseen words",
      st(label("e1", "1. words as letters, with counts", 500, 120), label("e2", "2. count pairs × word count", 500, 200),
        label("e3", "3. merge the top pair everywhere", 500, 280), label("e4", "4. repeat; vocabulary = base + merges", 500, 360)),
      [
        R("[[Explain how BPE handles an unseen word: it splits it into known subword pieces by replaying the learned merges, so there is no [UNK].]] For a numerical, show the pair counts each round."),
        R("Vocabulary size after k merges is the base symbols plus k. Say clearly that the merges are applied in their learned order."),
      ], { source: "Notes 01 'Exam recipe: BPE'" }),
  ]);

// =====================================================================
// c06 · WordPiece, SentencePiece, vocabulary size
// =====================================================================
C("c06", "WordPiece, SentencePiece and vocabulary size",
  "Recognise WordPiece by ## and SentencePiece by ▁; explain the vocabulary-size trade-off.",
  [
    S("c06-why", "why", "Same idea, different outputs",
      st(code("w", "un ##happi ##ness", 500, 160), code("s", "▁I ▁love ▁N LP", 500, 300), label("q", "which recipe made these?", 500, 420, { tone: "look" })),
      [
        R("BPE is one recipe for subword pieces. Famous models use close cousins of it, and each cousin leaves a clear sign in its output.", [mark("w", "s")]),
        R("The paper shows you a split like these and asks ++which recipe made it++. So you must recognise the signs, and know what each recipe does differently.", [unmark("w", "s")]),
      ], { source: `${SP} Section A Q4` }),
    S("c06-build1", "build", "The ## sign: this piece continues a word",
      st(code("word", "unhappiness", 500, 100),
        chip("p0", "un", 300, 260, H), chip("p1", "##happi", 500, 260, H), chip("p2", "##ness", 720, 260, H),
        label("hl", "## = glued to the piece before", 500, 350, { tone: "reason", hidden: true }),
        label("bl", "used by BERT", 500, 450, { tone: "muted", hidden: true })),
      [
        R("One cousin splits \"unhappiness\" into three pieces: un, ##happi and ##ness.", [appear("p0", "p1", "p2"), arrow("word", "p0"), arrow("word", "p1"), arrow("word", "p2")]),
        R("The two hashes mean ++this piece continues the previous piece++, with no space before it. So the word can be rebuilt exactly.", [appear("hl"), mark("p1", "p2")]),
        R("It builds its list like BPE, merging pieces. But it picks the merge that most improves how well the list explains the training text, not simply the most frequent pair. BERT uses it.", [unmark("p1", "p2"), appear("bl")]),
      ], { source: `${SP} Section A Q4; notes 01` }),
    S("c06-build2", "build", "The ▁ sign: the space is a symbol",
      st(code("raw", "I love NLP", 500, 100),
        chip("q0", "▁I", 230, 260, H), chip("q1", "▁love", 420, 260, H), chip("q2", "▁N", 610, 260, H), chip("q3", "LP", 770, 260, H),
        label("sl", "▁ = a space came before this piece", 500, 350, { tone: "reason", hidden: true }),
        label("jl", "works on raw text, even with no spaces", 500, 450, { tone: "muted", hidden: true })),
      [
        R("Another cousin reads the raw text as one long stream. It treats the space as an ordinary symbol, written ▁.", [appear("q0", "q1", "q2", "q3")]),
        R("So \"I love NLP\" becomes ▁I ▁love ▁N LP. ▁ means a space came before this piece. Join the pieces and turn ▁ back into spaces, and you get the text back exactly.", [appear("sl"), mark("q0", "q2")]),
        R("It needs no first step that splits on spaces. ++That suits languages written without spaces++, like Japanese. It can train with BPE or another method.", [unmark("q0", "q2"), appear("jl")]),
      ], { source: "Notes 01 'Subword tokenization' (SentencePiece)" }),
    S("c06-build3", "build", "How big should the list be?",
      tb("vocab", { hidden: ["pieces per word:large", "sequence length:large", "training per piece:large", "table size:large"] }),
      [
        R("The number of merges sets the list size. Few merges give a small list of short, common pieces. Each word then needs many pieces, so ++sentences become longer sequences++ and cost more computing.", [mark("sequence length:small")]),
        R("Many merges give a large list with whole words. Sequences get shorter. But many entries are rare, so each is learned from few examples, and the tables that store every entry grow bigger.", [unmark("sequence length:small"), appear("pieces per word:large", "sequence length:large", "training per piece:large", "table size:large")]),
      ], { source: "Mid-term Q14; portal Quiz 02 (26 Aug) Q3" }),
    S("c06-name", "name", "Name it: WordPiece and SentencePiece",
      st(code("w", "un ##happi ##ness", 300, 160), code("s", "▁I ▁love ▁N LP", 700, 160),
        label("wl", "WordPiece (BERT)", 300, 230, H), label("sl", "SentencePiece", 700, 230, H),
        label("bl", "BPE: merge the top pair", 500, 380, { tone: "muted" })),
      [
        R("The recipe with ## for continuing pieces is **WordPiece**. BERT uses it.", [appear("wl"), mark("w")]),
        R("The recipe that treats the space as the symbol ▁ and works on raw text is **SentencePiece**.", [unmark("w"), appear("sl"), mark("s")]),
        R("All three are subword methods. Each one solves the OOV problem the same way: a new word splits into known pieces.", [unmark("s")], "## matlab WordPiece, ▁ matlab SentencePiece."),
      ], { source: `${SP} Section A Q4` }),
    S("c06-check", "check", "Check: which tokenizer?",
      st(code("w", "[un, ##happi, ##ness]", 500, 250)),
      [R("Look at the sign on the second and third pieces.")],
      {
        check: {
          prompt: "A tokenizer splits \"unhappiness\" into [un, ##happi, ##ness]. This output is most consistent with:",
          options: [
            "WordPiece, where ## marks a piece that continues the previous one",
            "Character-level splitting, one letter per piece",
            "Splitting only at spaces",
            "Cutting a paragraph into sentences",
          ],
          answer: 0,
          why: "The ## sign is WordPiece's mark for a piece that continues the one before it, with no space in between. The pieces are bigger than single letters, smaller than the word, and the text has no spaces or sentence breaks to cut at.",
          wrong: {
            1: "Character-level splitting gives single letters like u, n, h. Here the pieces have several letters.",
            2: "Splitting at spaces would keep \"unhappiness\" whole, because it has no spaces.",
            3: "This is one word, not a paragraph; sentence cutting would not touch it.",
          },
        },
      }),
    S("c06-exam", "exam", "Exam line: help with \"gooood\"",
      st(code("g", "gooood", 300, 220), chip("g1", "go", 560, 220), chip("g2", "oo", 680, 220), chip("g3", "od", 800, 220)),
      [
        R("[[Section B Q1 asks how BPE or WordPiece helps with misspellings like \"gooood\": it splits into known pieces, for example go + oo + od, instead of one [UNK].]]"),
        R("So the model still sees pieces it has learned. If asked about the number of merges, give the trade-off: !!a small vocabulary means longer sequences, not shorter!!; a large one has rare rows."),
      ], { source: `${SP} Section B Q1; notes 01 exam tip` }),
  ]);

// =====================================================================
// c07 · Stemming, lemmatisation, stop words
// =====================================================================
const stemRows = [["studies", "studi"], ["happiness", "happi"], ["running", "run"], ["university", "univers"], ["universe", "univers"]];
const lemRows = [["studies", "study"], ["better (adjective)", "good"], ["was", "be"]];
C("c07", "Stemming, lemmatisation and stop words",
  "Compare stemming and lemmatisation with examples; give two risks of aggressive stop-word removal and stemming.",
  [
    S("c07-why", "why", "Many forms, one meaning",
      st(chip("f0", "play", 260, 130), chip("f1", "plays", 500, 130), chip("f2", "playing", 740, 130),
        label("fl", "counted as three different words", 500, 210, { tone: "trap" }),
        chip("c0", "the", 260, 380, H), chip("c1", "is", 500, 380, H), chip("c2", "a", 740, 380, H),
        label("cl", "in almost every sentence", 500, 460, { tone: "muted", hidden: true })),
      [
        R("The next stop on the road trims words. A model would count \"play\", \"plays\" and \"playing\" as three unrelated words, though they share one meaning. It learns three things where one would do."),
        R("And words like \"the\", \"is\" and \"a\" appear in almost every sentence. ++They fill the list without telling sentences apart.++ Both problems make the list longer than it needs to be.", [appear("c0", "c1", "c2", "cl")]),
      ], { source: `${WE} p. 1 (preprocessing 2)` }),
    S("c07-picture", "picture", "Picture scissors and a dictionary",
      st(box("sc", "scissors: cut at a fixed place", 280, 250, { w: 420 }),
        box("dc", "dictionary: look up the root", 720, 250, { w: 400, hidden: true })),
      [
        R("Two ways to trim a word. Scissors cut it at a fixed place, fast, without reading it.", [mark("sc")]),
        R("A dictionary looks the word up and tells you its true root. ++Slower, but always a real word.++ Keep this picture in mind for the next two scenes.", [unmark("sc"), appear("dc")]),
      ], { source: "Notes 01 analogy" }),
    S("c07-build1", "build", "The scissors: chop the ending by rule",
      st(stemRows.map(([a], i) => code("s" + i, a, 260, 90 + i * 95)),
        stemRows.map(([, b], i) => code("t" + i, b, 720, 90 + i * 95, H))),
      [
        R("The scissors follow fixed rules, like \"-ies → -i\" and \"drop -ness\". \"studies\" becomes studi, and \"happiness\" becomes happi. Neither is a real word.", [appear("t0", "t1"), arrow("s0", "t0"), arrow("s1", "t1")]),
        R("\"running\" becomes run, which happens to be a real word.", [appear("t2"), arrow("s2", "t2")]),
        R("But !!\"university\" and \"universe\" both become univers!!. Two different meanings are now one word. ++The rules never check meaning.++", [appear("t3", "t4"), arrow("s3", "t3"), arrow("s4", "t4"), mark("t3", "t4")]),
      ], { source: "Notes 01 'Stemming and Lemmatization' (Porter outputs)" }),
    S("c07-build2", "build", "The dictionary: find the real root",
      st(lemRows.map(([a], i) => code("s" + i, a, 280, 130 + i * 130)),
        lemRows.map(([, b], i) => code("t" + i, b, 740, 130 + i * 130, H))),
      [
        R("The dictionary way looks each word up. \"studies\" becomes study, a real word.", [appear("t0"), arrow("s0", "t0")]),
        R("It also uses the word's role in the sentence. \"better\" used as an adjective becomes good, and \"was\" becomes be. Scissors could never find these, because the letters change completely.", [appear("t1", "t2"), arrow("s1", "t1"), arrow("s2", "t2")]),
        R("++Always a real dictionary word++, but slower, and it needs a dictionary and the word's role.", [mark("t0", "t1", "t2")]),
      ], { source: "Notes 01 comparison table" }),
    S("c07-build3", "build", "Drop the very common words",
      st(code("s", "He is a good boy", 500, 100),
        ["he", "is", "a", "good", "boy"].map((w, i) => chip("w" + i, w, 180 + i * 160, 250, H)),
        code("out", "good boy", 500, 420, H)),
      [
        R("Our instructor's sentence: \"He is a good boy\". First lowercase it and cut it into words.", [appear("w0", "w1", "w2", "w3", "w4")]),
        R("\"he\", \"is\" and \"a\" appear in nearly every sentence. For many tasks they carry little meaning, so we remove them.", [tone("trap", "w0", "w1", "w2"), dim("w0", "w1", "w2")]),
        R("What is left is \"good boy\". ++The list is shorter, and the words that remain tell sentences apart.++", [appear("out"), mark("out")]),
      ], { source: `${WE} p. 2 (her BoW example)` }),
    S("c07-name", "name", "Name it: stem, lemma, stop words",
      st(code("a", "studies", 500, 80), code("st", "studi", 260, 230), code("le", "study", 740, 230),
        chip("sw", "the · is · a · and", 500, 450, H)),
      [
        R("Chopping endings by rule is **stemming**, and its output is a **stem**, which may not be a real word. A well-known rule set is the Porter stemmer.", [mark("st")]),
        R("Finding the dictionary root, using the word's role, is **lemmatisation**. Its output is a **lemma**, always a real word.", [unmark("st"), mark("le")]),
        R("Very common words removed before modelling are **stop words**.", [unmark("le"), appear("sw")], "Stemming kaat-ta hai, lemmatisation dictionary se poochta hai."),
      ], { source: "Notes 01 comparison table" }),
    S("c07-watch", "watchout", "Watch out: never drop \"not\"",
      st(code("a", "the food was not good", 500, 110),
        code("b", "food good", 500, 260, H), label("bl", "\"not\" was on the stop-word list", 500, 320, { tone: "trap", hidden: true }),
        label("r1", "risk 1: negations deleted → label flips", 500, 430, { tone: "trap", hidden: true }),
        label("r2", "risk 2: stems merge words or make non-words", 500, 500, { tone: "trap", hidden: true })),
      [
        R("Standard stop-word lists contain \"not\", \"no\" and \"never\". Remove them from \"the food was not good\" and you get \"food good\". !!An angry review now looks happy.!!", [appear("b", "bl"), arrow("a", "b")]),
        R("These are the two risks Section B Q1 asks for. Deleting negations flips the label. Aggressive stemming merges different words or makes non-words, so information is lost. ++For sentiment, keep negations and prefer lemmas.++", [appear("r1", "r2")]),
      ], { source: `${SP} Section B Q1; notes 01 exam tip` }),
    S("c07-check", "check", "Check: stem or lemma?",
      st(code("a", "studies", 500, 250)),
      [R("One output is chopped by rule; the other is the dictionary root.")],
      {
        check: {
          prompt: "Which pair shows stemming and lemmatisation of \"studies\" correctly?",
          options: [
            "stem: studi · lemma: study",
            "stem: study · lemma: studi",
            "stem: studies · lemma: studies",
            "stem: stud · lemma: student",
          ],
          answer: 0,
          why: "Stemming chops the ending by a fixed rule, so \"studies\" loses -es and becomes studi, which is not a real word. Lemmatisation looks up the dictionary root and gives study, a real word with the same meaning.",
          wrong: {
            1: "This is the wrong way round: the rule-based chop gives the non-word studi; the dictionary gives study.",
            2: "Both methods change \"studies\"; neither leaves it untouched.",
            3: "\"student\" is a different word, not the root of studies, and no common rule chops to stud.",
          },
        },
      }),
    S("c07-exam", "exam", "Exam line: compare, then give the risks",
      st(label("h1", "stemming", 300, 100, { tone: "muted" }), label("h2", "lemmatisation", 700, 100, { tone: "muted" }),
        label("a1", "rule-based chop", 300, 170), label("a2", "dictionary + role", 700, 170),
        label("b1", "may be a non-word", 300, 240), label("b2", "always a real word", 700, 240),
        label("c1", "fast", 300, 310), label("c2", "slower", 700, 310)),
      [
        R("[[Compare stemming and lemmatisation in a table: how, output, examples, speed.]] Use studies → studi versus study, and better → good."),
        R("[[Two risks of aggressive stop-word removal and stemming: negations like \"not\" are deleted, and stemming merges words or makes non-words.]] Name the Porter stemmer if you can."),
      ], { source: `${SP} Section B Q1` }),
  ]);

// =====================================================================
// c08 · Bag of Words
// =====================================================================
const BOW_S = [["He is a good boy", "good boy"], ["She is a good girl", "good girl"], ["Boy and girl are good", "boy girl good"]];
C("c08", "Bag of Words",
  "Build the BoW table for given sentences and list its disadvantages: sparse, no word order, OOV, no meaning.",
  [
    S("c08-why", "why", "A model wants a row of numbers",
      st(road(false, 3), code("a", "good boy", 300, 260), code("b", "boy girl good", 700, 260),
        label("q", "different lengths → same-size rows of numbers?", 500, 380, { tone: "look", hidden: true })),
      [
        R("We have cleaned, cut and trimmed. The next stop is turning words into numbers. A learning program needs every sentence as a row of numbers, and ++every row must have the same length++.", [mark("r3")]),
        R("But sentences have different lengths. How do two words and three words become rows of the same size?", [unmark("r3"), appear("q")]),
      ], { source: `${WE} pp. 1–2` }),
    S("c08-build1", "build", "Clean the three sentences, list the words",
      st(BOW_S.map(([a], i) => code("s" + i, a, 300, 90 + i * 100)),
        label("vh", "word list", 800, 60, { tone: "muted", hidden: true }),
        ["good (3)", "boy (2)", "girl (2)"].map((t, i) => chip("v" + i, t, 800, 120 + i * 75, H))),
      [
        R("Our instructor's three sentences, all labelled happy. Lowercase them and drop the very common words.", [...BOW_S.map(([, b], i) => set("s" + i, b))]),
        R("Now collect every different word that appears, and count how often each appears overall. \"good\" appears 3 times, \"boy\" 2, \"girl\" 2.", [appear("vh", "v0", "v1", "v2")]),
        R("Sort the list by count. ++This list fixes the columns++: every sentence will get one number per word on it, so every row has length 3.", [mark("v0", "v1", "v2")]),
      ], { source: `${WE} p. 2` }),
    S("c08-build2", "build", "One word, one slot",
      st(label("h", "columns:  good   boy   girl", 500, 60, { tone: "muted" }),
        code("o0", "good = [1 0 0]", 300, 160), code("o1", "boy  = [0 1 0]", 300, 240, H), code("o2", "girl = [0 0 1]", 300, 320, H),
        code("sum", "good boy = [1 1 0]", 720, 240, H), label("sl", "add the rows of its words", 720, 310, { tone: "reason", hidden: true })),
      [
        R("Give each word its own row: a 1 in its own column and 0 everywhere else. \"good\" is [1 0 0].", [mark("o0")]),
        R("\"boy\" is [0 1 0] and \"girl\" is [0 0 1]. Each word now has its own slot.", [unmark("o0"), appear("o1", "o2")]),
        R("A sentence is just its words added up. \"good boy\" = [1 0 0] + [0 1 0] = [1 1 0]. ++Every sentence becomes a row of length 3++, however long it is.", [appear("sum", "sl")]),
      ], { source: `${WE} pp. 1–2 (one-hot, then BoW)` }),
    S("c08-build3", "build", "Fill the table, cell by cell",
      tb("bow", { hidden: ["S1:good", "S1:boy", "S1:girl", "S2:good", "S2:boy", "S2:girl", "S3:good", "S3:boy", "S3:girl"] }),
      [
        R("Row S1 is \"good boy\": good 1, boy 1, girl 0.", [appear("S1:good", "S1:boy", "S1:girl"), trace("S1:good", "S1:boy", "S1:girl")]),
        R("Row S2 is \"good girl\": 1, 0, 1. Row S3 is \"boy girl good\": all three words, so 1, 1, 1. ++Order inside the sentence did not matter++: we only counted.", [appear("S2:good", "S2:boy", "S2:girl"), trace("S2:good", "S2:boy", "S2:girl"), appear("S3:good", "S3:boy", "S3:girl"), trace("S3:good", "S3:boy", "S3:girl")]),
        R("If a word appeared twice, its cell would hold 2. A second version writes only 1 for present and 0 for absent.", [mark("S3:good")]),
      ], { source: `${WE} p. 2 (her table)` }),
    S("c08-name", "name", "Name it: vector, one-hot, Bag of Words",
      tb("bow"),
      [
        R("A row of numbers like [1 1 0] is a **vector**. A vector with a single 1 for one word is a **one-hot vector**.", [mark("S1:good", "S1:boy", "S1:girl")]),
        R("A sentence vector that counts each vocabulary word is a **Bag of Words**, or BoW: the words are thrown into a bag, and only counts survive. The 1-or-0 version is **binary BoW**.", [unmark("S1:good", "S1:boy", "S1:girl")]),
        R("With a real vocabulary of 50,000 words, almost every cell is 0. Such a mostly-zero vector is **sparse**.", [], "Bag mein daalo, ginti karo: order gaya."),
      ], { source: `${WE} pp. 1–3` }),
    S("c08-watch", "watchout", "Watch out: what the bag throws away",
      st(label("h", "vocabulary:  the  food  is  not  good", 500, 60, { tone: "muted" }),
        code("a", "The food is good      → [1 1 1 0 1]", 500, 150), code("b", "The food is not good  → [1 1 1 1 1]", 500, 230),
        label("ab", "opposite meanings, only one slot differs", 500, 295, { tone: "trap" }),
        label("o", "new word \"school\" at test time → ignored (OOV)", 500, 400, { tone: "trap", hidden: true }),
        label("m", "sparse → overfitting · no meaning captured", 500, 480, { tone: "trap", hidden: true })),
      [
        R("Our instructor lists the disadvantages. Look at these two sentences. !!They mean opposite things, yet their vectors differ in one slot.!! BoW keeps no order, so it cannot see which word \"not\" belongs to.", [mark("ab")]),
        R("A new word at test time, like \"school\", has no column, so it is ignored. And sparse vectors with thousands of columns invite overfitting: learning the training rows by heart. BoW also captures no meaning.", [unmark("ab"), appear("o", "m")]),
      ], { source: `${WE} pp. 2–3 (her disadvantages and the food example)` }),
    S("c08-check", "check", "Check: a new sentence",
      st(label("h", "columns:  good   boy   girl", 500, 160, { tone: "muted" }), code("s", "girl girl good", 500, 260)),
      [R("Count each column's word in the sentence, in the column order shown.")],
      {
        check: {
          prompt: "Using the columns [good, boy, girl], what is the BoW vector of \"girl girl good\"?",
          options: ["[1, 0, 2]", "[1, 0, 1]", "[2, 0, 1]", "[0, 1, 2]"],
          answer: 0,
          why: "Count each column word: good appears once, boy not at all, girl twice. So the counting vector is [1, 0, 2]. [1, 0, 1] would be the binary BoW, which only records present or absent. The order of the words in the sentence does not matter.",
          wrong: {
            1: "That is binary BoW. The plain BoW counts, so girl gets 2.",
            2: "The columns are good, boy, girl in that order. girl appears twice, not good.",
            3: "boy does not appear, so its slot must be 0.",
          },
        },
      }),
    S("c08-exam", "exam", "Exam line: BoW table and its limits",
      st(label("x", "S1 [1 1 0] · S2 [1 0 1] · S3 [1 1 1]", 500, 200),
        label("y", "sparse · no order · OOV · no meaning", 500, 320, { tone: "trap" })),
      [
        R("[[Build the BoW table from the cleaned sentences, then list the disadvantages: sparse, word order lost, OOV words ignored, no meaning.]] Advantages: simple, and every sentence gets a fixed size."),
        R("Use the \"food is good\" versus \"food is not good\" pair to show the order problem."),
      ], { source: `${WE} pp. 2–3` }),
  ]);

// =====================================================================
// c09 · TF-IDF
// =====================================================================
C("c09", "TF-IDF",
  "Compute TF, IDF and TF-IDF in tables using the formulas the question gives; a word in every document gets 0.",
  [
    S("c09-why", "why", "Every word counts the same in the bag",
      tb("bow"),
      [
        R("Look at the BoW table again. \"good\" appears in every sentence, and its column is 1, 1, 1.", [mark("S1:good", "S2:good", "S3:good")]),
        R("A word that appears everywhere ++cannot help tell the sentences apart++. Yet BoW gives it the same weight as \"boy\" and \"girl\". We want a score that rewards words that are frequent here but rare elsewhere.", [unmark("S1:good", "S2:good", "S3:good"), mark("S1:boy", "S2:girl")]),
      ], { source: `${WE} p. 4` }),
    S("c09-picture", "picture", "Picture guessing who is speaking",
      st(chip("y", "\"yaar\"", 280, 220), label("yl", "everyone says it: no clue", 280, 300, { tone: "muted" }),
        chip("c", "\"technically speaking\"", 720, 220, H), label("cl", "one friend's phrase: a strong clue", 720, 300, { tone: "reason", hidden: true })),
      [
        R("Your friends send voice notes. Everyone says \"yaar\" all the time, so hearing it tells you nothing about who is speaking.", [mark("y")]),
        R("Only one friend keeps saying \"technically speaking\". ++A phrase that is common in one note but rare across all notes is the real clue.++", [unmark("y"), appear("c", "cl")], "Jo sab bolte hain, woh kuch nahi batata."),
      ], { source: "Notes 01 (TF-IDF plain meaning)" }),
    S("c09-build1", "build", "Part 1: how often, inside this sentence",
      tb("tf", { hidden: ["good:S1", "good:S2", "good:S3", "boy:S1", "boy:S2", "boy:S3", "girl:S1", "girl:S2", "girl:S3"], reason: "count in the sentence ÷ words in the sentence" }),
      [
        R("First, how often each word appears in a sentence, as a share. Divide its count by the number of words. S1 is \"good boy\", two words: good gets 1/2.", [appear("good:S1"), mark("good:S1")]),
        R("The rest of the good row: S2 has 2 words, so 1/2. S3 has 3 words, so 1/3.", [unmark("good:S1"), appear("good:S2", "good:S3"), trace("good:S1", "good:S2", "good:S3")]),
        R("The same for boy and girl. ++A missing word gets 0.++", [appear("boy:S1", "boy:S2", "boy:S3", "girl:S1", "girl:S2", "girl:S3"), trace("boy:S1", "boy:S2", "boy:S3", "girl:S1", "girl:S2", "girl:S3")]),
      ], { source: `${WE} p. 4 (her TF table)` }),
    S("c09-build2", "build", "Part 2: how rare, across all sentences",
      tb("idf", { hidden: ["good:in", "good:ratio", "good:ln", "boy:in", "boy:ratio", "boy:ln", "girl:in", "girl:ratio", "girl:ln"], reason: "N = 3 sentences" }),
      [
        R("Now rareness. Count the sentences that contain each word: good is in all 3, boy in 2, girl in 2.", [appear("good:in", "boy:in", "girl:in"), trace("good:in", "boy:in", "girl:in")]),
        R("Divide the number of sentences, N = 3, by that count. good: 3 ÷ 3 = 1. boy and girl: 3 ÷ 2 = 1.5. Rarer words get bigger ratios.", [appear("good:ratio", "boy:ratio", "girl:ratio")]),
        R("Take the natural log, the ln key on a calculator. ln 1 = 0, and ln 1.5 ≈ 0.405. ++A word in every sentence gets 0 rareness.++", [appear("good:ln", "boy:ln", "girl:ln"), mark("good:ln")]),
      ], { source: `${WE} p. 4 (her IDF column, logₑ)` }),
    S("c09-build3", "build", "Part 3: multiply the two",
      tb("tfidf", { hidden: ["Sent 1:good", "Sent 1:boy", "Sent 1:girl", "Sent 2:good", "Sent 2:boy", "Sent 2:girl", "Sent 3:good", "Sent 3:boy", "Sent 3:girl"], reason: "weight = share × rareness" }),
      [
        R("Each weight is the share from part 1 times the rareness from part 2. The good column is 0 everywhere, because its rareness is 0.", [appear("Sent 1:good", "Sent 2:good", "Sent 3:good"), mark("Sent 1:good", "Sent 2:good", "Sent 3:good")]),
        R("Sentence 1, boy: ½ × 0.405 ≈ 0.203. Sentence 2, girl: the same, 0.203. Missing words stay 0.", [unmark("Sent 1:good", "Sent 2:good", "Sent 3:good"), appear("Sent 1:boy", "Sent 1:girl", "Sent 2:boy", "Sent 2:girl")]),
        R("Sentence 3 has three words, so boy and girl get ⅓ × 0.405 ≈ 0.135 each. ++The common word fell to 0, and the telling words kept a weight.++", [appear("Sent 3:boy", "Sent 3:girl"), trace("Sent 3:boy", "Sent 3:girl")]),
      ], { source: `${WE} p. 4 (her final table; decimals verified by script)` }),
    S("c09-name", "name", "Name it: TF, IDF, TF-IDF",
      st(code("f1", "TF(w, d)  = count of w in d ÷ words in d", 500, 120, H),
        code("f2", "IDF(w)    = ln( N ÷ df(w) )", 500, 220, H),
        code("f3", "TF-IDF    = TF × IDF", 500, 320, H),
        label("n", "N = number of sentences (documents)", 500, 420, { tone: "muted" })),
      [
        R("The share in part 1 is **TF**, term frequency. A term is just a word here, and d is one document, which for us is a sentence.", [appear("f1"), mark("f1")]),
        R("The count of documents that contain the word is its **document frequency**, df. The rareness in part 2 is **IDF**, inverse document frequency.", [unmark("f1"), appear("f2"), mark("f2")]),
        R("Their product is **TF-IDF**, written exactly as on screen in our instructor's notes.", [unmark("f2"), appear("f3"), mark("f3")]),
      ], { source: `${WE} p. 4 (her formulas)` }),
    S("c09-watch", "watchout", "Watch out: the question picks the formula",
      st(code("q", "count 3 · N = 64 · df = 4", 500, 80),
        code("a1", "TF = 3   (raw count)", 500, 170, H), code("a2", "IDF = log₂(64 ÷ 4) = log₂ 16 = 4", 500, 250, H),
        code("a3", "TF-IDF = 3 × 4 = 12", 500, 330, H),
        code("sm", "smooth IDF = ln((N + 1) ÷ (df + 1)) + 1", 500, 450, H),
        label("sml", "UPI in 40 of 55: ln(56/41) + 1 ≈ 1.31", 500, 520, { tone: "muted", hidden: true })),
      [
        R("!!Different sources use different TF and log rules.!! Sample paper Q2 takes TF as the raw count and IDF with log base 2.", [appear("a1", "a2")]),
        R("So a word appearing 3 times, in 4 of 64 documents, scores 3 × 4 = 12. With our instructor's formulas you would get a different number. ++Always use the formula the question states.++", [appear("a3")]),
        R("A third version, smooth IDF, adds 1 inside and outside the log. A very common word then keeps a weight near 1 instead of 0.", [appear("sm", "sml")]),
      ], { source: `${SP} Section A Q2; portal Quiz 02 (26 Aug) Q2` }),
    S("c09-check", "check", "Check: a four-document corpus",
      st(code("d1", "D1: cheap loan offer", 500, 140), code("d2", "D2: loan approved", 500, 210),
        code("d3", "D3: cheap offer offer", 500, 280), code("d4", "D4: meeting today", 500, 350),
        label("r", "TF = raw count · IDF = log₂(N / df)", 500, 450, { tone: "muted" })),
      [R("Find N, then df for \"offer\", then multiply by its count in D3.")],
      {
        check: {
          prompt: "With TF = raw count and IDF = log₂(N / df), what is the TF-IDF of \"offer\" in D3?",
          options: ["2", "1", "4", "0.5"],
          answer: 0,
          why: "N = 4 documents. \"offer\" is in D1 and D3, so df = 2 and IDF = log₂(4 ÷ 2) = log₂ 2 = 1. In D3 it appears twice, so TF = 2 and TF-IDF = 2 × 1 = 2.",
          wrong: {
            1: "1 is the IDF alone. TF is the raw count, 2 in D3, so multiply: 2 × 1 = 2.",
            2: "4 is N. IDF uses N ÷ df = 4 ÷ 2 = 2, and log₂ 2 = 1.",
            3: "0.5 would come from dividing the count by something. Here TF is the raw count, 2.",
          },
        },
      }),
    S("c09-exam", "exam", "Exam line: four steps for TF-IDF",
      st(label("e1", "1. write the formulas the question gives", 500, 120), label("e2", "2. TF table: word × document", 500, 200),
        label("e3", "3. df, then IDF per word", 500, 280), label("e4", "4. multiply; in every document → 0", 500, 360)),
      [
        R("[[TF-IDF: write the question's formulas, make the TF table, find df and IDF for each word, then multiply. A word in every document gets 0.]]"),
        R("Advantages: word importance is captured, with a fixed size. Disadvantages: still sparse, still OOV, and still no word order or meaning. That last gap leads to the next concept."),
      ], { source: `${WE} p. 4` }),
  ]);

// =====================================================================
// c10 · N-grams as features
// =====================================================================
const NG_HID = ["S1:food good", "S1:food not", "S1:not good", "S2:food good", "S2:food not", "S2:not good", "col:food good", "col:food not", "col:not good"];
C("c10", "N-grams as features",
  "Add n-grams as extra columns to keep local word order; a sentence of N tokens has N − n + 1 n-grams.",
  [
    S("c10-why", "why", "One slot apart, opposite meanings",
      st(label("h", "columns:  food   not   good", 500, 80, { tone: "muted" }),
        code("a", "S1  food good      → [1 0 1]", 500, 190), code("b", "S2  food not good  → [1 1 1]", 500, 280),
        label("l", "the fact that \"not\" sits before \"good\" is lost", 500, 390, { tone: "trap", hidden: true })),
      [
        R("Our instructor's next example: \"The food is good\" and \"The food is not good\", cleaned to S1 and S2, with \"not\" kept. Count single words and the two rows differ only in the \"not\" column.", [mark("a", "b")]),
        R("The vectors do not record that \"not\" comes right before \"good\". !!That neighbour fact is the whole meaning.!! We need columns that remember neighbours.", [unmark("a", "b"), appear("l")]),
      ], { source: `${WE} p. 3` }),
    S("c10-build1", "build", "Slide a window of two",
      st(chip("w0", "food", 300, 120), chip("w1", "not", 500, 120), chip("w2", "good", 700, 120),
        chip("g0", "food not", 380, 280, H), chip("g1", "not good", 640, 280, H),
        chip("h0", "food", 330, 450), chip("h1", "good", 520, 450), chip("hg", "food good", 760, 450, H)),
      [
        R("Slide a window two words wide along S2. First it covers \"food not\".", [mark("w0", "w1"), appear("g0")]),
        R("Move one step right: \"not good\". Two pairs from three words. ++The pair \"not good\" carries the negation.++", [unmark("w0", "w1"), mark("w1", "w2"), appear("g1")]),
        R("S1, \"food good\", has only one pair: \"food good\".", [unmark("w1", "w2"), appear("hg")]),
      ], { source: `${WE} p. 3` }),
    S("c10-build2", "build", "Add the pairs as new columns",
      tb("ngram", { hidden: NG_HID }),
      [
        R("Keep the three single-word columns. Then add one column for each pair seen: food good, food not, not good.", [appear("col:food good", "col:food not", "col:not good")]),
        R("S1 has \"food good\" only. S2 has \"food not\" and \"not good\". ++Now the two rows differ in three columns, not one.++", [appear(...NG_HID.filter((h) => !h.startsWith("col:"))), trace("S1:food good", "S2:food not", "S2:not good")]),
      ], { source: `${WE} p. 3 (her six-column table)` }),
    S("c10-name", "name", "Name it: n-gram, unigram, bigram, trigram",
      st(code("s", "the food is not good", 500, 80),
        label("u", "1 word at a time", 230, 190), label("b", "2 in a row", 230, 280), label("t", "3 in a row", 230, 370),
        code("ng", "ngram_range=(1,2)", 640, 480, H)),
      [
        R("A run of n neighbouring tokens is an **n-gram**. One token is a **unigram**, two is a **bigram**, three is a **trigram**.", [mark("u", "b", "t")]),
        R("A sentence of N tokens has N − n + 1 n-grams of size n. This 5-token sentence has 4 bigrams and 3 trigrams.", [unmark("u", "b", "t"), mark("s")]),
        R("In scikit-learn, `ngram_range=(1,1)` means unigrams only. `(1,2)` adds bigrams, `(1,3)` goes up to trigrams, and `(2,3)` means bigrams and trigrams only.", [unmark("s"), appear("ng")]),
      ], { source: `${WE} p. 3 (her ngram_range list)` }),
    S("c10-watch", "watchout", "Watch out: more columns, more zeros",
      st(label("a", "10,000 words → up to 10,000² possible bigram columns", 500, 150, { tone: "trap" }),
        label("b", "most of them 0 in any sentence: even sparser", 500, 250, { tone: "trap", hidden: true }),
        label("c", "still no meaning: good ≠ excellent", 500, 350, { tone: "trap", hidden: true })),
      [
        R("N-grams keep a little local order, but the number of possible columns explodes. !!With a vocabulary of 10,000 words there are up to 10,000 × 10,000 possible bigrams.!!", [mark("a")]),
        R("Almost all of them are 0 in any one sentence, so vectors get even sparser. And \"good\" and \"excellent\" are still unrelated columns. ++Capturing meaning needs the dense vectors of block 02.++", [unmark("a"), appear("b", "c")], "N-gram order thoda bachata hai, par zero aur badhte hain."),
      ], { source: "Notes 01; block 02 notes 'Big picture'" }),
    S("c10-check", "check", "Check: ngram_range",
      st(code("ng", "ngram_range=(2,3)", 500, 250)),
      [R("The first number is the smallest n-gram size, the second the largest.")],
      {
        check: {
          prompt: "In scikit-learn, what does `ngram_range=(2,3)` give?",
          options: ["Bigrams and trigrams only", "Unigrams, bigrams and trigrams", "Two unigrams and three bigrams", "Bigrams only"],
          answer: 0,
          why: "The pair gives the smallest and largest n. (2,3) means every n from 2 to 3: bigrams and trigrams. Single words are not included, because the range starts at 2. To include them you would write (1,3).",
          wrong: {
            1: "That is (1,3). The range (2,3) starts at 2, so unigrams are left out.",
            2: "The numbers are sizes of n-grams, not how many of each.",
            3: "Bigrams only would be (2,2). The range goes up to 3, so trigrams are included.",
          },
        },
      }),
    S("c10-exam", "exam", "Exam line: why n-grams",
      st(label("x", "food good · food not · not good", 500, 220)),
      [
        R("[[Explain that n-grams add neighbouring-word columns, so \"not good\" becomes a feature and some word order is kept; give the ngram_range meanings.]]"),
        R("Then state the cost: many more columns, sparser vectors, and still no meaning. Count with N − n + 1 if asked how many n-grams a sentence has."),
      ], { source: `${WE} p. 3` }),
  ]);

// =====================================================================
// c11 · Bigram language model: MLE and add-one
// =====================================================================
const CORP = ["<s> I like NLP </s>", "<s> I like AI </s>", "<s> students like NLP </s>"];
C("c11", "Bigram language model: MLE and add-one smoothing",
  "Compute bigram probabilities with MLE and add-one smoothing from a count table, multiply them, and explain why smoothing is needed.",
  [
    S("c11-why", "why", "How likely is a whole sentence?",
      st(code("a", "I like NLP", 300, 120), label("al", "likely", 300, 180, { tone: "reason" }),
        code("b", "NLP like I", 700, 120), label("bl", "unlikely", 700, 180, { tone: "trap" }),
        code("p", "P(like | I)", 500, 330, H), label("pl", "chance of \"like\", given the word before was \"I\"", 500, 400, { tone: "look", hidden: true })),
      [
        R("Autocomplete and translation must judge how likely a sentence is. \"I like NLP\" is likely; \"NLP like I\" is not. We want a number for this: a chance, or probability, between 0 and 1."),
        R("Here is the idea. Build the sentence word by word, and ask each time: given the word before, how likely is this next word?", [appear("p")]),
        R("We write that chance as P(like | I). Read the bar as \"given\": ==the chance of like, given the previous word was I==. ++Looking only one word back keeps the counting easy.++", [appear("pl"), mark("p")]),
      ], { source: "Notes 01 'N-grams' (language model)" }),
    S("c11-build1", "build", "Mark the starts and ends, then count",
      st(CORP.map((t, i) => code("c" + i, t, 500, 90 + i * 90)),
        label("m", "<s> = start of sentence · </s> = end", 500, 370, { tone: "muted" }),
        label("k1", "\"like\" is followed by something 3 times", 500, 450, { tone: "look", hidden: true }),
        label("k2", "\"like NLP\" appears 2 times", 500, 510, { tone: "look", hidden: true })),
      [
        R("Sample paper Section B Q2 gives this tiny training text. Each sentence is wrapped in markers: <s> for the start and </s> for the end, so the first word and the ending also get chances.", [mark("m")]),
        R("Now count. For each word, how many times is it the previous word, followed by something? \"like\" is followed by something 3 times.", [unmark("m"), appear("k1")]),
        R("And count each neighbouring pair. \"like NLP\" appears 2 times, \"like AI\" once. ++The chance is just one count divided by the other.++", [appear("k2")]),
      ], { source: `${SP} Section B Q2` }),
    S("c11-build2", "build", "The count table",
      tb("hist", { hidden: ["<s>:as previous", "<s>:pairs", "I:as previous", "I:pairs", "like:as previous", "like:pairs", "NLP:as previous", "NLP:pairs", "AI:as previous", "AI:pairs", "students:as previous", "students:pairs"] }),
      [
        R("Each row is a previous word. <s> starts all 3 sentences: twice followed by I, once by students.", [appear("<s>:as previous", "<s>:pairs")]),
        R("I is a previous word 2 times, both times followed by like. like: 3 times, followed by NLP twice and AI once.", [appear("I:as previous", "I:pairs", "like:as previous", "like:pairs")]),
        R("NLP: 2 times, always followed by </s>. AI and students: once each. ++</s> gets no row, because nothing follows it.++", [appear("NLP:as previous", "NLP:pairs", "AI:as previous", "AI:pairs", "students:as previous", "students:pairs")]),
      ], { source: "Notes 01 Example 6 (counts verified by script)" }),
    S("c11-build3", "build", "Count, divide, multiply",
      tb("mle", { hidden: ["P(I | <s>):value", "P(like | I):value", "P(NLP | like):value", "P(</s> | NLP):value", "product:pair ÷ previous", "product:value"] }),
      [
        R("We want the chance of \"<s> I like NLP </s>\". Split it into its four pairs. For each, divide the pair count by the previous word's count. P(I | <s>) = 2 ÷ 3.", [appear("P(I | <s>):value"), mark("P(I | <s>):value")]),
        R("P(like | I) = 2 ÷ 2 = 1. P(NLP | like) = 2 ÷ 3. P(</s> | NLP) = 2 ÷ 2 = 1.", [unmark("P(I | <s>):value"), appear("P(like | I):value", "P(NLP | like):value", "P(</s> | NLP):value"), trace("P(like | I):value", "P(NLP | like):value", "P(</s> | NLP):value")]),
        R("Multiply the four chances: 2/3 × 1 × 2/3 × 1 = ==4/9 ≈ 0.444==. That answers part (a).", [appear("product:pair ÷ previous", "product:value"), mark("product:value")]),
      ], { source: `${SP} Section B Q2(a); notes 01 Example 6` }),
    S("c11-build4", "build", "The zero problem",
      st(code("s", "<s> I like students </s>", 500, 90),
        code("z", "P(students | like) = 0 ÷ 3 = 0", 500, 220, H),
        code("t", "whole sentence = … × 0 × … = 0", 500, 330, H),
        label("tl", "a fine sentence, scored impossible", 500, 400, { tone: "trap", hidden: true })),
      [
        R("Now try \"I like students\". Is it a sensible sentence? Yes. But in our tiny training text, \"like\" is never followed by \"students\".", [mark("s")]),
        R("So P(students | like) = 0 ÷ 3 = 0.", [unmark("s"), appear("z")]),
        R("One zero in a product makes the whole product zero. !!A perfectly good sentence is scored impossible!!, just because the training text was small.", [appear("t", "tl")]),
      ], { source: `${SP} Section B Q2(c)` }),
    S("c11-build5", "build", "The fix: add one to every count",
      tb("lap", { hidden: ["P(I | <s>):value", "P(like | I):value", "P(NLP | like):value", "P(</s> | NLP):value", "product:(pair + 1) ÷ (previous + 6)", "product:value"], reason: "6 = number of different words that can come next" }),
      [
        R("Pretend every possible pair was seen once more than it was. Add 1 on top. On the bottom add 6, the number of words that can come next: I, like, NLP, AI, students, </s>.", [mark("P(I | <s>):(pair + 1) ÷ (previous + 6)")]),
        R("So P(I | <s>) = 3/9, P(like | I) = 3/8, P(NLP | like) = 3/9, P(</s> | NLP) = 3/8.", [unmark("P(I | <s>):(pair + 1) ÷ (previous + 6)"), appear("P(I | <s>):value", "P(like | I):value", "P(NLP | like):value", "P(</s> | NLP):value")]),
        R("The product is 9/576 = 0.015625. The unseen pair now gets (0 + 1) ÷ (3 + 6) = 1/9, not 0. ++Seen pairs gave up a little probability so unseen ones are not zero.++", [appear("product:(pair + 1) ÷ (previous + 6)", "product:value")]),
      ], { source: `${SP} Section B Q2(b); notes 01 Example 6` }),
    S("c11-name", "name", "Name it: language model, Markov, MLE, add-one",
      st(code("f0", "P(w₁ … wₙ) ≈ Π P(wᵢ | wᵢ₋₁)", 500, 90),
        code("f1", "MLE:      P(b | a) = C(a b) ÷ C(a)", 500, 260, H),
        code("f2", "add-one:  (C(a b) + 1) ÷ (C(a) + V)", 500, 360, H),
        label("v", "a = previous word · C = count · V = vocabulary size", 500, 450, { tone: "muted", hidden: true })),
      [
        R("A model that gives a sentence a probability is a **language model**. Π means multiply them all. Looking only one word back is the **Markov assumption**.", [mark("f0")]),
        R("\"Count and divide\" is **MLE**, maximum likelihood estimation.", [unmark("f0"), appear("f1")]),
        R("Adding 1 on top and V below is **add-one smoothing**, also called Laplace smoothing. V is the vocabulary size.", [appear("f2", "v")], "Ek zero poora sentence maar deta hai, isliye +1."),
      ], { source: "Notes 01 'N-grams' formulas" }),
    S("c11-watch", "watchout", "Watch out: the denominators",
      st(code("a", "÷ C(previous word)", 300, 140), label("al", "not sentences, not all words", 720, 140, { tone: "trap" }),
        code("b", "+ V below, not + 1", 300, 280, H), label("bl", "V given in the question", 720, 280, { tone: "trap", hidden: true }),
        code("c", "MLE 0.444 → add-one 0.016", 300, 420, H), label("cl", "big drop is normal for tiny data", 720, 420, { tone: "reason", hidden: true })),
      [
        R("Most lost marks come from denominators. In MLE you divide by the count of the previous word, !!not by the number of sentences or all the words!!.", [mark("a")]),
        R("In add-one, the bottom gets + V, the vocabulary size the question gives, not + 1.", [unmark("a"), appear("b", "bl")]),
        R("Do not panic when the smoothed answer is much smaller. With tiny counts and V = 6, seen pairs lose a lot of probability.", [appear("c", "cl")]),
      ], { source: "Notes 01 traps" }),
    S("c11-check", "check", "Check: sample paper Section A Q3",
      st(code("c", "C(I) = 100   C(I want) = 20", 500, 200), code("d", "C(want) = 50   C(want to) = 15", 500, 290)),
      [R("Use maximum likelihood for each chance, then multiply the two.")],
      {
        check: {
          prompt: "Using MLE, what is P(want | I) × P(to | want)?",
          options: ["0.06", "0.006", "0.5", "0.35"],
          answer: 0,
          why: "P(want | I) = C(I want) ÷ C(I) = 20 ÷ 100 = 0.2. P(to | want) = C(want to) ÷ C(want) = 15 ÷ 50 = 0.3. Multiply: 0.2 × 0.3 = 0.06, option (C) in the sample paper.",
          wrong: {
            1: "0.006 is ten times too small; check the decimals: 0.2 × 0.3 = 0.06.",
            2: "0.5 is 0.2 + 0.3. The sentence chance multiplies the pair chances, it does not add them.",
            3: "0.35 = 35 ÷ 100 adds the pair counts and divides by C(I). Each chance needs its own previous-word count.",
          },
        },
      }),
    S("c11-exam", "exam", "Exam line: the bigram long question",
      st(label("e1", "1. add <s> and </s>", 500, 110), label("e2", "2. count previous words and pairs", 500, 190),
        label("e3", "3. MLE: pair ÷ previous; add-one: (pair + 1) ÷ (previous + V)", 500, 270),
        label("e4", "4. multiply; fraction and decimal", 500, 350)),
      [
        R("[[Section B Q2: show the count table, each bigram probability with MLE and with add-one, the products, and why smoothing is needed.]]"),
        R("For part (c) write: without smoothing an unseen pair gets 0, so every sentence containing it gets 0; add-one gives it (0 + 1) ÷ (C + V) instead."),
      ], { source: `${SP} Section B Q2` }),
  ]);

// =====================================================================
// c12 · Measuring: confusion matrix, precision, recall, F1, GLUE
// =====================================================================
const MX = (i) => 70 + 95 * i;
const SPAM = [2, 5, 6, 8];
const FLAG = [2, 4, 5, 6];
const msgBoxes = () => range(1, 10).map((n) => box("m" + n, String(n), MX(n - 1), 90, { w: 80 }));
C("c12", "Measuring a model: precision, recall, F1",
  "Fill a confusion matrix and compute accuracy, precision, recall and F1; explain why accuracy hides dangerous errors.",
  [
    S("c12-why", "why", "Two filters, both 9 out of 10",
      st(box("A", "Bank filter: 9/10", 270, 120, { w: 340 }), box("B", "Shop filter: 9/10", 730, 120, { w: 340 }),
        label("Am", "missed: a phishing link, Rs 5 lakh stolen", 270, 220, { tone: "trap", hidden: true }),
        label("Bm", "missed: a Diwali sale notice", 730, 220, { tone: "muted", hidden: true }),
        label("q", "same score, not equally good", 500, 370, { tone: "look", hidden: true })),
      [
        R("Two spam filters each get 9 of 10 messages right. Are they equally good?"),
        R("The bank's filter missed a phishing message: a fake link that stole Rs 5 lakh. The shop's filter missed a Diwali sale notice. Nobody was hurt.", [appear("Am", "Bm")]),
        R("Same score, very different damage. ++A single \"how often right\" number treats all mistakes as equal.++ We need to count each kind of mistake separately.", [appear("q")]),
      ], { source: `${L2} p. 1 (Part 0)` }),
    S("c12-build1", "build", "Sort ten messages into four boxes",
      st(msgBoxes(),
        SPAM.map((n) => label("sp" + n, "spam", MX(n - 1), 145, { tone: "trap", hidden: true })),
        FLAG.map((n) => label("fl" + n, "flagged", MX(n - 1), 175, { tone: "look", hidden: true })),
        label("g1", "caught spam", 140, 290, H), label("g2", "false alarm", 380, 290, H),
        label("g3", "missed spam", 620, 290, H), label("g4", "rightly let through", 860, 290, H)),
      [
        R("The L2 worksheet test: 10 messages. Messages 2, 5, 6 and 8 are really spam. The rule-based filter flags 2, 4, 5 and 6.", [appear(...SPAM.map((n) => "sp" + n), ...FLAG.map((n) => "fl" + n))]),
        R("Spam that was flagged: 2, 5, 6, caught. Message 4 was flagged but is real: a false alarm.", [appear("g1", "g2"), copy("m2", [55, 360], "k2"), copy("m5", [140, 360], "k5"), copy("m6", [225, 360], "k6"), copy("m4", [380, 360], "k4")]),
        R("Message 8, a phishing link, was missed. ++The other five were real and rightly let through.++", [appear("g3", "g4"), copy("m8", [620, 360], "k8"), copy("m1", [775, 360], "k1"), copy("m3", [860, 360], "k3"), copy("m7", [945, 360], "k7"), copy("m9", [815, 440], "k9"), copy("m10", [900, 440], "k10")]),
      ], { source: `${L2} pp. 2–3 (her test set and possible answer)` }),
    S("c12-build2", "build", "The four boxes as a grid",
      tb("cm", { hidden: ["said SPAM:really SPAM", "said SPAM:really NOT", "said NOT:really SPAM", "said NOT:really NOT"] }),
      [
        R("Put the four counts in a 2 × 2 grid. Rows say what the filter said; columns say what was true. Caught spam: 3.", [appear("said SPAM:really SPAM"), mark("said SPAM:really SPAM")]),
        R("False alarm: 1. Missed spam: 1. Rightly let through: 5. The four cells add up to 10.", [unmark("said SPAM:really SPAM"), appear("said SPAM:really NOT", "said NOT:really SPAM", "said NOT:really NOT")]),
        R("The missed-spam cell is where people lose money. ++The false-alarm cell is where people lose trust.++ Which matters more depends on the job.", [tone("trap", "said NOT:really SPAM"), mark("said NOT:really SPAM")]),
      ], { source: `${L2} p. 4 (Part 2)` }),
    S("c12-build3", "build", "Three questions, three numbers",
      st(code("q1", "of all flagged, really spam:  3 ÷ (3 + 1) = 0.75", 500, 100),
        code("q2", "of all real spam, caught:     3 ÷ (3 + 1) = 0.75", 500, 200, H),
        code("q3", "all right answers:        (3 + 5) ÷ 10 = 0.8", 500, 300, H),
        code("q4", "balance: 2 × 0.75 × 0.75 ÷ (0.75 + 0.75) = 0.75", 500, 400, H),
        label("lost", "none of these shows that #8 was the dangerous one", 500, 500, { tone: "trap", hidden: true })),
      [
        R("Question 1: of everything flagged, how much was really spam? 3 of 4, so 0.75. Low means the filter cries wolf.", [mark("q1")]),
        R("Question 2: of all real spam, how much was caught? 3 of 4, so 0.75. Low means dangerous messages slip through. Question 3: how often right overall? 8 of 10, 0.8.", [unmark("q1"), appear("q2", "q3")]),
        R("One number that balances the first two answers, a and b, is 2 × a × b ÷ (a + b), here 0.75. It drops if either is low. ++Still, no single number shows that message 8 was the dangerous miss.++", [appear("q4", "lost")]),
      ], { source: `${L2} pp. 2–3 (her possible answer: 0.75, 0.75, 0.75)` }),
    S("c12-build4", "build", "Averages hide weak tasks too",
      tb("glue", { hidden: ["WNLI:score", "CoLA:score", "Overall:score"] }),
      [
        R("Researchers test models on a set of 9 language tasks. BERT scores 93.5% on SST-2, judging movie reviews as happy or not.", [mark("SST-2:score")]),
        R("But on WNLI, deciding who \"it\" refers to, it scores 65.1%. On CoLA, deciding whether a sentence's grammar is acceptable, 60.5%.", [unmark("SST-2:score"), appear("WNLI:score", "CoLA:score"), tone("trap", "WNLI:score", "CoLA:score")]),
        R("The headline score is the average of all 9 tasks: 80.5%. ++One average hides the weak tasks++, just as one overall score hid message 8.", [appear("Overall:score"), mark("Overall:score")]),
      ], { source: `${L2} pp. 10–11 (her table); portal Quiz 01 (24 Aug) Q2–Q3` }),
    S("c12-name1", "name", "Name it: the confusion matrix",
      tb("cm"),
      [
        R("This grid is a **confusion matrix**: it shows exactly where the model gets confused.", [mark("said SPAM:really SPAM", "said SPAM:really NOT", "said NOT:really SPAM", "said NOT:really NOT")]),
        R("Caught spam is a **true positive**, TP = 3. A false alarm is a **false positive**, FP = 1. Here \"positive\" means the spam class.", [unmark("said SPAM:really SPAM", "said SPAM:really NOT", "said NOT:really SPAM", "said NOT:really NOT"), set("said SPAM:really SPAM", "TP = 3"), set("said SPAM:really NOT", "FP = 1")]),
        R("Missed spam is a **false negative**, FN = 1. Rightly let through is a **true negative**, TN = 5.", [set("said NOT:really SPAM", "FN = 1"), set("said NOT:really NOT", "TN = 5")]),
      ], { source: `${L2} p. 4` }),
    S("c12-name2", "name", "Name it: accuracy, precision, recall, F1, GLUE",
      st(code("f0", "accuracy  = (TP + TN) ÷ total", 500, 90, H),
        code("f1", "precision = TP ÷ (TP + FP)", 500, 180, H),
        code("f2", "recall    = TP ÷ (TP + FN)", 500, 270, H),
        code("f3", "F1        = 2 · P · R ÷ (P + R)", 500, 360, H),
        label("g", "9-task benchmark, one average score", 500, 470, { tone: "muted" })),
      [
        R("Right overall is **accuracy**. \"Of all flagged, really spam\" is **precision**. \"Of all real spam, caught\" is **recall**.", [appear("f0", "f1", "f2"), mark("f0", "f1", "f2")]),
        R("The balancing number is the **F1 score**, the harmonic mean of precision and recall.", [unmark("f0", "f1", "f2"), appear("f3"), mark("f3")]),
        R("The 9-task test is **GLUE**, General Language Understanding Evaluation.", [unmark("f3"), mark("g")], "Precision: jo pakda woh sahi? Recall: jo tha woh pakda?"),
      ], { source: `${L2} pp. 2–3, 8` }),
    S("c12-watch", "watchout", "Watch out: high accuracy, zero recall",
      st(code("a", "100 messages · 5 phishing", 500, 100),
        code("b", "lazy model: always \"not spam\"", 500, 200, H),
        code("c", "accuracy = 95 ÷ 100 = 0.95", 500, 300, H),
        code("d", "recall = 0 ÷ (0 + 5) = 0", 500, 400, H),
        label("dl", "every phishing message gets through", 500, 480, { tone: "trap", hidden: true })),
      [
        R("When the dangerous class is rare, accuracy can lie. Take 100 messages with only 5 phishing.", [mark("a")]),
        R("A lazy model says \"not spam\" every time. It is right on 95, so accuracy is 0.95.", [unmark("a"), appear("b", "c")]),
        R("But it catches none of the 5 phishing messages: recall is 0. !!High accuracy, total failure on the class that matters.!! Report recall for the rare class.", [appear("d", "dl")]),
      ], { source: "Mid-term Q25 (notes 01)" }),
    S("c12-check", "check", "Check: recall of a cautious filter",
      st(code("a", "real spam: 2, 5, 6, 8", 500, 200), code("b", "this filter flags only: 2, 5", 500, 290)),
      [R("Recall asks: of all the real spam, how much was caught?")],
      {
        check: {
          prompt: "Messages 2, 5, 6 and 8 are spam. A filter flags only 2 and 5. What is its recall on spam?",
          options: ["0.5", "1.0", "0.8", "0.67"],
          answer: 0,
          why: "TP = 2 (messages 2 and 5) and FN = 2 (6 and 8 were missed). Recall = TP ÷ (TP + FN) = 2 ÷ 4 = 0.5. Its precision is 1.0, because both flags were right, and its accuracy is 8 ÷ 10 = 0.8.",
          wrong: {
            1: "1.0 is the precision: both flags were real spam. Recall divides by all 4 real spam.",
            2: "0.8 is the accuracy: 2 caught plus 6 rightly let through, out of 10.",
            3: "0.67 is the F1 score: 2 × 1.0 × 0.5 ÷ 1.5.",
          },
        },
      }),
    S("c12-exam", "exam", "Exam line: which cell is dangerous?",
      tb("cm"),
      [
        R("[[Fill the confusion matrix, then compute accuracy, precision, recall and F1; say which cell is dangerous for this job.]] For phishing it is FN."),
        R("Then explain why accuracy, or one GLUE average, can hide the failure that matters most for the job."),
      ], { source: `${L2} pp. 3–4; mid-term Q25` }),
  ]);

// =====================================================================
// c13 · Breaking models: perturbations, build–break, A/D/E
// =====================================================================
C("c13", "Breaking models: one-word tests and A/D/E failures",
  "Use perturbation tests (synonym stays, negation flips) and classify a failure as Architectural, Data-driven or Evaluation.",
  [
    S("c13-why", "why", "A high score is not understanding",
      st(code("a", "This movie is wonderful.", 500, 150), label("al", "model: happy  ✓", 500, 210, { tone: "reason" }),
        label("q", "does it understand, or match a pattern?", 500, 340, { tone: "look", hidden: true })),
      [
        R("BERT scores 93.5% on happy-or-not movie reviews. It gets this sentence right."),
        R("But a high score on a fixed test set does not prove understanding. The model may just match patterns it saw in training. ++To find out, we change the input on purpose and watch the answer.++", [appear("q")]),
      ], { source: `${L2} pp. 5, 8` }),
    S("c13-build1", "build", "Change one word, predict the answer",
      st(code("o", "This movie is wonderful.", 500, 70),
        code("s", "This movie is excellent.", 330, 180, H), label("sl", "should STAY happy", 820, 180, { tone: "reason", hidden: true }),
        code("n", "This movie is not wonderful.", 360, 290, H), label("nl", "should FLIP to unhappy", 820, 290, { tone: "reason", hidden: true }),
        code("t", "Wonderful, if you enjoy watching paint dry.", 500, 410, H), label("tl", "twist: breaks models most", 500, 470, { tone: "trap", hidden: true })),
      [
        R("Swap a word for one with the same meaning: wonderful → excellent. ++The answer should stay the same.++", [appear("s", "sl")]),
        R("Insert \"not\". The answer should flip. Modern models usually pass these two, because they saw many such sentences in training.", [appear("n", "nl")]),
        R("Add a twist ending. The first half sounds happy, the ending cancels it. !!Twist endings break models the most!!, because they must read the whole sentence, not single words.", [appear("t", "tl")]),
      ], { source: `${L2} pp. 6–8; mid-term Q24` }),
    S("c13-build2", "build", "Let outsiders try to break it",
      st(box("b", "builders' test set", 280, 160, { w: 320 }), label("bl", "same kind of data as training", 280, 235, { tone: "muted" }),
        box("x", "outside breakers", 720, 160, { w: 320, hidden: true }), label("xl", "different blind spots", 720, 235, { tone: "reason", hidden: true }),
        label("v", "high held-out score = unproven", 500, 380, { tone: "trap", hidden: true })),
      [
        R("A held-out test set usually comes from the same kind of data as training. And the builders share the same blind spots, so they test what they already expect.", [mark("b")]),
        R("So invite independent people to attack the system with inputs they choose. ++Until outsiders have tried to break it, a high score is unproven.++", [unmark("b"), appear("x", "xl", "v")]),
      ], { source: "Mid-term Q6 (notes 01)" }),
    S("c13-build3", "build", "Would more training data fix it?",
      st(label("q", "Ask: would more training data fix it?", 500, 50, { tone: "look" }),
        box("c1", "BoW: \"not good\" = \"good\"", 500, 140, { w: 560 }), label("a1", "no: the design has no slot for order", 500, 200, { tone: "reason", hidden: true }),
        box("c2", "English-only model fails on Hinglish", 500, 290, { w: 560, hidden: true }), label("a2", "yes: it just never saw Hinglish", 500, 350, { tone: "reason", hidden: true }),
        box("c3", "97% accuracy hides missed fraud", 500, 440, { w: 560, hidden: true }), label("a3", "the model may be fine; the measuring hides it", 500, 500, { tone: "reason", hidden: true })),
      [
        R("When a model fails, ask one question. BoW calls \"not good\" the same as \"good\". More data? No: like a calculator that cannot play music, ++the design itself cannot do it++.", [appear("a1")]),
        R("An English-only model fails on Hinglish. More data? Yes: it is like a fluent English reader who never learned Hindi. The data was missing.", [appear("c2", "a2")]),
        R("97% accuracy hides that most fraud is missed. Here the problem is the measuring, like an essay-thinker graded only by a quick MCQ test.", [appear("c3", "a3")]),
      ], { source: `${L1} pp. 14–15 (her analogies)` }),
    S("c13-name", "name", "Name it: perturbation testing, build–break, A/D/E",
      st(box("c1", "BoW: \"not good\" = \"good\"", 500, 120, { w: 560 }), label("t1", "A", 120, 120, { tone: "exam", hidden: true }),
        box("c2", "English-only model fails on Hinglish", 500, 250, { w: 560 }), label("t2", "D", 120, 250, { tone: "exam", hidden: true }),
        box("c3", "97% accuracy hides missed fraud", 500, 380, { w: 560 }), label("t3", "E", 120, 380, { tone: "exam", hidden: true })),
      [
        R("Changing an input on purpose to check that the answer stays or flips as it should is **perturbation testing**. Letting independent people attack a system is **build–break evaluation**."),
        R("Our instructor names three kinds of failure. The design cannot do it, whatever the data: **architectural failure**, A. The right training data was missing: **data-driven failure**, D.", [appear("t1", "t2")]),
        R("The model may be fine, but the metric or test set hides the real problem: **evaluation failure**, E.", [appear("t3")], "Design nahi kar sakta = A, data nahi tha = D, naapna galat = E."),
      ], { source: `${L1} pp. 14–15; ${L2} p. 8; mid-term Q6, Q24` }),
    S("c13-watch", "watchout", "Watch out: new test data is E, not D",
      st(code("a", "new sarcasm test set, used to report the score", 500, 140),
        label("al", "not D: the data is only used to TEST", 500, 210, { tone: "trap" }),
        label("b", "it changes how you measure → an E response", 500, 290, { tone: "reason", hidden: true }),
        label("c", "a failure can be A and D at once", 500, 420, { tone: "muted", hidden: true })),
      [
        R("A team builds a new sarcasm test set and reports the score. \"New data, so D\"? !!No.!! The data is only used to test, never to train.", [mark("a")]),
        R("It changes how you measure, so it is an E response. ++The role of the data decides the type.++ A failure can also mix types, A and D together, when both the design and the data are at fault.", [unmark("a"), appear("b", "c")]),
      ], { source: "Mid-term Q1; portal Quiz 02 (26 Aug) Q4" }),
    S("c13-check", "check", "Check: classify the failure",
      st(code("a", "trained on movie reviews only", 500, 200), code("b", "fails on medical complaints", 500, 280),
        code("c", "adding medical complaints to training fixes it", 500, 360)),
      [R("Ask the one question: would more training data fix it?")],
      {
        check: {
          prompt: "A model trained only on movie reviews fails on medical complaints. Adding labelled medical complaints to its training data fixes it. Which failure type is this?",
          options: ["Data-driven (D)", "Architectural (A)", "Evaluation (E)", "None: the model was fine"],
          answer: 0,
          why: "The fix was more of the right training data, and the design did not change. That is the test for a data-driven failure. An architectural failure would survive any amount of data, and an evaluation failure is about the metric or test set.",
          wrong: {
            1: "More training data fixed it, so the design was able to do the job. A would mean no data could help.",
            2: "The new data was used for training, not only for testing, and the model really did fail.",
            3: "It really failed on medical complaints before the new training data was added.",
          },
        },
      }),
    S("c13-exam", "exam", "Exam line: perturbations and A/D/E",
      st(label("e1", "synonym → stays · negation → flips · twist → hardest", 500, 150),
        label("e2", "more training data fixes it? no → A · yes → D", 500, 260),
        label("e3", "measuring misleads → E · test-only data → E", 500, 370)),
      [
        R("[[Classify a failure as A, D or E by asking whether more training data would fix it, and remember that test-only data is an E response.]]"),
        R("For perturbation questions say what should happen: a synonym keeps the label, a negation flips it, and twist endings break models most."),
      ], { source: "Mid-term Q1, Q24; L1/L2 worksheets" }),
  ]);

// =====================================================================
// c14 · Exam workout: recap and the faded bigram question
// =====================================================================
C("c14", "Exam workout: recap and the bigram question",
  "Write the preprocessing pipeline with reasons, and solve the bigram MLE and add-one question end to end.",
  [
    S("c14-recap1", "recap", "Recap: the pipeline answer",
      st(["1. strip tags and links", "2. expand contractions: did not", "3. :( → sad, #fail → fail", "4. lowercase (emphasis lost)",
        "5. squash !!! and gooood", "6. tokenise (or subword: BPE)", "7. stop words, but keep \"not\"", "8. lemmatise, not stem"].map((t, i) =>
        label("p" + i, t, i < 4 ? 260 : 740, 120 + (i % 4) * 100))),
      [
        R("Section B Q1 in eight lines. Each step needs its reason for this task: judging a review as happy or angry."),
        R("Expanding keeps \"not\"; mapping \":(\" keeps the feeling; lowercasing loses the shouting in LOVE. Subwords split \"gooood\" into known pieces. Keep negations, and prefer lemmas over stems. ++Close with the two risks: deleted negations and merged or broken stems.++"),
      ], { source: `${SP} Section B Q1; notes 01 exam recipe` }),
    S("c14-recap2", "recap", "Recap: the numbers card",
      st(code("n1", "\\w+ : letters, digits, _ survive", 500, 70),
        code("n2", "TF-IDF = TF × log(N ÷ df)", 500, 160),
        code("n3", "MLE  P(b | a) = C(a b) ÷ C(a)", 500, 250),
        code("n4", "add-one = (C(a b) + 1) ÷ (C(a) + V)", 500, 340),
        code("n5", "P = TP ÷ (TP + FP)  R = TP ÷ (TP + FN)", 500, 430),
        code("n6", "BPE: merge the top pair, repeat", 500, 520)),
      [
        R("The numericals of this block on one card. Use the TF and log the question gives. Bigram denominators are the previous word's count, plus V for add-one."),
        R("Precision divides by everything flagged; recall divides by everything real. BPE weights pair counts by word counts. Next comes the long bigram question three times, with a little less help each time."),
      ], { source: "Notes 01 'Thirty-minute revision'" }),
    S("c14-build1", "build", "Worked: <s> students like AI </s>",
      tb("faded1", { hidden: ["P(students | <s>):MLE", "P(students | <s>):add-one", "P(like | students):MLE", "P(like | students):add-one", "P(AI | like):MLE", "P(AI | like):add-one", "P(</s> | AI):MLE", "P(</s> | AI):add-one", "product:MLE", "product:add-one"] }),
      [
        R("Same training text, new sentence. Pairs: <s> students, students like, like AI, AI </s>. Pair counts: 1 each. Previous-word counts: 3, 1, 3, 1.", [appear("P(students | <s>):MLE", "P(like | students):MLE", "P(AI | like):MLE", "P(</s> | AI):MLE")]),
        R("MLE: 1/3 × 1/1 × 1/3 × 1/1 = 1/9 ≈ 0.111.", [appear("product:MLE"), mark("product:MLE")]),
        R("Add-one, with V = 6: 2/9, 2/7, 2/9, 2/7. Product 16/3969 ≈ 0.00403. ++Every step is on paper: pairs, counts, each fraction, the product.++", [unmark("product:MLE"), appear("P(students | <s>):add-one", "P(like | students):add-one", "P(AI | like):add-one", "P(</s> | AI):add-one", "product:add-one")]),
      ], { source: "Notes 01 Practice Q3 (verified by script)" }),
    S("c14-build2", "build", "One blank: <s> I like AI </s>",
      tb("faded2", { hidden: ["product:MLE", "product:add-one"] }),
      [
        R("Now \"<s> I like AI </s>\". Most of the table is filled. One add-one cell is a ==?==. Work it out on paper before you continue: like AI was seen once, and like is a previous word 3 times.", [mark("P(AI | like):add-one")]),
        R("(1 + 1) ÷ (3 + 6) = 2/9.", [unmark("P(AI | like):add-one"), set("P(AI | like):add-one", "2/9")]),
        R("Products: MLE 2/3 × 1 × 1/3 × 1 = 2/9 ≈ 0.222. Add-one 3/9 × 3/8 × 2/9 × 2/7 = 1/126 ≈ 0.00794.", [appear("product:MLE", "product:add-one")]),
      ], { source: "New example (verified by script)" }),
    S("c14-build3", "build", "With support: <s> I like students </s>",
      tb("faded3", { hidden: ["P(I | <s>):add-one", "P(like | I):add-one", "P(students | like):add-one", "P(</s> | students):add-one", "product:add-one"] }),
      [
        R("Your turn, with support. The sentence has the pair \"like students\", never seen in training. The MLE column is filled: one 0 makes the product 0. That is part (c) of the question.", [mark("P(students | like):MLE", "product:MLE")]),
        R("Now the add-one column. Previous-word counts: <s> 3, I 2, like 3, students 1. Pair counts: 2, 2, 0, 0. V = 6. Write the four fractions and multiply on paper, then answer the check.", [unmark("P(students | like):MLE", "product:MLE")]),
      ], { source: "New example (verified by script)" }),
    S("c14-check", "check", "Check: your add-one answer",
      tb("faded3", { hidden: ["P(I | <s>):add-one", "P(like | I):add-one", "P(students | like):add-one", "P(</s> | students):add-one", "product:add-one"] }),
      [R("Add 1 to each pair count and 6 to each previous-word count, then multiply all four.")],
      {
        check: {
          prompt: "With add-one smoothing (V = 6), what is P(<s> I like students </s>)? Give the fraction in lowest terms, like 1/126.",
          answer: "1/504",
          why: "The four add-one chances are (2+1)/(3+6) = 3/9, (2+1)/(2+6) = 3/8, (0+1)/(3+6) = 1/9 and (0+1)/(1+6) = 1/7. Multiply: 9 ÷ 4536 = 1/504 ≈ 0.00198. Without smoothing the answer is 0, because \"like students\" and \"students </s>\" were never seen.",
        },
      }),
    S("c14-exam", "exam", "Exam card: block 01",
      st(label("e1", "Q1: steps in order + a reason each + two risks + BPE for gooood", 500, 130),
        label("e2", "Q2: count table → MLE → add-one → products → why smooth", 500, 230),
        label("e3", "MCQs: \\w+ · TF-IDF · bigram · ## · A/D/E · precision vs recall", 500, 330)),
      [
        R("[[Long Q1: the cleaning steps in order with a reason each, two risks, and subwords for gooood. Long Q2: the bigram count table, MLE, add-one, products and why smoothing is needed.]]"),
        R("For the short questions, remember the traps: digits are word characters, use the question's log, test-only data is E, and small vocabularies give longer sequences."),
      ], { source: `${SP} Sections A and B` }),
  ]);

// =====================================================================
// data: tables
// =====================================================================
const tables = {
  bow: { corner: "", cols: ["good", "boy", "girl"], rows: [
    { head: "S1", cells: ["1", "1", "0"] },
    { head: "S2", cells: ["1", "0", "1"] },
    { head: "S3", cells: ["1", "1", "1"] },
  ] },
  vocab: { corner: "", cols: ["small", "large"], rows: [
    { head: "pieces per word", cells: ["many", "few"] },
    { head: "sequence length", cells: ["longer", "shorter"] },
    { head: "training per piece", cells: ["many examples each", "rare rows, few examples"] },
    { head: "table size", cells: ["small", "bigger"] },
  ] },
  tf: { corner: "", cols: ["S1", "S2", "S3"], rows: [
    { head: "good", cells: ["1/2", "1/2", "1/3"] },
    { head: "boy", cells: ["1/2", "0", "1/3"] },
    { head: "girl", cells: ["0", "1/2", "1/3"] },
  ] },
  idf: { corner: "", cols: ["in", "ratio", "ln"], rows: [
    { head: "good", cells: ["3", "3/3 = 1", "0"] },
    { head: "boy", cells: ["2", "3/2 = 1.5", "0.405"] },
    { head: "girl", cells: ["2", "3/2 = 1.5", "0.405"] },
  ] },
  tfidf: { corner: "", cols: ["good", "boy", "girl"], rows: [
    { head: "Sent 1", cells: ["0", "0.203", "0"] },
    { head: "Sent 2", cells: ["0", "0", "0.203"] },
    { head: "Sent 3", cells: ["0", "0.135", "0.135"] },
  ] },
  ngram: { corner: "", cols: ["food", "not", "good", "food good", "food not", "not good"],
    groups: [{ label: "single words", span: 3 }, { label: "neighbour pairs", span: 3 }],
    rows: [
      { head: "S1", cells: ["1", "0", "1", "1", "0", "0"] },
      { head: "S2", cells: ["1", "1", "1", "0", "1", "1"] },
    ] },
  hist: { corner: "previous", cols: ["as previous", "pairs"], rows: [
    { head: "<s>", cells: ["3", "<s> I: 2 · <s> students: 1"] },
    { head: "I", cells: ["2", "I like: 2"] },
    { head: "like", cells: ["3", "like NLP: 2 · like AI: 1"] },
    { head: "NLP", cells: ["2", "NLP </s>: 2"] },
    { head: "AI", cells: ["1", "AI </s>: 1"] },
    { head: "students", cells: ["1", "students like: 1"] },
  ] },
  mle: { corner: "", cols: ["pair ÷ previous", "value"], rows: [
    { head: "P(I | <s>)", cells: ["2 / 3", "0.667"] },
    { head: "P(like | I)", cells: ["2 / 2", "1"] },
    { head: "P(NLP | like)", cells: ["2 / 3", "0.667"] },
    { head: "P(</s> | NLP)", cells: ["2 / 2", "1"] },
    { head: "product", cells: ["2/3 × 1 × 2/3 × 1", "4/9 ≈ 0.444"] },
  ] },
  lap: { corner: "", cols: ["(pair + 1) ÷ (previous + 6)", "value"], rows: [
    { head: "P(I | <s>)", cells: ["(2+1)/(3+6)", "3/9"] },
    { head: "P(like | I)", cells: ["(2+1)/(2+6)", "3/8"] },
    { head: "P(NLP | like)", cells: ["(2+1)/(3+6)", "3/9"] },
    { head: "P(</s> | NLP)", cells: ["(2+1)/(2+6)", "3/8"] },
    { head: "product", cells: ["3/9 × 3/8 × 3/9 × 3/8", "9/576 = 0.015625"] },
  ] },
  cm: { corner: "", cols: ["really SPAM", "really NOT"], rows: [
    { head: "said SPAM", cells: ["3", "1"] },
    { head: "said NOT", cells: ["1", "5"] },
  ] },
  glue: { corner: "task", cols: ["what it tests", "score"], rows: [
    { head: "SST-2", cells: ["review: happy or not", "93.5%"] },
    { head: "WNLI", cells: ["who is \"it\"?", "65.1%"] },
    { head: "CoLA", cells: ["grammar acceptable?", "60.5%"] },
    { head: "Overall", cells: ["average of all 9", "80.5%"] },
  ] },
  faded1: { corner: "", cols: ["MLE", "add-one"], rows: [
    { head: "P(students | <s>)", cells: ["1/3", "2/9"] },
    { head: "P(like | students)", cells: ["1/1", "2/7"] },
    { head: "P(AI | like)", cells: ["1/3", "2/9"] },
    { head: "P(</s> | AI)", cells: ["1/1", "2/7"] },
    { head: "product", cells: ["1/9 ≈ 0.111", "16/3969 ≈ 0.00403"] },
  ] },
  faded2: { corner: "", cols: ["MLE", "add-one"], rows: [
    { head: "P(I | <s>)", cells: ["2/3", "3/9"] },
    { head: "P(like | I)", cells: ["2/2", "3/8"] },
    { head: "P(AI | like)", cells: ["1/3", "?"] },
    { head: "P(</s> | AI)", cells: ["1/1", "2/7"] },
    { head: "product", cells: ["2/9 ≈ 0.222", "1/126 ≈ 0.00794"] },
  ] },
  faded3: { corner: "", cols: ["MLE", "add-one"], rows: [
    { head: "P(I | <s>)", cells: ["2/3", "3/9"] },
    { head: "P(like | I)", cells: ["2/2", "3/8"] },
    { head: "P(students | like)", cells: ["0/3", "1/9"] },
    { head: "P(</s> | students)", cells: ["0/1", "1/7"] },
    { head: "product", cells: ["0", "1/504 ≈ 0.00198"] },
  ] },
};

// =====================================================================
// glossary
// =====================================================================
const glossary = {
  "NLP": "Natural language processing: methods that let computers read, write and respond to human language.",
  "paradigm": "A whole style of building NLP systems: rules, statistics, or neural networks.",
  "rule-based system": "A system that follows IF–THEN rules written by hand, e.g. 'contains FREE → spam'.",
  "Naive Bayes": "A statistical classifier that multiplies one probability per word; it ignores word order.",
  "neural network": "Layers of numbers that tune themselves while learning patterns from data.",
  "pre-trained model": "A model first trained on a huge amount of text, then reused for a new task (BERT, GPT).",
  "transfer learning": "Reusing knowledge learned on one task for another task.",
  "ambiguity": "When a sentence or word can mean more than one thing.",
  "polysemy": "One spelling with several related senses, like 'bank'.",
  "negation": "A word like 'not', 'no' or 'never' that flips the meaning.",
  "coreference": "Working out what a word like 'it' or 'she' points back to.",
  "code-mixed text": "Text that mixes two languages in one sentence, like Hinglish.",
  "normalisation": "Rewriting text into one standard form so same-meaning words look the same.",
  "cleaning": "Removing noise that does not help the task, such as HTML tags and links.",
  "contraction": "A short form like didn't or can't; expanding it gives did not, can not.",
  "token": "One piece of text after splitting: a word, a punctuation mark, or a subword.",
  "tokenisation": "Splitting text into tokens.",
  "sentence tokenisation": "Cutting a paragraph into sentences.",
  "word tokenisation": "Cutting a sentence into words and punctuation.",
  "regular expression": "A pattern for finding text, like \\w+ (one or more word characters).",
  "corpus": "The collection of text a model is trained on.",
  "vocabulary": "The list of tokens a model knows; each gets its own number.",
  "OOV word": "Out-of-vocabulary word: a word not in the vocabulary, often replaced by [UNK].",
  "subword": "A piece smaller than a word, like 'ug' or '##ness'.",
  "BPE": "Byte-pair encoding: repeatedly merge the most frequent neighbouring pair of symbols.",
  "WordPiece": "BERT's subword method; ## marks a piece that continues the previous one.",
  "SentencePiece": "A subword method on raw text that treats the space as the symbol ▁.",
  "stemming": "Chopping word endings by fixed rules (e.g. Porter); fast, may give non-words.",
  "stem": "The output of stemming, e.g. studies → studi; may not be a real word.",
  "lemmatisation": "Finding a word's dictionary root using its part of speech.",
  "lemma": "The dictionary root from lemmatisation, e.g. studies → study, better → good.",
  "stop words": "Very common words (the, is, a) often removed; keep negations for sentiment.",
  "vector": "A row of numbers that represents a word or sentence.",
  "one-hot vector": "A vector with a single 1 in the word's own slot and 0 elsewhere.",
  "Bag of Words": "A sentence vector that counts each vocabulary word; word order is lost.",
  "binary BoW": "Bag of Words with 1 for present and 0 for absent, instead of counts.",
  "sparse": "Mostly zeros, like BoW vectors over a large vocabulary.",
  "TF": "Term frequency: count of the word in the document ÷ words in the document (or the raw count).",
  "document frequency": "df: the number of documents that contain the word.",
  "IDF": "Inverse document frequency: log(N ÷ df); 0 for a word in every document.",
  "TF-IDF": "TF × IDF: high for words frequent here but rare across the corpus.",
  "n-gram": "A run of n neighbouring tokens.",
  "unigram": "An n-gram of one token.",
  "bigram": "An n-gram of two tokens, like 'not good'.",
  "trigram": "An n-gram of three tokens.",
  "language model": "A model that gives a sentence (or next word) a probability.",
  "Markov assumption": "Each word depends only on the previous word (or few words).",
  "MLE": "Maximum likelihood estimation: count and divide, P(b | a) = C(a b) ÷ C(a).",
  "add-one smoothing": "Laplace smoothing: (C(a b) + 1) ÷ (C(a) + V), so unseen pairs are not 0.",
  "confusion matrix": "A grid of what the model said against what was true: TP, FP, FN, TN.",
  "true positive": "TP: the model said positive (spam) and it really was.",
  "false positive": "FP: the model said positive but it was not (a false alarm).",
  "false negative": "FN: the model said negative but it was positive (a miss).",
  "true negative": "TN: the model said negative and it really was negative.",
  "accuracy": "(TP + TN) ÷ total: how often the model is right overall.",
  "precision": "TP ÷ (TP + FP): of everything flagged, how much was right.",
  "recall": "TP ÷ (TP + FN): of everything real, how much was caught.",
  "F1 score": "2 · P · R ÷ (P + R): the harmonic mean of precision and recall.",
  "GLUE": "General Language Understanding Evaluation: 9 tasks, one average score.",
  "perturbation testing": "Changing an input on purpose (synonym, 'not') to check the answer stays or flips as it should.",
  "build–break evaluation": "Independent people try to break a system after its builders test it.",
  "architectural failure": "A: the design cannot do it, whatever the data.",
  "data-driven failure": "D: the right training data was missing; more or better data would fix it.",
  "evaluation failure": "E: the metric or test set hides the real problem.",
};

const walk = {
  version: 2,
  title: "NLP block 01: text preprocessing, representations and evaluation",
  glossary,
  concepts,
  data: { tables },
};

writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const nScenes = concepts.reduce((n, c) => n + c.scenes.length, 0);
console.log(`wrote walk.json: ${concepts.length} concepts, ${nScenes} scenes`);
