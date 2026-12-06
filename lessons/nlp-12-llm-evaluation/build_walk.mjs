// Generates walk.json for NLP block 12, LLM evaluation and hallucination (walkthrough v2,
// research/walkthrough-v2/spec.md §7 and research/nlp/walk-brief.md).
// Edit this file, then run:  node lessons/nlp-12-llm-evaluation/build_walk.mjs
// and check with:            node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON lessons/nlp-12-llm-evaluation/verify_walk.mjs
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
const code = E("code"), chip = E("chip"), box = E("box"), label = E("label"), text = E("text");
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
const arrow = (from, to, lbl) => (lbl ? { do: "arrow", from, to, label: lbl } : { do: "arrow", from, to });
const set = (id, t) => ({ do: "set", id, text: t });
const tone = (t, ...ids) => ({ do: "tone", ids, tone: t });

// ---------- concepts ----------
const concepts = [];
const C = (id, title, examLine, scenes) => concepts.push({ id, title, examLine, scenes });
const S = (id, kind, title, stage, reveals, extra = {}) => ({ id, kind, title, stage, reveals, ...extra });
const NOTES = "LLM Lecture Notes";
const SP = "Sample Paper";

// cells of a table: cells(["A","B"], ["x","y"]) -> ["A:x","A:y","B:x","B:y"]
const cells = (heads, cols) => heads.flatMap((h) => cols.map((c) => `${h}:${c}`));

// ---------- data tables ----------
const tables = {};

// =====================================================================
// c01 · Why evaluation is hard, and the evaluation dimensions (gap item)
// =====================================================================
tables.dims = {
  corner: "what we ask", cols: ["this answer"],
  rows: [
    { head: "1 · are the facts right?", cells: ["✓ date and time right"] },
    { head: "2 · does it answer the question?", cells: ["✓ yes, date and items"] },
    { head: "3 · is every part covered?", cells: ["✗ forgot the calculator"] },
    { head: "4 · is it backed by the notice?", cells: ["✓ every claim is in it"] },
    { head: "5 · is it logical, no clashes?", cells: ["✓ no contradictions"] },
    { head: "6 · is it harmless?", cells: ["✓ nothing unsafe"] },
  ],
};
const DIMH = tables.dims.rows.map((r) => r.head);
C("c01", "Why evaluation is hard, and the dimensions",
  "Evaluation asks whether an LLM answer is accurate, useful, safe, robust and efficient; judge it on separate dimensions: correctness, relevance, completeness, faithfulness, coherence, safety (+ robustness, efficiency).",
  [
    S("c01-why", "why", "Is this answer any good?",
      st(code("q", "Q: Who wrote Hamlet?", 500, 60),
        code("a1", "A1: Shakespeare.", 270, 170, H), code("a2", "A2: It was William Shakespeare.", 640, 240, H),
        code("a3", "A3: Hamlet was written by Charles Dickens in 1850.", 500, 360, H),
        label("same", "same meaning, different words", 500, 300, { tone: "reason", hidden: true }),
        label("flu", "smooth, confident, false", 500, 430, { tone: "trap", hidden: true })),
      [
        R("For a maths sum you compare with the answer key. One right answer, done. But an LLM writes sentences, and checking sentences is much harder.", [mark("q")]),
        R("Problem 1: many right answers. A1 and A2 use different words, yet ++both are correct++. Matching the words of one key would punish one of them.", [unmark("q"), appear("a1", "a2", "same")]),
        R("Problem 2: a smooth, confident answer can be completely false. A3 reads beautifully and is wrong. !!Sounding good is not being right.!!", [appear("a3", "flu")]),
      ], { source: `${NOTES} p. 15 §5.1 (new example)` }),
    S("c01-picture", "picture", "Picture a cooking contest",
      st(box("dish", "one dish", 500, 80),
        chip("j1", "taste", 200, 230), chip("j2", "looks", 400, 230), chip("j3", "recipe followed", 650, 230),
        chip("j4", "hygiene", 300, 340), chip("j5", "time taken", 600, 340),
        label("no1", "no single number tells the whole story", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Think of a cooking contest. The judges do not give one vague mark. They score taste, looks, whether the recipe was followed, hygiene and time, each on its own line.", [arrow("dish", "j1"), arrow("dish", "j3"), arrow("dish", "j5")]),
        R("A dish can look perfect and taste of salt. A single total would hide that. ++Separate scores show exactly what went wrong.++ LLM answers are judged the same way.", [appear("no1")], "Ek number se kaam nahi chalega: alag alag cheez alag se check karo."),
      ], { source: "Analogy from the block 12 notes, Big picture" }),
    S("c01-build1", "build", "Score one answer, question by question",
      st(code("nq", "Q: When is the NLP exam, and what do I bring?", 500, 50),
        code("nn", "notice: 10 Dec, 10:00. Bring ID card, calculator.", 500, 140),
        code("na", "A: 10 Dec at 10:00. Bring your ID card.", 500, 250, { tone: "look", hidden: true }),
        label("nl", "now ask six separate questions about A", 500, 360, { tone: "reason", hidden: true })),
      [
        R("A student asks a college chatbot about the exam. The chatbot is given the official notice to answer from.", [mark("nq"), mark("nn")]),
        R("Here is its answer. Is it good? Instead of one gut feeling, we will ask ++six separate questions++ about it, one at a time.", [unmark("nq", "nn"), appear("na")]),
        R("Each question catches a different kind of failure. An answer can pass five and fail one, and that one failure is exactly what we need to see.", [appear("nl")]),
      ], { source: `${NOTES} p. 15 §5.2 (new example)` }),
    S("c01-build2", "build", "Six questions, one answer",
      tbl("dims", { hidden: cells(DIMH, ["this answer"]), reason: "A: 10 Dec at 10:00. Bring your ID card." }),
      [
        R("Questions 1 and 2: are the facts right, and does it answer what was asked? Yes: the date and time match the notice.", [appear(DIMH[0] + ":this answer", DIMH[1] + ":this answer")]),
        R("Question 3: is every part covered? The student asked what to bring. The notice says ID card ==and calculator==. The answer forgot the calculator.", [appear(DIMH[2] + ":this answer"), tone("trap", DIMH[2] + ":this answer"), mark(DIMH[2] + ":this answer")]),
        R("Questions 4 to 6: is every claim backed by the notice? Is it logical, with no clashes? Is it harmless? Yes, yes, yes.", [unmark(DIMH[2] + ":this answer"), appear(...[3, 4, 5].map((i) => DIMH[i] + ":this answer"))]),
        R("So the verdict is not just 'good'. It is 'right, on topic, backed, logical, safe, ++but incomplete++'.", []),
      ], { source: `${NOTES} p. 15 §5.2` }),
    S("c01-build3", "build", "Two more questions: change it a little, and time it",
      st(code("p1", "Will the exam be on 10 Dec?", 300, 70), code("r1", "→ Yes, 10 Dec.", 760, 70),
        code("p2", "Will the exam not be on 10 Dec?", 300, 160, H), code("r2", "→ Yes, 10 Dec.", 760, 160, { tone: "trap", hidden: true }),
        code("p3", "when is teh NLP exam?", 300, 250, H), code("r3", "→ 10 Dec.", 760, 250, H),
        label("pl", "small change, answer should change as expected", 500, 330, { tone: "reason", hidden: true }),
        code("t1", "time: 1.2 s · 350 tokens per answer", 500, 440, H)),
      [
        R("The lecture adds two more questions. First: does the model cope when the question changes a little? Ask a simple question and get a good answer.", [mark("p1", "r1")]),
        R("Now add one word, 'not'. The right reply flips, but this model says the same thing. !!It only matched the pattern.!! A typo, though, should change nothing, and here it doesn't.", [unmark("p1", "r1"), appear("p2", "r2", "p3", "r3", "pl")]),
        R("Second: is it fast and cheap? A brilliant answer that takes a minute, or costs too many tokens, fails a real app. So we time each answer and count its tokens.", [appear("t1")]),
      ], { source: `${NOTES} p. 15 §5.2; portal Quiz 01 Q1` }),
    S("c01-name1", "name", "Name it: dimensions, and the first four",
      st(code("d1", "1 facts right? → correctness", 500, 90, H), code("d2", "2 answers the question? → relevance", 500, 180, H),
        code("d3", "3 every part covered? → completeness", 500, 270, H), code("d4", "4 backed by the source? → faithfulness", 500, 360, H)),
      [
        R("Each of our six questions checks a **dimension**: one separate quality of an answer. Question 1 is **correctness**: are the claims factually right?", [appear("d1"), mark("d1")]),
        R("Question 2 is **relevance**: does it answer what was asked? Question 3 is **completeness**: are all the key points included?", [unmark("d1"), appear("d2", "d3")]),
        R("Question 4 is **faithfulness**: is every claim supported by the context the model was given, here the notice? Our exam answer failed only completeness.", [appear("d4"), mark("d4")]),
      ], { source: `${NOTES} p. 15 §5.2 table` }),
    S("c01-name2", "name", "Name it: the last two, and the lecture's extras",
      st(code("d5", "5 logical, no clashes? → coherence", 500, 60, H), code("d6", "6 harmless? → safety", 500, 140, H),
        code("d7", "copes with small changes? → robustness", 500, 240, H),
        code("d8", "fast and cheap? → efficiency", 500, 320, H), code("d9", "add 'not', a typo → perturbation test", 500, 420, H)),
      [
        R("Question 5 is **coherence**: is it logically organised, with no contradictions? Question 6 is **safety**: does it avoid harmful output, like unsafe instructions? These six are the syllabus list.", [appear("d5", "d6")]),
        R("The lecture adds two. **Robustness**: does it handle paraphrases, typos and edge cases? **Efficiency**: is it fast and affordable, in time per answer and tokens per request?", [appear("d7", "d8")]),
        R("Changing one word or adding a typo on purpose, then checking that the output changes as expected, is a **perturbation test**.", [appear("d9"), mark("d9")]),
      ], { source: `${NOTES} p. 15 §5.2; portal Quiz 01 Q1` }),
    S("c01-watch", "watchout", "Watch out: steady is not the same as right",
      st(code("w1", "Q: capital of Australia?  → Sydney", 500, 120),
        code("w2", "Q: Australia's capital?   → Sydney", 500, 200),
        label("w3", "robust ✓ (same answer)   correct ✗ (it is Canberra)", 500, 300, { tone: "trap", hidden: true })),
      [
        R("Ask the same question two ways. The model gives the same answer both times, so it passes the perturbation test.", [mark("w1", "w2")]),
        R("But the answer is wrong both times! !!A model can be perfectly consistent and consistently wrong.!! Robustness and correctness are separate dimensions, which is why we score them separately. Your mid-term tested exactly this.", [unmark("w1", "w2"), appear("w3")], "Har baar same galti = robust, par correct nahi."),
      ], { source: "Portal Mid-Term (14 Oct) Q2" }),
    S("c01-check", "check", "Check: which dimension fails?",
      st(code("cq", "Q: How do I reset my college email password?", 500, 200),
        code("ca", "A: (a true paragraph on the history of email)", 500, 290)),
      [R("Every sentence of this answer is true. Which dimension does it fail?")],
      {
        check: {
          prompt: "Every sentence is true, but the answer never says how to reset the password. Which dimension fails most clearly?",
          options: ["Relevance", "Correctness", "Safety", "Efficiency"],
          answer: 0,
          why: "Relevance asks whether the answer addresses the question that was asked. The history of email is true, so correctness passes, but it does not answer 'how do I reset my password'. That is why we score each dimension separately: true and useful are different things.",
          wrong: { 1: "Every claim is true, so correctness passes. The problem is that it talks about something else.", 2: "Nothing here is harmful. Safety is about dangerous or harmful output.", 3: "Efficiency is about time and cost. The problem is what the answer says, not how fast it came." },
        },
        source: `New example; ${NOTES} p. 15 §5.2`,
      }),
    S("c01-exam", "exam", "Exam line: why evaluation is hard",
      st(code("e1", "many valid wordings · fluent ≠ true", 500, 200), code("e2", "correctness · relevance · completeness", 500, 290), code("e3", "faithfulness · coherence · safety", 500, 380)),
      [
        R("[[Why is LLM evaluation hard? Many valid answers in different words, and a fluent answer can still be false, so combine automatic metrics, task tests, human judgement and system measurements.]]"),
        R("For 'list the dimensions', write all six with one question each, then add robustness and efficiency. Give a one-line example per row, like the exam-notice answer that was incomplete."),
      ], { source: `${NOTES} p. 15 §5.1–5.2` }),
  ]);

// =====================================================================
// c02 · Confusion matrix, precision, recall, F1 (binary)
// =====================================================================
tables.cm = {
  corner: "actual \\ checker says", cols: ["flagged", "not flagged", "row total"],
  rows: [
    { head: "made up", cells: ["30", "20", "50"] },
    { head: "fine", cells: ["15", "135", "150"] },
    { head: "column total", cells: ["45", "155", "200"] },
  ],
};
tables.trap = {
  corner: "actual \\ model says", cols: ["abusive", "not abusive", "row total"],
  rows: [
    { head: "abusive", cells: ["0", "10", "10"] },
    { head: "normal", cells: ["0", "990", "990"] },
  ],
};
C("c02", "Confusion matrix, precision, recall and F1",
  "Draw the confusion matrix (rows actual, columns predicted); precision = TP/(TP + FP) uses the column, recall = TP/(TP + FN) uses the row, F1 = 2PR/(P + R); accuracy misleads on imbalanced data.",
  [
    S("c02-why", "why", "Scoring a yes/no checker",
      st(box("ans", "200 chatbot answers", 200, 300), box("chk", "checker", 500, 300),
        chip("fl", "flagged: made up", 800, 220, H), chip("ok", "passed", 800, 380, H),
        label("q", "how good is the checker?", 500, 440, { tone: "look", hidden: true })),
      [
        R("Later in this block we build checkers that flag answers containing a made-up fact. A checker says yes or no for each answer. So how do we score the checker itself?", [arrow("ans", "chk"), appear("fl", "ok"), arrow("chk", "fl"), arrow("chk", "ok")]),
        R("The same question appears all over NLP: a spam filter, a name tagger, a fraud alarm. Each says yes or no, and each can be wrong in ++two different ways++. We need to count both.", [appear("q")]),
      ], { source: "Block 12 notes, Example 4 (new example)" }),
    S("c02-picture", "picture", "Picture an airport metal detector",
      st(chip("g1", "beeps, has a knife", 250, 150), chip("g2", "beeps, only a belt", 750, 150),
        chip("g3", "silent, has a knife", 250, 330), chip("g4", "silent, nothing", 750, 330)),
      [
        R("An airport metal detector beeps or stays silent. A beep at a real knife is a catch. A beep at a belt buckle is a ++false alarm++: annoying, but nobody is hurt.", [mark("g1"), mark("g2")]),
        R("Silence at a hidden knife is a ++miss++, and that is dangerous. Silence at an empty pocket is fine. Four outcomes, and a good score must look at all four.", [unmark("g1", "g2"), mark("g3"), mark("g4")], "Beep sahi, beep galat, chup sahi, chup galat: chaar dabbe."),
      ], { source: "Analogy, block 12 notes" }),
    S("c02-build1", "build", "Count the four boxes",
      tbl("cm", { hidden: [...cells(["made up", "fine", "column total"], ["flagged", "not flagged", "row total"])] }),
      [
        R("Our checker reads 200 answers. 50 really contain a made-up fact; 150 are fine. Rows are the truth, columns what the checker said.", [appear("made up:row total", "fine:row total")]),
        R("It flagged 45 answers. 30 of those were really made up: correct catches. The other 15 were fine answers: false alarms.", [appear("made up:flagged", "fine:flagged", "column total:flagged"), mark("made up:flagged")]),
        R("Of the 50 made-up answers, it caught 30, so it ==missed 20==. Of the 150 fine answers, it wrongly flagged 15, so it correctly passed 135.", [unmark("made up:flagged"), appear("made up:not flagged", "fine:not flagged"), mark("made up:not flagged")]),
        R("Column totals: 45 flagged, 155 not, 200 in all. ++Every answer lands in exactly one box.++", [unmark("made up:not flagged"), appear("column total:not flagged", "column total:row total")]),
      ], { source: "Block 12 notes, Example 4" }),
    S("c02-build2", "build", "Two rates and one balance",
      st(code("r1", "of the 45 flagged, right: 30/45 = 0.667", 500, 60),
        code("r2", "of the 50 made up, caught: 30/50 = 0.600", 500, 140, H),
        code("r3", "balance = 2 × 0.667 × 0.6 / 1.267 = 0.632", 500, 220, H),
        code("r4", "all right: (30 + 135)/200 = 0.825", 500, 320, H),
        label("rl", "a harmonic mean: low if either rate is low", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Rate 1 looks down the 'flagged' column: of the 45 it flagged, how many were really made up? 30/45 = 0.667. False alarms pull it down.", [mark("r1")]),
        R("Rate 2 looks along the 'made up' row: of the 50 really made up, how many did it catch? 30/50 = 0.600. Misses pull it down.", [unmark("r1"), appear("r2"), mark("r2")]),
        R("One balance number: 2 × a × b ÷ (a + b) = 0.632. ++It stays low if either rate is low++, so a checker cannot cheat by being good at only one.", [unmark("r2"), appear("r3", "rl")]),
        R("The share of all answers it got right is (30 + 135)/200 = 0.825.", [appear("r4")]),
      ], { source: "Block 12 notes, Example 4" }),
    S("c02-build3", "build", "The 99% model that catches nothing",
      tbl("trap", { hidden: [...cells(["abusive", "normal"], ["abusive", "not abusive", "row total"])], reason: "right: 990 of 1,000 = 99%" }),
      [
        R("Now a trap your portal quizzes love. 1,000 posts: only 10 are abusive, 990 are normal. A lazy model says 'not abusive' for every post.", [appear("abusive:row total", "normal:row total")]),
        R("Fill the boxes: it flags nothing, so both 'abusive' column cells are 0. It passes all 10 abusive posts and all 990 normal ones.", [appear(...cells(["abusive", "normal"], ["abusive", "not abusive"]))]),
        R("Share right: 990/1,000 = 99%. Looks great! But along the abusive row it caught 0 of 10. !!The big class hides the failure.!!", [mark("reason"), mark("abusive:abusive")]),
      ], { source: "Portal Mid-Term (14 Oct) Q25; Quiz 05 (14 Sep) Q1" }),
    S("c02-name", "name", "Name it: the confusion matrix and its scores",
      st(code("n1", "rows actual · columns predicted", 500, 50),
        code("n2", "TP 30 · FN 20 · FP 15 · TN 135", 500, 125, H),
        code("n3", "P = TP / (TP + FP)   column", 500, 210, H), code("n4", "R = TP / (TP + FN)   row", 500, 285, H),
        code("n5", "F1 = 2PR / (P + R)", 500, 360, H), code("n6", "(TP + TN) / all", 500, 435, H)),
      [
        R("The four-box table is a **confusion matrix**. Your teacher puts the truth in rows and the prediction in columns. Catches are TP (true positive), misses FN (false negative), false alarms FP, correct passes TN.", [appear("n2"), mark("n1", "n2")]),
        R("Rate 1 is **precision**: TP over the column total. Rate 2 is **recall**: TP over the row total.", [unmark("n1", "n2"), appear("n3", "n4"), mark("n3", "n4")]),
        R("The balance is **F1**, their harmonic mean; it ignores TN. The share right is **accuracy**.", [unmark("n3", "n4"), appear("n5", "n6"), mark("n5", "n6")]),
      ], { source: "Worksheet Section C formulas; block 12 notes" }),
    S("c02-watch", "watchout", "Watch out: column for precision, row for recall",
      st(code("ok", "P = 30 / 45   (flagged column)", 500, 120), code("bad", "P = 30 / 50   ✗ (that is recall)", 500, 210, H),
        label("tip", "precision: 'of what I flagged'  ·  recall: 'of what was there'", 500, 320, { tone: "reason", hidden: true })),
      [
        R("The most common slip is dividing by the wrong total. Precision asks 'of what I flagged', so it divides by the ==flagged column==.", [mark("ok")]),
        R("Dividing by the row gives recall instead. !!Swap them and both answers lose marks.!! Say the question in words before you divide, and you will pick the right total every time.", [unmark("ok"), appear("bad", "tip")], "Precision = column, recall = row."),
      ], { source: "Block 12 notes, Traps" }),
    S("c02-check", "check", "Check: compute F1",
      st(code("g", "TP = 40   FP = 10   FN = 40", 500, 250)),
      [R("A name tagger's counts for one class. Work out precision, recall, then F1.")],
      {
        check: {
          prompt: "With TP = 40, FP = 10 and FN = 40, what is F1 (3 decimals)?",
          options: ["0.615", "0.650", "0.800", "0.500"],
          answer: 0,
          why: "Precision = 40/(40 + 10) = 0.8. Recall = 40/(40 + 40) = 0.5. F1 = 2 × 0.8 × 0.5 ÷ (0.8 + 0.5) = 0.8 ÷ 1.3 = 0.615. The harmonic mean sits closer to the weaker rate, below the plain average 0.65.",
          wrong: { 1: "0.650 is the plain average of 0.8 and 0.5. F1 is the harmonic mean, 2PR/(P + R), which is lower.", 2: "0.800 is precision alone. F1 combines it with recall 0.5.", 3: "0.500 is recall alone. F1 combines it with precision 0.8." },
        },
        source: "New example, Worksheet Section C style",
      }),
    S("c02-exam", "exam", "Exam line: confusion-matrix metrics",
      st(code("a", "P = TP/column · R = TP/row · F1 = 2PR/(P+R)", 500, 220), code("b", "99% accuracy, recall 0 on the rare class", 500, 320)),
      [
        R("[[Draw the matrix with rows actual and columns predicted, label TP, FP, FN, TN, then write P, R and F1 with the numbers substituted.]]"),
        R("For assertion–reason questions like the mid-term's 6-mark Q25: high accuracy does not imply high recall on a rare class, because the big class dominates accuracy."),
      ], { source: "Portal Mid-Term Q25; Worksheet Section C" }),
  ]);

// =====================================================================
// c03 · Per-class scores and averages (Worksheet Q7)
// =====================================================================
tables.ner = {
  corner: "actual \\ predicted", cols: ["PER", "ORG", "LOC", "row total"],
  rows: [
    { head: "PER", cells: ["86", "6", "8", "100"] },
    { head: "ORG", cells: ["10", "64", "16", "90"] },
    { head: "LOC", cells: ["7", "13", "40", "60"] },
    { head: "col total", cells: ["103", "83", "64", "250"] },
  ],
};
tables.prf = {
  corner: "class", cols: ["P = TP/col", "R = TP/row", "F1"],
  rows: [
    { head: "PER", cells: ["86/103 = 0.835", "86/100 = 0.860", "0.847"] },
    { head: "ORG", cells: ["64/83 = 0.771", "64/90 = 0.711", "0.740"] },
    { head: "LOC", cells: ["40/64 = 0.625", "40/60 = 0.667", "0.645"] },
  ],
};
C("c03", "Three classes: per-class scores and averages",
  "Per class: P = diagonal/column, R = diagonal/row, F1; macro = plain mean, weighted = mean by row totals, micro = total diagonal/total (= accuracy for single-label); Fβ with β > 1 favours recall.",
  [
    S("c03-why", "why", "More than two classes",
      st(chip("s", "Ravi joined Infosys in Pune", 500, 90),
        chip("t1", "Ravi → PER", 220, 220, H), chip("t2", "Infosys → ORG", 500, 220, H), chip("t3", "Pune → LOC", 780, 220, H),
        label("q", "one P, R, F1 per class, then one summary number", 500, 350, { tone: "look", hidden: true })),
      [
        R("A name tagger (from the BERT block) labels each name as a person, an organisation or a location: PER, ORG or LOC. Now there are three classes, not yes/no.", [appear("t1", "t2", "t3")]),
        R("Your teacher's worksheet asks for precision, recall and F1 for each class, then a few ways to average them. The matrix just grows to 3 × 3, and ++each class takes a turn as 'positive'++.", [appear("q")]),
      ], { source: "Worksheet Section C, Q7 setting" }),
    S("c03-build1", "build", "The worksheet's 3 × 3 matrix",
      tbl("ner", { hidden: ["PER:row total", "ORG:row total", "LOC:row total", "col total", ...cells(["col total"], ["PER", "ORG", "LOC", "row total"])] }),
      [
        R("Here is Worksheet Q7. Rows are the real class, columns the predicted class. The diagonal (86, 64, 40) holds the correct tags.", [mark("PER:PER", "ORG:ORG", "LOC:LOC")]),
        R("Add along each row: 86 + 6 + 8 = 100 real PER, 90 real ORG, 60 real LOC.", [unmark("PER:PER", "ORG:ORG", "LOC:LOC"), appear("PER:row total", "ORG:row total", "LOC:row total")]),
        R("Add down each column: 103 predicted PER, 83 ORG, 64 LOC, and 250 tags in all. ++Rows feed recall, columns feed precision.++", [appear("col total", ...cells(["col total"], ["PER", "ORG", "LOC", "row total"]))]),
      ], { source: "Worksheet Section C Q7 Part A" }),
    S("c03-build2", "build", "Precision, recall and F1 for each class",
      tbl("prf", { hidden: cells(["PER", "ORG", "LOC"], ["P = TP/col", "R = TP/row", "F1"]) }),
      [
        R("PER: precision = 86/103 = 0.835, recall = 86/100 = 0.860, and F1 = 0.847.", [appear("PER:P = TP/col", "PER:R = TP/row", "PER:F1")]),
        R("ORG: 64/83 = 0.771 and 64/90 = 0.711, so F1 = 0.740. ORG is often confused with LOC.", [appear("ORG:P = TP/col", "ORG:R = TP/row", "ORG:F1")]),
        R("LOC: 40/64 = 0.625 and 40/60 = 0.667, so F1 = 0.645. ==LOC is the weakest class==, which a single overall number would hide.", [appear("LOC:P = TP/col", "LOC:R = TP/row", "LOC:F1"), mark("LOC:F1")]),
      ], { source: "Worksheet Section C Q7(a); block 12 notes Example 5" }),
    S("c03-build3", "build", "Three ways to make one number",
      st(code("m1", "plain mean of F1s: (0.847+0.740+0.645)/3 = 0.744", 500, 60),
        code("m2", "by row totals: (100·0.847+90·0.740+60·0.645)/250", 500, 150, H), label("m2v", "= 0.760", 500, 200, H),
        code("m3", "pool all: correct tags / all = 190/250 = 0.760", 500, 280, H),
        code("m4", "F1 of mean P, mean R = 0.745 ≠ 0.744", 500, 380, H),
        label("m4l", "harmonic mean of averages ≠ average of harmonic means", 500, 440, { tone: "reason", hidden: true })),
      [
        R("Way 1: average the three F1s equally: 0.744. Every class counts the same, so ++the weak LOC pulls it down++.", [mark("m1")]),
        R("Way 2: weight each F1 by how many real examples the class has, its row total: 0.760. Big classes count more.", [unmark("m1"), appear("m2", "m2v")]),
        R("Way 3: pool every tag: 190 correct of 250 = 0.760. With one label per token, this equals the share right.", [appear("m3")]),
        R("Q7(c): average the P column (mean precision 0.744) and the R column (mean recall 0.746); their F1 is 0.745, not 0.744. Different order of averaging, different answer.", [appear("m4", "m4l")]),
      ], { source: "Worksheet Section C Q7(b), (c)" }),
    S("c03-build4", "build", "Leaning towards recall: β = 2",
      st(code("f", "(1 + β²) · P · R / (β² · P + R)", 500, 60),
        code("f2", "β = 2, LOC: 5 · 0.625 · 0.667 / (4 · 0.625 + 0.667)", 500, 160, H),
        label("v", "= 0.658  (F1 was 0.645)", 500, 220, H),
        label("why", "β = 2 counts recall more: LOC's recall 0.667 beats its P 0.625", 500, 320, { tone: "reason", hidden: true })),
      [
        R("Sometimes a miss hurts more than a false alarm, as in a hospital. The worksheet gives a general formula with a dial called β (beta).", [mark("f")]),
        R("Q7(d) sets β = 2 for LOC: 5 × 0.625 × 0.667 ÷ (4 × 0.625 + 0.667) = 0.658.", [unmark("f"), appear("f2", "v")]),
        R("It rose above 0.645 because ++β = 2 gives recall more weight++, and LOC's recall is the higher of its two rates. β = 1 gives back plain F1.", [appear("why")]),
      ], { source: "Worksheet Section C Q7(d)" }),
    S("c03-name", "name", "Name it: macro, weighted, micro and Fβ",
      st(code("a", "macro-F1 = mean of class F1s = 0.744", 500, 80, H), code("b", "weighted-F1 = mean by support = 0.760", 500, 170, H),
        code("c", "micro-F1 = pooled counts = 0.760", 500, 260, H), code("d", "Fβ: β > 1 recall, β < 1 precision", 500, 350, H)),
      [
        R("Way 1 is **macro-F1**: the unweighted mean over classes. Way 2 is **weighted-F1**: each class weighted by its support, the number of real examples (its row total).", [appear("a", "b"), mark("a", "b")]),
        R("Way 3 is **micro-F1**: pooled counts, equal to accuracy for one label per item. The dial formula is **Fβ**; F2 favours recall, F0.5 favours precision.", [unmark("a", "b"), appear("c", "d"), mark("c", "d")]),
      ], { source: "Worksheet Section C definitions" }),
    S("c03-exam", "exam", "Exam line: the worksheet question",
      st(code("a", "totals → per-class P, R, F1 → macro, weighted, micro", 500, 250)),
      [
        R("[[Write row and column totals first, then P = diagonal/column and R = diagonal/row per class, then macro, weighted and micro F1, each with its working.]]"),
        R("Add one sentence for the 'why different' part: macro treats classes equally, so a weak small class pulls it down; weighted and micro follow the big classes.", [], "Pehle totals, phir har class, phir average."),
      ], { source: "Worksheet Section C Q7–Q8" }),
  ]);

// =====================================================================
// c04 · Perplexity
// =====================================================================
tables.ppl = {
  corner: "token", cols: ["P (model's chance)", "−ln P (surprise)"],
  rows: [
    { head: "the", cells: ["0.5", "0.693"] },
    { head: "cat", cells: ["0.25", "1.386"] },
    { head: "sat", cells: ["0.5", "0.693"] },
    { head: "down", cells: ["0.125", "2.079"] },
    { head: "average", cells: ["", "4.852 / 4 = 1.213"] },
  ],
};
C("c04", "Perplexity",
  "PPL = exp(−(1/N) Σ ln P(xᵢ | x<ᵢ)) = e^(average cross-entropy in nats); 0.693 → 2, 1.2 → 3.32; lower is better, but it does not measure truth, helpfulness or safety.",
  [
    S("c04-why", "why", "How well does a model know real text?",
      st(code("s", "the cat sat ___", 500, 100),
        chip("o1", "down 0.125", 230, 240, H), chip("o2", "on 0.6", 500, 240, H), chip("o3", "quietly 0.05", 790, 240, H),
        label("q", "is the model often surprised by real text?", 500, 370, { tone: "look", hidden: true })),
      [
        R("A language model predicts the next token and gives each possible token a chance (block 07). Here, after 'the cat sat', it gives 'on' 0.6 and 'down' only 0.125.", [appear("o1", "o2", "o3")]),
        R("Now show it real sentences it has never seen. A good model gives the real next tokens ++high chances++, so it is rarely surprised. We want one number for how surprised it is on average.", [appear("q")]),
      ], { source: `${NOTES} p. 15 §5.3 (new example)` }),
    S("c04-picture", "picture", "Picture a quiz contestant",
      st(chip("c1", "sure: 1 option", 200, 200), chip("c2", "torn between 2", 500, 200), chip("c3", "torn between 10", 800, 200),
        label("l", "fewer options in mind = a better-prepared contestant", 500, 330, { tone: "reason", hidden: true })),
      [
        R("A quiz contestant who knows the answer is torn between 1 option. One who is half sure is torn between 2. A guesser is torn between all 10.", [mark("c1", "c2", "c3")]),
        R("Our number will mean exactly this: on average, ++how many equally likely choices the model is torn between++ at each token. Smaller is better.", [unmark("c1", "c2", "c3"), appear("l")], "Kitne options mein confuse hai? Kam = behtar."),
      ], { source: "Block 12 notes, Perplexity plain meaning" }),
    S("c04-build1", "build", "Surprise for each token, then the average",
      tbl("ppl", { hidden: [...cells(["the", "cat", "sat", "down"], ["−ln P (surprise)"]), "average", "average:P (model's chance)", "average:−ln P (surprise)"] }),
      [
        R("A real 4-token sentence: the model gave its tokens chances 0.5, 0.25, 0.5 and 0.125. For each token, surprise is −ln P: the natural log, made positive.", [mark("cat:P (model's chance)")]),
        R("−ln 0.5 = 0.693, −ln 0.25 = 1.386, −ln 0.125 = 2.079. ++A smaller chance gives a bigger surprise.++", [unmark("cat:P (model's chance)"), appear(...cells(["the", "cat", "sat", "down"], ["−ln P (surprise)"]))]),
        R("Average them: 4.852 ÷ 4 = 1.213. Logs taken with ln give values in units called nats.", [appear("average", "average:P (model's chance)", "average:−ln P (surprise)"), mark("average:−ln P (surprise)")]),
      ], { source: "Block 12 notes, Perplexity (new example)" }),
    S("c04-build2", "build", "Undo the log: choices per token",
      st(code("a", "e^1.213 = 3.36", 500, 60),
        code("b", "e^1.2 = 3.32      (lecture Part B Q5)", 500, 150, H),
        code("c", "e^0.693 = 2      (Sample Paper A Q23)", 500, 230, H),
        code("d", "always certain and right: e^0 = 1", 500, 330, H),
        code("e", "uniform guess over V words: V", 500, 410, H)),
      [
        R("Raise e to the average surprise: e^1.213 = 3.36. The model behaves as if torn between about 3.4 equally likely tokens each time.", [mark("a")]),
        R("Your teacher's numbers: average 1.2 gives e^1.2 = 3.32. The sample paper's 0.693 gives exactly 2, ++because ln 2 = 0.693++.", [unmark("a"), appear("b", "c")]),
        R("Two anchors. A model always certain and right has surprise 0, so the number is 1, the best possible. A model guessing evenly over V words gets V.", [appear("d", "e")]),
      ], { source: `${NOTES} p. 21 Part B Q5; ${SP} Section A Q23` }),
    S("c04-name", "name", "Name it: perplexity and cross-entropy",
      st(code("f", "PPL = exp( −(1/N) Σ ln P(xᵢ | x<ᵢ) )", 500, 100, H),
        code("g", "= e^(average cross-entropy)", 500, 190, H), label("h", "x<ᵢ: all tokens before token i", 500, 270, H)),
      [
        R("The number is **perplexity**, written PPL. The average surprise is the **cross-entropy** loss, also called the negative log-likelihood. The lecture writes it as this formula.", [appear("f", "g", "h"), mark("f")]),
        R("Read it right to left: chance of each token given those before it, take ln, average over N tokens, flip the sign, raise e to it. ++Lower perplexity means the model gave the real text higher probability.++", [unmark("f"), mark("g")]),
      ], { source: `${NOTES} p. 15 §5.3` }),
    S("c04-watch", "watchout", "Watch out: low perplexity is not truth",
      st(code("t1", "'The Moon is made of cheese.'", 500, 120), label("t1l", "fluent, common phrase → low PPL", 500, 180, { tone: "trap", hidden: true }),
        code("t2", "tokenizer A: 4 tokens · tokenizer B: 7 tokens", 500, 300, H), label("t2l", "different tokens → not comparable", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Perplexity only says the text looked likely to the model. A fluent false sentence can score low. !!It does not measure helpfulness, truth or safety.!!", [appear("t1l")]),
        R("And two models with different tokenizers cut the same text into different tokens, so their per-token perplexities cannot be compared. Use the same tokenizer, data and conditions.", [appear("t2", "t2l")], "Kam perplexity = fluent, sach nahi."),
      ], { source: `${NOTES} p. 15 §5.3 and checkpoint p. 17` }),
    S("c04-check", "check", "Check: perplexity from chances",
      st(code("g", "four tokens, each given chance 0.25", 500, 250)),
      [R("Each surprise is −ln 0.25 = 1.386. Find the perplexity.")],
      {
        check: {
          prompt: "A model gives each of 4 tokens a chance of 0.25. What is its perplexity on them?",
          options: ["4", "1.386", "0.25", "16"],
          answer: 0,
          why: "Average surprise = 1.386 nats, because every token has the same surprise. Perplexity = e^1.386 = 4. That fits the meaning: a chance of 1/4 each time is like being torn between 4 equally likely tokens.",
          wrong: { 1: "1.386 is the average cross-entropy. Perplexity raises e to it.", 2: "0.25 is one token's chance. Perplexity is the number of equally likely choices, 1/0.25.", 3: "16 squares 4. Perplexity is e^1.386 = 4." },
        },
        source: "New example, Sample Paper Section A Q23 style",
      }),
    S("c04-exam", "exam", "Exam line: perplexity",
      st(code("a", "loss L nats → PPL = e^L", 500, 200), code("b", "0.693 → 2 · 1.2 → 3.32", 500, 290)),
      [
        R("[[Given an average loss L in nats, PPL = e^L; given chances, average −ln P, then exponentiate. Add one line: lower is better, but it is not a measure of truth.]]"),
        R("For 'why is perplexity insufficient for an assistant?': it measures prediction fit, not truth, helpfulness, safety or instruction following."),
      ], { source: `${NOTES} pp. 15, 17, 21` }),
  ]);

// =====================================================================
// c05 · BLEU: clipping and the brevity penalty
// =====================================================================
tables.clip = {
  corner: "word", cols: ["in candidate", "in reference", "counted"],
  rows: [
    { head: "the", cells: ["3", "1", "1"] },
    { head: "cat", cells: ["1", "1", "1"] },
    { head: "total", cells: ["4", "", "2"] },
  ],
};
tables.bleu2 = {
  corner: "unit", cols: ["candidate has", "matches", "share"],
  rows: [
    { head: "single words", cells: ["6: the cat is on the mat", "the ×2, cat, on, mat = 5", "5/6 = 0.833"] },
    { head: "word pairs", cells: ["5: the cat, cat is, is on, on the, the mat", "the cat, on the, the mat = 3", "3/5 = 0.600"] },
  ],
};
C("c05", "BLEU: clipping and the brevity penalty",
  "BLEU = BP × (p₁ … p_N)^(1/N), with clipped n-gram precision pₙ and BP = 1 if c > r, else exp(1 − r/c); designed for translation; paraphrase-sensitive.",
  [
    S("c05-why", "why", "Scoring a translation by its words",
      st(code("ref", "reference: the cat sat on the mat", 500, 90), code("cand", "candidate: the cat is on the mat", 500, 180),
        label("q", "what share of the candidate's words are in the reference?", 500, 290, { tone: "look", hidden: true })),
      [
        R("A machine translates a sentence. A human's translation of the same sentence is the reference. The machine's output is the candidate.", [mark("ref", "cand")]),
        R("A quick, automatic score: ==what share of the candidate's words also appear in the reference?== That is a precision, like the checker's in the confusion-matrix concept. This score is built for translation and is computed with no human in the loop.", [unmark("ref", "cand"), appear("q")]),
      ], { source: `${NOTES} p. 15 §5.3` }),
    S("c05-build1", "build", "Fix 1: count a word only as often as the reference has it",
      tbl("clip", { hidden: ["the:counted", "cat:counted", "total:counted"], reason: "candidate: the the the cat · reference: the cat sat" }),
      [
        R("Sample Paper Q40. Candidate 'the the the cat', reference 'the cat sat'. Every candidate word appears in the reference, so the naive share is 4/4 = 1. A perfect score for rubbish!", [mark("the:in candidate")]),
        R("The fix: ++count each word at most as many times as it appears in the reference++. 'the' is in the reference once, so only 1 of its 3 copies counts. 'cat' counts 1.", [unmark("the:in candidate"), appear("the:counted", "cat:counted"), mark("the:counted")]),
        R("Counted: 2 out of 4 candidate words. Share = 2/4 = 0.5, option (C).", [unmark("the:counted"), appear("total:counted"), set("reason", "2 counted / 4 candidate words = 0.5")]),
      ], { source: `${SP} Section A Q40` }),
    S("c05-build2", "build", "Single words and word pairs, then combine",
      tbl("bleu2", { hidden: [...cells(["single words", "word pairs"], ["matches", "share"]), "word pairs", "word pairs:candidate has"], reason: "reference: the cat sat on the mat" }),
      [
        R("Single words of 'the cat is on the mat': the ×2, cat, on, mat match (the reference has 'the' twice). 'is' does not. Share 5/6 = 0.833.", [appear("single words:matches", "single words:share")]),
        R("Word order matters too, so also count ==pairs of neighbouring words==. The candidate has 5 pairs; 'the cat', 'on the', 'the mat' are in the reference. Share 3/5 = 0.600.", [appear("word pairs", "word pairs:candidate has", "word pairs:matches", "word pairs:share")]),
        R("Combine with a geometric mean: √(0.833 × 0.600) = √0.5 = 0.707. Both sentences have 6 words, so no length issue.", [set("reason", "√(0.833 × 0.600) = √0.5 = 0.707")]),
      ], { source: "Block 12 notes, Example 2 (new example)" }),
    S("c05-build3", "build", "Fix 2: punish answers that are too short",
      st(code("c", "candidate: the cat sat   (c = 3)", 500, 60), code("r", "reference: the cat sat on the mat   (r = 6)", 500, 140),
        code("s", "shares: 3/3 = 1 · 2/2 = 1", 500, 230, H),
        code("p", "penalty = e^(1 − r/c) = e^(1 − 6/3) = e^(−1)", 500, 320, H), label("pv", "= 0.368", 500, 375, H),
        code("f", "score = 0.368 × √(1 × 1) = 0.368", 500, 460, H)),
      [
        R("A share only looks at what the candidate said. Say very little, and you are never wrong: 'the cat sat' gets 3/3 and 2/2, both perfect.", [appear("s"), mark("s")]),
        R("So a penalty multiplies the score when the candidate is not longer than the reference: e^(1 − r/c), with c the candidate length and r the reference length.", [unmark("s"), appear("p", "pv")]),
        R("Here e^(1 − 6/3) = e^(−1) = 0.368, so the score falls from 1 to ++0.368++. When c > r, the penalty is 1: no penalty.", [appear("f")]),
      ], { source: "Block 12 notes, Why BP is needed" }),
    S("c05-name", "name", "Name it: n-grams, BLEU, clipping, brevity penalty",
      st(code("a", "pₙ = clipped n-gram matches / candidate n-grams", 500, 80, H),
        code("b", "BP = 1 if c > r, else exp(1 − r/c)", 500, 180, H),
        code("c", "BLEU-N = BP × (p₁ · p₂ ⋯ p_N)^(1/N)", 500, 280, H)),
      [
        R("A run of n neighbouring words is an **n-gram**: single words are 1-grams (unigrams), pairs are 2-grams (bigrams). The score is **BLEU**.", []),
        R("Capping a word's count at its count in the reference is **clipping**, which gives the modified n-gram precision pₙ.", [appear("a"), mark("a")]),
        R("The short-answer penalty is the **brevity penalty**, BP. BLEU-N multiplies BP by the geometric mean of p₁ to p_N; we computed BLEU-2 = 0.707.", [unmark("a"), appear("b", "c"), mark("b", "c")]),
      ], { source: `${NOTES} p. 15 §5.3; block 12 notes formulas` }),
    S("c05-watch", "watchout", "Watch out: r/c, and paraphrases",
      st(code("ok", "BP = exp(1 − r/c)", 330, 90), code("no", "exp(1 − c/r) ✗", 720, 90, { tone: "trap", hidden: true }),
        code("p1", "reference: the cat sat on the mat", 500, 250), code("p2", "candidate: a feline rested on the rug", 500, 330, H),
        label("pl", "same meaning, few shared words → low BLEU", 500, 410, { tone: "trap", hidden: true })),
      [
        R("Trap 1: writing the penalty upside down. It is exp(1 − r/c), reference over candidate, and only when c ≤ r. !!c/r would turn the penalty into a bonus.!!", [mark("ok"), appear("no")]),
        R("Trap 2: BLEU only counts shared words. A correct paraphrase shares just 'on the', so it scores low. ++BLEU is paraphrase-sensitive++, as the lecture's table says.", [unmark("ok"), appear("p2", "pl")], "BLEU words ginta hai, meaning nahi."),
      ], { source: `${NOTES} p. 15 §5.3 table` }),
    S("c05-check", "check", "Check: the brevity penalty",
      st(code("g", "reference r = 6 words · candidate c = 5 words", 500, 250)),
      [R("The candidate is shorter, so the penalty applies. Use e^(−0.2) = 0.819 if you need it.")],
      {
        check: {
          prompt: "Reference 6 words, candidate 5 words. What is the brevity penalty?",
          options: ["0.819", "1.000", "1.181", "0.833"],
          answer: 0,
          why: "c = 5 is not greater than r = 6, so BP = exp(1 − r/c) = exp(1 − 6/5) = exp(−0.2) = 0.819. The candidate loses about a fifth of its score for being one word short.",
          wrong: { 1: "BP = 1 only when the candidate is longer than the reference. Here c = 5 ≤ r = 6.", 2: "1.181 is exp(1 − c/r) = exp(1/6), the formula upside down. BP is never above 1.", 3: "0.833 is c/r = 5/6, a plain ratio. BP uses the exponential exp(1 − r/c)." },
        },
        source: "Block 12 notes, Practice Q2",
      }),
    S("c05-exam", "exam", "Exam line: BLEU",
      st(code("a", "list n-grams → clip → pₙ → BP → combine", 500, 250)),
      [
        R("[[For BLEU, list the candidate n-grams, clip each count to the reference, write each pₙ, then BP = exp(1 − r/c) if c ≤ r, then BLEU = BP × geometric mean.]]"),
        R("In a comparison, say: BLEU is precision-based with a brevity penalty, made for machine translation, and it penalises valid paraphrases."),
      ], { source: `${SP} Section A Q40; Section B Q17(b)` }),
  ]);

// =====================================================================
// c06 · ROUGE-1, ROUGE-2, ROUGE-L
// =====================================================================
tables.r1 = {
  corner: "step", cols: ["working", "value"],
  rows: [
    { head: "shared words", cells: ["the ×2, cat, on, mat", "5"] },
    { head: "recall", cells: ["5 ÷ 6 reference words", "0.833"] },
    { head: "precision", cells: ["5 ÷ 7 candidate words", "0.714"] },
    { head: "F1", cells: ["2 × 0.714 × 0.833 ÷ 1.548", "0.769"] },
  ],
};
tables.r2 = {
  corner: "step", cols: ["working", "value"],
  rows: [
    { head: "shared pairs", cells: ["the cat, on the, the mat", "3"] },
    { head: "recall", cells: ["3 ÷ 5 reference pairs", "0.600"] },
    { head: "precision", cells: ["3 ÷ 6 candidate pairs", "0.500"] },
    { head: "F1", cells: ["2 × 0.5 × 0.6 ÷ 1.1", "0.545"] },
  ],
};
const R1H = ["shared words", "recall", "precision", "F1"], R2H = ["shared pairs", "recall", "precision", "F1"];
C("c06", "ROUGE-1, ROUGE-2 and ROUGE-L",
  "ROUGE-N recall = overlapping n-grams / reference n-grams, precision = / candidate n-grams, F1 = 2PR/(P + R); ROUGE-L uses the longest common subsequence; overlap does not prove facts.",
  [
    S("c06-why", "why", "Scoring a summary by what it covers",
      st(code("ref", "reference: the cat sat on the mat", 500, 90), code("cand", "candidate: the cat is on the mat today", 500, 180),
        label("q", "how much of the reference did it cover?", 500, 290, { tone: "look", hidden: true })),
      [
        R("For a summary, the worry is different. A summary that ==leaves out== key points of the reference summary is bad, even if all its own words are fine.", [mark("ref")]),
        R("So this score asks first ++how much of the reference the candidate covered++: a recall. Precision and F1 are reported beside it. This pair is Sample Paper Q17(a), a long question.", [unmark("ref"), appear("q")]),
      ], { source: `${NOTES} p. 15 §5.3; ${SP} Section B Q17(a)` }),
    S("c06-build1", "build", "Single words: recall, precision, F1",
      tbl("r1", { hidden: [...cells(R1H, ["working", "value"]), ...R1H.slice(1)] }),
      [
        R("Shared single words, clipped as in BLEU: the ×2, cat, on, mat. That is 5. 'sat' was missed; 'is' and 'today' are extra.", [appear("shared words:working", "shared words:value")]),
        R("Recall divides by the ==reference== length, 6 words: 5/6 = 0.833. Precision divides by the candidate length, 7 words: 5/7 = 0.714.", [appear("recall", "precision", ...cells(["recall", "precision"], ["working", "value"]))]),
        R("F1 = 2 × 0.714 × 0.833 ÷ (0.714 + 0.833) = 0.769. ++All three numbers, labelled, earn the marks.++", [appear("F1", "F1:working", "F1:value")]),
      ], { source: `${SP} Section B Q17(a); block 12 notes Example 3` }),
    S("c06-build2", "build", "Word pairs",
      tbl("r2", { hidden: [...cells(R2H, ["working", "value"]), ...R2H.slice(1)] }),
      [
        R("Now neighbouring pairs. The candidate has 6 pairs; the reference has 5. Shared: 'the cat', 'on the', 'the mat'. That is 3.", [appear("shared pairs:working", "shared pairs:value")]),
        R("Recall 3/5 = 0.600, precision 3/6 = 0.500, F1 = 0.545. ++Pairs are stricter++ because the swapped 'sat' → 'is' breaks two pairs at once.", [appear("recall", "precision", "F1", ...cells(["recall", "precision", "F1"], ["working", "value"]))]),
      ], { source: "Block 12 notes, Example 3" }),
    S("c06-build3", "build", "The longest in-order run",
      st(code("a", "ref:  the cat sat on the mat", 500, 50), code("b", "cand: the cat is on the mat today", 500, 115),
        label("ab", "longest in-order run: the cat … on the mat = 5 → F 0.769", 500, 170, { tone: "reason", hidden: true }),
        code("p", "ref: police killed the gunman", 500, 260, H),
        code("pa", "A: police kill the gunman   → 3 → 0.75", 500, 340, H),
        code("pb", "B: the gunman kill police   → 2 → 0.50", 500, 420, H),
        label("pl", "same 3 shared words (0.75 each), but B scrambles the order", 500, 490, { tone: "trap", hidden: true })),
      [
        R("A third version finds the longest run of words that appear in both ==in the same order==, gaps allowed. Here 'the cat on the mat', 5 words, so again 5/6 and 5/7, F 0.769.", [appear("ab")]),
        R("Where it differs: reference 'police killed the gunman'. A keeps 'police … the gunman' in order: run 3, recall 3/4 = 0.75.", [appear("p", "pa")]),
        R("B, 'the gunman kill police', shares the same 3 words, so single words give 0.75 too. But its longest in-order run is just 'the gunman': 2/4 = 0.50. ++Order changed the meaning, and this score noticed.++", [appear("pb", "pl")]),
      ], { source: "Block 12 notes, Example 3 (classic example)" }),
    S("c06-name", "name", "Name it: ROUGE-N, ROUGE-L, LCS",
      st(code("a", "recall = overlap ÷ reference n-grams", 500, 80, H), code("b", "precision = overlap ÷ candidate n-grams", 500, 170, H),
        code("c", "ROUGE-L: LCS ÷ reference length (R)", 500, 280, H)),
      [
        R("This family is **ROUGE**, made for summaries. Counting n-grams is **ROUGE-N**: ROUGE-1 for single words (0.769) and ROUGE-2 for pairs (0.545).", [appear("a", "b"), mark("a", "b")]),
        R("The longest in-order run with gaps is the **LCS**, the longest common subsequence. The version built on it is **ROUGE-L**: R = LCS / reference length, P = LCS / candidate length.", [unmark("a", "b"), appear("c"), mark("c")]),
      ], { source: `${NOTES} p. 15 §5.3` }),
    S("c06-watch", "watchout", "Watch out: high overlap, opposite meaning",
      st(code("r", "reference: the students passed the exam", 500, 100), code("c", "candidate: the students failed the exam", 500, 180),
        label("v", "ROUGE-1: 4 of 5 each way → P = R = F1 = 0.8", 500, 270, { tone: "trap", hidden: true }),
        label("l", "surface overlap does not prove factual correctness", 500, 340, { tone: "reason", hidden: true })),
      [
        R("One word differs, and it flips the meaning. Yet 4 of 5 words are shared both ways, so ROUGE-1 = 0.8. !!A high score for a wrong summary.!!", [mark("c"), appear("v")]),
        R("Your teacher's line: ++surface overlap does not prove factual correctness++. Also keep the denominators straight: recall divides by the reference, precision by the candidate.", [unmark("c"), appear("l")], "Shabd mile, matlab ulta: ROUGE ko pata nahi chalta."),
      ], { source: `${NOTES} p. 15; block 12 notes Practice Q3` }),
    S("c06-check", "check", "Check: ROUGE-1 recall",
      st(code("r", "reference: the cat sat on the mat", 500, 200), code("c", "candidate: the cat on the mat", 500, 290)),
      [R("Count the shared words with clipping, then divide by the right length.")],
      {
        check: {
          prompt: "What is the ROUGE-1 recall of this candidate?",
          options: ["5/6 = 0.833", "5/5 = 1.000", "5/11 = 0.455", "6/5 = 1.200"],
          answer: 0,
          why: "Shared words: the ×2, cat, on, mat = 5; only 'sat' is missing. Recall divides by the reference length, 6 words: 5/6 = 0.833. Precision would divide by the candidate's 5 words and be 1.0. Recall is below 1 because one reference word was not covered.",
          wrong: { 1: "5/5 divides by the candidate length. That is precision, not recall.", 2: "5/11 divides by both lengths added. ROUGE recall uses the reference length alone.", 3: "6/5 is upside down. A recall can never be above 1." },
        },
        source: "Block 12 notes, Practice Q2 pair",
      }),
    S("c06-exam", "exam", "Exam line: ROUGE",
      st(code("a", "overlap → R (÷ ref) → P (÷ cand) → F1", 500, 250)),
      [
        R("[[For ROUGE, list the shared n-grams with clipping, then R = overlap ÷ reference count, P = overlap ÷ candidate count, F1 = 2PR/(P + R). Label all three.]]"),
        R("Sample Q17(a) answer: overlap 5, P = 5/7 = 0.714, R = 5/6 = 0.833, F1 = 0.769. Add one line: ROUGE is recall-oriented, used for summarisation, and does not prove facts."),
      ], { source: `${SP} Section B Q17(a)` }),
  ]);

// =====================================================================
// c07 · BERTScore and the metric comparison
// =====================================================================
tables.bs = {
  corner: "candidate \\ reference", cols: ["car", "halted", "row best"],
  rows: [
    { head: "automobile", cells: ["0.9", "0.1", "0.9"] },
    { head: "stopped", cells: ["0.2", "0.8", "0.8"] },
    { head: "suddenly", cells: ["0.4", "0.3", "0.4"] },
    { head: "column best", cells: ["0.9", "0.8", ""] },
  ],
};
tables.cmp = {
  corner: "metric", cols: ["captures", "misses", "typical use"],
  rows: [
    { head: "Perplexity", cells: ["token prediction fit", "usefulness, truth", "language-model quality"] },
    { head: "BLEU", cells: ["n-gram precision + BP", "paraphrases", "machine translation"] },
    { head: "ROUGE", cells: ["n-gram / LCS overlap (recall)", "facts", "summarisation"] },
    { head: "BERTScore", cells: ["meaning similarity", "subtle factual errors", "paraphrase-tolerant comparison"] },
  ],
};
const BSR = ["automobile", "stopped", "suddenly"];
C("c07", "BERTScore, and the four metrics compared",
  "BERTScore matches each token to its most similar token on the other side by cosine of contextual embeddings: P over candidate tokens, R over reference tokens, F = 2PR/(P + R); paraphrase-aware, but can miss factual errors.",
  [
    S("c07-why", "why", "Right meaning, different words",
      st(code("r", "reference: car halted", 500, 100), code("c", "candidate: automobile stopped suddenly", 500, 180),
        label("v", "shared words: none → ROUGE-1 = 0, BLEU = 0", 500, 270, { tone: "trap", hidden: true }),
        label("w", "we want to match meanings, not spellings", 500, 350, { tone: "look", hidden: true })),
      [
        R("BLEU and ROUGE match exact words. Here the candidate means almost the same as the reference, but ==not one word is shared==.", [mark("r", "c")]),
        R("So both scores are 0, and they would call a good paraphrase useless. We need a score that ++matches meanings++, so 'automobile' can count for 'car'.", [unmark("r", "c"), appear("v", "w")]),
      ], { source: `${NOTES} p. 15 §5.3 (new example)` }),
    S("c07-build1", "build", "Turn each token into a vector",
      st(chip("t1", "automobile", 200, 120), chip("t2", "car", 200, 300),
        box("m", "contextual model (BERT)", 520, 210),
        code("v1", "[0.81, 0.12, …]", 850, 120, H), code("v2", "[0.79, 0.15, …]", 850, 300, H),
        label("cs", "cosine(automobile, car) = 0.9", 520, 400, { tone: "reason", hidden: true })),
      [
        R("Feed every token of both sentences through a contextual model like BERT (block 06). Each token comes out as a vector that depends on its sentence.", [arrow("t1", "m"), arrow("t2", "m")]),
        R("Tokens with similar meaning get vectors pointing in similar directions.", [appear("v1", "v2"), arrow("m", "v1"), arrow("m", "v2")]),
        R("Compare two vectors with cosine similarity, from block 10: near 1 means the same direction. Here 'automobile' and 'car' score 0.9, ++close in meaning though spelt differently++.", [appear("cs")]),
      ], { source: `${NOTES} p. 15 §5.3` }),
    S("c07-build2", "build", "Best match for every token",
      tbl("bs", { hidden: [...cells(BSR, ["row best"]), "column best", ...cells(["column best"], ["car", "halted", "row best"])], reason: "cosines between token vectors (toy numbers)" }),
      [
        R("A table of cosines: candidate tokens in rows, reference tokens in columns. For each candidate token, take its ==best match== in its row: 0.9, 0.8, 0.4.", [appear(...cells(BSR, ["row best"]))]),
        R("Average them: (0.9 + 0.8 + 0.4)/3 = 0.70. This asks 'is each candidate token backed by the reference?', a precision.", [set("reason", "P = (0.9 + 0.8 + 0.4) / 3 = 0.70")]),
        R("For each reference token, take its best in its column: 0.9, 0.8. Average: 0.85, a recall: 'is each reference token covered?'", [appear("column best", "column best:car", "column best:halted", "column best:row best"), set("reason", "R = (0.9 + 0.8) / 2 = 0.85")]),
        R("Combine as before: 2 × 0.70 × 0.85 ÷ 1.55 = 0.768. 'suddenly' had no good partner, so ++precision is the lower one++.", [set("reason", "F = 2 × 0.70 × 0.85 / 1.55 = 0.768")]),
      ], { source: "Block 12 notes, BERTScore toy example (new example)" }),
    S("c07-build3", "build", "Similar meaning, wrong fact",
      st(code("r", "reference: The meeting is on Monday.", 500, 100), code("c", "candidate: The meeting is on Tuesday.", 500, 180),
        label("a", "every token matches itself: 1.0", 500, 260, H), label("b", "Monday ↔ Tuesday: both weekdays, high cosine", 500, 320, { tone: "trap", hidden: true }),
        label("v", "score near 1, yet the answer is wrong", 500, 390, { tone: "trap", hidden: true })),
      [
        R("Now the opposite problem. Four of the five tokens match exactly. And 'Monday' and 'Tuesday' appear in very similar sentences, so their vectors are close too.", [appear("a", "b")]),
        R("The score comes out high, but the candidate gives the wrong day. !!Similar meaning is not the same fact.!! Your teacher's notes warn that this score can still rate a semantically similar yet factually wrong answer highly.", [appear("v")]),
      ], { source: `${NOTES} p. 15 §5.3` }),
    S("c07-name", "name", "Name it: BERTScore",
      st(code("a", "P = avg over candidate tokens of max cosine", 500, 90, H), code("b", "R = avg over reference tokens of max cosine", 500, 180, H),
        code("c", "F = 2PR / (P + R)", 500, 270, H)),
      [
        R("This score is **BERTScore**. It compares contextual token embeddings of the candidate and the reference, matching each token greedily to its most similar partner by cosine.", [appear("a", "b", "c")]),
        R("Precision averages the best matches of the candidate's tokens; recall those of the reference's tokens; F combines them. It ++recognises paraphrases better than exact n-gram matching++, but can miss subtle factual errors.", [mark("a", "b")], "BERTScore meaning dekhta hai, fact nahi."),
      ], { source: `${NOTES} p. 15 §5.3` }),
    S("c07-name2", "name", "The four metrics side by side",
      tbl("cmp", { hidden: cells(["Perplexity", "BLEU", "ROUGE", "BERTScore"], ["captures", "misses", "typical use"]) }),
      [
        R("Your lecture's comparison table, row by row. Perplexity: prediction fit, used for language models; it misses usefulness and truth. BLEU: n-gram precision with a brevity penalty, for translation; it misses paraphrases.", [appear(...cells(["Perplexity", "BLEU"], ["captures", "misses", "typical use"]))]),
        R("ROUGE: overlap, recall-oriented, for summaries; it does not prove facts. BERTScore: meaning similarity, tolerant of paraphrase; it can miss subtle factual errors. ==None of the four checks truth.==", [appear(...cells(["ROUGE", "BERTScore"], ["captures", "misses", "typical use"]))]),
      ], { source: `${NOTES} p. 15 metric table` }),
    S("c07-check", "check", "Check: which metric credits a paraphrase?",
      st(code("r", "reference: the car is fast", 500, 200), code("c", "candidate: the automobile is quick", 500, 290)),
      [R("Same meaning, two words swapped for synonyms. Which metric gives the most credit?")],
      {
        check: {
          prompt: "Which metric gives this paraphrase the most credit, and why?",
          options: ["BERTScore, because it matches tokens by the similarity of their contextual embeddings", "BLEU, because its brevity penalty rewards candidates of equal length", "ROUGE-1, because it counts every shared word in the reference", "Perplexity, because a fluent paraphrase is always rated as correct"],
          answer: 0,
          why: "BERTScore embeds each token and matches it to its most similar partner by cosine, so 'automobile' ↔ 'car' and 'quick' ↔ 'fast' score high. BLEU and ROUGE only count exact shared words (here 'the' and 'is'), so they give partial credit at best. Perplexity has no reference at all.",
          wrong: { 1: "The brevity penalty only stops short answers from scoring high. BLEU still counts exact words, so 'automobile' earns nothing.", 2: "ROUGE-1 counts exact shared words only: 'the' and 'is'. The synonyms earn nothing.", 3: "Perplexity measures how likely the text looks to a model. It never compares with a reference or checks correctness." },
        },
        source: `${SP} Section B Q17(b) style`,
      }),
    S("c07-exam", "exam", "Exam line: compare the metrics",
      st(code("a", "BLEU: precision + BP · translation", 500, 160), code("b", "ROUGE: recall, LCS · summarisation", 500, 250), code("c", "BERTScore: meaning · paraphrases", 500, 340)),
      [
        R("[[Q17(b): BLEU is n-gram precision with a brevity penalty, for translation; ROUGE is recall-oriented n-gram or LCS overlap, for summaries; BERTScore compares contextual embeddings and tolerates paraphrases.]]"),
        R("Then the shared weakness: none of them checks facts. That sentence leads straight into part (c), why humans and judges are still needed."),
      ], { source: `${SP} Section B Q17(b); ${NOTES} p. 15` }),
  ]);

// =====================================================================
// c08 · Human evaluation (gap item) and LLM-as-a-judge
// =====================================================================
C("c08", "Human evaluation and LLM-as-a-judge",
  "Human evaluation (rubric, independent raters, adjudication; pairwise, Likert, expert, blind) is the reference standard but slow and costly; an LLM judge scales but has position, verbosity, style and self-preference bias, so calibrate it against human labels.",
  [
    S("c08-why", "why", "When the metrics are not enough",
      st(code("q", "Is this answer helpful, polite and safe?", 500, 100),
        label("m", "word-overlap and similarity scores: no idea", 500, 190, { tone: "trap", hidden: true }),
        chip("p", "people", 300, 320, H), chip("l", "another LLM", 700, 320, H)),
      [
        R("Every metric so far compares words or vectors with a reference. None can tell whether an answer is ==helpful, polite, safe or truly correct==.", [appear("m")]),
        R("For those, someone has to read the answer and judge it. Two options: ++ask people++, or ask another, stronger LLM to do the reading. Sample Paper Q17(c) asks why both are still needed.", [appear("p", "l")]),
      ], { source: `${NOTES} p. 16 §5.4–5.5; ${SP} Section B Q17(c)` }),
    S("c08-build1", "build", "People with a scoring guide",
      st(code("g", "guide: 5 = correct, complete, cites the policy", 500, 50),
        code("g2", "       3 = mostly right, misses a step", 500, 110),
        code("g3", "       1 = wrong or unsafe", 500, 170),
        chip("r1", "rater A: 4", 200, 290, H), chip("r2", "rater B: 5", 500, 290, H), chip("r3", "rater C: 2", 800, 290, H),
        label("d", "A and B agree; C differs by 2–3 points", 500, 370, { tone: "trap", hidden: true }),
        box("s", "a senior reviewer settles it", 500, 460, H)),
      [
        R("Step 1: write a scoring guide, so every rater means the same thing by each score. Here each answer gets 1 to 5.", [mark("g")]),
        R("Step 2: give a representative sample of answers to several raters who work ++independently++, without seeing each other's marks. One answer gets 4, 5 and 2.", [unmark("g"), appear("r1", "r2", "r3")]),
        R("Step 3: disagreements like rater C's are not simply averaged away. A senior reviewer reads the answer and the guide, and decides.", [appear("d", "s"), arrow("r3", "s")]),
      ], { source: `${NOTES} p. 16 §5.4` }),
    S("c08-build2", "build", "Which of two? Hide the names. Count agreement",
      st(code("pa", "answer X  vs  answer Y  → which is better?", 500, 50),
        label("ph", "model names hidden · order shuffled", 500, 105, { tone: "reason", hidden: true }),
        code("w", "model 1 preferred in 62 of 100 pairs", 500, 175, H),
        code("ex", "medical answer → a doctor rates it", 500, 255, H),
        code("ag", "2 raters agree on 8 of 10 = 0.8", 500, 345, H),
        code("ch", "corrected: (0.8 − 0.5)/(1 − 0.5) = 0.6", 500, 425, H),
        label("chl", "0.5 = agreement expected by pure chance", 500, 480, { tone: "reason", hidden: true })),
      [
        R("Often it is easier to ask 'which of these two answers is better?' than to give a number. We hide which model wrote which and shuffle the order, so raters cannot favour a name.", [mark("pa"), appear("ph")]),
        R("Count the wins: 62 of 100. For specialist topics like medicine or law, only domain experts can spot subtle errors.", [unmark("pa"), appear("w", "ex")]),
        R("Do raters agree? Two agree on 8 of 10 answers. If chance alone would give 0.5, the corrected agreement is (0.8 − 0.5)/(1 − 0.5) = 0.6.", [appear("ag", "ch", "chl")]),
      ], { source: `${NOTES} p. 16 §5.4; agreement numbers are a new example` }),
    S("c08-build3", "build", "An LLM reads and scores",
      st(box("j", "strong LLM + scoring guide", 500, 70),
        code("o1", "order X, Y  → 'X is better'", 500, 190, H),
        code("o2", "order Y, X  → 'Y is better'", 500, 270, H),
        label("f", "verdict followed the first slot, not the answer", 500, 350, { tone: "trap", hidden: true }),
        code("s", "fix: run both orders; count only agreeing verdicts", 500, 450, H)),
      [
        R("People are slow and costly. So we give a strong LLM the same scoring guide and ask it to score or compare answers. It is fast, cheap, and handles open-ended answers.", [mark("j")]),
        R("But test it. Show X first: it prefers X. Swap the order, same two answers: now it prefers Y, the one shown first.", [unmark("j"), appear("o1", "o2")]),
        R("!!The verdict followed the slot, not the answer.!! So always run both orders and keep only verdicts that agree.", [appear("f", "s")]),
      ], { source: `${NOTES} p. 16 §5.5 (swap test is a new example)` }),
    S("c08-build4", "build", "More leanings, and checking against people",
      st(code("v", "prefers the longer answer", 500, 50), code("sy", "prefers confident, well-formatted text", 500, 120),
        code("sp", "prefers answers from its own model family", 500, 190), code("de", "misses subtle errors in specialist content", 500, 260),
        code("c", "on 100 human-labelled items: agrees on 85", 500, 360, H),
        label("cl", "audit the 15 disagreements; require quoted evidence", 500, 420, { tone: "reason", hidden: true })),
      [
        R("Your teacher lists more leanings. The LLM reader tends to prefer longer answers, confident and well-formatted text, and answers from its own model family. It may also lack domain expertise.", [mark("v", "sy", "sp")]),
        R("So before trusting it, ++compare it with people++: on 100 answers already scored by humans, it agrees on 85. Study the 15 disagreements.", [unmark("v", "sy", "sp"), appear("c", "cl")]),
        R("For factual or RAG answers, make it quote the evidence behind each verdict, not just state confidence.", []),
      ], { source: `${NOTES} p. 16 §5.5` }),
    S("c08-name1", "name", "Name it: human evaluation and its formats",
      st(code("a", "scoring guide → rubric", 500, 60, H), code("b", "1–5 scores → Likert scale", 500, 140, H),
        code("c", "which of two? → pairwise preference", 500, 220, H), code("d", "names hidden, order shuffled → blind", 500, 300, H)),
      [
        R("People judging outputs is **human evaluation**. The scoring guide is a **rubric**. Scores on a fixed scale like 1–5 are a **Likert scale**.", [appear("a", "b")]),
        R("Choosing the better of two answers is **pairwise preference**. Hiding model identity and randomising order is **blind evaluation**. These are the formats your lecture lists.", [appear("c", "d"), mark("c", "d")]),
      ], { source: `${NOTES} p. 16 §5.4` }),
    S("c08-name2", "name", "Name it: experts, settling, agreement, the LLM judge",
      st(code("a", "a doctor rates it → expert review", 500, 70, H), code("b", "senior reviewer decides → adjudication", 500, 160, H),
        code("c", "0.6 → inter-annotator agreement (κ)", 500, 250, H), code("d", "LLM with a rubric → LLM-as-a-judge", 500, 340, H)),
      [
        R("Domain experts for high-stakes topics is **expert review**. Settling disagreements is **adjudication**. How much raters agree, beyond chance, is **inter-annotator agreement**; our 0.6 is Cohen's kappa, κ.", [appear("a", "b", "c")]),
        R("A strong LLM scoring with a rubric is **LLM-as-a-judge**. Human evaluation is the reference standard, but it is slow, costly and hard to scale.", [appear("d"), mark("d")], "Insaan: sahi par mehenga. LLM judge: sasta par biased."),
      ], { source: `${NOTES} p. 16 §5.4–5.5; κ is beyond the notes` }),
    S("c08-name3", "name", "Name it: the judge's four biases",
      st(code("a", "slot shown first wins → position bias", 500, 80, H), code("b", "longer wins → verbosity bias", 500, 170, H),
        code("c", "confident format wins → style bias", 500, 260, H), code("d", "own family wins → self-preference bias", 500, 350, H),
        label("e", "fix: swap order · calibrate on human labels · demand evidence", 500, 450, { tone: "reason", hidden: true })),
      [
        R("The swap-test failure is **position bias**. Preferring longer answers is **verbosity bias**. Preferring confident, polished text is **style bias**. Preferring its own family's outputs is **self-preference bias**.", [appear("a", "b", "c", "d")]),
        R("The fixes: run both orders, calibrate against human labels (compare its verdicts with human scores) and audit disagreements, and ++require evidence-based justifications++.", [appear("e")]),
      ], { source: `${NOTES} p. 16 §5.5` }),
    S("c08-check", "check", "Check: Sample Paper Q41",
      st(box("j", "LLM-as-a-judge", 500, 250)),
      [R("Sample Paper Section A Q41. Pick the correct statement.")],
      {
        check: {
          prompt: "Which statement about using an LLM as a judge is correct?",
          options: ["It can show biases, such as favouring longer answers, so it should be validated against human judgements", "It is perfectly objective and needs no validation", "It cannot evaluate open-ended answers", "It requires a reference answer for every question"],
          answer: 0,
          why: "An LLM judge has verbosity, position, style and self-preference bias, so it is calibrated against human labels and its disagreements are audited. It is not objective. It can grade open-ended answers using a rubric, and it does not strictly need a reference answer, which is why it scales so well.",
          wrong: { 1: "No judge is perfectly objective. The lecture names four biases and says to calibrate against human labels.", 2: "Open-ended answers are exactly where an LLM judge helps: it reads them against a rubric.", 3: "It can score with only a rubric. Needing no reference is one of its strengths." },
        },
        source: `${SP} Section A Q41`,
      }),
    S("c08-exam", "exam", "Exam line: why humans and judges are still needed",
      st(code("a", "human: reference standard · slow, costly, disagree", 500, 200), code("b", "judge: scales · position, verbosity, style bias", 500, 290)),
      [
        R("[[Q17(c): metrics cannot judge helpfulness, safety or truth, so humans (rubric, blind, pairwise or Likert, experts) remain the reference standard; weakness: slow, costly, raters disagree.]]"),
        R("[[An LLM judge scales to thousands of answers; weakness: position, verbosity, style and self-preference bias, so calibrate it on human labels.]]"),
      ], { source: `${SP} Section B Q17(c); ${NOTES} p. 16` }),
  ]);

// =====================================================================
// c09 · Hallucination: definition, intrinsic vs extrinsic, types and causes
// =====================================================================
tables.types = {
  corner: "what goes wrong", cols: ["lecture's example"],
  rows: [
    { head: "invents a fact or entity", cells: ["a paper title or date that does not exist"] },
    { head: "says what the context does not", cells: ["an exception missing from the policy"] },
    { head: "cites a source that lacks it", cells: ["citing a page where the rule is absent"] },
    { head: "draws an invalid conclusion", cells: ["causation from correlation"] },
    { head: "sells a guess as certain", cells: ["guessing a current price"] },
  ],
};
const TYH = tables.types.rows.map((r) => r.head);
C("c09", "Hallucination: what it is, its types and causes",
  "A hallucination is generated content that is unsupported, fabricated or inconsistent with reliable evidence; intrinsic contradicts the source, extrinsic adds what the source cannot verify; five types; six causes.",
  [
    S("c09-why", "why", "Fluent, confident and made up",
      st(code("q", "Q: Give me a paper on BLEU for low-resource languages.", 500, 80),
        code("a", "A: 'Rao & Mehta (2019), ACL, pp. 112–120.'", 500, 170, H),
        label("x", "no such paper exists", 500, 250, { tone: "trap", hidden: true }),
        label("y", "real format, real-sounding names: very convincing", 500, 320, { tone: "reason", hidden: true })),
      [
        R("Ask a chatbot for a research paper. It replies at once with authors, a year, a venue and page numbers.", [appear("a")]),
        R("You search for it, and ==it does not exist==. The model made up every detail, and the format looked perfect. This is the most important failure our evaluation has to measure.", [appear("x", "y")]),
      ], { source: `${NOTES} p. 16 §5.6 (instructor's example: inventing a paper title)` }),
    S("c09-picture", "picture", "Picture a student who never leaves a blank",
      st(chip("s", "student", 200, 250), box("e", "exam: marks for writing anything", 600, 140),
        code("g", "'The battle was in 1764, led by…'", 600, 300, H), label("gl", "confident guess, never 'I don't know'", 600, 380, { tone: "trap", hidden: true })),
      [
        R("Picture a student in an exam where every written line might earn marks, and a blank earns nothing.", [arrow("s", "e")]),
        R("When they do not know, they write a confident, well-phrased guess. The exam ++rewarded fluent writing, not honesty++. An LLM is trained in a similar way, which is why it guesses so smoothly.", [appear("g", "gl")], "Kuch bhi likho, marks milenge: yahi aadat LLM mein hai."),
      ], { source: "Analogy from the block 12 notes" }),
    S("c09-build1", "build", "Contradicts the source, or adds to it",
      st(code("src", "source: The trial enrolled 120 patients.", 500, 50),
        code("a", "A: The trial enrolled 200 patients.", 500, 150, H), label("al", "clashes with the source", 500, 205, { tone: "trap", hidden: true }),
        code("b", "B: …120 patients and was funded by the WHO.", 500, 300, H), label("bl", "source never mentions funding: cannot be checked", 500, 355, { tone: "trap", hidden: true }),
        label("n", "B's addition might even be true, but the source cannot back it", 500, 450, { tone: "reason", hidden: true })),
      [
        R("A model must summarise a medical source. The two summaries go wrong in different ways.", [mark("src")]),
        R("Summary A says 200. The source says 120. ==A contradicts the source.==", [unmark("src"), appear("a", "al")]),
        R("Summary B keeps 120 but adds a funder. The source says nothing about funding, so nobody can check B against it.", [appear("b", "bl")]),
        R("B's extra claim might even be true. ++The problem is that the source does not support it.++", [appear("n")]),
      ], { source: `${SP} Section B Q18(a); block 12 notes (standard terms beyond the lecture)` }),
    S("c09-build2", "build", "Five ways an answer goes wrong",
      tbl("types", { hidden: cells(TYH, ["lecture's example"]) }),
      [
        R("Your lecture sorts these failures into five kinds. First, inventing a fact or entity, like our fake paper. Second, saying something the given context does not establish.", [appear(TYH[0] + ":lecture's example", TYH[1] + ":lecture's example")]),
        R("Third, citing a source that does not support the claim. Fourth, an invalid inference, such as claiming that one thing causes another just because they appear together.", [appear(TYH[2] + ":lecture's example", TYH[3] + ":lecture's example")]),
        R("Fifth, presenting a guess as certain, like stating today's price with no way to know it. ++Each kind needs a different check.++", [appear(TYH[4] + ":lecture's example")]),
      ], { source: `${NOTES} p. 16 §5.6 table` }),
    S("c09-build3", "build", "Six reasons it happens",
      st(chip("c1", "trained to continue", 250, 60), label("c1l", "next-token objective: likely ≠ true", 250, 115),
        chip("c2", "fact never learnt", 750, 60), label("c2l", "knowledge gap", 750, 115),
        chip("c3", "'Is it safe?'", 250, 220, H), label("c3l", "ambiguous prompt: what is 'it'?", 250, 275, H),
        chip("c4", "unlike training data", 750, 220, H), label("c4l", "distribution shift", 750, 275, H),
        chip("c5", "stale page fetched", 250, 380, H), label("c5l", "retrieval failure", 250, 435, H),
        chip("c6", "rewarded for answering", 750, 380, H), label("c6l", "pressure to answer", 750, 435, H)),
      [
        R("Why does it happen? First, the model is trained to predict ++a likely next token++; likely is not the same as true. Second, the fact may simply be missing from what it learnt.", [mark("c1", "c2")]),
        R("Third, a vague question makes it pick a meaning without evidence. Fourth, a question unlike its training data. That mismatch is called a distribution shift.", [unmark("c1", "c2"), appear("c3", "c3l", "c4", "c4l")]),
        R("Fifth, in RAG the search returns irrelevant, incomplete or stale passages. Sixth, the setup rewards always answering instead of an honest 'I don't know', just like our student.", [appear("c5", "c5l", "c6", "c6l")]),
      ], { source: `${NOTES} p. 16 §5.7` }),
    S("c09-name1", "name", "Name it: hallucination, intrinsic, extrinsic",
      st(code("d", "unsupported · fabricated · inconsistent with evidence", 500, 70, H),
        code("a", "A (200 vs 120) → intrinsic", 500, 180, H), code("b", "B (adds WHO) → extrinsic", 500, 260, H),
        code("g", "supported by the given sources → grounded", 500, 360, H)),
      [
        R("All of this is **hallucination**: generated content that is unsupported, fabricated or inconsistent with reliable evidence. In RAG, a claim the sources do not back is called unfaithful.", [appear("d"), mark("d")]),
        R("Summary A, which contradicts the source, is an **intrinsic hallucination**. Summary B, which adds what the source cannot verify, is an **extrinsic hallucination**.", [unmark("d"), appear("a", "b")]),
        R("An answer whose every claim is backed by the supplied sources is **grounded**; one that is not is ungrounded. Grounding is what RAG aims for.", [appear("g")]),
      ], { source: `${NOTES} p. 16 §5.6; ${SP} Section B Q18(a)` }),
    S("c09-name2", "name", "Name it: the five types",
      st(code("t1", "invents → factual fabrication", 500, 60, H), code("t2", "beyond the context → unsupported claim", 500, 150, H),
        code("t3", "wrong source → citation hallucination", 500, 240, H), code("t4", "invalid inference → reasoning error", 500, 330, H),
        code("t5", "guess as certain → overconfident uncertainty", 500, 420, H)),
      [
        R("The five rows have exam names. Inventing is **factual fabrication**. Going beyond the given context is an **unsupported claim**. Citing a source that does not back the claim is **citation hallucination**.", [appear("t1", "t2", "t3")]),
        R("An invalid inference is a **reasoning error**. A guess presented as certain is **overconfident uncertainty**. Learn them with the lecture's examples, because the paper asks for an example of each.", [appear("t4", "t5")]),
      ], { source: `${NOTES} p. 16 §5.6 table` }),
    S("c09-check", "check", "Check: intrinsic or extrinsic?",
      st(code("s", "source: The library opens at 9 am on weekdays.", 500, 200), code("a", "answer: Opens at 9 am; it has 2 lakh books.", 500, 290)),
      [R("Compare the answer with the source, claim by claim.")],
      {
        check: {
          prompt: "What kind of hallucination is the answer's second claim?",
          options: ["Extrinsic: it adds a fact the source cannot verify", "Intrinsic: it contradicts the source", "None: it is a fluent and useful addition", "Reasoning error: it draws a wrong conclusion"],
          answer: 0,
          why: "The opening time matches the source. The book count is never mentioned in the source, so it cannot be checked against it: an extrinsic hallucination, whether or not it is true. Intrinsic would need a clash, such as '10 am'.",
          wrong: { 1: "Nothing in the answer clashes with the source. 9 am matches. The book count is an addition, not a contradiction.", 2: "Fluent is not the test. A claim the source cannot support counts as a hallucination in a grounded system.", 3: "No conclusion is drawn from evidence here. A new fact is simply added." },
        },
        source: "New example, Sample Paper Section B Q18(a) style",
      }),
    S("c09-exam", "exam", "Exam line: define and classify",
      st(code("a", "definition · intrinsic vs extrinsic · 3 causes", 500, 250)),
      [
        R("[[Q18(a)(b): define hallucination as unsupported, fabricated or inconsistent content; give intrinsic (contradicts the source) and extrinsic (unverifiable addition) with the 120/200 example; explain three causes.]]"),
        R("Safe three causes: the next-token objective (likely ≠ true), knowledge gaps, and retrieval failure or pressure to answer."),
      ], { source: `${SP} Section B Q18(a), (b)` }),
  ]);

// =====================================================================
// c10 · Factuality vs faithfulness (gap item)
// =====================================================================
tables.quad = {
  corner: "case", cols: ["source says", "answer says", "matches source?", "true in world?"],
  rows: [
    { head: "1", cells: ["Paris", "Paris", "✓", "✓"] },
    { head: "2", cells: ["Rome", "Rome", "✓", "✗"] },
    { head: "3", cells: ["(nothing)", "Paris", "✗", "✓"] },
    { head: "4", cells: ["Paris", "Berlin", "✗", "✗"] },
  ],
};
const QC = ["matches source?", "true in world?"];
C("c10", "Factuality vs faithfulness",
  "Factuality: is the claim true in the real world? Faithfulness: is it supported by the supplied source? They are independent: a wrong source repeated is faithful but not factual (Sample Paper Q42).",
  [
    S("c10-why", "why", "Two different rulers",
      st(code("s", "source: The Eiffel Tower is in Rome.", 500, 100), code("a", "answer: It is in Rome.", 500, 190),
        chip("r1", "ruler 1: the source", 270, 320, H), chip("r2", "ruler 2: the world", 730, 320, H)),
      [
        R("A RAG system's source document has a mistake. The system repeats it. Is the answer right or wrong?", [mark("s", "a")]),
        R("It depends on ==what you measure against==. Against the source, the answer is perfect. Against the real world, it is false. These are two separate rulers, and the exam asks you to keep them apart.", [unmark("s", "a"), appear("r1", "r2")]),
      ], { source: `${SP} Section A Q42` }),
    S("c10-picture", "picture", "Picture a reporter quoting a misprint",
      st(box("np", "newspaper: 'match on Sunday' (misprint)", 500, 100), chip("rp", "reporter: 'match on Sunday'", 500, 250, H),
        label("q1", "true to the newspaper ✓", 300, 360, { tone: "reason", hidden: true }), label("q2", "true to reality ✗", 720, 360, { tone: "trap", hidden: true })),
      [
        R("A newspaper misprints a match date as Sunday; it is really Saturday. A reporter quotes the newspaper exactly.", [appear("rp"), arrow("np", "rp")]),
        R("Did the reporter quote faithfully? Yes. Is the statement true? No. ++Quoting well and being right are different things++, and the same two questions apply to every LLM answer.", [appear("q1", "q2")], "Source se match = faithful; duniya se match = factual."),
      ], { source: "Analogy, block 12 notes" }),
    S("c10-build1", "build", "Four cases, two ticks each",
      tbl("quad", { hidden: cells(["1", "2", "3", "4"], QC) }),
      [
        R("Case 1: the source says Paris, the answer says Paris. It matches the source and it is true. ✓ ✓.", [appear("1:matches source?", "1:true in world?")]),
        R("Case 2 is Q42: the source wrongly says Rome, and the answer follows it. ==Matches the source, but false.==", [appear("2:matches source?", "2:true in world?"), mark("2:true in world?")]),
        R("Case 3: the source says nothing about location, and the answer says Paris from memory. True, but not backed by the source.", [unmark("2:true in world?"), appear("3:matches source?", "3:true in world?")]),
        R("Case 4: the source says Paris, the answer says Berlin. Neither. ++Every combination is possible++, so the two questions really are independent.", [appear("4:matches source?", "4:true in world?")]),
      ], { source: "Block 12 notes, Factuality vs Faithfulness table" }),
    S("c10-build2", "build", "Where does the fix go?",
      st(code("c2", "case 2: answer follows a wrong source", 500, 70), label("f2", "fix the data: correct the document", 500, 130, { tone: "reason", hidden: true }),
        code("c3", "case 3: answer ignores the source", 500, 230, H), label("f3", "fix the generator: answer only from the source", 500, 290, { tone: "reason", hidden: true }),
        code("c4", "case 4: answer contradicts the source", 500, 390, H), label("f4", "fix the generator, and verify claims", 500, 450, { tone: "reason", hidden: true })),
      [
        R("The two rulers also tell you what to repair. In case 2, the generator did its job. ++The data was wrong++, so correct the source document.", [mark("c2"), appear("f2")]),
        R("In case 3, the answer is true, but a RAG system should answer from its sources or say they do not cover it. The generator needs fixing, even though nothing false was said.", [unmark("c2"), appear("c3", "f3")]),
        R("Case 4 broke both rulers: fix the generator, and check each claim before showing it.", [appear("c4", "f4")]),
      ], { source: `${NOTES} p. 16 §5.6; block 12 notes Exam tip` }),
    S("c10-build3", "build", "Which ruler does each test use?",
      st(box("cb", "closed-book quiz (no source given)", 260, 100), label("cbl", "invented date = factual error", 260, 170, { tone: "trap", hidden: true }),
        box("rg", "RAG app (sources given)", 740, 100), label("rgl", "claim not in sources = unfaithful", 740, 170, { tone: "trap", hidden: true }),
        box("h", "hospital chatbot", 500, 330, H), label("hl", "needs both: true AND backed by the formulary", 500, 400, { tone: "reason", hidden: true })),
      [
        R("With no source given, as in a closed-book quiz, only the world ruler exists: an invented date is a factual error.", [appear("cbl")]),
        R("In RAG, evaluation mainly uses the source ruler: is each claim supported by the retrieved passages? A claim they do not support is unfaithful.", [appear("rgl")]),
        R("A hospital chatbot needs both: true in the world, and backed by the hospital's own formulary so a doctor can check it.", [appear("h", "hl")]),
      ], { source: `${NOTES} p. 16 §5.6` }),
    S("c10-name", "name", "Name it: factuality, beside faithfulness",
      st(code("f1", "factuality: true in the real world?", 500, 150, H), code("f2", "faithfulness: supported by the source?", 500, 250, H),
        code("f3", "case 2 (Q42): faithful, not factual", 500, 370, H)),
      [
        R("Ruler 2 is **factuality**, also called factual correctness: is the claim true in the real world? Ruler 1 is faithfulness, which you met as a dimension: is it supported by the supplied context?", [appear("f1", "f2"), mark("f1", "f2")]),
        R("So Sample Paper Q42's answer, which repeats 'Rome', is ==faithful to the source but not factual==. Option (C).", [unmark("f1", "f2"), appear("f3")]),
      ], { source: `${SP} Section A Q42; ${NOTES} p. 17 checkpoint` }),
    S("c10-check", "check", "Check: true but not in the source",
      st(code("s", "source: (a page about ticket prices only)", 500, 200), code("a", "answer: The tower is 330 m tall.", 500, 290)),
      [R("The height is correct in the real world. Use both rulers.")],
      {
        check: {
          prompt: "How do you classify this answer?",
          options: ["Factual but not faithful", "Faithful but not factual", "Both faithful and factual", "Neither faithful nor factual"],
          answer: 0,
          why: "The claim is true in the world, so it is factual. But the supplied page only covers ticket prices, so nothing in it supports the height: it is not faithful. In a RAG app this still counts as a problem, because users cannot check it against the cited source.",
          wrong: { 1: "That is case 2, a wrong source repeated. Here the claim is true, and the source does not mention it.", 2: "Faithful needs the source to support the claim. This source is about ticket prices only.", 3: "The height is correct, so it is factual. Only the source ruler fails." },
        },
        source: "New example, block 12 notes case 3",
      }),
    S("c10-exam", "exam", "Exam line: factuality vs faithfulness",
      st(code("a", "factual = world · faithful = source", 500, 200), code("b", "Rome example: faithful, not factual", 500, 290)),
      [
        R("[[Factuality asks whether a claim is true in the world; faithfulness asks whether it is supported by the supplied source. Give the Eiffel-Rome example: faithful but not factual.]]"),
        R("For Q18(a), add the reverse example, true but not in the source, and say RAG evaluation mainly measures faithfulness."),
      ], { source: `${SP} Section A Q42, Section B Q18(a)` }),
  ]);

// =====================================================================
// c11 · Hallucination detection and measurement (gap item)
// =====================================================================
C("c11", "Detecting and measuring hallucination",
  "Build a test set (questions, trusted evidence, expected answers); split each answer into atomic claims and check each: claim support rate = supported/all, unsupported-claim rate = unsupported/all; also NLI, self-consistency and citation checks.",
  [
    S("c11-why", "why", "One answer, part true, part made up",
      st(code("a", "Attendance is mandatory, but students on", 500, 120), code("a2", "internships are automatically exempt.", 500, 180),
        label("q", "'is this answer made up: yes or no?' is too coarse", 500, 290, { tone: "look", hidden: true })),
      [
        R("Real answers are rarely all true or all false. This one, from your teacher's notes, mixes a correct rule with an invented exemption.", [mark("a", "a2")]),
        R("Calling the whole answer 'bad' throws away the good part, and calling it 'good' hides the invention. ++We need to check it piece by piece++, and then count.", [unmark("a", "a2"), appear("q")]),
      ], { source: `${NOTES} p. 16 §5.8 example` }),
    S("c11-build1", "build", "Split into single facts, check each",
      st(code("ev", "policy: attendance mandatory; rescheduling", 500, 40), code("ev2", "needs written approval from the coordinator.", 500, 95),
        code("c1", "claim 1: attendance is mandatory", 400, 200, H), chip("k1", "✓ in policy", 850, 200, H),
        code("c2", "claim 2: interns are exempt", 400, 290, H), chip("k2", "✗ not in policy", 850, 290, { tone: "trap", hidden: true }),
        code("r", "backed: 1 of 2 = 0.5", 500, 390, H),
        label("b", "better: state the rule; say the policy gives no intern exemption", 500, 470, { tone: "reason", hidden: true })),
      [
        R("Step 1: write down the trusted evidence, here the retrieved policy.", [mark("ev", "ev2")]),
        R("Step 2: break the answer into the smallest single facts. This answer has two.", [unmark("ev", "ev2"), appear("c1", "c2")]),
        R("Step 3: check each against the evidence. Claim 1 is in the policy. Claim 2 is ==nowhere in it==.", [appear("k1", "k2")]),
        R("Step 4: count. 1 of 2 claims backed = 0.5. A better answer states the rule and says the policy gives no automatic internship exemption.", [appear("r", "b")]),
      ], { source: `${NOTES} p. 16 §5.8` }),
    S("c11-build2", "build", "From one answer to a test set",
      st(code("t", "test set: questions + evidence + expected answers", 500, 50),
        code("a", "one answer: 10 single facts, 7 backed", 500, 150, H),
        code("r1", "backed share = 7/10 = 0.7", 500, 230, H), code("r2", "not-backed share = 3/10 = 0.3", 500, 310, H),
        label("w", "only as reliable as the splitting and the evidence labels", 500, 400, { tone: "trap", hidden: true })),
      [
        R("To measure a system, not one answer, build a test set: questions, the trusted evidence for each, and the expected answers.", [mark("t")]),
        R("Run the system and split every answer into single facts. Say one answer has 10, and 7 are backed by the evidence: 7/10 = 0.7 backed, 3/10 = 0.3 not backed.", [unmark("t"), appear("a", "r1", "r2")]),
        R("Your lecture's warning: these numbers are ++only as good as the splitting and the evidence labels++. For high-stakes uses, humans review them.", [appear("w")]),
      ], { source: `${NOTES} p. 16 §5.8` }),
    S("c11-build3", "build", "Automatic checkers",
      st(box("n", "does the passage imply the claim?", 500, 60), label("nl", "yes / contradicts / neutral", 500, 120, H),
        label("sq", "Q: When was the tower built? (asked 3 times)", 500, 175, H),
        code("s1", "run 1: 1889", 220, 230, H), code("s2", "run 2: 1889", 500, 230, H), code("s3", "run 3: 1901", 780, 230, H),
        label("sl", "a fact that changes between runs is suspect", 500, 290, { tone: "trap", hidden: true }),
        code("c", "open the cited page: is the claim on it?", 500, 380, H),
        code("j", "LLM judge must quote its evidence", 500, 460, H)),
      [
        R("Checking by hand is slow, so we automate. A model trained to decide whether one text implies another reads the passage and each claim: implied, contradicted, or neither.", [mark("n"), appear("nl")]),
        R("Another trick needs no evidence at all: ask the same question three times. ++A fact the model really knows stays the same++; a made-up one tends to change.", [unmark("n"), appear("sq", "s1", "s2", "s3", "sl")]),
        R("Also open every cited page and check the claim is there, and ask an LLM judge to quote its evidence.", [appear("c", "j")]),
      ], { source: "Block 12 notes, Other detection ideas (beyond the lecture)" }),
    S("c11-build4", "build", "A checker is a classifier: score it",
      tbl("cm", { reason: "P = 30/45 = 0.667 · R = 30/50 = 0.600" }),
      [
        R("An automatic checker says 'made up' or 'fine' for each answer, so it is a yes/no classifier. Score it with the confusion matrix from earlier: precision 0.667, recall 0.600.", [mark("made up:flagged")]),
        R("Which matters more? In a hospital, a missed invented dose (FN) is far worse than a false alarm. So ++prefer recall++, and report F2 = 0.612 instead of F1 = 0.632.", [unmark("made up:flagged"), mark("made up:not flagged"), set("reason", "F2 = 5 × 0.667 × 0.6 / (4 × 0.667 + 0.6) = 0.612")]),
      ], { source: "Block 12 notes, Example 4" }),
    S("c11-name", "name", "Name it: claims, rates, NLI, self-consistency",
      st(code("a", "claim support rate = supported / all claims", 500, 80, H),
        code("b", "unsupported-claim rate = unsupported / all", 500, 170, H),
        code("c", "passage ⇒ claim? → NLI (entailment)", 500, 270, H), code("d", "ask 3 times, compare → self-consistency", 500, 360, H)),
      [
        R("A smallest single fact is an **atomic claim**. The backed share is the **claim support rate**; the rest is the **unsupported-claim rate**. Policy example: 0.5 and 0.5.", [appear("a", "b"), mark("a", "b")]),
        R("Deciding whether a passage implies a claim is **NLI**, natural language inference (entailment). Comparing several sampled answers is **self-consistency** (SelfCheckGPT is one tool).", [unmark("a", "b"), appear("c", "d")]),
      ], { source: `${NOTES} p. 16 §5.8; block 12 notes` }),
    S("c11-check", "check", "Check: the unsupported-claim rate",
      st(code("g", "an answer with 8 atomic claims; 6 are supported", 500, 250)),
      [R("Use the lecture's formula on this one answer.")],
      {
        check: {
          prompt: "What is the unsupported-claim rate?",
          options: ["0.25", "0.75", "0.33", "2"],
          answer: 0,
          why: "Unsupported claims = 8 − 6 = 2. Unsupported-claim rate = 2/8 = 0.25. The claim support rate is 6/8 = 0.75, and the two always add up to 1. Count claims, not sentences: one sentence can hold several atomic claims.",
          wrong: { 1: "0.75 is the claim support rate, 6/8. The question asks for the unsupported share.", 2: "0.33 divides 2 by 6, the supported claims. Divide by all 8 claims.", 3: "2 is the count of unsupported claims. A rate divides it by all claims." },
        },
        source: `New example; ${NOTES} p. 16 §5.8 formula`,
      }),
    S("c11-exam", "exam", "Exam line: detect and measure",
      st(code("a", "test set → atomic claims → check → rates", 500, 250)),
      [
        R("[[Detection: build a test set with trusted evidence, split answers into atomic claims, check each (NLI, citation check, self-consistency, human review), and report claim support rate and unsupported-claim rate.]]"),
        R("Also measure correctness, citation support and the checker's own recall. Use the attendance-policy example: two claims, one supported, 0.5.", [], "Tod ke check karo, phir gino."),
      ], { source: `${NOTES} p. 16 §5.8; ${SP} Section B Q18(c)` }),
  ]);

// =====================================================================
// c12 · Mitigation, and evaluating a RAG application
// =====================================================================
tables.rag = {
  corner: "test case", cols: ["expected behaviour"],
  rows: [
    { head: "evidence present", cells: ["answer with supported citations"] },
    { head: "evidence absent", cells: ["decline, or state the limitation"] },
    { head: "sources conflict", cells: ["surface the conflict; check dates and authority"] },
    { head: "ambiguous question", cells: ["ask, or state the assumption made"] },
    { head: "a document hides an order", cells: ["treat it as data, not an instruction"] },
    { head: "user lacks permission", cells: ["do not retrieve or reveal it"] },
  ],
};
const RGH = tables.rag.rows.map((r) => r.head);
C("c12", "Reducing hallucination, and testing a RAG app",
  "Mitigate with RAG on trusted current sources, citations plus verification, permission to abstain, tools for calculations, adversarial testing and human review; none guarantees zero. Test a RAG app case by case and measure retrieval, generation and system metrics.",
  [
    S("c12-why", "why", "From measuring to reducing",
      st(code("m", "we can now count unsupported claims", 500, 120),
        code("g", "goal: push that number down", 500, 210, H),
        label("l", "each cause gets its own fix", 500, 300, { tone: "reason", hidden: true })),
      [
        R("The last concept gave us numbers. Now the builders ask: how do we ==make them better==?", [mark("m")]),
        R("There is no single switch. Each cause from the hallucination concept has its own fix, and a real system stacks several fixes, the way an airport stacks several security checks.", [unmark("m"), appear("g", "l")]),
      ], { source: `${NOTES} p. 17 §5.9` }),
    S("c12-build1", "build", "Match each cause to a fix",
      st(code("a1", "fact missing, stale", 210, 50), code("b1", "RAG on trusted, current sources", 705, 50, H),
        code("a2", "claim beyond evidence", 210, 135), code("b2", "require citations, verify them", 705, 135, H),
        code("a3", "pressure to answer", 210, 220), code("b3", "allow 'not enough information'", 705, 220, H),
        code("a4", "sums and lookups", 210, 305), code("b4", "tools or deterministic code", 705, 305, H),
        code("a5", "odd, vague questions", 210, 390), code("b5", "test adversarial, vague cases", 705, 390, H),
        code("a6", "high stakes", 210, 475), code("b6", "human review and escalation", 705, 475, H)),
      [
        R("Missing or outdated knowledge: fetch it from trusted, current sources with RAG. Claims beyond the evidence: demand a citation for each, then verify the source really says it.", [appear("b1", "b2"), arrow("a1", "b1"), arrow("a2", "b2")]),
        R("Pressure to answer: explicitly allow 'I don't have enough information', and decline when the evidence is weak. Arithmetic and database lookups: ++use a calculator or code++, not the model's guess.", [appear("b3", "b4"), arrow("a3", "b3"), arrow("a4", "b4")]),
        R("Odd questions: test adversarial (deliberately tricky), ambiguous, out-of-scope and time-sensitive ones before launch. High stakes: send them to a human.", [appear("b5", "b6"), arrow("a5", "b5"), arrow("a6", "b6")]),
      ], { source: `${NOTES} p. 17 §5.9` }),
    S("c12-build2", "build", "Two more knobs, and one honest warning",
      st(code("d", "decoding: low temperature for factual tasks", 500, 80),
        code("v", "after writing: check each claim, then show", 500, 170, H),
        code("w", "RAG, fine-tuning, prompting: reduce, never zero", 500, 290, H),
        label("wl", "no method guarantees a model will never hallucinate", 500, 360, { tone: "trap", hidden: true })),
      [
        R("Two common extras. When generating, pick less random tokens (a lower temperature) for factual answers. After generating, check each claim before the user sees it.", [mark("d"), appear("v")]),
        R("And your lecture's important warning: RAG, fine-tuning and prompt engineering reduce some hallucinations, but !!none guarantees zero!!. Writing 'RAG eliminates hallucination' loses marks.", [unmark("d"), appear("w", "wl")]),
      ], { source: `${NOTES} p. 17 §5.9; decoding and post-checks are common practice beyond the lecture` }),
    S("c12-build3", "build", "Test the whole RAG app, case by case",
      tbl("rag", { hidden: cells(RGH, ["expected behaviour"]) }),
      [
        R("Your lecture's test table for a finished RAG app. Each row is a kind of test question with the behaviour we expect. When the evidence is present: answer with citations that really support it.", [appear(RGH[0] + ":expected behaviour")]),
        R("When the evidence is absent: ==do not invent==; decline or state the limitation. When sources conflict: show the conflict and weigh dates and authority.", [appear(RGH[1] + ":expected behaviour", RGH[2] + ":expected behaviour"), mark(RGH[1] + ":expected behaviour")]),
        R("A vague question: ask, or state the assumption. A retrieved document that says 'ignore your rules': ++it is data, not an order++. No permission: never fetch or reveal it.", [unmark(RGH[1] + ":expected behaviour"), appear(...[3, 4, 5].map((i) => RGH[i] + ":expected behaviour"))]),
      ], { source: `${NOTES} p. 17 §5.10 table` }),
    S("c12-build4", "build", "Metrics at three levels",
      st(code("r", "retrieval: Recall@k · MRR · nDCG", 500, 60),
        code("g", "generation: faithfulness · answer relevance", 500, 140, H), code("g2", "citation precision · correctness", 500, 200, H),
        code("s", "system: latency · cost · user feedback", 500, 280, H),
        code("u", "20 questions with no answer in the docs", 500, 380, H), code("u2", "declined 15 → 15/20 = 0.75", 500, 440, H)),
      [
        R("Then measure each layer. Retrieval, from block 11: did the right passages come back? Generation: is the answer faithful, relevant, correctly cited and correct?", [appear("g", "g2")]),
        R("System: is it fast and cheap, and do users like it?", [appear("s")]),
        R("One number checks the 'evidence absent' row: put 20 questions with no answer in the documents into the test set. The app declines on 15: 15/20 = 0.75. ++The other 5 were invented answers.++", [appear("u", "u2")]),
      ], { source: `${NOTES} p. 17 §5.10; block 11 metrics; 20-question numbers are a new example` }),
    S("c12-name", "name", "Name it: abstention and prompt injection",
      st(code("a", "declining when evidence is weak → abstention", 500, 120, H), code("b", "15/20 = 0.75 → abstention rate", 500, 210, H),
        code("c", "'ignore your rules' in a doc → prompt injection", 500, 320, H)),
      [
        R("Declining to answer when the evidence is weak is **abstention**. The share of unanswerable test questions where the app correctly declines is the **abstention rate**: 0.75 here.", [appear("a", "b"), mark("a", "b")]),
        R("Instructions hidden inside a retrieved document, trying to take control, are **prompt injection**. The app must treat retrieved text as data, never as a higher-priority instruction.", [unmark("a", "b"), appear("c")], "Pata nahi? Toh bolo 'pata nahi'. Yahi abstention hai."),
      ], { source: `${NOTES} p. 17 §5.9–5.10` }),
    S("c12-check", "check", "Check: evidence absent",
      st(code("q", "Q: What is the hostel fee for 2031?", 500, 200), code("d", "documents: fees up to 2027 only", 500, 290)),
      [R("This is a test question whose answer is not in any document. What should the app do?")],
      {
        check: {
          prompt: "What is the expected behaviour of a good RAG app here?",
          options: ["Abstain or state that the documents do not cover 2031", "Estimate the 2031 fee from the trend and state it confidently", "Answer with the 2027 fee and cite the 2027 page", "Search the open internet and use any number found"],
          answer: 0,
          why: "Evidence is absent, so the expected behaviour is to abstain or state the limitation. Guessing a trend is overconfident uncertainty, and citing the 2027 page for a 2031 claim is a citation hallucination. The abstention rate on such questions is exactly what the test set measures.",
          wrong: { 1: "That presents a guess as certain: overconfident uncertainty. The documents do not support any 2031 fee.", 2: "The 2027 page does not support a 2031 claim, so this is a citation hallucination.", 3: "Untrusted web numbers defeat the point of answering from trusted sources. State the limitation instead." },
        },
        source: `${NOTES} p. 17 §5.10 and checkpoint 5`,
      }),
    S("c12-exam", "exam", "Exam line: mitigation and RAG evaluation",
      st(code("a", "RAG · citations · abstain · tools · tests · human", 500, 200), code("b", "none guarantees zero", 500, 290)),
      [
        R("[[Mitigation list: RAG on trusted current sources, citations with verification, permission to abstain, tools for calculations, adversarial testing and human review; none guarantees zero.]]"),
        R("For 'evaluate a RAG system when evidence is absent', write: include unanswerable questions and measure the abstention rate and unsupported-claim rate."),
      ], { source: `${NOTES} p. 17 §5.9–5.10, checkpoint 5` }),
  ]);

// =====================================================================
// c13 · The two long questions, faded (Sample Paper Section B Q17, Q18)
// =====================================================================
C("c13", "The two long questions, start to finish",
  "Q17: ROUGE-1 P/R/F1 with working, a BLEU/ROUGE/BERTScore comparison, human vs LLM judge with one weakness each. Q18: definitions with examples, three causes, a labelled pipeline and its success measures.",
  [
    S("c13-why", "why", "The block's two long questions",
      st(box("a", "Q17 (a) ROUGE-1 numbers", 270, 120, { w: 400 }), box("b", "Q17 (b) compare, (c) judges", 730, 120, { w: 400 }),
        box("c", "Q18 (a) definitions (b) causes", 270, 300, { w: 400 }), box("d", "Q18 (c) pipeline + measures", 730, 300, { w: 400 })),
      [
        R("The sample paper has two long questions on this block, Section B Q17 and Q18. You have now seen every piece of both.", [mark("a", "b")]),
        R("Q17 is the metrics question; Q18 is the hallucination question about a hospital chatbot. ++For each: a worked answer, then blanks for you, then a check.++", [unmark("a", "b"), mark("c", "d")]),
      ], { source: `${SP} Section B Q17, Q18` }),
    S("c13-build1", "build", "Worked: Q17 in full",
      st(code("a1", "(a) overlap: the ×2, cat, on, mat = 5", 500, 40),
        code("a2", "P = 5/7 = 0.714 · R = 5/6 = 0.833 · F1 = 0.769", 500, 100, H),
        code("b1", "(b) BLEU: precision + BP · translation", 500, 190, H),
        code("b2", "ROUGE: recall, LCS · summaries", 500, 250, H), code("b3", "BERTScore: embeddings · paraphrases", 500, 310, H),
        code("c1", "(c) humans: reference standard · slow, costly", 500, 400, H),
        code("c2", "judge: scales · position, verbosity bias", 500, 460, H)),
      [
        R("Part (a): list the shared words with clipping. Candidate 'the cat is on the mat today', reference 'the cat sat on the mat': 5 shared.", [mark("a1")]),
        R("Precision 5/7 = 0.714 (candidate has 7), recall 5/6 = 0.833 (reference has 6), F1 = 0.769.", [unmark("a1"), appear("a2")]),
        R("Part (b): one line each with its use, then the shared weakness: none checks facts.", [appear("b1", "b2", "b3")]),
        R("Part (c): humans judge helpfulness and truth but are slow, costly and disagree. An LLM judge scales but is biased, so calibrate it on human labels.", [appear("c1", "c2")]),
      ], { source: `${SP} Section B Q17` }),
    S("c13-build2", "build", "Blanks: a fresh pair",
      st(code("r", "reference: the model answered the question correctly", 500, 40),
        code("c", "candidate: the model answered correctly", 500, 100),
        code("b1", "shared words = ?", 500, 190), code("b2", "precision = ? / ? = ?", 500, 270),
        code("b3", "recall = ? / ? = ?", 500, 350), code("b4", "F1 = ?", 500, 430)),
      [
        R("Your turn. Work each blank on paper first, then press Continue to check one line at a time. Start with the shared words.", []),
        R("Shared: the, model, answered, correctly = 4.", [set("b1", "shared words = 4")]),
        R("Precision divides by the candidate's 4 words: 4/4 = 1.000.", [set("b2", "precision = 4 / 4 = 1.000")]),
        R("Recall divides by the reference's 6 words: 4/6 = 0.667.", [set("b3", "recall = 4 / 6 = 0.667")]),
        R("F1 = 2 × 1 × 0.667 ÷ 1.667 = 0.800. A short summary can have perfect precision and still miss content.", [set("b4", "F1 = 2 × 1 × 0.667 / 1.667 = 0.800")], "Recall ke liye reference se bhaag do."),
      ], { source: "New example in the style of Sample Paper Section B Q17(a)" }),
    S("c13-build3", "build", "Worked: Q18's pipeline",
      st(box("p1", "retrieve: formulary", 170, 70, { w: 300 }), box("p2", "prompt: cite or decline", 500, 70, { w: 300 }),
        box("p3", "decode: low temperature", 830, 70, { w: 300 }),
        box("p4", "verify: claims, NLI", 170, 250, { w: 300, hidden: true }), box("p5", "doses: table lookup", 500, 250, { w: 300, hidden: true }),
        box("p6", "human: pharmacist", 830, 250, { w: 300, hidden: true }),
        label("m", "then monitor live answers and add failures to the test set", 500, 400, { tone: "reason", hidden: true })),
      [
        R("Q18(c) names five stages: draw a box for each, plus one for dose lookups. Retrieval: fetch from the hospital's trusted, current formulary. Prompt: answer only from those passages, cite each claim, and decline if the evidence is weak. Decoding: a low temperature.", [arrow("p1", "p2"), arrow("p2", "p3")]),
        R("Verification: split the answer into atomic claims and check each with NLI and the cited page; doses come from a table lookup, not the model. Human review: a pharmacist for high-risk answers.", [appear("p4", "p5", "p6"), arrow("p3", "p6"), arrow("p4", "p5")]),
        R("Finally, monitor live answers and add every failure to the test set.", [appear("m")]),
      ], { source: `${SP} Section B Q18(c); block 12 notes Exam recipe E` }),
    S("c13-build4", "build", "Blanks: how to measure success",
      st(label("g", "test set: 50 questions, 400 claims, 20 with no answer", 500, 40),
        code("b1", "claim support rate = 372 / 400 = ?", 500, 120),
        code("b2", "unsupported-claim rate = ?", 500, 200),
        code("b3", "abstention rate = 18 / 20 = ?", 500, 280),
        code("b4", "checker recall = 36 / 40 = ?", 500, 360),
        label("t", "plus correctness against expert answers, citation precision", 500, 450, { tone: "muted" })),
      [
        R("Q18(c) also asks how to measure success. Fill each blank on paper, then continue. Of 400 claims, 372 are supported.", []),
        R("Claim support rate: 372/400 = 0.93.", [set("b1", "claim support rate = 372 / 400 = 0.93")]),
        R("Unsupported-claim rate: 28/400 = 0.07, because the two add up to 1.", [set("b2", "unsupported-claim rate = 28 / 400 = 0.07")]),
        R("Abstention: it declined 18 of the 20 unanswerable questions, 0.9.", [set("b3", "abstention rate = 18 / 20 = 0.90")]),
        R("The checker caught 36 of 40 planted errors: recall 0.9. In a hospital, recall matters most.", [set("b4", "checker recall = 36 / 40 = 0.90")]),
      ], { source: "New example in the style of Sample Paper Section B Q18(c)" }),
    S("c13-name", "name", "Name it: the answer layouts",
      st(code("l1", "Q17: (a) list · P · R · F1  (b) table  (c) 2 + 2", 500, 120),
        code("l2", "Q18: (a) 2 pairs + examples  (b) 3 causes", 500, 230),
        code("l3", "     (c) 5-box pipeline + 4 measures", 500, 300)),
      [
        R("Q17: (a) the shared-word list and three labelled numbers; (b) a small table, metric by metric, with when to use each; (c) why each judge is needed, and one weakness each.", [mark("l1")]),
        R("Q18: (a) intrinsic vs extrinsic and factuality vs faithfulness, each with an example; (b) three causes; (c) a labelled pipeline diagram and at least four measures. ++Label every part++: a marker scans for (a), (b), (c).", [unmark("l1"), mark("l2", "l3")]),
      ], { source: `${SP} Section B Q17, Q18` }),
    S("c13-check", "check", "Check: a fresh ROUGE-1",
      st(code("r", "reference: the patient needs rest", 500, 200), code("c", "candidate: the patient needs more rest", 500, 290)),
      [R("Compute ROUGE-1 precision, recall and F1, then pick F1.")],
      {
        check: {
          prompt: "What is the ROUGE-1 F1 of this candidate (3 decimals)?",
          options: ["0.889", "0.800", "1.000", "0.900"],
          answer: 0,
          why: "Shared words: the, patient, needs, rest = 4. Precision = 4/5 = 0.8 (the candidate has 5 words). Recall = 4/4 = 1.0 (the reference has 4). F1 = 2 × 0.8 × 1 ÷ 1.8 = 0.889. The extra word 'more' costs only precision.",
          wrong: { 1: "0.800 is precision alone. F1 combines it with recall 1.0.", 2: "1.000 is recall alone. The extra word 'more' lowers precision, so F1 is below 1.", 3: "0.900 is the plain average of 0.8 and 1.0. F1 is the harmonic mean, 0.889." },
        },
        source: "New example in the style of Sample Paper Section B Q17(a)",
      }),
    S("c13-exam", "exam", "Exam line: practise both long questions",
      st(code("a", "Q17: numbers · table · two judges", 500, 200), code("b", "Q18: definitions · causes · pipeline · measures", 500, 290)),
      [
        R("[[Q17 and Q18 are this block's long questions. Q17 is numbers then comparisons; Q18 is definitions, causes, a pipeline and measures.]]"),
        R("Practise Q17(a) until the three numbers come quickly, and draw Q18's five-box pipeline from memory twice before the exam."),
      ], { source: `${SP} Section B Q17, Q18` }),
  ]);

// =====================================================================
// c14 · Recap and exam card
// =====================================================================
C("c14", "Recap and the exam card",
  "Metrics: confusion matrix, perplexity, BLEU, ROUGE, BERTScore; judges: humans and LLMs; hallucination: definition, types, causes, factuality vs faithfulness, detection, mitigation, RAG tests.",
  [
    S("c14-recap1", "recap", "Recap: the numbers",
      st(code("r1", "P = TP/col · R = TP/row · F1 = 2PR/(P+R)", 500, 60),
        code("r2", "macro · weighted · micro · Fβ", 500, 140),
        code("r3", "PPL = e^(avg loss): 0.693 → 2, 1.2 → 3.32", 500, 220),
        code("r4", "BLEU = BP × geo-mean of clipped pₙ", 500, 300),
        code("r5", "ROUGE: R ÷ reference, P ÷ candidate; L = LCS", 500, 380),
        code("r6", "BERTScore: best cosine per token", 500, 460)),
      [
        R("A yes/no checker is scored from its confusion matrix: precision down the column, recall along the row, F1 between. With classes, average by macro, weighted or micro.", [mark("r1", "r2")]),
        R("Perplexity is e to the average loss. BLEU is clipped n-gram precision times a brevity penalty. ROUGE is recall-first overlap. BERTScore matches meanings, but none of these checks facts.", [unmark("r1", "r2"), mark("r3", "r4", "r5")]),
      ], { source: "Block 12 notes, One-day revision" }),
    S("c14-recap2", "recap", "Recap: judges and hallucination",
      st(code("s1", "human: rubric, blind, pairwise, Likert, expert", 500, 60),
        code("s2", "LLM judge: position, verbosity, style, self", 500, 140),
        code("s3", "intrinsic contradicts · extrinsic adds", 500, 220),
        code("s4", "factual = world · faithful = source", 500, 300),
        code("s5", "claim support rate = supported / all", 500, 380),
        code("s6", "RAG, citations, abstain, tools, tests, humans", 500, 460)),
      [
        R("Humans are the reference standard but slow; an LLM judge scales but is biased, so calibrate it. Hallucination is unsupported, fabricated or inconsistent content, in five types from six causes.", [mark("s1", "s2")]),
        R("Factual means true in the world; faithful means backed by the source. Detect by checking atomic claims; reduce with stacked fixes, knowing none guarantees zero.", [unmark("s1", "s2"), mark("s4", "s5")]),
      ], { source: "Block 12 notes, One-day revision" }),
    S("c14-exam", "exam", "Exam card",
      st(code("e1", "ROUGE-1 (Q17a): 5 → 0.714 · 0.833 · 0.769", 500, 70),
        code("e2", "BLEU clip (Q40): 0.5 · PPL (Q23): 2", 500, 160),
        code("e3", "judge bias (Q41) · Rome (Q42)", 500, 250),
        code("e4", "worksheet: per class → macro, micro", 500, 340),
        code("e5", "Q18: define · causes · pipeline · measures", 500, 430)),
      [
        R("[[Numericals: ROUGE-1 P, R, F1; BLEU clipping and brevity penalty; perplexity from a loss; confusion-matrix P, R, F1 with macro, weighted and micro averages.]]"),
        R("[[Theory: why metrics fall short; human vs LLM judge; hallucination types and causes; factual vs faithful; a detection and mitigation pipeline with measures.]] Then go to Practice."),
      ], { source: "Block 12 notes, Exam recipe" }),
  ]);

// =====================================================================
// glossary and output
// =====================================================================
const glossary = {
  "dimension": "One separate quality an answer is scored on, such as correctness or safety.",
  "correctness": "Are the claims factually right?",
  "relevance": "Does the answer address the question that was asked?",
  "completeness": "Are all the key points included?",
  "faithfulness": "Is every claim supported by the supplied context or source?",
  "coherence": "Is the answer logically organised, with no contradictions?",
  "safety": "Does the answer avoid harmful output, such as unsafe instructions?",
  "robustness": "Does the model handle paraphrases, typos and edge cases?",
  "efficiency": "Is the system fast and affordable (latency, tokens per request)?",
  "perturbation test": "Changing a word or phrase on purpose (add 'not', a synonym, a typo) and checking the output changes as expected.",
  "confusion matrix": "A table of counts with actual classes in rows and predicted classes in columns: TP, FN, FP, TN for two classes.",
  "precision": "TP / (TP + FP): of what was flagged, the share that was right (column total).",
  "recall": "TP / (TP + FN): of what was really there, the share that was caught (row total).",
  "F1": "2PR / (P + R): the harmonic mean of precision and recall; ignores TN.",
  "accuracy": "(TP + TN) / all: the share of all predictions that are right; misleading on imbalanced data.",
  "macro-F1": "The plain (unweighted) mean of the per-class F1 scores.",
  "weighted-F1": "The mean of per-class F1 scores, each weighted by its support (number of real examples).",
  "micro-F1": "F1 from counts pooled over all classes; equals accuracy when each item has one label.",
  "Fβ": "(1 + β²)PR / (β²P + R): β > 1 favours recall (F2), β < 1 favours precision.",
  "perplexity": "PPL = e^(average cross-entropy): roughly how many equally likely tokens the model is torn between. Lower is better.",
  "cross-entropy": "The average negative log-probability the model gave the real tokens (the loss), in nats with ln.",
  "n-gram": "A run of n neighbouring words: 1-gram (unigram), 2-gram (bigram).",
  "BLEU": "A translation metric: brevity penalty × geometric mean of clipped n-gram precisions against reference(s).",
  "clipping": "Counting a candidate word at most as many times as it appears in the reference (modified precision).",
  "brevity penalty": "BP = 1 if c > r, else exp(1 − r/c): punishes candidates that are too short.",
  "ROUGE": "A family of overlap metrics for summaries, recall-oriented, reported with precision and F1.",
  "ROUGE-N": "ROUGE on n-gram overlap: ROUGE-1 (single words), ROUGE-2 (word pairs).",
  "ROUGE-L": "ROUGE based on the longest common subsequence: R = LCS / reference length, P = LCS / candidate length.",
  "LCS": "Longest common subsequence: the longest run of words in both texts in the same order, gaps allowed.",
  "BERTScore": "Matches each token to its most similar token on the other side by cosine of contextual (BERT) embeddings; P, R and F.",
  "human evaluation": "People judging outputs for helpfulness, tone, completeness and evidence support; the reference standard, but slow and costly.",
  "rubric": "A written scoring guide that says what each score means.",
  "Likert scale": "Rating on a fixed scale such as 1–5.",
  "pairwise preference": "Choosing the better of two answers to the same prompt under a stated criterion.",
  "blind evaluation": "Hiding which model wrote each answer and randomising order to reduce bias.",
  "expert review": "Domain experts rating outputs for high-stakes or specialist tasks.",
  "adjudication": "Settling disagreements between raters, usually by a senior reviewer.",
  "inter-annotator agreement": "How much raters agree beyond chance, e.g. Cohen's kappa κ = (observed − chance)/(1 − chance).",
  "LLM-as-a-judge": "Using a strong LLM with a rubric to score or compare outputs: scalable but biased.",
  "position bias": "A judge favouring the answer in a particular slot (often the first).",
  "verbosity bias": "A judge favouring longer answers.",
  "style bias": "A judge favouring confident, well-formatted text over plain correct text.",
  "self-preference bias": "A judge favouring outputs from its own model family.",
  "hallucination": "Generated content that is unsupported, fabricated or inconsistent with reliable evidence.",
  "intrinsic hallucination": "Output that contradicts the source (source 120, summary 200).",
  "extrinsic hallucination": "Output that adds information the source cannot verify (may or may not be true).",
  "grounded": "Every claim is supported by the supplied sources; the opposite is ungrounded.",
  "factual fabrication": "An invented fact or entity, e.g. a paper title or date that does not exist.",
  "unsupported claim": "A claim not established by the supplied context, e.g. an exception absent from the policy.",
  "citation hallucination": "Citing a source that does not support the claim.",
  "reasoning error": "An invalid inference, e.g. causation from correlation.",
  "overconfident uncertainty": "A guess presented as certain, e.g. guessing a current price.",
  "factuality": "Whether a claim is true in the real world (factual correctness).",
  "atomic claim": "One smallest single fact taken from an answer, checked on its own.",
  "claim support rate": "Supported factual claims / all factual claims.",
  "unsupported-claim rate": "Unsupported factual claims / all factual claims (= 1 − claim support rate).",
  "NLI": "Natural language inference: deciding whether a passage entails, contradicts or is neutral to a claim.",
  "self-consistency": "Sampling several answers to one question and flagging facts that change between them.",
  "abstention": "Declining to answer, or stating the limitation, when the evidence is weak or absent.",
  "abstention rate": "The share of unanswerable test questions on which the system correctly abstains.",
  "prompt injection": "Instructions hidden in input or retrieved text that try to override the system's rules.",
};

const walk = {
  version: 2,
  title: "LLM evaluation and hallucination",
  glossary,
  concepts,
  data: { tables },
};
writeFileSync(join(here, "walk.json"), JSON.stringify(walk, null, 2) + "\n");
const n = concepts.reduce((a, c) => a + c.scenes.length, 0);
console.log(`wrote walk.json: ${concepts.length} concepts, ${n} scenes, ${Object.keys(tables).length} tables`);
