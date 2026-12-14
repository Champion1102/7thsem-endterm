# 11 · L11 · Surviving real data

> Sources: Worksheet L11 (Surviving Real Data: imbalance, small data, occlusion, hybrid pipelines), the L12 mid-semester checkpoint (42 interview questions with the official key, especially Q31–Q42), L11 and L12 worksheet MCQs.
> Exam weight evidence: Contest 1 asked which augmentation is not valid for chest X-rays (horizontal flip). Contest 1 also asked the low-light "no retraining" front-end (CLAHE on L), which is the hybrid-pipeline idea of this block. The L12 checkpoint is the instructor's own bank of long answers: class-weight numericals (Q33), the four imbalance levels (Q32), augment-train-only (Q34), occlusion fixes (Q35) and full pipeline designs (Q37, Q38). Expect scenario MCQs, a class-weight or focal-loss numerical, and a "design and defend a pipeline" long answer.

## Big picture

A model that scores 94% on a clean benchmark can collapse on a factory line. The model did not change; the **data** did. Benchmarks are curated: balanced classes, clean light, centred objects, and a test set drawn from the same source as training. Real data has four villains: **class imbalance, small data, occlusion, and distribution shift**. The course's thesis is that you rarely fix these with a bigger network. You fix them with the data (resampling, reweighting, augmentation) and with a **hybrid pipeline**: classical operations before and after a deep model.

> **Analogy:** a student who practised only from one neat textbook. The exam paper is handwritten, smudged, with the rare topic they skipped. Their brain did not change; the paper did. The fix is better practice material and a checklist around the brain, not a bigger brain.

> **Yaad rakho:** pehle data aur pipeline theek karo, model baad mein.

## Concepts

### Class imbalance: resampling, class weights, focal loss, threshold moving

**The problem.** The thing you care about is rare (defects, tumours, fraud). With **900 normal : 100 defect**, a model that always says "normal" is **90% accurate** and catches **zero** defects. Accuracy rewards the lazy answer [L11 Part 2].

There are **four levels** to intervene at. The worksheet lists them as data, loss, threshold, metric; the L12 key (A32) orders them **cheapest first**: threshold, loss, resampling, metric.

**Level 1 — the data (resampling).**
- **Oversample** the minority: repeat or augment the rare class until batches balance. 900 : 100 → oversample defects about **9×**. Risk: the same rare images repeat, so the model can memorise them; pair it with augmentation.
- **Undersample** the majority: drop normals down to 100. Cheap but throws data away.
- **Class-balanced sampling**: draw each class equally per batch.

**Level 2 — the loss (reweighting).**
- **Class weighting**, the "balanced" rule:

        wₘ = N / (K × nₘ)     N = total images, K = number of classes, nₘ = count of class m

  900 : 100 → w(normal) = 1000 / (2 × 900) = **0.556**, w(defect) = 1000 / (2 × 100) = **5.000**, ratio **9 : 1** (the inverse of the count ratio).
- **Focal loss** multiplies each example's loss by the **modulating factor (1 − pₜ)^γ**, where pₜ = the model's confidence on the true class. At γ = 2: easy pₜ = 0.9 → 0.01 (keeps 1%); borderline 0.5 → 0.25; hard 0.2 → 0.64 (keeps 64%). A wall of easy majority examples almost stops counting; rare hard cases drive the gradient. At γ = 0 it is plain cross-entropy.

**Level 3 — the decision threshold (free, try it first).** The 0.5 cutoff is a choice, not a law. **Lowering it raises recall and lowers precision.** For a rare but critical class, move it on purpose.

**Level 4 — the metric.** Stop reporting accuracy. Use **F1, per-class recall, or PR-AUC** (area under the precision-recall curve). On imbalance, PR-AUC is more honest than ROC-AUC (area under the receiver operating characteristic curve), because ROC's false-positive rate has a huge true-negative denominator.

> **Analogy:** a security guard who waves everyone through is "99% correct" because 99% of visitors are innocent. You fix him by paying a bonus for each real catch (class weight), by making him look harder at suspicious people (focal loss), by lowering the bar for a bag check (threshold), and by judging him on catches, not on smiles (metric).

In code: `CrossEntropyLoss(weight=w)` or `sigmoid_focal_loss(...)`; threshold with `(probs > t)`, t chosen on the PR curve.

### Small data: transfer learning and domain-valid augmentation

"We have 3,000 chest X-rays." Training from scratch on that overfits hard. Four levers, roughly in order of impact [L11 Part 3]:

1. **Transfer learning (first move, L6).** Start from an ImageNet-pretrained backbone. **Smaller data → freeze more.** Tiny data → freeze the whole backbone, train only the head. Freeze the batch-norm running statistics on small sets.
2. **Data augmentation.** Families: **geometric** (flip, rotate, crop, scale — the L4 affine transforms), **photometric** (brightness, contrast, colour jitter — the L2 HSV/LAB shifts), **occlusion-style** (random erasing, cutout), **mixing** (mixup, CutMix: blend two images and their labels).
3. **Regularization (L5).** Strong augmentation, dropout, weight decay, early stopping. Smaller data needs more.
4. **Foundation-model and synthetic fallbacks.** No labels? **CLIP** (Contrastive Language–Image Pre-training) zero-shot and **SAM** (Segment Anything Model) need no task training; diffusion can synthesise rare cases. Use **cross-validation** (rotate the validation split), because one small validation set is noisy.

**Two augmentation rules (interview gold):**

- **Augment train only, never validation or test.** Augmenting the validation set leaks and inflates the score.
- **Augmentation must respect the domain.** A label must survive the transform. A mirrored car is still a car, but a **horizontally flipped chest X-ray swaps left and right** (the heart moves sides, changing medical meaning), and flipping text or a 6/9 destroys the label. For skin lesions, heavy colour shifts are wrong because colour is diagnostic.

Augmented copies are **correlated**, not k new independent images. Augmentation curbs overfitting; it does not invent genuinely new cases.

> **Yaad rakho:** augmentation sirf train pe; aur woh transform jo label na badle.

### Occlusion

Objects partly hidden, overlapping or crowded break detectors and trackers. Three fixes, each from an earlier worksheet [L11 Part 4; L12 Q35]:

- **Occlusion-style augmentation** (random erasing / cutout): hide patches during training so the model learns partial objects.
- **Temporal tracking (L9):** in video, a tracker carries identity through a brief occlusion. **ByteTrack** keeps low-confidence (faint, half-hidden) detections for a second matching pass.
- **NMS tuning for crowds (L8):** when real objects overlap heavily, standard NMS (non-maximum suppression) deletes true boxes → **raise the NMS IoU threshold or use Soft-NMS**, which lowers a neighbour's score instead of deleting it.

Lowering the confidence threshold alone is not an occlusion fix: the model never learned partial objects, so it just adds false positives.

### Distribution shift

The test (deployment) data differs from the training data: low light, blur, fog, a new camera, a new site. Fixes [L11 Part 4]:

- **Classical front-end (the hybrid move, L1–L2):** CLAHE (contrast-limited adaptive histogram equalization) on the L channel of LAB, a bilateral denoise, a robust colour space — all **before** the detector. This is the "improve low-light detection **without retraining**" answer.
- **Augment for the shift:** simulate deployment conditions (darken, blur, add noise) during training.
- **Domain adaptation / re-collection:** when the shift is large, you eventually need labelled data from the target site.

A model that is great on validation and bad in production has four usual causes (L12 Q39): a **train/val leak**, **distribution shift**, a **wrong metric** hiding the failure, or **overfitting a small validation set**.

### Hybrid classical + deep pipelines

The canonical pipeline [L11 Part 5]:

    raw image → Classical pre (colour space, CLAHE, denoise; L1·L2)
              → Deep core, learned (detect / segment; L8·L10)
              → Classical post (morphology, NMS; L3·L8·L10)
              → Track (IDs over time; L9) → decision

- Classical stages are **cheap, need no data, interpretable, and run on the edge**. The learned core does the heavy perception that is too complex to hand-code.
- **Defend a pipeline in four steps:** (1) the failure each stage fixes; (2) the cheapest fix that works (threshold move and classical op before retraining); (3) the imbalance-honest metric; (4) the failure **no configuration fixes**, said honestly (for example, a defect type absent from the training images).

> **Analogy:** a restaurant kitchen. Washing vegetables (pre) and plating (post) follow fixed rules any helper can do. Only the cooking (core) needs the expert chef.

## Worked examples

### Example 1 — Balanced class weights, 900 : 100 [L11 Part 2]

Formula wₘ = N / (K × nₘ). N = 1000, K = 2.

- w(normal) = 1000 / (2 × 900) = 1000 / 1800 = **0.556**
- w(defect) = 1000 / (2 × 100) = 1000 / 200 = **5.000**
- Ratio 5.000 / 0.556 = **9 : 1**, the inverse of 900 : 100.

Why: each class's weight × its count = N/K = 500, so both classes contribute equally to the total loss. Common slip: using n of the other class.

### Example 2 — Class weights, 800 : 200 [L11 S3; L12 Q33]

N = 1000, K = 2. w(normal) = 1000 / 1600 = **0.625**. w(defect) = 1000 / 400 = **2.5**. Ratio **4 : 1**.

### Example 3 — Practice P1 [L11 P1]

(a) 1,500 background, 300 defect: N = 1800, K = 2. w(background) = 1800 / 3000 = **0.600**; w(defect) = 1800 / 600 = **3.000**; ratio **5 : 1**.

(b) Focal at γ = 2: easy pₜ = 0.95 → (0.05)² = **0.0025**; hard pₜ = 0.30 → (0.70)² = **0.49**. The hard example dominates, about **196×** the easy one (0.49 / 0.0025).

(c) Scores G 0.88 (P), H 0.52 (P), I 0.49 (N), J 0.46 (P), K 0.31 (N). The lowest positive is J = 0.46, so set the threshold to **0.46** to catch all three positives. That also lets in I = 0.49 (a negative). TP = 3, FP = 1 → **precision = 3/4 = 0.75** at recall 1.0.

### Example 4 — Focal factors at γ = 2 [L11 Part 2]

| pₜ (confidence on true class) | 1 − pₜ | (1 − pₜ)² | share of loss kept |
|---|---|---|---|
| 0.9 (easy) | 0.1 | 0.01 | 1% |
| 0.5 (borderline) | 0.5 | 0.25 | 25% |
| 0.2 (hard) | 0.8 | 0.64 | 64% |

Common slip: using pₜ² instead of (1 − pₜ)², which reverses the effect.

### Example 5 — Moving the threshold [L11 Part 2]

| sample | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| score | 0.92 | 0.61 | 0.48 | 0.45 | 0.30 | 0.10 |
| truth | P | P | N | P | N | N |

- Threshold 0.50 → predict P for A, B. TP = 2, FP = 0, FN = 1 (D missed). Recall = 2/3 = **0.67**, precision = 2/2 = **1.00**.
- Threshold 0.44 → predict P for A, B, C, D. TP = 3, FP = 1 (C). Recall = 3/3 = **1.00**, precision = 3/4 = **0.75**.

Lowering the threshold caught D (recall up) and let C in (precision down). That is the lever and its trade-off.

### Example 6 — The real question [L11 Reflect; L12 Q31]

"3,000 chest X-rays, pneumonia rare, mixed scanners." Plan: pretrained backbone, freeze most, freeze batch-norm stats, fine-tune the head; augment train only with small rotations, crops, brightness/contrast, **no horizontal flip**; class weights or focal loss, threshold chosen on the PR curve for high pneumonia recall; report recall/F1/PR-AUC; cross-validate; CLAHE or intensity normalisation to reduce scanner differences. Hardest failure: **distribution shift across scanners**.

### Example 7 — Factory brief [L11 P3; L12 Q38]

2,000 images, 3% defective, lighting changes through the day, parts half-hidden by the conveyor rim, parts sometimes touch.

- *Pre:* CLAHE / colour normalisation for the lighting.
- *Core:* fine-tune a pretrained detector or segmenter.
- *Post:* raise NMS IoU or Soft-NMS for touching parts; closing on masks.
- *Decision:* threshold tuned for high defect recall.
- *Imbalance:* reweight or focal loss + threshold move; report per-class recall / PR-AUC.
- *Occlusion and light:* cutout for the rim; brightness augmentation.
- *Unfixable:* a defect type absent from the 2,000 images.

## How it is asked

The portal export kept the Contest 1 stem and its correct answer, not the wrong options; the options below are rebuilt from the worksheet's traps.

**Pattern 1 — Which augmentation is valid for this domain?** Other forms: which augmentation would you avoid for digits, text, skin lesions (colour), and "augment the validation set too?" (never).

Real question [Contest 1]: *Which augmentation is NOT valid for chest X-ray classification?*

- Small random rotation (±10°)
- Brightness and contrast jitter
- **Horizontal flip** ✅
- Small random crop

Why: a flip swaps left and right anatomy (laterality), so the image no longer shows a real patient. Small rotations, exposure changes and small crops all happen in real scans, so the label survives them.

**Pattern 2 — Name the villain from the symptom.** "High accuracy, misses the rare class" → imbalance; "works in California, fails in snowy Boston" → shift; "two boxes touching on the belt merge" → occlusion/crowding; "val great, deploy bad" → leak or shift.

**Pattern 3 — Imbalance numericals.** Class weights by N/(K·n) (L12 Q33: 800/200 → 0.625, 2.5, 4 : 1); focal factor (1 − pₜ)^γ; threshold move → recall and precision.

**Pattern 4 — Improve without retraining.** Contest 1 and L12 Q1: YOLO misses people at night, no retraining → **BGR → LAB, CLAHE on L, back to BGR**, then the unchanged detector. (Taught in the colour block; it is this block's "classical front-end".)

**Pattern 5 — Design and defend (long answer).** L12 Q37 (surveillance) and Q38 (factory). The answer must name each stage as classical or learned, the failure it fixes, the metric, and the failure no configuration fixes.

## Exam recipe

**Class weights**
1. N = total, K = classes, nₘ = count of class m.
2. wₘ = N / (K × nₘ) for each class.
3. Ratio = inverse of the count ratio. Check: w × n is the same for every class.

**Focal factor**
1. pₜ = confidence on the TRUE class.
2. Factor = (1 − pₜ)^γ. Easy → near 0, hard → near 1.

**Threshold move**
1. Sort samples by score. Mark the lowest-scoring positive you must catch.
2. Threshold = that score. Count TP, FP, FN above it.
3. Recall = TP/(TP+FN), precision = TP/(TP+FP).

**Imbalance answer (cheapest first):** threshold → reweight/focal → resample → metric; name the trade-off of each.

**Pipeline answer:** pre (classical) → core (learned) → post (classical) → track → decision; for each stage, the failure it fixes; the metric; the unfixable failure.

## Traps

- **Reporting accuracy on imbalance.** "Always normal" scores 90% on 900 : 100. Report recall, F1, PR-AUC.
- **"Raise the threshold to catch more positives."** Lowering raises recall; raising lowers it.
- **Focal with pₜ² instead of (1 − pₜ)².** That silences the hard examples, the opposite of the goal.
- **Oversampling without augmentation.** Repeated identical images get memorised.
- **Augmenting the validation set.** It leaks and inflates the score. Train only.
- **Horizontal flip on X-rays, text or 6/9.** The label does not survive. Heavy colour shifts on skin lesions.
- **"Lower the confidence threshold" as the occlusion fix.** Use cutout, tracking, NMS tuning.
- **Retraining first for a night-time drop.** Try the CLAHE front-end first (no data needed).
- **Training a big model from scratch on hundreds of images.** Pretrained backbone, freeze more.
- **Forgetting the "unfixable" line** in a pipeline answer.

## Practice

**Q1.** 1,200 normal and 300 defective images. Compute both balanced weights.

<details><summary>Answer</summary>

N = 1500, K = 2. w(normal) = 1500 / (2 × 1200) = **0.625**; w(defect) = 1500 / (2 × 300) = **2.5**. Ratio 4 : 1.

</details>

**Q2.** Focal loss, γ = 2. A sample has pₜ = 0.6. What fraction of its cross-entropy loss is kept?

<details><summary>Answer</summary>

(1 − 0.6)² = 0.4² = **0.16**, so 16% is kept.

</details>

**Q3.** A retinal classifier is 98.5% accurate; 98% of images are healthy; recall on disease is 0.12. Name the villain and the first fix.

<details><summary>Answer</summary>

**Class imbalance.** First fix: **move the decision threshold down** (free) and report per-class recall or F1 instead of accuracy; then reweight the loss or use focal loss.

</details>

**Q4.** Give two fixes for occlusion and the earlier worksheet each comes from.

<details><summary>Answer</summary>

(1) Temporal tracking with ByteTrack, which keeps low-confidence boxes for a second matching pass (L9). (2) Raise the NMS IoU threshold or use Soft-NMS so overlapping real objects are not deleted (L8). A third: cutout / random-erasing augmentation.

</details>

**Q5.** Your detector misses objects at night. Compare a CLAHE front-end with fine-tuning on night images.

<details><summary>Answer</summary>

A CLAHE front-end is classical and data-free: no labels, no retraining, fast to add — it wins when you have no night data. Fine-tuning wins when you have labelled night data and the shift is too large for pre-processing. Cheapest-first: try CLAHE (plus darkening augmentation) first, then collect and fine-tune if the gap remains.

</details>

## One-day revision

- Four villains: **imbalance, small data, occlusion, distribution shift**. Fix data and pipeline before the model.
- 900 : 100 → "always normal" = 90% accuracy, 0 defects caught.
- Imbalance levels: data (oversample ~9×, undersample to 100, balanced sampling), loss (w = N/(K·n): 0.556 and 5.0, ratio 9 : 1; focal (1 − pₜ)^γ: 0.01 / 0.25 / 0.64 at γ = 2), threshold (lower → recall up, precision down: 0.50 → R 0.67 P 1.00; 0.44 → R 1.00 P 0.75), metric (F1, per-class recall, PR-AUC; PR-AUC beats ROC-AUC on imbalance). Cheapest first: threshold, loss, resample, metric.
- 800 : 200 → 0.625, 2.5, 4 : 1. 1500 : 300 → 0.6, 3.0, 5 : 1. Focal 0.95 → 0.0025, 0.30 → 0.49 (196×).
- Small data: pretrained backbone, freeze more on less data, freeze BN stats; augmentation (geometric, photometric, cutout, mixup/CutMix); regularize; CLIP/SAM zero-shot; cross-validation.
- Augment **train only**; augmentation must keep the label (no flip for X-rays, text, 6/9; no heavy colour shift for skin lesions).
- Occlusion: cutout, ByteTrack, raise NMS IoU / Soft-NMS.
- Shift: classical front-end (CLAHE on L, bilateral), shift-simulating augmentation, target-site data.
- Hybrid pipeline: classical pre → learned core → classical post → track → decision. Defend: failure fixed per stage, cheapest fix, metric, unfixable failure.

## Two-hour revision

- w = N/(K·n); ratio is the inverse of the counts.
- Focal factor (1 − pₜ)^γ silences easy examples.
- Lower threshold → recall up, precision down. Free, so try it first.
- Report recall / F1 / PR-AUC, never accuracy on imbalance.
- Horizontal flip is invalid for chest X-rays (laterality). Augment train only.
- Occlusion → cutout, tracking, Soft-NMS. Night → CLAHE front-end without retraining.
- Pipeline answers end with the failure no configuration fixes.

## Thirty-minute revision

- 4 villains: imbalance, small data, occlusion, shift.
- w = N/(K·n): 800/200 → 0.625 and 2.5 (4 : 1).
- Focal: (1 − pₜ)²; 0.9 → 0.01, 0.2 → 0.64.
- Lower threshold: recall ↑, precision ↓.
- No horizontal flip on X-rays. Augment train only.
- Hybrid: classical pre → deep core → classical post → track.
