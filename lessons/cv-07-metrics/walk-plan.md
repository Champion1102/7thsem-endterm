# CV block 07 walkthrough v2: plan (L7 · Measuring whether it works)

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and `research/cv/walk-brief.md`.
Content checklist: `sources/cv/worksheet-notes/L7.md` (every Part, KEY INSIGHT, worked example, DECIDE row,
Practice, Reflect and Self-check idea). Every number is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Mid-sem Q2** [2 marks] (reused in Contest 1): false alarms are costly (a good part is rejected) → **precision**.
- **Mid-sem Q9** [4 marks]: IoU 0.25 → Dice? → **0.40** (Dice = 2·IoU/(1+IoU)).
- **Mid-sem Q10** [4 marks]: mAP@0.5:0.95 vs mAP@0.5 → **lower** (needs tightly aligned boxes).
- Source: `sources/cv/portal/CV_portal_questions.md` §A. The portal export keeps only stems and keys, so the
  options in the Checks are rebuilt (said in each scene's source line).
- Worksheet MCQs (`cv_lecture_7_mcqs.csv`): imbalance (1, 6), P/R numericals (2), which metric (3, 13, 15),
  plain-words P/R (7), mAP gap and IoU threshold (8, 12), IoU numericals (4, 9), Dice (5, 10), ROC-AUC (11), mAP order (14).
- Written: Reflect and Self-check S1–S7 (why accuracy lies, define P/R with tasks, why harmonic mean, IoU pass/fail,
  walk through mAP, Dice vs IoU, ROC-AUC vs F1).

## 2. The beginner's starting point

Knows Python, basic ML (a classifier outputs a label), and the word "accuracy". Has not met a confusion
matrix, never computed precision/recall by hand, does not know what a detector's box score is, and has never
compared overlaps. Block 08 (detection) and 10 (segmentation) come later, so boxes and masks are introduced
here in plain words.

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Accuracy and the imbalance trap | – |
| c02 | The confusion matrix (TP, FP, FN, TN) | c01 |
| c03 | Precision and recall | c02 |
| c04 | F1 (harmonic mean) and specificity | c03 |
| c05 | Which error costs more (the trade-off) | c03 |
| c06 | IoU: scoring a box | c02 |
| c07 | Confidence sweep, PR curve and AP | c03, c06 |
| c08 | mAP and the IoU threshold (mAP@0.5 vs @0.5:0.95) | c07 |
| c09 | Dice vs IoU for masks | c06 |
| c10 | ROC-AUC, the threshold-free number | c03, c04 |
| c11 | Choosing the metric (DECIDE table, in code) | all |
| c12 | Recap and exam card | all |

## 4. Per concept: idea, analogy, animation, traps, check

- **c01** Idea: accuracy rewards the lazy majority guess. Analogy (picked over "weather forecaster who always
  says no rain" and "exam with 99 easy questions"): a smoke alarm with no battery is "right" 364 days a year.
  Build: 990 healthy + 10 cancer chips, the lazy model stamps "healthy", tally 990/1000 = 99%, cancers caught 0/10.
  Traps: S1 (97% on 96% data = 1 point over baseline), Reflect fraud 99.9%. Check: L7 MCQ 1.
- **c02** Idea: split right/wrong into four boxes by what the model said and what was true. Build: four scans
  fly into a 2×2 grid; then the retrained cancer model's counts fill the table cell by cell (8, 30, 2, 960),
  accuracy 96.8%. Trap: positive/negative = what the model SAID, true/false = whether it was right.
- **c03** Idea: precision reads the "said positive" row, recall the "really positive" column. Analogy: a
  fishing net (fish caught vs boots in the net). Build: tone the row → 8/38 ≈ 0.21; tone the column → 8/10 = 0.80.
  Trap: swapping FP and FN; plain words for P 0.95 / R 0.40 (MCQ 7). Check: L7 MCQ 2 (0.90, 0.75).
- **c04** Idea: one number that is low if either is low. Build: arithmetic 0.505 vs F1 0.33; P1 defect F1 0.82;
  specificity 960/990 ≈ 0.97. Trap: arithmetic mean. Check: typed F1 for P 0.95, R 0.40 → 0.56. Exam: S3 answer.
- **c05** Idea: flag more → recall up, precision down; pick the costlier error. Analogy: airport scanner.
  Build: task cards fly into a "recall" bin or a "precision" bin (tumour, spam, defect, rejecting good parts).
  Trap: Mid-sem Q2 near miss (recall). Check: Mid-sem Q2. Exam: S2 answer built reveal by reveal.
- **c06** Idea: a box is right by degree; IoU = shared ÷ covered. Analogy: two tracing-paper sheets. Build: a pixel
  grid, G cells, P cells, B (both) cells counted: 8/24 ≈ 0.33 (fail at 0.5); P2 on a bigger grid: 12/48 = 0.25.
  Trap: union without subtracting (8/32). Check: typed S4 (0.25).
- **c07** Idea: every box has a score; sweep the cut, get (P, R) points, area = AP. Build: table filled row by row
  (new example TP, TP, FP, TP, FP with 4 objects), then the area as three strips → 0.6875. Trap: why not one cut
  (Reflect 3.2).
- **c08** Idea: AP per class, mean over classes; stricter IoU turns TPs into FPs. Build: AP table (0.69, 0.51 →
  0.60); one box with IoU 0.62 judged at ten thresholds (TP ×3, FP ×7). Traps: "averages more so higher";
  0.72 vs 0.41 gap (MCQ 8). Check: Mid-sem Q10. Exam: S5 answer built reveal by reveal.
- **c09** Idea: masks are pixel sets; Dice counts the overlap twice. Build: 1 cell = 10 px grid (10, 12, overlap 8)
  → Dice 0.73, IoU 0.57; the identity Dice = 2·IoU/(1+IoU) with P3 (0.52 → 0.69) and a small conversion table.
  Trap: Dice = 2 × IoU. Check: Mid-sem Q9. Exam: S6 + why medical prefers Dice.
- **c10** Idea: before a threshold exists, ask "does it rank positives above negatives?". Build (new example):
  2 positives, 2 negatives, 4 pairs, 3 ranked right → AUC 0.75. Trap: ROC-AUC ignores the operating point (S7).
  Check: L7 MCQ 11.
- **c11** The DECIDE table row by row; P4 (shelf detector, lesion segmentation, rare-defect classifier) cards fly
  to their metric; the "In code" lines. Trap: mAP without the IoU threshold; Dice vs IoU unstated. Check: L7 MCQ 15.

## 5. Try-it widgets

None: the engine's widgets are for compilers (tokenizer, regex, DFA, grammar). The numbers are practised with
typed `input` checks instead.

## 6. How the block ends

Each numerical concept goes worked example → second example with the same layout → a typed Check
(F1 0.56, IoU 0.25, Dice 0.40). The recap lists every formula with its worksheet numbers; the exam card names
Mid-sem Q2/Q9/Q10 and the written S-questions.

## 7. Phase D: cold self-review fixes

Cold read of `walk.json` only, as a beginner:

- c01-exam promised "confusion matrix and recall" before either was taught; rewritten in plain words ("how many rare cases it caught").
- c02-name had six highlights; the second reveal's highlight removed.
- c06 grid: overlap cells first appeared already lettered B, so the "count the shared patch" move showed the answer early. They now start as G and turn into B when the model's box arrives.
- c09 formula scene was a Build after the Name-it (spec order); it is now a second Name-it scene that derives the formula from the named Dice.
- c05 task chips ran off the right edge; moved to two rows.
- c03-why had a 31-word sentence; split.
- Stage labels over 32 characters shortened (grid legend, union reason, sweep note).
- Two check explanations were under 25 words; each now says why, not just the arithmetic.
- The worksheet's "carry this forward" line (later blocks are judged by these metrics) was missing; added to the second recap.
- c02 quadrant slots overlapped the named codes in the Name-it scene; slots hidden there.
