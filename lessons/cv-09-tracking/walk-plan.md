# CV block 09 walkthrough v2: plan (L9 · Following objects across frames)

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/cv/walk-brief.md`. Content checklist: `sources/cv/worksheet-notes/L9.md`
and `subjects/cv/notes/09-tracking.md`. Every number is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Contest 1** (`sources/cv/portal/CV_portal_questions.md`, section B):
  - "ByteTrack's key idea?" → it keeps low-confidence boxes for a second matching pass.
  - "Hungarian: IoUs T1D1 0.6, T1D2 0.3, T2D1 0.5, T2D2 0.1, cost = 1−IoU" → T1→D2, T2→D1,
    total 1.2 (the straight assignment costs 1.3). The trap is the greedy pick of the best single pair.
- **Revision quiz L5–L8** (section D): "What else uses nearest neighbour in some space?" →
  shredder-strip matching, ByteTrack association, DETR Hungarian loss.
- **Worksheet L9**: the worked 2×2 matrix (0.3 vs 1.7), P1a (0.7 vs 1.5), P1b (greedy 1.05
  vs optimal 0.60), P2a–c diagnoses, the DECIDE table, Reflect and Self-check S1–S7, and the
  long "Real Question" (football pipeline). The instructor reuses questions, and revision
  quizzes quote the DECIDE table, so every row is taught.
- The portal export keeps only stems and keys, so the options of the two Contest 1 checks are
  rebuilt (same as `subjects/cv/quiz/09-tracking.js`), and the source line says so.

## 2. The beginner's starting point

- Knows (blocks 07–08): a detector outputs box + class + confidence per object, every frame;
  IoU (intersection over union) scores box overlap; NMS; confidence thresholds.
- Does not know: why a detector cannot link frames, IDs, the cost matrix, why 1 − IoU,
  one-to-one assignment, greedy vs optimal, motion prediction, occlusion handling, MOTA.
- Weak spots: using IoU as a cost while minimising; greedy cheapest cell; mixing up ByteTrack
  (low-confidence second pass) and DeepSORT (appearance).

## 3. Concepts in teaching order

| # | Concept | Prerequisite |
|---|---|---|
| c01 | Tracking-by-detection and persistent IDs | detection (block 08) |
| c02 | The cost matrix and why 1 − IoU | c01, IoU (block 07) |
| c03 | The Hungarian algorithm: cheapest total, not greedy | c02 |
| c04 | Predict, match, update: the Kalman filter, coasting, occlusion | c03 |
| c05 | SORT and DeepSORT: appearance fixes crossings | c04 |
| c06 | ByteTrack: the second pass with low-confidence boxes | c04 |
| c07 | Tracking metrics: MOTA and ID switches | c06, block 07 |
| c08 | Diagnose a tracker: the DECIDE table | c01–c07 |
| c09 | The cost-matrix thread and the football pipeline (Real Question) | all |
| c10 | Recap and exam card | all |

## 4. Per concept

- **c01.** Core: a detector answers "what is here"; a tracker answers "which one is which over
  time". Analogy (chosen over a relay race and parcel tracking): a teacher's head count on a
  school trip — counting heads vs knowing it is the same Riya. Build: frame 1 and frame 2 side
  by side, three cars each, arrows link them, chips get IDs #1–#3. Watch-out: speed needs the
  same car in two frames; counting through a doorway counts a person every frame without IDs.
  Check: L9 MCQ 1.
- **c02.** Core: rows = tracks, columns = detections, cell = cost; good match = cheap. Analogy:
  a taxi dispatcher's distance table. Build: table of IoUs (0.9/0.1/0.2/0.8) turning cell by
  cell into 0.1/0.9/0.8/0.2. Watch-out: IoU as a cost while minimising picks the worst. Check:
  L9 MCQ 11.
- **c03.** Core: pick one detection per track so the total is smallest. Build: both
  assignments drawn as arrows with totals 0.3 vs 1.7; P1a 0.7 vs 1.5; P1b greedy 1.05 vs 0.60.
  Watch-out: Contest 1 matrix where the best single pair (T1-D1) is not in the answer. New
  object → high cost everywhere → new track. Check: Contest 1 Hungarian question.
- **c04.** Core: match against where the object should be now. Build: cyclist at 100 px with
  +20 px/frame (new toy numbers): stale box vs predicted box at 120; the loop; coasting behind a
  pole for two frames. Check: L9 MCQ 14 (loop order).
- **c05.** Core: overlap alone cannot tell crossing people apart; add how they look. Build: red
  and blue shirts cross; IoU-only swaps the IDs; appearance keeps them. Name SORT (the plain
  recipe) and DeepSORT. Check: L9 MCQ 9.
- **c06.** Core: don't throw away faint boxes. Build: three tracks, D1 0.9, D2 0.8, faint D3
  0.3; pass 1 matches the confident ones; pass 2 matches leftover T3 to D3; without it T3 dies
  and returns as a new ID. Check: Contest 1 ByteTrack question.
- **c07.** Core: a tracker is judged on holding IDs. Build: MOTA = 1 − (FN + FP + IDSW)/GT with
  10, 5, 3 of 100 → 0.82 (standard formula, flagged as beyond the worksheet). Watch-out: high
  detection accuracy + many ID switches = jumping labels; low MOTA + few switches = detection
  problem (L9 MCQ 15). Check: typed 0.82.
- **c08.** The DECIDE table filled row by row, then the three P2 diagnoses. Check: L9 MCQ 13.
- **c09.** The thread: shredder → SIFT → tracking → DETR. Exam scene builds the football answer
  reveal by reveal. Check: revision quiz question.

## 5. Try-it widgets

None: the engine's widgets are compiler-specific (tokenizer, regex, dfa, grammar). The cost
matrix is animated on a table stage instead.

## 6. How the block ends

Worked matrix (c02–c03) → P1a with the totals filled → P1b where the learner sees greedy fail →
the Contest 1 matrix as the check, done by the learner. Then the football long answer built
step by step, recap, exam card.

## 7. Phase D (cold read) fixes

See the bottom of this file after the verify pass.

### Phase D fixes (after reading walk.json cold)

- c07-watch: "mAP" appeared without its full form, and "MCQ 15" meant nothing to a learner;
  now "mAP (mean average precision)" and "a worksheet MCQ".
- c06-why: "below about 0.5" was a number the worksheet never gives; now "below a confidence
  cut-off".
- c03: the greedy P1b scene was a second Build after Name-it (breaks the spec order); it is now a
  Watch-out, which is what it teaches. c04: the coasting Build moved before the Name-it scenes,
  and "the filter" became "the tracker" so the Kalman filter is not named early.
- c05-watch: the "IDs swap → ByteTrack ✗" label used a term before its Name-it scene; now
  "keep faint boxes ✗".
- c09 had no Name-it scene; added "one pattern, many costs" (nearest neighbour in some space).
- Labels over 32 characters became text/code elements; c09's four chips moved into a 2×2 grid
  (the first one left the stage).
- Word budgets: c08-build (101) and c09-exam (106) were tightened; c06-exam and c07-exam (39)
  got one more teaching line each.
