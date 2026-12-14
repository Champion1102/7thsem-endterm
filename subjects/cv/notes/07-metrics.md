# 07 · L7 · Measuring whether it works

> Sources: Worksheet L7 "Measuring Whether It Works" (Parts 1–4, DECIDE table, Practice P1–P4, Reflect, Self-check S1–S7), L7 worksheet MCQs 1–15, Mid-sem Q2, Q9, Q10 (also Contest 1 Q2, Q9, Q10 by reuse), L8 Reflect (why detection is not scored with accuracy).
> Exam weight evidence: three mid-sem questions (Q2 precision for costly false alarms, 2 marks; Q9 Dice from IoU 0.25 → 0.40, 4 marks; Q10 mAP@0.5:0.95 is lower, 4 marks), reused word for word in Contest 1. Every later block (detection, tracking, segmentation, deployment) is judged with these metrics, so expect numericals on P/R/F1, IoU, Dice and "which metric" scenario MCQs.

## Big picture

A model is only useful if you can measure it honestly. **Accuracy** (fraction of predictions that are right) is the obvious number, but it lies when one class is rare: a "cancer" model that always says "healthy" scores 99% on 990 healthy + 10 cancer scans and catches zero cancers. So we split the errors into the four boxes of a **confusion matrix** (TP, FP, FN, TN) and read **precision** (how many alarms were right), **recall** (how many real positives were caught), **F1** and **specificity** off it. For boxes we score overlap with **IoU** (intersection over union) and summarise a detector with **AP/mAP** (average precision / mean average precision); for pixel masks we use **Dice**. The last skill is choosing: the task and the costlier error decide the metric.

> **Analogy:** a metal detector at an airport gate. Recall = how many real knives it beeps for; precision = how many of its beeps were real knives. A detector that never beeps is "99.9% accurate" and useless.

> **Yaad rakho:** pehle class balance dekho, phir metric chuno. Accuracy tabhi sach bolti hai jab classes barabar hon.

## Concepts

### Accuracy and class imbalance

- **Plain meaning:** accuracy = correct predictions ÷ all predictions = (TP + TN) / total.
- **Class imbalance:** one class vastly outnumbers another (defects, tumours, fraud are rare; the object is a small part of the image). Most real CV problems are imbalanced.
- **The lazy majority guesser:** always predict the common class. On 990 healthy + 10 cancer it scores 990/1000 = **99%** and catches **0 of 10** cancers [L7 Part 1].
- **Key insight:** accuracy collapses all errors into one number, so it cannot tell a useful model from a lazy one. The rarer the class you care about, the more accuracy lies. First question for any classifier: *what is the class balance?*
- **Exam tip:** "97% accurate on data that is 96% one class" is only one point above a useless baseline [L7 S1]. Compute precision, recall and F1 for the rare class.

### Confusion matrix: precision, recall, F1, specificity

- **Four outcomes** (positive = the thing you are looking for, e.g. cancer, defect):

| | Actually positive | Actually negative |
|---|---|---|
| Predicted positive | **TP** (true positive: caught) | **FP** (false positive: false alarm) |
| Predicted negative | **FN** (false negative: miss) | **TN** (true negative: correctly cleared) |

| Metric | Formula | Question it answers | Punishes |
|---|---|---|---|
| Precision | TP / (TP + FP) | Of what I flagged, how much was right? | False alarms |
| Recall (sensitivity) | TP / (TP + FN) | Of the real positives, how many did I catch? | Misses |
| F1 score | 2·P·R / (P + R) | One number balancing both | A low P or a low R |
| Specificity | TN / (TN + FP) | Of the real negatives, how many did I clear? | False alarms on negatives |

- **Harmonic mean:** F1 is the harmonic mean of P and R. It punishes the smaller value, so a model cannot hide a terrible recall behind a high precision (P = 0.21, R = 0.80 → F1 ≈ 0.33, far below the arithmetic mean ≈ 0.5) [L7 S3].
- **Which one to optimise** (the most common interview question):
  - a miss is dangerous (cancer, fraud, defect shipped) → **recall**;
  - a false alarm is expensive (spam filter deleting real mail, rejecting good parts) → **precision**;
  - both matter → **F1**.
- **Reading P and R in plain words:** precision 0.95, recall 0.40 = "when it raises an alarm it is almost always right, but it misses 60% of real cases" — a cautious model [L7 Reflect 2.1, MCQ 7].
- **Analogy:** a fishing net. Recall = how many of the fish in the lake you caught; precision = how much of the net's catch is fish rather than boots.
- **In code:** `precision_recall_fscore_support(y_true, y_pred)` (scikit-learn), or read them off `confusion_matrix(y_true, y_pred)`.

### IoU

- **Plain meaning:** how well two boxes overlap. IoU (intersection over union) = area shared ÷ area covered by the two boxes together.

        IoU = |A ∩ B| / |A ∪ B|,   |A ∪ B| = area A + area B − intersection

- IoU = 1 is a perfect fit, 0 means no overlap.
- **Detection threshold:** a predicted box is a TP only if its IoU with a real (ground-truth) box clears a threshold, **conventionally 0.5**. Otherwise it is an FP (and the object is a miss).
- **Why it matters:** a box is not simply right or wrong; it is right *by degree*. IoU plus a threshold turns "is the box right?" into yes/no, which turns detection into a precision-recall problem [L8 Reflect 1.2].
- **In code:** `torchvision.ops.box_iou(boxes_a, boxes_b)`.
- **Exam tip:** always subtract the intersection once in the union. Forgetting it (8/32 instead of 8/24) is the classic slip.

### Precision-recall curve, AP and mAP

- A detector gives every box a **confidence score**. Sweep the confidence threshold from high to low; at each setting count TP/FP (via IoU) and compute (precision, recall). The points trace the **precision-recall (PR) curve**.
- **AP (average precision)** = area under the PR curve, for **one class**.
- **mAP (mean average precision)** = AP averaged over **all classes**: the standard detection metric.
- **The chain to say aloud:** IoU threshold → label each box TP/FP → sweep confidence → PR curve → area = AP → average over classes = mAP [L7 Part 3, S5].
- **mAP@0.5** decides TP at IoU 0.5. **mAP@0.5:0.95** (the stricter COCO standard; COCO = Common Objects in Context dataset) averages mAP over IoU thresholds 0.5, 0.55, …, 0.95. It is always **lower or equal**, because at strict thresholds loosely placed boxes turn from TP into FP [Mid-sem Q10].
- **Why sweep all thresholds?** One threshold is an arbitrary operating point; the whole curve summarises ranking quality fairly, so detectors can be compared with one number [L7 Reflect 3.2].
- **ROC-AUC** (receiver operating characteristic, area under the curve): plots true-positive rate vs false-positive rate as the threshold sweeps; its area = the chance a random positive is scored above a random negative. Threshold-free; use it before an operating threshold is fixed. It ignores the operating point you will finally pick.
- **In code:** `torchmetrics MeanAveragePrecision` or `pycocotools` (nobody hand-rolls mAP).

### Dice vs IoU

- **Dice coefficient** = 2·|A ∩ B| / (|A| + |B|): shared pixels counted twice, over the total pixels of both masks. Standard for segmentation, especially medical imaging.
- **Relation:** for the same overlap, **Dice ≥ IoU**, equal only at 0 and 1. Dice doubles the intersection and does not subtract it in the denominator.

        Dice = 2·IoU / (1 + IoU)          IoU = Dice / (2 − Dice)

- **Example:** IoU 0.25 → Dice = 0.5/1.25 = **0.40** [Mid-sem Q9].
- **Why medical teams prefer Dice:** it reads higher, is more forgiving of small masks (small lesions), and it is the field's convention [L7 Reflect 4.1].
- **In code:** `dice = 2 * (pred & gt).sum() / (pred.sum() + gt.sum())` on boolean masks, or `torchmetrics Dice` / `JaccardIndex` (Jaccard index = IoU).

### Choosing the metric for the task

| Task | Report | Because |
|---|---|---|
| Any classifier, first question | Check the class balance | Accuracy is meaningless until you know it |
| Balanced classification | Accuracy (plus F1) | Accuracy is honest when classes are even |
| Imbalanced classification | Precision, recall, F1 | Accuracy hides rare-class errors |
| A miss is costly (cancer, fraud, defect) | Recall (then precision) | Catching positives matters most |
| A false alarm is costly | Precision | False positives are the expensive error |
| Object detection | mAP at a stated IoU | Scores box overlap + ranking across thresholds |
| Segmentation | Dice (or IoU) | Pixel-mask overlap; Dice favoured in medical |
| No threshold fixed yet | ROC-AUC | Threshold-free ranking quality |

- **The interview move is the justification:** "imbalanced defect data, and a miss ships a bad part, so I report recall and F1, not accuracy."
- **Carry forward:** L8 detectors are ranked by mAP; L9 trackers add MOTA and ID switches; L10 segmentation reports Dice; L11 fights the imbalance trap.

## Worked examples

### 1. The lazy model [L7 Part 1]

1000 scans: 990 healthy, 10 cancer. The model says "healthy" for all.

    TP = 0, FN = 10, FP = 0, TN = 990
    Accuracy = (TP + TN) / total = (0 + 990) / 1000 = 0.99 = 99%
    Recall   = TP / (TP + FN)    = 0 / 10           = 0

- **Why it works:** accuracy rewards the 990 easy "healthy" answers; recall looks only at the 10 cancers.
- **Common slip:** calling 99% "excellent" without asking about the class balance.

### 2. Cancer model after retraining [L7 Part 2]

TP = 8, FN = 2, FP = 30, TN = 960.

    Precision = TP/(TP+FP) = 8/(8+30) = 8/38 ≈ 0.21
    Recall    = TP/(TP+FN) = 8/(8+2)  = 8/10 = 0.80
    F1        = 2·P·R/(P+R) = 2·(0.21·0.80)/(0.21+0.80) = 0.336/1.01 ≈ 0.33
    Accuracy  = (8+960)/1000 = 0.968 = 96.8%
    Specificity = 960/(960+30) = 960/990 ≈ 0.97

- **Reading:** it catches 80% of cancers (good recall), but most of its alarms are false (precision 0.21). Accuracy 96.8% still hides that.
- **Common slip:** swapping FP and FN in the formulas (precision uses FP, recall uses FN).

### 3. Defect detector [L7 Practice P1; MCQ 2]

TP = 45, FP = 5, FN = 15, TN = 935. A missed defect ships a broken product; a false alarm costs a 2-minute check.

    Precision = 45/(45+5)  = 45/50 = 0.90
    Recall    = 45/(45+15) = 45/60 = 0.75
    F1        = 2·0.90·0.75/(0.90+0.75) = 1.35/1.65 ≈ 0.82

- A miss is costlier, so optimise **recall**. At 0.75 the model misses a quarter of defects: not good enough yet.

### 4. IoU of two 4×4 boxes [L7 Part 3; MCQ 4]

Ground truth 4×4 (area 16), prediction 4×4 (area 16), overlapping in a 2×4 region.

    Intersection = 2 × 4 = 8
    Union        = 16 + 16 − 8 = 24
    IoU          = 8 / 24 ≈ 0.33   → below 0.5, not a correct detection

### 5. IoU with unequal boxes [L7 Practice P2; MCQ 9]

GT 6×4 (area 24), prediction 6×6 (area 36), overlap 3×4.

    Intersection = 3 × 4 = 12
    Union        = 24 + 36 − 12 = 48
    IoU          = 12 / 48 = 0.25   → below 0.5, an FP

Self-check S4 is the same shape: GT 5×4 = 20, prediction area 20, overlap 2×4 = 8 → union 32 → IoU 0.25.

### 6. Dice and IoU on masks [L7 Part 4; MCQ 5; Practice P3]

Predicted mask 100 px, GT mask 120 px, overlap 80 px.

    Dice = 2·80/(100+120) = 160/220 ≈ 0.73
    IoU  = 80/(100+120−80) = 80/140 ≈ 0.57

Practice P3: predicted 200 px, GT 150 px, overlap 120 px → Dice = 240/350 ≈ 0.69, IoU = 120/230 ≈ 0.52. Dice is higher, always (equal only at 0 and 1).

### 7. Dice from IoU [Mid-sem Q9]

IoU = 0.25. Dice = 2·IoU/(1 + IoU) = 0.50/1.25 = **0.40**.

- **Why the formula holds:** write I = intersection, U = union. |A| + |B| = U + I, so Dice = 2I/(U + I); divide top and bottom by U → 2·IoU/(1 + IoU).
- **Common slip:** answering 0.50 (just doubling IoU).

### 8. A tiny PR curve and AP (new example)

One class, 4 real objects. Five boxes sorted by confidence, labelled by IoU ≥ 0.5: TP, TP, FP, TP, FP.

| Cut after box | TP so far | Precision | Recall |
|---|---|---|---|
| 1 | 1 | 1/1 = 1.00 | 1/4 = 0.25 |
| 2 | 2 | 2/2 = 1.00 | 2/4 = 0.50 |
| 3 | 2 | 2/3 ≈ 0.67 | 0.50 |
| 4 | 3 | 3/4 = 0.75 | 3/4 = 0.75 |
| 5 | 3 | 3/5 = 0.60 | 0.75 |

AP = area under the (interpolated) curve = 0.25·1.00 + 0.25·1.00 + 0.25·0.75 = **0.6875 ≈ 0.69**. If a second class had AP 0.51, mAP = (0.69 + 0.51)/2 ≈ 0.60. Recall never reaches 1 because one object was never found.

## How it is asked

- **Pattern 1: "which metric, given which error is costly"** (scenario MCQ, 2 marks). Other forms: tumour vs spam filter (MCQ 3), rare-defect classifier (P4c), shelf detector vs lesion segmentation (MCQ 15), "a colleague says 98% accuracy is excellent" (MCQ 6).
  - Real question [Mid-sem Q2, reused in Contest 1] (stem as the portal records it): *false alarms are costly, because a good part gets rejected. Which metric do you focus on?* Answer: **Precision = TP/(TP+FP)**, because it punishes false positives (false alarms). Recall is wrong (it punishes misses, the other error); accuracy is wrong (it hides the rare class); specificity also involves FP but measures the negatives cleared, not how trustworthy each rejection is, and is not the worksheet's answer for "false alarms are costly".
- **Pattern 2: Dice ↔ IoU numerical** (4 marks). Other forms: compute Dice and IoU from pixel counts (MCQ 5, 10; P3).
  - Real question [Mid-sem Q9] (portal stem): *a mask has IoU 0.25 with the ground truth. What is its Dice?* Answer **0.40** (2·0.25/1.25). 0.50 is the "just double it" slip; 0.25 assumes Dice = IoU; 0.125 halves instead of doubling.
- **Pattern 3: mAP@0.5 vs mAP@0.5:0.95** (4 marks). Other forms: what a 0.72 vs 0.41 gap means (MCQ 8); what raising the IoU threshold to 0.75 does (MCQ 12).
  - Real question [Mid-sem Q10] (portal stem): *how does mAP@0.5:0.95 compare with mAP@0.5?* Answer **lower**, because the stricter thresholds also demand tightly aligned boxes. "Higher" and "equal" ignore that boxes which pass at 0.5 fail at 0.75–0.95.
- **Pattern 4: IoU / P-R-F1 numericals** with "does it count at 0.5?" or "which metric to optimise?" tails (MCQ 2, 4, 9; P1, P2; S4).
- **Pattern 5: written short answers** from Reflect and Self-check: why accuracy misleads (S1), define P and R with a task each (S2), why F1 is a harmonic mean (S3), walk through mAP (S5), Dice vs IoU (S6), ROC-AUC vs F1 (S7).

## Exam recipe

1. **Imbalance question:** state the class balance → compute the lazy baseline (majority share) → say accuracy hides the rare class → name P, R, F1 for the rare class.
2. **P/R/F1 numerical:** write the 2×2 matrix → P = TP/(TP+FP) → R = TP/(TP+FN) → F1 = 2PR/(P+R) → say which error is costlier → name the metric to optimise and whether this model is good at it.
3. **IoU:** intersection (overlap width × height) → union = A + B − I → IoU = I/U → compare with 0.5 (TP or FP).
4. **Dice:** Dice = 2I/(|A|+|B|); from IoU: 2·IoU/(1+IoU). State Dice ≥ IoU.
5. **mAP walk-through:** IoU threshold → TP/FP → sweep confidence → PR curve → AP = area → mean over classes → (COCO) also average over IoU 0.5:0.95.
6. **Which metric:** detection → mAP at a stated IoU; segmentation → Dice (or IoU); miss costly → recall; false alarm costly → precision; both → F1; no threshold yet → ROC-AUC.

## Traps

- Reporting accuracy on imbalanced data. Fix: check balance, report P/R/F1.
- Swapping FP and FN: precision has FP in the denominator, recall has FN.
- Using the arithmetic mean for F1. Fix: 2PR/(P+R); it is pulled toward the smaller value.
- Union without subtracting the intersection. Fix: A + B − I.
- Dice from IoU as 2 × IoU. Fix: 2·IoU/(1 + IoU).
- Saying mAP@0.5:0.95 is higher "because it averages more". It is lower: stricter IoU turns TPs into FPs.
- Quoting mAP without the IoU threshold. Always state it.
- "Optimise precision" for cancer screening. A missed tumour is the dangerous error → recall.
- Treating ROC-AUC as the operating-point metric. It is threshold-free; once a threshold is fixed, report P/R/F1 there.

## Practice

1. A rare-defect classifier is 98% accurate; defects are 2% of products. A colleague says it is excellent. What do you need, and what do you compute?

<details><summary>Answer</summary>

The lazy "always good" model already scores 98%, so 98% proves nothing. Get the confusion matrix (TP, FP, FN, TN) and compute recall on the defect class (how many real defects are caught), then precision and F1 [L7 MCQ 6].

</details>

2. A pneumonia classifier has precision 0.95 and recall 0.40. Describe it in plain words and give its F1.

<details><summary>Answer</summary>

When it raises an alarm it is almost always right (95%), but it misses 60% of real pneumonia cases. F1 = 2·0.95·0.40/(0.95 + 0.40) = 0.76/1.35 ≈ 0.56, well below the arithmetic mean 0.675, because the harmonic mean punishes the low recall.

</details>

3. A predicted mask has 150 px, the ground truth 100 px, overlap 60 px. Compute Dice and IoU. Which is higher and why does medical imaging prefer it?

<details><summary>Answer</summary>

Dice = 2·60/(150 + 100) = 120/250 = 0.48. IoU = 60/(150 + 100 − 60) = 60/190 ≈ 0.32. Dice is higher: it doubles the intersection and does not subtract it in the denominator, so it is more forgiving on small masks, and it is the medical convention [L7 MCQ 10].

</details>

4. A pedestrian detector scores 0.72 mAP@0.5 but 0.41 mAP@0.5:0.95. What does the gap say?

<details><summary>Answer</summary>

It finds the pedestrians well enough to clear the loose 0.5 IoU threshold, but its boxes are not tight: at stricter IoU (0.75 … 0.95) many of them turn from TP into FP. Improve localisation (box regression), not just detection [L7 MCQ 8].

</details>

5. Name the metric with one line of justification: (a) retail shelf detector; (b) skin-lesion segmentation; (c) rare-defect classifier where a shipped defect triggers a product recall.

<details><summary>Answer</summary>

(a) mAP at a stated IoU: it is detection, and ranking quality across thresholds matters. (b) Dice: segmentation, medical convention, forgiving on small lesions. (c) Recall first, then precision/F1: imbalanced, and a miss triggers a costly recall [L7 Practice P4].

</details>

6. Walk through how mAP is computed, from confidence threshold to the final number.

<details><summary>Answer</summary>

Label each predicted box TP or FP by its IoU with ground truth against a threshold (e.g. 0.5). Sweep the confidence threshold from high to low; at each setting compute precision and recall, tracing the PR curve. The area under it is AP for one class; average AP over classes gives mAP. mAP@0.5:0.95 also averages over IoU thresholds 0.5 to 0.95 (COCO) [L7 S5].

</details>

## One-day revision

- **Accuracy** = (TP+TN)/total; misleading on imbalanced data. 990 healthy + 10 cancer, always "healthy" → 99% accuracy, 0 cancers caught. Always ask the class balance.
- **Confusion matrix:** TP caught, FP false alarm, FN miss, TN correctly cleared.
- **Precision** = TP/(TP+FP) (punishes false alarms). **Recall** = TP/(TP+FN) (punishes misses). **F1** = 2PR/(P+R), harmonic mean, low if either is low. **Specificity** = TN/(TN+FP).
  - TP 8, FN 2, FP 30, TN 960 → P ≈ 0.21, R = 0.80, F1 ≈ 0.33, accuracy 96.8%.
  - TP 45, FP 5, FN 15 → P 0.90, R 0.75, F1 ≈ 0.82.
- **Which:** miss costly (cancer, fraud, defect) → recall; false alarm costly (spam, rejecting good parts) → precision; both → F1.
- **IoU** = I / (A + B − I). 4×4 boxes overlapping 2×4 → 8/24 ≈ 0.33; 24 & 36 overlapping 12 → 0.25. TP needs IoU ≥ 0.5.
- **PR curve → AP → mAP:** sweep confidence; area under PR = AP (one class); mean over classes = mAP. mAP@0.5:0.95 (COCO) ≤ mAP@0.5.
- **Dice** = 2I/(|A|+|B|) = 2·IoU/(1+IoU) ≥ IoU. 80 of 100 & 120 → Dice 0.73, IoU 0.57. IoU 0.25 → Dice 0.40.
- **ROC-AUC:** threshold-free; chance a random positive outranks a random negative.
- **Pick:** detection → mAP @ stated IoU; segmentation → Dice; imbalanced → P/R/F1; no threshold yet → ROC-AUC.

## Two-hour revision

- Accuracy lies on imbalance (99% lazy model, 0 cancers).
- P = TP/(TP+FP) false alarms; R = TP/(TP+FN) misses; F1 = 2PR/(P+R).
- Costly false alarm → precision (Mid-sem Q2). Costly miss → recall.
- IoU = I/(A+B−I), threshold 0.5.
- Dice = 2·IoU/(1+IoU): IoU 0.25 → 0.40 (Mid-sem Q9).
- mAP@0.5:0.95 is lower than mAP@0.5 (Mid-sem Q10).
- mAP chain: IoU → TP/FP → sweep confidence → PR curve → AP → mean over classes.

## Thirty-minute revision

- Check class balance before trusting accuracy.
- Precision: FP in the denominator. Recall: FN in the denominator.
- False alarms costly → precision. Misses costly → recall.
- F1 = 2PR/(P+R).
- IoU = I/(A+B−I); TP at ≥ 0.5.
- Dice = 2·IoU/(1+IoU) → IoU 0.25 gives 0.40.
- mAP@0.5:0.95 < mAP@0.5.
- Detection → mAP; segmentation → Dice.
