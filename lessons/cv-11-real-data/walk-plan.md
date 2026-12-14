# Walk plan: L11 · Surviving real data

Sources: sources/cv/worksheet-notes/L11.md, L12.md (checkpoint Q31–Q42), sources/cv/portal/CV_portal_questions.md, the lecture MCQ bank. Coverage before scene count (lead instruction): every concept, KEY INSIGHT, worked example, DECIDE row, trap, practice item and self-check from the worksheet is taught.

## Phase A: concepts

- c01 Why the benchmark lied: the four villains: why, picture, build, name, exam
  Exam line: Real data has four villains: class imbalance, small data, occlusion, distribution shift. Fix the data and the pipeline before the model.
- c02 Why accuracy lies on imbalanced data: why, build, name, check (L11 worksheet MCQ 6), exam
  Exam line: 900 normal : 100 defect → "always normal" is 90% accurate and catches zero defects. High accuracy + near-zero rare-class recall = the imbalance signature.
- c03 Level: resampling the data: why, build, name, watchout, exam
  Exam line: Oversample the minority (about 9× for 900:100, with augmentation), undersample the majority (down to 100, wastes data), or draw classes equally per batch.
- c04 Level: reweighting the loss with class weights: why, build, build, name, check (L12 Practice (checkpoint Q33)), exam
  Exam line: w = N / (K × n): 900:100 → 0.556 and 5.000 (9 : 1); 800:200 → 0.625 and 2.5 (4 : 1); 1500:300 → 0.600 and 3.000 (5 : 1). The ratio is the inverse of the counts.
- c05 Focal loss: why, build, name, watchout, check (L11 worksheet MCQ 3), exam
  Exam line: Focal loss multiplies each example's loss by (1 − pₜ)^γ: at γ = 2, pₜ 0.9 → 0.01, 0.5 → 0.25, 0.2 → 0.64; 0.95 → 0.0025 vs 0.30 → 0.49 (196×).
- c06 Level: moving the decision threshold: why, build, build, name, check (L11 Practice P1(c)), exam
  Exam line: Lowering the threshold raises recall and lowers precision: at 0.50 recall 0.67, precision 1.00; at 0.44 recall 1.00, precision 0.75. Free, so try it first.
- c07 Level: the metric, and the four levels in order: why, build, name, check (L11 worksheet MCQ 9), exam
  Exam line: Report F1, per-class recall or PR-AUC, not accuracy; PR-AUC beats ROC-AUC on imbalance. Cheapest first (L12 A32): threshold → loss → resampling → metric.
- c08 Small data: pretrain first: why, build, name, check (L11 worksheet MCQ 7), exam
  Exam line: Four levers: transfer learning (freeze more on less data; freeze BN statistics), augmentation, regularization, foundation-model fallbacks; cross-validate small sets.
- c09 Augmentation: the toolbox and its two rules: why, build, build, name, name, watchout, check (Contest 1 (augmentation not valid for chest X-ray)), exam
  Exam line: Families: geometric, photometric, occlusion-style, mixing. Rules: augment train only; the label must survive (no horizontal flip for chest X-rays, Contest 1).
- c10 Occlusion: three fixes: why, build, name, watchout, exam
  Exam line: Cutout / random erasing in training, temporal tracking (ByteTrack keeps low-confidence boxes, L9), and raising the NMS IoU threshold or Soft-NMS for crowds (L8).
- c11 Distribution shift: fix the input first: why, build, name, watchout, check (L12 worksheet MCQ 9 (checkpoint Q39)), exam
  Exam line: Classical front-end (CLAHE on L, bilateral denoise) before an unchanged model; augment for the shift; collect target-site data when the gap is large. Val great, deploy bad: leak, shift, wrong metric, overfit val.
- c12 Hybrid pipelines, and how to defend one: why, build, name, check (L11 worksheet MCQ 15), exam
  Exam line: raw → classical pre (colour space, CLAHE, denoise) → deep core (detect/segment) → classical post (morphology, NMS) → track (IDs) → decision. Defend: failure fixed, cheapest fix, metric, unfixable failure.
- c13 Decide: symptom, villain, first fix: why, build, build, exam
  Exam line: The DECIDE table, the factory brief (P3) and the 3,000 X-ray plan are the long answers of this block.
- c14 Recap and the exam card: recap, exam
  Exam line: Contest 1 asked the invalid X-ray augmentation and the no-retraining front-end; the L12 checkpoint supplies the numericals and long answers.

## Numbers (recomputed in verify_walk.mjs)

- 900 : 100 → always-normal accuracy 90%, recall 0; weights 0.556 / 5.000 (9 : 1; each class × count = 500).
- P1(a) 1500 : 300 → 0.600 / 3.000 (5 : 1). L12 Q33 800 : 200 → 0.625 / 2.5 (4 : 1).
- Focal γ = 2: pₜ 0.9 → 0.01, 0.5 → 0.25, 0.2 → 0.64; P1(b) 0.95 → 0.0025, 0.30 → 0.49 (196×); pₜ² trap 0.81 / 0.04.
- Threshold table: 0.50 → TP 2 FN 1 FP 0, R 0.67, P 1.00; 0.44 → TP 3 FP 1, R 1.00, P 0.75.
- P1(c): threshold 0.46, called G H I J, precision 3/4 = 0.75 (typed check).

## Phase D: cold-review fixes

- Post-name builds moved before the Name-it scene (c04 P1(a), c06 P1(c)); the CLAHE-vs-fine-tune comparison (R4) became a watch-out.
- c09 name scene split in two (families; the two rules) to stay within five marks.
- Terms before naming removed: focal (c04-exam), PR-AUC (c07 table now "PR curve"), fallback (c08), domain-valid (c08-exam), front-end (c11-build). YOLO spelled out in c11-exam.
- DECIDE table rows shortened to fit at ≥ 24 px; pipeline boxes renamed pre/post with "classical:" labels.
- Imbalance level order: the worksheet S2 lists data, loss, threshold, metric; the L12 A32 key says cheapest first (threshold, loss, data, metric). The walk teaches the cheapest-first order and mentions the other.
