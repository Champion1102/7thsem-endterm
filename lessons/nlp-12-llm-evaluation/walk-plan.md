# NLP block 12 walkthrough v2: plan (LLM evaluation and hallucination)

Phase A of `research/walkthrough-v2/block-brief.md`, adapted by `research/nlp/walk-brief.md`.
Written before any JSON. `build_walk.mjs` generates `walk.json`; `verify_walk.mjs` validates it
against `web/lib/walk/schema.ts`, recomputes every number and lints the text. No film and no
`lesson.js`, so scenes carry no `legacyStep`. The notes `subjects/nlp/notes/12-llm-evaluation.md`
are the content checklist; every number below is the notes' number.

## 1. What the exam asks

| Source (file, page) | Question | Marks | Working expected |
|---|---|---|---|
| `sources/nlp/raw/Syllabus.pdf`, Unit 12 and Preparation Guidelines | 14 syllabus lines (intro, six dimensions, perplexity, BLEU, ROUGE, BERTScore, human eval, LLM-as-a-judge, hallucination, types and causes, factuality vs faithfulness, detection, mitigation, RAG app evaluation); "numerical problems may be asked from … Evaluation Metrics" | — | Every line taught; every metric computed by hand. |
| `NLP_Practice_Sample_Paper (1).pdf` Section A Q23 | "average cross-entropy loss of 0.693 nats per token … perplexity is approximately" (A 0.693, B 4, C 1.386, D 2) | MCQ | e^0.693 = 2. |
| same, Q40 | "BLEU's modified unigram precision for the candidate 'the the the cat' and the reference 'the cat sat'" | MCQ | clipped 2/4 = 0.5. |
| same, Q41 | "Which statement about using an LLM as a judge is correct?" | MCQ | (D) biases such as favouring longer answers; validate against humans. |
| same, Q42 | source wrongly says "The Eiffel Tower is in Rome" and the answer repeats it | MCQ | faithful but not factual. |
| same, **Section B Q17** | "candidate 'the cat is on the mat today' for the reference 'the cat sat on the mat'. (a) ROUGE-1 precision, recall and F1. (b) Compare BLEU, ROUGE and BERTScore and say when each is appropriate. (c) why human evaluation and LLM-as-a-judge are still needed, one weakness of each." | long | overlap 5, P 5/7 = 0.714, R 5/6 = 0.833, F1 0.769; a comparison table; two paragraphs. |
| same, **Section B Q18** | hospital chatbot: "(a) Define hallucination; intrinsic vs extrinsic; factuality vs faithfulness, with an example of each. (b) three causes. (c) a pipeline to detect and reduce hallucinations (retrieval, prompting, decoding, verification, human review) and how you would measure its success." | long | definitions with examples; three causes; a labelled pipeline; claim support rate and other measures. |
| `LLM_Lecture_Notes_…pdf` printed pp. 14–16 (notes cite pp. 15–17) §5.1–5.10 | dimension table, metric formulas and comparison table, human eval formats, judge biases, hallucination definition and type table, six causes, claim support rate with the attendance-policy example, seven mitigations, RAG test table, five checkpoint questions | — | The instructor's wording. |
| same, p. 21 Part B Q5 | "average cross-entropy loss 1.2 nats. Calculate perplexity using e^1.2." | numeric | 3.32. |
| `NLP_Practice_Worksheet (2).pdf` Section C Q7 | NER confusion matrix PER/ORG/LOC (rows actual): per-class P, R, F1; macro, weighted, micro; F2 for LOC | numeric | the 3×3 table worked cell by cell. |
| portal Quiz 01 Q1, Q2; Quiz 05 Q1; Quiz 10 Q3; Mid-Term Q2, Q25 (6 marks) | perturbation testing; averages hide weak tasks; accuracy 97% but fraud recall 38%; per-entity F1; robustness ≠ correctness; high accuracy does not imply rare-class recall | MCQ / A–R | the accuracy trap and per-class metrics. |

## 2. The beginner's starting point

Known (re-explained in one plain line where used): a language model predicts the next token with a
probability (blocks 05–07); embeddings and cosine similarity (block 10); RAG retrieves passages and
the LLM answers from them (block 11); Recall@k, MRR, nDCG (block 11). Unknown: every metric of this
block, the confusion matrix, why fluent text can be false, any bias of judges, any hallucination
vocabulary. ln and e^x are used with values given, as the paper gives them.

Rule: every glossary term (precision, recall, BLEU, ROUGE, hallucination, faithfulness …) is absent
from all scenes before its Name-it scene; earlier scenes say "made-up answer", "the score that
counts matching words", "the checker" and so on.

## 3. Concepts in teaching order

Final order (revised during writing: the strict "no term before Name-it" rule forced the binary
and three-class confusion-matrix material into two concepts, so human evaluation and the LLM judge
share one concept, and hallucination's definition, types and causes share another).

| # | Concept | Syllabus line / gap | Needs |
|---|---|---|---|
| c01 | Why evaluation is hard, and the dimensions | 1 Introduction; 2 Evaluation Dimensions (**gap**) | — |
| c02 | Confusion matrix, precision, recall, F1, accuracy trap | instructor's worksheet + portal | — |
| c03 | Three classes: per-class scores, macro / weighted / micro, Fβ (Worksheet Q7) | worksheet Section C | c02 |
| c04 | Perplexity | 3 | block 07 probabilities |
| c05 | BLEU: clipping and brevity penalty | 4 | c02 precision |
| c06 | ROUGE-1, ROUGE-2, ROUGE-L | 5 | c02, c05 |
| c07 | BERTScore and the four-metric comparison | 6 | c06, block 10 cosine |
| c08 | Human evaluation and LLM-as-a-judge | 7 (**gap**), 8 | c01 |
| c09 | Hallucination: definition, intrinsic vs extrinsic, types, causes | 9, 10 | c01 |
| c10 | Factuality vs faithfulness | 11 (**gap**) | c01, c09 |
| c11 | Detection and measurement | 12 (**gap**) | c09, c10, c02 |
| c12 | Mitigation, and evaluating a RAG app | 13, 14 | c09, c11 |
| c13 | The two long questions, faded (Q17 and Q18) | — | all |
| c14 | Recap and exam card | — | all |

Gap map (`gap-map.json`): Evaluation Dimensions → c01, Human Evaluation → c08, Factuality vs
Faithfulness → c10, Hallucination Detection and Measurement → c11. Each has 2–4 Build scenes.

## 4. Each concept

The ids below are the first draft's. Mapping to the final ids: draft c02 → final c02 (binary)
and c03 (three classes); c03 → c04; c04 → c05; c05 → c06; c06 → c07; c07 → c08; c08 and c09 →
c09; c10–c14 unchanged.

**c01 Why evaluation is hard; dimensions.** Core: a written answer can be right in many wordings
and wrong while sounding perfect, so one number is not enough; we judge separate qualities.
Analogies: a cooking contest with a scorecard (chosen, from the notes; each judge row is a
quality); a report card with subjects; a car inspection. Build 1: a question with two correct
answers in different words, then a smooth answer with a wrong date (fluent ≠ true). Build 2: one
answer to "When is the NLP exam and what should I bring?" scored row by row against six questions
(right facts? answers the question? everything asked? backed by the notice? logical? harmless?) — a
table whose ✓/✗ cells fill one by one. Build 3: robustness by changing one word ("not") or adding a
typo, plus speed and cost. Name it (two scenes): correctness, relevance, completeness, faithfulness,
coherence; safety, robustness, efficiency, perturbation test. Watch out: robust ≠ correct (Mid-Term
Q2). Check: which dimension fails for a correct but unrequested answer (relevance).

**c02 Confusion matrix.** Core: for a yes/no checker, count four kinds of outcome, then ask "of what
I flagged, how much was right?" and "of what was really there, how much did I catch?". Analogy: a
metal detector at the airport (chosen) vs a fishing net vs a teacher marking. Build 1: 200 answers,
50 really made up; the checker flags 45, 30 correctly; the 2×2 table fills cell by cell (30, 20, 15,
135). Build 2: 30/45 = 0.667, 30/50 = 0.600, F1 0.632, accuracy 0.825. Build 3: the 1,000 posts /
10 abusive always-"no" model: 99% and recall 0. Build 4: worksheet Q7 3×3, column and row totals,
P, R, F1 per class. Build 5: macro 0.744, weighted 0.760, micro 0.760; F2 for LOC 0.658. Name (two
scenes). Watch out: precision uses the column total. Check: TP 40, FP 10, FN 40 → F1 0.615.
Traps: row vs column; accuracy on imbalance; macro-of-F1 ≠ F1-of-macro.

**c03 Perplexity.** Core: how surprised the model is by real text, turned into "how many equally
likely choices". Analogy: a quiz contestant torn between k options. Build: four-token sentence with
P = 0.5, 0.25, 0.5, 0.125 in a table, −ln P cell by cell, average 1.213, e^1.213 = 3.36; then
1.2 → 3.32 and 0.693 → 2 (Q23); anchors PPL 1 and PPL = V. Name: perplexity, cross-entropy, nat.
Watch out: low perplexity ≠ true; different tokenizers not comparable. Check: four tokens each 0.25
→ 4.

**c04 BLEU.** Core: what share of the candidate's word runs also appear in the reference, made
fair by clipping and a short-answer penalty. Analogy: a copy checker for a translation homework.
Build 1: "the the the cat" vs "the cat sat": naive 4/4, clipped 2/4 = 0.5 (Q40). Build 2:
"the cat is on the mat" vs "the cat sat on the mat": unigram 5/6, bigram 3/5, BP 1, BLEU-2 0.707.
Build 3: "the cat sat" — both precisions 1 but BP e^(1 − 6/3) = 0.368. Name: n-gram, BLEU, clipping,
brevity penalty. Watch out: BP = exp(1 − r/c), not c/r; paraphrases score low. Check: BP when c = 5,
r = 6 → 0.819.

**c05 ROUGE.** Core: how much of the reference the candidate covered (recall first). Analogy:
checking a summary against the teacher's key points. Build 1: Q17's pair, overlap 5, R 5/6, P 5/7,
F1 0.769. Build 2: bigrams 3/6, 3/5, F1 0.545. Build 3: the longest in-order run "the cat on the
mat" = 5; police/gunman example 0.75 vs 0.50. Name: ROUGE, ROUGE-N, ROUGE-L, LCS. Watch out:
"students failed" vs "passed" scores 0.8. Check: which denominator is recall.

**c06 BERTScore + comparison.** Core: match meanings, not spellings, by cosine between token
embeddings. Analogy: a teacher who accepts "automobile" for "car". Build 1: car/automobile fails
exact match. Build 2: 3×2 cosine table, row maxima 0.9, 0.8, 0.4 → P 0.70; column maxima → R 0.85;
F 0.768. Build 3: Monday vs Tuesday still high. Name: BERTScore, plus the comparison table
(perplexity, BLEU, ROUGE, BERTScore: captures / misses / use). Check: paraphrase credit.

**c07 Human evaluation and LLM-as-a-judge (gap).** Core: people with a scoring guide are the gold
standard but slow; an LLM judge is fast but biased, so it is checked against people. Analogy:
cooking-contest critics and a robot critic. Build 1: a rubric and 1–5 ratings by three raters
(4, 5, 2) → disagreement → a senior person settles it. Build 2: pairwise "which is better", order
shuffled, names hidden; 62 wins of 100; two raters agree on 8 of 10, chance 0.5 → κ = 0.6. Build 3:
the judge with the same rubric; swap the order and its verdict flips (position bias). Build 4: the
long-answer and confident-format preference, own-family preference; calibrate on 100
human-labelled items, agreement 85%. Name (three scenes). Watch out: "the judge is objective" (Q41).
Check: Q41 restated.

**c08 Hallucination; intrinsic vs extrinsic.** Core: the model states something made up or not
backed by evidence, fluently. Analogy: a student who writes a confident guess for every question.
Build 1: invented paper title; unsupported, fabricated, inconsistent. Build 2: the trial source
(120 patients): summary says 200 (contradicts) vs adds "funded by the WHO" (cannot be checked).
Name: hallucination, intrinsic, extrinsic, grounded. Check: classify a new pair.

**c09 Types and causes.** Build 1: five-row type table filled row by row with the instructor's
examples. Build 2: six causes, each linked to a small example (next-token objective, knowledge gap,
ambiguous prompt, distribution shift, retrieval failure, pressure to answer). Name: the five type
names. Watch out: citation hallucination can coexist with a true claim. Check: name the type.

**c10 Factuality vs faithfulness (gap).** Core: two different rulers, the world and the given
source. Analogy: a reporter quoting a newspaper that printed a mistake. Build 1: 2×2 quadrant
table cell by cell with the Eiffel Tower. Build 2: Q42 and where the fix goes (the data). Build 3:
RAG evaluation mainly checks faithfulness; closed-book checks factuality. Name: factuality. Check:
true but not in the source.

**c11 Detection and measurement (gap).** Core: break the answer into single facts and check each
against trusted evidence; count. Analogy: a teacher ticking each line of an answer against the key.
Build 1: the instructor's attendance-policy answer, two claims, 1 of 2 supported → 0.5. Build 2: a
10-claim answer, 7 supported → 0.7 and 0.3. Build 3: other detectors: entailment check, sample three
times and compare, check the cited page. Build 4: a detector is a classifier → report P/R/F1 (the c02
numbers), and prefer recall in a hospital. Name: atomic claim, claim support rate, unsupported-claim
rate, NLI, self-consistency. Check: 8 claims, 6 supported → 0.25.

**c12 Mitigation and RAG app evaluation.** Build 1: each cause paired with its fix (RAG with
trusted sources, citations + verification, permission to say "not enough information", tools for
sums, adversarial tests, human review). Build 2: "none guarantees zero". Build 3: the six RAG test
cases table. Build 4: metrics by layer + 20 unanswerable questions, 15 abstentions → 0.75. Name:
abstention, prompt injection, abstention rate. Check: evidence absent → abstain.

**c13 The two long questions, faded.** Worked Q17 (a)–(c); then a fresh ROUGE-1 pair with blanks
("the model answered correctly" vs "the model answered the question correctly": P 1, R 0.667,
F1 0.8); then Q18 pipeline worked; then Q18 with blanks for the measures. Check: ROUGE-1 F1 of a
new pair.

**c14 Recap and exam card.**

## 5. Try-it widgets

None fits (the engine's widgets are tokenizer, regex, DFA and grammar). Tables built cell by cell
carry the numericals instead.

## 6. How the block ends

c13 is the faded worked example for both long questions; c14 gives the exam card. The learner can
then write Q17 and Q18 end to end on paper.

## 7. Phase D: cold self-review fixes

Read `walk.json` cold, scene by scene, as a learner who has seen nothing else. Fixed:

- c02-build2: "It counts false alarms / misses" was ambiguous (counts them, or is hurt by them?).
  Now "False alarms pull it down" / "Misses pull it down".
- c03-build3: Q7(c) quoted mean precision 0.744 and mean recall 0.746 that were never shown. Now
  says they are the averages of the P and R columns of the table just built.
- c08-build1: "not averaged away blindly" used "blind" before blind evaluation is named, with a
  different meaning. Now "not simply averaged away".
- c08-name3: "calibrate" had no plain reading. Added "(compare its verdicts with human scores)".
- c12-build1: "adversarial" was unexplained. Added "(deliberately tricky)".
- c13-build3: the text said "draw five boxes" while the stage drew six (the dose-lookup box).
  Now "a box for each, plus one for dose lookups".
- Layout pass (verify): the six cause chips (c09-build3), the cause → fix columns (c12-build1),
  the self-consistency runs (c11-build3) and the Q18 pipeline boxes (c13-build3) overflowed or
  overlapped; texts were shortened and re-placed until every reveal is clear.
- Earlier, while writing: name-it stages that showed a term before its bold were hidden and made
  to appear with the bolding reveal; "factuality" was removed from the perplexity watch-out
  (it is named in c10); "unsupported claim" and "ungrounded" were moved out of the reveal before
  their naming.

Left as is: exam-line sentences above 25 words (lint warnings only); they are model answers a
learner copies, and splitting them loses the "one line" shape.
