# CV block 08 walkthrough v2: plan (L8 · Finding objects in images)

Written before the JSON, per `research/walkthrough-v2/block-brief.md` Phase A and
`research/cv/walk-brief.md`. Content checklist: `sources/cv/worksheet-notes/L8.md`
and `subjects/cv/notes/08-detection.md`. Every number is recomputed in `verify_walk.mjs`.

## 1. What the exam asks

- **Contest 1** (`sources/cv/portal/CV_portal_questions.md` §B), three questions:
  - YOLO 13×13 grid, 3 anchors → **507** raw boxes;
  - every car gets 2 boxes, model and confidence threshold fine → **lower the NMS IoU threshold**;
  - small, crowded cells, offline, accuracy first → **two-stage (Faster R-CNN)**.
  The portal export keeps only stem + key, so options in checks are rebuilt (said in `source`).
- **Worksheet L8**: two NMS runs by hand (A,B,C,D → A,C; P,Q,R,S → P,R), the 7×7×2 = 98
  count, the DECIDE table, Reflect and Self-check S1–S7 (written answers), 15 worksheet MCQs.
- Expected working: S×S×k with the factors written; NMS as sort → keep → strike IoU > t → repeat;
  scenario answers with the reason (speed vs accuracy; threshold direction).

## 2. Starting point

Knows from block 07: IoU (box overlap), true/false positives, mAP at a stated IoU. Knows a CNN
classifier and a pretrained backbone from block 06. Does not know: detection output, grids,
anchors, offsets, objectness, the two-step clean-up, NMS, Soft-NMS, RPN, one- vs two-stage.

## 3. Concepts (teaching order, prerequisite)

| # | Concept | Needs |
|---|---|---|
| c01 | What a detector outputs (box, class, confidence; variable-length list; two losses; why mAP) | block 07 |
| c02 | Grid cells and anchors: flooding the image (S×S×k: 98, 507) | c01 |
| c03 | Offsets, anchor assignment, anchor-free, FPN | c02 |
| c04 | Clean-up step 1: objectness, confidence and the confidence threshold (98 → 9; why 507 is still real time) | c02 |
| c05 | NMS by hand (A–D worked, why sort first, P–S faded, two IoU uses) | c04, IoU |
| c06 | The NMS IoU threshold: too high vs too low (duplicate cars, 12 boxes on a scratch) | c05 |
| c07 | When NMS deletes a real object: Soft-NMS (surgeons IoU 0.6, touching cells) | c06 |
| c08 | One-stage vs two-stage (single pass vs RPN + second look; small objects) | c01–c05 |
| c09 | Choosing and justifying: the DECIDE table (drone, microscopy, 30 fps phone, manager, equal mAP 8× slower) | c08 |
| c10 | Recap and exam card (pipeline order + metric, S7) | all |

## 4. Per concept: idea, analogy, build, traps, check

- **c01** Idea: one row (box, class, how sure) per object, unknown count. Analogy: circling every
  face in a class photo. Build: three rows person .94, person .89, car .91 appear over a photo;
  then images with 0 / 3 / 12 objects show why a fixed output layer fails. Trap: accuracy for a box
  (it is right by degree, IoU). Check: L8 MCQ 1.
- **c02** Idea: split into S×S cells, each proposes k boxes. Build: a 7×7 board lights up, ×2,
  = 98; then three preset shapes per cell, 13×13×3 = 507. Trap: 169 / 39. Check (typed): Contest 1, 507.
- **c03** Idea: start from a preset shape and learn a small nudge. Analogy: altering a ready-made
  shirt. Build: tall anchor 40×120 + offsets (+4, −3, +4, +6) → fitted box 44×126; anchor with IoU
  0.72 becomes the pedestrian's responsible predictor. Name: offset, anchor-free (YOLOv8, FCOS), FPN.
  Check: L8 MCQ 10.
- **c04** Idea: drop unsure boxes first. Build: 98 → cut 0.25 → 9 survivors in two clusters;
  confidence = objectness × class score (0.9 × 0.8 = 0.72). Trap: doing the duplicate clean-up first.
- **c05** Idea: keep the best, strike its look-alikes, repeat. Analogy: keeping the sharpest of
  five photos of the same monument. Build: table A–D cell by cell (B and D struck); unsorted order
  keeps D and B, the two weakest; P–S half done (learner finishes in the check, L8 MCQ 6). Trap:
  comparing every pair; mixing the mAP IoU (vs ground truth) with the NMS IoU (vs another box).
- **c06** Idea: the threshold is a knob with two failure sides. Build: K1/K2 on car 1 (IoU 0.7),
  M on car 2 (0.4 / 0.35): t = 0.9 keeps 3 boxes, t = 0.3 keeps 1 (car 2 lost), t = 0.5 keeps 2;
  12 boxes on one scratch at 0.9 all survive. Check: Contest 1 (lower the threshold).
- **c07** Idea: two real objects can overlap. Build: surgeons X .90, Y .80, IoU 0.6: t 0.5 deletes Y,
  t 0.7 keeps both, Soft-NMS keeps Y at 0.80 × (1 − 0.6) = 0.32 (one common form, new example).
  Check: L8 MCQ 4. Exam: S6 short answer.
- **c08** Idea: one fast look vs propose then look closely. Analogy: skimming a page vs reading
  marked lines with a magnifying glass. Build: two pipelines drawn box by box. Name: one-stage,
  two-stage, YOLO family, SSD, Faster R-CNN, RPN, backbone; comparison table row by row. Trap:
  "two-stage wins because it is bigger" (it wins by a second look at higher effective resolution).
  Check: Contest 1 small crowded cells. Exam: S5.
- **c09** DECIDE rows, P2a–c, MCQ 9 (30 fps phone), Reflect 4.2. Trap: answering "YOLO" with no reason.
- **c10** Recap + exam card + S7 (order of steps, scored with mAP at a stated IoU).

## 5. Try-it widgets

None: the engine's widgets are compiler widgets. NMS is shown as a table animated cell by cell.

## 6. How the block ends

The learner can run NMS on paper: fully worked (A–D), half-worked (P–S, finished in the check),
then the threshold questions with numbers they can recompute.

## Phase D: cold-review fixes

Read walk.json cold, as a beginner. Fixed:

- c03 (anchors) named Faster R-CNN, SSD and NMS before they are taught (exam answer and an MCQ
  option); rewritten as "classic detectors and early YOLO" and "the duplicate clean-up".
- c04: the "507 still real time" build sat after the Name-it scene; moved before it (spec order).
- c05 worksheet run was 104 words; tightened to one short sentence per round.
- c08 Name-it had seven bold terms; split into "one-stage and two-stage" and "RPN and backbone",
  and the second scene now carries the DECIDE row "fine-tune a pretrained detector".
- c07 surgeons stage: the X/Y chips overlapped the result lines; moved left.
- Checked that no scene uses TP, FP, fps or GT unexplained (verify forbids them bare).

Final shape: 10 concepts, 73 scenes, 8 checks (11%): 3 Contest 1, 5 worksheet MCQs.
