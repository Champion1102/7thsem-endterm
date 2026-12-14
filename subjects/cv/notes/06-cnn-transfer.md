# 06 · L6 · Deeper networks and transfer learning

> Sources: Worksheet L6 "Transfer Learning and Deeper Networks" (Parts 1–4, DECIDE table, P1–P3, Reflect, Self-check S1–S7); L6 worksheet MCQs 6.1–6.15; instructor's coding programs 1–6 and 9 (`sources/cv/code/CNN_Practice_Codes_Teacher.md`, outputs verified by running them).
> Exam weight evidence: Mid-sem Q13 [4 marks] (600 images unlike ImageNet → freeze early, fine-tune later + new head, low LR), Mid-sem Q15 [4 marks] (56-layer plain net has higher training error → degradation → skip connections), Mid-sem Q20 [6 marks] (two 3×3 vs one 5×5 → 18 vs 25 weights, same 5×5 receptive field), all reused in Contest 1. The whole 40% coding section builds these blocks in PyTorch.

## Big picture

L5 trained a small CNN (convolutional neural network) from scratch. Real projects have a few hundred labelled images and a deadline, so we **reuse** a network already trained on ImageNet (**transfer learning**) and decide how much of it to freeze. This block also explains *why* modern networks look the way they do: each architecture in the lineage **LeNet → AlexNet → VGG → Inception → ResNet** fixed one failure of the one before. Three lessons matter most: **AlexNet's regularizers** (ReLU, dropout, augmentation), **batch normalization**, and **skip connections** (ResNet, output = F(x) + x). Finally, **learning-rate schedules** (warmup, step decay, cosine) let a run settle into a good minimum and let fine-tuning start gently.

> **Analogy:** Transfer learning is hiring an experienced photographer for a new job shooting factory parts. You do not teach them what an edge or a texture is; you only teach the new job (the head), and, if the job is very different, retrain some of their later habits.

## Concepts

### CNN building blocks: conv, pooling, receptive field and parameter counts

These are the pieces the coding section builds (programs 1–4).

- **Convolution layer** (`nn.Conv2d(C_in, C_out, k)`): C_out filters, each k × k × C_in, slide over the input (the L1 weighted sum, now learned).
  - **Parameters** = C_out · C_in · k · k + C_out (one bias per filter).
  - **Output side** = ⌊(n + 2p − k) / s⌋ + 1 (n = input side, p = padding, k = kernel, s = stride). With p = k//2 and s = 1 the size stays the same.
- **Batch norm** (`nn.BatchNorm2d(C)`): 2·C parameters (scale γ and shift β); running mean/variance are buffers, not parameters.
- **ReLU** (rectified linear unit, max(0, x)) and **max pooling** have **0 parameters**. `MaxPool2d(2)` halves the side.
- **Linear** layer: in · out + out parameters. Flatten size = C · H · W.
- **Receptive field**: the patch of the input that one output value "sees". One 3×3 conv: 3×3. Two stacked 3×3 convs: **5×5**. Three: 7×7.

**Two 3×3 vs one 5×5 (Mid-sem Q20).** Same 5×5 receptive field. Weights per input–output channel pair: 2 × 9 = **18** vs **25**. Plus an extra ReLU in between → more expressive **and** cheaper. With 64 → 64 channels and no bias: 2 × 64 · 64 · 9 = 73,728 vs 64 · 64 · 25 = 102,400. Instructor's program 2 (32 channels): 18,432 vs 25,600.

**Program 1 check:** `conv_block(3, 64, 3)` = Conv(3→64, k3, p1) → BN → ReLU → MaxPool(2) on 1×3×224×224 → **(1, 64, 112, 112)**; params 64·3·3·3 + 64 = 1,792 + BN 128 = **1,920**.

### LeNet, AlexNet, VGG and ResNet

Each architecture fixed a failure of the previous one. **Layer tables are not asked; the lessons are.** [L6 Part 2]

| Architecture | Lesson it taught | Asked? |
|---|---|---|
| **LeNet** (1998) | convolution + pooling can classify images; small nets hit a low ceiling | baseline only |
| **AlexNet** (2012) | **ReLU, dropout, data augmentation and GPUs (graphics processing units)** make deep nets trainable on big data | yes: the regularizers (L5 Part 4) |
| **VGG** (2014) | depth with stacked small **3×3** filters; uniform and simple | "why 3×3" sometimes |
| **Inception** (2014) | several filter sizes **in parallel** in one block = multiple scales at once | concept only |
| **ResNet** (2015) | **skip connections** solve the degradation problem; 100+ layers | the most-asked idea |

Default today: a **pretrained ResNet**; justify anything heavier.

### Skip connections and the degradation problem

**Degradation problem.** A **56-layer plain net had higher *training* error than a 20-layer one.** That is not overfitting (overfitting = low training error, high validation error). It is an **optimization failure**: gradients shrink as they are multiplied back through many layers (**vanishing gradient**), so early layers barely learn. [L6 Part 3]

**Skip (residual) connection.** A **residual block** outputs

    output = F(x) + x

The layers learn only the **residual** F(x), the change from the input. If the best move is "do nothing", the block just learns F(x) = 0, which is easy (push weights toward 0). A plain block would have to build the identity mapping from scratch, which is hard. So extra residual layers can at worst do nothing, and depth stops hurting. [L6 R3-2]

**Gradient highway (worked example).** Suppose each layer shrinks the gradient by 0.5. Plain, 10 layers: 0.5¹⁰ ≈ **0.001** (vanished). Residual: each factor becomes 0.5 + 1 = 1.5, so 1.5¹⁰ ≈ **58** (alive). The **+1 per layer** comes from the "+ x" path.

**Inside a basic block:** two 3×3 convs, each followed by BN (and ReLU), with **x added just before the final ReLU**. If channel counts differ, a **1×1 conv on the skip path** matches them. Deeper ResNets (50+) use the **bottleneck** block: **1×1 shrink → 3×3 → 1×1 expand**, to stay cheap. Interview line: *"two convs, BN and ReLU on each, add the input before the last activation."*

Contrast (Contest 1, L10): ResNet skips **add**; U-Net skips **concatenate**.

> **Yaad rakho:** Deep plain net ka TRAIN error zyada = degradation, overfitting nahi. Fix: F(x) + x.

### Batch normalization

**Plain meaning.** **Batch normalization (BN)** rescales each layer's activations, inside the mini-batch, to mean 0 and variance 1, then applies a learned scale γ and shift β. Each layer then sees a stable input distribution instead of chasing a moving target. [L6 Part 3]

- Benefits: **stable training, allows higher learning rates, mild regularization.**
- **Train vs test:** in training BN uses the current mini-batch mean/variance and updates a **running average**; at test time it uses the stored running statistics. That is why you call **`model.eval()`**: forget it and BN keeps using batch statistics, so predictions wobble with whatever else is in the batch.
- Fine-tuning gotcha: on a small dataset **freeze the BN running statistics too**, or a few odd batches shift them. In PyTorch `requires_grad = False` does **not** freeze running statistics; `model.eval()` does (program 9).

### Transfer learning: freeze vs fine-tune

**Plain meaning.** Start from **pretrained weights** (learned on **ImageNet**, a large labelled photo dataset). **Early layers** learn general features (edges, textures) that transfer to almost any task; **middle layers** learn shapes and parts; **late layers** are task-specific and get replaced. The pretrained body is the **backbone**; the new task-specific end is the **head**. [L6 Part 1]

- **Feature extraction**: freeze the whole backbone, train only a new head.
- **Fine-tuning**: keep training some or all pretrained layers **at a low learning rate**, so you do not wreck what they learned.

| Your data | Similar to ImageNet? | Strategy |
|---|---|---|
| Small (hundreds to low thousands) | Similar | Freeze backbone, train new head (feature extraction) |
| Small | Different (medical, satellite, defect) | Freeze early layers, fine-tune later layers + head, low LR |
| Large (tens of thousands+) | Similar | Fine-tune all layers, low LR |
| Large | Different | Fine-tune all, or from scratch if truly huge and unlike |

**Two rules:** less data → freeze more (each unfrozen weight must be constrained by data); more different from ImageNet → fine-tuning must reach deeper.

**In code (programs 5 and 6):**

    for p in model.parameters(): p.requires_grad = False      # 1. freeze everything FIRST
    model.fc = nn.Linear(model.fc.in_features, num_classes)   # 2. then swap the head (trainable)
    for p in model.layer4.parameters(): p.requires_grad = True # 3. optional: unfreeze last stage
    optimizer = optim.Adam([{"params": model.layer4.parameters(), "lr": LR/10},
                            {"params": model.fc.parameters(), "lr": LR}])

ResNet18 with a 7-class head: trainable = 512·7 + 7 = **3,591** of 11,180,103. Swap the head *before* the freeze loop and the head is frozen too: trainable = 0 (classic find-the-bug).

> **Analogy:** Less data → freeze more: with only a few practice questions, change only your final answering style, not your whole way of reading.

### Learning-rate schedules and warmup

**Plain meaning.** A **learning-rate schedule** changes the LR during training: start higher to move fast, end lower to settle. A high constant LR **plateaus** because it keeps bouncing around the minimum. [L6 Part 4]

| Schedule | What it does | When |
|---|---|---|
| **Warmup** | LR ramps up from near zero over the first few epochs | large batches, transformers, fine-tuning; avoids early divergence |
| **Step decay** | cut LR by 10× at fixed milestones (e.g. epoch 30, 60) | classic CNN training; simple and effective |
| **Cosine annealing** | LR glides smoothly toward zero on a cosine curve | modern default; squeezes out the last few percent |

- Healthy run plateaued → **step or cosine** (no new data needed).
- Fine-tuning → **low LR, often with warmup**: protects pretrained weights from big, unstable first steps.
- Code: `lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)`, stepped once per epoch.

> **Yaad rakho:** Plateau → LR ghatao (step/cosine). Fine-tune → dheere shuru (low LR + warmup).

## Worked examples

### 1. Two 3×3 vs one 5×5 [Mid-sem Q20, L6 R2-1]

Formula: weights per channel pair = (number of layers) × k × k.

    two 3×3: 2 × 3 × 3 = 18
    one 5×5: 1 × 5 × 5 = 25

Receptive field: first 3×3 sees 3×3; each output of the second looks at 3×3 outputs of the first, each of which saw 3×3 → 3 + (3 − 1) = **5×5**. Bonus: one extra ReLU. Slip: saying two 3×3 see 6×6 or 3×3.

### 2. Gradient highway [L6 Part 3]

    plain,    10 layers, factor 0.5:        0.5^10 = 0.000977 ≈ 0.001
    residual, 10 layers, factor 0.5 + 1:    1.5^10 = 57.7    ≈ 58

The skip adds 1 to each layer's factor, so the product cannot collapse toward 0.

### 3. Conv block shape and parameters [coding program 1]

    Conv2d(3, 64, 3, padding=1): side (224 + 2 − 3)/1 + 1 = 224; params 64·3·3·3 + 64 = 1,792
    BatchNorm2d(64): 2 · 64 = 128
    ReLU: 0;  MaxPool2d(2): 224 → 112, 0 params
    output (1, 64, 112, 112); total 1,920

### 4. Freeze-and-swap count [coding program 5]

ResNet18 head `fc` has in_features 512. New 7-class head: 512·7 + 7 = 3,591 trainable (everything else frozen). 10 classes: 5,130. ResNet50 (2048 features), 4 classes: 8,196.

### 5. Transfer strategy [L6 P1]

- (a) 600 defect images, unlike ImageNet → small + different → **freeze early layers, fine-tune later layers + new head, low LR** (Mid-sem Q13).
- (b) 50,000 food photos, similar → large + similar → **fine-tune all layers, low LR**.
- (c) 300 cat/dog images (already in ImageNet) → small + similar → **freeze backbone, train new head**.

### 6. Name the problem [L6 P2] and pick the schedule [L6 P3]

- 56-layer plain net, higher training error → degradation → skip connections.
- Slow, LR-touchy training, drifting activation scales → batch normalization.
- Overfits a small set with weight decay already on → data augmentation + dropout (AlexNet lesson).
- From-scratch run healthy but plateaus at epoch 40 → step decay or cosine.
- Fine-tuning ResNet on a small medical set, first steps diverge → warmup + low LR.

## How it is asked

**Pattern 1: choose the transfer strategy (size × similarity).**
Real question [Mid-sem Q13, 4 marks; also Contest 1]: *"You have 600 labelled images from a domain very unlike ImageNet. How do you use a pretrained CNN?"* Answer: **freeze the early layers; fine-tune the later layers and a new head at a low learning rate**. Wrong options: freeze everything and train only the head (later ImageNet features do not fit a very different domain); fine-tune everything at a high LR (600 images will overfit and wreck the pretrained filters); train from scratch (600 images are far too few).

**Pattern 2: degradation vs overfitting.**
Real question [Mid-sem Q15, 4 marks; also Contest 1]: *"A 56-layer plain CNN has higher TRAINING error than a 20-layer one. What is this and what fixes it?"* Answer: **the degradation problem; fixed by skip connections (ResNet).** Wrong: overfitting → dropout (overfitting has *low* training error); too little data (more data does not fix an optimization failure); learning rate too low (the shallower net trains fine with the same setup).

**Pattern 3: stacked small filters.**
Real question [Mid-sem Q20, 6 marks; also Contest 1]: *"Compare two stacked 3×3 conv layers with one 5×5 layer."* Answer: **18 vs 25 weights; same 5×5 receptive field** (and an extra nonlinearity). Wrong: "two 3×3 see only 3×3" (stacking grows the field); "two 3×3 cost more" (18 < 25); "same weights, bigger field" (both numbers wrong).

**Pattern 4:** what BN does and why `model.eval()` matters; which schedule for a plateau vs unstable fine-tuning; what AlexNet made practical (worksheet MCQs 6.4, 6.5, 6.6, 6.11, 6.12).

**Coding (40%):** write `conv_block`, the freeze-and-swap function, count trainable parameters, predict shapes; find the bug (head swapped before freezing → 0 trainable).

**Written:** S1 (400 X-rays: why fine-tune, what to freeze), S3/S4 (degradation and the residual block), S5 (BN train vs test), S6/S7 (schedules).

## Exam recipe

**Transfer strategy:**
1. Size: small (hundreds–low thousands) or large (tens of thousands+)?
2. Similar to ImageNet or different?
3. Small + similar → freeze all, new head. Small + different → freeze early, fine-tune later + head. Large → fine-tune all. Always low LR when fine-tuning; freeze BN statistics on small data.

**Residual block answer (4 lines):** output = F(x) + x; two 3×3 conv + BN + ReLU, add x before the last ReLU, 1×1 conv on the skip if channels differ; gradient gets +1 per layer (0.5¹⁰ ≈ 0.001 vs 1.5¹⁰ ≈ 58); solves degradation.

**Degradation or overfitting?** Look at training error: deeper net worse on training data → degradation. Training fine, val worse → overfitting.

**Schedule:** plateau → step/cosine; transformers/large batch/fine-tuning start → warmup; fine-tuning → low LR.

**Parameter count:** conv = C_out·C_in·k² + C_out; BN = 2C; linear = in·out + out; ReLU/pool = 0.

## Traps

- **Calling degradation overfitting.** The deeper net's *training* error is worse.
- **Fine-tuning at the from-scratch LR.** Big steps destroy pretrained features (MCQ 6.7).
- **Freezing everything when the domain is very different.** Later layers must adapt (Mid-sem Q13).
- **Unfreezing everything on 300 images.** Too many weights for too little data.
- **Swapping the head before the freeze loop** → the new head is frozen, 0 trainable.
- **Forgetting `model.eval()`** → BN uses batch statistics at test time; predictions wobble. `requires_grad=False` does not freeze BN running stats.
- **ResNet skip = concatenation.** ResNet adds; U-Net concatenates.
- **Two 3×3 = 3×3 field.** It is 5×5, with 18 < 25 weights.
- **Warmup for a plateau.** Warmup is for the start; a plateau needs decay (step/cosine).
- **AlexNet introduced skip connections / BN.** No: ReLU, dropout, augmentation, GPUs. BN and skips came later.

## Practice

1. 2,000 satellite images (very unlike ImageNet). Strategy?

<details><summary>Answer</summary>

Small + different: freeze the early layers (edges and textures still help), fine-tune the later layers plus a new head at a low learning rate, and freeze the BN running statistics.

</details>

2. Three stacked 3×3 conv layers vs one 7×7: receptive field and weights per channel pair?

<details><summary>Answer</summary>

Both see 7×7 (3 → 5 → 7). Weights: 3 × 9 = 27 vs 49. Two extra ReLUs as a bonus.

</details>

3. With a per-layer gradient factor of 0.5, what reaches the first of 3 layers in a plain net and in a residual net?

<details><summary>Answer</summary>

Plain: 0.5³ = 0.125. Residual: 1.5³ = 3.375. The skip adds 1 to every factor.

</details>

4. A frozen ResNet18 gets a new 10-class head. How many trainable parameters? What if layer4 is also unfrozen?

<details><summary>Answer</summary>

512 · 10 + 10 = 5,130. With layer4 (8,393,728 parameters): 8,398,858.

</details>

5. Your model gives different predictions for the same image depending on the other images in the batch. Cause and fix?

<details><summary>Answer</summary>

Batch norm is still in training mode, using the current batch's mean and variance. Call `model.eval()` so it uses the stored running statistics.

</details>

## One-day revision

- **Conv params** C_out·C_in·k² + C_out; output side ⌊(n + 2p − k)/s⌋ + 1; BN 2C; ReLU/pool 0; `MaxPool2d(2)` halves. conv_block(3,64,3) on 224 → (1,64,112,112), 1,920 params.
- **Receptive field:** two 3×3 = 5×5 with 18 weights vs 25 (+ extra ReLU). Three 3×3 = 7×7 with 27 vs 49.
- **Lineage:** LeNet (conv + pool works) → AlexNet (ReLU, dropout, augmentation, GPUs) → VGG (stacked 3×3) → Inception (parallel filter sizes) → ResNet (skip connections, 100+ layers).
- **Degradation:** deeper plain net has higher *training* error; vanishing gradients; not overfitting.
- **Residual block:** F(x) + x; two 3×3 convs with BN/ReLU, add before last ReLU; 1×1 conv on skip if channels differ; bottleneck 1×1–3×3–1×1. 0.5¹⁰ ≈ 0.001 vs 1.5¹⁰ ≈ 58. Learning F(x) = 0 is easy.
- **BN:** normalize per mini-batch, then γ, β; stable, higher LR, mild regularization; train = batch stats, test = running stats (`model.eval()`); freeze BN stats when fine-tuning small data.
- **Transfer:** early = general, late = specific. Small+similar → freeze all, new head; small+different → freeze early, fine-tune later + head, low LR; large → fine-tune all, low LR. Freeze first, then swap the head.
- **Schedules:** warmup (start; transformers, big batches, fine-tuning), step decay (÷10 at milestones), cosine (smooth to 0). Plateau → decay; fine-tune → low LR + warmup.

## Two-hour revision

- 600 images unlike ImageNet → freeze early, fine-tune later + head, low LR (Mid-sem Q13).
- Deeper plain net worse on TRAIN → degradation → skip connections, F(x) + x (Mid-sem Q15).
- Two 3×3 vs 5×5 → 18 vs 25, same 5×5 field (Mid-sem Q20).
- BN: stable, higher LR; `model.eval()` at test.
- Plateau → step/cosine; fine-tune → warmup + low LR.
- Conv params C_out·C_in·k² + C_out; freeze then swap head; 512·7 + 7 = 3,591.

## Thirty-minute revision

- Less data → freeze more; more different → fine-tune deeper; always low LR.
- Degradation = higher training error in deeper plain nets → ResNet skip F(x) + x.
- 0.5¹⁰ ≈ 0.001 (plain) vs 1.5¹⁰ ≈ 58 (residual).
- Two 3×3 = 5×5 field, 18 vs 25 weights.
- BN: batch stats in train, running stats in eval.
- AlexNet = ReLU + dropout + augmentation + GPUs.
- Warmup at the start, step/cosine at the plateau.
