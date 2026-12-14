# 05 · L5 · Watching a model learn

> Sources: Worksheet L5 "Watching a Model Learn" (Parts 1–4, DECIDE table, P1–P3, Reflect, Self-check S1–S7); L5 worksheet MCQs 5.1–5.15; instructor's coding program 9 (the 5-line training loop).
> Exam weight evidence: Mid-sem Q8 [4 marks] (train 99%, val 90% vs 70% → deploy the 90% one), Mid-sem Q14 [4 marks] (one gradient step → w = 0.82), Mid-sem Q19 [6 marks] (pneumonia model relies on a corner watermark → augmentation), all reused in Contest 1.

## Big picture

In L1 you set a filter's numbers by hand (the Gaussian kernel). A CNN (convolutional neural network) has millions of such numbers, so it must **learn** them. Learning is a loop: **forward** (predict), **loss** (how wrong), **backward** (which way to nudge each weight), **update** (take a small step, sized by the **learning rate**). While it learns, you watch two curves, **training** and **validation**. Their shape tells you whether the run is healthy, diverging, stuck or **overfitting**, and the fix follows from the shape. For overfitting you use **regularization**: augmentation, dropout, weight decay, early stopping.

> **Analogy:** Training is like walking downhill in fog. You cannot see the valley, but you can feel which way the ground slopes under your feet (the gradient). The learning rate is your stride: too long and you jump over the valley, too short and you hardly move.

## Concepts

### The training loop: forward, loss, backward, update

**Plain meaning.** One training step has four moves, always in this order [L5 Part 1]:

1. **Forward**: run the image through the current filters → a prediction.
2. **Loss**: one number saying how wrong the prediction is.
3. **Backward**: **backpropagation** computes the **gradient**, the direction to nudge each weight to make the loss smaller.
4. **Update**: take a small step against the gradient: w_new = w − lr · gradient, where lr is the **learning rate** (step size).

One full pass over all training images = one **epoch**; a small group of images processed together = a **batch**. The **optimizer** (SGD = stochastic gradient descent, Adam) is the rule that applies the update.

**The one-weight model the worksheet uses** (a 1×1 filter):

    pred = w · x
    Loss = (pred − y)²
    gradient dL/dw = 2 · (pred − y) · x
    w_new = w − lr · gradient

- x = input pixel, y = target, w = weight, lr = learning rate.
- Negative gradient → w goes **up**; positive gradient → w goes **down** (we subtract).
- A real 3×3 kernel has 9 weights; each gets its own gradient and the same rule. [L5 R1]
- Why many small steps and not one huge one? The gradient is only correct near the current weights; a huge step overshoots. [L5 R2]

**In PyTorch** (the instructor's program 9): `optimizer.zero_grad()` → `pred = model(images)` → `loss = criterion(pred, labels)` → `loss.backward()` → `optimizer.step()`. Forgetting `zero_grad()` makes gradients pile up across steps.

> **Yaad rakho:** Forward → Loss → Backward → Update. Gradient batata hai direction, learning rate batata hai kitna bada kadam.

### Reading training and validation curves

- **Training set**: images the model learns from. **Validation set**: held-out images it never trains on; it estimates performance on new images, **the only thing that matters in deployment**. [L5 Part 2]
- Plot loss (or accuracy) per epoch for both. The **train-to-val gap** is the main health signal: small and stable = healthy; **widening** (train improving, val getting worse) = **overfitting**.
- **Generalization** = doing well on data you did not train on.

**Exam tip (Mid-sem Q8).** Two models both reach 99% training accuracy; X gets 90% val, Y gets 70% val. Deploy **X**: gap 9 points vs 29. The training number cannot separate them; the gap can.

### Overfitting, underfitting and divergence

Nearly every run shows one of **four signatures** [L5 Part 3]:

| Signature | What the curves look like | Diagnosis | Fix |
|---|---|---|---|
| **Diverging** | loss shoots up, often to **NaN** (not a number) in a few steps | learning rate too high | lower the LR, add gradient clipping |
| **Stagnant** | both curves flat from the start, near **ln(number of classes)** | LR too low, or broken data/labels/normalization | raise the LR; check labels and normalization |
| **Overfitting** | train keeps improving; val improves, peaks, then worsens | memorizing incidental cues | augmentation, dropout, weight decay, early stopping |
| **Healthy** | both fall together, small gap, val flattens gently | fine | keep going; schedule the LR later (L6) |

Extra DECIDE row: **val peaked then declined** → trained too long → early-stop at the val peak.

- **ln(number of classes)**: a model that guesses uniformly among K classes has cross-entropy loss ln K. ln 10 ≈ **2.30** (CIFAR-10), ln 3 ≈ 1.10. Loss sitting there = the model has learned nothing. [L5 P2(b)]
- **Underfitting / stagnation** = cannot even fit the training data; **overfitting** = fits training data too well, fails on new data.

> **Analogy:** Overfitting is the student who memorizes last year's paper word for word: perfect on that paper, lost on a new one.

### Regularization: augmentation, dropout, weight decay, early stopping

**Plain meaning.** In vision, overfitting usually means the model learned **incidental cues** that happen to go with the label in the training set: a hospital watermark, a film border, a fixed background or exposure. **Regularization** = anything that makes memorizing harder or stops before it happens. [L5 Part 4]

| Regularizer | What it does | Reach for it when |
|---|---|---|
| **Image augmentation** | randomly flips, crops, colour-jitters each image every epoch (flip/crop = L4 affine transforms; colour jitter = shifts in HSV/LAB, L2), so no exact image repeats | small dataset; most vision tasks |
| **Dropout** | randomly switches off a fraction p of neurons each step, so no single detector is indispensable | a big dense head that overfits |
| **Weight decay** | adds a penalty for large weights → simpler filters | almost always, gentle default |
| **Early stopping** | watches val and keeps the weights from its best epoch | val starts rising while train keeps falling |

- **Augmentation is the most vision-specific regularizer**: it destroys incidental cues (fixed position, crop, colour) while keeping the content and the label. It is the direct answer to the watermark case (Mid-sem Q19).
- Augmentation (on the data) and dropout (on the network) block memorization from two sides, so using both is stronger. [L5 R4-2]
- Early stopping changes **when** you stop, not the model or data. [L5 R3]
- Regularization **trades a little training accuracy for a lot of validation accuracy**.
- Code: `transforms.RandomHorizontalFlip()`, `RandomCrop`, `ColorJitter`; `nn.Dropout(p=0.3)`; `weight_decay=5e-4` in the optimizer.
- Augmentation must keep the label true: a horizontal flip is **not** valid for chest X-rays (it swaps left and right, L11 / Contest 1).

> **Yaad rakho:** Watermark ya background ratta? Augmentation se cue tod do. Gap badh raha? Regularize ya early stop.

## Worked examples

### 1. One training step [L5 worked example]

x = 3, w = 2, y = 10, lr = 0.01.

    Forward:  pred = w · x = 2 · 3 = 6
    Loss:     (6 − 10)² = (−4)² = 16
    Gradient: 2 · (pred − y) · x = 2 · (−4) · 3 = −24
    Update:   w_new = 2 − 0.01 · (−24) = 2 + 0.24 = 2.24
    Check:    new pred = 2.24 · 3 = 6.72  (closer to 10)

Why it works: the prediction was too low, so the gradient is negative, and subtracting a negative raises w. Slip: adding lr·gradient (2 − 0.24 = 1.76) moves the wrong way.

### 2. Practice P1 [L5 P1]

w = 1, x = 2, y = 8, lr = 0.1.

    pred = 1 · 2 = 2
    Loss = (2 − 8)² = 36
    gradient = 2 · (2 − 8) · 2 = −24
    w_new = 1 − 0.1 · (−24) = 3.4
    new pred = 3.4 · 2 = 6.8  (closer to 8)

### 3. Mid-sem Q14 [4 marks]

w = 0.5, x = 4, y = 6, loss (wx − y)², lr = 0.01.

    pred = 0.5 · 4 = 2
    gradient = 2 · (2 − 6) · 4 = 2 · (−4) · 4 = −32
    w_new = 0.5 − 0.01 · (−32) = 0.5 + 0.32 = 0.82

Answer **0.82**. Slips: forgetting the factor 2 (gradient −16 → 0.66); forgetting the x (gradient −8 → 0.58); sign error (0.18).

### 4. Name the failure mode [L5 P2]

- (a) CIFAR-10, loss 2.3 → 9,000 → NaN in 15 steps → **diverging**; lower the LR / gradient clipping.
- (b) Train and val loss both ≈ 2.30 = ln 10 for 12 epochs → **stagnant** (uniform guessing on 10 classes); raise the LR, check normalization and labels.
- (c) Train 98% on 500 X-rays, val 80% then 74% → **overfitting**; augmentation, dropout, weight decay, early stop near the val peak.

### 5. The train-to-val gap table [L5 P3]

| Epoch | Train acc | Val acc | Gap = train − val |
|---|---|---|---|
| 5 | 70 | 68 | 2 |
| 15 | 88 | 80 | 8 |
| 30 | 98 | 79 | 19 |

Overfitting: yes, the gap widens 2 → 8 → 19 and val drops 80 → 79 while train climbs. **Early-stop around epoch 15** (val peak 80). One augmentation: flip, random crop or colour jitter.

## How it is asked

**Pattern 1: one gradient step (numerical).** Given w, x, y, lr and the squared loss, find w_new. Other forms: "what does the learning rate control", "is the new prediction closer to the target".
Real question [Mid-sem Q14, 4 marks; also Contest 1]: *"A single weight w = 0.5, input x = 4, target y = 6, loss (wx − y)², learning rate 0.01. What is w after one gradient-descent step?"* Answer **0.82** (gradient = 2(2 − 6)(4) = −32). Wrong options: 0.18 (added instead of subtracted the step); 0.66 (dropped the 2); 0.5 (no update).

**Pattern 2: read the gap / choose the model.**
Real question [Mid-sem Q8, 4 marks; also Contest 1]: *"Both models reach 99% training accuracy. Model X gets 90% validation, model Y 70%. Which do you deploy?"* Answer **X**, because the smaller train-to-val gap means it generalizes. Wrong: "Y, it trained harder" (the training numbers are equal); "either, training accuracy is the same" (training accuracy does not measure generalization); "neither, both overfit" (a 9-point gap is acceptable; the question asks for the better one).

**Pattern 3: name the curve and the fix.** NaN fast → LR too high; flat at ln K → LR too low/broken data; widening gap → regularize; val peaked → early stop. (Worksheet MCQs 5.3, 5.6, 5.7, 5.14.)

**Pattern 4: pick the regularizer for a spurious cue.**
Real question [Mid-sem Q19, 6 marks; also Contest 1]: *"A pneumonia classifier scores well in training but relies on a hospital watermark in the image corner. Which fix attacks this most directly?"* Answer **image augmentation (random crops/shifts)**, which moves or removes the watermark so it stops predicting the label. Wrong: "more epochs" (memorizes the watermark harder); "higher learning rate" (does not touch the cue; may diverge); "a deeper network" (more capacity to memorize).

**Written:** the four moves (S1), what the LR controls (S2), two causes of a flat loss (S4), why the val curve matters (S5), augmentation vs dropout (R4-2), how early stopping helps without changing the model (R3).

## Exam recipe

**One gradient step:**
1. pred = w · x.
2. error = pred − y (keep the sign).
3. gradient = 2 · error · x.
4. w_new = w − lr · gradient (minus a negative = plus).
5. Optional check: new pred = w_new · x should be closer to y.

**Diagnose a curve:**
1. Loss up to NaN fast → diverging → lower LR, clip gradients.
2. Flat from the start near ln K → stagnant → raise LR, check data/labels/normalization.
3. Train down, val up, gap widening → overfitting → augmentation, dropout, weight decay, early stop.
4. Both down together → healthy → keep going, add an LR schedule later.

**Pick a regularizer:** spurious image cue → augmentation; big dense head → dropout; default → weight decay; val peaked → early stopping.

## Traps

- **Sign error in the update.** w_new = w − lr · gradient; a negative gradient increases w.
- **Dropping the factor 2 or the x** in dL/dw = 2(pred − y)x.
- **Judging by training accuracy.** Equal train accuracy, different val → pick the smaller gap.
- **Calling a flat loss "converged".** Flat from the start at ln K means nothing was learned.
- **"Train more epochs" for overfitting.** It makes memorization worse; stop earlier or regularize.
- **Raising the LR for NaN loss.** NaN means the LR is too high: lower it.
- **Dropout p = 0.3 means 30% of images skipped.** No: each neuron is zeroed with probability 0.3 per forward pass.
- **Augmentations that change the label** (horizontal flip of chest X-rays).
- **Confusing degradation (L6) with overfitting.** Overfitting has low training error; degradation has high training error.

## Practice

1. w = 3, x = 2, y = 4, lr = 0.05. Find w_new and the new prediction.

<details><summary>Answer</summary>

pred = 6; error = 2; gradient = 2 · 2 · 2 = 8; w_new = 3 − 0.05 · 8 = 2.6; new pred = 5.2 (closer to 4). The prediction was too high, so the positive gradient lowered w.

</details>

2. A 3-class model's loss stays at 1.10 for 10 epochs. What does 1.10 mean, and name two causes.

<details><summary>Answer</summary>

1.10 ≈ ln 3, the loss of uniform guessing among 3 classes. Causes: learning rate too low (weights barely move) or broken data (wrong labels, bad normalization). Raise the LR; if nothing changes, check the data.

</details>

3. Train acc by epoch 10/20/40: 80, 92, 99. Val acc: 78, 85, 76. Compute the gaps, name the problem and pick the early-stop epoch.

<details><summary>Answer</summary>

Gaps 2, 7, 23, widening; val drops after epoch 20 → overfitting. Early-stop at epoch 20 (val peak 85). Add augmentation and/or dropout.

</details>

4. Why can early stopping raise validation accuracy without changing the model or the images?

<details><summary>Answer</summary>

It changes when you stop. It keeps the weights from the validation peak instead of the later, overfitted weights, so the deployed model is the one that generalized best.

</details>

## One-day revision

- **Loop:** forward → loss → backward (backpropagation → gradient) → update (w − lr · gradient). Epoch = one pass; batch = small group; optimizer = update rule (SGD, Adam).
- **One weight:** pred = wx; L = (pred − y)²; dL/dw = 2(pred − y)x. Examples: (w2, x3, y10, lr0.01) → 2.24; (1, 2, 8, 0.1) → 3.4; Mid-sem (0.5, 4, 6, 0.01) → 0.82.
- **LR:** step size. Too high → diverge (NaN). Too low → stagnate.
- **Curves:** val is what matters; the train-to-val gap is the health signal. 99/90 beats 99/70.
- **Four signatures:** diverge (LR down, clip), stagnate at ln K (LR up, check data), overfit (regularize, early stop), healthy (continue, schedule later). ln 10 = 2.30.
- **Regularizers:** augmentation (flip, crop, colour jitter; kills incidental cues like watermarks), dropout (zero neurons with probability p), weight decay (penalize big weights), early stopping (keep the best val epoch). Trade a little train accuracy for a lot of val accuracy.
- **P3:** gaps 2, 8, 19 → overfitting; stop at epoch 15.

## Two-hour revision

- Four moves in order; w_new = w − lr · 2(pred − y)x. Mid-sem: 0.82.
- Deploy the smaller gap (Mid-sem Q8).
- NaN fast → LR too high; flat at ln K → LR too low/bad data; widening gap → overfitting.
- Watermark shortcut → augmentation (Mid-sem Q19).
- Early stop at the val peak (P3: epoch 15).

## Thirty-minute revision

- Forward → Loss → Backward → Update.
- w_new = w − lr · 2(wx − y)x; 0.5/4/6/0.01 → 0.82.
- Val curve decides; smaller gap wins.
- NaN = LR too high; flat at ln(classes) = LR too low or broken data.
- Gap widening = overfitting → augmentation, dropout, weight decay, early stopping.
- Watermark cue → augmentation.
