# 08 · L8 · Finding objects in images

> Sources: Worksheet L8 "Finding Objects in Images" (Parts 1–4, DECIDE table, Practice P1–P2, Reflect, Self-check S1–S7), L8 worksheet MCQs 1–15, Contest 1 (YOLO 13×13×3 = 507; lower the NMS IoU threshold; two-stage for small crowded cells), Mid-sem Q10 and L7 for mAP and IoU.
> Exam weight evidence: three Contest 1 questions (raw box count, NMS threshold direction, one-stage vs two-stage). NMS by hand is the worksheet's main numerical (two worked runs, one practice run, two MCQs). Detection builds on IoU and mAP from block 07.

## Big picture

A classifier gives one label for the whole image ("dog"). A self-driving car needs **where** every dog, person and cyclist is. **Object detection** outputs, for each object, a **bounding box** (where), a **class** (what) and a **confidence score** (how sure): a list whose length changes from image to image. Because the model cannot know in advance how many objects there are, it floods the image with candidate boxes from a **grid** of cells and **anchor** shapes, then cleans up in a fixed order: drop low-confidence boxes, then **non-maximum suppression (NMS)** removes duplicates using IoU. Finally you choose a family: **one-stage** (YOLO, "You Only Look Once": one fast pass) or **two-stage** (Faster R-CNN, region-based convolutional neural network: propose regions, then look again carefully).

> **Analogy:** a teacher taking attendance from a class photo. A classifier says "this is class 7B". A detector circles every face and writes a name and how sure it is next to each circle; if three circles land on the same face, it keeps the best one.

> **Yaad rakho:** pehle confidence se chhaano, phir NMS se duplicates hatao. Order kabhi mat badlo.

## Concepts

### Detection output: box, class, confidence

- **Classification** = one label for the whole image. **Object detection** = find every object of interest; per object output a **bounding box**, a **class** and a **confidence score**.
- Two jobs at once: **localization** (draw the box, the "where") + **classification** (name it, the "what"), for an unknown number of objects.
- Example output (worksheet figure): three rows — person 0.94, person 0.89, car 0.91 — each a (box, class, confidence).
- **Key insight:** the output is a **variable-length list**. You cannot just add output neurons to a classifier, because the number of objects is unknown (zero, one or dozens) [L8 Reflect 1.1]. So detectors propose many candidates and prune them.
- **Training follows from the two jobs:** two loss terms summed — box regression for coordinates and classification for class probabilities [L8 MCQ 12].
- **Why mAP, not accuracy:** a box is right *by degree* (IoU), the number of objects varies and predictions are ranked by confidence; mAP handles all three [L8 Reflect 1.2].
- **In code:** `model(image)` returns a list of dicts with `boxes`, `labels`, `scores`.

### Grid cells and anchor boxes

- Millions of possible rectangles exist; you cannot test them all. The detector divides the image into an **S×S grid**; each cell predicts a few boxes, each with a class and a confidence. YOLO does all of it in **one forward pass**.
- **Raw box count = S × S × boxes per cell.**
  - Original YOLO: 7 × 7 × 2 = **98** [L8 Part 2, S2].
  - 13 × 13 grid, 3 anchors: 13 × 13 × 3 = **507** [Contest 1].
- **Anchor (anchor box):** a few preset box shapes (tall, wide, square) at a few sizes per cell. The network predicts a small **offset** (box regression) from the anchor instead of a box from scratch: easier to learn, more stable training, handles different shapes [L8 Reflect 2.1].
  - During training, an anchor that overlaps a ground-truth box well (e.g. a tall-thin 1:3 anchor with IoU 0.72 for a pedestrian) is assigned as that object's positive example; without a suitable shape the object has no responsible predictor [L8 MCQ 10].
- **Objectness:** a box's predicted probability that it contains any object. **Confidence = objectness × class score.**
- **Anchor-free:** modern detectors (YOLOv8, FCOS = Fully Convolutional One-Stage) predict boxes directly from points, with no preset shapes. Anchors are still asked and still in production (Faster R-CNN, early YOLO, SSD = Single Shot MultiBox Detector).
- **FPN (feature pyramid network):** combines deep, semantic feature maps with shallow, high-resolution ones so one detector handles small and large objects [L8 MCQ 14].
- **Pipeline:** predict many → confidence threshold → NMS → final detections.

### Confidence threshold and non-maximum suppression

- **Step 1, confidence threshold:** drop every box below a cutoff (say **0.25**). 98 raw boxes → suppose 9 survive [L8 Part 2]. A cheap comparison.
- **Step 2, NMS:** the survivors still hold duplicates around the same object. NMS keeps the best box per object, using **IoU** (block 07) to decide which boxes are the same object.
- **Algorithm:**
  1. Sort all boxes by confidence, highest first.
  2. Take the top box; add it to the keep list.
  3. Remove every remaining box whose IoU with it **exceeds** the threshold (often 0.5).
  4. Repeat from step 2 with the highest box still remaining.
  5. Stop when none remain; the keep list is the answer.
- **Why sort first:** in each clash the best box must survive; suppressing in arbitrary order could keep a weak box and delete the best one [L8 Reflect 3.2].
- **IoU threshold direction (the Contest 1 question):**
  - **too high** (e.g. 0.9) → duplicates rarely exceed it → **duplicates survive** (12 boxes on one scratch stay 12) [L8 MCQ 7];
  - **too low** → distinct nearby objects get merged.
  - "Two boxes on every car, model and confidence threshold fine" → **lower** the NMS IoU threshold [L8 S4].
- **Known failure:** two real objects genuinely overlap (two people hugging, two surgeons shoulder to shoulder at IoU 0.6, touching cells): NMS deletes the second as a "duplicate". Fix: **raise the threshold** (above 0.6) or use **Soft-NMS**, which lowers the neighbour's confidence instead of deleting it [L8 Reflect 3.1, S6].
- **Two uses of IoU, don't mix them:** in mAP, IoU compares a prediction with the **ground truth** (TP or FP?); in NMS, IoU compares **two predictions** (duplicates?) [L8 MCQ 15].
- **In code:** `torchvision.ops.nms(boxes, scores, iou_threshold=0.5)` returns the indices to keep.

### One-stage (YOLO) vs two-stage (Faster R-CNN)

| | One-stage (YOLO, SSD) | Two-stage (Faster R-CNN) |
|---|---|---|
| How it works | Single pass: predict boxes + classes over a grid | RPN proposes regions, then classify + refine each |
| Speed | Fast, real-time | Slower |
| Accuracy | Strong; historically weaker on small/dense objects | Higher on small and crowded objects |
| Backbone | Pretrained CNN | Pretrained CNN + RPN head |
| Reach for it | Video, real-time, edge devices | Offline, accuracy-critical, small objects |

- **RPN (region proposal network):** the first stage of a two-stage detector; it proposes promising regions.
- **Why two-stage wins on small objects:** the proposal step lets the second stage **zoom in and re-examine promising regions at higher effective resolution**, so tiny objects that one grid cell would blur get a dedicated second look [L8 Reflect 4.1].
- **Backbone:** both families sit on a pretrained CNN (convolutional neural network) feature extractor (block 06); both are scored by mAP (block 07). Start by fine-tuning a pretrained detector, not training from scratch.
- The gap has narrowed: modern one-stage detectors are the production default; two-stage is kept for accuracy-critical or small-object work.
- **The answer is never just "YOLO":** "real-time on the edge, so one-stage" or "accuracy-critical small objects offline, so two-stage", with the reason. "Just use the most accurate one" ignores speed: the accurate model may not keep up in real time [L8 Practice P2c].
- Equal overall mAP but two-stage 8× slower? Pick one-stage, unless small-object recall (hidden inside the overall mAP) is what the offline task needs [L8 Reflect 4.2].
- **In code:** `YOLO("yolov8n.pt")(image)` (one-stage); `fasterrcnn_resnet50_fpn(weights=...)` (two-stage).

## Worked examples

### 1. Flood to candidates [L8 Part 2]

    raw boxes = S × S × boxes per cell = 7 × 7 × 2 = 98
    confidence ≥ 0.25 → suppose 9 survive
    NMS on the 9 → one box per object

Contest 1 version: 13 × 13 grid, 3 anchors → 13 × 13 × 3 = **507** raw boxes. Common slip: 13 × 3 = 39 or 13 × 13 = 169 (forgetting one factor).

### 2. NMS run [L8 Part 3; MCQ 3]

Boxes A 0.95, B 0.90, C 0.80, D 0.70. IoUs: A-B 0.80, A-C 0.10, A-D 0.15, B-C 0.12, C-D 0.75. Threshold 0.5.

| Step | Top box kept | Compare (IoU) | Removed | Left |
|---|---|---|---|---|
| sort | – | – | – | A, B, C, D |
| 1 | A | B 0.80 > 0.5; C 0.10; D 0.15 | B | C, D |
| 2 | C | D 0.75 > 0.5 | D | – |

**Final: A and C** (two objects; B and D were duplicates). Note B-C = 0.12 is never used: B was already gone.

### 3. NMS practice [L8 Practice P1; MCQ 6]

P 0.92, Q 0.85, R 0.78, S 0.60. IoUs: P-Q 0.70, P-R 0.05, P-S 0.08, Q-R 0.10, R-S 0.65.

- Keep P; Q (0.70) removed; R (0.05) and S (0.08) stay.
- Keep R; S (0.65) removed.
- **Final: P and R.**

### 4. When NMS is wrong (new numbers from Reflect 3.1)

Surgeon X 0.90, surgeon Y 0.80, IoU(X, Y) = 0.6. Threshold 0.5 → Y removed (0.6 > 0.5), one surgeon lost. Threshold 0.7 → both kept. Soft-NMS → Y kept with a lowered score.

## How it is asked

- **Pattern 1: count the raw boxes** (grid × grid × boxes per cell). Other forms: 7×7×2 = 98 (S2), "why does a 507-box detector still run in real time?" (Reflect 2.2: confidence threshold then NMS, both cheap).
  - Real question [Contest 1] (portal stem): *YOLO uses a 13×13 grid with 3 anchors per cell. How many raw boxes?* Answer **507**. 169 forgets the anchors; 39 forgets one grid dimension; 1521 multiplies by 9 anchors.
- **Pattern 2: NMS threshold direction** (scenario MCQ). Other forms: threshold 0.9 leaves 12 boxes on one scratch (MCQ 7); two surgeons with IoU 0.6 lose one (Reflect 3.1); touching cells (P2b).
  - Real question [Contest 1] (portal stem): *Every car gets 2 boxes; the model and confidence threshold are fine. What do you change?* Answer **lower the NMS IoU threshold**. Raising it keeps even more duplicates; raising the confidence threshold would drop real objects and the question says it is fine; retraining is not needed for a post-processing fault.
- **Pattern 3: run NMS by hand** (MCQ 3, 6; P1): sort, keep, suppress, repeat.
- **Pattern 4: one-stage vs two-stage** with a scenario. Other forms: drone vs microscopy (MCQ 5, P2), mobile at 30 fps (MCQ 9), "just use the most accurate" (P2c).
  - Real question [Contest 1] (portal stem): *Small, crowded cells, offline, accuracy matters most. Which detector?* Answer **two-stage (Faster R-CNN)**: the RPN lets the second stage re-examine small, dense objects at higher effective resolution, and offline means speed does not matter.
- **Pattern 5: written answers** from Self-check S1–S7 (output of a detector, anchors, post-processing order, trade-off with one scenario each, Soft-NMS).

## Exam recipe

1. **Raw count:** S × S × (boxes or anchors per cell).
2. **Post-processing order:** predict many → confidence threshold → NMS → final; score with mAP at a stated IoU.
3. **NMS by hand:** write the sorted list → keep top → strike every box with IoU **>** threshold vs the kept box → repeat with the highest survivor → list the kept boxes.
4. **Threshold fault:** duplicates survive → lower the IoU threshold; distinct neighbours merged → raise it or Soft-NMS.
5. **Family choice:** real-time / video / edge → one-stage; offline, accuracy-critical, small or dense → two-stage; give the reason (single pass vs RPN + second look).

## Traps

- Running NMS before the confidence threshold. The order is confidence first, then NMS.
- Comparing every pair in NMS. Only compare against the box just kept; removed boxes take no further part.
- Raising the NMS threshold to remove duplicates. Raising keeps more; lower it.
- Thinking NMS is always right. Genuinely overlapping objects get deleted: raise the threshold or use Soft-NMS.
- Confusing the two IoUs: mAP compares with ground truth; NMS compares two predictions.
- Answering "YOLO" or "the most accurate" with no reason. Tie the choice to speed vs accuracy and the deployment target.
- Forgetting the anchors factor in S × S × anchors.

## Practice

1. Run NMS at 0.5: P (0.92), Q (0.85), R (0.78), S (0.60); IoUs P-Q 0.70, P-R 0.05, P-S 0.08, Q-R 0.10, R-S 0.65.

<details><summary>Answer</summary>

Sort P, Q, R, S. Keep P, remove Q (0.70 > 0.5). Keep R, remove S (0.65 > 0.5). Final detections: P and R.

</details>

2. A factory defect detector uses NMS threshold 0.9 and fires 12 overlapping boxes on one large scratch. What happens and what do you change?

<details><summary>Answer</summary>

Most of the 12 boxes survive, because their pairwise IoU rarely exceeds 0.9, so one scratch is counted many times. Lower the NMS IoU threshold (e.g. to 0.5) so the duplicates are suppressed [L8 MCQ 7].

</details>

3. Counting overlapping cells in microscopy, offline, many cells touch. Which family, and one post-processing change?

<details><summary>Answer</summary>

Two-stage (Faster R-CNN): offline and accuracy-critical with small, dense objects. Raise the NMS IoU threshold or switch to Soft-NMS so touching cells are not deleted as duplicates [L8 Practice P2b].

</details>

4. Why predict an offset from an anchor rather than box coordinates directly?

<details><summary>Answer</summary>

The anchor already gives a roughly right shape and size at the cell; learning a small correction is easier and more stable than regressing absolute coordinates from scratch, and different anchor shapes cover tall, wide and square objects [L8 Reflect 2.1].

</details>

5. A 13×13 grid with 3 anchors gives how many raw boxes, and what two steps shrink them cheaply?

<details><summary>Answer</summary>

13 × 13 × 3 = 507. First a confidence threshold (a simple comparison) drops most boxes, then NMS removes duplicates among the few survivors. Both are cheap next to the single forward pass [L8 Reflect 2.2].

</details>

## One-day revision

- **Detection output:** per object a bounding box (where), class (what), confidence (how sure); a variable-length list. Localization + classification; two loss terms (box regression + classification).
- **Grid:** S×S cells, each predicts a few boxes; raw = S·S·boxes: 7·7·2 = 98, 13·13·3 = 507.
- **Anchors:** preset shapes; predict offsets. Anchor-free (YOLOv8, FCOS) predict from points. Confidence = objectness × class score. FPN = multi-scale features.
- **Post-processing:** confidence threshold (e.g. 0.25) → NMS → final → mAP at stated IoU.
- **NMS:** sort by confidence; keep top; remove IoU > threshold; repeat. A,B,C,D example → A and C; P,Q,R,S → P and R.
- **Threshold:** too high keeps duplicates (lower it); too low merges neighbours (raise it / Soft-NMS). Overlapping real objects → Soft-NMS.
- **One-stage (YOLO, SSD):** single pass, fast, real-time, edge. **Two-stage (Faster R-CNN):** RPN proposals then classify/refine; slower, better on small/crowded objects (second look at higher effective resolution).

## Two-hour revision

- Box + class + confidence per object; variable-length list.
- Raw boxes = S×S×anchors: 13×13×3 = 507 (Contest 1).
- Order: confidence threshold, then NMS.
- NMS: sort, keep top, drop IoU > threshold, repeat.
- Duplicates surviving → lower NMS IoU threshold (Contest 1).
- Overlapping real objects deleted → Soft-NMS or raise threshold.
- Small, crowded, offline → two-stage (Contest 1); real-time edge → one-stage.

## Thirty-minute revision

- Detector = box + class + confidence.
- 13 × 13 × 3 = 507 raw boxes.
- Confidence threshold first, NMS second.
- NMS removes boxes with IoU above the threshold vs the kept box.
- Duplicates → lower the threshold. Merged neighbours → raise it / Soft-NMS.
- YOLO = one fast pass. Faster R-CNN = RPN + second look, better on small objects.
